export const commandProgressStyle=`
/* Use the existing palette for the light workshops and dark CAD panels. */
[data-command-view]{--finish-error:#ac262b;--finish-wash:#fff1ee;--guard-line:#c44c3f}
[data-command-view][data-guide-dark]{--finish-error:#ffb4ad;--finish-wash:#482d35;--guard-line:#ff9280}
[data-command-view] .command-guide{container:guide / inline-size}
.command-tracked>ol,.command-echo,[data-command-view] :is(.command-guard,.guard-action,.aid-warning,.command-finish)[hidden]{
 display:none!important
}
body [id][data-command-view] .command-guide .command-steps{
 display:flex;align-items:center;justify-content:space-between;list-style:none;gap:2px;
 margin:8px 0 0;padding:0;min-width:0;line-height:1.4;font-size:12px;color:var(--guide-copy)
}
.command-guide .command-steps li{
 display:flex;align-items:center;gap:4px;margin:0;padding:0;min-width:0;white-space:nowrap;
 font-size:inherit;color:inherit;letter-spacing:normal;background:none;border:0
}
.command-guide .command-steps li+li{flex:1 1 auto}
.command-guide .command-steps li+li::before{
 content:'';min-width:3px;height:1px;flex:auto;margin-inline:2px;background:var(--guide-rest)
}
.command-guide .command-steps .step-index{
 display:inline-grid;place-items:center;font:600 11px/1 system-ui;font-variant-numeric:tabular-nums;
 width:17px;height:17px;border-radius:50%;background:var(--guide-track);color:var(--guide-copy)
}
.command-guide .command-steps [aria-current]{font-weight:750;color:var(--guide-ink)}
.command-guide .command-steps [aria-current] .step-index{color:white;background:var(--guide-mark)}
.command-guide .command-steps [data-complete] .step-index{color:var(--guide-ink);background:var(--guide-rest)}
body [id][data-command-view] .command-guide .command-finish{
 display:block;min-width:0;max-width:100%;margin:7px 0 0;padding:0;line-height:1.5;
 color:var(--guide-copy);background:var(--guide-track);border:1px solid transparent;border-radius:6px
}
body [id][data-command-view] .command-guide .command-finish[hidden]{display:none!important}
body [id][data-command-view] .command-finish>summary{
 display:flex;align-items:baseline;padding:6px 8px;gap:5px;min-width:0;cursor:pointer;
 font:inherit;font-size:12px;color:inherit;margin:0;list-style:none;border:0;background:none;box-shadow:none
}
.command-finish>summary::-webkit-details-marker{display:none}
.command-finish>summary::before{
 content:'';flex:none;display:inline-block;width:5px;height:5px;align-self:center;transform:rotate(-45deg);
 border:solid currentColor;border-width:0 1.7px 1.7px 0;margin:0 4px 2px 0
}
.command-finish[open]>summary::before{transform:rotate(45deg)}
.command-finish .finish-title{font-weight:650;color:var(--guide-ink);white-space:nowrap}
.command-finish .finish-values{display:flex;min-width:0;gap:1px 10px;flex-wrap:wrap;justify-content:end;margin-left:auto;font-variant-numeric:tabular-nums}
.command-finish[open] .finish-values,.command-finish:not([open]) .finish-origin{display:none}
.command-finish .finish-origin{margin-left:auto;font-size:11px;color:var(--guide-copy)}
.command-finish .finish-values span{white-space:normal;overflow-wrap:anywhere}
.command-finish .finish-list{
 display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin:0 9px 5px;gap:0;
 padding:0;font-size:12px;color:inherit;line-height:1.5
}
.command-finish .finish-list :is(dt,dd){margin:0;border-top:1px solid #879fac42;padding:4px 0;overflow-wrap:anywhere}
.command-finish .finish-list dd{text-align:right;font-variant-numeric:tabular-nums;font-weight:620}
.command-finish .finish-list small{display:block!important;margin:0!important;font:inherit;font-size:11px!important;color:inherit!important}
body [id][data-command-view] .command-finish.finish-problem{border-color:var(--guard-line)}
body [id][data-command-view] .command-finish :is(.finish-alert),.command-finish.finish-problem .finish-values{color:var(--finish-error);font-weight:650}
body [id][data-command-view] .command-finish>summary:focus-visible,.command-guard button:focus-visible{
 outline:2px solid var(--guide-focus);outline-offset:1px
}
body [id][data-command-view] .command-actions{flex-wrap:wrap}
body [id][data-command-view] .command-guard{
 display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;box-sizing:border-box;
 grid-column:1/-1;flex:1 0 100%;width:100%;min-width:0;max-width:100%;padding:6px 8px;
 margin:0;gap:4px 8px;line-height:1.45;letter-spacing:normal;font-size:12px;text-align:left;
 background:var(--guide-track);color:var(--guide-copy);border-radius:5px;border-left:3px solid var(--guide-focus);
 max-height:min(130px,22vh);overflow:auto;overscroll-behavior:contain;white-space:normal
}
body [id][data-command-view] .command-guard:is([data-kind=error],[data-kind=fix]){
 color:var(--finish-error);background:var(--finish-wash);border-color:var(--guard-line)
}
.command-guard .aid-warning{display:contents}
dialog[data-command-view]:has(.command-guard:not([hidden])){scroll-padding-bottom:min(170px,30vh)}
.dimension-aid .aid-result:not(:empty){
 margin-top:6px;padding:5px 6px;background:#e4f3f6;color:#065769;border-radius:4px;
 font-size:12px;font-weight:650;font-variant-numeric:tabular-nums
}
[data-command-view] #cad-failure-panel{position:static!important;inset:auto!important;z-index:auto!important;box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere}
body [id][data-command-view] .command-guard[data-kind=fix] .aid-reason{flex-basis:100%}
body [id][data-command-view] .command-guard[data-kind=fix] .aid-correct{flex:1 1 auto}
.command-guard :is(.guard-copy,.aid-reason){flex:1 1 118px;min-width:0;color:inherit;overflow-wrap:anywhere;text-wrap:pretty}
.command-guard .guard-copy:empty{display:none}
body [id][data-command-view] .command-guard :is(button.aid-correct,button.guard-action){
 display:inline-flex;align-items:center;justify-content:center;flex:none;width:auto;min-width:0;max-width:100%;
 margin:0;padding:4px 7px;min-height:27px;height:auto;line-height:1.35;font-size:12px;white-space:normal;overflow-wrap:anywhere;
 background:var(--guide-mark)!important;border:1px solid transparent!important;color:white!important;box-shadow:none;border-radius:5px;cursor:pointer
}
body [id][data-command-view] .command-guard button:hover{filter:brightness(1.13)}
body [id][data-command-view] .command-guard button[hidden]{display:none!important}
#part-workshop-dialog[data-command-view] .command-actions{position:sticky;bottom:-12px;background:#f5fbff;padding:7px 0;border-top:1px solid #c7dbe5;z-index:2}
#part-workshop-dialog[data-command-view] .command-actions .command-guard{margin-bottom:5px}
#export-dialog[data-command-view] .command-guide .command-steps{flex:1 0 min(330px,100%);margin-top:0}
#section-panel .command-guard,#reference-image-panel .command-guard{margin-block:5px}
#editor.model-stage .command-guard{display:none!important}
@container guide (max-width:385px){
 body [id][data-command-view] .command-guide .command-steps{font-size:11px}
 .command-guide .command-steps li{gap:2px}
 .command-guide .command-steps li+li::before{margin:0;min-width:1px}
 .command-guide .command-steps .step-index{width:15px;height:15px;font-size:10px}
 .command-finish .finish-values span+span{display:none}
}
@container guide (max-width:275px){
 .command-guide .command-steps li:not([aria-current]){font-size:0}
 .command-guide .command-steps li:last-child{flex:0 1 auto}
 .command-guide .command-steps li+li::before{margin-right:3px}
 body [id][data-command-view] .command-finish>summary{flex-wrap:wrap;padding:5px 6px}
}
`;
