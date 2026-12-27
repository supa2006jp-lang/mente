// Per-command UI is built once. Polling, cancelling other commands and
// redrawing the viewport must never create an unopened dialog.
export function onFirstOpen(create){
 let editor;
 return {
  open(...args){editor??=create();return editor.open(...args);},
  get current(){return editor;},
  get active(){return !!editor?.active;},
  close(){return editor?.close?.();}
 };
}
export function firstUse(create){
 let run;
 return (...args)=>(run??=create())(...args);
}
