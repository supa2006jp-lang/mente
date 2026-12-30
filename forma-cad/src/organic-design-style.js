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
#organic-dialog .od-joint-test section{overflow:hidden;touch-action:none}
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
`;
