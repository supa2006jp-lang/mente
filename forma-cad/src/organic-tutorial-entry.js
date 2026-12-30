const cap='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5-10-5Zm4 2v6q6 5 12 0v-6M22 9v7"/></svg>';
export const tutorEntry='<button type="button" data-tutor="open" title="チュートリアルを開く" aria-label="有機造形のチュートリアル" aria-haspopup="dialog">'+cap+'<span>チュートリアル</span><b>練習</b></button>';

export const tutorButtonStyle=String.raw`
#organic-dialog .og-title [data-tutor=open]{display:flex;align-items:center;gap:5px;background:#e7f5ef;color:#0d6457;border:1px solid #a8cfc1;border-radius:7px;padding:5px 11px;font-size:12px;font-weight:700;line-height:1.35}
#organic-dialog .og-title [data-tutor=open]:hover{border-color:#0c7467;background:#d8efe7}
#organic-dialog .og-title [data-tutor=open] b{display:none}
@media(max-width:660px){
 #organic-dialog .og-title [data-tutor=open]{padding:4px 6px;gap:3px;font-size:11px}
 #organic-dialog .og-title [data-tutor=open] span,#organic-dialog .og-title:has([data-tutor=open]) small{display:none}
 #organic-dialog .og-title [data-tutor=open] b{display:inline}
 #organic-dialog .og-title [data-tutor=open] svg{width:15px;height:15px}
 #organic-dialog .og-title{height:auto;gap:4px;flex-wrap:wrap}
}
@media(max-width:405px){
 #organic-dialog .og-title [data-extra=compare]{font-size:0;padding:4px 6px}
 #organic-dialog .og-title [data-extra=compare]::before{content:"比較";font:600 11px/1.5 system-ui}
 #organic-dialog .og-title [data-action=close]{padding:2px 5px}
 #organic-dialog .og-title [data-tutor=open] svg{display:none}
}
`;
