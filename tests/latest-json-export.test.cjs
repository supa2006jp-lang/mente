'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

const latest = 'latest.json', previous = 'previous.json';
const sources = ['store.js', 'app.js', 'app-persistence.js', 'app-recovery.js', 'app-archives.js']
    .map(name => new vm.Script(fs.readFileSync(path.join(__dirname, '..', name), 'utf8'), { filename: name }));

// Model separate writable streams: writes only become visible at close().
function folder() {
    const files = new Map(), writes = [], hooks = {};
    const dir = {
        name: '管理帳', kind: 'directory', files, writes, hooks, requests: 0, aborts: 0,
        queryPermission: async () => hooks.permission || 'granted',
        async requestPermission() { dir.requests++; return hooks.request || 'granted'; },
        async getFileHandle(name, options = {}) {
            if (!files.has(name)) {
                if (!options.create) throw Object.assign(new Error('missing'), { name: 'NotFoundError' });
                files.set(name, '');
            }
            return {
                name, kind: 'file',
                async isSameEntry(other) { return name === other.name; },
                async getFile() { return new File([files.get(name)], name); },
                async createWritable() {
                    let staged;
                    return {
                        async write(blob) {
                            staged = await blob.text();
                            await hooks.onwrite?.(name, staged);
                        },
                        async close() {
                            await hooks.beforeClose?.(name);
                            files.set(name, staged);
                            writes.push(name);
                            await hooks.onclose?.(name);
                        },
                        async abort() { dir.aborts++; }
                    };
                }
            };
        },
        async removeEntry(name) { await hooks.onremove?.(name); files.delete(name); }
    };
    return dir;
}

function harness({ dir = folder(), supported = true, persisted, legacy } = {}) {
    const alerts = [], downloads = [], pickers = [], prompts = [], values = new Map();
    const buttons = [{}, {}];
    const window = { showSaveFilePicker() { throw Error('Unexpected single-file writer'); } };
    const h = { dir, alerts, downloads, pickers, prompts, values, buttons, persisted, accept: true, window };
    if (supported) window.showDirectoryPicker = async opts => {
        pickers.push(opts);
        if (h.pickerError) throw h.pickerError;
        return h.dir;
    };
    const ctx = vm.createContext({
        window, document: {
            querySelectorAll() { return buttons; }, getElementById() { return null; },
            createElement(tag) { assert.equal(tag, 'a'); return {click() { downloads.push(this.download); }}; }
        },
        crypto: webcrypto, Blob, Date, navigator: {},
        localStorage: {getItem: key=>values.get(key) ?? null, setItem: (k,v)=>values.set(k,v)},
        URL: {createObjectURL(blob) {h.downloadBlob=blob;return 'blob:test';}, revokeObjectURL() {}},
        setTimeout(callback) { callback(); }, confirm(msg) { prompts.push(msg);return h.accept; },
        alert(msg) { alerts.push(msg); }, console: { warn() {}, error() {} }
    });
    for (const script of sources) script.runInContext(ctx);
    const store = h.store = window.store;
    store.loadMediaFileHandle = async key => {
        assert.equal(key, 'maintenance_latest_json_file');
        return legacy;
    };
    store.runMediaWriteTransaction = async action => action({ put(value, key) {
        assert.equal(key, 'maintenance_latest_directory_v1'); h.persisted = value;
    } });
    window.maintenanceRecovery.readLatestTarget = async () => h.persisted;
    const app = h.app = vm.runInContext('Object.create(MaintenanceApp.prototype)',ctx);
    app.showToast = text => {h.message = text;};
    app.updateSaveStatus = app.closeModal = app.openPendingImportResultIfAny = () => {};
    app.getLocalDateString = () => '2026-12-12';
    h.change = (id, day) => {
        store.activeData.machines = [{id,name:'機械'+id}];
        store.data.settings.lastSuccessfulSaveAt = '2026-12-'+String(day).padStart(2,'0')+'T10:00:00.000Z';
    };
    h.change('one',1);
    h.export = () => app.exportOptimizedBackup('complete','all');
    h.protect = () => window.maintenanceRecovery.saveProtected(app);
    h.enableReview = () => {
        // Drive the same modal as the browser, including typing the confirmation.
        const element = tag => ({
            tag, value:'', children:[], events:{},
            appendChild(child) { this.children.push(child); },
            setAttribute() {}, remove() {},
            addEventListener(name, action) { this.events[name]=action; },
            close(result) { this.returnValue=result; this.events.close(); },
            showModal() {
                const flat=node=>[node,...node.children.flatMap(flat)];
                const elements=flat(this);
                h.prompts.push(elements.map(el=>el.textContent).filter(Boolean).join(' '));
                const input=elements.find(el=>el.tag==='input');
                if (input && h.accept) { input.value='更新';input.events.input(); }
                h.beforeReviewClose?.();
                const submit=elements.find(el=>el.className==='primary-btn');
                if (h.accept && !submit.disabled) submit.events.click();
                else this.close();
            }
        });
        ctx.document.body=element('body');
        ctx.document.createElement=element;
    };
    return h;
}

function machine(text) { return JSON.parse(text).mainData.deptData.dept_default.machines[0].id; }
function legacyBackup(text) {
    const data = JSON.parse(text);
    delete data.backupFormat;
    delete data.backupIntegrity;
    return data;
}

