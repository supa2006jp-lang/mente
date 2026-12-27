export const solidActionStyle=`
.hole-snap-guide { position:absolute;inset:0;z-index:13;pointer-events:none;overflow:hidden; }
.hole-snap-guide[hidden] { display:none!important; }
#canvas-host:has(> .hole-snap-guide:not([hidden])) #center-markers.sketching { visibility:hidden; }
/* The manual dimension popover lives above the canvas. Keep the snap
   target and its label visible while the pointer is positioning a hole. */
body:has(#canvas-host > .hole-snap-guide[data-snap-visible]):has(#canvas-host canvas:hover) > .dimension-aid { visibility:hidden; }
.hole-snap-guide svg { position:absolute;inset:0;width:100%;height:100%; }
.hole-snap-guide path { fill:none;stroke:white;stroke-width:3.5;stroke-opacity:.94; }
.hole-snap-guide path+path { stroke:#057260;stroke-width:2;stroke-dasharray:6 4; }
.hole-snap-guide circle { fill:#fff;stroke:#067563;stroke-width:2; }
.hole-snap-guide circle:first-of-type { fill:none;stroke-width:2.5;filter:drop-shadow(0 0 1px white); }
.hole-snap-guide span { position:absolute;transform:translateX(-50%);white-space:nowrap;
 color:white;background:#006453;border:1px solid white;border-radius:5px;padding:4px 7px;
 font:600 12px/1.25 system-ui,sans-serif;box-shadow:0 1px 4px #1235; }
#measurement[data-solid-dock="right"]:not([data-panel-position="manual"]) { left:auto!important;right:10px;z-index:20!important; }
#solid-actions .solid-targets { display:flex;gap:3px;align-items:center;flex-wrap:wrap; }
#measurement #solid-actions .solid-targets button { font-size:11.5px;width:auto;min-width:31px;min-height:25px;padding:3px 6px; }
#measurement #solid-actions .solid-targets button[aria-pressed=true] { background:#086b7d;border-color:#086b7d;color:white; }
#measurement #solid-actions .solid-mode-row label { color:#28546a;font:inherit;font-size:11.5px;display:flex;align-items:center;gap:4px;margin:0 0 0 auto;white-space:nowrap;cursor:pointer; }
#measurement #solid-actions .solid-mode-row input { width:14px;height:14px;accent-color:#05758a;margin:0; }
#solid-actions .solid-mode-row { display:flex;align-items:center;gap:4px;flex-wrap:wrap; }
#measurement #solid-actions .solid-targets:empty { display:none; }
#solid-actions .solid-menu-mode { display:grid;grid-template-columns:repeat(3,1fr);padding:2px;background:#e6eef1;border-radius:7px; }
#measurement #solid-actions .solid-menu-mode button { background:transparent;width:auto;min-height:24px;padding:3px 11px;color:#355567;border-color:transparent; }
#measurement #solid-actions .solid-menu-mode button[aria-pressed=true] { background:#076b7c;color:white;font-weight:600; }
#measurement #solid-actions .solid-menu-mode button:hover { border-color:#498a97; }
#measurement #solid-actions button.solid-more { background:#eef7fa;color:#07566e;border:1px solid #9fbdc7; }
#measurement #solid-actions button.solid-more:hover { background:#daf0f4; }
#measurement #solid-actions:not([data-brief]) [data-brief-only] { display:none; }
#measurement:has(> #solid-actions[data-brief]:not([hidden])) > :not(#measurement-header,#solid-actions) { display:none!important; }
#measurement #solid-actions[data-brief] .solid-overview { grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;reading-flow:grid-rows; }
#measurement #solid-actions[data-brief] :is(.solid-mode-row,.solid-targets,.solid-more,.solid-command-hint) { grid-column:1/-1; }
#measurement #solid-actions[data-brief] .solid-overview :is(.solid-hole-link,.solid-origin,.solid-shortcuts,.solid-recommend,.solid-feature-buttons,.solid-loop-row) { display:contents; }
#measurement #solid-actions[data-brief] .solid-overview :is(.solid-hole-link,.solid-origin,.solid-shortcuts,.solid-recommend) :is(strong,button:not([data-brief-action]),small),
#measurement #solid-actions[data-brief] :is(.solid-command-title,.solid-fast-tools,.solid-command-groups,.solid-command-list,.solid-command-hint) { display:none; }
#measurement #solid-actions[data-brief] .solid-overview button[data-brief-action] {
 order:var(--brief-order);width:100%;padding:5px 4px;min-height:33px;font:inherit;font-weight:600;line-height:1.4;
 background:#f4f9fb;color:#17465b;border:1px solid #b4cbd4;
}
#measurement #solid-actions[data-brief] .solid-overview button[data-brief-action]:is(:hover,:focus-visible) { background:#d5eff4;border-color:#22899a; }
#measurement #solid-actions[data-brief] .solid-overview button[data-brief-action="1"] { background:#096879;color:white; }
#measurement #solid-actions[data-brief] .solid-overview button[data-brief-action="1"]:is(:hover,:focus-visible) { background:#004f61;color:white; }
#measurement #solid-actions[data-brief] .solid-more { order:7; }
/* Scale the contents, keeping the draggable panel in canvas pixels so
   docking, pointer offsets and the bottom toolbar still share coordinates. */
#measurement:has(> #solid-actions:not([hidden])):not([data-collapsed]) {
 --menu-scale:.75; width:min(calc(312px * var(--menu-scale)),100% - 32px);
 max-height:min(calc(64% * var(--menu-scale)),calc(100% - var(--measurement-bottom) - 12px));
 padding:calc(6px * var(--menu-scale)) calc(8px * var(--menu-scale)); gap:calc(3px * var(--menu-scale)); z-index:8;
}
#measurement:has(> #solid-actions:not([hidden])):not([data-collapsed]) > * { zoom:var(--menu-scale); }
/* Keep the canvas visible and let the list use as many columns as fit.
   Inline editing keeps its compact layout and separate scrolling. */
#measurement:has(> #solid-actions[data-flat]:not([hidden]) .solid-overview:not([hidden]),> #solid-actions[data-organizing]):not([data-collapsed]) {
 width:calc(clamp(304px,46%,580px) * var(--menu-scale)); max-width:calc(100% - 26px); z-index:20!important;
 max-height:calc((100% - var(--measurement-bottom,60px) - 16px) * var(--menu-scale));
}
/* The native controls remain the execution targets. Don't show the same
   commands again underneath the list, including in the category view. */
#measurement:has(> #solid-actions:not([hidden])) > :is(button,#selected-point-actions,#body-selection-actions,#face-photo-actions) { display:none!important; }
#measurement:has(> #solid-actions[data-selection-scope=face]:not([hidden])) > div:has(#exterior-edge-axis) { display:none!important; }
#measurement:has(> #solid-actions[data-overview]:not([hidden]) .solid-other-toggle[aria-expanded=false])
 > :is(#interior-edge-selection-status,div:has(> #interior-edge-scope),div:has(#exterior-edge-axis)) { display:none!important; }
#measurement:has(> #solid-actions:not([hidden])) > #interior-edge-selection-status:empty { display:none!important; }
#measurement #solid-actions button.solid-other-toggle {
 display:flex;align-items:center;justify-content:space-between;gap:6px;
 padding:5px 9px;background:#eef6f8;color:#16586d;border-color:#a6c6d0;font-weight:600;
}
#measurement #solid-actions button.solid-other-toggle::after {
 content:"";width:6px;height:6px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg);
}
#measurement #solid-actions button.solid-other-toggle[aria-expanded=true]::after { transform:translateY(2px) rotate(225deg); }
#measurement #solid-actions button.solid-other-toggle:is(:hover,:focus-visible) { background:#d5edf2; }
#measurement #solid-actions .solid-other-items { display:flex;flex-wrap:wrap;gap:4px;min-width:0; }
#measurement #solid-actions[data-flat] { container-type:inline-size; }
#measurement #solid-actions[data-flat] .solid-command-list {
 display:flex;flex-wrap:wrap;gap:4px;align-items:stretch;
}
#measurement #solid-actions[data-overview] .solid-priority {
 display:flex; flex-wrap:wrap; align-items:stretch; gap:4px;
 padding-bottom:6px; border-bottom:1px solid #a7ccd0;
}
#measurement #solid-actions[data-overview] .solid-priority strong {
 display:flex;align-items:center;padding:0 4px;color:#07566e;
 font-size:11.5px;line-height:1.4;white-space:nowrap;
}
#measurement #solid-actions[data-overview] .solid-priority strong::before {
 content:"";background:#138493;width:3px;height:14px;margin-right:5px;border-radius:2px;
}
#measurement #solid-actions[data-flat] .solid-row { gap:0;min-width:0;flex:1 0 auto;max-width:100%; }
#measurement #solid-actions[data-flat] .solid-row > button:first-child { width:auto;flex:1 1 auto; }
#measurement #solid-actions[data-flat] :is(.solid-row > button,.solid-priority .solid-shortcuts button) {
 padding:4px 3px;min-height:29px;line-height:1.35;font-size:11.5px;
}
#measurement #solid-actions[data-flat] .solid-row > button:has(+ .solid-pin) {
 border-radius:5px 0 0 5px;border-right:0;
}
#measurement #solid-actions[data-flat] .solid-row > button.solid-pin {
 width:22px;min-width:22px; padding:0; border-radius:0 5px 5px 0;
 border-color:#b4cbd4; font-size:14px; color:#6b8491;
}
#measurement #solid-actions[data-flat] .solid-row > button.solid-pin[aria-pressed=true] { color:#976316; }
#measurement #solid-actions[data-flat] :is(.solid-priority .solid-shortcuts button,.solid-row[data-priority] > button:first-child,.solid-row:has(.solid-pin[aria-pressed=true]) > button:first-child) {
 background:#dff4f5;border-color:#86bac2;color:#095667;font-weight:600;
}
#measurement #solid-actions[data-flat] .solid-row > button[data-command=delete] { color:#983527; }
#measurement #solid-actions[data-flat] :is(.solid-row > button,.solid-priority .solid-shortcuts button):is(:hover,:focus-visible) { background:#c5ecf3;border-color:#398b9f; }
#measurement #solid-actions[data-flat] .solid-row:has(:is([data-detail],.solid-dimensions)) { flex:1 1 232px;gap:4px; }
#measurement #solid-actions[data-flat] .solid-command-list > :not(.solid-row) { flex:1 1 100%; }
#measurement #solid-actions[data-overview] .solid-hole-link [data-command=existing-holes],
#measurement #solid-actions[data-overview] .solid-hole-link:not(:has(button:not([data-command=existing-holes]))) { display:none; }
#measurement #solid-actions[data-overview] .solid-shortcuts { display:flex;gap:4px;flex-wrap:wrap; }
#measurement #solid-actions[data-overview] .solid-priority .solid-shortcuts,
#measurement #solid-actions[data-overview] .solid-shortcuts :is(.solid-feature-buttons,.solid-loop-row) { display:contents; }
#measurement #solid-actions[data-overview] .solid-shortcuts button { width:auto;flex:1 1 auto; }
#measurement #solid-actions[data-flat] .solid-command-hint { min-height:0; }
#measurement #solid-actions[data-flat] .solid-menu-mode button { padding-inline:8px; }
#measurement #solid-actions[data-flat] .solid-command-list button { scroll-margin-block:84px 12px; }
#measurement #solid-actions[data-flat] .solid-mode-row { justify-content:space-between; }
#measurement #solid-actions[data-flat] .solid-mode-row label { margin-left:0; }
@container (max-width: 342px) {
 #measurement #solid-actions[data-flat] .solid-command-title strong { display:none; }
 #measurement #solid-actions[data-flat] .solid-mode-row label { margin-left:auto; }
 #measurement #solid-actions[data-flat] .solid-targets button { min-width:24px;padding-inline:4px; }
}
@container (min-width: 266px) {
 #measurement #solid-actions[data-flat] .solid-overview { grid-template-columns:minmax(0,1fr) auto; }
 #measurement #solid-actions[data-flat] .solid-overview > * { grid-column:1/-1; }
 #measurement #solid-actions[data-flat] .solid-command-title:has(+ .solid-fast-tools:not([hidden])) { grid-column:1; }
 #measurement #solid-actions[data-flat] .solid-fast-tools { grid-column:2; }
}
#measurement #solid-actions {
 order:-1; align-self:stretch; width:100%; box-sizing:border-box;
 display:grid; gap:5px; border-bottom:1px solid #d8cfae; padding:1px 0 7px;
 color:#193f54; font-size:12px; pointer-events:auto;
}
#measurement #solid-actions[hidden], #measurement #solid-actions [hidden],
#measurement[data-collapsed] #solid-actions { display:none !important; }
#measurement[data-solid-submenu] > :not(#measurement-header,#solid-actions) { display:none !important; }
#measurement[data-solid-submenu]:has(.solid-inline:not([hidden])) {
 max-height:min(84%,calc(100% - var(--measurement-bottom,60px) - 14px));
}
#measurement #solid-actions .solid-inline-buttons:has([data-inline=apply]) {
 position:sticky; bottom:-5px; padding:5px 0; z-index:2; background:#fffdf4;
}
/* This panel mirrors the original selection buttons, including the controls
   in "その他の操作". Keep those real controls intact for non-solid contexts. */
#measurement:has(> #solid-actions:not([hidden])) > #selection-commands { display:none !important; }
#measurement #solid-actions .solid-size {
 position:sticky;top:var(--measurement-header-height,34px);z-index:3;
 padding:5px 8px; background:#e0f2f4; color:#0b5365; border-radius:5px;
 line-height:1.45; font-size:12px; font-weight:650; font-variant-numeric:tabular-nums;
}
#solid-actions .solid-shortcuts { display:grid; gap:4px; }
#solid-actions .solid-loop-row { display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:4px; }
#measurement #solid-actions .solid-loop-row button[data-related] { border-color:#e1ba82;background:#fff5e1;color:#75420b; }
#measurement #solid-actions .solid-loop-row button[data-related]:hover { background:#ffe1a8; }
#measurement #solid-actions .solid-size button[data-dimension] {
 display:inline-block; width:auto; padding:1px 3px; min-height:22px; color:#07586a; font:inherit;
 line-height:1.4; white-space:nowrap; border:none; background:#f6fdfd; text-decoration:underline dotted; text-underline-offset:3px;
}
#measurement #solid-actions .solid-size button[data-dimension]:is(:hover,:focus-visible) { color:white;background:#096b80; }
#measurement #solid-actions .solid-size:has(~ .solid-inline:not([hidden])) button[data-dimension] {
 pointer-events:none; text-decoration:none; background:transparent;
}
#section-panel .solid-section-info { background:#eaf6fa; padding:7px 8px; border:1px solid #abd0e1; border-radius:6px; margin-bottom:8px; }
#section-panel .solid-section-info summary { font-size:13px; color:#13516d; font-weight:bold; cursor:pointer; }
#section-panel .solid-section-info svg { display:block; height:112px; width:100%; margin:6px auto; background:white; }
#section-panel .solid-section-info strong,#section-panel .solid-section-info small { display:block; font-size:12px; color:#14445d; }
#section-panel .solid-section-info small { color:#903908; }
#section-panel .solid-section-info button { margin-top:5px; background:#0b7585; color:#fff; }
#solid-actions .solid-feature-buttons { display:flex; flex-wrap:wrap; gap:4px; }
#solid-actions .solid-toggle-row { display:flex; flex-wrap:wrap; gap:4px; }
#solid-actions .solid-layout-edit { display:grid; gap:6px; }
#measurement #solid-actions .solid-toggle-row button { flex:1 0 30%; width:auto; font-size:12px; padding:6px 3px; }
#measurement #solid-actions .solid-toggle-row:has([data-inline=horizontal]) button { flex-basis:46%; }
#measurement #solid-actions .solid-toggle-row button[aria-pressed=true] { background:#08758a; color:white; border-color:#036378; }
#solid-actions .solid-readout { text-align:center; color:#075569; background:#e2f3f8; padding:8px 4px; border-radius:6px; font-size:14px; }
#measurement #solid-actions .solid-feature-buttons button {
 flex:1 0 auto; width:auto; min-height:27px; font-size:11.5px; padding:4px 6px;
}
#measurement #solid-actions .solid-feature-buttons [data-feature=diameter] { flex-basis:100%; }
#measurement #solid-actions [data-feature=copy] { color:#0c624e; background:#e4f5ed; border-color:#91cbb6; }
#measurement #solid-actions [data-feature=remove] { color:#96392e; background:#fff7f4; border-color:#e2bcb4; }
#measurement #solid-actions [data-related] { min-height:25px; padding:3px; font-size:11.5px; color:#175872; }
#measurement #solid-actions .solid-no-match { padding:8px; background:#fff6db; border-radius:5px; line-height:1.55; }
#solid-actions .solid-command-title, #solid-actions .solid-hole-link {
 display:flex; align-items:center; gap:5px;
}
#solid-actions .solid-command-title strong { font-size:12px; white-space:nowrap; }
#solid-actions .solid-command-title span { font-size:11px; color:#526975; }
#solid-actions input[type=search] {
 flex:1; min-width:0; width:100%; height:27px; margin:0; font:inherit;
 padding:3px 7px; border:1px solid #a5bac2; border-radius:5px; color:#16394a; background:#fff;
}
#solid-actions input::placeholder { color:#526975; }
#solid-actions .solid-command-groups,#solid-actions .solid-command-list {
 display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px;
}
#solid-actions .solid-command-list { grid-template-columns:repeat(2,minmax(0,1fr)); }
#measurement #solid-actions button {
 display:flex; gap:4px; align-items:center; justify-content:center;
 padding:5px 4px; min-height:29px; margin:0; min-width:0; width:100%;
 color:#183e51; background:#f4f8fa; border:1px solid #b4cbd4;
 font:inherit; line-height:1.35; overflow-wrap:anywhere; border-radius:5px; text-align:center;
}
#measurement #solid-actions .solid-command-groups button {
 font-weight:600; color:#1a5468; background:#eaf5f8; font-size:11.5px;
}
#solid-actions .solid-command-groups button::after { content:'›'; color:#427688; font-size:14px; line-height:1; }
#measurement #solid-actions button:hover { background:#d3eef6; border-color:#4397b3; }
#measurement #solid-actions :is(button,input):focus-visible { outline:2px solid #005f80; outline-offset:1px; }
#measurement #solid-actions .solid-command-groups button[aria-expanded=true],
#measurement #solid-actions .solid-hole-link button:first-child {
 background:#086b7d; color:#fff; border-color:#055b70; font-weight:600;
}
#measurement #solid-actions .solid-command-groups button[aria-expanded=true]::after { content:'⌄'; color:white; }
#measurement #solid-actions .solid-hole-link button:first-child:hover { background:#065266; }
#measurement #solid-actions .solid-hole-link button:first-child { padding:7px; flex:1; }
#solid-actions .solid-hole-link small { font-size:11px; font-weight:400; }
#measurement #solid-actions .solid-hole-link button+button { width:auto; padding:6px; }
#measurement #solid-actions button[data-detail] { flex-direction:column; gap:2px; align-items:flex-start; padding:6px 8px; text-align:left; }
#solid-actions .solid-command-list :is(strong,span,button[data-detail],button[data-long]) { grid-column:1/-1; }
#solid-actions .solid-command-list strong { padding:5px 2px 0; font-size:11px; color:#315b69; }
#solid-actions .solid-command-list small { color:#486674; font-size:11px; }
#solid-actions .solid-presets,#solid-actions .solid-preset-form {
 grid-column:1/-1;min-width:0;display:grid;gap:5px;overflow-wrap:anywhere;
}
#solid-actions .solid-preset-form { border:1px solid #ddc98c;border-radius:5px;background:#fffaf0;padding:6px; }
#solid-actions .solid-preset-form summary { color:#775000;font-size:12px;font-weight:600;cursor:pointer; }
#solid-actions .solid-preset-form small { display:block;color:#415962;line-height:1.5;margin:6px 0; }
#solid-actions .solid-preset-form [role=status] { font-size:11.5px;color:#09625c; }
#solid-actions .solid-preset-form [data-error] { color:#aa3313; }
#solid-actions .solid-preset-row,#solid-actions .solid-preset-edit { display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px; }
#measurement #solid-actions .solid-preset-edit input { background:white;color:#123949;min-width:0;font:inherit;width:100%;height:30px;border-radius:4px;padding:2px 5px;border:1px solid #9caeb6; }
#measurement #solid-actions button[data-preset-start] { align-items:start;flex-direction:column;white-space:normal;text-align:left;padding:5px 8px; }
#measurement #solid-actions button[data-preset-remove] { color:#923c2e;background:#fff7f3; }
#measurement #solid-actions button[data-preset-save] { background:#066f80;color:white;border-color:#055866;padding:4px 10px; }
#measurement #solid-actions [data-command=delete] { color:#932e2a; }
#measurement #solid-actions button:disabled { background:#f2f2ed; color:#586163; border-color:#c3c9ca; cursor:default; }

#solid-actions .solid-overview,#solid-actions .solid-inline {
 display:grid; grid-template-columns:minmax(0,1fr); gap:5px; overflow-wrap:anywhere; min-width:0;
}
#solid-actions .solid-fast-tools,#solid-actions .solid-recommend {
 display:grid; gap:4px; grid-template-columns:repeat(3,minmax(0,1fr)); align-items:center;
}
#measurement #solid-actions .solid-fast-tools button {
 min-height:25px; padding:3px; background:#fff; font-size:11.5px;
}
#measurement #solid-actions .solid-fast-tools button[aria-expanded=true] {
 background:#0c6579; color:#fff;
}
#measurement #solid-actions .solid-fast-tools button[data-repeat] {
 background:#dfefeb; border-color:#83b9aa; color:#185944; font-weight:600;
}
#solid-actions .solid-recommend strong { padding-left:4px; font-size:11px; color:#66532d; }
#measurement #solid-actions .solid-recommend button {
 font-weight:600; background:#fff8e7; border-color:#decca6; padding:4px 2px; font-size:11.5px;
}
#solid-actions .solid-recommend button[data-pinned]::before { content:'★'; color:#915400; font-size:10px; }
#measurement #solid-actions .solid-recommend button:hover,#measurement #solid-actions .solid-fast-tools button:hover:enabled {
 background:#d9f2f6; color:#174552; border-color:#4491a4;
}
#solid-actions .solid-row,#solid-actions .solid-origin,#solid-actions .solid-inline-head,#solid-actions .solid-inline-buttons {
 display:flex; gap:4px; align-items:stretch; min-width:0;
}
#solid-actions .solid-row[data-wide] { grid-column:1/-1; }
#solid-actions .solid-origin { align-items:center; padding:2px 0; }
#solid-actions .solid-origin strong { flex:none; font-size:11px; }
#measurement #solid-actions button.solid-pin {
 width:25px; min-width:25px; padding:0; color:#705727; background:#fff; border-color:#d5cbb4; font-size:16px;
}
#measurement #solid-actions button.solid-pin[aria-pressed=true] { background:#fff4cd; color:#985700; }
#measurement #solid-actions button.solid-dimensions {
 width:auto; padding:4px 6px; white-space:nowrap; background:#e2f4f2; color:#095964; border-color:#8fc1be; flex:none; font-weight:600;
}
#measurement #solid-actions button:is(.solid-dimensions,.solid-pin):hover { background:#c9edf2; border-color:#4696a6; }
#measurement #solid-actions .solid-hole-link { flex-wrap:wrap; }
#measurement #solid-actions .solid-hole-link button:first-child { min-width:92px; flex-wrap:wrap; }
#measurement #solid-actions .solid-hole-link button:not(:first-child) { font-size:11px; }
#solid-actions .solid-command-hint,#solid-actions .solid-inline-status,#solid-actions .solid-inline p {
 color:#405e6d; font-size:11.5px; line-height:1.5; margin:0; text-align:left; font-weight:400;
}
#solid-actions .solid-command-hint {
 color:#244a60; background:#f0f7fa; border-radius:5px; padding:4px 6px;
 min-height:3.8em; box-sizing:border-box; pointer-events:none;
}
#measurement[data-solid-submenu] .solid-command-hint { position:sticky; bottom:0; }
#measurement[data-solid-submenu] #solid-actions:has(.solid-presets) .solid-command-hint { position:static; }
#solid-actions .solid-inline-status:empty { display:none; }
#measurement #solid-actions .solid-inline { gap:7px; padding-top:2px; color-scheme:light; }
#measurement #solid-actions .solid-inline label span { color:#21475b; font:inherit; line-height:1.4; }
#measurement #solid-actions .solid-inline .solid-batch-toggle span { color:#0b5360; font-weight:600; }
#measurement #solid-actions .solid-inline-head { border-bottom:1px solid #d8e3e8; padding-bottom:5px; align-items:center; gap:10px; }
#measurement #solid-actions .solid-inline-head button { width:58px; flex:none; }
#measurement #solid-actions .solid-inline-head strong { font-size:13px; }
#measurement #solid-actions .solid-inline label {
 color:#204759; display:flex; width:auto; gap:6px; margin:0; align-items:center; font:inherit; text-align:left; background:transparent; padding:1px 2px;
}
#measurement #solid-actions .solid-inline .solid-field {
 display:grid; grid-template-columns:minmax(74px,1fr) minmax(70px,1.2fr) 24px; gap:5px;
}
#measurement #solid-actions .solid-inline :is(input[type=number],select) {
 font:inherit; font-size:13px; height:30px; min-width:0; width:100%; padding:3px 5px; background:#fff; border:1px solid #92b2c2;
 border-radius:5px; color:#123b4c; margin:0;
}
#measurement #solid-actions .solid-inline :is(input,select):focus-visible { outline:2px solid #006383; outline-offset:1px; }
#measurement #solid-actions .solid-inline input[type=checkbox] { width:16px; height:16px; margin:1px; accent-color:#05758a; flex-shrink:0; }
#measurement #solid-actions .solid-inline .solid-batch-toggle { padding:7px; font-weight:600; background:#d9efee; border-radius:5px; }
#measurement #solid-actions .solid-batch-list { max-height:118px; overflow:auto; background:#fff; border:1px solid #b7cbd4; border-radius:5px; }
#measurement #solid-actions .solid-batch-list label { font-size:11.5px; padding:4px 5px; }
#measurement #solid-actions .solid-batch-list label:hover { background:#fff2d5; }
#measurement #solid-actions .solid-inline-status[data-error] { color:#a3321f; }
#measurement #solid-actions .face-mirror-presets { display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px; }
#measurement #solid-actions .face-mirror-presets button {
 width:100%;min-width:0;min-height:29px;padding:3px 1px;justify-content:center;white-space:nowrap;
}
#measurement #solid-actions .face-mirror-presets button[aria-pressed=true] {
 color:#075362;background:#cdf3f5;border-color:#188597;font-weight:700;
}
#measurement #solid-actions #face-mirror-gap { font-size:15px;font-variant-numeric:tabular-nums; }
#measurement #solid-actions #face-mirror-gap[aria-invalid=true] { border-color:#b23b18; }
#measurement #solid-actions [data-inline=fit-mirror] { width:100%;justify-content:center; }
#measurement #solid-actions .solid-inline button:is([data-inline=apply],[data-inline=start]):enabled {
 color:#fff; background:#076b7e; font-weight:bold; border-color:#056072; min-height:33px;
}
#measurement #solid-actions .solid-inline button[data-inline=remove] { color:#9a381f; }
#measurement #solid-actions .solid-inline button[data-inline=repeat] { flex:1.6 0 auto; width:56%; }
#measurement #solid-actions [data-inline=compare] {
 color:#134f6a; background:#e6f4fa; border-color:#79adbd; user-select:none; touch-action:none;
}
#measurement #solid-actions [data-inline=compare][aria-pressed=true] { background:#174c65; color:white; }
#measurement #solid-actions .solid-inline .solid-distance { grid-template-columns:1.35fr 1fr 24px; }
.solid-hole-handles { position:absolute; width:0; height:0; z-index:26; pointer-events:none; }
.solid-hole-handles:has([data-dragging]) .solid-hole-arm:not(:has([data-dragging])) { visibility:hidden; }
.solid-hole-handles:has([data-dragging]) ~ .solid-dim-layer { opacity:.24; }
.solid-map-picks,.solid-dim-layer { position:absolute; inset:0; z-index:7; overflow:hidden; pointer-events:none; color-scheme:light; }
.solid-dim-layer svg { width:100%; height:100%; overflow:visible; }
.solid-dim-layer path { stroke:#006a90; fill:none; stroke-width:1.6px; filter:drop-shadow(0 0 1px white); }
.solid-dim-layer path[data-line=center] { stroke:#9c4208; }
.solid-dim-value {
 position:absolute; display:flex; align-items:center; gap:2px; padding:2px 4px; border:1px solid #177198;
 background:#f6fdff; border-radius:5px; transform:translate(-50%,-50%); pointer-events:auto;
 font:bold 11px system-ui; box-shadow:0 2px 6px #12374d29; color:#005777; white-space:nowrap;
}
.solid-dim-value:has([data-dimension-line=center]) { color:#863300; border-color:#a84d00; background:#fff7e9; }
.solid-dim-value:focus-within { z-index:2; outline:2px solid #10afcc; }
.face-mirror-dimension path { stroke:#9b3900;stroke-width:2px;filter:drop-shadow(0 0 1px white) drop-shadow(0 0 1px white); }
.face-mirror-dimension .solid-dim-value { pointer-events:none;font-size:13px;color:#813400;background:#fff9ed;border-color:#b6500a;padding:4px 8px; }
#canvas-host .solid-dim-value input[type=number] {
 box-sizing:border-box; padding:1px; width:54px; min-width:0; height:22px; text-align:center; font:bold 12px system-ui;
 background:transparent; color:inherit; border:none; outline:none; appearance:textfield;
}
.solid-dim-value input::-webkit-inner-spin-button { appearance:none; }
#measurement #solid-actions .solid-field.solid-centres { grid-template-columns:auto minmax(0,1fr); }
.solid-map-picks[hidden],.solid-dim-layer[hidden],.solid-dim-layer [hidden] { display:none!important; }
#canvas-host .solid-map-picks button {
 position:absolute; transform:translate(-50%,-50%); background:#fff; color:#07536a; border:2px solid #17617d;
 border-radius:18px; padding:1px 5px; min-width:27px; min-height:27px; width:auto; pointer-events:auto;
 box-shadow:0 2px 5px #102a4240; font:bold 12px system-ui; cursor:pointer;
}
#canvas-host .solid-map-picks button[aria-pressed=true] { background:#067588; border-color:#fff; color:#fff; }
#canvas-host .solid-map-picks button:is(:hover,[data-highlight],:focus-visible) { outline:3px solid #fd9f25; }
#measurement #solid-actions .solid-batch-list label[data-highlight] { background:#ffefbc; }
.solid-hole-handles[hidden],.solid-hole-arm[hidden] { display:none !important; }
.solid-hole-handles .solid-hole-centre {
 position:absolute;left:0;top:0;width:23px;min-height:0;height:23px;padding:0;border-radius:50%;border:2px solid white;
 background:#076453;color:white;box-shadow:0 0 0 1px #0d423b;transform:translate(-50%,-50%);z-index:2;
 display:grid;place-items:center;font:600 14px/1 system-ui,sans-serif;touch-action:none;cursor:move;pointer-events:auto;
}
.solid-hole-handles .solid-hole-centre:hover,.solid-hole-handles .solid-hole-centre:focus-visible { outline:2px solid #078972; }
.solid-hole-arm {
 --axis:#006c96; color:var(--axis); position:absolute; transform-origin:0 50%; top:-1.5px;
 height:3px; width:63px; background:var(--axis); box-shadow:0 0 0 1px white;
}
.solid-hole-arm[data-axis=V] { --axis:#8a490c; }
.solid-hole-arm button[data-move-axis] {
 display:flex; align-items:center; justify-content:center; gap:3px; pointer-events:auto;
 position:absolute; top:50%; left:58px; transform:translate(-50%,-50%); height:32px; width:49px;
 padding:0 4px; background:var(--axis); color:white; border:2px solid white; border-radius:8px;
 box-shadow:0 2px 5px #142f4580; cursor:grab; touch-action:none; user-select:none;
 font:600 13px/1 system-ui,sans-serif;
}
.solid-hole-arm button b { font-size:18px; }
.solid-hole-arm button[data-dragging] { cursor:grabbing; filter:brightness(1.2); }
.solid-hole-arm button:hover,.solid-hole-arm button:focus-visible { outline:2px solid var(--axis); }
.solid-action-guide,.solid-preview-caption {
 position:absolute; z-index:29; left:50%; transform:translateX(-50%); width:max-content; max-width:calc(100% - 32px); overflow-wrap:anywhere;
 box-sizing:border-box; display:flex; gap:10px; align-items:center; padding:9px 12px; border-radius:8px;
 background:#123e50; color:white; box-shadow:0 2px 9px #092d3b38; font-size:12px; line-height:1.5;
}
.solid-preview-caption { bottom:61px; pointer-events:none; padding:5px 10px; font-size:11.5px; }
.solid-action-guide { top:54px; pointer-events:auto; }
.solid-action-guide strong { color:#b1f1fa; font-size:13px; }
.solid-action-guide[data-error] [role=status] { color:#ffdbad; }
.solid-grid-marker {
 position:absolute; z-index:21; transform:translate(-50%,-50%); pointer-events:none;
 color:#ff8b00; font:bold 24px/1 Arial,sans-serif;
 text-shadow:0 1px 1px white,0 -1px 1px white,1px 0 1px white,-1px 0 1px white;
}
.solid-grid-marker[data-kind=blocked] { color:#d12536; }
.solid-grid-marker[data-kind=free] { color:#057c99; font-size:16px; }
.solid-grid-marker[hidden] { display:none !important; }
#canvas-host[data-solid-mode=hole] .solid-preview-caption { bottom:auto; top:120px; }
.solid-action-guide button { border:1px solid #98ccd2; background:#f0fbff; color:#194858; font:inherit; padding:5px 8px; white-space:nowrap; cursor:pointer; border-radius:5px; }
#solid-actions .solid-impact { border:1px solid #c7dee4;border-radius:5px;background:#f5fafc;padding:6px; }
#solid-actions .solid-impact summary { cursor:pointer;color:#19566c;font-size:12px;font-weight:bold; }
#solid-actions .solid-impact p { margin:5px 0;font-size:11.5px; }
#solid-actions .solid-impact-list { display:grid;gap:4px;max-height:160px;overflow:auto; }
#measurement #solid-actions .solid-impact-list button[data-impact] { border-left:4px solid #0889ae;justify-content:start;text-align:left;white-space:normal;overflow-wrap:anywhere;flex-wrap:wrap; }
#measurement #solid-actions .solid-impact-list button[data-impact=direct] { border-left-color:#ee8e13;background:#fff5e3; }
#solid-actions .solid-impact-list small { display:block;color:#466274;font-size:11px; }
.solid-action-guide:has(.solid-pattern-bar:not([hidden])) { display:grid; grid-template-columns:1fr auto auto; gap:4px 6px; padding:7px 10px; }
.solid-action-guide:has(.solid-pattern-bar:not([hidden])) > div:first-child { min-width:0; }
.solid-action-guide [data-copy-undo] { color:#fff; background:#225567; }
.solid-pattern-bar { grid-column:1/-1; display:flex; align-items:center; gap:12px; border-top:1px solid #8cdae83d; padding-top:5px; }
.solid-pattern-bar label { display:flex;align-items:center;gap:5px;cursor:pointer;font-size:12px;white-space:nowrap;width:auto;margin:0;padding:0;color:#ebfbff; }
.solid-pattern-bar input { width:15px;height:15px;margin:0;accent-color:#1ebcce; }
.solid-pattern-bar select { color:#153c4c;background:white;min-width:105px;font:inherit;padding:3px 6px;border:1px solid #9ec6d2;border-radius:5px; }
.solid-pattern-panel { position:absolute; left:10px; top:103px; width:min(198px,calc(100% - 20px)); max-height:calc(100% - 162px); overflow:auto; z-index:30; box-sizing:border-box;
 background:#fcfeff; color:#173e51; padding:10px; font-size:12px; line-height:1.55; border:1px solid #a4bfce; border-radius:9px; box-shadow:0 4px 14px #08203124; }
.solid-pattern-panel .layout-title { display:flex;justify-content:space-between;align-items:center;gap:2px;font-size:13px; }
.solid-pattern-panel p { color:#456473; margin:7px 0; }
.solid-pattern-panel label { display:grid;grid-template-columns:1fr 73px 23px;gap:4px;align-items:center;margin:4px 0;color:#17465b;font:inherit;width:auto;padding:0; }
.solid-pattern-panel input,.solid-pattern-panel button { min-width:0;font:inherit;border:1px solid #a4bfce;border-radius:5px;padding:4px;color:#183b4b;background:white; }
.solid-pattern-panel button { font-size:11px;cursor:pointer;background:#e8f4f7; }
.solid-pattern-panel [role=status] { padding:7px 0; color:#076c68; font-weight:650; }
.solid-pattern-panel [data-error] { color:#ad2e26; }
.solid-pattern-panel [data-layout-apply] { width:100%;padding:7px;color:white;background:#047382;font-weight:bold;font-size:13px;border:none; }
.solid-pattern-panel button:disabled { opacity:.5;cursor:default; }
.solid-pattern-panel [hidden],.solid-pattern-bar [hidden],.solid-pattern-panel[hidden],.solid-pattern-bar[hidden] { display:none!important; }
#canvas-host[data-solid-mode=hole]:has(.solid-pattern-bar:not([hidden])) .solid-preview-caption { top:var(--solid-readout,155px); }
@media(max-width:1050px),(max-height:760px){
 #canvas-host[data-solid-mode=hole]:has(.solid-pattern-bar:not([hidden])) .solid-preview-caption { top:auto;bottom:70px; }
 .solid-pattern-panel { top:153px;max-height:calc(100% - 190px); }
}
.solid-action-guide[hidden],.solid-action-guide button[hidden],.solid-preview-caption[hidden] { display:none !important; }
@media (max-width:780px) {
 .solid-action-guide { flex-wrap:wrap; top:10px; }
 #canvas-host[data-solid-mode=hole] .solid-action-guide { top:66px; }
 #canvas-host[data-solid-mode=hole] .solid-preview-caption { top:auto; bottom:65px; }
}
/* Keep the native opening editor, but summarize the body and measurement once. */
#measurement:has(> #solid-actions:not([hidden])) :is(#measurement-face-body,#measurement-title,#measurement-angle,#selected-surface-type),
#measurement:has(> #solid-actions:not([hidden])) > #measurement-length:empty,
#measurement:has(> #solid-actions:not([hidden])) > #measurement-length:not(:has(*)) { display:none!important; }
#measurement:has(> #solid-actions:not([hidden])) > #measurement-length:has(*) { font-size:0; }
#measurement > #measurement-length > .measurement-face-detail { font-size:12px; }
#measurement #solid-actions .solid-owner {
 display:inline-block; max-width:46%; vertical-align:bottom; overflow:hidden; white-space:nowrap; text-overflow:ellipsis;
 margin-right:7px; padding-right:7px; border-right:1px solid #99c7d1; color:#19405a;
}
#measurement-header :is(.solid-scale,.solid-organize-open) { display:none; }
#measurement:not([data-collapsed]):has(> #solid-actions:not([hidden])) #measurement-header .solid-scale,
#measurement:not([data-collapsed]):has(> #solid-actions:not([hidden]) .solid-overview:not([hidden])) #measurement-header .solid-organize-open:not([hidden]) {
 display:inline-flex; width:auto; flex:none; min-width:0; min-height:25px; height:25px; padding:2px 5px;
 font:inherit; color:#12546b; background:#f5fbfd; border:1px solid #a1c2cd; border-radius:5px; cursor:pointer; color-scheme:light;
}
#measurement #solid-actions .solid-command-icon {
 display:inline-grid; place-items:center; flex:0 0 16px; height:16px; width:16px;
 font:500 16px/1 system-ui,sans-serif; pointer-events:none; color:inherit;
}
#measurement #solid-actions .solid-command-icon::before { content:attr(data-glyph); }
#measurement #solid-actions .solid-command-icon:not([data-glyph])::before { content:none; }
#measurement #solid-actions .solid-command-icon svg { width:16px; height:16px; margin:0; }
#measurement #solid-actions button[data-detail] { position:relative; padding-left:25px; }
#measurement #solid-actions button[data-detail] .solid-command-icon { position:absolute; top:5px; left:5px; }
/* Reveal the pin without making the label shift under the pointer. Keyboard
   focus also reveals the star. It stays visible on touch-only devices. */
@media (hover:hover) and (pointer:fine) {
 #measurement #solid-actions .solid-row:has(.solid-pin[aria-pressed=false]) { position:relative; gap:0; }
 #measurement #solid-actions .solid-row > button:first-child:has(+ .solid-pin[aria-pressed=false]) {
  border:1px solid #b4cbd4; border-radius:5px; padding-right:19px;
 }
 #measurement #solid-actions .solid-row > button.solid-pin[aria-pressed=false] {
  position:absolute; right:1px; top:1px; bottom:1px; min-height:0; min-width:18px; width:18px; height:auto;
  border-width:0 0 0 1px; border-radius:0 4px 4px 0; font-size:14px; opacity:0;
 }
 #measurement #solid-actions .solid-row:is(:hover,:focus-within) > button.solid-pin[aria-pressed=false] { opacity:1; }
}
#measurement #solid-actions .solid-next { display:flex; gap:4px; align-items:center; flex-wrap:wrap; }
#measurement #solid-actions .solid-next strong { color:#176550; padding:2px 5px; }
#measurement #solid-actions .solid-next button:not(.solid-pin),
#measurement #solid-actions button[data-search-target] {
 width:auto; flex:1 1 auto; color:#155740; background:#e1f5e9; border-color:#99c7b1; font-weight:600;
}
#measurement #solid-actions .solid-next button:hover,#measurement #solid-actions button[data-search-target]:hover { background:#c9eada; }
#measurement #solid-actions button[data-search-target] { grid-column:1/-1; }
#measurement #solid-actions .solid-other-items[popover] {
 position:fixed; inset:auto; margin:0; box-sizing:border-box; padding:0 8px 9px; overflow:auto; overscroll-behavior:contain;
 color:#17394f; background:#fffef8; border:1px solid #93b6c1; border-radius:8px;
 box-shadow:0 6px 20px #182f4224; align-content:flex-start;
}
#measurement #solid-actions .solid-edge-options { flex:1 0 100%; min-width:0; color:#294e62; font-size:11.5px; }
#measurement #solid-actions .solid-edge-options :is(.interior-edge-actions,#select-exterior-vertical-edges,#interior-edge-selection-status:empty) { display:none!important; }
#measurement #solid-actions .solid-edge-options select { min-width:0; color:#18445b; background:white; border:1px solid #b4cbd4; }
#measurement #solid-actions .solid-other-head { display:none; }
#measurement #solid-actions [popover] .solid-other-head {
 display:flex; position:sticky; top:0; z-index:2; flex:1 0 100%; align-items:center; justify-content:space-between;
 padding:6px 0; background:#fffef8; border-bottom:1px solid #c9d8dc;
}
#measurement #solid-actions .solid-other-head button { min-height:24px; width:auto; padding:2px 8px; }
#measurement #solid-actions button.solid-other-toggle[data-side=right]::after { transform:rotate(-45deg); }
#measurement #solid-actions button.solid-other-toggle[data-side=left]::after { transform:rotate(135deg); }
#measurement #solid-actions[data-organizing] > .solid-size { display:none; }
#measurement:has(> #solid-actions[data-organizing]) #measurement-header .solid-organize-open { display:none; }
#measurement #solid-actions .solid-organize { display:grid; gap:6px; min-width:0; }
#measurement #solid-actions :is(.solid-organize-head,.solid-organize-controls) {
 display:flex; flex-wrap:wrap; align-items:center; gap:4px; position:sticky; z-index:2; padding:4px 0; background:#fffef6;
}
#measurement #solid-actions .solid-organize-head { top:var(--measurement-header-height,34px); }
#measurement #solid-actions .solid-organize-controls { bottom:-5px; border-top:1px solid #b5d1d6; }
#measurement #solid-actions .solid-organize-controls span { flex:1 0 100%; color:#07586b; font-weight:600; }
#measurement #solid-actions .solid-organize button { width:auto; flex:1 1 auto; padding:4px 6px; }
#measurement #solid-actions .solid-organize-head button:last-child,
#measurement #solid-actions .solid-organize button[aria-pressed=true] { background:#086b7d; color:white; border-color:#055b70; }
#measurement #solid-actions .solid-organize-tip { color:#496674; font-size:11.5px; line-height:1.5; }
#measurement #solid-actions .solid-arrange-group {
 display:flex; flex-wrap:wrap; gap:5px; margin-bottom:6px; padding:6px; min-height:50px; background:#edf7fa; border:1px dashed #a3c4cf; border-radius:6px;
}
#measurement #solid-actions .solid-arrange-group strong { flex:1 0 100%; }
#measurement #solid-actions .solid-arrange-group[data-zone=other] { background:#f4f3ee; }
#measurement #solid-actions button[data-arrange] { cursor:grab; scroll-margin-block:85px 70px; }
#measurement #solid-actions button[data-arrange]::before { content:"⠿"; opacity:.72; }
#measurement #solid-actions [data-drop=before] { box-shadow:-4px 0 #ef872a; }
#measurement #solid-actions [data-drop=after] { box-shadow:4px 0 #ef872a; }
#measurement #solid-actions [data-drop=end] { outline:2px solid #ef872a; }
`;
