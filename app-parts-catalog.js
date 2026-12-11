(function () {
    'use strict';
    const P = MaintenanceApp.prototype;
    const partColumns = { name: ['品名', '部品名'], model: ['型番', '型番・スペック'], manufacturer: ['メーカー'],
        useLocation: ['使用箇所'], supplier: ['商社', '主要仕入先', '仕入先'], shelf: ['棚番', '棚番号'], remarks: ['備考', '備考・管理メモ'] };
    const partLabels = { manufacturer: 'メーカー', useLocation: '使用箇所', supplier: '仕入先', shelf: '棚番', remarks: '備考' };
    const supplierColumns = { name: ['業者名', '会社名'], current: ['現担当'], contact: ['担当', '担当者'], email: ['アドレス', 'メールアドレス'],
        mobile: ['携帯', '携帯電話'], phone: ['電話', '電話番号'], purpose: ['要件'], fax: ['FAX'], extra: ['補足'] };
    const contactLabels = { contact: '担当者', current: '現担当', email: 'メール', mobile: '携帯', phone: '電話', fax: 'FAX', purpose: '要件', extra: '補足' };
    const directoryLabels = { name: '業者名', ...contactLabels };
    const clean = value => String(value ?? '').trim();
    const isCurrent = value => /^[○〇◯✓✔]$/u.test(clean(value));
    const newContactId = () => globalThis.crypto?.randomUUID?.() || 'supplier-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const normalized = value => clean(value).normalize('NFKC').toLowerCase().replace(/\s+/g, '');
    const companyKey = value => normalized(value).replace(/^(?:株式会社|有限会社|\(株\)|\(有\))|(?:株式会社|有限会社|\(株\)|\(有\))$/gu, '') || normalized(value);
    const phoneDigits = value => normalized(value).replace(/[^0-9]/g, '');
    const phoneKey = value => phoneDigits(value) || normalized(value);
    // Keep the old spelling in catalogContactKeys so older workbooks can still find renamed contacts.
    const contactKey = row => JSON.stringify([normalized(row.name), row.contact ? ['担当', normalized(row.contact)]
        : ['窓口', normalized(row.email || row.phone || row.mobile || row.fax)]]);
    const directoryKey = row => JSON.stringify([companyKey(row.name), clean(row.contact) ? ['担当', normalized(row.contact)]
        : ['窓口', normalized(row.email) || phoneKey(row.phone || row.mobile || row.fax)]]);
    const partLabel = row => row.model ? `${row.name} [${row.model}]` : row.name;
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

    function catalogPartKey(part) {
        const master = store.getPartMaster(part.name, part.model) || part;
        return MaintenanceStore.partIdentityKey(master.name, master.model);
    }

    function groupCatalogRows(rows, getKey, labels, sheet, duplicates) {
        const groups = new Map();
        for (const row of rows) {
            const key = getKey(row.values);
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(row);
        }
        return [...groups.values()].map(group => {
            const source = { ...group[0].values };
            if (group.length === 1) return source;
            const conflicts = [];
            for (const [key, label] of Object.entries(labels)) {
                const options = new Map();
                for (const { values, line } of group) {
                    if (!Object.hasOwn(values, key)) continue;
                    const value = values[key];
                    let identity = value;
                    if (key === 'name' || key === 'supplier') identity = companyKey(value);
                    if (['phone', 'mobile', 'fax'].includes(key)) identity = phoneKey(value);
                    if (key === 'current' && isCurrent(value)) identity = '○';
                    if (!options.has(identity)) options.set(identity, { value, lines: [] });
                    options.get(identity).lines.push(line);
                }
                const alternatives = [...options.values()];
                if (alternatives.length === 1) source[key] = alternatives[0].value;
                if (alternatives.length > 1) conflicts.push({ key, label, options: alternatives, selected: null });
            }
            const title = labels === partLabels ? partLabel(source) : contactLabel(source);
            duplicates.push({ sheet, title, source, lines: group.map(row => row.line), conflicts });
            return source;
        });
    }

    P.readPartsCatalog = async function (file) {
        const { workbookSheets } = await this.parseHistoryImportWorkbook(await file.arrayBuffer());
        const partsTable = readTable(workbookSheets, partColumns, ['name', 'model'], 'リスト');
        const supplierTable = readTable(workbookSheets, supplierColumns, ['name', 'contact'], '業者一覧');
        if (!partsTable && !supplierTable) throw Error('「品名・型番」または「業者名・担当」の見出しがあるシートを選んでください。');
        const parts = [];
        for (const row of partsTable?.rows || []) {
            const part = readRow(row, partsTable);
            if (part.name) parts.push({ values: part, line: row.sourceRow });
            else if (Object.keys(part).length) throw Error(`部品表の${row.sourceRow}行目に品名がありません。`);
        }
        const suppliers = [];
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
                suppliers.push({ values: contact, line: row.sourceRow });
            }
        }
        if (!parts.length && !suppliers.length) throw Error('取り込む部品・業者連絡先がありません。');
        const duplicates = [];
        return {
            parts: groupCatalogRows(parts, catalogPartKey, partLabels, partsTable?.name || '部品表', duplicates),
            suppliers: groupCatalogRows(suppliers, directoryKey, directoryLabels, supplierTable?.name || '業者一覧', duplicates),
            duplicates
        };
    };

    function matchContact(contacts, supplier) {
        const same = contacts.filter(row => companyKey(row.name) === companyKey(supplier));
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

    function prepareContactReview(sources, contacts) {
        const originals = contacts.map(row => ({ ...row, catalogContactKeys: [...(row.catalogContactKeys || [])] }));
        const rows = sources.map(source => {
            const key = contactKey(source), identity = directoryKey(source);
            const exact = [], related = [];
            originals.forEach((row, i) => {
                if (directoryKey(row) === identity || row.catalogContactKeys.includes(key)) exact.push(i);
                else if (companyKey(source.name) === companyKey(row.name)
                    || ['email', 'contact'].some(k => source[k] && normalized(source[k]) === normalized(row[k]))
                    || ['phone', 'mobile', 'fax'].some(k => phoneDigits(source[k]) && phoneDigits(source[k]) === phoneDigits(row[k]))) related.push(i);
            });
            const target = exact.length === 1 ? String(exact[0]) : originals.length ? 'skip' : 'new';
            return { source, target, candidates: [...exact, ...related], fields: new Set() };
        });
        return { originals, rows, currentChoices: new Map() };
    }

    function updateContactValues(saved, values) {
        const previousKey = saved.name && contactKey(saved);
        if (saved.id == null || saved.id === '') saved.id = newContactId();
        else if (values.name && values.name !== saved.name) {
            for (const part of store.activeData.partsMaster || []) {
                if (part.supplierContactId != null && String(part.supplierContactId) === String(saved.id)) part.supplier = values.name;
            }
        }
        Object.assign(saved, values);
        if (previousKey && previousKey !== contactKey(saved)) saved.catalogContactKeys = [...new Set([...(saved.catalogContactKeys || []), previousKey])];
    }

    function contactUpdates({ source, fields }) {
        return Object.fromEntries([...fields].filter(key => directoryFields.includes(key) && Object.hasOwn(source, key))
            .map(key => [key, source[key]]));
    }

    function currentConflicts(contacts, originals, editingIndex) {
        const companies = new Map();
        contacts.forEach((row, index) => {
            if (!isCurrent(row.current)) return;
            const company = companyKey(row.name);
            if (!companies.has(company)) companies.set(company, []);
            companies.get(company).push(index);
        });
        const conflicts = [];
        for (const [company, indices] of companies) {
            if (indices.length < 2) continue;
            const changed = indices.some(i => !isCurrent(originals[i]?.current) || companyKey(originals[i]?.name) !== company);
            if (editingIndex === undefined ? !changed : !indices.includes(editingIndex)) continue;
            const key = JSON.stringify(indices.map(i => [i, directoryKey(contacts[i])]));
            conflicts.push({ key, indices, changed });
        }
        return conflicts;
    }

    function chooseCurrentContacts(parent, contacts, conflicts, choices) {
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
            select.onchange = () => choices.set(key, select.value);
            node('small', block, '連絡先を指定済みの部品は、その担当者を引き継ぎます。');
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

    function applyContactReview(contacts, review) {
        const summary = { added: 0, updated: 0, unchanged: 0, skipped: 0 };
        const byCompany = new Map(), used = new Set();
        if (!review.rows.length) return { byCompany, summary };
        if (contacts.length !== review.originals.length
            || contacts.some((row, i) => contactSnapshot(row) !== contactSnapshot(review.originals[i]))) {
            const error = Error('確認中に業者一覧が変更されました。最新の内容と比較してください。');
            error.code = 'CATALOG_REVIEW_STALE';
            throw error;
        }
        for (const { source, target, fields } of review.rows) {
            const company = companyKey(source.name);
            if (!byCompany.has(company)) byCompany.set(company, []);
            if (target === 'skip') { summary.skipped++; continue; }
            let saved;
            if (target === 'new') {
                if (contacts.some(row => directoryKey(row) === directoryKey(source))) {
                    throw Error(`「${contactLabel(source)}」は登録済みです。既存の連絡先を選んでください。`);
                }
                saved = { ...source, id: newContactId() };
                contacts.push(saved);
                summary.added++;
            } else {
                saved = contacts[Number(target)];
                if (!saved || used.has(saved)) throw Error('同じ連絡先が複数の行で選ばれています。取り込み先を確認してください。');
                const values = contactUpdates({ source, fields });
                const nextKey = directoryKey({ ...saved, ...values });
                if (nextKey !== directoryKey(saved) && contacts.some(row => row !== saved && directoryKey(row) === nextKey)) {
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
        applyCurrentChoices(contacts, currentConflicts(contacts, review.originals), review.currentChoices);
        return { byCompany, summary };
    }

    function partSnapshot(part, retired) {
        return JSON.stringify([retired, part?.name, part?.model, part?.supplierContactId, ...Object.keys(partLabels).map(key => clean(part?.[key]))]);
    }

    function prepareCatalogReview(catalog) {
        const review = prepareContactReview(catalog.suppliers, store.activeData.partSuppliers || []);
        const retired = store.getRetiredPartFilter();
        review.parts = catalog.parts.map(source => {
            const part = store.getPartMaster(source.name, source.model);
            const skipped = retired(source.name, source.model);
            const changes = !part || skipped ? [] : Object.keys(partLabels).filter(key => {
                if (!clean(source[key])) return false;
                if (key === 'supplier') return companyKey(part.supplier) !== companyKey(source.supplier);
                return clean(part[key]) !== clean(source[key]);
            });
            const fields = new Set(changes.filter(key => !clean(part[key]) && !(key === 'supplier' && clean(part.supplierContactId))));
            return { source, part, changes, fields, snapshot: partSnapshot(part, skipped) };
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
            const result = { added: 0, updated: 0, unchanged: 0, skipped: 0 };
            for (const row of plan.parts) {
                const { name, model = '', ...fields } = row.source;
                if (retired(name, model)) { result.skipped++; continue; }
                const existing = store.getPartMaster(name, model);
                for (const key of row.changes) if (!row.fields.has(key)) delete fields[key];
                if (fields.supplier) {
                    const selectedId = existing?.supplierContactId;
                    const selected = !row.fields.has('supplier') && selectedId != null && selectedId !== ''
                        && contacts.find(contact => String(contact.id) === String(selectedId));
                    const company = companyKey(fields.supplier);
                    const reviewed = byCompany.get(company);
                    const useDirectory = !reviewed || (reviewed.length && reviewed.every(row => companyKey(row.name) === company));
                    const contact = selected || (useDirectory ? matchContact(contacts, fields.supplier) : preferredContact(reviewed));
                    if (selected) fields.supplier = companyKey(existing.supplier) === companyKey(selected.name) ? existing.supplier : selected.name;
                    else if (contact && companyKey(fields.supplier) !== companyKey(contact.name)) fields.supplier = contact.name;
                    else if (existing && !row.fields.has('supplier')) fields.supplier = existing.supplier;
                    if (contact || selectedId != null && selectedId !== '') fields.supplierContactId = contact?.id ?? '';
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
            return review ? { ...result, contacts: summary } : result;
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
        return [contact.name, contact.contact || contact.phone || contact.email, isCurrent(contact.current) ? '現担当' : contact.current].filter(Boolean).join('　');
    }

    P.getPartOrderGroups = function (parts) {
        const contacts = new Map((store.activeData.partSuppliers || []).filter(row => row.id != null && row.id !== '')
            .map(row => [String(row.id), row]));
        const groups = new Map();
        parts.forEach((part, index) => {
            const vendor = contacts.get(String(part.supplierContactId ?? ''));
            const name = clean(vendor?.name) || clean(part.supplier);
            const key = companyKey(name);
            if (!groups.has(key)) groups.set(key, { supplier: name || '仕入先未設定', rows: [] });
            const group = groups.get(key);
            if (vendor?.name) group.supplier = vendor.name;
            group.rows.push({
                index, name: part.name, model: part.model || '', stock: Number(part.stock) || 0,
                minStock: Number(part.minStock), unit: part.unit || '個', shelf: clean(part.shelf),
                contact: clean(vendor?.contact), phone: clean(vendor?.phone) || clean(vendor?.mobile)
            });
        });
        return [...groups.values()].sort((a, b) => a.supplier.localeCompare(b.supplier, 'ja'));
    };

    P.exportPartOrderWorkbook = async function (groups) {
        await window.maintenanceLazyFeatures.loadZip();
        const headers = ['仕入先', '部品名', '型番', '現在庫', '下限数', '単位', '棚番', '担当者', '電話番号'];
        const widths = [28, 30, 24, 13, 13, 10, 16, 19, 22];
        const rows = [headers];
        for (const { supplier, rows: items } of groups) {
            for (const item of items) rows.push([supplier, item.name, item.model, item.stock, item.minStock,
                item.unit, item.shelf, item.contact, item.phone]);
        }
        const sheetNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        const relNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
        const packageNS = 'http://schemas.openxmlformats.org/package/2006/relationships';
        const type = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
        const sheetRows = rows.map((row, i) => {
            const cells = row.map((value, j) => {
                const ref = String.fromCharCode(65 + j) + (i + 1);
                if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${ref}"><v>${value}</v></c>`;
                // Literal strings preserve leading zeros in phone numbers and model codes.
                const text = this.escapeHtml(String(value).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g, ''));
                return `<c r="${ref}" s="${i ? 0 : 1}" t="inlineStr"><is><t xml:space="preserve">${text}</t></is></c>`;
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
                <sheets><sheet name="発注リスト" sheetId="1" r:id="rId1"/></sheets>
            </workbook>`),
            file('xl/_rels/workbook.xml.rels', `<Relationships xmlns="${packageNS}">
                <Relationship Id="rId1" Type="${relNS}/worksheet" Target="worksheets/sheet1.xml"/>
                <Relationship Id="rId2" Type="${relNS}/styles" Target="styles.xml"/>
            </Relationships>`),
            file('xl/styles.xml', `<styleSheet xmlns="${sheetNS}">
                <fonts count="2"><font><sz val="11"/><name val="Yu Gothic"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Yu Gothic"/></font></fonts>
                <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
                    <fill><patternFill patternType="solid"><fgColor rgb="FF175D63"/></patternFill></fill></fills>
                <borders count="1"><border/></borders>
                <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
                <cellXfs count="2"><xf xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
                    <xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/></cellXfs>
                <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
            </styleSheet>`),
            file('xl/worksheets/sheet1.xml', `<worksheet xmlns="${sheetNS}">
                <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
                <cols>${widths.map((width, i) => `<col min="${i+1}" max="${i+1}" width="${width}" customWidth="1"/>`).join('')}</cols>
                <sheetData>${sheetRows.join('')}</sheetData><autoFilter ref="A1:I${rows.length}"/>
            </worksheet>`)
        ]);
        const link = node('a', document.body);
        link.download = `発注リスト_${this.getLocalDateString()}.xlsx`;
        link.href = URL.createObjectURL(new Blob([zip], { type: type + '.sheet' }));
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };

    P.appendPartSupplierDetails = function (card, contact) {
        const details = node('details', card);
        details.className = 'part-supplier-disclosure';
        node('summary', details, '仕入先の連絡先' + (contact.contact ? '　' + contact.contact : ''));
        showContact(node('div', details), contact);
    };

    function fillSupplierSelect(select, contacts) {
        const sorted = [...contacts].sort((a, b) => clean(a.name).localeCompare(clean(b.name), 'ja') || Number(isCurrent(b.current)) - Number(isCurrent(a.current))
            || clean(a.contact).localeCompare(clean(b.contact), 'ja'));
        for (const contact of sorted) select.add(new Option(contactLabel(contact), contact.id ?? ''));
        return sorted;
    }

    P.setupPartSupplierSelect = function (master) {
        const select = document.getElementById('pm-supplier-contact');
        const supplier = document.getElementById('pm-supplier');
        const details = document.getElementById('pm-contact-details');
        const contacts = store.activeData.partSuppliers || [];
        fillSupplierSelect(select, contacts);
        select.value = master?.supplierContactId ?? '';
        const selected = () => select.value && contacts.find(contact => String(contact.id) === select.value);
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

    function saveDirectoryContact(departmentId, original, values, choices) {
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
            const key = directoryKey(values);
            if ((!saved || key !== directoryKey(saved)) && contacts.some(row => row !== saved && directoryKey(row) === key)) {
                throw Error('同じ業者・担当者または窓口の連絡先が既に登録されています。');
            }
            const index = saved ? contacts.indexOf(saved) : contacts.length;
            const planned = contacts.slice();
            planned[index] = values;
            const conflicts = currentConflicts(planned, contacts, index);
            if (!saved) {
                saved = { id: newContactId() };
                contacts.push(saved);
            }
            updateContactValues(saved, values);
            applyCurrentChoices(contacts, conflicts, choices);
            return saved.id;
        });
    }

    function contactMatches(contact, query) {
        const terms = clean(query).normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
        const fields = directoryFields.map(key => normalized(contact[key]));
        const phones = [contact.phone, contact.mobile, contact.fax].map(phoneDigits);
        return terms.every(term => fields.some(value => value.includes(term))
            || (/^[+\d().‐‑‒–—―ー-]+$/u.test(term) && phoneDigits(term) && phones.some(number => number.includes(phoneDigits(term)))));
    }

    P.openPartSupplierDirectory = function ({ selectedId, query = '' } = {}) {
        const view = openDialog('part-supplier-directory', '業者一覧');
        if (!view) return;
        const { dialog, close } = view, departmentId = store.data.currentDepartmentId;
        const content = node('div', dialog);
        const status = node('p', dialog);
        status.setAttribute('role', 'status');
        let saving = false, isDirty = () => false, confirmation;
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
        const showList = (preferredId, message = '') => {
            isDirty = () => false;
            content.replaceChildren();
            status.textContent = message;
            if (store.data.currentDepartmentId !== departmentId) {
                status.textContent = '部署が変わりました。業者一覧を開き直してください。';
                return;
            }
            const contacts = store.activeData.partSuppliers || [];
            let selected;
            const actions = node('div');
            actions.className = 'part-supplier-actions';
            if (contacts.length) {
                const search = node('input', node('label', content, '業者を検索'));
                search.type = 'search'; search.placeholder = '業者名・担当者・電話番号など';
                if (message && preferredId != null && !contacts.some(row => String(row.id) === String(preferredId) && contactMatches(row, query))) query = '';
                search.value = query;
                const count = node('p', content);
                count.setAttribute('aria-live', 'polite');
                const select = node('select', node('label', content, '業者・担当者'));
                const details = node('div', content);
                const linked = node('section', content);
                const edit = action(actions, '連絡先を編集', () => showEditor(selected));
                edit.className = 'primary-btn';
                let sorted = [];
                select.onchange = () => {
                    selected = sorted[select.selectedIndex];
                    edit.disabled = !selected;
                    showContact(details, selected);
                    linked.replaceChildren();
                    if (!selected) return;
                    const retired = store.getRetiredPartFilter();
                    const parts = (store.activeData.partsMaster || []).filter(part => selected.id != null && selected.id !== ''
                        && part.supplierContactId != null && String(part.supplierContactId) === String(selected.id) && !retired(part.name, part.model))
                        .sort((a, b) => clean(a.name).localeCompare(clean(b.name), 'ja') || clean(a.model).localeCompare(clean(b.model), 'ja'));
                    node('h3', linked, `この連絡先を指定した部品（${parts.length}件）`);
                    if (!parts.length) return;
                    const list = node('ul', linked);
                    for (const part of parts) action(node('li', list), [part.name, part.model].filter(Boolean).join('　'), () => {
                        if (store.data.currentDepartmentId !== departmentId) { showList(); return; }
                        const id = selected.id;
                        dialog.close(); dialog.remove();
                        this.openPartMasterModal(part.name, part.model || '');
                        const panel = document.getElementById('modal-content');
                        const back = action(panel, '業者一覧に戻る', () => {
                            if (this.requestCloseModal() && store.data.currentDepartmentId === departmentId) this.openPartSupplierDirectory({ selectedId: id, query });
                        });
                        panel.prepend(back);
                    });
                };
                const filter = id => {
                    query = search.value;
                    select.replaceChildren();
                    sorted = fillSupplierSelect(select, contacts.filter(row => contactMatches(row, query)));
                    if (id != null && sorted.some(row => String(row.id) === String(id))) select.value = String(id);
                    select.disabled = !sorted.length;
                    count.textContent = query.trim() ? `検索結果 ${sorted.length}件 / 全${contacts.length}件` : `登録済みの連絡先　${contacts.length}件`;
                    select.onchange();
                };
                search.oninput = () => filter(selected?.id);
                filter(preferredId);
            } else node('p', content, '登録された連絡先はありません。');
            content.append(actions);
            action(actions, '新規登録', () => showEditor(null));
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
            const choices = new Map();
            const readValues = () => Object.fromEntries(directoryFields.map(key => [key, clean(form.elements.namedItem(key).value)]));
            const review = () => {
                const values = readValues();
                const contacts = store.activeData.partSuppliers || [];
                const index = contact ? contacts.findIndex(row => original.id != null && original.id !== ''
                    ? String(row.id) === String(original.id) : contactKey(row) === contactKey(original)) : contacts.length;
                if (index < 0 || store.data.currentDepartmentId !== departmentId) return;
                const planned = contacts.slice();
                planned[index] = values;
                chooseCurrentContacts(current, planned, currentConflicts(planned, contacts, index), choices);
                candidates.replaceChildren();
                const phones = [values.phone, values.mobile].map(phoneDigits).filter(Boolean);
                const matches = contacts.filter((row, i) => i !== index && (
                    directoryKey(row) === directoryKey(values)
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
            isDirty = () => directoryFields.some(key => form.elements.namedItem(key).value !== initial[key])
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
                    const id = await saveDirectoryContact(departmentId, original, values, choices);
                    showList(id, '連絡先を保存しました。');
                    if (this.currentView === 'analysis') this.renderAnalysis();
                    content.querySelector('select')?.focus();
                } catch (error) { status.textContent = error.message || '連絡先を保存できませんでした。'; }
                finally { saving = fields.disabled = close.disabled = false; }
            };
            form.elements.namedItem('name').focus();
        };
        showList(selectedId);
        dialog.showModal();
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

    function showPartReview(parent, review) {
        const changed = review.parts.filter(row => row.changes.length);
        if (!changed.length) return;
        node('h3', parent, `部品の変更候補（${changed.length}件）`);
        node('p', parent, 'チェックした項目を更新します。現在空欄の項目は選択済みです。');
        for (const row of changed) {
            const details = node('details', parent);
            details.className = 'part-field-review';
            const summary = node('summary', details);
            const refresh = () => {
                const label = row.fields.size ? `${row.fields.size}項目を更新` : '登録内容を保持';
                summary.textContent = `${partLabel(row.part)}　（${label}）`;
            };
            refresh();
            for (const key of row.changes) {
                showFieldDifference(details, row, row.part, key, partLabels[key], refresh);
                if (key === 'supplier' && row.part.supplierContactId) node('small', details, '仕入先を更新すると、業者連絡先も新しい仕入先に合わせて選び直します。');
            }
        }
    }

    function showContactReview(parent, review) {
        if (!review.rows.length) return;
        node('h3', parent, '業者連絡先の取り込み確認');
        node('p', parent, '行を開いて取り込み先を選びます。登録済みの値は、チェックした項目だけExcelの値に更新します。');
        if (review.rows.some(row => row.target === 'skip')) node('p', parent, '「取り込まない」の行を追加するには「新規登録」、登録済みの担当者に結び付けるにはその連絡先を選んでください。');
        const currentBox = node('div', parent);
        const refreshCurrent = () => {
            const planned = review.originals.slice();
            for (const row of review.rows) {
                if (row.target === 'new') planned.push(row.source);
                else if (row.target !== 'skip') planned[row.target] = { ...planned[row.target], ...contactUpdates(row) };
            }
            chooseCurrentContacts(currentBox, planned, currentConflicts(planned, review.originals), review.currentChoices);
        };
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
                    select.add(new Option(`${lines.join('・')}行目　${value || '（空欄）'}`, String(i)));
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

    P.openPartsCatalogImport = function () {
        const view = openDialog('part-catalog-import', '部品・業者のExcel取込');
        if (!view) return;
        const { dialog, close } = view, departmentId = store.data.currentDepartmentId;
        const department = store.data.departments.find(d => String(d.id) === String(departmentId));
        node('p', dialog, `取り込み先　${department?.name || departmentId}`);
        node('p', dialog, '同じ品名・型番の部品は、現在の登録内容とExcelを比較して更新できます。在庫数と単価は引き継ぎます。');
        const label = node('label', dialog, '部品表・業者一覧（.xlsx）');
        const input = node('input', label);
        input.type = 'file'; input.accept = '.xlsx'; input.id = 'part-catalog-file';
        const status = node('p', dialog); status.setAttribute('role', 'status');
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
        dialog.oncancel = event => { if (saving) event.preventDefault(); };
        input.onchange = async () => {
            const file = input.files[0];
            apply.disabled = true; prepared = review = null; status.textContent = file ? '読み込み中…' : '';
            duplicateBox.replaceChildren();
            reviewBox.replaceChildren();
            if (!file) return;
            try {
                const data = await this.readPartsCatalog(file);
                if (input.files[0] !== file || !dialog.open) return;
                prepared = data;
                showDuplicateRows(duplicateBox, data.duplicates, preview);
                preview();
            } catch (error) { if (input.files[0] === file) status.textContent = error.message; }
        };
        apply.onclick = async () => {
            if (!prepared || !review || saving) return;
            saving = true; apply.disabled = input.disabled = close.disabled = duplicateBox.inert = reviewBox.inert = true;
            try {
                const result = await this.importPartsCatalog(prepared, departmentId, review);
                const contacts = result.contacts;
                status.textContent = `保存しました。部品は新規 ${result.added}件、更新 ${result.updated}件、変更なし ${result.unchanged}件。業者連絡先は新規 ${contacts.added}件、更新 ${contacts.updated}件、変更なし ${contacts.unchanged}件、取り込まない ${contacts.skipped}件。`
                    + (result.skipped ? ` アーカイブ・削除済みの部品 ${result.skipped}件は対象外です。` : '');
                prepared = null;
                duplicateBox.replaceChildren();
                reviewBox.replaceChildren();
                this.updateDataLists(); this.renderAnalysis();
            } catch (error) {
                status.textContent = error.message;
                if (String(store.data.currentDepartmentId) === String(departmentId) && error.code === 'CATALOG_REVIEW_STALE') {
                    preview();
                    status.textContent = '部品または業者一覧の最新の内容を表示しました。取り込み先と項目を再度確認してください。';
                }
                status.scrollIntoView({ block: 'nearest' });
            }
            finally { saving = false; close.disabled = input.disabled = duplicateBox.inert = reviewBox.inert = false; apply.disabled = !prepared; }
        };
        dialog.showModal();
    };
})();