async function two() {
    const h=harness();
    await h.export();h.change('two',2);await h.export();
    assert.deepEqual(h.alerts,[]);
    return h;
}

const states = app => ['latest', 'previous'].map(key=>app.getBackupFileStatus()[key].state);

test('v104: both files and separate downloads carry a portable SHA-256 covering media and ledger contents',async()=>{
    const h=await two(), fresh=harness();
    fresh.store.db=null;
    fresh.store.storageLock='unavailable';
    const check=fresh.window.maintenanceRecovery.checkBackupIntegrity;
    await h.app.exportOptimizedBackup('complete','all',{downloadOnly:true});
    for(const [name,text] of [...h.dir.files,[h.downloads[0],await h.downloadBlob.text()]]){
        const raw=JSON.parse(text);
        assert.equal(raw.backupIntegrity.algorithm,'SHA-256');
        assert.match(raw.backupIntegrity.sha256,/^[0-9a-f]{64}$/);
        const proof=await check(text,name);
        assert.match(proof.message,/SHA-256/);
        const recorded=fresh.app._lastLatestJsonVerified;
        const verified=await fresh.app.verifyLatestJsonBackupFile(new File([text],name));
        assert.match(verified.integrity,/SHA-256/);
        const last=fresh.app._lastLatestJsonVerified;
        if(name===previous)assert.equal(last,recorded);
        else assert.equal(last.fileName,name);
        for(const change of [
            obj=>{obj.mainData.deptData.dept_default.machines[0].name='別の名前';},
            obj=>{obj.embeddedMedia={version:1,entries:[{data:'damaged'}]};},
            obj=>{delete obj.backupIntegrity;},
            obj=>{delete obj.backupFormat;},
            obj=>{obj.backupIntegrity.version=2;},
            obj=>{obj.backupIntegrity.sha256=null;},
            obj=>{obj.protectedIntegrity={};}
        ]){
            const copy=JSON.parse(text);
            change(copy);
            const altered=JSON.stringify(copy);
            const reject=/照合に失敗/;
            await assert.rejects(fresh.app.verifyLatestJsonBackupFile(new File([altered],name)),reject);
            await assert.rejects(fresh.app.inspectProtectedCopy(altered,'renamed.json'),reject);
            await assert.rejects(fresh.store.importFromJSON(altered,{throwOnError:true}),reject);
            assert.equal((await fresh.store.importToCurrentDeptFromJSON(altered)).success,false);
            await assert.rejects(fresh.window.maintenanceRecovery.sealBackup(altered),reject);
            assert.equal(fresh.app._lastLatestJsonVerified,last);
        }
    }
    assert.equal(fresh.store.storageLock,'unavailable');
    assert.equal(fresh.store.activeData.machines[0].name,'機械one');
});

test('v104: an unknown folder with valid-looking but corrupted backup data is never overwritten',async()=>{
    for(const name of [latest,previous]){
        const h=await two();
        h.dir.files.set(name,h.dir.files.get(name).replace('機械','別名'));
        const before=[...h.dir.files], writes=h.dir.writes.length;
        const fresh=harness({dir:h.dir});
        fresh.change('three',3);await fresh.export();
        assert.match(fresh.alerts[0],/照合に失敗/);
        assert.ok(fresh.alerts[0].includes(name));
        assert.deepEqual([...h.dir.files],before);
        assert.equal(h.dir.writes.length,writes);
        assert.equal(fresh.prompts.length,0);
    }
});

test('v104: legacy backups remain readable and rotate once with a reproducible digest after a disk-full retry',async()=>{
    const source=harness();
    await source.export();
    const old=JSON.stringify(legacyBackup(source.dir.files.get(latest)));
    const h=harness();
    h.dir.files.set(latest,old);
    assert.equal((await h.app.verifyLatestJsonBackupFile(new File([old],latest))).total,1);
    assert.equal(await h.window.maintenanceRecovery.checkBackupIntegrity(old,latest),null);
    await h.export();
    assert.deepEqual(h.dir.writes,[]);
    assert.equal(h.dir.files.get(latest),old);
    h.change('two',2);
    h.dir.hooks.beforeClose=name=>{if(name===latest)throw Error('disk full');};
    await h.export();
    assert.match(h.alerts.pop(),/disk full/);
    assert.equal(h.dir.files.get(latest),old);
    const rotated=h.dir.files.get(previous);
    assert.deepEqual(legacyBackup(rotated),JSON.parse(old));
    assert.ok((await h.window.maintenanceRecovery.checkBackupIntegrity(rotated,previous)).seal);
    delete h.dir.hooks.beforeClose;
    await h.export();
    assert.deepEqual(h.alerts,[]);
    assert.deepEqual(h.dir.writes,[previous,latest]);
    assert.equal(h.dir.files.get(previous),rotated);
    assert.equal(machine(h.dir.files.get(latest)),'two');
    assert.ok((await h.window.maintenanceRecovery.checkBackupIntegrity(h.dir.files.get(latest),latest)).seal);
});

