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
`;
