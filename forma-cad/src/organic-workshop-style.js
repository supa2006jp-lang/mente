export const workshopStyle=String.raw`
#organic-dialog .og-part-tools{display:grid;gap:6px;margin:9px 0}
#organic-dialog .og-part-tools .og-choices,#organic-dialog .og-part-actions{display:flex;gap:5px;flex-wrap:wrap}
#organic-dialog .og-part-tools button{flex:auto;font-size:12px;padding:5px 7px}
#organic-dialog .og-part-tools .og-setting{margin:0}
#organic-dialog .og-view [data-part-grip]{position:absolute;z-index:3;display:grid;place-items:center;transform:translate(-50%,-50%);color:white;background:#076f67;border-radius:50%;min-width:0;min-height:0;width:29px;height:29px;padding:0;border:2px solid white;box-shadow:0 0 0 1px #076c68,0 2px 5px #003f4440;touch-action:none;cursor:grab;user-select:none}
#organic-dialog .og-view [data-part-grip][hidden]{display:none}
#organic-dialog [data-part-grip] span{display:block;font:700 18px/1 system-ui;pointer-events:none}
#organic-dialog [data-part-grip] output{position:absolute;padding:3px 8px;font-size:12px;color:white;background:#063e3b;border-radius:6px;pointer-events:none;display:none;white-space:nowrap}
#organic-dialog [data-part-grip]:is(:hover,:focus-visible,.og-held) output{display:block}
#organic-dialog .og-view [data-part-grip].og-held{cursor:grabbing;background:#b55215}
#organic-dialog .og-stroke{position:absolute;right:12px;bottom:12px;z-index:5;max-width:calc(100% - 24px)}
#organic-dialog .og-stroke [role=group]{padding:9px 12px;background:white;border-radius:12px;border:1px solid #bad0cc;box-shadow:0 2px 12px #28465b1a}
#organic-dialog .og-stroke [role=group]>div{display:flex;flex-wrap:wrap;gap:5px}
#organic-dialog .og-stroke button{font-size:12px;padding:6px 10px}
#organic-dialog .og-stroke output{display:block;font-size:12px;color:#263e4b;margin-bottom:6px;font-weight:650}
#organic-dialog .og-stroke output::before{content:"";width:10px;height:10px;border-radius:50%;background:#e98a21;display:inline-block;margin-right:6px}
#organic-dialog[data-review-stroke] .og-legend{display:none}
#organic-dialog[data-review-stroke] .og-quick{opacity:.65}
@media(max-width:850px){#organic-dialog .og-stroke{bottom:4px;right:auto;left:6px}#organic-dialog[data-review-stroke] .og-direct{visibility:hidden}#organic-dialog .og-stroke button{font-size:11px;padding:5px 8px}}
#organic-dialog .og-coach{background:#edf6f4;border:1px solid #cce2df;color:#124641;font-size:12px;line-height:1.55;padding:7px 9px;border-radius:9px;margin:8px 0}
#organic-dialog .og-coach:has([data-beginner=coach-show]){position:sticky;top:0;z-index:3;box-shadow:0 2px 4px #07343911}
#organic-dialog .og-coach p{margin:4px 0;font-size:13px}
#organic-dialog .og-coach>div{display:flex;align-items:center;gap:5px}
#organic-dialog .og-coach b{margin-right:auto}
#organic-dialog .og-coach button{border-radius:6px;color:#075951;font-size:12px;font-weight:600;line-height:1.5;padding:4px 8px}
#organic-dialog .og-coach [data-beginner=coach-open]{text-align:left;width:100%;background:none;border:0;padding:1px}
#organic-dialog [data-beginner=coach-open]::after{content:"＋";float:right}
#organic-dialog .og-coach-goals{flex-wrap:wrap;margin-top:8px}
#organic-dialog .og-next-guide:not(canvas){outline:3px solid #ea9718;outline-offset:1px;scroll-margin:45px 0}
#organic-dialog canvas.og-next-guide{box-shadow:inset 0 0 0 3px #ea9718}
@media(max-height:640px),(max-width:680px){#organic-dialog .og-coach:has([data-beginner=coach-show]){position:static}}
#organic-dialog .og-stand{display:grid;gap:7px;margin:12px 0;border:1px solid #c5d6d7;border-radius:10px;padding:10px;background:#f6fafa;min-width:0}
#organic-dialog .og-stand label:not(.og-setting){display:flex;gap:6px;align-items:center;justify-content:space-between;color:#234357;font-size:13px;font-weight:600;flex-wrap:wrap;min-width:0}
#organic-dialog .og-stand :is(input:not([type=checkbox]),select){width:auto;min-width:0;max-width:100%;font:400 13px system-ui;padding:5px 8px;color:#17404e;background:white;border:1px solid #b2c6cf;border-radius:6px}
#organic-dialog .og-stand>div{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#organic-dialog .og-stand input:not([type=checkbox]){width:94px}
#organic-dialog .og-stand p{font-size:12px;margin:0;line-height:1.55;color:#486271}
#organic-dialog .og-stand [role=status]{font-weight:650;color:#085d52}
#organic-dialog .og-stand label:not(.og-setting){flex-direction:row}
#organic-dialog .og-stand>div label:not(.og-setting){flex-direction:column;align-items:stretch;gap:4px}
#organic-dialog .og-stand>div input:not([type=checkbox]){width:100%}
#organic-dialog .og-stand>label.og-setting{margin:0;flex-direction:row}
@media(max-width:740px){#organic-dialog.og-easy[data-step="3"] .og-direct{right:6px;top:5px;bottom:auto}#organic-dialog.og-easy[data-step="3"] .og-direct button[data-direct]{max-width:27px;white-space:nowrap;overflow:hidden;font-size:0}#organic-dialog.og-easy[data-step="3"] .og-direct button::first-letter{font-size:16px}}
`;
