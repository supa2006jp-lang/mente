// JIS B 1017:2008 / ISO 15065:2005, Table 1. Basic diameters in mm
// for 90° countersunk heads to JIS B 1013. The seat depth is derived from
// the selected diameters, not the approximate depth in the tolerance table.
export const countersinkSizes={
 'M1.6':[1.8,3.6],M2:[2.4,4.4],'M2.5':[2.9,5.5],M3:[3.4,6.3],
 'M3.5':[3.9,8.2],M4:[4.5,9.4],M5:[5.5,10.4],M6:[6.6,12.6],
 M8:[9,17.3],M10:[11,20]
};

export function countersinkPreset(size){
 if(!Object.hasOwn(countersinkSizes,size))throw Error('皿ねじのサイズを選んでください');
 const [diameter,countersinkDiameter]=countersinkSizes[size];
 return {countersink:true,diameter,countersinkDiameter,countersinkAngle:90};
}

// Derive the size from the actual dimensions, including after linked edits.
export function countersinkSize(f){
 if(!f.countersink||f.countersinkAngle!==90)return '';
 return Object.keys(countersinkSizes).find(key=>{
  const [d,D]=countersinkSizes[key];
  return f.diameter===d&&f.countersinkDiameter===D;
 })||'';
}

export function countersinkDepth(f){
 return (f.countersinkDiameter-f.diameter)/(2*Math.tan(f.countersinkAngle*Math.PI/360));
}

export function validateCountersink(f){
 if(f.countersink===undefined||f.countersink===false)return;
 if(f.countersink!==true||!f.hole||f.operation!=='cut'||f.profile!=='circle'||f.mode!=='solid'||f.region)throw Error('皿ねじ穴は円形の穴あけで使用してください');
 if(f.counterbore)throw Error('皿ねじ穴と座ぐりはどちらか一方を選んでください');
 if(f.taperAngle||f.symmetric)throw Error('皿ねじ穴は片側、テーパー角度0°にしてください');
 if(!Number.isFinite(f.diameter)||f.diameter<.1||f.diameter>10000)throw Error('穴径は0.1〜10000 mmで指定してください');
 if(!Number.isFinite(f.countersinkDiameter)||f.countersinkDiameter<=f.diameter||f.countersinkDiameter>10000)throw Error('皿径は穴径より大きく、10000 mm以下にしてください');
 if(!Number.isFinite(f.countersinkAngle)||f.countersinkAngle<1||f.countersinkAngle>179)throw Error('皿角度は1〜179°で指定してください');
 const h=countersinkDepth(f);
 if(h<.001||f.countersinkDiameter-f.diameter<=1e-6)throw Error('皿が浅すぎます。皿径を大きくしてください');
 if(!Number.isFinite(f.depth)||h>=Math.abs(f.depth)-1e-6)throw Error('皿の深さ（'+Number(h.toFixed(3))+' mm）より深い穴を指定するか、皿径を小さくしてください');
}

// Section in (radius, distance into the selected face). A small extension
// along the same cone avoids coplanar cuts without enlarging the opening.
export function countersinkSection(f,margin=0){
 const h=countersinkDepth(f),r=f.diameter/2,R=f.countersinkDiameter/2;
 return [[R+margin*(R-r)/h,-margin],[r,h],[r,Math.abs(f.depth)]];
}
