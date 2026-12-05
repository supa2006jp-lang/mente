export function footLengthComparison(row){
 const requested=Number.isFinite(row?.setting)?row.setting:Number.isFinite(row?.requestedLength)?row.requestedLength:null,actual=Math.max(0,row?.length||0);
 return requested===null?'実際 '+actual.toFixed(1)+' mm':(row.setting==null?'自動目安 ':'指定 ')+requested.toFixed(1)+' mm → 実際 '+actual.toFixed(1)+' mm';
}
