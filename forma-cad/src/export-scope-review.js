export function exportScopeReview(scope,ids,loadedParts,placement){
 const selected=new Set(ids),included=scope.filter(p=>selected.has(p.id)),excluded=scope.filter(p=>!selected.has(p.id));
 return {
  parts:[...(loadedParts||included.map(p=>({...p,color:'#2aabb0'}))),...excluded.map(p=>({...p,id:'excluded:'+p.id,color:'#84929c',ghost:true,...(placement?{vertices:p.vertices.map((v,i)=>v*placement.scale+placement.offset[i%3])}:{})}))],
  excluded:excluded.map(p=>({id:p.id,label:p.label,reason:p.excluded?'出力対象から除外':'今回選んだ対象に含まれない'})),
  hiddenIncluded:included.filter(p=>p.hidden).map(p=>p.id),
  summary:'出力 '+included.length+' 部品（うち非表示 '+included.filter(p=>p.hidden).length+'）／除外 '+excluded.length+' 部品。半透明の灰色は保存されません。'
 };
}
