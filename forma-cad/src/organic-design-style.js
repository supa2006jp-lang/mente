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
`;
