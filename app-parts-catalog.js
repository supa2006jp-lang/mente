(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const partColumns = { name: ['品名', '部品名'], model: ['型番', '型番・スペック'], manufacturer: ['メーカー'],
        useLocation: ['使用箇所'], supplier: ['商社', '主要仕入先', '仕入先'], remarks: ['備考', '備考・管理メモ'] };
    const supplierColumns = { name: ['業者名', '会社名'], current: ['現担当'], contact: ['担当', '担当者'], email: ['アドレス', 'メールアドレス'],
        mobile: ['携帯', '携帯電話'], phone: ['電話', '電話番号'], purpose: ['要件'], fax: ['FAX'], extra: ['補足'] };
    const contactLabels = { contact: '担当者', current: '現担当', email: 'メール', mobile: '携帯', phone: '電話', fax: 'FAX', purpose: '要件', extra: '補足' };
    const clean = value => String(value ?? '').trim();
    const normalized = value => clean(value).normalize('NFKC').toLowerCase().replace(/\s+/g, '');
    const companyKey = value => normalized(value).replace(/^(?:株式会社|有限会社|\(株\)|\(有\))|(?:株式会社|有限会社|\(株\)|\(有\))$/gu, '');
    const contactKey = row => JSON.stringify([normalized(row.name), row.contact ? ['担当', normalized(row.contact)]
        : ['窓口', normalized(row.email || row.phone || row.mobile || row.fax)]]);
    const node = (tag, parent, value) => {
        const element = document.createElement(tag);
        if (value != null) element.textContent = value;
        if (parent) parent.append(element);
        return element;
    };

    function readTable(sheets, columns, required, preferredName) {
        const matches = [];
        for (const sheet of sheets) {
            const index = sheet.rows.findIndex(row => required.every(key => row.some(cell => columns[key].some(label => normalized(cell) === normalized(label)))));
            if (index < 0) continue;
            const header = sheet.rows[index];
            const positions = Object.fromEntries(Object.entries(columns).map(([key, labels]) =>
                [key, header.findIndex(cell => labels.some(label => normalized(cell) === normalized(label)))]));
            matches.push({ name: sheet.name, rows: sheet.rows.slice(index + 1), positions, header });
        }
        return matches.find(table => table.name === preferredName) || matches[0];
    }

    function readRow(row, table) {
        const result = {};
        for (const [key, pos] of Object.entries(table.positions)) {
            const value = clean(row[pos]);
            if (value) result[key] = value;
        }
        return result;
    }

    P.readPartsCatalog = async function (file) {
        const { workbookSheets } = await this.parseHistoryImportWorkbook(await file.arrayBuffer());
        const partsTable = readTable(workbookSheets, partColumns, ['name', 'model'], 'リスト');
        const supplierTable = readTable(workbookSheets, supplierColumns, ['name', 'contact'], '業者一覧');
        if (!partsTable && !supplierTable) throw Error('「品名・型番」または「業者名・担当」の見出しがあるシートを選んでください。');
        const parts = [];
        for (const row of partsTable?.rows || []) {
            const part = readRow(row, partsTable);
            if (part.name) parts.push(part);
            else if (Object.keys(part).length) throw Error(`部品表の${row.sourceRow}行目に品名がありません。`);
        }
        const suppliers = new Map();
        if (supplierTable) {
            let previousName = '', previousRow = -1;
            const mapped = new Set(Object.values(supplierTable.positions));
            for (const row of supplierTable.rows) {
                const contact = readRow(row, supplierTable);
                const notes = row.flatMap((value, i) => !mapped.has(i) && clean(value)
                    ? [supplierTable.header[i] ? `${supplierTable.header[i]}　${clean(value)}` : clean(value)] : []);
                if (notes.length) contact.extra = [contact.extra, ...notes].filter(Boolean).join('\n');
                if (!contact.name) {
                    if (!Object.keys(contact).some(key => key !== 'current')) continue;
                    if (row.sourceRow !== previousRow + 1 || !previousName) throw Error(`業者一覧の${row.sourceRow}行目の業者名を確認してください。`);
                    contact.name = previousName;
                }
                previousName = contact.name;
                previousRow = row.sourceRow;
                if (supplierTable.positions.current >= 0) contact.current = clean(row[supplierTable.positions.current]);
                const key = contactKey(contact), existing = suppliers.get(key);
                if (existing?.extra && contact.extra && existing.extra !== contact.extra) contact.extra = existing.extra + '\n' + contact.extra;
                suppliers.set(key, { ...existing, ...contact });
            }
        }
        if (!parts.length && !suppliers.size) throw Error('取り込む部品・業者連絡先がありません。');
        return { parts, suppliers: [...suppliers.values()] };
    };

    function matchContact(contacts, supplier) {
        const same = contacts.filter(row => companyKey(row.name) === companyKey(supplier));
        if (same.length === 1) return same[0];
        const current = same.filter(row => /^[○〇◯✓✔]$/u.test(clean(row.current)));
        return current.length === 1 ? current[0] : null;
    }

    P.importPartsCatalog = function (catalog, departmentId) {
        return store.runAtomicSaveBatch(() => {
            if (String(store.data.currentDepartmentId) !== String(departmentId)) throw Error('部署が変わりました。取り込み先の部署でExcelを選び直してください。');
            const contacts = store.activeData.partSuppliers ||= [];
            const byKey = new Map(contacts.map(contact => [contactKey(contact), contact]));
            for (const source of catalog.suppliers) {
                const key = contactKey(source), saved = byKey.get(key);
                if (saved) Object.assign(saved, source);
                else {
                    const contact = { ...source, id: crypto.randomUUID() };
                    contacts.push(contact);
                    byKey.set(key, contact);
                }
            }
            const result = { added: 0, updated: 0, unchanged: 0, skipped: 0 };
            const retired = store.getRetiredPartFilter();
            for (const { name, model = '', ...fields } of catalog.parts) {
                if (retired(name, model)) { result.skipped++; continue; }
                const existing = store.getPartMaster(name, model);
                if (fields.supplier) {
                    const selected = existing?.supplierContactId && contacts.find(row => row.id === existing.supplierContactId);
                    const keep = selected && companyKey(selected.name) === companyKey(fields.supplier);
                    const contact = keep ? selected : matchContact(contacts, fields.supplier);
                    if (keep && companyKey(existing.supplier) === companyKey(fields.supplier)) fields.supplier = existing.supplier;
                    if (contact || existing?.supplierContactId) fields.supplierContactId = contact?.id || '';
                }
                if (existing && Object.entries(fields).every(([key, value]) => existing[key] === value)) { result.unchanged++; continue; }
                if (!existing) {
                    const units = [...store.getRecordedPartUnits(name, model)];
                    if (units.length) {
                        const unit = this.getMaintenancePartUnit(units[0]);
                        if (units.some(old => MaintenanceStore.partUnitFactor(old, unit) === null)) {
                            throw Error(`「${name}」の使用履歴に複数の単位があります。部品カードで管理単位を確認してください。`);
                        }
                        fields.unit = unit;
                    }
                }
                store.updatePartMaster(existing?.name ?? name, existing?.model ?? model, fields);
                result[existing ? 'updated' : 'added']++;
            }
            return result;
        });
    };

    function showContact(parent, contact) {
        parent.replaceChildren();
        if (!contact) return;
        const details = node('dl', parent);
        details.className = 'part-contact-details';
        for (const [key, label] of Object.entries(contactLabels)) {
            if (!contact[key]) continue;
            node('dt', details, label);
            node('dd', details, contact[key]);
        }
    }

    function contactLabel(contact) {
        return [contact.name, contact.contact || contact.phone || contact.email, contact.current && '現担当'].filter(Boolean).join('　');
    }

    P.appendPartSupplierDetails = function (card, contact) {
        const details = node('details', card);
        details.className = 'part-supplier-disclosure';
        node('summary', details, '仕入先の連絡先' + (contact.contact ? '　' + contact.contact : ''));
        showContact(node('div', details), contact);
    };

    function fillSupplierSelect(select, contacts) {
        const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name, 'ja') || Number(!!b.current) - Number(!!a.current)
            || clean(a.contact).localeCompare(clean(b.contact), 'ja'));
        for (const contact of sorted) select.add(new Option(contactLabel(contact), contact.id));
    }

    P.setupPartSupplierSelect = function (master) {
        const select = document.getElementById('pm-supplier-contact');
        const supplier = document.getElementById('pm-supplier');
        const details = document.getElementById('pm-contact-details');
        const contacts = store.activeData.partSuppliers || [];
        fillSupplierSelect(select, contacts);
        select.value = master?.supplierContactId || '';
        const selected = () => contacts.find(contact => contact.id === select.value);
        showContact(details, selected());
        select.addEventListener('change', () => {
            const contact = selected();
            if (contact) supplier.value = contact.name;
            showContact(details, contact);
        });
        supplier.addEventListener('input', () => {
            if (selected() && companyKey(supplier.value) !== companyKey(selected().name)) {
                select.value = '';
                showContact(details);
            }
        });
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

    P.openPartSupplierDirectory = function () {
        const view = openDialog('part-supplier-directory', '業者一覧');
        if (!view) return;
        const { dialog } = view, contacts = store.activeData.partSuppliers || [];
        if (contacts.length) {
            node('p', dialog, `登録済みの連絡先　${contacts.length}件`);
            const select = node('select', dialog);
            select.setAttribute('aria-label', '業者・担当者');
            fillSupplierSelect(select, contacts);
            const details = node('div', dialog);
            const render = () => showContact(details, contacts.find(row => row.id === select.value));
            select.onchange = render;
            render();
        } else node('p', dialog, '「Excel取込」から業者一覧を取り込んでください。');
        dialog.showModal();
    };

    P.openPartsCatalogImport = function () {
        const view = openDialog('part-catalog-import', '部品・業者のExcel取込');
        if (!view) return;
        const { dialog, close } = view, departmentId = store.data.currentDepartmentId;
        const department = store.data.departments.find(d => String(d.id) === String(departmentId));
        node('p', dialog, `取り込み先　${department?.name || departmentId}`);
        node('p', dialog, '同じ品名・型番の部品は、Excelで入力されている項目を更新します。在庫数と単価は引き継ぎます。業者の連絡先は担当者別に登録します。');
        const label = node('label', dialog, '部品表・業者一覧（.xlsx）');
        const input = node('input', label);
        input.type = 'file'; input.accept = '.xlsx'; input.id = 'part-catalog-file';
        const status = node('p', dialog); status.setAttribute('role', 'status');
        const apply = node('button', dialog, '取り込む'); apply.className = 'primary-btn'; apply.disabled = true;
        let prepared, saving = false;
        dialog.oncancel = event => { if (saving) event.preventDefault(); };
        input.onchange = async () => {
            const file = input.files[0];
            apply.disabled = true; prepared = null; status.textContent = file ? '読み込み中…' : '';
            if (!file) return;
            try {
                const data = await this.readPartsCatalog(file);
                if (input.files[0] !== file || !dialog.open) return;
                prepared = data; apply.disabled = false;
                status.textContent = `部品 ${data.parts.length}件、業者連絡先 ${data.suppliers.length}件を取り込みます。`;
            } catch (error) { if (input.files[0] === file) status.textContent = error.message; }
        };
        apply.onclick = async () => {
            if (!prepared || saving) return;
            saving = true; apply.disabled = input.disabled = close.disabled = true;
            try {
                const result = await this.importPartsCatalog(prepared, departmentId);
                status.textContent = `保存しました。部品は新規 ${result.added}件、更新 ${result.updated}件、変更なし ${result.unchanged}件。業者連絡先 ${prepared.suppliers.length}件。`
                    + (result.skipped ? ` アーカイブ・削除済みの部品 ${result.skipped}件は対象外です。` : '');
                prepared = null;
                this.updateDataLists(); this.renderAnalysis();
            } catch (error) { status.textContent = error.message; }
            finally { saving = false; close.disabled = input.disabled = false; apply.disabled = !prepared; }
        };
        dialog.showModal();
    };
})();
