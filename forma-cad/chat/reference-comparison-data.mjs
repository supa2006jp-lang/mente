const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const point=v=>Array.isArray(v)&&v.length===3&&v.every(n=>finite(n,-1e6,1e6));
export function readComparison(value={}){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('画像比較の設定が不正です。');
 const maxReviews=value.maxReviews??3;if(!Number.isInteger(maxReviews)||maxReviews<1||maxReviews>5)throw Error('比較回数は1〜5回にしてください。');
 const views={};if(value.views!==undefined&&(!value.views||typeof value.views!=='object'||Array.isArray(value.views)))throw Error('比較の視点が不正です。');
 const entries=Object.entries(value.views||{});if(entries.length>3)throw Error('比較画像は3枚までです。');
 for(const [id,v]of entries){
  if(!/^[A-Za-z0-9_-]{1,100}$/.test(id)||!v||!v.camera)throw Error('比較画像の識別子が不正です。');const c=v.camera,t=v.image||{};
  if(!['orthographic','perspective'].includes(c.projection)||!point(c.position)||!point(c.target)||!point(c.up)||Math.hypot(...c.position.map((n,k)=>n-c.target[k]))<.001||Math.hypot(...c.up)<.5||!finite(c.span,.01,100000)||!finite(c.fov,10,100))throw Error('比較カメラが不正です。');
  const image={zoom:t.zoom??1,x:t.x??0,y:t.y??0,rotation:t.rotation??0};if(!finite(image.zoom,.1,10)||!finite(image.x,-2,2)||!finite(image.y,-2,2)||!finite(image.rotation,-180,180)||!finite(v.opacity??.5,.05,.95))throw Error('画像の位置合わせが不正です。');
  views[id]={camera:{projection:c.projection,position:[...c.position],target:[...c.target],up:[...c.up],span:c.span,fov:c.fov},image,opacity:v.opacity??.5};
 }
 return {enabled:value.enabled!==false,maxReviews,views};
}
