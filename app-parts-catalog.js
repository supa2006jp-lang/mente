(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const partColumns = { name: ['品名', '部品名'], model: ['型番', '型番・スペック'], manufacturer: ['メーカー'],
        useLocation: ['使用箇所'], supplier: ['商社', '主要仕入先', '仕入先'], shelf: ['棚番', '棚番号'], remarks: ['備考', '備考・管理メモ'],
        unit: ['単位', '管理単位', '在庫単位'], stock: ['現在庫', '現在庫数', '在庫数', '在庫', '未使用在庫', '未使用在庫数', '未使用数', '新品在庫', '新品在庫数'],
        usedStock: ['中古在庫', '中古在庫数', '中古数', '中古品在庫', '中古品在庫数', '中古部品数'],
        minStock: ['下限数', '下限', '最低在庫', '最低在庫数', '発注点', '発注アラート閾値'], targetStock: ['補充目標', '補充目標数'],
        price: ['単価', '単価(円)', '購入単価', '単価（税抜）'] };
    const inventoryLabels = { unit: '管理単位', stock: '現在庫（未使用）', usedStock: '中古在庫', minStock: '下限数', targetStock: '補充目標', price: '単価' };
    const partLabels = { manufacturer: 'メーカー', useLocation: '使用箇所', supplier: '仕入先', shelf: '棚番', remarks: '備考', ...inventoryLabels };
    const supplierColumns = { name: ['業者名', '会社名'], current: ['現担当'], contact: ['担当', '担当者'], email: ['アドレス', 'メールアドレス', 'メール', 'E-mail', 'Email'],
        mobile: ['携帯', '携帯電話'], phone: ['電話', '電話番号'], purpose: ['要件'], fax: ['FAX'], extra: ['補足'] };
    const contactLabels = { contact: '担当者', current: '現担当', email: 'メール', mobile: '携帯', phone: '電話', fax: 'FAX', purpose: '要件', extra: '補足' };
    const directoryLabels = { name: '業者名', ...contactLabels };
    const clean = value => String(value ?? '').trim();
    const isCurrent = value => /^[○〇◯✓✔]$/u.test(clean(value));
    const newContactId = () => globalThis.crypto?.randomUUID?.() || 'supplier-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const normalized = value => clean(value).normalize('NFKC').toLowerCase().replace(/\s+/g, '');
    const companyKey = MaintenanceStore.partCompanyKey;
    const tradeName = MaintenanceStore.partTradeName;

    const directoryResolver = (contacts, names = []) => MaintenanceStore.partCompanyResolver([
        ...contacts.map(row => row.name), ...(store.activeData.partsMaster || []).map(part => part.supplier), ...names
    ]);

    const conflictingCompany = MaintenanceStore.partSupplierMismatch;
    const hasContactMethod = row => ['phone', 'mobile', 'email', 'fax'].some(key => clean(row?.[key]));

    // An ID must identify one contact in this department. A matching name alone
    // can suggest a contact, but a person must choose it before it is linked.
    function supplierIndex(contacts, names = []) {
        const resolve = directoryResolver(contacts, names);
        const byId = new Map(), companies = new Map(), current = new Set();
        for (const contact of contacts) {
            const id = String(contact.id ?? ''), key = resolve(contact.name);
            if (clean(id)) byId.set(id, byId.has(id) ? null : contact);
            if (!key) continue;
            if (!companies.has(key)) companies.set(key, []);
            companies.get(key).push(contact);
            if (isCurrent(contact.current)) current.add(key);
        }
        const valid = contact => !!contact && !!clean(contact.name) && byId.get(String(contact.id ?? '')) === contact;
        const link = part => {
            const id = String(part?.supplierContactId ?? ''), contact = byId.get(id);
            const key = resolve(part?.supplier);
            if (!id) return { issue: !key ? '仕入先未設定' : resolve.ambiguous(key) ? '同名業者あり・要確認' : '連絡先未指定' };
            if (!contact) return { mismatch: true, issue: byId.has(id) ? '連絡先の登録番号が重複' : '連絡先が見つかりません' };
            if (conflictingCompany(part, contact, resolve)) {
                // Both names are useful for finding and fixing a stale link. Never expose that contact's personal details.
                return { mismatch: true, search: clean(contact.name), issue: '仕入先不一致・要確認（業者一覧：' + contact.name + '）' };
            }
            const company = resolve(contact.name);
            const issue = !isCurrent(contact.current) && current.has(company) ? '担当者要確認'
                : !hasContactMethod(contact) ? '連絡手段未登録' : '';
            return { contact, search: contact, issue };
        };
        const suggestion = name => {
            const key = resolve(name);
            if (!key || resolve.ambiguous(key)) return null;
            const choice = preferredContact(companies.get(key) || []);
            return valid(choice) ? choice : null;
        };
        return { link, resolve, suggestion, valid, byId };
    }

    P.getPartSupplierIndex = function () {
        return supplierIndex(store.activeData.partSuppliers || []);
    };
    const phoneDigits = value => normalized(value).replace(/[^0-9]/g, '');
    const phoneKey = value => phoneDigits(value) || normalized(value);
    // Keep the old spelling in catalogContactKeys so older workbooks can still find renamed contacts.
    const contactKey = row => JSON.stringify([normalized(row.name), row.contact ? ['担当', normalized(row.contact)]
        : ['窓口', normalized(row.email || row.phone || row.mobile || row.fax)]]);
    const directoryKey = (row, resolve) => JSON.stringify([resolve(row.name), clean(row.contact) ? ['担当', normalized(row.contact)]
        : ['窓口', normalized(row.email) || phoneKey(row.phone || row.mobile || row.fax)]]);
    const partLabel = row => row.model ? `${row.name} [${row.model}]` : row.name;
    const node = (tag, parent, value) => {
        const element = document.createElement(tag);
        if (value != null) element.textContent = value;
        if (parent) parent.append(element);
        return element;
    };

    function findTable(sheet, columns, alternatives) {
        for (let i = 0; i < sheet.rows.length; i++) {
            const header = sheet.rows[i], cells = header.map(normalized);
            if (!columns.name.some(label => cells.includes(normalized(label)))) continue;
            const positions = Object.fromEntries(Object.entries(columns).map(([key, labels]) =>
                [key, cells.findIndex(cell => labels.some(label => cell === normalized(label)))]));
            if (positions.name >= 0 && alternatives.some(key => positions[key] >= 0)) {
                return { name: sheet.name, rows: sheet.rows.slice(i + 1), positions, header };
            }
        }
    }

    function readRow(row, table) {
        const result = {};
        for (const [key, pos] of Object.entries(table.positions)) {
            const value = clean(row[pos]);
            if (value) result[key] = value;
        }
        return result;
    }

    function catalogPartKey(part) {
        const master = store.getPartMaster(part.name, part.model) || part;
        return MaintenanceStore.partIdentityKey(master.name, master.model);
    }

    function groupCatalogRows(rows, getKey, labels, duplicates, resolve) {
        const groups = new Map();
        for (const row of rows) {
            const key = getKey(row.values);
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(row);
        }
        return [...groups.values()].map(group => {
            const source = { ...group[0].values };
            if (group.length === 1) return source;
            const sheets = [...new Set(group.map(row => row.sheet))];
            const lineLabel = row => sheets.length === 1 ? row.line : row.sheet + ' ' + row.line;
            // Never combine a price/count in pieces with a weight from a duplicate row.
            // Kilograms have already been converted to grams by inventoryRow.
            if (labels === partLabels && new Set(group.map(r => r.values.unit).filter(Boolean)).size > 1
                && group.some(r => ['price', 'stock', 'usedStock', 'minStock', 'targetStock'].some(k => r.values[k] != null))) {
                throw Error('「' + partLabel(source) + '」の管理単位が一致しません（' + group.map(lineLabel).join('、')
                    + '行目）。Excelの単位を揃えるか、管理単位のチェックを外して数量と単価を除外してください。');
            }
            const conflicts = [];
            for (const [key, label] of Object.entries(labels)) {
                const options = new Map();
                for (const row of group) {
                    const { values } = row;
                    if (!Object.hasOwn(values, key)) continue;
                    const value = values[key];
                    let identity = value;
                    if (key === 'name' || key === 'supplier') identity = resolve(value);
                    if (['phone', 'mobile', 'fax'].includes(key)) identity = phoneKey(value);
                    if (key === 'current' && isCurrent(value)) identity = '○';
                    if (!options.has(identity)) options.set(identity, { value, lines: [] });
                    options.get(identity).lines.push(lineLabel(row));
                }
                const alternatives = [...options.values()];
                if (alternatives.length === 1) source[key] = alternatives[0].value;
                if (alternatives.length > 1) conflicts.push({ key, label, options: alternatives, selected: null });
            }
            const title = labels === partLabels ? partLabel(source) : contactLabel(source);
            duplicates.push({ sheet: sheets.length === 1 ? sheets[0] : '複数シート', title, source, lines: group.map(lineLabel), conflicts });
            return source;
        });
    }

    function catalogSheet(sheet) {
        const first = sheet.rows[0] || [];
        if (first.includes('棚卸照合') || (first.includes('帳簿在庫') && first.includes('実棚数'))
            || ['移動区分', '実入庫', '実出庫', '記録時増減'].every(key => first.includes(key))) {
            return { name: sheet.name, rows: [], skipped: '棚卸表は「在庫一覧・棚卸」の「実棚数取込」で読み込んでください。入出庫履歴は参照用です。' };
        }
        const parts = findTable(sheet, partColumns, ['model']);
        const table = parts || findTable(sheet, supplierColumns, ['contact', 'phone', 'mobile', 'email', 'fax']);
        const result = { name: sheet.name, kind: parts ? '部品' : '業者連絡先', rows: [] };
        if (!table) return { ...result, skipped: '品名・型番、または業者名と担当者・電話・メール等の見出しがありません。' };
        let previousName = '', previousRow = -1, namedRow;
        const mapped = new Set(Object.values(table.positions));
        for (const row of table.rows) {
            const values = readRow(row, table);
            let inferredFrom;
            if (parts) {
                if (!Object.keys(values).length) continue;
                if (!values.name) return { ...result, error: row.sourceRow + '行目に品名がありません。' };
            } else {
                const notes = row.flatMap((value, i) => !mapped.has(i) && clean(value)
                    ? [table.header[i] ? table.header[i] + '　' + clean(value) : clean(value)] : []);
                if (notes.length) values.extra = [values.extra, ...notes].filter(Boolean).join('\n');
                if (!values.name) {
                    if (!Object.keys(values).some(key => key !== 'current')) continue;
                    if (row.sourceRow !== previousRow + 1 || !previousName) return { ...result, error: row.sourceRow + '行目の業者名を確認してください。' };
                    values.name = previousName;
                    inferredFrom = namedRow;
                } else namedRow = row.sourceRow;
                previousName = values.name;
                previousRow = row.sourceRow;
                if (table.positions.current >= 0) values.current = clean(row[table.positions.current]);
            }
            result.rows.push({ values, sheet: sheet.name, line: row.sourceRow, inferredFrom });
        }
        if (!result.rows.length) result.skipped = '取り込める行がありません。';
        return result;
    }

    function inventoryRow(row, omitted) {
        const values = { ...row.values };
        for (const key of omitted) delete values[key];
        if (omitted.has('unit') && row.values.unit) {
            for (const key of Object.keys(inventoryLabels)) delete values[key];
        }
        const invalid = key => {
            throw Error(row.sheet + 'の' + row.line + '行目「' + inventoryLabels[key] + '」を確認してください。'
                + '取り込まない項目は上のチェックを外してください。');
        };
        let scale = 1;
        if (values.unit) {
            if (MaintenanceStore.partUnitFactor(values.unit, '個') === 1) values.unit = '個';
            else {
                scale = MaintenanceStore.partUnitFactor(values.unit, 'g');
                if (scale === null) invalid('unit');
                values.unit = 'g';
            }
        }
        for (const key of ['stock', 'usedStock', 'minStock', 'targetStock', 'price']) {
            if (!clean(values[key])) continue;
            let value = clean(values[key]).normalize('NFKC');
            if (key === 'price') value = value.replace(/^[¥￥]\s*|\s*円$/g, '');
            const parsed = MaintenanceStore.parsePartMasterPrice(value);
            if (!parsed?.raw || parsed.weightKg != null) invalid(key);
            const amount = key === 'price' ? parsed.price / scale : MaintenanceStore.scalePartMeasurement(parsed.price, scale);
            if (!Number.isFinite(amount) || amount > Number.MAX_SAFE_INTEGER
                || (key === 'targetStock' && !(Number.isSafeInteger(amount) && amount > 0))) invalid(key);
            values[key] = amount;
        }
        return { ...row, values };
    }

    function combineCatalogSheets(sheets, omitted = new Set()) {
        const invalid = sheets.find(sheet => sheet.error);
        if (invalid) throw Error(invalid.name + 'の' + invalid.error);
        const parts = sheets.filter(sheet => sheet.kind === '部品').flatMap(sheet => sheet.rows).map(row => inventoryRow(row, omitted));
        const suppliers = sheets.filter(sheet => sheet.kind === '業者連絡先').flatMap(sheet => sheet.rows)
            .filter(row => !row.inferredFrom || row.fillChoice === 'apply');
        if (!parts.length && !suppliers.length) throw Error('品名・型番、または業者名と担当者・電話・メール等のあるシートを選んでください。');
        const duplicates = [];
        const resolve = directoryResolver(store.activeData.partSuppliers || [], [
            ...parts.map(row => row.values.supplier), ...suppliers.map(row => row.values.name)
        ]);
        return {
            parts: groupCatalogRows(parts, catalogPartKey, partLabels, duplicates, resolve),
            suppliers: groupCatalogRows(suppliers, row => directoryKey(row, resolve), directoryLabels, duplicates, resolve),
            duplicates
        };
    }

    P.readPartsCatalog = async function (file, { previewSheets = false } = {}) {
        const { workbookSheets } = await this.parseHistoryImportWorkbook(await file.arrayBuffer());
        const sheets = workbookSheets.map(catalogSheet);
        return previewSheets ? { sheets } : combineCatalogSheets(sheets.filter(sheet => !sheet.skipped));
    };

    function matchContact(contacts, supplier, resolve) {
        if (resolve.ambiguous(supplier)) return null;
        const same = contacts.filter(row => resolve(row.name) === resolve(supplier));
        return preferredContact(same);
    }

    function preferredContact(same) {
        if (same.length === 1) return same[0];
        const current = same.filter(row => isCurrent(row.current));
        return current.length === 1 ? current[0] : null;
    }

    const directoryFields = Object.keys(directoryLabels);
    function contactSnapshot(contact) {
        return JSON.stringify([contact.id ?? '', ...directoryFields.map(key => clean(contact[key])), contact.catalogContactKeys || []]);
    }

    function prepareContactReview(sources, contacts, resolve) {
        const originals = contacts.map(row => ({ ...row, catalogContactKeys: [...(row.catalogContactKeys || [])] }));
        const rows = sources.map(source => {
            const key = contactKey(source), identity = directoryKey(source, resolve);
            const exact = [], related = [];
            originals.forEach((row, i) => {
                const alias = row.catalogContactKeys.includes(key) && !resolve.ambiguous(source.name)
                    && tradeName(companyKey(row.name)) !== tradeName(companyKey(source.name));
                if (directoryKey(row, resolve) === identity || alias) exact.push(i);
                else if (resolve(source.name) === resolve(row.name)
                    || ['email', 'contact'].some(k => source[k] && normalized(source[k]) === normalized(row[k]))
                    || ['phone', 'mobile', 'fax'].some(k => phoneDigits(source[k]) && phoneDigits(source[k]) === phoneDigits(row[k]))) related.push(i);
            });
            const target = exact.length === 1 ? String(exact[0]) : originals.length ? 'skip' : 'new';
            return { source, target, newId: newContactId(), candidates: [...exact, ...related], fields: new Set() };
        });
        return { originals, rows, resolve, currentChoices: new Map(), transfers: new Map() };
    }

    // Resolve old orders before renaming. Do not borrow a new contact's details for an old order.
    function linkPreviousOrders(saved) {
        const contacts = store.activeData.partSuppliers || [], orders = store.activeData.partOrders || [];
        const { valid, resolve } = supplierIndex(contacts, orders.map(order => order.supplier));
        if (!valid(saved)) return;
        const company = resolve(saved.name);
        if (!company || resolve.ambiguous(saved.name)) return;
        const rows = contacts.filter(row => resolve(row.name) === company);
        for (const order of orders) {
            if (clean(order.supplierContactId) || resolve.ambiguous(order.supplier) || resolve(order.supplier) !== company) continue;
            let candidates = rows;
            for (const field of ['contact', 'email', 'mobile', 'phone', 'fax']) {
                if (!clean(order[field])) continue;
                const key = ['phone', 'mobile', 'fax'].includes(field) ? phoneKey : normalized;
                const matches = rows.filter(row => key(MaintenanceStore.orderContact(row)[field]) === key(order[field]));
                if (matches.length) candidates = candidates.filter(row => matches.includes(row));
                else if (field === 'contact' && rows.length > 1) candidates = [];
            }
            if (candidates.length === 1 && candidates[0] === saved) order.supplierContactId = saved.id;
        }
    }

    function updateContactValues(saved, values) {
        const previousKey = saved.name && contactKey(saved);
        if (saved.id == null || saved.id === '') saved.id = newContactId();
        if (saved.name && values.name && values.name !== saved.name) {
            linkPreviousOrders(saved);
            const directory = supplierIndex(store.activeData.partSuppliers || []);
            for (const part of store.activeData.partsMaster || []) {
                if (directory.link(part).contact === saved) part.supplier = values.name;
            }
        }
        Object.assign(saved, values);
        if (previousKey && previousKey !== contactKey(saved)) saved.catalogContactKeys = [...new Set([...(saved.catalogContactKeys || []), previousKey])];
    }

    function contactUpdates({ source, fields }) {
        return Object.fromEntries([...fields].filter(key => directoryFields.includes(key) && Object.hasOwn(source, key))
            .map(key => [key, source[key]]));
    }

    function currentConflicts(contacts, originals, editingIndex, resolve = directoryResolver(contacts)) {
        const companies = new Map();
        contacts.forEach((row, index) => {
            if (!isCurrent(row.current)) return;
            const company = resolve(row.name);
            if (!companies.has(company)) companies.set(company, []);
            companies.get(company).push(index);
        });
        const conflicts = [];
        for (const [company, indices] of companies) {
            if (indices.length < 2) continue;
            const changed = indices.some(i => !isCurrent(originals[i]?.current) || resolve(originals[i]?.name) !== company);
            if (editingIndex === undefined ? !changed : !indices.includes(editingIndex)) continue;
            const key = JSON.stringify(indices.map(i => [i, directoryKey(contacts[i], resolve)]));
            conflicts.push({ key, indices, changed });
        }
        return conflicts;
    }

    function chooseCurrentContacts(parent, contacts, conflicts, choices, onChange) {
        parent.replaceChildren();
        for (const { key, indices, changed } of conflicts) {
            const block = node('div', parent);
            block.className = 'part-review-notice';
            node('strong', block, `${contacts[indices[0]].name}の現担当が複数います`);
            node('p', block, indices.map(i => contactLabel(contacts[i])).join(' ／ '));
            const select = node('select', node('label', block, '現担当の指定'));
            select.add(new Option('指定方法を選択してください', ''));
            for (const i of indices) select.add(new Option(`${contactLabel(contacts[i])} のみに切り替える`, String(i)));
            select.add(new Option('複数の現担当を残す', 'all'));
            if (!changed && !choices.has(key)) choices.set(key, 'all');
            select.value = choices.get(key) || '';
            select.onchange = () => { choices.set(key, select.value); onChange(); };
            node('small', block, '切り替え後、担当者を変更する部品を選べます。選ばなかった部品は元の連絡先を保持します。');
        }
    }

    function applyCurrentChoices(contacts, conflicts, choices) {
        for (const { key, indices } of conflicts) {
            const choice = choices.get(key);
            if (choice === 'all') continue;
            if (!indices.some(i => String(i) === choice)) throw Error('同じ業者の現担当が複数います。現担当の指定方法を選択してください。');
            for (const i of indices) if (String(i) !== choice) contacts[i].current = '';
        }
    }

    function sameSupplierChoice(name, candidate, resolve) {
        return resolve(name) === resolve(candidate)
            || (resolve.ambiguous(name) && tradeName(companyKey(candidate)) === companyKey(name));
    }

    function applyPartTransfers(contacts, transfers, resolve) {
        if (!transfers.size) return;
        const retired = store.getRetiredPartFilter();
        const { byId, link } = supplierIndex(contacts);
        for (const { name, model, from, to } of transfers.values()) {
            const part = store.getPartMaster(name, model);
            const source = byId.get(from), target = byId.get(to);
            if (!part || retired(name, model) || part.name !== name || (part.model || '') !== (model || '')
                || String(part.supplierContactId) !== from || !source || link(part).contact !== source || !target || !isCurrent(target.current)
                || resolve.ambiguous(target.name) || resolve(source.name) !== resolve(target.name)) {
                throw Error('部品の仕入先または担当者が変わりました。変更する部品を選び直してください。');
            }
            part.supplierContactId = target.id;
            part.supplier = target.name;
        }
    }

    function showPartTransfers(parent, planned, changed, transfers, resolve, excluded = new Set()) {
        parent.replaceChildren();
        const targets = new Map(), candidates = new Map();
        const { byId: contacts, valid } = supplierIndex(planned);
        for (const row of planned) {
            if (!valid(row)) continue;
            if (!isCurrent(row.current) || resolve.ambiguous(row.name)) continue;
            const company = resolve(row.name);
            targets.set(company, targets.has(company) ? null : row);
        }
        const retired = store.getRetiredPartFilter(), available = new Set();
        const original = supplierIndex(store.activeData.partSuppliers || []);
        for (const part of store.activeData.partsMaster || []) {
            const from = clean(part.supplierContactId), old = contacts.get(from);
            if (!old || isCurrent(old.current) || retired(part.name, part.model) || !original.link(part).contact) continue;
            const target = targets.get(resolve(old.name));
            if (!target || (!changed.has(String(target.id)) && !changed.has(from))) continue;
            if (excluded.has(MaintenanceStore.partIdentityKey(part.name, part.model))) continue;
            if (!candidates.has(target)) candidates.set(target, []);
            const to = String(target.id);
            const id = JSON.stringify([part.name, part.model || '', from, to]);
            available.add(id);
            candidates.get(target).push({ id, part, old, from, to });
        }
        for (const id of transfers.keys()) if (!available.has(id)) transfers.delete(id);
        for (const [target, parts] of candidates) {
            const block = node('section', parent);
            block.className = 'part-transfers';
            node('strong', block, contactLabel(target) + ' に変更できる部品（' + parts.length + '件）');
            node('p', block, '選択した部品の連絡先を、保存時にまとめて変更します。');
            const all = node('input', node('label', block, 'すべて選択'));
            all.type = 'checkbox';
            const list = node('div', block), checks = [];
            let selectingAll = false;
            const count = () => {
                const n = checks.filter(input => input.checked).length;
                all.checked = n === checks.length;
                all.indeterminate = n > 0 && n < checks.length;
            };
            for (const { id, part, old, from, to } of parts) {
                const label = node('label', list);
                const check = node('input', label);
                check.type = 'checkbox';
                check.checked = transfers.has(id);
                node('span', label, partLabel(part) + '　現在 ' + (old.contact || old.phone || old.email || '代表窓口'));
                check.onchange = () => {
                    if (check.checked) transfers.set(id, { name: part.name, model: part.model, from, to });
                    else transfers.delete(id);
                    if (!selectingAll) count();
                };
                checks.push(check);
            }
            all.onchange = () => {
                const checked = all.checked;
                selectingAll = true;
                for (const check of checks) { check.checked = checked; check.onchange(); }
                selectingAll = false;
                count();
            };
            count();
        }
    }

    function applyContactReview(contacts, review) {
        const summary = { added: 0, updated: 0, unchanged: 0, skipped: 0 };
        const byCompany = new Map(), used = new Set();
        const { resolve } = review;
        if (contacts.length !== review.originals.length
            || contacts.some((row, i) => contactSnapshot(row) !== contactSnapshot(review.originals[i]))) {
            const error = Error('確認中に業者一覧が変更されました。最新の内容と比較してください。');
            error.code = 'CATALOG_REVIEW_STALE';
            throw error;
        }
        for (const { source, target, fields, newId } of review.rows) {
            const company = resolve(source.name);
            if (!byCompany.has(company)) byCompany.set(company, []);
            if (target === 'skip') { summary.skipped++; continue; }
            let saved;
            if (target === 'new') {
                if (contacts.some(row => directoryKey(row, resolve) === directoryKey(source, resolve))) {
                    throw Error(`「${contactLabel(source)}」は登録済みです。既存の連絡先を選んでください。`);
                }
                saved = { ...source, id: newId };
                contacts.push(saved);
                summary.added++;
            } else {
                saved = contacts[Number(target)];
                if (!saved || used.has(saved)) throw Error('同じ連絡先が複数の行で選ばれています。取り込み先を確認してください。');
                const values = contactUpdates({ source, fields });
                const nextKey = directoryKey({ ...saved, ...values }, resolve);
                if (nextKey !== directoryKey(saved, resolve) && contacts.some(row => row !== saved && directoryKey(row, resolve) === nextKey)) {
                    throw Error(`「${contactLabel(source)}」と同じ連絡先が既にあります。更新する項目を確認してください。`);
                }
                const changed = Object.keys(values).some(key => clean(saved[key]) !== clean(values[key]));
                updateContactValues(saved, values);
                if (contactKey(source) !== contactKey(saved) && !(saved.catalogContactKeys || []).includes(contactKey(source))) {
                    saved.catalogContactKeys = [...(saved.catalogContactKeys || []), contactKey(source)];
                }
                used.add(saved);
                summary[changed ? 'updated' : 'unchanged']++;
            }
            byCompany.get(company).push(saved);
        }
        applyCurrentChoices(contacts, currentConflicts(contacts, review.originals, undefined, resolve), review.currentChoices);
        return { byCompany, summary };
    }

    function partSnapshot(part, retired) {
        return JSON.stringify([retired, part?.stockCardId, part?.name, part?.model, part?.supplierContactId, part?.priceRaw, ...Object.keys(partLabels).map(key => clean(part?.[key]))]);
    }

    function prepareCatalogReview(catalog) {
        const contacts = store.activeData.partSuppliers || [];
        const resolve = directoryResolver(contacts, [...catalog.suppliers.map(row => row.name), ...catalog.parts.map(row => row.supplier)]);
        const review = prepareContactReview(catalog.suppliers, contacts, resolve);
        const retired = store.getRetiredPartFilter();
        review.parts = catalog.parts.map(source => {
            const part = store.getPartMaster(source.name, source.model);
            const skipped = retired(source.name, source.model);
            const changes = skipped ? [] : Object.keys(partLabels).filter(key => {
                if (!clean(source[key])) return false;
                if (!part) return Object.hasOwn(inventoryLabels, key);
                if (key === 'supplier') return resolve(part.supplier) !== resolve(source.supplier);
                return clean(part[key]) !== clean(source[key]);
            });
            const fields = new Set(changes.filter(key => !part || (!Object.hasOwn(inventoryLabels, key)
                && !clean(part[key]) && !(key === 'supplier' && clean(part.supplierContactId)))));
            return { source, part, changes, fields, skipped, snapshot: partSnapshot(part, skipped) };
        });
        return review;
    }

    function unresolvedDuplicates(catalog) {
        return catalog.duplicates?.some(group => group.conflicts.some(field => field.selected === null));
    }

    P.importPartsCatalog = function (catalog, departmentId, review) {
        return store.runAtomicSaveBatch(() => {
            if (String(store.data.currentDepartmentId) !== String(departmentId)) throw Error('部署が変わりました。取り込み先の部署でExcelを選び直してください。');
            if (unresolvedDuplicates(catalog)) throw Error('重複している行から取り込む値を選んでください。');
            const plan = review || prepareCatalogReview(catalog);
            const retired = store.getRetiredPartFilter();
            for (const { source, snapshot } of plan.parts) {
                const latest = store.getPartMaster(source.name, source.model);
                if (snapshot !== partSnapshot(latest, retired(source.name, source.model))) {
                    const error = Error('確認中に部品情報が変更されました。最新の内容と比較してください。');
                    error.code = 'CATALOG_REVIEW_STALE';
                    throw error;
                }
            }
            const contacts = store.activeData.partSuppliers ||= [];
            const { byCompany, summary } = applyContactReview(contacts, plan);
            const directory = supplierIndex(contacts);
            const result = { added: 0, updated: 0, unchanged: 0, skipped: 0 };
            for (const row of plan.parts) {
                const { name, model = '', ...fields } = row.source;
                if (retired(name, model)) { result.skipped++; continue; }
                const existing = store.getPartMaster(name, model);
                for (const key of row.changes) if (!row.fields.has(key)) delete fields[key];
                // Fields not explicitly selected must never be applied as a side effect of importing text.
                for (const key of Object.keys(inventoryLabels)) {
                    if (!row.fields.has(key)) delete fields[key];
                }
                if (fields.price !== undefined) fields.priceRaw = String(fields.price);
                if (fields.supplier) {
                    const { resolve } = plan;
                    const selectedId = existing?.supplierContactId;
                    const preserve = !row.fields.has('supplier') && clean(selectedId);
                    const selected = preserve && directory.byId.get(String(selectedId));
                    const manual = selectedId === '' && !row.linkManual;
                    const reviewed = byCompany.get(resolve(fields.supplier));
                    const useDirectory = !reviewed || (reviewed.length && reviewed.every(entry => resolve(entry.name) === resolve(fields.supplier)));
                    let contact = selected || (!preserve && !manual && !resolve.ambiguous(fields.supplier)
                        && (useDirectory ? matchContact(contacts, fields.supplier, resolve) : preferredContact(reviewed)));
                    if (row.linkManual) {
                        contact = directory.byId.get(row.linkManual);
                        if (!contact || !sameSupplierChoice(fields.supplier, contact.name, resolve)) throw Error('取り込み先の連絡先を確認してください。');
                    }
                    if (!directory.valid(contact)) contact = null;
                    if (preserve && (!selected || conflictingCompany(existing, selected, resolve))) {
                        // Preserve both fields for a deliberate correction in the part editor.
                        delete fields.supplier;
                    } else if (selected) fields.supplier = resolve(existing.supplier) === resolve(selected.name) ? existing.supplier : selected.name;
                    else if (contact && (row.linkManual || resolve(fields.supplier) !== resolve(contact.name))) fields.supplier = contact.name;
                    else if (existing && !row.fields.has('supplier')) fields.supplier = existing.supplier;
                    if (contact || clean(selectedId) && row.fields.has('supplier')) fields.supplierContactId = contact?.id ?? '';
                }
                if (existing && Object.entries(fields).every(([key, value]) => existing[key] === value)) { result.unchanged++; continue; }
                if (!existing) {
                    const units = [...store.getRecordedPartUnits(name, model)];
                    if (units.length) {
                        const unit = this.getMaintenancePartUnit(units[0]);
                        if (units.some(old => MaintenanceStore.partUnitFactor(old, unit) === null)) {
                            throw Error(`「${name}」の使用履歴に複数の単位があります。部品カードで管理単位を確認してください。`);
                        }
                        if (fields.unit && MaintenanceStore.partUnitFactor(unit, fields.unit) === null) {
                            throw Error('「' + name + '」の管理単位が使用履歴と異なります。');
                        }
                        fields.unit = unit;
                    }
                }
                const changingNumbers = ['stock', 'usedStock', 'minStock', 'targetStock', 'price'].some(key => fields[key] !== undefined);
                const finalUnit = fields.unit || existing?.unit || '個';
                if (changingNumbers && row.source.unit && MaintenanceStore.partUnitFactor(row.source.unit, finalUnit) !== 1) {
                    throw Error('「' + name + '」はExcelと管理単位が異なります。単位と数値を合わせて確認してください。');
                }
                if (fields.stock !== undefined && (Number(fields.stock) > MaintenanceStore.inventoryNumber(existing?.stock ?? 0, true))
                    && store.getOpenPartOrders(existing?.name ?? name, existing?.model ?? model).length) {
                    throw Error('「' + name + '」は入荷待ちです。現在庫のチェックを外し、部品カードで入荷先を指定してください。');
                }
                store.updatePartMaster(existing?.name ?? name, existing?.model ?? model, fields);
                result[existing ? 'updated' : 'added']++;
            }
            applyPartTransfers(contacts, plan.transfers, plan.resolve);
            return review ? { ...result, contacts: summary, transferred: plan.transfers.size } : result;
        });
    };

    function showContact(parent, contact, copyField) {
        parent.replaceChildren();
        if (!contact) return;
        const details = node('dl', parent);
        details.className = 'part-contact-details';
        for (const [key, label] of Object.entries(copyField ? directoryLabels : contactLabels)) {
            if (!clean(contact[key])) continue;
            node('dt', details, label);
            const value = node('dd', details);
            if (copyField && ['phone', 'mobile', 'email', 'fax'].includes(key)) {
                value.className = 'supplier-method';
                node('span', value, contact[key]);
                const copy = node('button', value, 'コピー');
                copy.type = 'button';
                copy.setAttribute('aria-label', label + 'をコピー');
                copy.onclick = () => copyField(contact, key);
            } else value.textContent = contact[key];
        }
    }

    function contactLabel(contact) {
        return [contact.name, contact.contact || contact.phone || contact.mobile || contact.email || contact.fax, isCurrent(contact.current) ? '現担当' : contact.current].filter(Boolean).join('　');
    }

    P.getPartOrderGroups = function (parts, orders = store.getOpenPartOrders()) {
        const groups = new Map();
        const { link, resolve } = supplierIndex(store.activeData.partSuppliers || [],
            [...parts.map(p => p.supplier), ...orders.map(o => o.supplier)]);
        const byPart = store.getOpenPartOrderIndex(orders);
        parts.forEach((part, index) => {
            const { contact: vendor, mismatch = false, issue } = link(part);
            const name = clean(vendor?.name) || clean(part.supplier);
            const warning = mismatch || vendor ? issue : resolve.ambiguous(name) ? '同名業者あり・要確認' : '';
            const item = { index, name: part.name, model: part.model || '',
                stock: MaintenanceStore.inventoryNumber(part.stock ?? 0, true), minStock: MaintenanceStore.inventoryNumber(part.minStock ?? 0, true),
                unit: part.unit || '個', shelf: clean(part.shelf),
                targetStock: MaintenanceStore.partReorderTarget(part), customTarget: !!part.targetStock };
            const destinations = new Map();
            const add = (supplier, contact, order) => {
                const company = resolve(supplier);
                if (!groups.has(company)) groups.set(company, { supplier: supplier || '仕入先未設定', rows: [] });
                const group = groups.get(company);
                if (companyKey(supplier) === company && supplier) group.supplier = supplier;
                const phone = clean(contact?.phone) || clean(contact?.mobile);
                const mobile = clean(contact?.mobile) === phone ? '' : clean(contact?.mobile);
                const info = { contact: clean(contact?.contact), phone, mobile, email: clean(contact?.email), fax: clean(contact?.fax) };
                const id = JSON.stringify([company, info]);
                if (!destinations.has(id)) {
                    const row = { ...item, ...info, orders: [], mismatch: !order && mismatch,
                        warning: order ? (resolve.ambiguous(supplier) ? '同名業者あり・要確認' : '') : warning };
                    destinations.set(id, row);
                    group.rows.push(row);
                }
                if (order) destinations.get(id).orders.push(order);
            };
            // Never borrow a new supplier's contact data for an existing order.
            const matches = byPart(part);
            if (matches.length) for (const order of matches) add(clean(order.supplier), order, order);
            else add(name, vendor);
        });
        return [...groups.values()].sort((a, b) => a.supplier.localeCompare(b.supplier, 'ja'));
    };

    P.exportPartOrderWorkbook = async function (groups, summary = this.getPartOrderSummary(store.getLowStockParts(), MaintenanceStore.toLocalDateString())) {
        const headers = ['仕入先', '部品名', '型番', '現在庫', '下限数', '単位', '棚番', '担当者', '電話番号'];
        const widths = [28, 30, 24, 13, 13, 10, 16, 19, 22];
        const tracking = groups.some(group => group.rows.some(item => item.orders?.length));
        if (tracking) {
            headers.push('状況', '発注日', '発注数', '累計入荷数', '未入荷数', '入荷予定日', '発注時の仕入先',
                '注文番号', '本日入荷数', '追加必要数');
            const hasSplit = groups.some(g => g.rows.some(r => r.orders?.some(order => order.deliveryPlan?.length)));
            widths.push(23, 17, 12, 14, 12, hasSplit ? 48 : 17, 28, 20, 14, 14);
        }
        const targets = tracking || groups.some(g => g.rows.some(r => r.customTarget));
        if (targets) {
            if (!tracking) { headers.push('追加必要数'); widths.push(14); }
            headers.push('補充目標'); widths.push(14);
        }
        const hasFax = groups.some(g => g.rows.some(r => r.fax));
        const hasEmail = groups.some(g => g.rows.some(r => r.email));
        const hasMobile = groups.some(g => g.rows.some(r => r.mobile));
        const hasOrderer = groups.some(g => g.rows.some(r => r.orders?.some(order => order.orderedBy)));
        if (hasEmail) { headers.push('メール'); widths.push(32); }
        if (hasMobile) { headers.push('携帯電話'); widths.push(22); }
        if (hasFax) { headers.push('FAX'); widths.push(22); }
        if (hasOrderer) { headers.push('発注者'); widths.push(20); }
        const numbered = groups.some(g => g.rows.some(r => r.orders?.some(order => order.systemOrderNumber)));
        if (numbered) { headers.push('システム発注番号'); widths.push(26); }
        const rows = [headers], counted = new Set();
        for (const { supplier, rows: items } of groups) {
            for (const item of items) {
                const key = JSON.stringify([item.name, item.model]);
                for (const order of item.orders?.length ? item.orders : [null]) {
                    const first = !counted.has(key);
                    const cells = [order ? order.supplier || '仕入先未設定' : supplier, item.name, item.model,
                        first ? item.stock ?? '要確認' : '', first ? item.minStock ?? '要確認' : '', item.unit, item.shelf,
                        [item.contact, item.warning].filter(Boolean).join('　'), item.phone];
                    counted.add(key);
                    if (order) {
                        const { label, remaining, overdue } = MaintenanceStore.partOrderStatus(order);
                        const schedule = remaining && order.deliveryPlan != null
                            ? MaintenanceStore.partDeliveryPlan(order).map(d => (d.dueDate || '未定') + ' ' + d.quantity + ' ' + order.unit).join(' ／ ')
                            : order.dueDate || '';
                        cells.push(label + (overdue ? '・納期超過' : ''), order.date, order.quantity, order.received,
                            remaining, schedule, order.supplier || '', this.partOrderNumber(order),
                            summary.receipts.get(order.id) || 0, first ? summary.gaps.get(key)?.required || 0 : '');
                    } else if (targets) {
                        if (tracking) cells.push('未発注', '', '', '', '', '', '', '', '');
                        cells.push(first ? MaintenanceStore.partReorderGap(item, []).required : '');
                    }
                    if (targets) cells.push(first ? item.targetStock || '' : '');
                    if (hasEmail) cells.push(item.email);
                    if (hasMobile) cells.push(item.mobile);
                    if (hasFax) cells.push(item.fax);
                    if (hasOrderer) cells.push(order?.orderedBy || '');
                    if (numbered) cells.push(order?.systemOrderNumber || '');
                    rows.push(cells);
                }
            }
        }
        return this.exportPartsSheet('発注リスト', rows, widths);
    };

    P.exportPartsSheet = async function (name, rows, widths) {
        await window.maintenanceLazyFeatures.loadZip();
        const headers = rows[0];
        const input = headers.indexOf('実棚数');
        if (headers.length !== widths.length || !headers.length || headers.length > 16384) throw Error('Excelの列数を確認してください。');
        const columnName = n => {
            let result = '';
            for (; n > 0; n = Math.floor((n - 1) / 26)) result = String.fromCharCode(65 + (n - 1) % 26) + result;
            return result;
        };
        const sheetNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        const relNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
        const packageNS = 'http://schemas.openxmlformats.org/package/2006/relationships';
        const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
        const sheetRows = rows.map((row, i) => {
            const cells = row.map((value, j) => {
                const ref = columnName(j + 1) + (i + 1);
                if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}" s="${j === input ? 2 : 0}"><v>${value}</v></c>`;
                // Literal strings preserve leading zeros in phone numbers and model codes.
                const text = this.escapeHtml(String(value).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g, ''));
                return `<c r="${ref}" s="${!i ? 1 : j === input ? 2 : 0}" t="inlineStr"><is><t xml:space="preserve">${text}</t></is></c>`;
            });
            return `<row r="${i + 1}">${cells.join('')}</row>`;
        });
        const encoder = new TextEncoder();
        const file = (name, xml) => ({ name, bytes: encoder.encode(xml.trim()) });
        const zip = this.createPhotoManagerZipBlob([
            file('[Content_Types].xml', `
                <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
                    <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
                    <Default Extension="xml" ContentType="application/xml"/>
                    <Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/>
                    <Override PartName="/xl/worksheets/sheet1.xml" ContentType="${type}.worksheet+xml"/>
                    <Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/>
                </Types>`),
            file('_rels/.rels', `<Relationships xmlns="${packageNS}">
                <Relationship Id="rId1" Type="${relNS}/officeDocument" Target="xl/workbook.xml"/>
            </Relationships>`),
            file('xl/workbook.xml', `<workbook xmlns="${sheetNS}" xmlns:r="${relNS}">
                <sheets><sheet name="${this.escapeHtml(name)}" sheetId="1" r:id="rId1"/></sheets>
            </workbook>`),
            file('xl/_rels/workbook.xml.rels', `<Relationships xmlns="${packageNS}">
                <Relationship Id="rId1" Type="${relNS}/worksheet" Target="worksheets/sheet1.xml"/>
                <Relationship Id="rId2" Type="${relNS}/styles" Target="styles.xml"/>
            </Relationships>`),
            file('xl/styles.xml', `<styleSheet xmlns="${sheetNS}">
                <fonts count="2"><font><sz val="11"/><name val="Yu Gothic"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Yu Gothic"/></font></fonts>
                <fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
                    <fill><patternFill patternType="solid"><fgColor rgb="FF175D63"/></patternFill></fill>
                    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF1C2"/></patternFill></fill></fills>
                <borders count="1"><border/></borders>
                <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
                <cellXfs count="3"><xf xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
                    <xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/>
                    <xf xfId="0" fillId="3" applyFill="1"/></cellXfs>
                <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
            </styleSheet>`),
            file('xl/worksheets/sheet1.xml', `<worksheet xmlns="${sheetNS}">
                <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
                <cols>${widths.map((width, i) => `<col min="${i+1}" max="${i+1}" width="${width || 12}" customWidth="1"${width ? '' : ' hidden="1"'}/>`).join('')}</cols>
                <sheetData>${sheetRows.join('')}</sheetData><autoFilter ref="A1:${columnName(headers.length)}${rows.length}"/>
            </worksheet>`)
        ]);
        const link = node('a', document.body);
        link.download = `${name}_${this.getLocalDateString()}.xlsx`;
        link.href = URL.createObjectURL(new Blob([zip], { type: type + '.sheet' }));
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };

    P.appendPartSupplierDetails = function (card, { contact, mismatch, issue }, part) {
        if (mismatch) {
            node('p', card, issue + '。部品の編集画面で連絡先を選び直してください。').className = 'po-danger';
            return;
        }
        if (!contact) return;
        const departmentId = store.data.currentDepartmentId;
        const details = node('details', card);
        details.className = 'part-supplier-disclosure';
        node('summary', details, '仕入先の連絡先' + (contact.contact ? '　' + contact.contact : '') + (issue ? '（' + issue + '）' : ''));
        showContact(node('div', details), contact);
        const open = node('button', details, '業者一覧を開く');
        open.type = 'button';
        open.className = 'secondary-btn';
        open.onclick = event => {
            event.stopPropagation();
            if (departmentId !== store.data.currentDepartmentId || !this.getPartSupplierIndex().byId.get(String(contact.id))) {
                this.showToast('連絡先が変更されました。部品一覧を開き直してください。', 'error');
                return;
            }
            this.openPartSupplierDirectory({ selectedId: contact.id });
        };
        if (part) {
            const quote = node('button', details, '見積依頼メール');
            quote.type = 'button';
            quote.className = 'secondary-btn po-mail-action';
            quote.onclick = event => {
                event.stopPropagation();
                this.openPartOutlookDraft({ part, contactId: contact.id, departmentId });
            };
        }
    };

    function fillSupplierSelect(select, contacts) {
        const sorted = [...contacts].sort((a, b) => clean(a.name).localeCompare(clean(b.name), 'ja') || Number(isCurrent(b.current)) - Number(isCurrent(a.current))
            || clean(a.contact).localeCompare(clean(b.contact), 'ja'));
        for (const contact of sorted) select.add(new Option(contactLabel(contact), contact.id ?? ''));
        return sorted;
    }

    P.setupPartSupplierSelect = function (master) {
        const select = document.getElementById('pm-supplier-contact');
        const filter = document.getElementById('pm-supplier-filter');
        const supplier = document.getElementById('pm-supplier');
        const details = document.getElementById('pm-contact-details');
        const hint = document.getElementById('pm-supplier-hint');
        const contacts = (store.activeData.partSuppliers || []).map(contact => ({ ...contact }));
        const directory = supplierIndex(contacts);
        const available = contacts.filter(directory.valid);
        const initial = directory.link(master);
        const blank = select.options[0];
        let invalid = initial.mismatch;
        const selected = () => directory.byId.get(select.value);
        const updateHint = () => {
            const contact = selected();
            const candidate = directory.suggestion(supplier.value);
            hint.replaceChildren();
            if (clean(filter.value)) {
                const kept = contact && !contactMatches(contact, filter.value);
                const count = select.options.length - 1 - Number(!!kept);
                node('span', hint, '検索結果 ' + count + '件' + (kept ? '（選択中の連絡先も表示）' : ''));
            }
            if (available.length < contacts.length) node('span', hint, '登録番号が重複している、または情報が足りない連絡先は選べません。');
            if (contact) {
                const { issue } = directory.link({ supplierContactId: contact.id, supplier: supplier.value });
                if (issue) node('span', hint, issue);
            }
            if (candidate && candidate !== contact && contactMatches(candidate, filter.value)) {
                const choose = node('button', hint, '候補を選択　' + contactLabel(candidate));
                choose.type = 'button';
                choose.className = 'secondary-btn';
                choose.onclick = () => {
                    filter.value = '';
                    populate(candidate.id);
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                    select.focus();
                };
            }
        };
        const populate = id => {
            select.replaceChildren(blank);
            fillSupplierSelect(select, available.filter(c => String(c.id) === String(id) || contactMatches(c, filter.value)));
            if (invalid) select.selectedIndex = -1;
            else select.value = id ?? '';
            updateHint();
        };
        populate(initial.contact?.id);
        if (invalid) {
            select.setCustomValidity('連絡先を選び直すか「選択なし」を指定してください。');
            const old = directory.byId.get(String(master.supplierContactId));
            const message = old ? '仕入先「' + (master.supplier || '未設定') + '」と業者一覧「' + old.name + '」が一致しません。'
                : initial.issue + '。';
            node('strong', details, message + '連絡先を選び直すか「選択なし」を指定してください。').className = 'po-danger';
        } else showContact(details, selected());
        filter.oninput = () => populate(select.value);
        filter.onkeydown = event => {
            if (event.key === 'Enter' && !event.isComposing) {
                event.preventDefault();
                select.focus();
            }
        };
        select.addEventListener('change', () => {
            invalid = false;
            select.setCustomValidity('');
            const contact = selected();
            if (contact) supplier.value = contact.name;
            showContact(details, contact);
            populate(select.value);
        });
        supplier.addEventListener('input', () => {
            const resolve = directoryResolver(contacts, [supplier.value]);
            if (selected() && resolve(supplier.value) !== resolve(selected().name)) {
                select.value = '';
                showContact(details);
                populate('');
            } else updateHint();
        });
        select.validateSupplier = updates => {
            if (invalid) throw Error(select.validationMessage);
            if (!updates.supplierContactId || (String(master?.supplierContactId) === updates.supplierContactId
                && clean(master?.supplier) === clean(updates.supplier))) return;
            const contact = selected(), latest = this.getPartSupplierIndex().link(updates).contact;
            if (!contact || !latest || contactSnapshot(contact) !== contactSnapshot(latest)) {
                throw Error('連絡先が更新されています。部品の編集画面を開き直し、仕入先を確認してください。');
            }
        };
    };

    function openDialog(id, title) {
        if (document.getElementById(id)) return null;
        const dialog = node('dialog', document.body);
        dialog.id = id;
        dialog.className = 'part-catalog-dialog';
        const head = node('header', dialog);
        const heading = node('h2', head, title);
        heading.id = id + '-title';
        dialog.setAttribute('aria-labelledby', heading.id);
        const close = node('button', head, '閉じる');
        close.type = 'button';
        close.className = 'secondary-btn';
        close.onclick = () => dialog.close();
        dialog.addEventListener('close', () => dialog.remove(), { once: true });
        return { dialog, close };
    }

    function saveDirectoryContact(departmentId, original, values, choices, transfers, newId) {
        if (!values.name) throw Error('業者名を入力してください。');
        return store.runAtomicSaveBatch(() => {
            if (store.data.currentDepartmentId !== departmentId) throw Error('部署が変わりました。元の部署で業者一覧を開き直してください。');
            const contacts = store.activeData.partSuppliers ||= [];
            let saved;
            if (original) {
                const matches = contacts.filter(row => original.id == null || original.id === ''
                    ? contactKey(row) === contactKey(original) : String(row.id) === String(original.id));
                saved = matches[0];
                if (matches.length !== 1 || Object.keys(directoryLabels).some(key => clean(saved[key]) !== clean(original[key]))) {
                    throw Error('連絡先が変更されています。一覧に戻り、最新の内容から編集してください。');
                }
            }
            const resolve = directoryResolver(contacts, [values.name]);
            const key = directoryKey(values, resolve);
            if ((!saved || key !== directoryKey(saved, resolve)) && contacts.some(row => row !== saved && directoryKey(row, resolve) === key)) {
                throw Error('同じ業者・担当者または窓口の連絡先が既に登録されています。');
            }
            const index = saved ? contacts.indexOf(saved) : contacts.length;
            const planned = contacts.slice();
            planned[index] = values;
            const conflicts = currentConflicts(planned, contacts, index, resolve);
            if (!saved) {
                saved = { id: newId };
                contacts.push(saved);
            }
            updateContactValues(saved, values);
            applyCurrentChoices(contacts, conflicts, choices);
            applyPartTransfers(contacts, transfers, resolve);
            return saved.id;
        });
    }

    function formerContacts(row) {
        const entries = [];
        if (!Array.isArray(row.catalogContactKeys)) return entries;
        for (const key of row.catalogContactKeys) {
            try {
                const [name, identity] = JSON.parse(key);
                if (typeof name === 'string' && Array.isArray(identity)) entries.push({ name, identity, row });
            } catch { /* Ignore malformed historical keys. */ }
        }
        return entries;
    }

    // Terms not found in the contact have to match the same linked part.
    // Use this for both the directory result and the parts it actually shows.
    function remainingPartTerms(contact, query) {
        if (!clean(query)) return [];
        const terms = clean(query).normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
        const aliases = formerContacts(contact);
        const fields = directoryFields.map(key => normalized(contact[key]));
        for (const { name, identity } of aliases) fields.push(companyKey(name), normalized(identity[1]));
        const phones = [contact.phone, contact.mobile, contact.fax].map(phoneDigits);
        return terms.filter(term => !companyKey(contact.name).includes(companyKey(term))
            && !aliases.some(a => companyKey(a.name).includes(companyKey(term))) && !fields.some(value => value.includes(term))
            && !(/^[+\d().‐‑‒–—―ー-]+$/u.test(term) && phoneDigits(term) && phones.some(number => number.includes(phoneDigits(term)))));
    }

    function matchesLinkedPart(part, terms) {
        if (!terms.length) return true;
        const fields = [part.name, part.model, part.shelf, part.manufacturer, part.useLocation,
            ...(Array.isArray(part.seeds) ? part.seeds : []).flatMap(alias => [alias?.name, alias?.model])].map(normalized);
        return terms.every(term => fields.some(field => field.includes(term)));
    }

    function contactMatches(contact, query, linked = []) {
        const rest = remainingPartTerms(contact, query);
        return !rest.length || linked.some(part => matchesLinkedPart(part, rest));
    }

    function supplierPartsIndex(directory) {
        const parts = new Map(), suggestions = new Map(), retired = store.getRetiredPartFilter();
        const masters = store.activeData.partsMaster || [];
        const { duplicates, key } = MaintenanceStore.indexPartCards(masters);
        for (const part of masters) {
            const id = String(part.supplierContactId ?? '');
            if (retired(part.name, part.model)) continue;
            if (!id) {
                // Name-only imports are suggestions, never assignments. Require one
                // unambiguous company and one contact (or one designated current contact).
                const candidate = directory.suggestion(part.supplier);
                if (!candidate || !part.name || duplicates.has(key(part.name, part.model))) continue;
                if (!suggestions.has(candidate)) suggestions.set(candidate, []);
                suggestions.get(candidate).push(part);
                continue;
            }
            if (!directory.link(part).contact) continue;
            if (!parts.has(id)) parts.set(id, []);
            parts.get(id).push(part);
        }
        const linked = row => parts.get(String(row.id)) || [];
        linked.duplicate = part => duplicates.has(key(part.name, part.model));
        linked.unassigned = row => suggestions.get(row) || [];
        linked.matches = (row, query) => contactMatches(row, query, linked(row))
            || (suggestions.has(row) && contactMatches(row, query, suggestions.get(row)));
        return linked;
    }

    // Use the same company resolution for the contact detail and the company report.
    // Do not multiply orders by the number of contacts at a company.
    function companyOrderIndex(contacts, orders = store.activeData.partOrders || []) {
        const aliases = contacts.flatMap(formerContacts);
        const { resolve, byId } = supplierIndex(contacts, [...orders.map(o => o.supplier), ...aliases.map(a => a.name)]);
        const byCompany = new Map(), former = new Map();
        const active = new Map(), labels = new Map(), uncertain = new Set(), keys = new Map();
        const reliable = new Set(), linkedOrders = new Set();
        for (const contact of contacts) {
            const key = resolve(contact.name);
            if (key && !active.has(key)) active.set(key, clean(contact.name));
            if (key && byId.get(String(contact.id)) === contact) reliable.add(key);
        }
        for (const order of orders) {
            const key = resolve(order.supplier);
            if (key && (!labels.has(key) || companyKey(order.supplier) === key)) labels.set(key, clean(order.supplier));
        }
        for (const alias of aliases) {
            const key = resolve(alias.name);
            if (!former.has(key)) former.set(key, []);
            former.get(key).push(alias);
        }
        for (const order of orders) {
            const contact = byId.get(String(order.supplierContactId ?? ''));
            const original = resolve(order.supplier);
            // Trust a renamed contact only when the recorded company is one of its known names.
            const linked = contact && (!original || original === resolve(contact.name)
                || former.get(original)?.some(alias => alias.row === contact));
            if (linked) linkedOrders.add(order);
            let key = linked ? resolve(contact.name) : original;
            if (!linked && !clean(order.supplierContactId) && !active.has(key) && former.has(key)) {
                const possible = former.get(key).filter(({ identity: [kind, value] }) => !order.contact
                    || (kind === '担当' && normalized(order.contact) === value));
                const successors = new Set(possible.map(a => resolve(a.row.name)));
                const successor = successors.size === 1 && [...successors][0];
                if (successor && !resolve.ambiguous(key) && !resolve.ambiguous(successor)) key = successor;
                else uncertain.add(key);
            }
            keys.set(order, key);
            if (!key || resolve.ambiguous(key) || uncertain.has(key)) continue;
            if (!byCompany.has(key)) byCompany.set(key, []);
            byCompany.get(key).push(order);
        }
        return {
            ordersOf: row => byCompany.get(resolve(row.name)) || [],
            keyOf: row => resolve(row.name),
            groupOf: order => {
                const key = keys.get(order);
                if (!key) return { key: '', label: '仕入先未設定', note: '' };
                const check = resolve.ambiguous(key) || uncertain.has(key);
                const canConfirm = !check && reliable.has(key) && !!clean(order.supplier)
                    && (linkedOrders.has(order) || (!clean(order.supplierContactId) && resolve(order.supplier) === key));
                return { key, label: active.get(key) || labels.get(key) || clean(order.supplier), canConfirm,
                    note: check ? '要確認' : active.has(key) ? '' : '業者一覧外' };
            }
        };
    }

    P.getPartOrderCompanies = function (orders) {
        const { groupOf } = companyOrderIndex(store.activeData.partSuppliers || [], orders);
        return orders.map(groupOf);
    };

    // Match whole orders before checking deadlines. A supplier with multiple
    // contacts must share one filtered set, even after a contact handover.
    function filterCompanyOrders(ordersOf, match, query) {
        const terms = MaintenanceStore.normalizePartText(query).split(/\s+/).filter(Boolean);
        if (!terms.length) return ordersOf;
        const filtered = new Map();
        return row => {
            const orders = ordersOf(row);
            if (!orders.length) return orders;
            if (!filtered.has(orders)) filtered.set(orders, orders.filter(order => match(order, terms)));
            return filtered.get(orders);
        };
    }

    function supplierScopes(ordersOf, partsOf, directory, replenishment, today = MaintenanceStore.toLocalDateString()) {
        const orderStats = new Map();
        const { dueWeek } = MaintenanceStore.partDeliveryFilters(today);
        const hasOrders = (row, key) => {
            const orders = ordersOf(row);
            if (!orders.length) return false;
            if (!orderStats.has(orders)) {
                const stats = orders.map(o => MaintenanceStore.partOrderStatus(o, today));
                const days = new Set(orders.flatMap(o => MaintenanceStore.partDeliveryPlan(o).map(d => d.dueDate)));
                orderStats.set(orders, { pending: stats.some(s => s.remaining > 0), late: stats.some(s => s.overdue),
                    undated: days.has(''), dueToday: days.has(today), dueWeek: [...days].some(dueDate => dueWeek({ dueDate })) });
            }
            return orderStats.get(orders)[key];
        };
        return {
            all: ['すべて', () => true], current: ['現担当', row => isCurrent(row.current)],
            reorder: ['要発注', (row, search) => {
                const terms = remainingPartTerms(row, search);
                return partsOf(row).some(part => replenishment.has(part) && matchesLinkedPart(part, terms));
            }],
            pending: ['未入荷あり', row => hasOrders(row, 'pending')], late: ['納期超過', row => hasOrders(row, 'late')],
            dueToday: ['本日入荷予定', row => hasOrders(row, 'dueToday')],
            dueWeek: ['今日から7日', row => hasOrders(row, 'dueWeek')],
            undated: ['納期未定', row => hasOrders(row, 'undated')],
            assigned: ['部品指定あり', (row, search) => partsOf(row).length > 0 && contactMatches(row, search, partsOf(row))],
            unassigned: ['連絡先未指定の部品あり', (row, search) => partsOf.unassigned(row).length > 0
                && contactMatches(row, search, partsOf.unassigned(row))],
            review: ['担当者要確認', row => partsOf(row).some(part => directory.link(part).issue === '担当者要確認')],
            missing: ['連絡手段未登録', row => !hasContactMethod(row)]
        };
    }

    P.openPartSupplierDirectory = function ({ selectedId, query = '', scope = 'all', orderState = {}, orderQuery = '' } = {}) {
        const view = openDialog('part-supplier-directory', '業者一覧');
        if (!view) return;
        const { dialog, close } = view, departmentId = store.data.currentDepartmentId;
        const status = node('p', dialog);
        status.setAttribute('role', 'status');
        const content = node('div', dialog);
        let saving = false, isDirty = () => false, confirmation, refreshDay;
        const action = (parent, label, handler) => {
            const button = node('button', parent, label);
            button.type = 'button';
            button.className = 'secondary-btn';
            button.onclick = handler;
            return button;
        };
        const requestLeave = proceed => {
            if (saving || confirmation) return;
            if (!isDirty()) { proceed(); return; }
            const focus = document.activeElement;
            const prompt = node('section', dialog);
            prompt.setAttribute('role', 'alertdialog');
            prompt.setAttribute('aria-labelledby', 'supplier-discard-title');
            node('h2', prompt, '未保存の変更があります').id = 'supplier-discard-title';
            node('p', prompt, '入力した変更を破棄しますか？');
            const buttons = node('div', prompt);
            buttons.className = 'part-supplier-actions';
            const finish = discard => {
                prompt.remove(); confirmation = null;
                content.hidden = close.disabled = false;
                if (discard) proceed();
                else focus?.focus();
            };
            const keep = action(buttons, '編集に戻る', () => finish(false));
            action(buttons, '変更を破棄する', () => finish(true));
            confirmation = () => finish(false);
            content.hidden = close.disabled = true;
            keep.focus();
        };
        close.onclick = () => requestLeave(() => dialog.close());
        const escape = event => {
            event.preventDefault();
            event.stopPropagation();
            if (event.repeat) return;
            if (confirmation) confirmation();
            else requestLeave(() => dialog.close());
        };
        dialog.oncancel = escape;
        dialog.onkeydown = event => { if (event.key === 'Escape') escape(event); };
        const showList = (preferredId, message = '', revealContact = false) => {
            refreshDay = null;
            isDirty = () => false;
            content.replaceChildren();
            status.textContent = message;
            if (store.data.currentDepartmentId !== departmentId) {
                status.textContent = '部署が変わりました。業者一覧を開き直してください。';
                return;
            }
            const contacts = structuredClone(store.activeData.partSuppliers || []);
            let selected;
            const actions = node('div');
            actions.className = 'part-supplier-actions';
            const reports = node('div', content);
            reports.className = 'po-supplier-shortcuts';
            const openReport = showPerformance => {
                if (departmentId !== store.data.currentDepartmentId) return showList();
                this.openPartOrderers({
                    bySupplier: true, initialSearch: orderQuery, showPerformance,
                    onChange: () => {
                        if (dialog.open) showList(selected?.id, '注文の変更を反映しました。');
                    }
                });
            };
            const report = action(reports,'仕入先別注文',() => openReport(false));
            action(reports,'業者別の納期実績',() => openReport(true)).classList.add('po-performance-open');
            report.classList.add('po-open-suppliers');
            report.title = '全仕入先の注文件数と明細を表示';
            if (contacts.length) {
                const directory = supplierIndex(contacts);
                const partsOf = supplierPartsIndex(directory), companies = companyOrderIndex(contacts);
                const { keyOf } = companies;
                const match = this.partOrderMatcher(companies.groupOf);
                let ordersOf = filterCompanyOrders(companies.ordersOf, match, orderQuery);
                const pendingFor = store.getOpenPartOrderIndex();
                const list = node('div', content);
                list.className = 'supplier-directory-list';
                const left = node('div', list);
                const search = node('input', node('label', left, '業者を検索'));
                search.type = 'search'; search.placeholder = '業者名・旧社名・担当者・電話・部品名・型番・棚番';
                const byOrder = node('input', node('label', left, '注文から業者を探す'));
                byOrder.type = 'search'; byOrder.id = 'po-directory-order';
                byOrder.placeholder = '注文番号・システム発注番号・発注者・部品名・発注時の担当者';
                byOrder.value = orderQuery;
                const filters = node('div', left);
                filters.className = 'supplier-filters';
                filters.setAttribute('role', 'group');
                filters.setAttribute('aria-label', '連絡先の絞り込み');
                const quickScopes = new Set(['all', 'current', 'reorder', 'pending']);
                const moreFilters = node('details', left);
                moreFilters.className = 'supplier-more-filters';
                const moreLabel = node('summary', moreFilters);
                const more = node('div', moreFilters);
                more.className = 'supplier-filters';
                more.setAttribute('role', 'group');
                more.setAttribute('aria-label', '納期・担当者などの条件');
                const replenishment = this.getPartReplenishment(directory);
                let scopeDay = MaintenanceStore.toLocalDateString();
                let scopes = supplierScopes(ordersOf, partsOf, directory, replenishment, scopeDay);
                const dueScope = () => ['undated', 'dueToday', 'dueWeek'].includes(scope) ? scope : '';
                const initialTab = () => scope === 'late' ? 2 : (scope === 'pending' || dueScope()) ? 1 : undefined;
                if (!Object.hasOwn(scopes, scope)) scope = 'all';
                const preferred = contacts.find(row => String(row.id) === String(preferredId));
                // Keep an order search after a receipt. A newly saved contact,
                // however, must remain visible even without a matching purchase.
                if (revealContact && preferred && orderQuery.trim() && !ordersOf(preferred).length) {
                    orderQuery = byOrder.value = '';
                    orderState = {};
                    ordersOf = companies.ordersOf;
                    scopes = supplierScopes(ordersOf, partsOf, directory, replenishment, scopeDay);
                    status.textContent += ' 保存した連絡先を表示するため注文検索を解除しました。';
                }
                if (message && preferred && (revealContact || !orderQuery.trim())) {
                    if (!partsOf.matches(preferred, query)) query = '';
                    if (!scopes[scope][1](preferred, query)) {
                        scope = 'all';
                        status.textContent += ' 対象外になったため絞り込みを解除しました。';
                    }
                }
                search.value = query;
                const tools = node('div', left);
                tools.className = 'po-directory-summary';
                const count = node('p', tools);
                count.setAttribute('role', 'status');
                count.setAttribute('aria-live', 'polite');
                const clear = action(tools, '条件クリア', () => {
                    search.value = byOrder.value = '';
                    scope = 'all';
                    orderState = {};
                    filter(selected?.id);
                    search.focus({ preventScroll: true });
                });
                clear.classList.add('po-directory-clear');
                const hint = node('small', left);
                hint.className = 'po-directory-hint';
                const select = node('select', node('label', left, '業者・担当者'));
                actions.classList.add('supplier-tools');
                left.append(actions);
                const details = node('div', left);
                const manual = node('div', left);
                const linked = node('section', list);
                const edit = action(actions, '連絡先を編集', () => showEditor(selected));
                edit.className = 'primary-btn';
                let sorted = [], exporting = false;
                const current = () => {
                    const latest = store.activeData.partSuppliers || [];
                    if (departmentId !== store.data.currentDepartmentId || latest.length !== contacts.length
                        || latest.some((row, i) => contactSnapshot(row) !== contactSnapshot(contacts[i]))) {
                        showList(selected?.id, '登録情報が変わりました。最新の一覧で選び直してください。');
                        return false;
                    }
                    return true;
                };
                const copyContact = async (row, field) => {
                    if (!row || row !== selected || !current()) return;
                    const label = field ? directoryLabels[field] : '連絡先';
                    const text = field ? clean(row[field]) : Object.entries(directoryLabels)
                        .filter(([key]) => clean(row[key])).map(([key, title]) => title + '：' + clean(row[key])).join('\n');
                    try {
                        await navigator.clipboard.writeText(text);
                        if (selected === row && manual.isConnected) {
                            manual.replaceChildren();
                            status.textContent = label + 'をコピーしました。';
                        }
                    } catch {
                        if (row !== selected || !manual.isConnected) return;
                        manual.replaceChildren();
                        const field = node('textarea', node('label', manual, '自動コピーできませんでした。選択した' + label + 'をコピーしてください。'));
                        field.value = text; field.rows = 4; field.readOnly = true;
                        field.focus(); field.select();
                    }
                };
                const copy = action(actions, '連絡先をコピー', () => copyContact(selected));
                const download = action(actions, 'Excel出力', async () => {
                    if (exporting || !sorted.length || !current()) return;
                    // A receipt, date change or new part assignment can invalidate a filtered
                    // contact list even when none of the contact records themselves changed.
                    if (query.trim() || orderQuery.trim() || !['all', 'current', 'missing'].includes(scope)) {
                        const latestDirectory = supplierIndex(contacts);
                        const linkedNow = supplierPartsIndex(latestDirectory);
                        const latestOrders = companyOrderIndex(contacts);
                        const matching = filterCompanyOrders(latestOrders.ordersOf, this.partOrderMatcher(latestOrders.groupOf), orderQuery);
                        const check = supplierScopes(matching, linkedNow, latestDirectory,
                            scope === 'reorder' && this.getPartReplenishment(latestDirectory))[scope][1];
                        const latest = contacts.filter(row => (!orderQuery.trim() || matching(row).length)
                            && check(row, query) && linkedNow.matches(row, query));
                        const visible = new Set(sorted);
                        if (latest.length !== sorted.length || latest.some(row => !visible.has(row))) {
                            showList(null, '部品または注文が変わりました。最新の検索結果を確認してから再度出力してください。');
                            return;
                        }
                    }
                    exporting = download.disabled = true;
                    try {
                        const rows = sorted.map(c => directoryFields.map(key => clean(c[key])));
                        await this.exportPartsSheet('業者一覧', [Object.values(directoryLabels), ...rows],
                            [30, 18, 12, 36, 20, 20, 20, 38, 38]);
                        if (download.isConnected) status.textContent = '表示対象の連絡先 ' + rows.length + '件を出力しました。';
                    } catch (error) {
                        status.textContent = error.message || 'Excel出力に失敗しました。';
                    } finally {
                        exporting = false;
                        download.disabled = !sorted.length;
                    }
                });
                download.title = '検索と絞り込みに一致する連絡先を出力';
                select.onchange = () => {
                    selected = sorted[select.selectedIndex];
                    edit.disabled = copy.disabled = !selected;
                    showContact(details, selected, copyContact);
                    manual.replaceChildren();
                    linked.replaceChildren();
                    if (!selected) return;
                    const id = selected.id;
                    if (!directory.valid(selected)) {
                        node('p', details, '登録番号の重複や未設定があるため、部品との紐付けを確認してください。').className = 'po-danger';
                    } else if (!hasContactMethod(selected)) {
                        node('p', details, '電話・携帯・メール・FAXが未登録です。').className = 'po-danger';
                    }
                    if (orderState.id !== id) {
                        const prior = directory.byId.get(String(orderState.id ?? ''));
                        orderState = prior && ordersOf(prior) === ordersOf(selected)
                            ? { ...orderState, id } : { id, tab: initialTab() };
                    }
                    const saved = (message, article) => {
                        if (this.currentView === 'analysis') this.renderAnalysis();
                        if (this.currentView === 'dashboard') this.renderDashboard();
                        if (!dialog.open) return;
                        const prior = article?.closest('.po-vendor-results');
                        const index = prior ? [...prior.querySelectorAll('article')].indexOf(article) : -1;
                        const offset = prior && article.getBoundingClientRect().top;
                        const tab = orderState.tab;
                        showList(id, message);
                        const results = dialog.querySelector('.po-vendor-results');
                        const rows = results?.querySelectorAll('article');
                        if (index < 0 || !rows?.length || orderState.tab !== tab) {
                            dialog.scrollTop = 0;
                            return;
                        }
                        // Keep the next line near the same point, even past the first 20 orders.
                        const next = rows[Math.min(index, rows.length - 1)];
                        next.tabIndex = -1;
                        next.focus({ preventScroll: true });
                        results.scrollTop += next.getBoundingClientRect().top - offset;
                        dialog.scrollTop += next.getBoundingClientRect().top - offset;
                    };
                    const terms = remainingPartTerms(selected, query);
                    const assigned = partsOf(selected).filter(part => scope !== 'reorder' || replenishment.has(part));
                    const parts = assigned.filter(part => matchesLinkedPart(part, terms))
                        .sort((a, b) => Number(replenishment.has(b)) - Number(replenishment.has(a))
                            || clean(a.name).localeCompare(clean(b.name), 'ja') || clean(a.model).localeCompare(clean(b.model), 'ja'));
                    const needs = parts.filter(part => replenishment.has(part));
                    const available = needs.map(part => replenishment.get(part)).filter(row => !row.warning);
                    const suggested = partsOf.unassigned(selected).filter(part => matchesLinkedPart(part, terms));
                    if (suggested.length && ['all', 'current', 'unassigned'].includes(scope)) {
                        const start = action(linked, '連絡先未指定の部品を確認（' + suggested.length + '件）', () => {
                            if (current()) showAssignments(selected, suggested);
                        });
                        start.classList.add('po-assign-open');
                    }
                    if (needs.length && scope !== 'unassigned') {
                        const block = node('div', linked);
                        block.className = 'po-reorder-info';
                        node('strong', block, '要発注 ' + needs.length + '部品');
                        if (available.length) {
                            const start = action(block, 'まとめて発注を記録（' + available.length + '件）', () => {
                                if (current()) this.openPartOrderBatch(available, { departmentId, saved, reload: message => showList(id, message) });
                            });
                            start.classList.add('po-batch-open');
                        }
                        if (available.length !== needs.length) node('small', block,
                            '確認が必要な' + (needs.length - available.length) + '部品は対象外です。下の部品一覧で確認してください。');
                    }
                    this.renderSupplierOrders(linked, ordersOf(selected), {
                        departmentId, saved, state: orderState, dueScope: dueScope(), match,
                        orderQuery: orderQuery.trim(), companyName: selected.name,
                        openSchedule: (initialStatus, startInCalendar) => {
                            if (!current()) return;
                            const key = keyOf(selected);
                            if (companyOrderIndex(contacts).keyOf(selected) !== key) {
                                return showList(id, '仕入先が変わりました。最新の一覧で選び直してください。');
                            }
                            this.openPartOrderers({ bySupplier: true, schedule: true, startInCalendar, initialGroup: key,
                                initialSearch: [orderQuery.trim(), orderState.query].filter(Boolean).join(' '), initialStatus,
                                onChange: () => saved('入荷予定の変更を反映しました。') });
                        }
                    });
                    if (orderQuery.trim()) {
                        const orders = linked.querySelector('.po-vendor-orders');
                        const note = node('small', linked, 'この連絡先の登録部品（注文検索の対象外）');
                        note.className = 'po-contact-parts-note';
                        linked.prepend(orders, note);
                    }
                    const partTitle = scope === 'reorder' ? 'この連絡先の要発注部品' : 'この連絡先を指定した部品';
                    node('h3', linked, partTitle + '（' + parts.length + (terms.length ? ' / ' + assigned.length : '') + '件）');
                    if (terms.length && assigned.length > parts.length) {
                        action(linked, '検索を解除して全' + assigned.length + '件を表示', () => {
                            search.value = '';
                            filter(id);
                            search.focus();
                        }).classList.add('po-clear-part-search');
                    }
                    if (scopes.review[1](selected)) {
                        node('p', linked, '別の現担当が登録されています。部品ごとに担当者を確認してください。').className = 'po-danger';
                        const handoff = action(linked, '現担当への引き継ぎを確認', () => {
                            if (!current()) return;
                            showEditor(selected);
                            const first = content.querySelector('.part-transfers input');
                            if (first) {
                                status.textContent = '引き継ぐ部品だけを選んで保存してください。すでに記録した注文の発注先は変わりません。';
                                first.focus();
                                first.scrollIntoView({ block: 'center' });
                            } else {
                                status.textContent = '引き継ぎ先を特定できません。現担当の登録内容を確認してください。';
                            }
                        });
                        handoff.classList.add('po-handoff');
                    }
                    if (!parts.length) return;
                    const partList = node('ul', linked);
                    const openPart = part => {
                        if (!current()) return;
                        const latest = store.getPartMaster(part.name, part.model);
                        if (!latest || store.isPartRetired(part.name, part.model) || directory.link(latest).contact !== selected) {
                            showList(id, '部品の登録情報が変わりました。最新の一覧で選び直してください。');
                            return;
                        }
                        dialog.close(); dialog.remove();
                        this.openPartMasterModal(part.name, part.model || '');
                        const panel = document.getElementById('modal-content');
                        const back = action(panel, '業者一覧に戻る', () => {
                            if (this.requestCloseModal() && store.data.currentDepartmentId === departmentId) {
                                this.openPartSupplierDirectory({ selectedId: id, query, scope, orderState, orderQuery });
                            }
                        });
                        panel.prepend(back);
                    };
                    for (const part of parts) {
                        const item = node('li', partList);
                        const name = [part.name, part.model].filter(Boolean).join('　');
                        if (partsOf.duplicate(part)) node('strong', item, name + '（部品名・型番が重複）').className = 'po-danger';
                        else action(item, name, () => openPart(part));
                        if (part.shelf) node('small', item, '棚番 ' + part.shelf);
                        if (partsOf.duplicate(part)) continue;
                        const need = replenishment.get(part), unit = part.unit || '個';
                        const gap = need?.gap || MaintenanceStore.partReorderGap(part, pendingFor(part));
                        const quantity = value => value == null ? '要確認' : value + unit;
                        const stock = MaintenanceStore.partStockBalance(part), used = MaintenanceStore.partStockBalance(part, 'used');
                        node('small', item, '未使用 ' + quantity(stock) + ' ／ 中古 ' + quantity(used) + ' ／ 未入荷 '
                            + quantity(Number.isSafeInteger(gap.incoming) ? gap.incoming : null)
                            + (gap.incoming && pendingFor(part).some(o => String(o.supplierContactId || '') !== String(selected.id))
                                ? '（全窓口合計）' : '')
                            + (need ? ' ／ ' + (gap.incoming ? '追加必要 ' : '要発注 ') + quantity(gap.required)
                                + (need.warning ? '（' + need.warning + '）' : '') : '')).className = need ? 'po-reorder-need' : 'po-vendor-stock';
                const quote = action(item, '見積依頼メール', () => {
                    if (current()) this.openPartOutlookDraft({ part, contactId: id, departmentId });
                });
                quote.classList.add('po-mail-action');
                quote.setAttribute('aria-label', name + 'の見積依頼メール');
                    }
                    if (!orderQuery.trim() && (scope === 'reorder' || terms.length)) {
                        const orders = linked.querySelector('.po-vendor-orders');
                        if (orders) linked.append(orders);
                    }
                };
                const filter = id => {
                    const today = MaintenanceStore.toLocalDateString();
                    if (scopeDay !== today || orderQuery !== byOrder.value) {
                        if (scopeDay !== today) status.textContent = '日付が変わったため、入荷予定と納期超過を更新しました。';
                        orderQuery = byOrder.value;
                        ordersOf = filterCompanyOrders(companies.ordersOf, match, orderQuery);
                        scopeDay = today;
                        scopes = supplierScopes(ordersOf, partsOf, directory, replenishment, today);
                    }
                    query = search.value;
                    const hasOrderFilter = !!orderQuery.trim();
                    const matches = contacts.filter(row => (!hasOrderFilter || ordersOf(row).length) && partsOf.matches(row, query));
                    for (const tab of [...filters.children, ...more.children]) {
                        const [label, check] = scopes[tab.dataset.scope];
                        tab.textContent = label + ' ' + matches.filter(row => check(row, query)).length;
                        tab.setAttribute('aria-pressed', String(tab.dataset.scope === scope));
                    }
                    moreLabel.textContent = quickScopes.has(scope)
                        ? 'さらに絞り込む（納期・担当者など）'
                        : '絞り込み中　' + scopes[scope][0];
                    select.replaceChildren();
                    sorted = fillSupplierSelect(select, matches.filter(row => scopes[scope][1](row, query)));
                    if (id != null && sorted.some(row => String(row.id) === String(id))) select.value = String(id);
                    select.disabled = !sorted.length;
                    download.disabled = exporting || !sorted.length;
                    const filtered = !!query.trim() || scope !== 'all' || hasOrderFilter;
                    count.textContent = hasOrderFilter ? new Set(sorted.map(keyOf)).size + '社 ／ 連絡先 ' + sorted.length + '件'
                        : filtered ? '検索結果 ' + sorted.length + '件 / 全' + contacts.length + '件' : '登録済みの連絡先　' + contacts.length + '件';
                    clear.hidden = !filtered;
                    hint.hidden = !hasOrderFilter;
                    hint.textContent = sorted.length ? '注文は会社単位で検索します。発注時の窓口は注文の明細で確認できます。'
                        : '該当する連絡先がありません。上の「仕入先別注文」では一覧外の注文も検索できます。';
                    report.title = hasOrderFilter ? '注文の検索語を引き継ぎ、一覧外を含むすべての仕入先を表示' : '全仕入先の注文件数と明細を表示';
                    select.onchange();
                };
                moreFilters.open = !quickScopes.has(scope);
                for (const key of Object.keys(scopes)) {
                    const tab = action(quickScopes.has(key) ? filters : more, '', () => {
                        scope = key;
                        orderState = { tab: initialTab(),
                            id: selected?.id, query: orderState.query };
                        filter(selected?.id);
                    });
                    tab.dataset.scope = key;
                    if (['pending', 'late', 'dueToday', 'dueWeek', 'undated'].includes(key)) tab.title = 'この条件の注文がある会社の連絡先を表示';
                    if (key === 'reorder') tab.title = '未発注の不足品、または入荷後も不足する部品を指定した連絡先を表示';
                    if (key === 'unassigned') tab.title = '同じ仕入先の部品で、連絡先の候補を1件に絞れるものを表示';
                    if (key === 'review') tab.title = '別の現担当が登録されている部品の連絡先を表示';
                }
                search.oninput = () => filter(selected?.id);
                byOrder.oninput = () => {
                    orderState = { tab: initialTab(), id: selected?.id };
                    filter(selected?.id);
                };
                refreshDay = () => {
                    if (list.isConnected && scopeDay !== MaintenanceStore.toLocalDateString()) filter(selected?.id);
                };
                filter(preferredId);
            } else {
                node('p', content, '登録された連絡先はありません。');
                content.append(actions);
            }
            action(actions, '新規登録', () => showEditor(null));
        };
        const showAssignments = (contact, parts) => {
            content.replaceChildren();
            status.textContent = '選択した部品にこの連絡先を設定します。過去の注文や在庫は変わりません。';
            const form = node('form', content);
            const fields = node('fieldset', form);
            fields.className = 'part-supplier-editor';
            node('legend', fields, '連絡先を設定する部品を選択');
            node('h3', fields, contactLabel(contact));
            node('p', fields, [contact.phone, contact.mobile, contact.email, contact.fax && 'FAX ' + contact.fax].filter(Boolean).join('　'));
            const block = node('section', fields);
            block.className = 'part-transfers';
            const all = node('input', node('label', block, '表示中の部品をすべて選択'));
            all.type = 'checkbox';
            const list = node('div', block);
            const key = part => JSON.stringify([part.stockCardId, part.name, part.model || '', part.unit || '個', part.supplier, part.shelf]);
            const entries = parts.map(part => {
                const label = node('label', list), check = node('input', label);
                check.type = 'checkbox';
                node('span', label, [partLabel(part), part.shelf && '棚番 ' + part.shelf, part.supplier].filter(Boolean).join(' ／ '));
                return { check, identity: key(part) };
            });
            const buttons = node('div', fields);
            buttons.className = 'part-supplier-actions';
            action(buttons, '一覧に戻る', () => requestLeave(() => showList(contact.id)));
            const save = node('button', buttons);
            save.type = 'submit'; save.className = 'primary-btn';
            const selected = () => entries.filter(entry => entry.check.checked);
            isDirty = () => selected().length > 0;
            const update = () => {
                const count = selected().length;
                save.disabled = !count;
                save.textContent = count + '部品に連絡先を設定';
                all.checked = count === entries.length;
                all.indeterminate = count > 0 && count < entries.length;
            };
            all.onchange = () => { for (const entry of entries) entry.check.checked = all.checked; update(); };
            list.onchange = update;
            update();
            form.onsubmit = async event => {
                event.preventDefault();
                const chosen = selected().map(entry => entry.identity);
                if (!chosen.length || saving || confirmation || !form.isConnected) return;
                saving = fields.disabled = close.disabled = true;
                status.textContent = '保存中…';
                try {
                    await store.runAtomicSaveBatch(() => {
                        if (store.data.currentDepartmentId !== departmentId) throw Error('元の部署で開き直してください。');
                        const current = supplierIndex(store.activeData.partSuppliers || []);
                        const target = current.byId.get(String(contact.id));
                        if (!target || contactSnapshot(target) !== contactSnapshot(contact)) throw Error('連絡先が変わりました。一覧で選び直してください。');
                        const available = new Map(supplierPartsIndex(current).unassigned(target).map(part => [key(part), part]));
                        if (chosen.some(id => !available.has(id))) throw Error('部品または仕入先が変わりました。一覧で選び直してください。');
                        for (const id of chosen) {
                            const part = available.get(id);
                            part.supplier = target.name;
                            part.supplierContactId = target.id;
                        }
                    });
                } catch (error) {
                    status.textContent = error.message || '連絡先を設定できませんでした。';
                    dialog.scrollTop = 0;
                    return;
                } finally { saving = fields.disabled = close.disabled = false; }
                if (this.currentView === 'analysis') this.renderAnalysis();
                if (this.currentView === 'dashboard') this.renderDashboard();
                showList(contact.id, chosen.length + '部品に連絡先を設定しました。');
                dialog.scrollTop = 0;
            };
            dialog.scrollTop = 0;
            all.focus();
        };
        const showEditor = contact => {
            const original = contact && { ...contact };
            content.replaceChildren();
            status.textContent = '';
            const form = node('form', content);
            const fields = node('fieldset', form);
            fields.className = 'part-supplier-editor';
            node('legend', fields, contact ? '連絡先を編集' : '連絡先を新規登録');
            const grid = node('div', fields);
            grid.className = 'part-catalog-fields';
            for (const [key, label] of Object.entries(directoryLabels)) {
                const wrap = node('label', grid, key === 'name' ? label + '（必須）' : label);
                const value = clean(contact?.[key]);
                const multiline = key === 'purpose' || key === 'extra';
                const input = node(key === 'current' ? 'select' : multiline ? 'textarea' : 'input', wrap);
                input.name = key;
                if (key === 'current') {
                    input.add(new Option('指定なし', ''));
                    input.add(new Option('現担当', isCurrent(value) ? value : '○'));
                    if (value && !isCurrent(value)) input.add(new Option(value, value));
                }
                if (multiline) { input.rows = 2; wrap.className = 'part-supplier-wide'; }
                if (key === 'email') input.inputMode = 'email';
                if (['phone', 'fax', 'mobile'].includes(key)) input.inputMode = 'tel';
                input.required = key === 'name';
                input.value = value;
            }
            const initial = Object.fromEntries(new FormData(form));
            const candidates = node('div', fields);
            const current = node('div', fields);
            const choices = new Map(), transfers = new Map(), newId = newContactId();
            const transferBox = node('div', fields);
            const readValues = () => Object.fromEntries(directoryFields.map(key => [key, clean(form.elements.namedItem(key).value)]));
            const review = () => {
                const values = readValues();
                const contacts = store.activeData.partSuppliers || [];
                const index = contact ? contacts.findIndex(row => original.id != null && original.id !== ''
                    ? String(row.id) === String(original.id) : contactKey(row) === contactKey(original)) : contacts.length;
                if (index < 0 || store.data.currentDepartmentId !== departmentId) return;
                const planned = contacts.slice();
                planned[index] = { ...values, id: original?.id || newId };
                const resolve = directoryResolver(contacts, [values.name]);
                const conflicts = currentConflicts(planned, contacts, index, resolve);
                const refreshTransfers = () => {
                    const projected = planned.map(row => ({ ...row }));
                    const decided = conflicts.filter(c => choices.get(c.key));
                    applyCurrentChoices(projected, decided, choices);
                    const changed = new Set([String(planned[index].id)]);
                    for (const c of decided) for (const i of c.indices) changed.add(String(planned[i].id));
                    showPartTransfers(transferBox, projected, changed, transfers, resolve);
                };
                chooseCurrentContacts(current, planned, conflicts, choices, refreshTransfers);
                refreshTransfers();
                candidates.replaceChildren();
                const phones = [values.phone, values.mobile].map(phoneDigits).filter(Boolean);
                const matches = contacts.filter((row, i) => i !== index && (
                    directoryKey(row, resolve) === directoryKey(values, resolve)
                    || (values.email && normalized(row.email) === normalized(values.email))
                    || [row.phone, row.mobile].some(number => phones.includes(phoneDigits(number)))));
                if (!matches.length) return;
                const block = node('div', candidates);
                block.className = 'part-review-notice';
                node('strong', block, '登録済みの連絡先の候補');
                for (const row of matches) {
                    const info = [contactLabel(row), row.phone, row.mobile, row.email].filter(Boolean);
                    action(block, [...new Set(info)].join('　'), () => requestLeave(() => showEditor(row)));
                }
            };
            grid.oninput = grid.onchange = review;
            review();
            isDirty = () => transfers.size > 0 || directoryFields.some(key => form.elements.namedItem(key).value !== initial[key])
                || [...current.querySelectorAll('select')].some(select => select.value && select.value !== 'all');
            const actions = node('div', fields);
            actions.className = 'part-supplier-actions';
            action(actions, 'キャンセル', () => requestLeave(() => showList(original?.id)));
            const save = node('button', actions, '保存');
            save.type = 'submit';
            save.className = 'primary-btn';
            form.onsubmit = async event => {
                event.preventDefault();
                if (saving) return;
                const values = readValues();
                review();
                saving = fields.disabled = close.disabled = true;
                status.textContent = '保存中…';
                try {
                    const id = await saveDirectoryContact(departmentId, original, values, choices, transfers, newId);
                    showList(id, '連絡先を保存しました。' + (transfers.size ? ' 部品' + transfers.size + '件の担当者を変更しました。' : ''), true);
                    if (this.currentView === 'analysis') this.renderAnalysis();
                    content.querySelector('select')?.focus();
                } catch (error) { status.textContent = error.message || '連絡先を保存できませんでした。'; }
                finally { saving = fields.disabled = close.disabled = false; }
            };
            form.elements.namedItem('name').focus();
        };
        showList(selectedId);
        dialog.showModal();
        this.watchPartReportDay(dialog, () => refreshDay?.());
    };

    function showFieldDifference(parent, row, current, key, title, refresh) {
        const label = node('label', parent);
        const checkbox = node('input', label);
        checkbox.type = 'checkbox'; checkbox.name = key;
        checkbox.checked = row.fields.has(key);
        checkbox.onchange = () => {
            if (checkbox.checked) row.fields.add(key);
            else row.fields.delete(key);
            refresh();
        };
        node('strong', label, title);
        node('span', label, `現在　${clean(current[key]) || '（空欄）'}`);
        node('span', label, `Excel　${clean(row.source[key]) || '（空欄）'}`);
    }

    function showLinkReview(parent, review, planned) {
        parent.replaceChildren();
        const { resolve } = review;
        const { valid } = supplierIndex(planned);
        for (const row of review.parts) {
            const name = row.source.supplier;
            const updating = row.fields.has('supplier');
            const choice = row.linkManual;
            row.linkManual = '';
            if (!name || row.skipped || (row.changes.includes('supplier') && !updating)
                || (!updating && clean(row.part?.supplierContactId))) continue;
            const manual = row.part?.supplierContactId === '';
            const ambiguous = resolve.ambiguous(name);
            const options = planned.filter(c => valid(c) && sameSupplierChoice(name, c.name, resolve));
            if (!manual && !ambiguous && (options.length < 2 || preferredContact(options))) continue;
            if (!options.length) continue;
            const label = node('label', parent, partLabel(row.source) + (manual ? '　連絡先の手動解除を保持' : '　連絡先を確認してください'));
            const select = node('select', label);
            select.className = 'part-link-choice';
            select.add(new Option('連絡先を指定しない', ''));
            fillSupplierSelect(select, options);
            if (options.some(c => String(c.id) === choice)) row.linkManual = choice;
            select.value = row.linkManual;
            select.onchange = () => { row.linkManual = select.value; };
        }
    }

    function showPartReview(parent, review) {
        const changed = review.parts.filter(row => row.changes.length);
        if (!changed.length) return;
        node('h3', parent, `部品の変更候補（${changed.length}件）`);
        node('p', parent, '項目ごとに選べます。登録済みの在庫・下限・補充目標・単位・単価は、チェックした項目だけ更新します。新規部品は選択済みです。');
        if (changed.some(row => row.changes.includes('stock') || row.changes.includes('usedStock'))) node('small', parent, '在庫の増減は未使用・中古別に本日の入出庫に記録します。入荷待ちの部品の未使用在庫を増やすときは、部品カードで登録してください。');
        for (const row of changed) {
            const details = node('details', parent);
            details.className = 'part-field-review';
            const summary = node('summary', details);
            const refresh = () => {
                const label = !row.part ? '新規・' + row.fields.size + '項目を取込'
                    : row.fields.size ? `${row.fields.size}項目を更新` : '登録内容を保持';
                summary.textContent = `${partLabel(row.source)}　（${label}）`;
            };
            refresh();
            for (const key of row.changes) {
                showFieldDifference(details, row, row.part || {}, key, partLabels[key], () => { refresh(); review.refreshLinks(); });
                if (key === 'supplier' && row.part?.supplierContactId) node('small', details, '仕入先を更新すると、業者連絡先も新しい仕入先に合わせて選び直します。');
            }
        }
    }

    function showContactReview(parent, review) {
        const links = node('div', parent), transfers = node('div', parent);
        review.refreshLinks = () => showLinkReview(links, review, review.originals);
        if (!review.rows.length) { review.refreshLinks(); return; }
        node('h3', parent, '業者連絡先の取り込み確認');
        node('p', parent, '行を開いて取り込み先を選びます。登録済みの値は、チェックした項目だけExcelの値に更新します。');
        if (review.rows.some(row => row.target === 'skip')) node('p', parent, '「取り込まない」の行を追加するには「新規登録」、登録済みの担当者に結び付けるにはその連絡先を選んでください。');
        const currentBox = node('div', parent);
        const refreshCurrent = () => {
            const planned = review.originals.map(c => ({ ...c }));
            const changed = new Set();
            for (const row of review.rows) {
                if (row.target === 'new') {
                    planned.push({ ...row.source, id: row.newId });
                    changed.add(row.newId);
                } else if (row.target !== 'skip') {
                    Object.assign(planned[row.target], contactUpdates(row));
                    if (row.fields.has('current')) changed.add(String(planned[row.target].id));
                }
            }
            const conflicts = currentConflicts(planned, review.originals, undefined, review.resolve);
            chooseCurrentContacts(currentBox, planned, conflicts, review.currentChoices, refreshCurrent);
            applyCurrentChoices(planned, conflicts.filter(c => review.currentChoices.get(c.key)), review.currentChoices);
            showLinkReview(links, review, planned);
            const excluded = new Set(review.parts.filter(row => row.fields.has('supplier')).map(row => catalogPartKey(row.source)));
            showPartTransfers(transfers, planned, changed, review.transfers, review.resolve, excluded);
        };
        review.refreshLinks = refreshCurrent;
        refreshCurrent();
        for (const row of review.rows) {
            const details = node('details', parent);
            details.className = 'part-contact-review';
            const summary = node('summary', details);
            const refreshTitle = () => {
                const label = row.target === 'new' ? '新規登録' : row.target === 'skip' ? (row.candidates.length ? '取り込まない・候補あり' : '取り込まない')
                    : row.fields.size ? `${row.fields.size}項目を更新` : '登録内容を保持';
                summary.textContent = `${contactLabel(row.source)}　（${label}）`;
            };
            refreshTitle();
            details.ontoggle = () => {
                if (!details.open || details.querySelector('select')) return;
                const select = node('select', node('label', details, 'この行の取り込み先'));
                select.add(new Option('取り込まない', 'skip'));
                select.add(new Option('新規登録', 'new'));
                const order = new Set([...row.candidates, ...review.originals.keys()]);
                for (const i of order) select.add(new Option((row.candidates.includes(i) ? '候補　' : '') + contactLabel(review.originals[i]), String(i)));
                select.value = row.target;
                const diff = node('div', details);
                const renderDiff = () => {
                    diff.replaceChildren();
                    const current = review.originals[Number(row.target)];
                    if (!current) { showContact(diff, row.source); return; }
                    for (const key of directoryFields) {
                        if (!Object.hasOwn(row.source, key) || clean(current[key]) === clean(row.source[key])) continue;
                        showFieldDifference(diff, row, current, key, directoryLabels[key], () => {
                            refreshTitle();
                            refreshCurrent();
                        });
                    }
                    if (!diff.childElementCount) node('p', diff, 'Excelと登録内容は一致しています。');
                };
                select.onchange = () => { row.target = select.value; row.fields.clear(); refreshTitle(); renderDiff(); refreshCurrent(); };
                renderDiff();
            };
        }
    }

    function showDuplicateRows(parent, groups, onChange) {
        if (!groups?.length) return;
        node('h3', parent, `Excel内の重複（${groups.length}件）`);
        for (const group of groups) {
            const block = node('div', parent);
            block.className = 'part-review-notice';
            node('strong', block, `${group.title}　${group.sheet}の${group.lines.join('・')}行目`);
            if (!group.conflicts.length) node('p', block, '同じ内容と空欄の補足を1件にまとめました。');
            for (const field of group.conflicts) {
                const select = node('select', node('label', block, field.label));
                select.add(new Option('取り込む値を選択してください', ''));
                field.options.forEach(({ value, lines }, i) => {
                    select.add(new Option(`${lines.join('・')}行目　${clean(value) || '（空欄）'}`, String(i)));
                });
                select.value = field.selected ?? '';
                select.onchange = () => {
                    field.selected = select.value || null;
                    if (field.selected !== null) group.source[field.key] = field.options[field.selected].value;
                    onChange();
                };
            }
        }
    }

    function showInferredNames(parent, rows, refresh) {
        if (!rows.length) return;
        const box = node('section', parent);
        box.className = 'part-review-notice po-fill-review';
        node('strong', box, '業者名が空欄の行（' + rows.length + '件）');
        node('p', box, '直前の業者名を使うか、行を取り込まないかを選んでください。');
        const picks = [];
        for (const row of rows) {
            const label = node('label', box);
            node('b', label, row.sheet + ' ' + row.line + '行目　' + contactLabel({ ...row.values, name: '' }));
            node('small', label, '補完候補　' + row.values.name + '（' + row.inferredFrom + '行目）');
            const select = node('select', label);
            select.name = 'catalog-fill';
            select.add(new Option('選択してください', ''));
            select.add(new Option(row.inferredFrom + '行目の「' + row.values.name + '」で補完', 'apply'));
            select.add(new Option('この行を取り込まない', 'skip'));
            select.value = row.fillChoice || '';
            select.onchange = () => { row.fillChoice = select.value; refresh(); };
            picks.push(select);
        }
        if (rows.length > 1) {
            for (const [name, choice] of [['すべて補完', 'apply'], ['空欄の行をすべて除外', 'skip']]) {
                const button = node('button', box, name);
                button.type = 'button'; button.className = 'secondary-btn';
                button.onclick = () => {
                    rows.forEach((row, index) => { row.fillChoice = picks[index].value = choice; });
                    refresh();
                };
            }
        }
    }

    P.openPartsCatalogImport = function () {
        const view = openDialog('part-catalog-import', '部品・業者のExcel取込');
        if (!view) return;
        const { dialog, close } = view, departmentId = store.data.currentDepartmentId;
        const department = store.data.departments.find(d => String(d.id) === String(departmentId));
        node('p', dialog, `取り込み先　${department?.name || departmentId}`).className = 'po-catalog-destination';
        const steps = node('ol', dialog);
        steps.className = 'po-import-steps';
        steps.setAttribute('aria-label', 'Excel取込の手順');
        for (const label of ['ファイル選択', '内容を確認', '取り込む']) node('li', steps, label);
        const showStep = step => Array.from(steps.children).forEach((item, index) => {
            if (index === step) item.setAttribute('aria-current', 'step');
            else item.removeAttribute('aria-current');
        });
        showStep(0);
        node('p', dialog, 'ファイルを選ぶと、保存前に内容を確認できます。同じ部品名・型番の行は現在の登録内容と比較し、空欄は上書きしません。').className = 'po-catalog-explain';
        const label = node('label', dialog, '部品表・業者一覧（.xlsx）');
        label.className = 'po-catalog-source';
        const input = node('input', label);
        input.type = 'file'; input.accept = '.xlsx'; input.id = 'part-catalog-file';
        const status = node('p', dialog); status.setAttribute('role', 'status');
        const sheetBox = node('section', dialog);
        const duplicateBox = node('section', dialog);
        const reviewBox = node('section', dialog);
        const apply = node('button', dialog, '取り込む'); apply.className = 'primary-btn'; apply.disabled = true;
        let prepared, review, saving = false;
        const preview = () => {
            const revising = !!review;
            reviewBox.replaceChildren();
            review = null;
            apply.disabled = !!unresolvedDuplicates(prepared);
            if (apply.disabled) {
                status.textContent = '重複行に異なる値があります。取り込む値を選ぶと登録内容と比較できます。';
                return;
            }
            review = prepareCatalogReview(prepared);
            showContactReview(reviewBox, review);
            showPartReview(reviewBox, review);
            status.textContent = revising ? '重複行の選択が変わりました。更新する項目を再度確認してください。'
                : `部品 ${prepared.parts.length}件、業者連絡先 ${prepared.suppliers.length}件を読み込みました。`;
        };
        const showSheets = sheets => {
            node('h3', sheetBox, '取り込むシート');
            const choices = [], omitted = new Set();
            let fillRows = [], settings, fills;
            const update = () => {
                prepared = review = null;
                apply.disabled = true;
                duplicateBox.replaceChildren();
                reviewBox.replaceChildren();
                try {
                    if (fillRows.some(row => !row.fillChoice)) {
                        status.textContent = '業者名の補完を確認すると、取り込み内容を比較できます。';
                        return;
                    }
                    prepared = combineCatalogSheets(choices.filter(c => c.check.checked).map(c => c.sheet), omitted);
                    showDuplicateRows(duplicateBox, prepared.duplicates, preview);
                    preview();
                } catch (error) { status.textContent = error.message; }
            };
            const refreshSheets = () => {
                const rows = choices.filter(c => c.check.checked).flatMap(c => c.sheet.rows);
                fillRows = rows.filter(row => row.inferredFrom);
                fills.replaceChildren();
                showInferredNames(fills, fillRows, update);
                settings.replaceChildren();
                const keys = Object.keys(inventoryLabels).filter(key => rows.some(row => clean(row.values[key])));
                if (keys.length) {
                    node('h3', settings, '比較する在庫・単価の項目');
                    node('small', settings, '登録済みの値は下の部品ごとに選んだ場合だけ更新します。kgは数量・単価をg単位に換算します。');
                    const options = node('div', settings);
                    options.className = 'po-catalog-fields';
                    for (const key of keys) {
                        const label = node('label', options);
                        const check = node('input', label);
                        check.type = 'checkbox'; check.name = 'catalog-column'; check.value = key;
                        check.checked = !omitted.has(key);
                        check.onchange = () => {
                            if (check.checked) omitted.delete(key);
                            else omitted.add(key);
                            update();
                        };
                        node('span', label, inventoryLabels[key]);
                    }
                    if (keys.includes('unit')) node('small', settings, '管理単位を外すと、単位がある行の数量と単価も除外します。');
                }
                update();
            };
            for (const sheet of sheets) {
                if (sheet.skipped) { node('p', sheetBox, sheet.name + '　対象外　' + sheet.skipped); continue; }
                const label = node('label', sheetBox);
                const check = node('input', label);
                check.type = 'checkbox'; check.name = 'catalog-sheet'; check.checked = true;
                check.onchange = refreshSheets;
                node('strong', label, sheet.name + '　' + sheet.kind + ' ' + (sheet.error || sheet.rows.length + '件'));
                choices.push({ sheet, check });
            }
            if (choices.length > 1) node('small', sheetBox, 'シートの選択を変えると、下の確認内容を作り直します。');
            settings = node('section', sheetBox);
            fills = node('div', sheetBox);
            refreshSheets();
        };
        dialog.oncancel = event => { if (saving) event.preventDefault(); };
        input.onchange = async () => {
            const file = input.files[0];
            apply.disabled = true; prepared = review = null; status.textContent = file ? '読み込み中…' : '';
            sheetBox.replaceChildren();
            duplicateBox.replaceChildren();
            reviewBox.replaceChildren();
            steps.lastElementChild.textContent = '取り込む';
            showStep(0);
            if (!file) return;
            try {
                const data = await this.readPartsCatalog(file, { previewSheets: true });
                if (input.files[0] !== file || !dialog.open) return;
                showStep(1);
                if (data.sheets) { showSheets(data.sheets); return; }
                prepared = data;
                showDuplicateRows(duplicateBox, data.duplicates, preview);
                preview();
            } catch (error) { if (input.files[0] === file) status.textContent = error.message; }
        };
        apply.onclick = async () => {
            if (!prepared || !review || saving) return;
            saving = true; apply.disabled = input.disabled = close.disabled = sheetBox.inert = duplicateBox.inert = reviewBox.inert = true;
            showStep(2);
            try {
                const result = await this.importPartsCatalog(prepared, departmentId, review);
                const contacts = result.contacts;
                status.textContent = `保存しました。部品は新規 ${result.added}件、更新 ${result.updated}件、変更なし ${result.unchanged}件。業者連絡先は新規 ${contacts.added}件、更新 ${contacts.updated}件、変更なし ${contacts.unchanged}件、取り込まない ${contacts.skipped}件。`
                    + (result.skipped ? ` アーカイブ・削除済みの部品 ${result.skipped}件は対象外です。` : '');
                if (result.transferred) status.textContent += ' 部品' + result.transferred + '件の担当者を変更しました。';
                steps.lastElementChild.textContent = '取込完了';
                input.value = '';
                prepared = null;
                sheetBox.replaceChildren();
                duplicateBox.replaceChildren();
                reviewBox.replaceChildren();
                this.updateDataLists(); this.renderAnalysis();
            } catch (error) {
                showStep(1);
                status.textContent = error.message;
                if (String(store.data.currentDepartmentId) === String(departmentId) && error.code === 'CATALOG_REVIEW_STALE') {
                    preview();
                    status.textContent = '部品または業者一覧の最新の内容を表示しました。取り込み先と項目を再度確認してください。';
                }
                status.scrollIntoView({ block: 'nearest' });
            }
            finally { saving = false; close.disabled = input.disabled = sheetBox.inert = duplicateBox.inert = reviewBox.inert = false; apply.disabled = !prepared || !review; }
        };
        dialog.showModal();
    };
})();
