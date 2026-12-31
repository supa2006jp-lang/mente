export const designStyle=String.raw`
#organic-dialog .og-design{margin:0 0 12px;background:white;border:1px solid #b5d3d0;border-radius:11px;overflow:hidden;color:#193b43;font-size:13px;container-type:inline-size}
#organic-dialog .og-design [data-design=open]{display:flex;align-items:center;gap:6px;width:100%;border:0;padding:10px 12px;background:#edf7f6;color:#115f5e;border-radius:0;font-weight:700;text-align:left}
#organic-dialog .og-design [data-design=open]:after{content:'＋';margin-left:auto;font-size:16px}
#organic-dialog .og-design [data-design=open][aria-expanded=true]:after{content:'−'}
#organic-dialog .og-design [data-design=open] svg{width:17px;height:17px;flex:none}
#organic-dialog .og-design [data-design=open] span{flex:1;color:#437373;font-size:11px;font-weight:500;margin-left:3px}
#organic-dialog .og-design #od-panel{padding:10px}
#organic-dialog .og-design .od-tabs,#organic-dialog .og-design .od-choices{display:flex;align-items:stretch;gap:5px;flex-wrap:wrap;margin:0 0 8px}
#organic-dialog .og-design .od-tabs button,#organic-dialog .og-design .od-choices>*{flex:1 1 auto;min-width:0;padding:6px;font-size:12px}
#organic-dialog .og-design .od-tabs{padding-bottom:10px;border-bottom:1px solid #d9e5e7}
#organic-dialog .og-design .od-tabs button{border-radius:14px;border-color:transparent;background:#f0f4f6;color:#365460;padding:6px 9px}
#organic-dialog .og-design .od-tabs button[aria-pressed=true],#organic-dialog .og-design .od-apply{background:#116f6a;color:#fff;border-color:#116f6a}
#organic-dialog .og-design h4{font-size:13px;margin:10px 0 4px}
#organic-dialog .og-design p,#organic-dialog .od-mix p{margin:5px 0 9px;color:#456475;font-size:12px;line-height:1.6}
#organic-dialog .og-design small{display:block;font-size:11.5px;color:#567083;line-height:1.62;margin:6px 0}
#organic-dialog .og-design small:empty{display:none}
#organic-dialog .og-design p.od-alert,#organic-dialog .og-design [data-line-note]{color:#8f4109}
#organic-dialog .og-design .od-tiles{margin:0 0 8px;border:0;padding:0;min-width:0}
#organic-dialog .og-design legend{font-size:12px;padding:0;margin:0 0 4px;font-weight:700}
#organic-dialog .og-design .od-tiles>div,#organic-dialog .og-design .od-duo,#organic-dialog .og-design .od-numbers,#organic-dialog .od-mix>div{display:grid;grid-auto-columns:minmax(0,1fr);grid-auto-flow:column;gap:5px}
#organic-dialog .og-design .od-duo{gap:10px}
#organic-dialog .og-design .od-tiles button{font-size:11px;display:grid;align-items:start;justify-items:center;gap:3px;padding:5px 1px 6px;border-radius:9px;line-height:1.4;white-space:normal;overflow-wrap:anywhere;min-width:0}
#organic-dialog .og-design .od-tiles svg{width:min(100%,70px);aspect-ratio:72/52}
#organic-dialog .og-design .od-tiles button[aria-pressed=true]{background:#e5f6f2;color:#045953;border-color:#198782;box-shadow:inset 0 0 0 1px #198782}
#organic-dialog .og-design .od-tiles button:hover:not(:disabled){border-color:#218882;background:#f2fcfa}
#organic-dialog .og-design label,#organic-dialog .od-mix label{font-size:12px;display:grid;gap:4px;margin:6px 0;align-items:center;min-width:0}
#organic-dialog .og-design input:not([type=checkbox]),#organic-dialog .od-mix select{min-width:0;width:100%}
#organic-dialog .og-design .od-slide{grid-template-columns:68px minmax(0,1fr) 73px;gap:5px;margin:8px 0}
#organic-dialog .og-design output{color:#076159;font-weight:650;text-align:right;font-size:11.5px}
#organic-dialog .og-design input[type=range]{padding:0;margin:0;accent-color:#117b74;cursor:ew-resize;min-height:23px}
#organic-dialog .og-design label.od-inline,#organic-dialog .og-design label.od-tick{display:flex;flex-direction:row;gap:8px;align-items:center;padding:2px 0}
#organic-dialog .og-design .od-choices .od-inline{margin:0}
#organic-dialog .og-design select{width:auto}
#organic-dialog .og-design input[type=checkbox]{margin:0;width:16px;height:16px;accent-color:#116f6a}
#organic-dialog .og-design canvas{display:block;width:min(100%,292px);height:auto;aspect-ratio:1;margin:7px auto;border-radius:9px}
#organic-dialog .og-design [data-outline]{touch-action:none;cursor:crosshair;outline:1px solid #bed6d6}
#organic-dialog .og-design [data-proof]{width:min(100%,190px)}
#organic-dialog .og-design .od-product{padding:3px 0;border-bottom:1px solid #dde9e8}
#organic-dialog .og-design .od-roots{display:flex;flex-wrap:wrap;gap:5px;font-size:11px}
#organic-dialog .og-design .od-roots span{color:#7b4c1f;background:#fff5df;border-radius:5px;padding:3px 6px}
#organic-dialog .og-design .od-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(94px,1fr));gap:6px}
#organic-dialog .og-design .od-gallery button{white-space:normal;padding:5px;border-radius:8px;font-size:11px;min-width:0}
#organic-dialog .og-design .od-gallery button:disabled{opacity:1}
#organic-dialog .og-design .od-gallery button span{display:block;margin-top:3px;color:#18766d}
#organic-dialog .og-design .od-gallery button[data-best=true]{background:#daf2eb;border-color:#158478}
#organic-dialog .od-mix{padding:13px;margin:14px 0;background:#f0f7f7;border-radius:9px}
#organic-dialog .od-mix button{background:#116f6a;color:white;width:100%;padding:7px}
#organic-dialog .og-design [data-outfit="hat:silk"]{font-size:10px}
#organic-dialog .og-design .od-duo:has([data-outfit="hat:cap"]){grid-auto-flow:row;gap:0}
#organic-dialog .og-design .od-duo:has([data-outfit="hat:cap"]) button{font-size:11.5px}
#organic-dialog .og-design .od-duo:has([data-outfit="hat:cap"]) svg{width:60px}
@container (max-width:330px){
 #organic-dialog .og-design .od-duo{grid-auto-flow:row;gap:0}
 #organic-dialog .og-design .od-duo button{font-size:11px}
 #organic-dialog .og-design .od-duo svg{max-width:58px}
 #organic-dialog .og-design .od-slide{grid-template-columns:62px minmax(0,1fr) 70px}
}
#organic-dialog .og-design .od-dual{display:flex;align-items:center;justify-content:space-between;color:#476968;font-size:12px;margin:0 0 9px;gap:4px}
#organic-dialog .og-design .od-dual button{padding:4px 13px}
#organic-dialog .og-design .od-variants{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
@container(max-width:290px){#organic-dialog .og-design .od-variants{grid-template-columns:repeat(2,minmax(0,1fr))}}
#organic-dialog .og-design .od-variants button{display:grid;min-width:0;padding:5px 3px;place-items:center;gap:3px;font-size:12px;background:#f6faf9}
#organic-dialog .og-design .od-variants canvas{width:100%;max-width:155px;margin:0}
#organic-dialog .og-design .od-eyes{display:grid;grid-template-columns:1fr 1.3fr;gap:8px;align-items:center}
#organic-dialog .og-design .od-eyes button{padding:5px;font-size:12px}
#organic-dialog .og-design :is([data-portrait-pad],[data-crop],[data-look],[data-hang]){display:block;margin:6px auto;background:#edf6f6;width:100%;height:auto;border-radius:8px;touch-action:none;cursor:crosshair;max-width:358px}
#organic-dialog .og-design [data-hang]{cursor:default;touch-action:auto}
#organic-dialog .og-design [data-mark-tip]{font-weight:bold;color:teal}
#organic-dialog .og-design [data-portrait]{max-width:100%;padding:5px;font-size:12px}
#organic-dialog .og-design [data-val=total]{width:86px}
#organic-dialog .og-design select[data-opt-design]{max-width:100%}
#organic-dialog .og-design .od-gallery button{max-width:100%}
#organic-dialog .og-view .og-pair{position:absolute;inset:0;z-index:24;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto minmax(0,1fr);background:#f3f8fa;gap:1px;isolation:isolate}
#organic-dialog .og-view .og-pair[hidden],#organic-dialog .og-design [hidden]{display:none!important}
#organic-dialog .og-pair .pair-top{display:flex;align-items:center;justify-content:space-between;grid-column:1/-1;gap:8px;padding:7px 12px;color:#255452;font-size:13px}
#organic-dialog .og-pair .pair-top button{white-space:nowrap}
#organic-dialog .og-pair .pair-window{container-type:size;position:relative;background:radial-gradient(circle,#bfd6d6 1px,transparent 1.2px) 50% 50%/24px 24px,#fafdfd;display:grid;place-items:center;min-height:0}
#organic-dialog .og-pair .pair-window strong{position:absolute;top:9px;left:10px;pointer-events:none;font-size:13px;color:#376961}
#organic-dialog .og-pair .pair-window canvas{width:min(100cqw,100cqh);height:min(100cqw,100cqh);inset:auto;position:relative;cursor:crosshair}
#organic-dialog .og-view .og-pair.pending canvas{cursor:progress;opacity:.74}
@media(max-width:680px){#organic-dialog .og-pair .pair-top{font-size:11px;padding:4px}#organic-dialog .og-pair .pair-window strong{font-size:10px}}
#organic-dialog .og-design .od-kit-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:6px 0 8px}
#organic-dialog .og-design .od-kit-grid label{font-weight:500;margin:0;padding:6px;min-width:0;border-radius:7px;background:#f0f6f6;overflow-wrap:anywhere}
#organic-dialog .og-design .od-kit-grid i{width:11px;height:11px;margin:0 2px;display:inline-block;border-radius:50%;border:1px solid #1f36482a;flex:none}
#organic-dialog .og-design .od-kit-grid button{white-space:normal;line-height:1.4;font-size:12px;padding:5px;background:white;color:#214854}
#organic-dialog .og-design .od-kit-grid canvas{display:block;width:100%;height:auto;max-width:145px;aspect-ratio:1;position:static;margin:auto}
#organic-dialog .og-design :is([data-portrait-pad],[data-look],[data-hang]){aspect-ratio:auto}
#organic-dialog .og-design .od-tabs:has(>button:nth-child(10)){display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
#organic-dialog .og-design .od-tabs:has(>button:nth-child(10)) button{padding:7px 1px;white-space:normal;font-size:clamp(10px,3.13cqw,12px)}
#organic-dialog .og-view .od-inspect{position:absolute;inset:0;z-index:26;display:grid;grid-template-rows:auto minmax(0,1fr);background:radial-gradient(circle,#bfd6d6 1px,transparent 1.2px) 50% 50%/24px 24px,#f1f8f9}
#organic-dialog .od-inspect>div:first-child{display:flex;align-items:center;gap:4px;padding:7px;background:#f8fdfc;border-bottom:1px solid #dbe8ea}
#organic-dialog .od-inspect select{flex:1;min-width:0;max-width:245px;padding:5px;font-size:13px}
#organic-dialog .od-inspect button{font-size:12px;padding:5px 8px;white-space:nowrap}
#organic-dialog .od-inspect [data-leave]{margin-left:auto;background:#116f6a;color:white}
#organic-dialog .od-inspect section{position:relative;min-height:0;min-width:0}
#organic-dialog .og-view .od-inspect canvas{display:block;width:100%;height:100%;position:absolute;inset:0;cursor:grab;touch-action:none}
#organic-dialog .og-design [data-kit-color] i{vertical-align:middle;margin-right:6px}
#organic-dialog .og-design [data-kit-result]{overflow-wrap:anywhere}
#organic-dialog .og-design .od-swatch-row{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:7px 0}
#organic-dialog .og-design .od-swatch-row input{display:block;width:100%;min-width:34px;height:34px;cursor:pointer;padding:1px}
#organic-dialog .og-design .od-coat{border-top:1px solid #d7e6e6;margin-top:10px}
#organic-dialog .og-design .od-coat .od-choices>*{padding:0}
#organic-dialog .og-design [data-accessory]{min-width:0;max-width:72%;text-overflow:ellipsis}
#organic-dialog .og-design [data-access]{overflow-wrap:anywhere}
#organic-dialog .og-design [data-acc-edit] .od-duo{margin:8px 0;grid-template-columns:1fr 1fr}
#organic-dialog .og-design [data-tripod]{font-size:12px;color:#42626a}#organic-dialog .og-design .od-fits{border-top:1px solid #d8e5e5;margin:6px 0;padding:5px 0;color:#193b43}
#organic-dialog .og-design .od-fits summary{padding:5px 0;cursor:pointer;font-weight:650;color:#116f6a}
#organic-dialog .og-design .od-fit-row{padding:5px;background:#f2f8f8;border-radius:6px;margin:4px 0}
#organic-dialog .og-design [data-key-trial] select,#organic-dialog .og-design [data-kit-layout]{max-width:100%}
#organic-dialog .og-design .od-fit-row .od-choices>*,#organic-dialog .og-design [data-key-trial] .od-duo>*{flex:1 1 74px;min-width:0;padding:3px 1px}
#organic-dialog .og-design [data-key-trial] .od-duo select{display:block;width:100%}
#organic-dialog .og-design [data-pet-error=true]{color:#a33921}
#organic-dialog .og-stage:has(.od-inspect) .og-quick{display:none}
#organic-dialog .og-view .od-inspect.od-movie{grid-template-rows:auto minmax(0,1fr) auto}
#organic-dialog .od-inspect>div:first-child{flex-wrap:wrap}
#organic-dialog .od-inspect select{min-width:96px}
#organic-dialog .od-movie .od-playback{height:auto;min-height:max-content;position:relative;display:grid;gap:4px;background:#f8fdfc;padding:8px 12px 10px;border-top:1px solid #cbdddf;color:#184450;font-size:13px;line-height:1.45}
#organic-dialog .od-movie .od-playback>div{display:flex;gap:7px;align-items:center}
#organic-dialog .od-movie .od-playback>div[hidden]{display:none}
#organic-dialog .od-movie [data-trim-row]{flex-wrap:wrap}
#organic-dialog .od-movie [data-trim-garment]{color:white;background:#09695e}
#organic-dialog .od-movie .od-playback input{flex:1;min-width:30px;accent-color:#087a71}
#organic-dialog .od-movie [data-motion=play]{color:white;background:#097770;min-width:65px}
#organic-dialog .od-movie [data-impact]{font-size:12px;color:#476771}
#organic-dialog .od-movie [data-blocked=true],#organic-dialog [data-pet-error=true]{color:#ac3414;font-weight:650}
#organic-dialog .od-kit-actions button{flex:1 1 115px;line-height:1.45;white-space:normal}
#organic-dialog .od-kit-actions [data-kit-zip]{flex-basis:100%;background:#126c65;color:#fff}
#organic-dialog .od-kit-grid [data-kit-color]{display:flex;align-items:center;font-weight:bold;min-width:0}
#organic-dialog .od-kit-grid [data-kit-color] span{text-align:left;overflow-wrap:anywhere}
#organic-dialog .od-kit-grid [data-kit-color] small{display:block;font-size:11px;margin-top:3px;font-weight:normal;line-height:1.4}
@media(max-width:755px),(max-height:510px){
 #organic-dialog .og-body:has(.od-movie){grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
 #organic-dialog .og-body:has(.od-movie) .og-edit{display:none}
 #organic-dialog .od-movie .od-playback{font-size:12px;padding:6px 8px}
 #organic-dialog .od-movie .od-playback>div{gap:4px}
 #organic-dialog .od-movie button{padding:5px 6px}
}
@media(max-height:510px){
 #organic-dialog .od-movie .od-playback{font-size:11px;gap:2px;padding:4px 8px}
 #organic-dialog .od-movie [data-impact]{font-size:11px}
}
#organic-dialog .od-walk-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}
#organic-dialog .od-walk-grid button{display:grid;justify-items:center;gap:2px;min-width:0;color:#256867;background:#f9fdfc;border:1px solid #a1c6c4;padding:5px;font-size:12px}
#organic-dialog .od-walk-grid button[aria-pressed=true]{background:#076c64;color:white}
#organic-dialog [data-posture-summary]{font-weight:600;background:#e7f7f4;color:#0a6059;border-radius:7px;padding:7px}
#organic-dialog .od-trace-model [hidden]{display:none!important}
#organic-dialog .od-photo-row{display:grid;grid-template-columns:minmax(58px,27%) minmax(0,1fr);align-items:center;gap:8px;border-bottom:1px solid #d8e6e5;padding:8px 0}
#organic-dialog .od-photo-row input{max-width:100%;font-size:11px;padding:4px}
#organic-dialog .od-photo-row input[type=range]{padding:0;margin:4px}
#organic-dialog .od-photo-row .od-choices{margin:0}
#organic-dialog .od-photo-row canvas,#organic-dialog .od-photo-pair canvas{width:100%;height:auto;display:block;border-radius:7px}
#organic-dialog .od-photo-pair{display:grid;gap:6px;grid-template-columns:1fr 1fr}
#organic-dialog .od-photo-pair figure{margin:0;min-width:0;text-align:center;font-size:12px}
#organic-dialog .od-photo-row [data-flip][aria-pressed=true]{color:white;background:#0b746c}
#organic-dialog .od-trace-model .od-slide[hidden]{display:none!important}
#organic-dialog .od-print-ledger{display:grid;gap:7px;min-width:0;background:#f2f9f7;border:1px solid #bedbd4;border-radius:12px;padding:11px 12px;margin:10px 0}
#organic-dialog .od-print-ledger h4,#organic-dialog .od-print-ledger p{margin:0}
#organic-dialog [data-print-record] input[type=file],#organic-dialog [data-print-record] select,#organic-dialog .od-print-ledger input{min-width:0;max-width:100%;width:100%}
#organic-dialog [data-delta-summary]{display:grid;gap:4px;overflow-wrap:anywhere;border-top:1px solid #cddeda;padding-top:8px}
#organic-dialog [data-delta-summary][data-warn=true]{color:#8c4204;background:#fff4de;padding:8px;border-radius:6px}
#organic-dialog [data-delta-summary] strong{font-size:14px}
#organic-dialog .od-choices [data-delta-print]:not([hidden]){background:#09685f;border-color:#09685f;color:#fff}
#organic-dialog [data-kit-result] [hidden]{display:none!important}
#organic-dialog .od-kit-actions [data-face-set]{flex:1 1 100%}

#organic-dialog .od-piece-list [data-piece-list]{display:grid;gap:5px;margin-block:8px}
#organic-dialog .od-piece-list [data-piece-list]>div{display:flex;align-items:center;gap:5px;padding:5px 6px;background:#eef5f8;border-radius:7px;min-width:0}
#organic-dialog .od-piece-list [data-piece-list]>div[data-state=failed]{background:#ffeadf;color:#873511}
#organic-dialog .od-piece-list [data-piece-list]>div[data-state=printed]{background:#e4f5ed;color:#235e4a}
#organic-dialog .od-piece-list [data-piece-list] label{display:flex;align-items:center;gap:6px;flex:1;min-width:0;font-size:13px;overflow-wrap:anywhere}
#organic-dialog .od-piece-list [data-piece-list] select{flex:0 1 104px;min-width:84px;font-size:13px}
#organic-dialog .od-piece-list input[type=file]{width:100%;min-width:0;max-width:210px}
#organic-dialog .od-piece-list .od-choices{margin:6px 0}
#organic-dialog [data-retry-print],#organic-dialog [data-lock-body],#organic-dialog [data-fit-feet]{width:100%;background:#166d67;color:white;border-color:#0f6760}
#organic-dialog .od-freeze{padding:0;border:1px solid #b5d4d3;box-shadow:0 16px 60px #00283050;border-radius:16px;width:min(950px,94vw);height:min(660px,90dvh);margin:auto;background:#fff;color:#173d49;overflow:hidden}
#organic-dialog .od-freeze::backdrop{background:#0e253acc}
#organic-dialog .od-freeze[open]{display:grid;grid-template: auto minmax(0,1fr)/minmax(0,1.5fr) minmax(295px,1fr)}
#organic-dialog .od-freeze header{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:9px 15px;background:#145b5a;color:white}
#organic-dialog .od-freeze section{position:relative;min-width:0;min-height:0;background:#e5f2f4}
#organic-dialog .od-freeze section canvas{display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#organic-dialog .od-freeze .od-side-controls{display:block;padding:16px;overflow:auto;min-width:0;font-size:14px;line-height:1.55}
#organic-dialog .od-freeze label{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:8px 0}
#organic-dialog .od-freeze details{margin-top:10px}
#organic-dialog .od-freeze summary{cursor:pointer;color:#08635b}
#organic-dialog .od-freeze button,#organic-dialog .od-freeze select{border:1px solid #96c2c2;background:#f2fbfb;color:#11545d;padding:7px 10px;border-radius:7px;min-width:0;max-width:100%;font-size:14px}
#organic-dialog .od-freeze [data-swap-note]:not(:empty){background:#eff6f6;border-left:3px solid #11837b;padding:8px 10px}
#organic-dialog .od-freeze .od-choices{display:grid;gap:8px}
#organic-dialog .od-freeze .od-side-controls,#organic-dialog .od-detail .od-side-controls,#organic-dialog .od-photo-editor .od-side-controls{overscroll-behavior:contain;scroll-padding-bottom:60px}
#organic-dialog .od-freeze [data-swap-zip]:enabled{background:#126761;color:white}
#organic-dialog .od-freeze button:disabled{opacity:.6}
@media(max-width:700px){
 #organic-dialog .od-freeze[open]{grid-template: auto minmax(120px,.85fr) minmax(0,1fr)/minmax(0,1fr)}
 #organic-dialog .od-freeze .od-side-controls{padding:12px}
}

#organic-dialog .od-photo-editor{padding:0;border:1px solid #adc9ca;box-shadow:0 16px 60px #00283050;border-radius:16px;width:min(970px,95vw);height:min(715px,92dvh);margin:auto;overflow:hidden;color:#194452;background:white}
#organic-dialog .od-photo-editor[open]{display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr) 305px}
#organic-dialog .od-photo-editor::backdrop{background:#0e253acc}
#organic-dialog .od-photo-editor header{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;background:#145b5a;color:white;padding:8px 14px}
#organic-dialog .od-photo-editor section{min-width:0;min-height:0;background:#d8e5eb;overflow:auto}
#organic-dialog .od-photo-editor section>div{display:flex;justify-content:center;align-items:center;width:max-content;height:max-content;min-width:100%;min-height:100%}
#organic-dialog .od-photo-editor section canvas{position:static;display:block;flex:none;max-width:none;max-height:none;touch-action:none;cursor:crosshair;background:repeating-conic-gradient(#eaf0f2 0 25%,#fff 0 50%) 0/24px 24px}
#organic-dialog .od-photo-editor .od-side-controls{display:block;padding:14px;overflow:auto;font-size:13px;line-height:1.6}
#organic-dialog .od-photo-editor label:not([hidden]){display:grid;grid-template-columns:auto 1fr 41px;align-items:center;gap:7px;margin:16px 0}
#organic-dialog .od-photo-editor input{min-width:30px;width:100%;accent-color:#1e8073}
#organic-dialog .od-edit-modes,#organic-dialog .od-photo-editor [data-tools]{display:flex;flex-wrap:wrap;gap:6px}
#organic-dialog .od-photo-editor button{font-size:13px;border:1px solid #8dafb0;padding:7px;background:#f6fbfb;border-radius:7px;color:#18565d;flex:1 0 auto}
#organic-dialog .od-photo-editor .od-side-controls button[aria-pressed=true],#organic-dialog .od-photo-editor [data-save-edit]{background:#096c68;color:white;border-color:#096c68}
#organic-dialog .od-photo-editor button[data-set=true]:after{content:' ✓'}
#organic-dialog .od-photo-editor button:disabled{opacity:.58}
#organic-dialog .od-photo-editor header button{flex:none}
#organic-dialog .od-photo-editor small{display:block;margin:14px 0;font-size:13px}
#organic-dialog .od-photo-editor [data-save-edit]{width:100%;padding:11px}
#organic-dialog [data-edit-picture]{font-weight:650;color:#0c6968}
@media(max-width:700px){
 #organic-dialog .od-photo-editor[open]{grid-template:auto minmax(120px,1fr) minmax(0,.85fr)/minmax(0,1fr)}
 #organic-dialog .od-photo-editor .od-side-controls{padding:10px}
 #organic-dialog .od-photo-editor .od-side-controls p{margin:6px 0}
 #organic-dialog .od-photo-editor label:not([hidden]){margin:8px 0}
}

#organic-dialog .od-detail{padding:0;border:1px solid #bbd2d1;box-shadow:0 16px 65px #00283050;border-radius:15px;width:min(1000px,95vw);height:min(730px,91dvh);margin:auto;overflow:hidden;color:#184352;background:white}
#organic-dialog .od-detail[open]{display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr) 286px}
#organic-dialog .od-detail::backdrop{background:#0e253acc}
#organic-dialog .od-detail header{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;background:#145b5a;color:white;padding:8px 14px}
#organic-dialog .od-detail section{position:relative;overflow:hidden;min-width:0;min-height:0;background:radial-gradient(circle,#bfd6d6 1px,transparent 1.2px) 50% 50%/24px 24px,#f1f8f9}
#organic-dialog .od-detail section canvas,#organic-dialog .od-detail section svg{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#organic-dialog .od-detail section[data-draw=true] canvas{cursor:crosshair}
#organic-dialog .od-detail section svg{pointer-events:none}
#organic-dialog .od-detail [data-points]{position:absolute;inset:0;pointer-events:none}
#organic-dialog .od-detail [hidden]{display:none!important}
#organic-dialog .od-detail .od-side-controls{display:block;min-width:0;overflow:auto;padding:15px;font-size:14px;line-height:1.55}
#organic-dialog .od-detail .od-side-controls label{display:grid;grid-template-columns:38px 1fr 62px;align-items:center;gap:7px;margin-block:15px}
#organic-dialog .od-detail .od-side-controls input{min-width:30px;width:100%;accent-color:#067367}
#organic-dialog .od-detail .od-side-controls button,#organic-dialog .od-detail header button{font-size:13px;border:1px solid #93b5b5;padding:7px 8px;background:#f6fbfb;border-radius:7px;color:#164d56;flex:auto}
#organic-dialog .od-detail button[aria-pressed=true],#organic-dialog .od-detail .od-side-controls [data-detail-use]{background:#0b6e68;color:#fff;border-color:#096c68}
#organic-dialog .od-detail button:disabled{opacity:.55}
#organic-dialog .od-detail header button{flex:none}
#organic-dialog .od-detail footer{background:transparent;height:auto;padding:0;position:static;border:0}
#organic-dialog .od-detail footer,#organic-dialog .od-detail .od-side-controls .od-angles{display:flex;gap:6px;margin:6px 0}
#organic-dialog .od-detail [data-facial]{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#organic-dialog .od-detail [data-knob]{position:absolute;pointer-events:auto;transform:translate(-50%,-50%);border:2.5px solid #fff;box-shadow:0 0 0 1.5px #0c5257,0 2px 5px #073d4b55;width:17px;height:17px;min-width:0;min-height:0;padding:0;border-radius:50%;background:#0b7d78;cursor:move;touch-action:none}
#organic-dialog .od-detail [data-knob]::before{content:'';position:absolute;inset:-7px;border-radius:50%}
#organic-dialog .od-detail [data-knob][data-active=true]{background:#f99e29;z-index:1;width:20px;height:20px}
#organic-dialog .od-detail [data-knob][data-held=true]{background:#d14823;z-index:2}
#organic-dialog .od-detail [data-detail-note]:not(:empty){border-left:3px solid #268a80;padding:7px 9px;background:#f0f8f6;font-size:13px}
@media(max-width:700px){
 #organic-dialog .od-detail[open]{grid-template:auto minmax(160px,1.1fr) minmax(0,.9fr)/minmax(0,1fr)}
 #organic-dialog .od-detail .od-side-controls{padding:9px 12px}
 #organic-dialog .od-detail .od-side-controls p,#organic-dialog .od-detail .od-side-controls label{margin-block:7px}
 #organic-dialog .od-detail [data-knob]{width:14px;height:14px}
 #organic-dialog .od-detail [data-knob][data-active=true]{width:17px;height:17px}
}
@media(min-height:540px){
 #organic-dialog .od-detail .od-side-controls footer,#organic-dialog .od-freeze .od-side-controls .od-choices,#organic-dialog .od-photo-editor .od-side-controls [data-save-edit]{position:sticky;bottom:0;z-index:3;box-shadow:0 2px 0 7px #fff}
 #organic-dialog .od-detail .od-side-controls footer,#organic-dialog .od-freeze .od-side-controls .od-choices{background:#fff}
 #organic-dialog .od-freeze .od-side-controls{scroll-padding-bottom:98px}
 #organic-dialog .od-photo-editor [data-save-edit]:disabled{opacity:1;color:#d5e6e6;background:#607777}
}
@media(max-width:700px) and (min-height:540px){
 #organic-dialog .od-freeze .od-side-controls .od-choices{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 #organic-dialog .od-freeze .od-side-controls .od-choices button{padding:7px;font-size:13px}
}
#organic-dialog .od-photo-stack section{display:grid;place-items:center}
#organic-dialog .od-photo-stack section canvas{width:100%;height:100%;object-fit:contain;min-height:0;min-width:0;cursor:default;background:#f3f7f8}
#organic-dialog .od-photo-stack .od-side-controls label{grid-template-columns:auto minmax(32px,1fr) auto}
#organic-dialog .od-photo-stack .od-side-controls select{display:block;max-width:100%;width:100%;margin:7px 0;padding:7px 9px;border:1px solid #94b8bf;border-radius:6px;color:inherit;background:white}
#organic-dialog .od-photo-stack [data-notice]:empty{display:none}
#organic-dialog .od-photo-stack [data-save-edit]{margin-top:10px}
#organic-dialog .od-trace-model [data-overlay-photo]{font-weight:700;color:#08635e}

#organic-dialog .od-detail [data-strokes]{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
#organic-dialog .od-detail [data-aim],#organic-dialog .od-detail [data-link-side]{min-width:0}
#organic-dialog .od-detail .od-more{font-size:13px;padding:9px 10px;background:#edf6f6;border-radius:7px}
#organic-dialog .od-detail .od-more summary{font-weight:650;cursor:pointer;color:#134d56}
#organic-dialog .od-detail .od-side-controls select,#organic-dialog .od-detail .od-more input{width:100%;min-width:0;display:block;border:1px solid #8bb3bb;background:white;border-radius:7px;color:#134d56;padding:8px;margin:7px 0;box-sizing:border-box;font-size:14px}
#organic-dialog .od-detail .od-side-controls [data-comb-write]{background:#076967;color:white}
#organic-dialog .od-detail .od-side-controls [data-edit-pick]{width:100%}
#organic-dialog .og-body:has(.od-joint-test){grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important}
#organic-dialog .og-body:has(.od-joint-test) .og-edit{display:none}
#organic-dialog .od-joint-test section{overflow:hidden;container-type:inline-size}
#organic-dialog .od-joint-test .om-scene{position:absolute;inset:0;overflow:hidden;touch-action:none}
#organic-dialog .od-joint-test section:has([data-pose-tools]:not([hidden])) .om-scene{right:332px}
#organic-dialog .od-joint-test section:has([data-current-balance]:not([hidden])) .om-scene{left:183px}
#organic-dialog .od-joint-test [data-pose-tools] [data-hide-tools]{position:sticky;top:-8px;z-index:3;background:#f6fcfc}
#organic-dialog .od-joint-test [data-pose-tools] button{max-width:100%;white-space:normal}
#organic-dialog .od-joint-test [data-pose-tools] [data-load-rows] button{text-align:left}
@container (max-width:900px){
 #organic-dialog .od-joint-test section:has([data-current-balance]:not([hidden])) .om-scene{left:0}
 #organic-dialog .od-joint-test section [data-current-balance]:not([hidden]){width:min(16%,95px)}
 #organic-dialog .od-joint-test [data-current-balance] div{display:none}
}
@container (max-width:740px){
 #organic-dialog .od-joint-test section:has([data-pose-tools]:not([hidden])) .om-scene{right:min(48%,300px)}
 #organic-dialog .od-joint-test section [data-pose-tools]{width:calc(min(48%,300px) - 9px);padding:8px}
 #organic-dialog .od-joint-test section [data-load-rows] button{grid-template-columns:minmax(0,1fr) auto auto}
 #organic-dialog .od-joint-test section [data-pins]{grid-template-columns:1fr}
}
@container (max-width:540px){
 #organic-dialog .od-joint-test section:has([data-pose-tools]:not([hidden])) .om-scene{right:0;bottom:51%}
 #organic-dialog .od-joint-test section [data-pose-tools]{left:4px;top:auto;right:4px;bottom:3px;max-height:50%;width:auto}
 #organic-dialog .od-joint-test section:has([data-pose-tools]:not([hidden])) [data-current-balance]:not([hidden]){bottom:51%}
}

#organic-dialog .od-joint-test [data-hands][aria-pressed=true]{background:#0b7168;color:white}
#organic-dialog .od-joint-test button[data-reach]{position:absolute;transform:translate(-50%,-50%);border:3px solid white;border-radius:50%;background:#068276e0;width:22px;height:22px;min-width:0;min-height:0;box-shadow:0 0 0 1px #0b564f,0 2px 6px #1239;padding:0;cursor:grab;touch-action:none}
#organic-dialog .od-joint-test button[data-reach]::after{content:'';position:absolute;inset:-6px}
#organic-dialog .od-joint-test button[data-reach]:is([data-active],:focus-visible,:hover){background:#f59324;box-shadow:0 0 0 3px #174a52;z-index:2}
#organic-dialog .od-joint-test button[data-reach][data-active]{cursor:grabbing}
#organic-dialog .od-joint-test [data-stability-now]{display:flex;align-items:center;gap:8px;background:white;border:1px solid #b3d8d4;border-radius:7px;text-align:left;justify-self:start;max-width:100%;color:#116c61;white-space:normal;flex-wrap:wrap;row-gap:1px}
#organic-dialog .od-joint-test [data-stability-now] strong::before{content:'▸ ';color:#128479}
#organic-dialog .od-joint-test [data-stability-now][aria-expanded=true] strong::before{content:'▾ '}
#organic-dialog [data-current-summary][data-risk=fall]{color:#a2371c;font-weight:700}
#organic-dialog [data-current-summary][data-risk=warn]{color:#98520c}
#organic-dialog .od-joint-test [data-current-balance]:not([hidden]){position:absolute;left:8px;bottom:8px;display:flex;align-items:center;color:#17434c;width:174px;max-width:60%;font-size:12px;border-radius:9px;border:1px solid #b2cfcd;background:#fffffff2;line-height:1.45;pointer-events:none;flex-direction:column;padding:6px;box-shadow:0 4px 12px #16323915}
#organic-dialog [data-current-balance] svg{width:136px;max-width:100%}
#organic-dialog [data-current-balance] span,#organic-dialog [data-current-balance] small{display:block}
#organic-dialog [data-current-balance] small{font-size:11px}
@media(max-width:900px),(max-height:640px){
 #organic-dialog .od-joint-test [data-current-balance]:not([hidden]){width:112px}
 #organic-dialog [data-current-balance] div{display:none}
}
#organic-dialog .og-design .od-tune-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 10px;margin-block:8px}
#organic-dialog .og-design .od-tune-grid label{display:grid;align-content:start;gap:3px;min-width:0;font-size:12px;margin:0}
#organic-dialog .og-design .od-tune-grid input,#organic-dialog .og-design .od-tune-grid select{width:100%;min-width:0}
#organic-dialog .og-design input[data-tune-dim][data-changed=true]{background:#e7f6f1;border-color:#3c9388;color:#065d53}
#organic-dialog .og-design [data-proposal-joint]{padding:8px;margin:5px 0;background:#e4f3ef;border-radius:6px;color:#134f4d}
#organic-dialog .og-design [data-tune-action=use]{color:#fff;background:#0c716b;font-size:12px}
#organic-dialog .og-design [data-tune-note]{font-size:12px;margin-top:4px}
#organic-dialog .og-design [data-tune-part]{max-width:63%;min-width:0}
#organic-dialog .og-design [data-tune-issues] button{flex:1 1 38%}
#organic-dialog .og-live-balance{font-size:12px;padding:7px;background:#eef8f7;color:#17434c;border:1px solid #c2ded9;border-radius:8px}
#organic-dialog .og-live-balance summary{cursor:pointer;font-weight:700}
#organic-dialog .og-live-balance [data-current-balance]{display:flex;align-items:center;flex-wrap:wrap}
#organic-dialog .og-live-balance [data-current-balance] div{display:block;min-width:100px;flex:1}
#organic-dialog .og-hand-help,#organic-dialog:has([data-hand-check]) [data-motion]>section{display:none}
#organic-dialog:has([data-hand-check]) .og-hand-help{display:block;padding:12px;border:1px solid #badfd9;border-radius:10px;color:#194451;background:#f2fbf9}
#organic-dialog .og-hand-help p{margin:9px 0 0;line-height:1.6}
#organic-dialog .og-design .od-topline{display:flex;align-items:stretch;background:#edf7f6}
#organic-dialog .og-design .od-topline [data-design=open]{min-width:0;flex:1}
#organic-dialog .og-design .od-topline [data-design=clay]{flex:none;margin:4px;padding:4px 8px;font-size:12px;color:#0b5655;background:#fff;border:1px solid #92beba;white-space:nowrap;font-weight:650;border-radius:6px}
#organic-dialog .og-design .od-topline [data-design=clay]:hover{background:#d6eeec}
@container (max-width:350px){#organic-dialog .og-design .od-topline [data-design=open] span{display:none}}
#organic-dialog .od-clay[open]{width:min(1360px,96vw);height:min(900px,94dvh);grid-template-columns:minmax(0,1fr) 280px}
#organic-dialog .od-clay section{background:radial-gradient(circle,#b4d3d64f .9px,transparent 1.1px) center/18px 18px,#eef5f7}
#organic-dialog .od-clay [data-pane]{position:absolute;pointer-events:none;overflow:hidden;box-sizing:border-box;box-shadow:0 0 0 1px #98bebe}
#organic-dialog .od-clay [data-pane] button{pointer-events:auto;margin:8px;padding:4px 9px;border:1px solid #bad7d4;background:#ffffffed;color:#155a62;border-radius:6px;font-size:12px;font-weight:700}
#organic-dialog .od-clay [data-pane] i{position:absolute;transform:translate(-50%,-50%);border:2px solid #e47a00;box-shadow:0 0 0 1px #fff;border-radius:100%;background:#ffa40018}
#organic-dialog .od-clay [data-pane] i:before{content:"";position:absolute;top:50%;left:50%;width:5px;height:5px;transform:translate(-50%,-50%);background:#dd6b00;border-radius:100%;border:1px solid white}
#organic-dialog .od-clay .oc-palette{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}
#organic-dialog .od-detail.od-clay header label.oc-link{display:flex!important;flex-flow:row nowrap!important;color:#fff!important;white-space:nowrap;align-items:center;gap:5px;font-size:12px;cursor:pointer;margin:0 14px 0 auto}
#organic-dialog .od-detail.od-clay header .oc-link input{flex:none;width:16px;min-width:0;margin:0;height:16px;accent-color:#097268}
#organic-dialog .od-clay .oc-palette button{font-size:12px;min-height:33px;white-space:nowrap;padding:7px 3px}
#organic-dialog .od-clay [data-cross=true] [data-pane] i::before,#organic-dialog .od-clay [data-cross=true] [data-pane] i::after{content:"";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#004b66;width:23px;height:2px;border:0;border-radius:1px;box-shadow:0 0 0 1.3px white,0 0 4px #00282b99}
#organic-dialog .od-clay [data-cross=true] [data-pane] i:after{width:2px;height:23px;box-shadow:0 -1px white,0 1px white,1.2px 0 white,-1.2px 0 white}
#organic-dialog .od-clay [data-pane] i[data-ring=false]{border-color:transparent;box-shadow:none}
#organic-dialog .od-clay [data-clay-line] polyline{stroke:#b94111;fill:none;stroke-width:2.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 1.6px white)}
#organic-dialog .od-clay [data-window=true] polyline{stroke:#006c89;stroke-dasharray:6 3;stroke-width:2;fill:#0bace41a}
#organic-dialog .od-clay .oc-gizmo{position:absolute;z-index:2;pointer-events:none}
#organic-dialog .od-clay .oc-gizmo:before,#organic-dialog .od-clay .oc-gizmo:after{position:absolute;content:"";background:#107d79;border:1px solid white}
#organic-dialog .od-clay .oc-gizmo:before{width:2px;height:abs(var(--turn-y));top:min(0px,var(--turn-y));left:-2px}
#organic-dialog .od-clay .oc-gizmo:after{width:abs(var(--size-x));height:2px;left:min(0px,var(--size-x));top:-2px}
#organic-dialog .od-clay .oc-gizmo button{width:max-content!important;min-width:58px!important;max-width:none!important;position:absolute;z-index:1;top:0;left:0;transform:translate(-50%,-50%);margin:0;white-space:nowrap;background:#076f69;color:white;box-shadow:0 1px 5px #12364266;border:2px solid white;border-radius:13px;cursor:move;touch-action:none;padding:6px 7px;font-size:12px}
#organic-dialog .od-clay .oc-gizmo [data-grip=turn]{top:var(--turn-y);background:#915100;cursor:grab}
#organic-dialog .od-clay .oc-gizmo [data-grip=resize]{left:var(--size-x);background:#394f98;cursor:ew-resize}
#organic-dialog .od-clay .oc-gizmo button:hover{outline:2px solid #043d52}
#organic-dialog .od-clay [data-measure]{font-size:13px;background:#f0f7f6;border:1px solid #abcfcb;border-radius:8px;padding:9px}
#organic-dialog .od-clay [data-measure] label{grid-template-columns:32px minmax(0,1fr) auto;gap:6px;margin-block:8px}
#organic-dialog .od-clay [data-measure] :is(select,input){padding:6px 5px;background:#fff;font-size:13px;color:#163e50;min-width:0;max-width:100%;border:1px solid #96bdb9;border-radius:5px}
#organic-dialog .od-clay [data-measure] [data-length-set]{color:#fff;background:#096964}
#organic-dialog .od-clay [data-measure] select{grid-column:2/4}
#organic-dialog .od-clay .od-side-controls p{margin:7px 0;font-size:13px}
#organic-dialog .od-clay .od-side-controls label{margin-block:8px}

#organic-dialog .od-clay .od-side-controls button[aria-pressed=true]{background:#096964;color:#fff}
#organic-dialog .od-clay .od-side-controls label.oc-check{display:flex;flex-direction:row;align-items:center;margin-block:10px;gap:8px}
#organic-dialog .od-clay .od-side-controls label.oc-check input{width:18px;min-width:0;height:18px;margin:0}
#organic-dialog .od-clay .oc-field{background:#eef7f7;border:1px solid #b4d7d5;border-radius:8px;padding:5px 9px;margin:6px 0;font-size:13px}
#organic-dialog .od-clay .oc-field label{grid-template-columns:32px minmax(0,1fr) auto;gap:6px;margin-block:5px}
#organic-dialog .od-clay .oc-field :is(select,input[type=number]){border:1px solid #97bdb9;background:white;color:#123d49;max-width:100%;min-width:0;padding:6px 4px;border-radius:5px}
#organic-dialog .od-clay .oc-field select{grid-column:2/4;width:100%}
#organic-dialog .od-clay .oc-field [data-span-set]{background:#096964;color:white}
#organic-dialog .od-clay .oc-depth label.oc-check{margin-block:2px}
#organic-dialog .od-clay .oc-legend{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:11px;color:#3b5660}
#organic-dialog .od-clay .oc-legend .oc-spectrum{flex:1;height:8px;min-width:50px;border-radius:4px;background:linear-gradient(to right,transparent,#ffd620 20%,#ff9914 55%,#ff3914)}
#organic-dialog .od-clay .oc-knots{position:absolute;inset:0;pointer-events:none}
#organic-dialog .od-clay .oc-knots b{position:absolute;line-height:21px;width:21px;border-radius:50%;background:#075765;color:white;border:2px solid white;text-align:center;transform:translate(-50%,-50%);font-size:12px}
#organic-dialog .od-clay .oc-guide polyline{stroke-width:2.2;stroke:#066768;stroke-linecap:round;fill:none;filter:drop-shadow(0 0 1px white)}
#organic-dialog .od-clay .oc-guide[data-guide=span] polyline{stroke-dasharray:5 3}
#organic-dialog .od-clay [data-pane] button[data-curve-knot]{position:absolute;pointer-events:auto;transform:translate(-50%,-50%);width:13px;height:13px;min-height:0;min-width:0;cursor:move;touch-action:none;margin:0;padding:0;border-radius:50%;background:#fff;border:2px solid #00766c;box-shadow:0 1px 4px #002d3999}
#organic-dialog .od-clay [data-pane] button[data-curve-knot]:is(:hover,:focus){background:#ffc973;outline:2px solid #724902}
#organic-dialog .od-clay .oc-gauge{display:grid;grid-template-columns:1fr auto;align-items:center;background:#edf6f5;padding:10px;margin-block:8px;border-radius:8px;color:#125958;font-variant-numeric:tabular-nums}
#organic-dialog .od-clay .oc-gauge output,#organic-dialog .od-clay .oc-gauge span{text-align:right}
#organic-dialog .od-clay [role=status]{font-size:13px;color:#8b5019}
#organic-dialog .od-clay small{color:#476370}
#organic-dialog .od-clay footer{position:sticky;bottom:-15px;background:white;padding:8px 0}
@media(max-width:760px){
 #organic-dialog .od-clay[open]{grid-template:auto minmax(0,1fr) minmax(140px,37dvh)/minmax(0,1fr)}
 #organic-dialog .od-clay [data-pane] button{font-size:11px;margin:4px;padding:2px 5px}
 #organic-dialog .od-clay .od-side-controls{padding:8px}
 #organic-dialog .od-clay footer{bottom:-8px}
}
#organic-dialog .od-joint-test [data-pose-tools] .om-option{display:flex;flex-direction:row;align-items:center;gap:6px;justify-content:flex-start;min-width:0;overflow-wrap:anywhere;margin:3px 0;line-height:1.45;font-size:12px}
#organic-dialog .od-joint-test [data-pose-tools] .om-option:has(input[type=checkbox]){padding:4px;border-radius:5px;cursor:pointer}
#organic-dialog .od-joint-test [data-pose-tools] .om-option:has(input:checked){background:#e2f6f1;color:#08534e}
#organic-dialog .od-joint-test [data-pose-tools] .om-option:hover{background:#f2f9fb}
#organic-dialog .od-joint-test [data-pose-tools] button[data-retain][aria-pressed=true]{background:#0a706b;color:white;border-color:#0a706b}
#organic-dialog .od-joint-test [data-pose-tools] [data-keep-rows]{grid-template-columns:repeat(auto-fit,minmax(min(121px,100%),1fr))}
#organic-dialog .od-joint-test [data-pose-tools] .om-option input[type=checkbox]{flex:none;width:16px;height:16px;accent-color:#076d66;padding:0;margin:0}
#organic-dialog .od-joint-test [data-pose-tools] details{margin:8px 0;border:1px solid #c6dddd;border-radius:7px;padding:7px}
#organic-dialog .od-joint-test [data-pose-tools] summary{cursor:pointer;font-weight:650;color:#164d51}
#organic-dialog .od-joint-test [data-pose-tools] .om-options{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-block:7px}
#organic-dialog .od-joint-test [data-cost-layers]{position:static;width:100%;height:auto;display:block;pointer-events:auto;cursor:crosshair;touch-action:manipulation;background:#eff6f6}
#organic-dialog .od-joint-test [data-check-cost]{background:#0b6b67;color:white}
#organic-dialog .od-joint-test [data-cost-result] .om-chip{vertical-align:middle;display:inline-block;width:14px;height:14px;border:1px solid #39566466;border-radius:50%;margin:0 3px}
#organic-dialog .od-joint-test [data-cost-result] :is([data-cost-choices],[data-combine-inks]) button{display:grid;grid-template-columns:1fr auto;align-items:center;text-align:left;width:100%;margin:4px 0;padding:6px 7px}
#organic-dialog .od-joint-test [data-cost-result] button[aria-pressed=true]{background:#ddf4ef;border-color:#147c70;color:#08655c}
#organic-dialog .od-joint-test [data-cost-result] button small{grid-column:1/-1;color:#845220;overflow-wrap:anywhere}
#organic-dialog .od-joint-test [data-cost-result] [data-cost-band]{font-size:11px;padding:4px}
#organic-dialog .od-joint-test [data-cost-result] [data-cost-height]{width:100%}
#organic-dialog .od-joint-test [data-pose-tools] .om-save{position:sticky;bottom:-12px;padding:7px 0;background:#fff}
#organic-dialog .od-joint-test [data-pose-tools] [data-output="3mf"]{color:white;background:#096964;border-color:#096964;flex:1}
#organic-dialog .od-joint-test [data-keep-rows]{display:grid;gap:2px}
#organic-dialog .od-joint-test [data-swatches]{display:flex;gap:5px}
#organic-dialog .od-joint-test [data-swatches] label{flex:1;display:block;font-size:11px}
#organic-dialog .od-joint-test [data-swatches] input[type=color]{height:30px;padding:1px}
#organic-dialog .od-joint-test [data-pose-tools] [data-ink-rows] select{width:min(96px,46%);margin-left:auto;flex:none}
#organic-dialog .od-joint-test [data-pose-tools] [data-swatches] label{min-width:0}
#organic-dialog .od-joint-test [data-pose-tools] [data-swatches] input[type=color]{padding:1px;cursor:pointer}
#organic-dialog .od-joint-test [data-pose-tools] [hidden]{display:none!important}
#organic-dialog .od-joint-test .om-range-grid{clear:both;padding-top:4px}
#organic-dialog .od-joint-test .om-range-inputs{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:5px 6px}
#organic-dialog .od-joint-test .om-range-inputs label{display:block;min-width:0;font-size:12px}
#organic-dialog .od-joint-test .om-range-inputs [data-limit-box]{grid-column:1/-1}
#organic-dialog .od-joint-test [data-limit-box] label{display:grid;align-items:center;grid-template-columns:auto minmax(0,1fr);gap:6px}
#organic-dialog .od-joint-test [data-range-fan]{display:block;margin:auto;width:100%;max-width:290px;position:static;cursor:crosshair;pointer-events:auto;touch-action:manipulation}
#organic-dialog .od-joint-test [data-pose-tools] :is([data-place-limb],[data-prop-set]){color:white;background:#086860}
#organic-dialog .od-joint-test [data-pose-tools] :is([data-plane-status],[data-prop-compare]){color:#63380f;background:#fff6df;font-size:12px;padding:7px;border-radius:6px}
#organic-dialog .od-joint-test [data-plane-status]:empty{display:none}
#organic-dialog .od-joint-test [data-range-free]{color:#066b52;background:#e0f4ed;border-radius:6px;padding:6px;font-weight:bold}
#organic-dialog .od-joint-test [data-range-at]{min-height:2.5em}
#organic-dialog .od-joint-test [data-limit-box]{padding:6px 9px;background:#eef5f5;border-radius:7px}
@media(max-width:620px){
 #organic-dialog .od-joint-test .om-range-grid{display:grid;grid-template-columns:minmax(0,.84fr) minmax(0,1fr);gap:0 9px}
 #organic-dialog .od-joint-test .om-range-inputs{display:block}
 #organic-dialog .od-joint-test .om-range-inputs [data-limit-box]{padding:0;background:none}
 #organic-dialog .od-joint-test [data-limit-box] label{display:block}
 #organic-dialog .od-joint-test [data-range-note]{grid-column:2}
}
#organic-dialog .od-joint-test [data-pose-page=movie] [hidden]{display:none!important}
#organic-dialog .od-joint-test [data-pose-page=movie] [data-which],#organic-dialog .od-joint-test [data-track-list] span{flex:1;min-width:0;overflow-wrap:anywhere}
#organic-dialog .od-joint-test [data-play],#organic-dialog .od-joint-test [data-check-travel],#organic-dialog .od-joint-test [data-load-set]{background:#096b65;color:#fff}
#organic-dialog .od-joint-test [data-track]{height:9px;background:#269077;position:relative;margin:6px 0;overflow:hidden;border-radius:4px;cursor:pointer}
#organic-dialog .od-joint-test [data-track] i{position:absolute;top:0;bottom:0;min-width:2px;background:#ce433b}
#organic-dialog .od-joint-test [data-track] [data-state=near]{background:#efae24}
#organic-dialog .od-joint-test [data-track] [data-state=fall]{background:#8154cc}
#organic-dialog .od-joint-test [data-time]{accent-color:#126b69;padding:0;margin:5px 0;cursor:ew-resize}
#organic-dialog .od-joint-test [data-instant][data-warn=true]{color:#a93727}
#organic-dialog .od-joint-test [data-load-rows]{max-height:clamp(90px,19vh,210px);overflow:auto;border-block:1px solid #d6e5e5;padding:3px 0}
#organic-dialog .od-joint-test [data-load-rows] button{display:grid;grid-template-columns:minmax(0,1fr) 52px 88px;align-items:center;text-align:left;gap:3px;width:100%;font-size:12px;padding:3px 5px;margin:2px 0}
#organic-dialog .od-joint-test [data-load-rows] button[aria-pressed=true]{background:#d2f2ec;color:#094641;font-weight:bold}
#organic-dialog .od-joint-test [data-load-rows] :is(small,b){font-size:11px;text-align:right;margin:0}
#organic-dialog .od-joint-test .om-meter{padding:7px 0;font-size:12px}
#organic-dialog .od-joint-test .om-meter .om-options label{flex:1;min-width:0}
#organic-dialog .od-joint-test [data-pins]{display:grid;grid-template-columns:1fr 1fr;gap:0 5px}
#organic-dialog .od-joint-test .og-pose-actions{flex-wrap:wrap}
#organic-dialog .od-joint-test .og-pose-actions button[aria-pressed=true],#organic-dialog .od-joint-test .og-pose-actions button[aria-expanded=true]{color:white;border-color:#095f55;background:#096b65}
#organic-dialog .od-joint-test .og-pose-actions label{display:inline-flex;flex-direction:row;align-items:center;align-self:center;gap:5px;font-size:12px;white-space:nowrap;margin:0}
#organic-dialog .od-joint-test .og-pose-actions input[type=checkbox]{display:inline-block;min-width:0;width:16px;flex:none;height:16px;margin:0}
#organic-dialog .od-joint-test [data-statue]{margin-left:auto;font-weight:700;color:#fff;background:#18566e;border-color:#18566e}
#organic-dialog .od-joint-test [data-hips]{position:absolute;transform:translate(-50%,-50%);border:2px solid #fff;border-radius:9px;box-shadow:0 2px 5px #233b4269;color:#fff;background:#1c5568;font-weight:700;cursor:ns-resize;touch-action:none}
#organic-dialog .od-joint-test [data-hips]:is(:hover,:focus-visible,[data-active]){background:#a64c09}
#organic-dialog .od-joint-test [data-stance-row]{font-size:12px;background:#def1ef;padding:2px 5px}
#organic-dialog .od-joint-test [data-stance-row] output{min-width:68px;text-align:right}
#organic-dialog .od-joint-test [data-pose-tools]{position:absolute;right:7px;top:7px;max-height:calc(100% - 14px);width:min(318px,calc(100% - 14px));overflow:auto;color:#143940;background:#fff;border:1px solid #a8c4c7;border-radius:10px;font:13px/1.55 system-ui;box-shadow:0 5px 25px #0a303a1f;z-index:5;box-sizing:border-box;padding:12px;touch-action:pan-y;overscroll-behavior:contain}
#organic-dialog .od-joint-test [data-pose-tools][hidden],#organic-dialog .od-joint-test [data-pose-page][hidden],#organic-dialog .od-joint-test [data-hips][hidden]{display:none}
#organic-dialog .od-joint-test [data-pose-tools] hr{border:none;border-top:1px solid #cddfdf;margin:12px 0}
#organic-dialog .od-joint-test [data-pose-tools] [data-hide-tools]{float:right}
#organic-dialog .od-joint-test [data-pose-page=store] label{clear:both;display:block;color:#466561;font-size:12px;margin:7px 0}
#organic-dialog .od-joint-test [data-pose-tools] small{display:block;color:#416463;margin:5px 0}
#organic-dialog .od-joint-test [data-pose-tools] p{margin:7px 0 0}
#organic-dialog .od-joint-test [data-pose-tools] input,#organic-dialog .od-joint-test [data-pose-tools] select,#organic-dialog .og-weights input,#organic-dialog .og-weights select{display:block;box-sizing:border-box;max-width:100%;width:100%;min-width:0;color:#183c47;background:white;border:1px solid #b0c9cb;border-radius:5px;padding:6px;font-size:13px}
#organic-dialog .og-weights{clear:both;padding-top:8px}
#organic-dialog .og-weights label{display:block;color:#466561;font-size:12px;min-width:0;margin:5px 0}
#organic-dialog .og-weights .ow-grid{display:flex;align-items:center;gap:5px}
#organic-dialog .og-weights .ow-grid>*{flex:1;min-width:0}
#organic-dialog .og-weights [data-part-g]{font-size:13px;text-align:right;color:#096b65;font-weight:700}
#organic-dialog .og-weights [data-mass-save],#organic-dialog .od-joint-test [data-store-pose]{background:#096b65;color:white;border-color:#096b65}
#organic-dialog .od-joint-test [data-tools-note]{color:#116968}
#organic-dialog .od-joint-test[data-checking=true] [data-impact]{color:#955113}
@media(max-height:620px),(max-width:720px){
 #organic-dialog .od-joint-test .og-pose-actions button{padding:3px 5px;font-size:11px}
 #organic-dialog .od-joint-test .og-pose-actions{gap:4px}
 #organic-dialog .od-joint-test .od-playback{max-height:40dvh;min-height:0;overflow:auto}
}
#organic-dialog .og-trial-sheet{width:min(850px,96vw);max-height:92dvh;overflow:hidden;box-sizing:border-box;padding:0;background:white;color:#173e4b;margin:auto;border:1px solid #94b9be;border-radius:13px;font:14px/1.55 system-ui}
#organic-dialog .og-trial-sheet[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
#organic-dialog .og-trial-sheet::backdrop{background:#112a3aba}
#organic-dialog .og-trial-sheet header,#organic-dialog .og-trial-sheet footer,#organic-dialog .og-trial-sheet .ot-actions{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
#organic-dialog .og-trial-sheet header{background:#125d5b;color:white;padding:10px 14px;justify-content:space-between}
#organic-dialog .og-trial-sheet header strong{font-size:16px}
#organic-dialog .og-trial-sheet footer{background:#f3f9fa;padding:11px 15px;position:static;height:auto}
#organic-dialog .og-trial-sheet footer span{flex:1;min-width:145px;font-size:13px}
#organic-dialog .og-trial-sheet button{padding:6px 10px;color:#164958;border:1px solid #b0cccd;background:#f5fafa;border-radius:7px;font-size:13px}
#organic-dialog .og-trial-sheet button[data-sheet=stl]{background:#09695f;color:white}
#organic-dialog .og-trial-sheet .ot-layout{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:20px;padding:16px;overflow:auto}
#organic-dialog .og-trial-sheet .ot-head,#organic-dialog .og-trial-sheet [data-options] label{display:grid;grid-template-columns:20px 26px 1fr 63px 63px;gap:5px;align-items:center;margin:0;border-bottom:1px solid #d9e6e9;padding:6px 2px;cursor:pointer;font-size:13px;font-variant-numeric:tabular-nums}
#organic-dialog .og-trial-sheet .ot-head{color:#406974;background:#f0f6f8;font-weight:650}
#organic-dialog .og-trial-sheet .ot-head span:first-child{grid-column:span 3}
#organic-dialog .og-trial-sheet [data-options] input[type=checkbox]{width:17px;height:17px;min-width:0;margin:0;accent-color:#0a786d}
#organic-dialog .og-trial-sheet [data-options] label:has(input:checked){background:#edf9f6}
#organic-dialog .og-trial-sheet [data-options] label:hover{background:#dbefee}
#organic-dialog .og-trial-sheet .ot-legend{color:#116c68}
#organic-dialog .og-trial-sheet .ot-legend b{color:#275586}
#organic-dialog .og-trial-sheet aside{align-self:start;text-align:center}
#organic-dialog .og-trial-sheet aside small{display:block;color:#496b75}
#organic-dialog .og-trial-sheet aside svg{display:block;width:100%;max-width:300px;height:auto;margin:9px auto}
@media(max-width:720px){
 #organic-dialog .og-trial-sheet .ot-layout{grid-template-columns:100%;gap:7px;padding:8px}
 #organic-dialog .og-trial-sheet .ot-head,#organic-dialog .og-trial-sheet [data-options] label{grid-template-columns:20px 20px 1fr 45px 58px}
}
`;