test('v104: a legacy ledger without a wrapper restores without carrying the file checksum into the database',async()=>{
    const h=harness();
    const recovery=h.window.maintenanceRecovery;
    const raw=JSON.stringify(h.store.data);
    const sealed=await recovery.sealBackup(raw);
    assert.ok((await recovery.checkBackupIntegrity(sealed,previous)).seal);
    const imported=await h.store.parseImportJson(sealed);
    const restored=recovery.parseBackup(h.app,sealed,previous).data;
    for(const data of [imported,restored]){
        assert.equal(data.backupFormat,undefined);
        assert.equal(data.backupIntegrity,undefined);
        assert.equal(data.deptData.dept_default.machines[0].id,'one');
    }
});

test('checking an existing pair only reads it and reports loss, empty and mismatched files independently', async () => {
    const h = await two();
    const {app,dir}=h;
    const target=app._latestJsonTarget;
    const read = dir.getFileHandle.bind(dir);
    const reads=[];
    dir.getFileHandle = async (name, opts) => {
        reads.push([name, !!opts?.create]);
        return read(name, opts);
    };
    const names=[latest,previous], data=names.map(name=>dir.files.get(name));
    const writes=dir.writes.length;
    const evidence=JSON.stringify(app._lastLatestJsonVerified);
    for (const [name,bad,expected] of [[latest,null,'missing'], [latest,'','empty'], [previous,'{','different'],
        [latest,data[1],'different'],[previous,null,'missing']]) {
        if (bad===null) dir.files.delete(name);
        else dir.files.set(name,bad);
        await app.refreshBackupFiles();
        const state=app.getBackupFileStatus();
        assert.equal(state[name.split('.')[0]].state,expected);
        assert.equal(state[name===previous?'latest':'previous'].state,'ok');
        assert.equal(app.getLatestJsonVerificationState().needsAction,true);
        assert.equal(dir.files.get(name),bad===null?undefined:bad);
        assert.equal(app._latestJsonTarget,target);
        assert.equal(JSON.stringify(app._lastLatestJsonVerified),evidence);
        dir.files.set(name,data[names.indexOf(name)]);
    }
    await app.refreshBackupFiles();
    assert.deepEqual(states(app),['ok','ok']);
    assert.ok(reads.length && reads.every(([,create])=>!create));
    assert.equal(dir.writes.length,writes);
    assert.equal(dir.requests,0);
    assert.equal(h.pickers.length,1);
});

test('first export needs no previous copy and identical output covers the newer save without rotation', async () => {
    const h=harness();
    await h.export();
    const first=h.dir.files.get(latest);
    await h.app.refreshBackupFiles();
    assert.deepEqual(states(h.app),['ok','uncreated']);
    h.store.data.settings.saveSequence=4;
    h.change('one',2);
    assert.deepEqual(states(h.app),['pending','uncreated']);
    await h.export();
    await h.app.refreshBackupFiles();
    assert.deepEqual(states(h.app),['ok','uncreated']);
    assert.equal(h.dir.files.get(latest),first);
    assert.equal(h.dir.files.has(previous),false);
    h.dir.files.set(previous,first);
    await h.app.refreshBackupFiles();
    assert.deepEqual(states(h.app),['ok','unknown']);
});

test('the saved v81 folder is read-only until a user action grants read permission', async () => {
    const h=await two();
    const {coveredAt,coveredSequence,...legacy}=h.persisted;
    const next=harness({dir:h.dir,persisted:legacy});
    const {app,dir}=next;
    next.change('two',2);
    app._latestJsonTarget=legacy;
    app._lastLatestJsonExport=h.app._lastLatestJsonExport;
    app._lastLatestJsonVerified=h.app._lastLatestJsonVerified;
    assert.deepEqual(states(app),['unlinked','unlinked']);
    const permissions=[];
    dir.queryPermission=async mode=>{permissions.push(mode.mode);return 'prompt';};
    dir.requestPermission=async mode=>{permissions.push(mode.mode);dir.requests++;return 'granted';};
    await app.refreshBackupFiles();
    assert.deepEqual(states(app),['permission','permission']);
    assert.equal(dir.requests,0);
    await app.refreshBackupFiles(true);
    assert.equal(dir.requests,1);
    assert.deepEqual(permissions,['read','read']);
    assert.deepEqual(states(app),['ok','ok']);
    next.change('three',3);
    assert.deepEqual(states(app),['pending','ok']);
    dir.queryPermission=async()=>{throw Object.assign(Error('Offline'),{name:'NotReadableError'});};
    await app.refreshBackupFiles();
    assert.deepEqual(states(app),['unreadable','unreadable']);
    assert.deepEqual(next.pickers,[]);
});

test('a slow check cannot overwrite the result for a newly selected backup folder',async()=>{
    const h=await two();
    const old=h.dir;
    let finish;
    old.queryPermission=()=>new Promise(resolve=>{finish=resolve;});
    const first=h.app.refreshBackupFiles();
    assert.equal(h.app.refreshBackupFiles(),first);
    h.dir=folder();
    h.app.changeLatestJsonSaveTarget();
    await h.export();
    assert.deepEqual(h.alerts,[]);
    assert.deepEqual(states(h.app),['ok','uncreated']);
    finish('denied');
    await first;
    assert.deepEqual(states(h.app),['ok','uncreated']);
    assert.equal(h.app.getBackupTarget().dir,h.dir);
});

