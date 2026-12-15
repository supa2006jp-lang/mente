export const commandAidStyle=`
.command-guide .aid-presets,.command-guide .aid-folds,.command-guide .aid-list{
 display:flex;flex-wrap:wrap;gap:4px;margin-top:7px;align-items:stretch
}
.command-guide .aid-presets:not(:empty)::before{
 content:'おすすめ';align-self:center;font-size:11px;font-weight:600;color:var(--guide-ink);padding-right:2px
}
[data-command-view=basic] .aid-folds,[data-command-view=detail] [data-aid-folded],
.command-guide .aid-edits[hidden],.command-guide :is(.aid-presets,.aid-folds,.aid-warning):empty{display:none!important}
body [id][data-command-view] .command-guide :is(.aid-choice,.aid-fold,.aid-reset,.aid-correct),
body .dimension-aid.dimension-aid .aid-actions button{
 box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:3px;
 min-width:0;min-height:28px;height:auto;width:auto;max-width:100%;margin:0;padding:4px 7px;flex:1 1 auto;
 border-radius:6px;font:600 12px/1.42 system-ui,sans-serif;text-align:center;letter-spacing:normal;
 white-space:normal;overflow-wrap:anywhere;cursor:pointer;box-shadow:none;
 background:var(--guide-track)!important;color:var(--guide-copy)!important;border:1px solid var(--guide-rest)!important
}
body [id][data-command-view] .command-guide button.aid-choice[aria-pressed=true]{
 border-color:var(--guide-focus)!important;color:var(--guide-ink)!important;box-shadow:inset 0 -2px var(--guide-focus)
}
body [id][data-command-view] .command-guide button:is(.aid-choice,.aid-fold,.aid-reset):hover{background:var(--guide-rest)!important}
body [id][data-command-view] .command-guide button.aid-fold{font-size:11.5px;padding:4px 5px}
.command-guide .aid-fold::before{content:'▾';font-size:11px}
.command-guide .aid-fold[aria-expanded=false]::before{content:'▸'}
body [id][data-command-view] .command-guide .aid-fold[aria-expanded=false]{color:var(--guide-ink)!important;background:transparent!important}
body [id][data-command-view] .command-guide button:disabled{opacity:.52;cursor:default}
body [id][data-command-view] .command-guide .aid-edits{
 padding:0!important;min-width:0;color:var(--guide-ink);margin:6px 0 0!important;background:transparent!important;
 border:none!important;box-shadow:none;line-height:1.5
}
body [id][data-command-view] .command-guide .aid-edits>summary{
 padding:2px 0!important;color:inherit;cursor:pointer;font-size:12px;font-weight:600
}
body [id][data-command-view] .command-guide .aid-reset{flex-basis:100%;justify-content:flex-start;color:var(--guide-ink)!important}
body [id]:is([data-command-view],[data-aid-local]) input[type=number][data-aid-changed]{
 color:#064c68!important;-webkit-text-fill-color:#064c68!important;background:#c6f1ff!important;
 border-color:#37b3d1!important;box-shadow:inset 3px 0 #129bc2!important;color-scheme:light
}
body [id]:is([data-command-view],[data-aid-local]) input[type=number]:focus-visible{outline:2px solid #f49032;outline-offset:1px}
.command-guide .aid-warning{
 display:grid;gap:5px;padding:6px 7px;margin-top:6px;background:var(--guide-track);
 border-left:3px solid #ed9239;color:var(--guide-note);font-size:12px;line-height:1.45;border-radius:4px
}
body [id][data-command-view] .command-guide button.aid-correct,
body .dimension-aid.dimension-aid .aid-actions button.aid-correct{
 background:#ffefd8!important;border-color:#edb471!important;color:#773805!important
}
body .dimension-aid.dimension-aid{
 --guide-copy:#084c62;--guide-track:#e3f5fa;--guide-rest:#94c8db;
 position:fixed!important;inset:auto;margin:0!important;z-index:2147483000;
 width:min(196px,calc(100vw - 14px))!important;max-height:calc(100vh - 14px);
 box-sizing:border-box;background:#fafdff;color:#183952;border:1px solid #94b5c6;border-radius:11px;
 padding:10px 12px;box-shadow:0 5px 24px #18384f2b;font:12px/1.45 system-ui,sans-serif;
 text-align:left;white-space:normal;overflow-wrap:anywhere;pointer-events:none
}
.dimension-aid::backdrop{background:transparent;pointer-events:none}
body .dimension-aid .aid-dismiss{position:absolute;right:5px;top:5px;border:0!important;background:none!important;color:#456779!important;font:16px/1 system-ui;cursor:pointer;width:23px!important;min-width:0;min-height:0;height:23px;padding:0!important;pointer-events:auto}
.dimension-aid .aid-heading{padding-right:14px;font-size:12px;font-weight:650;letter-spacing:.02em}
.dimension-aid .aid-reading{font-size:18px;font-weight:700;color:#a84907;font-variant-numeric:tabular-nums}
.dimension-aid .aid-figure svg{display:block;width:100%;height:min(82px,12vh);margin:3px 0}
.dimension-aid .aid-caption{color:#425e70}
.dimension-aid .aid-surface:not(:empty){
 margin-top:7px;padding-top:6px;border-top:1px solid #dfe9ee;font-weight:650;color:#964504
}
.dimension-aid .aid-surface:not(:empty)::before{
 content:'';display:inline-block;width:8px;height:8px;background:#ff7300;margin:0 5px 1px 0;border-radius:50%
}
.dimension-aid .aid-actions:not(:empty){display:grid;gap:5px;margin-top:6px}
.dimension-aid .aid-actions button{pointer-events:auto;text-wrap:balance}
.dimension-aid .aid-actions .aid-reason{text-wrap:pretty}
.command-guide .aid-folds{margin-top:5px}
body [id][data-command-view] .command-guide button.aid-fold:focus-visible{outline:2px solid var(--guide-focus);outline-offset:1px}
.dimension-aid .aid-reason{color:#8b4008}
@media(max-height:560px),(max-width:580px){
 body .dimension-aid.dimension-aid{width:min(166px,calc(100vw - 14px))!important;padding:6px 8px}
 .dimension-aid .aid-figure svg{height:46px}
 .dimension-aid .aid-caption{display:none}
}
`;
