import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {directEdgeHit,screenEdgeCandidates} from '../src/selection-candidates.js';

const mesh={},face={object:mesh},visible=()=>true;
function edge(offsetX,offsetY=0,body=mesh){
 return {mesh:body,offsetX,offsetY,distance:Math.hypot(offsetX,offsetY)};
}

test('the automatic hit on a face matches the displayed stroke and keeps broad alternatives',()=>{
 const near=edge(2),far=edge(2.01),behind=edge(.2,0,{});
 assert.equal(directEdgeHit([near],face,visible),near);
 assert.equal(directEdgeHit([far],face,visible),null);
 assert.equal(directEdgeHit([behind,near],face,visible),near);
 assert.equal(directEdgeHit([near],{...face,planePreferred:true},visible),null);
 assert.equal(directEdgeHit([near,far],null,c=>c!==near),far);
 assert.equal(directEdgeHit([near],face,()=>false),null);
});

test('a visible opposite boundary protects the centre of even a very narrow face',()=>{
 const a=edge(.8,.6),b=edge(-.8,-.6);
 assert.equal(directEdgeHit([a,b],face,visible),null);
 assert.equal(directEdgeHit([a,b],face,c=>c!==b),a,'ignore occluded edges');
 assert.equal(directEdgeHit([a,edge(-.8,-.6,{})],face,visible),a,'ignore other bodies');
 assert.equal(directEdgeHit([a,edge(1.2,.6)],face,visible),a,'same-side curve facets');
 assert.equal(directEdgeHit([a,edge(-.6,.8)],face,visible),a,'corner');
 assert.equal(directEdgeHit([a,edge(-3,-2)],face,visible),a,'deliberately near one side');
 const exact=edge(0);
 assert.equal(directEdgeHit([exact,b],face,visible),exact);
});

test('edge offsets use CSS pixels after projection without losing the candidates for Tab',()=>{
 const camera=new THREE.OrthographicCamera(-50,50,50,-50,.1,100);
 camera.position.z=10;
 const body=new THREE.Mesh(),lines=new THREE.BufferGeometry();
 lines.setAttribute('position',new THREE.Float32BufferAttribute([-1,-5,0,-1,5,0,1,-5,0,1,5,0],3));
 body.add(new THREE.LineSegments(lines));
 const hit={object:body},at=x=>screenEdgeCandidates([body],camera,100,100,x,50);
 const centre=at(50);
 assert.equal(directEdgeHit(centre,hit,visible),null);
 assert.equal(centre.length,2);
 assert.equal(directEdgeHit(centre,null,visible),centre[0]);
 assert.ok(directEdgeHit(at(50.9),hit,visible));
 assert.equal(at(56).length,2);
 assert.equal(directEdgeHit(at(56),hit,visible),null);
});
