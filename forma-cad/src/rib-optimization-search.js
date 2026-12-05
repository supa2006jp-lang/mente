import {SearchTiming} from './rib-search-timing.js';
import {checkedOptimizationCandidate,materialWinner} from './rib-optimization-plans.js';
import {distinctCandidateCards,candidateFailure} from './rib-candidate-review.js';
export {optimizationWinners} from './rib-candidate-review.js';
export class RibOptimizationSearch{
 constructor({evaluate,cancel,changed,now=()=>performance.now()}){Object.assign(this,{evaluate,cancel,changed,now});this.reset();}
 reset(){if(this.running)this.stop();this.generation=(this.generation||0)+1;this.running=false;this.plans=[];this.rows=[];this.repairs=[];this.index=0;this.limit=0;this.generated=0;this.error=null;this.stopReason=null;this.elapsedMs=0;this.retryOrder=[];this.retrySelection=null;this.currentTiming=null;this.reviewState??={};}
 get candidates(){return [...this.rows,...this.repairs];}
 get deferred(){const rows=this.rows.filter(r=>r.deferred);return [...[...new Set(this.retryOrder)].map(id=>rows.find(r=>r.id===id)).filter(Boolean),...rows.filter(r=>!this.retryOrder.includes(r.id))];}
 get best(){return materialWinner(this.candidates);}
 get remaining(){return this.index<this.plans.length;}
 stop(){this.generation++;this.current=null;this.currentTiming=null;const active=this.running;this.running=false;if(active)this.stopReason='manual';this.abortWait?.();this.abortWait=null;if(active)this.cancel();this.changed?.(this);}
 async start(data,limit,policy){this.reset();this.plans=data.plans;this.generated=data.generated;return this.more(limit,policy);}
 restore(job){this.reset();this.plans=structuredClone(job.plans);this.rows=structuredClone(job.rows);this.repairs=structuredClone(job.repairs||[]);this.index=job.index;this.generated=job.generated;this.reviewState=structuredClone(job.reviewState||{});this.retryOrder=Array.isArray(job.retryOrder)?job.retryOrder.filter(id=>this.rows.some(r=>r.deferred&&r.id===id)):[];this.retrySelection=Array.isArray(job.retrySelection)?job.retrySelection.filter(id=>this.rows.some(r=>r.deferred&&r.id===id)):null;this.changed?.(this);}
 async more(count=8,policy={}){if(this.running)return;this.limit=Math.min(this.plans.length,this.index+count);return this.run(Array.from({length:this.limit-this.index},(_,i)=>i+this.index),policy,false);}
 async retryDeferred(policy={},ids=this.retrySelection){if(this.running)return;return this.run(this.deferred.filter(r=>ids===null||ids.includes(r.id)).map(r=>this.rows.indexOf(r)),policy,true);}
 async run(indices,policy,retry){
  if(!indices.length)return;this.running=true;this.stopReason=null;const token=++this.generation,started=this.now(),deadline=policy.timeLimitSeconds>0?started+policy.timeLimitSeconds*1000:Infinity;let stalled=0,benchmark=this.best;this.changed?.(this);
  try{for(const index of indices){if(token!==this.generation)return;if(this.now()>=deadline){this.stopReason='time';break;}const candidate=this.plans[index],attempts=(this.rows[index]?.attempts||0)+1;this.current=candidate;this.changed?.(this);
    const cap=policy.candidateTimeSeconds>0?policy.candidateTimeSeconds*1000*(retry?2:1):Infinity,end=Math.min(deadline,this.now()+cap);let timer,row;const timing=new SearchTiming(this.now,this.rows[index]?.timing);this.currentTiming=timing.snapshot();const progress=p=>{if(token!==this.generation||!this.running)return;timing.progress(p);this.currentTiming=timing.snapshot();this.changed?.(this);};const interrupted=Symbol('interrupted'),timeUp=Symbol('time');
    try{const wait=new Promise(resolve=>{this.abortWait=()=>resolve(interrupted);if(Number.isFinite(end))timer=setTimeout(()=>resolve(timeUp),Math.max(0,end-this.now()));});const result=await Promise.race([this.evaluate(candidate,progress),wait]);if(token!==this.generation||result===interrupted)return;
     if(result===timeUp){this.cancel();row={...candidate,ok:false,deferred:true,attempts,error:'時間上限で保留しました。未検査の候補を先に進めます。'};}else row={...checkedOptimizationCandidate(candidate,result),attempts};
    }catch(e){if(token!==this.generation)return;row={...candidate,ok:false,attempts,error:e.message,failure:candidateFailure(e,candidate)};}finally{clearTimeout(timer);if(token===this.generation)this.abortWait=null;}
    row.timing=timing.snapshot(true);this.currentTiming=null;this.rows[index]=row;if(!retry)this.index=index+1;const keep=new Set(distinctCandidateCards(this.candidates).map(v=>v.candidate));for(const v of this.candidates)if(!keep.has(v))delete v.result;
    this.elapsedMs=this.now()-started;const best=this.best,improved=best&&(!benchmark||(best.plateCount??1)<(benchmark.plateCount??1)||best.removalComplete&&!benchmark.removalComplete||best.removalComplete===benchmark.removalComplete&&best.volume<benchmark.volume*.995);if(improved){benchmark=best;stalled=0;}else if(!row.deferred)stalled++;this.changed?.(this);
    if(this.now()>=deadline){this.stopReason='time';break;}if(policy.stopWhenStalled&&best&&stalled>=5){this.stopReason='stalled';break;}
   }
  }finally{if(token===this.generation){this.elapsedMs=this.now()-started;this.running=false;this.current=null;this.stopReason??=this.remaining?'limit':this.deferred.length?'deferred':'complete';this.changed?.(this);}}
 }
}
