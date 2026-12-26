export const selectionToolStyle=`
#selection-assist-panel{width:min(356px,calc(100vw - 16px));padding:12px 14px;overscroll-behavior:contain;scrollbar-width:thin}
#selection-assist-panel [hidden],#selection-session[hidden],#selection-session [hidden]{display:none!important}
#selection-assist-panel #selection-tools-help{font-size:12px;color:#056780;border:0;background:none;text-decoration:underline;text-underline-offset:3px;padding:2px 4px;margin-left:auto}
#selection-assist-panel #selection-tools-help:hover{background:#e1f5f9}
#selection-assist-panel #selection-scope-help{font-size:12px;text-decoration:underline;text-underline-offset:2px;background:none;border:none;color:#06677d;padding:6px 0 0}
#selection-assist-panel summary{cursor:pointer;min-height:32px;line-height:32px;font-size:13px;font-weight:650;color:#16425b}
#selection-assist-panel details{border:0;border-radius:0;background:none;padding:0;margin:0;border-top:1px solid #d4e2e9}
#selection-assist-panel details[open]{padding-bottom:9px}
#selection-assist-panel input:not([type=checkbox]){min-width:0;flex:1;width:90px;margin:0;border:1px solid #abc9d6;border-radius:5px;background:white;color:#103b52;font:inherit;padding:6px}
#selection-assist-panel input[type=checkbox]{width:15px;height:15px;flex:none;margin:0;accent-color:#047c91}
#selection-assist-panel .pick-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0}
#selection-assist-panel .pick-row button{flex:1 0 auto;font-size:13px}
#selection-assist-panel .pick-row label,#selection-assist-panel .pick-check{justify-content:flex-start;font-size:13px;min-height:27px}
#selection-assist-panel .pick-row small{font-size:12px;color:#416574}
#selection-assist-panel .pick-main{margin:0 0 9px}
#selection-assist-panel .pick-main button{min-height:35px;background:#e1f5f9;color:#075469;border-color:#95c7d2;font-weight:650}
#selection-assist-panel .pick-main button:hover{background:#ccebf3}
#selection-assist-panel select{min-width:90px;width:auto;max-width:62%;font-size:13px}
#selection-assist-panel .pick-list {max-height:182px;overflow:auto;scrollbar-width:thin}
#selection-assist-panel .pick-list .pick-row{flex-wrap:nowrap}
#selection-assist-panel .pick-list button:first-child{width:0;flex:1 1 auto;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#selection-assist-panel .pick-list button:last-child{flex:0 0 auto}
#selection-assist-panel [data-message]{padding:6px 8px;border-radius:5px;background:#e3f3f8;color:#174e66;margin:5px 0;font-size:13px}
#selection-assist-panel [data-message][data-error]{background:#fff0e2;color:#853309}
#selection-assist-panel [data-summary]{color:#006b80}
#selection-assist-panel .pick-legend{margin-top:8px;padding-top:8px}
#selection-assist-panel .pick-legend+p{margin-bottom:4px}
#selection-assist-panel button.pick-action{margin-top:4px;min-height:32px;font-size:13px}
#selection-assist-panel .pick-quick{margin:7px 0 9px}
#selection-assist-panel .pick-more{display:grid;gap:5px;grid-template-columns:repeat(2,minmax(0,1fr))}
#selection-assist-panel .pick-more button{font-size:13px;white-space:normal;min-height:32px;padding:5px}
#selection-assist-panel #selection-match{width:100%}
#selection-assist-panel #selection-more p,#selection-assist-panel [data-repair] p{margin:8px 0 5px;color:#375c70;line-height:1.55}
#selection-assist-panel [data-scope-pick]{font-size:13px;min-height:32px;white-space:normal}
#selection-assist-panel [data-scope-pick=same],#selection-assist-panel [data-scope-pick=pattern]{grid-column:1 / -1;width:100%}
#selection-assist-panel #selection-step{max-width:65px;text-align:right}
#selection-assist-panel [data-repair]{padding:3px 8px 8px;background:#eff7fb;border:1px solid #a7cbd9;border-radius:6px;margin:6px 0}
#selection-assist-panel [data-repair] label{font-size:12px;display:block;line-height:1.5;margin:4px 0 8px}
#selection-assist-panel [data-repair] :is(button,select){width:100%;font-size:13px;max-width:100%;margin:3px 0 0}
#selection-assist-panel [data-repair-confirm]:not(:disabled){background:#096c80;color:white}
#selection-assist-panel [data-related-pick]{color:#006270;border-color:#83bbc9}
#selection-assist-panel [data-same-options] .pick-row{justify-content:space-between;gap:2px}
#selection-assist-open[data-mirroring]{background:#116878;color:white}
#canvas-host[data-batch-preview] ~ #edge-overlay{opacity:.2}
#canvas-host[data-collect-mode] ~ :is(#measurement,#center-markers,.face-extrude-shortcut,.face-extrude-companion),
#canvas-host[data-collect-mode] :is(.face-extrude-shortcut,.face-extrude-companion,#selection-assist-state),
#canvas-host[data-batch-preview] ~ #measurement{visibility:hidden!important;pointer-events:none!important}
#selection-session{position:absolute;z-index:76;pointer-events:auto;left:50%;transform:translateX(-50%);top:56px;
 background:#103449f7;color:white;box-sizing:border-box;max-width:calc(100% - 18px);width:max-content;
 padding:8px 11px;box-shadow:0 3px 14px #001f373b;border-radius:9px;line-height:1.45;text-align:center;cursor:default}
#selection-scope-badge{position:absolute;bottom:16px;left:12px;z-index:74;max-width:calc(100% - 24px);background:#e2f8f7;border:1px solid #318a93;color:#064553;padding:6px 10px;border-radius:7px;cursor:pointer;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;font-size:13px;font-weight:650;box-shadow:0 2px 8px #07324518}
#selection-scope-badge:hover{background:#bff4f0}
#selection-scope-badge[hidden],#canvas-host[data-collect-mode] #selection-scope-badge{display:none}
#selection-thin-marks{position:absolute;inset:0;z-index:50;pointer-events:none;overflow:hidden}
#selection-thin-marks svg{position:absolute;inset:0;pointer-events:none}
#selection-thin-marks path{stroke:#01516d;stroke-width:1.4px;fill:none;filter:drop-shadow(0 0 1px white)}
#selection-thin-marks button{position:absolute;box-sizing:border-box;transform:translate(-50%,-50%);pointer-events:auto;width:26px;height:26px;line-height:22px;min-width:0;min-height:0;padding:0;border-radius:50%;border:2px solid white;background:#006483;color:white;font-size:13px;font-weight:700;box-shadow:0 1px 4px #003c5666;cursor:pointer}
#selection-thin-marks button:is(:hover,:focus-visible){background:#ffdc60;color:#19364c;outline:2px solid #124863}
#selection-session [data-range-ops]{margin-top:6px}
#selection-session [data-op=erase][aria-pressed=true]{color:#912c08;background:#ffe3d7}
#selection-session div{display:flex;justify-content:center;align-items:center;gap:5px;flex-wrap:wrap}
#selection-session strong,#selection-session output{font-size:13px;color:white}
#selection-session output{margin-right:4px;min-width:30px;font-weight:700;color:#90ecf8}
#selection-session small{color:#cee9f2;display:block;font-size:12px;margin:5px 0 0}
#selection-session button{background:#1b455a;border-radius:5px;border:1px solid #577d8c;color:#fff;min-height:28px;padding:3px 9px;cursor:pointer;font:inherit;font-size:13px}
#selection-session button:disabled{opacity:.52}
#selection-session [aria-pressed=true],#selection-session [data-end]{background:#b7f1f6;color:#003c4c;border-color:#b7f1f6;font-weight:bold}
#selection-session [data-erase][aria-pressed=true]{background:#ffd8c9;color:#8e2505;border-color:#ffcdb8}
#selection-session button:not(:disabled):hover{border-color:white;box-shadow:0 0 0 1px #fff}
`;