test('first complete export selects a folder and verifies latest without inventing an older copy', async () => {
    const h=harness();await h.export();
    assert.deepEqual(h.alerts,[]);
    assert.equal(h.pickers[0].mode,'readwrite');
    assert.deepEqual(h.dir.writes,[latest]);
    assert.equal(machine(h.dir.files.get(latest)),'one');
    assert.equal(h.persisted.dir,h.dir);
    assert.equal(h.app._lastLatestJsonExport.paired,false);
    assert.equal(h.app._lastLatestJsonVerified.total,1);
    assert.ok(h.buttons.every(btn=>!btn.disabled));
    assert.equal(h.downloads.length,0);
});

test('every update leaves the exact previous bytes, then removes only the verified scratch copy',async()=>{
    const h=await two(),files=h.dir.files,second=files.get(latest),first=files.get(previous);
    assert.equal(machine(first),'one');
    assert.deepEqual(h.dir.writes,[latest,previous,latest]);
    let checked=false;
    h.dir.hooks.onremove=name=>{
        assert.equal(files.get(name),first);
        assert.equal(files.get(previous),second);
        assert.equal(machine(files.get(latest)),'three');
        checked=true;
    };
    h.change('three',3);await h.export();
    assert.deepEqual(h.alerts,[]);
    assert.ok(checked);
    assert.equal(h.pickers.length,1);
    assert.equal(files.size,2);
    assert.equal(h.app._lastLatestJsonExport.paired,true);
    assert.equal(h.app._lastLatestJsonExport.previousAt,'2026-12-02T10:00:00.000Z');
    assert.equal(h.downloads.length,0);
});

test('unchanged export, even with a new packaging time, keeps the last distinct generation',async()=>{
    const h=await two(),before=[...h.dir.files],count=h.dir.writes.length;
    await new Promise(resolve=>setTimeout(resolve,10)); await h.export();
    assert.deepEqual(h.alerts,[]);
    assert.equal(h.dir.writes.length,count);
    assert.deepEqual([...h.dir.files],before);
    assert.match(h.message,/同じ/);
});

test('save metadata changes alone never displace a distinct previous backup',async()=>{
    const h=await two(),before=[...h.dir.files];
    h.change('two',3);
    h.store.data.settings.saveSequence=7;
    await h.export();
    assert.deepEqual(h.alerts,[]);
    assert.deepEqual([...h.dir.files],before);
    assert.equal(h.app._lastLatestJsonVerified.savedAt,'2026-12-02T10:00:00.000Z');
    h.store.activeData.machines[0].updatedAt='2026-12-03';
    await h.export();
    assert.equal(machine(h.dir.files.get(previous)),'two');
});

test('partial loss cannot rotate away either copy even after another department is edited',async()=>{
    const h=harness(),d=h.store.data;
    d.departments.push({id:'other',name:'B工程'});
    d.deptData.other={machines:[],tasks:[],history:Array.from({length:900},(_,i)=>({id:'b'+i}))};
    h.store.activeData.history=Array.from({length:100},(_,i)=>({id:'a'+i}));
    await h.export();h.change('two',2);await h.export();
    assert.deepEqual(h.alerts,[]);
    const before=[...h.dir.files];
    h.store.activeData.history=[];h.change('three',3);await h.export();
    d.deptData.other.history.push({id:'b900'});await h.export();
    assert.deepEqual([...h.dir.files],before);
    assert.equal(h.alerts.length,2);
    assert.match(h.alerts[0],/初期部署.*履歴/);
});

test('a category surviving only in previous.json remains protected in a newly selected folder', async () => {
    const h = await two();
    const old = legacyBackup(h.dir.files.get(previous));
    old.mainData.deptData.dept_default.history = [{id:'previous-only'}];
    h.dir.files.set(previous, JSON.stringify(old));
    const before = [...h.dir.files];
    const fresh = harness({ dir: h.dir });
    fresh.change('three', 3);
    await fresh.export();
    assert.match(fresh.alerts[0], /previous\.json.*0件/);
    assert.deepEqual([...h.dir.files], before);
    assert.equal(fresh.prompts.length, 0);
});

test('v78 file handle is only a start location, folder permission is obtained before rotation',async()=>{
    const old=harness();await old.export();
    const file=await old.dir.getFileHandle(latest);
    const h=harness({dir:old.dir,legacy:file});
    h.app.setupSideEffects();await new Promise(setImmediate);
    h.change('two',2);await h.export();
    assert.deepEqual(h.alerts,[]);
    assert.equal(h.pickers[0].startIn,file);
    assert.equal(machine(h.dir.files.get(previous)),'one');
});

test('persisted folder survives restart, requests permission on demand and can be switched',async()=>{
    const old=await two(),dir=old.dir,original=dir.files.get(latest);
    const h=harness({dir,persisted:old.persisted});
    h.app.setupSideEffects();await new Promise(setImmediate);
    dir.hooks.permission='prompt';h.change('three',3);await h.export();
    assert.equal(h.pickers.length,0);assert.equal(dir.requests,1);
    assert.equal(dir.files.get(previous),original);
    const before=[...dir.files];
    h.dir=folder();h.app.changeLatestJsonSaveTarget();h.change('four',4);await h.export();
    assert.equal(h.pickers.length,1);
    assert.deepEqual(h.dir.writes,[latest]);
    assert.deepEqual([...dir.files],before);
    assert.deepEqual(h.alerts,[]);
});

