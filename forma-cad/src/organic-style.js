export const organicStyle=String.raw`
#organic-dialog{color-scheme:light;padding:0;margin:auto;border:1px solid #cdd7de;border-radius:15px;background:#fff;color:#1c3344;box-shadow:0 24px 95px #0f273645;width:min(1150px,96vw);height:min(804px,94dvh);max-width:98vw;max-height:96dvh;overflow:hidden;font:13px/1.55 system-ui,"Meiryo",sans-serif;text-align:left}
#organic-dialog[open]{display:grid;grid-template-rows:auto auto minmax(0,1fr) auto}
#organic-dialog::backdrop{background:#0e233c60}
#organic-dialog *{box-sizing:border-box;letter-spacing:normal}
#organic-dialog [hidden]{display:none!important}
#organic-dialog :where(div,section,label,span){min-width:0}
#organic-dialog .og-title,#organic-dialog .og-foot,#organic-dialog .og-flex,#organic-dialog .og-tabs{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#organic-dialog .og-title{padding:13px 19px 10px;font-size:17px;font-weight:bold}
#organic-dialog .og-title small{font:12px/1.5 system-ui;color:#617688}
#organic-dialog button,#organic-dialog input,#organic-dialog select{color:#203a4c;background:#fff;border:1px solid #cbd7df;font:inherit;border-radius:7px;line-height:1.35;padding:6px 9px;min-width:0;height:auto;max-width:100%;box-shadow:none;margin:0;white-space:normal;cursor:pointer}
#organic-dialog button{font-weight:550}
#organic-dialog button:hover:not(:disabled){background:#e1f1f0;border-color:#529995;color:#08655e}
#organic-dialog button:disabled{opacity:.48;cursor:default}
#organic-dialog :is(button,input,select):focus-visible{outline:2px solid #38a99c;outline-offset:1px}
#organic-dialog .og-title button{margin-left:auto;padding:3px 9px;font-size:17px;border:0}
#organic-dialog .og-tabs{padding:0 16px;gap:3px;border-bottom:1px solid #d7e2e6}
#organic-dialog .og-tabs button{border:none;background:transparent;border-radius:7px 7px 0 0;padding:10px 13px;color:#54697a}
#organic-dialog .og-tabs button[aria-pressed=true]{background:#e8f5f3;box-shadow:inset 0 -3px #138579;color:#05645e}
#organic-dialog .og-body{display:grid;grid-template-columns:minmax(0,1fr) 470px;min-height:0;overflow:hidden}
#organic-dialog .og-edit{padding:17px 19px;overflow:auto;scrollbar-width:thin;border-left:1px solid #dbe4e8;overscroll-behavior:contain}
#organic-dialog .og-edit section+section,#organic-dialog .og-report:not(:empty){border-top:1px solid #e5ecef;padding-top:14px;margin-top:16px}
#organic-dialog .og-edit section{display:block}
#organic-dialog .og-view{position:relative;min-height:0;overflow:hidden;background:radial-gradient(ellipse at 55% 33%,#fbfdff,#e3ebf2)}
#organic-dialog .og-view canvas{display:block;height:100%;width:100%;position:absolute;inset:0;touch-action:none}
#organic-dialog .og-views{position:absolute;left:14px;top:14px;display:flex;gap:4px;z-index:1}
#organic-dialog .og-views button{font-size:12px;background:#ffffffdb}
#organic-dialog .og-legend{position:absolute;pointer-events:none;left:16px;bottom:15px;right:16px;display:grid;gap:2px;color:#506575;font-size:12px}
#organic-dialog .og-legend span{justify-self:start;background:#ffffffce;border-radius:6px;padding:3px 8px}
#organic-dialog .og-foot{padding:12px 17px;border-top:1px solid #d8e2e8}
#organic-dialog .og-status{flex:1;font-size:12px;color:#17695f;max-height:72px;overflow:auto}
#organic-dialog .og-status[data-error=true]{color:#ab3227}
#organic-dialog button.og-primary{color:white;background:#086e65;border-color:#086e65;padding:8px 17px}
#organic-dialog button.og-primary:hover:not(:disabled){background:#075952;color:white}
#organic-dialog .og-edit b{display:block;font-weight:650;font-size:14px;margin:0 0 7px}
#organic-dialog p{font-size:12px;line-height:1.65;color:#617383;margin:7px 0}
#organic-dialog .og-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:8px;margin:8px 0}
#organic-dialog label{display:flex;flex-direction:column;gap:4px;align-items:stretch;font:inherit;font-size:12px;margin:0;color:#3e5566;text-align:left}
#organic-dialog input:not([type=checkbox]),#organic-dialog select{width:100%;font-size:13px;padding:6px 7px;font-variant-numeric:tabular-nums;cursor:text}
#organic-dialog select{cursor:pointer}
#organic-dialog label.og-check{display:flex;align-items:center;flex-direction:row;gap:7px;padding:3px 0;font-size:13px;overflow-wrap:anywhere}
#organic-dialog .og-check input{width:15px;height:15px;flex:none;accent-color:#087970}
#organic-dialog .og-list{max-height:150px;overflow:auto;padding:6px 10px;border:1px solid #e2e8ed;border-radius:7px;margin:5px 0}
#organic-dialog table{width:100%;font:inherit;font-size:12px;border-spacing:3px;border-collapse:separate;table-layout:fixed}
#organic-dialog table :is(td,th){padding:0;border:none;background:transparent;text-align:center;word-break:break-word}
#organic-dialog table th{font-size:11px;font-weight:600;color:#5a7281;padding:2px 0}
#organic-dialog .og-table input:not([type=checkbox]){padding:5px 2px;text-align:center;font-size:12px;appearance:textfield;-moz-appearance:textfield}
#organic-dialog .og-table input::-webkit-inner-spin-button{appearance:none}
#organic-dialog .og-table button{padding:4px 6px;font-size:12px;border-color:transparent}
#organic-dialog .og-table tr:focus-within{background:#e8f6f5}
#organic-dialog .og-report table td{padding:5px 1px;background:#f2f6f8}
#organic-dialog .og-report tr.og-active td{background:#d8efeb;color:#0a514a}
#organic-dialog .og-report button{font-size:12px;padding:3px 6px;color:#0b7169}
#organic-dialog button[aria-pressed=true]{background:#e5f5f3;color:#00685e;border-color:#8dc3bd}
#organic-dialog .og-presets button{flex:auto;padding:6px}
@media(max-width:930px){
 #organic-dialog .og-body{grid-template-columns:minmax(0,1fr) 418px}
 #organic-dialog .og-edit{padding:13px}
 #organic-dialog .og-tabs button{font-size:12px;padding:8px}
}
@media(max-width:755px){
 #organic-dialog{width:98vw;height:96dvh}
 #organic-dialog .og-body{grid-template-columns:1fr;grid-template-rows:34% minmax(0,1fr)}
 #organic-dialog .og-title{padding:7px 11px}
 #organic-dialog .og-tabs{padding:0 6px;gap:1px}
 #organic-dialog .og-tabs button{padding:7px 6px}
 #organic-dialog .og-views{top:5px;left:7px}
 #organic-dialog .og-legend{bottom:5px;left:7px;font-size:11px}
 #organic-dialog .og-legend span+span{display:none}
 #organic-dialog .og-foot{padding:7px;gap:4px}
 #organic-dialog .og-foot button{font-size:12px;padding:6px}
 #organic-dialog .og-edit{padding:10px 8px}
}
#organic-dialog{width:min(1270px,96vw);height:min(858px,94dvh)}
#organic-dialog .og-body{grid-template-columns:minmax(0,1fr) 398px}
#organic-dialog .og-edit{padding:14px 17px}
#organic-dialog .og-edit section+section{margin-top:13px;padding-top:12px}
#organic-dialog .og-overlay{position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none;overflow:hidden}
#organic-dialog .og-view{background:radial-gradient(circle,#a4bac443 1px,transparent 1.3px) 50% 50%/20px 20px,radial-gradient(ellipse at 50% 38%,#f9fbfa,#e3ecef)}
#organic-dialog .og-views,#organic-dialog .og-direct{display:flex;align-items:center;gap:2px;padding:3px;background:#fffffff2;box-shadow:0 2px 5px #2749580d;border:1px solid #cedce2;border-radius:10px;z-index:2;max-width:calc(100% - 12px)}
#organic-dialog .og-direct{position:absolute;top:14px;right:14px}
#organic-dialog :is(.og-direct,.og-views) button{border-color:transparent;margin:0;background:none;font-size:12px;white-space:nowrap;padding:6px 8px}
#organic-dialog .og-direct [data-direct=undo],#organic-dialog .og-direct [data-direct=redo]{font:600 19px/17px system-ui}
#organic-dialog .og-view button[aria-pressed=true]{background:#0a716a;color:white;border-color:#0a716a}
#organic-dialog .og-view button[aria-pressed=true]:hover{background:#0d655f;color:white}
#organic-dialog .og-view [data-direct=guides][aria-pressed=true]{background:#e2f4ef;color:#06665c;border-color:transparent}
#organic-dialog .og-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#organic-dialog .og-presets button{padding:6px 0;display:flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;font-size:12px;background:#f9fbfb;border-color:#d9e4e7;border-radius:9px}
#organic-dialog .og-presets svg{width:min(39%,39px);min-width:0;color:#348985;pointer-events:none;display:block;height:23px}
#organic-dialog .og-presets [data-preset=formula] svg{color:#7163a9}
#organic-dialog .og-selection,#organic-dialog .og-slider>span,#organic-dialog .og-detail label{display:flex;align-items:center;gap:6px}
#organic-dialog .og-selection{padding:6px 8px;border-radius:9px;background:#eef5f5}
#organic-dialog .og-selection button{width:28px;height:27px;font-size:18px;padding:0}
#organic-dialog .og-selection strong{font-size:12px;white-space:nowrap;color:#125f5b}
#organic-dialog [data-coords]{font-size:11px;color:#456168;font-variant-numeric:tabular-nums;margin-left:auto;text-align:right;white-space:pre-wrap}
#organic-dialog label.og-slider{color:#324e5b;margin:10px 0;gap:1px}
#organic-dialog .og-slider output{margin-left:auto;color:#086e65;font-size:13px;font-weight:650;font-variant-numeric:tabular-nums}
#organic-dialog .og-slider input[type=range]{padding:0;cursor:pointer;height:22px;border:none;appearance:auto;background:none;accent-color:#0b8276;box-shadow:none;touch-action:pan-y}
#organic-dialog .og-command{gap:5px}
#organic-dialog .og-command button{flex:auto;font-size:12px}
#organic-dialog .og-command [data-direct=erase]{color:#a1442a}
#organic-dialog .og-check.og-sym{margin:9px 0;padding:3px 0;font-weight:600;cursor:pointer}
#organic-dialog .og-sym span{color:#776398;font-weight:500;font-size:11px}
#organic-dialog .og-detail label{flex-direction:row;justify-content:space-between}
#organic-dialog .og-detail select{width:106px}
#organic-dialog .og-values{margin-top:12px;border-top:1px solid #dce6e7;padding-top:9px}
#organic-dialog .og-values summary{cursor:pointer;font-weight:600;color:#32556a;padding:3px 0}
#organic-dialog .og-values[open] summary{margin-bottom:7px}
#organic-dialog .og-values .og-flex{margin:6px 0}
#organic-dialog .og-values label{margin-top:6px}
#organic-dialog .og-values tr.og-selected{background:#ffebd9}
#organic-dialog .og-legend span{background:#fffffff2}
@media(max-width:1040px) and (min-width:756px){
 #organic-dialog .og-body{grid-template-columns:minmax(0,1fr) 345px}
 #organic-dialog .og-edit{padding:12px}
 #organic-dialog .og-direct{top:7px;right:7px}
 #organic-dialog .og-views{top:7px;left:7px}
 #organic-dialog :is(.og-direct,.og-views) button{padding:5px 6px;font-size:11px}
}
@media(max-width:870px) and (min-width:756px){
 #organic-dialog .og-direct{top:49px;right:auto;left:7px}
}
@media(max-width:755px){
 #organic-dialog .og-body{grid-template-columns:minmax(0,1fr);grid-template-rows:46% minmax(0,1fr)}
 #organic-dialog .og-views,#organic-dialog .og-direct{top:5px;left:50%;right:auto;transform:translateX(-50%);padding:2px;border-radius:8px}
 #organic-dialog .og-direct{top:auto;bottom:5px}
 #organic-dialog :is(.og-direct,.og-views) button{font-size:11px;padding:5px 7px}
 #organic-dialog .og-view:has(.og-direct:not([hidden])) .og-legend{display:none}
 #organic-dialog .og-edit{border-top:1px solid #dbe4e8;border-left:0;padding:11px}
 #organic-dialog .og-command button{padding:6px 4px}
 #organic-dialog .og-presets button{padding:4px 0;gap:1px}
 #organic-dialog .og-presets svg{height:21px}
 #organic-dialog .og-title{height:37px}
 #organic-dialog .og-tabs{gap:0;padding:0 3px}
 #organic-dialog .og-tabs button{white-space:nowrap;font-size:clamp(10px,2.84vw,12px);padding:7px 2px;flex:1 0 auto}
 #organic-dialog .og-status{font-size:11px;max-height:53px}
 #organic-dialog .og-foot button{white-space:nowrap;font-size:12px;padding:6px}
 #organic-dialog .og-edit section+section{margin-top:8px;padding-top:8px}
}
@media(max-width:375px){
 #organic-dialog .og-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
 #organic-dialog .og-tabs button{font-size:12px;padding:4px}
 #organic-dialog .og-tabs button:only-child{grid-column:1/-1}
}
@media(max-height:550px){
 #organic-dialog .og-title{padding:3px 8px}
 #organic-dialog .og-tabs button{padding-block:5px}
 #organic-dialog .og-foot{padding:5px 8px}
 #organic-dialog .og-legend{display:none}
}
@media(max-height:550px) and (max-width:755px) and (min-width:570px){
 #organic-dialog .og-body{grid-template-columns:minmax(0,1fr) 46%;grid-template-rows:1fr}
}

#organic-dialog .og-title [data-extra=compare]{font-size:12px;background:#f2f6f8;color:#3c5665;border:1px solid #dce7ec;padding:5px 11px}
#organic-dialog .og-title [data-extra=compare][aria-pressed=true]{background:#f1e9fe;color:#754198;border-color:#bc9ad9}
#organic-dialog .og-title button+button{margin-left:1px}
#organic-dialog .og-nav{display:grid;grid-template-columns:1fr 1fr 1fr 1.3fr 1.3fr 1fr;background:#edf3f6;border-radius:9px;gap:2px;padding:3px;margin-bottom:13px;position:sticky;top:-5px;z-index:2}
#organic-dialog .og-nav button{font-size:13px;border:0;color:#466071;padding:7px 1px;white-space:nowrap;background:transparent}
#organic-dialog .og-nav button[aria-pressed=true]{color:#075f59;background:#fff;box-shadow:0 1px 4px #213d5024;font-weight:700}
#organic-dialog .og-row{display:flex;gap:6px;align-items:end;margin:8px 0}
#organic-dialog .og-row>*{flex:1 1 0}
#organic-dialog .og-row button{white-space:normal;padding:7px 3px}
#organic-dialog .og-more label,#organic-dialog .og-slider>span{color:#40586a;font-size:12px}
#organic-dialog .og-more :is(input,select):not([type=checkbox]){width:100%}
#organic-dialog .og-more .og-tip{font-size:12px;color:#617588;margin:6px 0 9px;line-height:1.65}
#organic-dialog [data-opt=body],#organic-dialog [data-opt=inspect]{margin-bottom:8px}
#organic-dialog .og-target,#organic-dialog [data-result]:not(:empty),#organic-dialog [data-fits]:not(:empty){font-size:12px;background:#ebf6f5;color:#145b59;border-radius:7px;padding:9px 10px;margin:8px 0;font-variant-numeric:tabular-nums}
#organic-dialog [data-fits][data-error=true]:not(:empty){background:#fff1ec;color:#a83b1a}
#organic-dialog .og-target{display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap}
#organic-dialog .og-more b{color:#1e3c50}
#organic-dialog [data-extra=sprout],#organic-dialog [data-extra=store],#organic-dialog [data-extra=load]{background:#087c73;color:white;border-color:#087c73}
#organic-dialog .og-reading{position:absolute;right:14px;bottom:13px;pointer-events:none;line-height:1.4;font-size:12px;padding:6px 11px;border-radius:8px;background:#103348ed;color:white;font-variant-numeric:tabular-nums;z-index:2;max-width:calc(100% - 28px)}
#organic-dialog .og-reading:empty{display:none}
#organic-dialog .og-view:has(.og-reading:not(:empty)) .og-instruction{display:none}
#organic-dialog .og-view:has(.og-reading:not(:empty)) .og-legend{bottom:48px}
@media(max-width:755px){
 #organic-dialog .og-title [data-extra=compare]{font-size:11px;padding:4px 6px}
 #organic-dialog .og-nav{margin-bottom:8px}
 #organic-dialog .og-nav button{padding:6px 0;font-size:12px}
 #organic-dialog .og-reading{bottom:45px;font-size:10.5px;right:5px;max-width:calc(100% - 10px);padding:4px 7px}
 #organic-dialog .og-row button{font-size:12px}
}
#organic-dialog .og-title strong{display:inline-flex;align-items:center;gap:4px;line-height:1}
#organic-dialog .og-title [data-manual]{margin-left:3px}
#organic-dialog .og-views button[aria-pressed="true"]{color:#006354;background:#e0f3ee}
@media(max-width:455px){#organic-dialog .og-title small{display:none}}
#organic-dialog .og-width-chart{margin:9px 0 5px;border:1px solid #d5e2e5;border-radius:9px;background:linear-gradient(#f5fafb,#f7fcfa)}
#organic-dialog .og-width-chart svg{display:block;width:100%}
#organic-dialog .og-width-key{display:flex;align-items:center;gap:12px;color:#3d5f71;font-size:12px}
#organic-dialog .og-width-key span:not(:last-child):before{display:inline-block;content:'';width:14px;vertical-align:middle;border-top:2px dashed #738b9c;margin-right:5px}
#organic-dialog .og-width-key span:nth-child(2):before{border-top:3px solid #087f77}
#organic-dialog [data-track-length]{margin-left:auto}
#organic-dialog [data-width-note]{font-size:12px;color:#04665e}
#organic-dialog [data-width-note][data-error=true]{color:#ac381f}
#organic-dialog [data-extra="widthApply"],#organic-dialog [data-extra="drawBranch"]{width:100%}
#organic-dialog [data-extra="drawBranch"],#organic-dialog #organic-sculpt{font-weight:650;color:#05655e;background:#ebf9f5;border-color:#93cfc2}
#organic-dialog .og-status{min-width:80px}
#organic-dialog .og-status [data-extra=refine]{background:#ffefcc;border:1px solid #d3a553;color:#713e09;font-size:12px;line-height:1.3;padding:3px 6px;margin-right:6px}
#organic-dialog .og-row input{min-width:0}
@media(max-width:650px){
 #organic-dialog .og-foot{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;gap:4px}
 #organic-dialog .og-status{grid-column:1/-1;max-height:36px}
 #organic-dialog .og-foot button{font-size:clamp(10px,3vw,12px);padding:6px 3px;white-space:normal}
 #organic-dialog .og-foot #organic-apply{grid-column:4;min-width:49px}
 #organic-dialog .og-nav button{font-size:11px}
}

#organic-dialog .og-stage{display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0;min-width:0}
#organic-dialog .og-quick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;background:#f7fafb;border-top:1px solid #d6e3e6;padding:8px 10px}
#organic-dialog .og-quick button{display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;min-width:0;padding:9px 2px;border-radius:9px;color:#1c4c54;font-size:13px;font-weight:650;line-height:1.4}
#organic-dialog .og-quick svg{flex:none;color:#087c72}
#organic-dialog button[data-brush][aria-pressed=true],#organic-dialog button[data-extra=buildPads]{color:#fff;background:#086d64;border-color:#086d64}
#organic-dialog button[data-brush][aria-pressed=true] svg{color:#fff}
#organic-dialog .og-paint{position:absolute;inset:0;pointer-events:none;z-index:1;display:block;width:100%;height:100%}
#organic-dialog .og-paint circle{stroke:#006961;stroke-width:1.7px;fill:#23b6a11a;filter:drop-shadow(0 0 1px white)}
#organic-dialog .og-paint:is([data-mode=groove],[data-mode=cut],[data-mode=deflate]) circle{stroke:#c9531d;fill:#e582251f}
#organic-dialog .og-paint[data-mode=mask] circle{stroke:#6547b1;fill:#8865ea40}
#organic-dialog .og-paint[data-mode=guard] circle{stroke:#6b48bf;fill:#664bc02c}
#organic-dialog .og-paint polyline{fill:none;stroke:#ffe7a1;stroke-linecap:round;stroke-width:2px;stroke-linejoin:round}
#organic-dialog .og-nav{grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;padding:4px;top:0}
#organic-dialog .og-nav button{padding:6px 1px}
#organic-dialog .og-pads{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:14px 0 10px}
#organic-dialog .og-pads b{font-size:13px;font-weight:600}
#organic-dialog .og-pads button{width:100%;margin-top:5px;font-size:12px}
#organic-dialog svg[data-outline]{display:block;width:100%;aspect-ratio:200/232;border:1px solid #bad2d5;border-radius:9px;touch-action:none;cursor:crosshair;user-select:none;background:radial-gradient(circle,#a6c1cc88 1px,transparent 1.2px) center/16px 16px,#f4f9fa}
#organic-dialog svg[data-outline] polygon{stroke:#12837e;fill:#20a29133;stroke-width:2.2;stroke-linejoin:round}
#organic-dialog svg[data-outline=side] polygon{stroke:#4067a1;fill:#557aba30}
#organic-dialog .og-finish:not(:empty){color:#315669;background:#edf4f7;border-radius:7px;margin:5px 0;padding:8px 10px}
#organic-dialog .og-row>*{min-width:0}
#organic-dialog .og-more .og-row button{overflow-wrap:anywhere}
@media(max-width:1020px){
 #organic-dialog .og-quick{padding:6px 4px;gap:4px}
 #organic-dialog .og-quick button{font-size:12px;padding:8px 0;gap:4px}
 #organic-dialog .og-quick svg{width:16px;height:16px}
}
@media(max-width:930px) and (min-width:756px),(max-width:441px),(max-height:550px) and (max-width:755px){
 #organic-dialog .og-quick svg{display:none}
 #organic-dialog .og-quick button{font-size:clamp(10px,3vw,12px);padding:8px 0}
 #organic-dialog .og-quick{padding:4px;gap:3px}
}
@media(max-width:755px){
 #organic-dialog .og-body{grid-template-rows:49% minmax(0,1fr)}
 #organic-dialog .og-nav{top:-1px;padding:2px}
 #organic-dialog .og-nav button{font-size:12px;padding:5px 0}
}
@media(max-height:550px) and (max-width:755px) and (min-width:570px){
 #organic-dialog .og-body{grid-template-rows:minmax(0,1fr)}
}
#organic-dialog .og-nav{isolation:isolate}
#organic-dialog .og-nav:before{content:"";position:absolute;inset:-18px 0 -4px;background:#fff;box-shadow:3px 0 white,-3px 0 white;z-index:-2}
#organic-dialog .og-nav:after{content:"";position:absolute;inset:0;border-radius:9px;background:#edf3f6;z-index:-1}
#organic-dialog .og-inks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
#organic-dialog .og-inks input[type=color]{display:block;height:33px;background:#fff;border:1px solid #c2d5dd;border-radius:6px;cursor:pointer;padding:1px}
#organic-dialog .og-layers{display:grid;gap:4px;max-height:182px;overflow:auto;padding:2px}
#organic-dialog .og-layer{display:grid;gap:5px;grid-template-columns:60px minmax(0,1fr)}
#organic-dialog .og-layer button{padding:6px 5px;font-size:12px}
#organic-dialog .og-layer button:first-child[aria-pressed=true]{background:#def3ef;color:#17695f;border-color:#a4d7ca}
#organic-dialog .og-layer button+button{text-align:left;padding-left:9px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
#organic-dialog .og-more input[type=text]{border:1px solid #bdcdd7;padding:6px 8px;border-radius:6px;background:white;color:#213e50}
#organic-dialog .og-pick-region{width:100%;font-weight:600;padding:9px;background:#e4f2f3;color:#125452}
#organic-dialog .og-pick-region[aria-pressed=true]{background:#0b736d;color:white}
#organic-dialog .og-paint[data-mode=lasso] polyline{fill:#ffcb4d36;stroke:#ffcb4d;filter:drop-shadow(0 0 1px #413710)}
#organic-dialog [data-outline]{scroll-margin-top:92px}
#organic-dialog .og-pads>*{min-width:0}
#organic-dialog .og-pads[data-wide=front]>:last-child,#organic-dialog .og-pads[data-wide=side]>:first-child{display:none}
#organic-dialog .og-pads:is([data-wide=front],[data-wide=side]){grid-template-columns:1fr}
#organic-dialog .og-photo{margin-top:8px}
#organic-dialog .og-photo label{margin:4px 0}
#organic-dialog .og-photo output{font-size:11px}
#organic-dialog .og-pads button{white-space:normal}
#organic-dialog .og-pads input[hidden]{display:none}
#organic-dialog .og-pieces{max-height:174px;overflow-y:auto;border:1px solid #cadae1;background:#fafcfd;border-radius:7px;margin:7px 0}
#organic-dialog .og-pieces .og-item{margin:0;padding:6px 8px;min-height:32px;display:flex;flex-flow:row;align-items:center;gap:7px;border-bottom:1px solid #deeaee;cursor:pointer}
#organic-dialog .og-item:has(input:checked){background:#def3ef;color:#0b5f56;font-weight:600}
#organic-dialog .og-item small{max-width:38%;margin-left:auto;color:#476576;overflow-wrap:anywhere}
#organic-dialog .og-pieces .og-item span{overflow-wrap:anywhere;color:#21455a}
#organic-dialog .og-item input[type=checkbox]{width:16px;flex:0 0 16px;accent-color:#087268}
#organic-dialog .og-reference{position:absolute;pointer-events:none;z-index:1;overflow:hidden}
#organic-dialog .og-overlay-off:not([hidden]){position:absolute;left:10px;top:58px;z-index:4;background:#fff8e9;color:#80420d;border:1px solid #ecbb81;box-shadow:0 1px 5px #1c32461c;border-radius:7px;padding:6px 9px;font-size:12px}
#organic-dialog .og-piece-trace{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
#organic-dialog .og-piece-trace line{stroke:#ec8619;stroke-width:3;stroke-dasharray:4 3;filter:drop-shadow(0 0 1px white)}
#organic-dialog .og-horizontal{position:absolute;inset:0;z-index:8;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;gap:11px;justify-items:center;background:#edf4f7;padding:14px 12px;text-align:center;color:#183c4f}
#organic-dialog .og-horizontal b{background:#ffffffdf;border:1px solid #cadde5;border-radius:8px;font-size:15px;padding:7px 14px}
#organic-dialog .og-layer-box{position:relative;width:100%;background:radial-gradient(#a0b3c24a 1px,transparent 1.1px) center/17px 17px;border:1px solid #cee0e7;border-radius:11px}
#organic-dialog .og-view .og-horizontal canvas{object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 2px 3px #0c2a4526)}
#organic-dialog [data-section-colors]{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#organic-dialog [data-section-colors] span{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:bold}
#organic-dialog [data-section-colors] i{display:inline-block;width:17px;height:17px;border:1px solid #1234;border-radius:4px}
#organic-dialog [data-layer-warning]{text-align:left;display:block;width:100%;border-color:#ecb06b;background:#fff7e9;color:#864116;margin-bottom:4px}
#organic-dialog [data-section-controls] .og-row{flex-wrap:wrap;margin:5px 0}
#organic-dialog [data-section-controls] .og-row button{flex:1 1 auto}
#organic-dialog [data-pin-list] button{display:block;width:100%;margin-top:4px;text-align:left}
#organic-dialog .og-bed-map{display:grid;grid-template-columns:116px auto;gap:10px;align-items:center;border:1px solid #d6e2e9;border-radius:8px;padding:7px;margin:7px 0;line-height:1.7}
#organic-dialog .og-bed-map svg{border:1px solid #9bb5c5;background:#f2f7fa;border-radius:6px}
#organic-dialog [data-pack-view] details{margin:5px}
#organic-dialog .og-joint-list>div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:8px 0}
#organic-dialog .og-joint-list,#organic-dialog .og-ball-limits{border:1px solid #cbdfdf;border-radius:7px;background:#f4f9f9;padding:8px;margin:5px 0}
#organic-dialog .og-joint-list summary,#organic-dialog .og-ball-limits summary{cursor:pointer;font-weight:600;font-size:13px;color:#125955}
#organic-dialog .og-joint-list label.og-check{white-space:nowrap;font-size:12px;gap:4px}
#organic-dialog .og-bend-bank{margin-top:6px;padding:6px;border:1px solid #ccdce6;border-radius:7px;background:#f6f9fb}
#organic-dialog .og-bend-bank summary{cursor:pointer;color:#0d5e59}
#organic-dialog [data-motion] p[data-error=true]{color:#ac4500;font-weight:bold}
@media(min-width:756px) and (max-width:1040px){#organic-dialog .og-nav button{font-size:12px;letter-spacing:-.35px;padding-inline:0}}
@media(max-width:380px){#organic-dialog .og-nav button{font-size:11px;letter-spacing:-.35px;padding-inline:0}}
@media(max-width:335px){#organic-dialog .og-nav button{font-size:10px}}

#organic-dialog .og-route{margin-bottom:8px}
#organic-dialog .og-route label{display:flex;align-items:center;gap:8px;flex-direction:row;font-size:12px;font-weight:600;min-width:0;color:#376172;white-space:nowrap}
#organic-dialog .og-route select{min-width:0;flex:1;width:100%;font-size:13px;padding:6px 4px;background:#f8fbfc}
#organic-dialog .og-way{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:5px;margin-top:6px}
#organic-dialog .og-way button{font-size:12px;padding:6px}
#organic-dialog .og-way label{font-size:0;gap:0}
#organic-dialog .og-way button:last-child{background:#08786f;color:white;border-color:#08786f}
#organic-dialog .og-route p{font-size:12px;line-height:1.65;color:#215656;padding:7px 9px;background:#e7f5f1;border-radius:7px}
#organic-dialog .og-start-body .og-more:not([hidden]){display:flex;flex-direction:column}
#organic-dialog .og-start-body .og-source{order:-1;border:1px solid #b7dcd5;padding:9px;border-radius:8px;margin-bottom:10px}
#organic-dialog .og-has-route .og-presets{grid-template-columns:repeat(2,minmax(0,1fr))}
#organic-dialog .og-source{margin-top:8px}
#organic-dialog .og-expander{margin:10px 0 6px;padding:8px 10px;border:1px solid #d6e3e7;border-radius:8px;background:#fbfdfd;color:#234c55}
#organic-dialog .og-expander>summary{cursor:pointer;font-size:13px;font-weight:650}
#organic-dialog .og-expander[open]>summary{margin-bottom:8px}
#organic-dialog .og-expander input[type=text]{min-width:0;width:100%;box-sizing:border-box}
#organic-dialog .og-expander .og-tip{margin:7px 0;color:#496673;font-size:12px;line-height:1.55}

`;
