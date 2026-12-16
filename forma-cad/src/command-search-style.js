export const commandSearchStyle=`
#workspace-commands[open]{display:flex;flex-direction:column;width:min(640px,94vw);height:min(564px,86dvh);padding:0;overflow:hidden;border:1px solid #476071;border-radius:12px;background:#142331;color:#e7f1f6;box-shadow:0 18px 64px #04142066}
#workspace-commands::backdrop{background:#08151f66}
#workspace-commands header{flex:none;padding:14px 18px 0;min-height:0;border:0}
#workspace-commands header strong{font-size:17px;letter-spacing:.02em}
#workspace-commands [data-close]{padding:0;width:30px;height:30px;line-height:1;font-size:18px}
#workspace-commands .hub-row{display:grid;flex:none;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:12px 18px 6px}
#workspace-commands .hub-row :is(input,select){color:inherit;min-width:0;background:#203447;border:1px solid #456176;border-radius:6px;font-size:14px;margin:0;padding:9px 10px}
#workspace-commands [data-query]::placeholder{color:#b3c6d6}
#workspace-commands [data-query]:focus{outline:none;border-color:#55c9da;box-shadow:0 0 0 1px #55c9da}
#workspace-commands .command-count{display:flex;align-items:center;gap:12px;justify-content:space-between;min-height:30px;margin:0 18px 4px;color:#b4cbd6;font-size:12px}
#workspace-commands [data-clear-recent]{font-size:12px;padding:4px;color:#96e6f0;border:none;background:none}
#workspace-commands [data-clear-recent]:hover{text-decoration:underline}
#workspace-commands [data-results]{flex:1;min-height:0;display:block;overflow:auto;overscroll-behavior:contain;padding:0 10px 10px;scroll-padding:4px;scrollbar-width:thin;scrollbar-color:#435f74 transparent}
#workspace-commands .command-heading{font-size:12px;font-weight:600;color:#9dbece;padding:8px;margin-top:5px;border-top:1px solid #314656}
#workspace-commands .command-heading:first-child{border:0;margin:0;padding-top:3px}
#workspace-commands [data-results] button{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;padding:9px 10px;width:100%;font-size:14px;color:inherit;background:transparent;border:1px solid transparent;text-align:left;line-height:1.4;overflow-wrap:anywhere}
#workspace-commands [data-results] button:hover:enabled{background:#223c50}
#workspace-commands [data-results] button[aria-selected=true]{border-color:#459cae;background:#1a4756;color:#ecfdff}
#workspace-commands [data-results] button:disabled{opacity:1;color:#97adba}
#workspace-commands [data-results] small{font-size:11px;color:#b0c6d3}
#workspace-commands [data-results] button[aria-selected=true] small{color:#a9ecf2}
#workspace-commands .command-reason{grid-column:1/-1;line-height:1.5;font-size:12px}
#workspace-commands button:enabled .command-reason{color:#b8d0dc}
#workspace-commands button[aria-selected=true] .command-reason{color:#c6ebf1}
#workspace-commands .command-empty{font-size:14px;line-height:1.7;text-align:center;padding:30px 12px;color:#c3d8e4}
#workspace-commands .command-keys{border-top:1px solid #304958;display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;padding:11px 18px;color:#b7ceda;font-size:12px}
#workspace-commands kbd{padding:1px 5px;border:1px solid #486171;border-radius:4px;font:inherit;font-size:11px;color:#e4f3f9}
@media(max-width:460px){
 #workspace-commands .hub-row{margin-inline:12px}
 #workspace-commands .hub-row :is(input,select){font-size:13px;padding:8px}
 #workspace-commands .command-keys{gap:4px 8px;padding-inline:10px}
}
`;
