'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class MaintenanceApp {}
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'app-shift-notebook-core.js'), 'utf8'), { MaintenanceApp });
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'app-photo-selection.js'), 'utf8'), { MaintenanceApp });
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'app-photo-appearance.js'), 'utf8'), { MaintenanceApp });
const app = new MaintenanceApp();
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, a + ' ≠ ' + b);

test('a tap keeps the stamp preset, and reverse drags fit the stored symbol bounds', () => {
    const start = { x: 330, y: 220 };
    for (const mode of ['circle', 'rect', 'arrow', 'dimension']) {
        assert.equal(app.getShiftPhotoCompareDragGeometry(mode, start, { x: 328, y: 221 }, 56), null);
    }
    for (const mode of ['circle', 'rect']) {
        const end = { x: 60, y: 144 };
        const box = app.getShiftPhotoCompareDragGeometry(mode, start, end, 56);
        near(box.x, 195); near(box.y, 182);
        near(box.size * box.stretch, 270); near(box.size * box.stretchY, 76);
        const square = app.getShiftPhotoCompareDragGeometry(mode, start, end, 56, true);
        near(square.size * square.stretchY, 270);
        near(square.size * square.stretch, 270);
        near(square.y + 135, start.y);
        for (const target of [{x: 330, y: 0}, {x: 2400, y: 210}, {x: 335, y: 225}]) {
            const bounds = app.getShiftPhotoCompareDragGeometry(mode, start, target, 56);
            assert.ok(bounds.size >= 24 && bounds.size <= 700);
            assert.ok([bounds.stretch, bounds.stretchY].every(v => v >= 0.5 && v <= 5));
        }
    }
});

test('arrows and dimension lines keep their starting point and snap in screen pixels', () => {
    for (const mode of ['arrow', 'dimension']) {
        for (const [dx, dy] of [[-270, -35], [180, 112], [-12, 37], [0, -260]]) {
            for (const snap of [true, false]) {
                const start = { x: 300, y: 280 };
                const line = app.getShiftPhotoCompareDragGeometry(mode, start, { x: 300 + dx, y: 280 + dy }, 56, snap);
                const length = line.size * 0.86 * line.stretch;
                near(length, Math.hypot(dx, dy));
                const angle = line.angle * Math.PI / 180;
                near(line.x - Math.cos(angle) * length / 2, start.x);
                near(line.y - Math.sin(angle) * length / 2, start.y);
                if (snap) near(line.angle % 45, 0);
                else { near(line.x, 300 + dx / 2); near(line.y, 280 + dy / 2); }
            }
        }
    }
});

test('long pen strokes retain corners, loops and their endpoint within the 500-point save limit', () => {
    const path = Array.from({ length: 1001 }, (_, i) => i <= 500
        ? { x: i / 5, y: 0 } : { x: 100, y: (i - 500) / 5 });
    const turns = app.fitShiftPhotoComparePenPoints(path, 1400, 230);
    assert.deepEqual(turns, [path[0], path[500], path[1000]]);
    const wave = path.map((p, i) => ({ x: i / 10, y: i % 2 ? 5 : 95 }));
    const fitted = app.fitShiftPhotoComparePenPoints(wave, 350, 800);
    assert.equal(fitted.length, 500);
    assert.equal(fitted[0], wave[0]); assert.equal(fitted.at(-1), wave.at(-1));
    assert.ok(fitted.every((p, i) => i === 0 || p.x > fitted[i - 1].x));
    const loop = [...path, path[0]];
    assert.deepEqual(app.fitShiftPhotoComparePenPoints(loop, 300, 800), [...turns, path[0]]);
    assert.equal(app.fitShiftPhotoComparePenPoints(turns, 400, 400), turns);
});

test('every corner keeps its opposite corner fixed and Shift scales about the center', () => {
    const box = { left: 60, top: 40, width: 160, height: 80, right: 220, bottom: 120, cx: 140, cy: 80 };
    for (const corner of ['nw', 'ne', 'sw', 'se', 'n', 'w', 's', 'e']) {
        const dx = corner.includes('e') ? 40 : corner.includes('w') ? -40 : 0;
        const dy = corner.includes('s') ? 20 : corner.includes('n') ? -20 : 0;
        const free = app.getPhotoResizeFactors(box, corner, dx, dy);
        near(free.ox, dx < 0 ? box.right : dx > 0 ? box.left : box.cx);
        near(free.oy, dy < 0 ? box.bottom : dy > 0 ? box.top : box.cy);
        near(free.sx, dx ? 1.25 : 1); near(free.sy, dy ? 1.25 : 1);
        const centered = app.getPhotoResizeFactors(box, corner, dx, dy, true);
        near(centered.ox, box.cx); near(centered.oy, box.cy);
        near(centered.sx, dx ? 1.5 : 1); near(centered.sy, dy ? 1.5 : 1);
    }
});

