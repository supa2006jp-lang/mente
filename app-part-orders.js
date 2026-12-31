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
    const systemNumberLabel = order => order.systemOrderNumber ? 'システム発注番号 ' + order.systemOrderNumber : '';
    const quotationLabel = order => order.quotationNumber ? '見積番号 ' + order.quotationNumber : '';
    const orderReference = order => [orderNumber(order), systemNumberLabel(order), quotationLabel(order)].filter(Boolean).join(' ／ ');
    P.partOrderReference = orderReference;

    const yen = n => n == null ? '未入力' : n.toLocaleString('ja-JP', typeof n === 'bigint' ? {} : {maximumSignificantDigits:16}) + '円';
    function priceField(parent, part, quantity, order = null) {
        const unit = part.unit || '個';
        const group = element(parent, 'div', null, 'po-price-field');
        const input = element(element(group, 'label', '発注単価（円／' + unit + '・任意）'), 'input');
        input.name = 'orderUnitPrice';
        input.type = 'text';
        input.inputMode = 'decimal';
        input.placeholder = '不明なら空欄';
        input.autocomplete = 'off';
        const initial = order ? MaintenanceStore.orderExpense(order)?.orderUnitPrice : MaintenanceStore.reportPartPrice({ unit }, part);
        input.value = input.defaultValue = initial ?? '';
        const preview = element(group, 'output');
        const show = () => {
            let price = null, error = '';
            const count = quantity?.valueAsNumber ?? order?.quantity;
            const valid = Number.isSafeInteger(count) && count > 0;
            try { price = MaintenanceStore.orderPricing(input.value, valid ? count : 1); }
            catch (e) { error = e.message; }
            input.setCustomValidity(error);
            preview.textContent = error || (!price ? '発注額は未入力' : valid ? '発注額 ' + yen(price.orderAmount) : '数量を入力すると合計を表示');
            preview.classList.toggle('po-danger',!!error);
        };
        input.addEventListener('input', show);
        quantity?.addEventListener('input', show);
        show();
        return input;
    }

    function costLine(parent, order) {
        const pricing = MaintenanceStore.orderExpense(order);
        const message = pricing ? '発注単価 ' + yen(pricing.orderUnitPrice) + '／' + order.unit
            + '　発注額 ' + yen(pricing.orderAmount) + (order.cancelledOn ? '　取消後 ' + yen(pricing.net) : '') : '発注単価 未入力';
        const balance = MaintenanceStore.orderBalance(order,pricing);
        element(parent, 'span', message + (pricing ? '　入荷額 ' + yen(balance.receivedAmount)
            + '　発注残額 ' + yen(balance.outstanding) : ''), 'po-order-price');
        if (Array.isArray(order.orderPriceHistory) && order.orderPriceHistory.length) {
            const log = element(parent, 'details', null, 'po-orderer-history');
            element(log, 'summary', '発注単価の変更履歴（' + order.orderPriceHistory.length + '件）');
            for (const row of order.orderPriceHistory) if (row)
                element(log, 'div', new Date(row.changedAt).toLocaleString('ja-JP') + '　' + yen(row.from) + ' → ' + yen(row.to));
        }
    }

    function systemNumberField(parent, value, hint) {
        const group = element(parent, 'div', null, 'po-system-field');
        const input = element(element(group, 'label', 'システム発注番号（任意）'), 'input');
        input.type = 'text';
        input.name = 'systemOrderNumber';
        input.value = value;
        input.inputMode = 'numeric';
        input.placeholder = '例：0123';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.autocapitalize = 'off';
        const note = element(group, 'small', hint);
        note.id = parent.closest('#part-order-batch') ? 'po-batch-system-hint' : 'po-system-hint';
        const warning = element(group, 'small', '', 'po-number-check');
        warning.id = note.id + '-check';
        // The batch form's status is the selection total. Announce this field separately.
        warning.setAttribute('aria-live','polite');
        warning.setAttribute('aria-atomic','true');
        input.setAttribute('aria-describedby', note.id + ' ' + warning.id);
        function check(event) {
            if (event?.isComposing) return;
            const edited = input.value !== value;
            if (edited) {
                const digits = input.value.replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
                if (digits !== input.value) {
                    const {selectionStart,selectionEnd} = input;
                    input.value = digits;
                    input.setSelectionRange(selectionStart,selectionEnd);
                }
            }
            const number = input.value.trim();
            const unusual = number !== '' && !/^[0-9]{4}$/.test(number);
            warning.hidden = !unusual;
            warning.textContent = !unusual ? '' : !edited ? '登録済みの番号です。変更しない限りそのまま残ります。'
                : '数字4桁で入力してください（例：0123）。空欄でも登録できます。';
            input.classList.toggle('po-number-unusual',unusual && edited);
            return {number, confirmChange:unusual && edited};
        }
        input.addEventListener('input',check);
        input.addEventListener('compositionend',check);
        input.addEventListener('change',check);
        check();
        return {input, read() {
            const {number,confirmChange} = check();
            if (confirmChange && !confirm(`システム発注番号「${number}」は数字4桁ではありません。\nこの番号のまま登録しますか？`)) {
                input.focus(); input.select();
                return null;
            }
            return number;
        }};
    }

    function systemNumberAction(parent, order, open) {
        button(parent, order.systemOrderNumber ? 'システム発注番号を変更' : 'システム発注番号を登録',
            () => open('changeSystemOrderNumber'));
    }
    const partKey = part => JSON.stringify([part.name, part.model || '']);
    const ordererLabel = order => order.orderedBy ? '発注者 ' + order.orderedBy : '';
    const displayDate = date => MaintenanceStore.validOrderDay(date) ? date.replaceAll('-', '/') : '未定';

    // A workstation may stay open past midnight or resume after several days.
    // Never redraw a report behind a receipt confirmation or an editor.
    function watchLocalDay(check, signal) {
        let timer;
        const schedule = () => {
            clearTimeout(timer);
            if (document.hidden) return;
            const now = new Date();
            const midnight = new Date(now).setHours(24, 0, 0, 0);
            timer = setTimeout(schedule, midnight - now + 100);
            check();
        };
        signal?.addEventListener('abort', () => clearTimeout(timer), { once: true });
        document.addEventListener('visibilitychange', schedule, { signal });
        window.addEventListener('focus', schedule, { signal });
        schedule();
    }

    P.watchPartReportDay = function (dialog, check) {
        const listeners = new AbortController();
        const visible = () => {
            const active = document.activeElement?.closest('dialog');
            if (dialog.open && !document.hidden && (!active || active === dialog)) check();
        };
        dialog.addEventListener('close', () => listeners.abort(), { once: true });
        dialog.addEventListener('focusin', visible, { signal: listeners.signal });
        watchLocalDay(visible, listeners.signal);
    };

    function fillOrderers(select) {
        const names = store.getPartOrdererNames();
        select.closest('.po-place-fields').querySelector('#po-orderer-hint')?.remove();
        select.removeAttribute('aria-describedby');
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

    const changesFor = order => Array.isArray(order.deliveryHistory)
        ? order.deliveryHistory.filter(item => Array.isArray(item?.from) && Array.isArray(item.to)) : [];
    const planLabel = (plan, unit) => plan.map(day => displayDate(day?.dueDate) + ' ' + amount(day?.quantity, unit)).join(' ／ ');

    function deliveryHistory(parent, order) {
        const changes = changesFor(order);
        if (!changes.length) return;
        const history = element(parent, 'details', null, 'po-delivery-history');
        element(history, 'summary', '予定日変更履歴（' + changes.length + '件）');
        for (const change of changes.reverse()) {
            const row = element(history, 'div');
            element(row, 'strong', new Date(change.changedAt).toLocaleString('ja-JP'));
            element(row, 'small', '変更前　' + planLabel(change.from, order.unit));
            element(row, 'small', '変更後　' + planLabel(change.to, order.unit));
            if (change.memo) element(row, 'small', 'メモ　' + change.memo);
        }
    }

    function orderInfo(parent, order, byReceipt, matchDay) {
        const { remaining, label, overdue } = MaintenanceStore.partOrderStatus(order);
        const box = element(parent, 'div', null, 'po-summary');
        element(box, 'strong', label + (overdue ? '・納期超過' : ''), overdue ? 'po-danger' : 'po-state');
        element(box, 'span', order.date + ' 発注　' + amount(order.quantity, order.unit) + '　' + orderNumber(order));
        if (order.systemOrderNumber) element(box, 'span', systemNumberLabel(order), 'po-system-number');
        if (order.quotationNumber) element(box, 'span', quotationLabel(order), 'po-quotation-number');
        if (order.orderedBy) element(box, 'span', ordererLabel(order), 'po-ordered-by');
        costLine(box,order);
        if (Array.isArray(order.ordererHistory) && order.ordererHistory.length) {
            const history = element(box, 'details', null, 'po-orderer-history');
            element(history, 'summary', '発注者の訂正履歴（' + order.ordererHistory.length + '件）');
            for (const change of order.ordererHistory) {
                if (change) element(history, 'div', new Date(change.changedAt).toLocaleString('ja-JP')
                    + '　' + (change.from || '未指定') + ' → ' + (change.to || '未指定'));
            }
        }
        element(box, 'span', '入荷済 ' + amount(order.received, order.unit) + ' ／ 未入荷 ' + amount(remaining, order.unit));
        if (order.detachedPart) element(box, 'small', '削除済み部品の履歴（参照のみ）', 'po-danger');
        if (byReceipt && order.received) {
            const entries = byReceipt(order);
            const details = entries.map(m => [MaintenanceStore.partStockMovementDay(m) + ' ' + amount(MaintenanceStore.receiptQuantity(m), order.unit),
                m.scheduledDueDate != null && '予定日 ' + displayDate(m.scheduledDueDate),
                m.worker && '受取 ' + m.worker, m.memo].filter(Boolean).join('　'));
            const opening = order.received - entries.reduce((sum, m) => sum + MaintenanceStore.receiptQuantity(m), 0);
            if (opening > 0) details.unshift('明細なし ' + amount(opening, order.unit));
            if (details.length) element(box, 'small', '入荷内訳　' + details.join(' ／ '));
        }
        if (order.cancelledOn) {
            element(box, 'span', order.cancelledOn + ' 取消　' + amount(order.quantity - order.received, order.unit));
        } else if (remaining) {
            const plan = MaintenanceStore.partDeliveryPlan(order);
            for (const delivery of plan) {
                const { dueDate, quantity } = delivery;
                const day = element(box, 'span', '入荷予定 ', 'po-order-day');
                if (dueDate) element(day, 'time', dueDate).dateTime = dueDate;
                else day.append('未定');
                if (plan.length > 1) day.append('　' + amount(quantity, order.unit));
                if (plan.length > 1 && matchDay?.(delivery)) {
                    day.classList.add('po-matched-day');
                    day.append('　該当分');
                }
            }
            if (!plan.length) element(box, 'strong', '分納予定を確認してください。', 'po-danger');
        }
        deliveryHistory(box, order);
        const destination = [...new Set([order.supplier, order.contact, order.phone, order.mobile, order.email, order.fax && 'FAX ' + order.fax].filter(Boolean))].join('　');
        if (destination) element(box, 'small', '発注時　' + destination);
        return box;
    }

    // Only the fields that can affect the list, filtering and exported balances.
    // In particular a master can carry a large photo which is irrelevant here.
    P.partInventorySnapshot = function () {
        const data = store.activeData, retired = store.getRetiredPartFilter();
        const parts = (data.partsMaster || []).map(p => [p.stockCardId, p.name, p.model, p.seeds, p.unit, p.shelf,
            p.stock, p.usedStock, p.minStock, p.targetStock, p.price, p.priceRaw, p.manufacturer, p.useLocation,
            p.supplier, p.supplierContactId, p.remarks, p.replacedBy, retired(p.name, p.model)]);
        return JSON.stringify([MaintenanceStore.toLocalDateString(), parts, data.partSuppliers,
            data.partOrders, data.partStockMovements]);
    };

    function deliveryChecks(today) {
        return { ...MaintenanceStore.partDeliveryFilters(today), overdue: d => !!d.dueDate && d.dueDate < today };
    }

    function singleDay(plan, match) {
        if (!match) return;
        const days = plan.filter(match);
        return days.length === 1 ? days[0].dueDate : undefined;
    }

    function orderActionTarget() {
        const parts = new Map(), unique = new Set(), duplicate = new Set();
        const retired = store.getRetiredPartFilter();
        for (const part of store.activeData.partsMaster || []) {
            const key = partKey(part);
            parts.set(key, parts.has(key) ? null : part);
        }
        for (const order of store.activeData.partOrders || []) {
            if (unique.has(order.id)) duplicate.add(order.id);
            unique.add(order.id);
        }
        return order => {
            const part = parts.get(partKey(order));
            if (!order.id || !unique.has(order.id) || duplicate.has(order.id) || order.detachedPart || !part
                || (part.unit || '個') !== order.unit || retired(order.name, order.model)) return null;
            return part;
        };
    }

    // One physical card, one current destination. Old purchase contacts are useful for
    // checking the outstanding balance but must never become a new order's address.
    P.getPartReplenishment = function (directory = this.getPartSupplierIndex()) {
        const parts = store.activeData.partsMaster || [];
        const retired = store.getRetiredPartFilter(), byPart = store.getOpenPartOrderIndex();
        const { duplicates } = MaintenanceStore.indexPartCards(parts);
        const target = orderActionTarget(), result = new Map();
        for (const part of parts) {
            const pending = byPart(part), gap = store.partOrderForecast(part, pending, retired);
            if (!gap?.required) continue;
            const { contact, issue } = directory.link(part);
            const key = partKey(part);
            const duplicate = duplicates.has(key);
            let warning = '';
            if (duplicate) warning = '部品名・型番が重複';
            else if (!part.name) warning = '部品カード要確認';
            else if (!Number.isSafeInteger(gap.required) || !Number.isSafeInteger(gap.incoming)
                || pending.some(order => target(order) !== part)) warning = '在庫・注文要確認';
            else if (part.replacedBy?.name) warning = '切替先の型番を確認';
            else if (!contact || !directory.valid(contact) || issue === '担当者要確認') warning = issue || '連絡先要確認';
            else if (directory.resolve.ambiguous(contact.name)) warning = '同名業者あり・要確認';
            const row = { key, part, contact, gap, pending, duplicate, warning };
            // Freeze what was proposed, including values that might be changed in place
            // between opening the directory and choosing the contact's order button.
            if (!warning) row.basis = replenishmentKey(row);
            result.set(part, row);
        }
        return result;
    };

    function orderBasis(part, pending, vendor) {
        return {
            name: part.name, model: part.model || '', unit: part.unit || '個',
            expectedContact: MaintenanceStore.orderContact(vendor),
            supplier: vendor?.name || part.supplier || '', contactId: String(part.supplierContactId ?? ''),
            expectedBasis: MaintenanceStore.partOrderBasis(part, pending), knownOrders: pending.map(o => o.id)
        };
    }

    function replenishmentKey({ part, pending, contact }) {
        return JSON.stringify([orderBasis(part, pending, contact), part.shelf, part.manufacturer, contact.current,
            pending.map(o => [o.supplier, o.contact, o.supplierContactId, o.orderedBy, o.systemOrderNumber])]);
    }

    function checkReplenishment(app, departmentId, selected) {
        if (store.data.currentDepartmentId !== departmentId) throw Error('部署が変わりました。元の部署で開き直してください。');
        const current = new Map();
        for (const row of app.getPartReplenishment().values()) {
            if (!row.warning) current.set(row.key, row);
        }
        const seen = new Set();
        for (const item of selected) {
            const row = current.get(item.key);
            if (!row || seen.has(item.key) || row.basis !== item.basis
                || String(row.contact.id) !== selected[0].contactId) {
                throw Error(item.label + ' の在庫・注文・発注先が変わりました。一覧を更新して選び直してください。');
            }
            seen.add(item.key);
        }
    }

    function batchTotal(items, receiving = false) {
        const sums = new Map();
        for (const { quantity, unit } of items) {
            if (!Number.isSafeInteger(quantity) || quantity <= 0) return receiving ? '入荷数を確認してください' : '発注数を確認してください';
            sums.set(unit, (sums.get(unit) || 0n) + BigInt(quantity));
        }
        return [items.length + (receiving ? '件' : '部品'), ...Array.from(sums, ([unit, value]) => amount(value.toLocaleString('ja-JP'), unit))].join(' ／ ');
    }

    function pendingBalance(order) {
        return [orderReference(order), order.supplier || '仕入先未設定', order.contact, ordererLabel(order),
            '残り ' + amount(MaintenanceStore.partOrderStatus(order).remaining, order.unit)].filter(Boolean).join('　');
    }

    function batchItem(parent, row, update) {
        const { part, pending, gap, contact, basis } = row;
        const label = partLabel(part), unit = part.unit || '個';
        const line = element(parent, 'article', null, 'po-batch-item');
        const info = element(line, 'div');
        const title = element(info, 'label', null, 'po-batch-check');
        const check = element(title, 'input');
        check.type = 'checkbox';
        element(title, 'strong', label);
        element(info, 'small', [part.shelf && '棚番 ' + part.shelf, part.manufacturer,
            '未使用 ' + amount(part.stock ?? 0, unit), '未入荷 ' + amount(gap.incoming, unit),
            '目標 ' + amount(gap.target, unit)].filter(Boolean).join(' ／ '));
        const balances = pending.map(pendingBalance);
        if (pending.length) {
            const existing = element(info, 'details');
            element(existing, 'summary', '入荷待ち ' + pending.length + '件・追加発注', 'po-danger');
            for (const text of balances) element(existing, 'small', text);
        }
        const controls = element(line, 'div', null, 'po-batch-inputs');
        const qty = element(element(controls, 'label', '発注数（' + unit + '）'), 'input');
        qty.type = 'number'; qty.min = '1'; qty.step = '1'; qty.max = String(Number.MAX_SAFE_INTEGER);
        qty.inputMode = 'numeric'; qty.value = gap.required;
        qty.setAttribute('aria-label', label + 'の発注数（' + unit + '）');
        const due = element(element(controls, 'label', '個別の入荷予定日'), 'input');
        due.type = 'date';
        due.setAttribute('aria-label', label + 'の入荷予定日（空欄は共通）');
        const price = priceField(controls, part, qty);
        const hint = element(controls, 'small', '必要数 ' + amount(gap.required, unit));
        const state = () => {
            qty.disabled = due.disabled = price.disabled = !check.checked;
            qty.required = check.checked;
            const n = qty.valueAsNumber;
            hint.textContent = '必要数 ' + amount(gap.required, unit)
                + (check.checked && Number.isSafeInteger(n) && n < gap.required
                    ? ' ／ 発注後も ' + amount(gap.required - n, unit) + ' 不足' : '');
            hint.classList.toggle('po-danger', check.checked && n < gap.required);
        };
        state();
        check.onchange = qty.oninput = () => { state(); update(); };
        const request = orderBasis(part, pending, contact);
        const data = { request, key: row.key, label, basis, unit, name: request.name, model: request.model,
            supplier: request.supplier, contactId: request.contactId, balances, incoming: gap.incoming,
            required: gap.required, manufacturer: part.manufacturer || '' };
        const read = () => ({ ...data, quantity: qty.valueAsNumber, dueDate: due.value, orderUnitPrice: price.value });
        const search = MaintenanceStore.normalizePartText([part.name, part.model, part.manufacturer, part.shelf, part.useLocation].join(' '));
        const dirty = () => check.checked || due.value || qty.valueAsNumber !== gap.required || price.defaultValue !== price.value;
        return { line, check, state, due, search, additional: !!pending.length, read, dirty };
    }

    function receiptItem(parent, { entry, dueDate, quantity, label: stateLabel }, update, today, rescheduling) {
        const { order, shelf, stock, cardId } = entry, { unit } = order;
        const title = partLabel(order), ref = orderReference(order);
        const line = element(parent, 'article', null, 'po-batch-item po-receive-item');
        const info = element(line, 'div');
        const label = element(info, 'label', null, 'po-batch-check');
        const check = element(label, 'input');
        check.type = 'checkbox';
        element(label, 'strong', title);
        const day = '予定日 ' + displayDate(dueDate);
        element(info, 'small', [day, dueDate && stateLabel, '未入荷 ' + amount(quantity, unit)].filter(Boolean).join(' ／ '), 'po-danger');
        element(info, 'small', [ref, shelf && '棚番 ' + shelf, order.contact, ordererLabel(order),
            '未使用 ' + amount(stock, unit)].filter(Boolean).join(' ／ '));
        check.setAttribute('aria-label', [title, ref, day, amount(quantity, unit)].join('　'));
        const controls = element(line, 'div', null, 'po-batch-inputs');
        const expected = { order: JSON.stringify(order), cardId, stock };
        const search = entry.text + ' ' + displayDate(dueDate) + ' ' + dueDate;
        if (rescheduling) {
            const hint = element(controls, 'small');
            check.onchange = update;
            const target = day => {
                check.disabled = dueDate === day;
                if (check.disabled) check.checked = false;
                hint.textContent = check.disabled ? '変更先と同日のため対象外' : '';
            };
            return { line, check, target, search, ordered: order.date, dirty: () => check.checked,
                read: () => ({ orderId: order.id, deliveryDate: dueDate, expected, unit, quantity }) };
        }
        const qty = element(element(controls, 'label', '入荷数（' + unit + '）'), 'input');
        qty.type = 'number'; qty.min = '1'; qty.step = '1'; qty.max = quantity;
        qty.inputMode = 'numeric'; qty.value = quantity;
        qty.setAttribute('aria-label', [title, ref, day, 'の入荷数（' + unit + '）'].join('　'));
        const hint = element(controls, 'small');
        const state = () => {
            qty.disabled = !check.checked;
            qty.required = check.checked;
            const n = qty.valueAsNumber, valid = Number.isSafeInteger(n) && n >= 1 && n <= quantity;
            hint.textContent = !check.checked ? '' : !valid ? '1～' + quantity + 'で入力'
                : n === quantity ? 'この予定分は完納' : '残り ' + amount(quantity - n, unit);
            hint.classList.toggle('po-danger', check.checked && !valid);
        };
        state();
        check.onchange = qty.oninput = () => { state(); update(); };
        const read = () => ({ orderId: order.id, deliveryDate: dueDate, expected, unit, quantity: qty.valueAsNumber });
        const dirty = () => check.checked || qty.valueAsNumber !== quantity;
        return { line, check, state, search, read, dirty, additional: !dueDate || dueDate > today, ordered: order.date };
    }

    function showReceiptPreview(confirmation, rows, request) {
        const { date, worker, memo } = request;
        element(confirmation, 'p', '入荷日 ' + displayDate(date) + (worker ? ' ／ 受取 ' + worker : '') + (memo ? ' ／ ' + memo : ''));
        const preview = element(confirmation, 'div', null, 'po-batch-list');
        for (const { order, deliveryDate, quantity, stock, after, remaining } of rows) {
            const line = element(preview, 'article', null, 'po-batch-summary');
            const info = element(line, 'div');
            element(info, 'strong', partLabel(order));
            element(info, 'small', [orderReference(order), order.contact, ordererLabel(order)].filter(Boolean).join(' ／ '));
            element(info, 'small', '未使用 ' + stock + ' → ' + amount(after, order.unit) + ' ／ '
                + (remaining ? 'この予定の残り ' + amount(remaining, order.unit) : 'この予定分は完納'));
            element(line, 'b', '+' + amount(quantity, order.unit));
            element(line, 'time', '予定日 ' + displayDate(deliveryDate) + (deliveryDate > date ? '（前倒し）' : ''), 'po-danger');
        }
        element(confirmation, 'p', '選んだ分だけ未使用在庫に加算します。中古在庫は変わりません。');
    }

    function showReschedulePreview(parent, changes, request) {
        element(parent, 'p', '変更先　' + displayDate(request.dueDate) + (request.memo ? ' ／ ' + request.memo : ''));
        const preview = element(parent, 'div', null, 'po-batch-list');
        for (const { order, from, to, moved, existing } of changes) {
            const line = element(preview, 'article', null, 'po-batch-summary po-new-plan');
            element(line, 'strong', [partLabel(order), orderReference(order), order.contact, ordererLabel(order)].filter(Boolean).join(' ／ '));
            element(line, 'small', '変更前　' + planLabel(from, order.unit));
            element(line, 'b', '変更後　' + planLabel(to, order.unit), 'po-danger');
            if (existing) element(line, 'small', '変更先にある ' + amount(existing, order.unit)
                + ' と選択分 ' + amount(moved, order.unit) + ' を合算します。');
        }
        element(parent, 'p', '変更するのは未入荷分の予定日だけです。入荷済みの数量と在庫は変わりません。');
    }

    function batchMessage(vendor, selected) {
        const clean = value => String(value || '').replace(/[\r\n\t]+/g, ' ').trim();
        const lines = selected.map(item => '・' + [clean(item.label), clean(item.manufacturer), amount(item.quantity, clean(item.unit)),
            item.dueDate && '希望納期 ' + displayDate(item.dueDate)].filter(Boolean).join('　'));
        return [clean(vendor.name), (clean(vendor.contact) || 'ご担当者') + ' 様', '', 'いつもお世話になっております。',
            '下記の部品を発注いたします。', '', ...lines, '', '納入予定日をお知らせいただけますと幸いです。',
            'よろしくお願いいたします。'].join('\n');
    }

    P.openPartOrderBatch = function (rows, { departmentId, saved, reload }) {
        if (document.getElementById('part-order-batch') || !rows.length) return;
        if (departmentId !== store.data.currentDepartmentId) return reload('部署が変わりました。元の部署で開き直してください。');
        const vendor = rows[0].contact;
        if (!vendor || rows.some(row => row.warning || row.contact !== vendor)) return reload('同じ連絡先の部品を選び直してください。');
        try { checkReplenishment(this, departmentId, rows.map(row => ({
            key: row.key, basis: row.basis, label: partLabel(row.part), contactId: String(vendor.id)
        }))); } catch (error) { return reload(error.message); }
        openBatch(this, { departmentId, saved, reload, rows, vendor });
    };

    // The two sheets share selection, keyboard handling and one atomic confirmation.
    // The receipt sheet uses order installments, never replenishment suggestions.
    function openBatch(app, { departmentId, saved, reload, rows, vendor, receipt }) {
        if (!rows.length || document.getElementById('part-order-batch')) return;
        const rescheduling = !!receipt?.reschedule, receiving = !!receipt && !rescheduling;
        const operation = rescheduling ? '変更' : receiving ? '入荷' : '発注';
        const heading = rescheduling ? '予定日を一括変更' : receiving ? 'まとめて入荷' : 'まとめて発注を記録';
        const today = MaintenanceStore.toLocalDateString();
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog');
        dialog.id = 'part-order-batch';
        dialog.dataset.operation = rescheduling ? 'reschedule' : receiving ? 'receive' : 'place';
        dialog.setAttribute('aria-labelledby', 'po-batch-title');
        const head = element(dialog, 'header');
        const title = element(head, 'h2', heading);
        title.id = 'po-batch-title'; title.tabIndex = -1;
        const close = button(head, '閉じる', () => requestClose());
        const destination = element(dialog, 'div', null, 'po-batch-contact');
        if (receipt) {
            element(destination, 'strong', receipt.company);
            element(destination, 'small', '対象 ' + rows.length + '件 ／ 分納は予定日ごとに選びます。');
        } else {
            element(destination, 'strong', [vendor.name, vendor.contact || '代表窓口'].join(' ／ '));
            const methods = [vendor.phone, vendor.mobile, vendor.email, vendor.fax && 'FAX ' + vendor.fax].filter(Boolean);
            element(destination, 'small', methods.join('　') || '連絡手段が未登録です。発注先を確認してください。');
        }
        const edit = element(dialog, 'form');
        const fields = element(edit, 'div', null, 'po-place-fields');
        let buyer, common, notes, undated, reason, systemNumber;
        if (!receipt) {
            buyer = element(element(fields, 'label', '発注者（基幹社員）'), 'select');
            buyer.name = 'orderedBy';
            fillOrderers(buyer);
        }
        const date = element(element(fields, 'label', rescheduling ? '変更後の入荷予定日' : operation + '日'), 'input');
        date.type = 'date'; date.required = true;
        if (rescheduling) {
            date.name = 'dueDate';
            const choice = element(fields, 'label', null, 'po-batch-check');
            undated = element(choice, 'input');
            undated.type = 'checkbox'; undated.name = 'undated';
            choice.append('納期未定に戻す');
            reason = element(element(fields, 'label', '変更メモ（任意）'), 'input');
            reason.name = 'memo'; reason.maxLength = 200;
            element(edit, 'p', '変更先を指定し、移動する予定にチェックを入れます。同じ注文で変更先の日付が重なる分は合算します。');
        } else {
            date.name = 'date'; date.value = today; date.max = today;
        }
        if (receiving) {
            notes = receiptNotes(edit, fields);
            element(edit, 'p', '届いた分にチェックを入れ、数量を確認してください。「本日までを選択」は表示中の本日分・納期超過分が対象です。明日以降と未定の分は個別に選べます。');
        } else if (!receipt) {
            systemNumber = systemNumberField(edit, '', '選択した部品に共通の番号です。部品ごとに異なる場合は、登録後に発注リストで入力できます。');
            common = element(element(fields, 'label', '共通の入荷予定日'), 'input');
            common.type = 'date'; common.name = 'dueDate'; common.min = today;
            element(edit, 'p', '発注数は補充目標から未使用在庫と未入荷数を引いた目安です。個別の予定日が異なる部品は個別欄に入力します。両方が空欄なら未定です。');
        }
        const tools = element(edit, 'div', null, 'po-batch-tools');
        const search = element(tools, 'input');
        search.type = 'search'; search.placeholder = receipt ? '部品名・型番・注文番号・システム発注番号・棚番・予定日' : '部品名・型番・棚番など';
        search.setAttribute('aria-label', operation + '候補を検索');
        const all = button(tools, rescheduling ? '表示中を選択' : receiving ? '本日までを選択' : '表示中の未発注を選択', () => {
            for (const item of items) if (!item.line.hidden && !item.additional && !item.check.disabled) {
                item.check.checked = true; item.state?.();
            }
            update();
        });
        const clear = button(tools, '選択を解除', () => {
            for (const item of items) { item.check.checked = false; item.state?.(); }
            update();
        });
        const list = element(edit, 'div', null, 'po-batch-list');
        const empty = element(edit, 'p', '一致する部品はありません。');
        const bar = element(edit, 'div', null, 'po-batch-bar');
        const total = element(bar, 'strong');
        total.setAttribute('role', 'status');
        const review = element(bar, 'button', operation + '内容を確認', 'primary-btn');
        review.type = 'submit';
        const confirmation = element(dialog, 'section');
        confirmation.hidden = true;
        const message = element(dialog, 'p', '', 'po-danger');
        message.setAttribute('role', 'alert');
        const refresh = button(dialog, '一覧を更新して選び直す', () => {
            if (busy) return;
            dialog.close();
            reload(receipt ? '最新の入荷予定を確認してください。' : '最新の一覧に更新しました。数量と発注先を確認してください。');
        });
        refresh.hidden = true;
        let busy = false, discard;
        const items = rows.map(row => receipt ? receiptItem(list, row, update, today, rescheduling) : batchItem(list, row, update));
        function update() {
            if (rescheduling) {
                date.disabled = undated.checked;
                for (const item of items) item.target(undated.checked ? '' : date.value || null);
            }
            const chosen = items.filter(item => item.check.checked);
            const hidden = chosen.filter(item => item.line.hidden).length;
            const visible = items.filter(item => !item.line.hidden);
            if (receipt) date.min = chosen.reduce((day, item) => item.ordered > day ? item.ordered : day, '');
            total.textContent = '選択 ' + batchTotal(chosen.map(item => item.read()), !!receipt)
                + (hidden ? '（検索対象外 ' + hidden + '件を含む）' : '');
            review.disabled = clear.disabled = !chosen.length;
            all.disabled = !visible.some(item => !item.additional && !item.check.checked && !item.check.disabled);
            empty.hidden = !!visible.length;
        }
        search.oninput = () => {
            const terms = MaintenanceStore.normalizePartText(search.value).split(/\s+/).filter(Boolean);
            for (const item of items) item.line.hidden = !terms.every(term => item.search.includes(term));
            update();
        };
        const setMinimum = () => {
            if (rescheduling) return update();
            if (receiving) return;
            common.min = date.value;
            for (const item of items) item.due.min = date.value;
        };
        date.oninput = setMinimum;
        if (undated) undated.onchange = () => { if (undated.checked) date.value = ''; update(); };
        setMinimum();
        update();
        function requestClose() {
            if (busy || discard) return;
            if (!items.some(item => item.dirty()) && date.value === (rescheduling ? '' : today) && !reason?.value && !undated?.checked
                && !buyer?.value && !systemNumber?.input.value.trim() && !common?.value && !notes?.read().worker && !notes?.read().memo) return dialog.close();
            const focus = document.activeElement;
            discard = element(dialog, 'div', null, 'part-review-notice');
            discard.setAttribute('role', 'alertdialog');
            discard.setAttribute('aria-label', '未登録の' + operation);
            element(discard, 'strong', '登録せずに入力内容を破棄しますか？');
            const actions = element(discard, 'div', null, 'part-supplier-actions');
            const keep = button(actions, '入力に戻る', () => {
                discard.remove(); discard = null;
                edit.inert = confirmation.inert = close.disabled = refresh.disabled = false;
                focus?.focus();
            });
            button(actions, '破棄して閉じる', () => dialog.close());
            edit.inert = confirmation.inert = close.disabled = refresh.disabled = true;
            keep.focus();
        }
        // Repeated native dialog cancellations can become non-cancelable. Handle
        // Escape before the browser closes the draft or the supplier list below it.
        const leaveBatch = event => {
            event.preventDefault();
            event.stopPropagation();
            if (event.repeat || busy) return;
            if (discard) discard.querySelector('button').click();
            else if (!confirmation.hidden) back();
            else if (event.target === search && search.value) { search.value = ''; search.oninput(); }
            else requestClose();
        };
        dialog.oncancel = leaveBatch;
        dialog.onkeydown = event => { if (event.key === 'Escape' && !event.isComposing) leaveBatch(event); };
        dialog.onclose = () => dialog.remove();
        const fail = error => {
            message.textContent = error.message || '処理が完了しませんでした。内容を確認してください。';
            refresh.hidden = false;
            message.scrollIntoView({ block: 'nearest' });
        };
        const back = () => {
            confirmation.hidden = true; confirmation.replaceChildren();
            edit.hidden = false;
            title.textContent = heading;
            message.textContent = ''; refresh.hidden = true;
            review.focus();
        };
        const verify = (selected, orderedBy) => {
            if (receipt) return receipt.check();
            checkReplenishment(app, departmentId, selected);
            for (const item of selected) MaintenanceStore.orderPricing(item.orderUnitPrice,item.quantity);
            if (orderedBy && !store.getPartOrdererNames().includes(orderedBy)) {
                throw Error('発注者が変更されています。基幹社員を確認し直してください。');
            }
        };
        function showOrderPreview(selected, orderedBy, day, systemOrderNumber) {
            if (systemOrderNumber) element(confirmation, 'p', systemNumberLabel({ systemOrderNumber }), 'po-system-number');
            element(confirmation, 'p', '発注者 ' + (orderedBy || '未指定') + ' ／ 発注日 ' + displayDate(day));
            const preview = element(confirmation, 'div', null, 'po-batch-list');
            const amounts = selected.map(item => MaintenanceStore.orderPricing(item.orderUnitPrice,item.quantity));
            const unknown = amounts.filter(price => !price).length;
            const total = amounts.reduce((sum,p) => sum + BigInt(p?.orderAmount || 0),0n);
            element(confirmation, 'p', '発注額 ' + (unknown === selected.length ? '未入力' : yen(total))
                + (unknown ? '（単価未入力 ' + unknown + '件を除く）' : ''), 'po-order-price');
            const additional = selected.filter(item => item.balances.length);
            for (const item of selected) {
                const line = element(preview, 'article', null, 'po-batch-summary');
                const name = element(line, 'div');
                element(name, 'strong', item.label);
                costLine(name,{ ...item, ...MaintenanceStore.orderPricing(item.orderUnitPrice,item.quantity) });
                const gap = item.required - item.quantity;
                element(name, 'small', [item.manufacturer, item.balances.length && '追加発注',
                    gap > 0 ? '発注後も ' + amount(gap, item.unit) + ' 不足' :
                    gap < 0 ? '必要数より ' + amount(-gap, item.unit) + ' 多く発注' : ''].filter(Boolean).join(' ／ '),
                    gap || item.balances.length ? 'po-danger' : '');
                element(line, 'b', amount(item.quantity, item.unit));
                element(line, 'time', '予定日 ' + displayDate(item.dueDate), 'po-danger');
            }
            let accepted;
            if (additional.length) {
                const warning = element(confirmation, 'div', null, 'part-review-notice');
                for (const item of additional) {
                    element(warning, 'strong', item.label + '　未入荷 ' + amount(item.incoming, item.unit));
                    for (const text of item.balances) element(warning, 'small', text);
                }
                const label = element(warning, 'label', null, 'po-batch-check');
                accepted = element(label, 'input'); accepted.type = 'checkbox';
                element(label, 'strong', '入荷待ちを確認し、上記の' + additional.length + '部品を追加発注する');
            }
            const draft = element(confirmation, 'details', null, 'po-batch-draft');
            element(draft, 'summary', '発注文のプレビュー・コピーと明細のExcel出力');
            const content = element(draft, 'textarea');
            content.readOnly = true; content.rows = 7; content.setAttribute('aria-label', '発注文');
            const text = batchMessage(vendor, selected);
            content.value = text;
            const outputs = element(draft, 'div', null, 'part-supplier-actions');
            const note = element(draft, 'small', 'コピーや出力だけでは発注は登録されません。');
            note.setAttribute('role', 'status');
            const copy = button(outputs, '発注文をコピー', async () => {
                if (busy || discard || copy.disabled || !dialog.open) return;
                try { verify(selected, orderedBy); }
                catch (error) { fail(error); return; }
                copy.disabled = true;
                try {
                    await navigator.clipboard.writeText(text);
                    note.textContent = '発注文をコピーしました。宛先と内容を確認のうえ送信してください。';
                } catch {
                    note.textContent = '自動コピーできませんでした。選択した発注文をコピーしてください。';
                    content.focus(); content.select();
                } finally { copy.disabled = false; }
            });
            const excel = button(outputs, '発注明細をExcel出力', async () => {
                if (busy || discard || excel.disabled || !dialog.open) return;
                try { verify(selected, orderedBy); }
                catch (error) { fail(error); return; }
                excel.disabled = true;
                try {
                    await app.exportPartsSheet('発注明細', [['仕入先', '部品名', '型番', 'メーカー', '発注数', '単位', '希望納期'],
                        ...selected.map(item => [item.supplier, item.name, item.model, item.manufacturer,
                            item.quantity, item.unit, item.dueDate || ''])], [28, 28, 24, 24, 12, 10, 18]);
                    note.textContent = '発注明細を出力しました。登録はまだ完了していません。';
                } catch (error) { note.textContent = error.message || '発注明細を出力できませんでした。'; }
                finally { excel.disabled = false; }
            });
            element(confirmation, 'p', '業者への自動送信はありません。登録後は部品ごとに注文番号が付き、入荷処理で未使用在庫が増えます。');
            return { accepted, copy, excel };
        }
        edit.onsubmit = event => {
            event.preventDefault();
            if (busy || discard || edit.hidden || !dialog.open) return;
            setMinimum();
            const chosen = items.filter(item => item.check.checked);
            if (!chosen.length) return;
            if (!edit.checkValidity()) {
                // A selected row can be hidden by the search; reveal its invalid field.
                search.value = ''; search.oninput(); edit.reportValidity();
                return;
            }
            const orderedBy = buyer?.value, day = date.value, systemOrderNumber = systemNumber?.read();
            if (systemOrderNumber === null) return;
            const selected = chosen.map(item => {
                const row = item.read();
                return receipt ? row : { ...row, dueDate: row.dueDate || common.value };
            });
            let request, previewRows;
            try {
                verify(selected, orderedBy);
                if (rescheduling) {
                    request = { departmentId, dueDate: undated.checked ? '' : day, memo: reason.value.trim(), items: selected };
                    previewRows = store.preparePartReschedules(request);
                } else if (receiving) {
                    const { worker, memo } = notes.read();
                    request = { departmentId, date: day, worker: worker.trim(), memo: memo.trim(), items: selected };
                    previewRows = store.preparePartReceipts(request);
                }
            } catch (error) { fail(error); return; }
            message.textContent = ''; refresh.hidden = true;
            edit.hidden = true; confirmation.hidden = false;
            title.textContent = operation + '内容の確認';
            element(confirmation, 'h3', batchTotal(selected, !!receipt));
            if (rescheduling) showReschedulePreview(confirmation, previewRows, request);
            if (receiving) showReceiptPreview(confirmation, previewRows, request);
            const { accepted, copy, excel } = receipt ? {} : showOrderPreview(selected, orderedBy, day, systemOrderNumber);
            const actions = element(confirmation, 'div', null, 'po-batch-bar');
            const change = button(actions, '入力に戻る', back);
            const save = button(actions, selected.length + '件の' + (rescheduling ? '予定日を変更' : operation + 'を登録'), async () => {
                if (busy || discard || !dialog.open || !save.isConnected || (accepted && !accepted.checked)) return;
                busy = close.disabled = change.disabled = save.disabled = true;
                if (accepted) accepted.disabled = true;
                message.textContent = '保存中…'; refresh.hidden = true;
                try {
                    // Recheck after older saves have drained. Apply the ordinary single-order
                    // rules to every part in one transaction and roll back the whole selection.
                    await store.runAtomicSaveBatch(() => {
                        verify(selected, orderedBy);
                        if (rescheduling) return store.applyPartReschedules(request);
                        if (receiving) return store.applyPartReceipts(request);
                        for (const item of selected) store.applyPartOrder({
                            ...item.request, quantity: item.quantity, dueDate: item.dueDate, departmentId, orderedBy, orderUnitPrice:item.orderUnitPrice,
                            date: day, action: 'place', systemOrderNumber, confirmDuplicate: !!accepted?.checked
                        });
                    });
                } catch (error) {
                    busy = close.disabled = change.disabled = save.disabled = false;
                    if (accepted) accepted.disabled = false;
                    fail(error);
                    return;
                }
                dialog.close(); dialog.remove();
                if (store.data.currentDepartmentId !== departmentId) return;
                if (app.currentView === 'calendar') app.renderCalendar();
                saved(rescheduling ? selected.length + '件の予定日を変更しました。在庫は変わりません。'
                    : receiving ? selected.length + '件の入荷を登録し、未使用在庫に反映しました。'
                    : selected.length + '件の発注を登録しました。業者には送信していません。');
            }, 'primary-btn');
            if (accepted) {
                save.disabled = copy.disabled = excel.disabled = true;
                accepted.onchange = () => { save.disabled = copy.disabled = excel.disabled = !accepted.checked; };
            }
            title.focus(); dialog.scrollTop = 0;
        };
        edit.noValidate = true;
        dialog.showModal();
        title.focus();
    }

    function appendOrderActions(app, article, order, { target, departmentId, saved, deliveryDate, byReceipt, allowReassign = false }) {
        const pending = MaintenanceStore.partOrderStatus(order).remaining > 0;
        const canCorrect = order.received && byReceipt?.(order).some(m => m.id);
        if (!target || (!pending && !allowReassign && !canCorrect) || order.detachedPart) return;
        const part = target(order);
        if (!part) {
            element(article, 'small', '部品または注文の登録内容を確認してください（参照のみ）。');
            return;
        }
        const signature = JSON.stringify(order), cardId = part.stockCardId;
        const open = action => {
            if (store.data.currentDepartmentId !== departmentId) return saved('部署を確認してください。');
            if (document.getElementById('part-order-dialog')) return;
            const live = (store.activeData.partOrders || []).find(o => o.id === order.id);
            const latest = live && orderActionTarget()(live);
            if (!latest || latest.stockCardId !== cardId || JSON.stringify(live) !== signature) {
                saved('発注内容が変わりました。最新の一覧から選び直してください。');
                return;
            }
            app.openPartOrderDialog(latest, action, live, departmentId, '', {
                saved: notice => saved(notice, article), deliveryDate
            });
        };
        const buttons = element(article, 'div', null, 'po-row-actions');
        if (pending) {
            button(buttons, '入荷処理', () => open('receive'), 'primary-btn');
            button(buttons, '予定日変更', () => open('reschedule'));
            button(buttons, '納期確認メール', () => app.openPartOutlookDraft({
                departmentId, orders: [order]
            }), 'secondary-btn po-mail-action');
        }
        if (canCorrect) button(buttons, '入荷訂正・取消', () => open('correct'));
        if (allowReassign) {
            button(buttons, order.orderedBy ? '発注者を訂正' : '発注者を登録', () => open('changeOrderer'));
            systemNumberAction(buttons, order, open);
            button(buttons, MaintenanceStore.orderExpense(order) ? '発注単価を訂正' : '発注単価を登録', () => open('changeOrderPrice'));
        }
    }

    // Keep a directory search on the same purchase when opening a supplier
    // report or its calendar. Only an unambiguous card can contribute a shelf.
    function orderSearchText(order, company, card) {
        return MaintenanceStore.normalizePartText([orderNumber(order), order.id, order.systemOrderNumber, order.quotationNumber, order.name, order.model,
            order.supplier, company?.label, order.orderedBy || '未指定', order.contact, order.date,
            card?.shelf, card?.useLocation, card?.manufacturer].join(' '));
    }
    function matchesOrder(order, text, terms) {
        return terms.every(term => term === '発注者未指定' ? !order.orderedBy : text.includes(term)
            || MaintenanceStore.partCompanyKey(order.supplier).includes(MaintenanceStore.partCompanyKey(term)));
    }
    P.partOrderMatcher = function (companyOf) {
        const target = orderActionTarget(), cache = new Map();
        return (order, terms) => {
            if (!terms.length) return true;
            if (!cache.has(order)) cache.set(order, orderSearchText(order, companyOf?.(order), target(order)));
            return matchesOrder(order, cache.get(order), terms);
        };
    };

    P.renderSupplierOrders = function (parent, orders, { departmentId, saved, state = {}, dueScope, openSchedule,
        match = this.partOrderMatcher(), orderQuery, companyName } = {}) {
        const section = element(parent, 'section', null, 'po-vendor-orders');
        element(section, 'h3', (companyName || 'この業者') + 'の発注状況（全担当者）');
        if (orderQuery) element(section, 'small', '注文の絞り込み　' + orderQuery, 'po-vendor-filter-note');
        if (!orders.length) {
            element(section, 'small', 'この業者への発注記録はありません。');
            return;
        }
        const history = [...orders].reverse().sort((a, b) => String(b.date).localeCompare(String(a.date)));
        const pending = history.filter(o => MaintenanceStore.partOrderStatus(o).remaining > 0);
        const late = pending.filter(o => MaintenanceStore.partOrderStatus(o).overdue);
        const closed = history.filter(o => !MaintenanceStore.partOrderStatus(o).remaining);
        const dateCheck = deliveryChecks(MaintenanceStore.toLocalDateString())[dueScope];
        const waiting = dateCheck ? [dueScope === 'dueToday' ? '本日入荷予定' : dueScope === 'dueWeek' ? '今日から7日' : '納期未定',
            pending.filter(order => MaintenanceStore.partDeliveryPlan(order).some(dateCheck))] : ['未入荷', pending];
        const filters = [['発注合計', history], waiting, ['納期超過', late], ['入荷済み・取消', closed]];
        const tabs = element(section, 'div', null, 'po-vendor-filters');
        tabs.setAttribute('role', 'group');
        tabs.setAttribute('aria-label', '注文の状態');
        const search = element(section, 'input', null, 'po-vendor-query');
        search.type = 'search';
        search.placeholder = orderQuery ? 'この会社の注文を絞り込む' : '注文番号・システム発注番号・発注者・部品名・型番・棚番';
        search.setAttribute('aria-label', 'この業者の注文を検索');
        search.value = state.query || '';
        const schedule = pending.length && openSchedule && element(section, 'div', null, 'po-vendor-views');
        if (schedule) {
            const open = calendar => openSchedule(state.tab === 2 ? 'overdue' : state.tab === 1 && dateCheck ? dueScope : 'all', calendar);
            button(schedule, 'この会社の入荷予定表', () => open(false), 'secondary-btn po-open-schedule');
            button(schedule, 'カレンダー', () => open(true), 'secondary-btn po-open-calendar');
        }
        const result = element(section, 'div', null, 'po-vendor-results');
        result.setAttribute('aria-live', 'polite');
        const byReceipt = store.getPartReceiptIndex();
        const target = saved && orderActionTarget();
        if (!filters[state.tab]?.[1].length) state.tab = pending.length ? 1 : 0;
        const render = () => {
            state.query = search.value;
            const terms = MaintenanceStore.normalizePartText(search.value).split(/\s+/).filter(Boolean);
            const matches = order => match(order, terms);
            const groups = filters.map(([label, entries], i) => {
                const rows = terms.length ? entries.filter(matches) : entries;
                const tab = tabs.children[i];
                tab.setAttribute('aria-pressed', String(i === state.tab));
                tab.textContent = label + ' ' + rows.length + '件';
                tab.disabled = !rows.length && i !== state.tab;
                return rows;
            });
            const rows = groups[state.tab];
            const checks = deliveryChecks(MaintenanceStore.toLocalDateString());
            const check = state.tab === 2 ? checks.overdue : state.tab === 1 ? dateCheck : null;
            if (schedule) {
                schedule.hidden = state.tab === 3;
                const hasPending = rows.some(order => MaintenanceStore.partOrderStatus(order).remaining > 0);
                for (const action of schedule.children) action.disabled = !hasPending;
            }
            result.replaceChildren();
            result.scrollTop = 0;
            if (!rows.length) element(result, 'small', 'この状態に該当する注文はありません。');
            let shown = 0;
            const appendPage = (limit = 20) => {
                const page = rows.slice(shown, shown + limit);
                for (const row of page) {
                    const article = element(result, 'article');
                    element(article, 'b', partLabel(row));
                    orderInfo(article, row, byReceipt, check);
                    appendOrderActions(this, article, row, { target, departmentId, saved, byReceipt,
                        deliveryDate: singleDay(MaintenanceStore.partDeliveryPlan(row), check) });
                }
                shown += page.length;
                state.shown = shown;
                if (shown < rows.length) {
                    const more = button(result, '続きを表示（残り' + (rows.length - shown) + '件）', () => {
                        more.remove(); appendPage();
                    });
                }
            };
            appendPage(Math.max(20, state.shown || 0));
        };
        filters.forEach(([label], i) => button(tabs, label, () => { state.tab = i; state.shown = 0; render(); }, 'po-vendor-tab'));
        search.oninput = () => { state.shown = 0; render(); };
        render();
    };

    const buyerStates = {
        all: '合計', pending: '入荷待ち', partial: '一部入荷', overdue: '納期超過', complete: '入荷済み', cancelled: '取消'
    };
    const buyerOptions = { ...buyerStates, all: 'すべて', dueToday: '本日入庫予定', dueWeek: '今日から7日', undated: '納期未定',
        rescheduled: '予定変更あり' };
    const buyerName = order => order.orderedBy || '';
    const buyerLabel = person => person === null ? '全員' : person || '発注者未指定';

    // A group has a stable lookup key and a separate display name. Null is the
    // whole report. An empty string means the order has no buyer / supplier.
    function reportGroups(source, previous, previousLabel) {
        if (source.companies) {
            const companies = new Map(source.companies.map(group => [group.key, group]));
            if (previous && !companies.has(previous)) {
                companies.set(previous, { key: previous, label: previousLabel || previous, note: '要確認' });
            }
            const sorted = [...companies.values()].filter(group => group.key)
                .sort((a, b) => a.label.localeCompare(b.label, 'ja', { numeric: true }));
            const listed = sorted.filter(group => !group.note).map(group => group.key);
            const other = sorted.filter(group => group.note).map(group => group.key);
            return {
                heading: '仕入先',
                primary: '業者一覧に登録済み', secondary: '一覧外・要確認・未設定',
                listed: new Set(listed), names: [...listed, ...other, ''],
                label: key => key === null ? '全仕入先' : companies.get(key)?.label || '仕入先未設定',
                note: key => companies.get(key)?.note || '',
                help: '同じ会社の担当者が複数いても、注文は1回だけ数えます。'
            };
        }
        const core = new Set(source.core);
        const former = new Set(source.orders.map(buyerName).filter(name => name && !core.has(name)));
        if (previous && !core.has(previous)) former.add(previous);
        return {
            heading: '発注者', title: '発注者別の件数　基幹社員 ' + core.size + '名',
            primary: '基幹社員', secondary: '名簿外・未指定', listed: core,
            names: [...core, ...[...former].sort((a, b) => a.localeCompare(b, 'ja')), ''],
            label: buyerLabel, note: key => key && !core.has(key) ? '名簿外' : '',
            help: core.size ? '' : '「連絡帳 人名管理」で基幹社員を設定できます。'
        };
    }

    function reportOrders({ orders, today, companies, cards }) {
        const delivery = MaintenanceStore.partDeliveryFilters(today);
        return orders.map((order, index) => {
            const { remaining, overdue, label } = MaintenanceStore.partOrderStatus(order, today);
            const pending = remaining > 0;
            const plan = pending ? MaintenanceStore.partDeliveryPlan(order) : [];
            const flags = { all: true, pending, partial: pending && order.received > 0, overdue,
                complete: !pending && !order.cancelledOn, cancelled: !!order.cancelledOn, rescheduled: changesFor(order).length > 0 };
            for (const [key, match] of Object.entries(delivery)) flags[key] = plan.some(match);
            const company = companies?.[index];
            const group = company?.key ?? buyerName(order);
            const shelf = cards[index]?.shelf || '';
            const text = orderSearchText(order, company, cards[index]);
            return { order, group, company, remaining, flags, label, plan, text, shelf, actionable: !!cards[index],
                cardId: cards[index]?.id, stock: cards[index]?.stock };
        }).sort((a, b) => Number(b.flags.pending) - Number(a.flags.pending)
            || (a.flags.pending && (a.plan[0]?.dueDate || '9999-12-31').localeCompare(b.plan[0]?.dueDate || '9999-12-31'))
            || String(b.order.date).localeCompare(String(a.order.date))
            || String(a.order.id).localeCompare(String(b.order.id), 'ja', { numeric: true }));
    }

    function reportCounts(entries, names) {
        const counts = new Map();
        for (const name of [null, ...names]) counts.set(name, Object.fromEntries(Object.keys(buyerOptions).map(key => [key, 0])));
        for (const { group, flags } of entries) {
            const groupCounts = counts.get(group);
            for (const key of Object.keys(buyerOptions)) {
                if (!flags[key]) continue;
                counts.get(null)[key]++;
                groupCounts[key]++;
            }
        }
        return counts;
    }

    function exportMonthlyReceipts(app, entries, group) {
        const rows = [['実入荷月','入荷日','注文番号','システム発注番号','発注日','仕入先','発注者','部品名','型番','当月入荷数','単位','発注単価(円)','当月入荷額(円)']];
        for (const {order} of entries) {
            const line = group.details.get(order);
            rows.push([group.month || '入荷日不明', line.dates.join(' ／ '), orderNumber(order), order.systemOrderNumber || '',
                order.date, order.supplier || '', order.orderedBy || '', order.name, order.model || '',
                line.quantity, order.unit, line.unitPrice ?? '', line.amount ?? '']);
        }
        return app.exportPartsSheet('実入荷明細',rows,[16,34,20,22,16,28,18,32,24,16,10,18,18]);
    }

    function supplierDeliveryReport(parent, expanded) {
        const section = element(parent,'details',null,'po-vendor-performance');
        const toggle = element(section,'summary','業者別の納期実績');
        element(section,'small','入荷1回ごとに、当初予定と入荷処理時の予定を比較します。平均は発注から入荷までの暦日です。遵守率は各予定日までに届いた割合で、日付不明分は除きます。延期は同じ注文の同じ変更を1回と数えます。');
        const list = element(section,'div',null,'po-performance-list');
        section.open = expanded;
        let draw;
        section.ontoggle = () => { if (section.open) draw?.(); };
        const days = n => n == null ? '不明' : n + '日';
        return (entries, scheduled, receiptsFor, month, today) => {
            section.hidden = scheduled;
            list.replaceChildren();
            draw = () => {
                if (scheduled || !section.open || list.childElementCount) return;
                const companies = new Map();
                let missing = 0;
                for (const {order,company} of entries) {
                    if (!order.received) continue;
                    const events = MaintenanceStore.datedPartReceipts(order,receiptsFor,today,{compareSchedule:true});
                    if ((!month || !month.month) && events.reduce((n,r) => n+r.quantity,0) < order.received) missing++;
                    for (const row of events) {
                        if (month && row.day.slice(0,7) !== month.month) continue;
                        if (!companies.has(company.key)) companies.set(company.key,{label:company.label || '仕入先未設定',rows:[]});
                        companies.get(company.key).rows.push({...row,order});
                    }
                }
                if (missing) element(list,'p','実入荷日を確認できない数量がある注文 ' + missing + '件。日付不明の入荷は集計対象外です。');
                if (!companies.size) element(list,'p','この条件で実入荷日を確認できる記録はありません。');
                for (const {label,rows} of [...companies.values()].sort((a,b)=>a.label.localeCompare(b.label,'ja'))) {
                    const valid = rows.filter(r => r.leadDays !== null);
                    const due = rows.filter(r => r.lateDays !== null);
                    const late = due.filter(r => r.lateDays > 0).length;
                    const initial = rows.filter(r => r.initialLateDays != null);
                    const initiallyLate = initial.filter(r => r.initialLateDays > 0).length;
                    const postponed = new Set(initial.flatMap(r => r.postponements.map(i => JSON.stringify([r.order.id,i]))));
                    const firstRate = initial.length ? ((1 - initiallyLate/initial.length)*100).toFixed(1)+'%' : '—';
                    const rate = due.length ? ((due.length-late)*100/due.length).toFixed(1)+'%' : '—';
                    const mean = valid.length ? days((valid.reduce((s,r)=>s+r.leadDays,0)/valid.length).toFixed(1)) : '—';
                    const card = element(list,'details');
                    const heading = element(card,'summary');
                    element(heading,'strong',label + '　入荷 ' + rows.length + '回');
                    const facts = element(heading,'span',null,'po-performance-data');
                    element(facts,'span','平均入荷日数 ' + mean);
                    element(facts,'span','当初予定の遵守率 ' + firstRate + (initial.length ? '（' + (initial.length-initiallyLate) + '/' + initial.length + '回）' : ''));
                    element(facts,'span','延期 ' + (initial.length ? postponed.size + '回' : '—'),postponed.size ? 'po-performance-late' : '');
                    if (initial.length !== rows.length) element(facts,'span','当初予定不明 ' + (rows.length-initial.length) + '回');
                    element(facts,'span','入荷時の納期遵守率 ' + rate + (due.length ? '（' + (due.length-late) + '/' + due.length + '回）' : ''));
                    element(facts,'span','遅延 ' + late + '回',late ? 'po-performance-late' : '');
                    if (due.length !== rows.length) element(facts,'span','予定日不明 ' + (rows.length-due.length) + '回');
                    card.ontoggle = () => {
                        if (!card.open || card.childElementCount > 1) return;
                        const records = element(card,'ol');
                        for (const r of rows.sort((a,b)=>b.day.localeCompare(a.day))) {
                            const item = element(records,'li');
                            element(item,'b',r.day + '　' + partLabel(r.order) + '　' + amount(r.quantity,r.order.unit));
                            element(item,'small',[orderNumber(r.order), '発注 ' + r.order.date, '入荷まで ' + days(r.leadDays),
                                r.dueDate ? '入荷時の予定 ' + r.dueDate : '予定日不明',
                                r.lateDays == null ? '' : r.lateDays ? days(r.lateDays) + '遅延' : '納期内'].filter(Boolean).join(' ／ '));
                            const original = r.initialDueDate ? ['当初予定 ' + r.initialDueDate,
                                '延期 ' + r.postponements.length + '回',
                                r.initialLateDays ? '当初から ' + days(r.initialLateDays) + '遅延' : '当初の納期内'].join(' ／ ')
                                : '当初予定を特定できないため、当初の遵守率・延期回数から除外';
                            element(item,'small',original,r.initialLateDays ? 'po-initial-delay' : 'po-initial-due');
                        }
                    };
                }
            };
            draw();
        };
    }

    function createOrderSpend(parent, app, isCurrent, selectMonth) {
        const box = element(parent,'details',null,'po-amount-report');
        const heading = element(box,'summary');
        const toolbar = element(box,'div',null,'po-amount-choices');
        const tableWrap = element(box,'div',null,'po-amount-scroll');
        tableWrap.tabIndex = 0;
        const note = element(box,'small');
        const missing = (amount,count,unknown) => count && count === unknown ? '—' : yen(amount);
        const explain = (amount,count,unknown) => missing(amount,count,unknown)
            + (unknown ? '（単価未入力 ' + unknown + '件を除く）' : '');
        let mode = 'month', entries = [], receipts;
        const tabs = {month:'月別', supplier:'業者別', buyer:'社員別', receipt:'入荷月別'};
        const exportButton = button(box,'入荷月別をExcel出力',async () => {
            if (exportButton.disabled || !isCurrent()) return;
            const number = n => n <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(n) : String(n);
            const value = (n,count,unknown) => count && count === unknown ? '' : number(n);
            const rows = [['入荷月・集計','注文件数','入荷額(円)','発注残額(円)','単価未入力(件)']];
            for (const group of receipts.months) rows.push([group.month || '入荷日不明',group.count,
                value(group.amount,group.count,group.unknown),'',group.unknown]);
            rows.push(['入荷済合計',receipts.receivedCount,value(receipts.received,receipts.receivedCount,receipts.missingReceived),'',receipts.missingReceived],
                ['未入荷合計（取消分を除く）',receipts.pendingCount,'',value(receipts.pending,receipts.pendingCount,receipts.missingPending),receipts.missingPending]);
            exportButton.disabled = true;
            try { await app.exportPartsSheet('入荷月別金額',rows,[32,14,20,20,20]); }
            catch (error) { app.showToast('Excel出力に失敗しました。' + error.message,'error'); }
            finally { exportButton.disabled = false; }
        }, 'secondary-btn po-receipt-export');
        exportButton.hidden = true;
        const empty = label => ({label,count:0,unknown:0,original:0n,net:0n});
        const add = (group,order) => {
            group.count++;
            const pricing = MaintenanceStore.orderExpense(order);
            if (pricing) {
                group.original += BigInt(pricing.orderAmount);
                group.net += BigInt(pricing.net);
            } else group.unknown++;
            return group;
        };
        const sum = (row,field) => row.unknown === row.count ? '—' : yen(row[field]);
        function draw() {
            tableWrap.replaceChildren();
            if (!entries.length || !box.open || box.hidden) return;
            exportButton.hidden = mode !== 'receipt';
            note.textContent = mode === 'receipt'
                ? '表示中の注文を訂正後の入荷日で集計。発注月の絞り込みも有効です。月を押すと実入荷明細が開きます。同じ月の分納は注文ごとに1件。入荷日不明は別枠です。入荷額は発注時の単価で計算し、注文ごとの累計を円に丸めた差額を各月に配分します。発注残額は未入荷分のみです。'
                : '表示中の注文を発注日で集計します。分納も1件。未入力の単価は金額に含めません。取消後は取り消した残数を除きます。';
            if (mode === 'receipt') {
                const table = element(tableWrap,'table',null,'po-receipt-months');
                table.setAttribute('aria-label','入荷月別の金額');
                const head = element(element(table,'thead'),'tr');
                for (const title of ['入荷月','注文件数','入荷額','単価未入力']) element(head,'th',title).scope='col';
                const body = element(table,'tbody');
                for (const group of receipts.months) {
                    const tr = element(body,'tr');
                    const cell = element(tr,'th');
                cell.scope = 'row';
                const pick = button(cell,group.month || '入荷日不明',() => {
                    if (isCurrent('絞り込み')) selectMonth(group.month || 'unknown');
                }, 'secondary-btn po-pick-month');
                pick.title = 'この月の実入荷明細を表示';
                    element(tr,'td',group.count + '件');
                    element(tr,'td',missing(group.amount,group.count,group.unknown));
                    element(tr,'td',group.unknown + '件');
                }
                if (!receipts.months.length) element(element(body,'tr'),'td','入荷済みの注文はありません。').colSpan=4;
                return;
            }
            const companies = mode === 'supplier' && app.getPartOrderCompanies(entries.map(e => e.order));
            const grouped = new Map();
            entries.forEach(({order}, i) => {
                const {key,label} = mode === 'supplier' ? companies[i] : mode === 'buyer'
                    ? {key:buyerName(order),label:buyerLabel(buyerName(order))}
                    : MaintenanceStore.validOrderDay(order.date) ? {key:order.date.slice(0,7),label:order.date.slice(0,7)}
                    : {key:'',label:'発注日不明'};
                if (!grouped.has(key)) grouped.set(key, empty(label || '仕入先未設定'));
                add(grouped.get(key),order);
            });
            const table = element(tableWrap,'table');
            table.setAttribute('aria-label',tabs[mode] + 'の発注金額');
            const head = element(element(table,'thead'),'tr');
            for (const name of [tabs[mode],'件数','発注額','取消後','単価未入力']) element(head,'th',name).scope='col';
            const body = element(table,'tbody');
            const rows = [...grouped.values()].sort((a,b) => mode === 'month' ? b.label.localeCompare(a.label,'ja')
                : a.net !== b.net ? (b.net > a.net ? 1 : -1) : a.label.localeCompare(b.label,'ja',{numeric:true}));
            for (const row of rows) {
                const tr = element(body, 'tr');
                element(tr,'th',row.label).scope = 'row';
                for (const text of [row.count+'件',sum(row,'original'),sum(row,'net'),row.unknown+'件']) element(tr,'td',text);
            }
        }
        for (const [key,label] of Object.entries(tabs)) {
            const tab = button(toolbar,label,() => {
                mode = key;
                for (const b of toolbar.children) b.setAttribute('aria-pressed',String(b === tab));
                draw();
            });
            tab.setAttribute('aria-pressed',String(mode === key));
        }
        box.ontoggle = draw;
        return (items, schedule, receiptsFor) => {
            entries = schedule ? [] : items;
            box.hidden = !entries.length;
            const total = entries.reduce((group,item) => add(group,item.order),empty('合計'));
            receipts = MaintenanceStore.receiptSpend(entries.map(e => e.order), receiptsFor);
            heading.textContent = '発注金額　' + sum(total,'original')
                + (total.net !== total.original ? ' ／ 取消後 ' + sum(total,'net') : '')
                + (total.unknown ? ' ／ 単価未入力 ' + total.unknown + '件' : '') + '　月別・業者別・社員別・入荷月別';
            const balances = element(heading,'span',null,'po-spend-balance');
            element(balances,'span','入荷額 ' + explain(receipts.received,receipts.receivedCount,receipts.missingReceived));
            element(balances,'span','発注残額 ' + explain(receipts.pending,receipts.pendingCount,receipts.missingPending));
            draw();
        };
    }

    function exportOrderDetails(app, entries, bySupplier) {
        const rows = [['発注者', '注文番号', '発注日', '部品名', '型番', '仕入先', '状態', '発注数', '入荷済数', '未入荷数', '取消数', '単位', '入荷予定日・未入荷数', '取消日']];
        const widths = [21, 24, 16, 30, 24, 28, 20, 11, 12, 12, 12, 10, 44, 16];
        if (bySupplier) {
            rows[0][5] = '発注時の仕入先';
            rows[0].unshift('集計先', '登録状況');
            widths.unshift(28, 16);
        }
        const history = entries.some(entry => entry.flags.rescheduled);
        if (history) {
            rows[0].push('予定変更回数', '最終変更日時', '最終変更前の予定', '最終変更後の予定', '最終変更メモ');
            widths.push(14, 24, 42, 42, 36);
        }
        const quoted = entries.some(({ order }) => order.quotationNumber);
        if (quoted) { rows[0].push('見積番号'); widths.push(24); }
        const numbered = entries.some(({ order }) => order.systemOrderNumber);
        if (numbered) { rows[0].push('システム発注番号'); widths.push(26); }
        const priced = entries.some(({order}) => MaintenanceStore.orderExpense(order));
        if (priced) {
            rows[0].push('入荷額(円)','発注残額(円)','発注単価(円)','発注額(円)','取消後の発注額(円)');
            widths.push(18,18,18,18,22);
        }
        for (const { order, company, remaining, flags, label, plan } of entries) {
            rows.push([buyerLabel(buyerName(order)), orderNumber(order), order.date, order.name, order.model || '',
                order.supplier || '', label + (flags.overdue ? '・納期超過' : ''), order.quantity, order.received, remaining,
                flags.cancelled ? order.quantity - order.received : 0, order.unit,
                plan.map(d => (d.dueDate || '未定') + ' ' + amount(d.quantity, order.unit)).join(' ／ '), order.cancelledOn || '']);
            if (bySupplier) rows[rows.length - 1].unshift(company.label, company.key ? company.note || '登録済み' : '未設定');
            if (history) {
                const changes = changesFor(order), last = changes.at(-1);
                rows.at(-1).push(changes.length, last ? new Date(last.changedAt).toLocaleString('ja-JP') : '',
                    last ? planLabel(last.from, order.unit) : '', last ? planLabel(last.to, order.unit) : '', last?.memo || '');
            }
            if (quoted) rows.at(-1).push(order.quotationNumber || '');
            if (numbered) rows.at(-1).push(order.systemOrderNumber || '');
            if (priced) {
                const charge = MaintenanceStore.orderExpense(order);
                const balance = MaintenanceStore.orderBalance(order,charge);
                rows.at(-1).push(balance.receivedAmount ?? '',balance.outstanding ?? '',
                    charge?.orderUnitPrice ?? '未入力',charge?.orderAmount ?? '',charge?.net ?? '');
            }
        }
        return app.exportPartsSheet(bySupplier ? '仕入先別注文' : '社員別注文', rows, widths);
    }

    function renderOrderTable(container, counts, groups, selection, show) {
        const table = element(container, 'table');
        table.setAttribute('aria-label', groups.heading + 'ごとの注文件数');
        const head = element(element(table, 'thead'), 'tr');
        for (const label of [groups.heading, ...Object.values(buyerStates)]) element(head, 'th', label).scope = 'col';
        const body = element(table, 'tbody');
        for (const [group, totals] of counts) {
            const row = element(body, 'tr');
            if (group === null) row.className = 'po-buyer-total';
            if (group === selection.name) row.classList.add('po-buyer-selected');
            const title = element(row, 'th');
            title.scope = 'row';
            const name = groups.label(group);
            const pick = button(title, name, () => show(group, 'all'), 'po-buyer-name');
            pick.setAttribute('aria-label', name + 'の注文をすべて表示');
            const note = groups.note(group);
            if (note) element(title, 'small', note);
            for (const [key, label] of Object.entries(buyerStates)) {
                const cell = element(row, 'td');
                const count = totals[key];
                const link = button(cell, '', () => show(group, key), 'po-buyer-count');
                link.dataset.state = key;
                link.setAttribute('aria-label', name + 'の' + label + ' ' + count + '件');
                link.setAttribute('aria-pressed', String(group === selection.name && key === selection.status));
                link.disabled = count === 0;
                element(link, 'span', label);
                element(link, 'b', count);
            }
        }
    }

    const scheduleStates = {
        all: '未入荷すべて', overdue: '納期超過', dueToday: '本日入庫予定', dueWeek: '今日から7日',
        undated: '納期未定', partial: '一部入荷の注文', rescheduled: '予定変更ありの注文'
    };

    // An order is one row in the order report, but each open installment is
    // one line in the receiving schedule. Never repeat the full order balance.
    function scheduleRows(entries, today, from, to) {
        const checks = deliveryChecks(today);
        const rows = [];
        for (const entry of entries) {
            for (const day of entry.plan) {
                const { dueDate, quantity } = day;
                if ((from || to) && (!dueDate || (from && dueDate < from) || (to && dueDate > to))) continue;
                const flags = { all: true, partial: entry.flags.partial, rescheduled: entry.flags.rescheduled };
                for (const [key, match] of Object.entries(checks)) flags[key] = match(day);
                const label = flags.overdue ? '納期超過' : flags.dueToday ? '本日' : flags.undated ? '納期未定' : '入荷待ち';
                rows.push({ entry, dueDate, quantity, label, flags });
            }
        }
        return rows.sort((a, b) => (a.dueDate || '9999-12-32').localeCompare(b.dueDate || '9999-12-32')
            || String(a.entry.order.supplier || '').localeCompare(b.entry.order.supplier || '', 'ja', { numeric: true })
            || a.entry.shelf.localeCompare(b.entry.shelf, 'ja', { numeric: true }));
    }

    // A purchase keeps its original contact even after a handover. Never join two
    // different desks just because their contact names look alike.
    function scheduleContactFilter(parent) {
        const field = element(parent, 'label', '窓口（発注時）', 'po-schedule-contact');
        const select = element(field, 'select');
        field.hidden = true;
        select.id = 'po-schedule-contact';
        let company, chosen = '', description = '';
        const key = ({ order }) => JSON.stringify([String(order.supplierContactId ?? ''), order.contact || '',
            ...(!order.supplierContactId ? [order.email, order.phone, order.mobile, order.fax] : [])]);
        const clear = () => { chosen = description = ''; };
        return {
            field, select, clear,
            apply(entries, name) {
                if (company !== name) { company = name; clear(); }
                if (!name) { field.hidden = true; return { entries }; }
                const desks = new Map();
                for (const entry of entries) desks.set(key(entry), entry.order);
                const labels = new Map(), counts = new Map(), seen = new Map(), titles = new Map();
                for (const [id, order] of desks) {
                    const text = order.contact || order.email || order.phone || order.mobile || '窓口未記録';
                    labels.set(id, text);
                    counts.set(text, (counts.get(text) || 0) + 1);
                }
                select.replaceChildren(new Option('全窓口（' + desks.size + '）', ''));
                for (const [id, order] of desks) {
                    const text = labels.get(id);
                    const detail = counts.get(text) > 1 && [order.email, order.phone, order.mobile, order.fax].find(v => v && v !== text);
                    const label = detail ? text + ' ／ ' + detail : text;
                    const n = (seen.get(label) || 0) + 1;
                    seen.set(label, n);
                    const title = label + (n > 1 ? '（' + n + '）' : '');
                    if (id === chosen) description = title;
                    titles.set(id, title);
                    select.add(new Option(title, id));
                }
                // Finishing the last line for a contact must not switch silently
                // to a different one when the report refreshes.
                if (chosen && !desks.has(chosen)) select.add(new Option(description + '（未入荷なし）', chosen));
                select.value = chosen;
                field.hidden = !chosen && desks.size <= 1;
                return {
                    entries: chosen ? entries.filter(entry => key(entry) === chosen) : entries,
                    describe(rows) {
                        if (chosen) return description;
                        const actual = new Set(rows.map(row => key(row.entry)));
                        if (actual.size === 1) return titles.get([...actual][0]);
                        return actual.size ? actual.size + '窓口' : '';
                    }
                };
            },
            change() { chosen = select.value; }
        };
    }

    function scheduleSummary(title, name, rows) {
        const orders = new Set(), totals = new Map();
        for (const { entry, quantity } of rows) {
            orders.add(entry);
            const unit = entry.order.unit;
            const count = Number.isSafeInteger(quantity) && quantity > 0 ? BigInt(quantity) : null;
            totals.set(unit, count === null || totals.get(unit) === null ? null : (totals.get(unit) || 0n) + count);
        }
        const quantities = [...totals].map(([unit, n]) => amount(n?.toLocaleString('ja-JP'), unit));
        title.replaceChildren();
        for (const text of [name, '注文' + orders.size + '件', '入荷予定' + rows.length + '件', ...quantities]) {
            if (title.childNodes.length) title.append('　');
            element(title, 'span', text);
        }
    }

    const weekday = date => date ? '日月火水木金土'[new Date(date + 'T00:00:00').getDay()] : '';

    function scheduleLine(app, parent, { entry, dueDate, quantity, label, flags }, options) {
        const { order, company, shelf } = entry;
        const row = element(parent, 'article', null, 'po-due-line');
        const day = element(row, 'div', null, 'po-due-date');
        if (dueDate) {
            element(day, 'time', displayDate(dueDate) + '（' + weekday(dueDate) + '）').dateTime = dueDate;
        }
        element(day, 'span', label, flags.overdue ? 'po-danger' : flags.dueToday ? 'po-state' : '');
        const part = element(row, 'div', null, 'po-due-item');
        element(part, 'h4', partLabel(order));
        const info = element(part, 'small');
        for (const text of [orderNumber(order), systemNumberLabel(order), quotationLabel(order), order.supplier || '仕入先未設定', order.contact,
            ordererLabel(order) || '発注者未指定', shelf && '棚番 ' + shelf]) {
            if (!text) continue;
            if (info.childNodes.length) info.append('　');
            element(info, 'span', text);
        }
        if (company && (company.note || company.label !== order.supplier)) {
            element(part, 'small', '集計先 ' + company.label + (company.note ? '（' + company.note + '）' : ''));
        }
        deliveryHistory(part, order);
        element(row, 'strong', amount(quantity, order.unit), 'po-due-qty');
        appendOrderActions(app, row, order, { ...options, deliveryDate: dueDate });
    }

    // The calendar and the detail list share the same open installments. Return
    // only the visible selection so exports, inquiries and bulk actions agree.
    function createArrivalCalendar(parent, redraw, receiveItem) {
        const panel = element(parent, 'section', null, 'po-calendar');
        panel.id = 'po-arrival-calendar';
        panel.setAttribute('aria-label', '入荷予定の月間カレンダー');
        const nav = element(panel, 'div', null, 'po-cal-nav');
        let month = '', selected = null, currentMonth;
        const monthLabel = key => key.slice(0, 4) + '年' + Number(key.slice(5)) + '月';
        const move = next => {
            month = next;
            selected = null;
            redraw();
        };
        const offset = step => {
            const date = new Date(month + '-01T00:00:00Z');
            date.setUTCMonth(date.getUTCMonth() + step);
            move(date.toISOString().slice(0, 7));
        };
        const prev = button(nav, '前月', () => offset(-1));
        const jump = element(nav, 'select');
        jump.setAttribute('aria-label', '入荷予定の表示月（予定のある月に移動）');
        jump.onchange = () => move(jump.value);
        const next = button(nav, '翌月', () => offset(1));
        button(nav, '今月', () => move(currentMonth));
        const count = element(nav, 'strong');
        count.setAttribute('role', 'status');
        const choose = day => {
            selected = day;
            redraw(true);
        };
        const unknown = button(nav, '', () => choose(''), 'secondary-btn po-cal-undated');
        const grid = element(panel, 'div', null, 'po-cal-grid');
        const guide = element(panel, 'div', null, 'po-cal-guide');
        const help = element(guide, 'span');
        const late = element(guide, 'span', '納期超過', 'po-cal-late');
        function render(rows, today, rangeMonth) {
            currentMonth = today.slice(0, 7);
            const months = new Map(), days = new Map();
            for (const row of rows) {
                const date = row.dueDate || '';
                if (!days.has(date)) days.set(date, []);
                days.get(date).push(row);
                if (!date) continue;
                const key = date.slice(0, 7);
                months.set(key, (months.get(key) || 0) + 1);
            }
            // scheduleRows is sorted by due date. Prefer this month, then the
            // nearest future month or the last overdue month on first display.
            if (!month) {
                const keys = [...months.keys()];
                month = keys.find(key => key >= currentMonth) || keys.at(-1) || rangeMonth || currentMonth;
                if (!keys.length && days.has('')) selected = '';
            }
            prev.disabled = month === '0000-01';
            next.disabled = month === '9999-12';
            jump.replaceChildren();
            for (const key of [...new Set([...months.keys(), month])].sort()) {
                jump.add(new Option(monthLabel(key), key));
            }
            jump.value = month;
            jump.disabled = jump.length === 1;
            count.textContent = '月内 ' + (months.get(month) || 0) + '件';
            unknown.textContent = '納期未定 ' + (days.get('')?.length || 0) + '件';
            unknown.hidden = !days.has('') && selected !== '';
            unknown.setAttribute('aria-pressed', String(selected === ''));
            grid.replaceChildren();
            for (const name of '日月火水木金土') element(grid, 'span', name, 'po-cal-weekday');
            const first = new Date(month + '-01T00:00:00Z');
            const start = first.getUTCDay();
            first.setUTCMonth(first.getUTCMonth() + 1, 0);
            const length = first.getUTCDate();
            for (let i = 0; i < Math.ceil((start + length) / 7) * 7; i++) {
                const n = i - start + 1;
                if (n < 1 || n > length) {
                    element(grid, 'span', '', 'po-cal-pad');
                    continue;
                }
                const date = month + '-' + String(n).padStart(2, '0');
                const items = days.get(date);
                const cell = element(grid, 'div', null, 'po-cal-day');
                cell.dataset.date = date;
                if (date === today) cell.setAttribute('aria-current', 'date');
                if (!items) {
                    element(cell, 'time', n).dateTime = date;
                    continue;
                }
                // A date filters the report. Each visible installment is its own keyboard-accessible action.
                const day = button(cell, '', () => choose(date), 'po-cal-date');
                day.dataset.date = date;
                element(day, 'time', n).dateTime = date;
                day.setAttribute('aria-pressed', String(selected === date));
                cell.classList.toggle('is-overdue', date < today);
                cell.onclick = event => { if (event.target === cell) choose(date); };
                const summary = [displayDate(date) + '（' + weekday(date) + '）' + items[0].label + ' ' + items.length + '件'];
                const canReceive = item => item.entry.actionable && !item.entry.order.detachedPart;
                const activate = item => canReceive(item) ? receiveItem(item) : choose(date);
                const countButton = button(cell, items.length + '件',
                    () => items.length === 1 ? activate(items[0]) : choose(date), 'po-cal-count');
                for (const item of items.slice(0, 2)) {
                    const { entry: { order }, quantity } = item;
                    const text = amount(quantity, order.unit);
                    const event = button(cell, '', () => activate(item), 'po-cal-entry');
                    const name = element(event, 'span', order.name);
                    if (items.some(other => other !== item && other.entry.order.name === order.name)) {
                        element(name, 'small', [order.orderedBy, orderNumber(order)].filter(Boolean).join(' '));
                    }
                    element(event, 'b', text);
                    const description = [partLabel(order), text, order.supplier, ordererLabel(order), orderReference(order)].filter(Boolean).join('　');
                    const action = canReceive(item) ? '入荷処理' : '入荷明細を表示（参照のみ）';
                    event.title = action + '　' + displayDate(date) + '　' + description;
                    event.setAttribute('aria-label', event.title);
                    if (!canReceive(item)) event.classList.add('is-readonly');
                    if (items.length === 1) {
                        countButton.setAttribute('aria-label', event.title);
                        countButton.classList.toggle('is-receivable', canReceive(item));
                    }
                    summary.push(description);
                }
                if (items.length > 2) {
                    const more = 'ほか' + (items.length - 2) + '件';
                    button(cell, more, () => choose(date), 'po-cal-more').setAttribute('aria-label', displayDate(date) + 'の入荷明細をすべて表示');
                    summary.push(more);
                }
                cell.title = summary.join('\n');
                day.setAttribute('aria-label', '入荷明細を表示　' + summary.join('、'));
                if (items.length > 1) countButton.setAttribute('aria-label', day.getAttribute('aria-label'));
            }
            help.replaceChildren();
            if (months.has(month)) {
                element(help, 'span', '部品名・数量で入荷処理、日付でその日の明細を開きます。', 'po-cal-wide');
                element(help, 'span', '「1件」で入荷処理、日付や複数件の表示でその日の明細を開きます。', 'po-cal-narrow');
            } else help.textContent = 'この月に日付の決まった入荷予定はありません。';
            if (months.size > Number(months.has(month))) help.append(' 年月を選ぶと予定のある月に移動できます。');
            late.hidden = !grid.querySelector('.is-overdue');
            return selected === null ? rows.filter(row => row.dueDate?.startsWith(month + '-')) : days.get(selected) || [];
        }
        return {
            panel, render,
            reset() { month = ''; selected = null; },
            get isMonth() { return selected === null; },
            label() {
                if (selected === null) return monthLabel(month);
                return selected ? displayDate(selected) + '（' + weekday(selected) + '）' : '納期未定';
            },
            showMonth() {
                const day = selected;
                move(month);
                const target = day === '' ? unknown : grid.querySelector(day ? '.po-cal-date[data-date="' + day + '"]' : '.po-cal-date');
                (target && !target.hidden ? target : prev.disabled ? next : prev).focus({ preventScroll: true });
                panel.scrollIntoView({ block: 'start' });
            }
        };
    }

    function exportSchedule(app, entries) {
        const rows = [['入荷予定日', '曜日', '状態', '入荷予定数', '単位', '部品名', '型番', '棚番', '発注時の仕入先', '担当者',
            '発注者', '注文番号', '発注日']];
        const widths = [17, 9, 15, 14, 10, 32, 24, 18, 28, 20, 20, 22, 17];
        const quoted = entries.some(({entry}) => entry.order.quotationNumber);
        if (quoted) { rows[0].push('見積番号'); widths.push(24); }
        const numbered = entries.some(({ entry }) => entry.order.systemOrderNumber);
        if (numbered) { rows[0].push('システム発注番号'); widths.push(26); }
        for (const { entry: { order, shelf }, dueDate, quantity, label } of entries) {
            rows.push([dueDate || '未定', weekday(dueDate), label, quantity, order.unit, order.name, order.model || '',
                shelf, order.supplier || '', order.contact || '', buyerLabel(buyerName(order)), orderNumber(order), order.date]);
            if (quoted) rows.at(-1).push(order.quotationNumber || '');
            if (numbered) rows.at(-1).push(order.systemOrderNumber || '');
        }
        return app.exportPartsSheet('入荷予定表', rows, widths);
    }

    // Preview first. Only the selected company's visible installments go in
    // the message. No buyer names, shelf numbers, stock levels or contact data.
    // Recheck both the physical part and the original order. Never address a supplier
    // using the current part's contact when the purchase was made elsewhere.
    function partMailSource(app, { part, contactId, orders, rows, departmentId }) {
        if (store.data.currentDepartmentId !== departmentId) throw Error('部署を確認して一覧を開き直してください。');
        const data = store.activeData;
        const directory = app.getPartSupplierIndex();
        const stale = () => { throw Error('部品・注文・業者情報が変わりました。最新の一覧から選び直してください。'); };
        if (part) {
            const cards = MaintenanceStore.indexPartCards(data.partsMaster);
            const key = cards.key(part.name, part.model);
            const live = cards.exact.get(key);
            if (!live || cards.duplicates.has(key) || store.isPartRetired(part.name, part.model) ||
                live.stockCardId !== part.stockCardId || String(live.supplierContactId) !== String(contactId)) stale();
            const linked = directory.link(live);
            if (!linked.contact || linked.mismatch) stale();
            const pending = store.getOpenPartOrders(live.name, live.model);
            const gap = MaintenanceStore.partReorderGap(live, pending);
            return {
                part: live, company: linked.contact.name, contacts: [linked.contact],
                suggested: linked.issue === '担当者要確認' ? null : linked.contact,
                quote: partQuoteBasis(live, gap),
                quantity: gap?.required > 0 ? gap.required : 1
            };
        }
        const originals = orders || [...new Map(rows.map(({ entry }) => [entry.order.id, entry.order])).values()];
        const byId = new Map((data.partOrders || []).map(o => [o.id, o]));
        const target = orderActionTarget();
        const pending = originals.map(order => {
            const live = byId.get(order.id);
            if (!live || !target(live) || JSON.stringify(live) !== JSON.stringify(order) ||
                !MaintenanceStore.partDeliveryPlan(live).length) stale();
            return live;
        });
        const groups = app.getPartOrderCompanies(pending);
        if (!pending.length || groups.some(g => !g.canConfirm || g.key !== groups[0].key)) {
            throw Error('発注時の仕入先を特定できません。業者一覧と注文の紐付けを確認してください。');
        }
        const contacts = (data.partSuppliers || []).filter(c => directory.valid(c) && directory.resolve(c.name) === groups[0].key);
        const matches = contacts.filter(c => pending.every(o => o.supplierContactId
            ? String(o.supplierContactId) === String(c.id)
            : o.email ? o.email.toLowerCase() === c.email?.toLowerCase() : o.contact && o.contact === c.contact));
        const suggested = matches.length === 1 ? matches[0] : null;
        const changed = suggested && pending.some(o => (o.email && o.email !== suggested.email) || (o.contact && o.contact !== suggested.contact));
        const deliveries = rows
            ? rows.map(({ entry, dueDate, quantity }) => {
                const order = byId.get(entry.order.id);
                if (!MaintenanceStore.partDeliveryPlan(order).some(item =>
                    item.dueDate === dueDate && item.quantity === quantity)) stale();
                return { order, dueDate, quantity };
            })
            : pending.flatMap(order => MaintenanceStore.partDeliveryPlan(order).map(item => ({ ...item, order })));
        return { company: groups[0].label, contacts, suggested: changed ? null : suggested, pending, deliveries, filtered: !!rows };
    }

    // Keep the basis of a quotation separate from the editable quantity and the supplier-facing text.
    function partQuoteBasis(part, gap) {
        return {
            stockCardId: part.stockCardId, name: part.name, model: part.model || '', unit: part.unit || '個',
            supplierContactId: part.supplierContactId, supplier: part.supplier || '',
            stock: MaintenanceStore.inventoryNumber(part.stock ?? 0, true),
            incoming: gap.incoming, target: gap.target, required: gap.required
        };
    }

    function quoteWarnings(saved, data) {
        const matches = (data.partsMaster || []).filter(p => saved.stockCardId && p.stockCardId === saved.stockCardId);
        const part = matches[0];
        if (matches.length !== 1 || store.isPartRetired(part.name, part.model)) {
            return ['作成元の部品を特定できないか、管理対象から外れています。見積内容を確認してください。'];
        }
        const cards = MaintenanceStore.indexPartCards(data.partsMaster);
        if (cards.duplicates.has(cards.key(part.name, part.model))) return ['部品名と型番が重複しています。見積数量を照合できません。'];
        const live = partQuoteBasis(part, MaintenanceStore.partReorderGap(part, store.getOpenPartOrders(part.name, part.model)));
        const changes = [];
        if (saved.name !== live.name || saved.model !== live.model) {
            changes.push('部品名・型番　' + partLabel(saved) + ' → ' + partLabel(live));
        }
        if (saved.supplier !== live.supplier || saved.supplierContactId !== live.supplierContactId) {
            changes.push('仕入先または担当者の設定が変わりました。現在の仕入先　' + (live.supplier || '未設定'));
        }
        if (saved.unit !== live.unit) changes.push('管理単位　' + saved.unit + ' → ' + live.unit);
        for (const [field, label] of [['stock','新品在庫'], ['incoming','未入荷'], ['target','補充目標']]) {
            if (saved[field] !== live[field]) {
                changes.push(label + '　' + amount(saved[field], saved.unit) + ' → ' + amount(live[field], live.unit));
            }
        }
        if (changes.length) {
            const gap = live.stock == null || !live.target ? '未設定・要確認' : amount(live.required, live.unit);
            changes.unshift('作成時の見積数量　' + amount(saved.quantity, saved.unit) + ' ／ 現在の補充目安　' + gap +
                '（本文は変更していません）');
        }
        return changes;
    }

    function supplierRecipientWarnings(app, company, draft) {
        if (!company) return [];
        const { groups } = app.getOutlookAssistRecipientPlan(draft);
        const directory = app.getPartSupplierIndex(), own = directory.resolve(company);
        const key = s => String(s || '').trim().normalize('NFKC').toLowerCase();
        const matched = new Map();
        for (const address of [...groups.to, ...groups.cc, ...groups.bcc]) {
            if (key(address)) matched.set(key(address), new Set());
        }
        if (!matched.size) return [];
        for (const contact of store.activeData.partSuppliers || []) {
            const companies = matched.get(key(contact.email));
            if (companies && directory.valid(contact) && directory.resolve(contact.name) !== own) companies.add(contact.name);
        }
        const warnings = [];
        for (const [field, label] of [['to', '宛先'], ['cc', 'CC'], ['bcc', 'BCC']]) {
            for (const address of groups[field]) {
                const names = [...(matched.get(key(address)) || [])];
                if (names.length) warnings.push(label + 'に別の仕入先の登録があります。' + names.join('・') + ' 〈' + address +
                    '〉　' + company + ' 宛ての内容を共有してよいか確認してください。');
            }
        }
        return warnings;
    }

    P.isOutlookQuote = function (draft) {
        return !!draft?.partMail?.quote || /^(?:(?:re|fw|fwd)\s*:\s*)*(?:【\s*見積依頼\s*】|\[\s*見積依頼\s*\])/i
            .test(String(draft?.subject || '').normalize('NFKC').trim());
    };

    // The expanded letter, not a saved order date, determines the requested window.
    // A year may be omitted on the right. Alternatives are not a date range.
    // An alternative can wrap immediately after the date. Do not treat a part
    // number, quantity or separate sentence as a continuation of the request.
    function deliveryPhrase(segment) {
        const [first,...lines] = segment.split('\n',5);
        const nextDate = /^[、,・;~〜/]?\s*(?:\d{4}[./年-])?\d{1,2}[./月-]\d{1,2}(?!\d)/u;
        const qualifier = /^[、,・;/]?\s*(?:または|又は|もしくは|あるいは|或いは|or\b|\(?第\s*[\d一二三四五]+\s*(?:希望|候補)|以外|を?除[くきい]|不可|[~〜]|から)/iu;
        const unfinished = /(?:または|又は|もしくは|あるいは|或いは|\bor|[、,・;/~〜])\s*$/iu;
        let text = first;
        for (const [i,line] of lines.entries()) {
            const next = line.trim();
            if (!next || (next.startsWith('・') && /^\s*数量/u.test(lines[i+1] || ''))) break;
            if (!qualifier.test(next) && !nextDate.test(next) && !unfinished.test(text)) break;
            const twoDays = /^\d/u.test(next) && /\d日?(?:\([月火水木金土日]\))?\s*$/u.test(text);
            text += (twoDays ? '、' : ' ') + next;
        }
        return text;
    }

    function excludedDelivery(rest) {
        // Interpret only a qualifier on this date, never a later note on an
        // unrelated delivery, person or document.
        const suffix = rest.split(/[。!?！？]/u,1)[0].slice(0,48).replace(/\s/g,'')
            .replace(/^[、,:]?\(祝(?:日)?\)/u,'')
            .replace(/^[、,:(]?(?:午前中?|午後|正午)?(?:\d{1,2}(?:時(?:\d{1,2}分)?|:\d{2}))?/u,'')
            .replace(/^(?:は|を|が|に|の)?(?:納品|受け取り|納入|配送|対応|着荷)?(?:は|が)?/u,'');
        return /^(?:以外|除[くきい外]|避け|不可|不可能|難し|無理|不能|だめ|ダメ|ng\b|ではな|ではありません|じゃな|でな[くけ]|しない|希望しません|取り消[しす]|取消|キャンセル|受け取れ|都合が悪)/iu.test(suffix);
    }

    // Read only delivery terms adjacent to the last date. Never copy a
    // sentence from the original (it can contain internal notes or an address).
    function deliveryCondition(suffix) {
        let tail = suffix.trimStart().replace(/^[（(]\s*/u,'');
        const words = [];
        for (let n = 0; n < 5; n++) {
            const match = /^(午前中?|午後|正午|(?:[01]?\d|2[0-3])(?:時(?:[0-5]?\d分|半)?|:[0-5]\d)|まで|以前|必着|指定|着指定|平日のみ|土日(?:祝日?)?(?:を)?除く)/u.exec(tail);
            if (!match || (!words.length && match[0] === '指定')) break;
            words.push(match[0]);
            tail = tail.slice(match[0].length).trimStart().replace(/^\)\s*/u,'');
        }
        return words.join('');
    }

    function checkDeliveryWeekday(day, suffix, warnings) {
        const tag = /^\s*\(\s*([月火水木金土日])(?:曜日?)?\s*\)/u.exec(suffix);
        if (!tag) return suffix;
        const weekday = '日月火水木金土'[new Date(day + 'T00:00:00Z').getUTCDay()];
        if (weekday !== tag[1])
            warnings.add('希望納期の曜日が一致しません。' + displayDate(day) + ' は' + weekday + '曜日です。日付と曜日を確認してください。');
        return suffix.slice(tag[0].length);
    }

    function requestedDelivery(app, draft) {
        const body = app.outlookCurrentBody(draft).normalize('NFKC');
        const warnings = new Set(), choices = new Map();
        const date = /^(?:(\d{4})[./年-])?(\d{1,2})[./月-](\d{1,2})(?!\d)日?/u;
        const dayOf = (y,m,d) => [y,m.padStart(2,'0'),d.padStart(2,'0')].join('-');
        const invalid = text => warnings.add('希望納期「' + text.slice(0,28) + '」は正しい日付ではありません。年・月・日を確認してください。');
        const empty = {day:'',through:''};
        let ambiguous = false;
        for (const segment of body.split(/希望納期(?:日)?(?:は|を)?[\s:]*/u).slice(1)) {
            const annotated = deliveryPhrase(segment)
                .replace(/(\d)[ \t]*([./年月-])[ \t]*(?=\d)/gu,'$1$2')
                .replace(/(\d)\s+日/gu,'$1日');
            // Separate adjacent day and hour digits, e.g. 4/1（水）14時まで.
            const text = annotated.replace(/\(\s*[月火水木金土日](?:曜日?)?\s*\)/gu,' ');
            if (!text) continue;
            const start = date.exec(text);
            if (!start && /^(?:\(?第\s*[\d一二三四五]+\s*(?:希望|候補)|候補)/u.test(text)) {
                ambiguous = true;
                continue;
            }
            if (!start && !text.startsWith('未定')) {
                if (/^\d{4}(?:[./年-]|$)/u.test(text)) invalid(text);
                continue;
            }
            let rest = text.slice(start ? start[0].length : 2).trimStart();
            const range = /^(?:[~〜–—]|から|-(?=\s*\d))\s*/u.exec(rest);
            let end;
            if (range && start) {
                rest = rest.slice(range[0].length);
                end = date.exec(rest);
                if (!end) {
                    const day = /^(\d{1,2})(?![\d./月-])日?/u.exec(rest);
                    if (day) end = [day[0],'',start[2],day[1]];
                }
                if (!end) {
                    warnings.add('希望納期の終了日を確認してください。');
                    continue;
                }
                rest = rest.slice(end[0].length).trimStart().replace(/^まで\s*/u,'');
            }
            const condition = deliveryCondition(rest);
            // An excluded date must never feed a reminder, late comparison or order.
            if (excludedDelivery(rest)) {
                warnings.add('希望納期に除外日が指定されています。納品可能な日付を確認してください。');
                continue;
            }
            // Inspect the current sentence only, keeping a lone deadline intact.
            const tail = rest.split(/[。!?！？]/u,1)[0];
            const alternative = /(?:または|又は|もしくは|あるいは|或いは|(?<![a-z])or\b)/iu;
            if (/第\s*(?:[2-9]\d*|[二三四五])\s*(?:希望|候補)/u.test(tail)) ambiguous = true;
            const join = alternative.exec(tail);
            // A connector with an annotation or an imprecise alternative ("翌週")
            // still indicates a choice. Preserve the exact duplicate check below.
            if (join) {
                const alternativeText = tail.slice(join.index + join[0].length).trimStart().replace(/^[、,]\s*/u,'');
                if (!/^(?:\d|未定)/u.test(alternativeText) || excludedDelivery(alternativeText.replace(date,''))) ambiguous = true;
                rest = tail.slice(join.index);
            } else rest = rest.replace(/^(?:(?:までに?|のいずれか|午前中?|午後|正午|\d{1,2}時(?:\d{1,2}分)?|\(第\s*[1一]\s*(?:希望|候補)\))\s*)+/u,'');
            // A comma before or after "または" does not turn a choice into a firm date.
            const other = /^(?:(?:[、,・;\/]\s*)?(?:または|又は|もしくは|あるいは|或いは|と|か|or)\s*[、,]?|[、,・;~\/〜])\s*(?=\d|未定)/iu.exec(rest);
            if (other) {
                const extra = rest.slice(other[0].length);
                const candidate = date.exec(extra);
                const duplicate = !start ? /^未定\s*[。.]?$/u.test(extra) :
                    !end && candidate?.[1] && dayOf(...candidate.slice(1)) === dayOf(...start.slice(1)) &&
                    !/[、,・;~\/〜]|または|又は|もしくは|あるいは|或いは|(?:と|か|or)\s*\d/iu.test(extra.slice(candidate[0].length));
                if (!duplicate) ambiguous = true;
            } else if (/^(?:以降|以後|頃|ごろ|前後|[~〜])/u.test(rest)) {
                warnings.add('希望納期の範囲を特定できません。日付または開始日と終了日を入力してください。');
                continue;
            }
            if (!start) { choices.set('未定',empty); continue; }
            const day = dayOf(start[1] || '2000',start[2],start[3]);
            const through = end ? dayOf(end[1] || start[1] || '2000',end[2],end[3]) : '';
            if (!MaintenanceStore.validOrderDay(day) || (through && !MaintenanceStore.validOrderDay(through))) {
                invalid(text);
                continue;
            }
            if (through && through < day) {
                warnings.add('希望納期の終了日が開始日より前です。年をまたぐ場合は終了日の年も入力してください。');
                continue;
            }
            if (!start[1]) {
                warnings.add('希望納期「' + text.slice(0,28) + '」は年がありません。年・月・日を入力してください。');
                // Month/day alone can confirm inclusion, never lateness or an order date.
                if (through && !end[1]) choices.set(text,{...empty,months:[day.slice(5),through.slice(5)]});
                continue;
            }
            const after = checkDeliveryWeekday(day,annotated.slice(start[0].length),warnings);
            if (end) {
                const second = after.trimStart().slice(range[0].length);
                checkDeliveryWeekday(through,second.slice(end[0].length),warnings);
            }
            const period = {day,through:through === day ? '' : through,...(condition ? {condition} : {})};
            choices.set(deliveryLabel(period),period);
        }
        let result = choices.values().next().value || empty;
        if (ambiguous || choices.size > 1) {
            const labels = [...choices.keys()].slice(0,4);
            warnings.add('希望納期が複数あります。希望日を1つにするか、期間を「開始日～終了日」で入力してください。' +
                (labels.length > 1 ? '（' + labels.join('、') + (choices.size > 4 ? ' ほか' : '') + '）' : ''));
            result = empty;
        } else if (warnings.size && !(result.months && warnings.size === 1)) result = empty;
        const past = pastQuoteWarning(result.through || result.day);
        if (past) warnings.add(past);
        return {...result,warnings:[...warnings]};
    }
    function deliveryLabel({day,through,months,condition}) {
        if (months) return months.map(m => m.replace('-','/')).join('～');
        return displayDate(day) + (through && through !== day ? '～' + displayDate(through) : '') +
            (condition ? (/^(?:まで|以前|必着)/u.test(condition) ? '' : ' ') + condition : '');
    }
    function deliveryInputs(parent, label, initial) {
        const dates = element(parent,'div',null,'po-delivery-window');
        const from = element(element(dates,'label',label),'input');
        const through = element(element(dates,'label','希望納期の終了日（期間指定のみ）'),'input');
        Object.assign(from,{type:'date',name:'dueDate'});
        Object.assign(through,{type:'date',name:'dueThrough'});
        if (initial && !initial.warnings.length) {
            from.value = initial.day;
            through.value = initial.through;
        }
        return () => {
            const day = from.value, end = through.value;
            const error = !end ? '' : !day ? '希望納期の開始日を入力してください。' :
                end < day ? '希望納期の終了日は開始日以降にしてください。' : '';
            through.setCustomValidity(error);
            return {day,through:end,notice:error || pastQuoteWarning(end || day)};
        };
    }

    function clearedQuoteDate(requested) {
        if (requested.warnings.some(w => w.startsWith('希望納期が複数')))
            return '希望納期を1つに決められないため空欄に戻しました。' + requested.warnings.join('　');
        return (pastQuoteWarning(requested.through || requested.day) ? '過去の希望納期を空欄に戻しました。' :
            '希望納期の形式を確認できないため空欄に戻しました。') + requested.warnings.join('　');
    }
    function pastQuoteWarning(date) {
        return date && date < MaintenanceStore.toLocalDateString()
            ? '希望納期 ' + displayDate(date) + ' は過去の日付です。希望納期を確認してください。' : '';
    }

    // Keep a reference to the original order and only the installments included in this draft.
    function partMailReference(source, contact, quantity, dueDate) {
        return {
            departmentId: store.data.currentDepartmentId,
            company: source.company,
            ...(source.quote ? { quote: { ...source.quote, quantity, dueDate: dueDate || '' } } : {}),
            ...(source.quotationLines?.length > 1 ? { quotes:source.quotationLines } : {}),
            contact: contact ? { id: contact.id, person: contact.contact || '', email: contact.email || '' } : null,
            filtered: !!source.filtered,
            orders: (source.pending || []).map(order => ({
                id: order.id, description: partLabel(order), unit: order.unit, date: order.date,
                number: order.systemOrderNumber || '', supplier: order.supplier || '',
                contactId: order.supplierContactId || '',
                deliveries: source.deliveries.filter(d => d.order.id === order.id)
                    .map(d => ({ dueDate: d.dueDate || '', quantity: d.quantity }))
            }))
        };
    }
    function quotedParts(ref) {
        return ref.quote ? (Array.isArray(ref.quotes) && ref.quotes.length ? ref.quotes : [ref.quote]) : [];
    }

    function quoteDetails(lines) {
        const details = [];
        let part = '';
        for (const line of lines) {
            if (line.startsWith('・')) part = line.slice(1).trim();
            if (/^数量[\s:\d]/.test(line)) {
                details.push({part, qty:line.replace(/^数量[\s:]*/, '')});
                part = '';
            }
        }
        return details;
    }

    // Use the visible request only when the part, model and unit match one unambiguous line.
    function quotedQuantities(app, page, parts) {
        const key = s => s.normalize('NFKC').replace(/\s+/g,'');
        const rows = quoteDetails(app.outlookCurrentBody(page).normalize('NFKC').split(/\r?\n/).map(s => s.trim()));
        const found = new Map(), labels = new Set(), duplicates = new Set();
        for (const part of parts) {
            const label = key(partLabel(part));
            if (labels.has(label)) duplicates.add(label);
            labels.add(label);
        }
        for (const row of rows) {
            const label = key(row.part);
            if (found.has(label)) duplicates.add(label);
            found.set(label,row.qty);
        }
        return part => {
            const label = key(partLabel(part));
            if (duplicates.has(label) || !found.has(label)) return null;
            const value = found.get(label).match(/^(\d{1,3}(?:,\d{3})+|\d+)\s*([^\d\s].*)$/u);
            if (!value || key(value[2]) !== key(part.unit)) return null;
            const quantity = Number(value[1].replaceAll(',',''));
            return Number.isSafeInteger(quantity) && quantity > 0 ? quantity : null;
        };
    }

    // Match each question to its own part and quantity. Comparing a flat
    // list of questions cannot catch two questions under the same part.
    function reviewRequestFields(lines,ref) {
        const expected = quotedParts(ref);
        if (!expected.length || ref.requestFields.length !== expected.length) return false;
        let active, index = 0;
        const key = value => value.normalize('NFKC').replace(/\s+/gu,'');
        for (const line of lines) {
            if (line.startsWith('・')) {
                active = {name:line.slice(1),quantity:false};
            } else if (/^数量[\s:\d]/u.test(line)) {
                if (!active || active.quantity) return false;
                active.quantity = true;
            } else if (/^確認項目(?:[\s:]|$)/u.test(line)) {
                const part = expected[index], field = ref.requestFields[index];
                if (!active?.quantity || !part || key(active.name) !== key(partLabel(part)) ||
                    line.replace(/^確認項目[\s:]+/u,'') !== fieldRequestLabel(field)) return false;
                index++;
                active = null;
            }
        }
        return index === expected.length;
    }

    // Only compare generated detail fields. Free-form notes and other numbers are not purchase data.
    function editedDetailWarnings(app, draft, ref, progress = false) {
        if (!ref.quote && !ref.orders.length) return [];
        const clean = s => String(s ?? '').normalize('NFKC').replace(/\s+/g, '');
        const body = app.outlookCurrentBody(draft).normalize('NFKC');
        const lines = body.split(/\r?\n/).map(line => line.trim());
        const expected = ref.quote ? quotedParts(ref).map(q => ({
            part: partLabel(q), qty: amount(q.quantity, q.unit)
        })) : ref.orders.flatMap(order => (order.deliveries || []).map(d => ({
            part: order.description, qty: amount(d.quantity, order.unit), day: displayDate(d.dueDate), placed:displayDate(order.date),
            number: order.number ? 'システム発注番号' + order.number : '当方管理番号' + orderNumber(order)
        })));
        const issues = new Set();
        const parts = [], quantities = [], dates = [], placed = [], numbers = [];
        if (ref.quote) {
            for (const detail of quoteDetails(lines)) {
                parts.push(detail.part || '記載なし');
                quantities.push(detail.qty);
            }
        } else {
            for (const line of lines) {
                const item = /^・(.+?)\s+未入荷[\s:]+(.+)$/.exec(line);
                if (item) { parts.push(item[1]); quantities.push(item[2]); }
                if (/^入荷予定[\s:]/.test(line)) {
                    const [day, ordered] = line.replace(/^入荷予定[\s:]+/, '').split(/\s*発注日[\s:]*/);
                    dates.push(day);
                    placed.push(ordered || '記載なし');
                }
                if (/^(システム発注番号|当方管理番号)/.test(line)) numbers.push(line.replace(':', ''));
            }
        }
        const compare = (name, items, field) => {
            if (items.length !== expected.length) {
                issues.add('本文の' + name + 'は作成時の明細と件数が違います（作成時 ' + expected.length + '件 ／ 本文 ' + items.length + '件）。');
                return;
            }
            items.forEach((value, i) => {
                const before = expected[i][field];
                if (clean(value) !== clean(before)) {
                    const label = '本文の' + name + '（' + (i + 1) + '件目）';
                    // A pasted line may also contain a private address. In a progress
                    // confirmation display just the numeric quantities with their units.
                    const safe = s => /^[\d,.]+[ \t]*(?:個|g)$/iu.test(s);
                    if (progress && field !== 'qty') {
                        issues.add('本文の' + name + 'が作成時と異なります。');
                        return;
                    }
                    issues.add(progress && !(safe(before) && safe(value)) ?
                        label + 'が作成時と異なります。数量と単位を確認してください。' :
                        label + '　作成時 ' + before + ' ／ 本文 ' + value.slice(0, 72));
                }
            });
        };
        const subject = app.applyOutlookAssistVariables(draft.subject, draft).normalize('NFKC');
        if (expected[0]?.part && !clean(subject).includes(clean(expected[0].part))) {
            issues.add('件名の部品名・型番が作成時と異なります。' + (progress ? '' : '作成時　' + expected[0].part));
        }
        if (!ref.quote) {
            const numbersInTitle = [...subject.matchAll(/システム発注番号[\s:]*([^\s]*)/g)].map(m => m[1]);
            const originalNumber = ref.orders.length === 1 && ref.orders[0].number;
            if (originalNumber && (numbersInTitle.length !== 1 || numbersInTitle[0] !== originalNumber)) {
                issues.add(progress ? '件名のシステム発注番号が作成時と異なります。' :
                    '件名のシステム発注番号　作成時 ' + originalNumber + ' ／ 件名 ' + (numbersInTitle.join('、') || '記載なし'));
            }
            compare('発注番号', numbers, 'number');
            compare('入荷予定日', dates, 'day');
            compare('発注日', placed, 'placed');
        }
        if (Array.isArray(ref.requestFields) && !reviewRequestFields(lines,ref)) {
            issues.add('本文の確認項目と部品の組み合わせが作成時と異なります。各品目の数量の下に、確認する単価・納期を記入してください。');
        }
        compare(ref.quote ? '見積数量' : '未入荷数', quantities, 'qty');
        compare('部品名・型番', parts, 'part');
        return [...issues];
    }

    function contactWarnings(app, draft) {
        const ref = draft.partMail, data = store.activeData, problems = [];
        if (ref.contact) {
            // Compare the actual To field as well as the supplier directory. A valid address can still belong to another company.
            const expected = String(ref.contact.email || '').trim();
            if (expected && app.getOutlookAssistRecipientPlan) {
                const to = app.getOutlookAssistRecipientPlan(draft).groups.to;
                if (to.length !== 1 || to[0].toLowerCase() !== expected.toLowerCase()) {
                    problems.push('作成時の仕入先と宛先が一致しません。作成時　' + ref.company + ' 〈' + expected +
                        '〉　現在の宛先　' + (to.join('、') || '未入力'));
                }
            }
            const matches = (data.partSuppliers || []).filter(c => c.id === ref.contact.id);
            const current = matches[0];
            if (matches.length !== 1 || !app.getPartSupplierIndex().valid(current)) {
                problems.push('作成時の担当者を業者一覧で特定できません。');
            } else {
                if (current.name !== ref.company && app.getPartSupplierIndex().resolve(current.name) !==
                    app.getPartSupplierIndex().resolve(ref.company)) problems.push('仕入先が変わりました。現在は ' + current.name);
                if ((current.contact || '') !== ref.contact.person) problems.push('現在の担当者　' + (current.contact || '未登録'));
                if ((current.email || '').trim().toLowerCase() !== String(ref.contact.email || '').trim().toLowerCase()) {
                    problems.push('メールアドレスが変わりました。現在は ' + (current.email || '未登録'));
                }
            }
        }
        return problems;
    }

    // Only return a decision to the status dialog. Contact warnings for the editor
    // can include supplier names and addresses, which must not appear in that dialog.
    P.outlookSupplierMismatch = function (draft) {
        const ref = draft.partMail;
        return !!ref && (ref.departmentId !== store.data.currentDepartmentId ||
            supplierRecipientWarnings(this,ref.company,draft).length > 0 || contactWarnings(this,draft).length > 0);
    };

    // Compare saved order IDs and only the installments included in a filtered inquiry.
    // Clipboard checks may show details. Status confirmations use only the kind of change.
    function inquiryChanges(ref) {
        if (!ref || ref.quote || ref.departmentId !== store.data.currentDepartmentId ||
            !Array.isArray(ref.orders) || !ref.orders.length) return [];
        const target = orderActionTarget();
        const orders = new Map((store.activeData.partOrders || []).map(order => [order.id, order]));
        const changes = [];
        for (const saved of ref.orders) {
            const order = orders.get(saved?.id);
            if (!order || !target(order)) {
                changes.push({kind:'missing',saved});
                continue;
            }
            const plan = MaintenanceStore.partDeliveryPlan(order);
            if (!plan.length) {
                changes.push({kind:'closed',saved});
                continue;
            }
            if (!Array.isArray(saved.deliveries) || !saved.deliveries.length) {
                changes.push({kind:'missing',saved});
                continue;
            }
            if (saved.number !== (order.systemOrderNumber || '')) changes.push({kind:'number',saved,order,plan});
            if (saved.description !== partLabel(order) || saved.unit !== order.unit || saved.date !== order.date ||
                saved.supplier !== (order.supplier || '') || saved.contactId !== (order.supplierContactId || ''))
                changes.push({kind:'details',saved});
            if ((!ref.filtered && saved.deliveries.length !== plan.length) ||
                saved.deliveries.some(d => !plan.some(item => (item.dueDate || '') === d?.dueDate && item.quantity === d?.quantity)))
                changes.push({kind:'plan',saved,order,plan,unit:order.unit});
        }
        return changes;
    }

    P.outlookClosedInquiryCount = function (draft) {
        return inquiryChanges(draft.partMail).filter(item => item.kind === 'closed').length;
    };

    function inquiryDetail(order, delivery) {
        return [
            '・' + order.description + '　未入荷 ' + amount(delivery.quantity, order.unit),
            '　入荷予定　' + displayDate(delivery.dueDate) + '　発注日　' + displayDate(order.date),
            '　' + (order.number ? 'システム発注番号 ' + order.number : '当方管理番号 ' + orderNumber(order))
        ];
    }

    function inquiryTitle(orders) {
        const first = orders[0];
        return '【納期確認】 ' + first.description + (orders.length > 1 ? ' ほか' + (orders.length - 1) + '件' :
            first.number ? ' システム発注番号 ' + first.number : '');
    }

    // Only replace the generated lines in the new reminder. Do not edit the
    // original letter, infer a shifted installment, or carry over closed orders.
    P.outlookInquiryReminder = function (draft, body) {
        const ref = draft.partMail;
        if (!ref || ref.quote || !ref.orders?.length) return null;
        const unknown = {warning:'元の注文や仕入先を特定できません。部品管理の入荷予定表で対象を確認してください。'};
        if (!Array.isArray(ref.orders) || ref.departmentId !== store.data.currentDepartmentId) return unknown;
        const changes = inquiryChanges(ref);
        if (!changes.length) return null;
        if (changes.some(c => c.kind === 'missing' || c.kind === 'details')) return unknown;
        const closed = changes.filter(c => c.kind === 'closed').map(c => c.saved.id);
        if (closed.length === ref.orders.length) return {question:'入荷済み・取消済みで未入荷分のない注文が含まれています。' +
            '元の文面には古い未入荷数が残っている場合があります。\n\nこのまま催促メールの作成を続けますか？'};
        const orders = [], summary = [];
        const updated = new Map(changes.map(c => [c.saved,c]));
        const seen = new Set();
        const describe = (rows,unit) => rows.map(d => displayDate(d.dueDate) + ' ' + amount(d.quantity,unit)).join('、');
        for (const saved of ref.orders) {
            if (seen.has(saved.id) || !Array.isArray(saved.deliveries) || !saved.deliveries.length) return unknown;
            seen.add(saved.id);
            const change = updated.get(saved);
            if (!change) {
                orders.push(saved);
                continue;
            }
            const {kind,order,plan} = change;
            if (kind === 'closed') continue;
            // Delivery rows have dates but no stable IDs. A date removed by
            // receipt or rescheduling must never select a different installment.
            const days = new Set(saved.deliveries.map(d => d.dueDate));
            const selected = ref.filtered ? plan.filter(d => days.has(d.dueDate || '')) : plan;
            if (ref.filtered && selected.length !== saved.deliveries.length)
                return {warning:'絞り込んだ分納の予定日が変わったか、入荷済みです。「最新情報で再作成」で対象日を選び直してください。'};
            const deliveries = selected.map(d => ({dueDate:d.dueDate || '',quantity:d.quantity}));
            const number = order.systemOrderNumber || '';
            const label = saved.description + (number !== saved.number ? '\nシステム発注番号 ' +
                (saved.number || '未設定') + ' → ' + (number || '未設定') : number ? '（' + number + '）' : '');
            const total = rows => amount(rows.reduce((sum,d) => sum + d.quantity,0),saved.unit);
            summary.push(label + '\n未入荷数　' + total(saved.deliveries) + ' → ' + total(deliveries) +
                '\n入荷予定　' + describe(saved.deliveries,saved.unit) + ' → ' + describe(deliveries,saved.unit));
            orders.push({...saved,number,deliveries});
        }
        const manual = {warning:'元の件名や明細に手入力の変更があります。「最新情報で再作成」で未入荷分と追記を確認してください。'};
        const details = lines => lines.flatMap(o => o.deliveries.flatMap(d => inquiryDetail(o,d))).join('\n');
        const block = '\n' + details(ref.orders) + '\n';
        const parts = ('\n' + body.replace(/\r\n?/g,'\n') + '\n').split(block);
        if (parts.length !== 2) return manual;
        const nextBody = (parts[0] + '\n' + details(orders) + '\n' + parts[1]).slice(1,-1);
        const previous = inquiryTitle(ref.orders), current = inquiryTitle(orders);
        if (previous !== current && draft.subject.split(previous).length !== 2) return manual;
        const subject = draft.subject.replace(previous,() => current);
        const next = {...ref,orders};
        if (closed.length) next.omittedOrderIds = [...(Array.isArray(ref.omittedOrderIds) ? ref.omittedOrderIds : []),...closed];
        const review = {...draft,body:nextBody,subject,softBreaks:[],partMail:next};
        if (editedDetailWarnings(this,review,next).length) return manual;
        if (closed.length) summary.push('入荷済み・取消済みの' + closed.length + '件は催促から外します。');
        return {ref:next,subject,body:nextBody,question:'未入荷分に変更があります。発注番号・予定日・残数を確認してください。\n\n' +
            summary.join('\n\n') + '\n\n最新の未入荷分で催促メールを作成しますか？ 元のメールはそのまま残ります。'};
    };

    P.outlookDetailProgressWarnings = function (draft) {
        // A status confirmation must not quote the letter, even on a malformed date.
        const warnings = [];
        if (this.isOutlookQuote(draft)) {
            const period = requestedDelivery(this,draft);
            if (period.warnings.length) {
                const weekday = period.warnings.find(text => text.startsWith('希望納期の曜日'));
                warnings.push(weekday || (pastQuoteWarning(period.through || period.day) ?
                    '希望納期が過去の日付です。' : '希望納期を特定できません。日付や期間を確認してください。'));
            }
        }
        const ref = draft.partMail;
        if (ref?.departmentId === store.data.currentDepartmentId && Array.isArray(ref.orders)) {
            const details = editedDetailWarnings(this,draft,ref,true);
            warnings.push(...details.slice(0,6));
            if (details.length > 6) warnings.push('ほか' + (details.length - 6) + '件の明細を確認してください。');
        }
        return warnings;
    };

    P.outlookInquiryProgressWarnings = function (draft) {
        const notices = {
            missing:'作成元の注文を特定できません。部品管理で対象を確認してください。',
            closed:'入荷済み・取消済みで未入荷分のない注文が含まれています。部品管理で入荷状況を確認してください。',
            number:'システム発注番号が変更されています。送信内容と照合してください。',
            details:'発注内容または仕入先が変更されています。送信内容と照合してください。',
            plan:'分納の内訳・入荷予定日・未入荷数が作成時と異なります。最新の入荷予定表と照合してください。'
        };
        return [...new Set(inquiryChanges(draft.partMail).map(change => notices[change.kind]))];
    };

    P.outlookPartMailWarnings = function (draft) {
        const ref = draft.partMail;
        const dueWarnings = this.isOutlookQuote(draft) ? requestedDelivery(this, draft).warnings : [];
        if (draft.reminderFor || draft.reminderSourceId) {
            const pages = this.getOutlookAssistDraftPages();
            const issue = this.outlookReminderIssue(draft,pages);
            const notice = this.outlookReminderContextNotice(draft,pages);
            if (issue) dueWarnings.unshift(issue);
            else if (this.outlookReminderHistoryChanged(draft,pages))
                dueWarnings.unshift('元の依頼の宛先や文面が訂正されています。この控えには送信時の古い宛先・文面が残っています。再利用する前に最新の依頼と照合してください。');
            if (notice) dueWarnings.unshift(notice);
        }
        if (!ref) {
            // Earlier versions saved only the visible text. Never guess an order from a 4-digit number.
            const problems = [...dueWarnings, ...this.outlookGreetingWarnings(draft)];
            if (/^【納期確認】/.test(draft.subject) && draft.body.includes('下記の未入荷分について')) {
                problems.push('以前の下書きで注文と照合できません。最新の入荷状況と連絡先を確認してください。');
            }
            return problems;
        }
        if (ref.departmentId !== store.data.currentDepartmentId || !Array.isArray(ref.orders)) {
            return ['作成元の部署や注文を確認できません。'];
        }
        const data = store.activeData;
        const problems = supplierRecipientWarnings(this, ref.company, draft);
        problems.unshift(...dueWarnings, ...this.outlookGreetingWarnings(draft), ...editedDetailWarnings(this, draft, ref));
        if (ref.quote) {
            const parts = quotedParts(ref);
            for (const saved of parts) {
                for (const issue of quoteWarnings(saved, data)) {
                    problems.push(parts.length > 1 ? partLabel(saved) + '　' + issue : issue);
                }
            }
        }
        else if (!ref.orders.length && /^【見積依頼】/.test(draft.subject)) {
            problems.push('以前の見積依頼です。部品名・型番と最新の補充目安を部品管理で確認してください。');
        }
        problems.push(...contactWarnings(this,draft));
        for (const {kind,saved,plan,unit} of inquiryChanges(ref)) {
            const label = String(saved?.description || '注文') + (saved?.number ? '（' + saved.number + '）' : '') + '　';
            if (kind === 'missing') problems.push(label + '元の注文を特定できません。');
            else if (kind === 'closed') problems.push(label + '未入荷分はありません（入荷済み・取消済みなど）。');
            else if (kind === 'plan') problems.push(label + '予定日・残数が変わりました。現在の未入荷分　' +
                plan.map(item => displayDate(item.dueDate) + ' ' + amount(item.quantity, unit)).join('、'));
            else problems.push(label + '発注内容または仕入先が変更されています。');
        }
        return problems;
    };
    function partMailMessage(source, contact, worker, quantity, delivery, notes = []) {
        const quote = !!source.part;
        const partMail = partMailReference(source, contact, quantity, delivery.day);
        const count = source.quotationLines?.length || 1;
        const subject = quote ? '【見積依頼】 ' + partLabel(source.part) +
            (count > 1 ? ' ほか' + (count - 1) + '件' : '') : inquiryTitle(partMail.orders);
        const saved = new Map(partMail.orders.map(o => [o.id,o]));
        const person = String(contact?.contact || '').trim().replace(/様$/, '') || 'ご担当者';
        const lines = quote
            ? [...(source.quotationLines || [{...source.quote, quantity}]).flatMap(item => [
                '・' + partLabel(item), '　数量　' + amount(item.quantity, item.unit)
            ]), '　希望納期　' + deliveryLabel(delivery)]
            : source.deliveries.flatMap(row => inquiryDetail(saved.get(row.order.id),row));
        const body = [
            source.company, person + '様', '', 'いつもお世話になっております。',
            quote ? '下記部品のお見積りと納入可能日をお知らせいただけますでしょうか。'
                : '下記の未入荷分について、現在の納入予定日をお知らせいただけますでしょうか。',
            '', ...lines, '', ...(notes.length ? [...notes, ''] : []), 'お手数をおかけしますが、よろしくお願いいたします。'
        ];
        if (worker) body.push('', worker);
        if (worker) partMail.signer = worker;
        return { to: String(contact?.email || '').trim(), subject, body: body.join('\n'), partMail };
    }

    // Look up the quoted card by its durable ID again before both saves. Never redirect a price to a successor.
    function quoteCard(app, ref, saved) {
        const matches = (store.activeData.partsMaster || []).filter(p => saved.stockCardId && p.stockCardId === saved.stockCardId);
        const part = matches[0];
        const cards = MaintenanceStore.indexPartCards(store.activeData.partsMaster);
        if (matches.length !== 1 || !part?.name || store.isPartRetired(part.name,part.model) ||
            part.name !== saved.name || (part.model || '') !== saved.model || (part.unit || '個') !== saved.unit ||
            cards.duplicates.has(cards.key(part.name,part.model))) {
            throw Error('見積時の部品・型番・単位を確認できません。部品管理で確認してください。');
        }
        const directory = app.getPartSupplierIndex(), link = directory.link(part);
        if (!link.contact || link.mismatch || String(part.supplierContactId) !== String(saved.supplierContactId) ||
            !ref.company || directory.resolve(link.contact.name) !== directory.resolve(ref.company)) {
            throw Error('仕入先または担当者が変わりました。元の部品と業者一覧を確認してください。');
        }
        return part;
    }
    function quoteExpiry(box, day) {
        box.hidden = !day;
        box.className = 'po-quote-expiry';
        box.textContent = '';
        if (!day) return;
        const today = MaintenanceStore.toLocalDateString();
        const days = (Date.parse(day) - Date.parse(today)) / 86400000;
        const state = days < 0 ? '期限切れ' : days === 0 ? '本日まで' : days <= 7 ? 'あと' + days + '日' : '';
        box.dataset.expiry = days < 0 ? 'expired' : days <= 7 ? 'soon' : 'valid';
        box.append('見積有効期限 ');
        element(box,'span',day);
        if (state) element(box,'span','（' + state + '）');
    }

    function watchQuoteDate(dialog, refresh) {
        const redraw = () => { if (dialog.open) refresh(); };
        document.addEventListener('outlook-day-change',redraw);
        dialog.addEventListener('close',() => document.removeEventListener('outlook-day-change',redraw),{once:true});
    }

    function protectQuoteInputs(dialog, form, save, isBusy) {
        const values = () => JSON.stringify([...form.querySelectorAll('input')].map(input => [input.value,input.validity.badInput]));
        const start = values();
        const dirty = () => values() !== start;
        const warn = event => {
            if (dialog.open && dirty()) { event.preventDefault(); event.returnValue = true; }
        };
        window.addEventListener('beforeunload',warn);
        dialog.addEventListener('close',() => window.removeEventListener('beforeunload',warn),{once:true});
        const leave = () => {
            if (isBusy() || !dialog.open || document.getElementById('outlook-answer-leave')) return;
            if (!dirty()) return dialog.close();
            const ask = element(dialog,'dialog',null,'outlook-address-review');
            ask.id = 'outlook-answer-leave';
            element(ask,'h3','見積回答を保存して閉じますか？').id = 'outlook-answer-leave-heading';
            ask.setAttribute('aria-labelledby','outlook-answer-leave-heading');
            element(ask,'p','入力中の変更があります。回答を保存しても発注は登録されません。');
            const actions = element(ask,'footer');
            const close = () => { ask.close(); ask.remove(); };
            button(actions,'入力に戻る',close).autofocus = true;
            button(actions,'保存せず閉じる',() => { close(); dialog.close(); },'secondary-btn po-discard');
            button(actions,'保存して閉じる',() => { close(); form.requestSubmit(save); },'primary-btn');
            ask.oncancel = event => { event.preventDefault(); close(); };
            ask.showModal();
        };
        dialog.oncancel = event => { event.preventDefault(); leave(); };
        return leave;
    }

    const orderFromQuote = order => !!order.quoteReplyId && (!order.cancelledOn || order.received > 0);
    const quoteOrders = () => new Map((store.activeData.partOrders || []).filter(orderFromQuote).map(o => [o.quoteReplyId,o]));
    // A document number or validity date can be entered before the supplier has replied.
    // A quoted zero is a price. Never infer a price from a blank field.
    const hasQuoteResponse = (answer, order) => !!order || answer?.unitPrice != null || !!answer?.dueDate;

    // Zero is a valid price. A one-field reply counts as a response but may
    // still need follow-up before the user releases the reply deadline.
    function missingQuoteField(answer) {
        if (answer?.unitPrice != null) return answer.dueDate ? '' : '納期待ち';
        return answer?.dueDate ? '単価待ち' : '';
    }
    function showMissingQuoteField(badge,answer) {
        const label = missingQuoteField(answer);
        badge.hidden = !label;
        badge.textContent = label;
        badge.dataset.field = label === '単価待ち' ? 'price' : 'date';
    }
    // Compare only lines of this request. Identical document numbers issued by
    // different suppliers (or on another request) need not share an expiry.
    const quotationKey = value => (value || '').normalize('NFKC').trim().toLowerCase();
    function quoteValidityNotes(lines, replyDue) {
        const byNumber = new Map();
        const key = answer => quotationKey(answer?.quotationNumber);
        for (const {answer} of lines) {
            const number = key(answer);
            if (!number || !answer.validUntil) continue;
            if (!byNumber.has(number)) byNumber.set(number,new Set());
            byNumber.get(number).add(answer.validUntil);
        }
        return lines.map(({answer,order}) => {
            if (!answer?.validUntil) return [];
            const messages = [];
            if (byNumber.get(key(answer))?.size > 1) messages.push('同じ見積番号で有効期限が異なります。');
            if (!order && replyDue && answer.validUntil < replyDue)
                messages.push('返信期限（' + replyDue + '）より先に見積の有効期限が切れます。');
            return messages;
        });
    }

    function quoteCompletionNotice(answers) {
        if (!answers?.length) return '';
        const orders = quoteOrders();
        const pending = answers.filter(a => !orders.has(a.id)).map(missingQuoteField);
        const counts = ['単価待ち','納期待ち'].flatMap(label => {
            const count = pending.filter(text => text === label).length;
            return count ? [label + ' ' + count + '品目'] : [];
        });
        return counts.length ? counts.join('、') + 'があります。未入力の項目を確認してください。' : '';
    }
    P.outlookQuoteCompletionNotice = function (draft) {
        if (!draft.partMail?.quote || draft.partMail.departmentId !== store.data.currentDepartmentId) return '';
        return quoteCompletionNotice(this.outlookSavedQuotePage(draft,this.getOutlookAssistDraftPages())?.quoteAnswers);
    };

    P.outlookQuoteAnswerSummary = function (page, pages) {
        const answers = this.outlookSavedQuotePage(page,pages)?.quoteAnswers;
        if (!answers?.length) return '';
        const orders = quoteOrders();
        const done = answers.filter(a => hasQuoteResponse(a,orders.get(a.id))).length;
        const drafts = answers.length - done;
        return '（' + [done && '回答 ' + done + '件',drafts && '入力途中 ' + drafts + '件'].filter(Boolean).join('・') + '）';
    };

    function recordedQuoteComparison(parent, answer, order) {
        const quoted = MaintenanceStore.orderPricing(answer.unitPrice,answer.quantity)?.orderAmount;
        const pricing = MaintenanceStore.orderExpense(order);
        const actual = pricing?.orderAmount;
        const diff = actual != null && quoted != null ? actual - quoted : null;
        const box = element(parent,'div',null,'po-quote-recorded');
        element(box,'span','見積額 ' + yen(quoted));
        element(box,'span','発注額 ' + yen(actual));
        const delta = element(box,'b',diff == null ? '差額は未確定' :
            '差額 ' + (diff > 0 ? '＋' : diff < 0 ? '−' : '') + yen(Math.abs(diff)));
        if (diff) delta.className = diff > 0 ? 'po-more' : 'po-less';
        element(box,'small',[systemNumberLabel(order), '発注数 ' + amount(order.quantity,order.unit),
            order.cancelledOn && '残数取消済み（発注時の金額）'].filter(Boolean).join('　'));
        if (order.cancelledOn) {
            const net = element(box,'div',null,'po-quote-net');
            element(net,'b','取消後の購入額 ' + (pricing ? yen(pricing.net) : '未確定'));
            element(net,'small','入荷済み ' + amount(order.received,order.unit) + ' ／ 取消 ' +
                amount(order.quantity - order.received,order.unit) + '　' + displayDate(order.cancelledOn));
        }
    }
    // A full cancellation releases the order lock. Keep the history separate even after reordering.
    function cancelledQuoteOrders() {
        const byAnswer = new Map();
        for (const order of store.activeData.partOrders || []) {
            if (!order.quoteReplyId || !order.cancelledOn || order.received !== 0) continue;
            if (!byAnswer.has(order.quoteReplyId)) byAnswer.set(order.quoteReplyId,[]);
            byAnswer.get(order.quoteReplyId).push(order);
        }
        return (page,stockCardId,answer) => {
            const ids = new Set((page.quoteCancellations || []).filter(c => c.stockCardId === stockCardId).map(c => c.id));
            if (answer) ids.add(answer.id);
            return [...ids].flatMap(id => byAnswer.get(id) || []);
        };
    }
    function cancelledQuoteHistory(parent, orders) {
        if (!orders?.length) return;
        const history = element(parent,'div',null,'po-quote-cancelled');
        element(history,'b','全数取消の履歴（' + orders.length + '件）');
        for (const order of orders.slice().reverse()) {
            element(history,'small',[displayDate(order.cancelledOn) + ' 取消',orderReference(order),
                amount(order.quantity,order.unit),'取消後の購入額 0円'].join('　'));
        }
    }
    function validQuotedParts(parts) {
        return parts.length && parts.every(p => p?.stockCardId && p.name && typeof p.stockCardId === 'string') &&
            new Set(parts.map(p => p.stockCardId)).size === parts.length;
    }

    function quoteThreadKey(page) {
        const ref = page.partMail;
        if (!ref?.quote || !validQuotedParts(quotedParts(ref))) return '';
        const ids = quotedParts(ref).map(p => p.stockCardId);
        // A partial reminder carries only outstanding lines. Match it to the original request,
        // within this employee and department, using the original set of stable stock IDs.
        const original = page.reminderFor && ref.requestCardIds;
        const keys = Array.isArray(original) && original.every(id => typeof id === 'string') &&
            ids.every(id => original.includes(id)) ? original.slice() : ids;
        return JSON.stringify([page.reminderFor || page.pageId,ref.departmentId,ref.company,keys.sort()]);
    }

    P.outlookQuoteReminderMatches = function (child, original) {
        const key = quoteThreadKey(original);
        return !!key && !original.reminderFor && quoteThreadKey({...child,reminderFor:original.pageId}) === key;
    };

    P.outlookSavedQuotePage = function (page, pages) {
        if (!page.partMail?.quote || page.quoteAnswers?.length) return page;
        const group = quoteThread(page,pages);
        // Keep new replies on the original so even an unsent reminder can be regenerated safely.
        return group.find(p => p.quoteAnswers?.length) || group.find(p => p.quoteCancellations?.length) ||
            group.find(p => !p.reminderFor) || page;
    };

    function quoteThread(page, pages) {
        const key = quoteThreadKey(page);
        return key ? pages.filter(p => (p.reminderFor || p.pageId) === (page.reminderFor || page.pageId) &&
            quoteThreadKey(p) === key) : [];
    }

    // Index once per employee, including answers kept on the parent of a waiting reminder.
    function answeredQuoteCards(pages) {
        const byThread = new Map();
        let orders;
        for (const page of pages) {
            if (!Array.isArray(page?.quoteAnswers) || !page.quoteAnswers.length) continue;
            const key = quoteThreadKey(page);
            if (!key) continue;
            orders ||= quoteOrders();
            if (!byThread.has(key)) byThread.set(key,new Set());
            for (const answer of page.quoteAnswers) {
                if (answer && hasQuoteResponse(answer,orders.get(answer.id))) byThread.get(key).add(answer.stockCardId);
            }
        }
        return page => byThread.size ? byThread.get(quoteThreadKey(page)) : undefined;
    }
    P.outlookAnsweredQuoteCards = answeredQuoteCards;

    // Per-line follow-ups live on the same thread as the quote. Do not send
    // another request for an ordered item, or use replies from a different owner.
    const fieldRequestLabel = key => key === 'price' ? '単価のみ' : key === 'date' ? '納期のみ' : '単価・納期';
    function pendingQuote(page, pages, byField = false, subset = null) {
        const group = quoteThread(page,pages);
        const original = group.find(p => !p.reminderFor) || group.find(p => p.quoteAnswers?.length) || page;
        const parts = quotedParts(original.partMail);
        if (byField) {
            const owners = group.filter(p => p.quoteAnswers?.length);
            if (original.reminderFor || !group.length || owners.length > 1)
                return {warning:'元の見積依頼または回答の保存先を特定できません。見積状況を確認してください。'};
            const replies = new Map((owners[0]?.quoteAnswers || []).map(a => [a.stockCardId,a]));
            const orders = quoteOrders();
            const fields = new Map();
            const selected = subset == null ? null : new Set(Array.isArray(subset) ? subset : []);
            if (selected && (!selected.size || selected.size !== subset.length ||
                [...selected].some(id => !parts.some(p => p.stockCardId === id))))
                return {warning:'催促の対象を特定できません。見積状況で品目を選び直してください。'};
            for (const part of parts) {
                if (selected && !selected.has(part.stockCardId)) continue;
                const answer = replies.get(part.stockCardId);
                if (answer && orders.has(answer.id)) continue;
                if (!hasQuoteResponse(answer)) fields.set(part.stockCardId,'both');
                else if (answer.unitPrice == null) fields.set(part.stockCardId,'price');
                else if (!answer.dueDate) fields.set(part.stockCardId,'date');
            }
            if (selected && selected.size !== fields.size) {
                return {warning:fields.size ? '選択した品目の回答状況が変わりました。見積状況で対象を選び直してください。' :
                    '選択した品目の不足項目はすべて解消しました。この催促メールは不要です。'};
            }
            return {original,parts,fields,replies,pending:parts.filter(p => fields.has(p.stockCardId))};
        }
        const completed = answeredQuoteCards(group)(page);
        const pending = parts.filter(p => !completed?.has(p.stockCardId));
        const replies = new Map(group.flatMap(p => (p.quoteAnswers || []).map(a => [a.stockCardId,a])));
        return {original,parts,pending,replies};
    }

    P.outlookQuoteFieldReminder = function (page,pages,includeUnanswered = false) {
        if (!page.partMail?.quote || page.partMail.departmentId !== store.data.currentDepartmentId ||
            (page.reminderFor && page.mailStatus === 'unsent')) return null;
        const {fields} = pendingQuote(page,pages,true);
        if (!fields?.size || (!includeUnanswered && ![...fields.values()].some(key => key !== 'both'))) return null;
        return {hasBlank:[...fields.values()].includes('both')};
    };

    // Bind a decision to both quantities of this stock card. Recompute
    // on reuse or copy, including when the user chose the request quantity.
    function reminderQuantities(app, original, parts, pending, replies, decisions) {
        const read = quotedQuantities(app,original,parts);
        const conflicts = [];
        const lines = pending.map(part => {
            const stockCardId = part.stockCardId, requested = read(part);
            const answered = replies?.get(stockCardId)?.quantity;
            if (requested && Number.isSafeInteger(answered) && answered > 0 && requested !== answered) {
                conflicts.push({stockCardId, requested, answered, label:partLabel(part), unit:part.unit});
            }
            return {...part,quantity:requested};
        });
        if (decisions == null) return conflicts.length ? {conflicts} : {lines};
        const stale = {warning:'依頼数または回答数が変わりました。催促する数量を確認し直してください。'};
        if (!Array.isArray(decisions) || decisions.length !== conflicts.length) return stale;
        for (const {stockCardId,requested,answered} of conflicts) {
            const choice = decisions.find(c => c?.stockCardId === stockCardId);
            if (!choice || choice.requested !== requested || choice.answered !== answered ||
                !['requested','answered'].includes(choice.use)) return stale;
            if (choice.use === 'answered') lines.find(p => p.stockCardId === stockCardId).quantity = answered;
        }
        return {lines};
    }

    P.chooseReminderQuantities = function (conflicts) {
        return new Promise(resolve => {
            const dialog = element(document.body,'dialog',null,'outlook-address-review');
            dialog.id = 'outlook-reminder-quantities';
            dialog.setAttribute('aria-labelledby','outlook-quantity-heading');
            element(dialog,'h3','催促する数量を確認').id = 'outlook-quantity-heading';
            element(dialog,'p','依頼数と回答数が異なります。催促文に使う数量を選んでください。元の依頼・回答は変わりません。');
            const choices = conflicts.map(({stockCardId,requested,answered,label,unit},i) => {
                const box = element(dialog,'fieldset');
                element(box,'legend',label);
                for (const [key,name,n] of [['requested','依頼数',requested],['answered','回答数',answered]]) {
                    const option = element(box,'label');
                    Object.assign(element(option,'input'),{type:'radio',name:'quantity-'+i,value:key});
                    option.append(name + '　' + amount(n,unit));
                }
                return {box,stockCardId,requested,answered};
            });
            const footer = element(dialog,'footer');
            const remaining = element(footer,'span');
            remaining.setAttribute('role','status');
            let result = null;
            button(footer,'戻る',() => dialog.close());
            const save = button(footer,'この数量で下書きを作成',() => {
                const selected = choices.map(({box,stockCardId,requested,answered}) =>
                    ({stockCardId,requested,answered,use:box.querySelector('input:checked')?.value}));
                if (selected.some(row => !row.use)) return;
                result = selected;
                dialog.close();
            },'primary-btn');
            dialog.onchange = () => {
                const count = choices.filter(row => !row.box.querySelector('input:checked')).length;
                remaining.textContent = count ? '未選択 ' + count + ' 品目' : 'すべて選択済み';
                save.disabled = !!count;
            };
            dialog.onclose = () => { dialog.remove(); resolve(result); };
            dialog.onchange();
            dialog.showModal();
        });
    };

    function reminderQuantitiesDiffer(app, original, parts, pending, draft, replies) {
        if (original.pageId === draft.pageId) return false;
        const included = quotedParts(draft.partMail);
        const {lines} = reminderQuantities(app,original,parts,pending,replies,draft.partMail.requestQuantities);
        if (!lines) return true;
        const copied = quotedQuantities(app,draft,included);
        return lines.some(part => {
            const line = included.find(p => p.stockCardId === part.stockCardId);
            return !line || line.unit !== part.unit || part.quantity !== copied(line) ||
                (draft.partMail.requestQuantities && line.quantity !== part.quantity);
        });
    }

    function reminderDeliveryDiffers(app, original, draft) {
        if (original.pageId === draft.pageId) return false;
        const requested = requestedDelivery(app,original);
        const shown = requestedDelivery(app,draft);
        // Partial reminders omit ambiguous dates and dates already past at generation time.
        if (draft.partMail.requestCardIds && requested.warnings.length && !shown.day && !shown.warnings.length) return false;
        return deliveryLabel(requested) !== deliveryLabel(shown);
    }

    P.outlookQuoteReminderIssue = function (draft, pages) {
        if (!draft.reminderFor || !draft.partMail?.quote || draft.mailStatus !== 'unsent') return '';
        const requested = draft.partMail.requestFields;
        const {original,parts,pending,fields,replies,warning} = pendingQuote(draft,pages || this.getOutlookAssistDraftPages(),!!requested,draft.partMail.requestSubset);
        if (warning) return warning;
        if (requested) {
            if (!pending.length) return '不足項目はすべて解消しました。この催促メールは不要です。';
            const lines = quotedParts(draft.partMail);
            if (!Array.isArray(requested) || requested.length !== pending.length || lines.length !== pending.length ||
                lines.some((p,i) => !fields.has(p.stockCardId) || fields.get(p.stockCardId) !== requested[i]))
                return '回答状況が変わりました。見積状況から不足項目の催促メールを作り直してください。';
        }
        if (!pending.length) return 'すべての品目に回答があります。この催促メールは不要です。';
        const included = quotedParts(draft.partMail);
        if (included.length !== pending.length || pending.some(part => !included.some(p => p.stockCardId === part.stockCardId)))
            return '回答状況が変わっています。返信待ちの下書きから「催促メールを作成」で未回答の品目に更新してください。';
        if (reminderQuantitiesDiffer(this,original,parts,pending,draft,replies)) {
            if (requested || draft.partMail.requestQuantities)
                return '催促する数量を再確認してください。見積状況から依頼数・回答数を確認して下書きを作り直してください。';
            return '元の依頼と催促メールの数量が一致しません。返信待ちの下書きから「催促メールを作成」で未回答の品目を更新してください。';
        }
        if (reminderDeliveryDiffers(this,original,draft))
            return '元の依頼と催促メールの希望納期が一致しません。返信待ちの下書きから「催促メールを作成」で更新してください。';
        return '';
    };

    P.outlookQuoteReminder = function (source, pages, byField = false, subset = null, decisions = null) {
        if (!source.partMail?.quote) return null;
        const {original,parts,pending,fields,replies,warning} = pendingQuote(source,pages,byField,subset);
        if (warning) return {warning};
        if (byField && !pending.length) return {warning:'すべての品目で単価と納期がそろっています。催促メールは作成しません。'};
        if (!pending.length) return {warning:'すべての品目に回答があります。催促メールは作成しません。'};
        // A previously sent partial reminder may omit items that have since been reset.
        // Only quote the source text unchanged if it still represents the full request.
        const plan = reminderQuantities(this,original,parts,pending,replies,decisions);
        if (!plan.lines) return plan;
        const {lines} = plan;
        const full = !byField && !decisions && pending.length === parts.length && !source.partMail.requestCardIds &&
            quotedParts(source.partMail).length === parts.length &&
            !reminderQuantitiesDiffer(this,original,parts,pending,source,replies) &&
            !reminderDeliveryDiffers(this,original,source);
        if (full) {
            if (!lines.some((p,i) => p.quantity != null && p.quantity !== parts[i].quantity)) return null;
            // Keep the complete letter, including handwritten notes, and update the reference as well.
            const quotes = lines.map((p,i) => p.quantity == null ? parts[i] : p);
            return {ref:{...original.partMail,quote:{...original.partMail.quote,quantity:quotes[0].quantity},quotes}};
        }
        // Regenerate the item section instead of quoting the old subject, notes or answered lines.
        if (lines.some(p => p.quantity == null))
            return {warning:'未回答の品目の数量を特定できません。元の依頼の部品名・型番・単位と数量を確認してください。'};
        const originalDate = requestedDelivery(this,original);
        const dueDate = originalDate.warnings.length ? '' : originalDate.day;
        const ref = {...original.partMail,requestCardIds:parts.map(p => p.stockCardId),
            quote:{...lines[0],dueDate},quotes:lines};
        const subject = '【再確認】【見積依頼】 ' + partLabel(lines[0]) + (lines.length > 1 ? ' ほか' + (lines.length-1) + '件' : '');
        if (byField) ref.requestFields = lines.map(p => fields.get(p.stockCardId));
        if (byField && subset) ref.requestSubset = lines.map(p => p.stockCardId);
        if (decisions) ref.requestQuantities = decisions;
        const text = [byField ? '次の項目についてご回答をお願いいたします。' : '未回答の品目',
            ...lines.flatMap(p => ['・' + partLabel(p),'　数量　' + amount(p.quantity,p.unit),
                ...(byField ? ['　確認項目　' + fieldRequestLabel(fields.get(p.stockCardId))] : [])]),
            ...(dueDate ? ['　希望納期　' + deliveryLabel(originalDate)] : []), ...(ref.signer ? ['',ref.signer] : [])].join('\n');
        return {subject,text,ref};
    };

    // Do not count an unanswered reminder as another quotation. Retain any independently saved answers.
    function quoteRequests(app, worker, departmentId) {
        const groups = new Map();
        const pages = app.getOutlookAssistDraftPages(worker);
        for (const page of pages) {
            const ref = page.partMail;
            if (!ref?.quote || ref.departmentId !== departmentId) continue;
            const key = quoteThreadKey(page);
            if (!key) continue;
            if (!groups.has(key)) groups.set(key,[]);
            groups.get(key).push(page);
        }
        const requests = [...groups.values()].flatMap(group => {
            const answered = group.filter(p => p.quoteAnswers?.length);
            const waiting = group.find(p => p.mailStatus === 'waiting');
            const owners = answered.length ? answered : [group.find(p => p.quoteCancellations?.length) ||
                group.find(p => !p.reminderFor) || group[0]];
            const completed = !waiting && group.some(p => p.mailStatus === 'complete');
            return owners.map(page => ({page,waiting,completed}));
        });
        // Older undo operations could restore a second identical copy after import.
        // Keep both drafts and group only identical answers from the same source.
        const distinct = new Map();
        for (const row of requests) {
            const p = row.page;
            const key = p.quoteAnswers?.length || p.quoteCancellations?.length
                ? JSON.stringify([p.quoteSourceId || p.pageId,p.partMail,p.quoteAnswers,p.quoteCancellations]) : p.pageId;
            const prior = distinct.get(key);
            if (!prior) distinct.set(key,row);
            else {
                prior.waiting ||= row.waiting;
                prior.completed = !prior.waiting && (prior.completed || row.completed);
            }
        }
        return [...distinct.values()];
    }

    // The four-digit number is searchable but can be shared by several orders.
    // Follow the reply ID, including earlier cancellations and legacy reminder replies.
    P.outlookQuoteOrderIndex = function (pages) {
        const byReply = new Map(), result = new Map();
        for (const order of store.activeData.partOrders || []) {
            if (!order.quoteReplyId) continue;
            if (!byReply.has(order.quoteReplyId)) byReply.set(order.quoteReplyId,[]);
            byReply.get(order.quoteReplyId).push(orderReference(order));
        }
        if (!byReply.size) return result;
        const byId = new Map(pages.map(p => [p.pageId,p]));
        for (const page of pages) {
            if (!page.partMail?.quote || page.partMail.departmentId !== store.data.currentDepartmentId) continue;
            const root = byId.get(page.reminderFor);
            const id = root && this.outlookQuoteReminderMatches(page,root) ? root.pageId : page.pageId;
            for (const answer of [...(page.quoteAnswers || []),...(page.quoteCancellations || [])]) {
                const numbers = byReply.get(answer.id);
                if (!numbers) continue;
                if (!result.has(id)) result.set(id,new Set());
                for (const number of numbers) result.get(id).add(number);
            }
        }
        return result;
    };

    // Search the saved order's current number even after receipt. The number itself
    // is not a key and may occur on unrelated purchases in this department.
    P.outlookInquiryNumberIndex = function (pages) {
        const result = new Map();
        const inquiries = pages.filter(p => p.partMail?.departmentId === store.data.currentDepartmentId &&
            !p.partMail.quote && Array.isArray(p.partMail.orders) && p.partMail.orders.length);
        if (!inquiries.length) return result;
        const valid = orderActionTarget();
        const orders = new Map((store.activeData.partOrders || []).map(order => [order.id,order]));
        for (const page of inquiries) {
            const numbers = new Set();
            for (const saved of page.partMail.orders) {
                const order = orders.get(saved?.id);
                if (order?.systemOrderNumber && valid(order) && saved.unit === order.unit &&
                    saved.description === partLabel(order)) numbers.add(order.systemOrderNumber);
            }
            if (numbers.size) result.set(page.pageId,numbers);
        }
        return result;
    };

    P.outlookRequestedDelivery = function (page) {
        return this.isOutlookQuote(page) ? requestedDelivery(this,page) : null;
    };

    // Deadlines are stored as ISO days. Keep literal matches for free text and codes,
    // and additionally recognize a complete Japanese or slash-delimited date.
    function includesMonthDay(period, monthDay) {
        if (period?.months) return period.months[0] <= monthDay && monthDay <= period.months[1];
        if (!period?.day) return false;
        const first = Number(period.day.slice(0,4)), last = period.through || period.day;
        // Include a real occurrence of the month/day in the window, including leap days.
        const stop = Math.min(first + 8, Number(last.slice(0,4)));
        for (let year=first; year<=stop; year++) {
            const iso = String(year).padStart(4,'0') + '-' + monthDay;
            if (period.day <= iso && iso <= last && MaintenanceStore.validOrderDay(iso)) return true;
        }
        return false;
    }
    P.outlookSearchTerms = function (query) {
        return query.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean).map(term => {
            const day = /^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/.exec(term);
            const short = !day && /^(\d{1,2})[月/](\d{1,2})日?$/u.exec(term);
            if (!day && !short) return text => text.includes(term);
            const [m,d] = (day || short).slice(-2).map(s => s.padStart(2,'0'));
            const md = m + '-' + d;
            // Dates can occur in the message itself as well as in the structured index.
            // Match complete numbers in both places. A 4/1 query must not match 4/10.
            const month = m.replace(/^0/,'0?'), date = d.replace(/^0/,'0?');
            const year = day ? day[1] : '[0-9]{4}';
            const literal = new RegExp('(?:^|[^0-9])' + year + '[-/.年]' + month + '[-/.月]' + date + '(?![0-9])','u');
            if (short) {
                // A model like ABC-01/02-Z is searchable literally, but isn't January 2.
                // Only expand padding/notation on stand-alone days or complete dates.
                const exact = new RegExp('(?:^|[^0-9])' + term + '(?![0-9])','u');
                const standalone = new RegExp('(?:^|[^0-9a-z_/-])' + month + '[月/]' + date + '(?![0-9a-z_-])','iu');
                return (text,period) => includesMonthDay(period,md) || exact.test(text) ||
                    standalone.test(text) || literal.test(text);
            }
            const iso = day[1] + '-' + md;
            const valid = MaintenanceStore.validOrderDay(iso);
            return (text,period) => literal.test(text) ||
                (valid && !!period?.day && iso >= period.day && iso <= (period.through || period.day));
        });
    };

    function deliveryGap({day,through,months,condition}, answered) {
        if ((!day && !months) || !answered || !MaintenanceStore.validOrderDay(answered)) return null;
        if (months) {
            const md = answered.slice(5);
            return md >= months[0] && md <= months[1] ? 0 : null;
        }
        // Compare with the nearer boundary, including both days in the requested window.
        const last = through || day;
        if (!through && /まで|以前/u.test(condition || '') && answered <= day) return 0;
        if (answered >= day && answered <= last) return 0;
        return (Date.parse(answered) - Date.parse(answered < day ? day : last)) / 86400000;
    }
    function showDeliveryGap(box, requested, gap) {
        box.hidden = gap == null;
        box.textContent = '';
        if (box.hidden) return;
        const label = gap > 0 ? gap + '日遅れ' : gap < 0 ? -gap + '日早い' : requested.through || requested.months ? '希望期間内' : /まで|以前/u.test(requested.condition || '') ? '期限内' : '希望どおり';
        box.dataset.late = String(gap > 0);
        box.append('希望納期 ' + deliveryLabel(requested) + '　');
        element(box,'strong',label);
    }

    function quoteStatusRows(app, worker, departmentId) {
        const orders = quoteOrders();
        const cancelled = cancelledQuoteOrders();
        const requests = quoteRequests(app,worker,departmentId);
        return requests.map(({page,waiting,completed}) => {
            const ref = page.partMail;
            const delivery = requestedDelivery(app,page);
            const key = fields => fields.join(' ').normalize('NFKC').toLowerCase();
            const replies = new Map((page.quoteAnswers || []).map(a => [a.stockCardId,a]));
            const requested = quotedQuantities(app,page,quotedParts(ref));
            const items = quotedParts(ref).map(part => {
                const answer = replies.get(part.stockCardId);
                const order = answer && orders.get(answer.id);
                const history = cancelled(page,part.stockCardId,answer);
                const search = key([partLabel(part),answer?.quotationNumber,answer?.validUntil,answer?.dueDate,
                    !order && answer ? missingQuoteField(answer) || (!hasQuoteResponse(answer) ? '入力途中' : '') : '',
                    order && orderReference(order),...history.map(orderReference)]);
                return {part,answer,order,cancelled:history,search,gap:deliveryGap(delivery,answer?.dueDate),
                    quantity:answer?.quantity ?? requested(part)};
            });
            const notes = quoteValidityNotes(items,waiting?.replyDue);
            items.forEach((item,i) => { item.validity = notes[i].join(' '); });
            const count = items.length, answered = items.filter(i => hasQuoteResponse(i.answer,i.order)).length;
            const placed = items.filter(i => i.order).length;
            const closed = completed && answered < count;
            const ordering = placed > 0 && placed < count;
            const state = !answered && closed ? 'closed' :
                !answered ? (items.some(i => i.answer) ? 'draft' : page.mailStatus === 'unsent' && !waiting ? 'unsent' : 'none') :
                placed === count ? 'ordered' : answered < count ? 'partial' : placed ? 'ordering' : 'answered';
            const expires = firstQuoteExpiry(items);
            const {title,subject} = app.outlookDraftHeading(page);
            const search = key([title,subject,ref.company,waiting?.replyDue]);
            return {page,title,subject,items,state,expires,answered,placed,count,search,waiting,delivery,closed,ordering};
        }).sort(byQuoteExpiry);
    }

    function byQuoteExpiry(a,b) {
        return Number(!a.expires) - Number(!b.expires) || (a.expires || '').localeCompare(b.expires || '') ||
            Number(a.state === 'ordered') - Number(b.state === 'ordered');
    }
    function firstQuoteExpiry(items) {
        return items.flatMap(i => !i.order && i.answer?.validUntil ? [i.answer.validUntil] : []).sort()[0];
    }

    function quoteMatches(row,terms,expiresBy,lateDelivery) {
        // Generated subjects include the first part name. A part-specific term
        // must still match the same line as its quotation number, dates or PO.
        const local = [];
        for (const matches of terms) {
            // The requested window is shared by the whole quote. One line's reply or
            // expiry on the same day must not exclude the other requested parts.
            if (matches('',row.delivery) ||
                (row.waiting?.replyDue && matches('',{day:row.waiting.replyDue}))) continue;
            if (row.items.some(item => matches(item.search))) local.push(matches);
            else if (!matches(row.search)) return null;
        }
        if (!local.length && !expiresBy && !lateDelivery) return row;
        const lines = row.items.filter(item => local.every(matches => matches(item.search)) &&
            (!expiresBy || (!item.order && item.answer?.validUntil && item.answer.validUntil <= expiresBy)) &&
            (!lateDelivery || item.gap > 0));
        return lines.length ? {...row,matches:new Set(lines),expires:firstQuoteExpiry(lines)} : null;
    }

    // Intersect the active search with the requested line status, not just the
    // overall request. Leave other lines visible for context, without matching them.
    function quoteLinesForState(row,key) {
        const lines = [...(row.matches || row.items)];
        if (key === 'none') {
            if (row.closed || !['none','partial','draft'].includes(row.state) ||
                (row.page.mailStatus === 'unsent' && !row.waiting)) return [];
            return lines.filter(item => !item.order && !item.answer);
        }
        if (key === 'draft') return lines.filter(item => !item.order && item.answer && !hasQuoteResponse(item.answer));
        if (key === 'price' || key === 'date') {
            const label = key === 'price' ? '単価待ち' : '納期待ち';
            return lines.filter(item => !item.order && missingQuoteField(item.answer) === label);
        }
        return lines.filter(item => !item.order && hasQuoteResponse(item.answer));
    }

    // Only a trip from the list to a draft in this worker's session owns a return position.
    const quoteReturn = new WeakMap();
    P.outlookQuoteReturn = function (page) {
        const state = this.getOutlookAssistState(), saved = quoteReturn.get(state);
        return saved && saved.worker === state.selectedWorker && saved.departmentId === store.data.currentDepartmentId &&
            saved.pageId === page.pageId ? saved : null;
    };

    P.openOutlookQuoteStatus = function () {
        if (this._outlookAssistTemplateSession || document.getElementById('outlook-quote-status') ||
            document.getElementById('outlook-quote-answers') || !this.saveOutlookAssistDraftFromForm()) return;
        let session = this.getOutlookAssistState();
        const worker = session.selectedWorker;
        const departmentId = store.data.currentDepartmentId;
        if (!worker) return this.showToast('社員を選んでください。','warning');
        const current = () => this.currentView === 'outlookAssist' && departmentId === store.data.currentDepartmentId &&
            !this._outlookAssistTemplateSession && session === this.getOutlookAssistState() && session.selectedWorker === worker;
        const resume = this.outlookQuoteReturn(this.getCurrentOutlookAssistDraft());
        quoteReturn.delete(session);
        const opener = document.getElementById('outlook-open-quote-status');
        if (opener?.lastChild?.nodeType === Node.TEXT_NODE) opener.lastChild.textContent = ' 見積状況';
        let rows = quoteStatusRows(this,worker,departmentId);
        const dialog = element(document.body,'dialog',null,'outlook-address-review');
        dialog.id = 'outlook-quote-status';
        dialog.pendingReplyDays = new Map();
        const header = element(dialog,'header');
        element(header,'h3',worker + ' の見積状況').id = 'outlook-quote-status-heading';
        dialog.setAttribute('aria-labelledby','outlook-quote-status-heading');
        const close = () => {
            if (!this.canLeaveOutlookDeadlines(dialog)) return false;
            dialog.close();
            dialog.remove();
            return true;
        };
        button(header,'閉じる',close);
        dialog.oncancel = event => { event.preventDefault(); close(); };
        dialog.onclose = () => dialog.remove();
        const labels = {all:'すべて',unsent:'未送信',none:'未回答',draft:'入力途中',partial:'一部回答',price:'単価待ち',date:'納期待ち',answered:'回答済み・未発注',ordering:'一部発注',ordered:'発注済み',closed:'対応終了'};
        const lineFilter = key => ['none','draft','price','date','answered'].includes(key);
        const inState = (row,key) => lineFilter(key) ? quoteLinesForState(row,key).length > 0 :
            key === 'all' || row.state === key ||
            (key === 'ordering' && row.ordering) || (key === 'closed' && row.closed);
        const filters = element(dialog,'div',null,'po-quote-filters');
        filters.setAttribute('role','group');
        filters.setAttribute('aria-label','見積状況で絞り込む');
        const tools = element(dialog,'div',null,'po-quote-tools');
        const search = element(tools,'input');
        Object.assign(search,{type:'search',placeholder:'仕入先・部品・見積番号・発注番号・期限・希望納期・回答納期',autocomplete:'off'});
        search.setAttribute('aria-description','型番・返信期限・見積有効期限・希望納期（期間内の日付も可）・回答納期・単価待ち・納期待ちでも検索できます。部品名と見積番号などは同じ品目で照合します。例 軸受 2027/3/15');
        search.setAttribute('aria-label','見積を検索');
        const only = element(tools,'label');
        const due = element(only,'input');
        due.type = 'checkbox';
        only.append('未発注で見積期限まで7日以内・期限切れ');
        const lateLabel = element(tools,'label');
        const late = element(lateLabel,'input');
        Object.assign(late,{type:'checkbox',name:'lateReply'});
        lateLabel.append('返信期限超過');
        const lateDeliveryLabel = element(tools,'label');
        const deliveryLate = element(lateDeliveryLabel,'input');
        Object.assign(deliveryLate,{type:'checkbox',name:'lateDelivery'});
        lateDeliveryLabel.append('回答納期が希望より遅い');
        let unset = !!resume?.unset;
        const noDate = button(tools,'返信期限未設定',() => {
            unset = !unset;
            if (unset) late.checked = false;
            render();
        });
        noDate.name = 'unsetReply';
        const overdue = row => !!row.waiting?.replyDue && row.waiting.replyDue < MaintenanceStore.toLocalDateString();
        const notice = element(dialog,'output',null,'po-quote-result');
        const list = element(dialog,'div',null,'po-quote-list');
        const stale = () => { close(); this.showToast('下書きが変わりました。見積状況を開き直してください。','warning'); };
        const open = (page,reply,trigger,reference,owner,stockCardId,subset) => {
            if (!current() || !dialog.open || !trigger.isConnected) return stale();
            const pages = this.getOutlookAssistDraftPages(worker), index = pages.findIndex(p => p.pageId === page.pageId);
            const active = pages[index];
            if (!active || active.mailRevision !== page.mailRevision ||
                JSON.stringify(active.partMail) !== JSON.stringify(page.partMail) ||
                JSON.stringify(active.quoteAnswers) !== JSON.stringify(page.quoteAnswers) ||
                JSON.stringify(active.quoteCancellations) !== JSON.stringify(page.quoteCancellations)) return stale();
            if (owner) {
                // The active reminder can change while the list is open. Never fall back to a different letter.
                const row = quoteRequests(this,worker,departmentId).find(r => r.page.pageId === owner.pageId);
                if (row?.waiting?.pageId !== page.pageId || active.mailStatus !== 'waiting' ||
                    active.replyDue !== page.replyDue || active.reminderFor !== page.reminderFor) return stale();
            }
            const position = {worker,departmentId,pageId:page.pageId,filter,query:search.value,unset,lateDelivery:deliveryLate.checked,
                filteredRequest:trigger.classList.contains('po-quote-field-reminder') && !!trigger.parentElement.querySelector('[name=reminderScope]'),
                ...(owner ? {focusPageId:owner.pageId,waitingId:page.pageId} : {}),
                ...(stockCardId ? {stockCardId,fromLine:trigger.classList.contains('po-quote-open-line'),fromField:trigger.classList.contains('po-quote-waiting-field')} : {}),
                due:due.checked,late:late.checked,top:dialog.scrollTop,reply,offset:trigger.getBoundingClientRect().top - dialog.getBoundingClientRect().top};
            if (reference) {
                const order = (store.activeData.partOrders || []).find(o => o.id === reference.id && o.quoteReplyId === reference.answerId);
                const part = order && orderActionTarget()(order);
                const linked = [...(active.quoteAnswers || []),...(active.quoteCancellations || [])]
                    .some(a => a.id === reference.answerId && a.stockCardId === reference.stockCardId);
                if (!part || !linked || part.stockCardId !== reference.stockCardId)
                    return this.showToast('この見積の注文を特定できません。部品管理で注文履歴を確認してください。','warning');
                const source = this.getCurrentOutlookAssistDraft().pageId;
                const back = () => {
                    this.closeModal();
                    if (!current() || source !== this.getCurrentOutlookAssistDraft().pageId) return;
                    quoteReturn.set(session,{...position,pageId:source,focusPageId:page.pageId,orderId:reference.id});
                    this.openOutlookQuoteStatus();
                };
                if (!close()) return;
                this.openLowStockParts(part,'',{query:String(order.id),orderId:order.id,history:true,quoteBack:back});
                return;
            }
            if (!close()) return;
            quoteReturn.set(session,position);
            this.jumpOutlookAssistDraftPage(index);
            if (this.getCurrentOutlookAssistDraft().pageId !== page.pageId) return;
            if (reply) this.openOutlookQuoteAnswers();
            else if (trigger.classList.contains('po-quote-field-reminder')) this.makeOutlookReminder(true,subset);
        };
        const card = ({page,title,subject,items,state,answered,placed,count,waiting,delivery,ordering,closed,matches}) => {
            const article = element(list,'article');
            const openAnswer = (trigger,item) => open(page,true,trigger,null,null,item?.part.stockCardId);
            article.dataset.state = state;
            article.dataset.page = page.pageId;
            const top = element(article,'div',null,'po-quote-card-header');
            const badges = [state];
            if (ordering && state !== 'ordering') badges.push('ordering');
            if (closed && state !== 'closed') badges.push('closed');
            for (const key of badges) {
                const text = key === 'closed' && !answered ? '未回答で完了' : labels[key];
                element(top,'span',text,'po-quote-state').dataset.state = key;
            }
            element(top,'strong',page.partMail.company || '仕入先未設定');
            element(top,'small','回答 ' + answered + ' / ' + count + '　発注 ' + placed + ' / ' + count);
            element(article,'div',title,'po-quote-page-name');
            if (subject && subject !== title) element(article,'div','件名　' + subject,'po-quote-subject');
            if (waiting) {
                const day = waiting.replyDue;
                const tag = element(article,'div',null,'po-quote-reply');
                const today = MaintenanceStore.toLocalDateString();
                tag.dataset.due = !day ? 'unset' : day < today ? 'late' : day === today ? 'today' : 'future';
                tag.append('返信期限 ' + (day || '未設定') +
                    (overdue({waiting}) ? '（期限超過）' : day === today ? '（本日）' : ''));
                if (tag.dataset.due === 'late')
                    element(article,'span',this.outlookReplyOverdueLabel(day),'outlook-days-late');
                if (waiting.pageId !== page.pageId) {
                    const go = button(article,waiting.reminderFor ? '返信待ちの催促メールを開く' : '返信待ちの依頼を開く',
                        event => open(waiting,false,event.currentTarget,null,page),'secondary-btn po-quote-waiting');
                    go.dataset.waiting = waiting.pageId;
                }
                if (unset && !day) {
                    this.mountOutlookReplyDeadline(article,waiting,saved => {
                        // An atomic rollback replaces the state object. Keep the entered day for a retry.
                        session = this.getOutlookAssistState();
                        if (!saved) return;
                        rows = quoteStatusRows(this,worker,departmentId);
                        render();
                        (list.querySelector('.outlook-inline-deadline input') || noDate).focus();
                    });
                }
            }
            if ((delivery.day || delivery.months) && items.every(item => item.gap == null)) {
                element(article,'div','希望納期 ' + deliveryLabel(delivery),'po-quote-requested');
            }
            for (const item of items) {
                const {part,answer,order,quantity,cancelled,gap} = item;
                const line = element(article,'div',null,'po-quote-line');
                const main = element(line,'div');
                if (matches?.has(item)) {
                    line.classList.add('po-quote-match');
                    if (matches.size === 1) element(main,'span','該当','po-quote-hit');
                    else {
                        const direct = button(main,'該当品目を開く',event => openAnswer(event.currentTarget,item),
                            'po-quote-hit po-quote-open-line');
                        direct.dataset.stockCardId = part.stockCardId;
                        direct.setAttribute('aria-label',partLabel(part) + ' の見積回答を開く');
                    }
                }
                element(main,'b',partLabel(part));
                const cost = answer && MaintenanceStore.orderPricing(answer.unitPrice,answer.quantity);
                element(main,'small',[amount(quantity,part.unit),answer?.quotationNumber && quotationLabel(answer),
                    !order && cost && '見積額 ' + yen(cost.orderAmount),answer?.dueDate && '回答納期 ' + displayDate(answer.dueDate)]
                    .filter(Boolean).join('　'));
                if (gap != null) showDeliveryGap(element(main,'span',null,'po-quote-gap'),delivery,gap);
                const side = element(line,'div',null,'po-quote-line-status');
                if (item.validity) element(main,'div',item.validity,'po-quote-validity-note');
                if (order) recordedQuoteComparison(main,answer,order);
                cancelledQuoteHistory(main,cancelled);
                if (count > 1 || order) element(side,'b',order ? '発注済み ' + orderNumber(order) :
                    hasQuoteResponse(answer) ? labels.answered : answer ? labels.draft : state === 'unsent' ? labels.unsent : labels.none);
                if (!order && missingQuoteField(answer)) {
                    const jump = button(side,'',event => openAnswer(event.currentTarget,item),'po-quote-waiting-field');
                    showMissingQuoteField(jump,answer);
                    jump.dataset.stockCardId = part.stockCardId;
                    jump.setAttribute('aria-label',partLabel(part) + '　' + jump.textContent +
                        (jump.dataset.field === 'price' ? '　回答単価を入力' : '　回答納期を入力'));
                }
                if (answer?.validUntil) quoteExpiry(element(side,'span'),answer.validUntil);
                const related = order ? [order,...cancelled] : cancelled;
                for (const purchase of related) {
                    const reference = {id:purchase.id,answerId:purchase.quoteReplyId,stockCardId:part.stockCardId};
                    const label = related.length > 1 ? (purchase.cancelledOn && !purchase.received ? '取消履歴 ' : '注文履歴 ') +
                        orderNumber(purchase) : '注文履歴を開く';
                    const link = button(side,label,event => open(page,false,event.currentTarget,reference),'secondary-btn po-quote-history');
                    link.dataset.order = purchase.id;
                    link.setAttribute('aria-label',label + '　' + partLabel(part) + '　' + orderReference(purchase));
                }
            }
            const actions = element(article,'div',null,'po-quote-links');
            button(actions,'下書きを開く',event => open(page,false,event.currentTarget));
            const pending = items.filter(item => !item.order && (item.answer?.unitPrice == null || !item.answer.dueDate));
            const targets = matches ? pending.filter(item => matches.has(item)) : pending;
            if (targets.length && (pending.some(item => missingQuoteField(item.answer)) ||
                (waiting && targets.length < pending.length))) {
                let scope;
                if (targets.length < pending.length) {
                    const label = element(actions,'label','催促する品目','po-reminder-scope');
                    scope = element(label,'select');
                    scope.name = 'reminderScope';
                    scope.setAttribute('aria-label','催促する品目　' + (title || page.partMail.company));
                    scope.add(new Option('絞り込んだ品目だけ（' + targets.length + '品目）','filtered'));
                    scope.add(new Option('依頼全体（' + pending.length + '品目）','all'));
                }
                const followUp = button(actions,'不足項目だけ催促',event => {
                    const ids = scope?.value === 'filtered' ? targets.map(item => item.part.stockCardId) : null;
                    open(page,false,event.currentTarget,null,null,null,ids);
                },'secondary-btn po-quote-field-reminder');
                followUp.title = '選んだ未発注品のうち、未回答の単価・納期だけを尋ねる下書きを作ります。';
            }
            const target = matches && ([...matches].find(item => !item.order) || [...matches][0]);
            button(actions,placed === count || target?.order ? '回答を確認' : '見積回答・発注',
                event => openAnswer(event.currentTarget,target),'primary-btn');
        };
        let filter = resume?.filter || 'all';
        search.value = resume?.query || '';
        due.checked = !!resume?.due;
        late.checked = !!resume?.late;
        deliveryLate.checked = !!resume?.lateDelivery;
        const reset = withoutDate => {
            filter = 'all';
            search.value = '';
            due.checked = late.checked = deliveryLate.checked = false;
            unset = withoutDate;
            render();
        };
        const render = () => {
            if (!current()) return stale();
            const terms = this.outlookSearchTerms(search.value);
            const limit = due.checked ? new Date(Date.parse(MaintenanceStore.toLocalDateString()) + 7 * 86400000)
                .toISOString().slice(0,10) : '';
            noDate.setAttribute('aria-pressed',String(unset));
            const visible = rows.filter(r => (!late.checked || overdue(r)) &&
                (!unset || (r.waiting && !r.waiting.replyDue)))
                .map(row => quoteMatches(row,terms,limit,deliveryLate.checked)).filter(Boolean);
            for (const chip of filters.children) {
                const key = chip.dataset.state;
                const count = visible.filter(r => inState(r,key)).length;
                chip.setAttribute('aria-pressed',String(filter === key));
                chip.textContent = labels[key] + ' ';
                element(chip,'span',count + '件');
            }
            const selected = visible.filter(r => inState(r,filter)).map(row => {
                if (!lineFilter(filter)) return row;
                const lines = quoteLinesForState(row,filter);
                return {...row,matches:new Set(lines),expires:firstQuoteExpiry(lines)};
            });
            if (late.checked) selected.sort((a,b) => a.waiting.replyDue.localeCompare(b.waiting.replyDue));
            else if (terms.length || deliveryLate.checked || due.checked || lineFilter(filter)) selected.sort(byQuoteExpiry);
            list.replaceChildren();
            notice.textContent = selected.length + ' / ' + rows.length + '件　' +
                (lineFilter(filter) ? labels[filter] + ' ' + selected.reduce((n,r) => n + r.matches.size,0) + '品目　' : '') +
                (rows.length ? (late.checked ? '返信期限が古い順' : '未発注の見積有効期限が近い順') :
                    '部品管理や「まとめて見積依頼」で作成した見積がここに表示されます。');
            if (!selected.length && rows.length) {
                element(list,'p','条件に一致する見積はありません。');
                button(list,'条件をクリア',() => { reset(false); search.focus(); });
            }
            for (const row of selected) card(row);
        };
        for (const key of Object.keys(labels)) {
            if (['ordering','closed'].includes(key) && filter !== key && !rows.some(r => inState(r,key))) continue;
            const chip = button(filters,'',() => { filter = key; render(); });
            chip.dataset.state = key;
        }
        search.oninput = due.onchange = deliveryLate.onchange = render;
        late.onchange = () => { if (late.checked) unset = false; render(); };
        dialog.revealReplyInput = () => reset(true);
        watchQuoteDate(dialog,render);
        render();
        dialog.showModal();
        if (resume) {
            const article = [...list.children].find(el => el.dataset.page === (resume.focusPageId || resume.pageId));
            const line = (resume.fromLine || resume.fromField) && article &&
                [...article.querySelectorAll(resume.fromField ? '.po-quote-waiting-field' : '.po-quote-open-line')]
                .find(el => el.dataset.stockCardId === resume.stockCardId);
            const trigger = resume.orderId && article
                ? [...article.querySelectorAll('.po-quote-history')].find(el => el.dataset.order === String(resume.orderId))
                : resume.waitingId && article
                    ? [...article.querySelectorAll('.po-quote-waiting')].find(el => el.dataset.waiting === resume.waitingId)
                    : line || article?.querySelector(resume.reply ? '.po-quote-links .primary-btn' : '.po-quote-links .secondary-btn');
            dialog.scrollTop = resume.top;
            if (trigger) {
                trigger.focus({preventScroll:true});
                dialog.scrollTop += trigger.getBoundingClientRect().top - dialog.getBoundingClientRect().top - resume.offset;
            }
        }
    };

    // Only selected, editable rows receive shared document fields. Existing entries win.
    function commonQuoteFields(form,rows) {
        const editable = rows.filter(row => !row.box.disabled);
        if (editable.length < 2) return null;
        const panel = element(form,'details',null,'po-quote-common');
        form.insertBefore(panel,rows[0].box);
        element(panel,'summary','見積番号・有効期限を一括入力');
        element(panel,'p','同じ見積書の部品を選びます。入力済みの番号や期限と異なる品目は、両方の欄をそのまま残します。');
        const fields = element(panel,'div',null,'outlook-quote-fields');
        const number = element(element(fields,'label','共通の見積番号'),'input');
        Object.assign(number,{name:'commonQuotationNumber',type:'text',maxLength:64,autocomplete:'off'});
        const until = element(element(fields,'label','共通の見積有効期限'),'input');
        Object.assign(until,{name:'commonValidUntil',type:'date',autocomplete:'off'});
        const targets = element(panel,'div',null,'po-quote-targets');
        const choices = editable.map(row => {
            const label = element(targets,'label');
            const check = element(label,'input');
            Object.assign(check,{type:'checkbox',checked:true});
            const text = element(label,'span',partLabel(row.saved));
            const reason = element(text,'small','','po-quote-conflict');
            return {check,row,reason};
        });
        const actions = element(panel,'div',null,'po-quote-bulk-buttons');
        const message = element(panel,'p');
        message.setAttribute('role','status');
        const feedback = (msg,bad=false) => {
            message.classList.toggle('po-danger',bad);
            message.textContent = msg;
        };
        const choose = button(actions,'',() => {
            const select = choices.some(c => !c.check.disabled && !c.check.checked);
            for (const c of choices) if (!c.check.disabled) c.check.checked = select;
            refresh();
        });
        const clear = () => { number.value = ''; until.value = ''; };
        button(actions,'入力をクリア',() => { clear(); refresh(); feedback('一括入力欄をクリアしました。各部品の値はそのままです。'); });
        const pending = () => !!(number.value.trim() || until.value || until.validity.badInput);
        // Use the exact same plan for the live item count and for applying the
        // edits. A different number OR expiry protects the entire document pair.
        function plan(value = number.value.trim()) {
            const updates = [], pairs = [];
            let excluded = 0, skipped = 0;
            for (const {check,row,reason} of choices) {
                reason.textContent = '';
                if (!check.checked || check.disabled || (!value && !until.value)) continue;
                const id = row.number.value.trim(), day = row.until.value;
                const conflict = row.until.validity.badInput ? '期限を入力中' :
                    value && id && quotationKey(value) !== quotationKey(id) ? '見積番号が異なります' :
                    until.value && day && until.value !== day ? '有効期限が異なります' : '';
                const cells = [];
                for (const [field,content] of [[row.number,value],[row.until,until.value]]) {
                    if (!content) continue;
                    if (field.value.trim() || field.validity.badInput) skipped++;
                    else cells.push([field,content]);
                }
                if (conflict) {
                    reason.textContent = '対象外　' + conflict;
                    excluded++;
                } else if (cells.length) {
                    updates.push({row,cells});
                    if ((!value && id) || (!until.value && day)) pairs.push({row});
                }
            }
            return {updates,pairs,excluded,skipped};
        }
        const apply = button(actions,'',() => {
            if (!pending()) return feedback('見積番号か有効期限を入力してください。',true);
            if (!until.reportValidity()) return;
            let value;
            try { value = MaintenanceStore.quotationNumber(number.value); }
            catch (error) { feedback(error.message,true); number.focus(); return; }
            const {updates,pairs,excluded,skipped} = plan(value);
            if (pairs.length) {
                const preview = pairs.slice(0,4).map(({row}) => partLabel(row.saved) + '　' +
                    (value || row.number.value.trim()) + '　' + (until.value || row.until.value));
                if (pairs.length > 4) preview.push('ほか' + (pairs.length - 4) + '品目');
                if (!confirm('入力済みの片方の欄と組み合わせます。同じ見積書の番号と有効期限ですか？\n\n' + preview.join('\n'))) {
                    feedback('一括入力を中止しました。各部品の値はそのままです。');
                    return;
                }
            }
            const changed = updates.length;
            for (const {row,cells} of updates) {
                for (const [field,content] of cells) field.value = content;
                row.box.dispatchEvent(new Event('input',{bubbles:true}));
            }
            if (changed) {
                clear();
                apply.textContent = '空欄に反映';
            }
            feedback(changed + '品目に反映しました。' + (excluded ? excluded + '品目は対象外です。' : '') +
                (skipped ? '入力済みの' + skipped + '欄はそのままです。' : '') +
                (changed ? ' 「回答を保存」で確定します。' : excluded ? ' 一括入力欄を修正するかクリアしてください。' :
                    ' 対象の空欄がありません。'),!changed || !!excluded);
        },'primary-btn');
        function refresh() {
            for (const {check,row} of choices) {
                check.disabled = row.box.dataset.reset === 'true';
                check.closest('label').hidden = check.disabled;
            }
            const active = choices.filter(c => !c.check.disabled);
            const count = active.filter(c => c.check.checked).length;
            choose.disabled = !active.length;
            choose.textContent = count === active.length ? '選択解除' : 'すべて選択';
            const {updates} = plan();
            apply.textContent = updates.length ? updates.length + '品目の空欄に反映' :
                pending() ? '反映対象を確認' : '空欄に反映';
            apply.disabled = !count;
            feedback('');
        }
        form.addEventListener('quote-reset',refresh);
        form.addEventListener('input',event => {
            if (event.target.matches('[name=quotationNumber],[name=validUntil]')) refresh();
        });
        panel.addEventListener('input',refresh);
        panel.addEventListener('keydown',event => {
            if (event.key === 'Enter' && event.target.tagName === 'INPUT' && !event.isComposing && event.keyCode !== 229) {
                event.preventDefault();
                event.stopPropagation();
                apply.click();
            }
        });
        refresh();
        return () => {
            if (!pending()) return true;
            panel.open = true;
            feedback('一括入力が未反映です。空欄に反映するか、入力をクリアしてください。',true);
            (apply.disabled ? choose : apply).focus();
            panel.scrollIntoView({block:'nearest'});
            return false;
        };
    }

    P.openOutlookQuoteAnswers = function () {
        if (this._outlookAssistTemplateSession || document.getElementById('outlook-quote-answers') ||
            document.getElementById('part-order-dialog') || !this.saveOutlookAssistDraftFromForm()) return;
        const page = this.getCurrentOutlookAssistDraft(), ref = page.partMail, departmentId = store.data.currentDepartmentId;
        const app = this, worker = this.getOutlookAssistState().selectedWorker;
        const fail = () => this.showToast('見積依頼の部品と部署を確認してください。','warning');
        if (!ref?.quote || departmentId !== ref.departmentId) return fail();
        const parts = quotedParts(ref);
        if (!validQuotedParts(parts)) return fail();
        const pages = this.getOutlookAssistDraftPages(worker);
        const savedPage = this.outlookSavedQuotePage(page,pages);
        if (savedPage.pageId !== page.pageId) {
            const navigation = this.outlookQuoteReturn(page);
            if (navigation) navigation.pageId = savedPage.pageId;
            this.jumpOutlookAssistDraftPage(pages.indexOf(savedPage));
            if (this.getCurrentOutlookAssistDraft().pageId !== savedPage.pageId) return fail();
            this.showToast(savedPage.quoteAnswers?.length ? '同じ依頼の見積回答を保存した下書きを開きました。' :
                '元の見積依頼に回答をまとめて記録します。','info');
            return this.openOutlookQuoteAnswers();
        }
        const back = this.outlookQuoteReturn(page);
        const snapshot = d => JSON.stringify([d.pageId,d.mailRevision,d.partMail,d.quoteAnswers,d.quoteCancellations,d.mailStatus,d.replyDue]);
        const initial = snapshot(page);
        const current = () => this.currentView === 'outlookAssist' && departmentId === store.data.currentDepartmentId &&
            !this._outlookAssistTemplateSession && this.getOutlookAssistState().selectedWorker === worker;
        const dialog = element(document.body,'dialog',null,'outlook-address-review');
        dialog.id = 'outlook-quote-answers';
        element(dialog,'h3','見積回答を記録').id = 'outlook-quote-heading';
        dialog.setAttribute('aria-labelledby','outlook-quote-heading');
        element(dialog,'strong',ref.company + '　' + parts.length + '品目');
        element(dialog,'p','単価か回答納期があれば「回答済み」、番号・期限だけなら「入力途中」で保存します。「発注画面へ」で回答を保存し、発注内容を確認できます。');
        const form = element(dialog,'form');
        const status = element(form,'p','','po-danger');
        status.setAttribute('role','alert');
        const input = (box,label,name,value,type='text') => {
            const field = element(element(box,'label',label),'input');
            Object.assign(field,{name,type,value:value ?? '',autocomplete:'off'});
            return field;
        };
        const linkedOrder = id => (store.activeData.partOrders || []).find(o => o.quoteReplyId === id && orderFromQuote(o));
        const cancelled = cancelledQuoteOrders();
        const requestedQuantity = quotedQuantities(this,page,parts);
        const requestedWindow = requestedDelivery(this,page);
        const rows = parts.map((saved,index) => {
            const box = element(form,'fieldset');
            const legend = element(box,'legend',partLabel(saved));
            const badge = element(legend,'span',null,'po-quote-row-tag');
            const pendingField = element(legend,'small',null,'po-quote-waiting-field');
            pendingField.setAttribute('role','status');
            const old = page.quoteAnswers?.find(r => r.stockCardId === saved.stockCardId);
            const id = old?.id || 'qr-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + store.generateId());
            const linked = linkedOrder(id);
            cancelledQuoteHistory(box,cancelled(page,saved.stockCardId,old));
            const requested = requestedQuantity(saved);
            if (requested == null) {
                element(box,'p','本文から数量を特定できません。部品名・型番・単位と数量を確認してください。作成時 ' +
                    amount(saved.quantity,saved.unit),'po-quote-caution');
            } else if (old && old.quantity !== requested) {
                element(box,'p','保存済みの回答は ' + amount(old.quantity,saved.unit) + '、本文は ' +
                    amount(requested,saved.unit) + ' です。','po-quote-caution');
            } else if (requested !== saved.quantity) {
                element(box,'p','本文の数量 ' + amount(requested,saved.unit) + ' を反映しました（作成時 ' +
                    amount(saved.quantity,saved.unit) + '）。','po-quote-updated');
            }
            const grid = element(box,'div',null,'outlook-quote-fields');
            const qty = input(grid,'数量（' + saved.unit + '）','quantity',old?.quantity ?? requested,'number');
            const startingQty = qty.value;
            Object.assign(qty,{min:'1',step:'1',inputMode:'numeric'});
            const price = input(grid,'回答単価（円／' + saved.unit + '）','unitPrice',old?.unitPrice);
            price.inputMode = 'decimal';
            const due = input(grid,'回答納期','dueDate',old?.dueDate,'date');
            const gap = element(due.parentElement,'span',null,'po-quote-gap');
            const number = input(grid,'見積番号','quotationNumber',old?.quotationNumber);
            number.maxLength = 64;
            number.placeholder = '仕入先の見積書の番号';
            const until = input(grid,'見積有効期限（任意）','validUntil',old?.validUntil,'date');
            const expiry = element(box,'span');
            expiry.setAttribute('role','status');
            const validity = element(box,'div',null,'po-quote-validity-note');
            validity.setAttribute('role','status');
            const subtotal = element(box,'output');
            const resetPending = () => box.dataset.reset === 'true';
            function show() {
                quoteExpiry(expiry,until.value);
                showDeliveryGap(gap,requestedWindow,deliveryGap(requestedWindow,due.value));
                try {
                    const cost = MaintenanceStore.orderPricing(price.value,qty.valueAsNumber);
                    subtotal.textContent = cost ? '見積額 ' + yen(cost.orderAmount) : '単価未入力';
                    badge.textContent = linked ? '発注済み' : resetPending() ? '取消予定' : cost || due.value ? '回答済み' :
                        number.value.trim() || until.value || startingQty !== qty.value ? '入力途中' : '未回答';
                } catch (err) { subtotal.textContent = err.message; badge.textContent = '要確認'; }
                badge.dataset.done = String(!!linked || badge.textContent === '回答済み');
                showMissingQuoteField(pendingField,badge.textContent === '回答済み'
                    ? {unitPrice:price.value.trim() || null,dueDate:due.value} : null);
            }
            const error = element(box,'p','','po-danger');
            error.setAttribute('role','alert');
            box.oninput = box.onchange = () => { error.textContent = ''; status.textContent = ''; show(); };
            show();
            const open = element(box,'button','発注画面へ','secondary-btn');
            open.type = 'submit';
            open.value = String(index);
            if (linked) {
                box.disabled = true;
                open.hidden = true;
                element(box,'strong','発注登録済み　' + orderReference(linked),'po-state');
                recordedQuoteComparison(box,old,linked);
            } else if (old) {
                const fields = [qty,price,due,number,until];
                let beforeReset;
                const reset = button(box,'未回答に戻す',() => {
                    const undo = resetPending();
                    if (!undo) beforeReset = fields.map(field => field.value);
                    box.dataset.reset = String(!undo);
                    const values = undo ? beforeReset : [requested ?? saved.quantity,'','','',''];
                    fields.forEach((field,i) => { field.value = values[i]; field.disabled = !undo; });
                    open.hidden = open.disabled = !undo;
                    subtotal.hidden = !undo;
                    reset.textContent = undo ? '未回答に戻す' : '取消をやめる';
                    reset.setAttribute('aria-pressed',String(!undo));
                    note.hidden = undo;
                    error.textContent = status.textContent = '';
                    show();
                    form.dispatchEvent(new Event('quote-reset'));
                },'secondary-btn po-quote-reset');
                reset.setAttribute('aria-pressed','false');
                const note = element(box,'p','保存時にこの部品の回答を取り消します。発注や在庫は変わりません。','po-quote-clear-note');
                note.setAttribute('role','status');
                note.hidden = true;
            }
            return {saved,old,box,error,id,show,number,until,validity,read(target) {
                if (linked) return old;
                if (linkedOrder(id)) throw Error('すでに発注に使用されています。発注リストを確認してください。');
                if (!target && (resetPending() || (qty.value === startingQty &&
                    !number.value.trim() && !price.value.trim() && !due.value && !until.value))) return null;
                const part = quoteCard(app,ref,saved);
                const answer = MaintenanceStore.checkedQuoteAnswer({id,stockCardId:part.stockCardId,quantity:qty.valueAsNumber,
                    unitPrice:price.value,dueDate:due.value,quotationNumber:number.value,validUntil:until.value});
                return answer;
            }};
        });
        const replyBy = quoteThread(page,pages).find(p => p.mailStatus === 'waiting')?.replyDue;
        const checkValidity = () => {
            const notes = quoteValidityNotes(rows.map(row => ({
                answer:row.box.dataset.reset === 'true' ? null : {
                    quotationNumber:row.number.value,validUntil:row.until.value
                },
                order:row.box.disabled
            })),replyBy);
            rows.forEach((row,i) => {
                const message = notes[i].join(' ');
                if (row.validity.textContent !== message) row.validity.textContent = message;
                row.validity.hidden = !message;
            });
            return [...new Set(notes.flat())];
        };
        for (const event of ['input','change','quote-reset']) form.addEventListener(event,checkValidity);
        checkValidity();
        const commonReady = commonQuoteFields(form,rows);
        const footer = element(form,'footer');
        watchQuoteDate(dialog,() => rows.forEach(row => row.show()));
        const close = button(footer,back ? '見積状況に戻る' : '閉じる',null);
        const save = element(footer,'button',back ? '回答を保存して一覧へ' : '回答を保存','primary-btn');
        save.type = 'submit';
        save.value = 'all';
        save.disabled = rows.every(row => row.box.disabled);
        // Enter in a later line must never submit the first line's order button.
        form.onkeydown = event => {
            if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229 || event.target.tagName !== 'INPUT') return;
            event.preventDefault();
            if (!save.disabled) form.requestSubmit(save);
        };
        let busy = false;
        close.onclick = protectQuoteInputs(dialog,form,save,() => busy);
        const returnToList = () => {
            if (!back || !current() || this.getCurrentOutlookAssistDraft().pageId !== back.pageId) return;
            // A failed atomic save restores the data, including a fresh Outlook state object.
            // Keep this dialog's position for a retry, still scoped to its worker, department and page.
            quoteReturn.set(this.getOutlookAssistState(),back);
            this.openOutlookQuoteStatus();
        };
        dialog.onclose = () => {
            dialog.remove();
            const order = document.querySelector('#part-order-dialog[open]');
            if (back && order) order.addEventListener('close',returnToList,{once:true});
            else returnToList();
        };
        form.onsubmit = async event => {
            event.preventDefault();
            if (busy || !dialog.open || (commonReady && !commonReady()) || !form.reportValidity()) return;
            status.textContent = '';
            for (const row of rows) row.error.textContent = '';
            const target = rows[event.submitter?.value], answers = [], removed = [];
            const changed = '見積依頼が変わりました。もう一度開いてください。';
            const check = () => {
                if (!current() || snapshot(this.getCurrentOutlookAssistDraft()) !== initial) throw Error(changed);
            };
            const read = () => {
                check();
                answers.length = removed.length = 0;
                for (const row of rows) {
                    try {
                        const answer = row.read(row === target);
                        if (answer) answers.push(answer);
                        else if (row.old) removed.push(row);
                    } catch (error) {
                        row.error.textContent = error.message;
                        row.box.scrollIntoView({block:'center'});
                        throw error;
                    }
                }
                if (!answers.length && !removed.length) throw Error('単価・回答納期・見積番号・見積有効期限のいずれかを入力してください。');
            };
            try {
                read();
                const removalKey = () => JSON.stringify(removed.map(row => row.id));
                const confirmed = removalKey();
                if (removed.length && !confirm('次の' + removed.length + '品目を未回答に戻しますか？\n' +
                    removed.map(row => '・' + partLabel(row.saved)).join('\n') +
                    '\n\n単価・回答納期・見積番号・有効期限を取り消します。発注と在庫は変更しません。')) return;
                const answered = () => rows.every(row => row.box.disabled ||
                    hasQuoteResponse(answers.find(a => a.stockCardId === row.saved.stockCardId)));
                const thread = () => quoteThread(page,this.getOutlookAssistDraftPages(worker));
                const waitingPage = () => thread().find(p => p.mailStatus === 'waiting');
                const completedPage = () => !waitingPage() && thread().filter(p => p.mailStatus === 'complete')
                    .sort((a,b) => Date.parse(b.mailStatusAt || b.updatedAt) - Date.parse(a.mailStatusAt || a.updatedAt))[0];
                // Reopening is a choice only for a fresh loss of information.
                // Preserve the user's earlier decision on unchanged partial replies.
                const lostResponse = () => {
                    const missing = [];
                    for (const row of rows) {
                        if (row.box.disabled || !hasQuoteResponse(row.old)) continue;
                        const next = answers.find(a => a.stockCardId === row.saved.stockCardId);
                        if (!hasQuoteResponse(next)) missing.push([row.id,'both']);
                        else if (row.old.unitPrice != null && next.unitPrice == null) missing.push([row.id,'price']);
                        else if (row.old.dueDate && !next.dueDate) missing.push([row.id,'date']);
                    }
                    return missing.length ? JSON.stringify(missing) : '';
                };
                const wasReduced = lostResponse();
                const completed = (removed.length || wasReduced) && completedPage();
                const expectedComplete = completed && snapshot(completed);
                const losses = wasReduced ? JSON.parse(wasReduced) : [];
                const missingCount = key => losses.filter(([,kind]) => kind === key).length;
                const lost = [missingCount('price') && '単価 ' + missingCount('price') + '品目',
                    missingCount('date') && '回答納期 ' + missingCount('date') + '品目'].filter(Boolean);
                const reopen = completed && confirm((lost.length ? '回答済みの欄が空欄になりました（' + lost.join('、') + '）。\n' : '') +
                    (missingCount('both') && !removed.length
                    ? '単価と回答納期が両方とも空欄になった品目があります。見積番号・有効期限だけでは回答済みになりません。\n' : '') +
                    '完了した依頼を「返信待ち」に戻しますか？\n' +
                    '返信期限は未設定になります。キャンセルすると、完了のまま回答の訂正だけを保存します。');
                const waiting = answered() && waitingPage();
                const expectedWaiting = waiting && snapshot(waiting);
                const notice = waiting && quoteCompletionNotice(answers);
                const dates = checkValidity();
                const finish = waiting && confirm('全' + rows.length + '品目' +
                    (notice ? 'のうち、' + notice : 'の回答がそろいました。') + '\n' +
                    (dates.length ? dates.join('\n') + '\n' : '') +
                    (waiting.replyDue ? (waiting.reminderFor ? '催促メール' : 'この依頼') + 'の返信期限（' + waiting.replyDue + '）を解除します。\n' : '') +
                    'この依頼の「返信待ち」を「完了」に変更しますか？\nキャンセルすると、返信待ちのまま回答だけ保存します。');
                busy = form.inert = true;
                clearTimeout(this._outlookAssistSaveTimer);
                await store.runAtomicSaveBatch(() => {
                    read();
                    if (confirmed !== removalKey() || wasReduced !== lostResponse() || (finish && (!answered() ||
                        quoteCompletionNotice(answers) !== notice || snapshot(waitingPage() || {}) !== expectedWaiting)) ||
                        (reopen && snapshot(completedPage() || {}) !== expectedComplete)) throw Error(changed);
                    const updatedAt = new Date().toISOString();
                    const quoteCancellations = [...(page.quoteCancellations || [])];
                    for (const {id,saved} of removed) {
                        if ((store.activeData.partOrders || []).some(o => o.quoteReplyId === id && o.cancelledOn && !o.received))
                            quoteCancellations.push({stockCardId:saved.stockCardId,id});
                    }
                    this.setCurrentOutlookAssistDraft({...this.getCurrentOutlookAssistDraft(),quoteAnswers:answers,quoteCancellations,updatedAt});
                    // A reminder can own the waiting deadline while the original owns the answer.
                    // Commit both changes together. Do not complete unrelated requests for the same parts.
                    if (finish || reopen) {
                        const owner = finish ? waiting : completed;
                        const tracked = thread().find(p => p.pageId === owner.pageId);
                        if (!tracked || tracked.mailStatus !== owner.mailStatus) throw Error(changed);
                        Object.assign(tracked,{mailStatus:finish ? 'complete' : 'waiting',replyDue:'',mailStatusAt:updatedAt,updatedAt});
                    }
                });
                dialog.close();
                if (!current()) return;
                const updated = this.getCurrentOutlookAssistDraft();
                if (updated.pageId !== page.pageId) return;
                this.renderOutlookAssist();
                if (!target && removed.length) return this.showToast(removed.length + '品目を未回答に戻しました。' +
                    (reopen ? '依頼を返信待ちに戻しました。' : ''),'success');
                if (!target && reopen) return this.showToast('見積回答を訂正し、依頼を返信待ちに戻しました。','success');
                if (!target) return this.showToast(finish ? '見積回答を保存し、返信待ちを完了にしました。' :
                    '見積回答を保存しました。発注・在庫は変わりません。','success');
                const answer = answers.find(a => a.id === target.id);
                const savedSnapshot = snapshot(updated);
                const part = quoteCard(this,ref,target.saved);
                this.openPartOrderDialog(part,'place',null,departmentId,'',{
                    quoteAnswer:answer,worker,
                    verifyAnswer:() => {
                        if (!current() || snapshot(this.getCurrentOutlookAssistDraft()) !== savedSnapshot) throw Error(changed);
                        quoteCard(this,ref,target.saved);
                    },
                    saved:message => {
                        if (current()) this.renderOutlookAssist();
                        this.showToast(message,'success');
                    }
                });
            } catch (error) {
                busy = form.inert = false;
                if (!dialog.open) return this.showToast(error.message,'error');
                status.textContent = error.message || '回答を保存できませんでした。';
                if (!rows.some(row => row.error.textContent)) status.scrollIntoView({block:'nearest'});
            }
        };
        dialog.showModal();
        const match = back?.stockCardId && rows.find(row => row.saved.stockCardId === back.stockCardId);
        const next = match || rows.find(row => !row.box.disabled && !hasQuoteResponse(row.old)) ||
            rows.find(row => !row.box.disabled && missingQuoteField(row.old)) || rows.find(row => !row.box.disabled);
        if (match) match.box.classList.add('po-quote-target');
        // A recorded order is read-only. Focus its legend, never the next part's price.
        const field = missingQuoteField(next?.old) === '納期待ち' ? '[name=dueDate]' : '[name=unitPrice]';
        const first = next?.box.querySelector(next.box.disabled ? 'legend' : field) || close;
        if (first.tagName === 'LEGEND') first.tabIndex = -1;
        first.focus();
        if (next && (match || rows.indexOf(next) > 0)) {
            next.box.scrollIntoView({block:'start'});
            first.scrollIntoView({block:'nearest'});
        }
    };

    // Follow durable IDs within the current department. The four-digit external number can repeat.
    P.openOutlookPartSource = function (kind) {
        if (this._outlookAssistTemplateSession || !this.saveOutlookAssistDraftFromForm()) return;
        const page = this.getCurrentOutlookAssistDraft(), ref = page.partMail, data = store.activeData;
        const fail = () => this.showToast('元の部品・注文を特定できません。部署と部品管理の登録内容を確認してください。', 'warning');
        const history = kind === 'order';
        if (!ref || ref.departmentId !== store.data.currentDepartmentId || !Array.isArray(ref.orders) || (history && ref.quote)) return fail();
        const entries = ref.quote ? quotedParts(ref) : ref.orders;
        if (!entries.length || entries.some(value => !value || typeof value !== 'object')) return fail();
        const open = saved => {
            const current = this.getCurrentOutlookAssistDraft();
            if (this.currentView !== 'outlookAssist' || store.activeData !== data || current.pageId !== page.pageId ||
                current.partMail !== ref || ref.departmentId !== store.data.currentDepartmentId) return fail();
            let part, order;
            if (ref.quote) {
                const matches = (data.partsMaster || []).filter(p => saved.stockCardId && p.stockCardId === saved.stockCardId);
                if (matches.length !== 1) return fail();
                part = matches[0];
            } else {
                order = (data.partOrders || []).find(item => item.id === saved.id);
                part = order && orderActionTarget()(order);
            }
            if (!part?.name || store.isPartRetired(part.name, part.model) || store.getPartMaster(part.name, part.model) !== part) return fail();
            const cards = MaintenanceStore.indexPartCards(data.partsMaster);
            if (cards.duplicates.has(cards.key(part.name, part.model))) return fail();
            if (history) this.openLowStockParts(part, '', {query:String(order.id), orderId:order.id, history:true});
            else this.openPartMasterModal(part.name, part.model);
        };
        if (entries.length === 1) return open(entries[0]);
        const dialog = element(document.body, 'dialog', null, 'outlook-address-review');
        dialog.id = 'outlook-part-sources';
        const title = element(dialog, 'h3', history ? '注文履歴を開く' : '元の部品を開く');
        title.id = 'outlook-source-title';
        dialog.setAttribute('aria-labelledby', title.id);
        for (const entry of entries) {
            const label = ref.quote ? partLabel(entry) : [entry.description, orderNumber(entry),
                entry.number && 'システム発注番号 ' + entry.number].filter(Boolean).join('　');
            button(dialog, label, () => { dialog.close(); open(entry); });
        }
        button(dialog, '閉じる', () => dialog.close());
        dialog.onclose = () => dialog.remove();
        dialog.showModal();
    };
    // Rebuild from durable card/order IDs, never a subject, model, or the four-digit purchase number.
    P.rebuildOutlookPartDraft = function () {
        if (this._outlookAssistTemplateSession || !this.saveOutlookAssistDraftFromForm()) return;
        const state = this.getOutlookAssistState(), worker = state.selectedWorker;
        const draft = this.getCurrentOutlookAssistDraft(), ref = draft.partMail;
        const data = store.activeData, departmentId = store.data.currentDepartmentId;
        const fail = text => this.showToast(text, 'warning');
        if (!ref || ref.departmentId !== departmentId || !ref.company || !Array.isArray(ref.orders)) {
            return fail('作成元を特定できません。部品管理で選び直してください。');
        }
        const request = {
            departmentId, original: draft, worker,
            stillCurrent: () => {
                if (this.currentView !== 'outlookAssist' || state !== this.getOutlookAssistState() ||
                    state.selectedWorker !== worker || this._outlookAssistTemplateSession) return false;
                const current = this.getCurrentOutlookAssistDraft();
                return current.pageId === draft.pageId && current.mailRevision === draft.mailRevision &&
                    current.partMail === ref;
            }
        };
        if (quotedParts(ref).length > 1) return this.openOutlookQuoteBatch(request);
        if (ref.quote) {
            const cards = (data.partsMaster || []).filter(part => ref.quote.stockCardId &&
                part.stockCardId === ref.quote.stockCardId);
            if (cards.length !== 1 || store.isPartRetired(cards[0].name, cards[0].model)) {
                return fail('元の部品を特定できません。部品管理で選び直してください。');
            }
            request.part = cards[0];
            request.contactId = cards[0].supplierContactId;
        } else {
            const target = orderActionTarget();
            const orders = new Map((data.partOrders || []).map(order => [order.id, order]));
            const ids = new Set();
            request.orders = [];
            for (const saved of ref.orders) {
                const live = orders.get(saved?.id);
                if (!live || ids.has(live.id) || !target(live) || !Array.isArray(saved.deliveries) || !saved.deliveries.length) {
                    return fail('元の注文を特定できません。入荷予定表で選び直してください。');
                }
                ids.add(live.id);
                if (MaintenanceStore.partDeliveryPlan(live).length) request.orders.push(live);
            }
            if (!request.orders.length) return fail('すべて入荷済み・取消済みです。確認する未入荷分がありません。');
        }
        return this.openPartOutlookDraft(request);
    };

    // Installments have no independent ID. A changed date needs a fresh choice for a filtered inquiry.
    function chooseRebuiltDeliveries(parent, source, ref) {
        const group = element(parent, 'fieldset', null, 'po-rebuild-deliveries');
        element(group, 'legend', '確認する未入荷分');
        element(group, 'p', '以前の対象日を選択しています。日付が変わった分は、最新の日付を選んでください。');
        const previous = new Map(ref.orders.map(saved => [saved.id, saved.deliveries]));
        const choices = source.deliveries.map(row => {
            const label = element(group, 'label');
            const check = element(label, 'input');
            check.type = 'checkbox';
            check.checked = previous.get(row.order.id).some(d => (d?.dueDate || '') === (row.dueDate || ''));
            const title = partLabel(row.order) + '　' + orderReference(row.order);
            element(label, 'span', title + '　' + displayDate(row.dueDate) + '　' + amount(row.quantity, row.order.unit));
            return { check, row };
        });
        return () => {
            const deliveries = choices.filter(c => c.check.checked).map(c => c.row);
            if (!deliveries.length) return null;
            const included = new Set(deliveries.map(row => row.order.id));
            return { ...source, deliveries, pending: source.pending.filter(o => included.has(o.id)), filtered: true };
        };
    }
    // Generated fields, addresses and signatures are regenerated from the source and never selected as notes.
    function supplementPicker(parent, app, request) {
        const original = request.original;
        if (!original) return () => [];
        const ref = original.partMail;
        const fixed = new Set([ref.company, request.worker, ref.signer, 'ご担当者様', ...app.getOutlookAssistCoreWorkers(),
            ...quotedParts(ref).map(partLabel), ...ref.orders.map(o => o.description),
            'いつもお世話になっております。', '下記部品のお見積りと納入可能日をお知らせいただけますでしょうか。',
            '下記の未入荷分について、現在の納入予定日をお知らせいただけますでしょうか。',
            'お手数をおかけしますが、よろしくお願いいたします。'].map(s => String(s || '').trim()));
        const candidates = app.outlookResolvedBody(original).split(/\r?\n/).map(line => line.trim()).filter(line => {
            if (!line || fixed.has(line) || fixed.has(line.replace(/^・\s*/, ''))) return false;
            return !/(?:様|御中|各位|殿)$|@|^・.*未入荷|^(?:システム発注番号|当方管理番号|入荷予定|発注日|希望納期|数量|宛先|差出人|送信日時|件名|to|from|bcc|cc)[\s:：]/iu
                .test(line.normalize('NFKC'));
        });
        if (!candidates.length) return () => [];
        const group = element(parent, 'fieldset', null, 'po-rebuild-deliveries po-mail-supplements');
        element(group, 'legend', '引き継ぐ追記（任意）');
        element(group, 'p', '選んだ行だけ明細の下に入ります。古い情報がないかプレビューで確認してください。');
        const checks = candidates.map(text => {
            const label = element(group, 'label');
            const check = element(label, 'input');
            check.type = 'checkbox';
            element(label, 'span', text);
            return {check, text};
        });
        return () => checks.filter(row => row.check.checked).map(row => row.text);
    }
    P.openPartOutlookDraft = async function (request) {
        if (document.getElementById('part-outlook-draft')) return;
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog po-mail-dialog');
        dialog.id = 'part-outlook-draft';
        dialog.setAttribute('aria-labelledby', 'part-outlook-title');
        const quote = !!request.part;
        const head = element(dialog, 'header');
        const original = request.original, ref = original?.partMail;
        const title = quote ? '見積依頼の下書き' : '納期確認の下書き';
        element(head, 'h2', ref ? title + 'を再作成' : title).id = 'part-outlook-title';
        const close = button(head, '閉じる', () => dialog.close());
        const status = element(dialog, 'p', '宛先と社員を確認しています。', 'po-mail-feedback');
        status.setAttribute('role', 'status');
        dialog.addEventListener('close', () => dialog.remove(), { once: true });
        dialog.showModal();
        let busy = false;
        dialog.oncancel = e => { if (busy) e.preventDefault(); };
        const warn = error => {
            status.classList.add('po-danger');
            status.textContent = error.message || '下書きの作成に失敗しました。';
        };
        try {
            await window.maintenanceLazyFeatures?.loadNotebook();
            if (!dialog.open) return;
            if (ref && !request.stillCurrent()) throw Error('下書きが変わりました。もう一度開き直してください。');
            const source = partMailSource(this, request);
            if (ref) {
                const directory = this.getPartSupplierIndex();
                if (directory.resolve(source.company) !== directory.resolve(ref.company)) {
                    throw Error('仕入先が変わりました。部品管理で仕入先を確認してから、新しい下書きを作成してください。');
                }
            }
            const snapshot = this.partInventorySnapshot();
            const current = () => dialog.open && store.data.currentDepartmentId === request.departmentId &&
                snapshot === this.partInventorySnapshot() && (!ref || request.stillCurrent());
            const form = element(dialog, 'form');
            let selected = () => source;
            if (ref) {
                const note = element(form, 'div', null, 'po-mail-rebuild-note');
                element(note, 'strong', source.company + '　元の下書きは残ります。');
                element(note, 'p', '最新の部品情報で別ページを作成します。CC・BCCは引き継ぎません。');
                if (quote) {
                    const gap = source.quote;
                    const amountNow = gap.target && gap.stock != null ? amount(gap.required, gap.unit) : '未設定';
                    element(note, 'p', '作成時の数量 ' + amount(ref.quote.quantity, ref.quote.unit) + ' ／ 現在の補充目安 ' + amountNow);
                } else {
                    const omitted = ref.orders.length - source.pending.length;
                    if (omitted > 0) element(note, 'p', '入荷・取消で残数がない注文 ' + omitted + '件を除外しました。');
                    if (ref.filtered) selected = chooseRebuiltDeliveries(form, source, ref);
                }
            }
            const notes = supplementPicker(form, this, request);
            const fields = element(form, 'div', null, 'po-mail-fields');
            const person = element(element(fields, 'label', '下書きを追加する社員'), 'select');
            person.name = 'worker';
            const workers = this.getOutlookAssistSelectableWorkers();
            for (const worker of workers) person.add(new Option(worker, worker));
            const buyers = new Set(source.pending?.map(order => order.orderedBy));
            const previous = this.getOutlookAssistState().selectedWorker;
            const buyer = buyers.size === 1 && source.pending[0].orderedBy;
            person.value = ref ? request.worker : ([buyer, previous, ...workers].find(name => workers.includes(name)) || '');
            const address = element(element(fields, 'label', '仕入先の担当者'), 'select');
            address.name = 'address';
            address.required = true;
            address.add(new Option('担当者を選択してください', ''));
            source.contacts.forEach((c, i) => address.add(new Option([c.name, c.contact || '代表窓口', c.email || 'メール未登録'].join(' ／ '), String(i))));
            address.add(new Option('宛先を空欄にして後で入力', 'manual'));
            if (ref) {
                const previousContact = ref.contact;
                const to = this.getOutlookAssistRecipientPlan(original).groups.to;
                const unchanged = previousContact && source.suggested && previousContact.id === source.suggested.id &&
                    previousContact.person === (source.suggested.contact || '') && previousContact.email === source.suggested.email &&
                    to.length === 1 && to[0].toLowerCase() === String(previousContact.email).trim().toLowerCase();
                if (unchanged) address.value = String(source.contacts.indexOf(source.suggested));
                else if (!previousContact) address.value = 'manual';
            } else if (source.suggested) address.value = String(source.contacts.indexOf(source.suggested));
            let quantity, readDates;
            if (quote) {
                quantity = element(element(fields, 'label', '見積数量（' + (source.part.unit || '個') + '）'), 'input');
                Object.assign(quantity, { name:'quantity', type:'number', min:'1', step:'1', required:true, value:String(source.quantity) });
                const requested = ref && requestedDelivery(this, original);
                readDates = deliveryInputs(fields, '希望納期（任意）', requested);
                if (ref && !(source.quote.required > 0)) quantity.value = '';
                if (requested?.warnings?.length) element(form, 'p', clearedQuoteDate(requested), 'po-mail-rebuild-note');
            }
            const dateNotice = element(form, 'p', '', 'po-mail-date-warning');
            dateNotice.setAttribute('role', 'alert');
            dateNotice.hidden = true;
            const recipient = element(form, 'p', '', 'po-mail-target');
            const subject = element(form, 'strong', '', 'po-mail-subject');
            const preview = element(form, 'textarea');
            preview.readOnly = true;
            preview.setAttribute('aria-label', 'メール本文のプレビュー');
            const bar = element(form, 'div', null, 'part-supplier-actions');
            const submit = element(bar, 'button', ref ? '別ページに作成' : 'Outlook入力補助に追加', 'primary-btn');
            submit.type = 'submit';
            const refresh = () => {
                const currentSource = selected();
                submit.disabled = busy || !currentSource;
                if (!currentSource) {
                    recipient.textContent = subject.textContent = preview.value = '';
                    status.classList.add('po-danger');
                    status.textContent = '確認する入荷予定を1件以上選んでください。';
                    return null;
                }
                const contact = currentSource.contacts[address.value];
                const signer = this.getOutlookAssistCoreWorkers().includes(person.value) ? person.value : '';
                const delivery = readDates?.() || {};
                const message = partMailMessage(currentSource, contact, signer, quantity?.valueAsNumber || 0, delivery, notes());
                const emails = this.splitOutlookAssistRecipients(message.to);
                const valid = !message.to || (emails.length === 1 && !this.getOutlookAssistRecipientPlan({to: message.to}).invalid.length);
                address.setCustomValidity(valid ? '' : 'メールアドレスを確認し、宛先を空欄にして後で入力を選んでください。');
                recipient.textContent = '宛先　' + (message.to || '未入力');
                subject.textContent = '件名　' + message.subject;
                preview.value = message.body;
            dateNotice.textContent = delivery.notice || '';
            dateNotice.hidden = !dateNotice.textContent;
                status.classList.toggle('po-danger', !address.value || !message.to || !valid);
                status.textContent = !address.value ? '発注時と現在の担当者が異なるか、担当者が未確定です。宛先を選んでください。'
                    : !valid ? 'メールアドレスを確認してください。空欄にして後から入力できます。'
                    : !message.to ? '宛先は下書きの作成後に入力してください。自動送信はしません。'
                    : '新しいページに追加します。メール送信や発注・在庫の変更は行いません。';
                return message;
            };
            form.oninput = refresh;
            form.onchange = refresh;
            refresh();
            form.onsubmit = async event => {
                event.preventDefault();
                if (busy) return;
                const message = refresh();
                if (!message || !form.reportValidity() || (quantity && !Number.isSafeInteger(quantity.valueAsNumber))) return;
                if (dateNotice.textContent && !confirm(dateNotice.textContent + '\n\nこの日付で下書きを作成しますか？')) return;
                busy = close.disabled = submit.disabled = true;
                fields.inert = true;
                try {
                    await this.addPartOutlookDraft(person.value, message, current);
                } catch (error) {
                    busy = close.disabled = submit.disabled = fields.inert = false;
                    return warn(error);
                }
                dialog.close();
                for (const id of ['po-inquiry', 'part-orderers', 'part-supplier-directory']) {
                    const origin = document.getElementById(id);
                    if (origin?.open) origin.close();
                }
                if (document.getElementById('modal-container')?.dataset.modalType === 'low-stock-parts' &&
                    !document.getElementById('modal-overlay')?.classList.contains('hidden')) this.closeModal();
                if (ref) {
                    this._outlookAssistShowDraftPageList = false;
                    this.renderOutlookAssist();
                } else this.switchView('outlookAssist', { force: true });
                this.showToast(person.value + ' の下書きに追加しました。' + (message.to ? '' : '宛先を入力してください。'), 'success');
            };
        } catch (error) { warn(error); }
    };
    function batchQuoteChoices(app, ref) {
        const data = store.activeData, parts = data.partsMaster || [];
        const directory = app.getPartSupplierIndex(), retired = store.getRetiredPartFilter();
        const cards = MaintenanceStore.indexPartCards(parts), pending = store.getOpenPartOrderIndex();
        const counts = new Map(), rows = new Map();
        for (const {stockCardId:id} of parts) counts.set(id, (counts.get(id) || 0) + 1);
        for (const part of parts) {
            const id = part.stockCardId;
            if (!id || counts.get(id) !== 1 || !part.name || retired(part.name, part.model) ||
                cards.duplicates.has(cards.key(part.name, part.model))) continue;
            const {contact, mismatch, issue} = directory.link(part);
            if (mismatch || !directory.valid(contact) || directory.resolve.ambiguous(contact.name)) continue;
            const key = directory.resolve(contact.name);
            if (!key) continue;
            const gap = MaintenanceStore.partReorderGap(part, pending(part));
            rows.set(id, {key, contact, part, quote:partQuoteBasis(part, gap), confirm:issue === '担当者要確認'});
        }
        if (!ref) return [...rows.values()].sort((a,b) => a.key.localeCompare(b.key, 'ja') ||
            partLabel(a.part).localeCompare(partLabel(b.part), 'ja', {numeric:true}));
        const saved = quotedParts(ref);
        const previous = saved.map(q => rows.get(q?.stockCardId));
        if (new Set(previous).size !== saved.length || previous.some(row => !row || row.key !== directory.resolve(ref.company))) {
            throw Error('元の部品を特定できないか、仕入先が変わりました。部品管理で確認し、選び直してください。');
        }
        return previous.map((row, index) => ({...row, before:saved[index]}));
    }

    function batchQuoteReview(app, host, group, request) {
        const ref = request.original?.partMail;
        const company = group[0].contact.name, contacts = [...new Set(group.map(row => row.contact))];
        const panel = element(host, 'section', null, 'po-quote-review');
        element(panel, 'h3', company + '　' + group.length + '部品');
        const address = element(element(panel, 'label', '仕入先の担当者'), 'select');
        address.name = 'address';
        address.required = true;
        address.add(new Option('担当者を選択してください', ''));
        contacts.forEach((c, i) => address.add(new Option([c.contact || '代表窓口', c.email || 'メール未登録'].join(' ／ '), String(i))));
        address.add(new Option('宛先を空欄にして後で入力', 'manual'));
        if (ref) {
            const previous = ref.contact, to = app.getOutlookAssistRecipientPlan(request.original).groups.to;
            const index = contacts.findIndex(c => previous && previous.id === c.id &&
                previous.person === (c.contact || '') && previous.email === c.email && to.length === 1 &&
                to[0].toLowerCase() === String(c.email).trim().toLowerCase());
            if (!previous) address.value = 'manual';
            else if (index >= 0 && !group.some(row => row.confirm)) address.value = String(index);
        } else if (contacts.length === 1 && !group.some(row => row.confirm)) {
            address.value = '0';
        }
        const notice = element(panel, 'p', '', 'po-mail-target');
        const title = element(panel, 'strong', '', 'po-mail-subject');
        const preview = element(panel, 'textarea');
        preview.readOnly = true;
        preview.setAttribute('aria-label', company + 'のメール本文のプレビュー');
        return {address, render(signer, delivery, notes) {
            const contact = contacts[address.value];
            const quotationLines = group.map(row => ({...row.quote, quantity:row.qty.valueAsNumber || 0, dueDate:delivery.day}));
            const source = {company, part:group[0].part, quote:group[0].quote, quotationLines};
            const message = partMailMessage(source, contact, signer, quotationLines[0].quantity, delivery, notes);
            const valid = !message.to || (app.splitOutlookAssistRecipients(message.to).length === 1 &&
                !app.getOutlookAssistRecipientPlan({to:message.to}).invalid.length);
            address.setCustomValidity(valid ? '' : 'メールアドレスを確認するか、宛先を空欄にしてください。');
            notice.textContent = !address.value ? 'この仕入先の宛先を選んでください。' : !valid ? address.validationMessage
                : '宛先　' + (message.to || '未入力（作成後に入力）');
            notice.classList.toggle('po-danger', !valid || !address.value);
            title.textContent = '件名　' + message.subject;
            preview.value = message.body;
            return message;
        }};
    }

    P.openOutlookQuoteBatch = async function (request = {}) {
        if (document.getElementById('part-outlook-batch') || this._outlookAssistTemplateSession) return;
        const original = request.original, ref = original?.partMail;
        const departmentId = request.departmentId ?? store.data.currentDepartmentId;
        const inEditor = this.currentView === 'outlookAssist';
        if (inEditor && !this.saveOutlookAssistDraftFromForm()) return;
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog po-mail-dialog po-quote-batch');
        dialog.id = 'part-outlook-batch';
        const header = element(dialog, 'header');
        element(header, 'h2', ref ? '一括見積依頼を再作成' : 'まとめて見積依頼').id = 'po-quote-heading';
        dialog.setAttribute('aria-labelledby', 'po-quote-heading');
        const close = button(header, '閉じる', () => dialog.close());
        const status = element(dialog, 'p', '部品と仕入先を確認しています。', 'po-mail-feedback');
        status.setAttribute('role', 'status');
        let busy = false;
        dialog.onclose = () => dialog.remove();
        dialog.oncancel = e => { if (busy) e.preventDefault(); };
        dialog.showModal();
        const warn = e => {
            status.classList.add('po-danger');
            status.textContent = e.message || '下書きを作成できません。';
            status.scrollIntoView({block:'nearest'});
        };
        try {
            await window.maintenanceLazyFeatures?.loadNotebook();
            if (!dialog.open) return;
            const snapshot = this.partInventorySnapshot();
            const current = () => dialog.open && store.data.currentDepartmentId === departmentId &&
                snapshot === this.partInventorySnapshot() && (!ref || request.stillCurrent());
            if (!current()) throw Error('部署または下書きが変わりました。最新の画面から開き直してください。');
            const choices = batchQuoteChoices(this, ref);
            if (!choices.length) throw Error('見積依頼できる部品がありません。部品情報で仕入先を業者一覧から選んでください。');
            const form = element(dialog, 'form');
            const fields = element(form, 'div', null, 'po-mail-fields');
            const person = element(element(fields, 'label', '下書きを追加する社員'), 'select');
            person.name = 'worker';
            const workers = this.getOutlookAssistSelectableWorkers();
            for (const worker of workers) person.add(new Option(worker, worker));
            const previous = request.worker || this.getOutlookAssistState().selectedWorker;
            if (workers.includes(previous)) person.value = previous;
            const requested = ref && requestedDelivery(this, original);
            const readDates = deliveryInputs(fields,'希望納期（任意・全明細共通）',requested);
            if (ref) {
                element(form, 'p', '現在の補充目安で別ページを作成します。元の下書きは残ります。CC・BCCは引き継ぎません。' +
                    (requested.warnings.length ? clearedQuoteDate(requested) : ''), 'po-mail-rebuild-note');
            } else {
                element(form, 'p', '業者一覧と紐付いた部品を選び、数量を確認してください。仕入先ごとに1通ずつ下書きを作成します。');
            }
            const search = element(form, 'input');
            Object.assign(search, {type:'search', name:'filter', placeholder:'部品名・型番・仕入先・棚番で検索', hidden:!!ref});
            search.setAttribute('aria-label', '見積部品を検索');
            const list = element(form, 'div', null, 'po-quote-parts');
            for (const row of choices) {
                const q = row.quote, part = row.part;
                const item = row.item = element(list, 'div', null, 'po-quote-item');
                const label = element(item, 'label');
                const check = row.check = element(label, 'input');
                Object.assign(check, {type:'checkbox', checked:!!ref, disabled:!!ref});
                const description = element(label, 'span', partLabel(part));
                element(description, 'small', [row.contact.name, row.contact.contact, part.shelf,
                    row.before && '前回 ' + amount(row.before.quantity, row.before.unit)].filter(Boolean).join('　'));
                row.keywords = MaintenanceStore.normalizePartText(description.textContent);
                const qty = row.qty = element(item, 'input');
                Object.assign(qty, {type:'number', name:'quantity', min:'1', step:'1', required:true, disabled:!ref,
                    value:q.required > 0 ? String(q.required) : ref ? '' : '1'});
                qty.setAttribute('aria-label', partLabel(part) + 'の見積数量（' + q.unit + '）');
                element(item, 'span', q.unit);
            }
            const empty = element(form, 'p', '条件に合う部品がありません。');
            empty.hidden = true;
            search.oninput = () => {
                const terms = MaintenanceStore.normalizePartText(search.value).split(/\s+/).filter(Boolean);
                for (const row of choices) row.item.hidden = !terms.every(word => row.keywords.includes(word));
                empty.hidden = choices.some(row => !row.item.hidden);
            };
            const notes = supplementPicker(form, this, request);
            const dateWarning = element(form, 'p', '', 'po-mail-date-warning');
            dateWarning.setAttribute('role', 'alert');
            const output = element(form, 'div', null, 'po-quote-output');
            const bar = element(form, 'div', null, 'part-supplier-actions');
            const submit = element(bar, 'button', '', 'primary-btn');
            submit.type = 'submit';
            let reviews = new Map(), selected = [];
            const regroup = () => {
                const groups = new Map();
                selected = choices.filter(row => row.check.checked);
                for (const row of choices) row.qty.disabled = !row.check.checked;
                for (const row of selected) {
                    if (!groups.has(row.key)) groups.set(row.key, []);
                    groups.get(row.key).push(row);
                }
                output.replaceChildren();
                const before = reviews;
                reviews = new Map();
                for (const [key, rows] of groups) {
                    const signature = JSON.stringify(rows.map(row => row.contact.id));
                    const section = batchQuoteReview(this, output, rows, request);
                    if (before.get(key)?.signature === signature) section.address.value = before.get(key).address.value;
                    reviews.set(key, {...section, signature});
                }
            };
            const refresh = () => {
                const signer = this.getOutlookAssistCoreWorkers().includes(person.value) ? person.value : '';
                const delivery = readDates();
                const messages = [...reviews.values()].map(section => section.render(signer, delivery, notes()));
                dateWarning.textContent = delivery.notice;
                dateWarning.hidden = !dateWarning.textContent;
                status.classList.remove('po-danger');
                status.textContent = selected.length + '部品 ／ ' + messages.length + '社　メール送信や発注・在庫の変更は行いません。';
                submit.disabled = busy || !messages.length;
                submit.textContent = ref ? '別ページに作成' : messages.length + '通を下書きに追加';
                return messages;
            };
            form.oninput = form.onchange = event => {
                if (event.target === search || busy) return;
                if (event.target.type === 'checkbox' && list.contains(event.target)) {
                    if (event.type === 'input') return;
                    regroup();
                }
                refresh();
            };
            form.addEventListener('invalid', event => {
                if (list.contains(event.target)) { search.value = ''; search.oninput(); }
            }, true);
            regroup();
            refresh();
            form.onsubmit = async event => {
                event.preventDefault();
                if (busy) return;
                const messages = refresh();
                if (!messages.length || !form.reportValidity()) return;
                if (selected.some(row => !Number.isSafeInteger(row.qty.valueAsNumber) || row.qty.valueAsNumber < 1)) {
                    return warn(Error('見積数量は1以上の整数を入力してください。'));
                }
                if (dateWarning.textContent && !confirm(dateWarning.textContent + '\n\nこの日付で下書きを作成しますか？')) return;
                busy = close.disabled = submit.disabled = form.inert = true;
                try {
                    await this.addPartOutlookDraft(person.value, messages, current);
                } catch (error) {
                    busy = close.disabled = submit.disabled = form.inert = false;
                    return warn(error);
                }
                dialog.close();
                if (document.getElementById('modal-container')?.dataset.modalType === 'low-stock-parts' &&
                    !document.getElementById('modal-overlay')?.classList.contains('hidden')) this.closeModal();
                if (messages.length > 1) {
                    Object.assign(this.outlookEditorTools(), {draftQuery:'', draftFilter:'all'});
                    this._outlookAssistShowDraftPageList = true;
                }
                if (inEditor) this.renderOutlookAssist();
                else this.switchView('outlookAssist', {force:true});
                this.showToast(person.value + ' の下書きに' + messages.length + '通を追加しました。' +
                    (messages.some(item => !item.to) ? '宛先が空欄の下書きがあります。' : ''), 'success');
            };
        } catch (error) { warn(error); }
    };

    function previewInquiry(app, company, rows, isCurrent, audience) {
        if (document.getElementById('po-inquiry')) return;
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog');
        dialog.id = 'po-inquiry';
        dialog.setAttribute('aria-labelledby', 'po-inquiry-heading');
        element(dialog, 'h2', '納期確認文のプレビュー').id = 'po-inquiry-heading';
        if (audience) element(dialog, 'strong', '発注時の窓口　' + audience);
        element(dialog, 'p', '表示条件に合う' + rows.length + '件です。宛先と分納数を確認してからコピーしてください。自動送信はしません。');
        const content = element(dialog, 'textarea');
        content.setAttribute('aria-label', '納期確認文');
        content.readOnly = true;
        const lines = rows.map(({ entry: { order }, dueDate, quantity }) =>
            '・' + partLabel(order) + '　' + amount(quantity, order.unit) + '　入荷予定 ' + displayDate(dueDate)
            + '（' + displayDate(order.date) + ' 発注、当方管理番号 ' + orderNumber(order) + '）');
        const text = [company + '　ご担当者様', '', 'いつもお世話になっております。',
            '下記の未入荷分について、現在の納入予定日をお知らせいただけますでしょうか。', '', ...lines, '',
            'お手数をおかけしますが、よろしくお願いいたします。'].join('\n');
        content.value = text;
        const notice = element(dialog, 'p');
        notice.setAttribute('role', 'status');
        const bar = element(dialog, 'div', null, 'part-supplier-actions');
        button(bar, '閉じる', () => dialog.close()).autofocus = true;
        const copy = button(bar, '確認文をコピー', async () => {
            if (copy.disabled) return;
            if (!isCurrent()) { dialog.close(); return; }
            copy.disabled = true;
            try {
                await navigator.clipboard.writeText(text);
                notice.textContent = '納期確認文をコピーしました。';
            } catch {
                notice.textContent = '自動コピーできませんでした。選択した文面をコピーしてください。';
                content.focus(); content.select();
            } finally { copy.disabled = false; }
        }, 'primary-btn');
        button(bar, 'Outlook入力補助で開く', () => {
            if (!isCurrent()) return dialog.close();
            app.openPartOutlookDraft({ rows, departmentId: store.data.currentDepartmentId });
        }, 'secondary-btn po-mail-action');
        dialog.onclose = () => dialog.remove();
        dialog.showModal();
    }

    P.openPartOrderers = function ({ onChange, bySupplier = false, schedule = false,
        initialGroup = null, initialStatus = 'all', initialSearch = '', startInCalendar = false, showPerformance = false } = {}) {
        if (document.getElementById('part-orderers')) return;
        const app = this, departmentId = store.data.currentDepartmentId;
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog');
        dialog.id = 'part-orderers';
        dialog.setAttribute('aria-labelledby', 'po-buyers-title');
        const header = element(dialog, 'header');
        const mode = bySupplier ? '仕入先別' : '社員別';
        const heading = element(header, 'h2', mode + 'の注文状況');
        heading.id = 'po-buyers-title';
        const close = button(header, '閉じる', () => dialog.close());
        const message = element(dialog, 'div', '', 'po-buyer-notice');
        message.setAttribute('role', 'status');
        const body = element(dialog, 'div');
        const modeBar = element(body, 'div', null, 'po-mode-bar');
        const tabs = element(modeBar, 'div', null, 'po-view-tabs');
        tabs.setAttribute('role', 'group');
        tabs.setAttribute('aria-label', '表示の切り替え');
        const ordersTab = button(tabs, '注文ごと', () => setMode('orders'));
        const scheduleTab = button(tabs, '入荷予定表', () => setMode('schedule'));
        scheduleTab.id = 'po-show-schedule';
        const calendarTab = button(tabs, 'カレンダー', () => setMode('calendar'));
        calendarTab.id = 'po-show-calendar';
        const showFilters = button(modeBar, '絞り込み', () => setFiltersOpen(filters.hidden), 'secondary-btn po-cal-filters');
        const task = element(body, 'p', '', 'po-task-help');
        const filters = element(body, 'div');
        filters.id = 'po-report-filters';
        showFilters.setAttribute('aria-controls', filters.id);
        const controls = element(filters, 'div', null, 'po-buyer-controls');
        const field = (title, key, type, parent = controls) => {
            const control = element(element(parent, 'label', title), type ? 'input' : 'select');
            if (type) control.type = type;
            control.id = 'po-buyer-' + key;
            return control;
        };
        const groupTitle = bySupplier ? '仕入先' : '発注者';
        const buyer = field(groupTitle, 'name');
        const status = field('注文の状態', 'status');
        const desk = bySupplier && scheduleContactFilter(filters);
        const period = element(filters, 'details', null, 'po-period');
        period.open = !window.matchMedia('(max-width: 740px)').matches;
        const caption = element(period, 'summary');
        const range = element(period, 'div', null, 'po-buyer-controls po-due-range');
        const from = field('入荷予定日（開始）', 'from', 'date', range);
        const to = field('入荷予定日（終了）', 'to', 'date', range);
        const clearDates = button(range, '期間クリア', () => { from.value = to.value = ''; filtersChanged(); });
        const hint = element(range, 'small');
        const month = field('発注月', 'month', 'month');
        const actualMonth = field('実入荷月', 'received-month');
        actualMonth.title = month.title = '発注月を指定してから実入荷月を選ぶと、両方に該当する注文に絞り込めます。';
        let receiptMonths = new Map();
        const activeMonth = () => !schedule && actualMonth.value ? receiptMonths.get(actualMonth.value) : null;
        function selectReceiptMonth(value) {
            actualMonth.value = value;
            filtersChanged();
            if (value) actualSummary.scrollIntoView({block:'nearest'});
        }
        const search = field('注文を検索', 'search', 'search');
        search.placeholder = '注文番号・システム発注番号・部品名・型番・仕入先・発注者・棚番';
        search.value = initialSearch;
        button(controls, '条件クリア', () => {
            actualMonth.value = month.value = search.value = from.value = to.value = '';
            if (desk) desk.clear();
            status.value = 'all';
            buyer.selectedIndex = 0;
            calendar.reset();
            refresh();
            table.scrollTop = 0;
        });
        const performanceReport = bySupplier ? supplierDeliveryReport(body,showPerformance) : null;
        const spend = createOrderSpend(body,app,current,selectReceiptMonth);
        const actualSummary = element(body,'div',null,'po-actual-summary');
        actualSummary.setAttribute('role','status');
        const report = element(body, 'details', null, 'po-buyer-report');
        report.open = !window.matchMedia('(max-width: 740px)').matches;
        const toggle = element(report, 'summary');
        const guide = element(report, 'small');
        const table = element(report, 'div', null, 'po-buyer-table');
        table.tabIndex = 0;
        table.setAttribute('role', 'region');
        table.setAttribute('aria-label', mode + 'の集計表');
        const calendar = createArrivalCalendar(body, showDay => {
            draw();
            if (showDay && !body.hidden) {
                title.focus({ preventScroll: true });
                bar.scrollIntoView({ block: 'start' });
            }
        }, ({ entry, dueDate }) => {
            if (!calendarView || document.getElementById('part-order-dialog') || !current('入荷処理')) return;
            const part = target(entry.order);
            if (!part || !entry.actionable || entry.order.detachedPart) return;
            // Keep month, supplier/employee, day selection and scroll position after an installment disappears.
            const scroll = dialog.scrollTop;
            app.openPartOrderDialog(part, 'receive', entry.order, departmentId, '', {
                deliveryDate: dueDate,
                saved: notice => {
                    saved(notice);
                    if (!dialog.open || body.hidden || !calendarView) return;
                    const day = calendar.panel.querySelector('.po-cal-date[data-date="' + dueDate + '"]');
                    (day || calendarTab).focus({ preventScroll: true });
                    dialog.scrollTop = scroll;
                }
            });
        });
        calendarTab.setAttribute('aria-controls', calendar.panel.id);
        const bar = element(body, 'div', null, 'po-buyer-bar');
        const title = element(bar, 'h3');
        title.tabIndex = -1;
        title.setAttribute('aria-live', 'polite');
        const backToMonth = button(bar, 'カレンダーに戻る', () => calendar.showMonth());
        const back = button(bar, bySupplier ? '仕入先一覧へ' : '社員一覧へ', () => {
            report.open = true;
            toggle.focus({ preventScroll: true });
            revealBuyer();
            dialog.scrollTop = 0;
        });
        const inquiry = button(bar, '納期確認文', () => {
            if (!inquiry.disabled && !inquiry.hidden && current()) {
                previewInquiry(app, groups.label(selectedName()), results, current, audience);
            }
        });
        inquiry.title = '登録済みの仕入先を1社選んで、表示中の未入荷分の確認文を作成';
        const openDeliveries = reschedule => {
            const trigger = reschedule ? changeDates : receive;
            if (!schedule || trigger.disabled || trigger.hidden || !current(reschedule ? '予定日を変更' : '入荷')) return;
            const company = [groups.label(selectedName()), audience].filter(Boolean).join(' ／ ');
            const receiptDay = today, receiptSnapshot = snapshot;
            openBatch(app, { departmentId, rows: receivable, saved, reload: notice => refresh(notice),
                receipt: { company, reschedule, check() {
                    if (!dialog.open || departmentId !== store.data.currentDepartmentId) {
                        throw Error('部署が変わりました。元の部署で入荷予定表を開き直してください。');
                    }
                    if (receiptDay !== MaintenanceStore.toLocalDateString()) {
                        throw Error(reschedule ? '日付が変わりました。入荷予定表を更新して変更する予定を選び直してください。'
                            : '日付が変わりました。入荷予定表を更新し、入荷日と届いた分を選び直してください。');
                    }
                    if (receiptSnapshot !== JSON.stringify(readSource())) {
                        throw Error('注文、在庫または仕入先が変わりました。入荷予定表を更新して選び直してください。');
                    }
                } }
            });
        };
        const changeDates = button(bar, '予定日を一括変更', () => openDeliveries(true), 'secondary-btn po-change-dates');
        const receive = button(bar, 'まとめて入荷', () => openDeliveries(false), 'secondary-btn po-receive-open');
        const download = button(bar, '明細をExcel出力', exportRows, 'primary-btn');
        const receiptHint = element(body, 'small', '', 'po-receive-help');
        const list = element(body, 'div', null, 'po-buyer-orders');

        let entries, groups, byReceipt, target, snapshot, results, exporting = false, changed = false;
        let today, receivable, audience;
        const selectedName = () => !groups ? initialGroup : buyer.selectedIndex > 0 ? groups.names[buyer.selectedIndex - 1] : null;
        let calendarView = false, filterSummary = '';
        function setFiltersOpen(open) {
            filters.hidden = !open;
            showFilters.setAttribute('aria-expanded', String(open));
            showFilters.textContent = open ? '絞り込みを閉じる' : filterSummary;
        }
        function setMode(view, first = false) {
            if (!first && view === (calendarView ? 'calendar' : schedule ? 'schedule' : 'orders')) return;
            const previous = first ? initialStatus : status.value;
            calendarView = view === 'calendar';
            schedule = view !== 'orders';
            if (!schedule) calendar.reset();
            const options = schedule ? scheduleStates : buyerOptions;
            heading.textContent = mode + (calendarView ? 'の入荷カレンダー' : schedule ? 'の入荷予定表' : 'の注文状況');
            task.hidden = calendarView;
            task.textContent = schedule
                ? '届いた注文の「入荷処理」で、今回届いた数だけ在庫に加えます。納期で探すときは「入荷予定日」で絞り込みます。'
                : groupTitle + '・発注月・実入荷月で探せます。発注月を選んでから実入荷月を指定すると、両方で絞り込めます。';
            status.replaceChildren();
            for (const [key, label] of Object.entries(options)) status.add(new Option(label, key));
            status.value = Object.hasOwn(options, previous) ? previous : 'all';
            scheduleTab.setAttribute('aria-pressed', String(schedule && !calendarView));
            ordersTab.setAttribute('aria-pressed', String(!schedule));
            calendarTab.setAttribute('aria-pressed', String(calendarView));
            calendar.panel.hidden = backToMonth.hidden = !calendarView;
            showFilters.hidden = !calendarView;
            setFiltersOpen(!calendarView);
            report.hidden = back.hidden = schedule;
            period.hidden = !schedule;
            actualMonth.parentElement.hidden = schedule;
            list.classList.toggle('po-due-list', schedule);
            download.textContent = schedule ? '予定表をExcel出力' : '明細をExcel出力';
            if (!first) {
                (calendarView ? calendarTab : schedule ? scheduleTab : ordersTab).focus({ preventScroll: true });
                draw();
                if (!schedule) revealBuyer();
            }
        }
        const checkDepartment = () => {
            if (departmentId === store.data.currentDepartmentId) return true;
            body.hidden = true;
            message.textContent = '部署が変わりました。' + mode + '注文を開き直してください。';
            close.focus();
            return false;
        };
        const readSource = () => {
            const orders = store.activeData.partOrders || [];
            const grouping = bySupplier ? { companies: app.getPartOrderCompanies(orders) } : { core: store.getPartOrdererNames() };
            const lookup = orderActionTarget();
            const cards = orders.map(order => {
                const part = lookup(order);
                return part ? { id: part.stockCardId, stock: MaintenanceStore.partStockBalance(part), shelf: String(part.shelf ?? '').trim(),
                    useLocation: part.useLocation, manufacturer: part.manufacturer } : null;
            });
            const receipts = (store.activeData.partStockMovements || []).filter(row => row?.source === 'part-order');
            return { today: MaintenanceStore.toLocalDateString(), orders, cards, receipts, ...grouping };
        };
        const refresh = (notice = '', show = 20) => {
            if (!checkDepartment()) return;
            const previous = selectedName();
            const source = readSource();
            snapshot = JSON.stringify(source);
            today = source.today;
            groups = reportGroups(source, previous, groups?.label(previous));
            buyer.replaceChildren(new Option('すべての' + groupTitle, ''));
            const primary = element(buyer, 'optgroup');
            primary.label = groups.primary;
            const other = element(buyer, 'optgroup');
            other.label = groups.secondary;
            for (const name of groups.names) {
                const parent = groups.listed.has(name) ? primary : other;
                parent.append(new Option(groups.label(name), name || '__unassigned__'));
            }
            buyer.selectedIndex = previous === null ? 0 : groups.names.indexOf(previous) + 1;
            entries = reportOrders(structuredClone(source));
            byReceipt = store.getPartReceiptIndex();
            const selected = actualMonth.value;
            const reportMonths = MaintenanceStore.receiptSpend(entries.map(e => e.order), byReceipt).months;
            receiptMonths = new Map(reportMonths.map(row => [row.month || 'unknown',row]));
            // Keep the month selected even when a correction removed its last receipt.
            if (selected && !receiptMonths.has(selected)) receiptMonths.set(selected,{month:selected === 'unknown' ? '' : selected,details:new Map()});
            actualMonth.replaceChildren(new Option('指定なし',''));
            for (const [key,group] of receiptMonths) actualMonth.add(new Option(group.month || '入荷日不明',key));
            actualMonth.value = selected;
            target = orderActionTarget();
            message.textContent = notice;
            render(show);
        };
        const saved = (notice, article) => {
            if (!dialog.open || !checkDepartment()) return;
            const displayed = [...list.querySelectorAll('article')];
            const position = displayed.indexOf(article);
            const y = position >= 0 && article.getBoundingClientRect().top;
            changed = true;
            if (this.currentView === 'analysis') this.renderAnalysis();
            if (this.currentView === 'dashboard') this.renderDashboard();
            refresh(notice, Math.max(20, displayed.length));
            const rows = list.querySelectorAll('article');
            const next = rows[Math.min(position, rows.length - 1)];
            // Stay at the same position when an installment disappears or moves
            // after processing. Do not focus another receipt button automatically.
            if (next && dialog.scrollTop > 0) {
                next.tabIndex = -1;
                next.focus({ preventScroll: true });
                dialog.scrollTop += next.getBoundingClientRect().top - y;
            } else dialog.scrollTop = 0;
        };
        function renderSchedule(scoped, name) {
            const pending = entries.filter(entry => entry.flags.pending && (name === null || entry.group === name));
            const windows = desk ? desk.apply(pending, name) : { entries: pending };
            const matching = new Set(scoped);
            const selected = windows.entries.filter(entry => matching.has(entry));
            const missing = selected.filter(entry => !entry.plan.length).length;
            const undated = status.value === 'undated';
            from.disabled = to.disabled = undated;
            if (undated) from.value = to.value = '';
            const invalid = from.value && to.value && from.value > to.value;
            clearDates.hidden = !from.value && !to.value;
            caption.textContent = invalid ? '開始日と終了日を確認してください。'
                : (from.value || to.value) ? '入荷予定日　' + (from.value || '') + ' ～ ' + (to.value || '')
                    : undated ? '納期未定の予定のみ' : '入荷予定日で絞り込む';
            if (invalid || missing) period.open = true;
            hint.classList.toggle('po-danger', !!invalid || !!missing);
            hint.textContent = invalid ? '開始日と終了日を確認してください。'
                : (undated ? '日付が決まっていない分だけを表示します。' : '分納は予定日ごとに表示。期間指定時は未定分を除きます。')
                    + (missing ? ' 予定を確認できない' + missing + '注文は「注文ごと」で確認してください。' : '');
            const rows = invalid ? [] : scheduleRows(selected, today, from.value, to.value);
            for (const option of status.options) {
                const n = rows.filter(row => row.flags[option.value]).length;
                option.textContent = scheduleStates[option.value] + ' ' + n + '件';
            }
            results = rows.filter(row => row.flags[status.value]);
            if (calendarView) {
                if (invalid || missing) setFiltersOpen(true);
                const selection = [name !== null && groups.label(name), desk && !desk.field.hidden && desk.select.selectedIndex > 0
                    && desk.select.selectedOptions[0].textContent, status.value !== 'all' && scheduleStates[status.value],
                    month.value && '発注月 ' + month.value, search.value.trim(), (from.value || to.value) && caption.textContent].filter(Boolean);
                filterSummary = ['絞り込み', ...selection].join(' ／ ');
                if (filters.hidden) showFilters.textContent = filterSummary;
                const anchor = from.value || to.value;
                results = calendar.render(results, today, MaintenanceStore.validOrderDay(anchor) && anchor.slice(0, 7));
                backToMonth.textContent = calendar.isMonth ? 'カレンダーに戻る' : '月全体に戻る';
            }
            audience = windows.describe?.(results);
            scheduleSummary(title, [calendarView && calendar.label(), groups.label(name), audience].filter(Boolean).join(' ／ '), results);
            changeDates.hidden = receive.hidden = !bySupplier || !name || !groups.listed.has(name);
            receivable = receive.hidden ? [] : results.filter(({ entry, quantity }) => entry.actionable && entry.company.canConfirm
                && entry.stock != null && MaintenanceStore.validOrderDay(entry.order.date)
                && Number.isSafeInteger(quantity) && quantity > 0);
            changeDates.disabled = receive.disabled = !receivable.length;
            receive.textContent = 'まとめて入荷' + (receivable.length ? '（' + receivable.length + '件）' : '');
            receiptHint.hidden = !bySupplier || !results.length || results.length === receivable.length;
            receiptHint.textContent = name === null ? '仕入先を1社選ぶと、予定日の一括変更とまとめて入荷ができます。'
                : (results.length - receivable.length) + '件は仕入先・注文・在庫の確認が必要なため、予定日の一括変更と一括入荷の対象外です。';
            inquiry.hidden = !bySupplier || !name;
            inquiry.disabled = !name || !groups.listed.has(name) || !results.length
                || results.some(({ entry }) => !entry.actionable || !entry.company?.canConfirm);
            if (bySupplier && !invalid) {
                if (!name) hint.textContent += ' 仕入先を1社選ぶと納期確認文を作れます。';
                else if (results.length && inquiry.disabled) {
                    hint.textContent += ' 仕入先または注文情報を確認できないため確認文は作成できません。';
                    period.open = true;
                }
            }
        }
        function renderOrders(scoped, name) {
            inquiry.hidden = changeDates.hidden = receive.hidden = receiptHint.hidden = true;
            if (desk) desk.field.hidden = true;
            const counts = reportCounts(scoped, groups.names);
            for (const option of status.options) {
                option.textContent = buyerOptions[option.value] + ' ' + counts.get(name)[option.value] + '件';
            }
            let tableCounts = counts;
            if (bySupplier) {
                // Put overdue orders first, then other outstanding orders. The dropdown
                // stays alphabetical and remains available even with no matches.
                const companies = groups.names.filter(key => counts.get(key).all > 0);
                const total = companies.filter(Boolean).length;
                if (name !== null && !companies.includes(name)) companies.push(name);
                companies.sort((a, b) => counts.get(b).overdue - counts.get(a).overdue
                    || counts.get(b).pending - counts.get(a).pending);
                tableCounts = new Map([null, ...companies].map(key => [key, counts.get(key)]));
                toggle.textContent = '仕入先別の件数　' + total + '社' + (counts.get('').all ? '・未設定あり' : '');
            } else toggle.textContent = groups.title;
            guide.textContent = groups.help
                + (activeMonth() ? month.value ? '発注月・実入荷月' : '実入荷月' : '発注月') + 'と検索条件に合う注文を集計。分納も1件です。一部入荷と納期超過は入荷待ちの内訳です。';
            const previousScroll = table.scrollTop;
            table.replaceChildren();
            renderOrderTable(table, tableCounts, groups, { name, status: status.value }, (group, key) => {
                buyer.selectedIndex = group === null ? 0 : groups.names.indexOf(group) + 1;
                status.value = key;
                draw();
                title.focus({ preventScroll: true });
                bar.scrollIntoView({ block: 'start' });
            });
            table.scrollTop = previousScroll;
            results = scoped.filter(entry => (name === null || entry.group === name) && entry.flags[status.value]);
            title.textContent = groups.label(name) + '　' + buyerOptions[status.value] + ' ' + results.length + '件';
        }
        function render(show = 20) {
            if (!checkDepartment()) return;
            const terms = MaintenanceStore.normalizePartText(search.value).split(/\s+/).filter(Boolean);
            const group = activeMonth();
            // A month picked in the receipt report must drill into exactly the same orders.
            const scoped = entries.filter(entry => (!group || group.details.has(entry.order))
                && (!month.value || String(entry.order.date).slice(0, 7) === month.value)
                && matchesOrder(entry.order, entry.text, terms));
            if (schedule) renderSchedule(scoped, selectedName());
            else renderOrders(scoped, selectedName());
            performanceReport?.(results, schedule, byReceipt, group, today);
            spend(results, schedule || !!group, byReceipt);
            actualSummary.hidden = !group;
            download.textContent = schedule ? '予定表をExcel出力' : group ? '実入荷明細をExcel出力' : '明細をExcel出力';
            if (group) {
                let total = 0n, unknown = 0;
                for (const {order} of results) {
                    const line = group.details.get(order);
                    if (line.amount == null) unknown++;
                    else total += BigInt(line.amount);
                }
                actualSummary.textContent = (month.value ? '発注月 ' + month.value + ' ／ 実入荷月 ' : '') + (group.month || '入荷日不明') + '　入荷 ' + results.length + '件　入荷額 '
                    + (unknown && unknown === results.length ? '—' : yen(total))
                    + (unknown ? '（単価未入力 ' + unknown + '件を除く）' : '');
                button(actualSummary,'実入荷月を解除',() => { selectReceiptMonth(''); actualMonth.focus(); },'secondary-btn');
            }
            download.disabled = exporting || !results.length;
            list.replaceChildren();
            if (!results.length) element(list, 'p', schedule ? '条件に合う入荷予定はありません。' : '条件に合う注文はありません。');
            const check = deliveryChecks(today)[status.value];
            let shown = 0;
            const append = (size = 20) => {
                for (const item of results.slice(shown, shown + size)) {
                    shown++;
                    if (schedule) {
                        scheduleLine(app, list, item, { target, departmentId, saved });
                        continue;
                    }
                    const { order, company, plan } = item;
                    const article = element(list, 'article');
                    element(article, 'h4', partLabel(order));
                    if (group) {
                        const line = group.details.get(order);
                        element(article,'p',(line.dates.join(' ／ ') || '入荷日不明') + '　入荷 ' + amount(line.quantity,order.unit)
                            + '　入荷額 ' + (line.amount == null ? '単価未入力' : yen(line.amount)), 'po-actual-line');
                    }
                    if (company && (!order.supplier || company.note || company.label !== order.supplier)) {
                        element(article, 'small', '集計先 ' + company.label + (company.note ? '（' + company.note + '）' : ''));
                    }
                    if (!order.orderedBy) element(article, 'span', '発注者未指定', 'po-buyer-unassigned');
                    orderInfo(article, order, byReceipt);
                    appendOrderActions(app, article, order, { target, departmentId, saved, byReceipt, allowReassign: true,
                        deliveryDate: singleDay(plan, check) });
                }
                if (shown < results.length) {
                    const more = button(list, '続きを表示（残り' + (results.length - shown) + '件）', () => {
                        more.remove();
                        append();
                    });
                }
            };
            append(show);
        }
        function refreshDay() {
            if (today === MaintenanceStore.toLocalDateString()) return false;
            refresh('日付が変わったため、入荷予定と納期超過を更新しました。');
            return true;
        }
        function draw() {
            if (refreshDay()) return;
            message.textContent = '';
            render();
        }
        function filtersChanged() {
            calendar.reset();
            draw();
        }
        function current(operation = '出力') {
            if (!dialog.open || !checkDepartment() || refreshDay()) return false;
            if (snapshot === JSON.stringify(readSource())) return true;
            refresh('注文または登録情報が変わりました。最新の明細を確認してから再度' + operation + 'してください。');
            dialog.scrollTop = 0;
            return false;
        }
        async function exportRows() {
            if (exporting || !results.length || !current()) return;
            const rows = results, planned = schedule, group = activeMonth();
            exporting = download.disabled = true;
            try {
                if (planned) await exportSchedule(app, rows);
                else if (group) await exportMonthlyReceipts(app, rows, group);
                else await exportOrderDetails(app, rows, bySupplier);
                message.textContent = (planned ? '入荷予定を' : group ? '実入荷明細を' : '注文の明細を') + rows.length + '件出力しました。';
            } catch (error) {
                message.textContent = 'Excel出力に失敗しました。' + error.message;
            } finally {
                exporting = false;
                download.disabled = !results.length;
            }
        }
        // Scroll only the roster, leaving the controls and order details in place.
        function revealBuyer() {
            if (!report.open || report.hidden || body.hidden) return;
            const row = table.querySelector('.po-buyer-selected').getBoundingClientRect();
            const box = table.getBoundingClientRect();
            const start = box.top + table.querySelector('thead').getBoundingClientRect().height;
            if (row.top < start || row.height > box.bottom - start) table.scrollTop += row.top - start;
            else if (row.bottom > box.bottom) table.scrollTop += row.bottom - box.bottom;
        }
        report.ontoggle = revealBuyer;
        if (desk) desk.select.onchange = () => { desk.change(); filtersChanged(); };
        buyer.onchange = () => {
            if (!schedule && buyer.selectedIndex > 0) report.open = true;
            filtersChanged();
            revealBuyer();
        };
        status.onchange = filtersChanged;
        from.onchange = to.onchange = filtersChanged;
        actualMonth.onchange = () => selectReceiptMonth(actualMonth.value);
        month.onchange = search.oninput = function () {
            if (this === month && month.value) actualMonth.value = '';
            filtersChanged();
            if (bySupplier) revealBuyer();
        };
        dialog.onclose = () => {
            dialog.remove();
            if (changed && departmentId === store.data.currentDepartmentId) onChange?.();
        };
        setMode(startInCalendar ? 'calendar' : schedule ? 'schedule' : 'orders', true);
        refresh();
        dialog.showModal();
        this.watchPartReportDay(dialog, refreshDay);
    };

    // Update only the date labels. Rebuilding the whole card can lose focus or a form in progress.
    function markArrivalDays(schedule, today) {
        const heading = schedule.querySelector('[data-order-status]');
        const lines = schedule.querySelectorAll('.po-arrival-day');
        let late = false;
        for (const line of lines) {
            const date = line.firstElementChild, day = date.querySelector('time')?.dateTime;
            if (!day) continue;
            const overdue = day < today;
            late ||= overdue;
            line.classList.toggle('po-danger', overdue);
            date.querySelector('.po-arrival-late, .po-arrival-today')?.remove();
            if (overdue && (!heading || lines.length > 1)) element(date, 'span', '納期超過', 'po-arrival-late');
            else if (heading && day === today) element(date, 'span', '本日', 'po-arrival-today');
            if (heading) {
                line.title = (overdue ? '納期超過　' : day === today ? '本日　' : '') + line.dataset.receipt;
                line.setAttribute('aria-label', line.title);
            }
        }
        if (heading) {
            heading.textContent = (late ? '納期超過' : heading.dataset.orderStatus) + '・';
            heading.className = late ? 'po-danger' : 'po-state';
        }
    }

    let watchingArrivals = false;
    // Both views use the outstanding quantities, grouped by the promised day.
    function arrivalSchedule(parent, orders, unit, onReceive) {
        const today = MaintenanceStore.toLocalDateString();
        const days = MaintenanceStore.partDeliveryGroups(orders);
        const total = orders.reduce((sum, order) => sum + MaintenanceStore.partOrderStatus(order, today).remaining, 0);
        const schedule = element(parent, 'div', null, 'po-arrivals');
        const heading = element(schedule, 'strong', null, 'po-arrival-total');
        if (onReceive) element(heading, 'span').dataset.orderStatus = orders.some(o => o.received > 0) ? '一部入荷' : '発注済み';
        element(heading, 'span', '入庫予定数 ' + amount(total, unit));
        if (total !== days.reduce((sum, day) => sum + day.quantity, 0)) element(schedule, 'small', '分納予定を確認してください。', 'po-danger');
        for (const { dueDate: day, quantity, orders: matches } of days) {
            const line = onReceive ? button(schedule, '', e => { e.stopPropagation(); onReceive(day, matches); }, 'po-arrival-day')
                : element(schedule, 'div', null, 'po-arrival-day');
            if (onReceive) {
                line.title = line.dataset.receipt = '予定日 ' + displayDate(day) + '　' + amount(quantity, unit) + ' の入荷処理';
                line.setAttribute('aria-label', line.title);
            }
            const date = element(line, 'span', '予定日 ');
            if (day) element(date, 'time', displayDate(day)).dateTime = day;
            else date.append('未定');
            if (days.length > 1) element(line, 'b', amount(quantity, unit));
        }
        markArrivalDays(schedule, today);
        if (!watchingArrivals) {
            watchingArrivals = true;
            let last = today;
            watchLocalDay(() => {
                const day = MaintenanceStore.toLocalDateString();
                if (day === last) return;
                last = day;
                document.querySelectorAll('.po-card-actions .po-arrivals, .po-stock-choice .po-arrivals')
                    .forEach(box => markArrivalDays(box, day));
            });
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
        const choices = MaintenanceStore.partDeliveryOptions(orders).map(order => ({
            ...order, expectedTarget: MaintenanceStore.partOrderTargetKey(part, order)
        }));
        for (const order of choices) {
            const value = order.deliveryPlan?.length > 1 ? order.id + ':' + order.deliveryDate : order.id;
            select.add(new Option(['予定日 ' + displayDate(order.deliveryDate), '残り ' + amount(order.deliveryRemaining, order.unit),
                ordererLabel(order) || '発注者 未指定', orderReference(order), order.supplier || '仕入先未設定', order.date + ' 発注'].join('　'), value));
        }
        select.add(new Option('発注とは別の入庫（発注残を変更しない）', 'manual'));
        const receipt = receiptNotes(box);
        const hint = element(box, 'small');
        hint.setAttribute('aria-live', 'polite');
        hint.id = 'pm-receipt-hint';
        select.setAttribute('aria-describedby', hint.id);
        const delta = () => MaintenanceStore.addStockQuantities(Number(stockInput.value), -Number(stockInput.dataset.originalStock));
        const selected = () => choices[select.selectedIndex - 1];
        stockInput.syncReceipt = () => {
            const quantity = delta();
            const increasing = stockInput.value !== '' && quantity > 0;
            select.required = increasing;
            select.disabled = !increasing;
            if (!increasing) select.value = '';
            const order = selected();
            receipt.notes.hidden = !order;
            const remaining = order?.deliveryRemaining;
            const error = !order ? '' : !Number.isSafeInteger(quantity) ? '発注分の入荷数は整数にしてください。'
                : quantity > remaining ? '増加分が未入荷数を超えています。注文ごとに分けて入庫してください。' : '';
            select.setCustomValidity(error);
            const unit = part.unit || '個';
            hint.textContent = error || (!increasing ? '未使用在庫数を増やすと、入荷した注文を選択できます。'
                : order ? (order.supplier || '仕入先未設定') + ' ' + orderReference(order) + ' に ' + amount(quantity, unit)
                    + ' を本日の入荷として記録します。入荷後の発注残 ' + amount(MaintenanceStore.partOrderStatus(order).remaining - quantity, unit)
                : select.value === 'manual' ? '入庫のみ記録します。同じ入荷を発注リストで再登録しないでください。'
                : '増加分 ' + amount(quantity, unit) + ' を入荷した注文に充てる場合は、該当する注文を選んでください。');
        };
        stockInput.readReceipt = () => {
            const order = selected();
            return order && delta() > 0 ? { departmentId, action: 'receive', name: order.name, model: order.model,
                orderId: order.id, expectedReceived: order.received, expectedQuantity: order.quantity,
                deliveryDate: order.deliveryDate, expectedPlan: order.expectedPlan, expectedTarget: order.expectedTarget,
                expectedOrderedBy: order.orderedBy || '',
                ...receipt.read(),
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

    P.openPartArrival = function (part, day, orders, departmentId, context = {}) {
        if (departmentId !== store.data.currentDepartmentId) return this.showToast('部署を確認してください。', 'error');
        if (document.getElementById('po-choose-order') || !orders.length) return;
        // An empty date is an undated installment. Only a missing day means "all orders on the card".
        const byDay = day != null;
        const receive = order => this.openPartOrderDialog(part, 'receive', order, departmentId, '',
            byDay ? { ...context, deliveryDate: day } : context);
        if (orders.length === 1) return receive(orders[0]);
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog');
        dialog.id = 'po-choose-order';
        dialog.setAttribute('aria-labelledby', 'po-choice-title');
        element(dialog, 'h2', '入荷した注文を選択').id = 'po-choice-title';
        element(dialog, 'h3', partLabel(part) + (byDay ? '　予定日 ' + displayDate(day) : ''));
        if (!byDay) element(dialog, 'p', '注文番号や予定日を確認して、届いた注文を選びます。', 'po-task-help');
        for (const order of orders) {
            const plan = MaintenanceStore.partDeliveryPlan(order);
            const remaining = byDay ? plan.find(d => d.dueDate === day)?.quantity : MaintenanceStore.partOrderStatus(order).remaining;
            if (!remaining) continue;
            const choice = button(dialog, '', () => {
                dialog.close(); dialog.remove();
                receive(order);
            }, 'po-choice');
            element(choice, 'strong', (ordererLabel(order) || '発注者 未指定') + '　未入荷 ' + amount(remaining, order.unit));
            if (!byDay) element(choice, 'span', '予定日 ' + plan.map(d => displayDate(d.dueDate)).join('・'));
            element(choice, 'span', [orderReference(order), order.date + ' 発注', order.supplier].filter(Boolean).join('　'));
        }
        button(dialog, '戻る', () => dialog.close());
        dialog.onclose = () => dialog.remove();
        dialog.showModal();
    };

    function cardActionIcon(control, icon) {
        const mark = document.createElement('i');
        mark.className = 'fa-solid fa-' + icon;
        mark.setAttribute('aria-hidden', 'true');
        control.prepend(mark);
    }

    P.appendPartOrderAction = function (card, part, pending) {
        const departmentId = store.data.currentDepartmentId;
        const actions = element(card, 'div', null, 'po-card-actions');
        const buttons = element(actions, 'div', null, 'po-arrival-actions');
        const identifier = partLabel(part);
        const orders = pending.length ? structuredClone(pending) : [];
        const stock = button(buttons, '入出庫を記録', () => this.openPartStockEntry(part, { departmentId }), 'pi-button pi-quiet');
        stock.dataset.stockAction = 'manual';
        cardActionIcon(stock, 'right-left');
        stock.title = '入庫で在庫を増やし、出庫で減らします';
        stock.setAttribute('aria-label', identifier + 'の入出庫を記録');
        let primary;
        if (!pending.length) {
            primary = button(buttons, '発注を記録', () => this.openPartOrderDialog(part, 'place', null, departmentId));
            primary.title = '発注した数量を記録します。仕入先への送信はありません';
        } else {
            primary = button(buttons, orders.length === 1 ? '入荷処理' : '入荷する注文を選ぶ',
                () => this.openPartArrival(part, null, orders, departmentId));
            primary.title = '届いた分だけ入荷を記録します';
        }
        primary.dataset.orderAction = orders.length ? 'receive' : 'place';
        cardActionIcon(primary, orders.length ? 'truck' : 'cart-shopping');
        primary.setAttribute('aria-label', identifier + 'の' + primary.textContent);
        if (pending.length) {
            arrivalSchedule(actions, orders, part.unit || '個',
                (day, matches) => this.openPartArrival(part, day, matches, departmentId));
            const forecast = store.partOrderForecast(part, pending);
            gapNotice(actions, forecast, part.unit || '個');
            if (forecast?.required > 0) {
                const extra = button(actions, '追加発注を記録', () => this.openPartOrderDialog(part, 'place', null, departmentId), 'secondary-btn po-extra-order');
                cardActionIcon(extra, 'cart-plus');
                extra.setAttribute('aria-label', identifier + 'の追加発注を記録');
            }
        }
    };

    function correctionFields(form, part, order, entries, quantity, unit, receiptId) {
        const select = element(element(form, 'label', '訂正する入荷'), 'select');
        select.name = 'receiptId';
        select.required = true;
        for (const [index, entry] of entries.entries()) {
            const day = MaintenanceStore.partStockMovementDay(entry);
            const time = entry.occurredAt ? new Date(entry.occurredAt).toLocaleTimeString('ja-JP') : '';
            select.add(new Option((index + 1) + '. ' + day + ' ' + time + '　'
                + amount(MaintenanceStore.receiptQuantity(entry), unit)
                + (entry.scheduledDueDate != null ? '　予定日 ' + displayDate(entry.scheduledDueDate) : '')
                + (entry.worker ? '　受取 ' + entry.worker : ''), entry.id));
        }
        const date = element(element(form, 'label', '訂正後の入荷日'), 'input');
        date.name = 'receiptDay'; date.type = 'date'; date.required = true;
        date.min = order.date; date.max = MaintenanceStore.toLocalDateString();
        form.insertBefore(select.parentElement, quantity.parentElement);
        const notes = receiptNotes(form);
        const source = element(form, 'small', '', 'po-original-receipt');
        const hint = element(form, 'p', '', 'po-correction-preview');
        hint.setAttribute('aria-live', 'polite');
        const stock = MaintenanceStore.inventoryNumber(part.stock ?? 0, true);
        const original = () => entries[select.selectedIndex];
        const current = () => MaintenanceStore.receiptQuantity(original());
        const noteChanges = () => {
            const { worker, memo } = notes.read();
            return worker.trim() !== (original().worker || '') || memo.trim() !== (original().memo || '');
        };
        const preview = () => {
            const value = quantity.valueAsNumber;
            const delta = value - current(), received = order.received + delta;
            const after = MaintenanceStore.addStockQuantities(stock, delta);
            const beforeDay = MaintenanceStore.partStockMovementDay(original());
            date.disabled = value === 0;
            const error = !date.disabled && (!date.value || date.value < date.min || date.value > date.max)
                ? '発注日から本日までの入荷日を指定してください。'
                : delta === 0 && beforeDay === date.value && !noteChanges() ? '入荷数・入荷日・受取担当者・メモのいずれかを変更してください。'
                : delta < 0 && after < 0 ? '訂正後に在庫が不足します。出庫履歴を確認してください。' : '';
            quantity.setCustomValidity(error);
            hint.textContent = error || (!Number.isSafeInteger(value) || value < 0 || value > Number(quantity.max)
                ? '0～' + quantity.max + ' の整数を指定してください。'
                : !delta && beforeDay === date.value ? '受取担当者・メモのみ訂正します。在庫と入荷数は変わりません。'
                : (value ? (beforeDay === date.value ? '入荷訂正' : '入荷日 ' + beforeDay + ' → ' + date.value)
                    : 'この入荷を取り消します') + '　現在庫 ' + stock + ' → ' + amount(after, unit)
                    + ' ／ ' + (order.cancelledOn ? '残数は取消済み' : '発注残 ' + amount(order.quantity - received, unit)));
        };
        select.onchange = () => {
            const move = original();
            date.value = MaintenanceStore.partStockMovementDay(move);
            quantity.value = current();
            const { dueDate, maximum } = MaintenanceStore.receiptCorrectionPlan(order, move);
            quantity.max = maximum;
            notes.worker.value = move.worker || '';
            notes.memo.value = move.memo || '';
            source.textContent = '訂正対象　' + [date.value, amount(current(), unit), move.scheduledDueDate != null && '予定日 ' + displayDate(dueDate),
                move.worker && '受取 ' + move.worker, move.memo].filter(Boolean).join(' ／ ');
            if (maximum < current() + order.quantity - order.received) {
                source.append('。別の予定日分は「入荷処理」から記録してください。');
            }
            preview();
        };
        notes.worker.oninput = notes.memo.oninput = date.oninput = date.onchange = quantity.oninput = preview;
        if (receiptId) select.value = receiptId;
        else select.selectedIndex = entries.length - 1;
        select.onchange();
        button(form, 'この入荷を取り消す（0にする）', () => { quantity.value = 0; preview(); quantity.focus(); });
        element(form, 'small', '数量の差額だけを在庫に反映します。受取担当者・メモの訂正前の内容は入出庫履歴に残ります。');
        return () => {
            preview();
            return { receiptId: original().id, expectedReceipt: current(), expectedStock: stock,
                receiptDay: date.value, expectedReceiptDay: MaintenanceStore.partStockMovementDay(original()),
                expectedNotes: MaintenanceStore.receiptNotesKey(original()),
                receiptNotes: noteChanges() ? notes.read() : undefined,
                expectedCorrection: original().lastCorrectionId || '', expectedCancelled: order.cancelledOn || '' };
        };
    }

    // Keep a single date as the default. Only split the outstanding balance.
    // Use the same per-order rounding and blank-price handling as the eventual stock order.
    function compareWithQuote(dialog, form, reply, plan, quantity, price, date, unit) {
        const panel = element(form,'section',null,'po-quote-comparison');
        panel.setAttribute('aria-label','見積回答と発注内容の比較');
        const head = element(panel,'div',null,'po-compare-heading');
        element(head,'strong','見積回答と発注内容');
        const expiry = element(head,'span');
        const advice = element(panel,'p','','po-quote-caution');
        const summary = element(panel,'div',null,'po-compare-total');
        summary.setAttribute('aria-live','polite');
        const table = element(panel,'table');
        const tr = element(element(table,'thead'),'tr');
        for (const title of ['項目','見積回答','発注内容']) element(tr,'th',title).scope = 'col';
        const body = element(table,'tbody');
        const original = MaintenanceStore.orderPricing(reply.unitPrice,reply.quantity);
        const show = () => {
            quoteExpiry(expiry,reply.validUntil);
            advice.hidden = !(reply.validUntil && date.value > reply.validUntil);
            advice.textContent = advice.hidden ? '' : '発注日が見積有効期限を過ぎています。仕入先に条件をご確認ください。';
            const qty = quantity.valueAsNumber, valid = Number.isSafeInteger(qty) && qty > 0;
            let current, error = false;
            try { current = MaintenanceStore.orderPricing(price.value,valid ? qty : 1); }
            catch { error = true; }
            const changes = [];
            body.replaceChildren();
            const row = (name, before, after, changed) => {
                const line = element(body,'tr');
                element(line,'th',name).scope = 'row';
                element(line,'td',before);
                element(line,'td',after);
                if (changed) { line.className = 'is-changed'; changes.push(name); }
            };
            row('数量',amount(reply.quantity,unit),valid ? amount(qty,unit) : '要確認',qty !== reply.quantity);
            row('単価',yen(reply.unitPrice),error ? '要確認' : yen(current?.orderUnitPrice),
                error || (current?.orderUnitPrice ?? null) !== reply.unitPrice);
            const schedule = plan.entries();
            const dates = schedule.map(r => displayDate(r.dueDate) + (schedule.length > 1
                ? '　' + amount(Number.isSafeInteger(r.quantity) && r.quantity > 0 ? r.quantity : null,unit) : ''));
            row('納期',displayDate(reply.dueDate),dates.join('\n'),schedule.length > 1 || schedule[0].dueDate !== reply.dueDate);
            const total = valid ? current?.orderAmount : null;
            row('金額',yen(original?.orderAmount),error || !valid ? '要確認' : yen(total),total != null && original && total !== original.orderAmount);
            const diff = total != null && original ? total - original.orderAmount : null;
            summary.textContent = diff == null ? '差額は未確定' : '差額 ' + (diff > 0 ? '＋' : diff < 0 ? '−' : '') + yen(Math.abs(diff));
            summary.append('　');
            element(summary,'span',changes.length ? '変更　' + changes.join('・') : '変更なし');
            summary.dataset.change = changes.length ? 'yes' : 'no';
        };
        price.addEventListener('input',show);
        form.addEventListener('change',show);
        plan.onUpdate(show);
        watchQuoteDate(dialog,show);
        show();
    }

    function deliveryFields(form, field, order, quantity, date, unit, selectedDay) {
        const rows = [], total = () => quantity ? quantity.valueAsNumber : order.quantity - order.received;
        const original = order && MaintenanceStore.partDeliveryPlan(order);
        const wrap = element(form, 'div', null, 'po-plan');
        const list = element(wrap, 'div');
        const controls = element(wrap, 'div', null, 'po-plan-controls');
        button(controls, '分納予定を追加', () => {
            const rest = total() - rows.reduce((n, row) => n + (row.count.valueAsNumber || 0), 0);
            const next = append('', rest > 0 && rest < total() ? rest : '');
            update();
            next.due.focus();
        });
        const status = element(controls, 'small');
        status.setAttribute('aria-live', 'polite');
        const min = () => date ? date.value : order.date;
        let onUpdate;
        const readRows = () => rows.map(r => ({ dueDate: r.due.value, quantity: r.count.valueAsNumber }));
        const update = () => {
            onUpdate?.();
            const split = rows.length > 1;
            rows.forEach(({ due, count, remove }, i) => {
                due.name = i ? 'deliveryDay' : 'dueDate';
                due.min = min();
                due.parentElement.firstChild.textContent = split ? '予定日 ' + (i + 1)
                    : order ? '新しい入荷予定日（空欄で未定に戻す）' : '入荷予定日（未定なら空欄）';
                count.parentElement.hidden = remove.hidden = count.disabled = !split;
                count.required = split;
                count.setAttribute('aria-label', '予定日 ' + (i + 1) + ' の数量（' + unit + '）');
                remove.setAttribute('aria-label', '予定日 ' + (i + 1) + ' を削除');
            });
            wrap.classList.toggle('is-split', split);
            status.hidden = !split;
            if (!split) return;
            const sum = rows.reduce((n, row) => n + (row.count.valueAsNumber || 0), 0);
            const goal = total();
            const duplicate = new Set(rows.map(row => row.due.value)).size < rows.length;
            status.textContent = '合計 ' + sum + ' ／ ' + amount(goal > 0 ? goal : '—', unit)
                + (duplicate ? '　同じ予定日・未定は1行にまとめてください。'
                    : sum !== goal ? '　' + (order ? '未入荷数' : '発注数') + 'に合わせてください。' : '　空欄の日付は未定です。');
            status.classList.toggle('po-danger', duplicate || sum !== goal);
        };
        const append = (day, value) => {
            const line = element(list, 'div', null, 'po-plan-row');
            const due = field('deliveryDay', 'date', '予定日', day, line);
            due.required = false;
            const count = field('deliveryQuantity', 'number', '数量（' + unit + '）', value, line);
            count.min = '1'; count.step = '1'; count.inputMode = 'numeric';
            const remove = button(line, '削除', () => {
                rows.splice(rows.indexOf(row), 1);
                line.remove();
                update();
                rows[0].due.focus();
            });
            const row = { due, count, remove };
            rows.push(row);
            due.oninput = count.oninput = update;
            return row;
        };
        if (original?.length > 1) {
            for (const entry of original) append(entry.dueDate, entry.quantity);
        } else append(original?.[0]?.dueDate || '', '');
        if (date) date.oninput = update;
        if (quantity) quantity.oninput = update;
        update();
        return {
            entries:readRows,
            onUpdate(fn) { onUpdate = fn; },
            focus: (rows.find(row => row.due.value === selectedDay) || rows[0]).due,
            read() {
                update();
                const dueDate = rows[0].due.value;
                const deliveryPlan = rows.length > 1 ? readRows()
                    : order?.deliveryPlan != null ? [{ dueDate, quantity: total() }] : undefined;
                return { dueDate, deliveryPlan };
            }
        };
    }

    function receiptNotes(parent, notes = element(parent, 'div', null, 'po-place-fields po-receipt-notes')) {
        const worker = element(element(notes, 'label', '受取担当者（任意）'), 'input');
        worker.name = 'worker'; worker.maxLength = 60; worker.autocomplete = 'off';
        const staff = element(notes, 'datalist');
        staff.id = parent.closest('#part-order-batch') ? 'po-batch-workers' : parent.tagName === 'FORM' ? 'po-workers' : 'pm-receipt-workers';
        worker.setAttribute('list', staff.id);
        for (const name of store.getShiftNotebookPresetMemberNames()) {
            if (!store.isWorkerArchived(name)) staff.append(new Option(name, name));
        }
        const memo = element(element(notes, 'label', 'メモ（任意）'), 'input');
        memo.name = 'memo'; memo.maxLength = 200;
        return { notes, worker, memo, read: () => ({ worker: worker.value, memo: memo.value }) };
    }

    function receiptTarget(form, order, quantity, unit, selectedDay, stock) {
        const plan = MaintenanceStore.partDeliveryPlan(order);
        let select;
        if (plan.length > 1) {
            select = element(element(form, 'label', '入荷する予定日'), 'select');
            select.name = 'deliveryDate';
            select.required = true;
            select.add(new Option('予定日を選択', ''));
            for (const { dueDate, quantity } of plan) {
                select.add(new Option(displayDate(dueDate) + '　未入荷 ' + amount(quantity, unit), dueDate || 'undated'));
            }
            if (selectedDay !== undefined) select.value = selectedDay || 'undated';
            form.insertBefore(select.parentElement, quantity.parentElement);
        }
        const target = () => select ? plan[select.selectedIndex - 1] : plan[0];
        const rest = button(form, '', () => { quantity.value = target().quantity; preview(); quantity.focus(); });
        const balance = element(form, 'div', '', 'po-receipt-preview');
        balance.setAttribute('role', 'status');
        const remaining = MaintenanceStore.partOrderStatus(order).remaining;
        const preview = () => {
            const line = target();
            const value = quantity.valueAsNumber;
            const error = quantity.validity.badInput ? '今回届いた数を入力してください。'
                : !line || !quantity.value ? ''
                : !Number.isSafeInteger(value) || value < 1 ? '入荷数は1以上の整数で入力してください。'
                : value > line.quantity ? (select ? 'この予定日の' : 'この注文の') + '未入荷数は ' + amount(line.quantity, unit) + 'です。' : '';
            balance.classList.toggle('is-error', !!error);
            balance.textContent = error || (!line ? '該当する予定日を選んでください。' : !quantity.value
                ? '一部だけ届いた場合は、今回届いた数を入力します。'
                : '新品 ' + amount(stock, unit) + ' → ' + amount(MaintenanceStore.addStockQuantities(stock, value), unit)
                    + '　この注文の未入荷 ' + amount(remaining, unit) + ' → ' + amount(remaining - value, unit));
        };
        quantity.oninput = preview;
        const sync = () => {
            const row = target();
            rest.disabled = !row;
            rest.textContent = row ? (select ? 'この予定日の' : '') + '残りすべて（' + amount(row.quantity, unit) + '）' : '予定日を選んでください';
            quantity.max = row ? row.quantity : '';
            preview();
        };
        if (select) select.onchange = () => { quantity.value = ''; sync(); };
        sync();
        return { focus: select && !select.value ? select : quantity, read: () => ({ deliveryDate: target()?.dueDate }) };
    }

    P.openPartOrderDialog = function (part, action, order, departmentId, filter = '', context = {}) {
        if (document.getElementById('part-order-dialog')) return;
        if (departmentId !== store.data.currentDepartmentId) return this.showToast('部署を確認してください。', 'error');
        if ((store.activeData.partsMaster || []).filter(p => p.name === part.name && (p.model || '') === (part.model || '')).length > 1) {
            const message = '部品名と型番が重複しています。部品カードを確認してください。';
            if (context.notify) return context.notify(message, true);
            return this.showToast(message, 'error');
        }
        const placing = action === 'place', cancel = action === 'cancel';
        const reply = placing && context.quoteAnswer;
        if (reply && reply.stockCardId !== part.stockCardId) return this.showToast('見積回答の部品と一致しません。','error');
        const reschedule = action === 'reschedule', correcting = action === 'correct';
        const pricing = action === 'changeOrderPrice';
        const changing = action === 'changeOrderer', numbering = action === 'changeSystemOrderNumber';
        if (order?.detachedPart) return this.showToast('削除済み部品の履歴は変更できません。', 'error');
        const entries = correcting ? structuredClone(store.getPartReceiptIndex()(order).filter(m => m.id)) : [];
        if (correcting && (!entries.length || (context.receiptId && !entries.some(m => m.id === context.receiptId)))) {
            if (context.notify) return context.notify('対象の入荷明細が変更されています。履歴を開き直してください。', true);
            return this.showToast('訂正できる入荷明細がありません。', 'error');
        }
        if (correcting && order.deliveryPlan != null) {
            try { MaintenanceStore.checkedDeliveryPlan(order.deliveryPlan, order.date, order.quantity - order.received); }
            catch { return this.showToast('分納予定を確認してから訂正してください。', 'error'); }
        }
        const title = pricing ? (MaintenanceStore.orderExpense(order) ? '発注単価を訂正' : '発注単価を登録')
            : numbering ? (order.systemOrderNumber ? 'システム発注番号を変更' : 'システム発注番号を登録')
            : changing ? (order.orderedBy ? '発注者を訂正' : '発注者を登録') : correcting ? '入荷の訂正・取り消し'
            : reschedule ? '入荷予定日を変更' : placing ? '発注を記録' : cancel ? '未入荷分を取り消す' : '入荷を記録';
        const row = this.getPartOrderGroups([part], [])[0].rows[0];
        if (placing && row.mismatch) {
            if (context.notify) return context.notify(partLabel(part) + 'の仕入先と業者一覧が一致しません。部品カードで連絡先を選び直してください。', true);
            this.openPartMasterModal(part.name, part.model || '');
            this.showToast('仕入先と業者一覧が一致しません。連絡先を選び直して保存してください。', 'error');
            document.getElementById('pm-supplier-contact')?.focus();
            return;
        }
        const pending = store.getOpenPartOrders(part.name, part.model);
        const vendor = placing ? this.getPartSupplierIndex().link(part).contact : null;
        const unit = part.unit || '個', today = MaintenanceStore.toLocalDateString();
        const successor = placing && store.partOrderSuccessor(part);
        const forecast = placing && (store.isPartLowStock(part) || part.targetStock) ? MaintenanceStore.partReorderGap(part, pending) : null;
        const base = { departmentId, action, name: part.name, model: part.model || '', unit,
            ...(placing && orderBasis(part, pending, vendor)),
            expectedPlan: order ? MaintenanceStore.partDeliveryKey(order) : undefined,
            expectedTarget: order ? MaintenanceStore.partOrderTargetKey(part, order) : undefined,
            expectedOrderedBy: order?.orderedBy || '', expectedOrdererChanges: order?.ordererHistory?.length || 0,
            orderId: order?.id, expectedReceived: order?.received, expectedQuantity: order?.quantity, expectedDueDate: order?.dueDate || '' };
        const dialog = element(document.body, 'dialog', null, 'part-catalog-dialog');
        dialog.id = 'part-order-dialog';
        dialog.dataset.action = action;
        dialog.setAttribute('aria-labelledby', 'po-title');
        element(dialog, 'h2', title).id = 'po-title';
        const info = placing || numbering || pricing ? element(dialog, 'div', null, 'po-order-info') : dialog;
        element(info, 'h3', partLabel(part));
        if (placing) {
            element(info, 'p', [base.supplier || '仕入先未設定', row.contact, row.phone, row.mobile, row.email, row.fax && 'FAX ' + row.fax].filter(Boolean).join('　'));
            gapNotice(info, forecast, unit);
            if (row.warning) element(info, 'strong', row.warning + '。部品カードで発注先を確認してください。', 'po-danger');
            element(info, 'small', '登録しても業者には送信されません。未使用在庫は入荷時に増えます。');
        } else {
            orderInfo(info, order);
            if (!reschedule && !correcting && !changing && !numbering && !pricing) element(dialog, 'p', cancel ? '入荷済みの在庫と履歴はそのまま残ります。' :
                '現在庫 ' + amount(row.stock, unit) + '。今回受け取った数量だけを未使用在庫に入庫します。');
        }
        const form = element(dialog, 'form');
        const field = (name, type, label, value, parent = form) => {
            const input = element(element(parent, 'label', label), 'input');
            input.type = type; input.name = name; input.value = value;
            input.required = true;
            return input;
        };
        let price, quantity, date, plan, arrival, notes, orderedBy, systemNumber, quotation, confirmDuplicate, confirmOldModel, readCorrection;
        const successorKey = successor && MaintenanceStore.partIdentityKey(successor.name, successor.model);
        if (successor) {
            const warning = element(form, 'div', null, 'part-review-notice po-old-model');
            element(warning, 'strong', '旧型番です。切替先は ' + partLabel(successor) + ' です。');
            if (!reply) button(warning, '新型番で発注', () => {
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
        if (pricing) {
            base.priceSnapshot = JSON.stringify(order);
            price = priceField(form, part, null, order);
            element(form,'small','この発注だけに反映し、変更履歴を残します。標準単価と在庫数は変わりません。');
        } else if (numbering) {
            const fields = element(form, 'div', null, 'po-place-fields');
            systemNumber = systemNumberField(fields, order.systemOrderNumber || '',
                order.systemOrderNumber ? '番号を削除するには空欄で保存してください。管理帳の注文番号と在庫数は変わりません。'
                    : '会社の発注システムで発行された4桁の番号を入力してください。');
        } else if (changing) {
            const fields = element(form, 'div', null, 'po-place-fields');
            orderedBy = element(element(fields, 'label', '変更後の発注者（基幹社員）'), 'select');
            orderedBy.name = 'orderedBy';
            fillOrderers(orderedBy);
            if (order.orderedBy && ![...orderedBy.options].some(o => o.value === order.orderedBy)) {
                orderedBy.add(new Option(order.orderedBy + '（現在の記録）', order.orderedBy));
                orderedBy.options[orderedBy.length - 1].disabled = true;
            }
            orderedBy.value = order.orderedBy || '';
            element(form, 'small', '変更前の発注者と訂正日時を履歴に残します。在庫数は変わりません。');
        } else if (correcting) {
            quantity = field('quantity', 'number', '訂正後の入荷数（' + unit + '）', '');
            quantity.min = '0'; quantity.step = '1'; quantity.inputMode = 'numeric';
            readCorrection = correctionFields(form, part, { ...order }, entries, quantity, unit, context.receiptId);
        } else if (reschedule) {
            plan = deliveryFields(form, field, order, null, null, unit, context.deliveryDate);
            const memo = field('memo', 'text', '変更メモ（任意）', '');
            memo.required = false; memo.maxLength = 200;
            notes = { read: () => ({ memo: memo.value.trim() }) };
        } else if (!cancel) {
            const fields = placing ? element(form, 'div', null, 'po-place-fields') : form;
            quantity = field('quantity', 'number', (placing ? '発注数' : '今回の入荷数') + '（' + unit + '）', '', fields);
            quantity.min = '1'; quantity.step = '1'; quantity.inputMode = 'numeric';
            if (reply) quantity.value = reply.quantity;
            else if (forecast?.required) quantity.value = forecast.required;
            if (placing) {
                orderedBy = element(element(fields, 'label', '発注者（基幹社員）'), 'select');
                orderedBy.name = 'orderedBy';
                orderedBy.autocomplete = 'off';
                fillOrderers(orderedBy);
                price = priceField(fields, part, quantity);
                if (reply) {
                    if ([...orderedBy.options].some(o => o.value === context.worker)) orderedBy.value = context.worker;
                    price.value = price.defaultValue = reply.unitPrice ?? '';
                    price.dispatchEvent(new Event('input'));
                    quotation = field('quotationNumber','text','見積番号（仕入先）',reply.quotationNumber,fields);
                    quotation.maxLength = 64;
                    quotation.required = false;
                    element(fields,'small','見積回答を反映しました。数量・発注者・単価・予定日を確認してから登録してください。標準単価は変わりません。','po-price-help');
                } else element(fields, 'small', '標準単価を初期表示します。実際の単価に変更できます。発注額は注文ごとに1円単位で四捨五入します。', 'po-price-help');
                systemNumber = systemNumberField(fields, '', '会社の発注システムの4桁の番号です。発注リストから後で入力・変更できます。');
            } else {
                arrival = receiptTarget(form, order, quantity, unit, context.deliveryDate, row.stock);
            }
            const dates = placing ? element(form, 'div', null, 'po-order-dates') : form;
            date = field('date', 'date', placing ? '発注日' : '入荷日', today, dates);
            date.max = today;
            if (placing) {
                plan = deliveryFields(dates, field, null, quantity, date, unit);
                if (reply) {
                    plan.focus.value = reply.dueDate;
                    plan.focus.dispatchEvent(new Event('input'));
                    compareWithQuote(dialog,form,reply,plan,quantity,price,date,unit);
                    if (reply.dueDate && reply.dueDate < today) element(dates,'p','回答納期が過去です。発注日と入荷予定日を確認してください。','po-danger');
                }
            } else {
                date.min = order.date;
                notes = receiptNotes(form);
            }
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
        const submit = element(actions, 'button', pricing ? '単価を保存' : numbering ? '番号を保存' : changing ? '発注者を保存' : correcting ? '訂正を保存' : reschedule ? '予定日を保存' : cancel ? '未入荷分を取り消す' : placing ? '発注を登録' : '入庫する', 'primary-btn');
        submit.type = 'submit';
        if (changing) submit.disabled = orderedBy.disabled;
        let saving = false;
        dialog.oncancel = event => { if (saving) event.preventDefault(); };
        dialog.onclose = () => dialog.remove();
        form.onsubmit = async event => {
            event.preventDefault();
            if (saving || !dialog.open) return;
            const correction = readCorrection?.();
            const schedule = plan?.read();
            if (!form.reportValidity()) return;
            const systemOrderNumber = systemNumber?.read();
            if (systemOrderNumber === null) return;
            const request = { ...base, ...correction, ...schedule, ...arrival?.read(), ...notes?.read(),
                date: date?.value || today, quantity: quantity?.valueAsNumber,
                orderedBy: orderedBy?.value, orderUnitPrice:price?.value, systemOrderNumber,
                ...(reply ? {quoteAnswer:reply,quotationNumber:quotation.value} : {}),
                confirmOldModel: confirmOldModel?.checked ? successorKey : '',
                confirmDuplicate: !!confirmDuplicate?.checked };
            if (reply && !price.value.trim()) {
                if (!confirm(partLabel(part) + '　' + amount(request.quantity,unit) +
                    '\n発注単価が未入力です。金額は未確定になり、集計には含まれません。\n後で単価を登録する前提で、発注を記録しますか？')) {
                    price.focus();
                    return;
                }
                request.confirmUnpricedQuote = true;
            }
            if (reply?.validUntil && request.date > reply.validUntil) {
                const label = [partLabel(part), quotationLabel(reply), '見積有効期限 ' + displayDate(reply.validUntil),
                    '発注日 ' + displayDate(request.date)].filter(Boolean).join('　');
                if (!confirm('見積の有効期限が切れています。\n' + label +
                    '\n\n仕入先に最新の条件を確認しましたか？ 確認済みの場合のみ発注を登録してください。')) return;
                request.confirmedQuoteExpiry = reply.validUntil;
            }
            saving = close.disabled = submit.disabled = true;
            message.textContent = '保存中…';
            try {
                if (reply) {
                    await store.runAtomicSaveBatch(() => {
                        context.verifyAnswer();
                        return store.applyPartOrder(request);
                    });
                } else await store.savePartOrder(request);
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
            if (context.saved) return context.saved(pricing ? '発注単価を更新しました。' : numbering ? 'システム発注番号を更新しました。' : changing ? '発注者を更新しました。' : placing ? '発注を登録しました。' : reschedule ? '入荷予定日を更新しました。'
                : action === 'receive' ? amount(request.quantity, unit) + ' を入庫しました。' : '入荷明細を更新しました。');
            if (this.currentView === 'analysis') this.renderAnalysis();
            if (this.currentView === 'dashboard') this.renderDashboard();
            if (document.getElementById('modal-container')?.dataset.modalType === 'low-stock-parts') {
                this.openLowStockParts(part, filter, { query: document.getElementById('po-query')?.value,
                    unassigned: document.getElementById('po-unassigned')?.checked, history: document.querySelector('.po-history')?.open });
            }
            this.showToast(pricing ? '発注単価を更新しました。' : numbering ? 'システム発注番号を更新しました。' : changing ? '発注者を更新しました。' : correcting ? (request.quantity ? '入荷記録を訂正しました。' : '入荷を取り消しました。') : reschedule ? '入荷予定日を更新しました。' : placing ? '発注を登録しました。' : cancel ? '未入荷分を取り消しました。' : amount(request.quantity, unit) + ' を入庫しました。');
        };
        dialog.showModal();
        (dialog.querySelector('.po-old-model button') || arrival?.focus || quantity || plan?.focus || systemNumber || orderedBy || price || close).focus();
    };

    const filters = {
        needed: '在庫不足・未発注', short: '入荷後も不足', ordered: '発注済み・入荷待ち', partial: '一部入荷',
        overdue: '納期超過', dueToday: '本日入庫予定', dueWeek: '今後7日', undated: '納期未定', today: '本日入荷済み'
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
        const deliveryFilters = MaintenanceStore.partDeliveryFilters(today);
        const due = { dueToday: [], dueWeek: [], undated: [] };
        for (const order of pending) {
            const plan = MaintenanceStore.partDeliveryPlan(order);
            for (const [key, match] of Object.entries(deliveryFilters)) {
                if (plan.some(match)) due[key].push(order);
            }
        }
        const needed = low.filter(part => !byPart(part).length);
        return { receipts, byReceipt, pending, gaps, short, needed, reorder: [...needed, ...short], ...due,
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
        element(parent, 'small', '未発注・入荷後も不足は部品数、ほかは注文数。今後7日は本日を含みます。分納は各条件で1注文1件です。');
    };

    P.appendCalendarDeliveryActions = function (card, order, dueDate, departmentId, saved) {
        const part = store.getPartMaster(order.name, order.model);
        if (!part || part.name !== order.name || (part.model || '') !== (order.model || '')
            || (part.unit || '個') !== order.unit || store.isPartRetired(part.name, part.model)) {
            element(card, 'small', '部品情報を発注リストで確認してください（参照のみ）。');
            return;
        }
        // Pass the displayed values so a later edit cannot silently change the order being received.
        const snapshot = structuredClone(order);
        const open = action => this.openPartOrderDialog(part, action, snapshot, departmentId, '', { saved, deliveryDate: dueDate });
        const actions = element(card, 'div', null, 'po-row-actions');
        const undated = !dueDate && card.closest('.cal-check-list');
        button(actions, '入荷処理', () => open('receive'), undated ? 'secondary-btn' : 'primary-btn');
        button(actions, undated ? '予定日を設定' : '予定日変更', () => open('reschedule'), undated ? 'primary-btn' : 'secondary-btn');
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
        for (const { order, remaining, overdue, dueDate } of deliveries) {
            const card = element(section, 'article', null, 'calendar-delivery-item' + (overdue ? ' is-overdue' : ''));
            const heading = element(card, 'div', null, 'calendar-delivery-title');
            element(heading, 'strong', partLabel(order));
            element(heading, 'strong', '未入荷 ' + amount(remaining, order.unit || '個'));
            if (overdue) element(card, 'strong', '納期超過', 'po-danger');
            element(card, 'div', (order.supplier || '仕入先未設定') + '　' + orderReference(order));
            if (order.orderedBy) element(card, 'div', ordererLabel(order), 'po-ordered-by');
            element(card, 'div', '発注 ' + amount(order.quantity, order.unit) + ' ／ 入荷済 ' + amount(order.received, order.unit));
            this.appendCalendarDeliveryActions(card, order, dueDate, departmentId, saved);
        }
    };

    const quoteHistoryReturn = new WeakMap();
    P.openLowStockParts = function (focusPart, filter = '', state = {}) {
        // Preserve the return route only while this same order list is being refreshed.
        const departmentId = store.data.currentDepartmentId;
        const previous = document.getElementById('modal-container')?.dataset.modalType === 'low-stock-parts' &&
            quoteHistoryReturn.get(document.getElementById('po-query'));
        const fromQuote = state.quoteBack ? {back:state.quoteBack,orderId:state.orderId,departmentId} :
            previous?.departmentId === departmentId ? previous : null;
        const exactOrderId = state.orderId ?? fromQuote?.orderId;
        const low = store.getLowStockParts();
        const today = MaintenanceStore.toLocalDateString();
        const summary = this.getPartOrderSummary(low, today);
        const deliveryFilter = deliveryChecks(today)[filter];
        const snapshot = this.partInventorySnapshot();
        const targetPart = orderActionTarget();
        const suppliers = this.getPartSupplierIndex();
        const reorder = this.getPartReplenishment(suppliers);
        const choices = { low: '在庫不足', reorder: '要発注（未発注・追加）', ...filters };
        summary.low = low;
        const shortage = new Set(low);
        const scope = filter === 'low' ? summary.pending.filter(o => shortage.has(targetPart(o)))
            : filter === 'short' || filter === 'reorder' ? summary.pending.filter(o => summary.gaps.has(partKey(o)))
            : filter === 'needed' ? [] : filter ? summary[filter] : summary.pending;
        const historyOrders = filter ? [] : (store.activeData.partOrders || []).filter(o => !MaintenanceStore.partOrderStatus(o).remaining).reverse();
        const addCorrection = (parent, order, part) => {
            if (!part || targetPart(order) !== part) return;
            if (order.received && summary.byReceipt(order).some(m => m.id)) {
                button(parent, '入荷訂正・取消', () => this.openPartOrderDialog(part, 'correct', order, departmentId, filter));
            }
            button(parent, order.orderedBy ? '発注者を訂正' : '発注者を登録',
                () => this.openPartOrderDialog(part, 'changeOrderer', order, departmentId, filter));
            systemNumberAction(parent, order, action => this.openPartOrderDialog(part, action, order, departmentId, filter));
        };
        this.openModal('low-stock-parts', '発注リスト');
        const host = document.getElementById('modal-content');
        const download = document.getElementById('modal-save-btn');
        const help = element(host, 'p', focusPart && store.getOpenPartOrders(focusPart.name, focusPart.model).length
            ? '注文番号や予定日を確認し、届いた注文の「入荷処理」を選びます。'
            : '仕入先に注文したら「発注を記録」を選びます。仕入先への自動送信はありません。在庫は入荷時に増えます。', 'po-task-help');
        const normalHelp = help.textContent;
        const totals = element(host, 'div', null, 'po-totals');
        if (filter) {
            element(totals, 'strong', choices[filter] + ' ' + summary[filter].length + '件');
            button(totals, '発注リスト全体へ', () => this.openLowStockParts());
        } else {
            element(totals, 'strong', '在庫不足 ' + low.length + '件');
            element(totals, 'strong', '入荷待ち ' + scope.length + '件', 'po-state');
            if (summary.short.length) button(totals, '入荷後も不足 ' + summary.short.length + '件', () => this.openLowStockParts(null, 'short'), 'po-gap');
            if (summary.overdue.length) element(totals, 'strong', '納期超過 ' + summary.overdue.length + '件', 'po-danger');
        }
        const reports = element(host, 'div', null, 'po-reports');
        reports.setAttribute('role', 'group');
        reports.setAttribute('aria-label', '注文を確認する');
        const toolbar = element(host, 'div', null, 'po-search');
        const pick = element(element(toolbar, 'label', '状態'), 'select');
        pick.id = 'po-order-filter';
        pick.add(new Option('すべて', ''));
        for (const [key, label] of Object.entries(choices)) {
            pick.add(new Option(label + (key === 'dueWeek' ? '（本日含む）' : '') + ' ' + summary[key].length + '件', key));
        }
        pick.value = filter;
        const query = element(element(toolbar, 'label', '発注者・注文番号・部品名など'), 'input');
        query.placeholder = 'システム発注番号・仕入先・担当者・型番・棚番でも検索';
        query.id = 'po-query'; query.type = 'search'; query.value = state.query || '';
        if (fromQuote) {
            quoteHistoryReturn.set(query,fromQuote);
            button(totals,'見積状況に戻る',fromQuote.back,'secondary-btn po-quote-back');
        }
        const unassigned = element(element(toolbar, 'label', '発注者未指定'), 'input');
        unassigned.id = 'po-unassigned'; unassigned.type = 'checkbox'; unassigned.checked = !!state.unassigned;
        pick.onchange = () => {
            this.openLowStockParts(null, pick.value, { query: query.value, unassigned: unassigned.checked });
            document.getElementById('po-order-filter')?.focus();
        };
        const refreshList = (message, error = false) => {
            if (!pick.isConnected || store.data.currentDepartmentId !== departmentId) return;
            if (!error && this.currentView === 'analysis') this.renderAnalysis();
            if (!error && this.currentView === 'dashboard') this.renderDashboard();
            this.openLowStockParts(null, filter, { query: query.value, unassigned: unassigned.checked,
                history: host.querySelector('.po-history')?.open });
            this.showToast(message, error ? 'error' : 'success');
        };
        const showReport = (bySupplier, schedule = false) => this.openPartOrderers({
            bySupplier, schedule, initialStatus: schedule ? (filter === 'reorder' ? 'short' : filter) : 'all',
            initialSearch: schedule ? [query.value, unassigned.checked && '発注者未指定'].filter(Boolean).join(' ') : '',
            onChange: () => {
                if (host.isConnected && store.data.currentDepartmentId === departmentId) {
                    this.openLowStockParts(null, filter, { query: query.value, unassigned: unassigned.checked,
                        history: host.querySelector('.po-history')?.open });
                }
            }
        });
        button(reports, '社員別注文', () => showReport(false), 'secondary-btn po-open-buyers');
        button(reports, '仕入先別注文', () => showReport(true), 'secondary-btn po-open-suppliers');
        button(reports, '入荷予定表', () => showReport(true, true), 'secondary-btn po-open-schedule');
        button(reports, 'まとめて見積依頼', () => this.openOutlookQuoteBatch({departmentId}), 'secondary-btn po-open-quote-batch');
        const feedback = element(host, 'small', '', 'po-search-count');
        feedback.setAttribute('role', 'status');
        const content = element(host, 'div');
        const targets = new Map();
        for (const order of [...scope, ...historyOrders]) {
            const card = targetPart(order);
            if (card) targets.set(order, card);
        }
        const searchOrders = new Map([...scope, ...historyOrders].map(order => {
            const card = targets.get(order);
            // Use the supplier at order time. A reassigned card only supplies the shelf and location.
            return [order, MaintenanceStore.normalizePartText([order.orderedBy || '未指定', orderNumber(order), order.id, order.systemOrderNumber, order.quotationNumber,
                order.name, order.model, order.supplier, order.contact, card?.shelf, card?.useLocation, card?.manufacturer].join(' '))];
        }));
        let groups;
        const render = () => {
            content.replaceChildren();
            const terms = MaintenanceStore.normalizePartText(query.value).split(/\s+/).filter(Boolean);
            const exact = exactOrderId != null && query.value === String(exactOrderId);
            const searching = terms.length || unassigned.checked;
            const matches = order => {
                if (unassigned.checked && order.orderedBy) return false;
                if (exact) return order.id === exactOrderId;
                const text = searchOrders.get(order);
                return terms.every(term => text.includes(term)
                    || MaintenanceStore.partCompanyKey(order.supplier).includes(MaintenanceStore.partCompanyKey(term)));
            };
            const orders = searching ? scope.filter(matches) : scope;
            const closed = searching ? historyOrders.filter(matches) : historyOrders;
            if (fromQuote) {
                const linked = exact && orders.length + closed.length === 1 && (orders[0] || closed[0]);
                help.textContent = linked ? '見積から開いた注文　' + partLabel(linked) + '　' + orderReference(linked) +
                    '　' + MaintenanceStore.partOrderStatus(linked).label : normalHelp;
            }
            const actionable = orders.filter(o => targets.has(o));
            const waiting = actionable.map(o => targets.get(o));
            const selected = !exact && (!filter || filter === 'needed' || filter === 'reorder' || filter === 'low') && !unassigned.checked
                ? (filter === 'low' && !terms.length ? low : summary.needed).filter(master => !terms.length
                    || MaintenanceStore.matchPartSearchFields({ name: master.name, model: master.model, master },
                        terms, suppliers.link(master).search)) : [];
            const parts = [...new Set([...selected, ...waiting])];
            groups = this.getPartOrderGroups(parts, actionable);
            const shown = new Set(groups.flatMap(group => group.rows.flatMap(row => row.orders)));
            const missing = orders.filter(order => !shown.has(order));
            download.hidden = !parts.length;
            feedback.textContent = searching ? '検索結果　' + parts.length + '部品・' + orders.length + '注文'
                + (!filter ? ' ／ 入荷済み・取消履歴 ' + closed.length + '件' : '') : '';
            if (!parts.length && !missing.length && !(searching && closed.length)) {
                element(content, 'p', filter || searching ? '該当する部品はありません。' : '現在、在庫不足の部品はありません。');
            }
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
                // A group can contain past purchases from different contacts. Never
                // put a new destination under an old company's heading.
                const batches = new Map();
                const sameDestination = (order, vendor) => vendor
                    && suppliers.resolve(order.supplier) === suppliers.resolve(vendor.name)
                    && (order.supplierContactId ? String(order.supplierContactId) === String(vendor.id)
                        : (order.contact || '') === (vendor.contact || ''));
                if (!filter || ['needed', 'short', 'reorder'].includes(filter)) {
                    for (const row of group.rows) {
                        const candidate = reorder.get(parts[row.index]);
                        if (!candidate || candidate.warning || (row.orders.length
                            && !row.orders.some(o => sameDestination(o, candidate.contact)))) continue;
                        if (!batches.has(candidate.contact)) batches.set(candidate.contact, new Set());
                        batches.get(candidate.contact).add(candidate);
                    }
                }
                if (batches.size) {
                    const bar = element(region, 'div', null, 'po-batch-links');
                    for (const [vendor, candidates] of batches) {
                        const name = vendor.contact || vendor.phone || vendor.mobile || vendor.email || vendor.fax || '代表窓口';
                        button(bar, 'まとめて発注を記録（' + candidates.size + '件）　' + name, () => {
                            if (!pick.isConnected || store.data.currentDepartmentId !== departmentId) return this.showToast('部署を確認してください。', 'error');
                            if (snapshot !== this.partInventorySnapshot()) return refreshList('在庫・注文・仕入先が変わりました。最新の一覧で選び直してください。', true);
                            this.openPartOrderBatch([...candidates], { departmentId, saved: refreshList,
                                reload: message => refreshList(message, true) });
                        }, 'secondary-btn po-batch-open');
                    }
                }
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
                    const duplicate = reorder.get(part)?.duplicate;
                    if (duplicate) element(item, 'strong', partLabel(row));
                    else button(item, partLabel(row), () => this.openPartMasterModal(row.name, row.model)).dataset.stockPart = row.index;
                    if (!searching && focusPart?.name === row.name && (focusPart.model || '') === row.model) focus = tr;
                    element(tr, 'td', amount(row.stock, row.unit), shortage.has(part) || row.stock == null || row.stock < 0 ? 'po-danger' : '');
                    element(tr, 'td', amount(row.minStock, row.unit));
                    element(tr, 'td', row.shelf || '—', row.shelf ? '' : 'po-blank');
                    const contact = element(tr, 'td', row.contact || '—');
                    const details = element(tr, 'td', row.phone || row.email || (row.fax ? '' : '—'));
                    if (row.fax) element(details, 'div', 'FAX ' + row.fax);
                    if (row.mobile) element(details, 'div', row.mobile);
                    if (row.phone && row.email) element(details, 'div', row.email);
                    if (row.warning) element(contact, 'strong', row.warning, 'po-danger');
                    if (!row.contact && !row.warning) contact.classList.add('po-blank');
                    if (!row.phone && !row.email && !row.fax && !row.mobile) details.classList.add('po-blank');
                    const state = element(tr, 'td');
                    if (duplicate) {
                        element(state, 'strong', '部品名・型番が重複しています（参照のみ）', 'po-danger');
                        continue;
                    }
                    if (!row.orders.length) element(state, 'strong', '未発注');
                    const forecast = summary.gaps.get(partKey(part)) || (!row.orders.length && MaintenanceStore.partReorderGap(part, []));
                    if (forecast?.required) gapNotice(state, forecast, row.unit);
                    else if (row.customTarget) element(state, 'small', '補充目標 ' + amount(row.targetStock, row.unit));
                    for (const order of row.orders) {
                        const box = orderInfo(state, order, summary.byReceipt);
                        const matches = deliveryFilter ? MaintenanceStore.partDeliveryPlan(order).filter(deliveryFilter) : [];
                        if (matches.length) element(box, 'b', filters[filter] + ' ' + amount(matches.reduce((n, r) => n + r.quantity, 0), order.unit), 'po-state');
                        if (filter === 'today') element(box, 'b', '本日入荷 ' + amount(summary.receipts.get(order.id), order.unit), 'po-state');
                        const buttons = element(box, 'div', null, 'po-row-actions');
                        addCorrection(buttons, order, part);
                        if (!MaintenanceStore.partOrderStatus(order).remaining) continue;
                        const target = matches.length === 1 ? { deliveryDate: matches[0].dueDate } : {};
                        button(buttons, '入荷処理', () => this.openPartOrderDialog(part, 'receive', order, departmentId, filter, target), 'primary-btn');
                        button(buttons, '予定日変更', () => this.openPartOrderDialog(part, 'reschedule', order, departmentId, filter, target));
                        button(buttons, '残数取消', () => this.openPartOrderDialog(part, 'cancel', order, departmentId, filter));
                        button(buttons, '納期確認メール', () => this.openPartOutlookDraft({
                            departmentId, orders: [order]
                        }), 'secondary-btn po-mail-action');
                    }
                    if (filter === 'today') continue;
                    if (row.orders.length && row.orders.some(o => {
                        const contact = suppliers.link(part).contact;
                        return contact ? !sameDestination(o, contact)
                            : suppliers.resolve(o.supplier) !== suppliers.resolve(part.supplier) || o.supplierContactId;
                    })) element(state, 'small', '発注時と現在の仕入先・担当者が異なります。追加発注先を確認してください。', 'po-danger');
                    button(state, row.orders.length ? '追加発注' : '発注を記録', () => {
                        if (snapshot !== this.partInventorySnapshot()) return refreshList('在庫・注文・仕入先が変わりました。最新の一覧で選び直してください。', true);
                        this.openPartOrderDialog(part, 'place', null, departmentId, filter);
                    }, row.orders.length ? 'secondary-btn po-place-more' : 'secondary-btn po-place-first');
                    const quoteContact = suppliers.link(part).contact;
                    if (quoteContact && (!row.orders.length || row.orders.some(o => sameDestination(o, quoteContact)))) {
                        button(state, '見積依頼メール', () => this.openPartOutlookDraft({
                            part, contactId: quoteContact.id, departmentId
                        }), 'secondary-btn po-mail-action');
                    }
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
                if (searching || state.history) {
                    history.open = true;
                    history.ontoggle();
                }
            }
            if (focus) requestAnimationFrame(() => focus.scrollIntoView({ block: 'nearest' }));
        };
        query.oninput = unassigned.onchange = render;
        render();
        document.querySelector('#modal-container .modal-footer .secondary-btn').textContent = '閉じる';
        download.textContent = 'Excel出力';
        download.onclick = async () => {
            if (download.disabled || !host.isConnected || !pick.isConnected) return;
            if (departmentId !== store.data.currentDepartmentId) return this.showToast('部署を確認してください。', 'error');
            if (snapshot !== this.partInventorySnapshot()) {
                refreshList('在庫・注文・仕入先が変わりました。最新の一覧を確認してから再度出力してください。', true);
                return;
            }
            download.disabled = true;
            try { await this.exportPartOrderWorkbook(groups, summary); }
            catch (error) { this.showToast('発注リストの出力に失敗しました。' + error.message, 'error'); }
            finally { download.disabled = false; }
        };
    };
})();
