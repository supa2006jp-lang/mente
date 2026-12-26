'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class MaintenanceApp {}
for (const name of ['precision','annotations','vertices','layout','lens-ink']) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'app-photo-' + name + '.js'), 'utf8'), { MaintenanceApp });
}
const app = new MaintenanceApp();
const near = (a,b,t=.0002) => assert.ok(Math.abs(a - b) < t, a + ' ≠ ' + b);

test('photo comparison considers only common coverage, with optional exposure correction', () => {
    const width = 14, height = 8;
    const ref = new Uint8Array(width * height * 4).fill(255);
    const next = ref.slice();
    for (let i = 0; i < ref.length; i += 4) {
        ref.fill(100,i,i+3); next.fill(121,i,i+3);
        if ((i / 4) % width === 0) next[i+3] = 0;
    }
    const raw = app.photoDifferenceMap(ref,next,width,height,false);
    assert.equal(raw.shared,(width-2)*height);
    assert.equal(raw.diff[2],21);
    assert.equal(raw.valid[1],0);
    next.fill(0,4*3,4*3+3);
    const result = app.photoDifferenceMap(ref,next,width,height,true);
    assert.equal(result.shift,-21);
    assert.equal(result.diff[12],0);
    assert.ok(result.diff[3]>0);
    assert.equal(app.photoDifferenceMap(ref,new Uint8Array(ref.length),width,height,true).shared,0);
});

test('a colour-only change is detectable even when relative brightness is the same', () => {
    const map = app.photoDifferenceMap([255,0,0,255],[0,0,255,255],1,1,true);
    assert.equal(map.diff[0],255);
    assert.equal(map.shared,1);
});

test('a translated lens stroke keeps its shape and an endpoint edit does not affect its tail', () => {
    const s = {tool:'arrow',xy:[.1,.2,.75,.9],color:'#112233',both:true,width:.009};
    const t = app.photoInkTransform(s,-1,[.8,-.8]);
    near(t.xy[0],.35); near(t.xy[1],0); near(t.xy[2],1); near(t.xy[3],.7);
    const f = app.photoInkTransform(s,1,[-.32,-.5]);
    near(f.xy[0],.1); near(f.xy[1],.2); near(f.xy[2],.43); near(f.xy[3],.4);
    assert.deepEqual(s.xy,[.1,.2,.75,.9]);
    assert.equal(f.both,true);
});

test('freehand resizing scales every point about the opposite handle', () => {
    const s = {tool:'pen',xy:[.1,.1,.3,.5,.5,.3]};
    const resized = app.photoInkTransform(s,2,[.4,.2]);
    [.1,.1,.5,.7,.9,.4].forEach((v,i) => near(resized.xy[i],v));
    const horizontal = app.photoInkTransform({tool:'pen',xy:[.1,.2,.3,.2]},2,[.5,.1]);
    assert.ok(horizontal.xy.every(Number.isFinite));
});

test('vertex data is bounded, serializable and rejects invalid and self-intersecting polygons', () => {
    const v = [[-.2,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
    const value = shapeVertices => app.photoAnnotationFields({mode:'rect',shapeVertices}).shapeVertices;
    assert.equal(value(v),JSON.stringify(v));
    assert.equal(value(value(v)),value(v));
    for (const raw of ['not JSON','[null]',[],v.slice(1),[v[0],v[2],v[1],v[3]],[v[0],v[0],v[2],v[3]],
        [v[0],v[1],v[2],[1,2]],[v[0],v[1],v[2],[NaN,.5]]]) assert.equal(value(raw),undefined);
    assert.equal(app.photoVertices({mode:'circle',shapeVertices:v}),null);
    assert.equal(app.photoPolygonHit(v,-40,-40,100,100).inside,false);
    assert.equal(app.photoPolygonHit(v,0,0,100,100).inside,true);
    near(app.photoPolygonHit(v,47,0,100,100).distance,3);
});

test('normalizing an off-centre rotated trapezoid keeps the world position of every corner', () => {
    for (const angle of [0,Math.PI/3,Math.PI,5.19]) {
        const box = {x:180,y:120,angle};
        const v = [[-90,-13],[53,-30],[75,48],[-50,47]];
        const p = app.photoVertexPose(v,box,80);
        const c = Math.cos(angle), s = Math.sin(angle);
        JSON.parse(p.shapeVertices).forEach(([a,b],i) => {
            const x = a*p.size*p.stretch, y = b*p.size*p.stretchY;
            near(p.x+x*c-y*s,box.x+v[i][0]*c-v[i][1]*s);
            near(p.y+x*s+y*c,box.y+v[i][0]*s+v[i][1]*c);
        });
    }
});

test('layout honours fixed pins and moves a lens with its caption without mutating the draft', () => {
    const photo = { x:0,y:0,width:300,height:200 };
    const pin = {x:20,y:10,w:35,h:40};
    const a = { boxes:[pin],annotation:true };
    const b = { boxes:[{...pin},{x:20,y:52,w:84,h:15}],annotation:true,movable:true,priority:1 };
    const c = { boxes:[{x:188,y:60,w:48,h:45}],annotation:true,movable:true,priority:0 };
    const result = app.photoLayoutPlan([a,b,c],photo,5);
    assert.equal(result.before,1); assert.equal(result.after,0);
    assert.equal(result.moved.length,1);
    const [item] = result.moved;
    assert.equal(item.boxes.length,2); assert.equal(item.boxes[1].y-item.boxes[0].y,42);
    assert.equal(b.boxes[0].y,10);
    assert.equal(app.photoLayoutPlan([a,b],{ ...photo,width:30 },5).moved.length,0);
});

test('reference landmarks use the same non-stretched fit as the comparison preview', () => {
    const [a,b] = app.photoReferencePoints([{x:0,y:0},{x:1,y:1}],2,.5);
    near(a.x,.375); near(a.y,0); near(b.x,.625); near(b.y,1);
    const [c,d] = app.photoReferencePoints([{x:0,y:0},{x:1,y:1}],.5,2);
    near(c.x,0); near(c.y,.375); near(d.x,1); near(d.y,.625);
});
