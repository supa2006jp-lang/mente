export class LayoutEditHistory {
 constructor(limit=50){this.limit=limit;this.reset();}
 reset(value){this.entries=value?[{value:structuredClone(value),ready:false}]:[];this.index=this.entries.length-1;this.group=null;this.time=0;}
 get current(){return this.entries[this.index];}
 get canUndo(){return this.index>0;}
 get canRedo(){return this.index+1<this.entries.length;}
 record(value,{group=null,ready=false,now=Date.now()}={}){
  if(this.current&&JSON.stringify(this.current.value)===JSON.stringify(value)){if(ready)this.current.ready=true;return;}
  const row={value:structuredClone(value),ready};
  const coalesce=group&&group===this.group&&now-this.time<800&&this.index===this.entries.length-1&&!this.current?.ready;
  this.entries.splice(this.index+1);if(coalesce)this.entries[this.index]=row;else{this.entries.push(row);if(this.entries.length>this.limit)this.entries.shift();this.index=this.entries.length-1;}
  this.group=group;this.time=now;
 }
 move(delta){const at=this.index+delta;if(at<0||at>=this.entries.length)return null;this.index=at;this.group=null;return structuredClone(this.current);}
}
