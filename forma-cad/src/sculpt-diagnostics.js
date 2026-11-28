export function sculptDiagnostic(message,mesh,stroke){
 if(!message)return null;let code='operation',title='操作を確認してください',hint=message;
 if(/レイヤー/.test(message)){code='layer';title='編集レイヤーが使えません';hint='レイヤーを表示し、強さを0より大きくしてください。';}
 else if(/保護|編集範囲/.test(message)){code='mask';title='保護・範囲制限で動かせません';hint='保護タブで編集したい範囲の保護を解除してください。';}
 else if(/交差|面が近い|接続|変形量を抑え/.test(message)){code='intersection';title='面の接近・交差による制限';hint='強さや移動量を下げるか、周囲を滑らかにしてください。';}
 else if(/細分化|32,000|8,000/.test(message)){code='resolution';title='面の細かさの制限';hint='リメッシュの目標サイズ、または編集開始時の細かさを確認してください。';}
 else if(/届いて|小さすぎ/.test(message)){code='reach';title='ブラシが効く点が不足しています';hint='半径を広げるか、ブラシ周辺の細分化を有効にしてください。';}
 const indices=[];if(mesh&&stroke?.center){let nearest=0,best=Infinity;for(let i=0;i<mesh.vertices.length;i+=3){const distance=Math.hypot(...stroke.center.map((n,k)=>n-mesh.vertices[i+k]));if(distance<best){best=distance;nearest=i/3;}if(distance<=stroke.radius*1.25&&(code!=='mask'||(mesh.mask?.[i/3]||0)>0))indices.push(i/3);}if(!indices.length&&code==='reach')indices.push(nearest);}
 return {code,title,hint,indices:indices.slice(0,4000),location:indices.length?'橙色は操作を試みた周辺です。交差点そのものの特定ではありません。':''};
}
