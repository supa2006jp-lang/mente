export const clayStyle=`
#organic-dialog .og-stage{container-type:inline-size}
#organic-dialog .og-quick{grid-template-columns:repeat(8,minmax(0,1fr));gap:5px}
#organic-dialog .og-quick button{min-height:41px;padding:7px 1px;gap:5px;font-size:13px;line-height:1.3}
#organic-dialog .og-quick button[data-brush=clayAdd]:not([aria-pressed=true]){background:#e0f4ee;color:#12655a;border-color:#9ed0c5}
#organic-dialog .og-quick button[data-brush=clayRemove]:not([aria-pressed=true]){background:#fff2e9;border-color:#e5c6b3;color:#984416}
#organic-dialog .og-quick button[data-brush=clayRemove]:not([aria-pressed=true]) svg{color:#b05724}
#organic-dialog .og-quick button:is(:hover,:focus-visible){border-color:#056854;box-shadow:0 0 0 1px #13735c}
#organic-dialog .og-quick button[aria-pressed=true]{background:#086d64;color:#fff}
@container(max-width:795px){
 #organic-dialog .og-quick button{flex-direction:column;font-size:12px;gap:3px}
 #organic-dialog .og-quick svg{height:17px;width:17px}
}
@container(max-width:535px){
 #organic-dialog .og-quick{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:5px}
 #organic-dialog .og-quick button{min-height:32px;flex-direction:row;padding:5px 0;font-size:11.5px}
 #organic-dialog .og-quick button svg{display:block;width:15px;height:15px}
}
@container(max-width:330px){#organic-dialog .og-quick button svg{display:none}}
#organic-dialog .og-form-cursor{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
#organic-dialog .og-form-cursor polyline{stroke-linecap:round;stroke-linejoin:round}
#organic-dialog .og-paint[data-mode] circle[data-mirror-cursor]{stroke:#7742bc;stroke-width:2;stroke-dasharray:5 3;fill:#894cd51c}
#organic-dialog .og-mold h2{font-size:18px;margin:3px 0 8px;color:#173b4d}
#organic-dialog .og-mold p{font-size:13px;line-height:1.65;color:#456474;margin:5px 0 10px}
#organic-dialog .og-mold-options{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;margin:9px 0 12px}
#organic-dialog .og-mold-options button{grid-column:span 2;display:grid;align-items:center;justify-items:center;gap:3px;border-radius:9px;padding:8px 1px;min-height:38px;font-size:13px}
#organic-dialog .og-mold-options button:nth-child(n+9){grid-column:span 4}
#organic-dialog .og-mold-options button{overflow-wrap:anywhere;font-size:12px;line-height:1.35}
#organic-dialog .og-ink-choice{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 9px 5px 0}
#organic-dialog .og-ink-choice input[type=color]{width:44px;height:30px;border:1px solid #adc9d1;background:#fff;border-radius:6px;padding:1px;cursor:pointer}
#organic-dialog .og-ink-choice .og-mold-check{margin:0}
#organic-dialog .og-mold-options button:hover{border-color:#17847a;background:#eef9f7}
#organic-dialog .og-mold-options svg{width:33px;max-width:88%;height:31px}
#organic-dialog .og-mold-options button[aria-pressed=true],#organic-dialog .og-puff{background:#e0f4ef;border-color:#0b8073;color:#086b62;font-weight:680}
#organic-dialog .og-mold-values{display:grid;gap:7px;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));margin:10px 0}
#organic-dialog .og-mold-field,#organic-dialog .og-mold-axis,#organic-dialog .og-mold-shift{display:grid;gap:4px;font-weight:600;color:#254b57;font-size:13px;min-width:0}
#organic-dialog .og-mold-field>span{display:flex;align-items:center;gap:5px;font-weight:450;color:#446274;font-size:12px}
#organic-dialog .og-mold-field input,#organic-dialog .og-mold-axis select{min-width:0;width:100%;border-radius:7px;border:1px solid #b4ccd0;background:#fff;color:#173749;padding:7px;font-size:14px;height:35px}
#organic-dialog .og-mold-field input:invalid{border-color:#bd463e}
#organic-dialog .og-mold-axis{grid-template-columns:auto 1fr;align-items:center;gap:13px}
#organic-dialog :is(.og-mold-check,.og-local-mirror){display:flex;flex-direction:row;align-items:center;gap:8px;margin:10px 0;font-size:13px;font-weight:550;color:#225160}
#organic-dialog :is(.og-mold-check,.og-local-mirror) input{height:17px;width:17px;margin:0;accent-color:#08796c}
#organic-dialog .og-mold-shift{margin:12px 0}
#organic-dialog .og-mold-shift span{display:flex;justify-content:space-between;color:#33525b}
#organic-dialog .og-mold-shift input{width:100%;accent-color:#08796c}
#organic-dialog .og-wall-control{display:flex;align-items:center;gap:9px;justify-content:space-between;margin:10px 0 15px;border-top:1px solid #dde8e9;padding-top:8px;flex-wrap:wrap}
#organic-dialog .og-wall-control .og-mold-field{width:91px;font-size:11px}
#organic-dialog .og-wall-control .og-mold-field input{height:31px}
#organic-dialog .og-wall-warning{position:absolute;top:65px;left:12px;max-width:calc(100% - 24px);background:#fff4efef;color:#972e20;border:1px solid #eaad96;border-radius:7px;padding:6px 9px;font-size:12px;font-weight:620;line-height:1.35;pointer-events:none;z-index:2}
#organic-dialog .og-brush-menu{position:absolute;z-index:9;width:min(296px,calc(100% - 8px));max-height:calc(100% - 8px);overflow:auto;overscroll-behavior:contain;background:#fff;color:#16394a;padding:11px 13px 7px;border-radius:15px;border:1px solid #a5bfc7;box-shadow:0 7px 25px #123c4b30}
#organic-dialog .og-local-title{display:flex;align-items:center;justify-content:space-between;font-size:14px;margin-bottom:6px}
#organic-dialog .og-local-title button{font-size:17px;border:none;background:#f0f5f6;line-height:1.2;padding:4px 9px}
#organic-dialog .og-local-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-bottom:12px}
#organic-dialog .og-local-tools button{font-size:11.5px;display:grid;gap:3px;place-items:center;padding:6px 0;background:#f1f6f7;border-color:transparent;color:#1a4b58;border-radius:8px}
#organic-dialog .og-local-tools button[aria-pressed=true]{background:#086d64;color:white}
#organic-dialog .og-local-tools button:hover{border-color:#08796c}
#organic-dialog .og-local-value{display:grid;grid-template-columns:42px minmax(40px,1fr) 59px;gap:4px;align-items:center;font-size:12px;color:#244350;margin-bottom:6px}
#organic-dialog .og-local-value input{accent-color:#08796c;min-width:0;width:100%}
#organic-dialog .og-local-value output{text-align:right;font-weight:650}
@container(max-width:540px){
 #organic-dialog .og-wall-warning{left:6px;top:44px;padding:4px;font-size:10px}
}
`;
