import {ribReportStale,ribReviewModelKey} from './reinforcement-rib-report.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
export function ribFeedbackPatch(analysis,input,review){
 if(!review?.report||ribReportStale(review.report,ribReviewModelKey(analysis,input.target),review.config)||!review.report.result.confirmed||!review.report.result.complete)throw Error('現在の形状に位置を合わせ、未対応命令のないG-codeを再照合してください。');
 const rows=review.report.result.contacts,parts=analysis.parts||[{target:input.target,analysis}],patches=[];let offset=0;
 for(const part of parts){const p=reinforcementRibSettings({...input,...input.overrides?.[part.target],target:part.target}),overrides=structuredClone(p.contactOverrides),changes=[];
  for(const [index,c]of part.analysis.contactDetails.entries()){const row=rows[offset+index];if(!row||!['missing','disconnected'].includes(row.status)&&row.connection?.status!=='disconnected')continue;
   const layers=Math.min(12,Math.floor(3/p.layerHeight),Math.round(c.dimensions.layers)+1),width=Math.min(6,Math.round((c.dimensions.width+p.lineWidth)*1000)/1000);if(layers<=c.dimensions.layers&&width<=c.dimensions.width)continue;
   const o={direction:p.direction,side:c.side,height:c.localHeight,tangent:c.tangent,width,layers,removal:c.dimensions.removal,cutOffset:c.dimensions.cutOffset},at=overrides.findIndex(v=>v.direction===o.direction&&v.side===o.side&&Math.abs(v.height-o.height)<.025&&Math.abs(v.tangent-o.tangent)<.025);if(at<0)overrides.push(o);else overrides[at]=o;changes.push({index,point:c.point,before:c.dimensions,after:o});
  }offset+=part.analysis.contactDetails.length;if(changes.length)patches.push({target:part.target,patch:{contactOverrides:overrides},changes});
 }if(offset!==rows.length)throw Error('接続数が検査結果と一致しません。再照合してください。');return patches;
}
