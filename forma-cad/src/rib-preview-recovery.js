// Keep one last verified result. Results are immutable and may contain large meshes.
export class RibPreviewRecovery {
 constructor(){this.reset();}
 reset(){this.entry=null;}
 remember(spec,result,document){if(result.analysis?.checks?.errors)return;this.entry={spec:structuredClone(spec),result,document};}
 take(document){return this.entry?.document===document?this.entry:null;}
}
