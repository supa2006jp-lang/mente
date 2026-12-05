const copy=v=>structuredClone(v);
export class RouteDraft {
 constructor(bridges,{key,saved,limit=50}={}){this.bridges=bridges;this.key=key;this.limit=limit;this.entries=[{routes:[],automatic:[]}];this.index=0;this.restored=false;
  if(saved?.version===1&&saved.key===key&&Array.isArray(saved.entries)&&saved.entries.length>0&&saved.entries.length<=limit&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<saved.entries.length)try{this.entries=saved.entries.map(s=>this.validate(s));this.index=saved.index;this.restored=true;}catch{}
 }
 validate(s){if(!s||!Array.isArray(s.routes)||!Array.isArray(s.automatic)||s.routes.length>this.bridges.length||s.automatic.length>this.bridges.length)throw Error('下書きが不正です。');const seen=new Set(),valid=i=>Number.isInteger(i)&&i>=0&&i<this.bridges.length;
  for(const [i,path]of s.routes){const b=this.bridges[i];if(!valid(i)||seen.has(i)||!Array.isArray(path)||path.length<2||path.length>18||!path.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=2000))||JSON.stringify(path[0])!==JSON.stringify(b.path[0])||JSON.stringify(path.at(-1))!==JSON.stringify(b.path.at(-1)))throw Error('下書きの経路が不正です。');seen.add(i);}
  for(const i of s.automatic){if(!valid(i)||seen.has(i))throw Error('下書きの指定が重複しています。');seen.add(i);}return copy(s);
 }
 get state(){return copy(this.entries[this.index]);}get canUndo(){return this.index>0;}get canRedo(){return this.index<this.entries.length-1;}
 record(state){const s=this.validate(state);if(JSON.stringify(s)===JSON.stringify(this.entries[this.index]))return;this.entries.splice(this.index+1);this.entries.push(s);if(this.entries.length>this.limit)this.entries.shift();this.index=this.entries.length-1;}
 move(delta){const next=this.index+delta;if(next<0||next>=this.entries.length)return null;this.index=next;return this.state;}
 snapshot(){return {version:1,key:this.key,updatedAt:new Date().toISOString(),entries:copy(this.entries),index:this.index};}
}
