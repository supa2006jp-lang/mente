export const exerciseStyle=String.raw`
.og-tutorial .ow-choices{background:#e7efef;padding:4px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;border-radius:12px;margin:20px 0 12px}
.og-tutorial .ow-choices button{border:1px solid transparent;background:transparent;color:#415e67;white-space:nowrap;padding:8px 5px}
.og-tutorial .ow-choices button[aria-pressed=true]{color:#fff;background:#096f63;border-color:#096f63;box-shadow:0 1px 4px #22464425}
.og-tutorial .ow-choices+.ot-cards{margin-top:13px}
.og-tutorial .ot-penguin .ot-art,.og-tutorial .ot-grip .ot-art{background:#e4f1fa}
.og-tutorial .ot-tail .ot-art,.og-tutorial .ot-cat .ot-art{background:#ffefdb}
.og-tutorial .ow-kicker,.og-tutorial .ow-report>b,.og-tutorial .ow-done,.og-tutorial .ow-help,.og-tutorial .ow-range span,.og-tutorial .ow-size,.og-tutorial .ow-fields label:not(.ow-range){display:flex;align-items:center;gap:10px;justify-content:space-between}
.og-tutorial .ow-kicker b{font-size:13px;color:var(--sea)}
.og-tutorial .ow-help button,.og-tutorial .ow-kicker button{font-size:12px;min-height:30px;padding:5px 9px}
.og-tutorial [class=ow-kicker]+h2{margin:8px 0 12px}
.og-tutorial .ow-report{background:#f1f6f8;color:#264c5c;font-size:13px;display:grid;gap:8px;padding:14px 16px;border-radius:12px}
.og-tutorial .ow-report[data-cleared=true]{background:#e4f6ed}
.og-tutorial .ow-report>div{display:flex;gap:8px;line-height:1.45;align-items:baseline;font-weight:600}
.og-tutorial .ow-report i{font:700 13px system-ui;width:15px;color:#657b86}
.og-tutorial .ow-report [data-good=true],.og-tutorial .ow-report [data-good=true] i{color:#096a58}
.og-tutorial .ow-report small{font-size:12px;font-weight:400;color:#4e6875;display:block}
.og-tutorial .ow-fields{display:grid;gap:11px;margin:20px auto 15px}
.og-tutorial .ow-fields label{font-size:14px;font-weight:600}
.og-tutorial .ow-fields button:disabled{background:var(--pale);color:#316e63;opacity:.86}
.og-tutorial .ow-fields select{width:61%;font-size:14px}
.og-tutorial .ow-size label{flex:1}
.og-tutorial .ow-size input{width:110px}
.og-tutorial .ow-range input{margin:3px 0 0;width:100%;accent-color:var(--sea);display:block}
.og-tutorial .ow-range output{font-weight:700;color:var(--sea);font-size:13px}
.og-tutorial .ow-error,.og-tutorial .ow-hint{padding:10px 12px;margin-top:10px;border-radius:8px;background:#eef2fd;color:#2b4c78;font-size:13px}
.og-tutorial .ow-error{background:#fff0e3;color:#884214}
.og-tutorial .ow-done{margin:13px 0 0;gap:7px}
.og-tutorial .ow-done button{flex:auto;padding:9px 6px;font-size:13px}
.og-tutorial .ow-pad,.og-tutorial .ow-empty{position:absolute;inset:12px;display:grid;place-items:center;color:var(--gray)}
.og-tutorial .ow-pad svg{width:100%;height:100%;cursor:crosshair;touch-action:none;user-select:none}
.og-tutorial .ow-pad rect{fill:#f8fcfcf5;stroke:#93b9b8;stroke-width:2}
.og-tutorial .ow-pad path{fill:none;stroke:#aecdc8;stroke-width:6;stroke-dasharray:8 9;stroke-linecap:round}
.og-tutorial .ow-pad text{font-size:20px;fill:#427974}
.og-tutorial .ow-pad polyline{stroke:#057d6d;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}
.og-tutorial .ow-empty span{border:1px dashed #84ada9;padding:24px 32px;border-radius:12px;background:#ffffffc9}
.og-tutorial[data-workshop] .ot-loading{z-index:3}
.og-tutorial[data-workshop] .ot-marks i{background:#f99f1826;box-shadow:0 0 0 2px #b8590c}
.og-tutorial[data-workshop] .ot-marks i::after{display:none}
.og-tutorial[data-workshop] .ot-legend{font-size:12px}
.og-tutorial[data-workshop] .ot-tools button{white-space:nowrap}
.og-tutorial[data-workshop] .ot-tools button[data-tutor=undo],.og-tutorial[data-workshop] .ot-tools button[data-tutor=redo]{min-height:30px}
@media(max-width:680px){
 .og-tutorial .ow-choices{margin:11px 0 10px;padding:3px;gap:1px}
 .og-tutorial .ow-choices button{font-size:clamp(10px,3.15vw,13px);padding:4px 1px;min-height:35px}
 .og-tutorial .ow-report{padding:10px 13px;gap:6px}
 .og-tutorial .ow-report small{display:inline;margin-left:6px}
 .og-tutorial .ow-kicker+h2{font-size:18px;margin:7px 0 10px}
 .og-tutorial .ow-fields{margin:13px 0;gap:8px}
 .og-tutorial[data-workshop] .ot-tools{padding:7px 8px 0;gap:4px;justify-content:center}
 .og-tutorial[data-workshop] .ot-tools button{min-height:28px;font-size:11px;padding:4px 7px}
 .og-tutorial[data-workshop] .ot-undo button{flex:auto}
 .og-tutorial[data-workshop] .ot-legend{font-size:11px;padding:3px 8px 8px}
 .og-tutorial .ow-empty span{padding:14px 16px;font-size:12px}
}
`;
