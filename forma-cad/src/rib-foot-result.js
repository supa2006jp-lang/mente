export const footReasonText={economy:'省材料の判断で延長不要',alternative:'空きのある代替方向',bed:'プレート端・余白',part:'部品との間隔不足',rib:'別の足場との間隔不足',bridge:'横つなぎとの間隔不足',keepout:'配置禁止エリア',root:'足場につながる根元が足りない',unchecked:'実形状の間隔を確認できない',disabled:'手動OFF',user:'指定した上限'};
export const footDirectionReason=row=>row.reason==='economy'&&row.length>=1?'省材料の長さ':footReasonText[row.reason]||'延長できる接続を未確認';
export function footResultText({count=0,directions=[]}={}){
 const extended=directions.filter(r=>r.length>=1),n=Math.max(count,extended.length),alternatives=extended.filter(r=>r.alternative).length;
 if(n)return '足場を'+n+'方向へ延長'+(alternatives?'（うち'+alternatives+'方向は代替）':'');
 if(!directions.length)return '足場の延長なし（再計算すると理由を確認できます）';
 const causes=new Map();for(const row of directions){const reason=row.setting===0||row.status==='disabled'?'disabled':row.reason||'unknown';causes.set(reason,(causes.get(reason)||0)+1);}
 return '足場の延長なし：'+[...causes].map(([reason,count])=>(footReasonText[reason]||'延長できる接続を未確認')+' '+count+'方向').join(' ／ ');
}
export function layoutFootResultText(analysis){
 if(!analysis.footExtension?.enabled)return '';
 const directions=(analysis.groups||[]).flatMap(g=>g.footExtension?.directions||[]);
 return footResultText({count:analysis.footExtension.count,directions});
}
