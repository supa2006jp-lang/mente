export function candidateMaterialRows(candidate){
 const a=candidate.result?.analysis;if(!a)return [];
 const rows=a.groups.map((g,index)=>({key:'wall:'+index,type:'wall',groupKey:g.key,plate:g.plate??0,targets:g.targets,label:'プレート '+((g.plate??0)+1)+'・壁 '+(index+1)+'（足・接続を含む）',volume:g.materialVolume}));
 for(const [index,b]of (a.bridges||[]).entries())rows.push({key:'bridge:'+index,type:'bridge',bridgeKey:b.key,plate:b.plate??0,label:'プレート '+((b.plate??0)+1)+'・橋 '+(index+1),volume:b.volume??null});
 return rows.map(r=>({...r,percent:r.volume==null||!a.materialVolume?null:r.volume/a.materialVolume*100}));
}