test('canceled picker and denied permissions never trigger an alternate download or a partial update', async()=>{
    const h=harness();h.pickerError=Object.assign(Error('Canceled'),{name:'AbortError'});
    await h.export();assert.deepEqual(h.alerts,[]);assert.equal(h.dir.files.size,0);
    h.pickerError=null;await h.export();
    h.dir.hooks.permission='prompt';h.dir.hooks.request='denied';
    h.change('two',2);await h.export();
    assert.match(h.alerts[0],/許可/);assert.equal(h.downloads.length,0);
    assert.deepEqual(h.dir.writes,[latest]);
    assert.ok(h.buttons.every(btn=>!btn.disabled));
});

test('no directory support gives a separate timestamped download and explicitly reports no rotation',async()=>{
    const h=harness({supported:false});await h.export();
    assert.match(h.downloads[0],/^latest-\d+\.json$/);
    assert.equal(h.downloads.length,1);assert.equal(h.dir.writes.length,0);
    assert.match(h.alerts[0],/二重保存/);assert.match(h.alerts[0],/更新していません/);
    assert.equal(h.app._lastLatestJsonExport.kind,'download');
    assert.equal(h.app._lastLatestJsonVerified,undefined);
});

test('explicit separate download leaves the pair untouched even with a saved directory', async()=>{
    const h=await two(), before=[...h.dir.files], verified=h.app._lastLatestJsonVerified;
    h.change('three',3);
    await h.app.exportOptimizedBackup('complete','all',{downloadOnly:true});
    assert.deepEqual([...h.dir.files],before);
    assert.equal(h.app._lastLatestJsonVerified,verified);
    assert.match(h.downloads[0],/^latest-\d+\.json$/);
    assert.equal(h.pickers.length,1);
    assert.match(h.alerts[0],/別名保存/);
});

test('light and single department exports never touch the pair or mark it verified',async()=>{
    const h=harness();
    await h.app.exportOptimizedBackup('light','all');
    await h.app.exportOptimizedBackup('complete','dept');
    assert.equal(h.pickers.length,0);
    assert.match(h.downloads[0],/^maintenance_light_\d+\.json$/);
    assert.match(h.downloads[1],/^maintenance_初期部署_complete_2026-12-12\.json$/);
    assert.equal(h.app._lastLatestJsonExport,undefined);
    assert.equal(h.dir.writes.length,0);
});

test('malformed, empty and incomplete data never displace a valid backup',async()=>{
    const h=await two(),before=[...h.dir.files];
    h.store.activeData.machines=[];await h.export();
    assert.match(h.alerts.at(-1),/0件/);
    h.change('three',3);h.store.exportAsJSON=()=>'{';await h.export();
    h.store.exportAsJSON=()=>{h.store.lastExportWarnings=['読込失敗'];return '{}';};await h.export();
    assert.match(h.alerts.at(-1),/中止/);
    assert.deepEqual([...h.dir.files],before);
    assert.equal(h.downloads.length,0);
});

test('corrupt files and unrecognized previous.json never get silently replaced',async()=>{
    for(const bad of [latest,previous]){
        const h=await two();h.dir.files.set(bad,'not JSON');
        const before=[...h.dir.files];const fresh=harness({dir:h.dir});await fresh.export();
        assert.match(fresh.alerts[0],/確認できません/);
        assert.deepEqual([...h.dir.files],before);
    }
    const h=await two(),before=[...h.dir.files];const fresh=harness({dir:h.dir});
    fresh.accept=false;await fresh.export();
    assert.match(fresh.prompts[0],/previous.json/);
    assert.deepEqual([...h.dir.files],before);
});

test('an older export rejected by the user leaves both verified backups intact',async()=>{
    const h=await two(),before=[...h.dir.files];
    h.accept=false;h.change('old',1);await h.export();
    assert.match(h.prompts.at(-1),/保存日時が前回より古く/);
    assert.deepEqual([...h.dir.files],before);
});

test('insufficient space writing previous keeps the current latest and records no new success',async()=>{
    const h=harness();await h.export();
    const current=h.dir.files.get(latest),verified=h.app._lastLatestJsonVerified;
    h.dir.hooks.onwrite=name=>{if(name===previous)throw Error('Disk full');};
    h.change('two',2);await h.export();
    assert.match(h.alerts[0],/Disk full/);
    assert.equal(h.dir.aborts,1);assert.equal(h.downloads.length,0);
    assert.equal(h.dir.files.get(latest),current);
    assert.equal(h.app._lastLatestJsonVerified,verified);
    delete h.dir.hooks.onwrite;
    await h.export();
    assert.equal(h.dir.files.get(previous),current);
});

test('a failed or corrupted write at any rotation step preserves both original versions',async()=>{
    for(const bad of ['scratch', previous,latest]){
        for(const mode of ['beforeClose','onclose']){
            const h=await two(),files=h.dir.files,one=files.get(previous),twoText=files.get(latest);
            const verified=h.app._lastLatestJsonVerified;
            h.dir.hooks[mode]=name=>{
                if((name.startsWith('previous-')?'scratch':name)!==bad)return;
                if(mode==='beforeClose')throw Error('full');
                files.set(name,'damaged');
            };
            h.change('three',3);await h.export();
            assert.ok(h.alerts.length,bad+mode);
            assert.ok([...files.values()].includes(one),bad+mode);
            assert.ok([...files.values()].includes(twoText),bad+mode);
            if(bad!==latest)assert.equal(files.get(latest),twoText);
            assert.equal(h.app._lastLatestJsonVerified,verified);
            assert.equal(h.downloads.length,0);
        }
    }
});

