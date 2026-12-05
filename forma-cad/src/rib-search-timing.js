export class SearchTiming {
 constructor(now=()=>performance.now(),previous){this.now=now;this.started=now();this.changed=this.started;this.stage='検査を開始・結果を待機';this.rows=[];this.previous=previous;}
 progress(value){const stage=String(value?.stage||'計算しています').slice(0,240);if(stage===this.stage)return;this.flush();this.stage=stage;}
 flush(){const at=this.now(),elapsedMs=Math.max(0,at-this.changed);this.rows.push({stage:this.stage,elapsedMs});this.changed=at;}
 snapshot(done=false){const at=this.now(),rows=[...this.rows,{stage:this.stage,elapsedMs:Math.max(0,at-this.changed)}],stages=[];for(const r of rows){const found=stages.find(v=>v.stage===r.stage);if(found)found.elapsedMs+=r.elapsedMs;else if(stages.length<64)stages.push({...r});}const elapsedMs=Math.max(0,at-this.started);return {elapsedMs,currentStage:this.stage,stages,attempts:done?[...(this.previous?.attempts||[]).slice(-4),{elapsedMs,lastStage:this.stage}]:this.previous?.attempts||[]};}
}
