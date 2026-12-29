import {test} from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {detailReport,fixDetails,detailsPanel,detailMarkers} from '../src/organic-print-detail.js';
import {choosePart,groupParts} from '../src/organic-parts.js';
import {colorRegions} from '../src/organic-regions.js';
const spot={center:[0,-18,0],normal:[0,-1,0],right:[1,0,0]};
const fur={brush:'fur',spacing:2,radius:6,strength:.6,depth:.5,path:[[0,-18,0,0,-1,0],[1,-18,0,0,-1,0]]};
test('detail audit uses nozzle and layer independently, excludes hidden details and avoids mutating geometry during review',()=>{
 const s={...organicPreset('torso'),surface:[fur,{...fur,hidden:true}],joint:{axis:'Y',center:[0,0,14]}};
 const snap=structuredClone(s);
 assert.deepEqual(detailReport(s,{checkNozzle:.4,checkLayer:.2}).issues,[]);
 const t={checkNozzle:.6,checkLayer:.24},a=detailReport(s,t);
 assert.equal(a.issues.length,1);assert.deepEqual(a.issues[0].changes,{spacing:2.88,depth:.6});
 assert.deepEqual(s,snap);assert.equal(fixDetails(s,t,true),1);
 assert.equal(detailReport(s,t).issues.length,0);assert.deepEqual(s.joint,snap.joint);assert.deepEqual(s.surface[1],snap.surface[1]);
});
test('eyes, paw, lasso, oval, grooves, cuts, patterned relief and mirrored marks use respective profile dimensions',()=>{
 const s={...organicPreset('torso'),motifs:[{...spot,name:'<eye>',motif:'eye',size:.8,mirror:true},{...spot,motif:'paw',size:2}],
  regions:[{...spot,kind:'lasso',loop:[[-2,-.2],[2,-.2],[2,.2],[-2,.2]],depth:.2,id:1,ink:1},{...spot,kind:'oval',width:1,height:.5,depth:.1,through:true,id:2,ink:2}],
  cuts:[{...spot,diameters:[1,4,1],strength:.5}],
  surface:[{...fur,brush:'groove',radius:1},{...fur,brush:'feather',spacing:1.5},{...fur,brush:'scales',spacing:1.5}]};
 const t={checkNozzle:.6,checkLayer:.2};
 assert.equal(detailReport(s,t).issues.length,8);
 assert.match(detailsPanel(s,t),/&lt;eye&gt;/);assert.equal(detailMarkers(s,t).length,2);
 fixDetails(s,t);assert.equal(detailReport(s,t).issues.length,7);
 assert.equal(fixDetails(s,t,true),7);
 assert.equal(detailReport(s,t).issues.length,0);
 assert.deepEqual(s.cuts[0].diameters,[1.44,4,1.44]);assert.equal(s.regions[1].depth,.1);
 organicProfile(s);colorRegions(s);
});
test('extreme resizing is flagged but excluded from bulk correction',()=>{
 const s={...organicPreset('torso'),surface:[{...fur,spacing:.25,depth:.1,strength:.01}]};
 const t={};assert.equal(detailReport(s,t).issues[0].changes,null);
 assert.throws(()=>fixDetails(s,t,true),/選んで/);assert.equal(s.surface[0].spacing,.25);
});
test('explicit ungroup wins over matching labels after reload',()=>{
 const s={...organicPreset('torso'),motifs:[{...spot,size:5,motif:'eye',name:'左目'}],cuts:[{...spot,name:'左目',diameters:[3,3,3]}]};
 const t={};choosePart(s,t,'motifs.0');assert.equal(t.partKeys.length,2);groupParts(s,t);groupParts(s,t,true);
 choosePart(structuredClone(s),t,'motifs.0');assert.deepEqual(t.partKeys,['motifs.0']);
});