test('repeated disk-full errors leave no duplicate reserves if previous is still intact',async()=>{
    const h=await two(),original=[...h.dir.files];
    h.dir.hooks.beforeClose=name=>{if(name===previous)throw Error('disk full');};
    h.change('three',3);await h.export();await h.export();
    assert.deepEqual([...h.dir.files],original);
    assert.equal(h.alerts.length,2);
});

test('never remove a reserve changed externally even after verified rotation',async()=>{
    const h=await two(),files=h.dir.files;
    let scratch;
    h.dir.hooks.onclose=name=>{
        if(name.startsWith('previous-'))scratch=name;
        if(name===latest)files.set(scratch,'external');
    };
    h.change('three',3);await h.export();
    assert.equal(files.get(scratch),'external');
    assert.equal(machine(files.get(previous)),'two');
    assert.equal(machine(files.get(latest)),'three');
    assert.match(h.alerts[0],/残しています/);
});

test('a change to previous during latest commit is detected before pruning older data',async()=>{
    const h=await two(),files=h.dir.files,old=files.get(previous),verified=h.app._lastLatestJsonVerified;
    h.dir.hooks.onclose=name=>{if(name===latest)files.set(previous,'external');};
    h.change('three',3);await h.export();
    assert.match(h.alerts[0],/previous.json が保存中に変更/);
    assert.ok([...files.values()].includes(old));
    assert.equal(h.app._lastLatestJsonVerified,verified);
});

test('external file changes during write and another attempt stop rotation',async()=>{
    const h=await two(),current=h.dir.files.get(latest);
    h.dir.hooks.onwrite=name=>{if(name===latest)h.dir.files.set(latest,'third party');};
    h.change('three',3);await h.export();
    assert.equal(h.dir.files.get(latest),'third party');
    assert.equal(h.dir.files.get(previous),current);assert.match(h.alerts.at(-1),/変更/);
    delete h.dir.hooks.onwrite;
    const before=[...h.dir.files];await h.export();
    assert.deepEqual([...h.dir.files],before);
    assert.match(h.alerts.at(-1),/外部/);
});

test('changed save revision during the copy aborts before committing latest',async()=>{
    const h=harness();await h.export();const old=h.dir.files.get(latest);
    h.change('two',2);h.dir.hooks.onwrite=name=>{if(name===previous)h.store._saveRequestedRevision++;};
    await h.export();assert.equal(h.dir.files.get(latest),old);assert.equal(h.downloads.length,0);
    assert.match(h.alerts.at(-1),/保存中|出力中/);
});

test('v95: four missing orders or equal-size ID replacements do not rotate either file', async()=>{
    for (const mode of ['orders','ids','previous']) {
        const h=harness(),dept=h.store.activeData;
        dept.history=Array.from({length:100},(_,i)=>({id:'h'+i}));
        dept.partOrders=Array.from({length:4},(_,i)=>({id:'po'+i,name:'ベルト',model:'TX',unit:'個',quantity:2,received:0,date:'2026-01-01'}));
        await h.export();h.change('two',2);await h.export();
        assert.deepEqual(h.alerts,[]);
        if (mode==='previous') {
            const external=legacyBackup(h.dir.files.get(latest));
            external.mainData.deptData.dept_default.history.forEach(r=>r.id='new'+r.id);
            h.dir.files.set(latest,JSON.stringify(external));
            h.app._latestJsonTarget=undefined;
            h.persisted=null;
        }
        const before=[...h.dir.files];
        if (mode==='orders') dept.partOrders=[];
        else dept.history.forEach(r=>r.id='new'+r.id);
        for (const day of [3,4]) { h.change('machine'+day,day);await h.export(); }
        assert.deepEqual([...h.dir.files],before);
        assert.equal(h.alerts.length,2);
        assert.match(h.alerts[0],mode==='orders'?/部品発注 4 → 0件/:/履歴のID 100件中100件/);
        if(mode==='previous') assert.match(h.alerts[0],/previous\.json/);
    }
});

const protectedName='protected.json';
async function protectedFolder(){
    const h=harness();h.enableReview();await h.protect();
    assert.deepEqual(h.alerts,[]);
    assert.equal(machine(h.dir.files.get(protectedName)),'one');
    return h;
}

test('v95: protected backup requires explicit consent, a fresh folder choice and a verified permanent reserve',async()=>{
    const h=await protectedFolder(),original=h.dir.files.get(protectedName);
    assert.equal(h.persisted,undefined);
    assert.equal(h.app._lastLatestJsonVerified,undefined);
    assert.match(h.prompts[0],/保管版を作成.*機械/s);
    await h.protect();
    assert.equal(h.prompts.length,1);
    assert.deepEqual(h.dir.writes,[protectedName]);
    h.change('two',2);
    h.accept=false;await h.protect();
    assert.deepEqual(h.dir.writes,[protectedName]);
    h.accept=true;await h.protect();
    const reserve=h.dir.writes[1];
    assert.match(reserve,/^protected-\d{4}-\d\d-\d\d_\d{6}_[a-f\d]{8}\.json$/);
    assert.deepEqual(h.dir.writes,[protectedName,reserve,protectedName]);
    assert.equal(h.dir.files.get(reserve),original);
    assert.equal(machine(h.dir.files.get(protectedName)),'two');
    assert.equal(h.pickers.length,4);
    assert.ok(h.pickers.every(opts=>opts.id==='maintenance-protected'));
    const copies=[...h.dir.files];
    await h.export();h.change('three',3);await h.export();h.change('four',4);await h.export();
    const latestEvidence=h.app._lastLatestJsonVerified;
    for (const [name,text] of copies) {
        assert.equal(h.dir.files.get(name),text);
        const info=await h.app.verifyLatestJsonBackupFile(new File([text],name));
        assert.equal(info.fileName,name);
        assert.equal(h.app._lastLatestJsonVerified,latestEvidence);
    }
    assert.deepEqual(h.alerts,[]);
});

