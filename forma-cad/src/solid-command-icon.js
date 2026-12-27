// Prefer the same SVG as the toolbar, including tools installed at startup.
// Glyphs are decorative and must not become part of command names or searches.
const toolbar={
 extrude:'solid-tool',hole:'cut-tool','point-hole':'cut-tool',fillet:'direct-fillet',chamfer:'direct-chamfer',
 shell:'shell-tool',join:'join-tool',boss:'boss-joint-tool',pull:'direct-pull',align:'assembly-tool',
 'thread-selected-surface':'direct-thread','body-quick-fillet':'direct-fillet','body-quick-cut':'join-tool',
 'body-quick-move':'move-tool','body-quick-copy':'move-tool','mirror-selected-face':'direct-mirror',
 'mirror-join-selected-face':'direct-mirror','sketch-on-face-grid':'start-sketch','sketch-perpendicular-face':'start-sketch',
 'selection-print-bed':'print-layout-tool','pattern-selected-cylinder':'surface-pattern-tool',
 'image-relief-selected-cylinder':'image-relief-tool','wrap-selected-cylinder':'svg-wrap-tool',
 'center-pattern':'direct-circular','fit-selection':'fit'
};
const glyphs={
 'cut-tool':'⊖','move-tool':'↔','direct-pull':'↕','direct-mirror':'◧','direct-circular':'◌',
 'direct-rectangular':'▦','drawing-tool':'▤','surface-pattern-tool':'▦','svg-wrap-tool':'▧',
 'image-relief-tool':'▩','start-sketch':'＋','honeycomb-tool':'⬡',fit:'⌖','model-resize-tool':'⤢',
 'body-quick-dimensions':'↔','dimension-measure-open':'↔','section-toggle':'◩','print-quality-toggle':'◑',
 'body-selection-color':'◕','color-selected-faces':'◕','body-four-colors':'◫','isolate-selection':'◎',
 'direct-revolve':'⟳',export:'↗','export-color-3mf':'↗',delete:'×',rename:'✎',hide:'◌'
};
const groups={shape:'◇',select:'⌖',holes:'⊖',print:'▤',inspect:'⌕',assemble:'⧉',view:'◉',history:'✎'};
export function commandIcon(el,item){
 const doc=el.ownerDocument,icon=doc.createElement('span');
 const id=item.holeId?'cut-tool':item.thread?'direct-thread':toolbar[item.op]||toolbar[item.id]||item.id;
 icon.className='solid-command-icon';
 icon.setAttribute('aria-hidden','true');
 const svg=doc.getElementById(id)?.querySelector('svg');
 if(svg){
  const copy=svg.cloneNode(true);
  copy.removeAttribute('id');copy.setAttribute('focusable','false');
  for(const child of copy.querySelectorAll('[id],title,desc')){
   if(child.matches('title,desc'))child.remove();else child.removeAttribute('id');
  }
  icon.append(copy);
 }else icon.dataset.glyph=glyphs[id]||groups[item.group]||'◇';
 el.prepend(icon);
}
