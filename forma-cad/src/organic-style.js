export const organicStyle=String.raw`
#organic-dialog{padding:0;margin:auto;border:1px solid #cdd7de;border-radius:15px;background:#fff;color:#1c3344;box-shadow:0 24px 95px #0f273645;width:min(1150px,96vw);height:min(804px,94dvh);max-width:98vw;max-height:96dvh;overflow:hidden;font:13px/1.55 system-ui,"Meiryo",sans-serif;text-align:left}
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
`;