test('v95: protect refuses cancellation, incomplete files, data loss, rollback and stale sources',async()=>{
    const h=harness();h.enableReview();
    h.accept=false;await h.protect();
    h.accept=true;h.pickerError=Object.assign(Error('cancel'),{name:'AbortError'});await h.protect();
    assert.equal(h.dir.files.size,0);
    assert.deepEqual(h.alerts,[]);
    h.pickerError=null;
    for(const bad of ['', '{','{}']) {
        h.dir.files.set(protectedName,bad);await h.protect();
        assert.equal(h.dir.files.get(protectedName),bad);
    }
    assert.equal(h.alerts.length,3);
    h.dir.files.delete(protectedName);
    h.change('two',2);
    h.store.activeData.history=[{id:'h'}];await h.protect();
    const before=[...h.dir.files];
    h.store.activeData.history=[];await h.protect();
    assert.match(h.alerts.at(-1),/履歴 1 → 0件/);
    h.store.activeData.history=[{id:'h'}];h.change('one',1);await h.protect();
    assert.match(h.alerts.at(-1),/古くなって/);
    h.change('three',3);
    h.beforeReviewClose=()=>h.store._saveRequestedRevision++;
    await h.protect();
    assert.match(h.alerts.at(-1),/保存中|変更|変わりました/);
    assert.deepEqual([...h.dir.files],before);
});

test('v95: protected original remains recoverable after disk-full, failed readback or concurrent change',async()=>{
    for(const phase of ['disk','reserve','commit','changed','readback']){
        const h=await protectedFolder(),original=h.dir.files.get(protectedName);
        h.change('two',2);
        h.dir.hooks.onwrite=name=>{
            if(phase==='disk'||(phase==='commit' && name===protectedName)) throw Error('Disk full');
            if(phase==='changed' && name===protectedName)h.dir.files.set(name,'external');
        };
        h.dir.hooks.onclose=name=>{
            if((phase==='reserve' && name!==protectedName)||(phase==='readback' && name===protectedName))h.dir.files.set(name,'bad');
        };
        await h.protect();
        assert.equal(h.alerts.length,1,phase);
        assert.ok([...h.dir.files.values()].includes(original),phase);
        if(phase==='changed') assert.equal(h.dir.files.get(protectedName),'external');
        if(phase==='readback') assert.match(h.alerts[0],/退避ファイル.*protected-/);
    }
});

const history97 = n => Array.from({length:n},(_,i)=>({id:'h'+i,machineId:'one',date:'2026-01-02',
    errorContent:'点検'+i,notes:'対処済み',workers:['記録者'],workTime:20}));

test('v97: blank fields cannot displace a good latest, previous or protected file even after another edit',async()=>{
    const h=harness(),d=h.store.activeData;
    h.enableReview();
    d.history=history97(100);
    await h.protect();await h.export();
    d.machines[0].name='次の設備名';await h.export();
    assert.deepEqual(h.alerts,[]);
    const files=[...h.dir.files];
    for(const row of d.history)Object.assign(row,{errorContent:'',notes:'',workers:[],workTime:null});
    await h.export();
    d.history[0].updatedAt='2026-12-05';
    await h.export();await h.protect();
    assert.deepEqual([...h.dir.files],files);
    assert.equal(h.alerts.length,3);
    assert.ok(h.alerts.every(msg=>msg.includes('作業内容 100 → 0件')));
    h.dir.files.set(latest,JSON.stringify({...legacyBackup(h.dir.files.get(latest)),
        mainData:JSON.parse(JSON.stringify(h.store.data))}));
    const fresh=harness({dir:h.dir});
    fresh.store.activeData.history=structuredClone(d.history);
    fresh.store.activeData.machines[0].name='追加の編集';
    const previousOnly=[...h.dir.files];
    await fresh.export();
    assert.match(fresh.alerts[0],/previous\.json.*空欄/);
    assert.deepEqual([...h.dir.files],previousOnly);
});

test('v97: file pair has its own persistent peak and survives a gradual decline from 100 to 34',async()=>{
    const h=harness();
    for(const count of [100,80,64,52]) {
        h.store.activeData.history=history97(count);
        await h.export();
    }
    assert.deepEqual(h.alerts,[]);
    const good=[...h.dir.files];
    const next=harness({dir:h.dir,persisted:h.persisted});
    next.app._latestJsonTarget=next.persisted;
    for(const count of [42,34]) {
        next.store.activeData.history=history97(count);
        await next.export();
        assert.match(next.alerts.at(-1),/履歴 過去の基準 100 → /);
        assert.deepEqual([...h.dir.files],good);
    }
});

