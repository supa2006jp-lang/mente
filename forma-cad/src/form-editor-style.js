export const formEditorStyle=`
dialog.form-editor[open]{display:flex;flex-direction:column;width:min(344px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:hidden;padding:0}
.form-editor .dialog-heading{flex:none;padding:10px 14px 3px}
.form-editor .form-mode-bar{display:flex;align-items:center;gap:4px;padding:3px 12px 8px;border-bottom:1px solid #bed2de}
.form-mode-bar button,.form-starters button,.form-section-buttons button{color:#204658;background:#fff;border:1px solid #acc5d1;border-radius:6px;min-height:30px;padding:3px 9px;font-size:13px}
.form-mode-bar button[aria-pressed=true],.form-starters button[aria-pressed=true],.form-section-buttons button[aria-pressed=true]{color:white;background:#14647b;border-color:#14647b}
.form-editor .form-work-body{overflow:auto;overscroll-behavior:contain;min-height:0;padding:8px 14px 12px}
.form-editor .form-work-footer{flex:none;background:#eff7fa;border-top:1px solid #bbd1dc;padding:5px 14px 9px}
.form-work-footer #form-status{margin:0 0 4px;font-size:12px}
.form-work-footer .form-actions{margin:0;grid-template-columns:auto auto minmax(0,1fr);gap:4px}
.form-work-footer .form-actions button{padding-inline:5px}
.form-work-footer #form-sculpt{background:#e0f2f4;border-color:#398296;color:#124f61;font-weight:600}
.form-editor .form-starters{border:0;margin:0 0 7px;padding:0;min-width:0}
.form-editor .form-starters legend,.form-section-heading{font-size:13px;font-weight:600;color:#244957}
.form-starters > div,.form-section-buttons{display:flex;gap:4px;flex-wrap:wrap}
.form-starters button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 2px}
.form-starters button::before{content:'';width:21px;height:18px;display:block;background:linear-gradient(100deg,#347c8a,#a7d6db 58%,#438493);border:1px solid #467887}
.form-starters [data-form-starter=rounded]::before{border-radius:45% 45% 36% 36%}
.form-starters [data-form-starter=cylinder]::before{border-radius:48% / 20%}
.form-starters [data-form-starter=tapered]::before{clip-path:polygon(25% 0,75% 0,100% 98%,0 98%)}
.form-section-heading{display:block;margin:7px 0 4px}
.form-section-buttons button{padding-inline:8px}
.form-editor[data-form-mode=basic] [data-form-extra],.form-editor[data-form-mode=advanced] [data-form-basic],.form-editor .form-starters[hidden]{display:none!important}
.form-editor[data-form-mode=basic] #form-size{border:0;padding:0}
.form-editor[data-form-mode=basic] #form-size > summary{display:none}
.form-editor[data-form-mode=basic] #form-size-note:empty{display:none}
.form-editor[data-form-mode=basic] input[aria-invalid=true]{border-color:#ae3440}
.form-editor #form-fold{display:none;margin-left:auto}
@media(max-width:680px){
 body:has(#form-dialog[open]) > .workspace-tabs,body:has(#form-dialog[open]) > .top-menu-rail,body:has(#form-dialog[open]) .tree-panel,body:has(#form-dialog[open]) .properties,body:has(#form-dialog[open]) .timeline{display:none!important}
 body:has(#form-dialog[open]) > main{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);flex:1 1 0;min-height:0}
 body:has(#form-dialog[open]) main > .viewport{grid-area:1/1;height:100%;min-height:0}
 dialog.form-editor[open]{position:static!important;align-self:stretch;order:20;flex:0 1 auto;width:100%;max-width:100%;max-height:49dvh;margin:0;border-radius:12px 12px 0 0}
 .form-editor .dialog-heading{padding:5px 12px 0}
 .form-editor .form-mode-bar{padding:2px 10px 4px}
 .form-editor .form-work-footer{padding:3px 10px max(4px,env(safe-area-inset-bottom))}
 .form-editor #form-fold{display:inline-flex;align-items:center}
 .form-editor[data-form-folded=true] .form-work-body{display:none}
}
`;
