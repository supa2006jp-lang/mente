export const beginnerStyle=String.raw`
#organic-dialog.og-easy .og-title strong::after{content:"かんたん";display:inline-block;font-size:11px;line-height:1.6;background:#e5f4f0;padding:2px 7px;border-radius:5px;color:#09675c;margin-left:4px}
@media(max-width:600px){#organic-dialog.og-easy .og-title strong::after{display:none}}
#organic-dialog .og-title [data-beginner=switch]{font-size:12px;padding:5px 11px;background:#edf6f4;border:1px solid #b1d5cd;color:#075f56;font-weight:650}
#organic-dialog.og-easy :is(.og-tabs,.og-fields,.og-report,.og-info,.og-reading,#organic-sculpt,.og-foot [data-action=close],.og-direct :is([data-direct=edit],[data-direct=sketch],[data-direct=guides])){display:none}
#organic-dialog.og-easy:not([data-step="2"]) :is(.og-quick,[data-extra=compare]),#organic-dialog.og-easy:not([data-step="3"]) #organic-apply{display:none}
#organic-dialog.og-easy .og-status:not([data-error=true])~[data-action=refresh]{display:none}
#organic-dialog.og-easy .og-title{padding-bottom:8px}
#organic-dialog .og-steps{background:#f6faf9;display:flex;justify-content:center;align-items:center;gap:9px;border-block:1px solid #dbe7e6;padding:8px 16px}
#organic-dialog .og-steps button{display:flex;gap:8px;align-items:center;justify-content:center;font-size:13px;font-weight:650;background:none;border:none;color:#516775;min-height:36px;padding:3px 15px}
#organic-dialog .og-steps button+button:before{content:"";width:clamp(20px,6vw,90px);height:1px;background:#c4d8d7;margin-right:23px;pointer-events:none}
#organic-dialog .og-steps button span{display:grid;place-items:center;width:25px;height:25px;background:#e2eeeb;border-radius:50%;font-size:12px}
#organic-dialog .og-steps button[aria-current=step]{color:#05584e}
#organic-dialog .og-steps button[aria-current=step] span{background:#087365;color:white}
#organic-dialog .og-steps button:disabled{opacity:1;color:#738290}
#organic-dialog .og-steps button:not(:disabled):hover{color:#056c60;text-decoration:underline;text-underline-offset:4px}
#organic-dialog.og-easy .og-body{grid-template-columns:minmax(0,1fr) 405px}
#organic-dialog.og-easy .og-edit{padding:21px 22px 18px}
#organic-dialog .og-beginner h2{font:700 18px/1.45 system-ui,sans-serif;color:#163949;margin:0 0 5px}
#organic-dialog .og-beginner p{margin:6px 0 11px;color:#4c6571;font-size:13px;line-height:1.65}
#organic-dialog .og-beginner .og-note,#organic-dialog .og-beginner .og-alert,#organic-dialog .og-question{margin:15px 0 9px;padding:10px 13px;background:#eef7f5;border-radius:9px;color:#255853;line-height:1.65}
#organic-dialog .og-beginner .og-alert,#organic-dialog .og-question{background:#fff5e3;color:#7b460c}
#organic-dialog .og-question div,#organic-dialog .og-choices{margin-top:7px;display:flex;gap:5px}
#organic-dialog :is(.og-choices,.og-question) button{flex:1;padding:8px 3px}
#organic-dialog .og-samples{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0 12px}
#organic-dialog .og-samples button{border-radius:12px;display:grid;position:relative;justify-items:center;gap:3px;background:#f8fafb;padding:10px 4px 12px}
#organic-dialog .og-samples button:hover{background:#f2f9f8}
#organic-dialog .og-samples strong{font-size:15px}
#organic-dialog .og-samples small{font-size:12px;color:#526b79;font-weight:400}
#organic-dialog .og-beginner button[aria-pressed=true]{color:#075d54;background:#e8f6f2;border-color:#118171;box-shadow:inset 0 0 0 1px #118171}
#organic-dialog .og-samples [aria-pressed=true]::after{content:"✓";display:grid;position:absolute;place-items:center;top:7px;right:7px;width:19px;height:19px;border-radius:50%;background:#087365;color:white;font-size:12px}
#organic-dialog .og-beginner :is(.og-wide,.og-use){width:100%;padding:10px 8px;margin-top:6px}
#organic-dialog .og-source{display:flex;gap:8px;align-items:center;flex-direction:row;font-size:13px}
#organic-dialog .og-source select{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis}
#organic-dialog .og-leave{display:flex;gap:10px;align-items:center;justify-content:flex-end;flex:1;flex-wrap:wrap;font-size:13px}
#organic-dialog .og-leave [data-beginner=stay]{color:white;background:#086e65}
#organic-dialog .og-leave [data-beginner=discard]{color:#a13427}
#organic-dialog .og-foot .og-leave:not([hidden])~*{display:none}
#organic-dialog .og-use span{display:block;color:#536a76;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:400;font-size:12px}
#organic-dialog .og-links{display:flex;gap:4px 13px;flex-wrap:wrap;margin-top:10px}
#organic-dialog .og-links button{background:transparent;color:#116661;border:0;padding:7px 2px;text-decoration:underline;text-underline-offset:4px}
#organic-dialog .og-beginner [data-beginner=cancel-size]{margin-left:5px;font-size:12px;padding:4px 6px}
#organic-dialog .og-beginner .og-slider{margin:12px 0 0;gap:2px}
#organic-dialog .og-beginner .og-slider span{font-size:14px;font-weight:600}
#organic-dialog .og-beginner .og-slider input{height:28px}
#organic-dialog .og-beginner .og-adjust{margin-top:13px;padding-top:15px;border-top:1px solid #deeaeb}
#organic-dialog .og-measures{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;padding:12px 0;background:#f2f7f9;color:#475f6f;font-size:12px;border-radius:10px;margin:14px 0}
#organic-dialog .og-measures strong{display:block;font:650 21px/1.5 system-ui;font-variant-numeric:tabular-nums;color:#203d4d}
#organic-dialog .og-measures span+span{border-left:1px solid #d7e2e8}
#organic-dialog .og-scale,#organic-dialog .og-scale label{display:flex;flex-direction:row;align-items:center;gap:10px;white-space:nowrap}
#organic-dialog .og-scale label,#organic-dialog .og-scale label input{flex:1;min-width:0;width:0;font-size:14px}
#organic-dialog.og-easy .og-foot .og-primary{min-width:111px;padding:10px 18px;font-size:14px}
#organic-dialog.og-easy .og-foot [data-beginner=back]{padding:10px 16px}
#organic-dialog.og-easy .og-legend span.og-instruction{display:block}
#organic-dialog.og-easy .og-direct [data-direct]{font-size:12px}
@media(max-width:995px){
 #organic-dialog.og-easy .og-body{grid-template-columns:minmax(0,1fr) 348px}
 #organic-dialog.og-easy .og-edit{padding:14px}
 #organic-dialog.og-easy .og-direct{top:auto;bottom:12px;left:auto;right:9px;transform:none}
 #organic-dialog.og-easy .og-view .og-legend{display:none}
}
@media(max-width:755px){
 #organic-dialog.og-easy .og-body{grid-template-columns:minmax(0,1fr);grid-template-rows:41% minmax(0,1fr)}
 #organic-dialog.og-easy .og-edit{padding:13px}
 #organic-dialog .og-steps{gap:1px;padding:4px}
 #organic-dialog .og-steps button{padding:3px;gap:4px;font-size:12px;white-space:nowrap;min-height:31px}
 #organic-dialog .og-steps button+button:before{width:4vw;margin:0 4px 0 0}
 #organic-dialog .og-steps button span{width:21px;height:21px;font-size:11px}
 #organic-dialog .og-samples{gap:7px;margin:9px 0}
 #organic-dialog .og-samples button{padding:4px 2px 6px;gap:1px}
 #organic-dialog .og-samples button svg{height:47px}
 #organic-dialog .og-samples strong{font-size:13px}
 #organic-dialog .og-samples small{font-size:11px}
 #organic-dialog .og-beginner h2{font-size:16px}
 #organic-dialog.og-easy .og-title{padding:4px 8px;gap:5px;height:auto}
 #organic-dialog .og-title [data-beginner=switch]{padding:4px 7px;font-size:11px}
 #organic-dialog.og-easy .og-direct{bottom:5px;right:6px}
 #organic-dialog.og-easy .og-direct [data-direct]{font-size:11px;padding:4px}
 #organic-dialog.og-easy .og-views{left:6px;transform:none}
 #organic-dialog.og-easy .og-foot .og-primary,#organic-dialog.og-easy .og-foot [data-beginner=back]{padding:9px;min-width:0;font-size:13px}
 #organic-dialog.og-easy .og-status{min-width:70px}
 #organic-dialog.og-easy .og-foot{display:flex;justify-content:flex-end;gap:5px 8px}
 #organic-dialog.og-easy .og-foot .og-status{flex-basis:100%;line-height:1.4}
 #organic-dialog.og-easy .og-foot [data-beginner=back]{margin-right:auto}
 #organic-dialog.og-easy .og-foot .og-primary{min-width:110px}
 #organic-dialog.og-easy .og-beginner .og-slider input{height:24px}
}
@media(max-width:465px){#organic-dialog .og-title{height:auto;gap:4px}#organic-dialog .og-title:has([data-beginner=switch]:not([hidden])) small{display:none}}
@media(max-width:755px) and (min-width:570px) and (max-height:550px){#organic-dialog.og-easy .og-body{grid-template-columns:minmax(0,1fr) 46%;grid-template-rows:1fr}}
`;
