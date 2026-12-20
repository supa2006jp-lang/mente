import * as THREE from 'three';
import Clipper from 'clipper-lib';
import {closedSurfacePath} from './surface-sketch-data.js';

const vec=p=>new THREE.Vector3(...p);
const scale=1e6;
const polygon=points=>points.map(([x,y])=>({X:Math.round(x*scale),Y:Math.round(y*scale)}));
function ringDirection(path){
 // Projects saved before direction metadata was added have only XYZ samples.
 // Their oriented area gives a stable plane even when the first side is straight.
 const area=new THREE.Vector3(),anchor=vec(path[0]);
 for(let i=1;i<path.length-1;i++)area.add(vec(path[i]).sub(anchor).cross(vec(path[i+1]).sub(anchor)));
 return area.normalize();
}
function footprint(path,u,v){
 const samples=path.slice(0,-1).map(p=>[vec(p).dot(u),vec(p).dot(v)]);
 const clean=Clipper.Clipper.CleanPolygon(polygon(samples),2);
 return clean.map(({X,Y})=>[X/scale,Y/scale]);
}
const inside=(a,b)=>a.every(p=>Clipper.Clipper.PointInPolygon(p,b)===1);
export function surfaceContour(data,index){
 const path=data.paths[index];
 if(!closedSurfacePath(path))throw Error('閉じた曲面投影を選択してください。開いた経路はパイプに使えます。');
 const d=data.directions?vec(data.directions[index]):ringDirection(path);
 if(d.lengthSq()<.99)throw Error('輪郭が交差しているか、面積がありません。');
 const u=vec(Math.abs(d.x)<.8?[1,0,0]:[0,1,0]).cross(d).normalize(),v=d.clone().cross(u);
 const outer=footprint(path,u,v),boundary=polygon(outer),holes=[];
 if(outer.length<3||Math.abs(Clipper.Clipper.Area(boundary))<1e6||
  Clipper.Clipper.SimplifyPolygon(boundary,Clipper.PolyFillType.pftEvenOdd).length!==1)throw Error('輪郭が交差しているか、面積がありません。');
 // Only direct children are holes. A nested island can be selected separately.
 const nested=[];
 for(const [i,other] of data.paths.entries()){
  if(i===index||!closedSurfacePath(other))continue;
  if(data.directions&&d.dot(vec(data.directions[i]))<.999999)continue;
  const points=footprint(other,u,v),poly=polygon(points);
  if(points.length>=3&&inside(poly,boundary))nested.push({points,poly});
 }
 for(const child of nested)if(!nested.some(p=>p!==child&&inside(child.poly,p.poly)))holes.push(child.points);
 const samples=Array.from({length:Math.min(20,path.length-1)},(_,i)=>path[Math.floor(i*(path.length-1)/Math.min(20,path.length-1))]);
 return {frame:{u:u.toArray(),v:v.toArray(),n:d.toArray()},outer,holes,samples};
}
