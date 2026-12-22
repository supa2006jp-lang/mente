import {pipeProfile,pipeThreadSizes} from './pipe-thread.js';

export const threadTypeOptions='<option value="metric60">メートルねじ（M・60°）</option><option value="'+pipeProfile+'">管用平行ねじ（G・55°）</option>';

export function pipeThreadOptions(useDiameter=false){
 return pipeThreadSizes.map(item=>{
  const option=new Option(item.designation+'　Ø'+item.diameter.toFixed(3)+' mm',useDiameter?item.diameter:item.size);
  option.dataset.pipeSize=item.size;return option;
 });
}

export function pipeSummary(s,internal=false){
 return 'JIS B 0202　'+s.tpi+'山/インチ　ピッチ '+s.pitch.toFixed(4)+' mm　山角55°\n基準外径 Ø'+s.diameter.toFixed(3)+' mm　'+(internal?'めねじ内径':'谷径')+' Ø'+s.minor.toFixed(3)+' mm';
}
