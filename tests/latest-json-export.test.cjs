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
        URL: {createObjectURL() {return 'blob:test';}, revokeObjectURL() {}},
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
    return h;
}

function machine(text) { return JSON.parse(text).mainData.deptData.dept_default.machines[0].id; }

async function two() {
    const h=harness();
    await h.export();h.change('two',2);await h.export();
    assert.deepEqual(h.alerts,[]);
    return h;
}

const states = app => ['latest', 'previous'].map(key=>app.getBackupFileStatus()[key].state);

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
    const old = JSON.parse(h.dir.files.get(previous));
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
    assert.match(h.prompts[0],/保存日時が前回より古く/);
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

test('safety exports cannot overwrite previous.json or latest.json',async()=>{
    const h=await two(),before=[...h.dir.files];
    for(const name of [latest,previous]){
        const handle=await h.dir.getFileHandle(name);
        await assert.rejects(h.app.saveVerifiedSafetyBackup('x.json','{}',{kind:'file',outcome:Promise.resolve({handle})}),/上書きできません/);
    }
    assert.deepEqual([...h.dir.files],before);
});
