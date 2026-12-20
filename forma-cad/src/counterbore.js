// A counterbore is a cylindrical recess measured from the selected entry face.
export function validateCounterbore(f){
 if(f.capBolt&&(f.capBolt!==true||!f.counterbore||f.symmetric||f.region))throw Error('キャップボルト穴は円形の穴に片側から座ぐりを付けてください');
 if(f.counterbore===undefined||f.counterbore===false)return;
 if(f.counterbore!==true||!f.hole||f.operation!=='cut'||f.profile!=='circle'||f.mode!=='solid')throw Error('座ぐりは円形の穴あけで使用してください');
 if(f.taperAngle)throw Error('座ぐり穴はテーパー角度を0°にしてください');
 if(!Number.isFinite(f.diameter)||f.diameter<.1||f.diameter>10000)throw Error('穴径は0.1〜10000 mmで指定してください');
 if(!Number.isFinite(f.counterboreDiameter)||f.counterboreDiameter<=f.diameter||f.counterboreDiameter>10000)throw Error('座ぐり径は穴の直径より大きくしてください');
 if(!Number.isFinite(f.depth)||!Number.isFinite(f.counterboreDepth)||f.counterboreDepth<.1||f.counterboreDepth>=Math.abs(f.depth)-1e-6)throw Error('座ぐり深さは0.1 mm以上、穴の深さ未満にしてください');
}