test('v97: rejecting a swap of four open orders cancels rotation and preserves the manual backup',async()=>{
    const h=harness(),d=h.store.activeData;
    d.partOrders=Array.from({length:4},(_,i)=>({id:'po'+i,name:'ベルト',model:'TX',unit:'個',quantity:1,received:0,date:'2026-01-01'}));
    h.enableReview();await h.protect();await h.export();
    const before=[...h.dir.files];
    d.partOrders.forEach(row=>row.id='other'+row.id);
    h.accept=false;await h.export();
    assert.match(h.prompts.at(-1),/部品発注のIDが全件/);
    await h.protect();
    assert.match(h.prompts.at(-1),/部品発注のIDが全件/);
    assert.deepEqual([...h.dir.files],before);
    h.accept=true;await h.export();
    assert.equal(h.dir.files.get(previous),new Map(before).get(latest));
});

test('v97: independently stored SHA-256 catches silent changes, even after re-sealing the same copy',async()=>{
    const h=harness();h.enableReview();
    h.store.activeData.history=history97(100);
    await h.protect();
    const original=h.dir.files.get(protectedName);
    const key=[...h.values.keys()].find(k=>k.startsWith('maintenance_protected_copies_v1:'));
    assert.ok(key);
    const saved=h.values.get(key);
    assert.doesNotMatch(saved,/記録者|対処済み|点検0/);
    const proof=JSON.parse(saved)[0];
    assert.equal(proof.total,101);
    assert.match(proof.hash,/^[a-f0-9]{64}$/);
    const verify=(text,name=protectedName)=>h.app.verifyLatestJsonBackupFile(new File([text],name));
    assert.match((await verify(original)).integrity,/保管時の照合記録/);
    const raw=JSON.parse(original);
    raw.mainData.deptData.dept_default.history=[];
    const altered=JSON.stringify(raw);
    await assert.rejects(verify(altered),/照合に失敗/);
    await assert.rejects(h.app.inspectProtectedCopy(altered,'renamed.json'),/照合に失敗/);
    const other=harness();
    const inspect=text=>other.window.maintenanceRecovery.checkProtected(text,protectedName);
    assert.equal((await inspect(original)).known,false);
    await assert.rejects(inspect(altered),/照合に失敗/);
    delete raw.protectedIntegrity.sha256;
    raw.protectedIntegrity.sha256=require('node:crypto').createHash('sha256').update(JSON.stringify(raw)).digest('hex');
    const changed=JSON.stringify(raw);
    await assert.rejects(verify(changed),/照合に失敗/);
    h.dir.files.set(protectedName,changed);
    h.change('two',2);await h.protect();
    assert.match(h.alerts.at(-1),/照合に失敗/);
    assert.equal(h.dir.files.get(protectedName),changed);
    assert.equal(h.values.get(key),saved);
    assert.deepEqual(h.dir.writes,[protectedName]);
});

test('v97: an old protected file stays recoverable with an explicit warning, without false verification',async()=>{
    const h=harness();await h.export();
    const old=JSON.stringify(legacyBackup(h.dir.files.get(latest)));
    const integrity=await h.window.maintenanceRecovery.checkProtected(old,protectedName);
    assert.equal(integrity.legacy,true);
    assert.match(integrity.message,/一致は確認できません/);
    assert.ok(h.window.maintenanceRecovery.parseBackup(h.app,old,protectedName).summary.total);
    await assert.rejects(h.app.verifyLatestJsonBackupFile(new File([old],protectedName)),/照合情報/);
    h.dir.files.set(protectedName,old);h.enableReview();await h.protect();
    assert.deepEqual(h.alerts,[]);
    assert.equal(h.dir.files.get(h.dir.writes.at(-2)),old);
    assert.ok(JSON.parse(h.dir.files.get(protectedName)).protectedIntegrity);
});

test('v97: status is per ledger, warns after 30 days and rechecking identical content never rotates it',async()=>{
    const h=await protectedFolder();
    const status=()=>h.window.maintenanceRecovery.protectedStatus();
    assert.match(status().text,/最終保管.*1件/);
    const key=[...h.values.keys()].find(k=>k.startsWith('maintenance_protected_copies_v1:'));
    const original=JSON.parse(h.values.get(key));
    original[0].checkedAt=new Date(Date.now()-31*86400000).toISOString();
    h.values.set(key,JSON.stringify(original));
    assert.equal(status().warning,true);
    const db=h.store.DB_NAME;
    h.store.DB_NAME='other-ledger';assert.match(status().text,/照合記録がありません/);
    h.store.DB_NAME=db;
    await h.protect();
    assert.equal(status().warning,false);
    assert.deepEqual(h.dir.writes,[protectedName]);
});

test('safety exports cannot overwrite previous.json, latest.json or a protected copy',async()=>{
    const h=await two();
    for(const name of ['Protected.json','protected-2026-12-13_151515_0123abcd.json'])h.dir.files.set(name,'keep');
    const before=[...h.dir.files];
    for(const name of h.dir.files.keys()){
        const handle=await h.dir.getFileHandle(name);
        await assert.rejects(h.app.saveVerifiedSafetyBackup('x.json','{}',{kind:'file',outcome:Promise.resolve({handle})}),/上書きできません/);
    }
    assert.deepEqual([...h.dir.files],before);
});
