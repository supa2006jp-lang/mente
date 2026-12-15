// Kept with the command UI so deployments cannot mix old layouts with new controls.
export const commandGuideStyle=`
[data-command-view=basic] [data-command-extra]{display:none!important}
[data-command-view=basic] [data-guide-section]::before{
 content:attr(data-guide-section);grid-column:1/-1;display:block;padding:8px 0 0;
 border-top:1px solid #879fac55;font-size:12px;line-height:1.5;font-weight:700;color:var(--guide-ink)
}
[data-command-view]{
 --guide-ink:#086479;--guide-track:#e3edf2;--guide-copy:#244b60;--guide-mark:#077187;
 --guide-note:#765013;--guide-focus:#0087a8;--guide-rest:#d1e5ed;
}
[data-command-view][data-guide-dark]{
 --guide-ink:#7ee5ef;--guide-track:#23394a;--guide-copy:#cce1e9;--guide-mark:#086c82;
 --guide-note:#f8cf7c;--guide-focus:#6be4f5;--guide-rest:#385267;
}
.command-guide{
 display:block!important;flex:none;grid-column:1/-1;box-sizing:border-box;min-width:0;
 margin:7px 0 11px;line-height:1.5;font-size:13px;color:var(--guide-copy);
}
.command-guide .guide-switch{
 display:flex;gap:3px;min-width:0;align-items:stretch;
 background:var(--guide-track);padding:3px;border-radius:8px;
}
body [id][data-command-view] .command-guide .guide-switch button{
 display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 6px;
 width:auto;max-width:none;min-width:0;height:auto;min-height:31px;margin:0;
 font:inherit;font-size:13px;font-weight:650;letter-spacing:normal;cursor:pointer;
 color:var(--guide-copy)!important;background:transparent!important;white-space:normal;line-height:1.4;
 border:none!important;box-shadow:none;padding:5px 7px;border-radius:6px;flex:1 0 auto;
}
body [id][data-command-view] .command-guide .guide-switch button+button{flex:2 1 auto}
body [id][data-command-view] .command-guide .guide-switch button:hover{background:var(--guide-rest)!important}
body [id][data-command-view] .command-guide .guide-switch button[aria-pressed=true]{background:var(--guide-mark)!important;color:#fff!important}
body [id][data-command-view] .command-guide .guide-switch button:focus-visible{outline:2px solid var(--guide-focus);outline-offset:2px}
.command-guide .guide-topics{font-size:11px;font-weight:400;color:inherit}
.command-guide .guide-tip{margin-top:7px;font-size:12.5px;line-height:1.55;text-wrap:pretty;color:var(--guide-copy)}
.command-guide .guide-retained{font-size:12px;margin-top:4px;line-height:1.45;color:var(--guide-note)}
.command-guide .guide-tip:empty,.command-guide .guide-retained:empty,[data-command-view=detail] .guide-tip,
#editor.model-stage .command-guide{display:none!important}
#extrude-distance .command-guide,#hole-panel .command-guide{font-size:12px;margin:3px 0 7px}
#extrude-distance .command-guide .guide-switch button,#hole-panel .command-guide .guide-switch button{min-height:27px;padding:4px}
#extrude-distance .command-guide .guide-tip,#hole-panel .command-guide .guide-tip{font-size:11.5px}
#tools-dialog[data-command-view=basic] #cad-fields>label,#tools-dialog[data-command-view=basic] #tools-form>label{gap:3px;margin:9px 0}
#tools-dialog[data-command-view=basic] #cad-fields>label>input:not([type=checkbox]),#tools-dialog[data-command-view=basic] select{padding:7px 8px}
#tools-dialog[data-command-view=basic] #command-selection-context{margin:7px 0;font-size:12px}
/* The same progress message is already shown in the workflow strip.
   The preview button must remain visible when manual confirmation is needed. */
#tools-dialog[data-command-view=basic]:has(#machining-workflow:not([hidden])) #machining-preview-phase,
#tools-dialog[data-command-view=basic] #machining-workflow ol,
[data-command-view=basic] .precision-preview-controls:has(option[value=automatic]:checked):has(.precision-preview-confirm:disabled){display:none!important}
[data-command-view=basic] .precision-preview-controls label{display:inline-flex!important;align-items:center;gap:5px;margin:0!important}
[data-command-view=basic] .precision-preview-controls select{width:auto!important}
#tools-dialog[data-command-view=basic] #machining-workflow{margin:6px 0;padding:6px 9px}
#tools-dialog[data-command-view=basic] #machining-workflow p{margin:0}
#tools-dialog[data-command-view=basic] #command-selection-context:empty{display:none}
#part-workshop-dialog[data-command-view=basic] .workshop-fields>label:only-of-type,
#part-workshop-dialog[data-command-view=basic] .workshop-fields:has([data-key=hingeCount])>label:first-child{grid-column:1/-1}
#part-workshop-dialog[data-command-view=basic] label>span[data-role]{float:none;color:inherit;font-size:inherit}
#part-workshop-dialog[data-command-view=basic] .workshop-fields label{min-width:0}
#part-workshop-dialog[data-command-view=basic] [data-role=fields]>small:empty{display:none}
#tools-dialog[data-command-view=basic] #cad-help{display:none}
#tools-dialog[data-command-view=basic] #cad-fields>p:empty{display:none}
#drawing-settings .command-guide{margin:0 0 12px}
#drawing-settings [data-guide-section]::before{flex-basis:100%;margin-bottom:4px}
#move-panel .command-guide{margin-top:0}
#move-panel[data-command-view=basic] .move-panel-scroll{padding-block:5px 9px}
#move-panel[data-command-view=basic] .move-fields{gap:4px 7px}
#move-panel[data-command-view=basic] .move-fields input{padding:5px 7px}
#move-panel[data-command-view=basic] .move-panel-header{padding-block:5px}
#hole-panel[data-command-view=basic] .command-guide{margin:4px 0}
#hole-panel[data-command-view=basic] #hole-position{font-size:12px;line-height:1.4;margin-block:7px}
#hole-panel[data-command-view=basic] input[type=number]{padding:6px}
#hole-panel[data-command-view=basic] label{margin:7px 0}
#hole-panel[data-command-view=basic]>div:last-child{
 position:sticky;bottom:-16px;padding:7px 0 10px;background:white;margin:4px 0 0;border-top:1px solid #ccdae0
}
#export-dialog[data-command-view=basic]>.export-actions{
 position:sticky;bottom:-22px;z-index:2;padding:8px 0 12px;border-top:1px solid #879fac55;background:inherit
}
#export-dialog[data-command-view=basic]>.command-guide{max-width:100%;display:flex!important;gap:6px 12px;align-items:center;flex-wrap:wrap}
#export-dialog[data-command-view=basic] .guide-switch{min-width:min(250px,100%)}
#export-dialog[data-command-view=basic] .guide-tip{margin-top:0}
#assembly-dialog[data-command-view=basic] :is(input[type=number],select){
 color-scheme:light;border:1px solid #95adbc;background:white;color:#1b3d54
}
#assembly-dialog[data-command-view=basic] .editor-actions{background:#f5fbff}
`;
