export const deskStyle=`
/* Retain ribbon size preferences and the user's own floating panel positions. */
.top-menu-mode #design-desk-open{display:inline-flex;align-items:center;gap:4px;background:#10384a;border:1px solid #36748b;color:#cbf5ff;font-size:13px;font-weight:700;border-radius:6px;padding:4px 8px;white-space:nowrap;line-height:19px}
.top-menu-mode #design-desk-open:hover,.top-menu-mode #design-desk-open:focus-visible{border-color:#77e4f9;background:#165273}
.top-menu-mode #design-desk-open[data-stale]{box-shadow:inset 0 -3px #ffad39}
#design-desk-open[data-count]::after{content:attr(data-count);font-size:11px;border-radius:10px;background:#a7f1df;color:#074537;min-width:17px}
body.design-sketch .top-menu-rail[data-rail=sketch]{box-shadow:inset 3px 0 #22c6d8;background:#142e3f}
@media(min-width:981px) and (max-width:1535px){
 body.has-top-menu>main:has(>.tree-panel):has(>.properties){grid-template-columns:clamp(168px,14vw,208px) minmax(220px,1fr) clamp(230px,18vw,276px)}
 body.has-top-menu>main>.tree-panel,body.has-top-menu>main>.properties{min-width:0}
}
@media(min-width:981px){
 body.has-top-menu:has(#tools-dialog[open])>main:has(>.tree-panel):has(>.properties){grid-template-columns:clamp(156px,12vw,224px) minmax(180px,1fr) min(40vw,456px)}
}
body.has-top-menu #tools-dialog[open]{padding:8px;max-height:calc(100dvh - 16px);max-width:calc(100vw - 16px)}
body.has-top-menu #tools-dialog[open] #tools-form{display:flex;flex-direction:column;box-sizing:border-box;max-height:calc(100dvh - 34px);padding:6px 10px;min-height:0;overflow:auto;overscroll-behavior:contain;scroll-padding-block:44px 105px;position:relative}
#tools-dialog[open] #tools-form>*{flex-shrink:0;min-width:0}
body.has-top-menu #tools-dialog[open] #cad-fields{flex:1 1 auto;min-height:min(160px,23dvh);max-height:none;overflow-y:auto;overflow-x:hidden;scrollbar-gutter:stable;scroll-padding-block:8px}
body.has-top-menu #tools-dialog[open] #tools-form>.command-actions{position:sticky;bottom:0;z-index:9;padding:7px 0 0;margin:0;border-top:1px solid #8096a84d}
body.has-top-menu #tools-dialog[open] #tools-form>.dialog-heading{margin:0;min-height:36px}
body.has-top-menu #tools-dialog[open] #tools-form>.dialog-heading h2{margin:2px 0}
body.has-top-menu #tools-dialog[open] #tools-form>#cad-error:not(:empty){max-height:26dvh;overflow-y:auto;margin:5px 0}
@media(max-height:820px){
 body.has-top-menu #tools-dialog[open] #tools-form>label:has(#cad-command){flex-direction:row;align-items:center;gap:8px;margin:4px 0;white-space:nowrap}
 body.has-top-menu #tools-dialog[open] #cad-command{min-width:0;flex:1;padding:6px}
 body.has-top-menu #tools-dialog[open] #tools-form>.command-guide{margin:4px 0}
 body.has-top-menu #tools-dialog[open] #tools-form>.command-actions button{min-height:32px;padding-block:6px}
 body.has-top-menu #tools-dialog[open] #tools-form>#command-selection-context{margin:3px 0}
}
@media(max-height:620px){
 body.has-top-menu #tools-dialog[open] #cad-fields{flex:none;overflow:visible;max-height:none;min-height:0}
}
#tools-dialog[open] #cad-background:not([hidden]){flex:1 1 auto;white-space:nowrap;padding-inline:8px;margin:0;border:1px solid #4098a7}
#tools-dialog[open] #cad-background[hidden]{display:none!important}
#tools-dialog[open] .command-actions:has(#cad-background:not([hidden])) :is(#cad-apply,#cad-cancel){flex:1 1 auto;width:auto;padding-inline:7px;white-space:nowrap}
.design-rescue:not([hidden]){display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;border:1px solid #62bdc9;background:#e5f8fb;color:#0c4457;padding:8px 10px;margin:5px 0;border-radius:7px;font-size:13px;line-height:1.5}
.design-rescue[hidden]{display:none!important}
body .design-rescue button{background:#007886;color:white;border:0;border-radius:5px;padding:6px 9px;width:auto;font-size:13px;cursor:pointer}
body [data-practice-focus]{outline:3px solid #09c9de!important;outline-offset:2px;box-shadow:0 0 0 6px #019bb842!important}
#design-practice{position:fixed;top:clamp(90px,27vh,270px);left:12px;z-index:155;display:grid;gap:7px;width:min(228px,29vw);box-sizing:border-box;line-height:1.55;background:#f8feff;color:#103547;border:1px solid #69c7d4;border-top:4px solid #008295;box-shadow:0 5px 22px #13374933;padding:13px;border-radius:10px;font-size:14px}
#design-practice small{color:#016977;font-weight:600}
#design-practice strong{font-size:16px}
#design-practice p{margin:0;color:#28475c}
#design-practice button{background:#e6f2f6;border:1px solid #acd1d6;color:#054e5d;padding:5px 8px;border-radius:6px;margin-top:4px;font-size:12px}
.design-aim:not([hidden]){position:absolute;transform:translate(-50%,-50%);z-index:43;pointer-events:none;background:#0aabc338;color:white;line-height:40px;text-align:center;width:44px;height:44px;box-sizing:border-box;border:2px solid white;box-shadow:0 0 0 3px #0087ac;border-radius:50%;font-weight:700;font-size:25px;text-shadow:0 1px 2px #006780}
#design-desk{--ink:#163849;--muted:#4b6777;--soft:#edf4f7;--rule:#d2e1e7;--accent:#006f7d;color:var(--ink);background:#fff;width:min(900px,96vw);max-width:96vw;max-height:94dvh;margin:auto;padding:0;border:1px solid var(--rule);box-shadow:0 16px 70px #0f2b3e44;border-radius:14px;font-size:14px;line-height:1.6;color-scheme:light;overflow:hidden;inset:0}
#design-desk[open]{display:flex;flex-direction:column;height:min(654px,94dvh)}
#design-desk::backdrop{background:#08192466}
#design-desk *{box-sizing:border-box}
#design-desk :is(h2,h3,h4,p,dl,ol){margin:0}
#design-desk h2{font-size:20px;color:inherit}
#design-desk h3{font-size:18px;color:var(--ink);margin-bottom:4px}
#design-desk h4{font-size:15px;color:var(--ink)}
#design-desk p{white-space:pre-line;color:var(--muted)}
#design-desk small{font-size:12px;color:var(--muted)}
#design-desk :is(button,input,textarea,select){font:inherit;color:var(--ink);background:#fff;border:1px solid #b9cfd8;border-radius:7px;padding:7px 11px;width:auto;min-width:0;min-height:35px;margin:0;line-height:1.45}
#design-desk input[type=checkbox]{width:17px;min-height:17px;accent-color:#007987}
#design-desk input[type=number]{width:116px}
#design-desk label{font-size:14px;color:var(--ink);display:flex;flex-wrap:wrap;flex-direction:row;align-items:center;gap:6px;margin:0;min-width:0}
#design-desk button{cursor:pointer;font-weight:600;white-space:normal}
#design-desk button:hover:not(:disabled){border-color:var(--accent);background:#e5f6f8;color:#005767}
#design-desk button.primary{background:var(--accent);color:white;border-color:var(--accent)}
#design-desk button.primary:hover:not(:disabled){background:#005363;color:white}
#design-desk :focus-visible{outline:2px solid #1194bb;outline-offset:2px}
#design-desk button:disabled{opacity:.54;cursor:default}
#production-precheck{color:#193d50;background:#fff;border:1px solid #9fbeca;border-radius:14px;padding:22px;width:min(630px,88vw);max-height:85vh;overflow:auto}
#production-precheck::backdrop{background:#102c4061}
#production-precheck h2{font-size:19px;margin:0 0 12px}
#production-precheck .dd-warn{padding:12px;border-radius:8px;background:#fff3d9;color:#774509}
#production-precheck>div{overflow:auto}
#production-precheck table{width:100%;text-align:left;border-collapse:collapse;margin:12px 0}
#production-precheck td,#production-precheck th{padding:10px 6px;border-bottom:1px solid #dae6ec;font-size:14px}
#production-precheck td:nth-child(3){color:#ad4018;font-weight:700}
#production-precheck .dd-row{display:flex;gap:10px;justify-content:flex-end}
#production-precheck button{background:#fff;color:#244257;border:1px solid #91b3c3;border-radius:7px;padding:9px 15px}
#production-precheck button.primary{background:#08697a;color:white}
#design-desk [hidden]{display:none!important}
#design-desk .dd-topbar{display:flex;align-items:center;gap:14px;flex:none;padding:14px 20px;border-bottom:1px solid var(--rule)}
#design-desk .dd-caption{font-size:13px;color:var(--muted);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#design-desk .dd-main{display:grid;flex:1;min-height:0;grid-template-columns:182px minmax(0,1fr)}
#design-desk .dd-nav{display:flex;flex-direction:column;gap:5px;background:var(--soft);padding:15px 10px;overflow:auto}
#design-desk .dd-nav svg{height:18px;width:18px;flex:none;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}
#design-desk .dd-nav button{display:flex;align-items:center;gap:8px;background:none;border-color:transparent;text-align:left;padding:10px;flex-shrink:0}
#design-desk .dd-nav button[aria-current=true]{background:#fff;color:var(--accent);border-color:var(--rule);box-shadow:inset 3px 0 var(--accent)}
#design-desk .dd-nav button[data-key=settings]{margin-top:auto}
#design-desk .dd-slot{display:grid;min-width:0;min-height:0;grid-template: minmax(0,1fr) / minmax(0,1fr);flex:1}
#design-desk .dd-history{display:flex;gap:4px}
#design-desk .dd-history button{padding:6px 10px;white-space:nowrap}
#design-desk .dd-inventory{padding:10px 14px;border-radius:10px;border:1px solid var(--rule);background:var(--soft)}
#design-desk .dd-inventory summary{cursor:pointer;color:var(--accent);font-weight:650}
#design-desk .dd-inventory>*+*{display:block;margin-top:10px}
#design-desk .dd-inventory select{max-width:100%;width:320px}
#design-desk .dd-inventory table{table-layout:fixed}
#design-desk .dd-view{overflow:auto;min-width:0;overscroll-behavior:contain;padding:20px 24px;overflow-wrap:anywhere}
#design-desk .dd-view>*+*{margin-top:14px}
#design-desk .dd-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#design-desk .dd-stack{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
#design-desk .dd-grow{flex:1;min-width:100px}
#design-desk .dd-card{padding:14px;border:1px solid var(--rule);border-radius:9px}
#design-desk .dd-revision{grid-template-columns:110px minmax(0,1fr);align-items:center;gap:15px}
#design-desk .dd-revision img{width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;border:1px solid var(--rule);border-radius:5px}
#design-desk .dd-note{background:#eaf7f8;color:#055f69;border-radius:8px;padding:10px 13px;white-space:pre-line}
#design-desk .dd-warn{background:#fff4df;color:#784508;border-radius:8px;padding:10px 13px;white-space:pre-line}
#design-desk .dd-status{font-size:13px;line-height:1.5;color:#085e6d;padding:10px 19px;border-top:1px solid var(--rule);background:#f3fbfc;white-space:pre-line;overflow:auto;max-height:23vh;overflow-wrap:anywhere;flex:none}
#design-desk .dd-nav [data-limits]::after,#design-desk-open[data-limits]::before{content:attr(data-limits);font:700 12px/18px system-ui;display:inline-block;min-width:18px;text-align:center;border-radius:20px;background:#b43a25;color:white;margin-inline:2px}
#design-desk .dd-nav button{padding-block:8px}
#design-desk .dd-sample-tag{position:absolute;pointer-events:none;transform:translate(-50%,-110%);font-size:12px;line-height:18px;text-align:center;width:18px;border-radius:50%;background:#15394b;color:white;box-shadow:0 0 0 1px #fff}
#design-desk .dd-orbit{position:relative;width:100%;min-width:0;border:1px solid var(--rule);border-radius:10px;overflow:hidden;max-height:44dvh}
#design-desk .dd-orbit canvas{display:block;position:static;width:100%;height:100%;touch-action:none}
#design-desk .dd-key{display:inline-flex;align-items:center;gap:5px;font-size:13px}
#design-desk .dd-key:before{content:'';display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--key)}
#design-desk .dd-pill{background:#e8eef1;color:#385567;padding:3px 7px;border-radius:5px;font-size:12px;display:inline-block;font-weight:600}
#design-desk .dd-pill.accent{background:#dceef7;color:#0c5278}
#design-desk .dd-pill.good{background:#dcf3ea;color:#146f50}
#design-desk .dd-pill.bad{background:#ffe8e5;color:#a53030}
#design-desk .dd-pill.warn{background:#fff1d2;color:#824909}
#design-desk .dd-scroll{max-height:245px;overflow:auto;min-width:0}
#design-desk .dd-scroll thead{position:sticky;top:0}
#design-desk .dd-select-parts{grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));max-height:174px;overflow:auto;margin-top:9px}
#design-desk .dd-select-parts label{flex-flow:row-reverse;justify-content:flex-end}
#design-desk summary{cursor:pointer;font-weight:600;color:var(--accent);padding:6px 0}
#design-desk :is(select,label,button,input){max-width:100%}
#design-desk .dd-row>select.dd-grow{width:0;min-width:135px;flex:1}
.tree-row[data-cost] .row-label small[data-duration]::before{content:attr(data-duration);display:inline-block;padding:1px 5px;margin-right:5px;border-radius:4px;background:#dcf3ea;color:#134833;font:600 11px/1.35 system-ui}
.tree-row[data-cost=medium] .row-label small[data-duration]::before{background:#ffdfaa;color:#713c00}
.tree-row[data-cost=high] .row-label small[data-duration]::before{background:#ffcbcb;color:#8e1823}
.tree-row[data-cost=high]{box-shadow:inset 3px 0 #cf4141}
.tree-row[data-cost=medium]{box-shadow:inset 3px 0 #df972d}
#design-desk .dd-guide-grid{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);gap:14px;align-items:start}
#design-desk .dd-guide-grid .dd-card{gap:6px;padding:9px}
#design-desk .dd-guide-grid .dd-card button{padding:4px 7px;min-height:28px}
#design-desk .dd-guide-grid input.dd-grow{width:105px}
#design-desk .dd-guide-grid button.dd-guide-preview{display:block;background:white;width:100%;overflow:hidden;padding:0;border:1px solid #cedee5;border-radius:2px;box-shadow:0 5px 18px #16384914;cursor:zoom-in}
#design-desk button.dd-guide-preview canvas{position:static;display:block;width:100%;height:auto}
#design-desk .dd-guide-grid.large{grid-template-columns:100%}
#design-desk .dd-guide-grid.large button.dd-guide-preview{cursor:zoom-out}
@media(max-width:820px){#design-desk .dd-guide-grid{grid-template-columns:100%}}
#design-desk .dd-duration-list{overflow:auto;max-height:365px}
#design-desk .dd-status:empty{display:none}
#design-desk .dd-status[data-error=true]{background:#fff3ec;color:#9e3715}
#design-desk .dd-tool-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr));gap:8px}
#design-desk .dd-tool-grid button{white-space:normal;line-height:1.5;display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:4px;padding:10px 12px}
#design-desk .dd-tool-grid small{color:var(--muted);font-size:12px;font-weight:400}
#design-desk .dd-tool-grid strong{color:var(--accent,#076b82)}
#design-desk .dd-all-tools{justify-self:start;align-self:start;font-size:12px;border:0;padding:3px 0;color:var(--muted)}
#design-desk .dd-all-tools:before{content:'‹ ';font-size:15px}
#design-desk .dd-readings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr));gap:7px}
#design-desk .dd-readings>div{background:var(--soft);border-radius:7px;padding:8px 12px}
#design-desk .dd-readings strong{display:block;font-size:17px;margin-top:2px}
#design-desk .dd-readings .dd-alert strong{color:#b53722}
#design-desk .dd-readings .dd-ok strong{color:#06705d}
#design-desk .dd-scroll-table{max-width:100%;overflow:auto}
#design-desk table{border-collapse:collapse;width:100%;font-size:13px;text-align:left}
#design-desk th,#design-desk td{padding:8px 6px;border-bottom:1px solid var(--rule);vertical-align:top}
#design-desk th{color:var(--muted);background:var(--soft)}
@media(max-width:690px){
 #design-desk .dd-topbar{gap:5px;padding:8px}
 #design-desk .dd-history button{padding:5px}
 #design-desk .dd-main{display:flex;flex-direction:column}
 #design-desk .dd-nav{flex-flow:row;flex:none;padding:6px}
 #design-desk .dd-nav button{padding:5px 9px;white-space:nowrap}
 #design-desk .dd-view{padding:13px}
 #design-desk .dd-revision{grid-template-columns:minmax(0,1fr)}
 #design-desk .dd-revision img{max-width:104px}
}
`;
