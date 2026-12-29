// Small subset used for dimensions and layer previews. Verify these values
// against both factory JSON files in the startup tests. Load the complete
// settings only when a project needs to be packaged.
const widths={'PLA-0.4':[.42,.2,.2],'PETG-0.4':[.42,.2,.2],
 'PLA-0.6':[.62,.3,.24],'PETG-0.6':[.62,.3,.24]};
const settings=profile=>profile&&widths[profile.material+'-'+profile.nozzleDiameter];
// Keep unavailable project presets out of the suggested export formats.
// The packer checks the full factory settings again before writing the 3MF.
export function canExportA1Mini(profile){
 if(!settings(profile)||!/^(Bambu Lab )?A1 mini$/i.test(profile.printer)||profile.bed?.length!==3||profile.bed.some(n=>n!==180))return false;
 const [min,max]=profile.nozzleDiameter===.6?[.12,.42]:[.08,.28];
 return profile.layerHeight>=min&&profile.layerHeight<=max;
}
export const bambuOuterLineWidth=profile=>settings(profile)?.[0]??.42;
export function bambuLayerHeights(profile){
 const row=settings(profile);
 return {first:row?.[1]??.2,pitch:Number(profile?.layerHeight??row?.[2]??.16)};
}

export function bambuModelPlacement(parts,fit){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const {vertices} of parts)for(let i=0;i<vertices.length;i+=3){
  for(let k=0;k<3;k++){min[k]=Math.min(min[k],vertices[i+k]);max[k]=Math.max(max[k],vertices[i+k]);}
 }
 const span=max.map((v,k)=>v-min[k]);
 // Leave room at the edges of the 180 mm bed. Only the build instance scales.
 const scale=fit?Math.min(1,166/span[0],166/span[1],178/span[2]):1;
 const offset=[90-(min[0]+max[0])*scale/2,90-(min[1]+max[1])*scale/2,-min[2]*scale];
 return {scale,offset,size:span.map(n=>n*scale)};
}

// Apply the build transform once, directly into the preview's GPU format.
// Keep the original coordinates for export, paint tools and print checks.
export function bambuPreviewParts(parts,{scale,offset}){
 const transformed=new Map();
 return parts.map(part=>{
  const source=part.vertices;
  let vertices=transformed.get(source);
  if(!vertices){
   vertices=new Float32Array(source.length);
   for(let i=0;i<source.length;i+=3){
    vertices[i]=source[i]*scale+offset[0];
    vertices[i+1]=source[i+1]*scale+offset[1];
    vertices[i+2]=source[i+2]*scale+offset[2];
   }
   transformed.set(source,vertices);
  }
  return {...part,vertices};
 });
}
