export const tutorialStyle=String.raw`
.og-tutorial{--sea:#0a7164;--line:#d5e2e3;--ink:#153848;--pale:#e8f6f0;--gray:#4b6874;--warm:#a45513;color-scheme:light;font:14px/1.65 system-ui,"Meiryo",sans-serif;color:var(--ink);text-align:left;padding:0;margin:auto;background:white;border:1px solid #cfdce0;border-radius:19px;box-shadow:0 26px 100px #0c263d45;overflow:hidden;width:min(92vw,970px);height:fit-content;max-width:98vw;max-height:96dvh}
.og-tutorial[open]{display:flex;flex-direction:column}
.og-tutorial::backdrop{background:#1126379c}
.og-tutorial *{box-sizing:border-box;letter-spacing:normal;min-width:0}
.og-tutorial [hidden]{display:none!important}
.og-tutorial :is(h2,h3,p){margin:0}
.og-tutorial :is(a,button,input,select){font:inherit;color:inherit}
.og-tutorial button,.og-tutorial select,.og-tutorial input[type=number]{min-height:39px;font-size:14px;line-height:1.4;font-weight:600;appearance:auto;border:1px solid #c5d5db;background:white;border-radius:9px;padding:8px 13px}
.og-tutorial button{display:inline-flex;justify-content:center;align-items:center;gap:6px;white-space:normal;cursor:pointer;transition:background .14s ease,border-color .14s ease}
.og-tutorial button:disabled{cursor:default;opacity:.46}
.og-tutorial button:not(:disabled):hover{background:#eef8f4;border-color:#579287;color:#084f46}
.og-tutorial :is(input,button,select):focus-visible{outline:3px solid #2081b1;outline-offset:2px}
.og-tutorial h2:focus{outline:none}
.og-tutorial :is(header,footer){height:auto;background:white;color:var(--ink);position:static;flex:none}
.og-tutorial label{display:block;color:var(--ink);margin:0}
.og-tutorial header{padding:11px 22px;display:flex;gap:16px;align-items:center;flex:none;border-bottom:1px solid var(--line)}
.og-tutorial header strong{font-size:15px}
.og-tutorial header strong span{font-size:13px;color:var(--gray);font-weight:500}
.og-tutorial header [data-tutor=close]{margin-left:auto;font:22px/1 system-ui;min-width:36px;min-height:36px;padding:4px;background:#f1f6f7;border-color:transparent}
.og-tutorial header [data-tutor=menu]{font-size:13px;min-height:34px;padding:6px 11px}
.og-tutorial .ot-home{background:#f8fbfa;overflow:auto;padding:clamp(16px,3.4vw,42px)}
.og-tutorial .ot-welcome,.og-tutorial .ot-heading{display:flex;align-items:center;justify-content:space-between;gap:10px}
.og-tutorial .ot-tag,.og-tutorial .ot-count,.og-tutorial .ot-card small{font-weight:700;color:var(--sea);display:inline-flex;align-items:center;gap:6px;font-size:13px}

.og-tutorial .ot-count{padding:7px 14px;background:#e3f1eb;border-radius:22px;white-space:nowrap}
.og-tutorial .ot-welcome h2{font-size:clamp(21px,2.6vw,30px);line-height:1.4;margin-bottom:6px}
.og-tutorial p{color:var(--gray)}
.og-tutorial .ot-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:28px 0 17px}
.og-tutorial .ot-card{display:flex;flex-direction:column;background:white;border:1px solid var(--line);border-radius:15px;overflow:hidden;padding-bottom:17px}
.og-tutorial .ot-art{background:#efeefc;display:grid;place-items:center;position:relative}
.og-tutorial .ot-cub .ot-art{background:#fff1df}
.og-tutorial .ot-kakapo .ot-art{background:#e8f3e1}
.og-tutorial .ot-art svg{width:84%;height:clamp(112px,18vh,158px);margin:21px auto 11px}
.og-tutorial .ot-art small{position:absolute;top:11px;left:12px;font-size:12px;background:#ffffffec;border-radius:6px;padding:3px 9px}
.og-tutorial .ot-card>div+div{padding:14px 17px 17px;flex:1}
.og-tutorial .ot-card span,.og-tutorial .ot-storage{color:#526f78;font-size:12px}
.og-tutorial .ot-card h3{font-size:17px;margin:5px 0}
.og-tutorial .ot-card p{font-size:13px}
.og-tutorial .ot-go,.og-tutorial .ot-primary{background:var(--sea);color:white;border-color:var(--sea);font-weight:700}
.og-tutorial .ot-go{margin:0 17px;justify-content:space-between;padding:10px 15px}
.og-tutorial :is(.ot-primary,.ot-go):not(:disabled):hover{background:#07584d;border-color:#07584d;color:white}
.og-tutorial .ot-link{border:0;background:transparent;text-decoration:underline;text-underline-offset:4px;color:var(--sea);min-height:32px;font-size:13px}
.og-tutorial .ot-card .ot-link{padding:5px 6px 0;margin-top:5px}
.og-tutorial[data-playing]{width:min(96vw,1140px);height:min(92dvh,716px)}
.og-tutorial .ot-practice{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) min(40%,393px)}
.og-tutorial .ot-stage{display:flex;flex-direction:column;min-height:0;background:radial-gradient(#8bb5bf36 .9px,transparent 1.3px) 0 0/21px 21px,radial-gradient(ellipse at 50% 47%,#fff 5%,#eaf1f2)}
.og-tutorial .ot-tools,.og-tutorial .ot-views,.og-tutorial .ot-undo,.og-tutorial .og-quick{display:flex;align-items:center;gap:6px}
.og-tutorial .ot-tools{justify-content:space-between;padding:13px 15px 0;flex-wrap:wrap}
.og-tutorial .ot-tools button{font-size:12px;min-height:32px;padding:6px 11px;border-radius:7px}
.og-tutorial button[aria-pressed=true]{background:var(--sea);border-color:var(--sea);color:white}
.og-tutorial .ot-view{flex:1;position:relative;overflow:hidden;min-height:0}
.og-tutorial .ot-view :is(canvas,.og-paint,.ot-marks){display:block;position:absolute;inset:0;touch-action:none;width:100%;height:100%}
.og-tutorial .ot-view :is(.og-paint,.ot-marks){pointer-events:none}
.og-tutorial .og-paint circle{stroke:#01695d;stroke-width:2px;fill:#23b6a125;filter:drop-shadow(0 0 1px white)}
.og-tutorial .og-paint polyline{fill:none;stroke:#ffdd94;stroke-width:2.5px;stroke-linecap:round;stroke-linejoin:round}
.og-tutorial .ot-marks i{position:absolute;border-radius:50%;width:27px;height:27px;transform:translate(-50%,-50%);border:3px solid #fcfcff;box-shadow:0 0 0 2px #b45109,0 1px 12px #56200044;background:#ffa51d3d}
.og-tutorial .ot-marks i::after{content:"";position:absolute;inset:6px;border-radius:50%;background:#c8560f}
.og-tutorial .ot-marks[data-stroke] i{width:38px;height:38px}
.og-tutorial .ot-marks[data-stroke] i::after{inset:calc(50% - 4px);animation:ot-motion 1.5s alternate infinite ease-in-out}
@keyframes ot-motion{from{transform:translateX(-9px)}to{transform:translateX(9px)}}
@media(prefers-reduced-motion:reduce){.og-tutorial .ot-marks[data-stroke] i::after{animation:none}}
.og-tutorial .og-quick button[aria-pressed=true]{opacity:1}
.og-tutorial .ot-legend{font-size:12px;text-align:center;color:#384f5a;padding:5px 10px 12px}
.og-tutorial .ot-loading{position:absolute;bottom:7%;left:50%;transform:translateX(-50%);max-width:95%;width:max-content;background:#173747ed;color:white;padding:7px 15px;border-radius:12px;pointer-events:none}
.og-tutorial .og-quick{padding:10px;border-top:1px solid var(--line);background:#f9fbfb}
.og-tutorial .og-quick button{flex:1;gap:5px;line-height:1.4;font-size:13px;padding:9px 2px}
.og-tutorial .og-quick svg{flex:none}

.og-tutorial .ot-right{min-height:0;display:flex;flex-direction:column;border-left:1px solid var(--line)}
.og-tutorial .ot-lesson{flex:1;overflow:auto;padding:26px 23px;overscroll-behavior:contain}
.og-tutorial .ot-heading b,.og-tutorial .ot-heading span{font-size:13px;color:var(--sea)}
.og-tutorial .ot-meter{display:flex;gap:5px;margin-top:10px}
.og-tutorial .ot-meter i{flex:1;height:5px;background:#dce9e8;border-radius:4px}
.og-tutorial .ot-meter .ot-done{background:var(--sea)}
.og-tutorial .ot-meter .ot-now{background:#e49a45}
.og-tutorial .ot-lesson h2{font-size:21px;line-height:1.45;margin:23px 0 8px}
.og-tutorial .ot-lesson .ot-task{font-size:15px;color:#2e4c5b;line-height:1.7}
.og-tutorial .ot-action:not(:empty){margin:23px 0 10px}
.og-tutorial .ot-samples,.og-tutorial .ot-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.og-tutorial .ot-samples{grid-template-columns:repeat(3,minmax(0,1fr))}
.og-tutorial .ot-samples button{padding:8px 2px;flex-direction:column;font-size:13px}
.og-tutorial .ot-samples svg{width:100%;height:auto;max-width:95px}
.og-tutorial .ot-aim{border-color:#b56112;outline:3px solid #f6ce80;outline-offset:1px;color:#723903;background:#fffaee}
.og-tutorial .ot-action>button,.og-tutorial .ot-lesson>button{width:100%;margin-top:11px}
.og-tutorial .ot-action label,.og-tutorial .ot-line,.og-tutorial .ot-help,.og-tutorial footer{display:flex;align-items:center;gap:10px}
.og-tutorial .ot-action label{font-size:14px;line-height:1.5;font-weight:650;flex:1}
.og-tutorial .ot-action select{flex:1}
.og-tutorial .ot-action input{accent-color:var(--sea)}
.og-tutorial .ot-action .ot-range{flex-direction:column;align-items:stretch;gap:5px;background:#f2f7f8;border-radius:10px;padding:12px 15px}
.og-tutorial .ot-range :is(input,span){width:100%;margin:0;height:28px}
.og-tutorial .ot-range span{display:flex;justify-content:space-between;align-items:center}
.og-tutorial .ot-range output{color:var(--sea);font-size:18px}
.og-tutorial .ot-line input{max-width:98px;flex:1}
.og-tutorial .ot-action .ot-check{padding:12px;border-radius:9px;cursor:pointer}
.og-tutorial .ot-check input{margin:0;flex:none;width:18px;height:18px}
.og-tutorial .ot-help{margin-top:19px;flex-wrap:wrap}
.og-tutorial .ot-help button,.og-tutorial .ot-result button{color:#115f65;background:#f3f8f9;padding:7px 11px;min-height:34px;font-size:13px;border-color:#cedfe3}
.og-tutorial .ot-tip,.og-tutorial .ot-size,.og-tutorial .ot-result{color:#30556a;background:#eff6f9;border-radius:11px;padding:13px 15px;font-size:14px;line-height:1.75;margin:16px 0}
.og-tutorial .ot-size strong{font-size:17px;font-variant-numeric:tabular-nums}
.og-tutorial .ot-result[data-ok=true]{background:#e6f6ee;color:#0d5847}
.og-tutorial .ot-result[data-ok=false]{background:#fff3db;color:#82420d}
.og-tutorial .ot-result button{margin:9px 6px 0 0;display:inline-block;background:white}
.og-tutorial .ot-result button[aria-pressed=true]{color:#fff;background:var(--sea)}
.og-tutorial .ot-finger{position:absolute;transform:translate(-50%,-50%);border-radius:50%;width:28px;height:28px;z-index:6;pointer-events:none;background:#075a68aa;border:3px solid white;box-shadow:0 0 0 2px #095d64,0 3px 6px #14364866}
.og-tutorial .ot-finger.ot-down{width:19px;height:19px;box-shadow:0 0 0 2px #095d64,0 0 0 10px #0d796f44;background:#095d64}
.og-tutorial .ot-scan{margin-top:9px}
.og-tutorial .ot-scan section{padding:7px 0;border-top:1px solid #bdd6d4}
.og-tutorial .ot-scan .ot-warn{color:#944809}
.og-tutorial .ot-scan p{font-size:12px;line-height:1.5;color:inherit}
.og-tutorial .ot-lesson .ot-storage{margin-top:17px}
.og-tutorial footer{border-top:1px solid var(--line);padding:15px 21px}
.og-tutorial footer button{min-height:44px}
.og-tutorial footer .ot-primary{flex:1}
.og-tutorial .ot-confirm{position:absolute;inset:0;background:#112b3c82;display:grid;place-items:center;z-index:1}
.og-tutorial .ot-confirm section{width:min(92%,410px);max-height:95%;overflow:auto;padding:23px;background:white;border-radius:14px}
.og-tutorial .ot-confirm p{margin:10px 0 20px}
.og-tutorial .ot-confirm section div{display:flex;gap:9px;justify-content:flex-end}
@media(max-width:900px){
 .og-tutorial .ot-cards{gap:9px}
 .og-tutorial .ot-card>div+div{padding:9px 11px 13px}
 .og-tutorial .ot-card h3{font-size:15px}
 .og-tutorial .ot-lesson{padding:18px 14px}
 .og-tutorial .ot-lesson h2{font-size:19px;margin:15px 0 8px}
 .og-tutorial .ot-tools{padding:9px 9px 0}
 .og-tutorial .og-quick button{flex-direction:column;font-size:12px}
 .og-tutorial .ot-go{margin:0 11px}
 .og-tutorial .ot-right footer{padding:11px}
}
@media(max-width:740px){
 .og-tutorial{width:96vw;border-radius:12px}
 .og-tutorial header{padding:7px 10px;gap:8px}
 .og-tutorial header strong span{display:none}
 .og-tutorial header [data-tutor=menu]{padding:6px}
 .og-tutorial .ot-home{padding:15px}
 .og-tutorial .ot-welcome{display:block}
 .og-tutorial .ot-count{margin-top:8px;font-size:12px;padding:3px 11px}
 .og-tutorial .ot-cards{grid-template-columns:1fr;margin:12px 0}
 .og-tutorial .ot-card{display:grid;grid-template-columns:27% minmax(0,1fr);padding:0}
 .og-tutorial .ot-art{grid-row:1/4}
 .og-tutorial .ot-art svg{width:100%;margin:16px 0 0}
 .og-tutorial .ot-art small{top:8px;left:auto;font-size:10px;padding:2px 4px}
 .og-tutorial .ot-card>div+div{padding:8px 10px 7px}
 .og-tutorial .ot-card h3{margin:0 0 3px}
 .og-tutorial .ot-card p,.og-tutorial .ot-home p{font-size:13px}
 .og-tutorial .ot-go{min-height:34px;margin:0 9px 10px;padding:6px 10px;font-size:13px}
 .og-tutorial .ot-card .ot-link{grid-column:2;margin:-8px 0 5px;padding:2px;font-size:12px}
 .og-tutorial .ot-heading :is(span,b){font-size:12px}
 .og-tutorial .ot-meter{margin-top:5px}
 .og-tutorial .ot-lesson h2{font-size:17px;margin:10px 0 3px}
 .og-tutorial .ot-lesson .ot-task,.og-tutorial .ot-action label{font-size:13px}
 .og-tutorial .ot-action:not(:empty),.og-tutorial .ot-result,.og-tutorial .ot-help{margin:12px 0 5px}
 .og-tutorial .ot-tools button{padding:5px 8px;font-size:11px;min-height:28px}
 .og-tutorial .ot-legend{padding:4px 3px;font-size:11px}
 .og-tutorial .og-quick{padding:6px 4px;gap:5px}
 .og-tutorial .og-quick button{font-size:10px;padding:5px 1px;gap:3px}
 .og-tutorial .og-quick svg{width:17px;height:17px}
 .og-tutorial .ot-line input{padding:6px;width:60px}
 .og-tutorial .ot-line,.og-tutorial .ot-action label{gap:5px}
 .og-tutorial .ot-samples svg{max-height:48px}
 .og-tutorial .ot-right footer{padding:8px 13px}
 .og-tutorial footer button{min-height:36px;font-size:13px}
}
@media(max-width:450px), (max-width:820px) and (max-height:520px){
 .og-tutorial[data-playing=cub] .ot-legend{display:none}
 .og-tutorial[data-playing=cub] .ot-tools{padding:7px 7px 0;gap:5px}
 .og-tutorial[data-playing=cub] .ot-tools button{padding:4px 6px}
 .og-tutorial[data-playing=cub] .ot-views{gap:4px}
 .og-tutorial[data-playing=cub]:not([data-lesson=undo],[data-lesson=redo]) .ot-undo{display:none}
 .og-tutorial[data-playing=cub]:is([data-lesson=undo],[data-lesson=redo]) .ot-views{display:none}
 .og-tutorial .ot-marks[data-stroke] i{width:24px;height:24px;border-width:2px}
 .og-tutorial .ot-marks[data-stroke] i::after{inset:calc(50% - 3px);animation-name:ot-short}
 .og-tutorial .ot-marks:not([data-stroke]) i{width:18px;height:18px;border-width:2px}
 .og-tutorial .ot-marks:not([data-stroke]) i::after{inset:4px}
 .og-tutorial .ot-help button{padding:7px;font-size:12px}
 @keyframes ot-short{from{transform:translateX(-5px)}to{transform:translateX(5px)}}
}
@media(max-width:740px) and (min-height:520px){
 .og-tutorial[data-playing]{height:96dvh}
 .og-tutorial .ot-practice{grid-template-columns:1fr;grid-template-rows:minmax(0,43%) minmax(0,1fr)}
 .og-tutorial[data-playing=cub] .ot-practice{grid-template-rows:minmax(0,49%) minmax(0,1fr)}
 .og-tutorial .ot-right{border-left:0;border-top:1px solid var(--line)}
 .og-tutorial .ot-lesson{padding:11px 14px 16px}
}
@media(max-width:740px) and (max-height:519px){
 .og-tutorial .ot-practice{grid-template-columns:48% 52%}
 .og-tutorial .ot-tools{padding:5px 6px 0}
 .og-tutorial .ot-tools button{padding:4px}
 .og-tutorial .ot-lesson{padding:10px}
 .og-tutorial .ot-legend{display:none}
}
`;
