export function supportCalculationLabel(update){
 if(!update?.stage)return '';
 const face=update.supportFace;
 const prefix=Number.isInteger(face?.number)&&Number.isFinite(face?.height)?'下面 '+face.number+'（高さ '+Number(face.height.toFixed(2))+' mm） ／ ':'';
 return prefix+update.stage;
}
export function supportRetryLabel(retry){
 if(!retry)return '';
 const before=supportCalculationLabel(retry.calculation);
 const outcome=retry.outcome==='succeeded'?'自動再試行で復旧しました。':retry.outcome==='cancelled'?'自動再試行を中断しました。':'自動再試行でも計算を完了できませんでした。';
 return outcome+(before?' 初回の停止箇所 '+before+'。':'');
}
