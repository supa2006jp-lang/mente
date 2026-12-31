// Small diagrams share the same isometric projection and palette as the preview.
const cube='<path d="M0 12 24 0 48 12 24 24Z" fill="#a1d1e0"/><path d="M0 12 24 24V51L0 39Z" fill="#5289a7"/><path d="M24 24 48 12V39L24 51Z" fill="#2e5b7d"/>';
const cylinder='<path d="M0 10v30a22 10 0 0 0 44 0V10" fill="url(#og-metal)"/><ellipse cx="22" cy="10" rx="22" ry="10" fill="#aadcd9"/>';
const ball='<circle cx="24" cy="24" r="24" fill="url(#og-jade)"/>';
const blank='<path d="M4 15V4H15M33 4H44V15M4 33V44H15M33 44H44V33" stroke="#638392" stroke-width="2" fill="none"/><path d="M15 24H33M24 15V33" stroke="#087a72" stroke-width="3"/>';
const pictures={sphere:ball,box:cube,cylinder,empty:blank,
 ellipsoid:'<g transform="translate(0 9) scale(1 .62)">'+ball+'</g>',
 hemisphere:'<path d="M0 33a24 24 0 0 1 48 0c-4 11-44 11-48 0Z" fill="url(#og-jade)"/>',
 capsule:'<rect x="9" y="0" width="30" height="50" rx="15" fill="url(#og-metal)" transform="rotate(29 24 25)"/>',
 cone:'<path d="M24 0 0 39c1 14 47 14 48 0Z" fill="url(#og-ochre)"/>',
 roundBox:'<rect x="1" y="4" width="46" height="42" rx="10" fill="url(#og-lilac)"/><rect x="3" y="6" width="41" height="10" rx="6" fill="#ffffff52"/>'};
export const gradients=`<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
 <radialGradient id="og-jade" cx=".3" cy=".19" r=".9"><stop stop-color="#a4e5d9"/><stop offset=".5" stop-color="#43afa3"/><stop offset="1" stop-color="#126465"/></radialGradient>
 <linearGradient id="og-metal"><stop stop-color="#4b9199"/><stop offset=".25" stop-color="#85c9c8"/><stop offset="1" stop-color="#28757e"/></linearGradient>
 <linearGradient id="og-ochre" x1=".35" y1=".15" x2=".85" y2=".8"><stop stop-color="#edbd85"/><stop offset=".65" stop-color="#ce8551"/><stop offset="1" stop-color="#a85e30"/></linearGradient>
 <linearGradient id="og-lilac" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#b4aae7"/><stop offset="1" stop-color="#625599"/></linearGradient>
</defs></svg>`;
export const shapeIcon=k=>'<svg aria-hidden="true" viewBox="-5 -4 58 60" width="48" height="48">'+pictures[k]+'</svg>';
const start={
 basics:'<g transform="translate(34 8)">'+cube+'</g><g transform="translate(77 15) scale(.91)">'+cylinder+'</g><g transform="translate(48 32) scale(.91)">'+ball+'</g>',
 clay:`<path d="M38 59C34 38 45 26 58 24 77 20 80 7 90 10 101 14 89 31 101 43 117 61 91 75 70 75 53 75 42 71 38 59Z" fill="url(#og-jade)"/>
 <path d="M47 40Q59 24 74 32" fill="none" stroke="#d8f8ee" stroke-linecap="round" stroke-width="2.5" opacity=".69"/>
 <g stroke="#145652" fill="none" stroke-width="1.6"><circle cx="93" cy="27" r="14" stroke-dasharray="3 3"/><path d="M93 27 115 7M104 8 116 6 115 18" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g>`,
 ink:`<path d="M19 69C37 36 47 12 73 21S71 59 95 57Q115 55 123 23" stroke="#b0abda" fill="none" stroke-width="1.6" stroke-dasharray="4 4"/>
 <path d="M32 48C46 24 52 15 73 21S71 59 95 57Q115 55 123 23" stroke="url(#og-lilac)" fill="none" stroke-width="16" stroke-linecap="round"/>
 <path d="M32 46C46 22 52 13 73 19S71 57 95 55Q115 53 123 21" stroke="#fff" opacity=".74" fill="none" stroke-width="1.6" stroke-linecap="round"/>
 <g fill="#fff" stroke="#564990" stroke-width="2"><circle cx="32" cy="48" r="4"/><circle cx="66" cy="20" r="4"/><circle cx="95" cy="57" r="4"/><circle cx="123" cy="23" r="4"/></g>`,
 photo:`<g transform="translate(23 13) rotate(-7 26 28)"><rect width="58" height="55" rx="6" fill="#fff" stroke="#759bb1" stroke-width="2"/>
 <path d="M6 43 21 24 34 35 42 28 52 43Z" fill="#8cbfd0"/><circle cx="39" cy="13" r="5" fill="#e9ac52"/></g>
 <path d="M82 19Q82 16 96 16T110 19C101 35 122 40 120 57 119 78 73 78 72 57 70 40 91 35 82 19" fill="url(#og-metal)"/>
 <ellipse cx="96" cy="19" rx="14" ry="4" fill="#265e6c" stroke="#a4dadf" stroke-width="2"/><path d="M78 46Q96 54 114 46M75 59Q96 68 117 59" fill="none" stroke="#c1f1ec" stroke-width="1.6"/>`,
 samples:`<g fill="url(#og-ochre)"><ellipse cx="72" cy="59" rx="23" ry="16"/><circle cx="50" cy="21" r="12"/><circle cx="94" cy="21" r="12"/>
 <ellipse cx="72" cy="35" rx="29" ry="23"/><circle cx="51" cy="62" r="10"/><circle cx="93" cy="62" r="10"/></g>
 <ellipse cx="72" cy="44" rx="12" ry="9" fill="#ffdfb6"/><g fill="#432e28"><circle cx="60" cy="33" r="3"/><circle cx="84" cy="33" r="3"/><ellipse cx="72" cy="41" rx="4" ry="3"/></g>`,
 solid:`<path d="m31 36 41 19 41-19v18L72 75 31 54Z" fill="#487e9d"/><path d="m72 55 41-19v18L72 75Z" fill="#274e71"/>
 <path d="m31 36 41-19 41 19-41 19Z" fill="#acd4e3"/>
 <g transform="translate(48 6) scale(1.1 .72)">${cylinder}<ellipse fill="#265064" cx="22" cy="10" rx="10" ry="4.8"/></g>
 <path d="m94 52 19 8-9 2 4 9-5 2-4-10-5 6Z" fill="#fff" stroke="#164664" stroke-width="2" stroke-linejoin="round"/>`
};
export function entryIcon(k){
 return '<svg aria-hidden="true" viewBox="0 0 144 84" width="144" height="84">'+
  '<ellipse cx="72" cy="71" rx="42" ry="6" fill="#004558" opacity=".08"/>'+start[k]+'</svg>';
}
