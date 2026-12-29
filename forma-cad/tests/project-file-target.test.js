import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProjectFileTarget} from '../src/project-file-target.js';
function fake(name='box.forma.json'){
 const state={text:'original',opens:0,closes:0,aborts:0,permissions:[]};
 const handle={name,async getFile(){return new File([state.text],name,{lastModified:1000});},async isSameEntry(other){return other===handle;},async requestPermission(options){state.permissions.push(options);return state.denied?'denied':'granted';},async createWritable(){state.opens++;let text;return {async write(data){text=data;if(state.wait)await state.wait;if(state.fail)throw Error('disk full');},async close(){state.closes++;if(state.closeFail)throw Error('close failed');state.text=text;},async abort(){state.aborts++;}};}};
 return {state,handle};
}
test('picker runs before data capture; subsequent writes reuse the same file',async()=>{
 const file=fake(),events=[],target=createProjectFileTarget({host:{async showSaveFilePicker(options){events.push('pick');assert.equal(options.suggestedName,'suggested.forma.json');return file.handle;}}});
 const save=()=>target.save(()=>{events.push('capture');return {text:'model',extra:1};},{suggestedName:'suggested.forma.json'});
 assert.equal((await save()).name,'box.forma.json');await save();assert.deepEqual(events,['pick','capture','capture']);assert.equal(file.state.text,'model');assert.equal(file.state.closes,2);assert.deepEqual(file.state.permissions,[{mode:'readwrite'}]);assert.equal(target.busy,false);
});
test('cancel, permission denial and failed writes preserve the target and original file',async()=>{
 let cancel=true;const file=fake(),target=createProjectFileTarget({host:{async showSaveFilePicker(){if(cancel)throw new DOMException('cancel','AbortError');return file.handle;}}});
 assert.equal(await target.save(()=>{throw Error('must not capture');}),null);cancel=false;file.state.fail=true;
 await assert.rejects(target.save(()=>({text:'new'})),/disk full/);assert.equal(file.state.text,'original');assert.equal(file.state.aborts,1);
 file.state.fail=false;await target.save(()=>({text:'new'}));file.state.denied=true;
 await assert.rejects(target.save(()=>({text:'denied'})),/許可/);assert.equal(file.state.text,'new');
 file.state.denied=false;file.state.closeFail=true;await assert.rejects(target.save(()=>({text:'failed close'})),/close failed/);assert.equal(file.state.aborts,2);assert.equal(file.state.text,'new');
 file.state.closeFail=false;await target.save(()=>({text:'retry'}));assert.equal(file.state.text,'retry');
});
test('changing documents aborts an in-progress write and clears old destination',async()=>{
 const old=fake('old.json'),next=fake('next.json'),target=createProjectFileTarget({host:{async showSaveFilePicker(){return next.handle;}}});target.attach(old.handle);
 let release;old.state.wait=new Promise(resolve=>release=resolve);const pending=target.save(()=>({text:'stale'}));while(!old.state.opens)await new Promise(resolve=>setTimeout(resolve,1));
 assert.equal(target.busy,true);assert.equal(await target.save(()=>{throw Error('busy');}),null);target.attach();release();assert.equal(await pending,null);assert.equal(old.state.aborts,1);assert.equal(old.state.text,'original');
 assert.equal((await target.save(()=>({text:'fresh'}))).name,'next.json');
});
test('content hash detects same-size same-time external edits and cancel preserves them',async()=>{
 const file=fake(),loaded=await file.handle.getFile();let captured=false,notice;
 const target=createProjectFileTarget({host:{},onConflict:async info=>{notice=info;return 'cancel';}});target.attach(file.handle,{file:loaded});file.state.text='external';
 assert.equal(await target.save(()=>{captured=true;return {text:'mine'};}),null);assert.equal(captured,false);assert.equal(file.state.opens,0);assert.equal(file.state.text,'external');assert.equal(await notice.file.text(),'external');assert.equal(notice.baseline.size,notice.latest.size);assert.equal(notice.baseline.lastModified,notice.latest.lastModified);
});
test('external edit during capture or stream write aborts without replacing it',async()=>{
 for(const during of ['capture','write']){const file=fake();let conflictSeen=false;
  const target=createProjectFileTarget({host:{},onConflict:async()=>{conflictSeen=true;return 'cancel';}});target.attach(file.handle,{file:await file.handle.getFile()});
  let release;if(during==='write')file.state.wait=new Promise(r=>release=r);
  const pending=target.save(()=>{if(during==='capture')file.state.text='other';return {text:'mine'};});
  if(during==='write'){while(!file.state.opens)await new Promise(r=>setTimeout(r,1));file.state.text='other';release();}
  assert.equal(await pending,null);assert.ok(conflictSeen);assert.equal(file.state.text,'other');assert.equal(file.state.closes,0);assert.equal(file.state.aborts,during==='write'?1:0);
 }
});
test('conflict Save As switches target; same destination is refused',async()=>{
 const old=fake(),copy=fake('copy.forma.json');let same=true;
 const target=createProjectFileTarget({host:{showSaveFilePicker:async()=>same?old.handle:copy.handle},onConflict:async()=> 'saveAs'});
 target.attach(old.handle,{file:await old.handle.getFile()});old.state.text='external';
 await assert.rejects(target.save(()=>({text:'mine'})),/別の保存先/);assert.equal(old.state.text,'external');same=false;
 assert.equal((await target.save(()=>({text:'mine'}))).savedAsCopy,true);assert.equal(old.state.text,'external');assert.equal(copy.state.text,'mine');await target.save(()=>({text:'again'}));assert.equal(copy.state.text,'again');
});
test('two tabs serialize commits and the second detects the first update',async()=>{
 const file=fake(),baseline=await file.handle.getFile();let tail=Promise.resolve(),conflicts=0;
 const host={navigator:{locks:{request(name,options,fn){const job=tail.then(fn);tail=job.catch(()=>{});return job;}}}};
 const targets=[0,1].map(()=>createProjectFileTarget({host,onConflict:async()=>{conflicts++;return 'cancel';}}));targets.forEach(t=>t.attach(file.handle,{file:baseline}));
 const result=await Promise.all(targets.map((t,i)=>t.save(()=>({text:'tab'+i}))));assert.equal(result[0].text,'tab0');assert.equal(result[1],null);assert.equal(conflicts,1);assert.equal(file.state.text,'tab0');
});
test('document changes while conflict dialog is open never save the stale document',async()=>{
 const file=fake();let target;target=createProjectFileTarget({host:{showSaveFilePicker(){throw Error('must not pick');}},onConflict:async info=>{target.attach();assert.equal(info.isCurrent(),false);return 'saveAs';}});target.attach(file.handle,{file:await file.handle.getFile()});file.state.text='external';assert.equal(await target.save(()=>({text:'mine'})),null);assert.equal(file.state.text,'external');
});
test('unsupported picker is explicit; attached handles can still be saved',async()=>{
 const target=createProjectFileTarget({host:{}});await assert.rejects(target.save(()=>({text:'x'})),/名前を付けて保存/);
 const file=fake();target.attach(file.handle);await target.save(()=>({text:'x'}));assert.equal(file.state.text,'x');
});
