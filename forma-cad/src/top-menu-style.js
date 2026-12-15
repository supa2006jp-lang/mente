export const topMenuStyle=`
body.has-top-menu > header{height:auto;min-height:48px;flex-wrap:nowrap;gap:14px;padding:4px 12px}
.has-top-menu > header .brand{flex:none}
.has-top-menu > header .history-tools.toolbar{display:flex;flex:0 0 auto;align-items:center;gap:3px;width:auto;height:34px;min-height:34px;max-height:34px;margin:0;padding:0;border:0;background:transparent;overflow:visible}
.has-top-menu > header .history-tools button{display:grid;place-items:center;flex:none;width:34px;height:34px;min-height:34px;margin:0;padding:5px;color:#8fe9c2;background:#193a38;border:1px solid #3a7762;border-radius:5px}
.has-top-menu > header .history-tools button svg{width:23px;height:23px}
.has-top-menu > header .history-tools button:disabled{opacity:.55}
.has-top-menu > header .history-tools button:hover:enabled{background:#236047;border-color:#64e8ad}
.has-top-menu > header .project-file-info{flex:1 1 230px;min-width:0;max-width:none;gap:2px}
.has-top-menu > header .file-actions{width:auto;flex:0 0 auto;align-items:center;gap:5px;overflow:visible}
.has-top-menu > header .file-actions > button{min-height:30px;padding:4px 9px}
.has-top-menu #project-save-status{flex-wrap:nowrap;min-width:0}
.has-top-menu #project-save-status > *{white-space:nowrap}
.has-top-menu #project-save-status #project-save-target{min-width:0;overflow:hidden;text-overflow:ellipsis}
.has-top-menu #project-save-status button{padding:2px 6px}

.workspace-tabs.top-menu-layout{display:grid;grid-template-columns:max-content max-content minmax(0,1fr) max-content;align-items:center;column-gap:12px;row-gap:0;padding:0;border:0;background:#16232f}
.top-menu-mode,.top-menu-options{display:flex;align-items:center;gap:7px;min-height:38px}
.top-menu-mode{grid-column:1;grid-row:1;padding-left:12px;white-space:nowrap}
.top-menu-layout .top-menu-mode #workspace-mode{padding:0 0 1px}
.top-menu-options{grid-column:4;grid-row:1;padding-right:12px}
.top-menu-options #favorite-commands-open,.top-menu-options select{font-size:12px;min-height:28px;margin:0}
.top-menu-options select{width:auto;padding:3px 4px;background:#202e3c;color:inherit;border:1px solid #3a4d5f;border-radius:5px}
.top-menu-options #favorite-commands-open{padding:4px 7px}
.top-menu-options [data-top-menu=size]{font-size:12px;min-height:28px;margin:0;padding:4px 7px;white-space:nowrap}
#top-menu-size{width:min(286px,calc(100vw - 12px));box-sizing:border-box;padding:14px}
#top-menu-size > div{display:flex;align-items:center;justify-content:space-between;gap:10px}
#top-menu-size label{display:block;margin:0;color:inherit;font-size:14px;font-weight:600}
#top-menu-size output{color:#81dfed;font-size:16px;font-variant-numeric:tabular-nums;font-weight:600}
#top-menu-size .command-size-controls{margin:12px 0}
#top-menu-size input[type=range]{flex:1;min-width:0;height:30px;accent-color:#53cadd;cursor:pointer;padding:0;margin:0}
#top-menu-size button{padding:5px 9px;font-size:12px}
#top-menu-size .command-size-controls button{flex:none;width:34px;height:34px;font-size:20px;padding:0;line-height:1}
#top-menu-size small{font-size:12px;color:#b3c7d7}
@media(max-width:960px){
 .top-menu-options [data-top-menu=size]{font-size:0;gap:0;padding:3px 6px}
 .top-menu-options [data-top-menu=size]::before{content:'大小';font-size:12px}
 .top-menu-options [data-top-menu=size]::after{display:none}
}
.top-menu-layout #workspace-tasks:not([hidden]){display:contents}
.top-menu-layout #workspace-tasks [data-tabs]{grid-column:2;grid-row:1;align-items:center;gap:2px;flex-wrap:nowrap;min-width:0}
.top-menu-layout #workspace-tasks [data-tabs] button{padding:4px 8px;min-height:28px;background:transparent;border-color:transparent;color:#bed0db}
.top-menu-layout #workspace-tasks [data-tabs] button:hover{background:#273e4e;color:white}
.top-menu-layout #workspace-tasks [data-tabs] button[aria-pressed=true]{background:#1c4654;border-color:#38717f;color:#a4eef2}
.top-menu-task-actions{display:none;min-width:0}
.forma-task-focus .top-menu-task-actions{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;grid-column:1/-1;grid-row:2;padding:4px 12px;background:#182d39;border-top:1px solid #2d414c}
.top-menu-layout #workspace-tasks .top-menu-task-actions p{margin:0}
.top-menu-task-actions [data-action-guide]:empty,.top-menu-task-actions:has([data-action-guide]:not(:empty)) [data-guide]{display:none}
.top-menu-layout #workspace-support{display:flex;align-items:center;justify-self:end;flex-wrap:nowrap;gap:5px;min-width:0;grid-column:3;grid-row:1;padding:0;background:transparent}
.top-menu-layout #workspace-support > button,.top-menu-layout #workspace-support [data-modes] button{min-height:27px;padding:3px 7px}
.top-menu-selection{display:flex;align-items:center;gap:4px;white-space:nowrap;min-width:0}
.top-menu-selection [data-modes]{display:inline-flex}
#workspace-support .top-menu-selection #workspace-target{max-width:clamp(55px,7vw,160px)}
.top-menu-layout #workspace-support button[hidden],.top-menu-layout #workspace-support [data-user-hidden]{display:none!important}
.has-top-menu .top-menu-trigger{display:inline-flex;gap:7px;align-items:center}
.has-top-menu .top-menu-trigger[hidden]{display:none!important}
.top-menu-trigger::after{content:'';width:5px;height:5px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-1px) rotate(45deg)}
.has-top-menu .top-menu-trigger[aria-expanded=true]{border-color:#58bac9;background:#224652}
.top-menu-popup{position:fixed;inset:auto;margin:0;padding:12px;width:min(385px,calc(100vw - 12px));overflow:auto;overscroll-behavior:contain;background:#182835;color:#e4edf3;border:1px solid #4b6273;border-radius:8px;box-shadow:0 8px 30px #07101b70;text-align:left}
.top-menu-popup > section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 6px}
.top-menu-popup > section + section{margin-top:9px;padding-top:9px;border-top:1px solid #344956}
.top-menu-popup > section:not(:has(> :not(strong,[hidden],[data-user-hidden]))){display:none}
.top-menu-popup > section > strong{grid-column:1/-1;font-size:12px;line-height:1.5;color:#9cb8c7;padding:0 3px 2px}
.has-top-menu .top-menu-popup section > button:not([hidden]){display:flex;align-items:center;justify-content:flex-start;gap:5px;min-height:31px;min-width:0;padding:5px 8px;font-size:13px;text-align:left;white-space:normal;line-height:1.35}
.has-top-menu .top-menu-popup [hidden]{display:none!important}
#top-menu-selection{width:max-content;max-width:calc(100vw - 12px)}
#top-menu-selection .top-menu-selection{display:grid;grid-template-columns:auto auto;gap:8px;align-items:center}
#top-menu-selection .top-menu-selection #workspace-target{max-width:160px}

.top-menu-rail{display:flex;align-items:stretch;min-width:0;min-height:0;flex:none;background:#1a2835}
.top-menu-rail:has(> nav[hidden]),.forma-task-focus .top-menu-rail[data-rail=solid],body.forma-focus .top-menu-rail{display:none}
.top-menu-layout > .top-menu-rail{grid-column:1/-1;grid-row:3;border-top:1px solid #30414f}
.top-menu-rail > nav,.has-top-menu .top-menu-rail > #favorite-commands{flex:1 1 0;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain}
.top-menu-rail > nav::-webkit-scrollbar{display:none}
.top-menu-rail > .command-toolbar,.has-top-menu .top-menu-rail > #favorite-commands{gap:2px;padding:3px 8px}
.has-top-menu .top-menu-rail .command-row{min-height:calc(30px * var(--command-scale,1))}
/* Zoom only individual commands. The scroller, paging controls and row measurements stay in page pixels. */
.has-top-menu .top-menu-rail .command-row button{zoom:var(--command-scale,1)}
.has-top-menu .top-menu-rail .command-row[hidden]{display:none!important}
.has-top-menu .top-menu-rail .command-toolbar button,.has-top-menu #favorite-commands .command-row > button{padding:3px 7px;min-height:28px;gap:4px}
.has-top-menu .top-menu-rail .command-toolbar .cad-tool-icon{width:20px;height:20px;flex-basis:20px}
.has-top-menu .top-menu-rail .command-toolbar .history-tools button{width:30px;height:30px}
.has-top-menu .top-menu-rail .command-toolbar .history-tools svg{width:20px;height:20px}
.has-top-menu .top-menu-rail .command-toolbar .selection-mode-label select{height:28px;padding-block:2px;font-size:12px}
.has-top-menu .top-menu-rail > nav.toolbar{height:38px;min-height:38px;max-height:38px;padding-inline:8px}
.has-top-menu .top-menu-rail > nav.toolbar button{display:inline-flex;align-items:center;flex-direction:row;min-height:28px;gap:5px;padding:3px 7px;line-height:1.2}
.has-top-menu .top-menu-rail > nav.toolbar button[hidden]{display:none!important}
.top-menu-rail[data-rail=sketch]{display:grid;grid-template-columns:minmax(0,1fr) auto auto}
.has-top-menu .top-menu-rail[data-rail=sketch] > nav.toolbar{display:grid;grid-template-columns:subgrid;grid-column:1/-1;grid-row:1;gap:0;padding-inline:0;overflow:hidden}
.top-menu-sketch-scroll{display:flex;align-items:center;gap:8px;flex:1 1 0;min-width:0;padding-inline:8px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain}
.top-menu-sketch-scroll::-webkit-scrollbar{display:none}
.top-menu-sketch-scroll > *{flex:none}
.has-top-menu .top-menu-rail #finish-sketch-tool{grid-column:3;justify-self:end;margin-inline:4px 8px;white-space:nowrap}
.top-menu-rail[data-rail=sketch] > .top-menu-pages{grid-column:2;grid-row:1;z-index:1}
body.forma-focus .top-menu-rail[data-rail=sketch]:has(#finish-sketch-tool:not([hidden])){display:grid;anchor-name:--forma-sketch-finish-row}
body.forma-focus.sketch-selected #focus-workspace-exit{top:anchor(--forma-sketch-finish-row bottom,75px);margin-top:4px}
body.forma-focus .top-menu-sketch-scroll,body.forma-focus .top-menu-rail[data-rail=sketch] .top-menu-pages{display:none}
.top-menu-pages{display:flex;flex:none;align-items:center;gap:1px;padding:0 4px;border-left:1px solid #3c5060;background:#192a37}
.top-menu-pages[hidden]{display:none}
.top-menu-pages button{display:grid;place-items:center;width:27px;height:28px;padding:0;background:transparent;border-color:transparent}
.top-menu-pages button:hover:enabled{background:#2b4353}
.top-menu-pages button:disabled{opacity:.28}
.top-menu-pages button::before{content:'';width:7px;height:7px;border:solid currentColor;border-width:0 1.7px 1.7px 0;transform:rotate(-45deg)}
.top-menu-pages [data-page=previous]::before{transform:rotate(135deg)}
@media(max-width:1279px){
 .top-menu-layout #workspace-support [data-search] small{display:none}
 .workspace-tabs.top-menu-layout{column-gap:8px}
}
@media(max-width:980px){
 .top-menu-mode > strong{display:none}
 .top-menu-mode{padding-left:8px}
 .top-menu-options{padding-right:8px;gap:3px}
 .top-menu-layout #workspace-tasks [data-tabs] button{padding-inline:6px}
 body.has-top-menu > header{gap:7px 12px}
 .has-top-menu > header .brand .beta{display:none}
 body.has-top-menu > header{display:grid;grid-template-columns:max-content max-content minmax(0,1fr)}
 .has-top-menu > header .brand{grid-column:1;grid-row:1}
 .has-top-menu > header .history-tools.toolbar{grid-column:2;grid-row:1}
 .has-top-menu > header .project-file-info{grid-column:3;grid-row:1}
 .has-top-menu > header .file-actions{grid-column:1/-1;grid-row:2;flex-wrap:wrap;margin:0}
}
@media(max-width:820px){
 .workspace-tabs.top-menu-layout{grid-template-columns:max-content minmax(0,1fr) max-content}
 .top-menu-layout #workspace-tasks [data-tabs]{grid-column:2/-1;overflow-x:auto;scrollbar-width:thin;margin-right:6px}
 .top-menu-layout #workspace-support{grid-column:1/3;grid-row:2;justify-self:start;margin:0 0 4px 8px}
 .top-menu-options{grid-column:3;grid-row:2;min-height:0;margin-bottom:4px}
 .forma-task-focus .top-menu-task-actions{grid-row:3}
 .top-menu-layout > .top-menu-rail{grid-row:4}
}
@media(max-width:680px){
 .has-top-menu .top-menu-rail[data-rail=sketch] > nav.toolbar{height:34px;min-height:34px;max-height:34px}
 body.has-top-menu > header{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 10px;padding:5px 8px;min-height:0}
 .has-top-menu > header .history-tools.toolbar{grid-column:2;grid-row:1;justify-self:end}
 .has-top-menu > header .project-file-info{grid-column:1/-1;grid-row:2}
 .has-top-menu > header .file-actions{grid-row:3}
 .has-top-menu > header .brand{font-size:15px;gap:4px}
 .has-top-menu > header .brandmark{width:25px;height:25px;font-size:17px}
 .has-top-menu > header .file-actions{grid-column:1/-1;flex-wrap:wrap;margin:0;gap:4px}
 .has-top-menu > header .file-actions > button{min-height:28px;padding:3px 8px;font-size:13px}
 .has-top-menu #project-save-status{font-size:10px;gap:3px}
 .top-menu-options #favorite-commands-open{font-size:0;width:30px;padding:3px}
 .top-menu-options #favorite-commands-open::before{content:'☆';font-size:16px}
 .top-menu-layout #workspace-support{gap:3px}
 .top-menu-layout #workspace-support > button{padding:3px 6px}
 .top-menu-pages{padding:0 2px}
 .top-menu-pages button{width:25px}
}
@media(max-width:425px){
 .top-menu-layout #workspace-support > button:is([data-search],[data-top-menu]){font-size:0;padding-inline:4px;gap:3px}
 .top-menu-layout #workspace-support > button::before{font-size:12px}
 .top-menu-layout #workspace-support > [data-search]::before{content:'検索'}
 .top-menu-layout #workspace-support > [data-top-menu=selection]::before{content:attr(data-short-label)}
 .top-menu-layout #workspace-support > [data-top-menu=tools]::before{content:'補助'}
}
`;
