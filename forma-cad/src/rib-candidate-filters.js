import {candidateConditions} from './rib-candidate-conditions.js';
export function candidateFilters(value={}){const out={};for(const key of ['plates','volume','hours']){const v=value[key];out[key]=v==null||v===''?null:Number.isFinite(Number(v))&&Number(v)>0?Number(v):null;}out.showUnknown=value.showUnknown!==false;return out;}
export function filterCandidates(rows,value,profile={}){const f=candidateFilters(value),matched=[],unknown=[],excluded=[];
 for(const c of rows.filter(v=>v.ok)){if(f.plates!==null&&(c.plateCount??1)>f.plates||f.volume!==null&&c.volume/1000>f.volume){excluded.push(c);continue;}
  if(f.hours!==null){const s=c.gcode?.metrics?.seconds,verified=c.gcode?.confirmed===true&&candidateConditions(c.gcode,c,profile).status==='match';if(!verified||!Number.isFinite(s)){unknown.push(c);continue;}if(s>f.hours*3600){excluded.push(c);continue;}}
  matched.push(c);
 }return {matched,unknown,excluded,visible:[...matched,...f.showUnknown?unknown:[]]};
}
