export const manualStyle=`
body button[data-manual]{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 gap:5px;flex:0 0 auto!important;vertical-align:middle;box-sizing:border-box;
 width:auto!important;min-width:31px!important;max-width:none!important;height:30px!important;min-height:28px!important;
 padding:3px 5px!important;margin:0 0 0 7px!important;border:1px solid #2595af60!important;
 border-radius:7px!important;background:#2a9eb515!important;color:inherit!important;
 font:600 12px/1.2 system-ui,sans-serif!important;letter-spacing:normal;white-space:nowrap;cursor:pointer;touch-action:manipulation;
}
body button[data-manual] span:empty,body [data-command-view] #cad-failure-panel button[data-manual]{display:none!important}
body button[data-manual] svg{width:20px!important;height:20px!important;flex:none;display:block;pointer-events:none}
body button[data-manual]:hover{background:#2096b033!important}
body button[data-manual]:focus-visible{outline:2px solid #19abd0;outline-offset:2px}
body [id][data-command-view] .command-guide .guide-switch button[data-manual]{
 flex:0 0 37px!important;height:auto!important;margin:0!important;padding:3px 5px!important;
 color:var(--guide-ink)!important;box-shadow:inset 1px 0 var(--guide-rest);border-radius:5px;
}
body .panel-title button[data-manual]{height:26px!important;min-height:26px!important;margin:0 4px!important;color:#8eeafb!important}
body .panel-drag-handle button[data-manual]{height:25px!important;min-height:24px!important;min-width:28px!important;padding:1px 4px!important}
body #workspace-commands button[data-manual]{font-weight:600!important;max-width:52%!important;color:inherit!important}
body #workspace-commands button[data-manual] span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body #dimension-expression-editor button[data-manual]{position:absolute;top:4px;right:8px}
body #sketch-banner button[data-manual]{margin-left:1px!important}
body #forma-manual{
 box-sizing:border-box;width:min(654px,calc(100vw - 28px));height:fit-content;max-width:none;
 max-height:min(880px,calc(100dvh - 36px));inset:0;margin:auto;padding:0;border:1px solid #bbccd5;
 border-radius:16px;box-shadow:0 22px 70px #081a2d40;overflow:hidden;
 color:#18354a;background:#fff;color-scheme:light;text-align:left;letter-spacing:normal;
 font:400 15px/1.75 "Yu Gothic UI","Meiryo",system-ui,sans-serif;
}
body #forma-manual[open]{display:flex;flex-direction:column}
#forma-manual::backdrop{background:#0e243659}
#forma-manual *{box-sizing:border-box}
#forma-manual [hidden]{display:none!important}
#forma-manual :is(p,h2,h3){display:block;border:none;margin:0;padding:0;color:inherit;font:inherit;white-space:normal;text-align:left}
#forma-manual button{
 cursor:pointer;font-family:inherit;font-size:14px;font-weight:600;line-height:1.45;
 display:inline-flex;align-items:center;justify-content:center;background:#fff;color:#0e6075;
 width:auto;min-width:0;height:auto;min-height:35px;margin:0;padding:6px 12px;
 border:1px solid #c5d6de;border-radius:8px;box-shadow:none;white-space:normal;
}
#forma-manual button:hover{background:#e4f5f9;border-color:#76afbe}
#forma-manual :is(button,input,select):focus-visible{outline:3px solid #12a4c3;outline-offset:2px}
#forma-manual .manual-head{
 display:flex;gap:7px;align-items:center;flex:none;background:#f3f8fa;
 padding:12px 18px;border-bottom:1px solid #dce7ec;color:#09657c;
}
#forma-manual .manual-brand{display:inline-flex;align-items:center;gap:9px;margin-right:auto;font-size:14px;font-weight:700}
#forma-manual .manual-head button[data-manual-close]{width:36px;padding:0 4px;font-size:23px;line-height:1;color:#253f52}
#forma-manual .manual-scroll{
 min-height:0;padding:22px 30px 24px;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;
 scrollbar-gutter:stable;scrollbar-color:#b7cbd5 transparent;outline-offset:-3px;
}
#forma-manual .manual-category{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px;font-size:13px;color:#206680;font-weight:600;line-height:1.45}
#forma-manual .manual-terms-hint{margin-left:auto;color:#506c7d;font-size:12px;font-weight:400}
#forma-manual h2{font-size:24px;font-weight:750;line-height:1.4;margin:3px 0 9px;outline:none;color:#102e43}
#forma-manual h3{margin:20px 0 8px;font-size:15px;font-weight:700;line-height:1.5;color:#0f405a}
#forma-manual .manual-intro{font-size:16px;line-height:1.65}
#forma-manual .manual-intro svg{display:block;width:100%;max-width:455px;height:auto;margin:12px auto}
#forma-manual .manual-figure{stroke:#22637a;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round}
#forma-manual .manual-figure text{font:600 13.5px system-ui,sans-serif;fill:#264a60;stroke:none;text-anchor:middle}
#forma-manual .manual-figure .shape{fill:#c1e4ed}
#forma-manual .manual-figure .side{fill:#75b9cf}
#forma-manual .manual-figure .top{fill:#e3f7fb}
#forma-manual .manual-figure .plane{fill:#ffbf5ca3;stroke:#af5314}
#forma-manual .manual-figure .violet{fill:#ece5fb;stroke:#65439b}
#forma-manual .manual-figure .bore{fill:white}
#forma-manual .manual-figure .gold{fill:#f0c367;stroke:#845811}
#forma-manual .manual-figure .overlap{fill:#df806e;stroke:#9b3219}
#forma-manual .manual-figure .hot{fill:#ffe3b3;stroke:#aa4e0c}
#forma-manual .manual-figure .pick{fill:#bd4a0c;stroke:#fff;stroke-width:1}
#forma-manual .manual-figure .mark{stroke:#bd4a0c;stroke-width:2.8}
#forma-manual .manual-figure .dash{stroke-dasharray:4 4;stroke-width:1.3}
#forma-manual .manual-figure .arrow{stroke-width:2.5}
#forma-manual .manual-first,#forma-manual .manual-example,#forma-manual .manual-tip{margin:15px 0;padding:12px 16px;border-radius:9px}
#forma-manual .manual-first{background:#edf7fa}
#forma-manual .manual-example{background:#eff7f3}
#forma-manual .manual-tip{background:#fff7e9}
#forma-manual :is(.manual-first,.manual-example,.manual-tip) h3{margin:0 0 3px;color:#08647b;font-size:14px}
#forma-manual .manual-example h3{color:#21634e}
#forma-manual .manual-tip h3{color:#8a500b}
#forma-manual ol{display:grid;gap:10px;list-style:none;counter-reset:manual-step;margin:0;padding:0}
#forma-manual ol li{display:grid;grid-template-columns:25px minmax(0,1fr);gap:11px;align-items:start;counter-increment:manual-step;margin:0;padding:0;color:inherit}
#forma-manual ol li::before{content:counter(manual-step);background:#0b7185;color:#fff;font-size:13px;font-weight:700;border-radius:50%;text-align:center;width:25px;line-height:25px;margin-top:1px}
#forma-manual .manual-links{display:flex;flex-wrap:wrap;gap:7px}
#forma-manual button.manual-return{background:#076d83;border-color:#076d83;color:white;display:flex;width:100%;min-height:42px;margin:20px 0 0}
#forma-manual button.manual-return:hover{background:#07566d}
body #forma-manual[data-directory]{height:min(880px,calc(100dvh - 36px))}
#forma-manual .manual-filters{position:sticky;top:-22px;z-index:1;display:grid;grid-template-columns:minmax(0,1fr) 208px;gap:9px;background:white;padding:9px 0;margin-top:-6px}
#forma-manual .manual-filters :is(input,select){display:block;min-width:0;width:100%;font:inherit;padding:7px 12px;border:1px solid #93adbc;background:white;border-radius:8px;color:#153347;min-height:41px}
#forma-manual .manual-count{font-size:13px;margin-top:1px;color:#466579}
#forma-manual .manual-list{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
#forma-manual .manual-list button{scroll-margin-top:112px;text-align:left;justify-content:space-between;min-height:41px}
#forma-manual .manual-list button::after{content:'›';font-size:19px;line-height:1;margin-left:5px;color:#4c8096}
@media(max-width:540px){
 body #forma-manual{max-height:calc(100dvh - 14px);width:calc(100vw - 14px);border-radius:11px}
 #forma-manual .manual-scroll{padding:16px;scrollbar-gutter:auto}
 #forma-manual .manual-head{padding:8px;gap:4px}
 #forma-manual .manual-brand{gap:4px;font-size:12px}
 #forma-manual .manual-brand svg{width:17px}
 #forma-manual .manual-head button{padding:6px 8px;font-size:13px}
 #forma-manual h2{font-size:21px}
 #forma-manual .manual-filters{top:-16px;grid-template-columns:1fr}
 #forma-manual .manual-list{grid-template-columns:1fr}
 #forma-manual .manual-first,#forma-manual .manual-example,#forma-manual .manual-tip{padding:10px 12px}
}
#forma-manual .manual-head button[data-manual-pin]{gap:6px;background:#086c81;border-color:#086c81;color:#fff}
#forma-manual .manual-head button[data-manual-pin]:hover{background:#005467}
#forma-manual .manual-head button[data-manual-pin] svg{flex:none}
#forma-manual .manual-notice,#forma-manual .manual-current{
 font-size:14px;line-height:1.7;border-radius:5px 10px 10px 5px;padding:9px 14px;
 margin:13px 0 0;color:#663803;background:#fff4db;border-left:4px solid #cc6c0b;
}
#forma-manual .manual-current{background:#f3f7fb;border-color:#608bad;color:#274a65}
#forma-manual .manual-notice strong,#forma-manual .manual-current strong{font-size:14px;font-weight:750}
#forma-manual .manual-notice>p,#forma-manual .manual-current p{margin:1px 0 0}
#forma-manual .manual-first{margin:13px 0}
#forma-manual ol li{grid-template-columns:25px minmax(0,1fr) auto;padding:4px 0;row-gap:4px}
#forma-manual ol li[aria-current=step]{background:#edf7fa;border-radius:6px;box-shadow:0 0 0 5px #edf7fa}
#forma-manual button.manual-where{
 gap:5px;background:#f5fafb;color:#0c647a;border-color:#bdd6df;padding:4px 8px;
 min-height:30px;font-size:13px;white-space:nowrap;align-self:start;
}
#forma-manual button.manual-where::before{
 content:'';width:10px;height:10px;border-radius:50%;border:1.5px solid currentColor;
 background:radial-gradient(circle,currentColor 2px,transparent 2.4px);
}
#forma-manual button.manual-where:hover,#forma-manual button.manual-lessons:hover{background:#d4f1f6;border-color:#66a7b7}
#forma-manual li button.manual-link{padding:3px 7px;min-height:28px;font-size:13px;margin-top:4px}
#forma-manual li button.manual-link::before{content:'解説';margin-right:6px;font-weight:400;color:#386277}
#forma-manual button.manual-lessons{
 display:flex;width:100%;justify-content:space-between;margin:14px 0 10px;
 padding:9px 14px;background:#ecf7fa;border-color:#b0d9e2;color:#085b70;
}
#forma-manual button.manual-lessons::after{content:'›';font-size:21px;font-weight:400;line-height:1}
#forma-manual p.manual-howto{font-size:14px;color:#456278;margin-bottom:10px}
#forma-manual button.manual-term{
 display:inline;vertical-align:baseline;white-space:normal;padding:0;margin:0;min-height:0;
 font:inherit;line-height:inherit;letter-spacing:inherit;text-align:inherit;
 background:none;border:none;box-shadow:none;border-radius:2px;cursor:help;
 color:#00627a;text-decoration:underline dotted 1.5px;text-underline-offset:3px;
}
#forma-manual .manual-notice button.manual-term{color:#83450b}
#forma-manual button.manual-term:hover,#forma-manual button.manual-term[aria-expanded=true]{background:#d3f1f7;color:#07475c;text-decoration-style:solid}
#forma-manual .manual-meaning{border:1px solid #a5cdd8;border-radius:9px;background:white;color:#20445b;margin:8px 0 3px;line-height:1.65;padding:10px 13px;font-size:14px;scroll-margin-block:9px}
#forma-manual .manual-meaning strong{color:#065e72;font-size:15px}
#forma-manual .manual-meaning button{float:right;min-height:28px;width:28px;font-size:19px;padding:0;line-height:1;margin:0 0 3px 7px}
#forma-manual .manual-meaning .manual-figure{display:block;max-width:380px;width:100%;height:auto;margin:6px auto 0}
#forma-manual .manual-visual{background:#f7fbfc;border-radius:11px;padding:10px 12px 8px;border:1px solid #d4e4eb;margin:13px 0 10px;font-size:14px}
#forma-manual .manual-switches{display:flex;align-items:stretch;padding:3px;gap:2px;border-radius:8px;background:#e2eef2}
#forma-manual .manual-switches button{flex:1 1 auto;border-color:transparent;background:transparent;color:#37586e;padding:5px 7px;min-height:32px;border-radius:6px;font-size:13px}
#forma-manual .manual-switches button:hover{background:#f5fafb}
#forma-manual .manual-switches button[aria-pressed=true]{color:#005970;background:white;border-color:#c0d5db;box-shadow:0 1px 2px #30586919}
#forma-manual .manual-diagram>.manual-figure{margin:10px auto 4px}
#forma-manual .manual-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:9px 0 2px}
#forma-manual .manual-compare strong{grid-column:1/-1;text-align:center;color:#204055}
#forma-manual .manual-compare>div{background:#fff;border:1px solid #c3dfd3;border-radius:7px;padding:6px 6px 8px}
#forma-manual .manual-compare>div.manual-bad{border-color:#eed0c5}
#forma-manual .manual-compare svg{width:100%;max-width:194px;margin:2px auto 5px}
#forma-manual .manual-figure .ink{fill:#23516a}
#forma-manual .manual-figure .helix{stroke-width:4;stroke:#237b9a}
#forma-manual .manual-compare p{display:flex;gap:5px;justify-content:center;align-items:baseline;color:#195c47;line-height:1.5;font-size:14px}
#forma-manual .manual-compare p b{font-size:17px;line-height:1;font-weight:800}
#forma-manual .manual-compare .manual-bad p{color:#973b23}
#forma-manual .manual-trial{padding:7px 3px 2px}
#forma-manual .manual-readout{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#forma-manual .manual-readout output{
 display:inline;color:#00647b;
 font-family:inherit;font-size:16px;font-weight:700;line-height:1.3;font-variant-numeric:tabular-nums;
 background:none;padding:0;width:auto;min-width:0;border:none;
}
#forma-manual button.manual-reset{margin-left:auto;font-size:12px;border-radius:6px;padding:3px 8px;min-height:27px}
#forma-manual .manual-trial svg{max-width:405px;margin:4px auto 0}
#forma-manual .manual-trial input[type=range]{
 display:block;width:100%;padding:0;border:0;min-height:30px;height:32px;margin:3px 0;
 background:none;cursor:ew-resize;accent-color:#08778e;appearance:auto;touch-action:pan-y;
}
#forma-manual .manual-trial small{display:block;color:#466477;font-size:12px;margin-top:4px}
body #thread-fit-note{margin:0;padding:6px 9px;color:inherit;background:#ed9b1924;border-left:3px solid #e69622;border-radius:4px;font-size:13px;line-height:1.5}
body [data-manual-highlight]{outline:3px solid #ff940a!important;outline-offset:2px!important;box-shadow:0 0 0 6px #fff7e4,0 0 0 8px #b3540e55!important;scroll-margin:12px}
body :is(input,select,textarea)[data-manual-highlight]{outline-offset:-1px!important;box-shadow:0 0 0 2px #fff7e4!important}
body :is(canvas,[data-manual-viewport])[data-manual-highlight]{outline-offset:-5px!important;box-shadow:none!important}
@media(max-width:620px){
 #forma-manual:not([data-directory]) .manual-brand{display:none}
 #forma-manual .manual-head [data-manual-close]{margin-left:auto}
 #forma-manual .manual-head{gap:4px;padding:8px}
}
@media(max-width:520px){
 #forma-manual ol li{grid-template-columns:25px minmax(0,1fr);column-gap:7px}
 #forma-manual button.manual-where{grid-column:2;justify-self:start}
 #forma-manual .manual-visual{padding:7px}
 #forma-manual .manual-switches button{padding:5px 3px;font-size:12px}
 #forma-manual .manual-compare p{font-size:13px}
 #forma-manual .manual-compare>div{padding:3px 4px 6px}
 #forma-manual .manual-head button{padding:5px 6px;font-size:13px}
}
@media(max-width:385px){
 #forma-manual .manual-head button[data-manual-pin] svg{display:none}
 #forma-manual .manual-head button{font-size:12px;padding:5px}
 #forma-manual .manual-readout output{font-size:14px}
 #forma-manual .manual-meaning{padding:8px}
}
`;
