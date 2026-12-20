const style=document.createElement('style');
style.textContent=`
body #hole-panel:has(.hole-work){width:min(328px,calc(100% - 24px));top:64px;max-height:calc(100% - 78px);padding:10px 12px 0;overscroll-behavior:contain;scrollbar-width:thin;scroll-padding-bottom:64px}
body #hole-panel:has(#hole-error:not(:empty),#hole-alert:not(:empty)){scroll-padding-bottom:118px}
body #hole-panel:has(.hole-work) #hole-position{font-size:12px;margin:5px 0;line-height:1.4}
body #hole-panel .hw-footer{position:sticky;bottom:0;background:white;z-index:5;margin:6px -2px 0;padding:6px 2px 8px;border-top:1px solid #cddae1}
body #hole-panel .hw-footer button{min-height:35px;padding:6px}
body #hole-panel :is(#hole-error,#hole-alert):not(:empty){position:sticky;bottom:48px;z-index:5;display:block;max-height:6em;overflow:auto;line-height:1.45;margin:0;box-shadow:0 0 0 3px white}
body #hole-panel #hole-alert:not(:empty){background:#fff0d8;color:#8e410e;padding:5px 7px;font-size:12px;border-radius:5px}
body #hole-panel #hole-alert:empty,body #hole-panel:has(#hole-error:not(:empty)) #hole-alert{display:none}
body #hole-panel #hole-error:not(:empty){background:#fff0eb;border-radius:5px;color:#9b3116;padding:6px 8px;font-size:12px}
body #hole-panel:has(.hole-work)>label:has(input[type=number]){display:flex;justify-content:space-between;gap:4px;align-items:center;font-size:13px;margin:5px 0}
body #hole-panel:has(.hole-work)>label input[type=number]{width:43%;margin:0;min-height:30px}
body #hole-panel[data-insert=true]>.sink-options,body #hole-panel[data-insert=true]>label:has(#hole-diameter,#hole-depth,#hole-through,#hole-counterbore),body #hole-panel[data-insert=true]>#hole-counterbore-fields{display:none!important}
body #hole-panel[data-mate=true]>label:has(#hole-depth){display:none!important}
body #hole-panel .sink-options:not(:has(.sink-toggle input:checked)){display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px}
body #hole-panel .sink-options:not(:has(.sink-toggle input:checked)) .sink-toggle{font-size:12px;gap:4px;margin:0!important}
body #hole-panel .sink-options .sink-settings{margin-top:4px;gap:4px 7px}
body #hole-panel .sink-options .sink-size{margin:0}
body #hole-panel .sink-options .sink-result{font-size:11.5px}
body :is(#hole-panel,#hole-edit-options) .hole-work{display:grid;gap:6px;margin:5px 0;font-size:12px;line-height:1.4;min-width:0;grid-template-columns:minmax(0,1fr)}
body :is(#hole-panel,#hole-edit-options) .hole-work [hidden]{display:none!important}
body :is(#hole-panel,#hole-edit-options) .hole-work :is(div,label,small,input,select,button,details,output){box-sizing:border-box;min-width:0;max-width:100%}
body :is(#hole-panel,#hole-edit-options) .hole-work details{border:1px solid #7da3b655;border-radius:6px;background:#68abc112;padding:0 8px}
body :is(#hole-panel,#hole-edit-options) .hole-work details[open]{padding-bottom:7px}
body :is(#hole-panel,#hole-edit-options) .hole-work summary{cursor:pointer;padding:7px 0;line-height:1.3;font-size:12.5px;font-weight:700;overflow-wrap:anywhere}
body :is(#hole-panel,#hole-edit-options) .hole-work summary span{color:inherit;opacity:.83;font-size:11px;font-weight:600}
body :is(#hole-panel,#hole-edit-options) .hole-work label{display:block;font-size:12px;line-height:1.4;margin:4px 0;font-weight:500}
body :is(#hole-panel,#hole-edit-options) .hole-work :is(input[type=number],select){width:100%;border:1px solid #86a9bc9e;border-radius:5px;font-size:13px;height:30px;min-height:30px;line-height:1.25;margin:2px 0 0;padding:3px 5px}
body #hole-panel .hole-work select{background:white;color:#173f56}
body :is(#hole-panel,#hole-edit-options) .hole-work input[type=checkbox]{width:16px;height:16px;margin:0;accent-color:#087b99;flex:none}
body :is(#hole-panel,#hole-edit-options) .hole-work :is(.hw-inline,.hw-check,.hw-bar){display:flex;align-items:center;gap:6px}
body :is(#hole-panel,#hole-edit-options) .hole-work :is(.hw-bar,.hw-inline){justify-content:space-between}
body :is(#hole-panel,#hole-edit-options) .hole-work .hw-inline :is(select,input){width:57%}
body :is(#hole-panel,#hole-edit-options) .hole-work .hw-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 8px}
.hole-work .hw-full{grid-column:1/-1}
body :is(#hole-panel,#hole-edit-options) .hole-work small{display:block;font-size:11.5px;line-height:1.5;opacity:.87;text-wrap:pretty}
body #hole-panel .hole-work button{font-size:12px;font-weight:600;line-height:1.35;color:#105a74;background:#edf7fa;border:1px solid #a4c5d0;border-radius:5px;min-height:28px;padding:4px 8px;margin:0;cursor:pointer;white-space:normal}
body #hole-panel .hole-work button:is(:hover,[aria-pressed=true],[aria-expanded=true]){background:#106f88;border-color:#106f88;color:white}
body #hole-panel .hole-work button:disabled{opacity:.52;cursor:default}
body #hole-panel .hole-work #hole-count{font-weight:bold;padding:2px 7px;background:#e1f2f6;color:#115c75;border-radius:9px;white-space:nowrap}
body #hole-panel .hole-work #hole-point-list{display:grid;grid-template-columns:1fr auto;gap:4px;max-height:115px;overflow:auto;margin-bottom:4px}
body #hole-panel .hole-work #hole-point-list button:first-child,body #hole-panel .hole-work #hole-point-list button:nth-child(odd){text-align:left;font-variant-numeric:tabular-nums}
body #hole-panel .hole-work output:not(:empty):not(#hole-count){display:block;white-space:pre-line;font-weight:600;font-size:12px;color:#115569;padding:5px 7px;background:#e4f5f6;border-radius:5px;line-height:1.5;overflow-wrap:anywhere}
body #hole-panel .hole-work output[data-warn=true]:not(:empty){background:#fff0d8!important;color:#8e410e!important}
body #hole-panel .hole-work output:empty{display:none}
body #hole-panel .hole-work #hole-points small{display:inline;margin-right:6px}
body #hole-panel .hole-work #hole-clear-points{font-size:11px;color:#873014;background:#fff6f1;min-height:24px;padding:2px 6px}
body #hole-panel:has(.hole-work) [type=checkbox]{flex-shrink:0}
@media(max-height:820px){body #hole-panel:has(.hole-work){top:43px;max-height:calc(100% - 52px)}}
`;
document.head.append(style);
