export const solidActionStyle=`
#measurement:has(> #solid-actions:not([hidden])):not([data-collapsed]) { width:min(312px,calc(100% - 32px)); }
#measurement #solid-actions {
 order:-1; align-self:stretch; width:100%; box-sizing:border-box;
 display:grid; gap:5px; border-bottom:1px solid #d8cfae; padding:1px 0 7px;
 color:#193f54; font-size:12px; pointer-events:auto;
}
#measurement #solid-actions[hidden], #measurement #solid-actions [hidden],
#measurement[data-collapsed] #solid-actions { display:none !important; }
#measurement[data-solid-submenu] > :not(#measurement-header,#solid-actions) { display:none !important; }
#solid-actions .solid-command-title, #solid-actions .solid-hole-link {
 display:flex; align-items:center; gap:5px;
}
#solid-actions .solid-command-title strong { font-size:12px; white-space:nowrap; }
#solid-actions .solid-command-title span { font-size:11px; color:#526975; }
#solid-actions input[type=search] {
 flex:1; min-width:0; width:100%; height:27px; margin:0; font:inherit;
 padding:3px 7px; border:1px solid #a5bac2; border-radius:5px; color:#16394a; background:#fff;
}
#solid-actions input::placeholder { color:#526975; }
#solid-actions .solid-command-groups,#solid-actions .solid-command-list {
 display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px;
}
#solid-actions .solid-command-list { grid-template-columns:repeat(2,minmax(0,1fr)); }
#measurement #solid-actions button {
 display:flex; gap:4px; align-items:center; justify-content:center;
 padding:5px 4px; min-height:29px; margin:0; min-width:0; width:100%;
 color:#183e51; background:#f4f8fa; border:1px solid #b4cbd4;
 font:inherit; line-height:1.35; overflow-wrap:anywhere; border-radius:5px; text-align:center;
}
#measurement #solid-actions .solid-command-groups button {
 font-weight:600; color:#1a5468; background:#eaf5f8; font-size:11.5px;
}
#solid-actions .solid-command-groups button::after { content:'›'; color:#427688; font-size:14px; line-height:1; }
#measurement #solid-actions button:hover { background:#d3eef6; border-color:#4397b3; }
#measurement #solid-actions :is(button,input):focus-visible { outline:2px solid #005f80; outline-offset:1px; }
#measurement #solid-actions .solid-command-groups button[aria-expanded=true],
#measurement #solid-actions .solid-hole-link button:first-child {
 background:#086b7d; color:#fff; border-color:#055b70; font-weight:600;
}
#measurement #solid-actions .solid-command-groups button[aria-expanded=true]::after { content:'⌄'; color:white; }
#measurement #solid-actions .solid-hole-link button:first-child:hover { background:#065266; }
#measurement #solid-actions .solid-hole-link button:first-child { padding:7px; flex:1; }
#solid-actions .solid-hole-link small { font-size:11px; font-weight:400; }
#measurement #solid-actions .solid-hole-link button+button { width:auto; padding:6px; }
#measurement #solid-actions button[data-detail] { flex-direction:column; gap:2px; align-items:flex-start; padding:6px 8px; text-align:left; }
#solid-actions .solid-command-list :is(strong,span,button[data-detail],button[data-long]) { grid-column:1/-1; }
#solid-actions .solid-command-list strong { padding:5px 2px 0; font-size:11px; color:#315b69; }
#solid-actions .solid-command-list small { color:#486674; font-size:11px; }
#measurement #solid-actions [data-command=delete] { color:#932e2a; }
#measurement #solid-actions button:disabled { background:#f2f2ed; color:#586163; border-color:#c3c9ca; cursor:default; }
`;