test('a group moves in pixels across different photos without distorting paths at their edges', () => {
    const states = [
        { x: 80, y: 10, points: [], layer: { width: 500, height: 250 } },
        { points: [{ x: 5, y: 3 }, { x: 95, y: 65 }], layer: { width: 400, height: 300 } }
    ];
    const right = app.limitPhotoSelectionMove(states, 150, 200);
    near(right.dx, 20); near(right.dy, 105);
    const left = app.limitPhotoSelectionMove(states, -80, -80);
    near(left.dx, -20); near(left.dy, -9);
});

test('a corner or side can pass the size slider limits while keeping a serializable shape', () => {
    const layer = { left: 0, top: 0, width: 1200, height: 400 };
    for (const angle of [0, 90, 180, 270]) {
        for (const [size, sx, sy, expectedW, expectedH] of [
            [24, .75, .75, 18, 18], [24, -1, -1, 12, 12], [700, 1.2, 1.2, 840, 840],
            [40, 8, 1, 320, 40], [40, 1, 18, 40, 400], [80, 1, .22, 80, 17.6]
        ]) {
            const mark = { style: { setProperty() {} }, dataset: {} };
            const item = { mode:'circle', mark, layer, angle, size, stretch:1, stretchY:1, points: [], x:50, y:50 };
            app.applyPhotoResize({ states: [item] }, { ox:600, oy:200, sx, sy });
            const result = mark.dataset;
            assert.ok(result.size >= 24 && result.size <= 700);
            assert.ok([result.stretch, result.stretchY].every(n => n >= .5 && n <= 5));
            near(result.size * result.stretch, angle % 180 ? expectedH : expectedW);
            near(result.size * result.stretchY, angle % 180 ? expectedW : expectedH);
        }
    }
});

test('appearance edits preserve untouched mixed values and use each tool’s valid stroke range', () => {
    const states = [
        {mode:'rect', stroke:2.98, color:'#dc2626'},
        {mode:'polyline', stroke:4.5, color:'#2563eb'},
        {mode:'freehand', stroke:0.12, color:'#dc2626'}
    ];
    const changes = edits => JSON.parse(JSON.stringify(app.photoAppearanceChanges({ states }, edits)));
    assert.equal(changes({rotation:360,color:'invalid',stroke:Infinity}).changed, false);
    assert.equal(changes({rotation:-405}).rotation,-45);
    assert.deepEqual(changes({color:'#DC2626'}).styles,[{},{color:'#dc2626'},{}]);
    assert.deepEqual(changes({strokeDelta:10}).styles,[{stroke:3},{stroke:4.6},{stroke:0.22}]);
    assert.deepEqual(changes({strokeDelta:-10}).styles,[{stroke:2.88},{stroke:4.4},{stroke:0.1}]);
    assert.deepEqual(changes({stroke:900}).styles,[{stroke:3},{stroke:8},{stroke:8}]);
    assert.deepEqual([...app.getShiftPhotoCompareStrokeLimits(states.map(s => s.mode))],[35,300]);
    assert.deepEqual([...app.getShiftPhotoCompareStrokeLimits(['polyline','freehand'])],[10,800]);
});

test('rotating a group transforms vertices, editable pen sources and symbols around one pixel pivot', () => {
    const subject = new MaintenanceApp();
    subject.updateShiftPhotoCompareFreehandMark = (el, points) => { el.dataset.points = JSON.stringify(points); };
    const mark = () => ({ dataset:{}, style:{ setProperty(key, value) { this[key] = value; } } });
    const shape = { mark:mark(), layer:{left:100,top:40,width:600,height:260}, x:40,y:50,points:[],angle:345.5 };
    const pen = { mark:mark(), layer:{left:180,top:50,width:400,height:200}, angle:0,
        points:[{x:40,y:50},{x:55,y:45}], source:'[{"x":60,"y":30}]' };
    const model = { states:[shape,pen], bounds:{cx:380,cy:150} };
    subject.rotatePhotoSelection(model,90);
    near(parseFloat(shape.mark.style.left),260/6);
    near(parseFloat(shape.mark.style.top),70/2.6);
    near(Number(shape.mark.dataset.angle),75.5);
    assert.equal(pen.mark.style['--mark-rotate'],'0deg');
    const [a,b] = JSON.parse(pen.mark.dataset.points), [original] = JSON.parse(pen.mark.dataset.freehandSourcePoints);
    near(a.x,50); near(a.y,30);
    near(b.x,52.5); near(b.y,60);
    near(original.x,60); near(original.y,70);
    // Pointer samples use the same initial model. Returning to zero must restore the original geometry.
    subject.rotatePhotoSelection(model,0);
    near(parseFloat(shape.mark.style.left),40); near(parseFloat(shape.mark.style.top),50);
    assert.deepEqual(JSON.parse(pen.mark.dataset.points),pen.points);
    assert.equal(pen.mark.dataset.freehandSourcePoints,pen.source);
});
