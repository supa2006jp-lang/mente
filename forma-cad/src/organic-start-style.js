export const startStyle=String.raw`
#organic-dialog .og-title [data-start=menu]{display:inline-flex;align-items:center;gap:6px;margin-left:6px;border:1px solid #bad2d4;border-radius:8px;font-size:13px;background:#f4faf9;color:#165c5d;padding:5px 11px}
#organic-dialog .og-title [data-start=menu]::before{content:"";width:11px;height:11px;background:linear-gradient(#166e69 0 0) 0 0,linear-gradient(#166e69 0 0) 0 100%,linear-gradient(#166e69 0 0) 100% 0,linear-gradient(#166e69 0 0) 100% 100%;background-size:4.5px 4.5px;background-repeat:no-repeat}
#organic-dialog.og-at-home[open]{grid-template-rows:auto minmax(0,1fr)}
#organic-dialog.og-at-home :is(.og-tabs,.og-steps,.og-foot,.og-body,.og-title [data-start],.og-title [data-extra],.og-title [data-beginner],.og-title small){display:none!important}
#organic-dialog.og-at-home .og-title{padding:13px 23px;border-bottom:1px solid #dce7e8}
#organic-dialog.og-at-home .og-title strong::after{display:none}
#organic-dialog[open] .og-title [data-action=close]{margin-left:auto}
#organic-dialog .og-home-other [data-practice-name]::before{content:"チュートリアル"}
@media(max-width:660px){#organic-dialog .og-home-other [data-practice-name]::before{content:"練習"}}
#organic-dialog .og-home{overflow:auto;overscroll-behavior:contain;background:linear-gradient(159deg,#f8fbfc,#eff6f6);display:flex;align-items:flex-start}
#organic-dialog .og-home-inner{width:min(100%,1060px);margin:auto;padding:24px clamp(18px,3.2vw,46px)}
#organic-dialog .og-home-head,#organic-dialog .og-home-other{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
#organic-dialog .og-home h2{font-size:clamp(19px,2vw,25px);letter-spacing:.01em;line-height:1.35;font-weight:720;margin:0;color:#163b4d}
#organic-dialog .og-home h2:focus,#organic-dialog .og-home h3:focus{outline:0}
#organic-dialog .og-home p{margin:7px 0 0;font-size:14px;color:#476474}
#organic-dialog .og-home .og-work{margin:0;padding:0;border:none;background:none}
#organic-dialog .og-home .og-work-line{display:none}
#organic-dialog .og-home .og-recovery{margin:12px 0 0;padding:10px}
#organic-dialog .og-home .og-recovery p{margin:0}
#organic-dialog .og-home-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin:22px 0}
#organic-dialog .og-home-way{display:flex;align-items:center;flex-direction:column;justify-content:center;position:relative;text-align:center;gap:10px;background:#fff;border:1px solid #cddfe3;box-shadow:0 3px 7px #14364906;border-radius:16px;padding:16px 10px 21px;min-height:176px;transition:border-color .15s,box-shadow .15s}
#organic-dialog .og-home-way[data-start=clay]{background:#e4f6f0;border-color:#65b1a1;color:#115c55}
#organic-dialog .og-home-way em{position:absolute;top:10px;left:10px;border-radius:10px;background:#0b7568;color:#fff;font:650 11px/1.4 system-ui;padding:3px 9px}
#organic-dialog .og-home-way svg{width:min(154px,66%);height:clamp(66px,10vh,100px);margin-top:4px}
#organic-dialog .og-home-way strong{display:block;font-size:17px;font-weight:675}
#organic-dialog .og-home-way small{display:block;font-size:12.5px;line-height:1.6;font-weight:450;margin-top:4px;color:#466473}
#organic-dialog .og-home-way i{position:absolute;top:12px;right:15px;font:500 18px/1 system-ui;color:#51828a}
#organic-dialog .og-home-way:is(:hover,:focus-visible){background:#f7fffd;border-color:#12786b;box-shadow:0 5px 15px #175f6916}
#organic-dialog .og-home-other{color:#536d7b;font-size:13px}
#organic-dialog .og-home-other button{background:transparent;border-color:#b9d2da;color:#244f64;padding:8px 14px}
#organic-dialog .og-home-question{margin:32px 0 42px;padding:24px;border-left:4px solid #08796c;border-radius:4px 12px 12px 4px;background:#fff;box-shadow:0 3px 13px #1338470f}
#organic-dialog .og-home-question h3{font-size:19px;margin:0}
#organic-dialog .og-home-question div{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
#organic-dialog .og-home-question button:first-child,#organic-dialog .og-home-head [data-start=return],#organic-dialog .og-beginner .og-choose-primary{background:#087669;color:white;border-color:#087669;padding:9px 14px}
#organic-dialog .og-home-question button:first-child:hover,#organic-dialog .og-home-head [data-start=return]:hover,#organic-dialog .og-beginner .og-choose-primary:hover{background:#05584f;color:#fff}
@media(max-width:920px){
 #organic-dialog .og-home-inner{padding:18px 22px}
 #organic-dialog .og-home-options{gap:10px}
 #organic-dialog .og-home-way strong{font-size:15px}
 #organic-dialog .og-home-way small{font-size:12px}
 #organic-dialog .og-home-way em{font-size:10px;padding:2px 6px;left:7px;top:7px}
}
@media(max-height:715px) and (min-width:721px){
 #organic-dialog .og-home-inner{padding-block:12px}
 #organic-dialog .og-home-options{margin:12px 0;gap:10px}
 #organic-dialog .og-home-way{min-height:140px;padding:9px 10px 14px;gap:4px}
 #organic-dialog .og-home-way svg{height:66px}
}
@media(max-width:720px){
 #organic-dialog .og-home-inner{padding:14px}
 #organic-dialog.og-at-home .og-title{padding:7px 12px}
 #organic-dialog .og-home-options{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px 0}
 #organic-dialog .og-home-way{gap:5px;padding:11px 4px;min-height:137px;border-radius:11px}
 #organic-dialog .og-home-way svg{height:56px}
 #organic-dialog .og-home-way strong{font-size:14px}
 #organic-dialog .og-home-way small{font-size:11px;margin:3px auto 0;line-height:1.4}
 #organic-dialog .og-home-way i{display:none}
 #organic-dialog .og-home-way em{position:static;line-height:1.3;margin-block:-4px -5px;order:-1}
 #organic-dialog .og-home-head p,#organic-dialog .og-home-other{font-size:12px}
 #organic-dialog .og-home-question{margin:16px 0;padding:14px}
 #organic-dialog .og-home-other{gap:7px}
 #organic-dialog .og-home-other button{width:100%}
 #organic-dialog .og-title [data-start=menu]{padding:4px 7px;font-size:11px;gap:4px;margin-left:0}
 #organic-dialog .og-title small{display:none}
 #organic-dialog .og-title [data-start=menu]::before{display:none}
}
@media(max-width:360px){
 #organic-dialog .og-home-way strong{font-size:12px}
}
#organic-dialog .og-steps button.og-done span{color:transparent;position:relative;background:#d8eee7}
#organic-dialog .og-steps button.og-done span::after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;font-weight:700;color:#076a57}
#organic-dialog .og-steps button.og-done{color:#28675f}
#organic-dialog .og-first-cue{position:absolute;pointer-events:none;left:50%;top:50%;transform:translate(-50%,-50%);margin:0;padding:11px 16px;border-radius:12px;background:#ffffffba;color:#31586a;border:1px dashed #6e99aa;max-width:88%;width:max-content;text-align:center;font-size:14px}
#organic-dialog .og-view.og-blank{background-image:linear-gradient(#759eb219 1px,transparent 1px),linear-gradient(90deg,#759eb219 1px,transparent 1px);background-size:24px 24px;background-position:center;background-color:#f2f8fb}
#organic-dialog .og-view.og-blank .og-legend{display:none}
#organic-dialog .og-basic-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:14px 0 20px}
#organic-dialog .og-basic-options button{display:grid;place-items:center;gap:3px;background:#f8fbfc;min-height:91px;padding:12px 4px;border-radius:11px;font-size:14px}
#organic-dialog .og-basic-options button svg{width:54px;height:49px}
#organic-dialog[data-path=clay] .og-basic-options{grid-template-columns:repeat(3,minmax(0,1fr))}
#organic-dialog .og-base-measures{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:13px;margin:16px 0 6px}
#organic-dialog .og-base-measures label{display:grid;gap:5px;color:#294756;font-weight:620}
#organic-dialog .og-base-measures span{display:flex;align-items:center;gap:6px;color:#537184;font-weight:500}
#organic-dialog .og-base-measures input{width:100%;min-width:0;padding:9px;font-size:16px;font-variant-numeric:tabular-nums;background:#fdfeff}
#organic-dialog .og-base-measures input:invalid{border-color:#b84530}
#organic-dialog .og-beginner .og-next-action{font-size:13px;line-height:1.7;background:#e9f5f1;color:#16534c;padding:12px 14px;border-radius:10px;margin:15px 0}
#organic-dialog .og-beginner .og-pick select{width:100%;text-overflow:ellipsis}
#organic-dialog .og-beginner .og-photo-input .od-choices{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#organic-dialog .og-photo-input .od-choices button{font-size:12px}
#organic-dialog .og-photo-input [data-trace-go],#organic-dialog .og-photo-input [data-trace-use]{font-size:14px;font-weight:650;padding:10px 8px;width:100%;background:#087365;color:#fff}
#organic-dialog .og-photo-input .od-numbers{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:11px 0}
#organic-dialog .og-photo-input .od-numbers label{display:grid;gap:4px}
#organic-dialog .og-photo-input small{color:#456274;line-height:1.6;font-size:12px}
#organic-dialog .og-photo-input :is(.od-trace-model h4,.od-inline,[data-trace-note]){display:none}
#organic-dialog .og-photo-input [data-trace-status]{color:#165b65}
#organic-dialog:is([data-path=clay],[data-path=ink],[data-path=basics],[data-path=solid],[data-path=photo]) .og-edit{display:flex;flex-direction:column}
#organic-dialog:is([data-path=clay],[data-path=ink],[data-path=basics],[data-path=solid],[data-path=photo]) .og-edit>*{flex-shrink:0}
#organic-dialog:is([data-path=clay],[data-path=ink],[data-path=basics],[data-path=solid],[data-path=photo]) .og-design{order:1;margin:16px 0}
#organic-dialog:is([data-path=clay],[data-path=ink],[data-path=basics],[data-path=solid],[data-path=photo]) .og-work:not(:has(.og-recovery:not([hidden]))){order:2;margin-top:14px}
#organic-dialog .og-start-confirm{margin-top:0}
@media(max-width:520px){
 #organic-dialog .og-steps button{font-size:clamp(10px,3vw,12px);padding:2px;gap:3px}
 #organic-dialog .og-steps button+button::before{width:2vw;margin-right:1px}
 #organic-dialog .og-steps button span{width:18px;height:18px}
 #organic-dialog .og-basic-options{grid-template-columns:repeat(4,1fr);gap:5px;margin:9px 0}
 #organic-dialog .og-basic-options button{font-size:12px;min-height:67px;padding:5px 1px}
 #organic-dialog .og-basic-options button svg{width:41px;height:35px}
 #organic-dialog .og-first-cue{font-size:12px}
 #organic-dialog .og-steps{padding-inline:1px}
}
`;
