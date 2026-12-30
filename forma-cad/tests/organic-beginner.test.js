import test from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {adjustSimple,beginnerStart,canScale,finishPanel,previewSize,rememberBeginner,samplePanel,setPreviewSize,simpleControls,tunePanel} from '../src/organic-beginner.js';

test('a first project is guided, existing users and multi-body merge retain their workspace',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const prefs=new Map();
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>prefs.get(k)??null,setItem:(k,v)=>prefs.set(k,v)}});
  assert.equal(beginnerStart('shape'),true);
  assert.equal(beginnerStart('merge'),false);
  assert.equal(beginnerStart('shape',true),false);
  for(const pick of ['all','animal','existing']){
   prefs.set('forma.organic.guide.v1',pick);assert.equal(beginnerStart('shape'),false);
  }
  rememberBeginner(true);assert.equal(beginnerStart('shape',true),true);
  assert.equal(beginnerStart('merge'),false);
  assert.equal(prefs.get('forma.organic.guide.v1'),'existing');
  rememberBeginner(false);assert.equal(beginnerStart('shape'),false);
  Object.defineProperty(globalThis,'localStorage',{get(){throw Error('unavailable');},configurable:true});
  assert.equal(beginnerStart('shape'),true);rememberBeginner(false);
 }finally{
  if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage;
 }
});

test('sample controls suit each model, stay in range, and repeated adjustments do not compound',()=>{
 for(const [name,ids] of [['cub',['head','belly']],['doll',['head','legs']],['tail',['width','round']],['grip',['width','round']]]){
  const s=organicPreset(name);
  assert.equal(canScale(s),true);
  assert.deepEqual(simpleControls(s).map(c=>c[0]),ids);
  for(const [id,,start,min,max] of simpleControls(s)){
   assert.throws(()=>adjustSimple(s,id,max+1));
   for(const value of [min,max,max,start]){
    adjustSimple(s,id,value);organicProfile(s);
    assert.ok(Math.abs(simpleControls(s).find(c=>c[0]===id)[2]-value)<.001);
   }
  }
  assert.throws(()=>adjustSimple(s,'other',100));
 }
 const path=organicPreset('grip'),original=structuredClone(path.points);
 adjustSimple(path,'width',30);
 assert.equal(Math.max(...path.points.map(p=>p[3])),30);
 for(const [i,p] of path.points.entries()){
  assert.deepEqual(p.slice(0,3),original[i].slice(0,3));
  assert.equal(p[3],original[i][3]*1.25);
 }
});

test('measure all outputs, handle invalid previews and rescale uniformly from the chosen dimension',()=>{
 const dims=previewSize([{vertices:Float32Array.of(2,3,0,14,24,29)},{vertices:[-3,-6,-1,0,0,0]}]);
 assert.deepEqual(dims,[17,30,30]);
 for(const group of [[],[{}],[{vertices:[0,2]}],[{vertices:[0,0,0,NaN,3,1]}]])assert.equal(previewSize(group),null);
 const shape=organicPreset('tail'),before=structuredClone(shape);
 for(const bad of [0,NaN,1,160,Infinity])assert.throws(()=>setPreviewSize(shape,dims,1,bad));
 assert.deepEqual(shape,before);
 setPreviewSize(shape,dims,1,45);
 assert.deepEqual(shape.points[0],before.points[0].map(n=>n*1.5));
 assert.ok(!finishPanel(shape,[180,12,20],false).includes('A1 mini'));
 assert.match(finishPanel(shape,[180.1,12,20],false),/A1 mini/);
});

test('leave precise and externally anchored inputs alone and only suggest tools for the current part',()=>{
 for(const s of [organicPreset('formula'),{...organicPreset('tail'),targets:['a']},{...organicPreset('tail'),locks:['points.0']},organicPreset('merge')]){
  assert.equal(canScale(s),false);
  assert.deepEqual(simpleControls(s),[]);
  assert.throws(()=>setPreviewSize(s,[4,5,6],0,4));
  assert.doesNotMatch(finishPanel(s,[4,5,6],false),/data-beginner-size/);
 }
 const cub=organicPreset('cub'),doll=organicPreset('doll');
 assert.match(tunePanel(cub,{},false),/笑顔/);assert.doesNotMatch(tunePanel(doll,{},true),/笑顔/);
 assert.match(finishPanel(doll,[54,19,108],true),/関節を付ける/);
 assert.match(finishPanel(cub,[49,44,73],false),/色の断面を確認/);
 assert.match(samplePanel('cub',false,'','tail',true),/今の形を残す/);
 assert.doesNotMatch(samplePanel('cub',false,'','',false),/今の部品を使う/);
});
