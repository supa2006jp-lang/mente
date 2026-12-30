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

#organic-dialog .og-work{margin-bottom:10px}
#organic-dialog .og-reminder{display:flex;align-items:center;justify-content:space-between;gap:5px;background:#e6f4ef;color:#146357;font-size:12px;border-radius:7px;padding:5px 8px;margin-bottom:10px}
#organic-dialog .og-reminder button{font-size:12px;white-space:nowrap;flex:none;padding:4px 7px}
#organic-dialog .og-work-line,#organic-dialog .og-comparisons :is(.og-copy-title,section div),#organic-dialog .og-diagnostic>b:first-child{display:flex;align-items:center;gap:6px;justify-content:space-between}
#organic-dialog .og-work-line span{min-width:0;color:#466276;font-size:11.5px}
#organic-dialog .og-work-line button{background:#eef6f6;border-color:#d1e7e6;color:#0f5d59;font-size:12px;padding:5px 9px}
#organic-dialog .og-recovery{background:#fff2de;border-radius:9px;padding:10px;margin:0 0 8px}
#organic-dialog .og-recovery p{margin:0 0 5px}
#organic-dialog .og-recovery button{font-size:12px;margin-right:4px}
#organic-dialog .og-samples{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
#organic-dialog .og-samples button{padding:6px 1px 8px;min-width:0}
#organic-dialog .og-samples button svg{max-width:100%;height:63px}
#organic-dialog .og-samples strong{font-size:14px}
#organic-dialog .og-samples small{font-size:11px;white-space:normal}
#organic-dialog .og-samples [aria-pressed=true]::after{top:4px;right:4px;width:15px;height:15px;font-size:10px}
#organic-dialog .og-beginner .og-pick,#organic-dialog .og-beginner .og-setting{display:flex;align-items:center;flex-direction:row;gap:9px;margin:10px 0 4px;line-height:1.5;font-size:13px;font-weight:600;color:#244555}
#organic-dialog .og-beginner .og-pick select{flex:1;background:#f3fafa;color:#0c635b;border-color:#b3d7d0}
#organic-dialog .og-beginner .og-setting input{width:17px;height:17px;flex:none;accent-color:#057565;margin:0}
#organic-dialog .og-pose{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
#organic-dialog .og-pose button{min-width:0;white-space:normal;font-size:12px}
#organic-dialog .og-pose button:last-child{grid-column:span 2}
#organic-dialog .og-beginner .og-diagnostic{margin:14px 0 8px;padding:11px 13px;border:1px solid #d1e1e8;border-radius:9px;background:#f7fafc;color:#294856}
#organic-dialog .og-diagnostic button{color:#0a5f59;background:white;padding:6px 10px;border-color:#b1d5d2}
#organic-dialog .og-diagnostic>b:first-child{margin-bottom:7px;font-size:14px}
#organic-dialog .og-diagnostic .og-finding{padding:7px 0;border-top:1px solid #dae5eb}
#organic-dialog .og-finding b{font-size:13px;color:#176859}
#organic-dialog .og-finding[data-warn=true] b{color:#984500}
#organic-dialog .og-finding p{font-size:12px;overflow-wrap:anywhere;margin:3px 0}
#organic-dialog .og-comparisons{color:inherit;background:white;width:min(90vw,850px);border:1px solid #d2dfdf;border-radius:14px;padding:18px 22px;box-shadow:0 15px 58px #10243338;overflow:auto}
#organic-dialog .og-comparisons::backdrop{background:#192c3d61}
#organic-dialog .og-comparisons strong{font-size:17px}
#organic-dialog .og-triptych{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
#organic-dialog .og-triptych section{display:flex;gap:7px;padding:11px;flex-direction:column;min-width:0;margin:0;border:1px solid #d2e1e3;border-radius:10px}
#organic-dialog .og-triptych section :is(img,span){display:grid;place-items:center;color:#6e8694;aspect-ratio:1;object-fit:contain;width:100%;background:radial-gradient(white,#eef3f4);border-radius:6px}
#organic-dialog .og-triptych section>button,#organic-dialog .og-recovery [data-copy=continue]{background:#0c7468;color:white;border-color:#0c7468}
#organic-dialog .og-triptych button{padding:7px;white-space:normal;min-width:0;line-height:1.4}
#organic-dialog .og-triptych small{font-variant-numeric:tabular-nums}
#organic-dialog .og-triptych section div button{flex:1}
@media(max-width:755px){
 #organic-dialog .og-samples button svg{height:47px}
 #organic-dialog .og-samples small{font-size:10px}
 #organic-dialog .og-comparisons{padding:11px 10px}
 #organic-dialog .og-triptych{gap:4px}
 #organic-dialog .og-triptych section{padding:5px}
 #organic-dialog .og-triptych section div{flex-direction:column;align-items:stretch}
 #organic-dialog .og-triptych :is(button,small){font-size:11px;padding:4px 1px}
 #organic-dialog .og-work-line button{font-size:11px;padding:4px}
}
`;
