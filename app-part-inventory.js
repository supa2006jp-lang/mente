(function () {
    'use strict';

    const P = MaintenanceApp.prototype;
    const S = MaintenanceStore;
    const number = new Intl.NumberFormat('ja-JP', { maximumSignificantDigits: 15 });
    const yen = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2 });
    const compare = new Intl.Collator('ja', { numeric: true, sensitivity: 'base' }).compare;
    const amount = (value, unit) => value == null ? '要確認' : number.format(value) + ' ' + unit;
    const difference = (value, unit) => (value > 0 ? '+' : '') + amount(value, unit);
    const title = row => row.name + (row.model ? ' [' + row.model + ']' : '');
    const department = id => store.data.departments.find(d => String(d.id) === String(id))?.name || id;
    const ref = row => ({ name: row.name, key: row.key, revision: row.revision });
    const conditions = { unused: '未使用', used: '中古' };
    const changedDepartment = () => Error('部署が変わりました。元の部署の在庫一覧を開き直してください。');

    function el(parent, tag, text, className) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        parent?.append(node);
        return node;
    }

    function button(parent, text, action, kind = '') {
        const b = el(parent, 'button', text, 'pi-button ' + kind);
        b.type = 'button';
        b.onclick = action;
        return b;
    }

    function field(parent, label, name, type = 'text', value = '') {
        const group = el(parent, 'label', null, 'pi-field');
        el(group, 'span', label);
        const input = el(group, 'input');
        input.name = name;
        input.type = type;
        input.value = value;
        input.autocomplete = 'off';
        return input;
    }

    function select(parent, label, name, choices, value = '') {
        const group = el(parent, 'label', null, 'pi-field');
        el(group, 'span', label);
        const input = el(group, 'select');
        input.name = name;
        for (const [key, text] of choices) input.add(new Option(text, key));
        input.value = value;
        if (input.selectedIndex < 0) input.selectedIndex = 0;
        return input;
    }

    function staffFields(parent) {
        const fields = el(parent, 'div', null, 'pi-staff');
        const worker = field(fields, '担当者（任意）', 'worker');
        worker.maxLength = 60;
        const memo = field(fields, 'メモ（任意）', 'memo');
        memo.maxLength = 200;
        return () => ({ worker: worker.value, memo: memo.value });
    }

    function popup(id, heading, subtitle) {
        const dialog = el(document.body, 'dialog', null, 'pi-dialog');
        dialog.id = id;
        dialog.setAttribute('aria-labelledby', id + '-heading');
        const head = el(dialog, 'header', null, 'pi-head');
        const titles = el(head, 'div');
        el(titles, 'h2', heading).id = id + '-heading';
        if (subtitle) el(titles, 'small', subtitle);
        const close = button(head, '閉じる', () => dismiss());
        let saving = false;
        const dismiss = () => {
            if (saving || dialog.canDismiss?.() === false) return;
            dialog.close();
        };
        dialog.oncancel = e => { e.preventDefault(); dismiss(); };
        dialog.onclose = () => { dialog.onDismiss?.(); dialog.remove(); };
        const body = el(dialog, 'div', null, 'pi-body');
        const info = el(dialog, 'div', '', 'pi-info');
        info.setAttribute('role', 'status');
        const foot = el(dialog, 'footer', null, 'pi-foot');
        const notify = (message = '', error = false) => {
            info.classList.toggle('pi-error', error);
            info.textContent = message;
        };
        const busy = async action => {
            if (!dialog.open || saving) return;
            saving = close.disabled = body.inert = foot.inert = true;
            notify();
            try { await action(); }
            catch (error) { notify(error.message || '操作を完了できませんでした。', true); }
            finally { saving = close.disabled = body.inert = foot.inert = false; }
        };
        return { dialog, body, foot, notify, busy, dismiss };
    }

    function refresh(app) {
        if (app.currentView === 'analysis') app.renderAnalysis();
        if (app.currentView === 'dashboard') app.renderDashboard();
    }

    const easyTasks = {
        out: ['部品を使った', '出庫で在庫を減らす', 'arrow-up-from-bracket', '使った部品の「新品」か「中古」を選びます。メンテ履歴に入力した分は、ここで出庫する必要はありません。'],
        receive: ['発注品が届いた', '注文を選んで入荷を記録', 'truck', '注文と予定日を確認し、今回届いた分だけ入力します。新品の在庫が増え、未入荷数が減ります。'],
        place: ['部品を発注した', '仕入先への注文を記録', 'cart-shopping', '発注した部品を選びます。ここでは記録だけを行います。仕入先へは送信されず、在庫は入荷時に増えます。'],
        in: ['返却・補充した', '注文以外の入庫で増やす', 'boxes-stacked', '戻す部品の「新品」か「中古」を選びます。発注品の受け取りは「発注品が届いた」を使ってください。']
    };

    function easyItems(app, task) {
        const contacts = app.getPartSupplierIndex();
        const matchOrder = app.partOrderMatcher();
        const items = [];
        for (const row of store.getPartInventory().rows) {
            const supplier = contacts.link(row.master).search;
            const deliveries = task === 'receive' ? S.partDeliveryOptions(row.pending) : [null];
            for (const order of deliveries) {
                const matches = terms => terms.every(term => S.matchPartSearchFields(row, [term], supplier)
                    || (order && matchOrder(order, [term])));
                items.push({ row, order, matches });
            }
        }
        return items.sort((a, b) => {
            if (a.order) {
                const byDay = compare(a.order.deliveryDate || '9999-99-99', b.order.deliveryDate || '9999-99-99');
                if (byDay) return byDay;
            }
            if (task === 'place' && !!a.row.required !== !!b.row.required) return a.row.required ? -1 : 1;
            return compare(title(a.row), title(b.row)) || compare(a.order?.id || '', b.order?.id || '');
        });
    }

    P.openPartEasy = function () {
        if (document.getElementById('part-easy')) return;
        const departmentId = store.data.currentDepartmentId;
        const { dialog, body, foot, notify, dismiss } = popup('part-easy', 'かんたん操作', department(departmentId));
        const current = () => {
            if (!dialog.open) return false;
            if (departmentId === store.data.currentDepartmentId) return true;
            notify('部署が変わりました。「かんたん操作」を開き直してください。', true);
            return false;
        };
        const go = action => {
            if (!current()) return;
            dismiss();
            action();
        };
        const register = () => go(() => this.openPartMasterModal('', ''));
        const saved = message => {
            dismiss();
            refresh(this);
            this.showToast(message, 'success');
        };

        const home = previous => {
            body.replaceChildren();
            foot.replaceChildren();
            foot.hidden = true;
            notify();
            el(body, 'h3', '何をしますか？');
            const tasks = el(body, 'div', null, 'pi-easy-tasks');
            for (const [key, [name, note, icon]] of Object.entries(easyTasks)) {
                const tile = button(tasks, '', () => choose(key));
                tile.dataset.task = key;
                el(tile, 'i', '', 'fa-solid fa-' + icon).setAttribute('aria-hidden', 'true');
                el(tile, 'b', name);
                el(tile, 'small', note);
            }
            const links = el(body, 'div', null, 'pi-easy-links');
            button(links, '棚の数に合わせる（棚卸）', () => go(() => this.openPartInventory('count')));
            button(links, '入出庫履歴を見る・訂正する', () => go(() => this.openPartInventory('log')));
            button(links, '部品を新規登録する', register);
            body.scrollTop = 0;
            if (previous) tasks.querySelector('[data-task="' + previous + '"]').focus();
        };

        // Keep this lookup independent of the header and of the parts list's status filters.
        let lastQuery = this.currentView === 'analysis' && this.analysisMode !== 'machines' && this._partSearchDepartment === departmentId
            ? document.getElementById('parts-find')?.value.trim() || '' : '';
        const choose = (task, query = lastQuery) => {
            if (!current()) return;
            notify();
            body.replaceChildren();
            foot.replaceChildren();
            foot.hidden = false;
            button(foot, '目的を選び直す', () => home(task));
            const receiving = task === 'receive';
            const [name, , , note] = easyTasks[task];
            const intro = el(body, 'div', null, 'pi-easy-intro');
            const heading = el(intro, 'h3', name);
            heading.tabIndex = -1;
            el(intro, 'p', note);
            const find = field(body, receiving ? '届いた注文を探す' : '部品を探す', 'easyQuery', 'search', query);
            find.placeholder = receiving ? '発注番号・部品名・仕入先・発注者など' : '部品名・型番・棚番・仕入先など';
            const resultsBar = el(body, 'div', null, 'pi-easy-results');
            const count = el(resultsBar, 'small');
            count.setAttribute('role', 'status');
            const clearQuery = () => { find.value = ''; render(); find.focus(); };
            const clear = button(resultsBar, '検索をクリア', clearQuery, 'pi-link');
            const list = el(body, 'div', null, 'pi-easy-list');
            const snapshot = this.partInventorySnapshot();
            const items = easyItems(this, task);

            // Open the existing forms so validation, confirmations and ledger updates stay identical.
            const open = (item, condition) => {
                if (!current() || !list.isConnected) return;
                if (snapshot !== this.partInventorySnapshot()) {
                    choose(task, find.value);
                    notify('在庫や注文が変わりました。内容を確認して、もう一度選んでください。', true);
                    return;
                }
                notify();
                try {
                    const latest = store.checkedInventoryRow(store.getPartInventory(), item.row);
                    if (receiving) {
                        const order = latest.pending.find(o => o.id === item.order.id);
                        if (!order || store.activeData.partOrders.filter(o => o.id === order.id).length !== 1) {
                            throw Error('注文番号に重複がないか、発注リストを確認してください。');
                        }
                        this.openPartOrderDialog(latest.master, 'receive', order, departmentId, '',
                            { deliveryDate: item.order.deliveryDate, saved, notify });
                    } else if (task === 'place') {
                        this.openPartOrderDialog(latest.master, 'place', null, departmentId, '', { saved, notify });
                    } else {
                        this.openPartStockEntry(latest.master, { departmentId, direction: task, stockCondition: condition, saved });
                    }
                } catch (error) { notify(error.message, true); }
            };

            const renderItem = item => {
                const { row, order } = item;
                const entry = el(list, 'div', null, 'pi-easy-item');
                const info = el(entry, 'div');
                el(info, 'strong', title(row));
                const detail = [row.shelf && '棚 ' + row.shelf, order ? order.supplier : row.master.supplier];
                if (order) {
                    detail.push('発注者 ' + (order.orderedBy || '未指定'), this.partOrderReference(order));
                    el(info, 'b', '予定日 ' + (order.deliveryDate?.replaceAll('-', '/') || '未定') + '　未入荷 '
                        + amount(order.deliveryRemaining, order.unit), 'pi-easy-delivery');
                } else if (task === 'place') {
                    detail.push('新品 ' + amount(row.stock, row.unit), '未入荷 ' + amount(row.incoming, row.unit));
                    if (row.required) el(info, 'b', '発注の目安 ' + amount(row.required, row.unit), 'pi-easy-delivery');
                }
                if (detail.some(Boolean)) el(info, 'small', detail.filter(Boolean).join('　'));
                if (row.duplicate || row.stock == null || (order && order.unit !== row.unit)) {
                    el(info, 'small', row.duplicate ? '部品名と型番が重複しています。部品カードを確認してください。'
                        : '在庫数と管理単位を部品カードで確認してください。', 'pi-red');
                    return;
                }
                const actions = el(entry, 'div', null, 'pi-easy-actions');
                if (receiving || task === 'place') {
                    const action = receiving ? '入荷処理' : row.pending.length ? '追加発注を記録' : '発注を記録';
                    const b = button(actions, action, () => open(item), 'pi-primary');
                    b.setAttribute('aria-label', action + ' ' + title(row) + (order
                        ? ' ' + this.partOrderReference(order) + ' 予定日 ' + (order.deliveryDate || '未定') : ''));
                } else {
                    for (const [key, label] of [['unused', '新品'], ['used', '中古']]) {
                        const stock = row[key + 'Stock'];
                        const text = label + ' ' + amount(stock, row.unit);
                        const b = button(actions, text, () => open(item, key), key === 'used' ? 'pi-quiet' : '');
                        b.disabled = stock == null || (task === 'out' && stock <= 0);
                        b.setAttribute('aria-label', title(row) + ' ' + text + (task === 'out' ? ' から出庫' : ' に入庫'));
                    }
                    if (task === 'out' && row.stock <= 0 && !(row.usedStock > 0)) {
                        el(info, 'small', '出庫できる在庫がありません。', 'pi-red');
                    }
                }
            };

            const render = () => {
                notify();
                list.replaceChildren();
                lastQuery = find.value;
                const terms = S.normalizePartText(find.value).split(/\s+/).filter(Boolean);
                const results = terms.length ? items.filter(item => item.matches(terms)) : items;
                count.textContent = (receiving ? '入荷予定 ' : '部品 ') + results.length + '件';
                clear.hidden = !find.value || (!results.length && items.length > 0);
                if (!results.length) {
                    const empty = el(list, 'div', null, 'pi-easy-empty');
                    el(empty, 'p', items.length ? '見つかりません。検索語を短くしてみてください。'
                        : receiving ? '入荷待ちの注文はありません。' : 'この部署に登録された部品はありません。');
                    if (items.length) button(empty, '検索をクリア', clearQuery);
                    else if (!receiving) button(empty, '部品を新規登録する', register, 'pi-primary');
                }
                let shown = 0;
                const more = () => {
                    const batch = results.slice(shown, shown + 24);
                    batch.forEach(renderItem);
                    shown += batch.length;
                    if (shown < results.length) {
                        const next = button(list, 'さらに表示（残り' + (results.length - shown) + '件）', () => {
                            next.remove();
                            const offset = list.children.length;
                            more();
                            list.children[offset]?.querySelector('button:enabled')?.focus();
                        });
                    }
                };
                more();
                body.scrollTop = 0;
            };
            find.oninput = render;
            render();
            if (matchMedia('(pointer: coarse)').matches) heading.focus();
            else find.focus();
        };
        home();
        dialog.showModal();
    };

    P.openPartStockEntry = function (part, options = {}) {
        if (document.getElementById('part-stock-entry')) return;
        const departmentId = options.departmentId ?? store.data.currentDepartmentId;
        const key = JSON.stringify([part.name, part.model || '']);
        const rows = Object.fromEntries(Object.keys(conditions).map(c => [c, store.getPartInventory(c).exact.get(key)]));
        let row = rows[options.stockCondition || 'unused'];
        if (store.data.currentDepartmentId !== departmentId || !row || row.retired || row.duplicate || row.stock == null
            || (part.stockCardId ?? '') !== (row.master.stockCardId ?? '')) {
            this.showToast('対象の部品と部署を確認してください。', 'error');
            return;
        }
        const { dialog, body, foot, notify, busy } = popup('part-stock-entry', '入出庫を記録',
            department(departmentId) + '　' + title(row) + (row.shelf ? '　棚 ' + row.shelf : ''));
        const orders = S.partDeliveryOptions(rows.unused.pending);
        const suggestedDirection = () => row.pending.length || row.stock <= 0 ? 'in' : 'out';
        let explicitDirection = !!options.direction;
        const form = el(body, 'form');
        form.id = 'part-stock-entry-form';
        const labels = { unused: '新品（未使用）', used: '中古' };
        const condition = select(form, '在庫区分', 'stockCondition', Object.entries(labels).map(([c, label]) =>
            [c, label + '　現在庫 ' + amount(rows[c].stock, row.unit)]), row.stockCondition);
        for (const option of condition.options) option.disabled = rows[option.value].stock == null;
        condition.onchange = () => {
            row = rows[condition.value];
            if (!explicitDirection) direction = suggestedDirection();
            destination.value = '';
            preview();
        };
        const directions = el(form, 'div', null, 'pi-segment');
        let direction = options.direction || suggestedDirection();
        const inbound = button(directions, '入庫', () => { explicitDirection = true; direction = 'in'; preview(); });
        const outbound = button(directions, '出庫', () => { explicitDirection = true; direction = 'out'; preview(); });
        el(inbound, 'small', '増やす');
        el(outbound, 'small', '減らす');
        const grid = el(form, 'div', null, 'pi-stock-fields');
        const count = el(grid, 'div', null, 'pi-stepper');
        const step = delta => {
            const value = S.inventoryNumber(qty.value) ?? 0;
            qty.value = String(Math.max(0, S.addStockQuantities(value, delta)));
            preview();
        };
        const minus = button(count, '−', () => step(-1));
        minus.setAttribute('aria-label', '1' + row.unit + '減らす');
        const qty = field(count, '数量', 'quantity', 'text', '1');
        const qtyLabel = qty.parentElement.querySelector('span');
        qty.inputMode = 'decimal';
        qty.required = true;
        button(count, '＋', () => step(1)).setAttribute('aria-label', '1' + row.unit + '増やす');
        const date = field(grid, '入出庫日', 'date', 'date', S.toLocalDateString());
        date.max = date.value;
        date.required = true;
        const orderBox = el(form, 'div', null, 'pi-note');
        const choices = orders.map((o, i) => [String(i), ['予定日 ' + (o.deliveryDate || '未定'),
            '未入荷 ' + amount(o.deliveryRemaining, o.unit), '発注者 ' + (o.orderedBy || '未指定'),
            this.partOrderReference(o), o.supplier, o.date + '発注'].filter(Boolean).join('　')]);
        const destination = select(orderBox, '入荷待ちの注文', 'order', [['', '該当する注文を選択'], ...choices, ['manual', '発注とは別の入庫']]);
        el(orderBox, 'small', '発注品は届いた注文を選びます。返却などは「発注とは別の入庫」を選んでください。');
        const selected = () => row.stockCondition === 'unused' && direction === 'in' && orders[destination.value];
        const rest = button(orderBox, '残りすべて', () => {
            qty.value = String(selected().deliveryRemaining);
            preview();
        });
        const readNotes = staffFields(form);
        const balance = el(form, 'div', null, 'pi-balance');
        balance.setAttribute('aria-live', 'polite');
        const hint = el(form, 'small', 'メンテ履歴に使用部品を登録した分は、ここで重ねて出庫する必要はありません。');
        const submit = el(foot, 'button', '入出庫を保存', 'pi-button pi-primary');
        submit.type = 'submit';
        submit.setAttribute('form', form.id);

        function preview() {
            const incoming = direction === 'in';
            inbound.setAttribute('aria-pressed', String(incoming));
            outbound.setAttribute('aria-pressed', String(!incoming));
            orderBox.hidden = row.stockCondition === 'used' || !incoming || !orders.length;
            destination.disabled = orderBox.hidden;
            destination.required = !orderBox.hidden;
            const order = selected();
            rest.hidden = !order;
            qtyLabel.textContent = (order ? '今回届いた数' : incoming ? '入庫する数' : '出庫する数') + '（' + row.unit + '）';
            date.min = order?.date || '';
            const value = S.inventoryNumber(qty.value);
            const next = S.addStockQuantities(row.stock, (incoming ? 1 : -1) * value);
            const remaining = order?.deliveryRemaining;
            const error = row.stock == null ? '在庫数を確認してください。' : !(value > 0) ? '数量は0より大きい数値にしてください。'
                : !incoming && next < 0 ? (row.stock > 0 ? '出庫できるのは ' + amount(row.stock, row.unit) + 'までです。'
                    : '出庫できる在庫がありません。在庫区分を確認してください。')
                : order && !Number.isSafeInteger(value) ? '発注分の入荷数は整数で入力してください。'
                : order && value > remaining ? 'この予定日の未入荷数は ' + amount(remaining, row.unit) + 'です。'
                : order && order.unit !== row.unit ? '注文と現在の管理単位が異なります。' : '';
            qty.setCustomValidity(error);
            const chooseOrder = destination.required && !destination.value;
            balance.classList.toggle('pi-error', !!error);
            balance.classList.toggle('pi-prompt', !error && chooseOrder);
            balance.textContent = error || (chooseOrder ? '入荷待ちの注文か「発注とは別の入庫」を選んでください。'
                : labels[row.stockCondition] + '　現在庫 ' + amount(row.stock, row.unit) + ' → ' + amount(next, row.unit)
                + (order ? '　発注残 ' + amount(S.partOrderStatus(order).remaining - value, row.unit) : ''));
            hint.hidden = incoming;
            submit.textContent = order ? '入荷を記録' : incoming ? '入庫を記録' : '出庫を記録';
            notify();
        }
        qty.oninput = destination.onchange = preview;
        qty.onkeydown = event => {
            if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
            event.preventDefault();
            step(event.key === 'ArrowUp' ? 1 : -1);
        };
        form.onsubmit = event => {
            event.preventDefault();
            preview();
            if (!form.reportValidity()) return;
            const order = selected();
            const request = { departmentId, stockCondition: row.stockCondition, ...ref(row), ...readNotes(), direction, quantity: qty.value,
                date: date.value, orderId: order?.id, deliveryDate: order?.deliveryDate,
                expectedTarget: order && S.partOrderTargetKey(rows.unused.master, order),
                expectedPlan: order?.expectedPlan, expectedOrderedBy: order?.orderedBy || '', independent: destination.value === 'manual' };
            return busy(async () => {
                await store.savePartStockEntry(request);
                dialog.close();
                if (departmentId !== store.data.currentDepartmentId) return;
                const message = conditions[row.stockCondition] + 'の' + (order ? '入荷' : direction === 'in' ? '入庫' : '出庫') + 'を記録しました。';
                if (options.saved) options.saved(message);
                else { refresh(this); this.showToast(message, 'success'); }
            });
        };
        preview();
        dialog.showModal();
        qty.focus();
        qty.select();
    };

    const stockValue = row => row.stock == null || row.stock < 0 || row.duplicate || row.price == null ? null : row.stock * row.price;
    const labels = { all: 'すべて', used: '中古あり', need: '要発注', waiting: '入荷待ち', partial: '一部入荷',
        short: '入荷後も不足', late: '納期超過', empty: '在庫なし',
        unpriced: '単価なし', uncounted: '今月未棚卸', replaced: '旧型番', invalid: '要確認' };
    const predicates = {
        all: () => true, used: r => r.usedStock > 0, need: r => r.required > 0, waiting: r => r.pending.length > 0, late: r => r.overdue,
        partial: r => r.pending.some(o => o.received > 0), short: r => r.incoming > 0 && r.required > 0,
        empty: r => r.stock != null && r.stock <= 0, unpriced: r => r.price == null,
        uncounted: r => r.countedOn?.slice(0, 7) !== S.toLocalDateString().slice(0, 7),
        replaced: r => !!r.master.replacedBy, invalid: r => r.stock == null || r.stock < 0 || r.duplicate
    };
    const byShelf = (a, b) => Number(!a.shelf) - Number(!b.shelf) || compare(a.shelf, b.shelf) || compare(title(a), title(b));
    const sorts = {
        shelf: byShelf, part: (a, b) => compare(title(a), title(b)) || byShelf(a, b),
        supplier: (a, b) => compare(a.master.supplier || '', b.master.supplier || '') || byShelf(a, b),
        value: (a, b) => (stockValue(b) ?? -Infinity) - (stockValue(a) ?? -Infinity) || byShelf(a, b),
        count: (a, b) => compare(a.countedOn || '', b.countedOn || '') || byShelf(a, b)
    };
    const stateText = row => row.duplicate ? '同名・同型番が重複' : row.stock == null ? '在庫を確認'
        : row.overdue ? '納期超過' : row.stock < 0 ? 'マイナス在庫'
        : row.required ? row.incoming ? '追加発注' : '要発注'
        : row.incoming ? '入荷待ち' : row.master.replacedBy ? '旧型番' : row.stock === 0 ? '在庫なし' : '在庫あり';

    // Pair receipts (including subsequent corrections) only with their original order.
    // A reused number, different card or stock condition must not borrow another buyer.
    function movementOrders(app) {
        const orders = new Map(), receipts = new Map();
        for (const move of store.activeData.partStockMovements || []) {
            if (move.source !== 'part-order' || !move.id) continue;
            const id = String(move.id);
            receipts.set(id, receipts.has(id) ? null : move);
        }
        for (const order of store.activeData.partOrders || []) {
            const id = String(order.id ?? '');
            if (id) orders.set(id, orders.has(id) ? null : order);
        }
        return move => {
            if (!['part-order', 'part-order-correction'].includes(move.source) || !move.sourceId) return {};
            const orderNo = app.partOrderNumber({ id: move.sourceId });
            const order = orders.get(String(move.sourceId));
            if (!order || S.stockConditionOf(move) !== 'unused' || !!move.detachedPart !== !!order.detachedPart
                || move.partName !== order.name || (move.partModel || '') !== (order.model || '') || move.unit !== order.unit) {
                return { orderNo };
            }
            // Associate adjustments with the original slip only for a unique,
            // matching receipt. The worker on the adjustment is never inferred.
            const receipt = move.source === 'part-order' ? move : receipts.get(String(move.receiptId ?? ''));
            if (receipt?.type !== 'in' || String(receipt.sourceId) !== String(order.id)
                || receipt.partName !== move.partName || (receipt.partModel || '') !== (move.partModel || '')
                || receipt.unit !== move.unit || !!receipt.detachedPart !== !!move.detachedPart
                || S.stockConditionOf(receipt) !== 'unused') return { orderNo, order };
            return { orderNo, order, receipt };
        };
    }

    function movementLine(move, index, workerFor, orderFor) {
        const row = index.find(move);
        const day = S.partStockMovementDay(move);
        const kind = S.partStockMovementKind(move);
        const delta = S.partStockMovementDelta(move), unit = move.unit || row?.unit || '個';
        const worker = move.worker || workerFor(move);
        const type = move.voidedBy ? '取消済み' : move.source === 'stocktake' ? '棚卸'
            : move.source === 'inventory-reversal' ? '取消調整'
            : kind === 'transfer' ? '移動' : kind === 'adjustment' ? '帳簿調整'
            : move.source === 'part-order' && move.correctedQuantity === 0 ? '入荷取消'
            : delta == null ? '数量要確認' : delta > 0 ? '入庫' : '出庫';
        const effective = move.source === 'part-order' ? S.receiptQuantity(move) : delta;
        const purchase = orderFor(move);
        const original = purchase.receipt !== move && purchase.receipt;
        const notes = [move.detachedPart ? '削除済み部品' : row?.retired ? 'アーカイブ' : '',
            move.reason || (['maintenance', 'maintenance-edit'].includes(move.source) ? 'メンテナンス使用' : ''),
            move.source === 'part-order' && move.scheduledDueDate != null ? '予定日 ' + (move.scheduledDueDate || '未定') : '',
            move.memo, original?.memo && '元の入荷メモ ' + original.memo,
            move.source === 'part-order' && move.correctedQuantity != null ? '訂正前 ' + move.quantity + move.unit : '',
            move.source === 'part-order' && move.noteCorrections?.length ? '受取・メモ訂正あり' : '',
            move.source === 'part-order' && move.dateCorrections?.length ? '入荷日訂正あり' : ''].filter(Boolean).join('　');
        return { row, move, type, day, notes, unit, worker, delta, ...purchase, effective: S.inventoryNumber(effective, true) };
    }

    function ledgerLineReader(app, index) {
        const records = new Map();
        for (const record of store.activeData.history || []) {
            const id = String(record.id);
            records.set(id, records.has(id) ? null : record);
        }
        const workerFor = move => {
            const report = records.get(String(move.sourceId));
            return report && S.isHistoryUsageMovement(report, move) ? app.splitWorkerText(report.workers).join('、') : '';
        };
        const orderFor = movementOrders(app);
        return move => movementLine(move, index, workerFor, orderFor);
    }

    function ledgerEntries(app, index) {
        return (store.activeData.partStockMovements || []).filter(move => S.stockConditionOf(move) === index.stockCondition)
            .map(ledgerLineReader(app, index))
            .reverse().sort((a, b) => b.day.localeCompare(a.day));
    }

    // Use the ledger's own receipt, correction and report matching rules. A search
    // needs card aliases and shelf labels, but no stock forecast or running totals.
    P.inventorySearchLines = function* (include) {
        const moves = store.activeData.partStockMovements || [];
        if (!moves.length) return;
        const retired = store.getRetiredPartFilter();
        const rows = (store.activeData.partsMaster || []).map(master => ({
            master, shelf: String(master.shelf ?? '').trim(), unit: master.unit || '個', retired: retired(master.name, master.model)
        }));
        const { lookup } = S.indexPartCards(rows, row => row.master);
        const readLine = ledgerLineReader(this, { find: move => move.detachedPart ? null : lookup(move.partName, move.partModel) });
        const seen = new Map();
        for (const move of moves) {
            const condition = S.stockConditionOf(move);
            const day = S.partStockMovementDay(move);
            // Some older imports have missing or reused IDs. Count before filtering
            // so a different date range always opens and marks the same record.
            const id = JSON.stringify([condition, move.id || [move.occurredAt, day, move.sourceId, move.partName, move.partModel]]);
            const occurrence = seen.get(id) || 0;
            seen.set(id, occurrence + 1);
            if (!include(move, day)) continue;
            const line = readLine(move);
            const quantity = line.effective == null ? '数量要確認' : difference(line.effective, line.unit);
            yield { ...line, condition, quantity, key: id + ':' + occurrence };
        }
    };

    function exportLedger(app, list) {
        const rows = [['日付', '移動区分', '部品名', '型番', '管理単位', '実入庫', '実出庫', '記録時増減', '変更前', '変更後', '担当者', '内容', '注文番号', '在庫区分']];
        const widths = [16, 16, 28, 24, 13, 12, 12, 16, 14, 14, 18, 45, 22, 12];
        const purchases = list.some(line => line.orderNo);
        if (purchases) {
            rows[0].push('発注者', '発注時の仕入先');
            widths.push(20, 30);
        }
        const slipDetails = purchases && list.some(({ order, receipt }) => order?.contact || receipt?.memo || receipt?.scheduledDueDate != null);
        if (slipDetails) {
            rows[0].push('窓口（発注時）', '入荷時の予定日', '入荷メモ');
            widths.push(24, 19, 38);
        }
        const numbered = list.some(line => line.order?.systemOrderNumber);
        if (numbered) { rows[0].push('システム発注番号'); widths.push(26); }
        for (const { move: m, type, day, notes, unit, worker, delta, effective, orderNo, order, receipt } of list) {
            rows.push([day, type, m.partName, m.partModel || '', unit, type === '入庫' ? effective : '',
                type === '出庫' && effective != null ? Math.abs(effective) : '', delta ?? '', m.before ?? '', m.after ?? '', worker, notes,
                orderNo || '', conditions[S.stockConditionOf(m)]]);
            if (purchases) rows[rows.length - 1].push(order?.orderedBy || '', order?.supplier || '');
            if (slipDetails) rows[rows.length - 1].push(order?.contact || '',
                receipt?.scheduledDueDate == null ? '' : receipt.scheduledDueDate || '未定', receipt?.memo || '');
            if (numbered) rows.at(-1).push(order?.systemOrderNumber || '');
        }
        return app.exportPartsSheet(list[0].move.stockCondition === 'used' ? '中古入出庫履歴' : '入出庫履歴',
            rows, widths);
    }

    function exportInventory(app, list, counting, draft, departmentId, matchingOrders) {
        const used = list[0].stockCondition === 'used';
        const filtered = !counting && !used && matchingOrders.size > 0;
        const rows = counting ? [['棚番', '部品名', '型番', '管理単位', '帳簿在庫', '実棚数', '未入荷数', '使用箇所', '部署', '出力日', '在庫区分', '棚卸照合']]
            : used ? [['棚番', '部品名', '型番', '管理単位', '中古在庫', '未使用在庫', '状態', '仕入先', 'メーカー', '使用箇所', '中古最終棚卸日', '備考']]
            : [['棚番', '部品名', '型番', '管理単位', '未使用在庫', '下限数', '補充目標', '未入荷数', '入荷後見込', '追加必要数',
                '状態', '単価', '在庫金額', '仕入先', 'メーカー', '使用箇所', '最終棚卸日', '備考', '中古在庫',
                ...(filtered ? ['該当分の未入荷数', '該当分の入荷予定・注文番号・発注者・仕入先'] : []), '入庫予定内訳']];
        const date = S.toLocalDateString();
        for (const row of list) {
            const { master, shelf, name, model, stock, unit, incoming } = row;
            const cells = [shelf, name, model, unit, stock ?? '要確認'];
            if (counting) {
                const input = draft.get(row.key);
                if (input && (input.actual == null || input.revision !== row.revision)) throw Error(title(row) + 'の入力と在庫を確認してください。');
                cells.push(input?.actual ?? '', incoming, master.useLocation || '', department(departmentId), date, conditions[row.stockCondition], row.revision);
            } else if (used) {
                cells.push(row.unusedStock ?? '要確認', stateText(row), master.supplier || '', master.manufacturer || '',
                    master.useLocation || '', row.countedOn || '', master.remarks || '');
            } else {
                const matched = matchingOrders.get(row);
                cells.push(Number(master.minStock || 0), S.partReorderTarget(master) || '', incoming,
                    stock == null ? '' : S.addStockQuantities(stock, incoming), row.required, stateText(matched?.summary || row),
                    row.price ?? '', stockValue(row) ?? '', master.supplier || '', master.manufacturer || '',
                    master.useLocation || '', row.countedOn || '', master.remarks || '', row.usedStock ?? '要確認');
                if (filtered) {
                    const lines = [];
                    if (matched) {
                        for (const [order, plan] of matched.plans) {
                            const info = orderIdentity(app, order);
                            for (const d of plan) lines.push((d.dueDate || '未定') + ' ' + amount(d.quantity, order.unit) + '　' + info);
                            if (!plan.length) lines.push('予定要確認　' + info);
                        }
                    }
                    cells.push(matched ? matched.quantity ?? '要確認' : '', lines.join(' ／ '));
                }
                // Keep the complete delivery breakdown in the last column.
                cells.push(row.arrivals.map(d => (d.dueDate || '未定') + ' ' + amount(d.quantity, unit)).join(' ／ '));
            }
            rows.push(cells);
        }
        return app.exportPartsSheet((used ? '中古' : '') + (counting ? '棚卸表' : '在庫一覧'), rows, counting
            ? [16, 28, 24, 13, 14, 15, 13, 26, 22, 16, 12, 0] : used ? [16, 28, 24, 13, 14, 14, 16, 28, 24, 26, 19, 36]
                : [16, 28, 24, 13, 14, 13, 13, 13, 16, 15, 19, 14, 16, 28, 24, 26, 16, 36, 14, ...(filtered ? [20, 60] : []), 48]);
    }

    // A count workbook may be sorted. Identify each physical card independently of row order.
    P.readPartStocktake = async function (file, departmentId, draft, stockCondition = 'unused') {
        const { workbookSheets } = await this.parseHistoryImportWorkbook(await file.arrayBuffer());
        if (departmentId !== store.data.currentDepartmentId) throw changedDepartment();
        const sheets = workbookSheets.filter(sheet => sheet.rows[0]?.includes('棚卸照合'));
        if (sheets.length !== 1) throw Error('この画面から出力した棚卸表を選んでください。');
        const [header, ...data] = sheets[0].rows;
        const column = name => {
            const pos = header.indexOf(name);
            if (pos < 0 || header.lastIndexOf(name) !== pos) throw Error('棚卸表の「' + name + '」列を確認してください。');
            return pos;
        };
        const [name, model, shelf, unit, book, actual, incoming, dept, revision] =
            ['部品名', '型番', '棚番', '管理単位', '帳簿在庫', '実棚数', '未入荷数', '部署', '棚卸照合'].map(column);
        const deptName = department(departmentId);
        const condition = header.includes('在庫区分') ? column('在庫区分') : -1;
        const index = store.getPartInventory(stockCondition), result = new Map();
        for (const cells of data) {
            const raw = String(cells[actual] ?? '').trim();
            if (!raw) continue;
            const where = cells.sourceRow + '行目　' + (cells[name] || '部品名なし') + '　';
            if ((condition < 0 ? '未使用' : cells[condition]) !== conditions[stockCondition]) {
                throw Error(where + '在庫区分が異なります。' + conditions[stockCondition] + 'の棚卸表を選んでください。');
            }
            const key = JSON.stringify([cells[name], cells[model] || '']);
            const row = index.exact.get(key);
            if (!row || row.duplicate || row.retired || row.stock == null || row.revision !== cells[revision] || row.unit !== cells[unit]
                || row.shelf !== (cells[shelf] || '') || row.stock !== S.inventoryNumber(cells[book], true)
                || row.incoming !== S.inventoryNumber(cells[incoming]) || deptName !== cells[dept]) {
                throw Error(where + '部署、棚番、在庫または未入荷数が一致しません。最新の棚卸表を出力してください。');
            }
            const value = S.inventoryNumber(raw);
            if (value == null) throw Error(where + '実棚数は0以上の数値で入力してください。');
            if (result.has(key)) throw Error(where + '同じ部品が重複しています。');
            const existing = draft.get(key);
            if (existing && (existing.actual !== value || existing.revision !== row.revision)) {
                throw Error(where + '入力中の数と異なります。画面の入力を確認してください。');
            }
            result.set(key, { ...ref(row), actual: value, row, raw });
        }
        if (!result.size) throw Error('実棚数の入力がありません。空欄は取り込みません。');
        return result;
    };

    function countKeys(database, id, name, condition) {
        return {
            key: 'maintenance-stocktake-v2:' + JSON.stringify([database.DB_NAME, id, condition]),
            legacy: 'maintenance-stocktake-v1:' + JSON.stringify([database.DB_NAME, id, name]) + (condition === 'used' ? ':used' : '')
        };
    }

    function portableCount(item, departments, seen) {
        const fail = () => { throw Error('棚卸の一時保存データの部署・在庫区分・明細を確認してください。'); };
        if (!item || !departments.has(item.department) || !['unused','used'].includes(item.condition)
            || !Array.isArray(item.entries) || !item.entries.length || !Number.isSafeInteger(item.at)
            || !Number.isFinite(new Date(item.at).getTime())) fail();
        const {department, condition, at} = item;
        const group = JSON.stringify([department,condition]);
        if (seen.has(group)) fail();
        seen.add(group);
        const keys = new Set();
        const entries = item.entries.map(line => {
            if (!Array.isArray(line) || line.length !== 3 || !line.every(v => typeof v === 'string' && v)) fail();
            const [key, revision, raw] = line;
            let identity, state;
            try { identity = JSON.parse(key); state = JSON.parse(revision); } catch { fail(); }
            // Carry the original revision. Never rebase a count onto the receiving stock.
            if (!Array.isArray(identity) || identity.length !== 2 || typeof identity[0] !== 'string'
                || !identity[0] || key !== JSON.stringify(identity) || keys.has(key)
                || !Array.isArray(state) || state.length !== 8 || state[0] !== department || state[1] !== key
                || (condition === 'used' ? !Array.isArray(state[7]) || state[7][0] !== 'used' : typeof state[7] !== 'string')) fail();
            keys.add(key);
            // Preserve unfinished text including invalid numbers, checking it again in the stocktake form.
            return [key, revision, raw];
        });
        return {department, condition, at, entries};
    }

    P.inspectStocktakeBackup = function (manifest, data) {
        if (manifest?.version !== 1 || !Array.isArray(manifest.drafts) || !Array.isArray(data?.departments)) {
            throw Error('棚卸の一時保存データを読み取れません。');
        }
        const departments = new Set(data.departments.filter(d => d && Object.hasOwn(data.deptData || {}, d.id)).map(d => d.id));
        const seen = new Set();
        return manifest.drafts.map(item => portableCount(item, departments, seen));
    };

    P.collectStocktakeBackup = function (database = store, warnings) {
        const drafts = [];
        for (const {id, name} of database.data.departments || []) {
            if (!Object.hasOwn(database.data.deptData || {}, id)) continue;
            for (const condition of ['unused','used']) {
                const {key, legacy} = countKeys(database, id, name, condition);
                try {
                    let raw = localStorage.getItem(key);
                    if (raw === null) raw = sessionStorage.getItem(legacy);
                    if (raw === null) continue;
                    const {entries,at} = JSON.parse(raw);
                    drafts.push(portableCount({department:id,condition,at,entries}, new Set([id]), new Set()));
                } catch {
                    (warnings ?? (database.lastExportWarnings ??= [])).push(name + '・' + conditions[condition] + 'の棚卸一時保存を読み取れませんでした。');
                }
            }
        }
        return drafts.length ? {version:1, drafts} : null;
    };

    // A draft-only import must fit the current ledger. A full restore still carries
    // the original revisions so stale counts can be reviewed with the restored stock.
    P.planStocktakeDraftImport = function (manifest, database = store) {
        const drafts = this.inspectStocktakeBackup(manifest, database.data);
        const ready = [], details = [];
        let eligible = 0, existing = 0, changed = 0;
        for (const item of drafts) {
            const { department: id, condition, entries } = item;
            const name = database.data.departments.find(d => d.id === id).name;
            const label = name + '・' + (condition === 'used' ? '中古' : '新品');
            const {key, legacy} = countKeys(database, id, name, condition);
            if (localStorage.getItem(key) !== null || sessionStorage.getItem(legacy) !== null) {
                existing += entries.length;
                details.push(label + '　端末の入力を優先（' + entries.length + '件）');
                continue;
            }
            // Build a read-only per-department view without switching the user's active department.
            const scoped = Object.create(S.prototype);
            scoped.data = { ...database.data, currentDepartmentId: id };
            const index = scoped.getPartInventory(condition);
            const matches = entries.filter(([key, revision]) => {
                const row = index.exact.get(key);
                return row && !row.retired && !row.duplicate && row.stock != null && row.revision === revision;
            });
            const skipped = entries.length - matches.length;
            eligible += matches.length;
            changed += skipped;
            if (matches.length) ready.push({ ...item, entries: matches });
            details.push(label + '　復元 ' + matches.length + '件' + (skipped ? '／在庫・登録内容の変更で除外 ' + skipped + '件' : ''));
        }
        return { eligible, existing, changed, details, manifest: { version: 1, drafts: ready } };
    };

    P.restoreStocktakeBackup = function (manifest, database = store) {
        const drafts = this.inspectStocktakeBackup(manifest, database.data);
        const added = [];
        let count = 0, skipped = 0;
        const rollback = () => {
            for (const {key,raw} of added) if (localStorage.getItem(key) === raw) localStorage.removeItem(key);
        };
        try {
            for (const {department:id,condition,entries,at} of drafts) {
                const name = database.data.departments.find(d => d.id === id).name;
                const {key, legacy} = countKeys(database, id, name, condition);
                if (localStorage.getItem(key) !== null || sessionStorage.getItem(legacy) !== null) {
                    skipped += entries.length;
                    continue;
                }
                const raw = JSON.stringify({entries, at});
                localStorage.setItem(key, raw);
                added.push({key,raw});
                if (localStorage.getItem(key) !== raw) throw Error('棚卸の保存内容が変わりました。');
                count += entries.length;
            }
        } catch (error) {
            rollback();
            throw Error('棚卸の途中入力を復元できませんでした。' + error.message);
        }
        return {count, skipped, rollback};
    };

    // An unconfirmed count belongs to a ledger, department and inventory condition.
    // Retain the original stock revision, even after reopening on a different day.
    function stocktakeSession(departmentId, stockCondition) {
        const {key, legacy} = countKeys(store, departmentId, department(departmentId), stockCondition);
        const conflict = '別のタブで棚卸の入力が変更されました。この画面の入力は保存していません。必要なら棚卸表を出力してから閉じ、開き直してください。';
        const failed = '一時保存できません。入力を残すには棚卸表を出力してください。';
        let previous, invalid = false, message = '', pending = false;
        function matches() {
            try {
                if (message === conflict || localStorage.getItem(key) !== (previous ?? null)) {
                    message = conflict;
                    return false;
                }
                return true;
            } catch { message = failed; return false; }
        }
        // localStorage is immediate in this window. A different tab can still be waiting for
        // its storage event. Queue a browser-wide turn for each revision and serialize confirmations.
        function announce() {
            if (navigator.locks?.request) navigator.locks.request(key, () => {}).catch(() => {});
        }
        async function confirmCurrent(save) {
            const assertCurrent = () => {
                if (!matches() && message === conflict) throw Error(conflict);
            };
            const run = async () => {
                // Give outstanding cross-window change notifications a turn before checking the snapshot.
                await new Promise(resolve => setTimeout(resolve, 0));
                assertCurrent();
                return save(assertCurrent);
            };
            return navigator.locks?.request ? navigator.locks.request(key, run) : run();
        }
        function clear() {
            if (!matches()) return false;
            try {
                localStorage.removeItem(key);
                if (localStorage.getItem(key) !== null) throw Error();
                previous = null;
                announce();
                forgetLegacy();
                invalid = pending = false;
                message = '';
                return true;
            } catch { message = '一時保存した入力を消去できませんでした。保存設定を確認してください。'; return false; }
        }
        function forgetLegacy() {
            try { sessionStorage.removeItem(legacy); } catch { /* The older tab may not have session storage. */ }
        }
        function write(draft) {
            pending = true;
            if (invalid || !matches()) return false;
            if (!draft.size) return clear();
            try {
                const entries = [...draft.values()].map(item => [item.key, item.revision, item.raw]);
                const raw = JSON.stringify({ entries, at: Date.now() });
                localStorage.setItem(key, raw);
                if (localStorage.getItem(key) !== raw) throw Error();
                previous = raw;
                announce();
                pending = false;
                message = '';
                forgetLegacy();
                return true;
            } catch { message = failed; return false; }
        }
        function read(draft, index) {
            try { previous = localStorage.getItem(key); }
            catch { message = failed; return; }
            let raw = previous;
            if (raw === null) {
                try { raw = sessionStorage.getItem(legacy); } catch { return; }
            }
            if (raw === null) return;
            try {
                const saved = JSON.parse(raw);
                if (!Array.isArray(saved?.entries) || !saved.entries.length || !Number.isFinite(new Date(saved.at).getTime())) throw Error();
                const restored = new Map();
                for (const [key, revision, raw] of saved.entries) {
                    const identity = JSON.parse(key);
                    if (!Array.isArray(identity) || typeof identity[0] !== 'string' || typeof raw !== 'string'
                        || !raw || typeof revision !== 'string' || restored.has(key)) throw Error();
                    const [name, model] = identity;
                    const row = index.exact.get(key) || { key, name, model };
                    restored.set(key, { key, revision, name, row, raw, actual: S.inventoryNumber(raw) });
                }
                for (const [key, value] of restored) draft.set(key, value);
                if (previous === null) write(draft);
                else forgetLegacy();
                return new Date(saved.at).toLocaleString('ja-JP');
            } catch {
                invalid = true;
                message = '一時保存した棚卸を読み取れません。不要な場合は「入力を消去」で破棄してください。';
            }
        }
        function hasDraft() {
            try { return !!localStorage.getItem(key) || !!sessionStorage.getItem(legacy); } catch { return false; }
        }
        return { clear, write, read, hasDraft, matches, confirmCurrent, key, get message() { return message; },
            get invalid() { return invalid; }, get pending() { return pending; }, get conflict() { return message === conflict; } };
    }

    function reviewChanges({ departmentId, stockCondition, draft, reversal, saved, refreshDraft, session }) {
        if (document.getElementById('part-inventory-review')) return;
        if (departmentId !== store.data.currentDepartmentId) throw changedDepartment();
        const reverting = !!reversal;
        const lines = reverting ? reversal.lines.map(({ move, row }) => ({ row, actual: move.before })) : [...draft.values()];
        if (!lines.length) throw Error('実棚数を入力してください。');
        const index = store.getPartInventory(stockCondition);
        if (!reverting) for (const line of lines) {
            store.checkedInventoryRow(index, line);
            if (line.actual == null) throw Error(title(line.row) + 'の実棚数を確認してください。');
        }
        const changed = lines.filter(({ row, actual }) => row.stock !== actual);
        const pending = !reverting && changed.some(({ row, actual }) => actual > row.stock && row.incoming);
        const heading = reverting ? (reversal.counting ? '棚卸をまとめて取り消す' : '入出庫を取り消す') : '棚卸の確認';
        const { dialog, body, foot, busy, dismiss } = popup('part-inventory-review', heading,
            department(departmentId) + '　' + conditions[stockCondition] + '　' + lines.length + '件中、在庫が変わる部品 ' + changed.length + '件');
        if (reverting) {
            el(body, 'p', '選んだ操作を取り消し、実行前の在庫に戻します。元の記録と取消履歴は残ります。', 'pi-note');
        } else {
            el(body, 'p', '絞り込みで隠れている部品も含め、下記の全件を本日の棚卸として記録します。入出庫数と発注残は変わりません。');
        }
        const entries = el(body, 'div', null, 'pi-review-lines');
        for (const { row, actual } of [...lines].sort((a, b) => Number(a.actual === a.row.stock) - Number(b.actual === b.row.stock) || byShelf(a.row, b.row))) {
            const line = el(entries, 'div');
            const part = el(line, 'div');
            el(part, 'strong', title(row));
            el(part, 'small', (row.shelf || '棚番なし') + (row.incoming ? '　未入荷 ' + amount(row.incoming, row.unit) : ''));
            const balance = el(line, 'div');
            el(balance, 'span', amount(row.stock, row.unit) + ' → ' + amount(actual, row.unit));
            const delta = S.addStockQuantities(actual, -row.stock);
            el(balance, 'small', delta ? difference(delta, row.unit) : '差異なし', delta < 0 ? 'pi-red' : delta > 0 ? 'pi-green' : '');
        }
        if (refreshDraft) dialog.onDismiss = () => { if (draft.size) refreshDraft(); };
        const readStaff = !reverting && staffFields(body);
        let confirm;
        if (pending) {
            const label = el(body, 'label', null, 'pi-note pi-check');
            confirm = el(label, 'input');
            confirm.type = 'checkbox'; confirm.name = 'confirmPending';
            el(label, 'span', '入荷待ちの部品の在庫が増えます。注文分の入荷が含まれていないことを確認しました。');
        }
        button(foot, '戻る', dismiss);
        const submit = button(foot, reverting ? '取消を確定' : lines.length + '件を棚卸登録', () => busy(async () => {
            let message;
            if (reverting) {
                const total = await store.reversePartInventory({ departmentId, id: reversal.id, revision: reversal.revision });
                message = total + '件を取り消しました。';
            } else {
                const apply = assertDraft => store.savePartStocktake({ departmentId, stockCondition, assertDraft,
                    ...readStaff(), confirmPending: !!confirm?.checked, entries: lines.map(({ row, actual }) => ({ ...ref(row), actual })) });
                const outcome = await (session ? session.confirmCurrent(apply) : apply());
                message = '棚卸 ' + outcome.checked + '件を登録し、' + outcome.changed + '件の在庫を更新しました。';
                draft.clear();
                if (session && !session.clear()) message += ' 登録は完了しましたが、一時保存の内容が残っています。開き直す際にご確認ください。';
            }
            dialog.close();
            saved(message);
        }), reverting ? 'pi-danger-btn' : 'pi-primary');
        if (confirm) {
            submit.disabled = true;
            confirm.onchange = () => { submit.disabled = !confirm.checked; };
        }
        dialog.showModal();
    }

    function inventoryTable(parent, columns, label) {
        const table = el(parent, 'table', null, 'pi-table');
        table.setAttribute('aria-label', label);
        const header = el(el(table, 'thead'), 'tr');
        for (const text of columns) el(header, 'th', text).scope = 'col';
        const body = el(table, 'tbody');
        return () => {
            const tr = el(body, 'tr');
            let index = 0;
            return (text = '', className) => {
                const cell = el(tr, 'td', text, className);
                cell.dataset.label = columns[index++];
                return cell;
            };
        };
    }

    function drawLedger(parent, list, openReversal, correctReceipt, selectedMovement) {
        const append = inventoryTable(parent, ['日付・区分', '部品名・型番', '数量', '記録時の在庫', '担当者・内容', '操作'], '入出庫履歴');
        for (const { move, type, day, notes, unit, worker, effective, row, orderNo, order, receipt } of list) {
            const cell = append();
            const date = cell(null, 'pi-first');
            el(date, 'b', day || '日付なし');
            el(date, 'span', type, 'pi-pill ' + (type === '入庫' ? 'good' : type === '出庫' ? 'warn' : ''));
            const name = cell(move.partName, 'pi-title');
            el(name, 'small', move.partModel || '型番なし');
            if (orderNo) {
                el(name, 'small', '注文 ' + orderNo);
                if (order) {
                    if (order.systemOrderNumber) el(name, 'small', 'システム発注番号 ' + order.systemOrderNumber);
                    el(name, 'small', '発注者 ' + (order.orderedBy || '未指定'));
                    const vendor = [order.supplier, order.contact].filter(Boolean).join(' ／ ');
                    if (vendor) el(name, 'small', '発注時 ' + vendor);
                } else el(name, 'small', '元の注文を確認してください', 'pi-red');
            }
            cell(effective == null ? '—' : difference(effective, unit), 'pi-amount' + (move.voidedBy ? ' pi-void' : ''));
            const before = S.inventoryNumber(move.before, true), after = S.inventoryNumber(move.after, true);
            cell((before == null ? '—' : number.format(before)) + ' → ' + (after == null ? '—' : amount(after, unit)), 'pi-change');
            const detail = cell();
            if (worker) el(detail, 'b', move.source === 'part-order' ? '受取 ' + worker : worker);
            el(detail, 'small', notes);
            if (move === selectedMovement && move.id) el(detail, 'small', '履歴番号 ' + move.id, 'pi-movement-id');
            if (receipt === move && Array.isArray(move.noteCorrections) && move.noteCorrections.length) {
                const history = el(detail, 'details', null, 'po-delivery-history');
                el(history, 'summary', '訂正前の受取・メモ（' + move.noteCorrections.length + '件）');
                for (const prior of move.noteCorrections.slice().reverse()) {
                    if (prior) el(history, 'small', new Date(prior.changedAt).toLocaleString('ja-JP')
                        + ' 変更前　受取 ' + (prior.worker || '未指定') + ' ／ ' + (prior.memo || 'メモなし'));
                }
            }
            const action = cell(null, 'pi-action');
            if (receipt === move && effective > 0 && move.id && row && !row.retired && !row.duplicate && row.stock != null) {
                button(action, '入荷訂正', () => correctReceipt(row, move));
            }
            if (['quick-stock', 'stocktake'].includes(move.source) && !move.voidedBy && !move.detachedPart && !row?.retired) {
                if (row?.lastMove === move) button(action, move.source === 'stocktake' ? '棚卸取消' : '取消', () => openReversal(move.id));
                else el(action, 'small', '後続記録あり');
            }
        }
    }

    function orderIdentity(app, order) {
        return [app.partOrderReference(order), order.orderedBy ? '発注者 ' + order.orderedBy : '発注者未指定',
            order.supplier, order.contact && '発注時の担当者 ' + order.contact].filter(Boolean).join('　');
    }

    const unassigned = term => term === '発注者未指定';
    function matchesInventory(row, terms, supplier, app, searchedOrders) {
        if (!terms.some(unassigned) && S.matchPartSearchFields(row, terms, supplier)) return true;
        if (!row.pending.length) return false;
        // Require all order-specific terms on a single order for this card.
        const rest = terms.filter(term => unassigned(term) || !S.matchPartSearchFields(row, [term], supplier));
        const matches = row.pending.filter(order => {
            const text = S.normalizePartText([app.partOrderNumber(order), order.id, order.systemOrderNumber, order.orderedBy, order.supplier, order.contact].join(' '));
            return rest.every(term => unassigned(term) ? !order.orderedBy : text.includes(term));
        });
        if (matches.length) searchedOrders.set(row, matches);
        return matches.length > 0;
    }

    // Counts, ordering and actions must refer to the same order and installment.
    // Keep the card's real stock, total incoming and reorder calculation unchanged.
    function inventoryOrderScope(searchedOrders, state) {
        const today = S.toLocalDateString();
        const days = { ...S.partDeliveryFilters(today), late: d => !!d.dueDate && d.dueDate < today };
        const ordersOf = row => searchedOrders.get(row) || row.pending;
        const checks = { partial: row => ordersOf(row).some(o => o.received > 0) };
        for (const [key, test] of Object.entries(days)) {
            checks[key] = row => row.arrivals.some(day => test(day)
                && (!searchedOrders.has(row) || day.orders.some(order => ordersOf(row).includes(order))));
        }
        const matches = new Map(), first = new Map();
        const prepare = row => {
            if (!row.pending.length || (!searchedOrders.has(row) && !checks[state])) return;
            const selected = new Map();
            for (const order of ordersOf(row)) {
                if (state === 'partial' && !order.received) continue;
                let plan = S.partDeliveryPlan(order);
                if (days[state]) {
                    plan = plan.filter(days[state]);
                    if (!plan.length) continue;
                }
                selected.set(order, plan);
                const day = plan[0]?.dueDate;
                if (day && (!first.has(row) || day < first.get(row))) first.set(row, day);
            }
            let quantity = 0, overdue = false;
            for (const [order, plan] of selected) {
                if (!plan.length || order.unit !== row.unit) quantity = NaN;
                for (const day of plan) {
                    if (!Number.isSafeInteger(day.quantity) || day.quantity <= 0) quantity = NaN;
                    quantity += day.quantity;
                    if (days.late(day)) overdue = true;
                }
            }
            matches.set(row, { plans: selected, quantity: Number.isSafeInteger(quantity) ? quantity : null,
                summary: { ...row, pending: [...selected.keys()], overdue } });
        };
        const next = row => (matches.has(row) ? first.get(row) : row.arrivals[0]?.dueDate) || '9999-12-31';
        const sort = (a, b) => Number(!a.pending.length) - Number(!b.pending.length)
            || next(a).localeCompare(next(b)) || byShelf(a, b);
        return { checks, prepare, matches, sort };
    }

    function drawRows(parent, list, ui) {
        const { app, counting, draft, inputChanged, openPart, quick, order, receive, openPurchase,
            matchingOrders, trace, continueCounting, reviewSuppliers, contacts } = ui;
        const used = list[0].stockCondition === 'used';
        const columns = counting ? ['棚番', '部品名・型番', used ? '中古の帳簿数' : '新品の帳簿数', '実棚数', '差異', '最終棚卸日']
            : used ? ['棚番', '部品名・型番', '中古在庫', '未使用在庫', '状態', '最終棚卸日', '操作']
            : ['棚番', '部品名・型番', '未使用在庫', '未入荷', '発注状況', '在庫金額', '操作'];
        const append = inventoryTable(parent, columns, counting ? '棚卸表' : '在庫一覧');
        const inputs = [];
        for (const row of list) {
            const cell = append(), { master, stock, unit } = row;
            cell(row.shelf || '未設定', 'pi-first pi-shelf');
            const part = cell(null, 'pi-title');
            if (counting || row.duplicate) el(part, 'strong', row.name);
            else button(part, row.name, () => openPart(row), 'pi-link').title = '部品カードを開く';
            const supplier = contacts.link(master);
            const subtitle = reviewSuppliers ? [master.supplier || supplier.contact?.name, supplier.contact?.contact] : [master.useLocation || master.supplier];
            el(part, 'small', [row.model || '型番なし', ...subtitle].filter(Boolean).join(' ／ '));
            if (supplier.mismatch || reviewSuppliers) el(part, 'small', supplier.issue, 'pi-red pi-supplier-issue');
            const current = cell(amount(stock, unit), 'pi-amount' + (row.low || stock < 0 || stock == null ? ' pi-red' : ''));
            const blocked = row.duplicate || stock == null;
            if (counting) {
                if (row.incoming) el(current, 'small', '未入荷 ' + amount(row.incoming, unit));
                const count = cell(null, 'pi-count-cell');
                const delta = cell(null, 'pi-delta');
                cell(row.countedOn || '未実施');
                if (blocked) { el(count, 'small', '登録内容を確認'); continue; }
                const input = el(count, 'input');
                input.type = 'text'; input.inputMode = 'decimal'; input.name = 'actual'; input.autocomplete = 'off';
                input.setAttribute('aria-label', title(row) + (used ? 'の中古' : '') + 'の実棚数（' + unit + '）');
                input.placeholder = '未入力';
                input.value = draft.get(row.key)?.raw ?? '';
                const same = stock < 0 ? null : button(count, '帳簿どおり', event => {
                    if (draft.has(row.key) || input.value.trim() || !input.isConnected) return;
                    input.value = String(stock);
                    input.oninput();
                    if (!event?.detail || !matchMedia('(pointer: coarse)').matches) {
                        input.focus({ preventScroll: true });
                        input.select();
                    }
                }, 'pi-match-stock');
                same?.setAttribute('aria-label', title(row) + 'の' + (used ? '中古' : '新品') + 'を帳簿どおり ' + amount(stock, unit) + ' と入力');
                const display = () => {
                    const item = draft.get(row.key);
                    const error = item && (item.revision !== row.revision ? '在庫変更あり' : item.actual == null ? '数値を確認' : '');
                    const change = item && S.addStockQuantities(item.actual, -stock);
                    if (same) same.disabled = !!item;
                    input.setAttribute('aria-invalid', String(!!error));
                    delta.textContent = error || (!item ? '—' : change ? difference(change, unit) : '一致');
                    delta.className = 'pi-delta ' + (error || change < 0 ? 'pi-red' : item ? 'pi-green' : '');
                    count.parentNode.classList.toggle('pi-filled', !!item);
                };
                input.oninput = () => {
                    const raw = input.value.trim();
                    if (!raw) draft.delete(row.key);
                    else draft.set(row.key, { row, ...ref(row), raw, actual: S.inventoryNumber(raw) });
                    display();
                    inputChanged();
                };
                input.onkeydown = e => {
                    if (e.key !== 'Enter' || e.isComposing) return;
                    e.preventDefault();
                    const next = inputs[inputs.indexOf(input) + 1];
                    if (next) { next.focus(); next.select(); }
                    else { input.blur(); continueCounting(); }
                };
                inputs.push(input);
                display();
                continue;
            }
            if (!used) el(current, 'small', '中古 ' + amount(row.usedStock, unit), 'pi-used-qty');
            if (!used && master.minStock > 0) el(current, 'small', '下限 ' + number.format(master.minStock));
            const matched = matchingOrders.get(row), selected = matched?.plans;
            const pending = cell(used ? amount(row.unusedStock, unit) : matched ? null : row.incoming ? amount(row.incoming, unit) : '—');
            if (row.incoming) {
                pending.classList.add('pi-scheduled');
                const days = row.arrivals;
                const matches = selected ? [...selected.keys()] : row.pending;
                let arrivals = pending;
                if (matched) {
                    el(pending, 'strong', '該当分 ' + amount(matched.quantity, unit), 'pi-matched-qty');
                    // A date can also contain other buyers' quantities. Keep the
                    // complete breakdown separate from the selected deliveries.
                    if (days.length) arrivals = el(pending, 'details', null, 'pi-all-arrivals');
                    el(arrivals, days.length ? 'summary' : 'small', '部品全体の未入荷 ' + amount(row.incoming, unit), 'pi-aggregate');
                }
                for (const { dueDate, quantity, orders } of days) {
                    // A date total may include another buyer's order. Use the individual
                    // receipt controls when that total extends beyond the search results.
                    const allowed = !blocked && !used && orders.every(order => order.id && !order.detachedPart && order.unit === unit
                        && (!selected || selected.get(order)?.some(item => item.dueDate === dueDate)));
                    const signature = allowed && JSON.stringify(orders);
                    const line = allowed ? button(arrivals, '', () => receive(row, dueDate, signature), 'pi-link pi-arrival')
                        : el(arrivals, 'small', null, 'pi-arrival');
                    if (line.tagName === 'BUTTON') {
                        line.title = title(row) + '　' + (dueDate || '納期未定') + '　' + amount(quantity, unit) + ' の入荷処理';
                        line.setAttribute('aria-label', line.title);
                    }
                    if (dueDate) el(line, 'time', dueDate.replaceAll('-', '/')).dateTime = dueDate;
                    else el(line, 'span', '納期未定');
                    if (days.length > 1 || matched) el(line, 'b', amount(quantity, unit));
                }
                if (!days.length) el(pending, 'small', '分納予定を確認', 'pi-red');
                const details = el(pending, 'details', null, 'pi-open-orders');
                details.open = !!selected;
                el(details, 'summary', (selected ? '該当注文 ' + matches.length + ' / ' : '注文内訳 ') + row.pending.length + '件');
                for (const purchase of matches) {
                    const remaining = S.partOrderStatus(purchase).remaining;
                    const label = orderIdentity(app, purchase) + '　注文の残り ' + amount(remaining, purchase.unit);
                    const line = el(details, 'small', label);
                    const plan = selected?.get(purchase) || S.partDeliveryPlan(purchase);
                    for (const { dueDate, quantity } of plan) {
                        const date = el(line, 'span', null, 'pi-due-match');
                        if (dueDate) el(date, 'time', dueDate.replaceAll('-', '/')).dateTime = dueDate;
                        else el(date, 'span', '納期未定');
                        date.append('　' + amount(quantity, purchase.unit));
                    }
                    if (!blocked && !purchase.detachedPart && purchase.id && purchase.unit === unit && plan.length) {
                        const signature = JSON.stringify(purchase);
                        const day = plan.length === 1 ? plan[0].dueDate : undefined;
                        const actions = el(line, 'span', null, 'pi-purchase-actions');
                        for (const [key, text] of [['receive', '入荷処理'], ['reschedule', '予定日変更']]) {
                            button(actions, text, () => openPurchase(key, row, purchase.id, signature, day), 'pi-link')
                                .setAttribute('aria-label', title(row) + '　' + label + ' の' + text);
                        }
                    }
                }
            }
            const status = cell(null, 'pi-stock-state');
            const summary = matched?.summary || row;
            el(status, 'span', stateText(summary), 'pi-pill ' + (summary.overdue || row.stock < 0 || blocked ? 'bad' : row.required ? 'warn' : row.incoming ? 'good' : ''));
            if (predicates.partial(summary)) el(status, 'small', '一部入荷');
            if (row.required && !blocked) {
                el(status, 'small', 'あと ' + amount(row.required, unit));
                button(status, '発注を記録', () => order(row), 'pi-link pi-order');
            }
            if (used) cell(row.countedOn || '未実施');
            else {
                const price = stockValue(row);
                const cost = cell(price == null ? '—' : '¥' + yen.format(price), 'pi-money');
                el(cost, 'small', row.price == null ? '単価なし' : '単価 ¥' + number.format(row.price));
            }
            const actions = cell(null, 'pi-action');
            if (!blocked) button(actions, '入出庫', () => quick(row), 'pi-quiet');
            button(actions, '履歴', () => trace(row));
        }
    }

    P.openPartInventory = function (initial, stockCondition = 'unused', selectedMovement = null) {
        if (document.getElementById('part-inventory')) return;
        const app = this, departmentId = store.data.currentDepartmentId;
        let searchPreview = !!selectedMovement;
        const { dialog, body, foot, notify, busy, dismiss } = popup('part-inventory', '在庫一覧・棚卸', department(departmentId));
        const draft = new Map(), size = 50;
        const sessionFor = condition => store.recoveryFile ? null : stocktakeSession(departmentId, condition);
        let session = sessionFor(stockCondition);
        const tabs = { list: '在庫一覧', count: '棚卸', log: '入出庫履歴' };
        let view = Object.hasOwn(tabs, initial) ? initial : 'list';
        let index, contacts, movements, snapshot, asOf, matchingOrders, selected = '', visible = [], page = 0, changed = false;
        const assertCurrent = () => {
            if (departmentId !== store.data.currentDepartmentId) throw changedDepartment();
        };
        const reload = () => {
            assertCurrent();
            asOf = S.toLocalDateString();
            index = store.getPartInventory(stockCondition);
            snapshot = app.partInventorySnapshot();
            contacts = this.getPartSupplierIndex();
            movements = null;
        };
        reload();
        let restoredAt = session?.read(draft, index);
        if (!initial && !restoredAt && stockCondition === 'unused') {
            const usedSession = sessionFor('used');
            const usedIndex = usedSession?.hasDraft() && store.getPartInventory('used');
            if (usedIndex && (restoredAt = usedSession.read(draft, usedIndex))) {
                stockCondition = 'used'; session = usedSession; index = usedIndex;
            }
        }
        if (restoredAt && !initial) view = 'count';
        const bar = el(body, 'div', null, 'pi-toolbar');
        const tablist = el(bar, 'div', null, 'pi-segment');
        tablist.setAttribute('role', 'group');
        tablist.setAttribute('aria-label', '作業を選択');
        const buttons = {};
        for (const [key, label] of Object.entries(tabs)) {
            buttons[key] = button(tablist, label, () => switchView(key));
            buttons[key].dataset.inventoryView = key;
        }
        const conditionBar = el(bar, 'div', null, 'pi-segment pi-conditions');
        conditionBar.setAttribute('role', 'group');
        conditionBar.setAttribute('aria-label', '在庫区分');
        for (const [key, label] of Object.entries(conditions)) {
            const choice = button(conditionBar, label, () => changeCondition(key));
            choice.dataset.stockCondition = key;
        }
        function changeCondition(next) {
            if (stockCondition === next) return;
            if (departmentId !== store.data.currentDepartmentId) return notify(changedDepartment().message, true);
            if ((draft.size || session?.pending) && !session?.write(draft)) {
                notify(session?.message || '棚卸の入力を一時保存できません。登録または入力を消去してから切り替えてください。', true);
                return;
            }
            const paused = draft.size ? conditions[stockCondition] + 'の棚卸入力を一時保存しました。' : '';
            draft.clear();
            stockCondition = next;
            selectedMovement = null;
            session = sessionFor(next);
            reload();
            restoredAt = session?.read(draft, index);
            if (status.selectedOptions[0]?.dataset.unused) status.value = 'all';
            if (sort.value === 'value' || sort.value === 'arrival') sort.value = 'shelf';
            syncShelves();
            filter();
            notify(paused + (restoredAt ? conditions[next] + 'の実棚数 ' + draft.size + '件を復元しました。' : ''));
        }
        const excel = el(bar, 'div', null, 'pi-excel');
        const exportButton = button(excel, 'Excel出力', () => busy(async () => {
            assertCurrent();
            if (!visible.length) throw Error('出力する部品がありません。');
            if (snapshot !== app.partInventorySnapshot()
                || (view === 'log' && JSON.stringify(movements.map(m => m.worker)) !== JSON.stringify(ledgerEntries(app, index).map(m => m.worker)))) {
                refreshDraft();
                throw Error('在庫・注文・登録情報が変わりました。最新の一覧を確認してから再度出力してください。');
            }
            if (view === 'log') await exportLedger(this, visible);
            else await exportInventory(this, visible, view === 'count', draft, departmentId, matchingOrders);
            notify('表示条件に一致する' + visible.length + '件を出力しました。');
        }));
        const file = el(excel, 'input');
        file.type = 'file'; file.accept = '.xlsx'; file.hidden = true;
        file.id = 'pi-stocktake-file';
        const importButton = button(excel, '実棚数取込', () => file.click());
        const pause = button(excel, '一時保存', () => {
            if (!draft.size) return;
            if (!session?.write(draft)) {
                notify(session.message, true);
                return;
            }
            dialog.close();
            this.showToast(conditions[stockCondition] + 'の棚卸を一時保存しました。同じブラウザーでこの区分を開くと再開できます。', 'success');
        }, 'pi-quiet');
        pause.title = '棚卸をこのブラウザーに一時保存して閉じる';
        file.onchange = () => {
            const [selectedFile] = file.files;
            if (!selectedFile) return;
            file.value = '';
            return busy(async () => {
                assertCurrent();
                const values = await this.readPartStocktake(selectedFile, departmentId, draft, stockCondition);
                reload();
                syncShelves();
                for (const [key, value] of values) draft.set(key, value);
                session?.write(draft);
                resetFilters();
                notify('実棚数 ' + values.size + '件を読み込みました。内容を確認して棚卸を確定してください。');
            });
        };
        const draftWarning = el(body, 'p', '', 'pi-note pi-red');
        draftWarning.setAttribute('role', 'alert');
        const guide = el(body, 'p', null, 'pi-guide');
        const filters = el(body, 'div', null, 'pi-filters');
        const search = field(filters, '検索', 'query', 'search');
        search.placeholder = '部品名・型番・棚番・業者名';
        let shelves = [];
        const shelf = select(filters, '棚番', 'shelf', [['', 'すべての棚']]);
        function syncShelves() {
            const previous = shelf.value === '' ? null : shelves[Number(shelf.value)];
            shelves = [...new Set(index.rows.map(r => r.shelf))].sort(compare);
            shelf.options.length = 1;
            shelves.forEach((s, i) => shelf.add(new Option(s || '棚番なし', String(i))));
            shelf.selectedIndex = shelves.indexOf(previous) + 1;
        }
        syncShelves();
        const stateLabels = { ...labels, dueToday: '本日入庫予定', dueWeek: '今後7日（本日含む）', undated: '納期未定', supplierCheck: '仕入先・連絡先要確認' };
        const status = select(filters, '状態', 'state', Object.entries(stateLabels), 'all');
        for (const option of status.options) {
            if (['need', 'waiting', 'partial', 'short', 'late', 'unpriced', 'dueToday', 'dueWeek', 'undated'].includes(option.value)) option.dataset.unused = 'true';
        }
        const sort = select(filters, '並び順', 'sort', [['shelf', '棚番順'], ['part', '部品名順'], ['supplier', '仕入先順'],
            ['arrival', '入荷予定日の早い順'], ['value', '在庫金額の高い順'], ['count', '棚卸の古い順']], 'shelf');
        const type = select(filters, '区分', 'movementType', [['', 'すべての区分'], ['入庫', '入庫'], ['出庫', '出庫'],
            ['purchase', '発注分（入荷・訂正）'], ['棚卸', '棚卸'], ['移動', '移動'], ['adjustment', '訂正・取消・調整']]);
        const from = field(filters, '開始日', 'from', 'date');
        const to = field(filters, '終了日', 'to', 'date');
        const today = button(filters, '本日', () => {
            from.value = to.value = S.toLocalDateString();
            filter();
        });
        button(filters, '条件クリア', () => resetFilters(), 'pi-clear');
        const summary = el(body, 'div', null, 'pi-summary');
        summary.setAttribute('role', 'status');
        const viewport = el(body, 'div', null, 'pi-viewport');
        viewport.tabIndex = 0;
        const paging = el(foot, 'div', null, 'pi-pages');
        const left = button(paging, '前へ', () => { page--; display(); });
        const counter = el(paging, 'span');
        const right = button(paging, '次へ', () => { page++; display(); });
        const countTools = el(foot, 'div', null, 'pi-count-tools');
        const countProgress = el(null, 'span', '', 'pi-count-progress');
        const countStatus = el(countTools, 'span');
        countStatus.setAttribute('aria-live', 'polite');
        const locate = button(countTools, '次の未入力', () => {
            const problem = [...draft.values()].find(needsCheck);
            if (problem) {
                const row = index.exact.get(problem.key);
                if (!row || row.retired || row.duplicate || row.stock == null) {
                    if (window.confirm(title(problem.row) + 'は現在の一覧にありません。この部品の入力だけを破棄しますか？')) {
                        draft.delete(problem.key);
                        session?.write(draft);
                        display();
                    }
                    return;
                }
                if (!visible.includes(row)) resetFilters();
                focusEntry(visible.indexOf(row));
                notify(title(row) + 'の帳簿在庫を確認して、実棚数を再入力してください。', true);
                return;
            }
            const offset = page * size;
            let pos = visible.findIndex((row, i) => i >= offset && isBlank(row));
            if (pos < 0) pos = visible.findIndex(isBlank);
            if (pos >= 0) focusEntry(pos);
        }, 'pi-quiet');
        const clear = button(countTools, '入力を消去', () => {
            if (!window.confirm('絞り込みで隠れている部品を含め、実棚数の入力をすべて消去しますか？')) return;
            if (session && !session.clear()) return notify(session.message, true);
            draft.clear(); notify(); display();
        });
        const review = button(countTools, '差異を確認', () => {
            if (session && !session.matches() && session.conflict) return notify(session.message, true);
            try { reviewChanges({ departmentId, stockCondition, draft, saved, refreshDraft, session }); }
            catch (err) { refreshDraft(); notify(err.message, true); }
        }, 'pi-primary');
        const draftNotice = button(foot, '', () => switchView('count'), 'pi-quiet');

        const refreshDraft = () => {
            if (!dialog.open || departmentId !== store.data.currentDepartmentId) return;
            reload();
            syncShelves();
            display();
        };
        const saved = message => {
            changed = true;
            refreshDraft();
            notify(message);
        };
        const undo = id => {
            try {
                assertCurrent();
                const reversal = { id, ...store.getInventoryReversal(id) };
                reviewChanges({ departmentId, stockCondition, reversal, saved });
            } catch (err) { notify(err.message, true); }
        };
        const trace = row => {
            selected = row.key;
            type.value = from.value = to.value = '';
            ledgerSearch = '';
            switchView('log');
        };
        const openPart = row => {
            if (departmentId !== store.data.currentDepartmentId) return notify(changedDepartment().message, true);
            dismiss();
            if (!dialog.open) this.openPartMasterModal(row.name, row.model);
        };
        const correctReceipt = (row, move) => {
            try {
                assertCurrent();
                const latest = store.checkedInventoryRow(store.getPartInventory(), row);
                const order = store.activeData.partOrders?.find(o => o.id === move.sourceId && !o.detachedPart);
                if (!order || order.name !== row.name || (order.model || '') !== row.model) throw Error('元の注文が見つかりません。');
                this.openPartOrderDialog(latest.master, 'correct', order, departmentId, '', { saved, notify, receiptId: move.id });
            } catch (err) { refreshDraft(); notify(err.message, true); }
        };
        const order = row => {
            try {
                assertCurrent();
                const latest = store.checkedInventoryRow(store.getPartInventory(), row);
                this.openPartOrderDialog(latest.master, 'place', null, departmentId, '', { saved, notify });
            } catch (err) { refreshDraft(); notify(err.message, true); }
        };
        const openPurchase = (action, row, id, signature, deliveryDate) => {
            try {
                assertCurrent();
                const latest = store.checkedInventoryRow(store.getPartInventory(), row);
                const order = latest.pending.find(o => o.id === id);
                if (!order || JSON.stringify(order) !== signature
                    || store.activeData.partOrders.filter(o => o.id === id).length !== 1) {
                    throw Error('注文の内容または番号を確認してください。最新の一覧から選び直してください。');
                }
                this.openPartOrderDialog(latest.master, action, order, departmentId, '', { saved, notify, deliveryDate });
            } catch (error) { refreshDraft(); notify(error.message, true); }
        };
        const receive = (row, day, signature) => {
            try {
                assertCurrent();
                const latest = store.checkedInventoryRow(store.getPartInventory(), row);
                const arrival = latest.arrivals.find(item => item.dueDate === day);
                const ids = new Set(arrival?.orders.map(o => o.id));
                if (!arrival || JSON.stringify(arrival.orders) !== signature || ids.size !== arrival.orders.length
                    || store.activeData.partOrders.filter(o => ids.has(o.id)).length !== ids.size) {
                    throw Error('入荷予定または注文番号が変更されました。最新の一覧で選び直してください。');
                }
                this.openPartArrival(latest.master, day, arrival.orders.map(order => ({ ...order })), departmentId, { saved, notify });
            } catch (err) { refreshDraft(); notify(err.message, true); }
        };
        const quick = row => this.openPartStockEntry(row.master, { departmentId, stockCondition, saved });
        const isBlank = row => !row.duplicate && row.stock != null && !draft.has(row.key);
        const needsCheck = item => {
            const row = index.exact.get(item.key);
            return item.actual == null || item.revision !== row?.revision || row?.duplicate;
        };
        function focusEntry(position) {
            const targetPage = Math.floor(position / size);
            if (targetPage !== page) { page = targetPage; display(); }
            const input = viewport.querySelectorAll('tbody tr')[position % size]?.querySelector('[name="actual"]');
            if (input) { input.focus(); input.select(); input.scrollIntoView({ block: 'center' }); }
        }
        function continueCounting() {
            const start = (page + 1) * size;
            const next = visible.findIndex((r, i) => i >= start && !r.duplicate && r.stock != null);
            if (next >= 0) focusEntry(next);
        }
        function reportDraft() {
            const items = [...draft.values()];
            draftWarning.hidden = !session?.message;
            draftWarning.textContent = session?.message || '';
            const bad = items.filter(needsCheck).length;
            locate.textContent = bad ? '要確認へ' : '次の未入力';
            if (view === 'count') {
                let total = 0, blanks = 0, issues = 0;
                for (const row of visible) {
                    if (row.duplicate || row.stock == null) continue;
                    total++;
                    const item = draft.get(row.key);
                    if (!item) blanks++;
                    else if (needsCheck(item)) issues++;
                }
                const checked = total - blanks - issues;
                countProgress.textContent = '表示対象の入力 ' + checked + ' / ' + total + '件　未入力 ' + blanks + '件'
                    + (issues ? '　要確認 ' + issues + '件' : '');
                countProgress.classList.toggle('pi-complete', total > 0 && checked === total);
                locate.disabled = !bad && !blanks;
            }
            const differences = items.filter(item => item.actual != null && item.row.stock !== item.actual).length;
            const shown = items.length && view === 'count' ? new Set(visible.map(row => row.key)) : null;
            const other = shown ? items.filter(item => !shown.has(item.key)).length : 0;
            countStatus.textContent = '入力 ' + items.length + '件 ／ 差異 ' + differences + '件'
                + (bad ? ' ／ 要確認 ' + bad + '件' : '') + (other ? '（対象外に入力 ' + other + '件）' : '');
            review.disabled = !items.length || !!bad || !!session?.conflict || !!session?.invalid;
            pause.disabled = !items.length;
            clear.disabled = !items.length && !session?.invalid && !session?.message;
            draftNotice.hidden = !items.length || view === 'count';
            draftNotice.textContent = '棚卸入力中 ' + items.length + '件に戻る';
        }
        function resetFilters() {
            search.value = '';
            if (view === 'log') {
                selectedMovement = null;
                selected = type.value = from.value = to.value = '';
            } else {
                shelf.value = '';
                status.value = 'all';
                sort.value = 'shelf';
            }
            filter();
        }
        function filter() {
            page = 0;
            notify();
            display();
        }
        for (const input of [shelf, status, type, sort, from, to]) input.onchange = filter;
        search.oninput = filter;
        let stockSearch = '', ledgerSearch = '', stockPosition;
        function switchView(key) {
            const returning = view === 'log' && key !== 'log' && stockPosition?.condition === stockCondition;
            if (view === 'log') ledgerSearch = search.value;
            else {
                stockSearch = search.value;
                if (key === 'log') stockPosition = { condition: stockCondition, page, top: viewport.scrollTop, bodyTop: body.scrollTop };
            }
            search.value = key === 'log' ? ledgerSearch : stockSearch;
            if (key !== 'log') {
                selected = '';
                selectedMovement = null;
                searchPreview = false;
            }
            view = key;
            if (!returning) return filter();
            page = stockPosition.page;
            notify();
            display();
            viewport.scrollTop = stockPosition.top;
            body.scrollTop = stockPosition.bodyTop;
        }
        function display() {
            const ledger = view === 'log', counting = view === 'count';
            if (asOf !== S.toLocalDateString() && departmentId === store.data.currentDepartmentId) {
                reload();
                syncShelves();
                notify('日付が変わったため、入荷予定と棚卸の状態を更新しました。');
            }
            const used = stockCondition === 'used';
            dialog.dataset.condition = stockCondition;
            for (const choice of conditionBar.children) {
                const value = choice.dataset.stockCondition;
                const current = value === stockCondition;
                choice.setAttribute('aria-pressed', String(current));
                choice.textContent = conditions[value] + (!current && sessionFor(value)?.hasDraft() ? '（一時保存あり）' : '');
            }
            for (const option of status.options) option.hidden = used && !!option.dataset.unused;
            for (const option of sort.options) option.hidden = used && ['value', 'arrival'].includes(option.value);
            for (const [key, tab] of Object.entries(buttons)) tab.setAttribute('aria-pressed', String(key === view));
            for (const item of [shelf, status, sort]) item.parentNode.hidden = ledger;
            for (const item of [type, from, to]) item.parentNode.hidden = !ledger;
            today.hidden = !ledger;
            importButton.hidden = countTools.hidden = !counting;
            pause.hidden = !counting || !session;
            exportButton.textContent = counting ? '棚卸表出力' : 'Excel出力';
            guide.textContent = counting
                ? (used ? '中古' : '新品（未使用）') + 'だけを数え、実際の合計を入力。同じなら「帳簿どおり」。空欄は変更なし、0 は在庫なしです。Enter で次へ。'
                    + (session ? '入力は自動で一時保存。「一時保存」で閉じると、翌日も同じブラウザーで再開できます。別のPCへは全部署の完全バックアップで引き継げます。' : '')
                : ledger ? '日付や部品名で絞り込み、在庫の増減とその理由を確認できます。'
                    : '「入出庫」で増減を記録します。棚の実数に合わせるときは「棚卸」を選びます。';
            search.placeholder = ledger ? '部品名・注文番号・システム発注番号・発注者・受取・仕入先・窓口・メモ'
                : used ? '部品名・型番・棚番・業者名' : '部品名・型番・棚番・業者名・注文番号・システム発注番号・発注者・発注者未指定';
            const terms = S.normalizePartText(search.value).split(/\s+/).filter(Boolean);
            const searchedOrders = new Map();
            const match = row => !terms.length || matchesInventory(row, terms, contacts.link(row.master).search, app, searchedOrders);
            const scope = inventoryOrderScope(searchedOrders, status.value);
            matchingOrders = scope.matches;
            summary.replaceChildren();
            el(summary, 'b', conditions[stockCondition], 'pi-condition-tag');
            if (ledger) {
                movements ??= ledgerEntries(app, index);
                if (selectedMovement) {
                    const chip = button(summary, '全体検索で選んだ履歴 ×', () => { selectedMovement = null; filter(); }, 'pi-quiet');
                    chip.title = '1件の絞り込みを解除して他の入出庫履歴も表示';
                }
                if (selected) {
                    const row = index.exact.get(selected);
                    const label = row ? title(row) : '登録変更あり';
                    button(summary, label + ' ×', () => { selected = ''; filter(); }, 'pi-quiet').title = 'この部品の絞り込みを解除';
                }
                visible = movements.filter(({ day, type: kind, move, notes, worker, row, orderNo, order }) => {
                    if (selectedMovement && move !== selectedMovement) return false;
                    if (selected && row?.key !== selected) return false;
                    if ((from.value && day < from.value) || (to.value && day > to.value)) return false;
                    if (type.value === 'purchase') {
                        if (!orderNo) return false;
                    } else if (type.value && (type.value === 'adjustment' ? ['入庫', '出庫', '棚卸', '移動'].includes(kind) : kind !== type.value)) return false;
                    if (!terms.length) return true;
                    const text = S.normalizePartText([move.partName, move.partModel, row?.shelf, worker, move.id, move.sourceId, notes,
                        orderNo, order?.systemOrderNumber, order?.orderedBy, order?.supplier, order?.contact].join(' '));
                    return terms.every(term => text.includes(term)
                        || (order?.supplier && S.partCompanyKey(order.supplier).includes(S.partCompanyKey(term))));
                });
                el(summary, 'strong', visible.length + '件');
                const groups = new Map();
                for (const { type: kind, unit, effective } of visible) {
                    if (!['入庫', '出庫'].includes(kind) || effective == null) continue;
                    if (!groups.has(unit)) groups.set(unit, { 入庫: 0, 出庫: 0 });
                    const group = groups.get(unit);
                    group[kind] = S.addStockQuantities(group[kind], Math.abs(effective));
                }
                for (const [unit, group] of groups) el(summary, 'span', '入庫 ' + amount(group.入庫, unit) + ' ／ 出庫 ' + amount(group.出庫, unit));
                if (from.value && to.value && from.value > to.value) el(summary, 'b', '開始日と終了日を確認してください。', 'pi-red');
            } else {
                const scoped = index.rows.filter(row => (!shelf.value || row.shelf === shelves[Number(shelf.value)]) && match(row));
                const checks = { ...predicates, ...scope.checks, supplierCheck: row => !!contacts.link(row.master).issue };
                visible = scoped.filter(checks[status.value]);
                visible.forEach(scope.prepare);
                visible.sort(sort.value === 'arrival' ? scope.sort : sorts[sort.value]);
                for (const option of status.options) {
                    option.textContent = stateLabels[option.value] + ' ' + scoped.filter(checks[option.value]).length + '件';
                }
                el(summary, 'strong', visible.length + '件 ／ 全' + index.rows.length + '件');
                if (counting && visible.length) summary.append(countProgress);
                if (!counting && used) el(summary, 'span', '中古あり ' + visible.filter(predicates.used).length + '件 ／ 使用時の費用は0円・発注対象外');
                if (!counting && !used) {
                    if (matchingOrders.size) {
                        const totals = new Map();
                        for (const [row, match] of matchingOrders) {
                            const prior = totals.get(row.unit) || 0n;
                            totals.set(row.unit, match.quantity == null || totals.get(row.unit) === null ? null : prior + BigInt(match.quantity));
                        }
                        const quantities = [...totals].map(([unit, n]) => n == null ? unit + ' 要確認' : n.toLocaleString('ja-JP') + ' ' + unit);
                        el(summary, 'b', '該当分の未入荷 ' + quantities.join(' ／ '), 'pi-matched-qty');
                    }
                    const valued = visible.map(stockValue).filter(x => x != null);
                    el(summary, 'span', '在庫金額 ¥' + yen.format(valued.reduce((a, b) => a + b, 0)));
                    const missing = visible.length - valued.length;
                    if (missing) el(summary, 'small', '単価なし・要確認の ' + missing + '件を除く');
                    const need = visible.filter(predicates.need).length;
                    if (need) el(summary, 'b', '要発注 ' + need + '件', 'pi-red');
                }
            }
            viewport.replaceChildren();
            viewport.scrollTop = 0;
            body.scrollTop = 0;
            const pages = Math.max(1, Math.ceil(visible.length / size));
            page = Math.min(Math.max(0, page), pages - 1);
            paging.hidden = pages === 1;
            foot.hidden = pages === 1 && !counting && !draft.size;
            counter.textContent = (page + 1) + ' / ' + pages;
            left.disabled = page === 0;
            right.disabled = page >= pages - 1;
            exportButton.disabled = !visible.length;
            reportDraft();
            if (!visible.length) {
                el(viewport, 'p', ledger ? '該当する入出庫履歴はありません。' : !index.rows.length
                    ? '登録済みの部品がありません。部品管理から新規登録またはExcel取込ができます。' : '条件に一致する部品はありません。', 'pi-empty');
                return;
            }
            const rows = visible.slice(page * size, (page + 1) * size);
            if (ledger) drawLedger(viewport, rows, undo, correctReceipt, selectedMovement);
            else drawRows(viewport, rows, { app, counting, draft, inputChanged: () => { session?.write(draft); reportDraft(); },
                quick, order, receive, openPurchase, matchingOrders, trace, openPart, continueCounting,
                reviewSuppliers: status.value === 'supplierCheck', contacts });
        }
        const beforeUnload = event => {
            if (dialog.open && (session ? session.pending || (draft.size && session.conflict) : draft.size)) {
                event.preventDefault(); event.returnValue = '';
            }
        };
        const remember = () => { if (dialog.open && session?.pending) session.write(draft); };
        const checkStorage = event => {
            if (dialog.open && session && (!event.key || session.key === event.key) && !session.matches()) reportDraft();
        };
        dialog.canDismiss = () => {
            if (searchPreview && !session?.pending) return true; // The search preview never edits a paused count.
            if (!draft.size && !session?.pending) return true;
            const conflict = session && !session.matches() && session.conflict;
            if (!window.confirm(conflict
                ? 'この画面の入力だけを破棄して閉じますか？ 別のタブの一時保存は残ります。'
                : '実棚数 ' + draft.size + '件の入力を破棄して閉じますか？'
                    + (session ? '再開する場合はキャンセルし、棚卸画面で「一時保存」を押してください。' : ''))) return false;
            if (!conflict && session && !session.clear()) {
                notify(session.message, true);
                return window.confirm(session.message + ' この画面を閉じますか？');
            }
            return true;
        };
        dialog.onDismiss = () => {
            window.removeEventListener('beforeunload', beforeUnload);
            window.removeEventListener('pagehide', remember);
            window.removeEventListener('storage', checkStorage);
            if (changed && departmentId === store.data.currentDepartmentId) refresh(this);
        };
        display();
        if (restoredAt) notify(restoredAt + ' の実棚数 ' + draft.size + '件を復元しました。本日の在庫を確認してから登録してください。');
        window.addEventListener('pagehide', remember);
        window.addEventListener('storage', checkStorage);
        window.addEventListener('beforeunload', beforeUnload);
        dialog.showModal();
        this.watchPartReportDay(dialog, () => {
            // Never replace a stocktake input or an active receipt form on a timer.
            if (view !== 'list' || body.inert || asOf === S.toLocalDateString()) return;
            if (departmentId !== store.data.currentDepartmentId) return notify(changedDepartment().message, true);
            const top = viewport.scrollTop, outer = body.scrollTop;
            display();
            viewport.scrollTop = top;
            body.scrollTop = outer;
        });
        if (window.matchMedia('(pointer:fine)').matches) search.focus({ preventScroll: true });
    };
})();
