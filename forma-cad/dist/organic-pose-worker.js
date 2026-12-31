var ty=Object.create;var pc=Object.defineProperty;var ny=Object.getOwnPropertyDescriptor;var iy=Object.getOwnPropertyNames;var ry=Object.getPrototypeOf,sy=Object.prototype.hasOwnProperty;var W=(n,e,t)=>()=>{if(t)throw t[0];try{return n&&(e=n(n=0)),e}catch(i){throw t=[i],i}};var rt=(n,e)=>()=>{try{return e||n((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}},oy=(n,e)=>{for(var t in e)pc(n,t,{get:e[t],enumerable:!0})},ay=(n,e,t,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of iy(e))!sy.call(n,r)&&r!==t&&pc(n,r,{get:()=>e[r],enumerable:!(i=ny(e,r))||i.enumerable});return n};var Dh=(n,e,t)=>(t=n!=null?ty(ry(n)):{},ay(e||!n||!n.__esModule?pc(t,"default",{value:n,enumerable:!0}):t,n));var mc,ly,Bh,Mi,Vn,bi=W(()=>{mc="transparent",ly="#f0f4f8",Bh=mc+":",Mi=n=>typeof n=="string"&&(n===mc||n.startsWith(Bh)),Vn=n=>n===mc?ly:Mi(n)?n.slice(Bh.length):n});var Oh=W(()=>{bi()});function zh(n,e=[]){let t=new Map(n.map((c,u)=>[c.key,u])),i=new Set(e);if(!t.has("main")||!n.some(c=>c.joint)||t.size!==n.length)throw Error("\u7403\u4F53\u95A2\u7BC0\u306E\u3042\u308B\u4F5C\u54C1\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");if(i.size!==e.length||[...i].some(c=>!n[t.get(c)]?.joint))throw Error("\u6B8B\u3059\u95A2\u7BC0\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let r=["main",...n.filter(c=>i.has(c.key)).map(c=>c.key)],o=r.map(c=>({key:c,name:n[t.get(c)].name||c,instances:[]})),a=n.map((c,u)=>{let h=c,d=0;for(;h.key!=="main"&&!i.has(h.key);)if(h=n[t.get(h.joint?.parent||h.owner||"main")],!h||++d>=n.length)throw Error("\u95A2\u7BC0\u30FB\u88C5\u98FE\u306E\u53D6\u308A\u4ED8\u3051\u5148\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let p=r.indexOf(h.key);return o[p].instances.push(u),p});for(let c of o){if(c.key==="main")continue;let u=n[t.get(c.key)],h=o[a[t.get(u.joint.parent)]];if(!h||h===c)throw Error("\u7403\u3068\u53D7\u3051\u306E\u7D44\u307F\u5408\u308F\u305B\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");c.parent=h.key}return{live:i,groups:o,at:a,byKey:t}}var Uh=W(()=>{Oh();bi()});function cy(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function uy(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function iu(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Ld(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function lt(...n){n=Ld(n);let e="THREE."+n.shift();if($o)$o("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function ot(...n){n=Ld(n);let e="THREE."+n.shift();if($o)$o("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function _r(...n){let e=n.join(" ");e in kh||(kh[e]=!0,lt(...n))}function bs(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(bt[n&255]+bt[n>>8&255]+bt[n>>16&255]+bt[n>>24&255]+"-"+bt[e&255]+bt[e>>8&255]+"-"+bt[e>>16&15|64]+bt[e>>24&255]+"-"+bt[t&63|128]+bt[t>>8&255]+"-"+bt[t>>16&255]+bt[t>>24&255]+bt[i&255]+bt[i>>8&255]+bt[i>>16&255]+bt[i>>24&255]).toLowerCase()}function Te(n,e,t){return Math.max(e,Math.min(t,n))}function dy(n,e){return(n%e+e)%e}function _c(n,e,t){return(1-t)*n+t*e}function is(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:case Uint8ClampedArray:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Lt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function py(){let n={enabled:!0,workingColorSpace:tu,spaces:{},convert:function(r,o,a){return this.enabled===!1||o===a||!o||!a||(this.spaces[o].transfer===Ho&&(r.r=bn(r.r),r.g=bn(r.g),r.b=bn(r.b)),this.spaces[o].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[o].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ho&&(r.r=gr(r.r),r.g=gr(r.g),r.b=gr(r.b))),r},workingToColorSpace:function(r,o){return this.convert(r,this.workingColorSpace,o)},colorSpaceToWorking:function(r,o){return this.convert(r,o,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Mu?nu:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,o=this.workingColorSpace){return r.fromArray(this.spaces[o].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,o,a){return r.copy(this.spaces[o].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,o){return _r("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(r,o)},toWorkingColorSpace:function(r,o){return _r("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(r,o)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[tu]:{primaries:e,whitePoint:i,transfer:nu,toXYZ:Vh,fromXYZ:Hh,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Kt},outputColorSpaceConfig:{drawingBufferColorSpace:Kt}},[Kt]:{primaries:e,whitePoint:i,transfer:Ho,toXYZ:Vh,fromXYZ:Hh,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Kt}}}),n}function bn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function gr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}function xc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ko.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(lt("Texture: Unable to serialize Texture."),{})}function bc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}function Ic(n,e,t,i,r){for(let o=0,a=n.length-3;o<=a;o+=3){wi.fromArray(n,o);let c=r.x*Math.abs(wi.x)+r.y*Math.abs(wi.y)+r.z*Math.abs(wi.z),u=e.dot(wi),h=t.dot(wi),d=i.dot(wi);if(Math.max(-Math.max(u,h,d),Math.min(u,h,d))>c)return!1}return!0}function Cy(n,e,t,i,r,o,a,c){let u;if(e.side===xa?u=i.intersectTriangle(a,o,r,!0,c):u=i.intersectTriangle(r,o,a,e.side===Sr,c),u===null)return null;Fo.copy(c),Fo.applyMatrix4(n.matrixWorld);let h=t.ray.origin.distanceTo(Fo);return h<t.near||h>t.far?null:{distance:h,point:Fo.clone(),object:n}}function Ro(n,e,t,i,r,o,a,c,u,h){n.getVertexPosition(c,To),n.getVertexPosition(u,Po),n.getVertexPosition(h,Co);let d=Cy(n,e,t,i,To,Po,Co,td);if(d){let p=new B;Et.getBarycoord(td,To,Po,Co,p),r&&(d.uv=Et.getInterpolatedAttribute(r,c,u,h,p,new Oe)),o&&(d.uv1=Et.getInterpolatedAttribute(o,c,u,h,p,new Oe)),a&&(d.normal=Et.getInterpolatedAttribute(a,c,u,h,p,new B),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let _={a:c,b:u,c:h,normal:new B,materialIndex:0};Et.getNormal(To,Po,Co,_.normal),d.face=_,d.barycoord=p}return d}function Bc(n,e){return n-e}function Fy(n,e){return n.z-e.z}function Ry(n,e){return e.z-n.z}function Oy(n,e,t=0){let i=e.itemSize;if(n.isInterleavedBufferAttribute||n.array.constructor!==e.array.constructor){let r=n.count;for(let o=0;o<r;o++)for(let a=0;a<i;a++)e.setComponent(o+t,a,n.getComponent(o,a))}else e.array.set(n.array,t*i);e.needsUpdate=!0}function Pi(n,e){if(n.constructor!==e.constructor){let t=Math.min(n.length,e.length);for(let i=0;i<t;i++)e[i]=n[i]}else{let t=Math.min(n.length,e.length);e.set(new n.constructor(n.buffer,0,t))}}function Oo(n,e,t,i,r,o,a){let c=n.geometry.attributes.position;if(oa.fromBufferAttribute(c,r),aa.fromBufferAttribute(c,o),t.distanceSqToSegment(oa,aa,Gc,sd)>i)return;Gc.applyMatrix4(n.matrixWorld);let h=e.ray.origin.distanceTo(Gc);if(!(h<e.near||h>e.far))return{distance:h,point:sd.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}function cd(n,e,t,i,r,o,a){let c=su.distanceSqToPoint(n);if(c<t){let u=new B;su.closestPointToPoint(n,u),u.applyMatrix4(i);let h=r.ray.origin.distanceTo(u);if(h<r.near||h>r.far)return;o.push({distance:h,distanceToRay:Math.sqrt(c),point:u,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}function Gy(n,e,t=2){let i=e&&e.length,r=i?e[0]*t:n.length,o=Dd(n,0,r,t,!0),a=[];if(!o||o.next===o.prev)return a;let c,u,h;if(i&&(o=Vy(n,e,o,t)),n.length>80*t){c=n[0],u=n[1];let d=c,p=u;for(let _=t;_<r;_+=t){let g=n[_],x=n[_+1];g<c&&(c=g),x<u&&(u=x),g>d&&(d=g),x>p&&(p=x)}h=Math.max(d-c,p-u),h=h!==0?32767/h:0}return gs(o,a,t,c,u,h,0),a}function Dd(n,e,t,i,r){let o;if(r===ex(n,e,t,i)>0)for(let a=e;a<t;a+=i)o=ud(a/i|0,n[a],n[a+1],o);else for(let a=t-i;a>=e;a-=i)o=ud(a/i|0,n[a],n[a+1],o);return o&&br(o,o.next)&&(xs(o),o=o.next),o}function Ri(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(br(t,t.next)||at(t.prev,t,t.next)===0)){if(xs(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function gs(n,e,t,i,r,o,a){if(!n)return;!a&&o&&qy(n,i,r,o);let c=n;for(;n.prev!==n.next;){let u=n.prev,h=n.next;if(o?Uy(n,i,r,o):zy(n)){e.push(u.i,n.i,h.i),xs(n),n=h.next,c=h.next;continue}if(n=h,n===c){a?a===1?(n=ky(Ri(n),e),gs(n,e,t,i,r,o,2)):a===2&&Xy(n,e,t,i,r,o):gs(Ri(n),e,t,i,r,o,1);break}}}function zy(n){let e=n.prev,t=n,i=n.next;if(at(e,t,i)>=0)return!1;let r=e.x,o=t.x,a=i.x,c=e.y,u=t.y,h=i.y,d=Math.min(r,o,a),p=Math.min(c,u,h),_=Math.max(r,o,a),g=Math.max(c,u,h),x=i.next;for(;x!==e;){if(x.x>=d&&x.x<=_&&x.y>=p&&x.y<=g&&fs(r,c,o,u,a,h,x.x,x.y)&&at(x.prev,x,x.next)>=0)return!1;x=x.next}return!0}function Uy(n,e,t,i){let r=n.prev,o=n,a=n.next;if(at(r,o,a)>=0)return!1;let c=r.x,u=o.x,h=a.x,d=r.y,p=o.y,_=a.y,g=Math.min(c,u,h),x=Math.min(d,p,_),b=Math.max(c,u,h),S=Math.max(d,p,_),T=ou(g,x,e,t,i),E=ou(b,S,e,t,i),A=n.prevZ,P=n.nextZ;for(;A&&A.z>=T&&P&&P.z<=E;){if(A.x>=g&&A.x<=b&&A.y>=x&&A.y<=S&&A!==r&&A!==a&&fs(c,d,u,p,h,_,A.x,A.y)&&at(A.prev,A,A.next)>=0||(A=A.prevZ,P.x>=g&&P.x<=b&&P.y>=x&&P.y<=S&&P!==r&&P!==a&&fs(c,d,u,p,h,_,P.x,P.y)&&at(P.prev,P,P.next)>=0))return!1;P=P.nextZ}for(;A&&A.z>=T;){if(A.x>=g&&A.x<=b&&A.y>=x&&A.y<=S&&A!==r&&A!==a&&fs(c,d,u,p,h,_,A.x,A.y)&&at(A.prev,A,A.next)>=0)return!1;A=A.prevZ}for(;P&&P.z<=E;){if(P.x>=g&&P.x<=b&&P.y>=x&&P.y<=S&&P!==r&&P!==a&&fs(c,d,u,p,h,_,P.x,P.y)&&at(P.prev,P,P.next)>=0)return!1;P=P.nextZ}return!0}function ky(n,e){let t=n;do{let i=t.prev,r=t.next.next;!br(i,r)&&Od(i,t,t.next,r)&&ys(i,r)&&ys(r,i)&&(e.push(i.i,t.i,r.i),xs(t),xs(t.next),t=n=r),t=t.next}while(t!==n);return Ri(t)}function Xy(n,e,t,i,r,o){let a=n;do{let c=a.next.next;for(;c!==a.prev;){if(a.i!==c.i&&$y(a,c)){let u=Gd(a,c);a=Ri(a,a.next),u=Ri(u,u.next),gs(a,e,t,i,r,o,0),gs(u,e,t,i,r,o,0);return}c=c.next}a=a.next}while(a!==n)}function Vy(n,e,t,i){let r=[];for(let o=0,a=e.length;o<a;o++){let c=e[o]*i,u=o<a-1?e[o+1]*i:n.length,h=Dd(n,c,u,i,!1);h===h.next&&(h.steiner=!0),r.push(jy(h))}r.sort(Hy);for(let o=0;o<r.length;o++)t=Wy(r[o],t);return t}function Hy(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),r=(e.next.y-e.y)/(e.next.x-e.x);t=i-r}return t}function Wy(n,e){let t=Yy(n,e);if(!t)return e;let i=Gd(t,n);return Ri(i,i.next),Ri(t,t.next)}function Yy(n,e){let t=e,i=n.x,r=n.y,o=-1/0,a;if(br(n,t))return t;do{if(br(n,t.next))return t.next;if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){let p=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(p<=i&&p>o&&(o=p,a=t.x<t.next.x?t:t.next,p===i))return a}t=t.next}while(t!==e);if(!a)return null;let c=a,u=a.x,h=a.y,d=1/0;t=a;do{if(i>=t.x&&t.x>=u&&i!==t.x&&Bd(r<h?i:o,r,u,h,r<h?o:i,r,t.x,t.y)){let p=Math.abs(r-t.y)/(i-t.x);ys(t,n)&&(p<d||p===d&&(t.x>a.x||t.x===a.x&&Zy(a,t)))&&(a=t,d=p)}t=t.next}while(t!==c);return a}function Zy(n,e){return at(n.prev,n,e.prev)<0&&at(e.next,n,n.next)<0}function qy(n,e,t,i){let r=n;do r.z===0&&(r.z=ou(r.x,r.y,e,t,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,Jy(r)}function Jy(n){let e,t=1;do{let i=n,r;n=null;let o=null;for(e=0;i;){e++;let a=i,c=0;for(let h=0;h<t&&(c++,a=a.nextZ,!!a);h++);let u=t;for(;c>0||u>0&&a;)c!==0&&(u===0||!a||i.z<=a.z)?(r=i,i=i.nextZ,c--):(r=a,a=a.nextZ,u--),o?o.nextZ=r:n=r,r.prevZ=o,o=r;i=a}o.nextZ=null,t*=2}while(e>1);return n}function ou(n,e,t,i,r){return n=(n-t)*r|0,e=(e-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function jy(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Bd(n,e,t,i,r,o,a,c){return(r-a)*(e-c)>=(n-a)*(o-c)&&(n-a)*(i-c)>=(t-a)*(e-c)&&(t-a)*(o-c)>=(r-a)*(i-c)}function fs(n,e,t,i,r,o,a,c){return!(n===a&&e===c)&&Bd(n,e,t,i,r,o,a,c)}function $y(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Ky(n,e)&&(ys(n,e)&&ys(e,n)&&Qy(n,e)&&(at(n.prev,n,e.prev)||at(n,e.prev,e))||br(n,e)&&at(n.prev,n,n.next)>0&&at(e.prev,e,e.next)>0)}function at(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function br(n,e){return n.x===e.x&&n.y===e.y}function Od(n,e,t,i){let r=ko(at(n,e,t)),o=ko(at(n,e,i)),a=ko(at(t,i,n)),c=ko(at(t,i,e));return!!(r!==o&&a!==c||r===0&&Uo(n,t,e)||o===0&&Uo(n,i,e)||a===0&&Uo(t,n,i)||c===0&&Uo(t,e,i))}function Uo(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function ko(n){return n>0?1:n<0?-1:0}function Ky(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Od(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function ys(n,e){return at(n.prev,n,n.next)<0?at(n,e,n.next)>=0&&at(n,n.prev,e)>=0:at(n,e,n.prev)<0||at(n,n.next,e)<0}function Qy(n,e){let t=n,i=!1,r=(n.x+e.x)/2,o=(n.y+e.y)/2;do t.y>o!=t.next.y>o&&t.next.y!==t.y&&r<(t.next.x-t.x)*(o-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Gd(n,e){let t=au(n.i,n.x,n.y),i=au(e.i,e.x,e.y),r=n.next,o=e.prev;return n.next=e,e.prev=n,t.next=r,r.prev=t,i.next=t,t.prev=i,o.next=i,i.prev=o,i}function ud(n,e,t,i){let r=au(n,e,t);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function xs(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function au(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function ex(n,e,t,i){let r=0;for(let o=e,a=t-i;o<t;o+=i)r+=(n[a]-n[o])*(n[o+1]+n[a+1]),a=o;return r}function fd(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function hd(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}function zd(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let r=n[t][i];if(dd(r))r.isRenderTargetTexture?(lt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone();else if(Array.isArray(r))if(dd(r[0])){let o=[];for(let a=0,c=r.length;a<c;a++)o[a]=r[a].clone();e[t][i]=o}else e[t][i]=r.slice();else e[t][i]=r}}return e}function It(n){let e={};for(let t=0;t<n.length;t++){let i=zd(n[t]);for(let r in i)e[r]=i[r]}return e}function dd(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function dr(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function zc(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}function Ud(n,e,t,i,r){let o=1-n;return o*o*o*e+3*o*o*n*t+3*o*n*n*i+n*n*n*r}function tx(n,e,t,i,r){let o=1-n;return 3*o*o*(t-e)+6*o*n*(i-t)+3*n*n*(r-i)}function nx(n,e,t,i,r){let o=(n-e)/(r-e);for(let a=0;a<8;a++){let c=Ud(o,e,t,i,r)-n;if(Math.abs(c)<1e-10)break;let u=tx(o,e,t,i,r);if(Math.abs(u)<1e-10)break;o=Math.max(0,Math.min(1,o-c/u))}return o}function pd(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}var _d,gd,Sr,xa,va,yd,xd,vd,Md,kc,Xc,Vc,Yo,Hc,Wc,Yc,Zc,fu,bd,Sd,hu,du,pu,mu,_u,gu,yu,xu,wd,vu,Ed,qc,us,Jc,jc,Ad,Td,Pd,Cd,Zo,qo,Id,hs,Jo,Vo,$c,Kc,Qc,eu,Mu,Kt,tu,nu,Ho,Wo,Fd,Rd,qn,jo,kh,$o,fy,Jn,bt,d2,hy,Oe,Qt,B,gc,Xh,Ae,yc,Vh,Hh,kt,ir,Ko,my,Qo,_y,vc,Ci,xr,Me,rr,sn,gy,yy,Hn,go,zt,Wh,Yh,jn,ea,xy,Zh,sr,gn,yo,rs,vy,My,qh,Jh,jh,$h,by,or,Mc,hn,Nd,Wn,xo,st,St,on,yn,Sc,xn,ar,lr,Kh,wc,Ec,Ac,Tc,Pc,Cc,Et,Fe,vn,an,vo,cr,ur,fr,Yn,Zn,Si,ss,Mo,bo,wi,ht,So,Sy,yt,ta,na,Sn,wy,os,Fc,Xt,Ey,$t,Rc,hr,Ut,as,_t,Vt,Lc,Ay,Ty,Dt,Py,vr,Mn,Nc,wo,Eo,wn,ia,Qh,Ei,Ao,ed,To,Po,Co,Dc,Io,td,Fo,Ii,yr,Ai,Iy,Lo,Mr,nd,ra,ru,Nt,Ly,Ny,Dy,No,Ti,ls,id,By,Oc,wt,Do,ds,sa,oa,aa,rd,cs,Bo,Gc,sd,Fi,od,ad,ps,ms,la,ld,su,Go,zo,_s,lu,vs,$n,ca,ua,fa,ha,Ht,Kn,da,pa,ma,Ms,Qn,_a,ga,kd,ya,bu,ix,Su,rx,sx,ox,ax,lx,cx,ux,cu,nt,p2,uu,md,Xo,pr,mr,Uc,fx,hx,Ct,wu=W(()=>{_d=1,gd=3,Sr=0,xa=1,va=2,yd=1,xd=100,vd=204,Md=205,kc=0,Xc=1,Vc=2,Yo=3,Hc=4,Wc=5,Yc=6,Zc=7,fu=0,bd=1,Sd=2,hu=1,du=2,pu=3,mu=4,_u=5,gu=6,yu=7,xu=300,wd=301,vu=302,Ed=306,qc=1e3,us=1001,Jc=1002,jc=1003,Ad=1006,Td=1008,Pd=1009,Cd=1014,Zo=1015,qo=1023,Id=1029,hs=2300,Jo=2301,Vo=2302,$c=2303,Kc=2400,Qc=2401,eu=2402,Mu="",Kt="srgb",tu="srgb-linear",nu="linear",Ho="srgb",Wo=7680,Fd=519,Rd=35044,qn=2e3,jo=2001;kh={},$o=null;fy={[kc]:Xc,[Vc]:Yc,[Hc]:Zc,[Yo]:Wc,[Xc]:kc,[Yc]:Vc,[Zc]:Hc,[Wc]:Yo},Jn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let r=i[e];if(r!==void 0){let o=r.indexOf(t);o!==-1&&r.splice(o,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let r=i.slice(0);for(let o=0,a=r.length;o<a;o++)r[o].call(this,e);e.target=null}}},bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],d2=Math.PI/180,hy=180/Math.PI;Oe=class n{static{n.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Te(this.x,e.x,t.x),this.y=Te(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Te(this.x,e,t),this.y=Te(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Te(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Te(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),r=Math.sin(t),o=this.x-e.x,a=this.y-e.y;return this.x=o*i-a*r+e.x,this.y=o*r+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Qt=class{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,o,a,c){let u=i[r+0],h=i[r+1],d=i[r+2],p=i[r+3],_=o[a+0],g=o[a+1],x=o[a+2],b=o[a+3];if(p!==b||u!==_||h!==g||d!==x){let S=u*_+h*g+d*x+p*b;S<0&&(_=-_,g=-g,x=-x,b=-b,S=-S);let T=1-c;if(S<.9995){let E=Math.acos(S),A=Math.sin(E);T=Math.sin(T*E)/A,c=Math.sin(c*E)/A,u=u*T+_*c,h=h*T+g*c,d=d*T+x*c,p=p*T+b*c}else{u=u*T+_*c,h=h*T+g*c,d=d*T+x*c,p=p*T+b*c;let E=1/Math.sqrt(u*u+h*h+d*d+p*p);u*=E,h*=E,d*=E,p*=E}}e[t]=u,e[t+1]=h,e[t+2]=d,e[t+3]=p}static multiplyQuaternionsFlat(e,t,i,r,o,a){let c=i[r],u=i[r+1],h=i[r+2],d=i[r+3],p=o[a],_=o[a+1],g=o[a+2],x=o[a+3];return e[t]=c*x+d*p+u*g-h*_,e[t+1]=u*x+d*_+h*p-c*g,e[t+2]=h*x+d*g+c*_-u*p,e[t+3]=d*x-c*p-u*_-h*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,r=e._y,o=e._z,a=e._order,c=Math.cos,u=Math.sin,h=c(i/2),d=c(r/2),p=c(o/2),_=u(i/2),g=u(r/2),x=u(o/2);switch(a){case"XYZ":this._x=_*d*p+h*g*x,this._y=h*g*p-_*d*x,this._z=h*d*x+_*g*p,this._w=h*d*p-_*g*x;break;case"YXZ":this._x=_*d*p+h*g*x,this._y=h*g*p-_*d*x,this._z=h*d*x-_*g*p,this._w=h*d*p+_*g*x;break;case"ZXY":this._x=_*d*p-h*g*x,this._y=h*g*p+_*d*x,this._z=h*d*x+_*g*p,this._w=h*d*p-_*g*x;break;case"ZYX":this._x=_*d*p-h*g*x,this._y=h*g*p+_*d*x,this._z=h*d*x-_*g*p,this._w=h*d*p+_*g*x;break;case"YZX":this._x=_*d*p+h*g*x,this._y=h*g*p+_*d*x,this._z=h*d*x-_*g*p,this._w=h*d*p-_*g*x;break;case"XZY":this._x=_*d*p-h*g*x,this._y=h*g*p-_*d*x,this._z=h*d*x+_*g*p,this._w=h*d*p+_*g*x;break;default:lt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],r=t[4],o=t[8],a=t[1],c=t[5],u=t[9],h=t[2],d=t[6],p=t[10],_=i+c+p;if(_>0){let g=.5/Math.sqrt(_+1);this._w=.25/g,this._x=(d-u)*g,this._y=(o-h)*g,this._z=(a-r)*g}else if(i>c&&i>p){let g=2*Math.sqrt(1+i-c-p);this._w=(d-u)/g,this._x=.25*g,this._y=(r+a)/g,this._z=(o+h)/g}else if(c>p){let g=2*Math.sqrt(1+c-i-p);this._w=(o-h)/g,this._x=(r+a)/g,this._y=.25*g,this._z=(u+d)/g}else{let g=2*Math.sqrt(1+p-i-c);this._w=(a-r)/g,this._x=(o+h)/g,this._y=(u+d)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Te(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,r=e._y,o=e._z,a=e._w,c=t._x,u=t._y,h=t._z,d=t._w;return this._x=i*d+a*c+r*h-o*u,this._y=r*d+a*u+o*c-i*h,this._z=o*d+a*h+i*u-r*c,this._w=a*d-i*c-r*u-o*h,this._onChangeCallback(),this}slerp(e,t){let i=e._x,r=e._y,o=e._z,a=e._w,c=this.dot(e);c<0&&(i=-i,r=-r,o=-o,a=-a,c=-c);let u=1-t;if(c<.9995){let h=Math.acos(c),d=Math.sin(h);u=Math.sin(u*h)/d,t=Math.sin(t*h)/d,this._x=this._x*u+i*t,this._y=this._y*u+r*t,this._z=this._z*u+o*t,this._w=this._w*u+a*t,this._onChangeCallback()}else this._x=this._x*u+i*t,this._y=this._y*u+r*t,this._z=this._z*u+o*t,this._w=this._w*u+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),o=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),o*Math.sin(t),o*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class n{static{n.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,r=this.z,o=e.elements;return this.x=o[0]*t+o[3]*i+o[6]*r,this.y=o[1]*t+o[4]*i+o[7]*r,this.z=o[2]*t+o[5]*i+o[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,o=e.elements,a=1/(o[3]*t+o[7]*i+o[11]*r+o[15]);return this.x=(o[0]*t+o[4]*i+o[8]*r+o[12])*a,this.y=(o[1]*t+o[5]*i+o[9]*r+o[13])*a,this.z=(o[2]*t+o[6]*i+o[10]*r+o[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,r=this.z,o=e.x,a=e.y,c=e.z,u=e.w,h=2*(a*r-c*i),d=2*(c*t-o*r),p=2*(o*i-a*t);return this.x=t+u*h+a*p-c*d,this.y=i+u*d+c*h-o*p,this.z=r+u*p+o*d-a*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,r=this.z,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*r,this.y=o[1]*t+o[5]*i+o[9]*r,this.z=o[2]*t+o[6]*i+o[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Te(this.x,e.x,t.x),this.y=Te(this.y,e.y,t.y),this.z=Te(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Te(this.x,e,t),this.y=Te(this.y,e,t),this.z=Te(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Te(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,r=e.y,o=e.z,a=t.x,c=t.y,u=t.z;return this.x=r*u-o*c,this.y=o*a-i*u,this.z=i*c-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return gc.copy(this).projectOnVector(e),this.sub(gc)}reflect(e){return this.sub(gc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Te(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},gc=new B,Xh=new Qt,Ae=class n{static{n.prototype.isMatrix3=!0}constructor(e,t,i,r,o,a,c,u,h){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,o,a,c,u,h)}set(e,t,i,r,o,a,c,u,h){let d=this.elements;return d[0]=e,d[1]=r,d[2]=c,d[3]=t,d[4]=o,d[5]=u,d[6]=i,d[7]=a,d[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,o=this.elements,a=i[0],c=i[3],u=i[6],h=i[1],d=i[4],p=i[7],_=i[2],g=i[5],x=i[8],b=r[0],S=r[3],T=r[6],E=r[1],A=r[4],P=r[7],I=r[2],R=r[5],D=r[8];return o[0]=a*b+c*E+u*I,o[3]=a*S+c*A+u*R,o[6]=a*T+c*P+u*D,o[1]=h*b+d*E+p*I,o[4]=h*S+d*A+p*R,o[7]=h*T+d*P+p*D,o[2]=_*b+g*E+x*I,o[5]=_*S+g*A+x*R,o[8]=_*T+g*P+x*D,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],r=e[2],o=e[3],a=e[4],c=e[5],u=e[6],h=e[7],d=e[8];return t*a*d-t*c*h-i*o*d+i*c*u+r*o*h-r*a*u}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],o=e[3],a=e[4],c=e[5],u=e[6],h=e[7],d=e[8],p=d*a-c*h,_=c*u-d*o,g=h*o-a*u,x=t*p+i*_+r*g;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let b=1/x;return e[0]=p*b,e[1]=(r*h-d*i)*b,e[2]=(c*i-r*a)*b,e[3]=_*b,e[4]=(d*t-r*u)*b,e[5]=(r*o-c*t)*b,e[6]=g*b,e[7]=(i*u-h*t)*b,e[8]=(a*t-i*o)*b,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,o,a,c){let u=Math.cos(o),h=Math.sin(o);return this.set(i*u,i*h,-i*(u*a+h*c)+a+e,-r*h,r*u,-r*(-h*a+u*c)+c+t,0,0,1),this}scale(e,t){return _r("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(yc.makeScale(e,t)),this}rotate(e){return _r("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(yc.makeRotation(-e)),this}translate(e,t){return _r("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(yc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},yc=new Ae,Vh=new Ae().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hh=new Ae().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);kt=py();Ko=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ir===void 0&&(ir=iu("canvas")),ir.width=e.width,ir.height=e.height;let r=ir.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=ir}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=iu("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let r=i.getImageData(0,0,e.width,e.height),o=r.data;for(let a=0;a<o.length;a++)o[a]=bn(o[a]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(bn(t[i]/255)*255):t[i]=bn(t[i]);return{data:t,width:e.width,height:e.height}}else return lt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},my=0,Qo=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:my++}),this.uuid=bs(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let o;if(Array.isArray(r)){o=[];for(let a=0,c=r.length;a<c;a++)r[a].isDataTexture?o.push(xc(r[a].image)):o.push(xc(r[a]))}else o=xc(r);i.url=o}return t||(e.images[this.uuid]=i),i}};_y=0,vc=new B,Ci=class n extends Jn{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=us,r=us,o=Ad,a=Td,c=qo,u=Pd,h=n.DEFAULT_ANISOTROPY,d=Mu){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_y++}),this.uuid=bs(),this.name="",this.source=new Qo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=o,this.minFilter=a,this.anisotropy=h,this.format=c,this.internalFormat=null,this.type=u,this.offset=new Oe(0,0),this.repeat=new Oe(1,1),this.center=new Oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ae,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(vc).x}get height(){return this.source.getSize(vc).y}get depth(){return this.source.getSize(vc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){lt(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){lt(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==xu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case qc:e.x=e.x-Math.floor(e.x);break;case us:e.x=e.x<0?0:1;break;case Jc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case qc:e.y=e.y-Math.floor(e.y);break;case us:e.y=e.y<0?0:1;break;case Jc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ci.DEFAULT_IMAGE=null;Ci.DEFAULT_MAPPING=xu;Ci.DEFAULT_ANISOTROPY=1;xr=class n{static{n.prototype.isVector4=!0}constructor(e=0,t=0,i=0,r=1){this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,o=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*r+a[12]*o,this.y=a[1]*t+a[5]*i+a[9]*r+a[13]*o,this.z=a[2]*t+a[6]*i+a[10]*r+a[14]*o,this.w=a[3]*t+a[7]*i+a[11]*r+a[15]*o,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,o,u=e.elements,h=u[0],d=u[4],p=u[8],_=u[1],g=u[5],x=u[9],b=u[2],S=u[6],T=u[10];if(Math.abs(d-_)<.01&&Math.abs(p-b)<.01&&Math.abs(x-S)<.01){if(Math.abs(d+_)<.1&&Math.abs(p+b)<.1&&Math.abs(x+S)<.1&&Math.abs(h+g+T-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let A=(h+1)/2,P=(g+1)/2,I=(T+1)/2,R=(d+_)/4,D=(p+b)/4,N=(x+S)/4;return A>P&&A>I?A<.01?(i=0,r=.707106781,o=.707106781):(i=Math.sqrt(A),r=R/i,o=D/i):P>I?P<.01?(i=.707106781,r=0,o=.707106781):(r=Math.sqrt(P),i=R/r,o=N/r):I<.01?(i=.707106781,r=.707106781,o=0):(o=Math.sqrt(I),i=D/o,r=N/o),this.set(i,r,o,t),this}let E=Math.sqrt((S-x)*(S-x)+(p-b)*(p-b)+(_-d)*(_-d));return Math.abs(E)<.001&&(E=1),this.x=(S-x)/E,this.y=(p-b)/E,this.z=(_-d)/E,this.w=Math.acos((h+g+T-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Te(this.x,e.x,t.x),this.y=Te(this.y,e.y,t.y),this.z=Te(this.z,e.z,t.z),this.w=Te(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Te(this.x,e,t),this.y=Te(this.y,e,t),this.z=Te(this.z,e,t),this.w=Te(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Te(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Me=class n{static{n.prototype.isMatrix4=!0}constructor(e,t,i,r,o,a,c,u,h,d,p,_,g,x,b,S){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,o,a,c,u,h,d,p,_,g,x,b,S)}set(e,t,i,r,o,a,c,u,h,d,p,_,g,x,b,S){let T=this.elements;return T[0]=e,T[4]=t,T[8]=i,T[12]=r,T[1]=o,T[5]=a,T[9]=c,T[13]=u,T[2]=h,T[6]=d,T[10]=p,T[14]=_,T[3]=g,T[7]=x,T[11]=b,T[15]=S,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,r=1/rr.setFromMatrixColumn(e,0).length(),o=1/rr.setFromMatrixColumn(e,1).length(),a=1/rr.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*o,t[5]=i[5]*o,t[6]=i[6]*o,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,r=e.y,o=e.z,a=Math.cos(i),c=Math.sin(i),u=Math.cos(r),h=Math.sin(r),d=Math.cos(o),p=Math.sin(o);if(e.order==="XYZ"){let _=a*d,g=a*p,x=c*d,b=c*p;t[0]=u*d,t[4]=-u*p,t[8]=h,t[1]=g+x*h,t[5]=_-b*h,t[9]=-c*u,t[2]=b-_*h,t[6]=x+g*h,t[10]=a*u}else if(e.order==="YXZ"){let _=u*d,g=u*p,x=h*d,b=h*p;t[0]=_+b*c,t[4]=x*c-g,t[8]=a*h,t[1]=a*p,t[5]=a*d,t[9]=-c,t[2]=g*c-x,t[6]=b+_*c,t[10]=a*u}else if(e.order==="ZXY"){let _=u*d,g=u*p,x=h*d,b=h*p;t[0]=_-b*c,t[4]=-a*p,t[8]=x+g*c,t[1]=g+x*c,t[5]=a*d,t[9]=b-_*c,t[2]=-a*h,t[6]=c,t[10]=a*u}else if(e.order==="ZYX"){let _=a*d,g=a*p,x=c*d,b=c*p;t[0]=u*d,t[4]=x*h-g,t[8]=_*h+b,t[1]=u*p,t[5]=b*h+_,t[9]=g*h-x,t[2]=-h,t[6]=c*u,t[10]=a*u}else if(e.order==="YZX"){let _=a*u,g=a*h,x=c*u,b=c*h;t[0]=u*d,t[4]=b-_*p,t[8]=x*p+g,t[1]=p,t[5]=a*d,t[9]=-c*d,t[2]=-h*d,t[6]=g*p+x,t[10]=_-b*p}else if(e.order==="XZY"){let _=a*u,g=a*h,x=c*u,b=c*h;t[0]=u*d,t[4]=-p,t[8]=h*d,t[1]=_*p+b,t[5]=a*d,t[9]=g*p-x,t[2]=x*p-g,t[6]=c*d,t[10]=b*p+_}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(gy,e,yy)}lookAt(e,t,i){let r=this.elements;return zt.subVectors(e,t),zt.lengthSq()===0&&(zt.z=1),zt.normalize(),Hn.crossVectors(i,zt),Hn.lengthSq()===0&&(Math.abs(i.z)===1?zt.x+=1e-4:zt.z+=1e-4,zt.normalize(),Hn.crossVectors(i,zt)),Hn.normalize(),go.crossVectors(zt,Hn),r[0]=Hn.x,r[4]=go.x,r[8]=zt.x,r[1]=Hn.y,r[5]=go.y,r[9]=zt.y,r[2]=Hn.z,r[6]=go.z,r[10]=zt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,o=this.elements,a=i[0],c=i[4],u=i[8],h=i[12],d=i[1],p=i[5],_=i[9],g=i[13],x=i[2],b=i[6],S=i[10],T=i[14],E=i[3],A=i[7],P=i[11],I=i[15],R=r[0],D=r[4],N=r[8],U=r[12],G=r[1],Z=r[5],V=r[9],q=r[13],te=r[2],$=r[6],H=r[10],ae=r[14],de=r[3],_e=r[7],xe=r[11],be=r[15];return o[0]=a*R+c*G+u*te+h*de,o[4]=a*D+c*Z+u*$+h*_e,o[8]=a*N+c*V+u*H+h*xe,o[12]=a*U+c*q+u*ae+h*be,o[1]=d*R+p*G+_*te+g*de,o[5]=d*D+p*Z+_*$+g*_e,o[9]=d*N+p*V+_*H+g*xe,o[13]=d*U+p*q+_*ae+g*be,o[2]=x*R+b*G+S*te+T*de,o[6]=x*D+b*Z+S*$+T*_e,o[10]=x*N+b*V+S*H+T*xe,o[14]=x*U+b*q+S*ae+T*be,o[3]=E*R+A*G+P*te+I*de,o[7]=E*D+A*Z+P*$+I*_e,o[11]=E*N+A*V+P*H+I*xe,o[15]=E*U+A*q+P*ae+I*be,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],r=e[8],o=e[12],a=e[1],c=e[5],u=e[9],h=e[13],d=e[2],p=e[6],_=e[10],g=e[14],x=e[3],b=e[7],S=e[11],T=e[15],E=u*g-h*_,A=c*g-h*p,P=c*_-u*p,I=a*g-h*d,R=a*_-u*d,D=a*p-c*d;return t*(b*E-S*A+T*P)-i*(x*E-S*I+T*R)+r*(x*A-b*I+T*D)-o*(x*P-b*R+S*D)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],r=e[8],o=e[1],a=e[5],c=e[9],u=e[2],h=e[6],d=e[10];return t*(a*d-c*h)-i*(o*d-c*u)+r*(o*h-a*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],o=e[3],a=e[4],c=e[5],u=e[6],h=e[7],d=e[8],p=e[9],_=e[10],g=e[11],x=e[12],b=e[13],S=e[14],T=e[15],E=t*c-i*a,A=t*u-r*a,P=t*h-o*a,I=i*u-r*c,R=i*h-o*c,D=r*h-o*u,N=d*b-p*x,U=d*S-_*x,G=d*T-g*x,Z=p*S-_*b,V=p*T-g*b,q=_*T-g*S,te=E*q-A*V+P*Z+I*G-R*U+D*N;if(te===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let $=1/te;return e[0]=(c*q-u*V+h*Z)*$,e[1]=(r*V-i*q-o*Z)*$,e[2]=(b*D-S*R+T*I)*$,e[3]=(_*R-p*D-g*I)*$,e[4]=(u*G-a*q-h*U)*$,e[5]=(t*q-r*G+o*U)*$,e[6]=(S*P-x*D-T*A)*$,e[7]=(d*D-_*P+g*A)*$,e[8]=(a*V-c*G+h*N)*$,e[9]=(i*G-t*V-o*N)*$,e[10]=(x*R-b*P+T*E)*$,e[11]=(p*P-d*R-g*E)*$,e[12]=(c*U-a*Z-u*N)*$,e[13]=(t*Z-i*U+r*N)*$,e[14]=(b*A-x*I-S*E)*$,e[15]=(d*I-p*A+_*E)*$,this}scale(e){let t=this.elements,i=e.x,r=e.y,o=e.z;return t[0]*=i,t[4]*=r,t[8]*=o,t[1]*=i,t[5]*=r,t[9]*=o,t[2]*=i,t[6]*=r,t[10]*=o,t[3]*=i,t[7]*=r,t[11]*=o,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),r=Math.sin(t),o=1-i,a=e.x,c=e.y,u=e.z,h=o*a,d=o*c;return this.set(h*a+i,h*c-r*u,h*u+r*c,0,h*c+r*u,d*c+i,d*u-r*a,0,h*u-r*c,d*u+r*a,o*u*u+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,o,a){return this.set(1,i,o,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){let r=this.elements,o=t._x,a=t._y,c=t._z,u=t._w,h=o+o,d=a+a,p=c+c,_=o*h,g=o*d,x=o*p,b=a*d,S=a*p,T=c*p,E=u*h,A=u*d,P=u*p,I=i.x,R=i.y,D=i.z;return r[0]=(1-(b+T))*I,r[1]=(g+P)*I,r[2]=(x-A)*I,r[3]=0,r[4]=(g-P)*R,r[5]=(1-(_+T))*R,r[6]=(S+E)*R,r[7]=0,r[8]=(x+A)*D,r[9]=(S-E)*D,r[10]=(1-(_+b))*D,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let o=this.determinantAffine();if(o===0)return i.set(1,1,1),t.identity(),this;let a=rr.set(r[0],r[1],r[2]).length(),c=rr.set(r[4],r[5],r[6]).length(),u=rr.set(r[8],r[9],r[10]).length();o<0&&(a=-a),sn.copy(this);let h=1/a,d=1/c,p=1/u;return sn.elements[0]*=h,sn.elements[1]*=h,sn.elements[2]*=h,sn.elements[4]*=d,sn.elements[5]*=d,sn.elements[6]*=d,sn.elements[8]*=p,sn.elements[9]*=p,sn.elements[10]*=p,t.setFromRotationMatrix(sn),i.x=a,i.y=c,i.z=u,this}makePerspective(e,t,i,r,o,a,c=qn,u=!1){let h=this.elements,d=2*o/(t-e),p=2*o/(i-r),_=(t+e)/(t-e),g=(i+r)/(i-r),x,b;if(u)x=o/(a-o),b=a*o/(a-o);else if(c===qn)x=-(a+o)/(a-o),b=-2*a*o/(a-o);else if(c===jo)x=-a/(a-o),b=-a*o/(a-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+c);return h[0]=d,h[4]=0,h[8]=_,h[12]=0,h[1]=0,h[5]=p,h[9]=g,h[13]=0,h[2]=0,h[6]=0,h[10]=x,h[14]=b,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,t,i,r,o,a,c=qn,u=!1){let h=this.elements,d=2/(t-e),p=2/(i-r),_=-(t+e)/(t-e),g=-(i+r)/(i-r),x,b;if(u)x=1/(a-o),b=a/(a-o);else if(c===qn)x=-2/(a-o),b=-(a+o)/(a-o);else if(c===jo)x=-1/(a-o),b=-o/(a-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+c);return h[0]=d,h[4]=0,h[8]=0,h[12]=_,h[1]=0,h[5]=p,h[9]=0,h[13]=g,h[2]=0,h[6]=0,h[10]=x,h[14]=b,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},rr=new B,sn=new Me,gy=new B(0,0,0),yy=new B(1,1,1),Hn=new B,go=new B,zt=new B,Wh=new Me,Yh=new Qt,jn=class n{constructor(e=0,t=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let r=e.elements,o=r[0],a=r[4],c=r[8],u=r[1],h=r[5],d=r[9],p=r[2],_=r[6],g=r[10];switch(t){case"XYZ":this._y=Math.asin(Te(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,g),this._z=Math.atan2(-a,o)):(this._x=Math.atan2(_,h),this._z=0);break;case"YXZ":this._x=Math.asin(-Te(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(c,g),this._z=Math.atan2(u,h)):(this._y=Math.atan2(-p,o),this._z=0);break;case"ZXY":this._x=Math.asin(Te(_,-1,1)),Math.abs(_)<.9999999?(this._y=Math.atan2(-p,g),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(u,o));break;case"ZYX":this._y=Math.asin(-Te(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(_,g),this._z=Math.atan2(u,o)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(Te(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(-d,h),this._y=Math.atan2(-p,o)):(this._x=0,this._y=Math.atan2(c,g));break;case"XZY":this._z=Math.asin(-Te(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(_,h),this._y=Math.atan2(c,o)):(this._x=Math.atan2(-d,g),this._y=0);break;default:lt("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Wh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Wh,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Yh.setFromEuler(this),this.setFromQuaternion(Yh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};jn.DEFAULT_ORDER="XYZ";ea=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},xy=0,Zh=new B,sr=new Qt,gn=new Me,yo=new B,rs=new B,vy=new B,My=new Qt,qh=new B(1,0,0),Jh=new B(0,1,0),jh=new B(0,0,1),$h={type:"added"},by={type:"removed"},or={type:"childadded",child:null},Mc={type:"childremoved",child:null},hn=class n extends Jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xy++}),this.uuid=bs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new B,t=new jn,i=new Qt,r=new B(1,1,1);function o(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(o),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Me},normalMatrix:{value:new Ae}}),this.matrix=new Me,this.matrixWorld=new Me,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ea,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return sr.setFromAxisAngle(e,t),this.quaternion.multiply(sr),this}rotateOnWorldAxis(e,t){return sr.setFromAxisAngle(e,t),this.quaternion.premultiply(sr),this}rotateX(e){return this.rotateOnAxis(qh,e)}rotateY(e){return this.rotateOnAxis(Jh,e)}rotateZ(e){return this.rotateOnAxis(jh,e)}translateOnAxis(e,t){return Zh.copy(e).applyQuaternion(this.quaternion),this.position.add(Zh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(qh,e)}translateY(e){return this.translateOnAxis(Jh,e)}translateZ(e){return this.translateOnAxis(jh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(gn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?yo.copy(e):yo.set(e,t,i);let r=this.parent;this.updateWorldMatrix(!0,!1),rs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?gn.lookAt(rs,yo,this.up):gn.lookAt(yo,rs,this.up),this.quaternion.setFromRotationMatrix(gn),r&&(gn.extractRotation(r.matrixWorld),sr.setFromRotationMatrix(gn),this.quaternion.premultiply(sr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent($h),or.child=e,this.dispatchEvent(or),or.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(by),Mc.child=e,this.dispatchEvent(Mc),Mc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),gn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),gn.multiply(e.parent.matrixWorld)),e.applyMatrix4(gn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent($h),or.child=e,this.dispatchEvent(or),or.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rs,e,vy),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(rs,My,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,r=e.z,o=this.matrix.elements;o[12]+=t-o[0]*t-o[4]*i-o[8]*r,o[13]+=i-o[1]*t-o[5]*i-o[9]*r,o[14]+=r-o[2]*t-o[6]*i-o[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let o=this.children;for(let a=0,c=o.length;a<c;a++)o[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(c=>({...c,boundingBox:c.boundingBox?c.boundingBox.toJSON():void 0,boundingSphere:c.boundingSphere?c.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(c=>({...c})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function o(c,u){return c[u.uuid]===void 0&&(c[u.uuid]=u.toJSON(e)),u.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=o(e.geometries,this.geometry);let c=this.geometry.parameters;if(c!==void 0&&c.shapes!==void 0){let u=c.shapes;if(Array.isArray(u))for(let h=0,d=u.length;h<d;h++){let p=u[h];o(e.shapes,p)}else o(e.shapes,u)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let c=[];for(let u=0,h=this.material.length;u<h;u++)c.push(o(e.materials,this.material[u]));r.material=c}else r.material=o(e.materials,this.material);if(this.children.length>0){r.children=[];for(let c=0;c<this.children.length;c++)r.children.push(this.children[c].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let c=0;c<this.animations.length;c++){let u=this.animations[c];r.animations.push(o(e.animations,u))}}if(t){let c=a(e.geometries),u=a(e.materials),h=a(e.textures),d=a(e.images),p=a(e.shapes),_=a(e.skeletons),g=a(e.animations),x=a(e.nodes);c.length>0&&(i.geometries=c),u.length>0&&(i.materials=u),h.length>0&&(i.textures=h),d.length>0&&(i.images=d),p.length>0&&(i.shapes=p),_.length>0&&(i.skeletons=_),g.length>0&&(i.animations=g),x.length>0&&(i.nodes=x)}return i.object=r,i;function a(c){let u=[];for(let h in c){let d=c[h];delete d.metadata,u.push(d)}return u}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let r=e.children[i];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};hn.DEFAULT_UP=new B(0,1,0);hn.DEFAULT_MATRIX_AUTO_UPDATE=!0;hn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;Nd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wn={h:0,s:0,l:0},xo={h:0,s:0,l:0};st=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Kt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,kt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,r=kt.workingColorSpace){return this.r=e,this.g=t,this.b=i,kt.colorSpaceToWorking(this,r),this}setHSL(e,t,i,r=kt.workingColorSpace){if(e=dy(e,1),t=Te(t,0,1),i=Te(i,0,1),t===0)this.r=this.g=this.b=i;else{let o=i<=.5?i*(1+t):i+t-i*t,a=2*i-o;this.r=bc(a,o,e+1/3),this.g=bc(a,o,e),this.b=bc(a,o,e-1/3)}return kt.colorSpaceToWorking(this,r),this}setStyle(e,t=Kt){function i(o){o!==void 0&&parseFloat(o)<1&&lt("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let o,a=r[1],c=r[2];switch(a){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return i(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,t);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return i(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,t);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return i(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,t);break;default:lt("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let o=r[1],a=o.length;if(a===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(o,16),t);lt("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Kt){let i=Nd[e.toLowerCase()];return i!==void 0?this.setHex(i,t):lt("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=bn(e.r),this.g=bn(e.g),this.b=bn(e.b),this}copyLinearToSRGB(e){return this.r=gr(e.r),this.g=gr(e.g),this.b=gr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Kt){return kt.workingToColorSpace(St.copy(this),e),Math.round(Te(St.r*255,0,255))*65536+Math.round(Te(St.g*255,0,255))*256+Math.round(Te(St.b*255,0,255))}getHexString(e=Kt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=kt.workingColorSpace){kt.workingToColorSpace(St.copy(this),t);let i=St.r,r=St.g,o=St.b,a=Math.max(i,r,o),c=Math.min(i,r,o),u,h,d=(c+a)/2;if(c===a)u=0,h=0;else{let p=a-c;switch(h=d<=.5?p/(a+c):p/(2-a-c),a){case i:u=(r-o)/p+(r<o?6:0);break;case r:u=(o-i)/p+2;break;case o:u=(i-r)/p+4;break}u/=6}return e.h=u,e.s=h,e.l=d,e}getRGB(e,t=kt.workingColorSpace){return kt.workingToColorSpace(St.copy(this),t),e.r=St.r,e.g=St.g,e.b=St.b,e}getStyle(e=Kt){kt.workingToColorSpace(St.copy(this),e);let t=St.r,i=St.g,r=St.b;return e!==Kt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Wn),this.setHSL(Wn.h+e,Wn.s+t,Wn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Wn),e.getHSL(xo);let i=_c(Wn.h,xo.h,t),r=_c(Wn.s,xo.s,t),o=_c(Wn.l,xo.l,t);return this.setHSL(i,r,o),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,r=this.b,o=e.elements;return this.r=o[0]*t+o[3]*i+o[6]*r,this.g=o[1]*t+o[4]*i+o[7]*r,this.b=o[2]*t+o[5]*i+o[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},St=new st;st.NAMES=Nd;on=new B,yn=new B,Sc=new B,xn=new B,ar=new B,lr=new B,Kh=new B,wc=new B,Ec=new B,Ac=new B,Tc=new xr,Pc=new xr,Cc=new xr,Et=class n{constructor(e=new B,t=new B,i=new B){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),on.subVectors(e,t),r.cross(on);let o=r.lengthSq();return o>0?r.multiplyScalar(1/Math.sqrt(o)):r.set(0,0,0)}static getBarycoord(e,t,i,r,o){on.subVectors(r,t),yn.subVectors(i,t),Sc.subVectors(e,t);let a=on.dot(on),c=on.dot(yn),u=on.dot(Sc),h=yn.dot(yn),d=yn.dot(Sc),p=a*h-c*c;if(p===0)return o.set(0,0,0),null;let _=1/p,g=(h*u-c*d)*_,x=(a*d-c*u)*_;return o.set(1-g-x,x,g)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,xn)===null?!1:xn.x>=0&&xn.y>=0&&xn.x+xn.y<=1}static getInterpolation(e,t,i,r,o,a,c,u){return this.getBarycoord(e,t,i,r,xn)===null?(u.x=0,u.y=0,"z"in u&&(u.z=0),"w"in u&&(u.w=0),null):(u.setScalar(0),u.addScaledVector(o,xn.x),u.addScaledVector(a,xn.y),u.addScaledVector(c,xn.z),u)}static getInterpolatedAttribute(e,t,i,r,o,a){return Tc.setScalar(0),Pc.setScalar(0),Cc.setScalar(0),Tc.fromBufferAttribute(e,t),Pc.fromBufferAttribute(e,i),Cc.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Tc,o.x),a.addScaledVector(Pc,o.y),a.addScaledVector(Cc,o.z),a}static isFrontFacing(e,t,i,r){return on.subVectors(i,t),yn.subVectors(e,t),on.cross(yn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return on.subVectors(this.c,this.b),yn.subVectors(this.a,this.b),on.cross(yn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,o){return n.getInterpolation(e,this.a,this.b,this.c,t,i,r,o)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,r=this.b,o=this.c,a,c;ar.subVectors(r,i),lr.subVectors(o,i),wc.subVectors(e,i);let u=ar.dot(wc),h=lr.dot(wc);if(u<=0&&h<=0)return t.copy(i);Ec.subVectors(e,r);let d=ar.dot(Ec),p=lr.dot(Ec);if(d>=0&&p<=d)return t.copy(r);let _=u*p-d*h;if(_<=0&&u>=0&&d<=0)return a=u/(u-d),t.copy(i).addScaledVector(ar,a);Ac.subVectors(e,o);let g=ar.dot(Ac),x=lr.dot(Ac);if(x>=0&&g<=x)return t.copy(o);let b=g*h-u*x;if(b<=0&&h>=0&&x<=0)return c=h/(h-x),t.copy(i).addScaledVector(lr,c);let S=d*x-g*p;if(S<=0&&p-d>=0&&g-x>=0)return Kh.subVectors(o,r),c=(p-d)/(p-d+(g-x)),t.copy(r).addScaledVector(Kh,c);let T=1/(S+b+_);return a=b*T,c=_*T,t.copy(i).addScaledVector(ar,a).addScaledVector(lr,c)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Fe=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(an.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(an.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=an.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let o=i.getAttribute("position");if(t===!0&&o!==void 0&&e.isInstancedMesh!==!0)for(let a=0,c=o.count;a<c;a++)e.isMesh===!0?e.getVertexPosition(a,an):an.fromBufferAttribute(o,a),an.applyMatrix4(e.matrixWorld),this.expandByPoint(an);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),vo.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),vo.copy(i.boundingBox)),vo.applyMatrix4(e.matrixWorld),this.union(vo)}let r=e.children;for(let o=0,a=r.length;o<a;o++)this.expandByObject(r[o],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,an),an.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ss),Mo.subVectors(this.max,ss),cr.subVectors(e.a,ss),ur.subVectors(e.b,ss),fr.subVectors(e.c,ss),Yn.subVectors(ur,cr),Zn.subVectors(fr,ur),Si.subVectors(cr,fr);let t=[0,-Yn.z,Yn.y,0,-Zn.z,Zn.y,0,-Si.z,Si.y,Yn.z,0,-Yn.x,Zn.z,0,-Zn.x,Si.z,0,-Si.x,-Yn.y,Yn.x,0,-Zn.y,Zn.x,0,-Si.y,Si.x,0];return!Ic(t,cr,ur,fr,Mo)||(t=[1,0,0,0,1,0,0,0,1],!Ic(t,cr,ur,fr,Mo))?!1:(bo.crossVectors(Yn,Zn),t=[bo.x,bo.y,bo.z],Ic(t,cr,ur,fr,Mo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,an).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(an).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(vn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),vn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),vn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),vn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),vn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),vn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),vn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),vn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(vn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},vn=[new B,new B,new B,new B,new B,new B,new B,new B],an=new B,vo=new Fe,cr=new B,ur=new B,fr=new B,Yn=new B,Zn=new B,Si=new B,ss=new B,Mo=new B,bo=new B,wi=new B;ht=new B,So=new Oe,Sy=0,yt=class extends Jn{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Sy++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Rd,this.updateRanges=[],this.gpuType=Zo,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,o=this.itemSize;r<o;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)So.fromBufferAttribute(this,t),So.applyMatrix3(e),this.setXY(t,So.x,So.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)ht.fromBufferAttribute(this,t),ht.applyMatrix3(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)ht.fromBufferAttribute(this,t),ht.applyMatrix4(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)ht.fromBufferAttribute(this,t),ht.applyNormalMatrix(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)ht.fromBufferAttribute(this,t),ht.transformDirection(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=is(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Lt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=is(t,this.array)),t}setX(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=is(t,this.array)),t}setY(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=is(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=is(t,this.array)),t}setW(e,t){return this.normalized&&(t=Lt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),i=Lt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),i=Lt(i,this.array),r=Lt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,o){return e*=this.itemSize,this.normalized&&(t=Lt(t,this.array),i=Lt(i,this.array),r=Lt(r,this.array),o=Lt(o,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=o,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}},ta=class extends yt{constructor(e,t,i){super(new Uint16Array(e),t,i)}},na=class extends yt{constructor(e,t,i){super(new Uint32Array(e),t,i)}},Sn=class extends yt{constructor(e,t,i){super(new Float32Array(e),t,i)}},wy=new Fe,os=new B,Fc=new B,Xt=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):wy.setFromPoints(e).getCenter(i);let r=0;for(let o=0,a=e.length;o<a;o++)r=Math.max(r,i.distanceToSquared(e[o]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;os.subVectors(e,this.center);let t=os.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(os,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Fc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(os.copy(e.center).add(Fc)),this.expandByPoint(os.copy(e.center).sub(Fc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ey=0,$t=new Me,Rc=new hn,hr=new B,Ut=new Fe,as=new Fe,_t=new B,Vt=class n extends Jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ey++}),this.uuid=bs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(cy(e)?na:ta)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let o=new Ae().getNormalMatrix(e);i.applyNormalMatrix(o),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return $t.makeRotationFromQuaternion(e),this.applyMatrix4($t),this}rotateX(e){return $t.makeRotationX(e),this.applyMatrix4($t),this}rotateY(e){return $t.makeRotationY(e),this.applyMatrix4($t),this}rotateZ(e){return $t.makeRotationZ(e),this.applyMatrix4($t),this}translate(e,t,i){return $t.makeTranslation(e,t,i),this.applyMatrix4($t),this}scale(e,t,i){return $t.makeScale(e,t,i),this.applyMatrix4($t),this}lookAt(e){return Rc.lookAt(e),Rc.updateMatrix(),this.applyMatrix4(Rc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hr).negate(),this.translate(hr.x,hr.y,hr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let r=0,o=e.length;r<o;r++){let a=e[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Sn(i,3))}else{let i=Math.min(e.length,t.count);for(let r=0;r<i;r++){let o=e[r];t.setXYZ(r,o.x,o.y,o.z||0)}e.length>t.count&&lt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fe);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){let o=t[i];Ut.setFromBufferAttribute(o),this.morphTargetsRelative?(_t.addVectors(this.boundingBox.min,Ut.min),this.boundingBox.expandByPoint(_t),_t.addVectors(this.boundingBox.max,Ut.max),this.boundingBox.expandByPoint(_t)):(this.boundingBox.expandByPoint(Ut.min),this.boundingBox.expandByPoint(Ut.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Xt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){let i=this.boundingSphere.center;if(Ut.setFromBufferAttribute(e),t)for(let o=0,a=t.length;o<a;o++){let c=t[o];as.setFromBufferAttribute(c),this.morphTargetsRelative?(_t.addVectors(Ut.min,as.min),Ut.expandByPoint(_t),_t.addVectors(Ut.max,as.max),Ut.expandByPoint(_t)):(Ut.expandByPoint(as.min),Ut.expandByPoint(as.max))}Ut.getCenter(i);let r=0;for(let o=0,a=e.count;o<a;o++)_t.fromBufferAttribute(e,o),r=Math.max(r,i.distanceToSquared(_t));if(t)for(let o=0,a=t.length;o<a;o++){let c=t[o],u=this.morphTargetsRelative;for(let h=0,d=c.count;h<d;h++)_t.fromBufferAttribute(c,h),u&&(hr.fromBufferAttribute(e,h),_t.add(hr)),r=Math.max(r,i.distanceToSquared(_t))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,r=t.normal,o=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new yt(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let c=[],u=[];for(let N=0;N<i.count;N++)c[N]=new B,u[N]=new B;let h=new B,d=new B,p=new B,_=new Oe,g=new Oe,x=new Oe,b=new B,S=new B;function T(N,U,G){h.fromBufferAttribute(i,N),d.fromBufferAttribute(i,U),p.fromBufferAttribute(i,G),_.fromBufferAttribute(o,N),g.fromBufferAttribute(o,U),x.fromBufferAttribute(o,G),d.sub(h),p.sub(h),g.sub(_),x.sub(_);let Z=1/(g.x*x.y-x.x*g.y);isFinite(Z)&&(b.copy(d).multiplyScalar(x.y).addScaledVector(p,-g.y).multiplyScalar(Z),S.copy(p).multiplyScalar(g.x).addScaledVector(d,-x.x).multiplyScalar(Z),c[N].add(b),c[U].add(b),c[G].add(b),u[N].add(S),u[U].add(S),u[G].add(S))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let N=0,U=E.length;N<U;++N){let G=E[N],Z=G.start,V=G.count;for(let q=Z,te=Z+V;q<te;q+=3)T(e.getX(q+0),e.getX(q+1),e.getX(q+2))}let A=new B,P=new B,I=new B,R=new B;function D(N){I.fromBufferAttribute(r,N),R.copy(I);let U=c[N];A.copy(U),A.sub(I.multiplyScalar(I.dot(U))).normalize(),P.crossVectors(R,U);let Z=P.dot(u[N])<0?-1:1;a.setXYZW(N,A.x,A.y,A.z,Z)}for(let N=0,U=E.length;N<U;++N){let G=E[N],Z=G.start,V=G.count;for(let q=Z,te=Z+V;q<te;q+=3)D(e.getX(q+0)),D(e.getX(q+1)),D(e.getX(q+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new yt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let _=0,g=i.count;_<g;_++)i.setXYZ(_,0,0,0);let r=new B,o=new B,a=new B,c=new B,u=new B,h=new B,d=new B,p=new B;if(e)for(let _=0,g=e.count;_<g;_+=3){let x=e.getX(_+0),b=e.getX(_+1),S=e.getX(_+2);r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,b),a.fromBufferAttribute(t,S),d.subVectors(a,o),p.subVectors(r,o),d.cross(p),c.fromBufferAttribute(i,x),u.fromBufferAttribute(i,b),h.fromBufferAttribute(i,S),c.add(d),u.add(d),h.add(d),i.setXYZ(x,c.x,c.y,c.z),i.setXYZ(b,u.x,u.y,u.z),i.setXYZ(S,h.x,h.y,h.z)}else for(let _=0,g=t.count;_<g;_+=3)r.fromBufferAttribute(t,_+0),o.fromBufferAttribute(t,_+1),a.fromBufferAttribute(t,_+2),d.subVectors(a,o),p.subVectors(r,o),d.cross(p),i.setXYZ(_+0,d.x,d.y,d.z),i.setXYZ(_+1,d.x,d.y,d.z),i.setXYZ(_+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)_t.fromBufferAttribute(e,t),_t.normalize(),e.setXYZ(t,_t.x,_t.y,_t.z)}toNonIndexed(){function e(c,u){let h=c.array,d=c.itemSize,p=c.normalized,_=new h.constructor(u.length*d),g=0,x=0;for(let b=0,S=u.length;b<S;b++){c.isInterleavedBufferAttribute?g=u[b]*c.data.stride+c.offset:g=u[b]*d;for(let T=0;T<d;T++)_[x++]=h[g++]}return new yt(_,d,p)}if(this.index===null)return lt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,r=this.attributes;for(let c in r){let u=r[c],h=e(u,i);t.setAttribute(c,h)}let o=this.morphAttributes;for(let c in o){let u=[],h=o[c];for(let d=0,p=h.length;d<p;d++){let _=h[d],g=e(_,i);u.push(g)}t.morphAttributes[c]=u}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let c=0,u=a.length;c<u;c++){let h=a[c];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let u=this.parameters;for(let h in u)u[h]!==void 0&&(e[h]=u[h]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let u in i){let h=i[u];e.data.attributes[u]=h.toJSON(e.data)}let r={},o=!1;for(let u in this.morphAttributes){let h=this.morphAttributes[u],d=[];for(let p=0,_=h.length;p<_;p++){let g=h[p];d.push(g.toJSON(e.data))}d.length>0&&(r[u]=d,o=!0)}o&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let c=this.boundingSphere;return c!==null&&(e.data.boundingSphere=c.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let r=e.attributes;for(let h in r){let d=r[h];this.setAttribute(h,d.clone(t))}let o=e.morphAttributes;for(let h in o){let d=[],p=o[h];for(let _=0,g=p.length;_<g;_++)d.push(p[_].clone(t));this.morphAttributes[h]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let h=0,d=a.length;h<d;h++){let p=a[h];this.addGroup(p.start,p.count,p.materialIndex)}let c=e.boundingBox;c!==null&&(this.boundingBox=c.clone());let u=e.boundingSphere;return u!==null&&(this.boundingSphere=u.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Lc=new B,Ay=new B,Ty=new Ae,Dt=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let r=Lc.subVectors(i,t).cross(Ay.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let r=e.delta(Lc),o=this.normal.dot(r);if(o===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/o;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Ty.getNormalMatrix(e),r=this.coplanarPoint(Lc).applyMatrix4(e),o=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(o),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Py=0,vr=class extends Jn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Py++}),this.uuid=bs(),this.name="",this.type="Material",this.blending=yd,this.side=Sr,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=vd,this.blendDst=Md,this.blendEquation=xd,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new st(0,0,0),this.blendAlpha=0,this.depthFunc=Yo,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Fd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Wo,this.stencilZFail=Wo,this.stencilZPass=Wo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){lt(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){lt(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector2&&i&&i.isVector2||r&&r.isEuler&&i&&i.isEuler||r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(o=>o.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(o){let a=[];for(let c in o){let u=o[c];delete u.metadata,a.push(u)}return a}if(t){let o=r(e.textures),a=r(e.images);o.length>0&&(i.textures=o),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new st().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Dt().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Oe().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Oe().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let r=t.length;i=new Array(r);for(let o=0;o!==r;++o)i[o]=t[o].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Mn=new B,Nc=new B,wo=new B,Eo=new B,wn=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Mn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Mn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Mn.copy(this.origin).addScaledVector(this.direction,t),Mn.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){Nc.copy(e).add(t).multiplyScalar(.5),wo.copy(t).sub(e).normalize(),Eo.copy(this.origin).sub(Nc);let o=e.distanceTo(t)*.5,a=-this.direction.dot(wo),c=Eo.dot(this.direction),u=-Eo.dot(wo),h=Eo.lengthSq(),d=Math.abs(1-a*a),p,_,g,x;if(d>0)if(p=a*u-c,_=a*c-u,x=o*d,p>=0)if(_>=-x)if(_<=x){let b=1/d;p*=b,_*=b,g=p*(p+a*_+2*c)+_*(a*p+_+2*u)+h}else _=o,p=Math.max(0,-(a*_+c)),g=-p*p+_*(_+2*u)+h;else _=-o,p=Math.max(0,-(a*_+c)),g=-p*p+_*(_+2*u)+h;else _<=-x?(p=Math.max(0,-(-a*o+c)),_=p>0?-o:Math.min(Math.max(-o,-u),o),g=-p*p+_*(_+2*u)+h):_<=x?(p=0,_=Math.min(Math.max(-o,-u),o),g=_*(_+2*u)+h):(p=Math.max(0,-(a*o+c)),_=p>0?o:Math.min(Math.max(-o,-u),o),g=-p*p+_*(_+2*u)+h);else _=a>0?-o:o,p=Math.max(0,-(a*_+c)),g=-p*p+_*(_+2*u)+h;return i&&i.copy(this.origin).addScaledVector(this.direction,p),r&&r.copy(Nc).addScaledVector(wo,_),g}intersectSphere(e,t){if(e.radius<0)return null;Mn.subVectors(e.center,this.origin);let i=Mn.dot(this.direction),r=Mn.dot(Mn)-i*i,o=e.radius*e.radius;if(r>o)return null;let a=Math.sqrt(o-r),c=i-a,u=i+a;return u<0?null:c<0?this.at(u,t):this.at(c,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,o,a,c,u,h=1/this.direction.x,d=1/this.direction.y,p=1/this.direction.z,_=this.origin;return h>=0?(i=(e.min.x-_.x)*h,r=(e.max.x-_.x)*h):(i=(e.max.x-_.x)*h,r=(e.min.x-_.x)*h),d>=0?(o=(e.min.y-_.y)*d,a=(e.max.y-_.y)*d):(o=(e.max.y-_.y)*d,a=(e.min.y-_.y)*d),i>a||o>r||((o>i||isNaN(i))&&(i=o),(a<r||isNaN(r))&&(r=a),p>=0?(c=(e.min.z-_.z)*p,u=(e.max.z-_.z)*p):(c=(e.max.z-_.z)*p,u=(e.min.z-_.z)*p),i>u||c>r)||((c>i||i!==i)&&(i=c),(u<r||r!==r)&&(r=u),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,Mn)!==null}intersectTriangle(e,t,i,r,o){let a=this.origin,c=this.direction,u=c.x,h=c.y,d=c.z,p=e.x-a.x,_=e.y-a.y,g=e.z-a.z,x=t.x-a.x,b=t.y-a.y,S=t.z-a.z,T=i.x-a.x,E=i.y-a.y,A=i.z-a.z,P=Math.abs(u),I=Math.abs(h),R=Math.abs(d),D,N,U,G,Z,V,q,te,$,H,ae,de;if(P>=I&&P>=R?(U=u,V=p,$=x,de=T,u>=0?(D=h,N=d,G=_,Z=g,q=b,te=S,H=E,ae=A):(D=d,N=h,G=g,Z=_,q=S,te=b,H=A,ae=E)):I>=R?(U=h,V=_,$=b,de=E,h>=0?(D=d,N=u,G=g,Z=p,q=S,te=x,H=A,ae=T):(D=u,N=d,G=p,Z=g,q=x,te=S,H=T,ae=A)):(U=d,V=g,$=S,de=A,d>=0?(D=u,N=h,G=p,Z=_,q=x,te=b,H=T,ae=E):(D=h,N=u,G=_,Z=p,q=b,te=x,H=E,ae=T)),U===0)return null;let _e=D/U,xe=N/U,be=1/U,Se=G-_e*V,Ne=Z-xe*V,Ve=q-_e*$,He=te-xe*$,Tt=H-_e*de,rn=ae-xe*de,Pt=Tt*He-rn*Ve,Ot=Se*rn-Ne*Tt,Rt=Ve*Ne-He*Se;if(r){if(Pt<0||Ot<0||Rt<0)return null}else if((Pt<0||Ot<0||Rt<0)&&(Pt>0||Ot>0||Rt>0))return null;let mt=Pt+Ot+Rt;if(mt===0)return null;let Gt=be*(Pt*V+Ot*$+Rt*de);return(mt>0?Gt<0:Gt>0)?null:this.at(Gt/mt,o)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ia=class extends vr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new st(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jn,this.combine=fu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Qh=new Me,Ei=new wn,Ao=new Xt,ed=new B,To=new B,Po=new B,Co=new B,Dc=new B,Io=new B,td=new B,Fo=new B,Ii=class extends hn{constructor(e=new Vt,t=new ia){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,a=r.length;o<a;o++){let c=r[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=o}}}}getVertexPosition(e,t){let i=this.geometry,r=i.attributes.position,o=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(r,e);let c=this.morphTargetInfluences;if(o&&c){Io.set(0,0,0);for(let u=0,h=o.length;u<h;u++){let d=c[u],p=o[u];d!==0&&(Dc.fromBufferAttribute(p,e),a?Io.addScaledVector(Dc,d):Io.addScaledVector(Dc.sub(t),d))}t.add(Io)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.material,o=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ao.copy(i.boundingSphere),Ao.applyMatrix4(o),Ei.copy(e.ray).recast(e.near),!(Ao.containsPoint(Ei.origin)===!1&&(Ei.intersectSphere(Ao,ed)===null||Ei.origin.distanceToSquared(ed)>(e.far-e.near)**2))&&(Qh.copy(o).invert(),Ei.copy(e.ray).applyMatrix4(Qh),!(i.boundingBox!==null&&Ei.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ei)))}_computeIntersections(e,t,i){let r,o=this.geometry,a=this.material,c=o.index,u=o.attributes.position,h=o.attributes.uv,d=o.attributes.uv1,p=o.attributes.normal,_=o.groups,g=o.drawRange;if(c!==null)if(Array.isArray(a))for(let x=0,b=_.length;x<b;x++){let S=_[x],T=a[S.materialIndex],E=Math.max(S.start,g.start),A=Math.min(c.count,Math.min(S.start+S.count,g.start+g.count));for(let P=E,I=A;P<I;P+=3){let R=c.getX(P),D=c.getX(P+1),N=c.getX(P+2);r=Ro(this,T,e,i,h,d,p,R,D,N),r&&(r.faceIndex=Math.floor(P/3),r.face.materialIndex=S.materialIndex,t.push(r))}}else{let x=Math.max(0,g.start),b=Math.min(c.count,g.start+g.count);for(let S=x,T=b;S<T;S+=3){let E=c.getX(S),A=c.getX(S+1),P=c.getX(S+2);r=Ro(this,a,e,i,h,d,p,E,A,P),r&&(r.faceIndex=Math.floor(S/3),t.push(r))}}else if(u!==void 0)if(Array.isArray(a))for(let x=0,b=_.length;x<b;x++){let S=_[x],T=a[S.materialIndex],E=Math.max(S.start,g.start),A=Math.min(u.count,Math.min(S.start+S.count,g.start+g.count));for(let P=E,I=A;P<I;P+=3){let R=P,D=P+1,N=P+2;r=Ro(this,T,e,i,h,d,p,R,D,N),r&&(r.faceIndex=Math.floor(P/3),r.face.materialIndex=S.materialIndex,t.push(r))}}else{let x=Math.max(0,g.start),b=Math.min(u.count,g.start+g.count);for(let S=x,T=b;S<T;S+=3){let E=S,A=S+1,P=S+2;r=Ro(this,a,e,i,h,d,p,E,A,P),r&&(r.faceIndex=Math.floor(S/3),t.push(r))}}}};yr=class extends Ci{constructor(e=null,t=1,i=1,r,o,a,c,u,h=jc,d=jc,p,_){super(null,a,c,u,h,d,r,o,p,_),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ai=new Xt,Iy=new Oe(.5,.5),Lo=new B,Mr=class{constructor(e=new Dt,t=new Dt,i=new Dt,r=new Dt,o=new Dt,a=new Dt){this.planes=[e,t,i,r,o,a]}set(e,t,i,r,o,a){let c=this.planes;return c[0].copy(e),c[1].copy(t),c[2].copy(i),c[3].copy(r),c[4].copy(o),c[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=qn,i=!1){let r=this.planes,o=e.elements,a=o[0],c=o[1],u=o[2],h=o[3],d=o[4],p=o[5],_=o[6],g=o[7],x=o[8],b=o[9],S=o[10],T=o[11],E=o[12],A=o[13],P=o[14],I=o[15];if(r[0].setComponents(h-a,g-d,T-x,I-E).normalize(),r[1].setComponents(h+a,g+d,T+x,I+E).normalize(),r[2].setComponents(h+c,g+p,T+b,I+A).normalize(),r[3].setComponents(h-c,g-p,T-b,I-A).normalize(),i)r[4].setComponents(u,_,S,P).normalize(),r[5].setComponents(h-u,g-_,T-S,I-P).normalize();else if(r[4].setComponents(h-u,g-_,T-S,I-P).normalize(),t===qn)r[5].setComponents(h+u,g+_,T+S,I+P).normalize();else if(t===jo)r[5].setComponents(u,_,S,P).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ai.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ai.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ai)}intersectsSprite(e){Ai.center.set(0,0,0);let t=Iy.distanceTo(e.center);return Ai.radius=.7071067811865476+t,Ai.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ai)}intersectsSphere(e){let t=this.planes,i=e.center,r=-e.radius;for(let o=0;o<6;o++)if(t[o].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let r=t[i];if(Lo.x=r.normal.x>0?e.max.x:e.min.x,Lo.y=r.normal.y>0?e.max.y:e.min.y,Lo.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Lo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},nd=new Me,ra=class n{constructor(){this.coordinateSystem=qn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let r=0;r<t.length;r++){let o=t[r];nd.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse),i[r]===void 0&&(i[r]=new Mr),i[r].setFromProjectionMatrix(nd,o.coordinateSystem,o.reversedDepth)}return this._count=t.length,this}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Mr),t[r].copy(i[r]);return this._count=e._count,this}clone(){return new n().copy(this)}};ru=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,i,r){let o=this.pool,a=this.list;this.index>=o.length&&o.push({start:-1,count:-1,z:-1,index:-1});let c=o[this.index];a.push(c),this.index++,c.start=e,c.count=t,c.z=i,c.index=r}reset(){this.list.length=0,this.index=0}},Nt=new Me,Ly=new st(1,1,1),Ny=new Mr,Dy=new ra,No=new Fe,Ti=new Xt,ls=new B,id=new B,By=new B,Oc=new ru,wt=new Ii,Do=[];ds=class extends Ii{constructor(e,t,i=t*2,r){super(new Vt,r),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=i,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4),i=new yr(t,e,e,qo,Zo);this._matricesTexture=i}_initIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Uint32Array(e*e),i=new yr(t,e,e,Id,Cd);this._indirectTexture=i}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Float32Array(e*e*4).fill(1),i=new yr(t,e,e,qo,Zo);i.colorSpace=kt.workingColorSpace,this._colorsTexture=i}_initializeGeometry(e){let t=this.geometry,i=this._maxVertexCount,r=this._maxIndexCount;if(this._geometryInitialized===!1){for(let o in e.attributes){let a=e.getAttribute(o),{array:c,itemSize:u,normalized:h}=a,d=new c.constructor(i*u),p=new yt(d,u,h);t.setAttribute(o,p)}if(e.getIndex()!==null){let o=i>65535?new Uint32Array(r):new Uint16Array(r);t.setIndex(new yt(o,1))}this._geometryInitialized=!0}}_validateGeometry(e){let t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let i in t.attributes){if(!e.hasAttribute(i))throw new Error(`THREE.BatchedMesh: Added geometry missing "${i}". All geometries must have consistent attributes.`);let r=e.getAttribute(i),o=t.getAttribute(i);if(r.itemSize!==o.itemSize||r.normalized!==o.normalized)throw new Error("THREE.BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}validateInstanceId(e){let t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){let t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fe);let e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let i=0,r=t.length;i<r;i++){if(t[i].active===!1)continue;let o=t[i].geometryIndex;this.getMatrixAt(i,Nt),this.getBoundingBoxAt(o,No).applyMatrix4(Nt),e.union(No)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Xt);let e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let i=0,r=t.length;i<r;i++){if(t[i].active===!1)continue;let o=t[i].geometryIndex;this.getMatrixAt(i,Nt),this.getBoundingSphereAt(o,Ti).applyMatrix4(Nt),e.union(Ti)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let i={visible:!0,active:!0,geometryIndex:e},r=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(Bc),r=this._availableInstanceIds.shift(),this._instanceInfo[r]=i):(r=this._instanceInfo.length,this._instanceInfo.push(i));let o=this._matricesTexture;Nt.identity().toArray(o.image.data,r*16),o.needsUpdate=!0;let a=this._colorsTexture;return a&&(Ly.toArray(a.image.data,r*4),a.needsUpdate=!0),this._visibilityChanged=!0,r}addGeometry(e,t=-1,i=-1){this._initializeGeometry(e),this._validateGeometry(e);let r={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},o=this._geometryInfo;r.vertexStart=this._nextVertexStart,r.reservedVertexCount=t===-1?e.getAttribute("position").count:t;let a=e.getIndex();if(a!==null&&(r.indexStart=this._nextIndexStart,r.reservedIndexCount=i===-1?a.count:i),r.indexStart!==-1&&r.indexStart+r.reservedIndexCount>this._maxIndexCount||r.vertexStart+r.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let u;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(Bc),u=this._availableGeometryIds.shift(),o[u]=r):(u=this._geometryCount,this._geometryCount++,o.push(r)),this.setGeometryAt(u,e),this._nextIndexStart=r.indexStart+r.reservedIndexCount,this._nextVertexStart=r.vertexStart+r.reservedVertexCount,u}setGeometryAt(e,t){if(e>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(t);let i=this.geometry,r=i.getIndex()!==null,o=i.getIndex(),a=t.getIndex(),c=this._geometryInfo[e];if(r&&a.count>c.reservedIndexCount||t.attributes.position.count>c.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let u=c.vertexStart,h=c.reservedVertexCount;c.vertexCount=t.getAttribute("position").count;for(let d in i.attributes){let p=t.getAttribute(d),_=i.getAttribute(d);Oy(p,_,u);let g=p.itemSize;for(let x=p.count,b=h;x<b;x++){let S=u+x;for(let T=0;T<g;T++)_.setComponent(S,T,0)}_.needsUpdate=!0,_.addUpdateRange(u*g,h*g)}if(r){let d=c.indexStart,p=c.reservedIndexCount;c.indexCount=t.getIndex().count;for(let _=0;_<a.count;_++)o.setX(d+_,u+a.getX(_));for(let _=a.count,g=p;_<g;_++)o.setX(d+_,u);o.needsUpdate=!0,o.addUpdateRange(d,c.reservedIndexCount)}return c.start=r?c.indexStart:c.vertexStart,c.count=r?c.indexCount:c.vertexCount,c.boundingBox=null,t.boundingBox!==null&&(c.boundingBox=t.boundingBox.clone()),c.boundingSphere=null,t.boundingSphere!==null&&(c.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){let t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;let i=this._instanceInfo;for(let r=0,o=i.length;r<o;r++)i[r].active&&i[r].geometryIndex===e&&this.deleteInstance(r);return t[e].active=!1,this._availableGeometryIds.push(e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,this._availableInstanceIds.push(e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0,i=this._geometryInfo,r=i.map((a,c)=>c).sort((a,c)=>i[a].vertexStart-i[c].vertexStart),o=this.geometry;for(let a=0,c=i.length;a<c;a++){let u=r[a],h=i[u];if(h.active!==!1){if(o.index!==null){if(h.indexStart!==t){let{indexStart:d,vertexStart:p,reservedIndexCount:_}=h,g=o.index,x=g.array,b=e-p;for(let S=d;S<d+_;S++)x[S]=x[S]+b;g.array.copyWithin(t,d,d+_),g.addUpdateRange(t,_),g.needsUpdate=!0,h.indexStart=t}t+=h.reservedIndexCount}if(h.vertexStart!==e){let{vertexStart:d,reservedVertexCount:p}=h,_=o.attributes;for(let g in _){let x=_[g],{array:b,itemSize:S}=x;b.copyWithin(e*S,d*S,(d+p)*S),x.addUpdateRange(e*S,p*S),x.needsUpdate=!0}h.vertexStart=e}e+=h.reservedVertexCount,h.start=o.index?h.indexStart:h.vertexStart}}return this._nextIndexStart=t,this._nextVertexStart=e,this._visibilityChanged=!0,this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;let i=this.geometry,r=this._geometryInfo[e];if(r.boundingBox===null){let o=new Fe,a=i.index,c=i.attributes.position;for(let u=r.start,h=r.start+r.count;u<h;u++){let d=u;a&&(d=a.getX(d)),o.expandByPoint(ls.fromBufferAttribute(c,d))}r.boundingBox=o}return t.copy(r.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;let i=this.geometry,r=this._geometryInfo[e];if(r.boundingSphere===null){let o=new Xt;this.getBoundingBoxAt(e,No),No.getCenter(o.center);let a=i.index,c=i.attributes.position,u=0;for(let h=r.start,d=r.start+r.count;h<d;h++){let p=h;a&&(p=a.getX(p)),ls.fromBufferAttribute(c,p),u=Math.max(u,o.center.distanceToSquared(ls))}o.radius=Math.sqrt(u),r.boundingSphere=o}return t.copy(r.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);let i=this._matricesTexture,r=this._matricesTexture.image.data;return t.toArray(r,e*16),i.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null?t.isVector4?t.set(1,1,1,1):t.setRGB(1,1,1):t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t?this:(this._instanceInfo[e].visible=t,this._visibilityChanged=!0,this)}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this._visibilityChanged=!0,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);let i=this._geometryInfo[e];return t.vertexStart=i.vertexStart,t.vertexCount=i.vertexCount,t.reservedVertexCount=i.reservedVertexCount,t.indexStart=i.indexStart,t.indexCount=i.indexCount,t.reservedIndexCount=i.reservedIndexCount,t.start=i.start,t.count=i.count,t}setInstanceCount(e){let t=this._availableInstanceIds,i=this._instanceInfo;for(t.sort(Bc);t[t.length-1]===i.length-1;)i.pop(),t.pop();if(e<i.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);let r=new Int32Array(e),o=new Int32Array(e);Pi(this._multiDrawCounts,r),Pi(this._multiDrawStarts,o),this._multiDrawCounts=r,this._multiDrawStarts=o,this._maxInstanceCount=e;let a=this._indirectTexture,c=this._matricesTexture,u=this._colorsTexture;a.dispose(),this._initIndirectTexture(),Pi(a.image.data,this._indirectTexture.image.data),c.dispose(),this._initMatricesTexture(),Pi(c.image.data,this._matricesTexture.image.data),u&&(u.dispose(),this._initColorsTexture(),Pi(u.image.data,this._colorsTexture.image.data))}setGeometrySize(e,t){let i=[...this._geometryInfo].filter(c=>c.active);if(Math.max(...i.map(c=>c.vertexStart+c.reservedVertexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${t}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...i.map(u=>u.indexStart+u.reservedIndexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);let o=this.geometry;o.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new Vt,this._initializeGeometry(o));let a=this.geometry;o.index&&Pi(o.index.array,a.index.array);for(let c in o.attributes)Pi(o.attributes[c].array,a.attributes[c].array)}raycast(e,t){let i=this._instanceInfo,r=this._geometryInfo,o=this.matrixWorld,a=this.geometry;wt.material=this.material,wt.geometry.index=a.index,wt.geometry.attributes=a.attributes,wt.geometry.boundingBox===null&&(wt.geometry.boundingBox=new Fe),wt.geometry.boundingSphere===null&&(wt.geometry.boundingSphere=new Xt);for(let c=0,u=i.length;c<u;c++){if(!i[c].visible||!i[c].active)continue;let h=i[c].geometryIndex,d=r[h];wt.geometry.setDrawRange(d.start,d.count),this.getMatrixAt(c,wt.matrixWorld).premultiply(o),this.getBoundingBoxAt(h,wt.geometry.boundingBox),this.getBoundingSphereAt(h,wt.geometry.boundingSphere),wt.raycast(e,Do);for(let p=0,_=Do.length;p<_;p++){let g=Do[p];g.object=this,g.batchId=c,t.push(g)}Do.length=0}wt.material=null,wt.geometry.index=null,wt.geometry.attributes={},wt.geometry.setDrawRange(0,1/0)}copy(e){return super.copy(e),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this._geometryInfo=e._geometryInfo.map(t=>({...t,boundingBox:t.boundingBox!==null?t.boundingBox.clone():null,boundingSphere:t.boundingSphere!==null?t.boundingSphere.clone():null})),this._instanceInfo=e._instanceInfo.map(t=>({...t})),this._availableInstanceIds=e._availableInstanceIds.slice(),this._availableGeometryIds=e._availableGeometryIds.slice(),this._nextIndexStart=e._nextIndexStart,this._nextVertexStart=e._nextVertexStart,this._geometryCount=e._geometryCount,this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._multiDrawBytesPerElement=e._multiDrawBytesPerElement,this._indirectTexture=e._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null)}onBeforeRender(e,t,i,r,o){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=r.getIndex(),c=a===null?1:a.array.BYTES_PER_ELEMENT,u=1;o.wireframe&&(u=2,c=r.attributes.position.count>65535?4:2);let h=this._instanceInfo,d=this._multiDrawStarts,p=this._multiDrawCounts,_=this._geometryInfo,g=this.perObjectFrustumCulled,x=this._indirectTexture,b=x.image.data,S=i.isArrayCamera?Dy:Ny;g&&(i.isArrayCamera?S.setFromArrayCamera(i):(Nt.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse).multiply(this.matrixWorld),S.setFromProjectionMatrix(Nt,i.coordinateSystem,i.reversedDepth)));let T=0;if(this.sortObjects){Nt.copy(this.matrixWorld).invert(),ls.setFromMatrixPosition(i.matrixWorld).applyMatrix4(Nt),id.set(0,0,-1).transformDirection(i.matrixWorld).transformDirection(Nt);for(let P=0,I=h.length;P<I;P++)if(h[P].visible&&h[P].active){let R=h[P].geometryIndex;this.getMatrixAt(P,Nt),this.getBoundingSphereAt(R,Ti).applyMatrix4(Nt);let D=!1;if(g&&(D=!S.intersectsSphere(Ti)),!D){let N=_[R],U=By.subVectors(Ti.center,ls).dot(id);Oc.push(N.start,N.count,U,P)}}let E=Oc.list,A=this.customSort;A===null?E.sort(o.transparent?Ry:Fy):A.call(this,E,i);for(let P=0,I=E.length;P<I;P++){let R=E[P];d[T]=R.start*c*u,p[T]=R.count*u,b[T]=R.index,T++}Oc.reset()}else for(let E=0,A=h.length;E<A;E++)if(h[E].visible&&h[E].active){let P=h[E].geometryIndex,I=!1;if(g&&(this.getMatrixAt(E,Nt),this.getBoundingSphereAt(P,Ti).applyMatrix4(Nt),I=!S.intersectsSphere(Ti)),!I){let R=_[P];d[T]=R.start*c*u,p[T]=R.count*u,b[T]=E,T++}}x.needsUpdate=!0,this._multiDrawCount=T,this._multiDrawBytesPerElement=c,this._visibilityChanged=!1}onBeforeShadow(e,t,i,r,o,a){this.onBeforeRender(e,null,r,o,a)}},sa=class extends vr{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new st(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},oa=new B,aa=new B,rd=new Me,cs=new wn,Bo=new Xt,Gc=new B,sd=new B,Fi=class extends hn{constructor(e=new Vt,t=new sa){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let r=1,o=t.count;r<o;r++)oa.fromBufferAttribute(t,r-1),aa.fromBufferAttribute(t,r),i[r]=i[r-1],i[r]+=oa.distanceTo(aa);e.setAttribute("lineDistance",new Sn(i,1))}else lt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.matrixWorld,o=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Bo.copy(i.boundingSphere),Bo.applyMatrix4(r),Bo.radius+=o,e.ray.intersectsSphere(Bo)===!1)return;rd.copy(r).invert(),cs.copy(e.ray).applyMatrix4(rd);let c=o/((this.scale.x+this.scale.y+this.scale.z)/3),u=c*c,h=this.isLineSegments?2:1,d=i.index,_=i.attributes.position;if(d!==null){let g=Math.max(0,a.start),x=Math.min(d.count,a.start+a.count);for(let b=g,S=x-1;b<S;b+=h){let T=d.getX(b),E=d.getX(b+1),A=Oo(this,e,cs,u,T,E,b);A&&t.push(A)}if(this.isLineLoop){let b=d.getX(x-1),S=d.getX(g),T=Oo(this,e,cs,u,b,S,x-1);T&&t.push(T)}}else{let g=Math.max(0,a.start),x=Math.min(_.count,a.start+a.count);for(let b=g,S=x-1;b<S;b+=h){let T=Oo(this,e,cs,u,b,b+1,b);T&&t.push(T)}if(this.isLineLoop){let b=Oo(this,e,cs,u,x-1,g,x-1);b&&t.push(b)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,a=r.length;o<a;o++){let c=r[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=o}}}}};od=new B,ad=new B,ps=class extends Fi{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let r=0,o=t.count;r<o;r+=2)od.fromBufferAttribute(t,r),ad.fromBufferAttribute(t,r+1),i[r]=r===0?0:i[r-1],i[r+1]=i[r]+od.distanceTo(ad);e.setAttribute("lineDistance",new Sn(i,1))}else lt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ms=class extends Fi{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},la=class extends vr{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new st(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ld=new Me,su=new wn,Go=new Xt,zo=new B,_s=class extends hn{constructor(e=new Vt,t=new la){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.matrixWorld,o=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Go.copy(i.boundingSphere),Go.applyMatrix4(r),Go.radius+=o,e.ray.intersectsSphere(Go)===!1)return;ld.copy(r).invert(),su.copy(e.ray).applyMatrix4(ld);let c=o/((this.scale.x+this.scale.y+this.scale.z)/3),u=c*c,h=i.index,p=i.attributes.position;if(h!==null){let _=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let x=_,b=g;x<b;x++){let S=h.getX(x);zo.fromBufferAttribute(p,S),cd(zo,S,u,r,e,t,this)}}else{let _=Math.max(0,a.start),g=Math.min(p.count,a.start+a.count);for(let x=_,b=g;x<b;x++)zo.fromBufferAttribute(p,x),cd(zo,x,u,r,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,a=r.length;o<a;o++){let c=r[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=o}}}}};lu=class{static triangulate(e,t,i=2){return Gy(e,t,i)}},vs=class n{static area(e){let t=e.length,i=0;for(let r=t-1,o=0;o<t;r=o++)i+=e[r].x*e[o].y-e[o].x*e[r].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],r=[],o=[];fd(e),hd(i,e);let a=e.length;t.forEach(fd);for(let u=0;u<t.length;u++)r.push(a),a+=t[u].length,hd(i,t[u]);let c=lu.triangulate(i,r);for(let u=0;u<c.length;u+=3)o.push(c.slice(u,u+3));return o}};$n=class{constructor(e,t,i,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,r=t[i],o=t[i-1];n:{e:{let a;t:{i:if(!(e<r)){for(let c=i+2;;){if(r===void 0){if(e<o)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===c)break;if(o=r,r=t[++i],e<r)break e}a=t.length;break t}if(!(e>=o)){let c=t[1];e<c&&(i=2,o=c);for(let u=i-2;;){if(o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===u)break;if(r=o,o=t[--i-1],e>=o)break e}a=i,i=0;break t}break n}for(;i<a;){let c=i+a>>>1;e<t[c]?a=c:i=c+1}if(r=t[i],o=t[i-1],o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,o,r)}return this.interpolate_(i,o,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,o=e*r;for(let a=0;a!==r;++a)t[a]=i[o+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ca=class extends $n{constructor(e,t,i,r){super(e,t,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Kc,endingEnd:Kc}}intervalChanged_(e,t,i){let r=this.parameterPositions,o=e-2,a=e+1,c=r[o],u=r[a];if(c===void 0)switch(this.getSettings_().endingStart){case Qc:o=e,c=2*t-i;break;case eu:o=r.length-2,c=t+r[o]-r[o+1];break;default:o=e,c=i}if(u===void 0)switch(this.getSettings_().endingEnd){case Qc:a=e,u=2*i-t;break;case eu:a=1,u=i+r[1]-r[0];break;default:a=e-1,u=t}let h=(i-t)*.5,d=this.valueSize;this._weightPrev=h/(t-c),this._weightNext=h/(u-i),this._offsetPrev=o*d,this._offsetNext=a*d}interpolate_(e,t,i,r){let o=this.resultBuffer,a=this.sampleValues,c=this.valueSize,u=e*c,h=u-c,d=this._offsetPrev,p=this._offsetNext,_=this._weightPrev,g=this._weightNext,x=(i-t)/(r-t),b=x*x,S=b*x,T=-_*S+2*_*b-_*x,E=(1+_)*S+(-1.5-2*_)*b+(-.5+_)*x+1,A=(-1-g)*S+(1.5+g)*b+.5*x,P=g*S-g*b;for(let I=0;I!==c;++I)o[I]=T*a[d+I]+E*a[h+I]+A*a[u+I]+P*a[p+I];return o}},ua=class extends $n{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let o=this.resultBuffer,a=this.sampleValues,c=this.valueSize,u=e*c,h=u-c,d=(i-t)/(r-t),p=1-d;for(let _=0;_!==c;++_)o[_]=a[h+_]*p+a[u+_]*d;return o}},fa=class extends $n{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ha=class extends $n{interpolate_(e,t,i,r){let o=this.resultBuffer,a=this.sampleValues,c=this.valueSize,u=e*c,h=u-c,d=this.inTangents,p=this.outTangents;if(!d||!p){let x=(i-t)/(r-t),b=1-x;for(let S=0;S!==c;++S)o[S]=a[h+S]*b+a[u+S]*x;return o}let _=c*2,g=e-1;for(let x=0;x!==c;++x){let b=a[h+x],S=a[u+x],T=g*_+x*2,E=p[T],A=p[T+1],P=e*_+x*2,I=d[P],R=d[P+1],D=nx(i,t,E,I,r);o[x]=Ud(D,b,A,R,S)}return o}};Ht=class{constructor(e,t,i,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=dr(t,this.TimeBufferType),this.values=dr(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:dr(e.times,Array),values:dr(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(i.interpolation=r),zc(e.settings)&&(i.settings={inTangents:dr(e.settings.inTangents,Array),outTangents:dr(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new fa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ua(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ca(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ha(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case hs:t=this.InterpolantFactoryMethodDiscrete;break;case Jo:t=this.InterpolantFactoryMethodLinear;break;case Vo:t=this.InterpolantFactoryMethodSmooth;break;case $c:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return lt("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return hs;case this.InterpolantFactoryMethodLinear:return Jo;case this.InterpolantFactoryMethodSmooth:return Vo;case this.InterpolantFactoryMethodBezier:return $c}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]*=e;zc(this.settings)&&(pd(this.settings.inTangents,e),pd(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,r=i.length,o=0,a=r-1;for(;o!==r&&i[o]<e;)++o;for(;a!==-1&&i[a]>t;)--a;if(++a,o!==0||a!==r){o>=a&&(a=Math.max(a,1),o=a-1);let c=this.getValueSize();this.times=i.slice(o,a),this.values=this.values.slice(o*c,a*c)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ot("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,r=this.values,o=i.length;o===0&&(ot("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let c=0;c!==o;c++){let u=i[c];if(typeof u=="number"&&isNaN(u)){ot("KeyframeTrack: Time is not a valid number.",this,c,u),e=!1;break}if(a!==null&&a>u){ot("KeyframeTrack: Out of order keys.",this,c,u,a),e=!1;break}a=u}if(r!==void 0&&uy(r))for(let c=0,u=r.length;c!==u;++c){let h=r[c];if(isNaN(h)){ot("KeyframeTrack: Value is not a valid number.",this,c,h),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===Vo,o=e.length-1,a=1;for(let c=1;c<o;++c){let u=!1,h=e[c],d=e[c+1];if(h!==d&&(c!==1||h!==e[0]))if(r)u=!0;else{let p=c*i,_=p-i,g=p+i;for(let x=0;x!==i;++x){let b=t[p+x];if(b!==t[_+x]||b!==t[g+x]){u=!0;break}}}if(u){if(c!==a){e[a]=e[c];let p=c*i,_=a*i;for(let g=0;g!==i;++g)t[_+g]=t[p+g]}++a}}if(o>0){e[a]=e[o];for(let c=o*i,u=a*i,h=0;h!==i;++h)t[u+h]=t[c+h];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,r=new i(this.name,e,t);return r.createInterpolant=this.createInterpolant,zc(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};Ht.prototype.ValueTypeName="";Ht.prototype.TimeBufferType=Float32Array;Ht.prototype.ValueBufferType=Float32Array;Ht.prototype.DefaultInterpolation=Jo;Kn=class extends Ht{constructor(e,t,i){super(e,t,i)}};Kn.prototype.ValueTypeName="bool";Kn.prototype.ValueBufferType=Array;Kn.prototype.DefaultInterpolation=hs;Kn.prototype.InterpolantFactoryMethodLinear=void 0;Kn.prototype.InterpolantFactoryMethodSmooth=void 0;da=class extends Ht{constructor(e,t,i,r){super(e,t,i,r)}};da.prototype.ValueTypeName="color";pa=class extends Ht{constructor(e,t,i,r){super(e,t,i,r)}};pa.prototype.ValueTypeName="number";ma=class extends $n{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let o=this.resultBuffer,a=this.sampleValues,c=this.valueSize,u=(i-t)/(r-t),h=e*c;for(let d=h+c;h!==d;h+=4)Qt.slerpFlat(o,0,a,h-c,a,h,u);return o}},Ms=class extends Ht{constructor(e,t,i,r){super(e,t,i,r)}InterpolantFactoryMethodLinear(e){return new ma(this.times,this.values,this.getValueSize(),e)}};Ms.prototype.ValueTypeName="quaternion";Ms.prototype.InterpolantFactoryMethodSmooth=void 0;Qn=class extends Ht{constructor(e,t,i){super(e,t,i)}};Qn.prototype.ValueTypeName="string";Qn.prototype.ValueBufferType=Array;Qn.prototype.DefaultInterpolation=hs;Qn.prototype.InterpolantFactoryMethodLinear=void 0;Qn.prototype.InterpolantFactoryMethodSmooth=void 0;_a=class extends Ht{constructor(e,t,i,r){super(e,t,i,r)}};_a.prototype.ValueTypeName="vector";ga=class{constructor(e,t,i){let r=this,o=!1,a=0,c=0,u,h=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(d){c++,o===!1&&r.onStart!==void 0&&r.onStart(d,a,c),o=!0},this.itemEnd=function(d){a++,r.onProgress!==void 0&&r.onProgress(d,a,c),a===c&&(o=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(d){r.onError!==void 0&&r.onError(d)},this.resolveURL=function(d){return d=d.normalize("NFC"),u?u(d):d},this.setURLModifier=function(d){return u=d,this},this.addHandler=function(d,p){return h.push(d,p),this},this.removeHandler=function(d){let p=h.indexOf(d);return p!==-1&&h.splice(p,2),this},this.getHandler=function(d){for(let p=0,_=h.length;p<_;p+=2){let g=h[p],x=h[p+1];if(g.global&&(g.lastIndex=0),g.test(d))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},kd=new ga,ya=class{constructor(e){this.manager=e!==void 0?e:kd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(r,o){i.load(e,r,t,o)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ya.DEFAULT_MATERIAL_NAME="__DEFAULT";bu="\\[\\]\\.:\\/",ix=new RegExp("["+bu+"]","g"),Su="[^"+bu+"]",rx="[^"+bu.replace("\\.","")+"]",sx=/((?:WC+[\/:])*)/.source.replace("WC",Su),ox=/(WCOD+)?/.source.replace("WCOD",rx),ax=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Su),lx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Su),cx=new RegExp("^"+sx+ox+ax+lx+"$"),ux=["material","materials","bones","map"],cu=class{constructor(e,t,i){let r=i||nt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,o=i.length;r!==o;++r)i[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},nt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(ix,"")}static parseTrackName(e){let t=cx.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let o=i.nodeName.substring(r+1);ux.indexOf(o)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=o)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(o){for(let a=0;a<o.length;a++){let c=o[a];if(c.name===t||c.uuid===t)return c;let u=i(c.children);if(u)return u}return null},r=i(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let r=0,o=i.length;r!==o;++r)e[t++]=i[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let r=0,o=i.length;r!==o;++r)i[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,o=i.length;r!==o;++r)i[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,o=i.length;r!==o;++r)i[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,r=t.propertyName,o=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){lt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let h=t.objectIndex;switch(i){case"materials":if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===h){h=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(h!==void 0){if(e[h]===void 0){ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[h]}}let a=e[r];if(a===void 0){let h=t.nodeName;ot("PropertyBinding: Trying to update property for track: "+h+"."+r+" but it wasn't found.",e);return}let c=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?c=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(c=this.Versioning.MatrixWorldNeedsUpdate);let u=this.BindingType.Direct;if(o!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[o]!==void 0&&(o=e.morphTargetDictionary[o])}u=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=o}else a.fromArray!==void 0&&a.toArray!==void 0?(u=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(u=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=r;this.getValue=this.GetterByBindingType[u],this.setValue=this.SetterByBindingTypeAndVersioning[u][c]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};nt.Composite=cu;nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};nt.prototype.GetterByBindingType=[nt.prototype._getValue_direct,nt.prototype._getValue_array,nt.prototype._getValue_arrayElement,nt.prototype._getValue_toArray];nt.prototype.SetterByBindingTypeAndVersioning=[[nt.prototype._setValue_direct,nt.prototype._setValue_direct_setNeedsUpdate,nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_array,nt.prototype._setValue_array_setNeedsUpdate,nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_arrayElement,nt.prototype._setValue_arrayElement_setNeedsUpdate,nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_fromArray,nt.prototype._setValue_fromArray_setNeedsUpdate,nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];p2=new Float32Array(1),uu=class n{static{n.prototype.isMatrix2=!0}constructor(e,t,i,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,r){let o=this.elements;return o[0]=e,o[2]=t,o[1]=i,o[3]=r,this}},md=new B,Xo=new B,pr=new B,mr=new B,Uc=new B,fx=new B,hx=new B,Ct=class{constructor(e=new B,t=new B){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){md.subVectors(e,this.start),Xo.subVectors(this.end,this.start);let i=Xo.dot(Xo);if(i===0)return 0;let o=Xo.dot(md)/i;return t&&(o=Te(o,0,1)),o}closestPointToPoint(e,t,i){let r=this.closestPointToPointParameter(e,t);return this.delta(i).multiplyScalar(r).add(this.start)}distanceSqToLine3(e,t=fx,i=hx){let r=10000000000000001e-32,o,a,c=this.start,u=e.start,h=this.end,d=e.end;pr.subVectors(h,c),mr.subVectors(d,u),Uc.subVectors(c,u);let p=pr.dot(pr),_=mr.dot(mr),g=mr.dot(Uc);if(p<=r&&_<=r)return t.copy(c),i.copy(u),t.sub(i),t.dot(t);if(p<=r)o=0,a=g/_,a=Te(a,0,1);else{let x=pr.dot(Uc);if(_<=r)a=0,o=Te(-x/p,0,1);else{let b=pr.dot(mr),S=p*_-b*b;S!==0?o=Te((b*g-x*_)/S,0,1):o=0,a=(b*o+g)/_,a<0?(a=0,o=Te(-x/p,0,1)):a>1&&(a=1,o=Te((b-x)/p,0,1))}}return t.copy(c).addScaledVector(pr,o),i.copy(u).addScaledVector(mr,a),t.distanceToSquared(i)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?lt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186")});var dx,px,mx,_x,gx,yx,xx,vx,Mx,bx,Sx,wx,Ex,Ax,Tx,Px,Cx,Ix,Fx,Rx,Lx,Nx,Dx,Bx,Ox,Gx,zx,Ux,kx,Xx,Vx,Hx,Wx,Yx,Zx,qx,Jx,jx,$x,Kx,Qx,ev,tv,nv,iv,rv,sv,ov,av,lv,cv,uv,fv,hv,dv,pv,mv,_v,gv,yv,xv,vv,Mv,bv,Sv,wv,Ev,Av,Tv,Pv,Cv,Iv,Fv,Rv,Lv,Nv,Dv,Bv,Ov,Gv,zv,Uv,kv,Xv,Vv,Hv,Wv,Yv,Zv,qv,Jv,jv,$v,Kv,Qv,eM,tM,nM,iM,rM,sM,oM,aM,lM,cM,uM,fM,hM,dM,pM,mM,_M,gM,yM,xM,vM,MM,bM,SM,wM,EM,AM,TM,PM,CM,IM,FM,RM,LM,NM,DM,BM,OM,GM,zM,UM,kM,XM,VM,HM,WM,YM,Le,he,Xd,ZM,hC,dC,pC,mC,_C,gC,yC,xC,vC,qM,MC,ze=W(()=>{wu();wu();dx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,px=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,mx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_x=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,yx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,xx=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,vx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Mx=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,bx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Sx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ex=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ax=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Tx=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Px=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Cx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ix=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Fx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Rx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Lx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Nx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Dx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Bx=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Ox=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Gx=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,zx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ux=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,kx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Xx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vx="gl_FragColor = linearToOutputTexel( gl_FragColor );",Hx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Wx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Yx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Zx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,qx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Jx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,jx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,$x=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Kx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Qx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ev=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,tv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,nv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,iv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,sv=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ov=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,av=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,cv=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,uv=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,fv=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,hv=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,dv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,pv=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,mv=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,_v=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,gv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,vv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Mv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,bv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Sv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ev=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Av=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Tv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Pv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cv=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Iv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Rv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Lv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Dv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Bv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ov=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Gv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,zv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Uv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,kv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Xv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Vv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Hv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Wv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Yv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Zv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Jv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,jv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,$v=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Kv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Qv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,eM=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,tM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,nM=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,iM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,rM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,sM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,oM=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,aM=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,lM=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,cM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,fM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,hM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,dM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pM=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_M=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,vM=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,MM=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,bM=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,SM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,wM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,EM=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,AM=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,TM=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,PM=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,CM=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,IM=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,FM=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,RM=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,LM=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,NM=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,DM=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,BM=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,OM=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,GM=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zM=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,UM=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kM=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,XM=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,VM=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,HM=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,WM=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,YM=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Le={alphahash_fragment:dx,alphahash_pars_fragment:px,alphamap_fragment:mx,alphamap_pars_fragment:_x,alphatest_fragment:gx,alphatest_pars_fragment:yx,aomap_fragment:xx,aomap_pars_fragment:vx,batching_pars_vertex:Mx,batching_vertex:bx,begin_vertex:Sx,beginnormal_vertex:wx,bsdfs:Ex,iridescence_fragment:Ax,bumpmap_pars_fragment:Tx,clipping_planes_fragment:Px,clipping_planes_pars_fragment:Cx,clipping_planes_pars_vertex:Ix,clipping_planes_vertex:Fx,color_fragment:Rx,color_pars_fragment:Lx,color_pars_vertex:Nx,color_vertex:Dx,common:Bx,cube_uv_reflection_fragment:Ox,defaultnormal_vertex:Gx,displacementmap_pars_vertex:zx,displacementmap_vertex:Ux,emissivemap_fragment:kx,emissivemap_pars_fragment:Xx,colorspace_fragment:Vx,colorspace_pars_fragment:Hx,envmap_fragment:Wx,envmap_common_pars_fragment:Yx,envmap_pars_fragment:Zx,envmap_pars_vertex:qx,envmap_physical_pars_fragment:sv,envmap_vertex:Jx,fog_vertex:jx,fog_pars_vertex:$x,fog_fragment:Kx,fog_pars_fragment:Qx,gradientmap_pars_fragment:ev,lightmap_pars_fragment:tv,lights_lambert_fragment:nv,lights_lambert_pars_fragment:iv,lights_pars_begin:rv,lights_toon_fragment:ov,lights_toon_pars_fragment:av,lights_phong_fragment:lv,lights_phong_pars_fragment:cv,lights_physical_fragment:uv,lights_physical_pars_fragment:fv,lights_fragment_begin:hv,lights_fragment_maps:dv,lights_fragment_end:pv,lightprobes_pars_fragment:mv,logdepthbuf_fragment:_v,logdepthbuf_pars_fragment:gv,logdepthbuf_pars_vertex:yv,logdepthbuf_vertex:xv,map_fragment:vv,map_pars_fragment:Mv,map_particle_fragment:bv,map_particle_pars_fragment:Sv,metalnessmap_fragment:wv,metalnessmap_pars_fragment:Ev,morphinstance_vertex:Av,morphcolor_vertex:Tv,morphnormal_vertex:Pv,morphtarget_pars_vertex:Cv,morphtarget_vertex:Iv,normal_fragment_begin:Fv,normal_fragment_maps:Rv,normal_pars_fragment:Lv,normal_pars_vertex:Nv,normal_vertex:Dv,normalmap_pars_fragment:Bv,clearcoat_normal_fragment_begin:Ov,clearcoat_normal_fragment_maps:Gv,clearcoat_pars_fragment:zv,iridescence_pars_fragment:Uv,opaque_fragment:kv,packing:Xv,premultiplied_alpha_fragment:Vv,project_vertex:Hv,dithering_fragment:Wv,dithering_pars_fragment:Yv,roughnessmap_fragment:Zv,roughnessmap_pars_fragment:qv,shadowmap_pars_fragment:Jv,shadowmap_pars_vertex:jv,shadowmap_vertex:$v,shadowmask_pars_fragment:Kv,skinbase_vertex:Qv,skinning_pars_vertex:eM,skinning_vertex:tM,skinnormal_vertex:nM,specularmap_fragment:iM,specularmap_pars_fragment:rM,tonemapping_fragment:sM,tonemapping_pars_fragment:oM,transmission_fragment:aM,transmission_pars_fragment:lM,uv_pars_fragment:cM,uv_pars_vertex:uM,uv_vertex:fM,worldpos_vertex:hM,background_vert:dM,background_frag:pM,backgroundCube_vert:mM,backgroundCube_frag:_M,cube_vert:gM,cube_frag:yM,depth_vert:xM,depth_frag:vM,distance_vert:MM,distance_frag:bM,equirect_vert:SM,equirect_frag:wM,linedashed_vert:EM,linedashed_frag:AM,meshbasic_vert:TM,meshbasic_frag:PM,meshlambert_vert:CM,meshlambert_frag:IM,meshmatcap_vert:FM,meshmatcap_frag:RM,meshnormal_vert:LM,meshnormal_frag:NM,meshphong_vert:DM,meshphong_frag:BM,meshphysical_vert:OM,meshphysical_frag:GM,meshtoon_vert:zM,meshtoon_frag:UM,points_vert:kM,points_frag:XM,shadow_vert:VM,shadow_frag:HM,sprite_vert:WM,sprite_frag:YM},he={common:{diffuse:{value:new st(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ae},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ae}},envmap:{envMap:{value:null},envMapRotation:{value:new Ae},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ae}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ae}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ae},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ae},normalScale:{value:new Oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ae},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ae}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ae}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ae}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new st(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new B},probesMax:{value:new B},probesResolution:{value:new B}},points:{diffuse:{value:new st(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0},uvTransform:{value:new Ae}},sprite:{diffuse:{value:new st(16777215)},opacity:{value:1},center:{value:new Oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ae},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0}}},Xd={basic:{uniforms:It([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.fog]),vertexShader:Le.meshbasic_vert,fragmentShader:Le.meshbasic_frag},lambert:{uniforms:It([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new st(0)},envMapIntensity:{value:1}}]),vertexShader:Le.meshlambert_vert,fragmentShader:Le.meshlambert_frag},phong:{uniforms:It([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new st(0)},specular:{value:new st(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Le.meshphong_vert,fragmentShader:Le.meshphong_frag},standard:{uniforms:It([he.common,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.roughnessmap,he.metalnessmap,he.fog,he.lights,{emissive:{value:new st(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Le.meshphysical_vert,fragmentShader:Le.meshphysical_frag},toon:{uniforms:It([he.common,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.gradientmap,he.fog,he.lights,{emissive:{value:new st(0)}}]),vertexShader:Le.meshtoon_vert,fragmentShader:Le.meshtoon_frag},matcap:{uniforms:It([he.common,he.bumpmap,he.normalmap,he.displacementmap,he.fog,{matcap:{value:null}}]),vertexShader:Le.meshmatcap_vert,fragmentShader:Le.meshmatcap_frag},points:{uniforms:It([he.points,he.fog]),vertexShader:Le.points_vert,fragmentShader:Le.points_frag},dashed:{uniforms:It([he.common,he.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Le.linedashed_vert,fragmentShader:Le.linedashed_frag},depth:{uniforms:It([he.common,he.displacementmap]),vertexShader:Le.depth_vert,fragmentShader:Le.depth_frag},normal:{uniforms:It([he.common,he.bumpmap,he.normalmap,he.displacementmap,{opacity:{value:1}}]),vertexShader:Le.meshnormal_vert,fragmentShader:Le.meshnormal_frag},sprite:{uniforms:It([he.sprite,he.fog]),vertexShader:Le.sprite_vert,fragmentShader:Le.sprite_frag},background:{uniforms:{uvTransform:{value:new Ae},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Le.background_vert,fragmentShader:Le.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ae}},vertexShader:Le.backgroundCube_vert,fragmentShader:Le.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Le.cube_vert,fragmentShader:Le.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Le.equirect_vert,fragmentShader:Le.equirect_frag},distance:{uniforms:It([he.common,he.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Le.distance_vert,fragmentShader:Le.distance_frag},shadow:{uniforms:It([he.lights,he.fog,{color:{value:new st(0)},opacity:{value:1}}]),vertexShader:Le.shadow_vert,fragmentShader:Le.shadow_frag}};Xd.physical={uniforms:It([Xd.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ae},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ae},clearcoatNormalScale:{value:new Oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ae},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ae},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ae},sheen:{value:0},sheenColor:{value:new st(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ae},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ae},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ae},transmissionSamplerSize:{value:new Oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ae},attenuationDistance:{value:0},attenuationColor:{value:new st(0)},specularColor:{value:new st(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ae},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ae},anisotropyVector:{value:new Oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ae}}]),vertexShader:Le.meshphysical_vert,fragmentShader:Le.meshphysical_frag};ZM=new Ae;ZM.set(-1,0,0,0,1,0,0,0,1);hC={[hu]:"LINEAR_TONE_MAPPING",[du]:"REINHARD_TONE_MAPPING",[pu]:"CINEON_TONE_MAPPING",[mu]:"ACES_FILMIC_TONE_MAPPING",[gu]:"AGX_TONE_MAPPING",[yu]:"NEUTRAL_TONE_MAPPING",[_u]:"CUSTOM_TONE_MAPPING"},dC=new Float32Array(16),pC=new Float32Array(9),mC=new Float32Array(4),_C={[hu]:"Linear",[du]:"Reinhard",[pu]:"Cineon",[mu]:"ACESFilmic",[gu]:"AgX",[yu]:"Neutral",[_u]:"Custom"},gC={[_d]:"SHADOWMAP_TYPE_PCF",[gd]:"SHADOWMAP_TYPE_VSM"},yC={[wd]:"ENVMAP_TYPE_CUBE",[vu]:"ENVMAP_TYPE_CUBE",[Ed]:"ENVMAP_TYPE_CUBE_UV"},xC={[vu]:"ENVMAP_MODE_REFRACTION"},vC={[fu]:"ENVMAP_BLENDING_MULTIPLY",[bd]:"ENVMAP_BLENDING_MIX",[Sd]:"ENVMAP_BLENDING_ADD"},qM=new Ae;qM.set(-1,0,0,0,1,0,0,0,1);MC=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183])});async function jM(n={}){var e,t=n,i=!!globalThis.window,r=!!globalThis.WorkerGlobalScope,o=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(o){let{createRequire:v}=await import("node:module");var a=v(import.meta.url)}var c=!1;t.setup=function(){if(c)return;c=!0,t.initTBB();function v(O,Y,ee=(re=>re)){if(Y)for(let re of Y)O.push_back(ee(re));return O}function M(O,Y=(ee=>ee)){let ee=[],re=O.size();for(let pe=0;pe<re;pe++)ee.push(Y(O.get(pe)));return ee}function F(O,Y=(ee=>ee)){let ee=[],re=O.size();for(let pe=0;pe<re;pe++){let we=O.get(pe),Re=we.size(),et=[];for(let qe=0;qe<Re;qe++)et.push(Y(we.get(qe)));ee.push(et)}return ee}function L(O){return O[0].length<3&&(O=[O]),v(new t.Vector2_vec2,O,Y=>v(new t.Vector_vec2,Y,ee=>ee instanceof Array?{x:ee[0],y:ee[1]}:ee))}function X(O){for(let Y=0;Y<O.size();Y++)O.get(Y).delete();O.delete()}function J(O){return O[0]instanceof Array?{x:O[0][0],y:O[0][1]}:typeof O[0]=="number"?{x:O[0]||0,y:O[1]||0}:O[0]}function j(O){return O[0]instanceof Array?{x:O[0][0],y:O[0][1],z:O[0][2]}:typeof O[0]=="number"?{x:O[0]||0,y:O[1]||0,z:O[2]||0}:O[0]}function K(O){return O=="EvenOdd"?0:O=="NonZero"?1:O=="Negative"?3:2}function ne(O){return O=="Round"?1:O=="Miter"?2:0}let se=t.CrossSection;function le(O,Y="Positive"){if(O instanceof se)return O;{let ee=L(O),re=new se(ee,K(Y));return X(ee),re}}t.CrossSection.prototype.translate=function(...O){return this._Translate(J(O))},t.CrossSection.prototype.scale=function(O){return typeof O=="number"?this._Scale({x:O,y:O}):this._Scale(J([O]))},t.CrossSection.prototype.mirror=function(O){return this._Mirror(J([O]))},t.CrossSection.prototype.warp=function(O){let Y=yi(function(re){let pe=vt(re,"double"),we=vt(re+8,"double"),Re=[pe,we];O(Re),On(re,Re[0],"double"),On(re+8,Re[1],"double")},"vi"),ee=this._Warp(Y);return xi(Y),ee},t.CrossSection.prototype.decompose=function(){let O=this._Decompose(),Y=M(O);return O.delete(),Y},t.CrossSection.prototype.bounds=function(){let O=this._Bounds();return{min:["x","y"].map(Y=>O.min[Y]),max:["x","y"].map(Y=>O.max[Y])}},t.CrossSection.prototype.offset=function(O,Y="Round",ee=2,re=0){return this._Offset(O,ne(Y),ee,re)},t.CrossSection.prototype.simplify=function(O=1e-6){return this._Simplify(O)},t.CrossSection.prototype.extrude=function(O,Y=0,ee=0,re=[1,1],pe=!1){re=J([re]);let we=t._Extrude(this._ToPolygons(),O,Y,ee,re);return pe?we.translate([0,0,-O/2]):we},t.CrossSection.prototype.revolve=function(O=0,Y=360){return t._Revolve(this._ToPolygons(),O,Y)},t.CrossSection.prototype.add=function(O){return this._add(le(O))},t.CrossSection.prototype.subtract=function(O){return this._subtract(le(O))},t.CrossSection.prototype.intersect=function(O){return this._intersect(le(O))},t.CrossSection.prototype.toPolygons=function(){let O=this._ToPolygons(),Y=F(O,ee=>[ee.x,ee.y]);return O.delete(),Y},t.Manifold.prototype.smoothOut=function(O=52.5,Y=0){return this._SmoothOut(O,Y)},t.Manifold.prototype.warp=function(O){let Y=yi(function(pe){let we=vt(pe,"double"),Re=vt(pe+8,"double"),et=vt(pe+16,"double"),qe=[we,Re,et];O(qe),On(pe,qe[0],"double"),On(pe+8,qe[1],"double"),On(pe+16,qe[2],"double")},"vi"),ee=this._Warp(Y);xi(Y);let re=ee.status();if(re!=="NoError")throw new t.ManifoldError(re);return ee},t.Manifold.prototype.warpBatch=function(O){let Y=yi(function(pe,we){let Re=t.HEAPF64??$;if(!Re)throw new Error("WASM heap is not initialized (HEAPF64 unavailable)");let et=new Float64Array(Re.buffer,pe,we*3);O(et,we)},"vii"),ee=this._WarpBatch(Y);xi(Y);let re=ee.status();if(re!=="NoError")throw new t.ManifoldError(re);return ee},t.Manifold.prototype.calculateNormals=function(O=0,Y=52.5){return this._CalculateNormals(O,Y)},t.Manifold.prototype.smoothByNormals=function(O=0){return this._SmoothByNormals(O)},t.Manifold.prototype.setProperties=function(O,Y){let ee=this.numProp(),re=yi(function(we,Re,et){let qe=[];for(let tt=0;tt<O;++tt)qe[tt]=vt(we+8*tt,"double");let fn=[];for(let tt=0;tt<3;++tt)fn[tt]=vt(Re+8*tt,"double");let Xn=[];for(let tt=0;tt<ee;++tt)Xn[tt]=vt(et+8*tt,"double");Y(qe,fn,Xn);for(let tt=0;tt<O;++tt)On(we+8*tt,qe[tt],"double")},"viii"),pe=this._SetProperties(O,re);return xi(re),pe},t.Manifold.prototype.translate=function(...O){return this._Translate(j(O))},t.Manifold.prototype.rotate=function(O,Y,ee){return Array.isArray(O)?this._Rotate(...O):this._Rotate(O,Y||0,ee||0)},t.Manifold.prototype.scale=function(O){return typeof O=="number"?this._Scale({x:O,y:O,z:O}):this._Scale(j([O]))},t.Manifold.prototype.mirror=function(O){return this._Mirror(j([O]))},t.Manifold.prototype.trimByPlane=function(O,Y=0){return this._TrimByPlane(j([O]),Y)},t.Manifold.prototype.slice=function(O=0){let Y=this._Slice(O),ee=new se(Y,K("Positive"));return X(Y),ee},t.Manifold.prototype.project=function(){let O=this._Project(),Y=new se(O,K("Positive"));return X(O),Y},t.Manifold.prototype.rayCast=function(O,Y){let ee=this._RayCast(j([O]),j([Y])),re=M(ee,pe=>({faceID:pe.faceID,distance:pe.distance,position:["x","y","z"].map(we=>pe.position[we]),normal:["x","y","z"].map(we=>pe.normal[we])}));return ee.delete(),re},t.Manifold.prototype.split=function(O){let Y=this._Split(O),ee=M(Y);return Y.delete(),ee},t.Manifold.prototype.splitByPlane=function(O,Y=0){let ee=this._SplitByPlane(j([O]),Y),re=M(ee);return ee.delete(),re},t.Manifold.prototype.decompose=function(){let O=this._Decompose(),Y=M(O);return O.delete(),Y},t.Manifold.prototype.boundingBox=function(){let O=this._boundingBox();return{min:["x","y","z"].map(Y=>O.min[Y]),max:["x","y","z"].map(Y=>O.max[Y])}},t.Manifold.prototype.simplify=function(O=0){return this._Simplify(O)};class ue{constructor({numProp:Y=3,triVerts:ee=new Uint32Array,vertProperties:re=new Float32Array,mergeFromVert:pe,mergeToVert:we,runIndex:Re,runOriginalID:et,faceID:qe,halfedgeTangent:fn,runTransform:Xn,runFlags:tt,tolerance:dc=0}={}){this.numProp=Y,this.triVerts=ee,this.vertProperties=re,this.mergeFromVert=pe,this.mergeToVert=we,this.runIndex=Re,this.runOriginalID=et,this.faceID=qe,this.halfedgeTangent=fn,this.runTransform=Xn,this.runFlags=tt,this.tolerance=dc}get numTri(){return this.triVerts.length/3}get numVert(){return this.vertProperties.length/this.numProp}get numRun(){return this.runOriginalID.length}merge(){let{changed:Y,mesh:ee}=t._Merge(this);return Object.assign(this,{...ee}),Y}verts(Y){return this.triVerts.subarray(3*Y,3*(Y+1))}position(Y){return this.vertProperties.subarray(this.numProp*Y,this.numProp*Y+3)}extras(Y){return this.vertProperties.subarray(this.numProp*Y+3,this.numProp*(Y+1))}tangent(Y){return this.halfedgeTangent.subarray(4*Y,4*(Y+1))}transform(Y){let ee=new Array(16);for(let re of[0,1,2,3])for(let pe of[0,1,2])ee[4*re+pe]=this.runTransform[12*Y+3*re+pe];return ee[15]=1,ee}backside(Y){return this.runFlags!=null&&Y<this.runFlags.length&&(this.runFlags[Y]&1)!==0}hasNormals(Y){return this.runFlags!=null&&Y<this.runFlags.length&&(this.runFlags[Y]&2)!==0}}t.Mesh=ue,t.Manifold.prototype.getMesh=function(O=-1){return new ue(this._GetMeshJS(O))},t.ManifoldError=function(Y,...ee){let re="Unknown error";switch(Y){case"NonFiniteVertex":re="Non-finite vertex";break;case"NotManifold":re="Not manifold";break;case"VertexOutOfBounds":re="Vertex index out of bounds";break;case"PropertiesWrongLength":re="Properties have wrong length";break;case"MissingPositionProperties":re="Less than three properties";break;case"MergeVectorsDifferentLengths":re="Merge vectors have different lengths";break;case"MergeIndexOutOfBounds":re="Merge index out of bounds";break;case"TransformWrongLength":re="Transform vector has wrong length";break;case"RunIndexWrongLength":re="Run index vector has wrong length";break;case"FaceIDWrongLength":re="Face ID vector has wrong length";break;case"InvalidConstruction":re="Manifold constructed with invalid parameters";break;case"ResultTooLarge":re="Result exceeds maximum size";break;case"InvalidTangents":re="Invalid halfedge tangents";break}let pe=Error.apply(this,[re,...ee]);pe.name=this.name="ManifoldError",this.message=pe.message,this.stack=pe.stack,this.code=Y},t.ManifoldError.prototype=Object.create(Error.prototype,{constructor:{value:t.ManifoldError,writable:!0,configurable:!0}}),t.CrossSection=function(O,Y="Positive"){let ee=L(O),re=new se(ee,K(Y));return X(ee),re},t.CrossSection.ofPolygons=function(O,Y="Positive"){return new t.CrossSection(O,Y)},t.CrossSection.square=function(...O){let Y;O.length==0?Y={x:1,y:1}:typeof O[0]=="number"?Y={x:O[0],y:O[0]}:Y=J(O);let ee=O[1]||!1;return t._Square(Y,ee)},t.CrossSection.circle=function(O,Y=0){return t._Circle(O,Y)};function fe(O){return function(...Y){Y.length==1&&(Y=Y[0]);let ee=new t.Vector_crossSection;for(let pe of Y)ee.push_back(le(pe));let re=t["_crossSection"+O](ee);return ee.delete(),re}}t.CrossSection.compose=fe("Compose"),t.CrossSection.union=fe("UnionN"),t.CrossSection.difference=fe("DifferenceN"),t.CrossSection.intersection=fe("IntersectionN");function me(O,Y){v(O,Y,ee=>ee instanceof Array?{x:ee[0],y:ee[1]}:ee)}t.CrossSection.hull=function(...O){O.length==1&&(O=O[0]);let Y=new t.Vector_vec2;for(let re of O)if(re instanceof se)t._crossSectionCollectVertices(Y,re);else if(re instanceof Array&&re.length==2&&typeof re[0]=="number")Y.push_back({x:re[0],y:re[1]});else if(re.x)Y.push_back(re);else{let we=re[0].length==2&&typeof re[0][0]=="number"||re[0].x?[re]:re;for(let Re of we)me(Y,Re)}let ee=t._crossSectionHullPoints(Y);return Y.delete(),ee},t.CrossSection.prototype=Object.create(se.prototype),Object.defineProperty(t.CrossSection,Symbol.hasInstance,{get:()=>O=>O instanceof se});let ge=t.Manifold;t.Manifold=function(O){let Y=new ge(O),ee=Y.status();if(ee!=="NoError")throw new t.ManifoldError(ee);return Y},t.Manifold.ofMesh=function(O){return new t.Manifold(O)},t.Manifold.tetrahedron=function(){return t._Tetrahedron()},t.Manifold.cube=function(...O){let Y;O.length==0?Y={x:1,y:1,z:1}:typeof O[0]=="number"?Y={x:O[0],y:O[0],z:O[0]}:Y=j(O);let ee=O[1]||!1;return t._Cube(Y,ee)},t.Manifold.cylinder=function(O,Y,ee=-1,re=0,pe=!1){return t._Cylinder(O,Y,ee,re,pe)},t.Manifold.sphere=function(O,Y=0){return t._Sphere(O,Y)},t.Manifold.smooth=function(O,Y=[]){let ee=new t.Vector_smoothness;v(ee,Y);let re=t._Smooth(O,ee);return ee.delete(),re},t.Manifold.extrude=function(O,Y,ee=0,re=0,pe=[1,1],we=!1){return(O instanceof se?O:t.CrossSection(O,"Positive")).extrude(Y,ee,re,pe,we)},t.Manifold.revolve=function(O,Y=0,ee=360){return(O instanceof se?O:t.CrossSection(O,"Positive")).revolve(Y,ee)},t.Manifold.reserveIDs=function(O){return t._ReserveIDs(O)};function ve(O){return function(...Y){Y.length==1&&(Y=Y[0]);let ee=new t.Vector_manifold;for(let pe of Y)ee.push_back(pe);let re=t["_manifold"+O+"N"](ee);return ee.delete(),re}}t.Manifold.union=ve("Union"),t.Manifold.compose=t.Manifold.union,t.Manifold.difference=ve("Difference"),t.Manifold.intersection=ve("Intersection"),t.Manifold.levelSet=function(O,Y,ee,re=0,pe=-1){let we={min:{x:Y.min[0],y:Y.min[1],z:Y.min[2]},max:{x:Y.max[0],y:Y.max[1],z:Y.max[2]}},Re=yi(function(qe){let fn=vt(qe,"double"),Xn=vt(qe+8,"double"),tt=vt(qe+16,"double");return O([fn,Xn,tt])},"di"),et=t._LevelSet(Re,we,ee,re,pe);return xi(Re),et},t.ExecutionContext.prototype.fromMesh=function(O){return this._FromMesh(O)},t.ExecutionContext.prototype.smooth=function(O,Y=[]){let ee=new t.Vector_smoothness;v(ee,Y);let re=this._Smooth(O,ee);return ee.delete(),re},t.ExecutionContext.prototype.levelSet=function(O,Y,ee,re=0,pe=-1){let we={min:{x:Y.min[0],y:Y.min[1],z:Y.min[2]},max:{x:Y.max[0],y:Y.max[1],z:Y.max[2]}},Re=yi(function(qe){let fn=vt(qe,"double"),Xn=vt(qe+8,"double"),tt=vt(qe+16,"double");return O([fn,Xn,tt])},"di"),et=this._LevelSet(Re,we,ee,re,pe);return xi(Re),et};function Ee(O,Y){v(O,Y,ee=>ee instanceof Array?{x:ee[0],y:ee[1],z:ee[2]}:ee)}t.Manifold.hull=function(...O){O.length==1&&(O=O[0]);let Y=new t.Vector_vec3;for(let re of O)re instanceof ge?t._manifoldCollectVertices(Y,re):re instanceof Array&&re.length==3&&typeof re[0]=="number"?Y.push_back({x:re[0],y:re[1],z:re[2]}):re.x?Y.push_back(re):Ee(Y,re);let ee=t._manifoldHullPoints(Y);return Y.delete(),ee},t.Manifold.prototype=Object.create(ge.prototype),Object.defineProperty(t.Manifold,Symbol.hasInstance,{get:()=>O=>O instanceof ge}),t.triangulate=function(O,Y=-1,ee=!0){let re=L(O),pe=M(t._Triangulate(re,Y,ee),we=>[we[0],we[1],we[2]]);return X(re),pe}};var u=[],h="./this.program",d=(v,M)=>{throw M},p=import.meta.url,_="";function g(v){return t.locateFile?t.locateFile(v,_):_+v}var x,b;if(o){var S=a("node:fs");p.startsWith("file:")&&(_=a("node:path").dirname(a("node:url").fileURLToPath(p))+"/"),b=v=>{v=I(v)?new URL(v):v;var M=S.readFileSync(v);return M},x=async(v,M=!0)=>{v=I(v)?new URL(v):v;var F=S.readFileSync(v,M?void 0:"utf8");return F},process.argv.length>1&&(h=process.argv[1].replace(/\\/g,"/")),u=process.argv.slice(2),d=(v,M)=>{throw process.exitCode=v,M}}else if(i||r){try{_=new URL(".",p).href}catch{}r&&(b=v=>{var M=new XMLHttpRequest;return M.open("GET",v,!1),M.responseType="arraybuffer",M.send(null),new Uint8Array(M.response)}),x=async v=>{if(I(v))return new Promise((F,L)=>{var X=new XMLHttpRequest;X.open("GET",v,!0),X.responseType="arraybuffer",X.onload=()=>{if(X.status==200||X.status==0&&X.response){F(X.response);return}L(X.status)},X.onerror=L,X.send(null)});var M=await fetch(v,{credentials:"same-origin"});if(M.ok)return M.arrayBuffer();throw new Error(M.status+" : "+M.url)}}var T=console.log.bind(console),E=console.error.bind(console),A,P=!1,I=v=>v.startsWith("file://"),R,D,N,U,G,Z,V,q,te,$,H,ae,de=!1;function _e(){var v=_o.buffer;N=new Int8Array(v),G=new Int16Array(v),U=new Uint8Array(v),Z=new Uint16Array(v),V=new Int32Array(v),q=new Uint32Array(v),te=new Float32Array(v),$=new Float64Array(v),H=new BigInt64Array(v),ae=new BigUint64Array(v)}function xe(){if(t.preRun)for(typeof t.preRun=="function"&&(t.preRun=[t.preRun]);t.preRun.length;)Cl(t.preRun.shift());Dn(ro)}function be(){de=!0,vi.J()}function Se(){if(t.postRun)for(typeof t.postRun=="function"&&(t.postRun=[t.postRun]);t.postRun.length;)Pl(t.postRun.shift());Dn(Bn)}function Ne(v){t.onAbort?.(v),v="Aborted("+v+")",E(v),P=!0,v+=". Build with -sASSERTIONS for more info.";var M=new WebAssembly.RuntimeError(v);throw D?.(M),M}var Ve;function He(){return t.locateFile?g("manifold.wasm"):new URL("manifold.wasm",import.meta.url).href}function Tt(v){if(v==Ve&&A)return new Uint8Array(A);if(b)return b(v);throw"both async and sync fetching of the wasm failed"}async function rn(v){if(!A)try{var M=await x(v);return new Uint8Array(M)}catch{}return Tt(v)}async function Pt(v,M){try{var F=await rn(v),L=await WebAssembly.instantiate(F,M);return L}catch(X){E(`failed to asynchronously prepare wasm: ${X}`),Ne(X)}}async function Ot(v,M,F){if(!v&&!I(M)&&!o)try{var L=fetch(M,{credentials:"same-origin"}),X=await WebAssembly.instantiateStreaming(L,F);return X}catch(J){E(`wasm streaming compile failed: ${J}`),E("falling back to ArrayBuffer instantiation")}return Pt(M,F)}function Rt(){var v={a:K1};return v}async function mt(){function v(J,j){return vi=J.exports,vi=Q1(vi),$1(vi),_e(),vi}function M(J){return v(J.instance)}var F=Rt();if(t.instantiateWasm)return new Promise((J,j)=>{t.instantiateWasm(F,(K,ne)=>{J(v(K,ne))})});Ve??=He();var L=await Ot(A,Ve,F),X=M(L);return X}class Gt{name="ExitStatus";constructor(M){this.message=`Program terminated with exit(${M})`,this.status=M}}var Dn=v=>{for(;v.length>0;)v.shift()(t)},Bn=[],Pl=v=>Bn.push(v),ro=[],Cl=v=>ro.push(v);function vt(v,M="i8"){switch(M.endsWith("*")&&(M="*"),M){case"i1":return N[v>>>0];case"i8":return N[v>>>0];case"i16":return G[v>>>1>>>0];case"i32":return V[v>>>2>>>0];case"i64":return H[v>>>3>>>0];case"float":return te[v>>>2>>>0];case"double":return $[v>>>3>>>0];case"*":return q[v>>>2>>>0];default:Ne(`invalid type for getValue: ${M}`)}}var Il=!0;function On(v,M,F="i8"){switch(F.endsWith("*")&&(F="*"),F){case"i1":N[v>>>0]=M;break;case"i8":N[v>>>0]=M;break;case"i16":G[v>>>1>>>0]=M;break;case"i32":V[v>>>2>>>0]=M;break;case"i64":H[v>>>3>>>0]=BigInt(M);break;case"float":te[v>>>2>>>0]=M;break;case"double":$[v>>>3>>>0]=M;break;case"*":q[v>>>2>>>0]=M;break;default:Ne(`invalid type for setValue: ${F}`)}}class Fl{constructor(M){this.excPtr=M,this.ptr=M-24}set_type(M){q[this.ptr+4>>>2>>>0]=M}get_type(){return q[this.ptr+4>>>2>>>0]}set_destructor(M){q[this.ptr+8>>>2>>>0]=M}get_destructor(){return q[this.ptr+8>>>2>>>0]}set_caught(M){M=M?1:0,N[this.ptr+12>>>0]=M}get_caught(){return N[this.ptr+12>>>0]!=0}set_rethrown(M){M=M?1:0,N[this.ptr+13>>>0]=M}get_rethrown(){return N[this.ptr+13>>>0]!=0}init(M,F){this.set_adjusted_ptr(0),this.set_type(M),this.set_destructor(F)}set_adjusted_ptr(M){q[this.ptr+16>>>2>>>0]=M}get_adjusted_ptr(){return q[this.ptr+16>>>2>>>0]}}var so=0,Rl=0;function Ll(v,M,F){v>>>=0,M>>>=0,F>>>=0;var L=new Fl(v);throw L.init(M,F),so=v,Rl++,so}var Nl=()=>Ne(""),Wi={},Kr=v=>{for(;v.length;){var M=v.pop(),F=v.pop();F(M)}};function di(v){return this.fromWireType(q[v>>>2>>>0])}var Gn={},pn={},Yi={},Dl=class extends Error{constructor(M){super(M),this.name="InternalError"}},Zi=v=>{throw new Dl(v)},un=(v,M,F)=>{v.forEach(K=>Yi[K]=M);function L(K){var ne=F(K);ne.length!==v.length&&Zi("Mismatched type converter count");for(var se=0;se<v.length;++se)gt(v[se],ne[se])}var X=new Array(M.length),J=[],j=0;for(let[K,ne]of M.entries())pn.hasOwnProperty(ne)?X[K]=pn[ne]:(J.push(ne),Gn.hasOwnProperty(ne)||(Gn[ne]=[]),Gn[ne].push(()=>{X[K]=pn[ne],++j,j===J.length&&L(X)}));J.length===0&&L(X)},Bl=function(v){v>>>=0;var M=Wi[v];delete Wi[v];var F=M.rawConstructor,L=M.rawDestructor,X=M.fields,J=X.map(j=>j.getterReturnType).concat(X.map(j=>j.setterArgumentType));un([v],J,j=>{var K={};for(var[ne,se]of X.entries()){let le=j[ne],ue=se.getter,fe=se.getterContext,me=j[ne+X.length],ge=se.setter,ve=se.setterContext;K[se.fieldName]={read:Ee=>le.fromWireType(ue(fe,Ee)),write:(Ee,O)=>{var Y=[];ge(ve,Ee,me.toWireType(Y,O)),Kr(Y)},optional:le.optional}}return[{name:M.name,fromWireType:le=>{var ue={};for(var fe in K)ue[fe]=K[fe].read(le);return L(le),ue},toWireType:(le,ue)=>{for(var fe in K)if(!(fe in ue)&&!K[fe].optional)throw new TypeError(`Missing field: "${fe}"`);var me=F();for(fe in K)K[fe].write(me,ue[fe]);return le!==null&&le.push(L,me),me},readValueFromPointer:di,destructorFunction:L}]})},it=v=>{v>>>=0;for(var M="";;){var F=U[v++>>>0];if(!F)return M;M+=String.fromCharCode(F)}},pi=class extends Error{constructor(M){super(M),this.name="BindingError"}},De=v=>{throw new pi(v)};function Ol(v,M,F={}){var L=M.name;if(v||De(`type "${L}" must have a positive integer typeid pointer`),pn.hasOwnProperty(v)){if(F.ignoreDuplicateRegistrations)return;De(`Cannot register type '${L}' twice`)}if(pn[v]=M,delete Yi[v],Gn.hasOwnProperty(v)){var X=Gn[v];delete Gn[v],X.forEach(J=>J())}}function gt(v,M,F={}){return Ol(v,M,F)}var oo=(v,M,F)=>{switch(M){case 1:return F?L=>N[L>>>0]:L=>U[L>>>0];case 2:return F?L=>G[L>>>1>>>0]:L=>Z[L>>>1>>>0];case 4:return F?L=>V[L>>>2>>>0]:L=>q[L>>>2>>>0];case 8:return F?L=>H[L>>>3>>>0]:L=>ae[L>>>3>>>0];default:throw new TypeError(`invalid integer width (${M}): ${v}`)}},Gl=function(v,M,F,L,X){v>>>=0,M>>>=0,F>>>=0,M=it(M);let J=L===0n,j=K=>K;if(J){let K=F*8;j=ne=>BigInt.asUintN(K,ne),X=j(X)}gt(v,{name:M,fromWireType:j,toWireType:(K,ne)=>(typeof ne=="number"&&(ne=BigInt(ne)),ne),readValueFromPointer:oo(M,F,!J),destructorFunction:null})};function zl(v,M,F,L){v>>>=0,M>>>=0,M=it(M),gt(v,{name:M,fromWireType:function(X){return!!X},toWireType:function(X,J){return J?F:L},readValueFromPointer:function(X){return this.fromWireType(U[X>>>0])},destructorFunction:null})}var Ul=v=>({count:v.count,deleteScheduled:v.deleteScheduled,preservePointerOnDelete:v.preservePointerOnDelete,ptr:v.ptr,ptrType:v.ptrType,smartPtr:v.smartPtr,smartPtrType:v.smartPtrType}),Qr=v=>{function M(F){return F.$$.ptrType.registeredClass.name}De(M(v)+" instance already deleted")},es=!1,ao=v=>{},kl=v=>{v.smartPtr?v.smartPtrType.rawDestructor(v.smartPtr):v.ptrType.registeredClass.rawDestructor(v.ptr)},lo=v=>{v.count.value-=1;var M=v.count.value===0;M&&kl(v)},mi=v=>globalThis.FinalizationRegistry?(es=new FinalizationRegistry(M=>{lo(M.$$)}),mi=M=>{var F=M.$$,L=!!F.smartPtr;if(L){var X={$$:F};es.register(M,X,M)}return M},ao=M=>es.unregister(M),mi(v)):(mi=M=>M,v),qi=[],Xl=()=>{for(;qi.length;){var v=qi.pop();v.$$.deleteScheduled=!1,v.delete()}},co,Vl=()=>{let v=Ji.prototype;Object.assign(v,{isAliasOf(F){if(!(this instanceof Ji)||!(F instanceof Ji))return!1;var L=this.$$.ptrType.registeredClass,X=this.$$.ptr;F.$$=F.$$;for(var J=F.$$.ptrType.registeredClass,j=F.$$.ptr;L.baseClass;)X=L.upcast(X),L=L.baseClass;for(;J.baseClass;)j=J.upcast(j),J=J.baseClass;return L===J&&X===j},clone(){if(this.$$.ptr||Qr(this),this.$$.preservePointerOnDelete)return this.$$.count.value+=1,this;var F=mi(Object.create(Object.getPrototypeOf(this),{$$:{value:Ul(this.$$)}}));return F.$$.count.value+=1,F.$$.deleteScheduled=!1,F},delete(){this.$$.ptr||Qr(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&De("Object already scheduled for deletion"),ao(this),lo(this.$$),this.$$.preservePointerOnDelete||(this.$$.smartPtr=void 0,this.$$.ptr=void 0)},isDeleted(){return!this.$$.ptr},deleteLater(){return this.$$.ptr||Qr(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&De("Object already scheduled for deletion"),qi.push(this),qi.length===1&&co&&co(Xl),this.$$.deleteScheduled=!0,this}});let M=Symbol.dispose;M&&(v[M]=v.delete)};function Ji(){}var ji=(v,M)=>Object.defineProperty(M,"name",{value:v}),uo={},fo=(v,M,F)=>{if(v[M].overloadTable===void 0){var L=v[M];v[M]=function(...X){return v[M].overloadTable.hasOwnProperty(X.length)||De(`Function '${F}' called with an invalid number of arguments (${X.length}) - expects one of (${v[M].overloadTable})!`),v[M].overloadTable[X.length].apply(this,X)},v[M].overloadTable=[],v[M].overloadTable[L.argCount]=L}},_i=(v,M,F)=>{t.hasOwnProperty(v)?((F===void 0||t[v].overloadTable!==void 0&&t[v].overloadTable[F]!==void 0)&&De(`Cannot register public name '${v}' twice`),fo(t,v,v),t[v].overloadTable.hasOwnProperty(F)&&De(`Cannot register multiple overloads of a function with the same number of arguments (${F})!`),t[v].overloadTable[F]=M):(t[v]=M,t[v].argCount=F)},Hl=48,Wl=57,Yl=v=>{v=v.replace(/[^a-zA-Z0-9_]/g,"$");var M=v.charCodeAt(0);return M>=Hl&&M<=Wl?`_${v}`:v};function Zl(v,M,F,L,X,J,j,K){this.name=v,this.constructor=M,this.instancePrototype=F,this.rawDestructor=L,this.baseClass=X,this.getActualType=J,this.upcast=j,this.downcast=K,this.pureVirtualFunctions=[]}var mn=(v,M,F)=>{for(;M!==F;)M.upcast||De(`Expected null or instance of ${F.name}, got an instance of ${M.name}`),v=M.upcast(v),M=M.baseClass;return v},$i=v=>{if(v===null)return"null";var M=typeof v;return M==="object"||M==="array"||M==="function"?v.toString():""+v};function ql(v,M){if(M===null)return this.isReference&&De(`null is not a valid ${this.name}`),0;M.$$||De(`Cannot pass "${$i(M)}" as a ${this.name}`),M.$$.ptr||De(`Cannot pass deleted object as a pointer of type ${this.name}`);var F=M.$$.ptrType.registeredClass,L=mn(M.$$.ptr,F,this.registeredClass);return L}function Jl(v,M){var F;if(M===null)return this.isReference&&De(`null is not a valid ${this.name}`),this.isSmartPointer?(F=this.rawConstructor(),v!==null&&v.push(this.rawDestructor,F),F):0;(!M||!M.$$)&&De(`Cannot pass "${$i(M)}" as a ${this.name}`),M.$$.ptr||De(`Cannot pass deleted object as a pointer of type ${this.name}`),!this.isConst&&M.$$.ptrType.isConst&&De(`Cannot convert argument of type ${M.$$.smartPtrType?M.$$.smartPtrType.name:M.$$.ptrType.name} to parameter type ${this.name}`);var L=M.$$.ptrType.registeredClass;if(F=mn(M.$$.ptr,L,this.registeredClass),this.isSmartPointer)switch(M.$$.smartPtr===void 0&&De("Passing raw pointer to smart pointer is illegal"),this.sharingPolicy){case 0:M.$$.smartPtrType===this?F=M.$$.smartPtr:De(`Cannot convert argument of type ${M.$$.smartPtrType?M.$$.smartPtrType.name:M.$$.ptrType.name} to parameter type ${this.name}`);break;case 1:F=M.$$.smartPtr;break;case 2:if(M.$$.smartPtrType===this)F=M.$$.smartPtr;else{var X=M.clone();F=this.rawShare(F,C.toHandle(()=>X.delete())),v!==null&&v.push(this.rawDestructor,F)}break;default:De("Unsupported sharing policy")}return F}function jl(v,M){if(M===null)return this.isReference&&De(`null is not a valid ${this.name}`),0;M.$$||De(`Cannot pass "${$i(M)}" as a ${this.name}`),M.$$.ptr||De(`Cannot pass deleted object as a pointer of type ${this.name}`),M.$$.ptrType.isConst&&De(`Cannot convert argument of type ${M.$$.ptrType.name} to parameter type ${this.name}`);var F=M.$$.ptrType.registeredClass,L=mn(M.$$.ptr,F,this.registeredClass);return L}var ho=(v,M,F)=>{if(M===F)return v;if(F.baseClass===void 0)return null;var L=ho(v,M,F.baseClass);return L===null?null:F.downcast(L)},$l={},zn=(v,M)=>{for(M===void 0&&De("ptr should not be undefined");v.baseClass;)M=v.upcast(M),v=v.baseClass;return M},Kl=(v,M)=>(M=zn(v,M),$l[M]),Ki=(v,M)=>{(!M.ptrType||!M.ptr)&&Zi("makeClassHandle requires ptr and ptrType");var F=!!M.smartPtrType,L=!!M.smartPtr;return F!==L&&Zi("Both smartPtrType and smartPtr must be specified"),M.count={value:1},mi(Object.create(v,{$$:{value:M,writable:!0}}))};function Ql(v){var M=this.getPointee(v);if(!M)return this.destructor(v),null;var F=Kl(this.registeredClass,M);if(F!==void 0){if(F.$$.count.value===0)return F.$$.ptr=M,F.$$.smartPtr=v,F.clone();var L=F.clone();return this.destructor(v),L}function X(){return this.isSmartPointer?Ki(this.registeredClass.instancePrototype,{ptrType:this.pointeeType,ptr:M,smartPtrType:this,smartPtr:v}):Ki(this.registeredClass.instancePrototype,{ptrType:this,ptr:v})}var J=this.registeredClass.getActualType(M),j=uo[J];if(!j)return X.call(this);var K;this.isConst?K=j.constPointerType:K=j.pointerType;var ne=ho(M,this.registeredClass,K.registeredClass);return ne===null?X.call(this):this.isSmartPointer?Ki(K.registeredClass.instancePrototype,{ptrType:K,ptr:ne,smartPtrType:this,smartPtr:v}):Ki(K.registeredClass.instancePrototype,{ptrType:K,ptr:ne})}var ec=()=>{Object.assign(Qi.prototype,{getPointee(v){return this.rawGetPointee&&(v=this.rawGetPointee(v)),v},destructor(v){this.rawDestructor?.(v)},readValueFromPointer:di,fromWireType:Ql})};function Qi(v,M,F,L,X,J,j,K,ne,se,le){this.name=v,this.registeredClass=M,this.isReference=F,this.isConst=L,this.isSmartPointer=X,this.pointeeType=J,this.sharingPolicy=j,this.rawGetPointee=K,this.rawConstructor=ne,this.rawShare=se,this.rawDestructor=le,!X&&M.baseClass===void 0?L?(this.toWireType=ql,this.destructorFunction=null):(this.toWireType=jl,this.destructorFunction=null):this.toWireType=Jl}var po=(v,M,F)=>{t.hasOwnProperty(v)||Zi("Replacing nonexistent public symbol"),t[v].overloadTable!==void 0&&F!==void 0?t[v].overloadTable[F]=M:(t[v]=M,t[v].argCount=F)},er=v=>ns.get(v),tc=(v,M,F=[],L=!1)=>{var X=er(M),J=X(...F);function j(K){return v[0]=="p"?K>>>0:K}return j(J)},nc=(v,M,F=!1)=>(...L)=>tc(v,M,L,F),je=(v,M,F=!1)=>{v=it(v);function L(){if(v.includes("p"))return nc(v,M,F);var J=er(M);return J}var X=L();return typeof X!="function"&&De(`unknown function pointer with signature ${v}: ${M}`),X};class ic extends Error{}var mo=v=>{var M=Nh(v),F=it(M);return _n(M),F},tr=(v,M)=>{var F=[],L={};function X(J){if(!L[J]&&!pn[J]){if(Yi[J]){Yi[J].forEach(X);return}F.push(J),L[J]=!0}}throw M.forEach(X),new ic(`${v}: `+F.map(mo).join([", "]))};function Pe(v,M,F,L,X,J,j,K,ne,se,le,ue,fe){v>>>=0,M>>>=0,F>>>=0,L>>>=0,X>>>=0,J>>>=0,j>>>=0,K>>>=0,ne>>>=0,se>>>=0,le>>>=0,ue>>>=0,fe>>>=0,le=it(le),J=je(X,J),K&&=je(j,K),se&&=je(ne,se),fe=je(ue,fe);var me=Yl(le);_i(me,function(){tr(`Cannot construct ${le} due to unbound types`,[L])}),un([v,M,F],L?[L]:[],ge=>{ge=ge[0];var ve,Ee;L?(ve=ge.registeredClass,Ee=ve.instancePrototype):Ee=Ji.prototype;var O=ji(le,function(...Re){if(Object.getPrototypeOf(this)!==Y)throw new pi(`Use 'new' to construct ${le}`);if(ee.constructor_body===void 0)throw new pi(`${le} has no accessible constructor`);var et=ee.constructor_body[Re.length];if(et===void 0)throw new pi(`Tried to invoke ctor of ${le} with invalid number of parameters (${Re.length}) - expected (${Object.keys(ee.constructor_body).toString()}) parameters instead!`);return et.apply(this,Re)}),Y=Object.create(Ee,{constructor:{value:O}});O.prototype=Y;var ee=new Zl(le,O,Y,fe,ve,J,K,se);ee.baseClass&&(ee.baseClass.__derivedClasses??=[],ee.baseClass.__derivedClasses.push(ee));var re=new Qi(le,ee,!0,!1,!1),pe=new Qi(le+"*",ee,!1,!1,!1),we=new Qi(le+" const*",ee,!1,!0,!1);return uo[v]={pointerType:pe,constPointerType:we},po(me,O),[re,pe,we]})}var nr=(v,M)=>{for(var F=[],L=0;L<v;L++)F.push(q[M+L*4>>>2>>>0]);return F};function rc(v){for(var M=1;M<v.length;++M)if(v[M]!==null&&v[M].destructorFunction===void 0)return!0;return!1}var sc={ftf:function(M,F,L,X,J,j,K){return function(){var ne=L(X),se=j(ne);return se}},tffn:function(M,F,L,X,J,j,K){return function(){var ne=K(null,this);L(X,ne)}},ttfn:function(M,F,L,X,J,j,K){return function(){var ne=K(null,this),se=L(X,ne),le=j(se);return le}},ttfnn:function(M,F,L,X,J,j,K,ne){return function(se){var le=K(null,this),ue=ne(null,se),fe=L(X,le,ue),me=j(fe);return me}},ttfnnn:function(M,F,L,X,J,j,K,ne,se){return function(le,ue){var fe=K(null,this),me=ne(null,le),ge=se(null,ue),ve=L(X,fe,me,ge),Ee=j(ve);return Ee}},ttfnntnnn:function(M,F,L,X,J,j,K,ne,se,le,ue,fe,me){return function(ge,ve,Ee,O,Y){var ee=K(null,this),re=ne(null,ge),pe=se(null,ve),we=le(null,Ee),Re=ue(null,O),et=fe(null,Y),qe=L(X,ee,re,pe,we,Re,et);me(pe);var fn=j(qe);return fn}},tffnt:function(M,F,L,X,J,j,K,ne,se){return function(le){var ue=K(null,this),fe=ne(null,le);L(X,ue,fe),se(fe)}},tffnnt:function(M,F,L,X,J,j,K,ne,se,le){return function(ue,fe){var me=K(null,this),ge=ne(null,ue),ve=se(null,fe);L(X,me,ge,ve),le(ve)}},ttfnnt:function(M,F,L,X,J,j,K,ne,se,le){return function(ue,fe){var me=K(null,this),ge=ne(null,ue),ve=se(null,fe),Ee=L(X,me,ge,ve);le(ve);var O=j(Ee);return O}},tffnn:function(M,F,L,X,J,j,K,ne){return function(se){var le=K(null,this),ue=ne(null,se);L(X,le,ue)}},tffnnn:function(M,F,L,X,J,j,K,ne,se){return function(le,ue){var fe=K(null,this),me=ne(null,le),ge=se(null,ue);L(X,fe,me,ge)}},ftfnn:function(M,F,L,X,J,j,K,ne,se){return function(le,ue){var fe=ne(null,le),me=se(null,ue),ge=L(X,fe,me),ve=j(ge);return ve}},ttfnt:function(M,F,L,X,J,j,K,ne,se){return function(le){var ue=K(null,this),fe=ne(null,le),me=L(X,ue,fe);se(fe);var ge=j(me);return ge}},ttfnnnnn:function(M,F,L,X,J,j,K,ne,se,le,ue){return function(fe,me,ge,ve){var Ee=K(null,this),O=ne(null,fe),Y=se(null,me),ee=le(null,ge),re=ue(null,ve),pe=L(X,Ee,O,Y,ee,re),we=j(pe);return we}},ftftn:function(M,F,L,X,J,j,K,ne,se,le){return function(ue,fe){var me=ne(null,ue),ge=se(null,fe),ve=L(X,me,ge);le(me);var Ee=j(ve);return Ee}},ftfn:function(M,F,L,X,J,j,K,ne){return function(se){var le=ne(null,se),ue=L(X,le),fe=j(ue);return fe}},fffnn:function(M,F,L,X,J,j,K,ne,se){return function(le,ue){var fe=ne(null,le),me=se(null,ue);L(X,fe,me)}},ttfntn:function(M,F,L,X,J,j,K,ne,se,le){return function(ue,fe){var me=K(null,this),ge=ne(null,ue),ve=se(null,fe),Ee=L(X,me,ge,ve);le(ge);var O=j(Ee);return O}},ttfnnnn:function(M,F,L,X,J,j,K,ne,se,le){return function(ue,fe,me){var ge=K(null,this),ve=ne(null,ue),Ee=se(null,fe),O=le(null,me),Y=L(X,ge,ve,Ee,O),ee=j(Y);return ee}},ttfntt:function(M,F,L,X,J,j,K,ne,se,le,ue){return function(fe,me){var ge=K(null,this),ve=ne(null,fe),Ee=se(null,me),O=L(X,ge,ve,Ee);le(ve),ue(Ee);var Y=j(O);return Y}},ftfnnnnn:function(M,F,L,X,J,j,K,ne,se,le,ue,fe){return function(me,ge,ve,Ee,O){var Y=ne(null,me),ee=se(null,ge),re=le(null,ve),pe=ue(null,Ee),we=fe(null,O),Re=L(X,Y,ee,re,pe,we),et=j(Re);return et}},ftfnnnnt:function(M,F,L,X,J,j,K,ne,se,le,ue,fe,me){return function(ge,ve,Ee,O,Y){var ee=ne(null,ge),re=se(null,ve),pe=le(null,Ee),we=ue(null,O),Re=fe(null,Y),et=L(X,ee,re,pe,we,Re);me(Re);var qe=j(et);return qe}},ftfnnn:function(M,F,L,X,J,j,K,ne,se,le){return function(ue,fe,me){var ge=ne(null,ue),ve=se(null,fe),Ee=le(null,me),O=L(X,ge,ve,Ee),Y=j(O);return Y}},ftfntnnn:function(M,F,L,X,J,j,K,ne,se,le,ue,fe,me){return function(ge,ve,Ee,O,Y){var ee=ne(null,ge),re=se(null,ve),pe=le(null,Ee),we=ue(null,O),Re=fe(null,Y),et=L(X,ee,re,pe,we,Re);me(re);var qe=j(et);return qe}},fffn:function(M,F,L,X,J,j,K,ne){return function(se){var le=ne(null,se);L(X,le)}},fff:function(M,F,L,X,J,j,K){return function(){L(X)}}};function oc(v,M,F,L){let X=[M?"t":"f",F?"t":"f",L?"t":"f"];for(let J=M?1:2;J<v.length;++J){let j=v[J],K="";j.destructorFunction===void 0?K="u":j.destructorFunction===null?K="n":K="t",X.push(K)}return X.join("")}function ts(v,M,F,L,X,J){var j=M.length;j<2&&De("argTypes array size mismatch! Must at least get return value and 'this' types!");for(var K=M[1]!==null&&F!==null,ne=rc(M),se=!M[0].isVoid,le=M[0],ue=M[1],fe=[v,De,L,X,Kr,le.fromWireType.bind(le),ue?.toWireType.bind(ue)],me=2;me<j;++me){var ge=M[me];fe.push(ge.toWireType.bind(ge))}if(!ne)for(var me=K?1:2;me<M.length;++me)M[me].destructorFunction!==null&&fe.push(M[me].destructorFunction);var ve=oc(M,K,se,J),Ee=sc[ve](...fe);return ji(v,Ee)}var s=function(v,M,F,L,X,J){v>>>=0,F>>>=0,L>>>=0,X>>>=0,J>>>=0;var j=nr(M,F);X=je(L,X),un([],[v],K=>{K=K[0];var ne=`constructor ${K.name}`;if(K.registeredClass.constructor_body===void 0&&(K.registeredClass.constructor_body=[]),K.registeredClass.constructor_body[M-1]!==void 0)throw new pi(`Cannot register multiple constructors with identical number of parameters (${M-1}) for class '${K.name}'! Overload resolution is currently only performed using the parameter count, not actual type info!`);return K.registeredClass.constructor_body[M-1]=()=>{tr(`Cannot construct ${K.name} due to unbound types`,j)},un([],j,se=>(se.splice(1,0,null),K.registeredClass.constructor_body[M-1]=ts(ne,se,null,X,J),[])),[]})},l=v=>{v=v.trim();let M=v.indexOf("(");return M===-1?v:v.slice(0,M)},f=function(v,M,F,L,X,J,j,K,ne,se){v>>>=0,M>>>=0,L>>>=0,X>>>=0,J>>>=0,j>>>=0;var le=nr(F,L);M=it(M),M=l(M),J=je(X,J,ne),un([],[v],ue=>{ue=ue[0];var fe=`${ue.name}.${M}`;M.startsWith("@@")&&(M=Symbol[M.substring(2)]),K&&ue.registeredClass.pureVirtualFunctions.push(M);function me(){tr(`Cannot call ${fe} due to unbound types`,le)}var ge=ue.registeredClass.instancePrototype,ve=ge[M];return ve===void 0||ve.overloadTable===void 0&&ve.className!==ue.name&&ve.argCount===F-2?(me.argCount=F-2,me.className=ue.name,ge[M]=me):(fo(ge,M,fe),ge[M].overloadTable[F-2]=me),un([],le,Ee=>{var O=ts(fe,Ee,ue,J,j,ne);return ge[M].overloadTable===void 0?(O.argCount=F-2,ge[M]=O):ge[M].overloadTable[F-2]=O,[]}),[]})},m=[],y=[0,1,,1,null,1,!0,1,!1,1];function w(v){v>>>=0,v>9&&--y[v+1]===0&&(y[v]=void 0,m.push(v))}var C={toValue:v=>(v||De(`Cannot use deleted val. handle = ${v}`),y[v]),toHandle:v=>{switch(v){case void 0:return 2;case null:return 4;case!0:return 6;case!1:return 8;default:{let M=m.pop()||y.length;return y[M]=v,y[M+1]=1,M}}}},z={name:"emscripten::val",fromWireType:v=>{var M=C.toValue(v);return w(v),M},toWireType:(v,M)=>C.toHandle(M),readValueFromPointer:di,destructorFunction:null};function k(v){return v>>>=0,gt(v,z)}var Q=(v,M,F)=>{switch(M){case 1:return F?function(L){return this.fromWireType(N[L>>>0])}:function(L){return this.fromWireType(U[L>>>0])};case 2:return F?function(L){return this.fromWireType(G[L>>>1>>>0])}:function(L){return this.fromWireType(Z[L>>>1>>>0])};case 4:return F?function(L){return this.fromWireType(V[L>>>2>>>0])}:function(L){return this.fromWireType(q[L>>>2>>>0])};default:throw new TypeError(`invalid integer width (${M}): ${v}`)}};function oe(v){return v===0?"object":v===1?"number":"string"}function ie(v,M,F,L,X){v>>>=0,M>>>=0,F>>>=0,M=it(M);let J=oe(X);switch(J){case"object":{let se=function(){};se.values={},gt(v,{name:M,constructor:se,valueType:J,fromWireType:function(le){return this.constructor.values[le]},toWireType:(le,ue)=>ue.value,readValueFromPointer:Q(M,F,L),destructorFunction:null}),_i(M,se);break}case"number":{var j={};gt(v,{name:M,keysMap:j,valueType:J,fromWireType:se=>se,toWireType:(se,le)=>le,readValueFromPointer:Q(M,F,L),destructorFunction:null}),_i(M,j),delete t[M].argCount;break}case"string":{var K={},ne={},j={};gt(v,{name:M,valuesMap:K,reverseMap:ne,keysMap:j,valueType:J,fromWireType:function(le){return this.reverseMap[le]},toWireType:function(le,ue){return this.valuesMap[ue]},readValueFromPointer:Q(M,F,L),destructorFunction:null}),_i(M,j),delete t[M].argCount;break}}}var ce=(v,M)=>{var F=pn[v];return F===void 0&&De(`${M} has unknown type ${mo(v)}`),F};function ye(v,M,F){v>>>=0,M>>>=0;var L=ce(v,"enum");switch(M=it(M),L.valueType){case"object":{var X=L.constructor,J=Object.create(L.constructor.prototype,{value:{value:F},constructor:{value:ji(`${L.name}_${M}`,function(){})}});X.values[F]=J,X[M]=J;break}case"number":{L.keysMap[M]=F;break}case"string":{L.valuesMap[M]=F,L.reverseMap[F]=M,L.keysMap[M]=M;break}}}var Ce=(v,M)=>{switch(M){case 4:return function(F){return this.fromWireType(te[F>>>2>>>0])};case 8:return function(F){return this.fromWireType($[F>>>3>>>0])};default:throw new TypeError(`invalid float width (${M}): ${v}`)}},Ie=function(v,M,F){v>>>=0,M>>>=0,F>>>=0,M=it(M),gt(v,{name:M,fromWireType:L=>L,toWireType:(L,X)=>X,readValueFromPointer:Ce(M,F),destructorFunction:null})};function Ze(v,M,F,L,X,J,j,K){v>>>=0,F>>>=0,L>>>=0,X>>>=0,J>>>=0;var ne=nr(M,F);v=it(v),v=l(v),X=je(L,X,j),_i(v,function(){tr(`Cannot call ${v} due to unbound types`,ne)},M-1),un([],ne,se=>{var le=[se[0],null].concat(se.slice(1));return po(v,ts(v,le,null,X,J,j),M-1),[]})}var Mt=function(v,M,F,L,X){v>>>=0,M>>>=0,F>>>=0,M=it(M);let J=L===0,j=ne=>ne;if(J){var K=32-8*F;j=ne=>ne<<K>>>K,X=j(X)}gt(v,{name:M,fromWireType:j,toWireType:(ne,se)=>se,readValueFromPointer:oo(M,F,L!==0),destructorFunction:null})},jt=(v,M,F)=>{let L=(X,J)=>{let j=0;return{next(){if(j>=X)return{done:!0};let K=j;return j++,{value:J(K),done:!1}},[Symbol.iterator](){return this}}};v[Symbol.iterator]||(v[Symbol.iterator]=function(){let X=this[M]();return L(X,J=>this[F](J))})},Un=function(v,M,F,L){v>>>=0,M>>>=0,F>>>=0,L>>>=0,F=it(F),L=it(L),un([],[v,M],X=>{let J=X[0];return jt(J.registeredClass.instancePrototype,F,L),[]})};function ac(v,M,F){v>>>=0,F>>>=0;var L=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array],X=L[M];function J(j){var K=q[j>>>2>>>0],ne=q[j+4>>>2>>>0];return new X(N.buffer,ne,K)}F=it(F),gt(v,{name:F,fromWireType:J,readValueFromPointer:J},{ignoreDuplicateRegistrations:!0})}var lc=Object.assign({optional:!0},z);function kn(v,M){v>>>=0,M>>>=0,gt(v,lc)}var u1=(v,M,F,L)=>{if(F>>>=0,!(L>0))return 0;for(var X=F,J=F+L-1,j=0;j<v.length;++j){var K=v.codePointAt(j);if(K<=127){if(F>=J)break;M[F++>>>0]=K}else if(K<=2047){if(F+1>=J)break;M[F++>>>0]=192|K>>6,M[F++>>>0]=128|K&63}else if(K<=65535){if(F+2>=J)break;M[F++>>>0]=224|K>>12,M[F++>>>0]=128|K>>6&63,M[F++>>>0]=128|K&63}else{if(F+3>=J)break;M[F++>>>0]=240|K>>18,M[F++>>>0]=128|K>>12&63,M[F++>>>0]=128|K>>6&63,M[F++>>>0]=128|K&63,j++}}return M[F>>>0]=0,F-X},f1=(v,M,F)=>u1(v,U,M,F),h1=v=>{for(var M=0,F=0;F<v.length;++F){var L=v.charCodeAt(F);L<=127?M++:L<=2047?M+=2:L>=55296&&L<=57343?(M+=4,++F):M+=3}return M},Ph=globalThis.TextDecoder&&new TextDecoder,Ch=(v,M,F,L)=>{var X=M+F;if(L)return X;for(;v[M]&&!(M>=X);)++M;return M},d1=(v,M=0,F,L)=>{M>>>=0;var X=Ch(v,M,F,L);if(X-M>16&&v.buffer&&Ph)return Ph.decode(v.subarray(M,X));for(var J="";M<X;){var j=v[M++];if(!(j&128)){J+=String.fromCharCode(j);continue}var K=v[M++]&63;if((j&224)==192){J+=String.fromCharCode((j&31)<<6|K);continue}var ne=v[M++]&63;if((j&240)==224?j=(j&15)<<12|K<<6|ne:j=(j&7)<<18|K<<12|ne<<6|v[M++]&63,j<65536)J+=String.fromCharCode(j);else{var se=j-65536;J+=String.fromCharCode(55296|se>>10,56320|se&1023)}}return J},p1=(v,M,F)=>(v>>>=0,v?d1(U,v,M,F):"");function m1(v,M){v>>>=0,M>>>=0,M=it(M);var F=!0;gt(v,{name:M,fromWireType(L){var X=q[L>>>2>>>0],J=L+4,j;if(F)j=p1(J,X,!0);else{j="";for(var K=0;K<X;++K)j+=String.fromCharCode(U[J+K>>>0])}return _n(L),j},toWireType(L,X){X instanceof ArrayBuffer&&(X=new Uint8Array(X));var J,j=typeof X=="string";j||ArrayBuffer.isView(X)&&X.BYTES_PER_ELEMENT==1||De("Cannot pass non-string to std::string"),F&&j?J=h1(X):J=X.length;var K=hc(4+J+1),ne=K+4;if(q[K>>>2>>>0]=J,j)if(F)f1(X,ne,J+1);else for(var se=0;se<J;++se){var le=X.charCodeAt(se);le>255&&(_n(K),De("String has UTF-16 code units that do not fit in 8 bits")),U[ne+se>>>0]=le}else U.set(X,ne>>>0);return L!==null&&L.push(_n,K),K},readValueFromPointer:di,destructorFunction(L){_n(L)}})}var Ih=globalThis.TextDecoder?new TextDecoder("utf-16le"):void 0,_1=(v,M,F)=>{var L=v>>>1,X=Ch(Z,L,M/2,F);if(X-L>16&&Ih)return Ih.decode(Z.subarray(L>>>0,X>>>0));for(var J="",j=L;j<X;++j){var K=Z[j>>>0];J+=String.fromCharCode(K)}return J},g1=(v,M,F)=>{if(F??=2147483647,F<2)return 0;F-=2;for(var L=M,X=F<v.length*2?F/2:v.length,J=0;J<X;++J){var j=v.charCodeAt(J);G[M>>>1>>>0]=j,M+=2}return G[M>>>1>>>0]=0,M-L},y1=v=>v.length*2,x1=(v,M,F)=>{for(var L="",X=v>>>2,J=0;!(J>=M/4);J++){var j=q[X+J>>>0];if(!j&&!F)break;L+=String.fromCodePoint(j)}return L},v1=(v,M,F)=>{if(M>>>=0,F??=2147483647,F<4)return 0;for(var L=M,X=L+F-4,J=0;J<v.length;++J){var j=v.codePointAt(J);if(j>65535&&J++,V[M>>>2>>>0]=j,M+=4,M+4>X)break}return V[M>>>2>>>0]=0,M-L},M1=v=>{for(var M=0,F=0;F<v.length;++F){var L=v.codePointAt(F);L>65535&&F++,M+=4}return M};function b1(v,M,F){v>>>=0,M>>>=0,F>>>=0,F=it(F);var L,X,J;M===2?(L=_1,X=g1,J=y1):(L=x1,X=v1,J=M1),gt(v,{name:F,fromWireType:j=>{var K=q[j>>>2>>>0],ne=L(j+4,K*M,!0);return _n(j),ne},toWireType:(j,K)=>{typeof K!="string"&&De(`Cannot pass non-string to C++ string type ${F}`);var ne=J(K),se=hc(4+ne+M);return q[se>>>2>>>0]=ne/M,X(K,se+4,ne+M),j!==null&&j.push(_n,se),se},readValueFromPointer:di,destructorFunction(j){_n(j)}})}function S1(v,M,F,L,X,J){v>>>=0,M>>>=0,F>>>=0,L>>>=0,X>>>=0,J>>>=0,Wi[v]={name:it(M),rawConstructor:je(F,L),rawDestructor:je(X,J),fields:[]}}function w1(v,M,F,L,X,J,j,K,ne,se){v>>>=0,M>>>=0,F>>>=0,L>>>=0,X>>>=0,J>>>=0,j>>>=0,K>>>=0,ne>>>=0,se>>>=0,Wi[v].fields.push({fieldName:it(M),getterReturnType:F,getter:je(L,X),getterContext:J,setterArgumentType:j,setter:je(K,ne),setterContext:se})}var E1=function(v,M){v>>>=0,M>>>=0,M=it(M),gt(v,{isVoid:!0,name:M,fromWireType:()=>{},toWireType:(F,L)=>{}})};function A1(v,M){v>>>=0,M>>>=0,v=C.toValue(v),M=C.toValue(M),v.set(M)}var cc=[],T1=v=>{var M=cc.length;return cc.push(v),M},P1=(v,M)=>{for(var F=new Array(v),L=0;L<v;++L)F[L]=ce(q[M+L*4>>>2>>>0],`parameter ${L}`);return F},C1=(v,M,F)=>{var L=[],X=v(L,F);return L.length&&(q[M>>>2>>>0]=C.toHandle(L)),X},I1={},Fh=v=>{var M=I1[v];return M===void 0?it(v):M},F1=function(v,M,F){M>>>=0;var L=8,[X,...J]=P1(v,M),j=X.toWireType.bind(X),K=J.map(ue=>ue.readValueFromPointer.bind(ue));v--;var ne=new Array(v),se=(ue,fe,me,ge)=>{for(var ve=0,Ee=0;Ee<v;++Ee)ne[Ee]=K[Ee](ge+ve),ve+=L;var O;switch(F){case 0:O=C.toValue(ue).apply(null,ne);break;case 2:O=Reflect.construct(C.toValue(ue),ne);break;case 3:O=ne[0];break;case 1:O=C.toValue(ue)[Fh(fe)](...ne);break}return C1(j,me,O)},le=`methodCaller<(${J.map(ue=>ue.name)}) => ${X.name}>`;return T1(ji(le,se))};function R1(v,M){return v>>>=0,M>>>=0,v=C.toValue(v),M=C.toValue(M),v==M}function L1(v,M){return v>>>=0,M>>>=0,v=C.toValue(v),M=C.toValue(M),C.toHandle(v[M])}function N1(v){v>>>=0,v>9&&(y[v+1]+=1)}function D1(v,M,F,L,X){return v>>>=0,M>>>=0,F>>>=0,L>>>=0,X>>>=0,cc[v](M,F,L,X)}function B1(v){return v>>>=0,C.toHandle(Fh(v))}function O1(){return C.toHandle({})}function G1(v){v>>>=0;var M=C.toValue(v);Kr(M),w(v)}function z1(v,M,F){v>>>=0,M>>>=0,F>>>=0,v=C.toValue(v),M=C.toValue(M),F=C.toValue(F),v[M]=F}var U1=()=>4294901760,k1=(v,M)=>Math.ceil(v/M)*M,X1=v=>{var M=_o.buffer.byteLength,F=(v-M+65535)/65536|0;try{return _o.grow(F),_e(),1}catch{}};function V1(v){v>>>=0;var M=U.length,F=U1();if(v>F)return!1;for(var L=1;L<=4;L*=2){var X=M*(1+.2/L);X=Math.min(X,v+100663296);var J=Math.min(F,k1(Math.max(v,X),65536)),j=X1(J);if(j)return!0}return!1}var H1=(v,M)=>{if(gi)for(var F=v;F<v+M;F++){var L=er(F);L&&gi.set(L,F)}},gi,W1=v=>(gi||(gi=new WeakMap,H1(0,ns.length)),gi.get(v)||0),uc=[],Y1=()=>uc.length?uc.pop():ns.grow(1),fc=(v,M)=>ns.set(v,M),Rh=v=>{let M=v.length;return[M%128|128,M>>7,...v]},Z1={i:127,p:127,j:126,f:125,d:124,e:111},Lh=v=>Rh(Array.from(v,M=>{var F=Z1[M];return F})),q1=(v,M)=>{var F=Uint8Array.of(0,97,115,109,1,0,0,0,1,...Rh([1,96,...Lh(M.slice(1)),...Lh(M[0]==="v"?"":M[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),L=new WebAssembly.Module(F),X=new WebAssembly.Instance(L,{e:{f:v}}),J=X.exports.f;return J},yi=(v,M)=>{var F=W1(v);if(F)return F;var L=Y1();try{fc(L,v)}catch(J){if(!(J instanceof TypeError))throw J;var X=q1(v,M);fc(L,X)}return gi.set(v,L),L},xi=v=>{gi.delete(er(v)),fc(v,null),uc.push(v)};if(Vl(),ec(),t.noExitRuntime&&(Il=t.noExitRuntime),t.print&&(T=t.print),t.printErr&&(E=t.printErr),t.wasmBinary&&(A=t.wasmBinary),t.arguments&&(u=t.arguments),t.thisProgram&&(h=t.thisProgram),t.preInit)for(typeof t.preInit=="function"&&(t.preInit=[t.preInit]);t.preInit.length>0;)t.preInit.shift()();t.addFunction=yi,t.removeFunction=xi;var Nh,hc,_n,J1,j1,_o,ns;function $1(v){Nh=v.K,hc=v.M,_n=v.N,J1=_o=v.I,j1=ns=v.L}var K1={l:Ll,C:Nl,q:Bl,z:Gl,G:zl,j:Pe,i:s,a:f,E:k,x:ie,d:ye,y:Ie,c:Ze,p:Mt,m:Un,h:ac,n:kn,F:m1,w:b1,r:S1,k:w1,H:E1,u:A1,g:F1,b:w,o:R1,B:L1,t:N1,f:D1,s:B1,A:O1,e:G1,v:z1,D:V1};function Q1(v){v=Object.assign({},v);var M=L=>X=>L(X)>>>0,F=L=>()=>L()>>>0;return v.K=M(v.K),v.M=M(v.M),v._emscripten_stack_alloc=M(v._emscripten_stack_alloc),v.emscripten_stack_get_current=F(v.emscripten_stack_get_current),v}function ey(){xe();function v(){t.calledRun=!0,!P&&(be(),R?.(t),t.onRuntimeInitialized?.(),Se())}t.setStatus?(t.setStatus("Running..."),setTimeout(()=>{setTimeout(()=>t.setStatus(""),1),v()},1)):v()}var vi;return vi=await mt(),ey(),de?e=t:e=new Promise((v,M)=>{R=v,D=M}),e}var Vd,Hd=W(()=>{Vd=jM});function Au(n,e,t=0){let i=Math.imul(n,73856093)^Math.imul(e,19349663)^Math.imul(t,83492791);return i^i>>>16}function Tu(n,e=!1){let t=n.length/3,i=Eu(t),r=new Uint32Array(t),o=e?new Float32Array(n.length):[],a=new Float64Array(3),c=new Uint32Array(a.buffer),u=0;for(let h=0;h<n.length;h+=3){let d=n[h],p=n[h+1],_=n[h+2];if(e&&(d=Math.fround(d),p=Math.fround(p),_=Math.fround(_)),!Number.isFinite(d)||!Number.isFinite(p)||!Number.isFinite(_)||!e&&(!Number.isFinite(Math.fround(d))||!Number.isFinite(Math.fround(p))||!Number.isFinite(Math.fround(_))))return null;a[0]=d||0,a[1]=p||0,a[2]=_||0;let g=Au(c[0]^c[1],c[2]^c[3],c[4]^c[5])&i.length-1;for(;i[g];){let x=(i[g]-1)*3;if(o[x]===d&&o[x+1]===p&&o[x+2]===_)break;g=g+1&i.length-1}if(!i[g]){let x=u*3;o[x]=d,o[x+1]=p,o[x+2]=_,i[g]=++u}r[h/3]=i[g]-1}return{points:o,map:r}}function Ss(n,e){return Number.isInteger(n)&&n>=0&&n<e}function Pu(n,e,t,i){e*=3,t*=3,i*=3;let r=n[t]-n[e],o=n[t+1]-n[e+1],a=n[t+2]-n[e+2],c=n[i]-n[e],u=n[i+1]-n[e+1],h=n[i+2]-n[e+2];return o*h-a*u===0&&a*c-r*h===0&&r*u-o*c===0}function Wd(n,e){let t=Eu(n.length/3);return(i,r,o,a)=>{let c=Math.min(r,o,a),u=Math.max(r,o,a),h=r+o+a-c-u,d=Au(c,h,u)&t.length-1;for(;t[d];){let p=t[d]-1,_=e[n[p]],g=e[n[p+1]],x=e[n[p+2]];if(Math.min(_,g,x)===c&&Math.max(_,g,x)===u&&_+g+x===r+o+a)return!0;d=d+1&t.length-1}return t[d]=i+1,!1}}var Eu,wr,Cu=W(()=>{Eu=n=>new Uint32Array(2**Math.ceil(Math.log2(Math.max(4,n*1.5))));wr=class{constructor(e,t=!1){this.size=0,this.slots=Eu(e),this.a=new Uint32Array(e),this.b=new Uint32Array(e),this.count=new Uint32Array(e),this.sign=new Int32Array(e),t&&(this.first=new Uint32Array(e),this.second=new Uint32Array(e))}reset(){return this.slots.fill(0),this.count.fill(0,0,this.size),this.sign.fill(0,0,this.size),this.size=0,this}add(e,t,i){let r=Math.min(e,t),o=Math.max(e,t),a=this.slots,c=Au(r,o)&a.length-1;for(;a[c];){let h=a[c]-1;if(this.a[h]===r&&this.b[h]===o)break;c=c+1&a.length-1}a[c]||(this.a[this.size]=r,this.b[this.size]=o,a[c]=++this.size);let u=a[c]-1;this.first&&(this.count[u]===0?this.first[u]=i:this.count[u]===1&&(this.second[u]=i)),this.count[u]++,this.sign[u]+=e<t?1:-1}}});function Ni(n,e){let t=3*e;return[n[t],n[t+1],n[t+2]]}function $M(n,e,t,i){e*=3,t*=3,i*=3;let r=n[e]-n[0],o=n[e+1]-n[1],a=n[e+2]-n[2],c=n[t]-n[0],u=n[t+1]-n[1],h=n[t+2]-n[2],d=n[i]-n[0],p=n[i+1]-n[1],_=n[i+2]-n[2];return(r*(u*_-h*p)+o*(h*d-c*_)+a*(c*p-u*d))/6}function KM(n,e,t,i,r){function o(c){for(;r[c]!==c;)r[c]=r[r[c]],c=r[c];return c}for(let c=0;c<i.size;c++){if(i.count[c]!==2)continue;let u=o(i.first[c]),h=o(i.second[c]);u!==h&&(r[h]=u)}let a=new Map;for(let c=0;c<t.length;c+=3){let u=o(c/3),h=Ni(n,e[t[c]]),d=Ni(n,e[t[c+1]]),p=Ni(n,e[t[c+2]]),_=a.get(u);_||(_={origin:h,bounds:[h.slice(),h.slice()],volume:0,triangles:0},a.set(u,_));let{origin:g,bounds:x}=_,b=h.map((E,A)=>E-g[A]),S=d.map((E,A)=>E-g[A]),T=p.map((E,A)=>E-g[A]);_.volume+=(b[0]*(S[1]*T[2]-S[2]*T[1])+b[1]*(S[2]*T[0]-S[0]*T[2])+b[2]*(S[0]*T[1]-S[1]*T[0]))/6;for(let E=0;E<3;E++)x[0][E]=Math.min(x[0][E],h[E],d[E],p[E]),x[1][E]=Math.max(x[1][E],h[E],d[E],p[E]);_.triangles++}return[...a.values()].filter(c=>c.volume>0).sort((c,u)=>u.volume-c.volume).map(({origin:c,...u})=>u)}function En(n,{maxTriangles:e=Ma,maxSegments:t=300,includeComponents:i=!1,includeIssueSegments:r=!1,edgeBuffer:o=null}={}){let a=n.vertices,c=n.triangles,u=[],h=[],d={boundary:0,nonmanifold:0,orientation:0,duplicate:0},p=R=>({ok:!1,complete:!0,triangles:0,removedDegenerate:0,counts:d,issues:[{code:R}],segments:h,volume:0});if(!Array.isArray(a)||!Array.isArray(c)||!a.length||a.length%3||!c.length||c.length%3)return p("invalid-mesh");if(c.length/3>e)return{...p("inspection-limit"),complete:!1,triangles:c.length/3};let _=Tu(a,!0);if(!_)return p("invalid-coordinate");let{points:g,map:x}=_,b=Wd(c,x),S=!i&&o instanceof wr&&o.a.length>=c.length?o.reset():new wr(c.length,i),T=i?new Int32Array(c.length/3):null,E=null,A=0,P=0;for(let R=0;R<c.length;R+=3){let D=c[R],N=c[R+1],U=c[R+2];if(!Ss(D,x.length)||!Ss(N,x.length)||!Ss(U,x.length))return p("invalid-index");let G=x[D],Z=x[N],V=x[U];if(Pu(g,G,Z,V)){E??=c.slice(0,R),A++;continue}let q=R/3-A;T&&(T[q]=q),E?.push(D,N,U),b(R,G,Z,V)&&d.duplicate++,P+=$M(g,G,Z,V),S.add(G,Z,q),S.add(Z,V,q),S.add(V,G,q)}E??=c;let I=r?{boundary:[],nonmanifold:[],orientation:[]}:null;for(let R=0;R<S.size;R++){let D=S.count[R]===1?"boundary":S.count[R]>2?"nonmanifold":S.sign[R]!==0?"orientation":null;D&&(d[D]++,h.length<t*6&&h.push(...Ni(g,S.a[R]),...Ni(g,S.b[R])),I&&I[D].length<t*6&&I[D].push(...Ni(g,S.a[R]),...Ni(g,S.b[R])))}for(let R of Object.keys(d))d[R]&&u.push({code:R,count:d[R]});return E.length?!u.length&&!(P>0)&&u.push({code:P<0?"inverted":"zero-volume"}):u.push({code:"empty-mesh"}),{ok:!u.length,complete:!0,triangles:E.length/3,removedDegenerate:A,counts:d,issues:u,segments:h,segmentsTruncated:Object.values(d).reduce((R,D)=>R+D,0)>t,volume:P,...I?{issueSegments:I}:{},...A?{cleanTriangles:E}:{},...T&&!u.length?{components:KM(g,x,E,S,T)}:{}}}var Ma,An=W(()=>{Cu();Ma=4e5});var Yd=W(()=>{An()});var Iu=W(()=>{An()});async function Zd(){return Fu||(Fu=Vd(typeof self>"u"?{}:{locateFile:()=>new URL("manifold.wasm",self.location.href).href}).then(n=>(n.setup(),n)).catch(n=>{throw Fu=null,n}))}var Fu,qd=W(()=>{Hd();Yd();Iu();An()});var Er,ws,ba,Sa=W(()=>{Er=Math.pow(2,-24),ws=Symbol("SKIP_GENERATION"),ba={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[ws]:!1}});function $e(n,e,t){return t.min.x=e[n],t.min.y=e[n+1],t.min.z=e[n+2],t.max.x=e[n+3],t.max.y=e[n+4],t.max.z=e[n+5],t}function Es(n){let e=-1,t=-1/0;for(let i=0;i<3;i++){let r=n[i+3]-n[i];r>t&&(t=r,e=i)}return e}function Ru(n,e){e.set(n)}function Lu(n,e,t){let i,r;for(let o=0;o<3;o++){let a=o+3;i=n[o],r=e[o],t[o]=i<r?i:r,i=n[a],r=e[a],t[a]=i>r?i:r}}function As(n,e,t){for(let i=0;i<3;i++){let r=e[n+2*i],o=e[n+2*i+1],a=r-o,c=r+o;a<t[i]&&(t[i]=a),c>t[i+3]&&(t[i+3]=c)}}function Ar(n){let e=n[3]-n[0],t=n[4]-n[1],i=n[5]-n[2];return 2*(e*t+t*i+i*e)}var ei=W(()=>{});function Be(n,e){return e[n+15]===65535}function We(n,e){return e[n+6]}function Je(n,e){return e[n+14]}function Ue(n){return n+8}function ke(n,e){let t=e[n+6];return n+t*8}function Tr(n,e){return e[n+7]}var Bt=W(()=>{});function wa(n,e,t,i,r){let o=1/0,a=1/0,c=1/0,u=-1/0,h=-1/0,d=-1/0,p=1/0,_=1/0,g=1/0,x=-1/0,b=-1/0,S=-1/0,T=n.offset||0;for(let E=(e-T)*6,A=(e+t-T)*6;E<A;E+=6){let P=n[E+0],I=n[E+1],R=P-I,D=P+I;R<o&&(o=R),D>u&&(u=D),P<p&&(p=P),P>x&&(x=P);let N=n[E+2],U=n[E+3],G=N-U,Z=N+U;G<a&&(a=G),Z>h&&(h=Z),N<_&&(_=N),N>b&&(b=N);let V=n[E+4],q=n[E+5],te=V-q,$=V+q;te<c&&(c=te),$>d&&(d=$),V<g&&(g=V),V>S&&(S=V)}i[0]=o,i[1]=a,i[2]=c,i[3]=u,i[4]=h,i[5]=d,r[0]=p,r[1]=_,r[2]=g,r[3]=x,r[4]=b,r[5]=S}var Jd=W(()=>{});function $d(n,e,t,i,r,o){let a=-1,c=0;if(o===0)a=Es(e),a!==-1&&(c=(e[a]+e[a+3])/2);else if(o===1)a=Es(n),a!==-1&&(c=rb(t,i,r,a));else if(o===2){let u=Ar(n),h=1.25*r,d=t.offset||0,p=(i-d)*6,_=(i+r-d)*6;for(let g=0;g<3;g++){let x=e[g],T=(e[g+3]-x)/Tn;if(r<Tn/4){let E=[...ti];E.length=r;let A=0;for(let I=p;I<_;I+=6,A++){let R=E[A];R.candidate=t[I+2*g],R.count=0;let{bounds:D,leftCacheBounds:N,rightCacheBounds:U}=R;for(let G=0;G<3;G++)U[G]=1/0,U[G+3]=-1/0,N[G]=1/0,N[G+3]=-1/0,D[G]=1/0,D[G+3]=-1/0;As(I,t,D)}E.sort(ib);let P=r;for(let I=0;I<P;I++){let R=E[I];for(;I+1<P&&E[I+1].candidate===R.candidate;)E.splice(I+1,1),P--}for(let I=p;I<_;I+=6){let R=t[I+2*g];for(let D=0;D<P;D++){let N=E[D];R>=N.candidate?As(I,t,N.rightCacheBounds):(As(I,t,N.leftCacheBounds),N.count++)}}for(let I=0;I<P;I++){let R=E[I],D=R.count,N=r-R.count,U=R.leftCacheBounds,G=R.rightCacheBounds,Z=0;D!==0&&(Z=Ar(U)/u);let V=0;N!==0&&(V=Ar(G)/u);let q=1+1.25*(Z*D+V*N);q<h&&(a=g,h=q,c=R.candidate)}}else{for(let P=0;P<Tn;P++){let I=ti[P];I.count=0,I.candidate=x+T+P*T;let R=I.bounds;for(let D=0;D<3;D++)R[D]=1/0,R[D+3]=-1/0}for(let P=p;P<_;P+=6){let D=~~((t[P+2*g]-x)/T);D>=Tn&&(D=Tn-1);let N=ti[D];N.count++,As(P,t,N.bounds)}let E=ti[Tn-1];Ru(E.bounds,E.rightCacheBounds);for(let P=Tn-2;P>=0;P--){let I=ti[P],R=ti[P+1];Lu(I.bounds,R.rightCacheBounds,I.rightCacheBounds)}let A=0;for(let P=0;P<Tn-1;P++){let I=ti[P],R=I.count,D=I.bounds,U=ti[P+1].rightCacheBounds;R!==0&&(A===0?Ru(D,Ea):Lu(D,Ea,Ea)),A+=R;let G=0,Z=0;A!==0&&(G=Ar(Ea)/u);let V=r-A;V!==0&&(Z=Ar(U)/u);let q=1+1.25*(G*A+Z*V);q<h&&(a=g,h=q,c=I.candidate)}}}}else console.warn(`BVH: Invalid build strategy value ${o} used.`);return{axis:a,pos:c}}function rb(n,e,t,i){let r=0,o=n.offset;for(let a=e,c=e+t;a<c;a++)r+=n[(a-o)*6+i*2];return r/t}var Tn,ib,ti,Ea,Kd=W(()=>{ei();Tn=32,ib=(n,e)=>n.candidate-e.candidate,ti=new Array(Tn).fill().map(()=>({count:0,bounds:new Float32Array(6),rightCacheBounds:new Float32Array(6),leftCacheBounds:new Float32Array(6),candidate:0})),Ea=new Float32Array(6)});var Pr,Qd=W(()=>{Pr=class{constructor(){this.boundingData=new Float32Array(6)}}});function ep(n,e,t,i,r,o){let a=i,c=i+r-1,u=o.pos,h=o.axis*2,d=t.offset||0;for(;;){for(;a<=c&&t[(a-d)*6+h]<u;)a++;for(;a<=c&&t[(c-d)*6+h]>=u;)c--;if(a<c){for(let p=0;p<e;p++){let _=n[a*e+p];n[a*e+p]=n[c*e+p],n[c*e+p]=_}for(let p=0;p<6;p++){let _=a-d,g=c-d,x=t[_*6+p];t[_*6+p]=t[g*6+p],t[g*6+p]=x}a++,c--}else return a}}var tp=W(()=>{});function Ta(n){return"count"in n?1:1+Ta(n.left)+Ta(n.right)}function rp(n,e,t){return np=new Float32Array(t),Aa=new Uint32Array(t),Nu=new Uint16Array(t),ip=new Uint8Array(t),Du(n,e)}function Du(n,e){let t=n/4,i=n/2,r="count"in e,o=e.boundingData;for(let a=0;a<6;a++)np[t+a]=o[a];if(r)return e.buffer?(ip.set(new Uint8Array(e.buffer),n),n+e.buffer.byteLength):(Aa[t+6]=e.offset,Nu[i+14]=e.count,Nu[i+15]=65535,n+32);{let{left:a,right:c,splitAxis:u}=e,h=n+32,d=Du(h,a),p=n/32,g=d/32-p;if(g>sb)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");return Aa[t+6]=g,Aa[t+7]=u,Du(d,c)}}var np,Aa,Nu,ip,sb,sp=W(()=>{sb=Math.pow(2,32)});function ob(n,e,t,i,r,o){let{maxDepth:a,verbose:c,targetLeafSize:u,_strictLeafSize:h=1/0,strategy:d,onProgress:p}=r,_=n.primitiveBuffer,g=n.primitiveBufferStride,x=new Float32Array(6),b=!1,S=new Pr;return wa(e,t,i,S.boundingData,x),E(S,t,i,x),S;function T(A){p&&p((A-o.offset)/o.count)}function E(A,P,I,R=null,D=0){!b&&D>=a&&(b=!0,c&&console.warn(`BVH: Max depth of ${a} reached when generating BVH. Consider increasing maxDepth.`));let N=I>h;if(I<=u&&!N||D>=a)return T(P+I),A.offset=P,A.count=I,A;let U=$d(A.boundingData,R,e,P,I,d),G=U.axis===-1?-1:ep(_,g,e,P,I,U);if(U.axis===-1||G===P||G===P+I){if(!N)return T(P+I),A.offset=P,A.count=I,A;U.axis=Math.max(0,Es(A.boundingData)),G=P+Math.max(1,Math.floor(I/2))}A.splitAxis=U.axis;let Z=new Pr,V=P,q=G-P;A.left=Z,wa(e,V,q,Z.boundingData,x),E(Z,V,q,x,D+1);let te=new Pr,$=G,H=I-q;return A.right=te,wa(e,$,H,te.boundingData,x),E(te,$,H,x,D+1),A}}function op(n,e){let t=e.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=n.getRootRanges(e.range),r=i[0],o=i[i.length-1],a={offset:r.offset,count:o.offset+o.count-r.offset},c=new Float32Array(6*a.count);c.offset=a.offset,n.computePrimitiveBounds(a.offset,a.count,c),n._roots=i.map(u=>{let h=ob(n,c,u.offset,u.count,e,a),d=Ta(h),p=new t(32*d);return rp(0,h,p),p})}var ap=W(()=>{Jd();Kd();ei();Qd();tp();sp()});var ni,Pa=W(()=>{ni=class{constructor(e){this._getNewPrimitive=e,this._primitives=[]}getPrimitive(){let e=this._primitives;return e.length===0?this._getNewPrimitive():e.pop()}releasePrimitive(e){this._primitives.push(e)}}});var Bu,Ge,Pn=W(()=>{Bu=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let e=[],t=null;this.setBuffer=i=>{t&&e.push(t),t=i,this.float32Array=new Float32Array(i),this.uint16Array=new Uint16Array(i),this.uint32Array=new Uint32Array(i)},this.clearBuffer=()=>{t=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,e.length!==0&&this.setBuffer(e.pop())}}},Ge=new Bu});function lp(n,e,t,i,r,o){ii=Ca.getPrimitive(),Ir=Ca.getPrimitive(),Cr.push(ii,Ir),Ge.setBuffer(n._roots[e]);let a=Ou(0,n.geometry,t,i,r,o);Ge.clearBuffer(),Ca.releasePrimitive(ii),Ca.releasePrimitive(Ir),Cr.pop(),Cr.pop();let c=Cr.length;return c>0&&(Ir=Cr[c-1],ii=Cr[c-2]),a}function Ou(n,e,t,i,r=null,o=0,a=0){let{float32Array:c,uint16Array:u,uint32Array:h}=Ge,d=n*2;if(Be(d,u)){let _=We(n,h),g=Je(d,u);return $e(n,c,ii),i(_,g,!1,a,o+n/8,ii)}else{let G=function(V){let{uint16Array:q,uint32Array:te}=Ge,$=V*2;for(;!Be($,q);)V=Ue(V),$=V*2;return We(V,te)},Z=function(V){let{uint16Array:q,uint32Array:te}=Ge,$=V*2;for(;!Be($,q);)V=ke(V,te),$=V*2;return We(V,te)+Je($,q)},_=Ue(n),g=ke(n,h),x=_,b=g,S,T,E,A;if(r&&(E=ii,A=Ir,$e(x,c,E),$e(b,c,A),S=r(E),T=r(A),T<S)){x=g,b=_;let V=S;S=T,T=V,E=A}E||(E=ii,$e(x,c,E));let P=Be(x*2,u),I=t(E,P,S,a+1,o+x/8),R;if(I===2){let V=G(x),te=Z(x)-V;R=i(V,te,!0,a+1,o+x/8,E)}else R=I&&Ou(x,e,t,i,r,o,a+1);if(R)return!0;A=Ir,$e(b,c,A);let D=Be(b*2,u),N=t(A,D,T,a+1,o+b/8),U;if(N===2){let V=G(b),te=Z(b)-V;U=i(V,te,!0,a+1,o+b/8,A)}else U=N&&Ou(b,e,t,i,r,o,a+1);return!!U}}var ii,Ir,Cr,Ca,cp=W(()=>{ze();ei();Pa();Bt();Pn();Cr=[],Ca=new ni(()=>new Fe)});function up(n,e,t,i){if(ku)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");ku=!0;let r=n._roots,o=e._roots,a,c=0,u=0,h=new Me().copy(t).invert();for(let d=0,p=r.length;d<p;d++){Ts.setBuffer(r[d]),u=0;let _=ri.getPrimitive();$e(0,Ts.float32Array,_),_.applyMatrix4(h);for(let g=0,x=o.length;g<x&&(Ia.setBuffer(o[g]),a=ln(0,0,t,h,i,c,u,0,0,_),Ia.clearBuffer(),u+=o[g].byteLength/32,!a);g++);if(ri.releasePrimitive(_),Ts.clearBuffer(),c+=r[d].byteLength/32,a)break}return ku=!1,a}function ln(n,e,t,i,r,o=0,a=0,c=0,u=0,h=null,d=!1){let p,_;d?(p=Ia,_=Ts):(p=Ts,_=Ia);let g=p.float32Array,x=p.uint32Array,b=p.uint16Array,S=_.float32Array,T=_.uint32Array,E=_.uint16Array,A=n*2,P=e*2,I=Be(A,b),R=Be(P,E),D=!1;if(R&&I)d?D=r(We(e,T),Je(e*2,E),We(n,x),Je(n*2,b),u,a+e/8,c,o+n/8):D=r(We(n,x),Je(n*2,b),We(e,T),Je(e*2,E),c,o+n/8,u,a+e/8);else if(R){let N=ri.getPrimitive();$e(e,S,N),N.applyMatrix4(t);let U=Ue(n),G=ke(n,x);$e(U,g,Fr),$e(G,g,Rr);let Z=N.intersectsBox(Fr),V=N.intersectsBox(Rr);D=Z&&ln(e,U,i,t,r,a,o,u,c+1,N,!d)||V&&ln(e,G,i,t,r,a,o,u,c+1,N,!d),ri.releasePrimitive(N)}else{let N=Ue(e),U=ke(e,T);$e(N,S,zu),$e(U,S,Uu);let G=h.intersectsBox(zu),Z=h.intersectsBox(Uu);if(G&&Z)D=ln(n,N,t,i,r,o,a,c,u+1,h,d)||ln(n,U,t,i,r,o,a,c,u+1,h,d);else if(G)if(I)D=ln(n,N,t,i,r,o,a,c,u+1,h,d);else{let V=ri.getPrimitive();V.copy(zu).applyMatrix4(t);let q=Ue(n),te=ke(n,x);$e(q,g,Fr),$e(te,g,Rr);let $=V.intersectsBox(Fr),H=V.intersectsBox(Rr);D=$&&ln(N,q,i,t,r,a,o,u,c+1,V,!d)||H&&ln(N,te,i,t,r,a,o,u,c+1,V,!d),ri.releasePrimitive(V)}else if(Z)if(I)D=ln(n,U,t,i,r,o,a,c,u+1,h,d);else{let V=ri.getPrimitive();V.copy(Uu).applyMatrix4(t);let q=Ue(n),te=ke(n,x);$e(q,g,Fr),$e(te,g,Rr);let $=V.intersectsBox(Fr),H=V.intersectsBox(Rr);D=$&&ln(U,q,i,t,r,a,o,u,c+1,V,!d)||H&&ln(U,te,i,t,r,a,o,u,c+1,V,!d),ri.releasePrimitive(V)}}return D}var Ts,Ia,ri,Fr,Rr,zu,Uu,ku,fp=W(()=>{ze();Pn();Bt();ei();Pa();Ts=new Ge.constructor,Ia=new Ge.constructor,ri=new ni(()=>new Fe),Fr=new Fe,Rr=new Fe,zu=new Fe,Uu=new Fe,ku=!1});var Fa,hp=W(()=>{Bt();Fa=new class{constructor(){let n=null,e=null,t=null,i=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(o,a)=>{if(i)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=a,this.buffer=n=o._roots[a],this.uint16Array=t=new Uint16Array(n),this.uint32Array=e=new Uint32Array(n)},this.reset=()=>{this.root=null,this.buffer=n=null,this.uint16Array=t=null,this.uint32Array=e=null},this.getRangeStart=o=>{let a=o*2;for(;!Be(a,t);)o=Ue(o),a=o*2;return We(o,e)},this.getRangeEnd=o=>{let a=o*2;for(;!Be(a,t);)o=ke(o,e),a=o*2;return We(o,e)+Je(a,t)};let r=(o,a,c)=>{let u=a*2,h=Be(u,t);if(!o(c,h,a)&&!h){let p=Ue(a),_=ke(a,e);r(o,p,c+1),r(o,_,c+1)}};this.traverseBuffer=o=>{if(i)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");i=!0;try{r(o,0,0)}finally{i=!1}},this.traverse=o=>{this.traverseBuffer((a,c,u)=>{if(c){let h=u*2,d=e[u+6],p=t[h+14];return o(a,c,new Float32Array(n,u*4,6),d,p)}else{let h=Tr(u,e);return o(a,c,new Float32Array(n,u*4,6),h)}})}}}});var dp,Lr,Ra,Xu=W(()=>{ze();Sa();ei();Bt();ap();cp();fp();hp();dp=new Fe,Lr=new Float32Array(6),Ra=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(e){e={...ba,...e},"maxLeafSize"in e&&(console.warn('BVH: "maxLeafSize" option has been deprecated. Use "targetLeafSize", instead.'),e={...e,targetLeafSize:e.maxLeafSize}),op(this,e)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(e,t,i,r){let o=1/0,a=1/0,c=1/0,u=-1/0,h=-1/0,d=-1/0;for(let p=e,_=e+t;p<_;p++){this.writePrimitiveBounds(p,Lr,0);let[g,x,b,S,T,E]=Lr;g<o&&(o=g),S>u&&(u=S),x<a&&(a=x),T>h&&(h=T),b<c&&(c=b),E>d&&(d=E)}return i[r+0]=o,i[r+1]=a,i[r+2]=c,i[r+3]=u,i[r+4]=h,i[r+5]=d,i}computePrimitiveBounds(e,t,i){let r=i.offset||0;for(let o=e,a=e+t;o<a;o++){this.writePrimitiveBounds(o,Lr,0);let[c,u,h,d,p,_]=Lr,g=(c+d)/2,x=(u+p)/2,b=(h+_)/2,S=(d-c)/2,T=(p-u)/2,E=(_-h)/2,A=(o-r)*6;i[A+0]=g,i[A+1]=S+(Math.abs(g)+S)*Er,i[A+2]=x,i[A+3]=T+(Math.abs(x)+T)*Er,i[A+4]=b,i[A+5]=E+(Math.abs(b)+E)*Er}return i}shiftPrimitiveOffsets(e){let t=this._indirectBuffer;if(t)for(let i=0,r=t.length;i<r;i++)t[i]+=e;else{let i=this._roots;for(let r=0;r<i.length;r++){let o=i[r],a=new Uint32Array(o),c=new Uint16Array(o),u=o.byteLength/32;for(let h=0;h<u;h++){let d=8*h,p=2*d;Be(p,c)&&(a[d+6]+=e)}}}}traverse(e,t=0){Fa.setBVH(this,t),Fa.traverse(e),Fa.reset()}refit(){let e=this._roots;for(let t=0,i=e.length;t<i;t++){let r=e[t],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),u=r.byteLength/32;for(let h=u-1;h>=0;h--){let d=h*8,p=d*2;if(Be(p,a)){let g=We(d,o),x=Je(p,a);this.writePrimitiveRangeBounds(g,x,Lr,0),c.set(Lr,d)}else{let g=Ue(d),x=ke(d,o);for(let b=0;b<3;b++){let S=c[g+b],T=c[g+b+3],E=c[x+b],A=c[x+b+3];c[d+b]=S<E?S:E,c[d+b+3]=T>A?T:A}}}}}getBoundingBox(e){return e.makeEmpty(),this._roots.forEach(i=>{$e(0,new Float32Array(i),dp),e.union(dp)}),e}shapecast(e){let{boundsTraverseOrder:t,intersectsBounds:i,intersectsRange:r,intersectsPrimitive:o,scratchPrimitive:a,iterate:c}=e;if(r&&o){let p=r;r=(_,g,x,b,S)=>p(_,g,x,b,S)?!0:c(_,g,this,o,x,b,a)}else r||(o?r=(p,_,g,x)=>c(p,_,this,o,g,x,a):r=(p,_,g)=>g);let u=!1,h=0,d=this._roots;for(let p=0,_=d.length;p<_;p++){let g=d[p];if(u=lp(this,p,i,r,t,h),u)break;h+=g.byteLength/32}return u}bvhcast(e,t,i){let{intersectsRanges:r}=i;return up(this,e,t,r)}}});function pp(){return typeof SharedArrayBuffer<"u"}var mp=W(()=>{});function Vu(n){return n.index?n.index.count:n.attributes.position.count}function si(n){return Vu(n)/3}function lb(n,e=ArrayBuffer){return n>65535?new Uint32Array(new e(4*n)):new Uint16Array(new e(2*n))}function _p(n,e){if(!n.index){let t=n.attributes.position.count,i=e.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,r=lb(t,i);n.setIndex(new yt(r,1));for(let o=0;o<t;o++)r[o]=o}}function cb(n,e,t){let i=Vu(n)/t,r=e||n.drawRange,o=r.start/t,a=(r.start+r.count)/t,c=Math.max(0,o),u=Math.min(i,a)-c;return{offset:Math.floor(c),count:Math.floor(u)}}function ub(n,e){return n.groups.map(t=>({offset:t.start/e,count:t.count/e}))}function Hu(n,e,t){let i=cb(n,e,t),r=ub(n,t);if(!r.length)return[i];let o=[],a=i.offset,c=i.offset+i.count,u=Vu(n)/t,h=[];for(let _ of r){let{offset:g,count:x}=_,b=g,S=isFinite(x)?x:u-g,T=g+S;b<c&&T>a&&(h.push({pos:Math.max(a,b),isStart:!0}),h.push({pos:Math.min(c,T),isStart:!1}))}h.sort((_,g)=>_.pos!==g.pos?_.pos-g.pos:_.type==="end"?-1:1);let d=0,p=null;for(let _ of h){let g=_.pos;d!==0&&g!==p&&o.push({offset:p,count:g-p}),d+=_.isStart?1:-1,p=g}return o}var Nr=W(()=>{ze()});function fb(n,e){let t=n[n.length-1],i=t.offset+t.count>2**16,r=n.reduce((h,d)=>h+d.count,0),o=i?4:2,a=e?new SharedArrayBuffer(r*o):new ArrayBuffer(r*o),c=i?new Uint32Array(a):new Uint16Array(a),u=0;for(let h=0;h<n.length;h++){let{offset:d,count:p}=n[h];for(let _=0;_<p;_++)c[u+_]=d+_;u+=p}return c}var La,Wu=W(()=>{ze();Sa();mp();Nr();Xu();La=class extends Ra{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(e){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(e){}constructor(e,t={}){if(e.isBufferGeometry){if(e.index&&e.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(t.useSharedArrayBuffer&&!pp())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=e,this.resolvePrimitiveIndex=t.indirect?i=>this._indirectBuffer[i]:i=>i,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,t={...ba,...t},t[ws]||this.init(t)}init(e){let{geometry:t,primitiveStride:i}=this;if(e.indirect){let r=Hu(t,e.range,i),o=fb(r,e.useSharedArrayBuffer);this._indirectBuffer=o}else _p(t,e);super.init(e),!t.boundingBox&&e.setBoundingBox&&(t.boundingBox=this.getBoundingBox(new Fe))}getRootRanges(e){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:Hu(this.geometry,e,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}}});var Wt,Yu=W(()=>{ze();Wt=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(e,t){let i=1/0,r=-1/0;for(let o=0,a=e.length;o<a;o++){let u=e[o][t];i=u<i?u:i,r=u>r?u:r}this.min=i,this.max=r}setFromPoints(e,t){let i=1/0,r=-1/0;for(let o=0,a=t.length;o<a;o++){let c=t[o],u=e.dot(c);i=u<i?u:i,r=u>r?u:r}this.min=i,this.max=r}isSeparated(e){return this.min>e.max||e.min>this.max}};Wt.prototype.setFromBox=(function(){let n=new B;return function(t,i){let r=i.min,o=i.max,a=1/0,c=-1/0;for(let u=0;u<=1;u++)for(let h=0;h<=1;h++)for(let d=0;d<=1;d++){n.x=r.x*u+o.x*(1-u),n.y=r.y*h+o.y*(1-h),n.z=r.z*d+o.z*(1-d);let p=t.dot(n);a=Math.min(p,a),c=Math.max(p,c)}this.min=a,this.max=c}})()});var hb,Ps,gp,Zu=W(()=>{ze();hb=(function(){let n=new B,e=new B,t=new B;return function(r,o,a){let c=r.start,u=n,h=o.start,d=e;t.subVectors(c,h),n.subVectors(r.end,r.start),e.subVectors(o.end,o.start);let p=t.dot(d),_=d.dot(u),g=d.dot(d),x=t.dot(u),S=u.dot(u)*g-_*_,T,E;S!==0?T=(p*_-x*g)/S:T=0,E=(p+T*_)/g,a.x=T,a.y=E}})(),Ps=(function(){let n=new Oe,e=new B,t=new B;return function(r,o,a,c){hb(r,o,n);let u=n.x,h=n.y;if(u>=0&&u<=1&&h>=0&&h<=1){r.at(u,a),o.at(h,c);return}else if(u>=0&&u<=1){h<0?o.at(0,c):o.at(1,c),r.closestPointToPoint(c,!0,a);return}else if(h>=0&&h<=1){u<0?r.at(0,a):r.at(1,a),o.closestPointToPoint(a,!0,c);return}else{let d;u<0?d=r.start:d=r.end;let p;h<0?p=o.start:p=o.end;let _=e,g=t;if(r.closestPointToPoint(p,!0,e),o.closestPointToPoint(d,!0,t),_.distanceToSquared(p)<=g.distanceToSquared(d)){a.copy(_),c.copy(p);return}else{a.copy(d),c.copy(g);return}}}})(),gp=(function(){let n=new B,e=new B,t=new Dt,i=new Ct;return function(o,a){let{radius:c,center:u}=o,{a:h,b:d,c:p}=a;if(i.start=h,i.end=d,i.closestPointToPoint(u,!0,n).distanceTo(u)<=c||(i.start=h,i.end=p,i.closestPointToPoint(u,!0,n).distanceTo(u)<=c)||(i.start=d,i.end=p,i.closestPointToPoint(u,!0,n).distanceTo(u)<=c))return!0;let b=a.getPlane(t);if(Math.abs(b.distanceToPoint(u))<=c){let T=b.projectPoint(u,e);if(a.containsPoint(T))return!0}return!1}})()});function en(n){return Math.abs(n)<Cn}var db,Cn,yp,xt,Dr=W(()=>{ze();Yu();Zu();db=["x","y","z"],Cn=1e-15,yp=Cn*Cn;xt=class extends Et{constructor(...e){super(...e),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new B),this.satBounds=new Array(4).fill().map(()=>new Wt),this.points=[this.a,this.b,this.c],this.plane=new Dt,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Ct,this.needsUpdate=!0}intersectsSphere(e){return gp(e,this)}update(){let e=this.a,t=this.b,i=this.c,r=this.points,o=this.satAxes,a=this.satBounds,c=o[0],u=a[0];this.getNormal(c),u.setFromPoints(c,r);let h=o[1],d=a[1];h.subVectors(e,t),d.setFromPoints(h,r);let p=o[2],_=a[2];p.subVectors(t,i),_.setFromPoints(p,r);let g=o[3],x=a[3];g.subVectors(i,e),x.setFromPoints(g,r);let b=h.length(),S=p.length(),T=g.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,b<Cn?S<Cn||T<Cn?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(i)):S<Cn?T<Cn?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(e)):T<Cn&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(i),this.degenerateSegment.end.copy(t)),this.plane.setFromNormalAndCoplanarPoint(c,e),this.needsUpdate=!1}};xt.prototype.closestPointToSegment=(function(){let n=new B,e=new B,t=new Ct;return function(r,o=null,a=null){let{start:c,end:u}=r,h=this.points,d,p=1/0;for(let _=0;_<3;_++){let g=(_+1)%3;t.start.copy(h[_]),t.end.copy(h[g]),Ps(t,r,n,e),d=n.distanceToSquared(e),d<p&&(p=d,o&&o.copy(n),a&&a.copy(e))}return this.closestPointToPoint(c,n),d=c.distanceToSquared(n),d<p&&(p=d,o&&o.copy(n),a&&a.copy(c)),this.closestPointToPoint(u,n),d=u.distanceToSquared(n),d<p&&(p=d,o&&o.copy(n),a&&a.copy(u)),Math.sqrt(p)}})();xt.prototype.intersectsTriangle=(function(){let n=new xt,e=new Wt,t=new Wt,i=new B,r=new B,o=new B,a=new B,c=new Ct,u=new Ct,h=new B,d=new Oe,p=new Oe;function _(A,P,I,R){let D=i;!A.isDegenerateIntoPoint&&!A.isDegenerateIntoSegment?D.copy(A.plane.normal):D.copy(P.plane.normal);let N=A.satBounds,U=A.satAxes;for(let V=1;V<4;V++){let q=N[V],te=U[V];if(e.setFromPoints(te,P.points),q.isSeparated(e)||(a.copy(D).cross(te),e.setFromPoints(a,A.points),t.setFromPoints(a,P.points),e.isSeparated(t)))return!1}let G=P.satBounds,Z=P.satAxes;for(let V=1;V<4;V++){let q=G[V],te=Z[V];if(e.setFromPoints(te,A.points),q.isSeparated(e)||(a.crossVectors(D,te),e.setFromPoints(a,A.points),t.setFromPoints(a,P.points),e.isSeparated(t)))return!1}return I&&(R||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),I.start.set(0,0,0),I.end.set(0,0,0)),!0}function g(A,P,I,R,D,N,U,G,Z,V,q){let te=U/(U-G);V.x=R+(D-R)*te,q.start.subVectors(P,A).multiplyScalar(te).add(A),te=U/(U-Z),V.y=R+(N-R)*te,q.end.subVectors(I,A).multiplyScalar(te).add(A)}function x(A,P,I,R,D,N,U,G,Z,V,q){if(D>0)g(A.c,A.a,A.b,R,P,I,Z,U,G,V,q);else if(N>0)g(A.b,A.a,A.c,I,P,R,G,U,Z,V,q);else if(G*Z>0||U!=0)g(A.a,A.b,A.c,P,I,R,U,G,Z,V,q);else if(G!=0)g(A.b,A.a,A.c,I,P,R,G,U,Z,V,q);else if(Z!=0)g(A.c,A.a,A.b,R,P,I,Z,U,G,V,q);else return!0;return!1}function b(A,P,I,R){let D=P.degenerateSegment,N=A.plane.distanceToPoint(D.start),U=A.plane.distanceToPoint(D.end);return en(N)?en(U)?_(A,P,I,R):(I&&(I.start.copy(D.start),I.end.copy(D.start)),A.containsPoint(D.start)):en(U)?(I&&(I.start.copy(D.end),I.end.copy(D.end)),A.containsPoint(D.end)):A.plane.intersectLine(D,i)!=null?(I&&(I.start.copy(i),I.end.copy(i)),A.containsPoint(i)):!1}function S(A,P,I){let R=P.a;return en(A.plane.distanceToPoint(R))&&A.containsPoint(R)?(I&&(I.start.copy(R),I.end.copy(R)),!0):!1}function T(A,P,I){let R=A.degenerateSegment,D=P.a;return R.closestPointToPoint(D,!0,i),D.distanceToSquared(i)<yp?(I&&(I.start.copy(D),I.end.copy(D)),!0):!1}function E(A,P,I,R){if(A.isDegenerateIntoSegment)if(P.isDegenerateIntoSegment){let D=A.degenerateSegment,N=P.degenerateSegment,U=r,G=o;D.delta(U),N.delta(G);let Z=i.subVectors(N.start,D.start),V=U.x*G.y-U.y*G.x;if(en(V))return!1;let q=(Z.x*G.y-Z.y*G.x)/V,te=-(U.x*Z.y-U.y*Z.x)/V;if(q<0||q>1||te<0||te>1)return!1;let $=D.start.z+U.z*q,H=N.start.z+G.z*te;return en($-H)?(I&&(I.start.copy(D.start).addScaledVector(U,q),I.end.copy(D.start).addScaledVector(U,q)),!0):!1}else return P.isDegenerateIntoPoint?T(A,P,I):b(P,A,I,R);else{if(A.isDegenerateIntoPoint)return P.isDegenerateIntoPoint?P.a.distanceToSquared(A.a)<yp?(I&&(I.start.copy(A.a),I.end.copy(A.a)),!0):!1:P.isDegenerateIntoSegment?T(P,A,I):S(P,A,I);if(P.isDegenerateIntoPoint)return S(A,P,I);if(P.isDegenerateIntoSegment)return b(A,P,I,R)}}return function(P,I=null,R=!1){this.needsUpdate&&this.update(),P.isExtendedTriangle?P.needsUpdate&&P.update():(n.copy(P),n.update(),P=n);let D=E(this,P,I,R);if(D!==void 0)return D;let N=this.plane,U=P.plane,G=U.distanceToPoint(this.a),Z=U.distanceToPoint(this.b),V=U.distanceToPoint(this.c);en(G)&&(G=0),en(Z)&&(Z=0),en(V)&&(V=0);let q=G*Z,te=G*V;if(q>0&&te>0)return!1;let $=N.distanceToPoint(P.a),H=N.distanceToPoint(P.b),ae=N.distanceToPoint(P.c);en($)&&($=0),en(H)&&(H=0),en(ae)&&(ae=0);let de=$*H,_e=$*ae;if(de>0&&_e>0)return!1;r.copy(N.normal),o.copy(U.normal);let xe=r.cross(o),be=0,Se=Math.abs(xe.x),Ne=Math.abs(xe.y);Ne>Se&&(Se=Ne,be=1),Math.abs(xe.z)>Se&&(be=2);let He=db[be],Tt=this.a[He],rn=this.b[He],Pt=this.c[He],Ot=P.a[He],Rt=P.b[He],mt=P.c[He];if(x(this,Tt,rn,Pt,q,te,G,Z,V,d,c))return _(this,P,I,R);if(x(P,Ot,Rt,mt,de,_e,$,H,ae,p,u))return _(this,P,I,R);if(d.y<d.x){let Gt=d.y;d.y=d.x,d.x=Gt,h.copy(c.start),c.start.copy(c.end),c.end.copy(h)}if(p.y<p.x){let Gt=p.y;p.y=p.x,p.x=Gt,h.copy(u.start),u.start.copy(u.end),u.end.copy(h)}return d.y<p.x||p.y<d.x?!1:(I&&(p.x>d.x?I.start.copy(u.start):I.start.copy(c.start),p.y<d.y?I.end.copy(u.end):I.end.copy(c.end)),!0)}})();xt.prototype.distanceToPoint=(function(){let n=new B;return function(t){return this.closestPointToPoint(t,n),t.distanceTo(n)}})();xt.prototype.distanceToTriangle=(function(){let n=new B,e=new B,t=["a","b","c"],i=new Ct,r=new Ct;return function(a,c=null,u=null){let h=c||u?i:null;if(this.intersectsTriangle(a,h,!0))return(c||u)&&(c&&h.getCenter(c),u&&h.getCenter(u)),0;let d=1/0;for(let p=0;p<3;p++){let _,g=t[p],x=a[g];this.closestPointToPoint(x,n),_=x.distanceToSquared(n),_<d&&(d=_,c&&c.copy(n),u&&u.copy(x));let b=this[g];a.closestPointToPoint(b,n),_=b.distanceToSquared(n),_<d&&(d=_,c&&c.copy(b),u&&u.copy(n))}for(let p=0;p<3;p++){let _=t[p],g=t[(p+1)%3];i.set(this[_],this[g]);for(let x=0;x<3;x++){let b=t[x],S=t[(x+1)%3];r.set(a[b],a[S]),Ps(i,r,n,e);let T=n.distanceToSquared(e);T<d&&(d=T,c&&c.copy(n),u&&u.copy(e))}}return Math.sqrt(d)}})()});var ct,Di=W(()=>{ze();Yu();Dr();Zu();ct=class{constructor(e,t,i){this.isOrientedBox=!0,this.min=new B,this.max=new B,this.matrix=new Me,this.invMatrix=new Me,this.points=new Array(8).fill().map(()=>new B),this.satAxes=new Array(3).fill().map(()=>new B),this.satBounds=new Array(3).fill().map(()=>new Wt),this.alignedSatBounds=new Array(3).fill().map(()=>new Wt),this.needsUpdate=!1,e&&this.min.copy(e),t&&this.max.copy(t),i&&this.matrix.copy(i)}set(e,t,i){this.min.copy(e),this.max.copy(t),this.matrix.copy(i),this.needsUpdate=!0}copy(e){this.min.copy(e.min),this.max.copy(e.max),this.matrix.copy(e.matrix),this.needsUpdate=!0}};ct.prototype.update=(function(){return function(){let e=this.matrix,t=this.min,i=this.max,r=this.points;for(let h=0;h<=1;h++)for(let d=0;d<=1;d++)for(let p=0;p<=1;p++){let _=1*h|2*d|4*p,g=r[_];g.x=h?i.x:t.x,g.y=d?i.y:t.y,g.z=p?i.z:t.z,g.applyMatrix4(e)}let o=this.satBounds,a=this.satAxes,c=r[0];for(let h=0;h<3;h++){let d=a[h],p=o[h],_=1<<h,g=r[_];d.subVectors(c,g),p.setFromPoints(d,r)}let u=this.alignedSatBounds;u[0].setFromPointsField(r,"x"),u[1].setFromPointsField(r,"y"),u[2].setFromPointsField(r,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();ct.prototype.intersectsBox=(function(){let n=new Wt;return function(t){this.needsUpdate&&this.update();let i=t.min,r=t.max,o=this.satBounds,a=this.satAxes,c=this.alignedSatBounds;if(n.min=i.x,n.max=r.x,c[0].isSeparated(n)||(n.min=i.y,n.max=r.y,c[1].isSeparated(n))||(n.min=i.z,n.max=r.z,c[2].isSeparated(n)))return!1;for(let u=0;u<3;u++){let h=a[u],d=o[u];if(n.setFromBox(h,t),d.isSeparated(n))return!1}return!0}})();ct.prototype.intersectsTriangle=(function(){let n=new xt,e=new Array(3),t=new Wt,i=new Wt,r=new B;return function(a){this.needsUpdate&&this.update(),a.isExtendedTriangle?a.needsUpdate&&a.update():(n.copy(a),n.update(),a=n);let c=this.satBounds,u=this.satAxes;e[0]=a.a,e[1]=a.b,e[2]=a.c;for(let _=0;_<3;_++){let g=c[_],x=u[_];if(t.setFromPoints(x,e),g.isSeparated(t))return!1}let h=a.satBounds,d=a.satAxes,p=this.points;for(let _=0;_<3;_++){let g=h[_],x=d[_];if(t.setFromPoints(x,p),g.isSeparated(t))return!1}for(let _=0;_<3;_++){let g=u[_];for(let x=0;x<4;x++){let b=d[x];if(r.crossVectors(g,b),t.setFromPoints(r,e),i.setFromPoints(r,p),t.isSeparated(i))return!1}}return!0}})();ct.prototype.closestPointToPoint=(function(){return function(e,t){return this.needsUpdate&&this.update(),t.copy(e).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),t}})();ct.prototype.distanceToPoint=(function(){let n=new B;return function(t){return this.closestPointToPoint(t,n),t.distanceTo(n)}})();ct.prototype.distanceToBox=(function(){let n=["x","y","z"],e=new Array(12).fill().map(()=>new Ct),t=new Array(12).fill().map(()=>new Ct),i=new B,r=new B;return function(a,c=0,u=null,h=null){if(this.needsUpdate&&this.update(),this.intersectsBox(a))return(u||h)&&(a.getCenter(r),this.closestPointToPoint(r,i),a.closestPointToPoint(i,r),u&&u.copy(i),h&&h.copy(r)),0;let d=c*c,p=a.min,_=a.max,g=this.points,x=1/0;for(let S=0;S<8;S++){let T=g[S];r.copy(T).clamp(p,_);let E=T.distanceToSquared(r);if(E<x&&(x=E,u&&u.copy(T),h&&h.copy(r),E<d))return Math.sqrt(E)}let b=0;for(let S=0;S<3;S++)for(let T=0;T<=1;T++)for(let E=0;E<=1;E++){let A=(S+1)%3,P=(S+2)%3,I=T<<A|E<<P,R=1<<S|T<<A|E<<P,D=g[I],N=g[R];e[b].set(D,N);let G=n[S],Z=n[A],V=n[P],q=t[b],te=q.start,$=q.end;te[G]=p[G],te[Z]=T?p[Z]:_[Z],te[V]=E?p[V]:_[Z],$[G]=_[G],$[Z]=T?p[Z]:_[Z],$[V]=E?p[V]:_[Z],b++}for(let S=0;S<=1;S++)for(let T=0;T<=1;T++)for(let E=0;E<=1;E++){r.x=S?_.x:p.x,r.y=T?_.y:p.y,r.z=E?_.z:p.z,this.closestPointToPoint(r,i);let A=r.distanceToSquared(i);if(A<x&&(x=A,u&&u.copy(i),h&&h.copy(r),A<d))return Math.sqrt(A)}for(let S=0;S<12;S++){let T=e[S];for(let E=0;E<12;E++){let A=t[E];Ps(T,A,i,r);let P=i.distanceToSquared(r);if(P<x&&(x=P,u&&u.copy(i),h&&h.copy(r),P<d))return Math.sqrt(P)}}return Math.sqrt(x)}})()});var qu,Ft,Na=W(()=>{Dr();Pa();qu=class extends ni{constructor(){super(()=>new xt)}},Ft=new qu});function xp(n,e,t={},i=0,r=1/0){let o=i*i,a=r*r,c=1/0,u=null;if(n.shapecast({boundsTraverseOrder:d=>(Cs.copy(e).clamp(d.min,d.max),Cs.distanceToSquared(e)),intersectsBounds:(d,p,_)=>_<c&&_<a,intersectsTriangle:(d,p)=>{d.closestPointToPoint(e,Cs);let _=e.distanceToSquared(Cs);return _<c&&(Ju.copy(Cs),c=_,u=p),_<o}}),c===1/0)return null;let h=Math.sqrt(c);return t.point?t.point.copy(Ju):t.point=Ju.clone(),t.distance=h,t.faceIndex=u,t}var Cs,Ju,vp=W(()=>{ze();Cs=new B,Ju=new B});function mb(n,e,t,i,r,o,a,c){let u;if(o===xa?u=n.intersectTriangle(i,t,e,!0,r):u=n.intersectTriangle(e,t,i,o!==va,r),u===null)return null;let h=n.origin.distanceTo(r);return h<a||h>c?null:{distance:h,point:r.clone()}}function wp(n,e,t,i,r,o,a,c,u,h,d){Bi.fromBufferAttribute(e,o),Oi.fromBufferAttribute(e,a),Gi.fromBufferAttribute(e,c);let p=mb(n,Bi,Oi,Gi,Is,u,h,d);if(p){if(i){Ba.fromBufferAttribute(i,o),Oa.fromBufferAttribute(i,a),Ga.fromBufferAttribute(i,c),p.uv=new Oe;let g=Et.getInterpolation(Is,Bi,Oi,Gi,Ba,Oa,Ga,p.uv);Da||(p.uv=g)}if(r){Ba.fromBufferAttribute(r,o),Oa.fromBufferAttribute(r,a),Ga.fromBufferAttribute(r,c),p.uv1=new Oe;let g=Et.getInterpolation(Is,Bi,Oi,Gi,Ba,Oa,Ga,p.uv1);Da||(p.uv1=g),pb&&(p.uv2=p.uv1)}if(t){Mp.fromBufferAttribute(t,o),bp.fromBufferAttribute(t,a),Sp.fromBufferAttribute(t,c),p.normal=new B;let g=Et.getInterpolation(Is,Bi,Oi,Gi,Mp,bp,Sp,p.normal);p.normal.dot(n.direction)>0&&p.normal.multiplyScalar(-1),Da||(p.normal=g)}let _={a:o,b:a,c,normal:new B,materialIndex:0};if(Et.getNormal(Bi,Oi,Gi,_.normal),p.face=_,p.faceIndex=o,Da){let g=new B;Et.getBarycoord(Is,Bi,Oi,Gi,g),p.barycoord=g}}return p}function Ep(n){return n&&n.isMaterial?n.side:n}function Br(n,e,t,i,r,o,a){let c=i*3,u=c+0,h=c+1,d=c+2,{index:p,groups:_}=n;n.index&&(u=p.getX(u),h=p.getX(h),d=p.getX(d));let{position:g,normal:x,uv:b,uv1:S}=n.attributes;if(Array.isArray(e)){let T=i*3;for(let E=0,A=_.length;E<A;E++){let{start:P,count:I,materialIndex:R}=_[E];if(T>=P&&T<P+I){let D=Ep(e[R]),N=wp(t,g,x,b,S,u,h,d,D,o,a);if(N)if(N.faceIndex=i,N.face.materialIndex=R,r)r.push(N);else return N}}}else{let T=Ep(e),E=wp(t,g,x,b,S,u,h,d,T,o,a);if(E)if(E.faceIndex=i,E.face.materialIndex=0,r)r.push(E);else return E}return null}var Da,pb,Bi,Oi,Gi,Ba,Oa,Ga,Mp,bp,Sp,Is,ju=W(()=>{ze();Da=parseInt("186")>=169,pb=parseInt("186")<=161,Bi=new B,Oi=new B,Gi=new B,Ba=new Oe,Oa=new Oe,Ga=new Oe,Mp=new B,bp=new B,Sp=new B,Is=new B});function Ke(n,e,t,i){let r=n.a,o=n.b,a=n.c,c=e,u=e+1,h=e+2;t&&(c=t.getX(c),u=t.getX(u),h=t.getX(h)),r.x=i.getX(c),r.y=i.getY(c),r.z=i.getZ(c),o.x=i.getX(u),o.y=i.getY(u),o.z=i.getZ(u),a.x=i.getX(h),a.y=i.getY(h),a.z=i.getZ(h)}var oi=W(()=>{});function Ap(n,e,t,i,r,o,a,c){let{geometry:u,_indirectBuffer:h}=n;for(let d=i,p=i+r;d<p;d++)Br(u,e,t,d,o,a,c)}function Tp(n,e,t,i,r,o,a){let{geometry:c,_indirectBuffer:u}=n,h=1/0,d=null;for(let p=i,_=i+r;p<_;p++){let g;g=Br(c,e,t,p,null,o,a),g&&g.distance<h&&(d=g,h=g.distance)}return d}function Pp(n,e,t,i,r,o,a){let{geometry:c}=t,{index:u}=c,h=c.attributes.position;for(let d=n,p=e+n;d<p;d++){let _;if(_=d,Ke(a,_*3,u,h),a.needsUpdate=!0,i(a,_,r,o))return!0}return!1}var za=W(()=>{ju();oi()});function Cp(n,e=null){e&&Array.isArray(e)&&(e=new Set(e));let t=n.geometry,i=t.index?t.index.array:null,r=t.attributes.position,o,a,c,u,h=0,d=n._roots;for(let _=0,g=d.length;_<g;_++)o=d[_],a=new Uint32Array(o),c=new Uint16Array(o),u=new Float32Array(o),p(0,h),h+=o.byteLength;function p(_,g,x=!1){let b=_*2;if(Be(b,c)){let S=We(_,a),T=Je(b,c),E=1/0,A=1/0,P=1/0,I=-1/0,R=-1/0,D=-1/0;for(let N=3*S,U=3*(S+T);N<U;N++){let G=i[N],Z=r.getX(G),V=r.getY(G),q=r.getZ(G);Z<E&&(E=Z),Z>I&&(I=Z),V<A&&(A=V),V>R&&(R=V),q<P&&(P=q),q>D&&(D=q)}return u[_+0]!==E||u[_+1]!==A||u[_+2]!==P||u[_+3]!==I||u[_+4]!==R||u[_+5]!==D?(u[_+0]=E,u[_+1]=A,u[_+2]=P,u[_+3]=I,u[_+4]=R,u[_+5]=D,!0):!1}else{let S=Ue(_),T=ke(_,a),E=x,A=!1,P=!1;if(e){if(!E){let G=S/8+g/32,Z=T/8+g/32;A=e.has(G),P=e.has(Z),E=!A&&!P}}else A=!0,P=!0;let I=E||A,R=E||P,D=!1;I&&(D=p(S,g,E));let N=!1;R&&(N=p(T,g,E));let U=D||N;if(U)for(let G=0;G<3;G++){let Z=S+G,V=T+G,q=u[Z],te=u[Z+3],$=u[V],H=u[V+3];u[_+G]=q<$?q:$,u[_+G+3]=te>H?te:H}return U}}}var Ip=W(()=>{Bt()});function tn(n,e,t,i,r){let o,a,c,u,h,d,p=1/t.direction.x,_=1/t.direction.y,g=1/t.direction.z,x=t.origin.x,b=t.origin.y,S=t.origin.z,T=e[n],E=e[n+3],A=e[n+1],P=e[n+3+1],I=e[n+2],R=e[n+3+2];return p>=0?(o=(T-x)*p,a=(E-x)*p):(o=(E-x)*p,a=(T-x)*p),_>=0?(c=(A-b)*_,u=(P-b)*_):(c=(P-b)*_,u=(A-b)*_),o>u||c>a||((c>o||isNaN(o))&&(o=c),(u<a||isNaN(a))&&(a=u),g>=0?(h=(I-S)*g,d=(R-S)*g):(h=(R-S)*g,d=(I-S)*g),o>d||h>a)?!1:((h>o||o!==o)&&(o=h),(d<a||a!==a)&&(a=d),o<=r&&a>=i)}var Fs=W(()=>{});function Fp(n,e,t,i,r,o,a,c){let{geometry:u,_indirectBuffer:h}=n;for(let d=i,p=i+r;d<p;d++){let _=h?h[d]:d;Br(u,e,t,_,o,a,c)}}function Rp(n,e,t,i,r,o,a){let{geometry:c,_indirectBuffer:u}=n,h=1/0,d=null;for(let p=i,_=i+r;p<_;p++){let g;g=Br(c,e,t,u?u[p]:p,null,o,a),g&&g.distance<h&&(d=g,h=g.distance)}return d}function Lp(n,e,t,i,r,o,a){let{geometry:c}=t,{index:u}=c,h=c.attributes.position;for(let d=n,p=e+n;d<p;d++){let _;if(_=t.resolveTriangleIndex(d),Ke(a,_*3,u,h),a.needsUpdate=!0,i(a,_,r,o))return!0}return!1}var Ua=W(()=>{ju();oi()});function Np(n,e,t,i,r,o,a){Ge.setBuffer(n._roots[e]),$u(0,n,t,i,r,o,a),Ge.clearBuffer()}function $u(n,e,t,i,r,o,a){let{float32Array:c,uint16Array:u,uint32Array:h}=Ge,d=n*2;if(Be(d,u)){let _=We(n,h),g=Je(d,u);Ap(e,t,i,_,g,r,o,a)}else{let _=Ue(n);tn(_,c,i,o,a)&&$u(_,e,t,i,r,o,a);let g=ke(n,h);tn(g,c,i,o,a)&&$u(g,e,t,i,r,o,a)}}var Dp=W(()=>{Fs();Bt();Pn();za()});function Bp(n,e,t,i,r,o){Ge.setBuffer(n._roots[e]);let a=Ku(0,n,t,i,r,o);return Ge.clearBuffer(),a}function Ku(n,e,t,i,r,o){let{float32Array:a,uint16Array:c,uint32Array:u}=Ge,h=n*2;if(Be(h,c)){let p=We(n,u),_=Je(h,c);return Tp(e,t,i,p,_,r,o)}else{let p=Tr(n,u),_=_b[p],x=i.direction[_]>=0,b,S;x?(b=Ue(n),S=ke(n,u)):(b=ke(n,u),S=Ue(n));let E=tn(b,a,i,r,o)?Ku(b,e,t,i,r,o):null;if(E){let I=E.point[_];if(x?I<=a[S+p]:I>=a[S+p+3])return E}let P=tn(S,a,i,r,o)?Ku(S,e,t,i,r,o):null;return E&&P?E.distance<=P.distance?E:P:E||P||null}}var _b,Op=W(()=>{Bt();Pn();Fs();za();_b=["x","y","z"]});function zp(n,e,t,i){Ge.setBuffer(n._roots[e]);let r=Qu(0,n,t,i);return Ge.clearBuffer(),r}function Qu(n,e,t,i,r=null){let{float32Array:o,uint16Array:a,uint32Array:c}=Ge,u=n*2;if(r===null&&(t.boundingBox||t.computeBoundingBox(),Gp.set(t.boundingBox.min,t.boundingBox.max,i),r=Gp),Be(u,a)){let d=e.geometry,p=d.index,_=d.attributes.position,g=t.index,x=t.attributes.position,b=We(n,c),S=Je(u,a);if(Rs.copy(i).invert(),t.boundsTree)return $e(n,o,Xa),Xa.matrix.copy(Rs),Xa.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:E=>Xa.intersectsBox(E),intersectsTriangle:E=>{E.a.applyMatrix4(i),E.b.applyMatrix4(i),E.c.applyMatrix4(i),E.needsUpdate=!0;for(let A=b*3,P=(S+b)*3;A<P;A+=3)if(Ke(Gr,A,p,_),Gr.needsUpdate=!0,E.intersectsTriangle(Gr))return!0;return!1}});{let T=si(t);for(let E=b*3,A=(S+b)*3;E<A;E+=3){Ke(Or,E,p,_),Or.a.applyMatrix4(Rs),Or.b.applyMatrix4(Rs),Or.c.applyMatrix4(Rs),Or.needsUpdate=!0;for(let P=0,I=T*3;P<I;P+=3)if(Ke(Gr,P,g,x),Gr.needsUpdate=!0,Or.intersectsTriangle(Gr))return!0}}}else{let d=Ue(n),p=ke(n,c);return $e(d,o,ka),!!(r.intersectsBox(ka)&&Qu(d,e,t,i,r)||($e(p,o,ka),r.intersectsBox(ka)&&Qu(p,e,t,i,r)))}}var ka,Or,Gr,Rs,Gp,Xa,Up=W(()=>{ze();Di();Dr();oi();ei();Bt();Pn();Nr();ka=new Fe,Or=new xt,Gr=new xt,Rs=new Me,Gp=new ct,Xa=new ct});function kp(n,e,t,i={},r={},o=0,a=1/0){e.boundingBox||e.computeBoundingBox(),ef.set(e.boundingBox.min,e.boundingBox.max,t),ef.needsUpdate=!0;let c=n.geometry,u=c.attributes.position,h=c.index,d=e.attributes.position,p=e.index,_=Ft.getPrimitive(),g=Ft.getPrimitive(),x=gb,b=yb,S=null,T=null;r&&(S=xb,T=vb);let E=1/0,A=null,P=null;return Va.copy(t).invert(),Ls.matrix.copy(Va),n.shapecast({boundsTraverseOrder:I=>ef.distanceToBox(I),intersectsBounds:(I,R,D)=>D<E&&D<a?(R&&(Ls.min.copy(I.min),Ls.max.copy(I.max),Ls.needsUpdate=!0),!0):!1,intersectsRange:(I,R)=>{if(e.boundsTree)return e.boundsTree.shapecast({boundsTraverseOrder:N=>Ls.distanceToBox(N),intersectsBounds:(N,U,G)=>G<E&&G<a,intersectsRange:(N,U)=>{for(let G=N,Z=N+U;G<Z;G++){Ke(g,3*G,p,d),g.a.applyMatrix4(t),g.b.applyMatrix4(t),g.c.applyMatrix4(t),g.needsUpdate=!0;for(let V=I,q=I+R;V<q;V++){Ke(_,3*V,h,u),_.needsUpdate=!0;let te=_.distanceToTriangle(g,x,S);if(te<E&&(b.copy(x),T&&T.copy(S),E=te,A=V,P=G),te<o)return!0}}}});{let D=si(e);for(let N=0,U=D;N<U;N++){Ke(g,3*N,p,d),g.a.applyMatrix4(t),g.b.applyMatrix4(t),g.c.applyMatrix4(t),g.needsUpdate=!0;for(let G=I,Z=I+R;G<Z;G++){Ke(_,3*G,h,u),_.needsUpdate=!0;let V=_.distanceToTriangle(g,x,S);if(V<E&&(b.copy(x),T&&T.copy(S),E=V,A=G,P=N),V<o)return!0}}}}}),Ft.releasePrimitive(_),Ft.releasePrimitive(g),E===1/0?null:(i.point?i.point.copy(b):i.point=b.clone(),i.distance=E,i.faceIndex=A,r&&(r.point?r.point.copy(T):r.point=T.clone(),r.point.applyMatrix4(Va),b.applyMatrix4(Va),r.distance=b.sub(r.point).length(),r.faceIndex=P),i)}var Va,ef,Ls,gb,yb,xb,vb,Xp=W(()=>{ze();Di();oi();Nr();Na();Va=new Me,ef=new ct,Ls=new ct,gb=new B,yb=new B,xb=new B,vb=new B});function Vp(n,e=null){e&&Array.isArray(e)&&(e=new Set(e));let t=n.geometry,i=t.index?t.index.array:null,r=t.attributes.position,o,a,c,u,h=0,d=n._roots;for(let _=0,g=d.length;_<g;_++)o=d[_],a=new Uint32Array(o),c=new Uint16Array(o),u=new Float32Array(o),p(0,h),h+=o.byteLength;function p(_,g,x=!1){let b=_*2;if(Be(b,c)){let S=We(_,a),T=Je(b,c),E=1/0,A=1/0,P=1/0,I=-1/0,R=-1/0,D=-1/0;for(let N=S,U=S+T;N<U;N++){let G=3*n.resolveTriangleIndex(N);for(let Z=0;Z<3;Z++){let V=G+Z;V=i?i[V]:V;let q=r.getX(V),te=r.getY(V),$=r.getZ(V);q<E&&(E=q),q>I&&(I=q),te<A&&(A=te),te>R&&(R=te),$<P&&(P=$),$>D&&(D=$)}}return u[_+0]!==E||u[_+1]!==A||u[_+2]!==P||u[_+3]!==I||u[_+4]!==R||u[_+5]!==D?(u[_+0]=E,u[_+1]=A,u[_+2]=P,u[_+3]=I,u[_+4]=R,u[_+5]=D,!0):!1}else{let S=Ue(_),T=ke(_,a),E=x,A=!1,P=!1;if(e){if(!E){let G=S/8+g/32,Z=T/8+g/32;A=e.has(G),P=e.has(Z),E=!A&&!P}}else A=!0,P=!0;let I=E||A,R=E||P,D=!1;I&&(D=p(S,g,E));let N=!1;R&&(N=p(T,g,E));let U=D||N;if(U)for(let G=0;G<3;G++){let Z=S+G,V=T+G,q=u[Z],te=u[Z+3],$=u[V],H=u[V+3];u[_+G]=q<$?q:$,u[_+G+3]=te>H?te:H}return U}}}var Hp=W(()=>{Bt()});function Wp(n,e,t,i,r,o,a){Ge.setBuffer(n._roots[e]),tf(0,n,t,i,r,o,a),Ge.clearBuffer()}function tf(n,e,t,i,r,o,a){let{float32Array:c,uint16Array:u,uint32Array:h}=Ge,d=n*2;if(Be(d,u)){let _=We(n,h),g=Je(d,u);Fp(e,t,i,_,g,r,o,a)}else{let _=Ue(n);tn(_,c,i,o,a)&&tf(_,e,t,i,r,o,a);let g=ke(n,h);tn(g,c,i,o,a)&&tf(g,e,t,i,r,o,a)}}var Yp=W(()=>{Fs();Bt();Pn();Ua()});function Zp(n,e,t,i,r,o){Ge.setBuffer(n._roots[e]);let a=nf(0,n,t,i,r,o);return Ge.clearBuffer(),a}function nf(n,e,t,i,r,o){let{float32Array:a,uint16Array:c,uint32Array:u}=Ge,h=n*2;if(Be(h,c)){let p=We(n,u),_=Je(h,c);return Rp(e,t,i,p,_,r,o)}else{let p=Tr(n,u),_=Mb[p],x=i.direction[_]>=0,b,S;x?(b=Ue(n),S=ke(n,u)):(b=ke(n,u),S=Ue(n));let E=tn(b,a,i,r,o)?nf(b,e,t,i,r,o):null;if(E){let I=E.point[_];if(x?I<=a[S+p]:I>=a[S+p+3])return E}let P=tn(S,a,i,r,o)?nf(S,e,t,i,r,o):null;return E&&P?E.distance<=P.distance?E:P:E||P||null}}var Mb,qp=W(()=>{Bt();Pn();Fs();Ua();Mb=["x","y","z"]});function jp(n,e,t,i){Ge.setBuffer(n._roots[e]);let r=rf(0,n,t,i);return Ge.clearBuffer(),r}function rf(n,e,t,i,r=null){let{float32Array:o,uint16Array:a,uint32Array:c}=Ge,u=n*2;if(r===null&&(t.boundingBox||t.computeBoundingBox(),Jp.set(t.boundingBox.min,t.boundingBox.max,i),r=Jp),Be(u,a)){let d=e.geometry,p=d.index,_=d.attributes.position,g=t.index,x=t.attributes.position,b=We(n,c),S=Je(u,a);if(Ns.copy(i).invert(),t.boundsTree)return $e(n,o,Wa),Wa.matrix.copy(Ns),Wa.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:E=>Wa.intersectsBox(E),intersectsTriangle:E=>{E.a.applyMatrix4(i),E.b.applyMatrix4(i),E.c.applyMatrix4(i),E.needsUpdate=!0;for(let A=b,P=S+b;A<P;A++)if(Ke(Ur,3*e.resolveTriangleIndex(A),p,_),Ur.needsUpdate=!0,E.intersectsTriangle(Ur))return!0;return!1}});{let T=si(t);for(let E=b,A=S+b;E<A;E++){let P=e.resolveTriangleIndex(E);Ke(zr,3*P,p,_),zr.a.applyMatrix4(Ns),zr.b.applyMatrix4(Ns),zr.c.applyMatrix4(Ns),zr.needsUpdate=!0;for(let I=0,R=T*3;I<R;I+=3)if(Ke(Ur,I,g,x),Ur.needsUpdate=!0,zr.intersectsTriangle(Ur))return!0}}}else{let d=Ue(n),p=ke(n,c);return $e(d,o,Ha),!!(r.intersectsBox(Ha)&&rf(d,e,t,i,r)||($e(p,o,Ha),r.intersectsBox(Ha)&&rf(p,e,t,i,r)))}}var Ha,zr,Ur,Ns,Jp,Wa,$p=W(()=>{ze();Di();Dr();oi();ei();Bt();Pn();Nr();Ha=new Fe,zr=new xt,Ur=new xt,Ns=new Me,Jp=new ct,Wa=new ct});function Kp(n,e,t,i={},r={},o=0,a=1/0){e.boundingBox||e.computeBoundingBox(),sf.set(e.boundingBox.min,e.boundingBox.max,t),sf.needsUpdate=!0;let c=n.geometry,u=c.attributes.position,h=c.index,d=e.attributes.position,p=e.index,_=Ft.getPrimitive(),g=Ft.getPrimitive(),x=bb,b=Sb,S=null,T=null;r&&(S=wb,T=Eb);let E=1/0,A=null,P=null;return Ya.copy(t).invert(),Ds.matrix.copy(Ya),n.shapecast({boundsTraverseOrder:I=>sf.distanceToBox(I),intersectsBounds:(I,R,D)=>D<E&&D<a?(R&&(Ds.min.copy(I.min),Ds.max.copy(I.max),Ds.needsUpdate=!0),!0):!1,intersectsRange:(I,R)=>{if(e.boundsTree){let D=e.boundsTree;return D.shapecast({boundsTraverseOrder:N=>Ds.distanceToBox(N),intersectsBounds:(N,U,G)=>G<E&&G<a,intersectsRange:(N,U)=>{for(let G=N,Z=N+U;G<Z;G++){let V=D.resolveTriangleIndex(G);Ke(g,3*V,p,d),g.a.applyMatrix4(t),g.b.applyMatrix4(t),g.c.applyMatrix4(t),g.needsUpdate=!0;for(let q=I,te=I+R;q<te;q++){let $=n.resolveTriangleIndex(q);Ke(_,3*$,h,u),_.needsUpdate=!0;let H=_.distanceToTriangle(g,x,S);if(H<E&&(b.copy(x),T&&T.copy(S),E=H,A=q,P=G),H<o)return!0}}}})}else{let D=si(e);for(let N=0,U=D;N<U;N++){Ke(g,3*N,p,d),g.a.applyMatrix4(t),g.b.applyMatrix4(t),g.c.applyMatrix4(t),g.needsUpdate=!0;for(let G=I,Z=I+R;G<Z;G++){let V=n.resolveTriangleIndex(G);Ke(_,3*V,h,u),_.needsUpdate=!0;let q=_.distanceToTriangle(g,x,S);if(q<E&&(b.copy(x),T&&T.copy(S),E=q,A=G,P=N),q<o)return!0}}}}}),Ft.releasePrimitive(_),Ft.releasePrimitive(g),E===1/0?null:(i.point?i.point.copy(b):i.point=b.clone(),i.distance=E,i.faceIndex=A,r&&(r.point?r.point.copy(T):r.point=T.clone(),r.point.applyMatrix4(Ya),b.applyMatrix4(Ya),r.distance=b.sub(r.point).length(),r.faceIndex=P),i)}var Ya,sf,Ds,bb,Sb,wb,Eb,Qp=W(()=>{ze();Di();oi();Nr();Na();Ya=new Me,sf=new ct,Ds=new ct,bb=new B,Sb=new B,wb=new B,Eb=new B});function of(n,e,t){return n===null?null:(n.point.applyMatrix4(e.matrixWorld),n.distance=n.point.distanceTo(t.ray.origin),n.object=e,n)}var e0=W(()=>{});var Za,qa,t0,n0,i0,af,kr,r0=W(()=>{ze();Sa();Di();Na();vp();Bt();za();Ip();Dp();Op();Up();Xp();Ua();Hp();Yp();qp();$p();Qp();oi();e0();Wu();Za=new ct,qa=new wn,t0=new B,n0=new Me,i0=new B,af=["getX","getY","getZ"],kr=class n extends La{static serialize(e,t={}){t={cloneBuffers:!0,...t};let i=e.geometry,r=e._roots,o=e._indirectBuffer,a=i.getIndex(),c={version:1,roots:null,index:null,indirectBuffer:null};return t.cloneBuffers?(c.roots=r.map(u=>u.slice()),c.index=a?a.array.slice():null,c.indirectBuffer=o?o.slice():null):(c.roots=r,c.index=a?a.array:null,c.indirectBuffer=o),c}static deserialize(e,t,i={}){i={setIndex:!0,indirect:!!e.indirectBuffer,...i};let{index:r,roots:o,indirectBuffer:a}=e;e.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),u(o));let c=new n(t,{...i,[ws]:!0});if(c._roots=o,c._indirectBuffer=a||null,i.setIndex){let h=t.getIndex();if(h===null){let d=new yt(e.index,1,!1);t.setIndex(d)}else h.array!==r&&(h.array.set(r),h.needsUpdate=!0)}return c;function u(h){for(let d=0;d<h.length;d++){let p=h[d],_=new Uint32Array(p),g=new Uint16Array(p);for(let x=0,b=p.byteLength/32;x<b;x++){let S=8*x,T=2*S;Be(T,g)||(_[S+6]=_[S+6]/8-x)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}constructor(e,t={}){t.maxLeafTris&&(console.warn('MeshBVH: "maxLeafTris" option has been deprecated. Use "targetLeafSize", instead.'),t={...t,targetLeafSize:t.maxLeafTris}),super(e,t)}shiftTriangleOffsets(e){return super.shiftPrimitiveOffsets(e)}writePrimitiveBounds(e,t,i){let r=this.geometry,o=this._indirectBuffer,a=r.attributes.position,c=r.index?r.index.array:null,h=(o?o[e]:e)*3,d=h+0,p=h+1,_=h+2;c&&(d=c[d],p=c[p],_=c[_]);for(let g=0;g<3;g++){let x=a[af[g]](d),b=a[af[g]](p),S=a[af[g]](_),T=x;b<T&&(T=b),S<T&&(T=S);let E=x;b>E&&(E=b),S>E&&(E=S),t[i+g]=T,t[i+g+3]=E}return t}computePrimitiveBounds(e,t,i){let r=this.geometry,o=this._indirectBuffer,a=r.attributes.position,c=r.index?r.index.array:null,u=a.normalized;if(e<0||t+e-i.offset>i.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let h=a.array,d=a.offset||0,p=3;a.isInterleavedBufferAttribute&&(p=a.data.stride);let _=["getX","getY","getZ"],g=i.offset;for(let x=e,b=e+t;x<b;x++){let T=(o?o[x]:x)*3,E=(x-g)*6,A=T+0,P=T+1,I=T+2;c&&(A=c[A],P=c[P],I=c[I]),u||(A=A*p+d,P=P*p+d,I=I*p+d);for(let R=0;R<3;R++){let D,N,U;u?(D=a[_[R]](A),N=a[_[R]](P),U=a[_[R]](I)):(D=h[A+R],N=h[P+R],U=h[I+R]);let G=D;N<G&&(G=N),U<G&&(G=U);let Z=D;N>Z&&(Z=N),U>Z&&(Z=U);let V=(Z-G)/2,q=R*2;i[E+q+0]=G+V,i[E+q+1]=V+(Math.abs(G)+V)*Er}}return i}raycastObject3D(e,t,i=[]){let{material:r}=e;if(r===void 0)return;n0.copy(e.matrixWorld).invert(),qa.copy(t.ray).applyMatrix4(n0),i0.setFromMatrixScale(e.matrixWorld),t0.copy(qa.direction).multiply(i0);let o=t0.length(),a=t.near/o,c=t.far/o;if(t.firstHitOnly===!0){let u=this.raycastFirst(qa,r,a,c);u=of(u,e,t),u&&i.push(u)}else{let u=this.raycast(qa,r,a,c);for(let h=0,d=u.length;h<d;h++){let p=of(u[h],e,t);p&&i.push(p)}}return i}refit(e=null){return(this.indirect?Vp:Cp)(this,e)}raycast(e,t=Sr,i=0,r=1/0){let o=this._roots,a=[],c=this.indirect?Wp:Np;for(let u=0,h=o.length;u<h;u++)c(this,u,t,e,a,i,r);return a}raycastFirst(e,t=Sr,i=0,r=1/0){let o=this._roots,a=null,c=this.indirect?Zp:Bp;for(let u=0,h=o.length;u<h;u++){let d=c(this,u,t,e,i,r);d!=null&&(a==null||d.distance<a.distance)&&(a=d)}return a}intersectsGeometry(e,t){let i=!1,r=this._roots,o=this.indirect?jp:zp;for(let a=0,c=r.length;a<c&&(i=o(this,a,e,t),!i);a++);return i}shapecast(e){let t=Ft.getPrimitive(),i=super.shapecast({...e,intersectsPrimitive:e.intersectsTriangle,scratchPrimitive:t,iterate:this.indirect?Lp:Pp});return Ft.releasePrimitive(t),i}bvhcast(e,t,i){let{intersectsRanges:r,intersectsTriangles:o}=i,a=Ft.getPrimitive(),c=this.geometry.index,u=this.geometry.attributes.position,h=this.indirect?x=>{let b=this.resolveTriangleIndex(x);Ke(a,b*3,c,u)}:x=>{Ke(a,x*3,c,u)},d=Ft.getPrimitive(),p=e.geometry.index,_=e.geometry.attributes.position,g=e.indirect?x=>{let b=e.resolveTriangleIndex(x);Ke(d,b*3,p,_)}:x=>{Ke(d,x*3,p,_)};if(o){if(!(e instanceof n))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let x=(b,S,T,E,A,P,I,R)=>{for(let D=T,N=T+E;D<N;D++){g(D),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let U=b,G=b+S;U<G;U++)if(h(U),a.needsUpdate=!0,o(a,d,U,D,A,P,I,R))return!0}return!1};if(r){let b=r;r=function(S,T,E,A,P,I,R,D){return b(S,T,E,A,P,I,R,D)?!0:x(S,T,E,A,P,I,R,D)}}else r=x}return super.bvhcast(e,t,{intersectsRanges:r})}intersectsBox(e,t){return Za.set(e.min,e.max,t),Za.needsUpdate=!0,this.shapecast({intersectsBounds:i=>Za.intersectsBox(i),intersectsTriangle:i=>Za.intersectsTriangle(i)})}intersectsSphere(e){return this.shapecast({intersectsBounds:t=>e.intersectsBox(t),intersectsTriangle:t=>t.intersectsSphere(e)})}closestPointToGeometry(e,t,i={},r={},o=0,a=1/0){return(this.indirect?Kp:kp)(this,e,t,i,r,o,a)}closestPointToPoint(e,t={},i=0,r=1/0){return xp(this,e,t,i,r)}}});var s0=W(()=>{});var o0=W(()=>{});var a0=W(()=>{});var UR,kR,l0=W(()=>{UR=parseInt("186")>=169,kR=parseInt("186")<=161});var c0=W(()=>{});var WR,YR,u0=W(()=>{ze();WR=parseInt("186")>=166,YR={Mesh:Ii.prototype.raycast,Line:Fi.prototype.raycast,LineSegments:ps.prototype.raycast,LineLoop:ms.prototype.raycast,Points:_s.prototype.raycast,BatchedMesh:ds.prototype.raycast}});var f0=W(()=>{});var h0=W(()=>{});var d0=W(()=>{});var p0,m0=W(()=>{p0=`

// A stack of uint32 indices can can store the indices for
// a perfectly balanced tree with a depth up to 31. Lower stack
// depth gets higher performance.
//
// However not all trees are balanced. Best value to set this to
// is the trees max depth.
#ifndef BVH_STACK_DEPTH
#define BVH_STACK_DEPTH 60
#endif

#ifndef INFINITY
#define INFINITY 1e20
#endif

// Utilities
uvec4 uTexelFetch1D( usampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

ivec4 iTexelFetch1D( isampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

vec4 texelFetch1D( sampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

vec4 textureSampleBarycoord( sampler2D tex, vec3 barycoord, uvec3 faceIndices ) {

	return
		barycoord.x * texelFetch1D( tex, faceIndices.x ) +
		barycoord.y * texelFetch1D( tex, faceIndices.y ) +
		barycoord.z * texelFetch1D( tex, faceIndices.z );

}

void ndcToCameraRay(
	vec2 coord, mat4 cameraWorld, mat4 invProjectionMatrix,
	out vec3 rayOrigin, out vec3 rayDirection
) {

	// get camera look direction and near plane for camera clipping
	vec4 lookDirection = cameraWorld * vec4( 0.0, 0.0, - 1.0, 0.0 );
	vec4 nearVector = invProjectionMatrix * vec4( 0.0, 0.0, - 1.0, 1.0 );
	float near = abs( nearVector.z / nearVector.w );

	// get the camera direction and position from camera matrices
	vec4 origin = cameraWorld * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec4 direction = invProjectionMatrix * vec4( coord, 0.5, 1.0 );
	direction /= direction.w;
	direction = cameraWorld * direction - origin;

	// slide the origin along the ray until it sits at the near clip plane position
	origin.xyz += direction.xyz * near / dot( direction, lookDirection );

	rayOrigin = origin.xyz;
	rayDirection = direction.xyz;

}
`});var _0=W(()=>{});var g0,y0=W(()=>{g0=`

#ifndef TRI_INTERSECT_EPSILON
#define TRI_INTERSECT_EPSILON 1e-5
#endif

// Raycasting
bool intersectsBounds( vec3 rayOrigin, vec3 rayDirection, vec3 boundsMin, vec3 boundsMax, out float dist ) {

	// https://www.reddit.com/r/opengl/comments/8ntzz5/fast_glsl_ray_box_intersection/
	// https://tavianator.com/2011/ray_box.html
	vec3 invDir = 1.0 / rayDirection;

	// find intersection distances for each plane
	vec3 tMinPlane = invDir * ( boundsMin - rayOrigin );
	vec3 tMaxPlane = invDir * ( boundsMax - rayOrigin );

	// get the min and max distances from each intersection
	vec3 tMinHit = min( tMaxPlane, tMinPlane );
	vec3 tMaxHit = max( tMaxPlane, tMinPlane );

	// get the furthest hit distance
	vec2 t = max( tMinHit.xx, tMinHit.yz );
	float t0 = max( t.x, t.y );

	// get the minimum hit distance
	t = min( tMaxHit.xx, tMaxHit.yz );
	float t1 = min( t.x, t.y );

	// set distance to 0.0 if the ray starts inside the box
	dist = max( t0, 0.0 );

	return t1 >= dist;

}

bool intersectsTriangle(
	vec3 rayOrigin, vec3 rayDirection, vec3 a, vec3 b, vec3 c,
	out vec3 barycoord, out vec3 norm, out float dist, out float side
) {

	// https://stackoverflow.com/questions/42740765/intersection-between-line-and-triangle-in-3d
	vec3 edge1 = b - a;
	vec3 edge2 = c - a;
	norm = cross( edge1, edge2 );

	float det = - dot( rayDirection, norm );
	float invdet = 1.0 / det;

	vec3 AO = rayOrigin - a;
	vec3 DAO = cross( AO, rayDirection );

	vec4 uvt;
	uvt.x = dot( edge2, DAO ) * invdet;
	uvt.y = - dot( edge1, DAO ) * invdet;
	uvt.z = dot( AO, norm ) * invdet;
	uvt.w = 1.0 - uvt.x - uvt.y;

	// set the hit information
	barycoord = uvt.wxy; // arranged in A, B, C order
	dist = uvt.z;
	side = sign( det );
	norm = side * normalize( norm );

	// add an epsilon to avoid misses between triangles
	uvt += vec4( TRI_INTERSECT_EPSILON );

	return all( greaterThanEqual( uvt, vec4( 0.0 ) ) );

}

bool intersectTriangles(
	// geometry info and triangle range
	sampler2D positionAttr, usampler2D indexAttr, uint offset, uint count,

	// ray
	vec3 rayOrigin, vec3 rayDirection,

	// outputs
	inout float minDistance, inout uvec4 faceIndices, inout vec3 faceNormal, inout vec3 barycoord,
	inout float side, inout float dist
) {

	bool found = false;
	vec3 localBarycoord, localNormal;
	float localDist, localSide;
	for ( uint i = offset, l = offset + count; i < l; i ++ ) {

		uvec3 indices = uTexelFetch1D( indexAttr, i ).xyz;
		vec3 a = texelFetch1D( positionAttr, indices.x ).rgb;
		vec3 b = texelFetch1D( positionAttr, indices.y ).rgb;
		vec3 c = texelFetch1D( positionAttr, indices.z ).rgb;

		if (
			intersectsTriangle( rayOrigin, rayDirection, a, b, c, localBarycoord, localNormal, localDist, localSide )
			&& localDist < minDistance
		) {

			found = true;
			minDistance = localDist;

			faceIndices = uvec4( indices.xyz, i );
			faceNormal = localNormal;

			side = localSide;
			barycoord = localBarycoord;
			dist = localDist;

		}

	}

	return found;

}

bool intersectsBVHNodeBounds( vec3 rayOrigin, vec3 rayDirection, sampler2D bvhBounds, uint currNodeIndex, out float dist ) {

	uint cni2 = currNodeIndex * 2u;
	vec3 boundsMin = texelFetch1D( bvhBounds, cni2 ).xyz;
	vec3 boundsMax = texelFetch1D( bvhBounds, cni2 + 1u ).xyz;
	return intersectsBounds( rayOrigin, rayDirection, boundsMin, boundsMax, dist );

}

// use a macro to hide the fact that we need to expand the struct into separate fields
#define	bvhIntersectFirstHit(		bvh,		rayOrigin, rayDirection, faceIndices, faceNormal, barycoord, side, dist	)	_bvhIntersectFirstHit(		bvh.position, bvh.index, bvh.bvhBounds, bvh.bvhContents,		rayOrigin, rayDirection, faceIndices, faceNormal, barycoord, side, dist	)

bool _bvhIntersectFirstHit(
	// bvh info
	sampler2D bvh_position, usampler2D bvh_index, sampler2D bvh_bvhBounds, usampler2D bvh_bvhContents,

	// ray
	vec3 rayOrigin, vec3 rayDirection,

	// output variables split into separate variables due to output precision
	inout uvec4 faceIndices, inout vec3 faceNormal, inout vec3 barycoord,
	inout float side, inout float dist
) {

	// stack needs to be twice as long as the deepest tree we expect because
	// we push both the left and right child onto the stack every traversal
	int pointer = 0;
	uint stack[ BVH_STACK_DEPTH ];
	stack[ 0 ] = 0u;

	float triangleDistance = INFINITY;
	bool found = false;
	while ( pointer > - 1 && pointer < BVH_STACK_DEPTH ) {

		uint currNodeIndex = stack[ pointer ];
		pointer --;

		// check if we intersect the current bounds
		float boundsHitDistance;
		if (
			! intersectsBVHNodeBounds( rayOrigin, rayDirection, bvh_bvhBounds, currNodeIndex, boundsHitDistance )
			|| boundsHitDistance > triangleDistance
		) {

			continue;

		}

		uvec2 boundsInfo = uTexelFetch1D( bvh_bvhContents, currNodeIndex ).xy;
		bool isLeaf = bool( boundsInfo.x & 0xffff0000u );

		if ( isLeaf ) {

			uint count = boundsInfo.x & 0x0000ffffu;
			uint offset = boundsInfo.y;

			found = intersectTriangles(
				bvh_position, bvh_index, offset, count,
				rayOrigin, rayDirection, triangleDistance,
				faceIndices, faceNormal, barycoord, side, dist
			) || found;

		} else {

			uint leftIndex = currNodeIndex + 1u;
			uint splitAxis = boundsInfo.x & 0x0000ffffu;
			uint rightIndex = currNodeIndex + boundsInfo.y;

			bool leftToRight = rayDirection[ splitAxis ] >= 0.0;
			uint c1 = leftToRight ? leftIndex : rightIndex;
			uint c2 = leftToRight ? rightIndex : leftIndex;

			// set c2 in the stack so we traverse it later. We need to keep track of a pointer in
			// the stack while we traverse. The second pointer added is the one that will be
			// traversed first
			pointer ++;
			stack[ pointer ] = c2;

			pointer ++;
			stack[ pointer ] = c1;

		}

	}

	return found;

}
`});var x0=W(()=>{});var lf=W(()=>{m0();_0();y0();x0()});var aL,cf=W(()=>{Xu();Wu();r0();s0();o0();a0();l0();c0();u0();Dr();Di();h0();f0();d0();lf();lf();aL=`
	${p0}
	${g0}
`});function S0(n){let e=new Map,t=new Map,i=n.map(()=>[]);for(let[r,o]of n.entries())for(let[a,c]of o.entries()){let u=o[(a+1)%3],h=c<u?c+","+u:u+","+c;e.has(h)||e.set(h,[]),e.get(h).push({a:c,b:u,face:r}),t.has(c)||t.set(c,[]),t.get(c).push(r)}for(let r of e.values()){if(r.length!==2)continue;let[o,a]=r,c=o.a===a.a;i[o.face].push({face:a.face,flip:c,a:o.a,b:o.b}),i[a.face].push({face:o.face,flip:c,a:o.a,b:o.b})}return{edges:e,neighbours:i,facesAtPoint:t}}function w0(n,e,t){let i=new Array(e.length),r=[];for(let o of e.keys()){if(i[o]!==void 0)continue;i[o]=!1;let a=[o],c=new Fe;for(let u of a){for(let h of e[u])c.expandByPoint(t[h]);for(let h of n.neighbours[u]){let d=i[u]!==h.flip;if(i[h.face]===void 0)i[h.face]=d,a.push(h.face);else if(i[h.face]!==d)return null}}r.push({faces:a,box:c})}return{shells:r,flips:i}}function Pb(n,e,t){let i=new Set([n[0]]),r=[n[0]];for(let o of r)for(let a of t[o])(a.a===e||a.b===e)&&!i.has(a.face)&&(i.add(a.face),r.push(a.face));return i.size!==n.length}function Fb(n,e){if(n.length<3||n.length>Ab)return null;let t=n.map(p=>e[p]),i=t[0],r=t[1].clone().sub(i).normalize(),o=new B;for(let p=1;p<t.length-1;p++)o.add(t[p].clone().sub(i).cross(t[p+1].clone().sub(i)));if(o.lengthSq()<=b0**4)return null;o.normalize();let a=o.clone().cross(r),c=new B,u=[];for(let p of t){if(c.subVectors(p,i),Math.abs(c.dot(o))>b0||t.some(_=>_.distanceToSquared(p)>Tb**2))return null;u.push(new Oe(c.dot(r),c.dot(a)))}let h=(p,_,g)=>(_.x-p.x)*(g.y-p.y)-(_.y-p.y)*(g.x-p.x);for(let p=0;p<u.length;p++)for(let _=p+2;_<u.length;_++){if(p===0&&_===u.length-1)continue;let g=u[p],x=u[(p+1)%u.length],b=u[_],S=u[(_+1)%u.length];if(!(Math.max(g.x,x.x)<Math.min(b.x,S.x)||Math.max(b.x,S.x)<Math.min(g.x,x.x)||Math.max(g.y,x.y)<Math.min(b.y,S.y)||Math.max(b.y,S.y)<Math.min(g.y,x.y))&&h(g,x,b)*h(g,x,S)<=0&&h(b,S,g)*h(b,S,x)<=0)return null}let d=vs.triangulateShape(u,[]);return d.length!==n.length-2?null:d.map(([p,_,g])=>h(u[p],u[_],u[g])<0?[n[p],n[_],n[g]]:[n[p],n[g],n[_]])}function Rb(n,e,t){let i=new Map,r=new Set;for(let a of n){let{a:c,b:u,face:h}=a[0],d=e[h]?u:c,p=e[h]?c:u;if(i.has(d)||r.has(p))return null;i.set(d,p),r.add(p)}let o=[];for(;i.size;){let a=i.keys().next().value,c=[],u=a;do{if(!i.has(u))return null;c.push(u);let d=i.get(u);i.delete(u),u=d}while(u!==a);let h=Fb(c,t);o.push({ids:c,faces:h})}return o}function Lb(n,e,t){let i=t[e[n.faces[0]][0]],r=new B,o=new B,a=new B,c=0;for(let u of n.faces){let[h,d,p]=e[u];c+=r.subVectors(t[h],i).dot(o.subVectors(t[d],i).cross(a.subVectors(t[p],i)))}return c/6}function Nb(n,e,t,i){let r=new B,o=new B,a=new B,c=new B,u=0;for(let h of n.faces){let[d,p,_]=t[h];r.subVectors(i[d],e).normalize(),o.subVectors(i[p],e).normalize(),a.subVectors(i[_],e).normalize(),u+=2*Math.atan2(r.dot(c.crossVectors(o,a)),1+r.dot(o)+o.dot(a)+a.dot(r))}return Math.abs(u)>2*Math.PI}function Db(n,e,t=0){let i=new Vt,r=new Float64Array(e.length*3),o=new Fe().setFromPoints(e),a=o.getCenter(new B),c=new B;for(let[b,S]of e.entries())c.subVectors(S,a).toArray(r,b*3);i.setAttribute("position",new yt(r,3)),i.setIndex(n.flat());let u=new Fe,h=new Fe,d=new B,p=o.getSize(new B),_=64*Number.EPSILON*Math.max(1,p.x,p.y,p.z);function g(b,S){return b.points.some((T,E)=>{d.subVectors(b.points[(E+1)%3],T).cross(b.plane.normal);let A=_*d.length();return S.points.every(P=>d.dot(c.subVectors(P,T))>A)})}let x;try{let b=new kr(i,{indirect:!0});b.bvhcast(b,new Me,{intersectsTriangles(S,T,E,A){let P=b.resolveTriangleIndex(E),I=b.resolveTriangleIndex(A);return P>=I||t&&(P>=t||I<t)||n[P].some(R=>n[I].includes(R))||!u.setFromPoints(S.points).intersectsBox(h.setFromPoints(T.points))||!S.intersectsTriangle(T)||g(S,T)||g(T,S)?!1:(x=[n[P],n[I]],!0)}})}finally{i.dispose()}return x}function E0({points:n,triangles:e},{quick:t=!1,listRepairs:i=!1}={}){let r={boundary:0,nonmanifold:0,orientation:0,duplicate:0,degenerate:0,vertex:0,intersection:0},o=[],a=[],c=new Set,u=new B,h=new B,d=[],p=[],_=(H,ae)=>[...n[H].toArray(),...n[ae].toArray()],g=H=>H.flatMap((ae,de)=>_(ae,H[(de+1)%H.length])),x=new Map;function b(H,ae,de=1,_e=[]){if(i){if(d.length>=120&&["duplicate","degenerate"].includes(H)){if(x.has(H)){x.get(H).count+=de;return}x.set(H,{id:H+"-rest",type:H,count:de,segments:ae,caps:[]});return}d.push({id:H+"-"+d.length,type:H,count:de,segments:ae,caps:_e.flat()})}}let S=!1;function T(H,ae){if(o.length>=M0*6){S=!0;return}o.push(...n[H].toArray(),...n[ae].toArray())}let E=H=>H.forEach((ae,de)=>T(ae,H[(de+1)%3]));for(let H of e){let[ae,de,_e]=H.map(be=>n[be]);if(!u.subVectors(de,ae).cross(h.subVectors(_e,ae)).lengthSq()){r.degenerate++,i&&b("degenerate",g(H)),E(H);continue}let xe=[...H].sort((be,Se)=>be-Se).join(",");if(c.has(xe)){r.duplicate++,i&&b("duplicate",g(H)),E(H);continue}c.add(xe),a.push(H)}let A=S0(a),P=[];for(let H of A.edges.values()){let[ae,de]=H;if(H.length===1)r.boundary++,P.push(H);else if(H.length>2)r.nonmanifold++;else if(ae.a===de.a)r.orientation++;else continue;T(ae.a,ae.b)}for(let[H,ae]of A.facesAtPoint)Pb(ae,H,A.neighbours)&&(r.vertex++,E(a[ae[0]]));d.push(...x.values());let I={mesh:Ib(n,a),counts:r,segments:o,segmentsTruncated:S,...i?{repairs:d,unfilled:p}:{}},R=H=>({...I,message:H});if(!a.length)return R("\u9762\u7A4D\u306E\u3042\u308B\u9762\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002");if(r.nonmanifold||r.vertex)return R("\u9762\u306E\u63A5\u7D9A\u304C\u8907\u96D1\u306A\u305F\u3081\u3001\u81EA\u52D5\u4FEE\u6B63\u3067\u304D\u307E\u305B\u3093\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u30E1\u30C3\u30B7\u30E5\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let D=w0(A,a,n);if(!D)return R("\u9762\u306E\u5411\u304D\u3092\u305D\u308D\u3048\u3089\u308C\u307E\u305B\u3093\u3002");let N=Rb(P,D.flips,n);for(let H of N||[])H.faces?b("hole",g(H.ids),H.faces.length,H.faces):i&&p.push({segments:g(H.ids),count:H.ids.length});if(!N||N.some(H=>!H.faces))return R("\u81EA\u52D5\u3067\u585E\u3052\u308B\u306E\u306F\u3001\u76F4\u5F845 mm\u4EE5\u4E0B\u30FB16\u8FBA\u4EE5\u4E0B\u306E\u5E73\u3089\u306A\u7A74\u3067\u3059\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u958B\u3044\u305F\u8FBA\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let U=N.flatMap(H=>H.faces),G=[...a.map((H,ae)=>D.flips[ae]?Cb(H):H),...U],Z=S0(G);if([...Z.edges.values()].some(H=>H.length!==2||H[0].a===H[1].a))return R("\u7A74\u3092\u5B89\u5168\u306B\u585E\u3052\u307E\u305B\u3093\u3067\u3057\u305F\u3002");let V=t?null:Db(G,n);if(V)return r.intersection++,V.forEach(E),I.segmentsTruncated=S,R("\u4EA4\u5DEE\u3059\u308B\u9762\u3092\u691C\u51FA\u3057\u307E\u3057\u305F\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u30E1\u30C3\u30B7\u30E5\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let{shells:q}=w0(Z,G,n);for(let H of q)if(H.volume=Lb(H,G,n),Math.abs(H.volume)<=1e-9)return R("\u9589\u3058\u305F\u4F53\u7A4D\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002");for(let H of q){let ae=n[G[H.faces[0]][0]],de=q.filter(_e=>_e!==H&&Math.abs(_e.volume)>Math.abs(H.volume)&&_e.box.containsBox(H.box)&&Nb(_e,ae,G,n));H.depth=de.length,H.parent=de.reduce((_e,xe)=>!_e||Math.abs(xe.volume)<Math.abs(_e.volume)?xe:_e,null)}let te=0;for(let H of q){let ae=H.volume<0!=(H.depth%2===1),de=[],_e=0;for(let xe of H.faces)xe>=a.length||!!D.flips[xe]!==ae&&(te++,_e++,i&&de.length<M0*6&&de.push(...g(a[xe])),r.orientation||E(a[xe]));_e&&b("orientation",de,_e)}let $=r.degenerate||r.duplicate||U.length||te?{degenerate:r.degenerate,duplicate:r.duplicate,filledFaces:U.length,flippedFaces:te}:null;return{...I,segmentsTruncated:S,repair:$,solidFaces:G,shells:q}}var M0,Ab,Tb,b0,Cb,Ib,A0=W(()=>{ze();cf();M0=400,Ab=16,Tb=5,b0=1e-7;Cb=([n,e,t])=>[n,t,e],Ib=(n,e)=>({vertices:n.flatMap(t=>t.toArray()),triangles:e.flat()})});function zi(n){let e=En(n);if(!e.ok||e.removedDegenerate)return{ok:!1,reason:"topology",audit:e};let t=E0({points:Array.from({length:n.vertices.length/3},(r,o)=>new B(...n.vertices.slice(o*3,o*3+3))),triangles:Array.from({length:n.triangles.length/3},(r,o)=>n.triangles.slice(o*3,o*3+3))}),i=!!t.solidFaces&&!t.repair&&!Object.values(t.counts).some(r=>r!==0);return{ok:i,reason:i?null:"intersection",audit:e,checked:t}}var Ui=W(()=>{ze();An();A0()});var Ja=W(()=>{});var T0=W(()=>{});var P0=W(()=>{T0()});var C0=W(()=>{P0()});function ai(n){if(!n||!Object.hasOwn(I0,n.kind)||!F0.some(([Se])=>Se===n.axis))throw Error("\u95A2\u7BC0\u306E\u7A2E\u985E\u3068\u7403\u53D7\u3051\u306E\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");let{center:e,kind:t,axis:i,adjust:r=0,span:o=[0,0]}=n;if(!Array.isArray(e)||e.length!==3||!e.every(Se=>Number.isFinite(Se)&&Math.abs(Se)<1e4))throw Error("\u95A2\u7BC0\u306E\u4E2D\u5FC3\u4F4D\u7F6E\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let[,a,c,u,h,d,p]=I0[t],{diameter:_=a,wall:g=d}=n;if(!Number.isFinite(_)||_<4||_>26||!Number.isFinite(g)||g<1.2||g>5)throw Error("\u7403\u5F84\u306F4\u301C26 mm\u3001\u53D7\u3051\u306E\u8089\u539A\u306F1.2\u301C5 mm\u3067\u3059\u3002");if(!Number.isFinite(r)||Math.abs(r)>.35)throw Error("\u53D7\u3051\u53E3\u306E\u76F4\u5F84\u8ABF\u6574\u306F \xB10.35 mm \u307E\u3067\u3067\u3059\u3002");let x=_/a,b=_/2,S=_+(c-a)*Math.min(1.4,x)+r*.5,T=u*x+r;if(S<=_+.03||T>=_-.009||T<_*.88)throw Error("\u53D7\u3051\u53E3\u304C\u7403\u3092\u4FDD\u6301\u3067\u304D\u306A\u3044\u304B\u3001\u72ED\u3059\u304E\u307E\u3059\u3002\u300C\u6A19\u6E96\u306E\u304D\u3064\u3055\u300D\u306B\u623B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let E=n.stem??Math.max(2.6,h*x);if(!Number.isFinite(E)||E<2.4||E>Math.min(T-.64,_*.8))throw Error("\u6839\u5143\u5F84\u306F2.4\u301C"+Math.floor(Math.min(T-.64,_*.8)*100)/100+" mm \u3067\u3059\u3002");let A=S/2+g,P=Math.sqrt(S*S-T*T)*.5,I=S/2+P+.14,R=S/2+P+Math.max(.9,_*.24);if(n.depth!=null&&(!Number.isFinite(n.depth)||n.depth<I||n.depth>R))throw Error("\u53D7\u3051\u306E\u6DF1\u3055\u306F "+Math.ceil(I*100)/100+"\u301C"+Math.floor(R*100)/100+" mm \u3067\u3059\u3002");let D=n.depth==null?Math.max(.25,p*x):n.depth-S/2-P,N=P+D,U=S/2+N,G=n.window??["shoulder","elbow","hip","knee","ankle"].includes(t),Z=n.slits??["waist","shoulder","hip"].includes(t);if(typeof G!="boolean"||typeof Z!="boolean")throw Error("\u53D7\u3051\u306E\u958B\u53E3\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let V=Math.max(b+1.15,N+Math.max(1.6,E*.42)),q=G?Math.max(Math.hypot(A,N)+1,_*(t==="ankle"?1.06:.965)):V,te=n.reach??q;if(!Number.isFinite(te)||te<V-5e-4||te>V+16)throw Error("\u7403\u306E\u4E2D\u5FC3\u304B\u3089\u6839\u5143\u307E\u3067\u306F "+Math.ceil(V*100)/100+"\u301C"+Math.floor((V+16)*100)/100+" mm \u3067\u3059\u3002");let $=Math.max(G?E/2+.64:0,b*.38,Z?b*.35+.55:0);if(!Array.isArray(o)||o.length!==2||!o.every(Se=>Number.isFinite(Se)&&Se>=0&&Se<=1e4&&(Se===0||Se>=A*2+.1)))throw Error("\u5207\u308A\u51FA\u3059\u5E45\u306F 0\uFF08\u5236\u9650\u306A\u3057\uFF09\u304B\u3001\u53D7\u3051\u306E\u5916\u5F84 "+(A*2).toFixed(1)+" mm \u3088\u308A\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let H=cn(i),ae=(H+1)%3,de=(H+2)%3,_e=i[1]==="+"?1:-1,xe=[0,0,0];xe[H]=_e;let be=t==="shoulder"?"z+":t==="ankle"||t==="knee"?"y+":"y-";if(cn(be)===H&&(be="xyz"[ae]+"+"),n.facing!=null&&(be=n.facing),!F0.some(([Se])=>Se===be)||cn(be)===H)throw Error("\u5207\u308A\u6B20\u304D\u306F\u7403\u53D7\u3051\u306E\u8EF8\u306B\u76F4\u4EA4\u3059\u308B\u5411\u304D\u3092\u9078\u3073\u307E\u3059\u3002");return{center:e,kind:t,axis:i,diameter:_,seat:S,mouth:T,stem:E,wall:g,lip:D,edge:N,depth:U,base:te,cap:$,window:G,slits:Z,outer:A,facing:be,idx:H,a:ae,b:de,n:xe,sign:_e,span:o}}var I0,F0,cn,Bs=W(()=>{Ja();C0();I0={neck:["\u9996",6.7,6.96,6.3929,3.8335,1.9,.55],shoulder:["\u80A9",9.1,9.7,9.0217,4.9655,2.03,.55],elbow:["\u8098",9.1,9.7,8.8717,4.2455,2.03,.25],wrist:["\u624B\u9996",6.7,7.04,6.4529,3.8335,1.86,.46],waist:["\u8170",13,13.46,12.511,8.9,1.83,1.13],hip:["\u80A1\u95A2\u7BC0",10.7,11.3,10.3809,5.7735,2.03,1.15],knee:["\u819D",10.7,11.3,10.3909,5.7735,2.03,1.2],ankle:["\u8DB3\u9996",7.9,8.26,7.5773,4.3195,1.85,.87]},F0=[["z+","\u4E0A\u3078 \uFF0BZ"],["z-","\u4E0B\u3078 \u2212Z"],["x+","\u53F3\u3078 \uFF0BX"],["x-","\u5DE6\u3078 \u2212X"],["y+","\u5965\u3078 \uFF0BY"],["y-","\u624B\u524D\u3078 \u2212Y"]],cn=n=>"xyz".indexOf(n[0])});function Yt(n,e,t=0){if(!Number.isFinite(t)||t<0||t>1e4)throw Error("\u8170\u3092\u4E0B\u3052\u308B\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let i=new Map([["main",new Me().makeTranslation(0,0,-t)]]),r=new Map(n.map(a=>[a.key,a]));function o(a,c=0){if(i.has(a))return i.get(a);let u=r.get(a);if(!u||c>=n.length)throw Error("\u90E8\u54C1\u306E\u89AA\u5B50\u95A2\u4FC2\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let h=o(u.joint?.parent||u.owner||"main",c+1).clone();if(u.joint&&e[a]){let d=ai(u.joint.spec),p=d.center,_=new B(...d.n),g=new B().setComponent(cn(d.facing),d.facing[1]==="+"?1:-1),x=[_.clone().cross(g).normalize(),g,_];h.multiply(new Me().makeTranslation(...p));for(let[b,S]of x.entries()){let T=e[a][b]??0;if(!Number.isFinite(T)||Math.abs(T)>180)throw Error("\u95A2\u7BC0\u306E\u89D2\u5EA6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");h.multiply(new Me().makeRotationAxis(S,T*Math.PI/180))}h.multiply(new Me().makeTranslation(...p.map(b=>-b)))}return i.set(a,h),h}return n.map(a=>o(a.key))}function In(n,e){let t={};for(let[i,r]of Object.entries(n)){if(!e.some(o=>o.key===i&&o.joint)||!Array.isArray(r)||r.length!==3||r.some(o=>!Number.isFinite(o)||Math.abs(o)>90))throw Error("\u52D5\u304B\u3059\u95A2\u7BC0\u3068\u89D2\u5EA6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");r.some(o=>o!==0)&&(t[i]=r.slice())}return t}var R0,Xr=W(()=>{ze();Bs();R0=["shirt","flankR","flankL","pack","hat"]});function Fn(n,e,t,i,r,o=32){let a=new B(Math.abs(t.x)<.8?1:0,Math.abs(t.x)<.8?0:1,0).cross(t).normalize(),c=new B().crossVectors(t,a),u=e.clone().addScaledVector(t,i);for(let h=0;h<o;h++){let d=2*Math.PI*h/o;n.push(u.clone().addScaledVector(a,r*Math.cos(d)).addScaledVector(c,r*Math.sin(d)).toArray())}}function Ob(n,e,t){let i=ai(n.joint.spec),r=[],o=new B(...i.center).applyMatrix4(e),a=new B(...i.n),c=a.clone().transformDirection(t),u=a.transformDirection(e);return Fn(r,o,c,-i.base-.36,i.outer*.83),Fn(r,o,c,-i.base*.62,i.outer*.92),Fn(r,o,u,-i.edge-.05,i.outer-.17),Fn(r,o,u,-i.edge+.35,i.outer+.05),Fn(r,o,u,Math.max(i.cap+.33,i.diameter*.26),i.outer+.05),Fn(r,o,u,i.outer-.23,i.outer*.88),r}function Gb(n,e){let t=new B(...n.origin).applyMatrix4(e),i=new B(...n.normal).transformDirection(e),r=[],{pin:o,depth:a,gap:c}=n.fit,u=o/2+c+.18;return Fn(r,t,i,-.35,u),Fn(r,t,i,a+c+.1,u),r}function zb(n){let e=En(n,{includeComponents:!0});return!e.complete||!e.ok||e.removedDegenerate||e.components?.length!==1?null:{...n,volume:e.volume}}function Ub(n,e){let t=new Array(n.triVerts.length/3);for(let[i,r]of n.runOriginalID.entries()){let o=n.runIndex[i]/3,a=n.runIndex[i+1]/3;if(o===a)continue;let c=e.get(r);if(!c)throw Error("\u4E00\u4F53\u5316\u3057\u305F\u9762\u306E\u8272\u3092\u5FA9\u5143\u3067\u304D\u307E\u305B\u3093\u3002");t.fill(c,o,a)}if(!t.length||t.includes(void 0))throw Error("\u8272\u3092\u5272\u308A\u5F53\u3066\u3089\u308C\u306A\u3044\u9762\u304C\u3042\u308A\u307E\u3059\u3002");return t}function kb(n,e,t){for(let i of[0,.002,.008,.025]){let r=i?e(n.simplify(i)):n;if(r.status()!=="NoError")continue;let o=r.getMesh(),a=zb({vertices:Array.from(o.vertProperties),triangles:Array.from(o.triVerts)});if(a&&Math.abs(a.volume/n.volume()-1)<.005&&zi(a).ok)return t&&(a.colors=Ub(o,t)),a}throw Error("\u9762\u304C\u6B63\u3057\u304F\u3064\u306A\u304C\u3089\u306A\u3044\u305F\u3081\u4FDD\u5B58\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002\u5C11\u3057\u95A2\u7BC0\u3092\u623B\u3057\u3066\u8A66\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}async function uf(n,e,{separate:t=[],colors:i=null,ground:r=!1}={},o=()=>{}){let{live:a,groups:c,at:u,byKey:h}=zh(n,t);if(i&&(!Array.isArray(i)||i.length!==n.length||i.some(T=>!/^#[a-f0-9]{6}$/i.test(T))||new Set(i).size>4))throw Error("\u5404\u90E8\u54C1\u306B1\u301C4\u8272\u3092\u5272\u308A\u5F53\u3066\u3066\u304F\u3060\u3055\u3044\u3002");let d=Yt(n,In(e.angles,n),e.lower||0),{Manifold:p,Mesh:_}=await Zd(),g=i?new Map:null,x=[],b=T=>(x.push(T),T),S=(T,E)=>{if(b(T),!g)return T;let A=b(T.asOriginal());return g.set(A.originalID(),i[E]),A};try{let T=c.map(()=>[]),E=c.map(()=>[]),A=[];for(let[I,R]of n.entries()){let D=d[I];o("\u90E8\u54C1\u3092\u914D\u7F6E\u3000"+(I+1)+" / "+n.length);let N=Float32Array.from(R.vertices);if((R.pin||R.inlay)&&R.normal&&R.origin){let V=new B(...R.normal),q=new B(...R.origin),te=new B;for(let $=0;$<N.length;$+=3){let H=te.fromArray(N,$).sub(q).dot(V)+(R.inlay||0);if(Math.abs(H)<.002)for(let ae=0;ae<3;ae++)N[$+ae]-=R.normal[ae]*.04}}let U=new _({numProp:3,vertProperties:N,triVerts:Uint32Array.from(R.triangles)});U.merge();let G;try{G=b(new p(U))}catch{throw Error(R.name+"\u306E\u9762\u3092\u9589\u3058\u3089\u308C\u307E\u305B\u3093\u3002\u52A0\u5DE5\u3084\u7D30\u304B\u3055\u3092\u8ABF\u6574\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}if(G.status()!=="NoError"||!(G.volume()>0))throw Error(R.name+"\u306E\u5F62\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");T[u[I]].push(S(G.transform(D.elements),I));let Z=V=>E[u[I]].push(S(p.hull(V),I));if(R.joint)a.has(R.key)||Z(Ob(R,D,d[h.get(R.joint.parent)]));else if(R.pin&&R.fit&&R.origin)Z(Gb(R,D));else if(R.inlay&&R.origin){let V=[],q=new B(...R.normal).transformDirection(D),te=new B(...R.origin).applyMatrix4(D);for(let $ of[-R.inlay-.4,-R.inlay+.4])Fn(V,te,q,$,Math.min(1,R.inlay/4));Z(V)}}let P=[];for(let[I,R]of c.entries()){o("\u56FA\u5B9A\u3059\u308B\u95A2\u7BC0\u306E\u3059\u304D\u9593\u3092\u57CB\u3081\u3066\u3044\u307E\u3059\u3000"+(I+1)+" / "+c.length);let D=[...T[I],...E[I]],N=D.length===1?D[0]:b(p.union(D));if(N.status()!=="NoError"||!N.numTri())throw Error(R.name+"\u3092\u4E00\u4F53\u5316\u3067\u304D\u307E\u305B\u3093\u3002\u89D2\u5EA6\u3092\u5C11\u3057\u5909\u3048\u3066\u304F\u3060\u3055\u3044\u3002");let U=N.decompose().map(b).filter(V=>V.volume()>1e-7);if(U.length!==1)throw Error(R.name+" \u306B\u96E2\u308C\u305F\u90E8\u5206\u304C\u6B8B\u3063\u3066\u3044\u307E\u3059\uFF08"+U.length+"\u500B\uFF09\u3002\u53D6\u308A\u4ED8\u3051\u90E8\u54C1\u3084\u53F0\u5EA7\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let G=U[0];P.push(G);let Z=r?b(G.translate(0,0,-G.boundingBox().min[2])):G;o("\u9589\u3058\u305F\u9762\u3092\u691C\u67FB\u3057\u3066\u3044\u307E\u3059\u3000"+R.name),A.push({...R,...kb(Z,b,g)})}for(let I=1;I<P.length;I++)for(let R=0;R<I;R++){let D=P[R].boundingBox(),N=P[I].boundingBox();if(D.min.some((G,Z)=>G>=N.max[Z]||N.min[Z]>=D.max[Z]))continue;let U=b(P[R].intersect(P[I]));if(U.status()!=="NoError"||U.volume()>.001)throw Error(c[R].name+" \u3068 "+c[I].name+" \u304C\u91CD\u306A\u308A\u307E\u3059\u3002\u6B8B\u3059\u95A2\u7BC0\u304B\u89D2\u5EA6\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}return A}finally{for(let T of x.reverse())T.delete()}}async function L0(n,e,t){let[i]=await uf(n,e,{ground:!0},t);return{vertices:i.vertices,triangles:i.triangles,volume:i.volume}}var ff=W(()=>{Uh();ze();qd();An();Ui();Bs();Xr()});var hf=W(()=>{});var ja=W(()=>{hf();An()});function $a(n){let e=n.reduce((p,_)=>p+_.triangles.length/3,0),t=new DataView(new ArrayBuffer(84+e*50));t.setUint32(80,e,!0);let i=new B,r=new B,o=new B,a=new B,c=new B,u=84;function h(p){t.setFloat32(u,p.x,!0),t.setFloat32(u+4,p.y,!0),t.setFloat32(u+8,p.z,!0),u+=12}function d(p,_,g){let x=g*3;return p.set(Math.fround(_[x])+0,Math.fround(_[x+1])+0,Math.fround(_[x+2])+0)}for(let{vertices:p,triangles:_}of n)for(let g=0;g<_.length;g+=3)d(i,p,_[g]),d(r,p,_[g+1]),d(o,p,_[g+2]),a.subVectors(o,r).cross(c.subVectors(i,r)).normalize().normalize(),h(a),h(i),h(r),h(o),u+=2;return t}var df=W(()=>{ja();ze()});function dS(n,e){return fm(n,e||{},0,0)}function dn(n,e){if(e){for(var t=new ut(n.length),i=0;i<n.length;++i)t[i]=n.charCodeAt(i);return t}if(nm)return nm.encode(n);for(var r=n.length,o=new ut(n.length+(n.length>>1)),a=0,c=function(d){o[a++]=d},i=0;i<r;++i){if(a+5>o.length){var u=new ut(a+8+(r-i<<1));u.set(o),o=u}var h=n.charCodeAt(i);h<128||e?c(h):h<2048?(c(192|h>>6),c(128|h&63)):h>55295&&h<57344?(h=65536+(h&1047552)|n.charCodeAt(++i)&1023,c(240|h>>18),c(128|h>>12&63),c(128|h>>6&63),c(128|h&63)):(c(224|h>>12),c(128|h>>6&63),c(128|h&63))}return am(o,0,a)}function al(n,e){e||(e={});var t={},i=[];hm(n,"",t,e);var r=0,o=0;for(var a in t){var c=t[a],u=c[0],h=c[1],d=h.level==0?0:8,p=dn(a),_=p.length,g=h.comment,x=g&&dn(g),b=x&&x.length,S=Vr(h.extra);_>65535&&qt(11);var T=d?dS(u,h):u,E=T.length,A=um();A.p(u),i.push(Tf(h,{size:u.length,crc:A.d(),c:T,f:p,m:x,u:_!=a.length||x&&g.length!=b,o:r,compression:d})),r+=30+_+S+E,o+=76+2*(_+S)+(b||0)+E}for(var P=new ut(o+22),I=r,R=o-r,D=0;D<i.length;++D){var p=i[D];ol(P,p.o,p,p.f,p.u,p.c.length);var N=30+p.f.length+Vr(p.extra);P.set(p.c,p.o+N),ol(P,r,p,p.f,p.u,p.c.length,p.o,p.m),r+=16+N+(p.m?p.m.length:0)}return dm(P,r,i.length,R,I),P}var ut,Zt,wf,Ef,Af,K0,im,rm,sS,vf,sm,BN,Q0,Mf,Rn,Xe,Us,ki,Xe,Xe,Xe,Xe,sl,Xe,oS,aS,om,am,lS,qt,Ln,Gs,xf,bf,em,zs,lm,tm,cS,cm,uS,fS,um,fm,Tf,ft,hS,hm,nm,pS,mS,_S,Vr,ol,dm,Sf,Pf,pm,Cf=W(()=>{ut=Uint8Array,Zt=Uint16Array,wf=Int32Array,Ef=new ut([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Af=new ut([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),K0=new ut([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),im=function(n,e){for(var t=new Zt(31),i=0;i<31;++i)t[i]=e+=1<<n[i-1];for(var r=new wf(t[30]),i=1;i<30;++i)for(var o=t[i];o<t[i+1];++o)r[o]=o-t[i]<<5|i;return{b:t,r}},rm=im(Ef,2),sS=rm.b,vf=rm.r;sS[28]=258,vf[258]=28;sm=im(Af,0),BN=sm.b,Q0=sm.r,Mf=new Zt(32768);for(Xe=0;Xe<32768;++Xe)Rn=(Xe&43690)>>1|(Xe&21845)<<1,Rn=(Rn&52428)>>2|(Rn&13107)<<2,Rn=(Rn&61680)>>4|(Rn&3855)<<4,Mf[Xe]=((Rn&65280)>>8|(Rn&255)<<8)>>1;Us=(function(n,e,t){for(var i=n.length,r=0,o=new Zt(e);r<i;++r)n[r]&&++o[n[r]-1];var a=new Zt(e);for(r=1;r<e;++r)a[r]=a[r-1]+o[r-1]<<1;var c;if(t){c=new Zt(1<<e);var u=15-e;for(r=0;r<i;++r)if(n[r])for(var h=r<<4|n[r],d=e-n[r],p=a[n[r]-1]++<<d,_=p|(1<<d)-1;p<=_;++p)c[Mf[p]>>u]=h}else for(c=new Zt(i),r=0;r<i;++r)n[r]&&(c[r]=Mf[a[n[r]-1]++]>>15-n[r]);return c}),ki=new ut(288);for(Xe=0;Xe<144;++Xe)ki[Xe]=8;for(Xe=144;Xe<256;++Xe)ki[Xe]=9;for(Xe=256;Xe<280;++Xe)ki[Xe]=7;for(Xe=280;Xe<288;++Xe)ki[Xe]=8;sl=new ut(32);for(Xe=0;Xe<32;++Xe)sl[Xe]=5;oS=Us(ki,9,0),aS=Us(sl,5,0),om=function(n){return(n+7)/8|0},am=function(n,e,t){return(e==null||e<0)&&(e=0),(t==null||t>n.length)&&(t=n.length),new ut(n.subarray(e,t))},lS=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],qt=function(n,e,t){var i=new Error(e||lS[n]);if(i.code=n,Error.captureStackTrace&&Error.captureStackTrace(i,qt),!t)throw i;return i},Ln=function(n,e,t){t<<=e&7;var i=e/8|0;n[i]|=t,n[i+1]|=t>>8},Gs=function(n,e,t){t<<=e&7;var i=e/8|0;n[i]|=t,n[i+1]|=t>>8,n[i+2]|=t>>16},xf=function(n,e){for(var t=[],i=0;i<n.length;++i)n[i]&&t.push({s:i,f:n[i]});var r=t.length,o=t.slice();if(!r)return{t:cm,l:0};if(r==1){var a=new ut(t[0].s+1);return a[t[0].s]=1,{t:a,l:1}}t.sort(function(I,R){return I.f-R.f}),t.push({s:-1,f:25001});var c=t[0],u=t[1],h=0,d=1,p=2;for(t[0]={s:-1,f:c.f+u.f,l:c,r:u};d!=r-1;)c=t[t[h].f<t[p].f?h++:p++],u=t[h!=d&&t[h].f<t[p].f?h++:p++],t[d++]={s:-1,f:c.f+u.f,l:c,r:u};for(var _=o[0].s,i=1;i<r;++i)o[i].s>_&&(_=o[i].s);var g=new Zt(_+1),x=bf(t[d-1],g,0);if(x>e){var i=0,b=0,S=x-e,T=1<<S;for(o.sort(function(R,D){return g[D.s]-g[R.s]||R.f-D.f});i<r;++i){var E=o[i].s;if(g[E]>e)b+=T-(1<<x-g[E]),g[E]=e;else break}for(b>>=S;b>0;){var A=o[i].s;g[A]<e?b-=1<<e-g[A]++-1:++i}for(;i>=0&&b;--i){var P=o[i].s;g[P]==e&&(--g[P],++b)}x=e}return{t:new ut(g),l:x}},bf=function(n,e,t){return n.s==-1?Math.max(bf(n.l,e,t+1),bf(n.r,e,t+1)):e[n.s]=t},em=function(n){for(var e=n.length;e&&!n[--e];);for(var t=new Zt(++e),i=0,r=n[0],o=1,a=function(u){t[i++]=u},c=1;c<=e;++c)if(n[c]==r&&c!=e)++o;else{if(!r&&o>2){for(;o>138;o-=138)a(32754);o>2&&(a(o>10?o-11<<5|28690:o-3<<5|12305),o=0)}else if(o>3){for(a(r),--o;o>6;o-=6)a(8304);o>2&&(a(o-3<<5|8208),o=0)}for(;o--;)a(r);o=1,r=n[c]}return{c:t.subarray(0,i),n:e}},zs=function(n,e){for(var t=0,i=0;i<e.length;++i)t+=n[i]*e[i];return t},lm=function(n,e,t){var i=t.length,r=om(e+2);n[r]=i&255,n[r+1]=i>>8,n[r+2]=n[r]^255,n[r+3]=n[r+1]^255;for(var o=0;o<i;++o)n[r+o+4]=t[o];return(r+4+i)*8},tm=function(n,e,t,i,r,o,a,c,u,h,d){Ln(e,d++,t),++r[256];for(var p=xf(r,15),_=p.t,g=p.l,x=xf(o,15),b=x.t,S=x.l,T=em(_),E=T.c,A=T.n,P=em(b),I=P.c,R=P.n,D=new Zt(19),N=0;N<E.length;++N)++D[E[N]&31];for(var N=0;N<I.length;++N)++D[I[N]&31];for(var U=xf(D,7),G=U.t,Z=U.l,V=19;V>4&&!G[K0[V-1]];--V);var q=h+5<<3,te=zs(r,ki)+zs(o,sl)+a,$=zs(r,_)+zs(o,b)+a+14+3*V+zs(D,G)+2*D[16]+3*D[17]+7*D[18];if(u>=0&&q<=te&&q<=$)return lm(e,d,n.subarray(u,u+h));var H,ae,de,_e;if(Ln(e,d,1+($<te)),d+=2,$<te){H=Us(_,g,0),ae=_,de=Us(b,S,0),_e=b;var xe=Us(G,Z,0);Ln(e,d,A-257),Ln(e,d+5,R-1),Ln(e,d+10,V-4),d+=14;for(var N=0;N<V;++N)Ln(e,d+3*N,G[K0[N]]);d+=3*V;for(var be=[E,I],Se=0;Se<2;++Se)for(var Ne=be[Se],N=0;N<Ne.length;++N){var Ve=Ne[N]&31;Ln(e,d,xe[Ve]),d+=G[Ve],Ve>15&&(Ln(e,d,Ne[N]>>5&127),d+=Ne[N]>>12)}}else H=oS,ae=ki,de=aS,_e=sl;for(var N=0;N<c;++N){var He=i[N];if(He>255){var Ve=He>>18&31;Gs(e,d,H[Ve+257]),d+=ae[Ve+257],Ve>7&&(Ln(e,d,He>>23&31),d+=Ef[Ve]);var Tt=He&31;Gs(e,d,de[Tt]),d+=_e[Tt],Tt>3&&(Gs(e,d,He>>5&8191),d+=Af[Tt])}else Gs(e,d,H[He]),d+=ae[He]}return Gs(e,d,H[256]),d+ae[256]},cS=new wf([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),cm=new ut(0),uS=function(n,e,t,i,r,o){var a=o.z||n.length,c=new ut(i+a+5*(1+Math.ceil(a/7e3))+r),u=c.subarray(i,c.length-r),h=o.l,d=(o.r||0)&7;if(e){d&&(u[0]=o.r>>3);for(var p=cS[e-1],_=p>>13,g=p&8191,x=(1<<t)-1,b=o.p||new Zt(32768),S=o.h||new Zt(x+1),T=Math.ceil(t/3),E=2*T,A=function(Bn){return(n[Bn]^n[Bn+1]<<T^n[Bn+2]<<E)&x},P=new wf(25e3),I=new Zt(288),R=new Zt(32),D=0,N=0,U=o.i||0,G=0,Z=o.w||0,V=0;U+2<a;++U){var q=A(U),te=U&32767,$=S[q];if(b[te]=$,S[q]=te,Z<=U){var H=a-U;if((D>7e3||G>24576)&&(H>423||!h)){d=tm(n,u,0,P,I,R,N,G,V,U-V,d),G=D=N=0,V=U;for(var ae=0;ae<286;++ae)I[ae]=0;for(var ae=0;ae<30;++ae)R[ae]=0}var de=2,_e=0,xe=g,be=te-$&32767;if(H>2&&q==A(U-be))for(var Se=Math.min(_,H)-1,Ne=Math.min(32767,U),Ve=Math.min(258,H);be<=Ne&&--xe&&te!=$;){if(n[U+de]==n[U+de-be]){for(var He=0;He<Ve&&n[U+He]==n[U+He-be];++He);if(He>de){if(de=He,_e=be,He>Se)break;for(var Tt=Math.min(be,He-2),rn=0,ae=0;ae<Tt;++ae){var Pt=U-be+ae&32767,Ot=b[Pt],Rt=Pt-Ot&32767;Rt>rn&&(rn=Rt,$=Pt)}}}te=$,$=b[te],be+=te-$&32767}if(_e){P[G++]=268435456|vf[de]<<18|Q0[_e];var mt=vf[de]&31,Gt=Q0[_e]&31;N+=Ef[mt]+Af[Gt],++I[257+mt],++R[Gt],Z=U+de,++D}else P[G++]=n[U],++I[n[U]]}}for(U=Math.max(U,Z);U<a;++U)P[G++]=n[U],++I[n[U]];d=tm(n,u,h,P,I,R,N,G,V,U-V,d),h||(o.r=d&7|u[d/8|0]<<3,d-=7,o.h=S,o.p=b,o.i=U,o.w=Z)}else{for(var U=o.w||0;U<a+h;U+=65535){var Dn=U+65535;Dn>=a&&(u[d/8|0]=h,Dn=a),d=lm(u,d+1,n.subarray(U,Dn))}o.i=a}return am(c,0,i+om(d)+r)},fS=(function(){for(var n=new Int32Array(256),e=0;e<256;++e){for(var t=e,i=9;--i;)t=(t&1&&-306674912)^t>>>1;n[e]=t}return n})(),um=function(){var n=-1;return{p:function(e){for(var t=n,i=0;i<e.length;++i)t=fS[t&255^e[i]]^t>>>8;n=t},d:function(){return~n}}},fm=function(n,e,t,i,r){if(!r&&(r={l:1},e.dictionary)){var o=e.dictionary.subarray(-32768),a=new ut(o.length+n.length);a.set(o),a.set(n,o.length),n=a,r.w=o.length}return uS(n,e.level==null?6:e.level,e.mem==null?r.l?Math.ceil(Math.max(8,Math.min(13,Math.log(n.length)))*1.5):20:12+e.mem,t,i,r)},Tf=function(n,e){var t={};for(var i in n)t[i]=n[i];for(var i in e)t[i]=e[i];return t},ft=function(n,e,t){for(;t;++e)n[e]=t,t>>>=8},hS=(function(){function n(e,t){if(typeof e=="function"&&(t=e,e={}),this.ondata=t,this.o=e||{},this.s={l:0,i:32768,w:32768,z:32768},this.b=new ut(98304),this.o.dictionary){var i=this.o.dictionary.subarray(-32768);this.b.set(i,32768-i.length),this.s.i=32768-i.length}}return n.prototype.p=function(e,t){this.ondata(fm(e,this.o,0,0,this.s),t)},n.prototype.push=function(e,t){this.ondata||qt(5),this.s.l&&qt(4);var i=e.length+this.s.z;if(i>this.b.length){if(i>2*this.b.length-32768){var r=new ut(i&-32768);r.set(this.b.subarray(0,this.s.z)),this.b=r}var o=this.b.length-this.s.z;this.b.set(e.subarray(0,o),this.s.z),this.s.z=this.b.length,this.p(this.b,!1),this.b.set(this.b.subarray(-32768)),this.b.set(e.subarray(o),32768),this.s.z=e.length-o+32768,this.s.i=32766,this.s.w=32768}else this.b.set(e,this.s.z),this.s.z+=e.length;this.s.l=t&1,(this.s.z>this.s.w+8191||t)&&(this.p(this.b,t||!1),this.s.w=this.s.i,this.s.i-=2)},n.prototype.flush=function(){this.ondata||qt(5),this.s.l&&qt(4),this.p(this.b,!1),this.s.w=this.s.i,this.s.i-=2},n})();hm=function(n,e,t,i){for(var r in n){var o=n[r],a=e+r,c=i;Array.isArray(o)&&(c=Tf(i,o[1]),o=o[0]),o instanceof ut?t[a]=[o,c]:(t[a+="/"]=[new ut(0),c],hm(o,a,t,i))}},nm=typeof TextEncoder<"u"&&new TextEncoder,pS=typeof TextDecoder<"u"&&new TextDecoder,mS=0;try{pS.decode(cm,{stream:!0}),mS=1}catch{}_S=function(n){return n==1?3:n<6?2:n==9?1:0},Vr=function(n){var e=0;if(n)for(var t in n){var i=n[t].length;i>65535&&qt(9),e+=i+4}return e},ol=function(n,e,t,i,r,o,a,c){var u=i.length,h=t.extra,d=c&&c.length,p=Vr(h);ft(n,e,a!=null?33639248:67324752),e+=4,a!=null&&(n[e++]=20,n[e++]=t.os),n[e]=20,e+=2,n[e++]=t.flag<<1|(o<0&&8),n[e++]=r&&8,n[e++]=t.compression&255,n[e++]=t.compression>>8;var _=new Date(t.mtime==null?Date.now():t.mtime),g=_.getFullYear()-1980;if((g<0||g>119)&&qt(10),ft(n,e,g<<25|_.getMonth()+1<<21|_.getDate()<<16|_.getHours()<<11|_.getMinutes()<<5|_.getSeconds()>>1),e+=4,o!=-1&&(ft(n,e,t.crc),ft(n,e+4,o<0?-o-2:o),ft(n,e+8,t.size)),ft(n,e+12,u),ft(n,e+14,p),e+=16,a!=null&&(ft(n,e,d),ft(n,e+6,t.attrs),ft(n,e+10,a),e+=14),n.set(i,e),e+=u,p)for(var x in h){var b=h[x],S=b.length;ft(n,e,+x),ft(n,e+2,S),n.set(b,e+4),e+=4+S}return d&&(n.set(c,e),e+=d),e},dm=function(n,e,t,i,r){ft(n,e,101010256),ft(n,e+8,t),ft(n,e+10,t),ft(n,e+12,i),ft(n,e+16,r)},Sf=(function(){function n(e){this.filename=e,this.c=um(),this.size=0,this.compression=0}return n.prototype.process=function(e,t){this.ondata(null,e,t)},n.prototype.push=function(e,t){this.ondata||qt(5),this.c.p(e),this.size+=e.length,t&&(this.crc=this.c.d()),this.process(e,t||!1)},n})(),Pf=(function(){function n(e,t){var i=this;t||(t={}),Sf.call(this,e),this.d=new hS(t,function(r,o){i.ondata(null,r,o)}),this.compression=8,this.flag=_S(t.level)}return n.prototype.process=function(e,t){try{this.d.push(e,t)}catch(i){this.ondata(i,null,t)}},n.prototype.push=function(e,t){Sf.prototype.push.call(this,e,t)},n})(),pm=(function(){function n(e){this.ondata=e,this.u=[],this.d=1}return n.prototype.add=function(e){var t=this;if(this.ondata||qt(5),this.d&2)this.ondata(qt(4+(this.d&1)*8,0,1),null,!1);else{var i=dn(e.filename),r=i.length,o=e.comment,a=o&&dn(o),c=r!=e.filename.length||a&&o.length!=a.length,u=r+Vr(e.extra)+30;r>65535&&this.ondata(qt(11,0,1),null,!1);var h=new ut(u);ol(h,0,e,i,c,-1);var d=[h],p=function(){for(var S=0,T=d;S<T.length;S++){var E=T[S];t.ondata(null,E,!1)}d=[]},_=this.d;this.d=0;var g=this.u.length,x=Tf(e,{f:i,u:c,o:a,t:function(){e.terminate&&e.terminate()},r:function(){if(p(),_){var S=t.u[g+1];S?S.r():t.d=1}_=1}}),b=0;e.ondata=function(S,T,E){if(S)t.ondata(S,T,E),t.terminate();else if(b+=T.length,d.push(T),E){var A=new ut(16);ft(A,0,134695760),ft(A,4,e.crc),ft(A,8,b),ft(A,12,e.size),d.push(A),x.c=b,x.b=u+b+16,x.crc=e.crc,x.size=e.size,_&&x.r(),_=1}else _&&p()},this.u.push(x)}},n.prototype.end=function(){var e=this;if(this.d&2){this.ondata(qt(4+(this.d&1)*8,0,1),null,!0);return}this.d?this.e():this.u.push({r:function(){e.d&1&&(e.u.splice(-1,1),e.e())},t:function(){}}),this.d=3},n.prototype.e=function(){for(var e=0,t=0,i=0,r=0,o=this.u;r<o.length;r++){var a=o[r];i+=46+a.f.length+Vr(a.extra)+(a.o?a.o.length:0)}for(var c=new ut(i+22),u=0,h=this.u;u<h.length;u++){var a=h[u];ol(c,e,a,a.f,a.u,-a.c-2,t,a.o),e+=46+a.f.length+Vr(a.extra)+(a.o?a.o.length:0),t+=a.b}dm(c,e,this.u.length,i,t),this.ondata(null,c,!0),this.d=2},n.prototype.terminate=function(){for(var e=0,t=this.u;e<t.length;e++){var i=t[e];i.t()}this.d=2},n})()});var mm=W(()=>{});var _m=W(()=>{mm()});var gm=W(()=>{});var gS,ZN,ym=W(()=>{_m();gm();gS=()=>({version:1,printed:[],numbers:[],guide:null}),ZN=gS()});var xm=W(()=>{});var vm=W(()=>{});var Mm,$N,bm=W(()=>{Mm=()=>({side:"right",heights:!1,target:null}),$N={version:1,layout:Mm(),individual:Mm()}});var Sm=W(()=>{});var wm=W(()=>{});var Em=W(()=>{});var If=W(()=>{});var Am=W(()=>{If()});var Ff=W(()=>{Am()});var Rf=W(()=>{});var Lf=W(()=>{});var Tm,Pm=W(()=>{Tm={supportMode:"linked",sideLevels:{},protectedRegions:[],segmented:!1,segmentHeight:30,segmentWebLines:2,observations:[]}});var Cm,Im=W(()=>{Lf();Cm={rootMinThickness:1.2,minBedArea:25,contactOverrides:[],manualContacts:null,columnOrigins:[],heightLocks:[]}});var x4,ll=W(()=>{Lf();Pm();Im();x4=Object.freeze({...Cm,...Tm,followSource:!0,supportLayout:"individual",branchDiameter:3,branchRootDiameter:4,direction:0,gap:6.1,pitch:19,tabWidth:.86,tabHeight:.64,disableAutoSupport:!0,sizing:"manual",material:"PETG",nozzleDiameter:.6,lineWidth:.66,layerHeight:.24,lines:2,layers:3,removal:"plain",toolClearance:3,wallStyle:"solid",bed:[180,180,180],bedOrigin:"center",protectedFaces:[],supportSizing:"manual",wallThickness:1.8,wallLines:3,footThickness:.84,footLayers:4,footWidth:3.55,braceThickness:2.8,braceLines:4,rootExtra:0,sides:2,heightMode:"uniform",toolCheck:!1,toolJawWidth:.8,toolJawThickness:1.2,toolOpening:2,toolReach:20,preferredContacts:[],wallMode:"straight",contourStep:6,cutOffset:.6,stageGapLimit:30})});var Rm=W(()=>{ll();Hr()});var Hr=W(()=>{Ff();Rf();Rm()});var Nf=W(()=>{Hr()});var Nm=W(()=>{Hr()});var xS,O4,G4,cl=W(()=>{ze();xS={"z+":new Me,"z-":new Me().makeRotationX(Math.PI),"x+":new Me().makeRotationY(-Math.PI/2),"x-":new Me().makeRotationY(Math.PI/2),"y+":new Me().makeRotationX(Math.PI/2),"y-":new Me().makeRotationX(-Math.PI/2)};for(let n of Object.values(xS))n.elements=n.elements.map(Math.round);O4=new Me().set(0,-1,0,0,1,0,0,0,0,0,1,0,0,0,0,1),G4=new Me});var Df=W(()=>{Nf();Nm();Ff();Rf();cl();Hr()});var Dm=W(()=>{Df()});var Bm=W(()=>{wm();Em();Nf();If();Hr();Dm();Df();cl();ll()});var PD,Om=W(()=>{Sm();Bm();PD=64*1024*1024});var Gm=W(()=>{});var zm=W(()=>{Gm()});var zD,Um=W(()=>{Om();zm();zD=8*1024*1024});var Bf=W(()=>{});var ul=W(()=>{Bf()});var Xm=W(()=>{ul()});var Vm=W(()=>{ll();ul()});var Hm=W(()=>{ul()});function Of(n){return String(n).replace(/[０-９．＋－＊／（）]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/[×✕]/g,"*").replace(/÷/g,"/").replace(/[−–]/g,"-")}var Gf=W(()=>{});function fl(n){if(n!=null&&(typeof n!="object"||Array.isArray(n)))throw Error("\u540D\u524D\u4ED8\u304D\u5BF8\u6CD5\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");let e=Object.entries(n||{});if(e.length>64)throw Error("\u540D\u524D\u4ED8\u304D\u5BF8\u6CD5\u306F64\u500B\u307E\u3067\u767B\u9332\u3067\u304D\u307E\u3059");let t=Object.create(null);for(let[i,r]of e){if(!bS.test(i))throw Error("\u5BF8\u6CD5\u540D\u306F\u6587\u5B57\u307E\u305F\u306F _ \u3067\u59CB\u3081\u300132\u6587\u5B57\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(r)||Math.abs(r)>1e4)throw Error("\u5BF8\u6CD5\u300C"+i+"\u300D\u306F -10000\u301C10000 mm \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");t[i]=r}return t}var bS,zf=W(()=>{Gf();bS=/^[\p{L}_][\p{L}\p{N}_]{0,31}$/u});function Wm(n={}){if(!n||typeof n!="object"||Array.isArray(n)||Object.keys(n).length>64)throw Error("\u5BF8\u6CD5\u306E\u5F0F\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=Object.create(null);for(let[t,i]of Object.entries(n)){if(fl({[t]:0}),typeof i!="string"||!i.trim()||i.length>256)throw Error("\u5BF8\u6CD5\u300C"+t+"\u300D\u306E\u5F0F\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");e[t]=Of(i).trim().replace(/^=/,"").trim()}return e}var Ym=W(()=>{zf();Gf()});var Zm=rt((iB,hl)=>{(function(){"use strict";var n={};n.version="6.4.2.2",n.use_lines=!0,n.use_xyz=!1;var e=!1;typeof hl<"u"&&hl.exports?(hl.exports=n,e=!0):(typeof define=="function"&&define.amd&&define(n),typeof document<"u"?window.ClipperLib=n:self.ClipperLib=n);var t;if(e){var i="chrome";t="Netscape"}else{var i=navigator.userAgent.toString().toLowerCase();t=navigator.appName}var r={};i.indexOf("chrome")!=-1&&i.indexOf("chromium")==-1?r.chrome=1:r.chrome=0,i.indexOf("chromium")!=-1?r.chromium=1:r.chromium=0,i.indexOf("safari")!=-1&&i.indexOf("chrome")==-1&&i.indexOf("chromium")==-1?r.safari=1:r.safari=0,i.indexOf("firefox")!=-1?r.firefox=1:r.firefox=0,i.indexOf("firefox/17")!=-1?r.firefox17=1:r.firefox17=0,i.indexOf("firefox/15")!=-1?r.firefox15=1:r.firefox15=0,i.indexOf("firefox/3")!=-1?r.firefox3=1:r.firefox3=0,i.indexOf("opera")!=-1?r.opera=1:r.opera=0,i.indexOf("msie 10")!=-1?r.msie10=1:r.msie10=0,i.indexOf("msie 9")!=-1?r.msie9=1:r.msie9=0,i.indexOf("msie 8")!=-1?r.msie8=1:r.msie8=0,i.indexOf("msie 7")!=-1?r.msie7=1:r.msie7=0,i.indexOf("msie ")!=-1?r.msie=1:r.msie=0,n.biginteger_used=null;var o,a=0xdeadbeefcafe,c=(a&16777215)==15715070;function u(s,l,f){n.biginteger_used=1,s!=null&&(typeof s=="number"&&typeof l>"u"?this.fromInt(s):typeof s=="number"?this.fromNumber(s,l,f):l==null&&typeof s!="string"?this.fromString(s,256):this.fromString(s,l))}function h(){return new u(null,void 0,void 0)}function d(s,l,f,m,y,w){for(;--w>=0;){var C=l*this[s++]+f[m]+y;y=Math.floor(C/67108864),f[m++]=C&67108863}return y}function p(s,l,f,m,y,w){for(var C=l&32767,z=l>>15;--w>=0;){var k=this[s]&32767,Q=this[s++]>>15,oe=z*k+Q*C;k=C*k+((oe&32767)<<15)+f[m]+(y&1073741823),y=(k>>>30)+(oe>>>15)+z*Q+(y>>>30),f[m++]=k&1073741823}return y}function _(s,l,f,m,y,w){for(var C=l&16383,z=l>>14;--w>=0;){var k=this[s]&16383,Q=this[s++]>>14,oe=z*k+Q*C;k=C*k+((oe&16383)<<14)+f[m]+y,y=(k>>28)+(oe>>14)+z*Q,f[m++]=k&268435455}return y}c&&t=="Microsoft Internet Explorer"?(u.prototype.am=p,o=30):c&&t!="Netscape"?(u.prototype.am=d,o=26):(u.prototype.am=_,o=28),u.prototype.DB=o,u.prototype.DM=(1<<o)-1,u.prototype.DV=1<<o;var g=52;u.prototype.FV=Math.pow(2,g),u.prototype.F1=g-o,u.prototype.F2=2*o-g;var x="0123456789abcdefghijklmnopqrstuvwxyz",b=new Array,S,T;for(S=48,T=0;T<=9;++T)b[S++]=T;for(S=97,T=10;T<36;++T)b[S++]=T;for(S=65,T=10;T<36;++T)b[S++]=T;function E(s){return x.charAt(s)}function A(s,l){var f=b[s.charCodeAt(l)];return f??-1}function P(s){for(var l=this.t-1;l>=0;--l)s[l]=this[l];s.t=this.t,s.s=this.s}function I(s){this.t=1,this.s=s<0?-1:0,s>0?this[0]=s:s<-1?this[0]=s+this.DV:this.t=0}function R(s){var l=h();return l.fromInt(s),l}function D(s,l){var f;if(l==16)f=4;else if(l==8)f=3;else if(l==256)f=8;else if(l==2)f=1;else if(l==32)f=5;else if(l==4)f=2;else{this.fromRadix(s,l);return}this.t=0,this.s=0;for(var m=s.length,y=!1,w=0;--m>=0;){var C=f==8?s[m]&255:A(s,m);if(C<0){s.charAt(m)=="-"&&(y=!0);continue}y=!1,w==0?this[this.t++]=C:w+f>this.DB?(this[this.t-1]|=(C&(1<<this.DB-w)-1)<<w,this[this.t++]=C>>this.DB-w):this[this.t-1]|=C<<w,w+=f,w>=this.DB&&(w-=this.DB)}f==8&&(s[0]&128)!=0&&(this.s=-1,w>0&&(this[this.t-1]|=(1<<this.DB-w)-1<<w)),this.clamp(),y&&u.ZERO.subTo(this,this)}function N(){for(var s=this.s&this.DM;this.t>0&&this[this.t-1]==s;)--this.t}function U(s){if(this.s<0)return"-"+this.negate().toString(s);var l;if(s==16)l=4;else if(s==8)l=3;else if(s==2)l=1;else if(s==32)l=5;else if(s==4)l=2;else return this.toRadix(s);var f=(1<<l)-1,m,y=!1,w="",C=this.t,z=this.DB-C*this.DB%l;if(C-- >0)for(z<this.DB&&(m=this[C]>>z)>0&&(y=!0,w=E(m));C>=0;)z<l?(m=(this[C]&(1<<z)-1)<<l-z,m|=this[--C]>>(z+=this.DB-l)):(m=this[C]>>(z-=l)&f,z<=0&&(z+=this.DB,--C)),m>0&&(y=!0),y&&(w+=E(m));return y?w:"0"}function G(){var s=h();return u.ZERO.subTo(this,s),s}function Z(){return this.s<0?this.negate():this}function V(s){var l=this.s-s.s;if(l!=0)return l;var f=this.t;if(l=f-s.t,l!=0)return this.s<0?-l:l;for(;--f>=0;)if((l=this[f]-s[f])!=0)return l;return 0}function q(s){var l=1,f;return(f=s>>>16)!=0&&(s=f,l+=16),(f=s>>8)!=0&&(s=f,l+=8),(f=s>>4)!=0&&(s=f,l+=4),(f=s>>2)!=0&&(s=f,l+=2),(f=s>>1)!=0&&(s=f,l+=1),l}function te(){return this.t<=0?0:this.DB*(this.t-1)+q(this[this.t-1]^this.s&this.DM)}function $(s,l){var f;for(f=this.t-1;f>=0;--f)l[f+s]=this[f];for(f=s-1;f>=0;--f)l[f]=0;l.t=this.t+s,l.s=this.s}function H(s,l){for(var f=s;f<this.t;++f)l[f-s]=this[f];l.t=Math.max(this.t-s,0),l.s=this.s}function ae(s,l){var f=s%this.DB,m=this.DB-f,y=(1<<m)-1,w=Math.floor(s/this.DB),C=this.s<<f&this.DM,z;for(z=this.t-1;z>=0;--z)l[z+w+1]=this[z]>>m|C,C=(this[z]&y)<<f;for(z=w-1;z>=0;--z)l[z]=0;l[w]=C,l.t=this.t+w+1,l.s=this.s,l.clamp()}function de(s,l){l.s=this.s;var f=Math.floor(s/this.DB);if(f>=this.t){l.t=0;return}var m=s%this.DB,y=this.DB-m,w=(1<<m)-1;l[0]=this[f]>>m;for(var C=f+1;C<this.t;++C)l[C-f-1]|=(this[C]&w)<<y,l[C-f]=this[C]>>m;m>0&&(l[this.t-f-1]|=(this.s&w)<<y),l.t=this.t-f,l.clamp()}function _e(s,l){for(var f=0,m=0,y=Math.min(s.t,this.t);f<y;)m+=this[f]-s[f],l[f++]=m&this.DM,m>>=this.DB;if(s.t<this.t){for(m-=s.s;f<this.t;)m+=this[f],l[f++]=m&this.DM,m>>=this.DB;m+=this.s}else{for(m+=this.s;f<s.t;)m-=s[f],l[f++]=m&this.DM,m>>=this.DB;m-=s.s}l.s=m<0?-1:0,m<-1?l[f++]=this.DV+m:m>0&&(l[f++]=m),l.t=f,l.clamp()}function xe(s,l){var f=this.abs(),m=s.abs(),y=f.t;for(l.t=y+m.t;--y>=0;)l[y]=0;for(y=0;y<m.t;++y)l[y+f.t]=f.am(0,m[y],l,y,0,f.t);l.s=0,l.clamp(),this.s!=s.s&&u.ZERO.subTo(l,l)}function be(s){for(var l=this.abs(),f=s.t=2*l.t;--f>=0;)s[f]=0;for(f=0;f<l.t-1;++f){var m=l.am(f,l[f],s,2*f,0,1);(s[f+l.t]+=l.am(f+1,2*l[f],s,2*f+1,m,l.t-f-1))>=l.DV&&(s[f+l.t]-=l.DV,s[f+l.t+1]=1)}s.t>0&&(s[s.t-1]+=l.am(f,l[f],s,2*f,0,1)),s.s=0,s.clamp()}function Se(s,l,f){var m=s.abs();if(!(m.t<=0)){var y=this.abs();if(y.t<m.t){l?.fromInt(0),f!=null&&this.copyTo(f);return}f==null&&(f=h());var w=h(),C=this.s,z=s.s,k=this.DB-q(m[m.t-1]);k>0?(m.lShiftTo(k,w),y.lShiftTo(k,f)):(m.copyTo(w),y.copyTo(f));var Q=w.t,oe=w[Q-1];if(oe!=0){var ie=oe*(1<<this.F1)+(Q>1?w[Q-2]>>this.F2:0),ce=this.FV/ie,ye=(1<<this.F1)/ie,Ce=1<<this.F2,Ie=f.t,Ze=Ie-Q,Mt=l??h();for(w.dlShiftTo(Ze,Mt),f.compareTo(Mt)>=0&&(f[f.t++]=1,f.subTo(Mt,f)),u.ONE.dlShiftTo(Q,Mt),Mt.subTo(w,w);w.t<Q;)w[w.t++]=0;for(;--Ze>=0;){var jt=f[--Ie]==oe?this.DM:Math.floor(f[Ie]*ce+(f[Ie-1]+Ce)*ye);if((f[Ie]+=w.am(0,jt,f,Ze,0,Q))<jt)for(w.dlShiftTo(Ze,Mt),f.subTo(Mt,f);f[Ie]<--jt;)f.subTo(Mt,f)}l!=null&&(f.drShiftTo(Q,l),C!=z&&u.ZERO.subTo(l,l)),f.t=Q,f.clamp(),k>0&&f.rShiftTo(k,f),C<0&&u.ZERO.subTo(f,f)}}}function Ne(s){var l=h();return this.abs().divRemTo(s,null,l),this.s<0&&l.compareTo(u.ZERO)>0&&s.subTo(l,l),l}function Ve(s){this.m=s}function He(s){return s.s<0||s.compareTo(this.m)>=0?s.mod(this.m):s}function Tt(s){return s}function rn(s){s.divRemTo(this.m,null,s)}function Pt(s,l,f){s.multiplyTo(l,f),this.reduce(f)}function Ot(s,l){s.squareTo(l),this.reduce(l)}Ve.prototype.convert=He,Ve.prototype.revert=Tt,Ve.prototype.reduce=rn,Ve.prototype.mulTo=Pt,Ve.prototype.sqrTo=Ot;function Rt(){if(this.t<1)return 0;var s=this[0];if((s&1)==0)return 0;var l=s&3;return l=l*(2-(s&15)*l)&15,l=l*(2-(s&255)*l)&255,l=l*(2-((s&65535)*l&65535))&65535,l=l*(2-s*l%this.DV)%this.DV,l>0?this.DV-l:-l}function mt(s){this.m=s,this.mp=s.invDigit(),this.mpl=this.mp&32767,this.mph=this.mp>>15,this.um=(1<<s.DB-15)-1,this.mt2=2*s.t}function Gt(s){var l=h();return s.abs().dlShiftTo(this.m.t,l),l.divRemTo(this.m,null,l),s.s<0&&l.compareTo(u.ZERO)>0&&this.m.subTo(l,l),l}function Dn(s){var l=h();return s.copyTo(l),this.reduce(l),l}function Bn(s){for(;s.t<=this.mt2;)s[s.t++]=0;for(var l=0;l<this.m.t;++l){var f=s[l]&32767,m=f*this.mpl+((f*this.mph+(s[l]>>15)*this.mpl&this.um)<<15)&s.DM;for(f=l+this.m.t,s[f]+=this.m.am(0,m,s,l,0,this.m.t);s[f]>=s.DV;)s[f]-=s.DV,s[++f]++}s.clamp(),s.drShiftTo(this.m.t,s),s.compareTo(this.m)>=0&&s.subTo(this.m,s)}function Pl(s,l){s.squareTo(l),this.reduce(l)}function ro(s,l,f){s.multiplyTo(l,f),this.reduce(f)}mt.prototype.convert=Gt,mt.prototype.revert=Dn,mt.prototype.reduce=Bn,mt.prototype.mulTo=ro,mt.prototype.sqrTo=Pl;function Cl(){return(this.t>0?this[0]&1:this.s)==0}function vt(s,l){if(s>4294967295||s<1)return u.ONE;var f=h(),m=h(),y=l.convert(this),w=q(s)-1;for(y.copyTo(f);--w>=0;)if(l.sqrTo(f,m),(s&1<<w)>0)l.mulTo(m,y,f);else{var C=f;f=m,m=C}return l.revert(f)}function Il(s,l){var f;return s<256||l.isEven()?f=new Ve(l):f=new mt(l),this.exp(s,f)}u.prototype.copyTo=P,u.prototype.fromInt=I,u.prototype.fromString=D,u.prototype.clamp=N,u.prototype.dlShiftTo=$,u.prototype.drShiftTo=H,u.prototype.lShiftTo=ae,u.prototype.rShiftTo=de,u.prototype.subTo=_e,u.prototype.multiplyTo=xe,u.prototype.squareTo=be,u.prototype.divRemTo=Se,u.prototype.invDigit=Rt,u.prototype.isEven=Cl,u.prototype.exp=vt,u.prototype.toString=U,u.prototype.negate=G,u.prototype.abs=Z,u.prototype.compareTo=V,u.prototype.bitLength=te,u.prototype.mod=Ne,u.prototype.modPowInt=Il,u.ZERO=R(0),u.ONE=R(1);function On(){var s=h();return this.copyTo(s),s}function Fl(){if(this.s<0){if(this.t==1)return this[0]-this.DV;if(this.t==0)return-1}else{if(this.t==1)return this[0];if(this.t==0)return 0}return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function so(){return this.t==0?this.s:this[0]<<24>>24}function Rl(){return this.t==0?this.s:this[0]<<16>>16}function Ll(s){return Math.floor(Math.LN2*this.DB/Math.log(s))}function Nl(){return this.s<0?-1:this.t<=0||this.t==1&&this[0]<=0?0:1}function Wi(s){if(s==null&&(s=10),this.signum()==0||s<2||s>36)return"0";var l=this.chunkSize(s),f=Math.pow(s,l),m=R(f),y=h(),w=h(),C="";for(this.divRemTo(m,y,w);y.signum()>0;)C=(f+w.intValue()).toString(s).substr(1)+C,y.divRemTo(m,y,w);return w.intValue().toString(s)+C}function Kr(s,l){this.fromInt(0),l==null&&(l=10);for(var f=this.chunkSize(l),m=Math.pow(l,f),y=!1,w=0,C=0,z=0;z<s.length;++z){var k=A(s,z);if(k<0){s.charAt(z)=="-"&&this.signum()==0&&(y=!0);continue}C=l*C+k,++w>=f&&(this.dMultiply(m),this.dAddOffset(C,0),w=0,C=0)}w>0&&(this.dMultiply(Math.pow(l,w)),this.dAddOffset(C,0)),y&&u.ZERO.subTo(this,this)}function di(s,l,f){if(typeof l=="number")if(s<2)this.fromInt(1);else for(this.fromNumber(s,f),this.testBit(s-1)||this.bitwiseTo(u.ONE.shiftLeft(s-1),it,this),this.isEven()&&this.dAddOffset(1,0);!this.isProbablePrime(l);)this.dAddOffset(2,0),this.bitLength()>s&&this.subTo(u.ONE.shiftLeft(s-1),this);else{var m=new Array,y=s&7;m.length=(s>>3)+1,l.nextBytes(m),y>0?m[0]&=(1<<y)-1:m[0]=0,this.fromString(m,256)}}function Gn(){var s=this.t,l=new Array;l[0]=this.s;var f=this.DB-s*this.DB%8,m,y=0;if(s-- >0)for(f<this.DB&&(m=this[s]>>f)!=(this.s&this.DM)>>f&&(l[y++]=m|this.s<<this.DB-f);s>=0;)f<8?(m=(this[s]&(1<<f)-1)<<8-f,m|=this[--s]>>(f+=this.DB-8)):(m=this[s]>>(f-=8)&255,f<=0&&(f+=this.DB,--s)),(m&128)!=0&&(m|=-256),y==0&&(this.s&128)!=(m&128)&&++y,(y>0||m!=this.s)&&(l[y++]=m);return l}function pn(s){return this.compareTo(s)==0}function Yi(s){return this.compareTo(s)<0?this:s}function Dl(s){return this.compareTo(s)>0?this:s}function Zi(s,l,f){var m,y,w=Math.min(s.t,this.t);for(m=0;m<w;++m)f[m]=l(this[m],s[m]);if(s.t<this.t){for(y=s.s&this.DM,m=w;m<this.t;++m)f[m]=l(this[m],y);f.t=this.t}else{for(y=this.s&this.DM,m=w;m<s.t;++m)f[m]=l(y,s[m]);f.t=s.t}f.s=l(this.s,s.s),f.clamp()}function un(s,l){return s&l}function Bl(s){var l=h();return this.bitwiseTo(s,un,l),l}function it(s,l){return s|l}function pi(s){var l=h();return this.bitwiseTo(s,it,l),l}function De(s,l){return s^l}function Ol(s){var l=h();return this.bitwiseTo(s,De,l),l}function gt(s,l){return s&~l}function oo(s){var l=h();return this.bitwiseTo(s,gt,l),l}function Gl(){for(var s=h(),l=0;l<this.t;++l)s[l]=this.DM&~this[l];return s.t=this.t,s.s=~this.s,s}function zl(s){var l=h();return s<0?this.rShiftTo(-s,l):this.lShiftTo(s,l),l}function Ul(s){var l=h();return s<0?this.lShiftTo(-s,l):this.rShiftTo(s,l),l}function Qr(s){if(s==0)return-1;var l=0;return(s&65535)==0&&(s>>=16,l+=16),(s&255)==0&&(s>>=8,l+=8),(s&15)==0&&(s>>=4,l+=4),(s&3)==0&&(s>>=2,l+=2),(s&1)==0&&++l,l}function es(){for(var s=0;s<this.t;++s)if(this[s]!=0)return s*this.DB+Qr(this[s]);return this.s<0?this.t*this.DB:-1}function ao(s){for(var l=0;s!=0;)s&=s-1,++l;return l}function kl(){for(var s=0,l=this.s&this.DM,f=0;f<this.t;++f)s+=ao(this[f]^l);return s}function lo(s){var l=Math.floor(s/this.DB);return l>=this.t?this.s!=0:(this[l]&1<<s%this.DB)!=0}function mi(s,l){var f=u.ONE.shiftLeft(s);return this.bitwiseTo(f,l,f),f}function qi(s){return this.changeBit(s,it)}function Xl(s){return this.changeBit(s,gt)}function co(s){return this.changeBit(s,De)}function Vl(s,l){for(var f=0,m=0,y=Math.min(s.t,this.t);f<y;)m+=this[f]+s[f],l[f++]=m&this.DM,m>>=this.DB;if(s.t<this.t){for(m+=s.s;f<this.t;)m+=this[f],l[f++]=m&this.DM,m>>=this.DB;m+=this.s}else{for(m+=this.s;f<s.t;)m+=s[f],l[f++]=m&this.DM,m>>=this.DB;m+=s.s}l.s=m<0?-1:0,m>0?l[f++]=m:m<-1&&(l[f++]=this.DV+m),l.t=f,l.clamp()}function Ji(s){var l=h();return this.addTo(s,l),l}function ji(s){var l=h();return this.subTo(s,l),l}function uo(s){var l=h();return this.multiplyTo(s,l),l}function fo(){var s=h();return this.squareTo(s),s}function _i(s){var l=h();return this.divRemTo(s,l,null),l}function Hl(s){var l=h();return this.divRemTo(s,null,l),l}function Wl(s){var l=h(),f=h();return this.divRemTo(s,l,f),new Array(l,f)}function Yl(s){this[this.t]=this.am(0,s-1,this,0,0,this.t),++this.t,this.clamp()}function Zl(s,l){if(s!=0){for(;this.t<=l;)this[this.t++]=0;for(this[l]+=s;this[l]>=this.DV;)this[l]-=this.DV,++l>=this.t&&(this[this.t++]=0),++this[l]}}function mn(){}function $i(s){return s}function ql(s,l,f){s.multiplyTo(l,f)}function Jl(s,l){s.squareTo(l)}mn.prototype.convert=$i,mn.prototype.revert=$i,mn.prototype.mulTo=ql,mn.prototype.sqrTo=Jl;function jl(s){return this.exp(s,new mn)}function ho(s,l,f){var m=Math.min(this.t+s.t,l);for(f.s=0,f.t=m;m>0;)f[--m]=0;var y;for(y=f.t-this.t;m<y;++m)f[m+this.t]=this.am(0,s[m],f,m,0,this.t);for(y=Math.min(s.t,l);m<y;++m)this.am(0,s[m],f,m,0,l-m);f.clamp()}function $l(s,l,f){--l;var m=f.t=this.t+s.t-l;for(f.s=0;--m>=0;)f[m]=0;for(m=Math.max(l-this.t,0);m<s.t;++m)f[this.t+m-l]=this.am(l-m,s[m],f,0,0,this.t+m-l);f.clamp(),f.drShiftTo(1,f)}function zn(s){this.r2=h(),this.q3=h(),u.ONE.dlShiftTo(2*s.t,this.r2),this.mu=this.r2.divide(s),this.m=s}function Kl(s){if(s.s<0||s.t>2*this.m.t)return s.mod(this.m);if(s.compareTo(this.m)<0)return s;var l=h();return s.copyTo(l),this.reduce(l),l}function Ki(s){return s}function Ql(s){for(s.drShiftTo(this.m.t-1,this.r2),s.t>this.m.t+1&&(s.t=this.m.t+1,s.clamp()),this.mu.multiplyUpperTo(this.r2,this.m.t+1,this.q3),this.m.multiplyLowerTo(this.q3,this.m.t+1,this.r2);s.compareTo(this.r2)<0;)s.dAddOffset(1,this.m.t+1);for(s.subTo(this.r2,s);s.compareTo(this.m)>=0;)s.subTo(this.m,s)}function ec(s,l){s.squareTo(l),this.reduce(l)}function Qi(s,l,f){s.multiplyTo(l,f),this.reduce(f)}zn.prototype.convert=Kl,zn.prototype.revert=Ki,zn.prototype.reduce=Ql,zn.prototype.mulTo=Qi,zn.prototype.sqrTo=ec;function po(s,l){var f=s.bitLength(),m,y=R(1),w;if(f<=0)return y;f<18?m=1:f<48?m=3:f<144?m=4:f<768?m=5:m=6,f<8?w=new Ve(l):l.isEven()?w=new zn(l):w=new mt(l);var C=new Array,z=3,k=m-1,Q=(1<<m)-1;if(C[1]=w.convert(this),m>1){var oe=h();for(w.sqrTo(C[1],oe);z<=Q;)C[z]=h(),w.mulTo(oe,C[z-2],C[z]),z+=2}var ie=s.t-1,ce,ye=!0,Ce=h(),Ie;for(f=q(s[ie])-1;ie>=0;){for(f>=k?ce=s[ie]>>f-k&Q:(ce=(s[ie]&(1<<f+1)-1)<<k-f,ie>0&&(ce|=s[ie-1]>>this.DB+f-k)),z=m;(ce&1)==0;)ce>>=1,--z;if((f-=z)<0&&(f+=this.DB,--ie),ye)C[ce].copyTo(y),ye=!1;else{for(;z>1;)w.sqrTo(y,Ce),w.sqrTo(Ce,y),z-=2;z>0?w.sqrTo(y,Ce):(Ie=y,y=Ce,Ce=Ie),w.mulTo(Ce,C[ce],y)}for(;ie>=0&&(s[ie]&1<<f)==0;)w.sqrTo(y,Ce),Ie=y,y=Ce,Ce=Ie,--f<0&&(f=this.DB-1,--ie)}return w.revert(y)}function er(s){var l=this.s<0?this.negate():this.clone(),f=s.s<0?s.negate():s.clone();if(l.compareTo(f)<0){var m=l;l=f,f=m}var y=l.getLowestSetBit(),w=f.getLowestSetBit();if(w<0)return l;for(y<w&&(w=y),w>0&&(l.rShiftTo(w,l),f.rShiftTo(w,f));l.signum()>0;)(y=l.getLowestSetBit())>0&&l.rShiftTo(y,l),(y=f.getLowestSetBit())>0&&f.rShiftTo(y,f),l.compareTo(f)>=0?(l.subTo(f,l),l.rShiftTo(1,l)):(f.subTo(l,f),f.rShiftTo(1,f));return w>0&&f.lShiftTo(w,f),f}function tc(s){if(s<=0)return 0;var l=this.DV%s,f=this.s<0?s-1:0;if(this.t>0)if(l==0)f=this[0]%s;else for(var m=this.t-1;m>=0;--m)f=(l*f+this[m])%s;return f}function nc(s){var l=s.isEven();if(this.isEven()&&l||s.signum()==0)return u.ZERO;for(var f=s.clone(),m=this.clone(),y=R(1),w=R(0),C=R(0),z=R(1);f.signum()!=0;){for(;f.isEven();)f.rShiftTo(1,f),l?((!y.isEven()||!w.isEven())&&(y.addTo(this,y),w.subTo(s,w)),y.rShiftTo(1,y)):w.isEven()||w.subTo(s,w),w.rShiftTo(1,w);for(;m.isEven();)m.rShiftTo(1,m),l?((!C.isEven()||!z.isEven())&&(C.addTo(this,C),z.subTo(s,z)),C.rShiftTo(1,C)):z.isEven()||z.subTo(s,z),z.rShiftTo(1,z);f.compareTo(m)>=0?(f.subTo(m,f),l&&y.subTo(C,y),w.subTo(z,w)):(m.subTo(f,m),l&&C.subTo(y,C),z.subTo(w,z))}if(m.compareTo(u.ONE)!=0)return u.ZERO;if(z.compareTo(s)>=0)return z.subtract(s);if(z.signum()<0)z.addTo(s,z);else return z;return z.signum()<0?z.add(s):z}var je=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,317,331,337,347,349,353,359,367,373,379,383,389,397,401,409,419,421,431,433,439,443,449,457,461,463,467,479,487,491,499,503,509,521,523,541,547,557,563,569,571,577,587,593,599,601,607,613,617,619,631,641,643,647,653,659,661,673,677,683,691,701,709,719,727,733,739,743,751,757,761,769,773,787,797,809,811,821,823,827,829,839,853,857,859,863,877,881,883,887,907,911,919,929,937,941,947,953,967,971,977,983,991,997],ic=(1<<26)/je[je.length-1];function mo(s){var l,f=this.abs();if(f.t==1&&f[0]<=je[je.length-1]){for(l=0;l<je.length;++l)if(f[0]==je[l])return!0;return!1}if(f.isEven())return!1;for(l=1;l<je.length;){for(var m=je[l],y=l+1;y<je.length&&m<ic;)m*=je[y++];for(m=f.modInt(m);l<y;)if(m%je[l++]==0)return!1}return f.millerRabin(s)}function tr(s){var l=this.subtract(u.ONE),f=l.getLowestSetBit();if(f<=0)return!1;var m=l.shiftRight(f);s=s+1>>1,s>je.length&&(s=je.length);for(var y=h(),w=0;w<s;++w){y.fromInt(je[Math.floor(Math.random()*je.length)]);var C=y.modPow(m,this);if(C.compareTo(u.ONE)!=0&&C.compareTo(l)!=0){for(var z=1;z++<f&&C.compareTo(l)!=0;)if(C=C.modPowInt(2,this),C.compareTo(u.ONE)==0)return!1;if(C.compareTo(l)!=0)return!1}}return!0}u.prototype.chunkSize=Ll,u.prototype.toRadix=Wi,u.prototype.fromRadix=Kr,u.prototype.fromNumber=di,u.prototype.bitwiseTo=Zi,u.prototype.changeBit=mi,u.prototype.addTo=Vl,u.prototype.dMultiply=Yl,u.prototype.dAddOffset=Zl,u.prototype.multiplyLowerTo=ho,u.prototype.multiplyUpperTo=$l,u.prototype.modInt=tc,u.prototype.millerRabin=tr,u.prototype.clone=On,u.prototype.intValue=Fl,u.prototype.byteValue=so,u.prototype.shortValue=Rl,u.prototype.signum=Nl,u.prototype.toByteArray=Gn,u.prototype.equals=pn,u.prototype.min=Yi,u.prototype.max=Dl,u.prototype.and=Bl,u.prototype.or=pi,u.prototype.xor=Ol,u.prototype.andNot=oo,u.prototype.not=Gl,u.prototype.shiftLeft=zl,u.prototype.shiftRight=Ul,u.prototype.getLowestSetBit=es,u.prototype.bitCount=kl,u.prototype.testBit=lo,u.prototype.setBit=qi,u.prototype.clearBit=Xl,u.prototype.flipBit=co,u.prototype.add=Ji,u.prototype.subtract=ji,u.prototype.multiply=uo,u.prototype.divide=_i,u.prototype.remainder=Hl,u.prototype.divideAndRemainder=Wl,u.prototype.modPow=po,u.prototype.modInverse=nc,u.prototype.pow=jl,u.prototype.gcd=er,u.prototype.isProbablePrime=mo,u.prototype.square=fo;var Pe=u;Pe.prototype.IsNegative=function(){return this.compareTo(Pe.ZERO)==-1},Pe.op_Equality=function(s,l){return s.compareTo(l)==0},Pe.op_Inequality=function(s,l){return s.compareTo(l)!=0},Pe.op_GreaterThan=function(s,l){return s.compareTo(l)>0},Pe.op_LessThan=function(s,l){return s.compareTo(l)<0},Pe.op_Addition=function(s,l){return new Pe(s,void 0,void 0).add(new Pe(l,void 0,void 0))},Pe.op_Subtraction=function(s,l){return new Pe(s,void 0,void 0).subtract(new Pe(l,void 0,void 0))},Pe.Int128Mul=function(s,l){return new Pe(s,void 0,void 0).multiply(new Pe(l,void 0,void 0))},Pe.op_Division=function(s,l){return s.divide(l)},Pe.prototype.ToDouble=function(){return parseFloat(this.toString())};var nr=function(s,l){var f;if(typeof Object.getOwnPropertyNames>"u"){for(f in l.prototype)(typeof s.prototype[f]>"u"||s.prototype[f]===Object.prototype[f])&&(s.prototype[f]=l.prototype[f]);for(f in l)typeof s[f]>"u"&&(s[f]=l[f]);s.$baseCtor=l}else{for(var m=Object.getOwnPropertyNames(l.prototype),y=0;y<m.length;y++)typeof Object.getOwnPropertyDescriptor(s.prototype,m[y])>"u"&&Object.defineProperty(s.prototype,m[y],Object.getOwnPropertyDescriptor(l.prototype,m[y]));for(f in l)typeof s[f]>"u"&&(s[f]=l[f]);s.$baseCtor=l}};n.Path=function(){return[]},n.Path.prototype.push=Array.prototype.push,n.Paths=function(){return[]},n.Paths.prototype.push=Array.prototype.push,n.DoublePoint=function(){var s=arguments;this.X=0,this.Y=0,s.length===1?(this.X=s[0].X,this.Y=s[0].Y):s.length===2&&(this.X=s[0],this.Y=s[1])},n.DoublePoint0=function(){this.X=0,this.Y=0},n.DoublePoint0.prototype=n.DoublePoint.prototype,n.DoublePoint1=function(s){this.X=s.X,this.Y=s.Y},n.DoublePoint1.prototype=n.DoublePoint.prototype,n.DoublePoint2=function(s,l){this.X=s,this.Y=l},n.DoublePoint2.prototype=n.DoublePoint.prototype,n.PolyNode=function(){this.m_Parent=null,this.m_polygon=new n.Path,this.m_Index=0,this.m_jointype=0,this.m_endtype=0,this.m_Childs=[],this.IsOpen=!1},n.PolyNode.prototype.IsHoleNode=function(){for(var s=!0,l=this.m_Parent;l!==null;)s=!s,l=l.m_Parent;return s},n.PolyNode.prototype.ChildCount=function(){return this.m_Childs.length},n.PolyNode.prototype.Contour=function(){return this.m_polygon},n.PolyNode.prototype.AddChild=function(s){var l=this.m_Childs.length;this.m_Childs.push(s),s.m_Parent=this,s.m_Index=l},n.PolyNode.prototype.GetNext=function(){return this.m_Childs.length>0?this.m_Childs[0]:this.GetNextSiblingUp()},n.PolyNode.prototype.GetNextSiblingUp=function(){return this.m_Parent===null?null:this.m_Index===this.m_Parent.m_Childs.length-1?this.m_Parent.GetNextSiblingUp():this.m_Parent.m_Childs[this.m_Index+1]},n.PolyNode.prototype.Childs=function(){return this.m_Childs},n.PolyNode.prototype.Parent=function(){return this.m_Parent},n.PolyNode.prototype.IsHole=function(){return this.IsHoleNode()},n.PolyTree=function(){this.m_AllPolys=[],n.PolyNode.call(this)},n.PolyTree.prototype.Clear=function(){for(var s=0,l=this.m_AllPolys.length;s<l;s++)this.m_AllPolys[s]=null;this.m_AllPolys.length=0,this.m_Childs.length=0},n.PolyTree.prototype.GetFirst=function(){return this.m_Childs.length>0?this.m_Childs[0]:null},n.PolyTree.prototype.Total=function(){var s=this.m_AllPolys.length;return s>0&&this.m_Childs[0]!==this.m_AllPolys[0]&&s--,s},nr(n.PolyTree,n.PolyNode),n.Math_Abs_Int64=n.Math_Abs_Int32=n.Math_Abs_Double=function(s){return Math.abs(s)},n.Math_Max_Int32_Int32=function(s,l){return Math.max(s,l)},r.msie||r.opera||r.safari?n.Cast_Int32=function(s){return s|0}:n.Cast_Int32=function(s){return~~s},typeof Number.toInteger>"u"&&(Number.toInteger=null),r.chrome?n.Cast_Int64=function(s){return s<-2147483648||s>2147483647?s<0?Math.ceil(s):Math.floor(s):~~s}:r.firefox&&typeof Number.toInteger=="function"?n.Cast_Int64=function(s){return Number.toInteger(s)}:r.msie7||r.msie8?n.Cast_Int64=function(s){return parseInt(s,10)}:r.msie?n.Cast_Int64=function(s){return s<-2147483648||s>2147483647?s<0?Math.ceil(s):Math.floor(s):s|0}:n.Cast_Int64=function(s){return s<0?Math.ceil(s):Math.floor(s)},n.Clear=function(s){s.length=0},n.PI=3.141592653589793,n.PI2=2*3.141592653589793,n.IntPoint=function(){var s=arguments,l=s.length;if(this.X=0,this.Y=0,n.use_xyz)if(this.Z=0,l===3)this.X=s[0],this.Y=s[1],this.Z=s[2];else if(l===2)this.X=s[0],this.Y=s[1],this.Z=0;else if(l===1)if(s[0]instanceof n.DoublePoint){var f=s[0];this.X=n.Clipper.Round(f.X),this.Y=n.Clipper.Round(f.Y),this.Z=0}else{var m=s[0];typeof m.Z>"u"&&(m.Z=0),this.X=m.X,this.Y=m.Y,this.Z=m.Z}else this.X=0,this.Y=0,this.Z=0;else if(l===2)this.X=s[0],this.Y=s[1];else if(l===1)if(s[0]instanceof n.DoublePoint){var f=s[0];this.X=n.Clipper.Round(f.X),this.Y=n.Clipper.Round(f.Y)}else{var m=s[0];this.X=m.X,this.Y=m.Y}else this.X=0,this.Y=0},n.IntPoint.op_Equality=function(s,l){return s.X===l.X&&s.Y===l.Y},n.IntPoint.op_Inequality=function(s,l){return s.X!==l.X||s.Y!==l.Y},n.IntPoint0=function(){this.X=0,this.Y=0,n.use_xyz&&(this.Z=0)},n.IntPoint0.prototype=n.IntPoint.prototype,n.IntPoint1=function(s){this.X=s.X,this.Y=s.Y,n.use_xyz&&(typeof s.Z>"u"?this.Z=0:this.Z=s.Z)},n.IntPoint1.prototype=n.IntPoint.prototype,n.IntPoint1dp=function(s){this.X=n.Clipper.Round(s.X),this.Y=n.Clipper.Round(s.Y),n.use_xyz&&(this.Z=0)},n.IntPoint1dp.prototype=n.IntPoint.prototype,n.IntPoint2=function(s,l,f){this.X=s,this.Y=l,n.use_xyz&&(typeof f>"u"?this.Z=0:this.Z=f)},n.IntPoint2.prototype=n.IntPoint.prototype,n.IntRect=function(){var s=arguments,l=s.length;if(l===4)this.left=s[0],this.top=s[1],this.right=s[2],this.bottom=s[3];else if(l===1){var f=s[0];this.left=f.left,this.top=f.top,this.right=f.right,this.bottom=f.bottom}else this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0=function(){this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0.prototype=n.IntRect.prototype,n.IntRect1=function(s){this.left=s.left,this.top=s.top,this.right=s.right,this.bottom=s.bottom},n.IntRect1.prototype=n.IntRect.prototype,n.IntRect4=function(s,l,f,m){this.left=s,this.top=l,this.right=f,this.bottom=m},n.IntRect4.prototype=n.IntRect.prototype,n.ClipType={ctIntersection:0,ctUnion:1,ctDifference:2,ctXor:3},n.PolyType={ptSubject:0,ptClip:1},n.PolyFillType={pftEvenOdd:0,pftNonZero:1,pftPositive:2,pftNegative:3},n.JoinType={jtSquare:0,jtRound:1,jtMiter:2},n.EndType={etOpenSquare:0,etOpenRound:1,etOpenButt:2,etClosedLine:3,etClosedPolygon:4},n.EdgeSide={esLeft:0,esRight:1},n.Direction={dRightToLeft:0,dLeftToRight:1},n.TEdge=function(){this.Bot=new n.IntPoint0,this.Curr=new n.IntPoint0,this.Top=new n.IntPoint0,this.Delta=new n.IntPoint0,this.Dx=0,this.PolyTyp=n.PolyType.ptSubject,this.Side=n.EdgeSide.esLeft,this.WindDelta=0,this.WindCnt=0,this.WindCnt2=0,this.OutIdx=0,this.Next=null,this.Prev=null,this.NextInLML=null,this.NextInAEL=null,this.PrevInAEL=null,this.NextInSEL=null,this.PrevInSEL=null},n.IntersectNode=function(){this.Edge1=null,this.Edge2=null,this.Pt=new n.IntPoint0},n.MyIntersectNodeSort=function(){},n.MyIntersectNodeSort.Compare=function(s,l){var f=l.Pt.Y-s.Pt.Y;return f>0?1:f<0?-1:0},n.LocalMinima=function(){this.Y=0,this.LeftBound=null,this.RightBound=null,this.Next=null},n.Scanbeam=function(){this.Y=0,this.Next=null},n.Maxima=function(){this.X=0,this.Next=null,this.Prev=null},n.OutRec=function(){this.Idx=0,this.IsHole=!1,this.IsOpen=!1,this.FirstLeft=null,this.Pts=null,this.BottomPt=null,this.PolyNode=null},n.OutPt=function(){this.Idx=0,this.Pt=new n.IntPoint0,this.Next=null,this.Prev=null},n.Join=function(){this.OutPt1=null,this.OutPt2=null,this.OffPt=new n.IntPoint0},n.ClipperBase=function(){this.m_MinimaList=null,this.m_CurrentLM=null,this.m_edges=new Array,this.m_UseFullRange=!1,this.m_HasOpenPaths=!1,this.PreserveCollinear=!1,this.m_Scanbeam=null,this.m_PolyOuts=null,this.m_ActiveEdges=null},n.ClipperBase.horizontal=-9007199254740992,n.ClipperBase.Skip=-2,n.ClipperBase.Unassigned=-1,n.ClipperBase.tolerance=1e-20,n.ClipperBase.loRange=47453132,n.ClipperBase.hiRange=0xfffffffffffff,n.ClipperBase.near_zero=function(s){return s>-n.ClipperBase.tolerance&&s<n.ClipperBase.tolerance},n.ClipperBase.IsHorizontal=function(s){return s.Delta.Y===0},n.ClipperBase.prototype.PointIsVertex=function(s,l){var f=l;do{if(n.IntPoint.op_Equality(f.Pt,s))return!0;f=f.Next}while(f!==l);return!1},n.ClipperBase.prototype.PointOnLineSegment=function(s,l,f,m){return m?s.X===l.X&&s.Y===l.Y||s.X===f.X&&s.Y===f.Y||s.X>l.X==s.X<f.X&&s.Y>l.Y==s.Y<f.Y&&Pe.op_Equality(Pe.Int128Mul(s.X-l.X,f.Y-l.Y),Pe.Int128Mul(f.X-l.X,s.Y-l.Y)):s.X===l.X&&s.Y===l.Y||s.X===f.X&&s.Y===f.Y||s.X>l.X==s.X<f.X&&s.Y>l.Y==s.Y<f.Y&&(s.X-l.X)*(f.Y-l.Y)===(f.X-l.X)*(s.Y-l.Y)},n.ClipperBase.prototype.PointOnPolygon=function(s,l,f){for(var m=l;;){if(this.PointOnLineSegment(s,m.Pt,m.Next.Pt,f))return!0;if(m=m.Next,m===l)break}return!1},n.ClipperBase.prototype.SlopesEqual=n.ClipperBase.SlopesEqual=function(){var s=arguments,l=s.length,f,m,y,w,C,z,k;return l===3?(f=s[0],m=s[1],k=s[2],k?Pe.op_Equality(Pe.Int128Mul(f.Delta.Y,m.Delta.X),Pe.Int128Mul(f.Delta.X,m.Delta.Y)):n.Cast_Int64(f.Delta.Y*m.Delta.X)===n.Cast_Int64(f.Delta.X*m.Delta.Y)):l===4?(y=s[0],w=s[1],C=s[2],k=s[3],k?Pe.op_Equality(Pe.Int128Mul(y.Y-w.Y,w.X-C.X),Pe.Int128Mul(y.X-w.X,w.Y-C.Y)):n.Cast_Int64((y.Y-w.Y)*(w.X-C.X))-n.Cast_Int64((y.X-w.X)*(w.Y-C.Y))===0):(y=s[0],w=s[1],C=s[2],z=s[3],k=s[4],k?Pe.op_Equality(Pe.Int128Mul(y.Y-w.Y,C.X-z.X),Pe.Int128Mul(y.X-w.X,C.Y-z.Y)):n.Cast_Int64((y.Y-w.Y)*(C.X-z.X))-n.Cast_Int64((y.X-w.X)*(C.Y-z.Y))===0)},n.ClipperBase.SlopesEqual3=function(s,l,f){return f?Pe.op_Equality(Pe.Int128Mul(s.Delta.Y,l.Delta.X),Pe.Int128Mul(s.Delta.X,l.Delta.Y)):n.Cast_Int64(s.Delta.Y*l.Delta.X)===n.Cast_Int64(s.Delta.X*l.Delta.Y)},n.ClipperBase.SlopesEqual4=function(s,l,f,m){return m?Pe.op_Equality(Pe.Int128Mul(s.Y-l.Y,l.X-f.X),Pe.Int128Mul(s.X-l.X,l.Y-f.Y)):n.Cast_Int64((s.Y-l.Y)*(l.X-f.X))-n.Cast_Int64((s.X-l.X)*(l.Y-f.Y))===0},n.ClipperBase.SlopesEqual5=function(s,l,f,m,y){return y?Pe.op_Equality(Pe.Int128Mul(s.Y-l.Y,f.X-m.X),Pe.Int128Mul(s.X-l.X,f.Y-m.Y)):n.Cast_Int64((s.Y-l.Y)*(f.X-m.X))-n.Cast_Int64((s.X-l.X)*(f.Y-m.Y))===0},n.ClipperBase.prototype.Clear=function(){this.DisposeLocalMinimaList();for(var s=0,l=this.m_edges.length;s<l;++s){for(var f=0,m=this.m_edges[s].length;f<m;++f)this.m_edges[s][f]=null;n.Clear(this.m_edges[s])}n.Clear(this.m_edges),this.m_UseFullRange=!1,this.m_HasOpenPaths=!1},n.ClipperBase.prototype.DisposeLocalMinimaList=function(){for(;this.m_MinimaList!==null;){var s=this.m_MinimaList.Next;this.m_MinimaList=null,this.m_MinimaList=s}this.m_CurrentLM=null},n.ClipperBase.prototype.RangeTest=function(s,l){l.Value?(s.X>n.ClipperBase.hiRange||s.Y>n.ClipperBase.hiRange||-s.X>n.ClipperBase.hiRange||-s.Y>n.ClipperBase.hiRange)&&n.Error("Coordinate outside allowed range in RangeTest()."):(s.X>n.ClipperBase.loRange||s.Y>n.ClipperBase.loRange||-s.X>n.ClipperBase.loRange||-s.Y>n.ClipperBase.loRange)&&(l.Value=!0,this.RangeTest(s,l))},n.ClipperBase.prototype.InitEdge=function(s,l,f,m){s.Next=l,s.Prev=f,s.Curr.X=m.X,s.Curr.Y=m.Y,n.use_xyz&&(s.Curr.Z=m.Z),s.OutIdx=-1},n.ClipperBase.prototype.InitEdge2=function(s,l){s.Curr.Y>=s.Next.Curr.Y?(s.Bot.X=s.Curr.X,s.Bot.Y=s.Curr.Y,n.use_xyz&&(s.Bot.Z=s.Curr.Z),s.Top.X=s.Next.Curr.X,s.Top.Y=s.Next.Curr.Y,n.use_xyz&&(s.Top.Z=s.Next.Curr.Z)):(s.Top.X=s.Curr.X,s.Top.Y=s.Curr.Y,n.use_xyz&&(s.Top.Z=s.Curr.Z),s.Bot.X=s.Next.Curr.X,s.Bot.Y=s.Next.Curr.Y,n.use_xyz&&(s.Bot.Z=s.Next.Curr.Z)),this.SetDx(s),s.PolyTyp=l},n.ClipperBase.prototype.FindNextLocMin=function(s){for(var l;;){for(;n.IntPoint.op_Inequality(s.Bot,s.Prev.Bot)||n.IntPoint.op_Equality(s.Curr,s.Top);)s=s.Next;if(s.Dx!==n.ClipperBase.horizontal&&s.Prev.Dx!==n.ClipperBase.horizontal)break;for(;s.Prev.Dx===n.ClipperBase.horizontal;)s=s.Prev;for(l=s;s.Dx===n.ClipperBase.horizontal;)s=s.Next;if(s.Top.Y!==s.Prev.Bot.Y){l.Prev.Bot.X<s.Bot.X&&(s=l);break}}return s},n.ClipperBase.prototype.ProcessBound=function(s,l){var f,m=s,y;if(m.OutIdx===n.ClipperBase.Skip){if(s=m,l){for(;s.Top.Y===s.Next.Bot.Y;)s=s.Next;for(;s!==m&&s.Dx===n.ClipperBase.horizontal;)s=s.Prev}else{for(;s.Top.Y===s.Prev.Bot.Y;)s=s.Prev;for(;s!==m&&s.Dx===n.ClipperBase.horizontal;)s=s.Next}if(s===m)l?m=s.Next:m=s.Prev;else{l?s=m.Next:s=m.Prev;var w=new n.LocalMinima;w.Next=null,w.Y=s.Bot.Y,w.LeftBound=null,w.RightBound=s,s.WindDelta=0,m=this.ProcessBound(s,l),this.InsertLocalMinima(w)}return m}if(s.Dx===n.ClipperBase.horizontal&&(l?f=s.Prev:f=s.Next,f.Dx===n.ClipperBase.horizontal?f.Bot.X!==s.Bot.X&&f.Top.X!==s.Bot.X&&this.ReverseHorizontal(s):f.Bot.X!==s.Bot.X&&this.ReverseHorizontal(s)),f=s,l){for(;m.Top.Y===m.Next.Bot.Y&&m.Next.OutIdx!==n.ClipperBase.Skip;)m=m.Next;if(m.Dx===n.ClipperBase.horizontal&&m.Next.OutIdx!==n.ClipperBase.Skip){for(y=m;y.Prev.Dx===n.ClipperBase.horizontal;)y=y.Prev;y.Prev.Top.X>m.Next.Top.X&&(m=y.Prev)}for(;s!==m;)s.NextInLML=s.Next,s.Dx===n.ClipperBase.horizontal&&s!==f&&s.Bot.X!==s.Prev.Top.X&&this.ReverseHorizontal(s),s=s.Next;s.Dx===n.ClipperBase.horizontal&&s!==f&&s.Bot.X!==s.Prev.Top.X&&this.ReverseHorizontal(s),m=m.Next}else{for(;m.Top.Y===m.Prev.Bot.Y&&m.Prev.OutIdx!==n.ClipperBase.Skip;)m=m.Prev;if(m.Dx===n.ClipperBase.horizontal&&m.Prev.OutIdx!==n.ClipperBase.Skip){for(y=m;y.Next.Dx===n.ClipperBase.horizontal;)y=y.Next;(y.Next.Top.X===m.Prev.Top.X||y.Next.Top.X>m.Prev.Top.X)&&(m=y.Next)}for(;s!==m;)s.NextInLML=s.Prev,s.Dx===n.ClipperBase.horizontal&&s!==f&&s.Bot.X!==s.Next.Top.X&&this.ReverseHorizontal(s),s=s.Prev;s.Dx===n.ClipperBase.horizontal&&s!==f&&s.Bot.X!==s.Next.Top.X&&this.ReverseHorizontal(s),m=m.Prev}return m},n.ClipperBase.prototype.AddPath=function(s,l,f){n.use_lines?!f&&l===n.PolyType.ptClip&&n.Error("AddPath: Open paths must be subject."):f||n.Error("AddPath: Open paths have been disabled.");var m=s.length-1;if(f)for(;m>0&&n.IntPoint.op_Equality(s[m],s[0]);)--m;for(;m>0&&n.IntPoint.op_Equality(s[m],s[m-1]);)--m;if(f&&m<2||!f&&m<1)return!1;for(var y=new Array,w=0;w<=m;w++)y.push(new n.TEdge);var C=!0;y[1].Curr.X=s[1].X,y[1].Curr.Y=s[1].Y,n.use_xyz&&(y[1].Curr.Z=s[1].Z);var z={Value:this.m_UseFullRange};this.RangeTest(s[0],z),this.m_UseFullRange=z.Value,z.Value=this.m_UseFullRange,this.RangeTest(s[m],z),this.m_UseFullRange=z.Value,this.InitEdge(y[0],y[1],y[m],s[0]),this.InitEdge(y[m],y[0],y[m-1],s[m]);for(var w=m-1;w>=1;--w)z.Value=this.m_UseFullRange,this.RangeTest(s[w],z),this.m_UseFullRange=z.Value,this.InitEdge(y[w],y[w+1],y[w-1],s[w]);for(var k=y[0],Q=k,oe=k;;){if(Q.Curr===Q.Next.Curr&&(f||Q.Next!==k)){if(Q===Q.Next)break;Q===k&&(k=Q.Next),Q=this.RemoveEdge(Q),oe=Q;continue}if(Q.Prev===Q.Next)break;if(f&&n.ClipperBase.SlopesEqual4(Q.Prev.Curr,Q.Curr,Q.Next.Curr,this.m_UseFullRange)&&(!this.PreserveCollinear||!this.Pt2IsBetweenPt1AndPt3(Q.Prev.Curr,Q.Curr,Q.Next.Curr))){Q===k&&(k=Q.Next),Q=this.RemoveEdge(Q),Q=Q.Prev,oe=Q;continue}if(Q=Q.Next,Q===oe||!f&&Q.Next===k)break}if(!f&&Q===Q.Next||f&&Q.Prev===Q.Next)return!1;f||(this.m_HasOpenPaths=!0,k.Prev.OutIdx=n.ClipperBase.Skip),Q=k;do this.InitEdge2(Q,l),Q=Q.Next,C&&Q.Curr.Y!==k.Curr.Y&&(C=!1);while(Q!==k);if(C){if(f)return!1;Q.Prev.OutIdx=n.ClipperBase.Skip;var ie=new n.LocalMinima;for(ie.Next=null,ie.Y=Q.Bot.Y,ie.LeftBound=null,ie.RightBound=Q,ie.RightBound.Side=n.EdgeSide.esRight,ie.RightBound.WindDelta=0;Q.Bot.X!==Q.Prev.Top.X&&this.ReverseHorizontal(Q),Q.Next.OutIdx!==n.ClipperBase.Skip;)Q.NextInLML=Q.Next,Q=Q.Next;return this.InsertLocalMinima(ie),this.m_edges.push(y),!0}this.m_edges.push(y);var ce,ye=null;for(n.IntPoint.op_Equality(Q.Prev.Bot,Q.Prev.Top)&&(Q=Q.Next);Q=this.FindNextLocMin(Q),Q!==ye;){ye===null&&(ye=Q);var ie=new n.LocalMinima;ie.Next=null,ie.Y=Q.Bot.Y,Q.Dx<Q.Prev.Dx?(ie.LeftBound=Q.Prev,ie.RightBound=Q,ce=!1):(ie.LeftBound=Q,ie.RightBound=Q.Prev,ce=!0),ie.LeftBound.Side=n.EdgeSide.esLeft,ie.RightBound.Side=n.EdgeSide.esRight,f?ie.LeftBound.Next===ie.RightBound?ie.LeftBound.WindDelta=-1:ie.LeftBound.WindDelta=1:ie.LeftBound.WindDelta=0,ie.RightBound.WindDelta=-ie.LeftBound.WindDelta,Q=this.ProcessBound(ie.LeftBound,ce),Q.OutIdx===n.ClipperBase.Skip&&(Q=this.ProcessBound(Q,ce));var Ce=this.ProcessBound(ie.RightBound,!ce);Ce.OutIdx===n.ClipperBase.Skip&&(Ce=this.ProcessBound(Ce,!ce)),ie.LeftBound.OutIdx===n.ClipperBase.Skip?ie.LeftBound=null:ie.RightBound.OutIdx===n.ClipperBase.Skip&&(ie.RightBound=null),this.InsertLocalMinima(ie),ce||(Q=Ce)}return!0},n.ClipperBase.prototype.AddPaths=function(s,l,f){for(var m=!1,y=0,w=s.length;y<w;++y)this.AddPath(s[y],l,f)&&(m=!0);return m},n.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3=function(s,l,f){return n.IntPoint.op_Equality(s,f)||n.IntPoint.op_Equality(s,l)||n.IntPoint.op_Equality(f,l)?!1:s.X!==f.X?l.X>s.X==l.X<f.X:l.Y>s.Y==l.Y<f.Y},n.ClipperBase.prototype.RemoveEdge=function(s){s.Prev.Next=s.Next,s.Next.Prev=s.Prev;var l=s.Next;return s.Prev=null,l},n.ClipperBase.prototype.SetDx=function(s){s.Delta.X=s.Top.X-s.Bot.X,s.Delta.Y=s.Top.Y-s.Bot.Y,s.Delta.Y===0?s.Dx=n.ClipperBase.horizontal:s.Dx=s.Delta.X/s.Delta.Y},n.ClipperBase.prototype.InsertLocalMinima=function(s){if(this.m_MinimaList===null)this.m_MinimaList=s;else if(s.Y>=this.m_MinimaList.Y)s.Next=this.m_MinimaList,this.m_MinimaList=s;else{for(var l=this.m_MinimaList;l.Next!==null&&s.Y<l.Next.Y;)l=l.Next;s.Next=l.Next,l.Next=s}},n.ClipperBase.prototype.PopLocalMinima=function(s,l){return l.v=this.m_CurrentLM,this.m_CurrentLM!==null&&this.m_CurrentLM.Y===s?(this.m_CurrentLM=this.m_CurrentLM.Next,!0):!1},n.ClipperBase.prototype.ReverseHorizontal=function(s){var l=s.Top.X;s.Top.X=s.Bot.X,s.Bot.X=l,n.use_xyz&&(l=s.Top.Z,s.Top.Z=s.Bot.Z,s.Bot.Z=l)},n.ClipperBase.prototype.Reset=function(){if(this.m_CurrentLM=this.m_MinimaList,this.m_CurrentLM!==null){this.m_Scanbeam=null;for(var s=this.m_MinimaList;s!==null;){this.InsertScanbeam(s.Y);var l=s.LeftBound;l!==null&&(l.Curr.X=l.Bot.X,l.Curr.Y=l.Bot.Y,n.use_xyz&&(l.Curr.Z=l.Bot.Z),l.OutIdx=n.ClipperBase.Unassigned),l=s.RightBound,l!==null&&(l.Curr.X=l.Bot.X,l.Curr.Y=l.Bot.Y,n.use_xyz&&(l.Curr.Z=l.Bot.Z),l.OutIdx=n.ClipperBase.Unassigned),s=s.Next}this.m_ActiveEdges=null}},n.ClipperBase.prototype.InsertScanbeam=function(s){if(this.m_Scanbeam===null)this.m_Scanbeam=new n.Scanbeam,this.m_Scanbeam.Next=null,this.m_Scanbeam.Y=s;else if(s>this.m_Scanbeam.Y){var l=new n.Scanbeam;l.Y=s,l.Next=this.m_Scanbeam,this.m_Scanbeam=l}else{for(var f=this.m_Scanbeam;f.Next!==null&&s<=f.Next.Y;)f=f.Next;if(s===f.Y)return;var m=new n.Scanbeam;m.Y=s,m.Next=f.Next,f.Next=m}},n.ClipperBase.prototype.PopScanbeam=function(s){return this.m_Scanbeam===null?(s.v=0,!1):(s.v=this.m_Scanbeam.Y,this.m_Scanbeam=this.m_Scanbeam.Next,!0)},n.ClipperBase.prototype.LocalMinimaPending=function(){return this.m_CurrentLM!==null},n.ClipperBase.prototype.CreateOutRec=function(){var s=new n.OutRec;return s.Idx=n.ClipperBase.Unassigned,s.IsHole=!1,s.IsOpen=!1,s.FirstLeft=null,s.Pts=null,s.BottomPt=null,s.PolyNode=null,this.m_PolyOuts.push(s),s.Idx=this.m_PolyOuts.length-1,s},n.ClipperBase.prototype.DisposeOutRec=function(s){var l=this.m_PolyOuts[s];l.Pts=null,l=null,this.m_PolyOuts[s]=null},n.ClipperBase.prototype.UpdateEdgeIntoAEL=function(s){s.NextInLML===null&&n.Error("UpdateEdgeIntoAEL: invalid call");var l=s.PrevInAEL,f=s.NextInAEL;return s.NextInLML.OutIdx=s.OutIdx,l!==null?l.NextInAEL=s.NextInLML:this.m_ActiveEdges=s.NextInLML,f!==null&&(f.PrevInAEL=s.NextInLML),s.NextInLML.Side=s.Side,s.NextInLML.WindDelta=s.WindDelta,s.NextInLML.WindCnt=s.WindCnt,s.NextInLML.WindCnt2=s.WindCnt2,s=s.NextInLML,s.Curr.X=s.Bot.X,s.Curr.Y=s.Bot.Y,s.PrevInAEL=l,s.NextInAEL=f,n.ClipperBase.IsHorizontal(s)||this.InsertScanbeam(s.Top.Y),s},n.ClipperBase.prototype.SwapPositionsInAEL=function(s,l){if(!(s.NextInAEL===s.PrevInAEL||l.NextInAEL===l.PrevInAEL)){if(s.NextInAEL===l){var f=l.NextInAEL;f!==null&&(f.PrevInAEL=s);var m=s.PrevInAEL;m!==null&&(m.NextInAEL=l),l.PrevInAEL=m,l.NextInAEL=s,s.PrevInAEL=l,s.NextInAEL=f}else if(l.NextInAEL===s){var y=s.NextInAEL;y!==null&&(y.PrevInAEL=l);var w=l.PrevInAEL;w!==null&&(w.NextInAEL=s),s.PrevInAEL=w,s.NextInAEL=l,l.PrevInAEL=s,l.NextInAEL=y}else{var C=s.NextInAEL,z=s.PrevInAEL;s.NextInAEL=l.NextInAEL,s.NextInAEL!==null&&(s.NextInAEL.PrevInAEL=s),s.PrevInAEL=l.PrevInAEL,s.PrevInAEL!==null&&(s.PrevInAEL.NextInAEL=s),l.NextInAEL=C,l.NextInAEL!==null&&(l.NextInAEL.PrevInAEL=l),l.PrevInAEL=z,l.PrevInAEL!==null&&(l.PrevInAEL.NextInAEL=l)}s.PrevInAEL===null?this.m_ActiveEdges=s:l.PrevInAEL===null&&(this.m_ActiveEdges=l)}},n.ClipperBase.prototype.DeleteFromAEL=function(s){var l=s.PrevInAEL,f=s.NextInAEL;l===null&&f===null&&s!==this.m_ActiveEdges||(l!==null?l.NextInAEL=f:this.m_ActiveEdges=f,f!==null&&(f.PrevInAEL=l),s.NextInAEL=null,s.PrevInAEL=null)},n.Clipper=function(s){typeof s>"u"&&(s=0),this.m_PolyOuts=null,this.m_ClipType=n.ClipType.ctIntersection,this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=null,this.m_IntersectNodeComparer=null,this.m_ExecuteLocked=!1,this.m_ClipFillType=n.PolyFillType.pftEvenOdd,this.m_SubjFillType=n.PolyFillType.pftEvenOdd,this.m_Joins=null,this.m_GhostJoins=null,this.m_UsingPolyTree=!1,this.ReverseSolution=!1,this.StrictlySimple=!1,n.ClipperBase.call(this),this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=new Array,this.m_IntersectNodeComparer=n.MyIntersectNodeSort.Compare,this.m_ExecuteLocked=!1,this.m_UsingPolyTree=!1,this.m_PolyOuts=new Array,this.m_Joins=new Array,this.m_GhostJoins=new Array,this.ReverseSolution=(1&s)!==0,this.StrictlySimple=(2&s)!==0,this.PreserveCollinear=(4&s)!==0,n.use_xyz&&(this.ZFillFunction=null)},n.Clipper.ioReverseSolution=1,n.Clipper.ioStrictlySimple=2,n.Clipper.ioPreserveCollinear=4,n.Clipper.prototype.Clear=function(){this.m_edges.length!==0&&(this.DisposeAllPolyPts(),n.ClipperBase.prototype.Clear.call(this))},n.Clipper.prototype.InsertMaxima=function(s){var l=new n.Maxima;if(l.X=s,this.m_Maxima===null)this.m_Maxima=l,this.m_Maxima.Next=null,this.m_Maxima.Prev=null;else if(s<this.m_Maxima.X)l.Next=this.m_Maxima,l.Prev=null,this.m_Maxima=l;else{for(var f=this.m_Maxima;f.Next!==null&&s>=f.Next.X;)f=f.Next;if(s===f.X)return;l.Next=f.Next,l.Prev=f,f.Next!==null&&(f.Next.Prev=l),f.Next=l}},n.Clipper.prototype.Execute=function(){var s=arguments,l=s.length,f=s[1]instanceof n.PolyTree;if(l===4&&!f){var m=s[0],y=s[1],w=s[2],C=s[3];if(this.m_ExecuteLocked)return!1;this.m_HasOpenPaths&&n.Error("Error: PolyTree struct is needed for open path clipping."),this.m_ExecuteLocked=!0,n.Clear(y),this.m_SubjFillType=w,this.m_ClipFillType=C,this.m_ClipType=m,this.m_UsingPolyTree=!1;try{var z=this.ExecuteInternal();z&&this.BuildResult(y)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return z}else if(l===4&&f){var m=s[0],k=s[1],w=s[2],C=s[3];if(this.m_ExecuteLocked)return!1;this.m_ExecuteLocked=!0,this.m_SubjFillType=w,this.m_ClipFillType=C,this.m_ClipType=m,this.m_UsingPolyTree=!0;try{var z=this.ExecuteInternal();z&&this.BuildResult2(k)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return z}else if(l===2&&!f){var m=s[0],y=s[1];return this.Execute(m,y,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}else if(l===2&&f){var m=s[0],k=s[1];return this.Execute(m,k,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}},n.Clipper.prototype.FixHoleLinkage=function(s){if(!(s.FirstLeft===null||s.IsHole!==s.FirstLeft.IsHole&&s.FirstLeft.Pts!==null)){for(var l=s.FirstLeft;l!==null&&(l.IsHole===s.IsHole||l.Pts===null);)l=l.FirstLeft;s.FirstLeft=l}},n.Clipper.prototype.ExecuteInternal=function(){try{this.Reset(),this.m_SortedEdges=null,this.m_Maxima=null;var s={},l={};if(!this.PopScanbeam(s))return!1;for(this.InsertLocalMinimaIntoAEL(s.v);this.PopScanbeam(l)||this.LocalMinimaPending();){if(this.ProcessHorizontals(),this.m_GhostJoins.length=0,!this.ProcessIntersections(l.v))return!1;this.ProcessEdgesAtTopOfScanbeam(l.v),s.v=l.v,this.InsertLocalMinimaIntoAEL(s.v)}var f,m,y;for(m=0,y=this.m_PolyOuts.length;m<y;m++)f=this.m_PolyOuts[m],!(f.Pts===null||f.IsOpen)&&(f.IsHole^this.ReverseSolution)==this.Area$1(f)>0&&this.ReversePolyPtLinks(f.Pts);for(this.JoinCommonEdges(),m=0,y=this.m_PolyOuts.length;m<y;m++)f=this.m_PolyOuts[m],f.Pts!==null&&(f.IsOpen?this.FixupOutPolyline(f):this.FixupOutPolygon(f));return this.StrictlySimple&&this.DoSimplePolygons(),!0}finally{this.m_Joins.length=0,this.m_GhostJoins.length=0}},n.Clipper.prototype.DisposeAllPolyPts=function(){for(var s=0,l=this.m_PolyOuts.length;s<l;++s)this.DisposeOutRec(s);n.Clear(this.m_PolyOuts)},n.Clipper.prototype.AddJoin=function(s,l,f){var m=new n.Join;m.OutPt1=s,m.OutPt2=l,m.OffPt.X=f.X,m.OffPt.Y=f.Y,n.use_xyz&&(m.OffPt.Z=f.Z),this.m_Joins.push(m)},n.Clipper.prototype.AddGhostJoin=function(s,l){var f=new n.Join;f.OutPt1=s,f.OffPt.X=l.X,f.OffPt.Y=l.Y,n.use_xyz&&(f.OffPt.Z=l.Z),this.m_GhostJoins.push(f)},n.Clipper.prototype.SetZ=function(s,l,f){if(this.ZFillFunction!==null){if(s.Z!==0||this.ZFillFunction===null)return;n.IntPoint.op_Equality(s,l.Bot)?s.Z=l.Bot.Z:n.IntPoint.op_Equality(s,l.Top)?s.Z=l.Top.Z:n.IntPoint.op_Equality(s,f.Bot)?s.Z=f.Bot.Z:n.IntPoint.op_Equality(s,f.Top)?s.Z=f.Top.Z:this.ZFillFunction(l.Bot,l.Top,f.Bot,f.Top,s)}},n.Clipper.prototype.InsertLocalMinimaIntoAEL=function(s){for(var l={},f,m;this.PopLocalMinima(s,l);){f=l.v.LeftBound,m=l.v.RightBound;var y=null;if(f===null?(this.InsertEdgeIntoAEL(m,null),this.SetWindingCount(m),this.IsContributing(m)&&(y=this.AddOutPt(m,m.Bot))):m===null?(this.InsertEdgeIntoAEL(f,null),this.SetWindingCount(f),this.IsContributing(f)&&(y=this.AddOutPt(f,f.Bot)),this.InsertScanbeam(f.Top.Y)):(this.InsertEdgeIntoAEL(f,null),this.InsertEdgeIntoAEL(m,f),this.SetWindingCount(f),m.WindCnt=f.WindCnt,m.WindCnt2=f.WindCnt2,this.IsContributing(f)&&(y=this.AddLocalMinPoly(f,m,f.Bot)),this.InsertScanbeam(f.Top.Y)),m!==null&&(n.ClipperBase.IsHorizontal(m)?(m.NextInLML!==null&&this.InsertScanbeam(m.NextInLML.Top.Y),this.AddEdgeToSEL(m)):this.InsertScanbeam(m.Top.Y)),!(f===null||m===null)){if(y!==null&&n.ClipperBase.IsHorizontal(m)&&this.m_GhostJoins.length>0&&m.WindDelta!==0)for(var w=0,C=this.m_GhostJoins.length;w<C;w++){var z=this.m_GhostJoins[w];this.HorzSegmentsOverlap(z.OutPt1.Pt.X,z.OffPt.X,m.Bot.X,m.Top.X)&&this.AddJoin(z.OutPt1,y,z.OffPt)}if(f.OutIdx>=0&&f.PrevInAEL!==null&&f.PrevInAEL.Curr.X===f.Bot.X&&f.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(f.PrevInAEL.Curr,f.PrevInAEL.Top,f.Curr,f.Top,this.m_UseFullRange)&&f.WindDelta!==0&&f.PrevInAEL.WindDelta!==0){var k=this.AddOutPt(f.PrevInAEL,f.Bot);this.AddJoin(y,k,f.Top)}if(f.NextInAEL!==m){if(m.OutIdx>=0&&m.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(m.PrevInAEL.Curr,m.PrevInAEL.Top,m.Curr,m.Top,this.m_UseFullRange)&&m.WindDelta!==0&&m.PrevInAEL.WindDelta!==0){var k=this.AddOutPt(m.PrevInAEL,m.Bot);this.AddJoin(y,k,m.Top)}var Q=f.NextInAEL;if(Q!==null)for(;Q!==m;)this.IntersectEdges(m,Q,f.Curr),Q=Q.NextInAEL}}}},n.Clipper.prototype.InsertEdgeIntoAEL=function(s,l){if(this.m_ActiveEdges===null)s.PrevInAEL=null,s.NextInAEL=null,this.m_ActiveEdges=s;else if(l===null&&this.E2InsertsBeforeE1(this.m_ActiveEdges,s))s.PrevInAEL=null,s.NextInAEL=this.m_ActiveEdges,this.m_ActiveEdges.PrevInAEL=s,this.m_ActiveEdges=s;else{for(l===null&&(l=this.m_ActiveEdges);l.NextInAEL!==null&&!this.E2InsertsBeforeE1(l.NextInAEL,s);)l=l.NextInAEL;s.NextInAEL=l.NextInAEL,l.NextInAEL!==null&&(l.NextInAEL.PrevInAEL=s),s.PrevInAEL=l,l.NextInAEL=s}},n.Clipper.prototype.E2InsertsBeforeE1=function(s,l){return l.Curr.X===s.Curr.X?l.Top.Y>s.Top.Y?l.Top.X<n.Clipper.TopX(s,l.Top.Y):s.Top.X>n.Clipper.TopX(l,s.Top.Y):l.Curr.X<s.Curr.X},n.Clipper.prototype.IsEvenOddFillType=function(s){return s.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType===n.PolyFillType.pftEvenOdd:this.m_ClipFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsEvenOddAltFillType=function(s){return s.PolyTyp===n.PolyType.ptSubject?this.m_ClipFillType===n.PolyFillType.pftEvenOdd:this.m_SubjFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsContributing=function(s){var l,f;switch(s.PolyTyp===n.PolyType.ptSubject?(l=this.m_SubjFillType,f=this.m_ClipFillType):(l=this.m_ClipFillType,f=this.m_SubjFillType),l){case n.PolyFillType.pftEvenOdd:if(s.WindDelta===0&&s.WindCnt!==1)return!1;break;case n.PolyFillType.pftNonZero:if(Math.abs(s.WindCnt)!==1)return!1;break;case n.PolyFillType.pftPositive:if(s.WindCnt!==1)return!1;break;default:if(s.WindCnt!==-1)return!1;break}switch(this.m_ClipType){case n.ClipType.ctIntersection:switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2!==0;case n.PolyFillType.pftPositive:return s.WindCnt2>0;default:return s.WindCnt2<0}case n.ClipType.ctUnion:switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2===0;case n.PolyFillType.pftPositive:return s.WindCnt2<=0;default:return s.WindCnt2>=0}case n.ClipType.ctDifference:if(s.PolyTyp===n.PolyType.ptSubject)switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2===0;case n.PolyFillType.pftPositive:return s.WindCnt2<=0;default:return s.WindCnt2>=0}else switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2!==0;case n.PolyFillType.pftPositive:return s.WindCnt2>0;default:return s.WindCnt2<0}case n.ClipType.ctXor:if(s.WindDelta===0)switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2===0;case n.PolyFillType.pftPositive:return s.WindCnt2<=0;default:return s.WindCnt2>=0}else return!0}return!0},n.Clipper.prototype.SetWindingCount=function(s){for(var l=s.PrevInAEL;l!==null&&(l.PolyTyp!==s.PolyTyp||l.WindDelta===0);)l=l.PrevInAEL;if(l===null){var f=s.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType:this.m_ClipFillType;s.WindDelta===0?s.WindCnt=f===n.PolyFillType.pftNegative?-1:1:s.WindCnt=s.WindDelta,s.WindCnt2=0,l=this.m_ActiveEdges}else if(s.WindDelta===0&&this.m_ClipType!==n.ClipType.ctUnion)s.WindCnt=1,s.WindCnt2=l.WindCnt2,l=l.NextInAEL;else if(this.IsEvenOddFillType(s)){if(s.WindDelta===0){for(var m=!0,y=l.PrevInAEL;y!==null;)y.PolyTyp===l.PolyTyp&&y.WindDelta!==0&&(m=!m),y=y.PrevInAEL;s.WindCnt=m?0:1}else s.WindCnt=s.WindDelta;s.WindCnt2=l.WindCnt2,l=l.NextInAEL}else l.WindCnt*l.WindDelta<0?Math.abs(l.WindCnt)>1?l.WindDelta*s.WindDelta<0?s.WindCnt=l.WindCnt:s.WindCnt=l.WindCnt+s.WindDelta:s.WindCnt=s.WindDelta===0?1:s.WindDelta:s.WindDelta===0?s.WindCnt=l.WindCnt<0?l.WindCnt-1:l.WindCnt+1:l.WindDelta*s.WindDelta<0?s.WindCnt=l.WindCnt:s.WindCnt=l.WindCnt+s.WindDelta,s.WindCnt2=l.WindCnt2,l=l.NextInAEL;if(this.IsEvenOddAltFillType(s))for(;l!==s;)l.WindDelta!==0&&(s.WindCnt2=s.WindCnt2===0?1:0),l=l.NextInAEL;else for(;l!==s;)s.WindCnt2+=l.WindDelta,l=l.NextInAEL},n.Clipper.prototype.AddEdgeToSEL=function(s){this.m_SortedEdges===null?(this.m_SortedEdges=s,s.PrevInSEL=null,s.NextInSEL=null):(s.NextInSEL=this.m_SortedEdges,s.PrevInSEL=null,this.m_SortedEdges.PrevInSEL=s,this.m_SortedEdges=s)},n.Clipper.prototype.PopEdgeFromSEL=function(s){if(s.v=this.m_SortedEdges,s.v===null)return!1;var l=s.v;return this.m_SortedEdges=s.v.NextInSEL,this.m_SortedEdges!==null&&(this.m_SortedEdges.PrevInSEL=null),l.NextInSEL=null,l.PrevInSEL=null,!0},n.Clipper.prototype.CopyAELToSEL=function(){var s=this.m_ActiveEdges;for(this.m_SortedEdges=s;s!==null;)s.PrevInSEL=s.PrevInAEL,s.NextInSEL=s.NextInAEL,s=s.NextInAEL},n.Clipper.prototype.SwapPositionsInSEL=function(s,l){if(!(s.NextInSEL===null&&s.PrevInSEL===null)&&!(l.NextInSEL===null&&l.PrevInSEL===null)){if(s.NextInSEL===l){var f=l.NextInSEL;f!==null&&(f.PrevInSEL=s);var m=s.PrevInSEL;m!==null&&(m.NextInSEL=l),l.PrevInSEL=m,l.NextInSEL=s,s.PrevInSEL=l,s.NextInSEL=f}else if(l.NextInSEL===s){var f=s.NextInSEL;f!==null&&(f.PrevInSEL=l);var m=l.PrevInSEL;m!==null&&(m.NextInSEL=s),s.PrevInSEL=m,s.NextInSEL=l,l.PrevInSEL=s,l.NextInSEL=f}else{var f=s.NextInSEL,m=s.PrevInSEL;s.NextInSEL=l.NextInSEL,s.NextInSEL!==null&&(s.NextInSEL.PrevInSEL=s),s.PrevInSEL=l.PrevInSEL,s.PrevInSEL!==null&&(s.PrevInSEL.NextInSEL=s),l.NextInSEL=f,l.NextInSEL!==null&&(l.NextInSEL.PrevInSEL=l),l.PrevInSEL=m,l.PrevInSEL!==null&&(l.PrevInSEL.NextInSEL=l)}s.PrevInSEL===null?this.m_SortedEdges=s:l.PrevInSEL===null&&(this.m_SortedEdges=l)}},n.Clipper.prototype.AddLocalMaxPoly=function(s,l,f){this.AddOutPt(s,f),l.WindDelta===0&&this.AddOutPt(l,f),s.OutIdx===l.OutIdx?(s.OutIdx=-1,l.OutIdx=-1):s.OutIdx<l.OutIdx?this.AppendPolygon(s,l):this.AppendPolygon(l,s)},n.Clipper.prototype.AddLocalMinPoly=function(s,l,f){var m,y,w;if(n.ClipperBase.IsHorizontal(l)||s.Dx>l.Dx?(m=this.AddOutPt(s,f),l.OutIdx=s.OutIdx,s.Side=n.EdgeSide.esLeft,l.Side=n.EdgeSide.esRight,y=s,y.PrevInAEL===l?w=l.PrevInAEL:w=y.PrevInAEL):(m=this.AddOutPt(l,f),s.OutIdx=l.OutIdx,s.Side=n.EdgeSide.esRight,l.Side=n.EdgeSide.esLeft,y=l,y.PrevInAEL===s?w=s.PrevInAEL:w=y.PrevInAEL),w!==null&&w.OutIdx>=0&&w.Top.Y<f.Y&&y.Top.Y<f.Y){var C=n.Clipper.TopX(w,f.Y),z=n.Clipper.TopX(y,f.Y);if(C===z&&y.WindDelta!==0&&w.WindDelta!==0&&n.ClipperBase.SlopesEqual5(new n.IntPoint2(C,f.Y),w.Top,new n.IntPoint2(z,f.Y),y.Top,this.m_UseFullRange)){var k=this.AddOutPt(w,f);this.AddJoin(m,k,y.Top)}}return m},n.Clipper.prototype.AddOutPt=function(s,l){if(s.OutIdx<0){var f=this.CreateOutRec();f.IsOpen=s.WindDelta===0;var m=new n.OutPt;return f.Pts=m,m.Idx=f.Idx,m.Pt.X=l.X,m.Pt.Y=l.Y,n.use_xyz&&(m.Pt.Z=l.Z),m.Next=m,m.Prev=m,f.IsOpen||this.SetHoleState(s,f),s.OutIdx=f.Idx,m}else{var f=this.m_PolyOuts[s.OutIdx],y=f.Pts,w=s.Side===n.EdgeSide.esLeft;if(w&&n.IntPoint.op_Equality(l,y.Pt))return y;if(!w&&n.IntPoint.op_Equality(l,y.Prev.Pt))return y.Prev;var m=new n.OutPt;return m.Idx=f.Idx,m.Pt.X=l.X,m.Pt.Y=l.Y,n.use_xyz&&(m.Pt.Z=l.Z),m.Next=y,m.Prev=y.Prev,m.Prev.Next=m,y.Prev=m,w&&(f.Pts=m),m}},n.Clipper.prototype.GetLastOutPt=function(s){var l=this.m_PolyOuts[s.OutIdx];return s.Side===n.EdgeSide.esLeft?l.Pts:l.Pts.Prev},n.Clipper.prototype.SwapPoints=function(s,l){var f=new n.IntPoint1(s.Value);s.Value.X=l.Value.X,s.Value.Y=l.Value.Y,n.use_xyz&&(s.Value.Z=l.Value.Z),l.Value.X=f.X,l.Value.Y=f.Y,n.use_xyz&&(l.Value.Z=f.Z)},n.Clipper.prototype.HorzSegmentsOverlap=function(s,l,f,m){var y;return s>l&&(y=s,s=l,l=y),f>m&&(y=f,f=m,m=y),s<m&&f<l},n.Clipper.prototype.SetHoleState=function(s,l){for(var f=s.PrevInAEL,m=null;f!==null;)f.OutIdx>=0&&f.WindDelta!==0&&(m===null?m=f:m.OutIdx===f.OutIdx&&(m=null)),f=f.PrevInAEL;m===null?(l.FirstLeft=null,l.IsHole=!1):(l.FirstLeft=this.m_PolyOuts[m.OutIdx],l.IsHole=!l.FirstLeft.IsHole)},n.Clipper.prototype.GetDx=function(s,l){return s.Y===l.Y?n.ClipperBase.horizontal:(l.X-s.X)/(l.Y-s.Y)},n.Clipper.prototype.FirstIsBottomPt=function(s,l){for(var f=s.Prev;n.IntPoint.op_Equality(f.Pt,s.Pt)&&f!==s;)f=f.Prev;var m=Math.abs(this.GetDx(s.Pt,f.Pt));for(f=s.Next;n.IntPoint.op_Equality(f.Pt,s.Pt)&&f!==s;)f=f.Next;var y=Math.abs(this.GetDx(s.Pt,f.Pt));for(f=l.Prev;n.IntPoint.op_Equality(f.Pt,l.Pt)&&f!==l;)f=f.Prev;var w=Math.abs(this.GetDx(l.Pt,f.Pt));for(f=l.Next;n.IntPoint.op_Equality(f.Pt,l.Pt)&&f!==l;)f=f.Next;var C=Math.abs(this.GetDx(l.Pt,f.Pt));return Math.max(m,y)===Math.max(w,C)&&Math.min(m,y)===Math.min(w,C)?this.Area(s)>0:m>=w&&m>=C||y>=w&&y>=C},n.Clipper.prototype.GetBottomPt=function(s){for(var l=null,f=s.Next;f!==s;)f.Pt.Y>s.Pt.Y?(s=f,l=null):f.Pt.Y===s.Pt.Y&&f.Pt.X<=s.Pt.X&&(f.Pt.X<s.Pt.X?(l=null,s=f):f.Next!==s&&f.Prev!==s&&(l=f)),f=f.Next;if(l!==null)for(;l!==f;)for(this.FirstIsBottomPt(f,l)||(s=l),l=l.Next;n.IntPoint.op_Inequality(l.Pt,s.Pt);)l=l.Next;return s},n.Clipper.prototype.GetLowermostRec=function(s,l){s.BottomPt===null&&(s.BottomPt=this.GetBottomPt(s.Pts)),l.BottomPt===null&&(l.BottomPt=this.GetBottomPt(l.Pts));var f=s.BottomPt,m=l.BottomPt;return f.Pt.Y>m.Pt.Y?s:f.Pt.Y<m.Pt.Y?l:f.Pt.X<m.Pt.X?s:f.Pt.X>m.Pt.X||f.Next===f?l:m.Next===m||this.FirstIsBottomPt(f,m)?s:l},n.Clipper.prototype.OutRec1RightOfOutRec2=function(s,l){do if(s=s.FirstLeft,s===l)return!0;while(s!==null);return!1},n.Clipper.prototype.GetOutRec=function(s){for(var l=this.m_PolyOuts[s];l!==this.m_PolyOuts[l.Idx];)l=this.m_PolyOuts[l.Idx];return l},n.Clipper.prototype.AppendPolygon=function(s,l){var f=this.m_PolyOuts[s.OutIdx],m=this.m_PolyOuts[l.OutIdx],y;this.OutRec1RightOfOutRec2(f,m)?y=m:this.OutRec1RightOfOutRec2(m,f)?y=f:y=this.GetLowermostRec(f,m);var w=f.Pts,C=w.Prev,z=m.Pts,k=z.Prev;s.Side===n.EdgeSide.esLeft?l.Side===n.EdgeSide.esLeft?(this.ReversePolyPtLinks(z),z.Next=w,w.Prev=z,C.Next=k,k.Prev=C,f.Pts=k):(k.Next=w,w.Prev=k,z.Prev=C,C.Next=z,f.Pts=z):l.Side===n.EdgeSide.esRight?(this.ReversePolyPtLinks(z),C.Next=k,k.Prev=C,z.Next=w,w.Prev=z):(C.Next=z,z.Prev=C,w.Prev=k,k.Next=w),f.BottomPt=null,y===m&&(m.FirstLeft!==f&&(f.FirstLeft=m.FirstLeft),f.IsHole=m.IsHole),m.Pts=null,m.BottomPt=null,m.FirstLeft=f;var Q=s.OutIdx,oe=l.OutIdx;s.OutIdx=-1,l.OutIdx=-1;for(var ie=this.m_ActiveEdges;ie!==null;){if(ie.OutIdx===oe){ie.OutIdx=Q,ie.Side=s.Side;break}ie=ie.NextInAEL}m.Idx=f.Idx},n.Clipper.prototype.ReversePolyPtLinks=function(s){if(s!==null){var l,f;l=s;do f=l.Next,l.Next=l.Prev,l.Prev=f,l=f;while(l!==s)}},n.Clipper.SwapSides=function(s,l){var f=s.Side;s.Side=l.Side,l.Side=f},n.Clipper.SwapPolyIndexes=function(s,l){var f=s.OutIdx;s.OutIdx=l.OutIdx,l.OutIdx=f},n.Clipper.prototype.IntersectEdges=function(s,l,f){var m=s.OutIdx>=0,y=l.OutIdx>=0;if(n.use_xyz&&this.SetZ(f,s,l),n.use_lines&&(s.WindDelta===0||l.WindDelta===0)){if(s.WindDelta===0&&l.WindDelta===0)return;s.PolyTyp===l.PolyTyp&&s.WindDelta!==l.WindDelta&&this.m_ClipType===n.ClipType.ctUnion?s.WindDelta===0?y&&(this.AddOutPt(s,f),m&&(s.OutIdx=-1)):m&&(this.AddOutPt(l,f),y&&(l.OutIdx=-1)):s.PolyTyp!==l.PolyTyp&&(s.WindDelta===0&&Math.abs(l.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||l.WindCnt2===0)?(this.AddOutPt(s,f),m&&(s.OutIdx=-1)):l.WindDelta===0&&Math.abs(s.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||s.WindCnt2===0)&&(this.AddOutPt(l,f),y&&(l.OutIdx=-1)));return}if(s.PolyTyp===l.PolyTyp)if(this.IsEvenOddFillType(s)){var w=s.WindCnt;s.WindCnt=l.WindCnt,l.WindCnt=w}else s.WindCnt+l.WindDelta===0?s.WindCnt=-s.WindCnt:s.WindCnt+=l.WindDelta,l.WindCnt-s.WindDelta===0?l.WindCnt=-l.WindCnt:l.WindCnt-=s.WindDelta;else this.IsEvenOddFillType(l)?s.WindCnt2=s.WindCnt2===0?1:0:s.WindCnt2+=l.WindDelta,this.IsEvenOddFillType(s)?l.WindCnt2=l.WindCnt2===0?1:0:l.WindCnt2-=s.WindDelta;var C,z,k,Q;s.PolyTyp===n.PolyType.ptSubject?(C=this.m_SubjFillType,k=this.m_ClipFillType):(C=this.m_ClipFillType,k=this.m_SubjFillType),l.PolyTyp===n.PolyType.ptSubject?(z=this.m_SubjFillType,Q=this.m_ClipFillType):(z=this.m_ClipFillType,Q=this.m_SubjFillType);var oe,ie;switch(C){case n.PolyFillType.pftPositive:oe=s.WindCnt;break;case n.PolyFillType.pftNegative:oe=-s.WindCnt;break;default:oe=Math.abs(s.WindCnt);break}switch(z){case n.PolyFillType.pftPositive:ie=l.WindCnt;break;case n.PolyFillType.pftNegative:ie=-l.WindCnt;break;default:ie=Math.abs(l.WindCnt);break}if(m&&y)oe!==0&&oe!==1||ie!==0&&ie!==1||s.PolyTyp!==l.PolyTyp&&this.m_ClipType!==n.ClipType.ctXor?this.AddLocalMaxPoly(s,l,f):(this.AddOutPt(s,f),this.AddOutPt(l,f),n.Clipper.SwapSides(s,l),n.Clipper.SwapPolyIndexes(s,l));else if(m)(ie===0||ie===1)&&(this.AddOutPt(s,f),n.Clipper.SwapSides(s,l),n.Clipper.SwapPolyIndexes(s,l));else if(y)(oe===0||oe===1)&&(this.AddOutPt(l,f),n.Clipper.SwapSides(s,l),n.Clipper.SwapPolyIndexes(s,l));else if((oe===0||oe===1)&&(ie===0||ie===1)){var ce,ye;switch(k){case n.PolyFillType.pftPositive:ce=s.WindCnt2;break;case n.PolyFillType.pftNegative:ce=-s.WindCnt2;break;default:ce=Math.abs(s.WindCnt2);break}switch(Q){case n.PolyFillType.pftPositive:ye=l.WindCnt2;break;case n.PolyFillType.pftNegative:ye=-l.WindCnt2;break;default:ye=Math.abs(l.WindCnt2);break}if(s.PolyTyp!==l.PolyTyp)this.AddLocalMinPoly(s,l,f);else if(oe===1&&ie===1)switch(this.m_ClipType){case n.ClipType.ctIntersection:ce>0&&ye>0&&this.AddLocalMinPoly(s,l,f);break;case n.ClipType.ctUnion:ce<=0&&ye<=0&&this.AddLocalMinPoly(s,l,f);break;case n.ClipType.ctDifference:(s.PolyTyp===n.PolyType.ptClip&&ce>0&&ye>0||s.PolyTyp===n.PolyType.ptSubject&&ce<=0&&ye<=0)&&this.AddLocalMinPoly(s,l,f);break;case n.ClipType.ctXor:this.AddLocalMinPoly(s,l,f);break}else n.Clipper.SwapSides(s,l)}},n.Clipper.prototype.DeleteFromSEL=function(s){var l=s.PrevInSEL,f=s.NextInSEL;l===null&&f===null&&s!==this.m_SortedEdges||(l!==null?l.NextInSEL=f:this.m_SortedEdges=f,f!==null&&(f.PrevInSEL=l),s.NextInSEL=null,s.PrevInSEL=null)},n.Clipper.prototype.ProcessHorizontals=function(){for(var s={};this.PopEdgeFromSEL(s);)this.ProcessHorizontal(s.v)},n.Clipper.prototype.GetHorzDirection=function(s,l){s.Bot.X<s.Top.X?(l.Left=s.Bot.X,l.Right=s.Top.X,l.Dir=n.Direction.dLeftToRight):(l.Left=s.Top.X,l.Right=s.Bot.X,l.Dir=n.Direction.dRightToLeft)},n.Clipper.prototype.ProcessHorizontal=function(s){var l={Dir:null,Left:null,Right:null};this.GetHorzDirection(s,l);for(var f=l.Dir,m=l.Left,y=l.Right,w=s.WindDelta===0,C=s,z=null;C.NextInLML!==null&&n.ClipperBase.IsHorizontal(C.NextInLML);)C=C.NextInLML;C.NextInLML===null&&(z=this.GetMaximaPair(C));var k=this.m_Maxima;if(k!==null)if(f===n.Direction.dLeftToRight){for(;k!==null&&k.X<=s.Bot.X;)k=k.Next;k!==null&&k.X>=C.Top.X&&(k=null)}else{for(;k.Next!==null&&k.Next.X<s.Bot.X;)k=k.Next;k.X<=C.Top.X&&(k=null)}for(var Q=null;;){for(var oe=s===C,ie=this.GetNextInAEL(s,f);ie!==null;){if(k!==null)if(f===n.Direction.dLeftToRight)for(;k!==null&&k.X<ie.Curr.X;)s.OutIdx>=0&&!w&&this.AddOutPt(s,new n.IntPoint2(k.X,s.Bot.Y)),k=k.Next;else for(;k!==null&&k.X>ie.Curr.X;)s.OutIdx>=0&&!w&&this.AddOutPt(s,new n.IntPoint2(k.X,s.Bot.Y)),k=k.Prev;if(f===n.Direction.dLeftToRight&&ie.Curr.X>y||f===n.Direction.dRightToLeft&&ie.Curr.X<m||ie.Curr.X===s.Top.X&&s.NextInLML!==null&&ie.Dx<s.NextInLML.Dx)break;if(s.OutIdx>=0&&!w){n.use_xyz&&(f===n.Direction.dLeftToRight?this.SetZ(ie.Curr,s,ie):this.SetZ(ie.Curr,ie,s)),Q=this.AddOutPt(s,ie.Curr);for(var ce=this.m_SortedEdges;ce!==null;){if(ce.OutIdx>=0&&this.HorzSegmentsOverlap(s.Bot.X,s.Top.X,ce.Bot.X,ce.Top.X)){var ye=this.GetLastOutPt(ce);this.AddJoin(ye,Q,ce.Top)}ce=ce.NextInSEL}this.AddGhostJoin(Q,s.Bot)}if(ie===z&&oe){s.OutIdx>=0&&this.AddLocalMaxPoly(s,z,s.Top),this.DeleteFromAEL(s),this.DeleteFromAEL(z);return}if(f===n.Direction.dLeftToRight){var Ce=new n.IntPoint2(ie.Curr.X,s.Curr.Y);this.IntersectEdges(s,ie,Ce)}else{var Ce=new n.IntPoint2(ie.Curr.X,s.Curr.Y);this.IntersectEdges(ie,s,Ce)}var Ie=this.GetNextInAEL(ie,f);this.SwapPositionsInAEL(s,ie),ie=Ie}if(s.NextInLML===null||!n.ClipperBase.IsHorizontal(s.NextInLML))break;s=this.UpdateEdgeIntoAEL(s),s.OutIdx>=0&&this.AddOutPt(s,s.Bot),l={Dir:f,Left:m,Right:y},this.GetHorzDirection(s,l),f=l.Dir,m=l.Left,y=l.Right}if(s.OutIdx>=0&&Q===null){Q=this.GetLastOutPt(s);for(var ce=this.m_SortedEdges;ce!==null;){if(ce.OutIdx>=0&&this.HorzSegmentsOverlap(s.Bot.X,s.Top.X,ce.Bot.X,ce.Top.X)){var ye=this.GetLastOutPt(ce);this.AddJoin(ye,Q,ce.Top)}ce=ce.NextInSEL}this.AddGhostJoin(Q,s.Top)}if(s.NextInLML!==null)if(s.OutIdx>=0){if(Q=this.AddOutPt(s,s.Top),s=this.UpdateEdgeIntoAEL(s),s.WindDelta===0)return;var Ze=s.PrevInAEL,Ie=s.NextInAEL;if(Ze!==null&&Ze.Curr.X===s.Bot.X&&Ze.Curr.Y===s.Bot.Y&&Ze.WindDelta===0&&Ze.OutIdx>=0&&Ze.Curr.Y>Ze.Top.Y&&n.ClipperBase.SlopesEqual3(s,Ze,this.m_UseFullRange)){var ye=this.AddOutPt(Ze,s.Bot);this.AddJoin(Q,ye,s.Top)}else if(Ie!==null&&Ie.Curr.X===s.Bot.X&&Ie.Curr.Y===s.Bot.Y&&Ie.WindDelta!==0&&Ie.OutIdx>=0&&Ie.Curr.Y>Ie.Top.Y&&n.ClipperBase.SlopesEqual3(s,Ie,this.m_UseFullRange)){var ye=this.AddOutPt(Ie,s.Bot);this.AddJoin(Q,ye,s.Top)}}else s=this.UpdateEdgeIntoAEL(s);else s.OutIdx>=0&&this.AddOutPt(s,s.Top),this.DeleteFromAEL(s)},n.Clipper.prototype.GetNextInAEL=function(s,l){return l===n.Direction.dLeftToRight?s.NextInAEL:s.PrevInAEL},n.Clipper.prototype.IsMinima=function(s){return s!==null&&s.Prev.NextInLML!==s&&s.Next.NextInLML!==s},n.Clipper.prototype.IsMaxima=function(s,l){return s!==null&&s.Top.Y===l&&s.NextInLML===null},n.Clipper.prototype.IsIntermediate=function(s,l){return s.Top.Y===l&&s.NextInLML!==null},n.Clipper.prototype.GetMaximaPair=function(s){return n.IntPoint.op_Equality(s.Next.Top,s.Top)&&s.Next.NextInLML===null?s.Next:n.IntPoint.op_Equality(s.Prev.Top,s.Top)&&s.Prev.NextInLML===null?s.Prev:null},n.Clipper.prototype.GetMaximaPairEx=function(s){var l=this.GetMaximaPair(s);return l===null||l.OutIdx===n.ClipperBase.Skip||l.NextInAEL===l.PrevInAEL&&!n.ClipperBase.IsHorizontal(l)?null:l},n.Clipper.prototype.ProcessIntersections=function(s){if(this.m_ActiveEdges===null)return!0;try{if(this.BuildIntersectList(s),this.m_IntersectList.length===0)return!0;if(this.m_IntersectList.length===1||this.FixupIntersectionOrder())this.ProcessIntersectList();else return!1}catch{this.m_SortedEdges=null,this.m_IntersectList.length=0,n.Error("ProcessIntersections error")}return this.m_SortedEdges=null,!0},n.Clipper.prototype.BuildIntersectList=function(s){if(this.m_ActiveEdges!==null){var l=this.m_ActiveEdges;for(this.m_SortedEdges=l;l!==null;)l.PrevInSEL=l.PrevInAEL,l.NextInSEL=l.NextInAEL,l.Curr.X=n.Clipper.TopX(l,s),l=l.NextInAEL;for(var f=!0;f&&this.m_SortedEdges!==null;){for(f=!1,l=this.m_SortedEdges;l.NextInSEL!==null;){var m=l.NextInSEL,y=new n.IntPoint0;if(l.Curr.X>m.Curr.X){this.IntersectPoint(l,m,y),y.Y<s&&(y=new n.IntPoint2(n.Clipper.TopX(l,s),s));var w=new n.IntersectNode;w.Edge1=l,w.Edge2=m,w.Pt.X=y.X,w.Pt.Y=y.Y,n.use_xyz&&(w.Pt.Z=y.Z),this.m_IntersectList.push(w),this.SwapPositionsInSEL(l,m),f=!0}else l=m}if(l.PrevInSEL!==null)l.PrevInSEL.NextInSEL=null;else break}this.m_SortedEdges=null}},n.Clipper.prototype.EdgesAdjacent=function(s){return s.Edge1.NextInSEL===s.Edge2||s.Edge1.PrevInSEL===s.Edge2},n.Clipper.IntersectNodeSort=function(s,l){return l.Pt.Y-s.Pt.Y},n.Clipper.prototype.FixupIntersectionOrder=function(){this.m_IntersectList.sort(this.m_IntersectNodeComparer),this.CopyAELToSEL();for(var s=this.m_IntersectList.length,l=0;l<s;l++){if(!this.EdgesAdjacent(this.m_IntersectList[l])){for(var f=l+1;f<s&&!this.EdgesAdjacent(this.m_IntersectList[f]);)f++;if(f===s)return!1;var m=this.m_IntersectList[l];this.m_IntersectList[l]=this.m_IntersectList[f],this.m_IntersectList[f]=m}this.SwapPositionsInSEL(this.m_IntersectList[l].Edge1,this.m_IntersectList[l].Edge2)}return!0},n.Clipper.prototype.ProcessIntersectList=function(){for(var s=0,l=this.m_IntersectList.length;s<l;s++){var f=this.m_IntersectList[s];this.IntersectEdges(f.Edge1,f.Edge2,f.Pt),this.SwapPositionsInAEL(f.Edge1,f.Edge2)}this.m_IntersectList.length=0};var rc=function(s){return s<0?Math.ceil(s-.5):Math.round(s)},sc=function(s){return s<0?Math.ceil(s-.5):Math.floor(s+.5)},oc=function(s){return s<0?-Math.round(Math.abs(s)):Math.round(s)},ts=function(s){return s<0?(s-=.5,s<-2147483648?Math.ceil(s):s|0):(s+=.5,s>2147483647?Math.floor(s):s|0)};r.msie?n.Clipper.Round=rc:r.chromium?n.Clipper.Round=oc:r.safari?n.Clipper.Round=ts:n.Clipper.Round=sc,n.Clipper.TopX=function(s,l){return l===s.Top.Y?s.Top.X:s.Bot.X+n.Clipper.Round(s.Dx*(l-s.Bot.Y))},n.Clipper.prototype.IntersectPoint=function(s,l,f){f.X=0,f.Y=0;var m,y;if(s.Dx===l.Dx){f.Y=s.Curr.Y,f.X=n.Clipper.TopX(s,f.Y);return}if(s.Delta.X===0)f.X=s.Bot.X,n.ClipperBase.IsHorizontal(l)?f.Y=l.Bot.Y:(y=l.Bot.Y-l.Bot.X/l.Dx,f.Y=n.Clipper.Round(f.X/l.Dx+y));else if(l.Delta.X===0)f.X=l.Bot.X,n.ClipperBase.IsHorizontal(s)?f.Y=s.Bot.Y:(m=s.Bot.Y-s.Bot.X/s.Dx,f.Y=n.Clipper.Round(f.X/s.Dx+m));else{m=s.Bot.X-s.Bot.Y*s.Dx,y=l.Bot.X-l.Bot.Y*l.Dx;var w=(y-m)/(s.Dx-l.Dx);f.Y=n.Clipper.Round(w),Math.abs(s.Dx)<Math.abs(l.Dx)?f.X=n.Clipper.Round(s.Dx*w+m):f.X=n.Clipper.Round(l.Dx*w+y)}if(f.Y<s.Top.Y||f.Y<l.Top.Y){if(s.Top.Y>l.Top.Y)return f.Y=s.Top.Y,f.X=n.Clipper.TopX(l,s.Top.Y),f.X<s.Top.X;f.Y=l.Top.Y,Math.abs(s.Dx)<Math.abs(l.Dx)?f.X=n.Clipper.TopX(s,f.Y):f.X=n.Clipper.TopX(l,f.Y)}f.Y>s.Curr.Y&&(f.Y=s.Curr.Y,Math.abs(s.Dx)>Math.abs(l.Dx)?f.X=n.Clipper.TopX(l,f.Y):f.X=n.Clipper.TopX(s,f.Y))},n.Clipper.prototype.ProcessEdgesAtTopOfScanbeam=function(s){for(var l=this.m_ActiveEdges;l!==null;){var f=this.IsMaxima(l,s);if(f){var m=this.GetMaximaPairEx(l);f=m===null||!n.ClipperBase.IsHorizontal(m)}if(f){this.StrictlySimple&&this.InsertMaxima(l.Top.X);var y=l.PrevInAEL;this.DoMaxima(l),y===null?l=this.m_ActiveEdges:l=y.NextInAEL}else{if(this.IsIntermediate(l,s)&&n.ClipperBase.IsHorizontal(l.NextInLML)?(l=this.UpdateEdgeIntoAEL(l),l.OutIdx>=0&&this.AddOutPt(l,l.Bot),this.AddEdgeToSEL(l)):(l.Curr.X=n.Clipper.TopX(l,s),l.Curr.Y=s),n.use_xyz&&(l.Top.Y===s?l.Curr.Z=l.Top.Z:l.Bot.Y===s?l.Curr.Z=l.Bot.Z:l.Curr.Z=0),this.StrictlySimple){var y=l.PrevInAEL;if(l.OutIdx>=0&&l.WindDelta!==0&&y!==null&&y.OutIdx>=0&&y.Curr.X===l.Curr.X&&y.WindDelta!==0){var w=new n.IntPoint1(l.Curr);n.use_xyz&&this.SetZ(w,y,l);var C=this.AddOutPt(y,w),z=this.AddOutPt(l,w);this.AddJoin(C,z,w)}}l=l.NextInAEL}}for(this.ProcessHorizontals(),this.m_Maxima=null,l=this.m_ActiveEdges;l!==null;){if(this.IsIntermediate(l,s)){var C=null;l.OutIdx>=0&&(C=this.AddOutPt(l,l.Top)),l=this.UpdateEdgeIntoAEL(l);var y=l.PrevInAEL,k=l.NextInAEL;if(y!==null&&y.Curr.X===l.Bot.X&&y.Curr.Y===l.Bot.Y&&C!==null&&y.OutIdx>=0&&y.Curr.Y===y.Top.Y&&n.ClipperBase.SlopesEqual5(l.Curr,l.Top,y.Curr,y.Top,this.m_UseFullRange)&&l.WindDelta!==0&&y.WindDelta!==0){var z=this.AddOutPt(ePrev2,l.Bot);this.AddJoin(C,z,l.Top)}else if(k!==null&&k.Curr.X===l.Bot.X&&k.Curr.Y===l.Bot.Y&&C!==null&&k.OutIdx>=0&&k.Curr.Y===k.Top.Y&&n.ClipperBase.SlopesEqual5(l.Curr,l.Top,k.Curr,k.Top,this.m_UseFullRange)&&l.WindDelta!==0&&k.WindDelta!==0){var z=this.AddOutPt(k,l.Bot);this.AddJoin(C,z,l.Top)}}l=l.NextInAEL}},n.Clipper.prototype.DoMaxima=function(s){var l=this.GetMaximaPairEx(s);if(l===null){s.OutIdx>=0&&this.AddOutPt(s,s.Top),this.DeleteFromAEL(s);return}for(var f=s.NextInAEL;f!==null&&f!==l;)this.IntersectEdges(s,f,s.Top),this.SwapPositionsInAEL(s,f),f=s.NextInAEL;s.OutIdx===-1&&l.OutIdx===-1?(this.DeleteFromAEL(s),this.DeleteFromAEL(l)):s.OutIdx>=0&&l.OutIdx>=0?(s.OutIdx>=0&&this.AddLocalMaxPoly(s,l,s.Top),this.DeleteFromAEL(s),this.DeleteFromAEL(l)):n.use_lines&&s.WindDelta===0?(s.OutIdx>=0&&(this.AddOutPt(s,s.Top),s.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(s),l.OutIdx>=0&&(this.AddOutPt(l,s.Top),l.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(l)):n.Error("DoMaxima error")},n.Clipper.ReversePaths=function(s){for(var l=0,f=s.length;l<f;l++)s[l].reverse()},n.Clipper.Orientation=function(s){return n.Clipper.Area(s)>=0},n.Clipper.prototype.PointCount=function(s){if(s===null)return 0;var l=0,f=s;do l++,f=f.Next;while(f!==s);return l},n.Clipper.prototype.BuildResult=function(s){n.Clear(s);for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var m=this.m_PolyOuts[l];if(m.Pts!==null){var y=m.Pts.Prev,w=this.PointCount(y);if(!(w<2)){for(var C=new Array(w),z=0;z<w;z++)C[z]=y.Pt,y=y.Prev;s.push(C)}}}},n.Clipper.prototype.BuildResult2=function(s){s.Clear();for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var m=this.m_PolyOuts[l],y=this.PointCount(m.Pts);if(!(m.IsOpen&&y<2||!m.IsOpen&&y<3)){this.FixHoleLinkage(m);var w=new n.PolyNode;s.m_AllPolys.push(w),m.PolyNode=w,w.m_polygon.length=y;for(var C=m.Pts.Prev,z=0;z<y;z++)w.m_polygon[z]=C.Pt,C=C.Prev}}for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var m=this.m_PolyOuts[l];m.PolyNode!==null&&(m.IsOpen?(m.PolyNode.IsOpen=!0,s.AddChild(m.PolyNode)):m.FirstLeft!==null&&m.FirstLeft.PolyNode!==null?m.FirstLeft.PolyNode.AddChild(m.PolyNode):s.AddChild(m.PolyNode))}},n.Clipper.prototype.FixupOutPolyline=function(s){for(var l=s.Pts,f=l.Prev;l!==f;)if(l=l.Next,n.IntPoint.op_Equality(l.Pt,l.Prev.Pt)){l===f&&(f=l.Prev);var m=l.Prev;m.Next=l.Next,l.Next.Prev=m,l=m}l===l.Prev&&(s.Pts=null)},n.Clipper.prototype.FixupOutPolygon=function(s){var l=null;s.BottomPt=null;for(var f=s.Pts,m=this.PreserveCollinear||this.StrictlySimple;;){if(f.Prev===f||f.Prev===f.Next){s.Pts=null;return}if(n.IntPoint.op_Equality(f.Pt,f.Next.Pt)||n.IntPoint.op_Equality(f.Pt,f.Prev.Pt)||n.ClipperBase.SlopesEqual4(f.Prev.Pt,f.Pt,f.Next.Pt,this.m_UseFullRange)&&(!m||!this.Pt2IsBetweenPt1AndPt3(f.Prev.Pt,f.Pt,f.Next.Pt)))l=null,f.Prev.Next=f.Next,f.Next.Prev=f.Prev,f=f.Prev;else{if(f===l)break;l===null&&(l=f),f=f.Next}}s.Pts=f},n.Clipper.prototype.DupOutPt=function(s,l){var f=new n.OutPt;return f.Pt.X=s.Pt.X,f.Pt.Y=s.Pt.Y,n.use_xyz&&(f.Pt.Z=s.Pt.Z),f.Idx=s.Idx,l?(f.Next=s.Next,f.Prev=s,s.Next.Prev=f,s.Next=f):(f.Prev=s.Prev,f.Next=s,s.Prev.Next=f,s.Prev=f),f},n.Clipper.prototype.GetOverlap=function(s,l,f,m,y){return s<l?f<m?(y.Left=Math.max(s,f),y.Right=Math.min(l,m)):(y.Left=Math.max(s,m),y.Right=Math.min(l,f)):f<m?(y.Left=Math.max(l,f),y.Right=Math.min(s,m)):(y.Left=Math.max(l,m),y.Right=Math.min(s,f)),y.Left<y.Right},n.Clipper.prototype.JoinHorz=function(s,l,f,m,y,w){var C=s.Pt.X>l.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight,z=f.Pt.X>m.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight;if(C===z)return!1;if(C===n.Direction.dLeftToRight){for(;s.Next.Pt.X<=y.X&&s.Next.Pt.X>=s.Pt.X&&s.Next.Pt.Y===y.Y;)s=s.Next;w&&s.Pt.X!==y.X&&(s=s.Next),l=this.DupOutPt(s,!w),n.IntPoint.op_Inequality(l.Pt,y)&&(s=l,s.Pt.X=y.X,s.Pt.Y=y.Y,n.use_xyz&&(s.Pt.Z=y.Z),l=this.DupOutPt(s,!w))}else{for(;s.Next.Pt.X>=y.X&&s.Next.Pt.X<=s.Pt.X&&s.Next.Pt.Y===y.Y;)s=s.Next;!w&&s.Pt.X!==y.X&&(s=s.Next),l=this.DupOutPt(s,w),n.IntPoint.op_Inequality(l.Pt,y)&&(s=l,s.Pt.X=y.X,s.Pt.Y=y.Y,n.use_xyz&&(s.Pt.Z=y.Z),l=this.DupOutPt(s,w))}if(z===n.Direction.dLeftToRight){for(;f.Next.Pt.X<=y.X&&f.Next.Pt.X>=f.Pt.X&&f.Next.Pt.Y===y.Y;)f=f.Next;w&&f.Pt.X!==y.X&&(f=f.Next),m=this.DupOutPt(f,!w),n.IntPoint.op_Inequality(m.Pt,y)&&(f=m,f.Pt.X=y.X,f.Pt.Y=y.Y,n.use_xyz&&(f.Pt.Z=y.Z),m=this.DupOutPt(f,!w))}else{for(;f.Next.Pt.X>=y.X&&f.Next.Pt.X<=f.Pt.X&&f.Next.Pt.Y===y.Y;)f=f.Next;!w&&f.Pt.X!==y.X&&(f=f.Next),m=this.DupOutPt(f,w),n.IntPoint.op_Inequality(m.Pt,y)&&(f=m,f.Pt.X=y.X,f.Pt.Y=y.Y,n.use_xyz&&(f.Pt.Z=y.Z),m=this.DupOutPt(f,w))}return C===n.Direction.dLeftToRight===w?(s.Prev=f,f.Next=s,l.Next=m,m.Prev=l):(s.Next=f,f.Prev=s,l.Prev=m,m.Next=l),!0},n.Clipper.prototype.JoinPoints=function(s,l,f){var m=s.OutPt1,y=new n.OutPt,w=s.OutPt2,C=new n.OutPt,z=s.OutPt1.Pt.Y===s.OffPt.Y;if(z&&n.IntPoint.op_Equality(s.OffPt,s.OutPt1.Pt)&&n.IntPoint.op_Equality(s.OffPt,s.OutPt2.Pt)){if(l!==f)return!1;for(y=s.OutPt1.Next;y!==m&&n.IntPoint.op_Equality(y.Pt,s.OffPt);)y=y.Next;var k=y.Pt.Y>s.OffPt.Y;for(C=s.OutPt2.Next;C!==w&&n.IntPoint.op_Equality(C.Pt,s.OffPt);)C=C.Next;var Q=C.Pt.Y>s.OffPt.Y;return k===Q?!1:k?(y=this.DupOutPt(m,!1),C=this.DupOutPt(w,!0),m.Prev=w,w.Next=m,y.Next=C,C.Prev=y,s.OutPt1=m,s.OutPt2=y,!0):(y=this.DupOutPt(m,!0),C=this.DupOutPt(w,!1),m.Next=w,w.Prev=m,y.Prev=C,C.Next=y,s.OutPt1=m,s.OutPt2=y,!0)}else if(z){for(y=m;m.Prev.Pt.Y===m.Pt.Y&&m.Prev!==y&&m.Prev!==w;)m=m.Prev;for(;y.Next.Pt.Y===y.Pt.Y&&y.Next!==m&&y.Next!==w;)y=y.Next;if(y.Next===m||y.Next===w)return!1;for(C=w;w.Prev.Pt.Y===w.Pt.Y&&w.Prev!==C&&w.Prev!==y;)w=w.Prev;for(;C.Next.Pt.Y===C.Pt.Y&&C.Next!==w&&C.Next!==m;)C=C.Next;if(C.Next===w||C.Next===m)return!1;var oe={Left:null,Right:null};if(!this.GetOverlap(m.Pt.X,y.Pt.X,w.Pt.X,C.Pt.X,oe))return!1;var ie=oe.Left,ce=oe.Right,ye=new n.IntPoint0,Ce;return m.Pt.X>=ie&&m.Pt.X<=ce?(ye.X=m.Pt.X,ye.Y=m.Pt.Y,n.use_xyz&&(ye.Z=m.Pt.Z),Ce=m.Pt.X>y.Pt.X):w.Pt.X>=ie&&w.Pt.X<=ce?(ye.X=w.Pt.X,ye.Y=w.Pt.Y,n.use_xyz&&(ye.Z=w.Pt.Z),Ce=w.Pt.X>C.Pt.X):y.Pt.X>=ie&&y.Pt.X<=ce?(ye.X=y.Pt.X,ye.Y=y.Pt.Y,n.use_xyz&&(ye.Z=y.Pt.Z),Ce=y.Pt.X>m.Pt.X):(ye.X=C.Pt.X,ye.Y=C.Pt.Y,n.use_xyz&&(ye.Z=C.Pt.Z),Ce=C.Pt.X>w.Pt.X),s.OutPt1=m,s.OutPt2=w,this.JoinHorz(m,y,w,C,ye,Ce)}else{for(y=m.Next;n.IntPoint.op_Equality(y.Pt,m.Pt)&&y!==m;)y=y.Next;var Ie=y.Pt.Y>m.Pt.Y||!n.ClipperBase.SlopesEqual4(m.Pt,y.Pt,s.OffPt,this.m_UseFullRange);if(Ie){for(y=m.Prev;n.IntPoint.op_Equality(y.Pt,m.Pt)&&y!==m;)y=y.Prev;if(y.Pt.Y>m.Pt.Y||!n.ClipperBase.SlopesEqual4(m.Pt,y.Pt,s.OffPt,this.m_UseFullRange))return!1}for(C=w.Next;n.IntPoint.op_Equality(C.Pt,w.Pt)&&C!==w;)C=C.Next;var Ze=C.Pt.Y>w.Pt.Y||!n.ClipperBase.SlopesEqual4(w.Pt,C.Pt,s.OffPt,this.m_UseFullRange);if(Ze){for(C=w.Prev;n.IntPoint.op_Equality(C.Pt,w.Pt)&&C!==w;)C=C.Prev;if(C.Pt.Y>w.Pt.Y||!n.ClipperBase.SlopesEqual4(w.Pt,C.Pt,s.OffPt,this.m_UseFullRange))return!1}return y===m||C===w||y===C||l===f&&Ie===Ze?!1:Ie?(y=this.DupOutPt(m,!1),C=this.DupOutPt(w,!0),m.Prev=w,w.Next=m,y.Next=C,C.Prev=y,s.OutPt1=m,s.OutPt2=y,!0):(y=this.DupOutPt(m,!0),C=this.DupOutPt(w,!1),m.Next=w,w.Prev=m,y.Prev=C,C.Next=y,s.OutPt1=m,s.OutPt2=y,!0)}},n.Clipper.GetBounds=function(s){for(var l=0,f=s.length;l<f&&s[l].length===0;)l++;if(l===f)return new n.IntRect(0,0,0,0);var m=new n.IntRect;for(m.left=s[l][0].X,m.right=m.left,m.top=s[l][0].Y,m.bottom=m.top;l<f;l++)for(var y=0,w=s[l].length;y<w;y++)s[l][y].X<m.left?m.left=s[l][y].X:s[l][y].X>m.right&&(m.right=s[l][y].X),s[l][y].Y<m.top?m.top=s[l][y].Y:s[l][y].Y>m.bottom&&(m.bottom=s[l][y].Y);return m},n.Clipper.prototype.GetBounds2=function(s){var l=s,f=new n.IntRect;for(f.left=s.Pt.X,f.right=s.Pt.X,f.top=s.Pt.Y,f.bottom=s.Pt.Y,s=s.Next;s!==l;)s.Pt.X<f.left&&(f.left=s.Pt.X),s.Pt.X>f.right&&(f.right=s.Pt.X),s.Pt.Y<f.top&&(f.top=s.Pt.Y),s.Pt.Y>f.bottom&&(f.bottom=s.Pt.Y),s=s.Next;return f},n.Clipper.PointInPolygon=function(s,l){var f=0,m=l.length;if(m<3)return 0;for(var y=l[0],w=1;w<=m;++w){var C=w===m?l[0]:l[w];if(C.Y===s.Y&&(C.X===s.X||y.Y===s.Y&&C.X>s.X==y.X<s.X))return-1;if(y.Y<s.Y!=C.Y<s.Y){if(y.X>=s.X)if(C.X>s.X)f=1-f;else{var z=(y.X-s.X)*(C.Y-s.Y)-(C.X-s.X)*(y.Y-s.Y);if(z===0)return-1;z>0==C.Y>y.Y&&(f=1-f)}else if(C.X>s.X){var z=(y.X-s.X)*(C.Y-s.Y)-(C.X-s.X)*(y.Y-s.Y);if(z===0)return-1;z>0==C.Y>y.Y&&(f=1-f)}}y=C}return f},n.Clipper.prototype.PointInPolygon=function(s,l){var f=0,m=l,y=s.X,w=s.Y,C=l.Pt.X,z=l.Pt.Y;do{l=l.Next;var k=l.Pt.X,Q=l.Pt.Y;if(Q===w&&(k===y||z===w&&k>y==C<y))return-1;if(z<w!=Q<w){if(C>=y)if(k>y)f=1-f;else{var oe=(C-y)*(Q-w)-(k-y)*(z-w);if(oe===0)return-1;oe>0==Q>z&&(f=1-f)}else if(k>y){var oe=(C-y)*(Q-w)-(k-y)*(z-w);if(oe===0)return-1;oe>0==Q>z&&(f=1-f)}}C=k,z=Q}while(m!==l);return f},n.Clipper.prototype.Poly2ContainsPoly1=function(s,l){var f=s;do{var m=this.PointInPolygon(f.Pt,l);if(m>=0)return m>0;f=f.Next}while(f!==s);return!0},n.Clipper.prototype.FixupFirstLefts1=function(s,l){for(var f,m,y=0,w=this.m_PolyOuts.length;y<w;y++)f=this.m_PolyOuts[y],m=n.Clipper.ParseFirstLeft(f.FirstLeft),f.Pts!==null&&m===s&&this.Poly2ContainsPoly1(f.Pts,l.Pts)&&(f.FirstLeft=l)},n.Clipper.prototype.FixupFirstLefts2=function(s,l){for(var f=l.FirstLeft,m,y,w=0,C=this.m_PolyOuts.length;w<C;w++)m=this.m_PolyOuts[w],!(m.Pts===null||m===l||m===s)&&(y=n.Clipper.ParseFirstLeft(m.FirstLeft),!(y!==f&&y!==s&&y!==l)&&(this.Poly2ContainsPoly1(m.Pts,s.Pts)?m.FirstLeft=s:this.Poly2ContainsPoly1(m.Pts,l.Pts)?m.FirstLeft=l:(m.FirstLeft===s||m.FirstLeft===l)&&(m.FirstLeft=f)))},n.Clipper.prototype.FixupFirstLefts3=function(s,l){for(var f,m,y=0,w=this.m_PolyOuts.length;y<w;y++)f=this.m_PolyOuts[y],m=n.Clipper.ParseFirstLeft(f.FirstLeft),f.Pts!==null&&m===s&&(f.FirstLeft=l)},n.Clipper.ParseFirstLeft=function(s){for(;s!==null&&s.Pts===null;)s=s.FirstLeft;return s},n.Clipper.prototype.JoinCommonEdges=function(){for(var s=0,l=this.m_Joins.length;s<l;s++){var f=this.m_Joins[s],m=this.GetOutRec(f.OutPt1.Idx),y=this.GetOutRec(f.OutPt2.Idx);if(!(m.Pts===null||y.Pts===null)&&!(m.IsOpen||y.IsOpen)){var w;m===y?w=m:this.OutRec1RightOfOutRec2(m,y)?w=y:this.OutRec1RightOfOutRec2(y,m)?w=m:w=this.GetLowermostRec(m,y),this.JoinPoints(f,m,y)&&(m===y?(m.Pts=f.OutPt1,m.BottomPt=null,y=this.CreateOutRec(),y.Pts=f.OutPt2,this.UpdateOutPtIdxs(y),this.Poly2ContainsPoly1(y.Pts,m.Pts)?(y.IsHole=!m.IsHole,y.FirstLeft=m,this.m_UsingPolyTree&&this.FixupFirstLefts2(y,m),(y.IsHole^this.ReverseSolution)==this.Area$1(y)>0&&this.ReversePolyPtLinks(y.Pts)):this.Poly2ContainsPoly1(m.Pts,y.Pts)?(y.IsHole=m.IsHole,m.IsHole=!y.IsHole,y.FirstLeft=m.FirstLeft,m.FirstLeft=y,this.m_UsingPolyTree&&this.FixupFirstLefts2(m,y),(m.IsHole^this.ReverseSolution)==this.Area$1(m)>0&&this.ReversePolyPtLinks(m.Pts)):(y.IsHole=m.IsHole,y.FirstLeft=m.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(m,y))):(y.Pts=null,y.BottomPt=null,y.Idx=m.Idx,m.IsHole=w.IsHole,w===y&&(m.FirstLeft=y.FirstLeft),y.FirstLeft=m,this.m_UsingPolyTree&&this.FixupFirstLefts3(y,m)))}}},n.Clipper.prototype.UpdateOutPtIdxs=function(s){var l=s.Pts;do l.Idx=s.Idx,l=l.Prev;while(l!==s.Pts)},n.Clipper.prototype.DoSimplePolygons=function(){for(var s=0;s<this.m_PolyOuts.length;){var l=this.m_PolyOuts[s++],f=l.Pts;if(!(f===null||l.IsOpen))do{for(var m=f.Next;m!==l.Pts;){if(n.IntPoint.op_Equality(f.Pt,m.Pt)&&m.Next!==f&&m.Prev!==f){var y=f.Prev,w=m.Prev;f.Prev=w,w.Next=f,m.Prev=y,y.Next=m,l.Pts=f;var C=this.CreateOutRec();C.Pts=m,this.UpdateOutPtIdxs(C),this.Poly2ContainsPoly1(C.Pts,l.Pts)?(C.IsHole=!l.IsHole,C.FirstLeft=l,this.m_UsingPolyTree&&this.FixupFirstLefts2(C,l)):this.Poly2ContainsPoly1(l.Pts,C.Pts)?(C.IsHole=l.IsHole,l.IsHole=!C.IsHole,C.FirstLeft=l.FirstLeft,l.FirstLeft=C,this.m_UsingPolyTree&&this.FixupFirstLefts2(l,C)):(C.IsHole=l.IsHole,C.FirstLeft=l.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(l,C)),m=f}m=m.Next}f=f.Next}while(f!==l.Pts)}},n.Clipper.Area=function(s){if(!Array.isArray(s))return 0;var l=s.length;if(l<3)return 0;for(var f=0,m=0,y=l-1;m<l;++m)f+=(s[y].X+s[m].X)*(s[y].Y-s[m].Y),y=m;return-f*.5},n.Clipper.prototype.Area=function(s){var l=s;if(s===null)return 0;var f=0;do f=f+(s.Prev.Pt.X+s.Pt.X)*(s.Prev.Pt.Y-s.Pt.Y),s=s.Next;while(s!==l);return f*.5},n.Clipper.prototype.Area$1=function(s){return this.Area(s.Pts)},n.Clipper.SimplifyPolygon=function(s,l){var f=new Array,m=new n.Clipper(0);return m.StrictlySimple=!0,m.AddPath(s,n.PolyType.ptSubject,!0),m.Execute(n.ClipType.ctUnion,f,l,l),f},n.Clipper.SimplifyPolygons=function(s,l){typeof l>"u"&&(l=n.PolyFillType.pftEvenOdd);var f=new Array,m=new n.Clipper(0);return m.StrictlySimple=!0,m.AddPaths(s,n.PolyType.ptSubject,!0),m.Execute(n.ClipType.ctUnion,f,l,l),f},n.Clipper.DistanceSqrd=function(s,l){var f=s.X-l.X,m=s.Y-l.Y;return f*f+m*m},n.Clipper.DistanceFromLineSqrd=function(s,l,f){var m=l.Y-f.Y,y=f.X-l.X,w=m*l.X+y*l.Y;return w=m*s.X+y*s.Y-w,w*w/(m*m+y*y)},n.Clipper.SlopesNearCollinear=function(s,l,f,m){return Math.abs(s.X-l.X)>Math.abs(s.Y-l.Y)?s.X>l.X==s.X<f.X?n.Clipper.DistanceFromLineSqrd(s,l,f)<m:l.X>s.X==l.X<f.X?n.Clipper.DistanceFromLineSqrd(l,s,f)<m:n.Clipper.DistanceFromLineSqrd(f,s,l)<m:s.Y>l.Y==s.Y<f.Y?n.Clipper.DistanceFromLineSqrd(s,l,f)<m:l.Y>s.Y==l.Y<f.Y?n.Clipper.DistanceFromLineSqrd(l,s,f)<m:n.Clipper.DistanceFromLineSqrd(f,s,l)<m},n.Clipper.PointsAreClose=function(s,l,f){var m=s.X-l.X,y=s.Y-l.Y;return m*m+y*y<=f},n.Clipper.ExcludeOp=function(s){var l=s.Prev;return l.Next=s.Next,s.Next.Prev=l,l.Idx=0,l},n.Clipper.CleanPolygon=function(s,l){typeof l>"u"&&(l=1.415);var f=s.length;if(f===0)return new Array;for(var m=new Array(f),y=0;y<f;++y)m[y]=new n.OutPt;for(var y=0;y<f;++y)m[y].Pt=s[y],m[y].Next=m[(y+1)%f],m[y].Next.Prev=m[y],m[y].Idx=0;for(var w=l*l,C=m[0];C.Idx===0&&C.Next!==C.Prev;)n.Clipper.PointsAreClose(C.Pt,C.Prev.Pt,w)?(C=n.Clipper.ExcludeOp(C),f--):n.Clipper.PointsAreClose(C.Prev.Pt,C.Next.Pt,w)?(n.Clipper.ExcludeOp(C.Next),C=n.Clipper.ExcludeOp(C),f-=2):n.Clipper.SlopesNearCollinear(C.Prev.Pt,C.Pt,C.Next.Pt,w)?(C=n.Clipper.ExcludeOp(C),f--):(C.Idx=1,C=C.Next);f<3&&(f=0);for(var z=new Array(f),y=0;y<f;++y)z[y]=new n.IntPoint1(C.Pt),C=C.Next;return m=null,z},n.Clipper.CleanPolygons=function(s,l){for(var f=new Array(s.length),m=0,y=s.length;m<y;m++)f[m]=n.Clipper.CleanPolygon(s[m],l);return f},n.Clipper.Minkowski=function(s,l,f,m){var y=m?1:0,w=s.length,C=l.length,z=new Array;if(f)for(var k=0;k<C;k++){for(var Q=new Array(w),oe=0,ie=s.length,ce=s[oe];oe<ie;oe++,ce=s[oe])Q[oe]=new n.IntPoint2(l[k].X+ce.X,l[k].Y+ce.Y);z.push(Q)}else for(var k=0;k<C;k++){for(var Q=new Array(w),oe=0,ie=s.length,ce=s[oe];oe<ie;oe++,ce=s[oe])Q[oe]=new n.IntPoint2(l[k].X-ce.X,l[k].Y-ce.Y);z.push(Q)}for(var ye=new Array,k=0;k<C-1+y;k++)for(var oe=0;oe<w;oe++){var Ce=new Array;Ce.push(z[k%C][oe%w]),Ce.push(z[(k+1)%C][oe%w]),Ce.push(z[(k+1)%C][(oe+1)%w]),Ce.push(z[k%C][(oe+1)%w]),n.Clipper.Orientation(Ce)||Ce.reverse(),ye.push(Ce)}return ye},n.Clipper.MinkowskiSum=function(s,l,f){if(l[0]instanceof Array){for(var y=l,C=new n.Paths,w=new n.Clipper,z=0;z<y.length;++z){var k=n.Clipper.Minkowski(s,y[z],!0,f);if(w.AddPaths(k,n.PolyType.ptSubject,!0),f){var m=n.Clipper.TranslatePath(y[z],s[0]);w.AddPath(m,n.PolyType.ptClip,!0)}}return w.Execute(n.ClipType.ctUnion,C,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),C}else{var m=l,y=n.Clipper.Minkowski(s,m,!0,f),w=new n.Clipper;return w.AddPaths(y,n.PolyType.ptSubject,!0),w.Execute(n.ClipType.ctUnion,y,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),y}},n.Clipper.TranslatePath=function(s,l){for(var f=new n.Path,m=0;m<s.length;m++)f.push(new n.IntPoint2(s[m].X+l.X,s[m].Y+l.Y));return f},n.Clipper.MinkowskiDiff=function(s,l){var f=n.Clipper.Minkowski(s,l,!1,!0),m=new n.Clipper;return m.AddPaths(f,n.PolyType.ptSubject,!0),m.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),f},n.Clipper.PolyTreeToPaths=function(s){var l=new Array;return n.Clipper.AddPolyNodeToPaths(s,n.Clipper.NodeType.ntAny,l),l},n.Clipper.AddPolyNodeToPaths=function(s,l,f){var m=!0;switch(l){case n.Clipper.NodeType.ntOpen:return;case n.Clipper.NodeType.ntClosed:m=!s.IsOpen;break;default:break}s.m_polygon.length>0&&m&&f.push(s.m_polygon);for(var y=0,w=s.Childs(),C=w.length,z=w[y];y<C;y++,z=w[y])n.Clipper.AddPolyNodeToPaths(z,l,f)},n.Clipper.OpenPathsFromPolyTree=function(s){for(var l=new n.Paths,f=0,m=s.ChildCount();f<m;f++)s.Childs()[f].IsOpen&&l.push(s.Childs()[f].m_polygon);return l},n.Clipper.ClosedPathsFromPolyTree=function(s){var l=new n.Paths;return n.Clipper.AddPolyNodeToPaths(s,n.Clipper.NodeType.ntClosed,l),l},nr(n.Clipper,n.ClipperBase),n.Clipper.NodeType={ntAny:0,ntOpen:1,ntClosed:2},n.ClipperOffset=function(s,l){typeof s>"u"&&(s=2),typeof l>"u"&&(l=n.ClipperOffset.def_arc_tolerance),this.m_destPolys=new n.Paths,this.m_srcPoly=new n.Path,this.m_destPoly=new n.Path,this.m_normals=new Array,this.m_delta=0,this.m_sinA=0,this.m_sin=0,this.m_cos=0,this.m_miterLim=0,this.m_StepsPerRad=0,this.m_lowest=new n.IntPoint0,this.m_polyNodes=new n.PolyNode,this.MiterLimit=s,this.ArcTolerance=l,this.m_lowest.X=-1},n.ClipperOffset.two_pi=6.28318530717959,n.ClipperOffset.def_arc_tolerance=.25,n.ClipperOffset.prototype.Clear=function(){n.Clear(this.m_polyNodes.Childs()),this.m_lowest.X=-1},n.ClipperOffset.Round=n.Clipper.Round,n.ClipperOffset.prototype.AddPath=function(s,l,f){var m=s.length-1;if(!(m<0)){var y=new n.PolyNode;if(y.m_jointype=l,y.m_endtype=f,f===n.EndType.etClosedLine||f===n.EndType.etClosedPolygon)for(;m>0&&n.IntPoint.op_Equality(s[0],s[m]);)m--;y.m_polygon.push(s[0]);for(var w=0,C=0,z=1;z<=m;z++)n.IntPoint.op_Inequality(y.m_polygon[w],s[z])&&(w++,y.m_polygon.push(s[z]),(s[z].Y>y.m_polygon[C].Y||s[z].Y===y.m_polygon[C].Y&&s[z].X<y.m_polygon[C].X)&&(C=w));if(!(f===n.EndType.etClosedPolygon&&w<2)&&(this.m_polyNodes.AddChild(y),f===n.EndType.etClosedPolygon))if(this.m_lowest.X<0)this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,C);else{var k=this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];(y.m_polygon[C].Y>k.Y||y.m_polygon[C].Y===k.Y&&y.m_polygon[C].X<k.X)&&(this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,C))}}},n.ClipperOffset.prototype.AddPaths=function(s,l,f){for(var m=0,y=s.length;m<y;m++)this.AddPath(s[m],l,f)},n.ClipperOffset.prototype.FixOrientations=function(){if(this.m_lowest.X>=0&&!n.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon))for(var s=0;s<this.m_polyNodes.ChildCount();s++){var l=this.m_polyNodes.Childs()[s];(l.m_endtype===n.EndType.etClosedPolygon||l.m_endtype===n.EndType.etClosedLine&&n.Clipper.Orientation(l.m_polygon))&&l.m_polygon.reverse()}else for(var s=0;s<this.m_polyNodes.ChildCount();s++){var l=this.m_polyNodes.Childs()[s];l.m_endtype===n.EndType.etClosedLine&&!n.Clipper.Orientation(l.m_polygon)&&l.m_polygon.reverse()}},n.ClipperOffset.GetUnitNormal=function(s,l){var f=l.X-s.X,m=l.Y-s.Y;if(f===0&&m===0)return new n.DoublePoint2(0,0);var y=1/Math.sqrt(f*f+m*m);return f*=y,m*=y,new n.DoublePoint2(m,-f)},n.ClipperOffset.prototype.DoOffset=function(s){if(this.m_destPolys=new Array,this.m_delta=s,n.ClipperBase.near_zero(s)){for(var l=0;l<this.m_polyNodes.ChildCount();l++){var f=this.m_polyNodes.Childs()[l];f.m_endtype===n.EndType.etClosedPolygon&&this.m_destPolys.push(f.m_polygon)}return}this.MiterLimit>2?this.m_miterLim=2/(this.MiterLimit*this.MiterLimit):this.m_miterLim=.5;var m;this.ArcTolerance<=0?m=n.ClipperOffset.def_arc_tolerance:this.ArcTolerance>Math.abs(s)*n.ClipperOffset.def_arc_tolerance?m=Math.abs(s)*n.ClipperOffset.def_arc_tolerance:m=this.ArcTolerance;var y=3.14159265358979/Math.acos(1-m/Math.abs(s));this.m_sin=Math.sin(n.ClipperOffset.two_pi/y),this.m_cos=Math.cos(n.ClipperOffset.two_pi/y),this.m_StepsPerRad=y/n.ClipperOffset.two_pi,s<0&&(this.m_sin=-this.m_sin);for(var l=0;l<this.m_polyNodes.ChildCount();l++){var f=this.m_polyNodes.Childs()[l];this.m_srcPoly=f.m_polygon;var w=this.m_srcPoly.length;if(!(w===0||s<=0&&(w<3||f.m_endtype!==n.EndType.etClosedPolygon))){if(this.m_destPoly=new Array,w===1){if(f.m_jointype===n.JoinType.jtRound)for(var C=1,z=0,k=1;k<=y;k++){this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+C*s),n.ClipperOffset.Round(this.m_srcPoly[0].Y+z*s)));var Q=C;C=C*this.m_cos-this.m_sin*z,z=Q*this.m_sin+z*this.m_cos}else for(var C=-1,z=-1,k=0;k<4;++k)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+C*s),n.ClipperOffset.Round(this.m_srcPoly[0].Y+z*s))),C<0?C=1:z<0?z=1:C=-1;this.m_destPolys.push(this.m_destPoly);continue}this.m_normals.length=0;for(var k=0;k<w-1;k++)this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[k],this.m_srcPoly[k+1]));if(f.m_endtype===n.EndType.etClosedLine||f.m_endtype===n.EndType.etClosedPolygon?this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[w-1],this.m_srcPoly[0])):this.m_normals.push(new n.DoublePoint1(this.m_normals[w-2])),f.m_endtype===n.EndType.etClosedPolygon){for(var oe=w-1,k=0;k<w;k++)oe=this.OffsetPoint(k,oe,f.m_jointype);this.m_destPolys.push(this.m_destPoly)}else if(f.m_endtype===n.EndType.etClosedLine){for(var oe=w-1,k=0;k<w;k++)oe=this.OffsetPoint(k,oe,f.m_jointype);this.m_destPolys.push(this.m_destPoly),this.m_destPoly=new Array;for(var ie=this.m_normals[w-1],k=w-1;k>0;k--)this.m_normals[k]=new n.DoublePoint2(-this.m_normals[k-1].X,-this.m_normals[k-1].Y);this.m_normals[0]=new n.DoublePoint2(-ie.X,-ie.Y),oe=0;for(var k=w-1;k>=0;k--)oe=this.OffsetPoint(k,oe,f.m_jointype);this.m_destPolys.push(this.m_destPoly)}else{for(var oe=0,k=1;k<w-1;++k)oe=this.OffsetPoint(k,oe,f.m_jointype);var ce;if(f.m_endtype===n.EndType.etOpenButt){var k=w-1;ce=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[k].X+this.m_normals[k].X*s),n.ClipperOffset.Round(this.m_srcPoly[k].Y+this.m_normals[k].Y*s)),this.m_destPoly.push(ce),ce=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[k].X-this.m_normals[k].X*s),n.ClipperOffset.Round(this.m_srcPoly[k].Y-this.m_normals[k].Y*s)),this.m_destPoly.push(ce)}else{var k=w-1;oe=w-2,this.m_sinA=0,this.m_normals[k]=new n.DoublePoint2(-this.m_normals[k].X,-this.m_normals[k].Y),f.m_endtype===n.EndType.etOpenSquare?this.DoSquare(k,oe):this.DoRound(k,oe)}for(var k=w-1;k>0;k--)this.m_normals[k]=new n.DoublePoint2(-this.m_normals[k-1].X,-this.m_normals[k-1].Y);this.m_normals[0]=new n.DoublePoint2(-this.m_normals[1].X,-this.m_normals[1].Y),oe=w-1;for(var k=oe-1;k>0;--k)oe=this.OffsetPoint(k,oe,f.m_jointype);f.m_endtype===n.EndType.etOpenButt?(ce=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X-this.m_normals[0].X*s),n.ClipperOffset.Round(this.m_srcPoly[0].Y-this.m_normals[0].Y*s)),this.m_destPoly.push(ce),ce=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+this.m_normals[0].X*s),n.ClipperOffset.Round(this.m_srcPoly[0].Y+this.m_normals[0].Y*s)),this.m_destPoly.push(ce)):(oe=1,this.m_sinA=0,f.m_endtype===n.EndType.etOpenSquare?this.DoSquare(0,1):this.DoRound(0,1)),this.m_destPolys.push(this.m_destPoly)}}}},n.ClipperOffset.prototype.Execute=function(){var s=arguments,l=s[0]instanceof n.PolyTree;if(l){var f=s[0],m=s[1];f.Clear(),this.FixOrientations(),this.DoOffset(m);var y=new n.Clipper(0);if(y.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),m>0)y.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var w=n.Clipper.GetBounds(this.m_destPolys),C=new n.Path;if(C.push(new n.IntPoint2(w.left-10,w.bottom+10)),C.push(new n.IntPoint2(w.right+10,w.bottom+10)),C.push(new n.IntPoint2(w.right+10,w.top-10)),C.push(new n.IntPoint2(w.left-10,w.top-10)),y.AddPath(C,n.PolyType.ptSubject,!0),y.ReverseSolution=!0,y.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),f.ChildCount()===1&&f.Childs()[0].ChildCount()>0){var z=f.Childs()[0];f.Childs()[0]=z.Childs()[0],f.Childs()[0].m_Parent=f;for(var k=1;k<z.ChildCount();k++)f.AddChild(z.Childs()[k])}else f.Clear()}}else{var f=s[0],m=s[1];n.Clear(f),this.FixOrientations(),this.DoOffset(m);var y=new n.Clipper(0);if(y.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),m>0)y.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var w=n.Clipper.GetBounds(this.m_destPolys),C=new n.Path;C.push(new n.IntPoint2(w.left-10,w.bottom+10)),C.push(new n.IntPoint2(w.right+10,w.bottom+10)),C.push(new n.IntPoint2(w.right+10,w.top-10)),C.push(new n.IntPoint2(w.left-10,w.top-10)),y.AddPath(C,n.PolyType.ptSubject,!0),y.ReverseSolution=!0,y.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),f.length>0&&f.splice(0,1)}}},n.ClipperOffset.prototype.OffsetPoint=function(s,l,f){if(this.m_sinA=this.m_normals[l].X*this.m_normals[s].Y-this.m_normals[s].X*this.m_normals[l].Y,Math.abs(this.m_sinA*this.m_delta)<1){var m=this.m_normals[l].X*this.m_normals[s].X+this.m_normals[s].Y*this.m_normals[l].Y;if(m>0)return this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_normals[l].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_normals[l].Y*this.m_delta))),l}else this.m_sinA>1?this.m_sinA=1:this.m_sinA<-1&&(this.m_sinA=-1);if(this.m_sinA*this.m_delta<0)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_normals[l].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_normals[l].Y*this.m_delta))),this.m_destPoly.push(new n.IntPoint1(this.m_srcPoly[s])),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_normals[s].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_normals[s].Y*this.m_delta)));else switch(f){case n.JoinType.jtMiter:{var y=1+(this.m_normals[s].X*this.m_normals[l].X+this.m_normals[s].Y*this.m_normals[l].Y);y>=this.m_miterLim?this.DoMiter(s,l,y):this.DoSquare(s,l);break}case n.JoinType.jtSquare:this.DoSquare(s,l);break;case n.JoinType.jtRound:this.DoRound(s,l);break}return l=s,l},n.ClipperOffset.prototype.DoSquare=function(s,l){var f=Math.tan(Math.atan2(this.m_sinA,this.m_normals[l].X*this.m_normals[s].X+this.m_normals[l].Y*this.m_normals[s].Y)/4);this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_delta*(this.m_normals[l].X-this.m_normals[l].Y*f)),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_delta*(this.m_normals[l].Y+this.m_normals[l].X*f)))),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_delta*(this.m_normals[s].X+this.m_normals[s].Y*f)),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_delta*(this.m_normals[s].Y-this.m_normals[s].X*f))))},n.ClipperOffset.prototype.DoMiter=function(s,l,f){var m=this.m_delta/f;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+(this.m_normals[l].X+this.m_normals[s].X)*m),n.ClipperOffset.Round(this.m_srcPoly[s].Y+(this.m_normals[l].Y+this.m_normals[s].Y)*m)))},n.ClipperOffset.prototype.DoRound=function(s,l){for(var f=Math.atan2(this.m_sinA,this.m_normals[l].X*this.m_normals[s].X+this.m_normals[l].Y*this.m_normals[s].Y),m=Math.max(n.Cast_Int32(n.ClipperOffset.Round(this.m_StepsPerRad*Math.abs(f))),1),y=this.m_normals[l].X,w=this.m_normals[l].Y,C,z=0;z<m;++z)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+y*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+w*this.m_delta))),C=y,y=y*this.m_cos-this.m_sin*w,w=C*this.m_sin+w*this.m_cos;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_normals[s].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_normals[s].Y*this.m_delta)))},n.Error=function(s){try{throw new Error(s)}catch(l){alert(l.message)}},n.JS={},n.JS.AreaOfPolygon=function(s,l){return l||(l=1),n.Clipper.Area(s)/(l*l)},n.JS.AreaOfPolygons=function(s,l){l||(l=1);for(var f=0,m=0;m<s.length;m++)f+=n.Clipper.Area(s[m]);return f/(l*l)},n.JS.BoundsOfPath=function(s,l){return n.JS.BoundsOfPaths([s],l)},n.JS.BoundsOfPaths=function(s,l){l||(l=1);var f=n.Clipper.GetBounds(s);return f.left/=l,f.bottom/=l,f.right/=l,f.top/=l,f},n.JS.Clean=function(m,l){if(!(m instanceof Array))return[];var f=m[0]instanceof Array,m=n.JS.Clone(m);if(typeof l!="number"||l===null)return n.Error("Delta is not a number in Clean()."),m;if(m.length===0||m.length===1&&m[0].length===0||l<0)return m;f||(m=[m]);for(var y=m.length,w,C,z,k,Q,oe,ie,ce=[],ye=0;ye<y;ye++)if(C=m[ye],w=C.length,w!==0){if(w<3){z=C,ce.push(z);continue}for(z=C,k=l*l,Q=C[0],oe=1,ie=1;ie<w;ie++)(C[ie].X-Q.X)*(C[ie].X-Q.X)+(C[ie].Y-Q.Y)*(C[ie].Y-Q.Y)<=k||(z[oe]=C[ie],Q=C[ie],oe++);Q=C[oe-1],(C[0].X-Q.X)*(C[0].X-Q.X)+(C[0].Y-Q.Y)*(C[0].Y-Q.Y)<=k&&oe--,oe<w&&z.splice(oe,w-oe),z.length&&ce.push(z)}return!f&&ce.length?ce=ce[0]:!f&&ce.length===0?ce=[]:f&&ce.length===0&&(ce=[[]]),ce},n.JS.Clone=function(s){if(!(s instanceof Array))return[];if(s.length===0)return[];if(s.length===1&&s[0].length===0)return[[]];var l=s[0]instanceof Array;l||(s=[s]);var f=s.length,m,y,w,C,z=new Array(f);for(y=0;y<f;y++){for(m=s[y].length,C=new Array(m),w=0;w<m;w++)C[w]={X:s[y][w].X,Y:s[y][w].Y};z[y]=C}return l||(z=z[0]),z},n.JS.Lighten=function(s,l){if(!(s instanceof Array))return[];if(typeof l!="number"||l===null)return n.Error("Tolerance is not a number in Lighten()."),n.JS.Clone(s);if(s.length===0||s.length===1&&s[0].length===0||l<0)return n.JS.Clone(s);var f=s[0]instanceof Array;f||(s=[s]);var m,y,w,C,z,k,Q,oe,ie,ce,ye,Ce,Ie,Ze,Mt,jt,Un,ac=s.length,lc=l*l,kn=[];for(m=0;m<ac;m++)if(w=s[m],k=w.length,k!==0){for(C=0;C<1e6;C++){for(z=[],k=w.length,w[k-1].X!==w[0].X||w[k-1].Y!==w[0].Y?(Ce=1,w.push({X:w[0].X,Y:w[0].Y}),k=w.length):Ce=0,ye=[],y=0;y<k-2;y++)Q=w[y],ie=w[y+1],oe=w[y+2],jt=Q.X,Un=Q.Y,Ie=oe.X-jt,Ze=oe.Y-Un,(Ie!==0||Ze!==0)&&(Mt=((ie.X-jt)*Ie+(ie.Y-Un)*Ze)/(Ie*Ie+Ze*Ze),Mt>1?(jt=oe.X,Un=oe.Y):Mt>0&&(jt+=Ie*Mt,Un+=Ze*Mt)),Ie=ie.X-jt,Ze=ie.Y-Un,ce=Ie*Ie+Ze*Ze,ce<=lc&&(ye[y+1]=1,y++);for(z.push({X:w[0].X,Y:w[0].Y}),y=1;y<k-1;y++)ye[y]||z.push({X:w[y].X,Y:w[y].Y});if(z.push({X:w[k-1].X,Y:w[k-1].Y}),Ce&&w.pop(),ye.length)w=z;else break}k=z.length,z[k-1].X===z[0].X&&z[k-1].Y===z[0].Y&&z.pop(),z.length>2&&kn.push(z)}return f||(kn=kn[0]),typeof kn>"u"&&(kn=[]),kn},n.JS.PerimeterOfPath=function(s,l,f){if(typeof s>"u")return 0;var m=Math.sqrt,y=0,w,C,z=0,k=0,Q=0,oe=0,ie=s.length;if(ie<2)return 0;for(l&&(s[ie]=s[0],ie++);--ie;)w=s[ie],z=w.X,k=w.Y,C=s[ie-1],Q=C.X,oe=C.Y,y+=m((z-Q)*(z-Q)+(k-oe)*(k-oe));return l&&s.pop(),y/f},n.JS.PerimeterOfPaths=function(s,l,f){f||(f=1);for(var m=0,y=0;y<s.length;y++)m+=n.JS.PerimeterOfPath(s[y],l,f);return m},n.JS.ScaleDownPath=function(s,l){var f,m;for(l||(l=1),f=s.length;f--;)m=s[f],m.X=m.X/l,m.Y=m.Y/l},n.JS.ScaleDownPaths=function(s,l){var f,m,y;for(l||(l=1),f=s.length;f--;)for(m=s[f].length;m--;)y=s[f][m],y.X=y.X/l,y.Y=y.Y/l},n.JS.ScaleUpPath=function(s,l){var f,m,y=Math.round;for(l||(l=1),f=s.length;f--;)m=s[f],m.X=y(m.X*l),m.Y=y(m.Y*l)},n.JS.ScaleUpPaths=function(s,l){var f,m,y,w=Math.round;for(l||(l=1),f=s.length;f--;)for(m=s[f].length;m--;)y=s[f][m],y.X=w(y.X*l),y.Y=w(y.Y*l)},n.ExPolygons=function(){return[]},n.ExPolygon=function(){this.outer=null,this.holes=null},n.JS.AddOuterPolyNodeToExPolygons=function(s,l){var f=new n.ExPolygon;f.outer=s.Contour();var m=s.Childs(),y=m.length;f.holes=new Array(y);var w,C,z,k,Q,oe;for(z=0;z<y;z++)for(w=m[z],f.holes[z]=w.Contour(),k=0,Q=w.Childs(),oe=Q.length;k<oe;k++)C=Q[k],n.JS.AddOuterPolyNodeToExPolygons(C,l);l.push(f)},n.JS.ExPolygonsToPaths=function(s){var l,f,m,y,w=new n.Paths;for(l=0,m=s.length;l<m;l++)for(w.push(s[l].outer),f=0,y=s[l].holes.length;f<y;f++)w.push(s[l].holes[f]);return w},n.JS.PolyTreeToExPolygons=function(s){var l=new n.ExPolygons,f,m,y,w;for(m=0,y=s.Childs(),w=y.length;m<w;m++)f=y[m],n.JS.AddOuterPolyNodeToExPolygons(f,l);return l}})()});var Uf=W(()=>{});var Jt=W(()=>{Uf()});function kf(n){return n.frame?Object.fromEntries(["u","v","n"].map(e=>[e,new B(...n.frame[e])])):n.plane==="XZ"?{u:new B(1,0,0),v:new B(0,0,-1),n:new B(0,1,0)}:n.plane==="YZ"?{u:new B(0,0,-1),v:new B(0,1,0),n:new B(1,0,0)}:{u:new B(1,0,0),v:new B(0,1,0),n:new B(0,0,1)}}function dl(n){if(!n||["u","v","n"].some(r=>!Array.isArray(n[r])||n[r].length!==3||n[r].some(o=>!Number.isFinite(o))))throw Error("\u4F5C\u56F3\u5E73\u9762\u304C\u4E0D\u6B63\u3067\u3059");let{u:e,v:t,n:i}=kf({frame:n});if([e,t,i].some(r=>Math.abs(r.length()-1)>1e-5)||e.clone().cross(t).distanceTo(i)>1e-5)throw Error("\u4F5C\u56F3\u5E73\u9762\u306E\u8EF8\u304C\u4E0D\u6B63\u3067\u3059")}var wS,ks=W(()=>{wS=Dh(Zm(),1);ze();Jt()});function ES(n){if(!n||!Xs(n.origin))throw Error("\u57FA\u6E96\u9762\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return dl(n),{origin:[...n.origin],...Object.fromEntries(["u","v","n"].map(e=>[e,[...n[e]]]))}}function AS(n){if(n.kind==="extrusion"&&["cut","join"].includes(n.operation)&&["circle","rect"].includes(n.profile)&&["XY","XZ","YZ","CUSTOM"].includes(n.plane)&&!n.region&&!n.barrier&&!n.untilSolid&&!n.faceBatch&&!n.throughAll&&!n.endPlane&&!n.gridExtentPlane&&!n.targetBodies?.length&&!n.targetAllBodies&&!n.cutAllBodies&&!n.machiningSuppressed){if(!Xs([n.x,n.y,n.z])||!Number.isFinite(n.depth)||!n.target)throw Error("\u62BC\u3057\u51FA\u3057\u306E\u4F4D\u7F6E\u30FB\u8DDD\u96E2\u30FB\u5BFE\u8C61\u304C\u4E0D\u6B63\u3067\u3059\u3002");n.frame&&dl(n.frame);let t=structuredClone(n);for(let i of["cadResult","dimensionLinks","sourceSketchIds","sketchConstraints","bodyNames","bodyColors","bodyAppearance","bodyFaceColors"])delete t[i];return{kind:"extrusion",feature:t}}let e=n.kind==="cadop"&&n.spec;if(e&&["fillet","chamfer","shell"].includes(e.type)&&!e.face&&!e.targets?.length&&!e.partialMode&&!e.suppressed&&!n.machiningSuppressed){let t=structuredClone(e);if(t.edges?.some(i=>i.bodyId&&i.bodyId!==t.target)||t.faces?.some(i=>i.bodyId&&i.bodyId!==t.target))throw Error("\u8907\u6570\u90E8\u54C1\u306B\u307E\u305F\u304C\u308B\u5DE5\u7A0B\u306F\u767B\u9332\u3067\u304D\u307E\u305B\u3093\u3002");for(let i of[...t.edges||[],...t.faces||[]]){if(!Xs(i.point))throw Error("\u52A0\u5DE5\u53C2\u7167\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(i.normal&&!Xs(i.normal))throw Error("\u52A0\u5DE5\u53C2\u7167\u306E\u5411\u304D\u304C\u4E0D\u6B63\u3067\u3059\u3002")}return{kind:"cadop",spec:t}}throw Error("\u3053\u306E\u5DE5\u7A0B\u306F\u624B\u9806\u767B\u9332\u306E\u5BFE\u8C61\u5916\u3067\u3059\u3002\u56FA\u5B9A\u8DDD\u96E2\u306E\u5186\u30FB\u9577\u65B9\u5F62\u306E\u5207\u308A\u53D6\u308A\u30FB\u7D50\u5408\uFF08\u7A74\u30FB\u5EA7\u3050\u308A\u3092\u542B\u3080\uFF09\u3001\u8FBA\u6307\u5B9A\u307E\u305F\u306F\u5168\u8FBA\u306E\u9762\u53D6\u308A\u30FB\u30D5\u30A3\u30EC\u30C3\u30C8\u3001\u30B7\u30A7\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}function qm(n){if(!n||typeof n.id!="string"||!n.id||n.id.length>100||typeof n.name!="string"||!n.name.trim()||n.name.length>60||!Xs(n.origin)||!Array.isArray(n.steps)||!n.steps.length||n.steps.length>12)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.steps.map(t=>AS(t.kind==="extrusion"?t.feature:{kind:"cadop",spec:t.spec}));if(JSON.stringify(e).length>1e5)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u30C7\u30FC\u30BF\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002");return{id:n.id,name:n.name.trim(),origin:[...n.origin],...n.frame?{frame:ES(n.frame)}:{},steps:e}}var Xs,Jm=W(()=>{ks();Xs=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&Math.abs(e)<=1e6)});function TS(n={}){if(n??={},typeof n!="object"||Array.isArray(n))throw Error("\u8A2D\u8A08\u8A2D\u5B9A\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.recipes??[];if(!Array.isArray(e)||e.length>30)throw Error("\u52A0\u5DE5\u624B\u9806\u306F30\u4EF6\u307E\u3067\u3067\u3059\u3002");let t={version:1,dimensionRules:Wm(n.dimensionRules??{}),recipes:e.map(qm)};if(new Set(t.recipes.map(i=>i.id)).size!==e.length)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u8B58\u5225\u5B50\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059\u3002");return t}var pB,jm=W(()=>{Ym();Jm();pB=TS()});var Xf=W(()=>{});var $m=W(()=>{Jt()});var Km=W(()=>{Jt()});var Qm=W(()=>{});var Vf=W(()=>{Jt()});var Hf=W(()=>{Jt();ks()});var Wf=W(()=>{Qm();Jt();Uf();Vf();Hf()});var e_=W(()=>{Wf();Hf();Vf()});var t_=W(()=>{Jt();e_()});var n_=W(()=>{Jt();$m();Km();t_()});var ci=rt(Xi=>{var Yf,RS=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];Xi.getSymbolSize=function(e){if(!e)throw new Error('"version" cannot be null or undefined');if(e<1||e>40)throw new Error('"version" should be in range from 1 to 40');return e*4+17};Xi.getSymbolTotalCodewords=function(e){return RS[e]};Xi.getBCHDigit=function(n){let e=0;for(;n!==0;)e++,n>>>=1;return e};Xi.setToSJISFunction=function(e){if(typeof e!="function")throw new Error('"toSJISFunc" is not a valid function.');Yf=e};Xi.isKanjiModeEnabled=function(){return typeof Yf<"u"};Xi.toSJIS=function(e){return Yf(e)}});var pl=rt(nn=>{nn.L={bit:1};nn.M={bit:0};nn.Q={bit:3};nn.H={bit:2};function LS(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"l":case"low":return nn.L;case"m":case"medium":return nn.M;case"q":case"quartile":return nn.Q;case"h":case"high":return nn.H;default:throw new Error("Unknown EC Level: "+n)}}nn.isValid=function(e){return e&&typeof e.bit<"u"&&e.bit>=0&&e.bit<4};nn.from=function(e,t){if(nn.isValid(e))return e;try{return LS(e)}catch{return t}}});var s_=rt((tO,r_)=>{function i_(){this.buffer=[],this.length=0}i_.prototype={get:function(n){let e=Math.floor(n/8);return(this.buffer[e]>>>7-n%8&1)===1},put:function(n,e){for(let t=0;t<e;t++)this.putBit((n>>>e-t-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(n){let e=Math.floor(this.length/8);this.buffer.length<=e&&this.buffer.push(0),n&&(this.buffer[e]|=128>>>this.length%8),this.length++}};r_.exports=i_});var a_=rt((nO,o_)=>{function Vs(n){if(!n||n<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=n,this.data=new Uint8Array(n*n),this.reservedBit=new Uint8Array(n*n)}Vs.prototype.set=function(n,e,t,i){let r=n*this.size+e;this.data[r]=t,i&&(this.reservedBit[r]=!0)};Vs.prototype.get=function(n,e){return this.data[n*this.size+e]};Vs.prototype.xor=function(n,e,t){this.data[n*this.size+e]^=t};Vs.prototype.isReserved=function(n,e){return this.reservedBit[n*this.size+e]};o_.exports=Vs});var l_=rt(ml=>{var NS=ci().getSymbolSize;ml.getRowColCoords=function(e){if(e===1)return[];let t=Math.floor(e/7)+2,i=NS(e),r=i===145?26:Math.ceil((i-13)/(2*t-2))*2,o=[i-7];for(let a=1;a<t-1;a++)o[a]=o[a-1]-r;return o.push(6),o.reverse()};ml.getPositions=function(e){let t=[],i=ml.getRowColCoords(e),r=i.length;for(let o=0;o<r;o++)for(let a=0;a<r;a++)o===0&&a===0||o===0&&a===r-1||o===r-1&&a===0||t.push([i[o],i[a]]);return t}});var f_=rt(u_=>{var DS=ci().getSymbolSize,c_=7;u_.getPositions=function(e){let t=DS(e);return[[0,0],[t-c_,0],[0,t-c_]]}});var h_=rt(Qe=>{Qe.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var Vi={N1:3,N2:3,N3:40,N4:10};Qe.isValid=function(e){return e!=null&&e!==""&&!isNaN(e)&&e>=0&&e<=7};Qe.from=function(e){return Qe.isValid(e)?parseInt(e,10):void 0};Qe.getPenaltyN1=function(e){let t=e.size,i=0,r=0,o=0,a=null,c=null;for(let u=0;u<t;u++){r=o=0,a=c=null;for(let h=0;h<t;h++){let d=e.get(u,h);d===a?r++:(r>=5&&(i+=Vi.N1+(r-5)),a=d,r=1),d=e.get(h,u),d===c?o++:(o>=5&&(i+=Vi.N1+(o-5)),c=d,o=1)}r>=5&&(i+=Vi.N1+(r-5)),o>=5&&(i+=Vi.N1+(o-5))}return i};Qe.getPenaltyN2=function(e){let t=e.size,i=0;for(let r=0;r<t-1;r++)for(let o=0;o<t-1;o++){let a=e.get(r,o)+e.get(r,o+1)+e.get(r+1,o)+e.get(r+1,o+1);(a===4||a===0)&&i++}return i*Vi.N2};Qe.getPenaltyN3=function(e){let t=e.size,i=0,r=0,o=0;for(let a=0;a<t;a++){r=o=0;for(let c=0;c<t;c++)r=r<<1&2047|e.get(a,c),c>=10&&(r===1488||r===93)&&i++,o=o<<1&2047|e.get(c,a),c>=10&&(o===1488||o===93)&&i++}return i*Vi.N3};Qe.getPenaltyN4=function(e){let t=0,i=e.data.length;for(let o=0;o<i;o++)t+=e.data[o];return Math.abs(Math.ceil(t*100/i/5)-10)*Vi.N4};function BS(n,e,t){switch(n){case Qe.Patterns.PATTERN000:return(e+t)%2===0;case Qe.Patterns.PATTERN001:return e%2===0;case Qe.Patterns.PATTERN010:return t%3===0;case Qe.Patterns.PATTERN011:return(e+t)%3===0;case Qe.Patterns.PATTERN100:return(Math.floor(e/2)+Math.floor(t/3))%2===0;case Qe.Patterns.PATTERN101:return e*t%2+e*t%3===0;case Qe.Patterns.PATTERN110:return(e*t%2+e*t%3)%2===0;case Qe.Patterns.PATTERN111:return(e*t%3+(e+t)%2)%2===0;default:throw new Error("bad maskPattern:"+n)}}Qe.applyMask=function(e,t){let i=t.size;for(let r=0;r<i;r++)for(let o=0;o<i;o++)t.isReserved(o,r)||t.xor(o,r,BS(e,o,r))};Qe.getBestMask=function(e,t){let i=Object.keys(Qe.Patterns).length,r=0,o=1/0;for(let a=0;a<i;a++){t(a),Qe.applyMask(a,e);let c=Qe.getPenaltyN1(e)+Qe.getPenaltyN2(e)+Qe.getPenaltyN3(e)+Qe.getPenaltyN4(e);Qe.applyMask(a,e),c<o&&(o=c,r=a)}return r}});var qf=rt(Zf=>{var ui=pl(),_l=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],gl=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];Zf.getBlocksCount=function(e,t){switch(t){case ui.L:return _l[(e-1)*4+0];case ui.M:return _l[(e-1)*4+1];case ui.Q:return _l[(e-1)*4+2];case ui.H:return _l[(e-1)*4+3];default:return}};Zf.getTotalCodewordsCount=function(e,t){switch(t){case ui.L:return gl[(e-1)*4+0];case ui.M:return gl[(e-1)*4+1];case ui.Q:return gl[(e-1)*4+2];case ui.H:return gl[(e-1)*4+3];default:return}}});var d_=rt(xl=>{var Hs=new Uint8Array(512),yl=new Uint8Array(256);(function(){let e=1;for(let t=0;t<255;t++)Hs[t]=e,yl[e]=t,e<<=1,e&256&&(e^=285);for(let t=255;t<512;t++)Hs[t]=Hs[t-255]})();xl.log=function(e){if(e<1)throw new Error("log("+e+")");return yl[e]};xl.exp=function(e){return Hs[e]};xl.mul=function(e,t){return e===0||t===0?0:Hs[yl[e]+yl[t]]}});var p_=rt(Ws=>{var Jf=d_();Ws.mul=function(e,t){let i=new Uint8Array(e.length+t.length-1);for(let r=0;r<e.length;r++)for(let o=0;o<t.length;o++)i[r+o]^=Jf.mul(e[r],t[o]);return i};Ws.mod=function(e,t){let i=new Uint8Array(e);for(;i.length-t.length>=0;){let r=i[0];for(let a=0;a<t.length;a++)i[a]^=Jf.mul(t[a],r);let o=0;for(;o<i.length&&i[o]===0;)o++;i=i.slice(o)}return i};Ws.generateECPolynomial=function(e){let t=new Uint8Array([1]);for(let i=0;i<e;i++)t=Ws.mul(t,new Uint8Array([1,Jf.exp(i)]));return t}});var g_=rt((cO,__)=>{var m_=p_();function jf(n){this.genPoly=void 0,this.degree=n,this.degree&&this.initialize(this.degree)}jf.prototype.initialize=function(e){this.degree=e,this.genPoly=m_.generateECPolynomial(this.degree)};jf.prototype.encode=function(e){if(!this.genPoly)throw new Error("Encoder not initialized");let t=new Uint8Array(e.length+this.degree);t.set(e);let i=m_.mod(t,this.genPoly),r=this.degree-i.length;if(r>0){let o=new Uint8Array(this.degree);return o.set(i,r),o}return i};__.exports=jf});var $f=rt(y_=>{y_.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}});var Kf=rt(Nn=>{var x_="[0-9]+",OS="[A-Z $%*+\\-./:]+",Ys="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";Ys=Ys.replace(/u/g,"\\u");var GS="(?:(?![A-Z0-9 $%*+\\-./:]|"+Ys+`)(?:.|[\r
]))+`;Nn.KANJI=new RegExp(Ys,"g");Nn.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");Nn.BYTE=new RegExp(GS,"g");Nn.NUMERIC=new RegExp(x_,"g");Nn.ALPHANUMERIC=new RegExp(OS,"g");var zS=new RegExp("^"+Ys+"$"),US=new RegExp("^"+x_+"$"),kS=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");Nn.testKanji=function(e){return zS.test(e)};Nn.testNumeric=function(e){return US.test(e)};Nn.testAlphanumeric=function(e){return kS.test(e)}});var fi=rt(pt=>{var XS=$f(),Qf=Kf();pt.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};pt.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};pt.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};pt.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};pt.MIXED={bit:-1};pt.getCharCountIndicator=function(e,t){if(!e.ccBits)throw new Error("Invalid mode: "+e);if(!XS.isValid(t))throw new Error("Invalid version: "+t);return t>=1&&t<10?e.ccBits[0]:t<27?e.ccBits[1]:e.ccBits[2]};pt.getBestModeForData=function(e){return Qf.testNumeric(e)?pt.NUMERIC:Qf.testAlphanumeric(e)?pt.ALPHANUMERIC:Qf.testKanji(e)?pt.KANJI:pt.BYTE};pt.toString=function(e){if(e&&e.id)return e.id;throw new Error("Invalid mode")};pt.isValid=function(e){return e&&e.bit&&e.ccBits};function VS(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"numeric":return pt.NUMERIC;case"alphanumeric":return pt.ALPHANUMERIC;case"kanji":return pt.KANJI;case"byte":return pt.BYTE;default:throw new Error("Unknown mode: "+n)}}pt.from=function(e,t){if(pt.isValid(e))return e;try{return VS(e)}catch{return t}}});var w_=rt(Hi=>{var vl=ci(),HS=qf(),v_=pl(),hi=fi(),eh=$f(),b_=7973,M_=vl.getBCHDigit(b_);function WS(n,e,t){for(let i=1;i<=40;i++)if(e<=Hi.getCapacity(i,t,n))return i}function S_(n,e){return hi.getCharCountIndicator(n,e)+4}function YS(n,e){let t=0;return n.forEach(function(i){let r=S_(i.mode,e);t+=r+i.getBitsLength()}),t}function ZS(n,e){for(let t=1;t<=40;t++)if(YS(n,t)<=Hi.getCapacity(t,e,hi.MIXED))return t}Hi.from=function(e,t){return eh.isValid(e)?parseInt(e,10):t};Hi.getCapacity=function(e,t,i){if(!eh.isValid(e))throw new Error("Invalid QR Code version");typeof i>"u"&&(i=hi.BYTE);let r=vl.getSymbolTotalCodewords(e),o=HS.getTotalCodewordsCount(e,t),a=(r-o)*8;if(i===hi.MIXED)return a;let c=a-S_(i,e);switch(i){case hi.NUMERIC:return Math.floor(c/10*3);case hi.ALPHANUMERIC:return Math.floor(c/11*2);case hi.KANJI:return Math.floor(c/13);case hi.BYTE:default:return Math.floor(c/8)}};Hi.getBestVersionForData=function(e,t){let i,r=v_.from(t,v_.M);if(Array.isArray(e)){if(e.length>1)return ZS(e,r);if(e.length===0)return 1;i=e[0]}else i=e;return WS(i.mode,i.getLength(),r)};Hi.getEncodedBits=function(e){if(!eh.isValid(e)||e<7)throw new Error("Invalid QR Code version");let t=e<<12;for(;vl.getBCHDigit(t)-M_>=0;)t^=b_<<vl.getBCHDigit(t)-M_;return e<<12|t}});var P_=rt(T_=>{var th=ci(),A_=1335,qS=21522,E_=th.getBCHDigit(A_);T_.getEncodedBits=function(e,t){let i=e.bit<<3|t,r=i<<10;for(;th.getBCHDigit(r)-E_>=0;)r^=A_<<th.getBCHDigit(r)-E_;return(i<<10|r)^qS}});var I_=rt((mO,C_)=>{var JS=fi();function Wr(n){this.mode=JS.NUMERIC,this.data=n.toString()}Wr.getBitsLength=function(e){return 10*Math.floor(e/3)+(e%3?e%3*3+1:0)};Wr.prototype.getLength=function(){return this.data.length};Wr.prototype.getBitsLength=function(){return Wr.getBitsLength(this.data.length)};Wr.prototype.write=function(e){let t,i,r;for(t=0;t+3<=this.data.length;t+=3)i=this.data.substr(t,3),r=parseInt(i,10),e.put(r,10);let o=this.data.length-t;o>0&&(i=this.data.substr(t),r=parseInt(i,10),e.put(r,o*3+1))};C_.exports=Wr});var R_=rt((_O,F_)=>{var jS=fi(),nh=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function Yr(n){this.mode=jS.ALPHANUMERIC,this.data=n}Yr.getBitsLength=function(e){return 11*Math.floor(e/2)+6*(e%2)};Yr.prototype.getLength=function(){return this.data.length};Yr.prototype.getBitsLength=function(){return Yr.getBitsLength(this.data.length)};Yr.prototype.write=function(e){let t;for(t=0;t+2<=this.data.length;t+=2){let i=nh.indexOf(this.data[t])*45;i+=nh.indexOf(this.data[t+1]),e.put(i,11)}this.data.length%2&&e.put(nh.indexOf(this.data[t]),6)};F_.exports=Yr});var N_=rt((gO,L_)=>{var $S=fi();function Zr(n){this.mode=$S.BYTE,typeof n=="string"?this.data=new TextEncoder().encode(n):this.data=new Uint8Array(n)}Zr.getBitsLength=function(e){return e*8};Zr.prototype.getLength=function(){return this.data.length};Zr.prototype.getBitsLength=function(){return Zr.getBitsLength(this.data.length)};Zr.prototype.write=function(n){for(let e=0,t=this.data.length;e<t;e++)n.put(this.data[e],8)};L_.exports=Zr});var B_=rt((yO,D_)=>{var KS=fi(),QS=ci();function qr(n){this.mode=KS.KANJI,this.data=n}qr.getBitsLength=function(e){return e*13};qr.prototype.getLength=function(){return this.data.length};qr.prototype.getBitsLength=function(){return qr.getBitsLength(this.data.length)};qr.prototype.write=function(n){let e;for(e=0;e<this.data.length;e++){let t=QS.toSJIS(this.data[e]);if(t>=33088&&t<=40956)t-=33088;else if(t>=57408&&t<=60351)t-=49472;else throw new Error("Invalid SJIS character: "+this.data[e]+`
Make sure your charset is UTF-8`);t=(t>>>8&255)*192+(t&255),n.put(t,13)}};D_.exports=qr});var O_=rt((xO,ih)=>{"use strict";var Zs={single_source_shortest_paths:function(n,e,t){var i={},r={};r[e]=0;var o=Zs.PriorityQueue.make();o.push(e,0);for(var a,c,u,h,d,p,_,g,x;!o.empty();){a=o.pop(),c=a.value,h=a.cost,d=n[c]||{};for(u in d)d.hasOwnProperty(u)&&(p=d[u],_=h+p,g=r[u],x=typeof r[u]>"u",(x||g>_)&&(r[u]=_,o.push(u,_),i[u]=c))}if(typeof t<"u"&&typeof r[t]>"u"){var b=["Could not find a path from ",e," to ",t,"."].join("");throw new Error(b)}return i},extract_shortest_path_from_predecessor_list:function(n,e){for(var t=[],i=e,r;i;)t.push(i),r=n[i],i=n[i];return t.reverse(),t},find_path:function(n,e,t){var i=Zs.single_source_shortest_paths(n,e,t);return Zs.extract_shortest_path_from_predecessor_list(i,t)},PriorityQueue:{make:function(n){var e=Zs.PriorityQueue,t={},i;n=n||{};for(i in e)e.hasOwnProperty(i)&&(t[i]=e[i]);return t.queue=[],t.sorter=n.sorter||e.default_sorter,t},default_sorter:function(n,e){return n.cost-e.cost},push:function(n,e){var t={value:n,cost:e};this.queue.push(t),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof ih<"u"&&(ih.exports=Zs)});var W_=rt(Jr=>{var Ye=fi(),U_=I_(),k_=R_(),X_=N_(),V_=B_(),qs=Kf(),Ml=ci(),ew=O_();function G_(n){return unescape(encodeURIComponent(n)).length}function Js(n,e,t){let i=[],r;for(;(r=n.exec(t))!==null;)i.push({data:r[0],index:r.index,mode:e,length:r[0].length});return i}function H_(n){let e=Js(qs.NUMERIC,Ye.NUMERIC,n),t=Js(qs.ALPHANUMERIC,Ye.ALPHANUMERIC,n),i,r;return Ml.isKanjiModeEnabled()?(i=Js(qs.BYTE,Ye.BYTE,n),r=Js(qs.KANJI,Ye.KANJI,n)):(i=Js(qs.BYTE_KANJI,Ye.BYTE,n),r=[]),e.concat(t,i,r).sort(function(a,c){return a.index-c.index}).map(function(a){return{data:a.data,mode:a.mode,length:a.length}})}function rh(n,e){switch(e){case Ye.NUMERIC:return U_.getBitsLength(n);case Ye.ALPHANUMERIC:return k_.getBitsLength(n);case Ye.KANJI:return V_.getBitsLength(n);case Ye.BYTE:return X_.getBitsLength(n)}}function tw(n){return n.reduce(function(e,t){let i=e.length-1>=0?e[e.length-1]:null;return i&&i.mode===t.mode?(e[e.length-1].data+=t.data,e):(e.push(t),e)},[])}function nw(n){let e=[];for(let t=0;t<n.length;t++){let i=n[t];switch(i.mode){case Ye.NUMERIC:e.push([i,{data:i.data,mode:Ye.ALPHANUMERIC,length:i.length},{data:i.data,mode:Ye.BYTE,length:i.length}]);break;case Ye.ALPHANUMERIC:e.push([i,{data:i.data,mode:Ye.BYTE,length:i.length}]);break;case Ye.KANJI:e.push([i,{data:i.data,mode:Ye.BYTE,length:G_(i.data)}]);break;case Ye.BYTE:e.push([{data:i.data,mode:Ye.BYTE,length:G_(i.data)}])}}return e}function iw(n,e){let t={},i={start:{}},r=["start"];for(let o=0;o<n.length;o++){let a=n[o],c=[];for(let u=0;u<a.length;u++){let h=a[u],d=""+o+u;c.push(d),t[d]={node:h,lastCount:0},i[d]={};for(let p=0;p<r.length;p++){let _=r[p];t[_]&&t[_].node.mode===h.mode?(i[_][d]=rh(t[_].lastCount+h.length,h.mode)-rh(t[_].lastCount,h.mode),t[_].lastCount+=h.length):(t[_]&&(t[_].lastCount=h.length),i[_][d]=rh(h.length,h.mode)+4+Ye.getCharCountIndicator(h.mode,e))}}r=c}for(let o=0;o<r.length;o++)i[r[o]].end=0;return{map:i,table:t}}function z_(n,e){let t,i=Ye.getBestModeForData(n);if(t=Ye.from(e,i),t!==Ye.BYTE&&t.bit<i.bit)throw new Error('"'+n+'" cannot be encoded with mode '+Ye.toString(t)+`.
 Suggested mode is: `+Ye.toString(i));switch(t===Ye.KANJI&&!Ml.isKanjiModeEnabled()&&(t=Ye.BYTE),t){case Ye.NUMERIC:return new U_(n);case Ye.ALPHANUMERIC:return new k_(n);case Ye.KANJI:return new V_(n);case Ye.BYTE:return new X_(n)}}Jr.fromArray=function(e){return e.reduce(function(t,i){return typeof i=="string"?t.push(z_(i,null)):i.data&&t.push(z_(i.data,i.mode)),t},[])};Jr.fromString=function(e,t){let i=H_(e,Ml.isKanjiModeEnabled()),r=nw(i),o=iw(r,t),a=ew.find_path(o.map,"start","end"),c=[];for(let u=1;u<a.length-1;u++)c.push(o.table[a[u]].node);return Jr.fromArray(tw(c))};Jr.rawSplit=function(e){return Jr.fromArray(H_(e,Ml.isKanjiModeEnabled()))}});var Z_=rt(Y_=>{var Sl=ci(),sh=pl(),rw=s_(),sw=a_(),ow=l_(),aw=f_(),lh=h_(),ch=qf(),lw=g_(),bl=w_(),cw=P_(),uw=fi(),oh=W_();function fw(n,e){let t=n.size,i=aw.getPositions(e);for(let r=0;r<i.length;r++){let o=i[r][0],a=i[r][1];for(let c=-1;c<=7;c++)if(!(o+c<=-1||t<=o+c))for(let u=-1;u<=7;u++)a+u<=-1||t<=a+u||(c>=0&&c<=6&&(u===0||u===6)||u>=0&&u<=6&&(c===0||c===6)||c>=2&&c<=4&&u>=2&&u<=4?n.set(o+c,a+u,!0,!0):n.set(o+c,a+u,!1,!0))}}function hw(n){let e=n.size;for(let t=8;t<e-8;t++){let i=t%2===0;n.set(t,6,i,!0),n.set(6,t,i,!0)}}function dw(n,e){let t=ow.getPositions(e);for(let i=0;i<t.length;i++){let r=t[i][0],o=t[i][1];for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)a===-2||a===2||c===-2||c===2||a===0&&c===0?n.set(r+a,o+c,!0,!0):n.set(r+a,o+c,!1,!0)}}function pw(n,e){let t=n.size,i=bl.getEncodedBits(e),r,o,a;for(let c=0;c<18;c++)r=Math.floor(c/3),o=c%3+t-8-3,a=(i>>c&1)===1,n.set(r,o,a,!0),n.set(o,r,a,!0)}function ah(n,e,t){let i=n.size,r=cw.getEncodedBits(e,t),o,a;for(o=0;o<15;o++)a=(r>>o&1)===1,o<6?n.set(o,8,a,!0):o<8?n.set(o+1,8,a,!0):n.set(i-15+o,8,a,!0),o<8?n.set(8,i-o-1,a,!0):o<9?n.set(8,15-o-1+1,a,!0):n.set(8,15-o-1,a,!0);n.set(i-8,8,1,!0)}function mw(n,e){let t=n.size,i=-1,r=t-1,o=7,a=0;for(let c=t-1;c>0;c-=2)for(c===6&&c--;;){for(let u=0;u<2;u++)if(!n.isReserved(r,c-u)){let h=!1;a<e.length&&(h=(e[a]>>>o&1)===1),n.set(r,c-u,h),o--,o===-1&&(a++,o=7)}if(r+=i,r<0||t<=r){r-=i,i=-i;break}}}function _w(n,e,t){let i=new rw;t.forEach(function(u){i.put(u.mode.bit,4),i.put(u.getLength(),uw.getCharCountIndicator(u.mode,n)),u.write(i)});let r=Sl.getSymbolTotalCodewords(n),o=ch.getTotalCodewordsCount(n,e),a=(r-o)*8;for(i.getLengthInBits()+4<=a&&i.put(0,4);i.getLengthInBits()%8!==0;)i.putBit(0);let c=(a-i.getLengthInBits())/8;for(let u=0;u<c;u++)i.put(u%2?17:236,8);return gw(i,n,e)}function gw(n,e,t){let i=Sl.getSymbolTotalCodewords(e),r=ch.getTotalCodewordsCount(e,t),o=i-r,a=ch.getBlocksCount(e,t),c=i%a,u=a-c,h=Math.floor(i/a),d=Math.floor(o/a),p=d+1,_=h-d,g=new lw(_),x=0,b=new Array(a),S=new Array(a),T=0,E=new Uint8Array(n.buffer);for(let D=0;D<a;D++){let N=D<u?d:p;b[D]=E.slice(x,x+N),S[D]=g.encode(b[D]),x+=N,T=Math.max(T,N)}let A=new Uint8Array(i),P=0,I,R;for(I=0;I<T;I++)for(R=0;R<a;R++)I<b[R].length&&(A[P++]=b[R][I]);for(I=0;I<_;I++)for(R=0;R<a;R++)A[P++]=S[R][I];return A}function yw(n,e,t,i){let r;if(Array.isArray(n))r=oh.fromArray(n);else if(typeof n=="string"){let h=e;if(!h){let d=oh.rawSplit(n);h=bl.getBestVersionForData(d,t)}r=oh.fromString(n,h||40)}else throw new Error("Invalid data");let o=bl.getBestVersionForData(r,t);if(!o)throw new Error("The amount of data is too big to be stored in a QR Code");if(!e)e=o;else if(e<o)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+o+`.
`);let a=_w(e,t,r),c=Sl.getSymbolSize(e),u=new sw(c);return fw(u,e),hw(u),dw(u,e),ah(u,t,0),e>=7&&pw(u,e),mw(u,a),isNaN(i)&&(i=lh.getBestMask(u,ah.bind(null,u,t))),lh.applyMask(i,u),ah(u,t,i),{modules:u,version:e,errorCorrectionLevel:t,maskPattern:i,segments:r}}Y_.create=function(e,t){if(typeof e>"u"||e==="")throw new Error("No input text");let i=sh.M,r,o;return typeof t<"u"&&(i=sh.from(t.errorCorrectionLevel,sh.M),r=bl.from(t.version),o=lh.from(t.maskPattern),t.toSJISFunc&&Sl.setToSJISFunction(t.toSJISFunc)),yw(e,r,i,o)}});var xw,q_=W(()=>{xw=Dh(Z_(),1);ks()});var uh=W(()=>{Jt();q_();cl()});var J_=W(()=>{});var fh=W(()=>{Jt();J_();uh()});var j_=W(()=>{});var wl=W(()=>{Jt();uh();fh();ks();bi();j_()});function $_(n){if(n!=null){if(!["face","edge"].includes(n.kind)||!El(n.relative)||!El(n.point)||!Array.isArray(n.frame)||n.frame.length!==16||!n.frame.every(Number.isFinite))throw Error("\u30E1\u30E2\u306E\u9762\u30FB\u8FBA\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.kind==="face"&&(!n.face?.ranges?.length||n.face.ranges.length>1e4||n.face.ranges.some(e=>!Number.isInteger(e.start)||!Number.isInteger(e.count)||e.start<0||e.start%3||e.count<=0||e.count%3)||typeof n.face.fingerprint!="string"))throw Error("\u30E1\u30E2\u306E\u9762\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.kind==="edge"&&(!El(n.start)||!El(n.end)||!Number.isFinite(n.fraction)||n.fraction<0||n.fraction>1))throw Error("\u30E1\u30E2\u306E\u8FBA\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(JSON.stringify(n).length>3e5)throw Error("\u30E1\u30E2\u306E\u53C2\u7167\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002");return structuredClone(n)}}var El,K_=W(()=>{Xf();n_();wl();Wf();El=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&Math.abs(e)<=1e9)});function Tw(n={}){if(n??={},typeof n!="object"||Array.isArray(n))throw Error("\u5BF8\u6CD5\u30BB\u30C3\u30C8\u30FB\u30E1\u30E2\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.dimensionSets||[],t=n.notes||[];if(!Array.isArray(e)||e.length>40||!Array.isArray(t)||t.length>100)throw Error("\u5BF8\u6CD5\u30BB\u30C3\u30C8\u306F40\u4EF6\u3001\u4FEE\u6B63\u30E1\u30E2\u306F100\u4EF6\u307E\u3067\u3067\u3059\u3002");let i={version:1,dimensionSets:e.map(r=>({id:js(r.id,100,"\u8B58\u5225\u5B50"),name:js(r.name,60,"\u30BB\u30C3\u30C8\u540D"),values:fl(r.values)})),notes:t.map(r=>{if(!Aw(r.anchor))throw Error("\u30E1\u30E2\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return{id:js(r.id,100,"\u8B58\u5225\u5B50"),bodyId:js(r.bodyId,160,"\u90E8\u54C1"),text:js(r.text,500,"\u30E1\u30E2"),anchor:[...r.anchor],...r.attachment?{attachment:$_(r.attachment)}:{},done:r.done===!0,includeAI:r.includeAI!==!1}})};for(let r of[i.dimensionSets,i.notes])if(new Set(r.map(o=>o.id)).size!==r.length)throw Error("\u8B58\u5225\u5B50\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059\u3002");return i}var js,Aw,i5,Q_=W(()=>{K_();zf();js=(n,e,t)=>{if(typeof n!="string"||!n.trim()||n.length>e)throw Error(t+"\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return n.trim()},Aw=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&e>=0&&e<=1);i5=Tw()});var Al=W(()=>{});var tg=W(()=>{Al()});function rg(n={},e=[]){let t=new Set,i=new Set,r=[];for(let o of(Array.isArray(n?.folders)?n.folders:[]).slice(0,100)){if(!o||typeof o.id!="string"||!ng(o.id)||i.has(o.id)||typeof o.name!="string"||!o.name.trim()||o.name.length>60)continue;i.add(o.id);let a=hh(o.entries,ig).filter(c=>t.has(c)?!1:(t.add(c),!0));r.push({id:o.id,name:o.name.trim(),entries:a})}return{version:1,excludedExportBodies:hh(n?.excludedExportBodies??e,ng),locked:hh(n?.locked,ig),folders:r}}var hh,ng,ig,sg=W(()=>{hh=(n,e,t=15e3)=>[...new Set(Array.isArray(n)?n.filter(i=>typeof i=="string"&&e(i)):[])].slice(0,t),ng=n=>n.length>0&&n.length<=160,ig=n=>/^(body|sketch):.{1,160}$/u.test(n)});var u5,og=W(()=>{sg();u5={version:1,views:[],hiddenBodies:[],parts:rg(),requirements:{bodyCount:null,minSize:[null,null,null],maxSize:[null,null,null],preserveExisting:!1,autoRepair:!0,maxRepairs:2}}});var ag=W(()=>{});var lg=W(()=>{$s()});var dh,_5,ug=W(()=>{dh={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]},_5={XY:dh.Z,XZ:dh.Y,YZ:dh.X}});var ph=W(()=>{});var fg=W(()=>{ph()});var mh=W(()=>{ug();fg()});var hg=W(()=>{mh()});var dg=W(()=>{hg()});var Ks=W(()=>{Ui()});var Tl=W(()=>{});var _h=W(()=>{Ks();Ui()});var Qs=W(()=>{Tl();Ui();Ks()});var yg=W(()=>{_h();Ja();Ui();Ks();Tl()});var gh=W(()=>{Ui();Ks();Tl();_h();Ja();Qs();yg()});var vg=W(()=>{gh();Qs()});var Mg=W(()=>{Qs()});var bg=W(()=>{});var Sg=W(()=>{bg()});var wg=W(()=>{Sg()});var Eg=W(()=>{wg()});var Ag=W(()=>{Qs()});var Tg=W(()=>{vg();Mg();Eg();Ag();gh()});function jr(n){let e={...yh(),...n};for(let[t,i,r]of[["nozzleDiameter",.1,3],["layerHeight",.02,2],["minWall",.1,20],["clearance",0,5]])if(e[t]==null&&(e[t]=t==="layerHeight"?Math.min(.24,e.nozzleDiameter):yh()[t]),!Number.isFinite(e[t])||e[t]<i||e[t]>r)throw Error("\u5370\u5237\u6761\u4EF6\u306E\u6570\u5024\u304C\u7BC4\u56F2\u5916\u3067\u3059\uFF1A"+t);if(e.layerHeight>e.nozzleDiameter||!Array.isArray(e.bed)||e.bed.length!==3||e.bed.some(t=>!Number.isFinite(t)||t<20||t>2e3)||typeof e.printer!="string"||e.printer.length>80||typeof e.material!="string"||!e.material.trim()||e.material.length>40)throw Error("\u5370\u5237\u6761\u4EF6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return{version:1,printer:e.printer,material:e.material,nozzleDiameter:e.nozzleDiameter,layerHeight:e.layerHeight,minWall:e.minWall,clearance:e.clearance,bed:[...e.bed]}}var yh,Fw,xh,cg,Rw,$s=W(()=>{ym();xm();vm();bm();Um();Xm();Vm();Hm();jm();Q_();tg();og();ag();lg();dg();Tg();yh=()=>({version:1,printer:"A1 mini",material:"PETG",nozzleDiameter:.6,layerHeight:.24,minWall:1.2,clearance:.3,bed:[180,180,180]});Fw=yh(),xh=(n=!1)=>{typeof window<"u"&&window.dispatchEvent(new CustomEvent("forma-project-settings",{detail:{profile:cg(),restoring:n}}))},cg=()=>structuredClone(Fw),Rw=!1;for(let n of["forma-rib-calibration","forma-rib-presets","forma-rib-trials"])globalThis.addEventListener?.(n,()=>{Rw||xh(!1)});globalThis.addEventListener?.("forma-rib-search-changed",()=>xh(!1));globalThis.addEventListener?.("forma-rib-view-changed",()=>xh(!1))});function*Nw(n){let e=new TextEncoder,t=new Uint8Array(256*1024),i=0,r="";for(let o of n){if(o instanceof Uint8Array){i&&(yield t.subarray(0,i),i=0),r&&(yield e.encode(r),r=""),yield o;continue}if(r+=o,!(r.length<32768))for(;r.length;){let{read:a,written:c}=e.encodeInto(r,t.subarray(i));i+=c,r=r.slice(a),(r.length||i===t.length)&&(yield t.subarray(0,i),i=0)}}i&&(yield t.subarray(0,i)),r&&(yield e.encode(r))}function Dw(n){let e=[],t=0,i=new pm((o,a)=>{if(o)throw o;e.push(a),t+=a.length});function r(o,a){let c=new Pf(o,{level:6});i.add(c),c.push(a instanceof Uint8Array?a:dn(a),!0)}return r("[Content_Types].xml",Cg),r("_rels/.rels",Ig),i.add(n),(o,a=!1)=>{for(let[h,d]of Object.entries(o))r(h,d);if(i.end(),a)return new Blob(e,{type:"model/3mf"});let c=new Uint8Array(t),u=0;for(let h of e)c.set(h,u),u+=h.length;return c}}function Fg(n,e={}){if(typeof n!="function"){let r={"[Content_Types].xml":Cg,"_rels/.rels":Ig,[Pg]:n,...e};return al(Object.fromEntries(Object.entries(r).map(([o,a])=>[o,a instanceof Uint8Array?a:dn(a)])),{level:6})}let t=new Pf(Pg,{level:6}),i=Dw(t);for(let r of Nw(n()))t.push(r,!1);return t.push(Lw,!0),i(e)}var Cg,Ig,Pg,Lw,eo,Rg=W(()=>{Cf();Cg='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>',Ig='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',Pg="3D/3dmodel.model",Lw=new Uint8Array(0);eo=n=>String(n).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[e])});var Ng,Lg=W(()=>{Ng={source:"Bambu Studio installed factory profiles; A1 mini, Generic PLA/PETG",variants:{"PLA-0.4":{project:{name:"0.20mm Standard @BBL A1M",from:"system",nozzle_diameter:["0.4"],printer_variant:"0.4",auxiliary_fan:"0",apply_top_surface_compensation:"0",fan_direction:"undefine",best_object_pos:"0.7x0.5",default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_print_profile:"0.20mm Standard @BBL A1M",deretraction_speed:["30"],extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_clearance_dist_to_rod:"56.5",extruder_colour:["#018001"],enable_long_retraction_when_cut:"2",enable_pre_heating:"0",extruder_offset:["0x0"],gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",extruder_max_nozzle_count:["1"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],long_retractions_when_cut:["0"],machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_x:["20000","20000"],machine_max_acceleration_y:["20000","20000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_prepare_compensation_time:"260",machine_switch_extruder_time:"0",machine_unload_filament_time:"34",machine_hotend_change_time:"0",master_extruder_id:"1",max_layer_height:["0.28"],min_layer_height:["0.08"],nozzle_height:"4.76",nozzle_flush_dataset:["0"],printable_height:"180",printer_settings_id:"Bambu Lab A1 mini 0.4 nozzle",printer_structure:"i3",printer_technology:"FFF",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["0.8"],retraction_minimum_travel:["1"],retraction_speed:["30"],scan_first_layer:"0",silent_mode:"0",single_extruder_multi_material:"1",support_air_filtration:"0",support_cooling_filter:"0",cooling_filter_enabled:"0",auto_disable_filter_on_overheat:"0",support_chamber_temp_control:"0",support_object_skip_flush:"0",wipe:["1"],wrapping_exclude_area:[],z_hop:["0.4"],upward_compatible_machine:["Bambu Lab P1S 0.4 nozzle","Bambu Lab P1P 0.4 nozzle","Bambu Lab X1 0.4 nozzle","Bambu Lab X1 Carbon 0.4 nozzle","Bambu Lab X1E 0.4 nozzle","Bambu Lab A1 0.4 nozzle","Bambu Lab H2D 0.4 nozzle","Bambu Lab H2D Pro 0.4 nozzle","Bambu Lab H2S 0.4 nozzle","Bambu Lab P2S 0.4 nozzle","Bambu Lab H2C 0.4 nozzle"],machine_start_gcode:`;===== machine: A1 mini =========================
;===== date: 20250822 ==================

;===== start to heat heatbead&hotend==========
M1002 gcode_claim_action : 2
M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
M104 S170
M140 S[bed_temperature_initial_layer_single]
G392 S0 ;turn off clog detect
M9833.2
;=====start printer sound ===================
M17
M400 S1
M1006 S1
M1006 A0 B0 L100 C37 D10 M100 E37 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E43 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C49 D10 M100 E49 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C39 D10 M100 E48 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 W
M18
;=====avoid end stop =================
G91
G380 S2 Z30 F1200
G380 S3 Z-20 F1200
G1 Z5 F1200
G90

;===== reset machine status =================
M204 S6000

M630 S0 P0
G91
M17 Z0.3 ; lower the z-motor current

G90
M17 X0.7 Y0.9 Z0.5 ; reset motor current to default
M960 S5 P1 ; turn on logo lamp
G90
M83
M220 S100 ;Reset Feedrate
M221 S100 ;Reset Flowrate
M73.2   R1.0 ;Reset left time magnitude
;====== cog noise reduction=================
M982.2 S1 ; turn on cog noise reduction

;===== prepare print temperature and material ==========
M400
M18
M109 S100 H170
M104 S170
M400
M17
M400
G28 X

M211 X0 Y0 Z0 ;turn off soft endstop ; turn off soft endstop to prevent protential logic problem

M975 S1 ; turn on

G1 X0.0 F30000
G1 X-13.5 F3000

M620 M ;enable remap
M620 S[initial_no_support_extruder]A   ; switch material if AMS exist
    G392 S0 ;turn on clog detect
    M1002 gcode_claim_action : 4
    M400
    M1002 set_filament_type:UNKNOWN
    M109 S[nozzle_temperature_initial_layer]
    M104 S250
    M400
    T[initial_no_support_extruder]
    G1 X-13.5 F3000
    M400
    M620.1 E F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60} T{flush_temperatures[initial_no_support_extruder]}
    M109 S250 ;set nozzle to common flush temp
    M106 P1 S0
    G92 E0
    G1 E50 F200
    M400
    M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
    M104 S{flush_temperatures[initial_no_support_extruder]}
    G92 E0
    G1 E50 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M400
    M106 P1 S178
    G92 E0
    G1 E5 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-20} ; drop nozzle temp, make filament shink a bit
    M104 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G92 E0
    G1 E-0.5 F300

    G1 X0 F30000
    G1 X-13.5 F3000
    G1 X0 F30000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X0 F30000
    G1 X-13.5 F3000
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G392 S0 ;turn off clog detect
M621 S[initial_no_support_extruder]A

M400
M106 P1 S0
;===== prepare print temperature and material end =====


;===== mech mode fast check============================
M1002 gcode_claim_action : 3
G0 X25 Y175 F20000 ; find a soft place to home
;M104 S0
G28 Z P0 T300; home z with low precision,permit 300deg temperature
G29.2 S0 ; turn off ABL
M104 S170

; build plate detect
M1002 judge_flag build_plate_detect_flag
M622 S1
  G39.4
  M400
M623

G1 Z5 F3000
G1 X90 Y-1 F30000
M400 P200
M970.3 Q1 A7 K0 O2
M974 Q1 S2 P0

G1 X90 Y0 Z5 F30000
M400 P200
M970 Q0 A10 B50 C90 H15 K0 M20 O3
M974 Q0 S2 P0

M975 S1
G1 F30000
G1 X-1 Y10
G28 X ; re-home XY

;===== wipe nozzle ===============================
M1002 gcode_claim_action : 14
M975 S1

M104 S170 ; set temp down to heatbed acceptable
M106 S255 ; turn on fan (G28 has turn off fan)
M211 S; push soft endstop status
M211 X0 Y0 Z0 ;turn off Z axis endstop

M83
G1 E-1 F500
G90
M83

M109 S170
M104 S140
G0 X90 Y-4 F30000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X91 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X92 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X93 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X94 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X95 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X96 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X97 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X98 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200

G1 Z5 F30000
;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5 F3000
G0 X50 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G0 X85 Y185 F10000 ;move to exposed steel surface and stop the nozzle
G0 Z-1.01 F10000
G91

G2 I1 J0 X2 Y0 F2000.1
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5

G90
G1 Z5 F30000
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5
G0 X55 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G1 Z10
G1 X85 Y185
G1 Z-1.01
G1 X95
G1 X90

M211 R; pop softend status

M106 S0 ; turn off fan , too noisy
;===== wipe nozzle end ================================


;===== wait heatbed  ====================
M1002 gcode_claim_action : 2
M104 S0
M190 S[bed_temperature_initial_layer_single];set bed temp
M109 S140

G1 Z5 F3000
G29.2 S1
G1 X10 Y10 F20000

;===== bed leveling ==================================
;M1002 set_flag g29_before_print_flag=1
M1002 judge_flag g29_before_print_flag
M622 J1
    M1002 gcode_claim_action : 1
    G29 A1 X{first_layer_print_min[0]} Y{first_layer_print_min[1]} I{first_layer_print_size[0]} J{first_layer_print_size[1]}
    M400
    M500 ; save cali data
M623
;===== bed leveling end ================================

;===== home after wipe mouth============================
M1002 judge_flag g29_before_print_flag
M622 J0

    M1002 gcode_claim_action : 13
    G28 T145

M623

;===== home after wipe mouth end =======================

M975 S1 ; turn on vibration supression
;===== nozzle load line ===============================
M975 S1
G90
M83
T1000

G1 X-13.5 Y0 Z10 F10000
G1 E1.2 F500
M400
M1002 set_filament_type:UNKNOWN
M109 S{nozzle_temperature[initial_extruder]}
M400

M412 S1 ;    ===turn on  filament runout detection===
M400 P10

G392 S0 ;turn on clog detect

M620.3 W1; === turn on filament tangle detection===
M400 S2

M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
;M1002 set_flag extrude_cali_flag=1
M1002 judge_flag extrude_cali_flag
M622 J1
    M1002 gcode_claim_action : 8
    
    M400
    M900 K0.0 L1000.0 M1.0
    G90
    M83
    G0 X68 Y-4 F30000
    G0 Z0.3 F18000 ;Move to start position
    M400
    G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
    G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 Y0 Z0 F20000
    M400
    
    G1 X-13.5 Y0 Z10 F10000
    M400
    
    G1 E10 F{outer_wall_volumetric_speed/2.4*60}
    M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

    M1002 judge_last_extrude_cali_success
    M622 J0
        M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
        M106 P1 S178
        M400 S7
        G1 X0 F18000
        G1 X-13.5 F3000
        G1 X0 F18000 ;wipe and shake
        G1 X-13.5 F3000
        G1 X0 F12000 ;wipe and shake
        M400
        M106 P1 S0
    M623
    
    G1 X-13.5 F3000
    M400
    M984 A0.1 E1 S1 F{outer_wall_volumetric_speed/2.4} H[nozzle_diameter]
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

M623 ; end of "draw extrinsic para cali paint"

;===== extrude cali test ===============================
M104 S{nozzle_temperature_initial_layer[initial_extruder]}
G90
M83
G0 X68 Y-2.5 F30000
G0 Z0.3 F18000 ;Move to start position
G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X115 Z0 F20000
G0 Z5
M400

;========turn off light and wait extrude temperature =============
M1002 gcode_claim_action : 0

M400 ; wait all motion done before implement the emprical L parameters

;===== for Textured PEI Plate , lower the nozzle as the nozzle was touching topmost of the texture when homing ==
;curr_bed_type={curr_bed_type}
{if curr_bed_type=="Textured PEI Plate"}
G29.1 Z{-0.02} ; for Textured PEI Plate
{endif}

M960 S1 P0 ; turn off laser
M960 S2 P0 ; turn off laser
M106 S0 ; turn off fan
M106 P2 S0 ; turn off big fan
M106 P3 S0 ; turn off chamber fan

M975 S1 ; turn on mech mode supression
G90
M83
T1000

M211 X0 Y0 Z0 ;turn off soft endstop
M1007 S1



`,machine_end_gcode:`;===== date: 20231229 =====================
;turn off nozzle clog detect
G392 S0

M400 ; wait for buffer to clear
G92 E0 ; zero the extruder
G1 E-0.8 F1800 ; retract
G1 Z{max_layer_z + 0.5} F900 ; lower z a little
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
{if !spiral_mode && print_sequence != "by object"}
M1002 judge_flag timelapse_record_flag
M622 J1
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M991 S0 P-1 ;end timelapse at safe pos
M623
{endif}

M140 S0 ; turn off bed
M106 S0 ; turn off fan
M106 P2 S0 ; turn off remote part cooling fan
M106 P3 S0 ; turn off chamber cooling fan

;G1 X27 F15000 ; wipe

; pull back filament to AMS
M620 S255
G1 X181 F12000
T255
G1 X0 F18000
G1 X-13.0 F3000
G1 X0 F18000 ; wipe
M621 S255

M104 S0 ; turn off hotend

M400 ; wait all motion done
M17 S
M17 Z0.4 ; lower z motor current to reduce impact if there is something in the bottom
{if (max_layer_z + 100.0) < 180}
    G1 Z{max_layer_z + 100.0} F600
    G1 Z{max_layer_z +98.0}
{else}
    G1 Z180 F600
    G1 Z180
{endif}
M400 P100
M17 R ; restore z current

G90
G1 X-13 Y180 F3600

G91
G1 Z-1 F600
G90
M83

M220 S100  ; Reset feedrate magnitude
M201.2 K1.0 ; Reset acc magnitude
M73.2   R1.0 ;Reset left time magnitude
M1002 set_gcode_claim_speed_level : 0

;=====printer finish  sound=========
M17
M400 S1
M1006 S1
M1006 A0 B20 L100 C37 D20 M100 E42 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C46 D10 M100 E46 F10 N100
M1006 A44 B20 L100 C39 D20 M100 E48 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C0 D10 M100 E48 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B20 L100 C41 D20 M100 E49 F20 N100
M1006 A0 B20 L100 C0 D20 M100 E0 F20 N100
M1006 A0 B20 L100 C37 D20 M100 E37 F20 N100
M1006 W
;=====printer finish  sound=========
M400 S1
M18 X Y Z
`,time_lapse_gcode:`;===================== date: 20250206 =====================
{if !spiral_mode && print_sequence != "by object"}
; don't support timelapse gcode in spiral_mode and by object sequence for I3 structure printer
; SKIPPABLE_START
; SKIPTYPE: timelapse
M622.1 S1 ; for prev firmware, default turned on
M1002 judge_flag timelapse_record_flag
M622 J1
G92 E0
G1 Z{max_layer_z + 0.4}
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
M400
M1004 S5 P1  ; external shutter
M400 P300
M971 S11 C11 O0
G92 E0
G1 X0 F18000
M623

; SKIPTYPE: head_wrap_detect
M622.1 S1
M1002 judge_flag g39_3rd_layer_detect_flag
M622 J1
    ; enable nozzle clog detect at 3rd layer
    {if layer_num == 2}
      M400
      G90
      M83
      M204 S5000
      G0 Z2 F4000
      G0 X187 Y178 F20000
      G39 S1 X187 Y178
      G0 Z2 F4000
    {endif}


    M622.1 S1
    M1002 judge_flag g39_detection_flag
    M622 J1
      {if !in_head_wrap_detect_zone}
        M622.1 S0
        M1002 judge_flag g39_mass_exceed_flag
        M622 J1
        {if layer_num > 2}
            G392 S0
            M400
            G90
            M83
            M204 S5000
            G0 Z{max_layer_z + 0.4} F4000
            G39.3 S1
            G0 Z{max_layer_z + 0.4} F4000
            G392 S0
          {endif}
        M623
    {endif}
    M623
M623
; SKIPPABLE_END
{endif}


`,wrapping_detection_gcode:"",change_filament_gcode:`;===== A1mini 20251031 =====
G392 S0
M1007 S0
M620 S[next_extruder]A
M204 S9000
G1 Z{max_layer_z + 3.0} F1200

M400
M106 P1 S0
M106 P2 S0
{if old_filament_temp > 142 && next_extruder < 255}
M104 S[old_filament_temp]
{endif}

G1 X180 F18000

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E-{retraction_distances_when_cut[previous_extruder]} F1200
{else}
M620.11 S0
{endif}
M400

M620.1 E F{flush_volumetric_speeds[previous_extruder]/2.4053*60} T{flush_temperatures[previous_extruder]}
M620.10 A0 F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
T[next_extruder]
M620.1 E F{flush_volumetric_speeds[next_extruder]/2.4053*60} T{flush_temperatures[next_extruder]}
M620.10 A1 F{flush_volumetric_speeds[next_extruder]/2.4053*60} L[flush_length] H[nozzle_diameter] T{flush_temperatures[next_extruder]}

G1 Y90 F9000

{if next_extruder < 255}

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M628 S1
G92 E0
G1 E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M400
M629 S1
{else}
M620.11 S0
{endif}

M400
G92 E0
M628 S0

{if flush_length_1 > 1}
; FLUSH_START
; always use highest temperature to flush
M400
M1002 set_filament_type:UNKNOWN
M109 S[flush_temperatures[next_extruder]]
M106 P1 S60
{if flush_length_1 > 23.7}
G1 E23.7 F{flush_volumetric_speeds[previous_extruder]/2.4053*60} ; do not need pulsatile flushing for start part
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
{else}
G1 E{flush_length_1} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
{endif}
; FLUSH_END
G1 E-[old_retract_length_toolchange] F1800
G1 E[old_retract_length_toolchange] F300
M400
M1002 set_filament_type:{filament_type[next_extruder]}
{endif}

{if flush_length_1 > 45 && flush_length_2 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_2 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_2 > 45 && flush_length_3 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_3 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_3 > 45 && flush_length_4 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_4 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
; FLUSH_END
{endif}

M629

M400
M106 P1 S60
M109 S[new_filament_temp]
G1 E5 F{flush_volumetric_speeds[next_extruder]/2.4053*60} ;Compensate for filament spillage during waiting temperature
M400
G92 E0
G1 E-[new_retract_length_toolchange] F1800
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
G1 Z{max_layer_z + 3.0} F3000
M106 P1 S0
{if layer_z <= (initial_layer_print_height + 0.001)}
M204 S[initial_layer_acceleration]
{else}
M204 S[default_acceleration]
{endif}
{else}
G1 X[x_after_toolchange] Y[y_after_toolchange] Z[z_after_toolchange] F12000
{endif}

M622.1 S0
M9833 F{outer_wall_volumetric_speed/2.4} A0.3 ; cali dynamic extrusion compensation
M1002 judge_flag filament_need_cali_flag
M622 J1
  G92 E0
  G1 E-[new_retract_length_toolchange] F1800
  M400
  
  M106 P1 S178
  M400 S7
  G1 X0 F18000
  G1 X-13.5 F3000
  G1 X0 F18000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  M400
  M106 P1 S0 
M623

M621 S[next_extruder]A
G392 S0

M1007 S1
`,bed_exclude_area:[],default_nozzle_volume_type:["Standard"],extruder_printable_area:[],extruder_printable_height:[],extruder_type:["Direct Drive"],extruder_variant_list:["Direct Drive Standard"],head_wrap_detect_zone:["156x152","180x152","180x180","156x180"],machine_max_acceleration_travel:["9000","9000"],nozzle_type:["stainless_steel"],nozzle_volume:["92"],physical_extruder_map:["0"],printable_area:["0x0","180x0","180x180","0x180"],printer_extruder_id:["1"],printer_extruder_variant:["Direct Drive Standard"],retract_lift_above:["0"],retract_lift_below:["179"],wipe_distance:["2"],z_hop_types:["Auto Lift"],layer_change_gcode:`; layer num/total_layer_count: {layer_num+1}/[total_layer_count]
; update layer progress
M73 L{layer_num+1}
M991 S0 P{layer_num} ;notify layer change
`,machine_pause_gcode:"M400 U1",printer_model:"Bambu Lab A1 mini",bottom_shell_layers:"3",bottom_color_penetration_layers:"3",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["50"],brim_object_gap:"0.1",brim_width:"5",compatible_printers_condition:"",circle_compensation_manual_offset:"0",default_acceleration:["6000"],detect_floating_vertical_shell:"1",detect_overhang_wall:"1",detect_thin_wall:"0",draft_shield:"disabled",elefant_foot_compensation:"0",enable_arc_fitting:"1",enable_prime_tower:"1",enable_support:"0",enable_circle_compensation:"0",enable_wrapping_detection:"0",filename_format:"{input_filename_base}_{filament_type[0]}_{print_time}.gcode",gap_infill_speed:["250"],infill_combination:"0",infill_direction:"45",infill_wall_overlap:"15%",initial_layer_line_width:"0.5",initial_layer_print_height:"0.2",initial_layer_speed:["50"],inner_wall_line_width:"0.45",inner_wall_speed:["300"],interface_shells:"0",internal_bridge_support_thickness:"0.8",internal_solid_infill_line_width:"0.42",internal_solid_infill_speed:["250"],ironing_flow:"10%",ironing_inset:"0.21",ironing_spacing:"0.15",ironing_speed:"30",ironing_type:"no ironing",infill_lock_depth:"1.0",initial_layer_travel_acceleration:["6000"],infill_shift_step:"0.4",infill_rotate_step:"0",layer_height:"0.2",line_width:"0.42",locked_skin_infill_pattern:"crosszag",locked_skeleton_infill_pattern:"zigzag",max_bridge_length:"0",max_travel_detour_distance:"0",avoid_crossing_wall_includes_support:"0",minimum_sparse_infill_area:"15",outer_wall_line_width:"0.42",outer_wall_speed:["200"],overhang_totally_speed:["10"],override_filament_scarf_seam_setting:"0",pre_start_fan_time:["0"],prime_tower_width:"35",print_sequence:"by layer",print_settings_id:"0.20mm Standard @BBL A1M",prime_tower_brim_width:"3",prime_tower_enable_framework:"0",prime_tower_lift_speed:"90",prime_tower_lift_height:"-1",prime_tower_max_speed:"90",prime_tower_flat_ironing:"0",raft_layers:"0",reduce_crossing_wall:"0",reduce_infill_retraction:"1",resolution:"0.012",scarf_angle_threshold:"155",seam_position:"aligned",seam_placement_away_from_overhangs:"0",skirt_distance:"2",skirt_height:"1",skirt_loops:"0",smooth_coefficient:"80",sparse_infill_density:"15%",fill_multiline:"1",skeleton_infill_density:"15%",skin_infill_density:"15%",sparse_infill_line_width:"0.45",skin_infill_line_width:"0.45",skin_infill_depth:"2.0",skeleton_infill_line_width:"0.45",sparse_infill_pattern:"grid",sparse_infill_speed:["270"],spiral_mode:"0",standby_temperature_delta:"-5",support_base_pattern:"default",support_base_pattern_spacing:"2.5",support_bottom_z_distance:"0.2",support_expansion:"0",support_filament:"0",support_interface_bottom_layers:"2",support_interface_filament:"0",support_interface_loop_pattern:"0",support_interface_pattern:"auto",support_interface_spacing:"0.5",support_interface_speed:["80"],support_interface_top_layers:"2",support_line_width:"0.42",support_object_xy_distance:"0.35",support_on_build_plate_only:"0",support_speed:["150"],support_style:"default",support_threshold_angle:"30",support_top_z_distance:"0.2",support_type:"tree(auto)",seam_slope_type:"none",seam_slope_start_height:"10%",seam_slope_gap:"0",seam_slope_min_length:"10",symmetric_infill_y_axis:"0",top_shell_layers:"5",top_color_penetration_layers:"5",top_shell_thickness:"1.0",top_surface_line_width:"0.42",top_surface_pattern:"monotonicline",top_surface_speed:["200"],travel_acceleration:["10000"],travel_speed:["700"],tree_support_branch_angle:"45",tree_support_branch_diameter:"2",tree_support_wall_count:"-1",wall_generator:"classic",wall_loops:"2",wipe_tower_no_sparse_layers:"0",xy_contour_compensation:"0",xy_hole_compensation:"0",z_direction_outwall_speed_continuous:"0",sparse_infill_filament:"0",wall_filament:"0",solid_infill_filament:"0",embedding_wall_into_infill:"0",first_x_layer_fan_speed:"0",infill_instead_top_bottom_surfaces:"0",enable_overhang_speed:["1"],enable_height_slowdown:["0"],initial_layer_acceleration:["500"],initial_layer_infill_speed:["105"],inner_wall_acceleration:["0"],outer_wall_acceleration:["5000"],overhang_1_4_speed:["0"],overhang_2_4_speed:["50"],overhang_3_4_speed:["30"],overhang_4_4_speed:["10"],print_extruder_id:["1"],print_extruder_variant:["Direct Drive Standard"],slowdown_start_height:["0"],slowdown_start_speed:["1000"],slowdown_start_acc:["100000"],slowdown_end_height:["400"],slowdown_end_speed:["1000"],slowdown_end_acc:["100000"],small_perimeter_speed:["50%"],small_perimeter_threshold:["0"],sparse_infill_acceleration:["100%"],top_surface_acceleration:["2000"],travel_speed_z:["0"],vertical_shell_speed:["80%"]},filament:{activate_air_filtration:"0",additional_cooling_fan_speed:"70",chamber_temperatures:"0",circle_compensation_speed:"200",close_fan_the_first_x_layers:"1",complete_print_exhaust_fan_speed:"70",cool_plate_temp:"35",cool_plate_temp_initial_layer:"35",counter_coef_1:"0",counter_coef_2:"0.008",counter_coef_3:"-0.041",counter_limit_max:"0.033",counter_limit_min:"-0.035",diameter_limit:"50",during_print_exhaust_fan_speed:"70",eng_plate_temp:"0",eng_plate_temp_initial_layer:"0",fan_cooling_layer_time:"80",fan_max_speed:"80",fan_min_speed:"60",filament_adaptive_volumetric_speed:"0",filament_adhesiveness_category:"100",filament_change_length:"10",filament_cooling_before_tower:"10",filament_cost:"20",filament_density:"1.24",filament_deretraction_speed:"nil",filament_diameter:"1.75",filament_end_gcode:`; filament end gcode 

`,filament_extruder_variant:"Direct Drive Standard",filament_flow_ratio:"0.98",filament_flush_temp:"0",filament_flush_volumetric_speed:"0",filament_is_support:"0",filament_long_retractions_when_cut:"nil",filament_max_volumetric_speed:"12",filament_minimal_purge_on_wipe_tower:"15",filament_pre_cooling_temperature:"0",filament_pre_cooling_temperature_nc:"0",filament_prime_volume:"45",filament_prime_volume_nc:"60",filament_printable:"3",filament_ramming_travel_time:"0",filament_ramming_travel_time_nc:"0",filament_ramming_volumetric_speed:"-1",filament_ramming_volumetric_speed_nc:"-1",filament_retract_before_wipe:"nil",filament_retract_length_nc:"14",filament_retract_restart_extra:"nil",filament_retract_when_changing_layer:"nil",filament_retraction_distances_when_cut:"nil",filament_retraction_length:"nil",filament_retraction_minimum_travel:"nil",filament_retraction_speed:"nil",filament_scarf_gap:"15%",filament_scarf_height:"10%",filament_scarf_length:"10",filament_scarf_seam_type:"none",filament_settings_id:"Generic PLA @BBL A1M",filament_shrink:"100%",filament_soluble:"0",filament_start_gcode:`; filament start gcode
{if  (bed_temperature[current_extruder] >45)||(bed_temperature_initial_layer[current_extruder] >45)}M106 P3 S255
{elsif(bed_temperature[current_extruder] >35)||(bed_temperature_initial_layer[current_extruder] >35)}M106 P3 S180
{endif};Prevent PLA from jamming


{if activate_air_filtration[current_extruder] && support_air_filtration}
M106 P3 S{during_print_exhaust_fan_speed_num[current_extruder]} 
{endif}`,filament_type:"PLA",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"60",hot_plate_temp_initial_layer:"60",impact_strength_z:"10.0",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"220",nozzle_temperature_initial_layer:"220",nozzle_temperature_range_high:"240",nozzle_temperature_range_low:"190",overhang_fan_speed:"100",overhang_fan_threshold:"50%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"8",slow_down_min_speed:"20",supertack_plate_temp:"45",supertack_plate_temp_initial_layer:"45",temperature_vitrification:"45",textured_plate_temp:"65",textured_plate_temp_initial_layer:"65",volumetric_speed_coefficients:"0 0 0 0 0 0"}},"PETG-0.4":{project:{name:"0.20mm Standard @BBL A1M",from:"system",nozzle_diameter:["0.4"],printer_variant:"0.4",auxiliary_fan:"0",apply_top_surface_compensation:"0",fan_direction:"undefine",best_object_pos:"0.7x0.5",default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_print_profile:"0.20mm Standard @BBL A1M",deretraction_speed:["30"],extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_clearance_dist_to_rod:"56.5",extruder_colour:["#018001"],enable_long_retraction_when_cut:"2",enable_pre_heating:"0",extruder_offset:["0x0"],gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",extruder_max_nozzle_count:["1"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],long_retractions_when_cut:["0"],machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_x:["20000","20000"],machine_max_acceleration_y:["20000","20000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_prepare_compensation_time:"260",machine_switch_extruder_time:"0",machine_unload_filament_time:"34",machine_hotend_change_time:"0",master_extruder_id:"1",max_layer_height:["0.28"],min_layer_height:["0.08"],nozzle_height:"4.76",nozzle_flush_dataset:["0"],printable_height:"180",printer_settings_id:"Bambu Lab A1 mini 0.4 nozzle",printer_structure:"i3",printer_technology:"FFF",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["0.8"],retraction_minimum_travel:["1"],retraction_speed:["30"],scan_first_layer:"0",silent_mode:"0",single_extruder_multi_material:"1",support_air_filtration:"0",support_cooling_filter:"0",cooling_filter_enabled:"0",auto_disable_filter_on_overheat:"0",support_chamber_temp_control:"0",support_object_skip_flush:"0",wipe:["1"],wrapping_exclude_area:[],z_hop:["0.4"],upward_compatible_machine:["Bambu Lab P1S 0.4 nozzle","Bambu Lab P1P 0.4 nozzle","Bambu Lab X1 0.4 nozzle","Bambu Lab X1 Carbon 0.4 nozzle","Bambu Lab X1E 0.4 nozzle","Bambu Lab A1 0.4 nozzle","Bambu Lab H2D 0.4 nozzle","Bambu Lab H2D Pro 0.4 nozzle","Bambu Lab H2S 0.4 nozzle","Bambu Lab P2S 0.4 nozzle","Bambu Lab H2C 0.4 nozzle"],machine_start_gcode:`;===== machine: A1 mini =========================
;===== date: 20250822 ==================

;===== start to heat heatbead&hotend==========
M1002 gcode_claim_action : 2
M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
M104 S170
M140 S[bed_temperature_initial_layer_single]
G392 S0 ;turn off clog detect
M9833.2
;=====start printer sound ===================
M17
M400 S1
M1006 S1
M1006 A0 B0 L100 C37 D10 M100 E37 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E43 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C49 D10 M100 E49 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C39 D10 M100 E48 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 W
M18
;=====avoid end stop =================
G91
G380 S2 Z30 F1200
G380 S3 Z-20 F1200
G1 Z5 F1200
G90

;===== reset machine status =================
M204 S6000

M630 S0 P0
G91
M17 Z0.3 ; lower the z-motor current

G90
M17 X0.7 Y0.9 Z0.5 ; reset motor current to default
M960 S5 P1 ; turn on logo lamp
G90
M83
M220 S100 ;Reset Feedrate
M221 S100 ;Reset Flowrate
M73.2   R1.0 ;Reset left time magnitude
;====== cog noise reduction=================
M982.2 S1 ; turn on cog noise reduction

;===== prepare print temperature and material ==========
M400
M18
M109 S100 H170
M104 S170
M400
M17
M400
G28 X

M211 X0 Y0 Z0 ;turn off soft endstop ; turn off soft endstop to prevent protential logic problem

M975 S1 ; turn on

G1 X0.0 F30000
G1 X-13.5 F3000

M620 M ;enable remap
M620 S[initial_no_support_extruder]A   ; switch material if AMS exist
    G392 S0 ;turn on clog detect
    M1002 gcode_claim_action : 4
    M400
    M1002 set_filament_type:UNKNOWN
    M109 S[nozzle_temperature_initial_layer]
    M104 S250
    M400
    T[initial_no_support_extruder]
    G1 X-13.5 F3000
    M400
    M620.1 E F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60} T{flush_temperatures[initial_no_support_extruder]}
    M109 S250 ;set nozzle to common flush temp
    M106 P1 S0
    G92 E0
    G1 E50 F200
    M400
    M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
    M104 S{flush_temperatures[initial_no_support_extruder]}
    G92 E0
    G1 E50 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M400
    M106 P1 S178
    G92 E0
    G1 E5 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-20} ; drop nozzle temp, make filament shink a bit
    M104 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G92 E0
    G1 E-0.5 F300

    G1 X0 F30000
    G1 X-13.5 F3000
    G1 X0 F30000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X0 F30000
    G1 X-13.5 F3000
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G392 S0 ;turn off clog detect
M621 S[initial_no_support_extruder]A

M400
M106 P1 S0
;===== prepare print temperature and material end =====


;===== mech mode fast check============================
M1002 gcode_claim_action : 3
G0 X25 Y175 F20000 ; find a soft place to home
;M104 S0
G28 Z P0 T300; home z with low precision,permit 300deg temperature
G29.2 S0 ; turn off ABL
M104 S170

; build plate detect
M1002 judge_flag build_plate_detect_flag
M622 S1
  G39.4
  M400
M623

G1 Z5 F3000
G1 X90 Y-1 F30000
M400 P200
M970.3 Q1 A7 K0 O2
M974 Q1 S2 P0

G1 X90 Y0 Z5 F30000
M400 P200
M970 Q0 A10 B50 C90 H15 K0 M20 O3
M974 Q0 S2 P0

M975 S1
G1 F30000
G1 X-1 Y10
G28 X ; re-home XY

;===== wipe nozzle ===============================
M1002 gcode_claim_action : 14
M975 S1

M104 S170 ; set temp down to heatbed acceptable
M106 S255 ; turn on fan (G28 has turn off fan)
M211 S; push soft endstop status
M211 X0 Y0 Z0 ;turn off Z axis endstop

M83
G1 E-1 F500
G90
M83

M109 S170
M104 S140
G0 X90 Y-4 F30000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X91 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X92 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X93 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X94 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X95 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X96 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X97 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X98 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200

G1 Z5 F30000
;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5 F3000
G0 X50 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G0 X85 Y185 F10000 ;move to exposed steel surface and stop the nozzle
G0 Z-1.01 F10000
G91

G2 I1 J0 X2 Y0 F2000.1
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5

G90
G1 Z5 F30000
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5
G0 X55 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G1 Z10
G1 X85 Y185
G1 Z-1.01
G1 X95
G1 X90

M211 R; pop softend status

M106 S0 ; turn off fan , too noisy
;===== wipe nozzle end ================================


;===== wait heatbed  ====================
M1002 gcode_claim_action : 2
M104 S0
M190 S[bed_temperature_initial_layer_single];set bed temp
M109 S140

G1 Z5 F3000
G29.2 S1
G1 X10 Y10 F20000

;===== bed leveling ==================================
;M1002 set_flag g29_before_print_flag=1
M1002 judge_flag g29_before_print_flag
M622 J1
    M1002 gcode_claim_action : 1
    G29 A1 X{first_layer_print_min[0]} Y{first_layer_print_min[1]} I{first_layer_print_size[0]} J{first_layer_print_size[1]}
    M400
    M500 ; save cali data
M623
;===== bed leveling end ================================

;===== home after wipe mouth============================
M1002 judge_flag g29_before_print_flag
M622 J0

    M1002 gcode_claim_action : 13
    G28 T145

M623

;===== home after wipe mouth end =======================

M975 S1 ; turn on vibration supression
;===== nozzle load line ===============================
M975 S1
G90
M83
T1000

G1 X-13.5 Y0 Z10 F10000
G1 E1.2 F500
M400
M1002 set_filament_type:UNKNOWN
M109 S{nozzle_temperature[initial_extruder]}
M400

M412 S1 ;    ===turn on  filament runout detection===
M400 P10

G392 S0 ;turn on clog detect

M620.3 W1; === turn on filament tangle detection===
M400 S2

M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
;M1002 set_flag extrude_cali_flag=1
M1002 judge_flag extrude_cali_flag
M622 J1
    M1002 gcode_claim_action : 8
    
    M400
    M900 K0.0 L1000.0 M1.0
    G90
    M83
    G0 X68 Y-4 F30000
    G0 Z0.3 F18000 ;Move to start position
    M400
    G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
    G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 Y0 Z0 F20000
    M400
    
    G1 X-13.5 Y0 Z10 F10000
    M400
    
    G1 E10 F{outer_wall_volumetric_speed/2.4*60}
    M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

    M1002 judge_last_extrude_cali_success
    M622 J0
        M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
        M106 P1 S178
        M400 S7
        G1 X0 F18000
        G1 X-13.5 F3000
        G1 X0 F18000 ;wipe and shake
        G1 X-13.5 F3000
        G1 X0 F12000 ;wipe and shake
        M400
        M106 P1 S0
    M623
    
    G1 X-13.5 F3000
    M400
    M984 A0.1 E1 S1 F{outer_wall_volumetric_speed/2.4} H[nozzle_diameter]
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

M623 ; end of "draw extrinsic para cali paint"

;===== extrude cali test ===============================
M104 S{nozzle_temperature_initial_layer[initial_extruder]}
G90
M83
G0 X68 Y-2.5 F30000
G0 Z0.3 F18000 ;Move to start position
G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X115 Z0 F20000
G0 Z5
M400

;========turn off light and wait extrude temperature =============
M1002 gcode_claim_action : 0

M400 ; wait all motion done before implement the emprical L parameters

;===== for Textured PEI Plate , lower the nozzle as the nozzle was touching topmost of the texture when homing ==
;curr_bed_type={curr_bed_type}
{if curr_bed_type=="Textured PEI Plate"}
G29.1 Z{-0.02} ; for Textured PEI Plate
{endif}

M960 S1 P0 ; turn off laser
M960 S2 P0 ; turn off laser
M106 S0 ; turn off fan
M106 P2 S0 ; turn off big fan
M106 P3 S0 ; turn off chamber fan

M975 S1 ; turn on mech mode supression
G90
M83
T1000

M211 X0 Y0 Z0 ;turn off soft endstop
M1007 S1



`,machine_end_gcode:`;===== date: 20231229 =====================
;turn off nozzle clog detect
G392 S0

M400 ; wait for buffer to clear
G92 E0 ; zero the extruder
G1 E-0.8 F1800 ; retract
G1 Z{max_layer_z + 0.5} F900 ; lower z a little
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
{if !spiral_mode && print_sequence != "by object"}
M1002 judge_flag timelapse_record_flag
M622 J1
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M991 S0 P-1 ;end timelapse at safe pos
M623
{endif}

M140 S0 ; turn off bed
M106 S0 ; turn off fan
M106 P2 S0 ; turn off remote part cooling fan
M106 P3 S0 ; turn off chamber cooling fan

;G1 X27 F15000 ; wipe

; pull back filament to AMS
M620 S255
G1 X181 F12000
T255
G1 X0 F18000
G1 X-13.0 F3000
G1 X0 F18000 ; wipe
M621 S255

M104 S0 ; turn off hotend

M400 ; wait all motion done
M17 S
M17 Z0.4 ; lower z motor current to reduce impact if there is something in the bottom
{if (max_layer_z + 100.0) < 180}
    G1 Z{max_layer_z + 100.0} F600
    G1 Z{max_layer_z +98.0}
{else}
    G1 Z180 F600
    G1 Z180
{endif}
M400 P100
M17 R ; restore z current

G90
G1 X-13 Y180 F3600

G91
G1 Z-1 F600
G90
M83

M220 S100  ; Reset feedrate magnitude
M201.2 K1.0 ; Reset acc magnitude
M73.2   R1.0 ;Reset left time magnitude
M1002 set_gcode_claim_speed_level : 0

;=====printer finish  sound=========
M17
M400 S1
M1006 S1
M1006 A0 B20 L100 C37 D20 M100 E42 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C46 D10 M100 E46 F10 N100
M1006 A44 B20 L100 C39 D20 M100 E48 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C0 D10 M100 E48 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B20 L100 C41 D20 M100 E49 F20 N100
M1006 A0 B20 L100 C0 D20 M100 E0 F20 N100
M1006 A0 B20 L100 C37 D20 M100 E37 F20 N100
M1006 W
;=====printer finish  sound=========
M400 S1
M18 X Y Z
`,time_lapse_gcode:`;===================== date: 20250206 =====================
{if !spiral_mode && print_sequence != "by object"}
; don't support timelapse gcode in spiral_mode and by object sequence for I3 structure printer
; SKIPPABLE_START
; SKIPTYPE: timelapse
M622.1 S1 ; for prev firmware, default turned on
M1002 judge_flag timelapse_record_flag
M622 J1
G92 E0
G1 Z{max_layer_z + 0.4}
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
M400
M1004 S5 P1  ; external shutter
M400 P300
M971 S11 C11 O0
G92 E0
G1 X0 F18000
M623

; SKIPTYPE: head_wrap_detect
M622.1 S1
M1002 judge_flag g39_3rd_layer_detect_flag
M622 J1
    ; enable nozzle clog detect at 3rd layer
    {if layer_num == 2}
      M400
      G90
      M83
      M204 S5000
      G0 Z2 F4000
      G0 X187 Y178 F20000
      G39 S1 X187 Y178
      G0 Z2 F4000
    {endif}


    M622.1 S1
    M1002 judge_flag g39_detection_flag
    M622 J1
      {if !in_head_wrap_detect_zone}
        M622.1 S0
        M1002 judge_flag g39_mass_exceed_flag
        M622 J1
        {if layer_num > 2}
            G392 S0
            M400
            G90
            M83
            M204 S5000
            G0 Z{max_layer_z + 0.4} F4000
            G39.3 S1
            G0 Z{max_layer_z + 0.4} F4000
            G392 S0
          {endif}
        M623
    {endif}
    M623
M623
; SKIPPABLE_END
{endif}


`,wrapping_detection_gcode:"",change_filament_gcode:`;===== A1mini 20251031 =====
G392 S0
M1007 S0
M620 S[next_extruder]A
M204 S9000
G1 Z{max_layer_z + 3.0} F1200

M400
M106 P1 S0
M106 P2 S0
{if old_filament_temp > 142 && next_extruder < 255}
M104 S[old_filament_temp]
{endif}

G1 X180 F18000

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E-{retraction_distances_when_cut[previous_extruder]} F1200
{else}
M620.11 S0
{endif}
M400

M620.1 E F{flush_volumetric_speeds[previous_extruder]/2.4053*60} T{flush_temperatures[previous_extruder]}
M620.10 A0 F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
T[next_extruder]
M620.1 E F{flush_volumetric_speeds[next_extruder]/2.4053*60} T{flush_temperatures[next_extruder]}
M620.10 A1 F{flush_volumetric_speeds[next_extruder]/2.4053*60} L[flush_length] H[nozzle_diameter] T{flush_temperatures[next_extruder]}

G1 Y90 F9000

{if next_extruder < 255}

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M628 S1
G92 E0
G1 E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M400
M629 S1
{else}
M620.11 S0
{endif}

M400
G92 E0
M628 S0

{if flush_length_1 > 1}
; FLUSH_START
; always use highest temperature to flush
M400
M1002 set_filament_type:UNKNOWN
M109 S[flush_temperatures[next_extruder]]
M106 P1 S60
{if flush_length_1 > 23.7}
G1 E23.7 F{flush_volumetric_speeds[previous_extruder]/2.4053*60} ; do not need pulsatile flushing for start part
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
{else}
G1 E{flush_length_1} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
{endif}
; FLUSH_END
G1 E-[old_retract_length_toolchange] F1800
G1 E[old_retract_length_toolchange] F300
M400
M1002 set_filament_type:{filament_type[next_extruder]}
{endif}

{if flush_length_1 > 45 && flush_length_2 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_2 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_2 > 45 && flush_length_3 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_3 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_3 > 45 && flush_length_4 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_4 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
; FLUSH_END
{endif}

M629

M400
M106 P1 S60
M109 S[new_filament_temp]
G1 E5 F{flush_volumetric_speeds[next_extruder]/2.4053*60} ;Compensate for filament spillage during waiting temperature
M400
G92 E0
G1 E-[new_retract_length_toolchange] F1800
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
G1 Z{max_layer_z + 3.0} F3000
M106 P1 S0
{if layer_z <= (initial_layer_print_height + 0.001)}
M204 S[initial_layer_acceleration]
{else}
M204 S[default_acceleration]
{endif}
{else}
G1 X[x_after_toolchange] Y[y_after_toolchange] Z[z_after_toolchange] F12000
{endif}

M622.1 S0
M9833 F{outer_wall_volumetric_speed/2.4} A0.3 ; cali dynamic extrusion compensation
M1002 judge_flag filament_need_cali_flag
M622 J1
  G92 E0
  G1 E-[new_retract_length_toolchange] F1800
  M400
  
  M106 P1 S178
  M400 S7
  G1 X0 F18000
  G1 X-13.5 F3000
  G1 X0 F18000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  M400
  M106 P1 S0 
M623

M621 S[next_extruder]A
G392 S0

M1007 S1
`,bed_exclude_area:[],default_nozzle_volume_type:["Standard"],extruder_printable_area:[],extruder_printable_height:[],extruder_type:["Direct Drive"],extruder_variant_list:["Direct Drive Standard"],head_wrap_detect_zone:["156x152","180x152","180x180","156x180"],machine_max_acceleration_travel:["9000","9000"],nozzle_type:["stainless_steel"],nozzle_volume:["92"],physical_extruder_map:["0"],printable_area:["0x0","180x0","180x180","0x180"],printer_extruder_id:["1"],printer_extruder_variant:["Direct Drive Standard"],retract_lift_above:["0"],retract_lift_below:["179"],wipe_distance:["2"],z_hop_types:["Auto Lift"],layer_change_gcode:`; layer num/total_layer_count: {layer_num+1}/[total_layer_count]
; update layer progress
M73 L{layer_num+1}
M991 S0 P{layer_num} ;notify layer change
`,machine_pause_gcode:"M400 U1",printer_model:"Bambu Lab A1 mini",bottom_shell_layers:"3",bottom_color_penetration_layers:"3",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["50"],brim_object_gap:"0.1",brim_width:"5",compatible_printers_condition:"",circle_compensation_manual_offset:"0",default_acceleration:["6000"],detect_floating_vertical_shell:"1",detect_overhang_wall:"1",detect_thin_wall:"0",draft_shield:"disabled",elefant_foot_compensation:"0",enable_arc_fitting:"1",enable_prime_tower:"1",enable_support:"0",enable_circle_compensation:"0",enable_wrapping_detection:"0",filename_format:"{input_filename_base}_{filament_type[0]}_{print_time}.gcode",gap_infill_speed:["250"],infill_combination:"0",infill_direction:"45",infill_wall_overlap:"15%",initial_layer_line_width:"0.5",initial_layer_print_height:"0.2",initial_layer_speed:["50"],inner_wall_line_width:"0.45",inner_wall_speed:["300"],interface_shells:"0",internal_bridge_support_thickness:"0.8",internal_solid_infill_line_width:"0.42",internal_solid_infill_speed:["250"],ironing_flow:"10%",ironing_inset:"0.21",ironing_spacing:"0.15",ironing_speed:"30",ironing_type:"no ironing",infill_lock_depth:"1.0",initial_layer_travel_acceleration:["6000"],infill_shift_step:"0.4",infill_rotate_step:"0",layer_height:"0.2",line_width:"0.42",locked_skin_infill_pattern:"crosszag",locked_skeleton_infill_pattern:"zigzag",max_bridge_length:"0",max_travel_detour_distance:"0",avoid_crossing_wall_includes_support:"0",minimum_sparse_infill_area:"15",outer_wall_line_width:"0.42",outer_wall_speed:["200"],overhang_totally_speed:["10"],override_filament_scarf_seam_setting:"0",pre_start_fan_time:["0"],prime_tower_width:"35",print_sequence:"by layer",print_settings_id:"0.20mm Standard @BBL A1M",prime_tower_brim_width:"3",prime_tower_enable_framework:"0",prime_tower_lift_speed:"90",prime_tower_lift_height:"-1",prime_tower_max_speed:"90",prime_tower_flat_ironing:"0",raft_layers:"0",reduce_crossing_wall:"0",reduce_infill_retraction:"1",resolution:"0.012",scarf_angle_threshold:"155",seam_position:"aligned",seam_placement_away_from_overhangs:"0",skirt_distance:"2",skirt_height:"1",skirt_loops:"0",smooth_coefficient:"80",sparse_infill_density:"15%",fill_multiline:"1",skeleton_infill_density:"15%",skin_infill_density:"15%",sparse_infill_line_width:"0.45",skin_infill_line_width:"0.45",skin_infill_depth:"2.0",skeleton_infill_line_width:"0.45",sparse_infill_pattern:"grid",sparse_infill_speed:["270"],spiral_mode:"0",standby_temperature_delta:"-5",support_base_pattern:"default",support_base_pattern_spacing:"2.5",support_bottom_z_distance:"0.2",support_expansion:"0",support_filament:"0",support_interface_bottom_layers:"2",support_interface_filament:"0",support_interface_loop_pattern:"0",support_interface_pattern:"auto",support_interface_spacing:"0.5",support_interface_speed:["80"],support_interface_top_layers:"2",support_line_width:"0.42",support_object_xy_distance:"0.35",support_on_build_plate_only:"0",support_speed:["150"],support_style:"default",support_threshold_angle:"30",support_top_z_distance:"0.2",support_type:"tree(auto)",seam_slope_type:"none",seam_slope_start_height:"10%",seam_slope_gap:"0",seam_slope_min_length:"10",symmetric_infill_y_axis:"0",top_shell_layers:"5",top_color_penetration_layers:"5",top_shell_thickness:"1.0",top_surface_line_width:"0.42",top_surface_pattern:"monotonicline",top_surface_speed:["200"],travel_acceleration:["10000"],travel_speed:["700"],tree_support_branch_angle:"45",tree_support_branch_diameter:"2",tree_support_wall_count:"-1",wall_generator:"classic",wall_loops:"2",wipe_tower_no_sparse_layers:"0",xy_contour_compensation:"0",xy_hole_compensation:"0",z_direction_outwall_speed_continuous:"0",sparse_infill_filament:"0",wall_filament:"0",solid_infill_filament:"0",embedding_wall_into_infill:"0",first_x_layer_fan_speed:"0",infill_instead_top_bottom_surfaces:"0",enable_overhang_speed:["1"],enable_height_slowdown:["0"],initial_layer_acceleration:["500"],initial_layer_infill_speed:["105"],inner_wall_acceleration:["0"],outer_wall_acceleration:["5000"],overhang_1_4_speed:["0"],overhang_2_4_speed:["50"],overhang_3_4_speed:["30"],overhang_4_4_speed:["10"],print_extruder_id:["1"],print_extruder_variant:["Direct Drive Standard"],slowdown_start_height:["0"],slowdown_start_speed:["1000"],slowdown_start_acc:["100000"],slowdown_end_height:["400"],slowdown_end_speed:["1000"],slowdown_end_acc:["100000"],small_perimeter_speed:["50%"],small_perimeter_threshold:["0"],sparse_infill_acceleration:["100%"],top_surface_acceleration:["2000"],travel_speed_z:["0"],vertical_shell_speed:["80%"]},filament:{activate_air_filtration:"0",additional_cooling_fan_speed:"0",chamber_temperatures:"0",circle_compensation_speed:"200",close_fan_the_first_x_layers:"3",complete_print_exhaust_fan_speed:"70",cool_plate_temp:"0",cool_plate_temp_initial_layer:"0",counter_coef_1:"0",counter_coef_2:"0.008",counter_coef_3:"-0.041",counter_limit_max:"0.033",counter_limit_min:"-0.035",diameter_limit:"50",during_print_exhaust_fan_speed:"70",eng_plate_temp:"70",eng_plate_temp_initial_layer:"70",fan_cooling_layer_time:"30",fan_max_speed:"90",fan_min_speed:"40",filament_adaptive_volumetric_speed:"0",filament_adhesiveness_category:"300",filament_change_length:"10",filament_cooling_before_tower:"10",filament_cost:"30",filament_density:"1.27",filament_deretraction_speed:"nil",filament_diameter:"1.75",filament_end_gcode:`; filament end gcode 

`,filament_extruder_variant:"Direct Drive Standard",filament_flow_ratio:"0.95",filament_flush_temp:"0",filament_flush_volumetric_speed:"0",filament_is_support:"0",filament_long_retractions_when_cut:"nil",filament_max_volumetric_speed:"8",filament_minimal_purge_on_wipe_tower:"15",filament_pre_cooling_temperature:"0",filament_pre_cooling_temperature_nc:"0",filament_prime_volume:"45",filament_prime_volume_nc:"60",filament_printable:"3",filament_ramming_travel_time:"0",filament_ramming_travel_time_nc:"0",filament_ramming_volumetric_speed:"-1",filament_ramming_volumetric_speed_nc:"-1",filament_retract_before_wipe:"nil",filament_retract_length_nc:"14",filament_retract_restart_extra:"nil",filament_retract_when_changing_layer:"nil",filament_retraction_distances_when_cut:"nil",filament_retraction_length:"nil",filament_retraction_minimum_travel:"nil",filament_retraction_speed:"nil",filament_scarf_gap:"0%",filament_scarf_height:"10%",filament_scarf_length:"10",filament_scarf_seam_type:"none",filament_settings_id:"Generic PETG @BBL A1M",filament_shrink:"100%",filament_soluble:"0",filament_start_gcode:`; filament start gcode
{if (bed_temperature[current_extruder] >80)||(bed_temperature_initial_layer[current_extruder] >80)}M106 P3 S255
{elsif (bed_temperature[current_extruder] >60)||(bed_temperature_initial_layer[current_extruder] >60)}M106 P3 S180
{endif}

{if activate_air_filtration[current_extruder] && support_air_filtration}
M106 P3 S{during_print_exhaust_fan_speed_num[current_extruder]} 
{endif}`,filament_type:"PETG",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"70",hot_plate_temp_initial_layer:"70",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"255",nozzle_temperature_initial_layer:"255",nozzle_temperature_range_high:"270",nozzle_temperature_range_low:"220",overhang_fan_speed:"90",overhang_fan_threshold:"10%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"12",slow_down_min_speed:"20",supertack_plate_temp:"70",supertack_plate_temp_initial_layer:"70",temperature_vitrification:"70",textured_plate_temp:"70",textured_plate_temp_initial_layer:"70",volumetric_speed_coefficients:"0 0 0 0 0 0"}},"PLA-0.6":{project:{name:"0.24mm Optimal @BBL A1M 0.6 nozzle",from:"system",nozzle_diameter:["0.6"],printer_variant:"0.6",auxiliary_fan:"0",apply_top_surface_compensation:"0",fan_direction:"undefine",best_object_pos:"0.7x0.5",default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_print_profile:"0.30mm Standard @BBL A1M 0.6 nozzle",deretraction_speed:["30"],extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_clearance_dist_to_rod:"56.5",extruder_colour:["#018001"],enable_long_retraction_when_cut:"2",enable_pre_heating:"0",extruder_offset:["0x0"],gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",extruder_max_nozzle_count:["1"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],long_retractions_when_cut:["0"],machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_x:["20000","20000"],machine_max_acceleration_y:["20000","20000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_prepare_compensation_time:"260",machine_switch_extruder_time:"0",machine_unload_filament_time:"34",machine_hotend_change_time:"0",master_extruder_id:"1",max_layer_height:["0.42"],min_layer_height:["0.12"],nozzle_height:"4.76",nozzle_flush_dataset:["0"],printable_height:"180",printer_settings_id:"Bambu Lab A1 mini 0.6 nozzle",printer_structure:"i3",printer_technology:"FFF",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["1.4"],retraction_minimum_travel:["3"],retraction_speed:["30"],scan_first_layer:"0",silent_mode:"0",single_extruder_multi_material:"1",support_air_filtration:"0",support_cooling_filter:"0",cooling_filter_enabled:"0",auto_disable_filter_on_overheat:"0",support_chamber_temp_control:"0",support_object_skip_flush:"0",wipe:["1"],wrapping_exclude_area:[],z_hop:["0.4"],upward_compatible_machine:["Bambu Lab P1S 0.6 nozzle","Bambu Lab P1P 0.6 nozzle","Bambu Lab X1 0.6 nozzle","Bambu Lab X1 Carbon 0.6 nozzle","Bambu Lab X1E 0.6 nozzle","Bambu Lab A1 0.6 nozzle","Bambu Lab H2D 0.6 nozzle","Bambu Lab H2D Pro 0.6 nozzle","Bambu Lab H2S 0.6 nozzle","Bambu Lab P2S 0.6 nozzle","Bambu Lab H2C 0.6 nozzle"],machine_start_gcode:`;===== machine: A1 mini =========================
;===== date: 20250822 ==================

;===== start to heat heatbead&hotend==========
M1002 gcode_claim_action : 2
M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
M104 S170
M140 S[bed_temperature_initial_layer_single]
G392 S0 ;turn off clog detect
M9833.2
;=====start printer sound ===================
M17
M400 S1
M1006 S1
M1006 A0 B0 L100 C37 D10 M100 E37 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E43 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C49 D10 M100 E49 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C39 D10 M100 E48 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 W
M18
;=====avoid end stop =================
G91
G380 S2 Z30 F1200
G380 S3 Z-20 F1200
G1 Z5 F1200
G90

;===== reset machine status =================
M204 S6000

M630 S0 P0
G91
M17 Z0.3 ; lower the z-motor current

G90
M17 X0.7 Y0.9 Z0.5 ; reset motor current to default
M960 S5 P1 ; turn on logo lamp
G90
M83
M220 S100 ;Reset Feedrate
M221 S100 ;Reset Flowrate
M73.2   R1.0 ;Reset left time magnitude
;====== cog noise reduction=================
M982.2 S1 ; turn on cog noise reduction

;===== prepare print temperature and material ==========
M400
M18
M109 S100 H170
M104 S170
M400
M17
M400
G28 X

M211 X0 Y0 Z0 ;turn off soft endstop ; turn off soft endstop to prevent protential logic problem

M975 S1 ; turn on

G1 X0.0 F30000
G1 X-13.5 F3000

M620 M ;enable remap
M620 S[initial_no_support_extruder]A   ; switch material if AMS exist
    G392 S0 ;turn on clog detect
    M1002 gcode_claim_action : 4
    M400
    M1002 set_filament_type:UNKNOWN
    M109 S[nozzle_temperature_initial_layer]
    M104 S250
    M400
    T[initial_no_support_extruder]
    G1 X-13.5 F3000
    M400
    M620.1 E F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60} T{flush_temperatures[initial_no_support_extruder]}
    M109 S250 ;set nozzle to common flush temp
    M106 P1 S0
    G92 E0
    G1 E50 F200
    M400
    M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
    M104 S{flush_temperatures[initial_no_support_extruder]}
    G92 E0
    G1 E50 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M400
    M106 P1 S178
    G92 E0
    G1 E5 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-20} ; drop nozzle temp, make filament shink a bit
    M104 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G92 E0
    G1 E-0.5 F300

    G1 X0 F30000
    G1 X-13.5 F3000
    G1 X0 F30000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X0 F30000
    G1 X-13.5 F3000
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G392 S0 ;turn off clog detect
M621 S[initial_no_support_extruder]A

M400
M106 P1 S0
;===== prepare print temperature and material end =====


;===== mech mode fast check============================
M1002 gcode_claim_action : 3
G0 X25 Y175 F20000 ; find a soft place to home
;M104 S0
G28 Z P0 T300; home z with low precision,permit 300deg temperature
G29.2 S0 ; turn off ABL
M104 S170

; build plate detect
M1002 judge_flag build_plate_detect_flag
M622 S1
  G39.4
  M400
M623

G1 Z5 F3000
G1 X90 Y-1 F30000
M400 P200
M970.3 Q1 A7 K0 O2
M974 Q1 S2 P0

G1 X90 Y0 Z5 F30000
M400 P200
M970 Q0 A10 B50 C90 H15 K0 M20 O3
M974 Q0 S2 P0

M975 S1
G1 F30000
G1 X-1 Y10
G28 X ; re-home XY

;===== wipe nozzle ===============================
M1002 gcode_claim_action : 14
M975 S1

M104 S170 ; set temp down to heatbed acceptable
M106 S255 ; turn on fan (G28 has turn off fan)
M211 S; push soft endstop status
M211 X0 Y0 Z0 ;turn off Z axis endstop

M83
G1 E-1 F500
G90
M83

M109 S170
M104 S140
G0 X90 Y-4 F30000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X91 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X92 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X93 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X94 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X95 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X96 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X97 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X98 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200

G1 Z5 F30000
;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5 F3000
G0 X50 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G0 X85 Y185 F10000 ;move to exposed steel surface and stop the nozzle
G0 Z-1.01 F10000
G91

G2 I1 J0 X2 Y0 F2000.1
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5

G90
G1 Z5 F30000
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5
G0 X55 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G1 Z10
G1 X85 Y185
G1 Z-1.01
G1 X95
G1 X90

M211 R; pop softend status

M106 S0 ; turn off fan , too noisy
;===== wipe nozzle end ================================


;===== wait heatbed  ====================
M1002 gcode_claim_action : 2
M104 S0
M190 S[bed_temperature_initial_layer_single];set bed temp
M109 S140

G1 Z5 F3000
G29.2 S1
G1 X10 Y10 F20000

;===== bed leveling ==================================
;M1002 set_flag g29_before_print_flag=1
M1002 judge_flag g29_before_print_flag
M622 J1
    M1002 gcode_claim_action : 1
    G29 A1 X{first_layer_print_min[0]} Y{first_layer_print_min[1]} I{first_layer_print_size[0]} J{first_layer_print_size[1]}
    M400
    M500 ; save cali data
M623
;===== bed leveling end ================================

;===== home after wipe mouth============================
M1002 judge_flag g29_before_print_flag
M622 J0

    M1002 gcode_claim_action : 13
    G28 T145

M623

;===== home after wipe mouth end =======================

M975 S1 ; turn on vibration supression
;===== nozzle load line ===============================
M975 S1
G90
M83
T1000

G1 X-13.5 Y0 Z10 F10000
G1 E1.2 F500
M400
M1002 set_filament_type:UNKNOWN
M109 S{nozzle_temperature[initial_extruder]}
M400

M412 S1 ;    ===turn on  filament runout detection===
M400 P10

G392 S0 ;turn on clog detect

M620.3 W1; === turn on filament tangle detection===
M400 S2

M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
;M1002 set_flag extrude_cali_flag=1
M1002 judge_flag extrude_cali_flag
M622 J1
    M1002 gcode_claim_action : 8
    
    M400
    M900 K0.0 L1000.0 M1.0
    G90
    M83
    G0 X68 Y-4 F30000
    G0 Z0.3 F18000 ;Move to start position
    M400
    G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
    G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 Y0 Z0 F20000
    M400
    
    G1 X-13.5 Y0 Z10 F10000
    M400
    
    G1 E10 F{outer_wall_volumetric_speed/2.4*60}
    M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

    M1002 judge_last_extrude_cali_success
    M622 J0
        M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
        M106 P1 S178
        M400 S7
        G1 X0 F18000
        G1 X-13.5 F3000
        G1 X0 F18000 ;wipe and shake
        G1 X-13.5 F3000
        G1 X0 F12000 ;wipe and shake
        M400
        M106 P1 S0
    M623
    
    G1 X-13.5 F3000
    M400
    M984 A0.1 E1 S1 F{outer_wall_volumetric_speed/2.4} H[nozzle_diameter]
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

M623 ; end of "draw extrinsic para cali paint"

;===== extrude cali test ===============================
M104 S{nozzle_temperature_initial_layer[initial_extruder]}
G90
M83
G0 X68 Y-2.5 F30000
G0 Z0.3 F18000 ;Move to start position
G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X115 Z0 F20000
G0 Z5
M400

;========turn off light and wait extrude temperature =============
M1002 gcode_claim_action : 0

M400 ; wait all motion done before implement the emprical L parameters

;===== for Textured PEI Plate , lower the nozzle as the nozzle was touching topmost of the texture when homing ==
;curr_bed_type={curr_bed_type}
{if curr_bed_type=="Textured PEI Plate"}
G29.1 Z{-0.02} ; for Textured PEI Plate
{endif}

M960 S1 P0 ; turn off laser
M960 S2 P0 ; turn off laser
M106 S0 ; turn off fan
M106 P2 S0 ; turn off big fan
M106 P3 S0 ; turn off chamber fan

M975 S1 ; turn on mech mode supression
G90
M83
T1000

M211 X0 Y0 Z0 ;turn off soft endstop
M1007 S1



`,machine_end_gcode:`;===== date: 20231229 =====================
;turn off nozzle clog detect
G392 S0

M400 ; wait for buffer to clear
G92 E0 ; zero the extruder
G1 E-0.8 F1800 ; retract
G1 Z{max_layer_z + 0.5} F900 ; lower z a little
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
{if !spiral_mode && print_sequence != "by object"}
M1002 judge_flag timelapse_record_flag
M622 J1
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M991 S0 P-1 ;end timelapse at safe pos
M623
{endif}

M140 S0 ; turn off bed
M106 S0 ; turn off fan
M106 P2 S0 ; turn off remote part cooling fan
M106 P3 S0 ; turn off chamber cooling fan

;G1 X27 F15000 ; wipe

; pull back filament to AMS
M620 S255
G1 X181 F12000
T255
G1 X0 F18000
G1 X-13.0 F3000
G1 X0 F18000 ; wipe
M621 S255

M104 S0 ; turn off hotend

M400 ; wait all motion done
M17 S
M17 Z0.4 ; lower z motor current to reduce impact if there is something in the bottom
{if (max_layer_z + 100.0) < 180}
    G1 Z{max_layer_z + 100.0} F600
    G1 Z{max_layer_z +98.0}
{else}
    G1 Z180 F600
    G1 Z180
{endif}
M400 P100
M17 R ; restore z current

G90
G1 X-13 Y180 F3600

G91
G1 Z-1 F600
G90
M83

M220 S100  ; Reset feedrate magnitude
M201.2 K1.0 ; Reset acc magnitude
M73.2   R1.0 ;Reset left time magnitude
M1002 set_gcode_claim_speed_level : 0

;=====printer finish  sound=========
M17
M400 S1
M1006 S1
M1006 A0 B20 L100 C37 D20 M100 E42 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C46 D10 M100 E46 F10 N100
M1006 A44 B20 L100 C39 D20 M100 E48 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C0 D10 M100 E48 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B20 L100 C41 D20 M100 E49 F20 N100
M1006 A0 B20 L100 C0 D20 M100 E0 F20 N100
M1006 A0 B20 L100 C37 D20 M100 E37 F20 N100
M1006 W
;=====printer finish  sound=========
M400 S1
M18 X Y Z
`,time_lapse_gcode:`;===================== date: 20250206 =====================
{if !spiral_mode && print_sequence != "by object"}
; don't support timelapse gcode in spiral_mode and by object sequence for I3 structure printer
; SKIPPABLE_START
; SKIPTYPE: timelapse
M622.1 S1 ; for prev firmware, default turned on
M1002 judge_flag timelapse_record_flag
M622 J1
G92 E0
G1 Z{max_layer_z + 0.4}
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
M400
M1004 S5 P1  ; external shutter
M400 P300
M971 S11 C11 O0
G92 E0
G1 X0 F18000
M623

; SKIPTYPE: head_wrap_detect
M622.1 S1
M1002 judge_flag g39_3rd_layer_detect_flag
M622 J1
    ; enable nozzle clog detect at 3rd layer
    {if layer_num == 2}
      M400
      G90
      M83
      M204 S5000
      G0 Z2 F4000
      G0 X187 Y178 F20000
      G39 S1 X187 Y178
      G0 Z2 F4000
    {endif}


    M622.1 S1
    M1002 judge_flag g39_detection_flag
    M622 J1
      {if !in_head_wrap_detect_zone}
        M622.1 S0
        M1002 judge_flag g39_mass_exceed_flag
        M622 J1
        {if layer_num > 2}
            G392 S0
            M400
            G90
            M83
            M204 S5000
            G0 Z{max_layer_z + 0.4} F4000
            G39.3 S1
            G0 Z{max_layer_z + 0.4} F4000
            G392 S0
          {endif}
        M623
    {endif}
    M623
M623
; SKIPPABLE_END
{endif}


`,wrapping_detection_gcode:"",change_filament_gcode:`;===== A1mini 20251031 =====
G392 S0
M1007 S0
M620 S[next_extruder]A
M204 S9000
G1 Z{max_layer_z + 3.0} F1200

M400
M106 P1 S0
M106 P2 S0
{if old_filament_temp > 142 && next_extruder < 255}
M104 S[old_filament_temp]
{endif}

G1 X180 F18000

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E-{retraction_distances_when_cut[previous_extruder]} F1200
{else}
M620.11 S0
{endif}
M400

M620.1 E F{flush_volumetric_speeds[previous_extruder]/2.4053*60} T{flush_temperatures[previous_extruder]}
M620.10 A0 F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
T[next_extruder]
M620.1 E F{flush_volumetric_speeds[next_extruder]/2.4053*60} T{flush_temperatures[next_extruder]}
M620.10 A1 F{flush_volumetric_speeds[next_extruder]/2.4053*60} L[flush_length] H[nozzle_diameter] T{flush_temperatures[next_extruder]}

G1 Y90 F9000

{if next_extruder < 255}

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M628 S1
G92 E0
G1 E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M400
M629 S1
{else}
M620.11 S0
{endif}

M400
G92 E0
M628 S0

{if flush_length_1 > 1}
; FLUSH_START
; always use highest temperature to flush
M400
M1002 set_filament_type:UNKNOWN
M109 S[flush_temperatures[next_extruder]]
M106 P1 S60
{if flush_length_1 > 23.7}
G1 E23.7 F{flush_volumetric_speeds[previous_extruder]/2.4053*60} ; do not need pulsatile flushing for start part
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
{else}
G1 E{flush_length_1} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
{endif}
; FLUSH_END
G1 E-[old_retract_length_toolchange] F1800
G1 E[old_retract_length_toolchange] F300
M400
M1002 set_filament_type:{filament_type[next_extruder]}
{endif}

{if flush_length_1 > 45 && flush_length_2 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_2 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_2 > 45 && flush_length_3 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_3 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_3 > 45 && flush_length_4 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_4 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
; FLUSH_END
{endif}

M629

M400
M106 P1 S60
M109 S[new_filament_temp]
G1 E5 F{flush_volumetric_speeds[next_extruder]/2.4053*60} ;Compensate for filament spillage during waiting temperature
M400
G92 E0
G1 E-[new_retract_length_toolchange] F1800
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
G1 Z{max_layer_z + 3.0} F3000
M106 P1 S0
{if layer_z <= (initial_layer_print_height + 0.001)}
M204 S[initial_layer_acceleration]
{else}
M204 S[default_acceleration]
{endif}
{else}
G1 X[x_after_toolchange] Y[y_after_toolchange] Z[z_after_toolchange] F12000
{endif}

M622.1 S0
M9833 F{outer_wall_volumetric_speed/2.4} A0.3 ; cali dynamic extrusion compensation
M1002 judge_flag filament_need_cali_flag
M622 J1
  G92 E0
  G1 E-[new_retract_length_toolchange] F1800
  M400
  
  M106 P1 S178
  M400 S7
  G1 X0 F18000
  G1 X-13.5 F3000
  G1 X0 F18000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  M400
  M106 P1 S0 
M623

M621 S[next_extruder]A
G392 S0

M1007 S1
`,bed_exclude_area:[],default_nozzle_volume_type:["Standard"],extruder_printable_area:[],extruder_printable_height:[],extruder_type:["Direct Drive"],extruder_variant_list:["Direct Drive Standard"],head_wrap_detect_zone:["156x152","180x152","180x180","156x180"],machine_max_acceleration_travel:["9000","9000"],nozzle_type:["hardened_steel"],nozzle_volume:["92"],physical_extruder_map:["0"],printable_area:["0x0","180x0","180x180","0x180"],printer_extruder_id:["1"],printer_extruder_variant:["Direct Drive Standard"],retract_lift_above:["0"],retract_lift_below:["179"],wipe_distance:["2"],z_hop_types:["Auto Lift"],layer_change_gcode:`; layer num/total_layer_count: {layer_num+1}/[total_layer_count]
; update layer progress
M73 L{layer_num+1}
M991 S0 P{layer_num} ;notify layer change
`,machine_pause_gcode:"M400 U1",printer_model:"Bambu Lab A1 mini",bottom_shell_layers:"3",bottom_color_penetration_layers:"3",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["30"],brim_object_gap:"0.1",brim_width:"5",compatible_printers_condition:"",circle_compensation_manual_offset:"0",default_acceleration:["6000"],detect_floating_vertical_shell:"1",detect_overhang_wall:"1",detect_thin_wall:"0",draft_shield:"disabled",elefant_foot_compensation:"0",enable_arc_fitting:"1",enable_prime_tower:"1",enable_support:"0",enable_circle_compensation:"0",enable_wrapping_detection:"0",filename_format:"{input_filename_base}_{filament_type[0]}_{print_time}.gcode",gap_infill_speed:["50"],infill_combination:"0",infill_direction:"45",infill_wall_overlap:"15%",initial_layer_line_width:"0.62",initial_layer_print_height:"0.3",initial_layer_speed:["35"],inner_wall_line_width:"0.62",inner_wall_speed:["150"],interface_shells:"0",internal_bridge_support_thickness:"0.8",internal_solid_infill_line_width:"0.62",internal_solid_infill_speed:["150"],ironing_flow:"10%",ironing_inset:"0.31",ironing_spacing:"0.15",ironing_speed:"30",ironing_type:"no ironing",infill_lock_depth:"1.0",initial_layer_travel_acceleration:["6000"],infill_shift_step:"0.4",infill_rotate_step:"0",layer_height:"0.24",line_width:"0.62",locked_skin_infill_pattern:"crosszag",locked_skeleton_infill_pattern:"zigzag",max_bridge_length:"0",max_travel_detour_distance:"0",avoid_crossing_wall_includes_support:"0",minimum_sparse_infill_area:"15",outer_wall_line_width:"0.62",outer_wall_speed:["120"],overhang_totally_speed:["10"],override_filament_scarf_seam_setting:"0",pre_start_fan_time:["0"],prime_tower_width:"35",print_sequence:"by layer",print_settings_id:"0.24mm Optimal @BBL A1M 0.6 nozzle",prime_tower_brim_width:"3",prime_tower_enable_framework:"0",prime_tower_lift_speed:"90",prime_tower_lift_height:"-1",prime_tower_max_speed:"90",prime_tower_flat_ironing:"0",raft_layers:"0",reduce_crossing_wall:"0",reduce_infill_retraction:"1",resolution:"0.012",scarf_angle_threshold:"155",seam_position:"aligned",seam_placement_away_from_overhangs:"0",skirt_distance:"2",skirt_height:"1",skirt_loops:"0",smooth_coefficient:"80",sparse_infill_density:"15%",fill_multiline:"1",skeleton_infill_density:"15%",skin_infill_density:"15%",sparse_infill_line_width:"0.62",skin_infill_line_width:"0.62",skin_infill_depth:"2.0",skeleton_infill_line_width:"0.62",sparse_infill_pattern:"grid",sparse_infill_speed:["100"],spiral_mode:"0",standby_temperature_delta:"-5",support_base_pattern:"default",support_base_pattern_spacing:"2.5",support_bottom_z_distance:"0.2",support_expansion:"0",support_filament:"0",support_interface_bottom_layers:"2",support_interface_filament:"0",support_interface_loop_pattern:"0",support_interface_pattern:"auto",support_interface_spacing:"0.5",support_interface_speed:["80"],support_interface_top_layers:"2",support_line_width:"0.62",support_object_xy_distance:"0.35",support_on_build_plate_only:"0",support_speed:["150"],support_style:"default",support_threshold_angle:"30",support_top_z_distance:"0.2",support_type:"tree(auto)",seam_slope_type:"none",seam_slope_start_height:"10%",seam_slope_gap:"0",seam_slope_min_length:"10",symmetric_infill_y_axis:"0",top_shell_layers:"3",top_color_penetration_layers:"3",top_shell_thickness:"0.8",top_surface_line_width:"0.62",top_surface_pattern:"monotonicline",top_surface_speed:["150"],travel_acceleration:["10000"],travel_speed:["700"],tree_support_branch_angle:"45",tree_support_branch_diameter:"2",tree_support_wall_count:"-1",wall_generator:"classic",wall_loops:"2",wipe_tower_no_sparse_layers:"0",xy_contour_compensation:"0",xy_hole_compensation:"0",z_direction_outwall_speed_continuous:"0",sparse_infill_filament:"0",wall_filament:"0",solid_infill_filament:"0",embedding_wall_into_infill:"0",first_x_layer_fan_speed:"0",infill_instead_top_bottom_surfaces:"0",enable_overhang_speed:["1"],enable_height_slowdown:["0"],initial_layer_acceleration:["500"],initial_layer_infill_speed:["55"],inner_wall_acceleration:["0"],outer_wall_acceleration:["5000"],overhang_1_4_speed:["0"],overhang_2_4_speed:["50"],overhang_3_4_speed:["15"],overhang_4_4_speed:["10"],print_extruder_id:["1"],print_extruder_variant:["Direct Drive Standard"],slowdown_start_height:["0"],slowdown_start_speed:["1000"],slowdown_start_acc:["100000"],slowdown_end_height:["400"],slowdown_end_speed:["1000"],slowdown_end_acc:["100000"],small_perimeter_speed:["50%"],small_perimeter_threshold:["0"],sparse_infill_acceleration:["100%"],top_surface_acceleration:["2000"],travel_speed_z:["0"],vertical_shell_speed:["80%"]},filament:{activate_air_filtration:"0",additional_cooling_fan_speed:"70",chamber_temperatures:"0",circle_compensation_speed:"200",close_fan_the_first_x_layers:"1",complete_print_exhaust_fan_speed:"70",cool_plate_temp:"35",cool_plate_temp_initial_layer:"35",counter_coef_1:"0",counter_coef_2:"0.008",counter_coef_3:"-0.041",counter_limit_max:"0.033",counter_limit_min:"-0.035",diameter_limit:"50",during_print_exhaust_fan_speed:"70",eng_plate_temp:"0",eng_plate_temp_initial_layer:"0",fan_cooling_layer_time:"80",fan_max_speed:"80",fan_min_speed:"60",filament_adaptive_volumetric_speed:"0",filament_adhesiveness_category:"100",filament_change_length:"10",filament_cooling_before_tower:"10",filament_cost:"20",filament_density:"1.24",filament_deretraction_speed:"nil",filament_diameter:"1.75",filament_end_gcode:`; filament end gcode 

`,filament_extruder_variant:"Direct Drive Standard",filament_flow_ratio:"0.98",filament_flush_temp:"0",filament_flush_volumetric_speed:"0",filament_is_support:"0",filament_long_retractions_when_cut:"nil",filament_max_volumetric_speed:"12",filament_minimal_purge_on_wipe_tower:"15",filament_pre_cooling_temperature:"0",filament_pre_cooling_temperature_nc:"0",filament_prime_volume:"45",filament_prime_volume_nc:"60",filament_printable:"3",filament_ramming_travel_time:"0",filament_ramming_travel_time_nc:"0",filament_ramming_volumetric_speed:"-1",filament_ramming_volumetric_speed_nc:"-1",filament_retract_before_wipe:"nil",filament_retract_length_nc:"14",filament_retract_restart_extra:"nil",filament_retract_when_changing_layer:"nil",filament_retraction_distances_when_cut:"nil",filament_retraction_length:"nil",filament_retraction_minimum_travel:"nil",filament_retraction_speed:"nil",filament_scarf_gap:"15%",filament_scarf_height:"10%",filament_scarf_length:"10",filament_scarf_seam_type:"none",filament_settings_id:"Generic PLA @BBL A1M",filament_shrink:"100%",filament_soluble:"0",filament_start_gcode:`; filament start gcode
{if  (bed_temperature[current_extruder] >45)||(bed_temperature_initial_layer[current_extruder] >45)}M106 P3 S255
{elsif(bed_temperature[current_extruder] >35)||(bed_temperature_initial_layer[current_extruder] >35)}M106 P3 S180
{endif};Prevent PLA from jamming


{if activate_air_filtration[current_extruder] && support_air_filtration}
M106 P3 S{during_print_exhaust_fan_speed_num[current_extruder]} 
{endif}`,filament_type:"PLA",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"60",hot_plate_temp_initial_layer:"60",impact_strength_z:"10.0",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"220",nozzle_temperature_initial_layer:"220",nozzle_temperature_range_high:"240",nozzle_temperature_range_low:"190",overhang_fan_speed:"100",overhang_fan_threshold:"50%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"8",slow_down_min_speed:"20",supertack_plate_temp:"45",supertack_plate_temp_initial_layer:"45",temperature_vitrification:"45",textured_plate_temp:"65",textured_plate_temp_initial_layer:"65",volumetric_speed_coefficients:"0 0 0 0 0 0"}},"PETG-0.6":{project:{name:"0.24mm Optimal @BBL A1M 0.6 nozzle",from:"system",nozzle_diameter:["0.6"],printer_variant:"0.6",auxiliary_fan:"0",apply_top_surface_compensation:"0",fan_direction:"undefine",best_object_pos:"0.7x0.5",default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_print_profile:"0.30mm Standard @BBL A1M 0.6 nozzle",deretraction_speed:["30"],extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_clearance_dist_to_rod:"56.5",extruder_colour:["#018001"],enable_long_retraction_when_cut:"2",enable_pre_heating:"0",extruder_offset:["0x0"],gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",extruder_max_nozzle_count:["1"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],long_retractions_when_cut:["0"],machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_x:["20000","20000"],machine_max_acceleration_y:["20000","20000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_prepare_compensation_time:"260",machine_switch_extruder_time:"0",machine_unload_filament_time:"34",machine_hotend_change_time:"0",master_extruder_id:"1",max_layer_height:["0.42"],min_layer_height:["0.12"],nozzle_height:"4.76",nozzle_flush_dataset:["0"],printable_height:"180",printer_settings_id:"Bambu Lab A1 mini 0.6 nozzle",printer_structure:"i3",printer_technology:"FFF",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["1.4"],retraction_minimum_travel:["3"],retraction_speed:["30"],scan_first_layer:"0",silent_mode:"0",single_extruder_multi_material:"1",support_air_filtration:"0",support_cooling_filter:"0",cooling_filter_enabled:"0",auto_disable_filter_on_overheat:"0",support_chamber_temp_control:"0",support_object_skip_flush:"0",wipe:["1"],wrapping_exclude_area:[],z_hop:["0.4"],upward_compatible_machine:["Bambu Lab P1S 0.6 nozzle","Bambu Lab P1P 0.6 nozzle","Bambu Lab X1 0.6 nozzle","Bambu Lab X1 Carbon 0.6 nozzle","Bambu Lab X1E 0.6 nozzle","Bambu Lab A1 0.6 nozzle","Bambu Lab H2D 0.6 nozzle","Bambu Lab H2D Pro 0.6 nozzle","Bambu Lab H2S 0.6 nozzle","Bambu Lab P2S 0.6 nozzle","Bambu Lab H2C 0.6 nozzle"],machine_start_gcode:`;===== machine: A1 mini =========================
;===== date: 20250822 ==================

;===== start to heat heatbead&hotend==========
M1002 gcode_claim_action : 2
M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
M104 S170
M140 S[bed_temperature_initial_layer_single]
G392 S0 ;turn off clog detect
M9833.2
;=====start printer sound ===================
M17
M400 S1
M1006 S1
M1006 A0 B0 L100 C37 D10 M100 E37 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E43 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C49 D10 M100 E49 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C39 D10 M100 E48 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 W
M18
;=====avoid end stop =================
G91
G380 S2 Z30 F1200
G380 S3 Z-20 F1200
G1 Z5 F1200
G90

;===== reset machine status =================
M204 S6000

M630 S0 P0
G91
M17 Z0.3 ; lower the z-motor current

G90
M17 X0.7 Y0.9 Z0.5 ; reset motor current to default
M960 S5 P1 ; turn on logo lamp
G90
M83
M220 S100 ;Reset Feedrate
M221 S100 ;Reset Flowrate
M73.2   R1.0 ;Reset left time magnitude
;====== cog noise reduction=================
M982.2 S1 ; turn on cog noise reduction

;===== prepare print temperature and material ==========
M400
M18
M109 S100 H170
M104 S170
M400
M17
M400
G28 X

M211 X0 Y0 Z0 ;turn off soft endstop ; turn off soft endstop to prevent protential logic problem

M975 S1 ; turn on

G1 X0.0 F30000
G1 X-13.5 F3000

M620 M ;enable remap
M620 S[initial_no_support_extruder]A   ; switch material if AMS exist
    G392 S0 ;turn on clog detect
    M1002 gcode_claim_action : 4
    M400
    M1002 set_filament_type:UNKNOWN
    M109 S[nozzle_temperature_initial_layer]
    M104 S250
    M400
    T[initial_no_support_extruder]
    G1 X-13.5 F3000
    M400
    M620.1 E F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60} T{flush_temperatures[initial_no_support_extruder]}
    M109 S250 ;set nozzle to common flush temp
    M106 P1 S0
    G92 E0
    G1 E50 F200
    M400
    M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
    M104 S{flush_temperatures[initial_no_support_extruder]}
    G92 E0
    G1 E50 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M400
    M106 P1 S178
    G92 E0
    G1 E5 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-20} ; drop nozzle temp, make filament shink a bit
    M104 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G92 E0
    G1 E-0.5 F300

    G1 X0 F30000
    G1 X-13.5 F3000
    G1 X0 F30000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X0 F30000
    G1 X-13.5 F3000
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G392 S0 ;turn off clog detect
M621 S[initial_no_support_extruder]A

M400
M106 P1 S0
;===== prepare print temperature and material end =====


;===== mech mode fast check============================
M1002 gcode_claim_action : 3
G0 X25 Y175 F20000 ; find a soft place to home
;M104 S0
G28 Z P0 T300; home z with low precision,permit 300deg temperature
G29.2 S0 ; turn off ABL
M104 S170

; build plate detect
M1002 judge_flag build_plate_detect_flag
M622 S1
  G39.4
  M400
M623

G1 Z5 F3000
G1 X90 Y-1 F30000
M400 P200
M970.3 Q1 A7 K0 O2
M974 Q1 S2 P0

G1 X90 Y0 Z5 F30000
M400 P200
M970 Q0 A10 B50 C90 H15 K0 M20 O3
M974 Q0 S2 P0

M975 S1
G1 F30000
G1 X-1 Y10
G28 X ; re-home XY

;===== wipe nozzle ===============================
M1002 gcode_claim_action : 14
M975 S1

M104 S170 ; set temp down to heatbed acceptable
M106 S255 ; turn on fan (G28 has turn off fan)
M211 S; push soft endstop status
M211 X0 Y0 Z0 ;turn off Z axis endstop

M83
G1 E-1 F500
G90
M83

M109 S170
M104 S140
G0 X90 Y-4 F30000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X91 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X92 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X93 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X94 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X95 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X96 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X97 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X98 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200

G1 Z5 F30000
;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5 F3000
G0 X50 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G0 X85 Y185 F10000 ;move to exposed steel surface and stop the nozzle
G0 Z-1.01 F10000
G91

G2 I1 J0 X2 Y0 F2000.1
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5

G90
G1 Z5 F30000
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5
G0 X55 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G1 Z10
G1 X85 Y185
G1 Z-1.01
G1 X95
G1 X90

M211 R; pop softend status

M106 S0 ; turn off fan , too noisy
;===== wipe nozzle end ================================


;===== wait heatbed  ====================
M1002 gcode_claim_action : 2
M104 S0
M190 S[bed_temperature_initial_layer_single];set bed temp
M109 S140

G1 Z5 F3000
G29.2 S1
G1 X10 Y10 F20000

;===== bed leveling ==================================
;M1002 set_flag g29_before_print_flag=1
M1002 judge_flag g29_before_print_flag
M622 J1
    M1002 gcode_claim_action : 1
    G29 A1 X{first_layer_print_min[0]} Y{first_layer_print_min[1]} I{first_layer_print_size[0]} J{first_layer_print_size[1]}
    M400
    M500 ; save cali data
M623
;===== bed leveling end ================================

;===== home after wipe mouth============================
M1002 judge_flag g29_before_print_flag
M622 J0

    M1002 gcode_claim_action : 13
    G28 T145

M623

;===== home after wipe mouth end =======================

M975 S1 ; turn on vibration supression
;===== nozzle load line ===============================
M975 S1
G90
M83
T1000

G1 X-13.5 Y0 Z10 F10000
G1 E1.2 F500
M400
M1002 set_filament_type:UNKNOWN
M109 S{nozzle_temperature[initial_extruder]}
M400

M412 S1 ;    ===turn on  filament runout detection===
M400 P10

G392 S0 ;turn on clog detect

M620.3 W1; === turn on filament tangle detection===
M400 S2

M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
;M1002 set_flag extrude_cali_flag=1
M1002 judge_flag extrude_cali_flag
M622 J1
    M1002 gcode_claim_action : 8
    
    M400
    M900 K0.0 L1000.0 M1.0
    G90
    M83
    G0 X68 Y-4 F30000
    G0 Z0.3 F18000 ;Move to start position
    M400
    G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
    G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 Y0 Z0 F20000
    M400
    
    G1 X-13.5 Y0 Z10 F10000
    M400
    
    G1 E10 F{outer_wall_volumetric_speed/2.4*60}
    M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

    M1002 judge_last_extrude_cali_success
    M622 J0
        M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
        M106 P1 S178
        M400 S7
        G1 X0 F18000
        G1 X-13.5 F3000
        G1 X0 F18000 ;wipe and shake
        G1 X-13.5 F3000
        G1 X0 F12000 ;wipe and shake
        M400
        M106 P1 S0
    M623
    
    G1 X-13.5 F3000
    M400
    M984 A0.1 E1 S1 F{outer_wall_volumetric_speed/2.4} H[nozzle_diameter]
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

M623 ; end of "draw extrinsic para cali paint"

;===== extrude cali test ===============================
M104 S{nozzle_temperature_initial_layer[initial_extruder]}
G90
M83
G0 X68 Y-2.5 F30000
G0 Z0.3 F18000 ;Move to start position
G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X115 Z0 F20000
G0 Z5
M400

;========turn off light and wait extrude temperature =============
M1002 gcode_claim_action : 0

M400 ; wait all motion done before implement the emprical L parameters

;===== for Textured PEI Plate , lower the nozzle as the nozzle was touching topmost of the texture when homing ==
;curr_bed_type={curr_bed_type}
{if curr_bed_type=="Textured PEI Plate"}
G29.1 Z{-0.02} ; for Textured PEI Plate
{endif}

M960 S1 P0 ; turn off laser
M960 S2 P0 ; turn off laser
M106 S0 ; turn off fan
M106 P2 S0 ; turn off big fan
M106 P3 S0 ; turn off chamber fan

M975 S1 ; turn on mech mode supression
G90
M83
T1000

M211 X0 Y0 Z0 ;turn off soft endstop
M1007 S1



`,machine_end_gcode:`;===== date: 20231229 =====================
;turn off nozzle clog detect
G392 S0

M400 ; wait for buffer to clear
G92 E0 ; zero the extruder
G1 E-0.8 F1800 ; retract
G1 Z{max_layer_z + 0.5} F900 ; lower z a little
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
{if !spiral_mode && print_sequence != "by object"}
M1002 judge_flag timelapse_record_flag
M622 J1
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M991 S0 P-1 ;end timelapse at safe pos
M623
{endif}

M140 S0 ; turn off bed
M106 S0 ; turn off fan
M106 P2 S0 ; turn off remote part cooling fan
M106 P3 S0 ; turn off chamber cooling fan

;G1 X27 F15000 ; wipe

; pull back filament to AMS
M620 S255
G1 X181 F12000
T255
G1 X0 F18000
G1 X-13.0 F3000
G1 X0 F18000 ; wipe
M621 S255

M104 S0 ; turn off hotend

M400 ; wait all motion done
M17 S
M17 Z0.4 ; lower z motor current to reduce impact if there is something in the bottom
{if (max_layer_z + 100.0) < 180}
    G1 Z{max_layer_z + 100.0} F600
    G1 Z{max_layer_z +98.0}
{else}
    G1 Z180 F600
    G1 Z180
{endif}
M400 P100
M17 R ; restore z current

G90
G1 X-13 Y180 F3600

G91
G1 Z-1 F600
G90
M83

M220 S100  ; Reset feedrate magnitude
M201.2 K1.0 ; Reset acc magnitude
M73.2   R1.0 ;Reset left time magnitude
M1002 set_gcode_claim_speed_level : 0

;=====printer finish  sound=========
M17
M400 S1
M1006 S1
M1006 A0 B20 L100 C37 D20 M100 E42 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C46 D10 M100 E46 F10 N100
M1006 A44 B20 L100 C39 D20 M100 E48 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C0 D10 M100 E48 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B20 L100 C41 D20 M100 E49 F20 N100
M1006 A0 B20 L100 C0 D20 M100 E0 F20 N100
M1006 A0 B20 L100 C37 D20 M100 E37 F20 N100
M1006 W
;=====printer finish  sound=========
M400 S1
M18 X Y Z
`,time_lapse_gcode:`;===================== date: 20250206 =====================
{if !spiral_mode && print_sequence != "by object"}
; don't support timelapse gcode in spiral_mode and by object sequence for I3 structure printer
; SKIPPABLE_START
; SKIPTYPE: timelapse
M622.1 S1 ; for prev firmware, default turned on
M1002 judge_flag timelapse_record_flag
M622 J1
G92 E0
G1 Z{max_layer_z + 0.4}
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
M400
M1004 S5 P1  ; external shutter
M400 P300
M971 S11 C11 O0
G92 E0
G1 X0 F18000
M623

; SKIPTYPE: head_wrap_detect
M622.1 S1
M1002 judge_flag g39_3rd_layer_detect_flag
M622 J1
    ; enable nozzle clog detect at 3rd layer
    {if layer_num == 2}
      M400
      G90
      M83
      M204 S5000
      G0 Z2 F4000
      G0 X187 Y178 F20000
      G39 S1 X187 Y178
      G0 Z2 F4000
    {endif}


    M622.1 S1
    M1002 judge_flag g39_detection_flag
    M622 J1
      {if !in_head_wrap_detect_zone}
        M622.1 S0
        M1002 judge_flag g39_mass_exceed_flag
        M622 J1
        {if layer_num > 2}
            G392 S0
            M400
            G90
            M83
            M204 S5000
            G0 Z{max_layer_z + 0.4} F4000
            G39.3 S1
            G0 Z{max_layer_z + 0.4} F4000
            G392 S0
          {endif}
        M623
    {endif}
    M623
M623
; SKIPPABLE_END
{endif}


`,wrapping_detection_gcode:"",change_filament_gcode:`;===== A1mini 20251031 =====
G392 S0
M1007 S0
M620 S[next_extruder]A
M204 S9000
G1 Z{max_layer_z + 3.0} F1200

M400
M106 P1 S0
M106 P2 S0
{if old_filament_temp > 142 && next_extruder < 255}
M104 S[old_filament_temp]
{endif}

G1 X180 F18000

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E-{retraction_distances_when_cut[previous_extruder]} F1200
{else}
M620.11 S0
{endif}
M400

M620.1 E F{flush_volumetric_speeds[previous_extruder]/2.4053*60} T{flush_temperatures[previous_extruder]}
M620.10 A0 F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
T[next_extruder]
M620.1 E F{flush_volumetric_speeds[next_extruder]/2.4053*60} T{flush_temperatures[next_extruder]}
M620.10 A1 F{flush_volumetric_speeds[next_extruder]/2.4053*60} L[flush_length] H[nozzle_diameter] T{flush_temperatures[next_extruder]}

G1 Y90 F9000

{if next_extruder < 255}

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M628 S1
G92 E0
G1 E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M400
M629 S1
{else}
M620.11 S0
{endif}

M400
G92 E0
M628 S0

{if flush_length_1 > 1}
; FLUSH_START
; always use highest temperature to flush
M400
M1002 set_filament_type:UNKNOWN
M109 S[flush_temperatures[next_extruder]]
M106 P1 S60
{if flush_length_1 > 23.7}
G1 E23.7 F{flush_volumetric_speeds[previous_extruder]/2.4053*60} ; do not need pulsatile flushing for start part
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
{else}
G1 E{flush_length_1} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
{endif}
; FLUSH_END
G1 E-[old_retract_length_toolchange] F1800
G1 E[old_retract_length_toolchange] F300
M400
M1002 set_filament_type:{filament_type[next_extruder]}
{endif}

{if flush_length_1 > 45 && flush_length_2 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_2 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_2 > 45 && flush_length_3 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_3 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_3 > 45 && flush_length_4 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_4 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
; FLUSH_END
{endif}

M629

M400
M106 P1 S60
M109 S[new_filament_temp]
G1 E5 F{flush_volumetric_speeds[next_extruder]/2.4053*60} ;Compensate for filament spillage during waiting temperature
M400
G92 E0
G1 E-[new_retract_length_toolchange] F1800
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
G1 Z{max_layer_z + 3.0} F3000
M106 P1 S0
{if layer_z <= (initial_layer_print_height + 0.001)}
M204 S[initial_layer_acceleration]
{else}
M204 S[default_acceleration]
{endif}
{else}
G1 X[x_after_toolchange] Y[y_after_toolchange] Z[z_after_toolchange] F12000
{endif}

M622.1 S0
M9833 F{outer_wall_volumetric_speed/2.4} A0.3 ; cali dynamic extrusion compensation
M1002 judge_flag filament_need_cali_flag
M622 J1
  G92 E0
  G1 E-[new_retract_length_toolchange] F1800
  M400
  
  M106 P1 S178
  M400 S7
  G1 X0 F18000
  G1 X-13.5 F3000
  G1 X0 F18000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  M400
  M106 P1 S0 
M623

M621 S[next_extruder]A
G392 S0

M1007 S1
`,bed_exclude_area:[],default_nozzle_volume_type:["Standard"],extruder_printable_area:[],extruder_printable_height:[],extruder_type:["Direct Drive"],extruder_variant_list:["Direct Drive Standard"],head_wrap_detect_zone:["156x152","180x152","180x180","156x180"],machine_max_acceleration_travel:["9000","9000"],nozzle_type:["hardened_steel"],nozzle_volume:["92"],physical_extruder_map:["0"],printable_area:["0x0","180x0","180x180","0x180"],printer_extruder_id:["1"],printer_extruder_variant:["Direct Drive Standard"],retract_lift_above:["0"],retract_lift_below:["179"],wipe_distance:["2"],z_hop_types:["Auto Lift"],layer_change_gcode:`; layer num/total_layer_count: {layer_num+1}/[total_layer_count]
; update layer progress
M73 L{layer_num+1}
M991 S0 P{layer_num} ;notify layer change
`,machine_pause_gcode:"M400 U1",printer_model:"Bambu Lab A1 mini",bottom_shell_layers:"3",bottom_color_penetration_layers:"3",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["30"],brim_object_gap:"0.1",brim_width:"5",compatible_printers_condition:"",circle_compensation_manual_offset:"0",default_acceleration:["6000"],detect_floating_vertical_shell:"1",detect_overhang_wall:"1",detect_thin_wall:"0",draft_shield:"disabled",elefant_foot_compensation:"0",enable_arc_fitting:"1",enable_prime_tower:"1",enable_support:"0",enable_circle_compensation:"0",enable_wrapping_detection:"0",filename_format:"{input_filename_base}_{filament_type[0]}_{print_time}.gcode",gap_infill_speed:["50"],infill_combination:"0",infill_direction:"45",infill_wall_overlap:"15%",initial_layer_line_width:"0.62",initial_layer_print_height:"0.3",initial_layer_speed:["35"],inner_wall_line_width:"0.62",inner_wall_speed:["150"],interface_shells:"0",internal_bridge_support_thickness:"0.8",internal_solid_infill_line_width:"0.62",internal_solid_infill_speed:["150"],ironing_flow:"10%",ironing_inset:"0.31",ironing_spacing:"0.15",ironing_speed:"30",ironing_type:"no ironing",infill_lock_depth:"1.0",initial_layer_travel_acceleration:["6000"],infill_shift_step:"0.4",infill_rotate_step:"0",layer_height:"0.24",line_width:"0.62",locked_skin_infill_pattern:"crosszag",locked_skeleton_infill_pattern:"zigzag",max_bridge_length:"0",max_travel_detour_distance:"0",avoid_crossing_wall_includes_support:"0",minimum_sparse_infill_area:"15",outer_wall_line_width:"0.62",outer_wall_speed:["120"],overhang_totally_speed:["10"],override_filament_scarf_seam_setting:"0",pre_start_fan_time:["0"],prime_tower_width:"35",print_sequence:"by layer",print_settings_id:"0.24mm Optimal @BBL A1M 0.6 nozzle",prime_tower_brim_width:"3",prime_tower_enable_framework:"0",prime_tower_lift_speed:"90",prime_tower_lift_height:"-1",prime_tower_max_speed:"90",prime_tower_flat_ironing:"0",raft_layers:"0",reduce_crossing_wall:"0",reduce_infill_retraction:"1",resolution:"0.012",scarf_angle_threshold:"155",seam_position:"aligned",seam_placement_away_from_overhangs:"0",skirt_distance:"2",skirt_height:"1",skirt_loops:"0",smooth_coefficient:"80",sparse_infill_density:"15%",fill_multiline:"1",skeleton_infill_density:"15%",skin_infill_density:"15%",sparse_infill_line_width:"0.62",skin_infill_line_width:"0.62",skin_infill_depth:"2.0",skeleton_infill_line_width:"0.62",sparse_infill_pattern:"grid",sparse_infill_speed:["100"],spiral_mode:"0",standby_temperature_delta:"-5",support_base_pattern:"default",support_base_pattern_spacing:"2.5",support_bottom_z_distance:"0.2",support_expansion:"0",support_filament:"0",support_interface_bottom_layers:"2",support_interface_filament:"0",support_interface_loop_pattern:"0",support_interface_pattern:"auto",support_interface_spacing:"0.5",support_interface_speed:["80"],support_interface_top_layers:"2",support_line_width:"0.62",support_object_xy_distance:"0.35",support_on_build_plate_only:"0",support_speed:["150"],support_style:"default",support_threshold_angle:"30",support_top_z_distance:"0.2",support_type:"tree(auto)",seam_slope_type:"none",seam_slope_start_height:"10%",seam_slope_gap:"0",seam_slope_min_length:"10",symmetric_infill_y_axis:"0",top_shell_layers:"3",top_color_penetration_layers:"3",top_shell_thickness:"0.8",top_surface_line_width:"0.62",top_surface_pattern:"monotonicline",top_surface_speed:["150"],travel_acceleration:["10000"],travel_speed:["700"],tree_support_branch_angle:"45",tree_support_branch_diameter:"2",tree_support_wall_count:"-1",wall_generator:"classic",wall_loops:"2",wipe_tower_no_sparse_layers:"0",xy_contour_compensation:"0",xy_hole_compensation:"0",z_direction_outwall_speed_continuous:"0",sparse_infill_filament:"0",wall_filament:"0",solid_infill_filament:"0",embedding_wall_into_infill:"0",first_x_layer_fan_speed:"0",infill_instead_top_bottom_surfaces:"0",enable_overhang_speed:["1"],enable_height_slowdown:["0"],initial_layer_acceleration:["500"],initial_layer_infill_speed:["55"],inner_wall_acceleration:["0"],outer_wall_acceleration:["5000"],overhang_1_4_speed:["0"],overhang_2_4_speed:["50"],overhang_3_4_speed:["15"],overhang_4_4_speed:["10"],print_extruder_id:["1"],print_extruder_variant:["Direct Drive Standard"],slowdown_start_height:["0"],slowdown_start_speed:["1000"],slowdown_start_acc:["100000"],slowdown_end_height:["400"],slowdown_end_speed:["1000"],slowdown_end_acc:["100000"],small_perimeter_speed:["50%"],small_perimeter_threshold:["0"],sparse_infill_acceleration:["100%"],top_surface_acceleration:["2000"],travel_speed_z:["0"],vertical_shell_speed:["80%"]},filament:{activate_air_filtration:"0",additional_cooling_fan_speed:"0",chamber_temperatures:"0",circle_compensation_speed:"200",close_fan_the_first_x_layers:"3",complete_print_exhaust_fan_speed:"70",cool_plate_temp:"0",cool_plate_temp_initial_layer:"0",counter_coef_1:"0",counter_coef_2:"0.008",counter_coef_3:"-0.041",counter_limit_max:"0.033",counter_limit_min:"-0.035",diameter_limit:"50",during_print_exhaust_fan_speed:"70",eng_plate_temp:"70",eng_plate_temp_initial_layer:"70",fan_cooling_layer_time:"30",fan_max_speed:"90",fan_min_speed:"40",filament_adaptive_volumetric_speed:"0",filament_adhesiveness_category:"300",filament_change_length:"10",filament_cooling_before_tower:"10",filament_cost:"30",filament_density:"1.27",filament_deretraction_speed:"nil",filament_diameter:"1.75",filament_end_gcode:`; filament end gcode 

`,filament_extruder_variant:"Direct Drive Standard",filament_flow_ratio:"0.95",filament_flush_temp:"0",filament_flush_volumetric_speed:"0",filament_is_support:"0",filament_long_retractions_when_cut:"nil",filament_max_volumetric_speed:"8",filament_minimal_purge_on_wipe_tower:"15",filament_pre_cooling_temperature:"0",filament_pre_cooling_temperature_nc:"0",filament_prime_volume:"45",filament_prime_volume_nc:"60",filament_printable:"3",filament_ramming_travel_time:"0",filament_ramming_travel_time_nc:"0",filament_ramming_volumetric_speed:"-1",filament_ramming_volumetric_speed_nc:"-1",filament_retract_before_wipe:"nil",filament_retract_length_nc:"14",filament_retract_restart_extra:"nil",filament_retract_when_changing_layer:"nil",filament_retraction_distances_when_cut:"nil",filament_retraction_length:"nil",filament_retraction_minimum_travel:"nil",filament_retraction_speed:"nil",filament_scarf_gap:"0%",filament_scarf_height:"10%",filament_scarf_length:"10",filament_scarf_seam_type:"none",filament_settings_id:"Generic PETG @BBL A1M",filament_shrink:"100%",filament_soluble:"0",filament_start_gcode:`; filament start gcode
{if (bed_temperature[current_extruder] >80)||(bed_temperature_initial_layer[current_extruder] >80)}M106 P3 S255
{elsif (bed_temperature[current_extruder] >60)||(bed_temperature_initial_layer[current_extruder] >60)}M106 P3 S180
{endif}

{if activate_air_filtration[current_extruder] && support_air_filtration}
M106 P3 S{during_print_exhaust_fan_speed_num[current_extruder]} 
{endif}`,filament_type:"PETG",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"70",hot_plate_temp_initial_layer:"70",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"255",nozzle_temperature_initial_layer:"255",nozzle_temperature_range_high:"270",nozzle_temperature_range_low:"220",overhang_fan_speed:"90",overhang_fan_threshold:"10%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"12",slow_down_min_speed:"20",supertack_plate_temp:"70",supertack_plate_temp_initial_layer:"70",temperature_vitrification:"70",textured_plate_temp:"70",textured_plate_temp_initial_layer:"70",volumetric_speed_coefficients:"0 0 0 0 0 0"}}}}});var $r,Dg=W(()=>{$r={project:{accel_to_decel_enable:"0",accel_to_decel_factor:"50%",apply_scarf_seam_on_circles:"1",apply_top_surface_compensation:"0",auto_disable_filter_on_overheat:"0",auxiliary_fan:"0",avoid_crossing_wall_includes_support:"0",bed_custom_model:"",bed_custom_texture:"",bed_exclude_area:[],bed_temperature_formula:"by_first_filament",before_layer_change_gcode:"",best_object_pos:"0.7,0.5",bottom_color_penetration_layers:"4",bottom_shell_layers:"4",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_angle:"0",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["50"],brim_object_gap:"0.1",brim_type:"auto_brim",brim_width:"5",change_filament_gcode:`;===== A1mini 20251031 =====
G392 S0
M1007 S0
M620 S[next_extruder]A
M204 S9000
G1 Z{max_layer_z + 3.0} F1200

M400
M106 P1 S0
M106 P2 S0
{if old_filament_temp > 142 && next_extruder < 255}
M104 S[old_filament_temp]
{endif}

G1 X180 F18000

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E-{retraction_distances_when_cut[previous_extruder]} F1200
{else}
M620.11 S0
{endif}
M400

M620.1 E F{flush_volumetric_speeds[previous_extruder]/2.4053*60} T{flush_temperatures[previous_extruder]}
M620.10 A0 F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
T[next_extruder]
M620.1 E F{flush_volumetric_speeds[next_extruder]/2.4053*60} T{flush_temperatures[next_extruder]}
M620.10 A1 F{flush_volumetric_speeds[next_extruder]/2.4053*60} L[flush_length] H[nozzle_diameter] T{flush_temperatures[next_extruder]}

G1 Y90 F9000

{if next_extruder < 255}

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M628 S1
G92 E0
G1 E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M400
M629 S1
{else}
M620.11 S0
{endif}

M400
G92 E0
M628 S0

{if flush_length_1 > 1}
; FLUSH_START
; always use highest temperature to flush
M400
M1002 set_filament_type:UNKNOWN
M109 S[flush_temperatures[next_extruder]]
M106 P1 S60
{if flush_length_1 > 23.7}
G1 E23.7 F{flush_volumetric_speeds[previous_extruder]/2.4053*60} ; do not need pulsatile flushing for start part
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
{else}
G1 E{flush_length_1} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
{endif}
; FLUSH_END
G1 E-[old_retract_length_toolchange] F1800
G1 E[old_retract_length_toolchange] F300
M400
M1002 set_filament_type:{filament_type[next_extruder]}
{endif}

{if flush_length_1 > 45 && flush_length_2 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_2 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_2 > 45 && flush_length_3 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_3 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_3 > 45 && flush_length_4 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_4 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
; FLUSH_END
{endif}

M629

M400
M106 P1 S60
M109 S[new_filament_temp]
G1 E5 F{flush_volumetric_speeds[next_extruder]/2.4053*60} ;Compensate for filament spillage during waiting temperature
M400
G92 E0
G1 E-[new_retract_length_toolchange] F1800
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
G1 Z{max_layer_z + 3.0} F3000
M106 P1 S0
{if layer_z <= (initial_layer_print_height + 0.001)}
M204 S[initial_layer_acceleration]
{else}
M204 S[default_acceleration]
{endif}
{else}
G1 X[x_after_toolchange] Y[y_after_toolchange] Z[z_after_toolchange] F12000
{endif}

M622.1 S0
M9833 F{outer_wall_volumetric_speed/2.4} A0.3 ; cali dynamic extrusion compensation
M1002 judge_flag filament_need_cali_flag
M622 J1
  G92 E0
  G1 E-[new_retract_length_toolchange] F1800
  M400
  
  M106 P1 S178
  M400 S7
  G1 X0 F18000
  G1 X-13.5 F3000
  G1 X0 F18000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  M400
  M106 P1 S0 
M623

M621 S[next_extruder]A
G392 S0

M1007 S1
`,circle_compensation_manual_offset:"0",compatible_printers_condition:"",cooling_filter_enabled:"0",curr_bed_type:"Cool Plate",default_acceleration:["6000"],default_filament_colour:[""],default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_jerk:"0",default_nozzle_volume_type:["Standard"],default_print_profile:"0.20mm Standard @BBL A1M",deretraction_speed:["30"],detect_floating_vertical_shell:"1",detect_narrow_internal_solid_infill:"1",detect_overhang_wall:"1",detect_thin_wall:"0",different_settings_to_system:["","",""],draft_shield:"disabled",elefant_foot_compensation:"0",embedding_wall_into_infill:"0",enable_arc_fitting:"1",enable_circle_compensation:"0",enable_height_slowdown:["0"],enable_long_retraction_when_cut:"2",enable_overhang_bridge_fan:["1"],enable_overhang_speed:["1"],enable_pre_heating:"0",enable_pressure_advance:["0"],enable_prime_tower:"1",enable_support:"0",enable_wrapping_detection:"0",enforce_support_layers:"0",ensure_vertical_shell_thickness:"enabled",exclude_object:"1",extruder_ams_count:[],extruder_clearance_dist_to_rod:"56.5",extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_colour:["#018001"],extruder_max_nozzle_count:["1"],extruder_nozzle_stats:[],extruder_offset:["0x0"],extruder_printable_area:[],extruder_printable_height:[],extruder_type:["Direct Drive"],extruder_variant_list:["Direct Drive Standard"],fan_direction:"undefine",filament_change_length_nc:["10"],filament_colour:["#00AE42"],filament_map:["1"],filament_map_2:["1"],filament_map_mode:"Auto For Flush",filament_notes:"",filament_nozzle_map:["1"],filament_volume_map:["0"],filename_format:"{input_filename_base}_{filament_type[0]}_{print_time}.gcode",fill_multiline:"1",filter_out_gap_fill:"0",first_layer_print_sequence:["0"],first_x_layer_fan_speed:["0"],flush_into_infill:"0",flush_into_objects:"0",flush_into_support:"1",flush_multiplier:["1"],flush_volumes_matrix:["0","280","280","280","280","0","280","280","280","280","0","280","280","280","280","0"],flush_volumes_vector:["140","140","140","140","140","140","140","140"],from:"project",fuzzy_skin:"none",fuzzy_skin_point_distance:"0.8",fuzzy_skin_thickness:"0.3",gap_infill_speed:["300"],gcode_add_line_number:"0",gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",has_scarf_joint_seam:"0",head_wrap_detect_zone:["156x152","180x152","180x180","156x180"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],independent_support_layer_height:"1",infill_combination:"0",infill_direction:"45",infill_instead_top_bottom_surfaces:"0",infill_jerk:"9",infill_lock_depth:"1",infill_rotate_step:"0",infill_shift_step:"0.4",infill_wall_overlap:"15%",inherits_group:["","",""],initial_layer_acceleration:["500"],initial_layer_flow_ratio:"1",initial_layer_infill_speed:["105"],initial_layer_jerk:"9",initial_layer_line_width:"0.5",initial_layer_print_height:"0.2",initial_layer_speed:["50"],initial_layer_travel_acceleration:["6000"],inner_wall_acceleration:["0"],inner_wall_jerk:"9",inner_wall_line_width:"0.45",inner_wall_speed:["300"],interface_shells:"0",interlocking_beam:"0",interlocking_beam_layer_count:"2",interlocking_beam_width:"0.8",interlocking_boundary_avoidance:"2",interlocking_depth:"2",interlocking_orientation:"22.5",internal_bridge_support_thickness:"0.8",internal_solid_infill_line_width:"0.42",internal_solid_infill_pattern:"zig-zag",internal_solid_infill_speed:["300"],ironing_direction:"45",ironing_flow:"10%",ironing_inset:"0.21",ironing_pattern:"zig-zag",ironing_spacing:"0.15",ironing_speed:"30",ironing_type:"no ironing",is_infill_first:"0",layer_change_gcode:`; layer num/total_layer_count: {layer_num+1}/[total_layer_count]
; update layer progress
M73 L{layer_num+1}
M991 S0 P{layer_num} ;notify layer change
`,layer_height:"0.16",line_width:"0.42",locked_skeleton_infill_pattern:"zigzag",locked_skin_infill_pattern:"crosszag",long_retractions_when_cut:["0"],machine_end_gcode:`;===== date: 20231229 =====================
;turn off nozzle clog detect
G392 S0

M400 ; wait for buffer to clear
G92 E0 ; zero the extruder
G1 E-0.8 F1800 ; retract
G1 Z{max_layer_z + 0.5} F900 ; lower z a little
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
{if !spiral_mode && print_sequence != "by object"}
M1002 judge_flag timelapse_record_flag
M622 J1
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M991 S0 P-1 ;end timelapse at safe pos
M623
{endif}

M140 S0 ; turn off bed
M106 S0 ; turn off fan
M106 P2 S0 ; turn off remote part cooling fan
M106 P3 S0 ; turn off chamber cooling fan

;G1 X27 F15000 ; wipe

; pull back filament to AMS
M620 S255
G1 X181 F12000
T255
G1 X0 F18000
G1 X-13.0 F3000
G1 X0 F18000 ; wipe
M621 S255

M104 S0 ; turn off hotend

M400 ; wait all motion done
M17 S
M17 Z0.4 ; lower z motor current to reduce impact if there is something in the bottom
{if (max_layer_z + 100.0) < 180}
    G1 Z{max_layer_z + 100.0} F600
    G1 Z{max_layer_z +98.0}
{else}
    G1 Z180 F600
    G1 Z180
{endif}
M400 P100
M17 R ; restore z current

G90
G1 X-13 Y180 F3600

G91
G1 Z-1 F600
G90
M83

M220 S100  ; Reset feedrate magnitude
M201.2 K1.0 ; Reset acc magnitude
M73.2   R1.0 ;Reset left time magnitude
M1002 set_gcode_claim_speed_level : 0

;=====printer finish  sound=========
M17
M400 S1
M1006 S1
M1006 A0 B20 L100 C37 D20 M100 E42 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C46 D10 M100 E46 F10 N100
M1006 A44 B20 L100 C39 D20 M100 E48 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C0 D10 M100 E48 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B20 L100 C41 D20 M100 E49 F20 N100
M1006 A0 B20 L100 C0 D20 M100 E0 F20 N100
M1006 A0 B20 L100 C37 D20 M100 E37 F20 N100
M1006 W
;=====printer finish  sound=========
M400 S1
M18 X Y Z
`,machine_hotend_change_time:"0",machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_travel:["6000","6000"],machine_max_acceleration_x:["6000","6000"],machine_max_acceleration_y:["6000","6000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_pause_gcode:"M400 U1",machine_prepare_compensation_time:"260",machine_start_gcode:`;===== machine: A1 mini =========================
;===== date: 20250822 ==================

;===== start to heat heatbead&hotend==========
M1002 gcode_claim_action : 2
M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
M104 S170
M140 S[bed_temperature_initial_layer_single]
G392 S0 ;turn off clog detect
M9833.2
;=====start printer sound ===================
M17
M400 S1
M1006 S1
M1006 A0 B0 L100 C37 D10 M100 E37 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E43 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C49 D10 M100 E49 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C39 D10 M100 E48 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 W
M18
;=====avoid end stop =================
G91
G380 S2 Z30 F1200
G380 S3 Z-20 F1200
G1 Z5 F1200
G90

;===== reset machine status =================
M204 S6000

M630 S0 P0
G91
M17 Z0.3 ; lower the z-motor current

G90
M17 X0.7 Y0.9 Z0.5 ; reset motor current to default
M960 S5 P1 ; turn on logo lamp
G90
M83
M220 S100 ;Reset Feedrate
M221 S100 ;Reset Flowrate
M73.2   R1.0 ;Reset left time magnitude
;====== cog noise reduction=================
M982.2 S1 ; turn on cog noise reduction

;===== prepare print temperature and material ==========
M400
M18
M109 S100 H170
M104 S170
M400
M17
M400
G28 X

M211 X0 Y0 Z0 ;turn off soft endstop ; turn off soft endstop to prevent protential logic problem

M975 S1 ; turn on

G1 X0.0 F30000
G1 X-13.5 F3000

M620 M ;enable remap
M620 S[initial_no_support_extruder]A   ; switch material if AMS exist
    G392 S0 ;turn on clog detect
    M1002 gcode_claim_action : 4
    M400
    M1002 set_filament_type:UNKNOWN
    M109 S[nozzle_temperature_initial_layer]
    M104 S250
    M400
    T[initial_no_support_extruder]
    G1 X-13.5 F3000
    M400
    M620.1 E F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60} T{flush_temperatures[initial_no_support_extruder]}
    M109 S250 ;set nozzle to common flush temp
    M106 P1 S0
    G92 E0
    G1 E50 F200
    M400
    M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
    M104 S{flush_temperatures[initial_no_support_extruder]}
    G92 E0
    G1 E50 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M400
    M106 P1 S178
    G92 E0
    G1 E5 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-20} ; drop nozzle temp, make filament shink a bit
    M104 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G92 E0
    G1 E-0.5 F300

    G1 X0 F30000
    G1 X-13.5 F3000
    G1 X0 F30000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X0 F30000
    G1 X-13.5 F3000
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G392 S0 ;turn off clog detect
M621 S[initial_no_support_extruder]A

M400
M106 P1 S0
;===== prepare print temperature and material end =====


;===== mech mode fast check============================
M1002 gcode_claim_action : 3
G0 X25 Y175 F20000 ; find a soft place to home
;M104 S0
G28 Z P0 T300; home z with low precision,permit 300deg temperature
G29.2 S0 ; turn off ABL
M104 S170

; build plate detect
M1002 judge_flag build_plate_detect_flag
M622 S1
  G39.4
  M400
M623

G1 Z5 F3000
G1 X90 Y-1 F30000
M400 P200
M970.3 Q1 A7 K0 O2
M974 Q1 S2 P0

G1 X90 Y0 Z5 F30000
M400 P200
M970 Q0 A10 B50 C90 H15 K0 M20 O3
M974 Q0 S2 P0

M975 S1
G1 F30000
G1 X-1 Y10
G28 X ; re-home XY

;===== wipe nozzle ===============================
M1002 gcode_claim_action : 14
M975 S1

M104 S170 ; set temp down to heatbed acceptable
M106 S255 ; turn on fan (G28 has turn off fan)
M211 S; push soft endstop status
M211 X0 Y0 Z0 ;turn off Z axis endstop

M83
G1 E-1 F500
G90
M83

M109 S170
M104 S140
G0 X90 Y-4 F30000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X91 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X92 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X93 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X94 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X95 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X96 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X97 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X98 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200

G1 Z5 F30000
;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5 F3000
G0 X50 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G0 X85 Y185 F10000 ;move to exposed steel surface and stop the nozzle
G0 Z-1.01 F10000
G91

G2 I1 J0 X2 Y0 F2000.1
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5

G90
G1 Z5 F30000
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5
G0 X55 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G1 Z10
G1 X85 Y185
G1 Z-1.01
G1 X95
G1 X90

M211 R; pop softend status

M106 S0 ; turn off fan , too noisy
;===== wipe nozzle end ================================


;===== wait heatbed  ====================
M1002 gcode_claim_action : 2
M104 S0
M190 S[bed_temperature_initial_layer_single];set bed temp
M109 S140

G1 Z5 F3000
G29.2 S1
G1 X10 Y10 F20000

;===== bed leveling ==================================
;M1002 set_flag g29_before_print_flag=1
M1002 judge_flag g29_before_print_flag
M622 J1
    M1002 gcode_claim_action : 1
    G29 A1 X{first_layer_print_min[0]} Y{first_layer_print_min[1]} I{first_layer_print_size[0]} J{first_layer_print_size[1]}
    M400
    M500 ; save cali data
M623
;===== bed leveling end ================================

;===== home after wipe mouth============================
M1002 judge_flag g29_before_print_flag
M622 J0

    M1002 gcode_claim_action : 13
    G28 T145

M623

;===== home after wipe mouth end =======================

M975 S1 ; turn on vibration supression
;===== nozzle load line ===============================
M975 S1
G90
M83
T1000

G1 X-13.5 Y0 Z10 F10000
G1 E1.2 F500
M400
M1002 set_filament_type:UNKNOWN
M109 S{nozzle_temperature[initial_extruder]}
M400

M412 S1 ;    ===turn on  filament runout detection===
M400 P10

G392 S0 ;turn on clog detect

M620.3 W1; === turn on filament tangle detection===
M400 S2

M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
;M1002 set_flag extrude_cali_flag=1
M1002 judge_flag extrude_cali_flag
M622 J1
    M1002 gcode_claim_action : 8
    
    M400
    M900 K0.0 L1000.0 M1.0
    G90
    M83
    G0 X68 Y-4 F30000
    G0 Z0.3 F18000 ;Move to start position
    M400
    G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
    G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 Y0 Z0 F20000
    M400
    
    G1 X-13.5 Y0 Z10 F10000
    M400
    
    G1 E10 F{outer_wall_volumetric_speed/2.4*60}
    M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

    M1002 judge_last_extrude_cali_success
    M622 J0
        M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
        M106 P1 S178
        M400 S7
        G1 X0 F18000
        G1 X-13.5 F3000
        G1 X0 F18000 ;wipe and shake
        G1 X-13.5 F3000
        G1 X0 F12000 ;wipe and shake
        M400
        M106 P1 S0
    M623
    
    G1 X-13.5 F3000
    M400
    M984 A0.1 E1 S1 F{outer_wall_volumetric_speed/2.4} H[nozzle_diameter]
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

M623 ; end of "draw extrinsic para cali paint"

;===== extrude cali test ===============================
M104 S{nozzle_temperature_initial_layer[initial_extruder]}
G90
M83
G0 X68 Y-2.5 F30000
G0 Z0.3 F18000 ;Move to start position
G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X115 Z0 F20000
G0 Z5
M400

;========turn off light and wait extrude temperature =============
M1002 gcode_claim_action : 0

M400 ; wait all motion done before implement the emprical L parameters

;===== for Textured PEI Plate , lower the nozzle as the nozzle was touching topmost of the texture when homing ==
;curr_bed_type={curr_bed_type}
{if curr_bed_type=="Textured PEI Plate"}
G29.1 Z{-0.02} ; for Textured PEI Plate
{endif}

M960 S1 P0 ; turn off laser
M960 S2 P0 ; turn off laser
M106 S0 ; turn off fan
M106 P2 S0 ; turn off big fan
M106 P3 S0 ; turn off chamber fan

M975 S1 ; turn on mech mode supression
G90
M83
T1000

M211 X0 Y0 Z0 ;turn off soft endstop
M1007 S1



`,machine_switch_extruder_time:"0",machine_unload_filament_time:"34",master_extruder_id:"1",max_bridge_length:"0",max_layer_height:["0.28"],max_travel_detour_distance:"0",min_bead_width:"85%",min_feature_size:"25%",min_layer_height:["0.08"],minimum_sparse_infill_area:"15",mmu_segmented_region_interlocking_depth:"0",mmu_segmented_region_max_width:"0",name:"project_settings",nozzle_diameter:["0.4"],nozzle_flush_dataset:["0"],nozzle_height:"4.76",nozzle_type:["stainless_steel"],nozzle_volume:["92"],nozzle_volume_type:["Standard"],only_one_wall_first_layer:"0",ooze_prevention:"0",other_layers_print_sequence:["0"],other_layers_print_sequence_nums:"0",outer_wall_acceleration:["5000"],outer_wall_jerk:"9",outer_wall_line_width:"0.42",outer_wall_speed:["200"],overhang_1_4_speed:["60"],overhang_2_4_speed:["30"],overhang_3_4_speed:["10"],overhang_4_4_speed:["10"],overhang_threshold_participating_cooling:["95%"],overhang_totally_speed:["10"],override_filament_scarf_seam_setting:"0",physical_extruder_map:["0"],post_process:[],pre_start_fan_time:["0"],precise_outer_wall:"0",precise_z_height:"0",pressure_advance:["0.02"],prime_tower_brim_width:"3",prime_tower_enable_framework:"0",prime_tower_extra_rib_length:"0",prime_tower_fillet_wall:"1",prime_tower_flat_ironing:"0",prime_tower_infill_gap:"150%",prime_tower_lift_height:"-1",prime_tower_lift_speed:"90",prime_tower_max_speed:"90",prime_tower_rib_wall:"1",prime_tower_rib_width:"8",prime_tower_skip_points:"1",prime_tower_width:"35",prime_volume_mode:"Default",print_compatible_printers:["Bambu Lab A1 mini 0.4 nozzle"],print_extruder_id:["1"],print_extruder_variant:["Direct Drive Standard"],print_flow_ratio:"1",print_sequence:"by layer",print_settings_id:"0.16mm Optimal @BBL A1M",printable_area:["0x0","180x0","180x180","0x180"],printable_height:"180",printer_extruder_id:["1"],printer_extruder_variant:["Direct Drive Standard"],printer_model:"Bambu Lab A1 mini",printer_notes:"",printer_settings_id:"Bambu Lab A1 mini 0.4 nozzle",printer_structure:"i3",printer_technology:"FFF",printer_variant:"0.4",printing_by_object_gcode:"",process_notes:"",raft_contact_distance:"0.1",raft_expansion:"1.5",raft_first_layer_density:"90%",raft_first_layer_expansion:"-1",raft_layers:"0",reduce_crossing_wall:"0",reduce_infill_retraction:"1",resolution:"0.012",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_lift_above:["0"],retract_lift_below:["179"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["0.8"],retraction_minimum_travel:["1"],retraction_speed:["30"],role_base_wipe_speed:"1",scan_first_layer:"0",scarf_angle_threshold:"155",seam_gap:"15%",seam_placement_away_from_overhangs:"0",seam_position:"aligned",seam_slope_conditional:"1",seam_slope_entire_loop:"0",seam_slope_gap:"0",seam_slope_inner_walls:"1",seam_slope_min_length:"10",seam_slope_start_height:"10%",seam_slope_steps:"10",seam_slope_type:"none",silent_mode:"0",single_extruder_multi_material:"1",skeleton_infill_density:"15%",skeleton_infill_line_width:"0.45",skin_infill_density:"15%",skin_infill_depth:"2",skin_infill_line_width:"0.45",skirt_distance:"2",skirt_height:"1",skirt_loops:"0",slice_closing_radius:"0.049",slicing_mode:"regular",slowdown_end_acc:["100000"],slowdown_end_height:["400"],slowdown_end_speed:["1000"],slowdown_start_acc:["100000"],slowdown_start_height:["0"],slowdown_start_speed:["1000"],small_perimeter_speed:["50%"],small_perimeter_threshold:["0"],smooth_coefficient:"80",smooth_speed_discontinuity_area:"1",solid_infill_filament:"0",sparse_infill_acceleration:["100%"],sparse_infill_anchor:"400%",sparse_infill_anchor_max:"20",sparse_infill_density:"15%",sparse_infill_filament:"0",sparse_infill_line_width:"0.45",sparse_infill_pattern:"grid",sparse_infill_speed:["330"],spiral_mode:"0",spiral_mode_max_xy_smoothing:"200%",spiral_mode_smooth:"0",standby_temperature_delta:"-5",start_end_points:["30x-3","54x245"],support_air_filtration:"0",support_angle:"0",support_base_pattern:"default",support_base_pattern_spacing:"2.5",support_bottom_interface_spacing:"0.5",support_bottom_z_distance:"0.16",support_chamber_temp_control:"0",support_cooling_filter:"0",support_critical_regions_only:"0",support_expansion:"0",support_filament:"0",support_interface_bottom_layers:"2",support_interface_filament:"0",support_interface_loop_pattern:"0",support_interface_not_for_body:"1",support_interface_pattern:"auto",support_interface_spacing:"0.5",support_interface_speed:["80"],support_interface_top_layers:"2",support_line_width:"0.42",support_object_first_layer_gap:"0.2",support_object_skip_flush:"0",support_object_xy_distance:"0.35",support_on_build_plate_only:"0",support_remove_small_overhang:"1",support_speed:["150"],support_style:"default",support_threshold_angle:"25",support_top_z_distance:"0.16",support_type:"tree(auto)",symmetric_infill_y_axis:"0",template_custom_gcode:"",thick_bridges:"0",thumbnail_size:["50x50"],time_lapse_gcode:`;===================== date: 20250206 =====================
{if !spiral_mode && print_sequence != "by object"}
; don't support timelapse gcode in spiral_mode and by object sequence for I3 structure printer
; SKIPPABLE_START
; SKIPTYPE: timelapse
M622.1 S1 ; for prev firmware, default turned on
M1002 judge_flag timelapse_record_flag
M622 J1
G92 E0
G1 Z{max_layer_z + 0.4}
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
M400
M1004 S5 P1  ; external shutter
M400 P300
M971 S11 C11 O0
G92 E0
G1 X0 F18000
M623

; SKIPTYPE: head_wrap_detect
M622.1 S1
M1002 judge_flag g39_3rd_layer_detect_flag
M622 J1
    ; enable nozzle clog detect at 3rd layer
    {if layer_num == 2}
      M400
      G90
      M83
      M204 S5000
      G0 Z2 F4000
      G0 X187 Y178 F20000
      G39 S1 X187 Y178
      G0 Z2 F4000
    {endif}


    M622.1 S1
    M1002 judge_flag g39_detection_flag
    M622 J1
      {if !in_head_wrap_detect_zone}
        M622.1 S0
        M1002 judge_flag g39_mass_exceed_flag
        M622 J1
        {if layer_num > 2}
            G392 S0
            M400
            G90
            M83
            M204 S5000
            G0 Z{max_layer_z + 0.4} F4000
            G39.3 S1
            G0 Z{max_layer_z + 0.4} F4000
            G392 S0
          {endif}
        M623
    {endif}
    M623
M623
; SKIPPABLE_END
{endif}


`,timelapse_type:"0",top_area_threshold:"200%",top_color_penetration_layers:"6",top_one_wall_type:"all top",top_shell_layers:"6",top_shell_thickness:"1",top_solid_infill_flow_ratio:"1",top_surface_acceleration:["2000"],top_surface_jerk:"9",top_surface_line_width:"0.42",top_surface_pattern:"monotonicline",top_surface_speed:["200"],top_z_overrides_xy_distance:"0",travel_acceleration:["10000"],travel_jerk:"9",travel_speed:["700"],travel_speed_z:["0"],tree_support_branch_angle:"45",tree_support_branch_diameter:"2",tree_support_branch_diameter_angle:"5",tree_support_branch_distance:"5",tree_support_wall_count:"-1",upward_compatible_machine:["Bambu Lab P1S 0.4 nozzle","Bambu Lab P1P 0.4 nozzle","Bambu Lab X1 0.4 nozzle","Bambu Lab X1 Carbon 0.4 nozzle","Bambu Lab X1E 0.4 nozzle","Bambu Lab A1 0.4 nozzle","Bambu Lab H2D 0.4 nozzle","Bambu Lab H2D Pro 0.4 nozzle","Bambu Lab H2S 0.4 nozzle","Bambu Lab P2S 0.4 nozzle","Bambu Lab H2C 0.4 nozzle"],use_firmware_retraction:"0",use_relative_e_distances:"1",version:"02.04.00.70",vertical_shell_speed:["80%"],wall_distribution_count:"1",wall_filament:"0",wall_generator:"classic",wall_loops:"2",wall_sequence:"inner wall/outer wall",wall_transition_angle:"10",wall_transition_filter_deviation:"25%",wall_transition_length:"100%",wipe:["1"],wipe_distance:["2"],wipe_speed:"80%",wipe_tower_no_sparse_layers:"0",wipe_tower_rotation_angle:"0",wipe_tower_x:["15"],wipe_tower_y:["220"],wrapping_detection_gcode:"",wrapping_detection_layers:"20",wrapping_exclude_area:[],xy_contour_compensation:"0",xy_hole_compensation:"0",z_direction_outwall_speed_continuous:"0",z_hop:["0.4"],z_hop_types:["Auto Lift"]},filament:{activate_air_filtration:"0",additional_cooling_fan_speed:"70",chamber_temperatures:"0",circle_compensation_speed:"200",close_fan_the_first_x_layers:"1",complete_print_exhaust_fan_speed:"70",cool_plate_temp:"35",cool_plate_temp_initial_layer:"35",counter_coef_1:"0",counter_coef_2:"0.008",counter_coef_3:"-0.041",counter_limit_max:"0.033",counter_limit_min:"-0.035",diameter_limit:"50",during_print_exhaust_fan_speed:"70",eng_plate_temp:"0",eng_plate_temp_initial_layer:"0",fan_cooling_layer_time:"80",fan_max_speed:"80",fan_min_speed:"60",filament_adaptive_volumetric_speed:"0",filament_adhesiveness_category:"100",filament_change_length:"10",filament_cooling_before_tower:"10",filament_cost:"20",filament_density:"1.24",filament_deretraction_speed:"nil",filament_diameter:"1.75",filament_end_gcode:`; filament end gcode 

`,filament_extruder_variant:"Direct Drive Standard",filament_flow_ratio:"0.98",filament_flush_temp:"0",filament_flush_volumetric_speed:"0",filament_ids:"GFL99",filament_is_support:"0",filament_long_retractions_when_cut:"nil",filament_max_volumetric_speed:"12",filament_minimal_purge_on_wipe_tower:"15",filament_pre_cooling_temperature:"0",filament_pre_cooling_temperature_nc:"0",filament_prime_volume:"45",filament_prime_volume_nc:"60",filament_printable:"3",filament_ramming_travel_time:"0",filament_ramming_travel_time_nc:"0",filament_ramming_volumetric_speed:"-1",filament_ramming_volumetric_speed_nc:"-1",filament_retract_before_wipe:"nil",filament_retract_length_nc:"14",filament_retract_restart_extra:"nil",filament_retract_when_changing_layer:"nil",filament_retraction_distances_when_cut:"nil",filament_retraction_length:"nil",filament_retraction_minimum_travel:"nil",filament_retraction_speed:"nil",filament_scarf_gap:"15%",filament_scarf_height:"10%",filament_scarf_length:"10",filament_scarf_seam_type:"none",filament_self_index:"1",filament_settings_id:"Generic PLA @BBL A1M",filament_shrink:"100%",filament_soluble:"0",filament_start_gcode:`; filament start gcode
{if  (bed_temperature[current_extruder] >45)||(bed_temperature_initial_layer[current_extruder] >45)}M106 P3 S255
{elsif(bed_temperature[current_extruder] >35)||(bed_temperature_initial_layer[current_extruder] >35)}M106 P3 S180
{endif};Prevent PLA from jamming


{if activate_air_filtration[current_extruder] && support_air_filtration}
M106 P3 S{during_print_exhaust_fan_speed_num[current_extruder]} 
{endif}`,filament_type:"PLA",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"60",hot_plate_temp_initial_layer:"60",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"220",nozzle_temperature_initial_layer:"220",nozzle_temperature_range_high:"240",nozzle_temperature_range_low:"190",overhang_fan_speed:"100",overhang_fan_threshold:"50%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"8",slow_down_min_speed:"20",supertack_plate_temp:"45",supertack_plate_temp_initial_layer:"45",temperature_vitrification:"45",textured_plate_temp:"65",textured_plate_temp_initial_layer:"65",volumetric_speed_coefficients:"0 0 0 0 0 0"}}});var Bg=W(()=>{});function Og(n,e,t){let i=n.length;if(i>32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let r=e?jr(e):null,o=r?Ng.variants[r.material+"-"+r.nozzleDiameter]:null;if(r&&(!o||!/^(Bambu Lab )?A1 mini$/i.test(r.printer)||r.bed.some(d=>d!==180)))throw Error("Bambu\u5C02\u75283MF\u306FA1 mini\u30FBPLA/PETG\u30FB0.4/0.6 mm\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002\u4ED6\u306E\u6761\u4EF6\u306F\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u51FA\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let a={...$r.project,...o?.project};i>1&&(a.wipe_tower_x=["10"],a.wipe_tower_y=["8"]),o&&(a.print_compatible_printers=[o.project.printer_settings_id]);for(let[d,p]of Object.entries({...$r.filament,...o?.filament}))a[d]=Array(i).fill(p);if(r?.material==="PETG"&&a.curr_bed_type==="Cool Plate"&&Number(a.cool_plate_temp[0])===0){a.curr_bed_type="Textured PEI Plate";for(let d of["textured_plate_temp","textured_plate_temp_initial_layer"])a[d]=a[d].map(p=>String(Math.min(Number(p),65)))}for(let d of["inherits_group","different_settings_to_system"]){let[p,_,g]=$r.project[d];a[d]=[p,...Array(i).fill(_),g]}a.filament_colour=n,a.default_filament_colour=n,a.filament_self_index=n.map((d,p)=>String(p+1));let[c,u]=$r.project.flush_volumes_vector;a.flush_volumes_vector=n.flatMap(()=>[c,u]);let h=$r.project.flush_volumes_matrix[1];if(a.flush_volumes_matrix=n.flatMap((d,p)=>n.map((_,g)=>p===g?"0":h)),r){let d=Number(a.min_layer_height?.[0]||.02),p=Number(a.max_layer_height?.[0]||r.nozzleDiameter);if(r.layerHeight<d||r.layerHeight>p)throw Error("\u3053\u306E\u30CE\u30BA\u30EB\u306E\u7A4D\u5C64\u30D4\u30C3\u30C1\u306F "+d+"\u301C"+p+" mm\u3067\u3059\u3002\u5370\u5237\u6761\u4EF6\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let _={layer_height:String(r.layerHeight),wall_loops:String(Math.max(2,Math.ceil(r.minWall/r.nozzleDiameter)))};typeof t=="boolean"&&(_.enable_support=t?"1":"0",t&&Object.assign(_,{support_type:"normal(auto)",support_style:"snug",brim_type:"outer_only",brim_width:"3"}));let g=Object.keys(_).filter(S=>a[S]!==_[S]);Object.assign(a,_);let x=["textured_plate_temp","textured_plate_temp_initial_layer"].filter(S=>a[S]?.[0]!==void 0&&a[S][0]!==o.filament[S]).join(";"),b={"Generic PETG @BBL A1M":"GFG99","Generic PLA @BBL A1M":"GFL99"}[o.filament.filament_settings_id];b&&(a.filament_ids=Array(i).fill(b)),a.inherits_group=Array(i+2).fill(""),a.different_settings_to_system=[g.join(";"),...Array(i).fill(x),""]}return a}var Gg=W(()=>{Lg();$s();Dg();Bg()});function Gw(){let n=globalThis.navigator?.deviceMemory??4;return(n>=8?32:n>=4?16:4)*1024**2}function zg(n,e){if(n==="brep")return typeof e=="string"&&e.length>=4096?"b:"+e.length+":"+e.slice(-24):null;if(!(e?.length>=512))return null;let t=Array.isArray(e)?n==="vertices"?"Float64Array":"Uint32Array":e.constructor?.name;if(!["Float64Array","Float32Array","Uint32Array","Uint16Array","Uint8Array"].includes(t))return null;let i=e[0],r=e[e.length>>1],o=e[e.length-1];return[i,r,o].every(Number.isFinite)?[n,t,e.length,i,r,o].join(":"):null}function Uw(n,e){if(typeof n=="string")return n===e;if(n.length!==e.length||!Array.isArray(n)&&n.constructor!==e.constructor)return!1;for(let t=0;t<e.length;t++)if(!Object.is(n[t],e[t]))return!1;return!0}function Ug({capacity:n=Gw(),limit:e=384,idle:t=9e4}={}){let i=0,r,o=new Map;function a(){clearTimeout(r),o.clear()}function c(){let u=new Map,h=new Map,d=new Set;for(let[E,A]of o)u.has(A.key)||u.set(A.key,[]),u.get(A.key).push([E,A.value]);let p=[],_=[],g=n,x=0;function b(E,A,P,I){let R=zg(A,P);if(!R)return!1;let D=u.get(R);if(!D)return!1;for(let N=D.length-1;N>=Math.max(0,D.length-8);N--){let[U,G]=D[N];if(Uw(P,G))return delete E[A],p.push([E,A,U,I&&Array.isArray(P)]),x+=to(G),!0}return!1}function S(E,A){if(!A||d.has(A)||h.size>=e||to(A)>g)return;let P=zg(E,A);if(!P)return;let I=++i;d.add(A),g-=to(A),h.set(I,{key:P,value:zw(A)}),_.push([I,A])}function T(E){if(!Array.isArray(E)){a();return}let A=new Map(o);a();let P=n;for(let I of E){let R=h.get(I)||A.get(I);!R||to(R.value)>P||o.size>=e||(P-=to(R.value),o.set(I,R))}o.size&&(r=setTimeout(a,t),r.unref?.())}return{lookup:b,remember:S,acknowledge:T,wire:{references:p,store:_},get savedBytes(){return x}}}return{begin:c,clear:a}}var to,zw,kg=W(()=>{to=n=>typeof n=="string"?n.length*2:n.byteLength,zw=n=>typeof n=="string"?n:n.slice()});function Xg(n=globalThis.performance?.memory){let e=n?.usedJSHeapSize,t=n?.jsHeapSizeLimit;return e>0&&t>0?e>=t*.82?2:e>=t*.68?1:0:0}function kw({now:n=()=>performance.now(),later:e=setTimeout,cancel:t=clearTimeout}={}){let i=new Set,r=0,o=0,a,c=0,u=0,h=()=>!globalThis.document?.hidden&&n()<r;function d(b){let S=n();if(b.type==="pointercancel"||b.type==="blur"){r=0;return}let T=b.type==="wheel"||b.buttons||b.type==="pointerdown";r=Math.max(r,S+(T?115:45));let E=S-b.timeStamp;E>48&&E<3e3&&(o=S+450)}function p(){return{busy:n()<o||i.size>=6?2:h()||i.size>=2?1:0,memory:Xg()}}function _(){if(a!==void 0||!i.size)return;let b=n(),S=h()?Math.min(r-b,Math.max(0,c+180-b)):12;a=e(g,Math.max(0,S))}function g(){a=void 0;let b=n(),S=h();if(!S||b-c>=180){let T=S?1:globalThis.document?.hidden?i.size:3;for(let E of i)if(E(),!--T)break;c=b}_()}function x(b,S=!1){if(!(S||b.aborted||!h()&&!i.size))return i.size||(c=n()),u++,new Promise(T=>{function E(){i.delete(E),b.removeEventListener("abort",E),!i.size&&a!==void 0&&(t(a),a=void 0),T()}i.add(E),b.addEventListener("abort",E,{once:!0}),_()})}return{input:d,pressure:p,wait:x,get delayed(){return u},get pending(){return i.size}}}var uU,Vg=W(()=>{uU=kw()});function Xw(n=import.meta.url,e=globalThis.document){let t=new URL(n);if(t.search)return t.search;let i=e?.querySelector?.('script[src^="app.js?"],script[src*="/app.js?"]');return i?.src?new URL(i.src,n).search:""}function Hg(n,e=import.meta.url){let t=new URL(n,e);return t.search=Xw(e),t}var Wg=W(()=>{});function Yg(n,{timeout:e=6e4,idle:t=3e4}={}){let i,r,o,a,c=0,u=[];function h(){clearTimeout(o),r?.terminate(),r=null}function d(x,b,S){i===x&&(clearTimeout(a),i=null,x.signal?.removeEventListener("abort",x.abort),b?x.reject(b):x.resolve(S),_())}function p(x,b){i===x&&(h(),d(x,b))}function _(){if(i)return;if(clearTimeout(o),!u.length){r&&(o=setTimeout(h,t));return}let x=i=u.shift();try{if(!r){let S=r=n();S.onmessage=({data:T})=>{S!==r||!i||T.id!==i.id||(T.error?d(i,Object.assign(Error(T.error),{code:T.code,workerResponse:!0})):d(i,null,T.result))},S.onerror=T=>{S===r&&i&&(T.preventDefault?.(),p(i,Error(T.message||"\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u51E6\u7406\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F")))},S.onmessageerror=()=>{S===r&&i&&p(i,Error("\u51E6\u7406\u7D50\u679C\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F"))}}a=setTimeout(()=>p(x,Error("\u51E6\u7406\u6642\u9593\u306E\u4E0A\u9650\u3092\u8D85\u3048\u307E\u3057\u305F")),e);let b=x.prepare();r.postMessage({id:x.id,payload:b.payload},b.transfer||[])}catch(b){p(x,b)}}function g(x,{signal:b,priority:S=!1}={}){return new Promise((T,E)=>{let A={id:++c,prepare:x,signal:b,resolve:T,reject:E};if(A.abort=()=>{let P=b.reason||new DOMException("\u30AD\u30E3\u30F3\u30BB\u30EB","AbortError");if(i===A)p(A,P);else{let I=u.indexOf(A);I>=0&&u.splice(I,1),E(P)}},b?.aborted){A.abort();return}b?.addEventListener("abort",A.abort,{once:!0}),S?u.unshift(A):u.push(A),_()})}return{run:g}}function Zg(n,e=import.meta.url){let t=Hg(n,e);return new Worker(t,{type:"module"})}var qg=W(()=>{Wg()});var vh=W(()=>{Bf()});var Jg=W(()=>{vh();ph()});var jg=W(()=>{Jg()});function Hw({now:n=Vw,limit:e=120,threshold:t=200}={}){let i=!0,r=0,o=0,a=[],c=new Set,u=()=>{for(let _ of c)_()};function h(){r++,a.length=0,u()}function d(_,g,x="done"){!i||!Number.isFinite(g)||g<0||g<8&&x==="done"||(a.push({id:++o,label:_,ms:g,slow:g>=t,state:x}),a.length>e&&a.shift(),u())}function p(_){if(!i)return()=>{};let g=n(),x=r,b=!1;return(S="done",T=_)=>{b||!i||r!==x||(b=!0,d(T,Math.max(0,n()-g),S))}}return{begin:p,record:d,clear:h,threshold:t,get enabled(){return i},setEnabled(_){i=!!_,r++,u()},list:()=>a.map(_=>({..._})).reverse(),subscribe(_){return c.add(_),()=>c.delete(_)}}}var Vw,TU,$g=W(()=>{Vw=()=>globalThis.performance?.now()??Date.now();TU=Hw()});var GU,zU,Mh=W(()=>{kg();Al();Vg();qg();jg();$g();GU=Ug(),zU=Yg(()=>Zg("export-io-worker.js"),{timeout:24e4,idle:9e4})});function Ww(n,e){let t=new Set,i=0;function r(o){if(typeof o=="string"){i+=16+o.length*2;return}if(!(o===null||typeof o!="object")&&!t.has(o)){if(t.add(o),i+=64,ArrayBuffer.isView(o)){r(o.buffer);return}if(o instanceof ArrayBuffer){i+=o.byteLength;return}if(Array.isArray(o)){i+=o.length*8;for(let a=0;a<o.length&&i<=e;a++)typeof o[a]!="number"&&r(o[a])}else for(let a of Object.keys(o)){if(i+=16+a.length*2,i>e)return;r(o[a])}}}return r(n),i}var no,Yw,bh=W(()=>{ja();hf();no=class{constructor(e=64*1024*1024,t=96){this.maxEntries=Math.max(1,t),this.maxBytes=e,this.entries=new Map,this.bytes=0,this.checks=e>=1024*1024?new Map:null}get(e){let t=this.entries.get(e);return t?(this.entries.delete(e),this.entries.set(e,t),structuredClone(t.value)):null}set(e,t){let i=Ww(t,this.maxBytes);if(!(i>this.maxBytes)){for(this.delete(e);this.bytes+i>this.maxBytes||this.entries.size>=this.maxEntries;)this.delete(this.entries.keys().next().value);this.entries.set(e,{value:structuredClone(t),bytes:i}),this.bytes+=i}}delete(e){let t=this.entries.get(e);t&&(this.bytes-=t.bytes,this.entries.delete(e))}clear(){this.entries.clear(),this.bytes=0,this.checks?.clear()}},Yw=new no});var qU,JU,Kg=W(()=>{Xf();vh();qU=Object.freeze({purpose:"thread-display",version:1,tolerance:.1,angularTolerance:.35}),JU=Object.freeze({tolerance:.02,angularTolerance:.12})});var Qg=W(()=>{Kg();fh();bi();wl();mh()});var Sh=W(()=>{Cu();An()});var e1,pk,t1=W(()=>{bh();Sh();e1=globalThis.navigator?.deviceMemory??4,pk=new no((e1>=8?64:e1>=4?32:8)*1024*1024,384)});var wh=W(()=>{bh();ja();wl();Jt();Qg();bi();Sh();An();Iu();Mh();Al();t1()});function $w(n){if(n<3)return String(n*4);let e=n-3;return(e%15).toString(16).toUpperCase()+"F".repeat(Math.floor(e/15))+"C"}function Eh(n,e,t){if(!Number.isSafeInteger(t)||t<0)throw Error("3MF\u306E\u4E09\u89D2\u5F62\u306E\u53C2\u7167\u5148\u304C\u4E0D\u6B63\u3067\u3059");let i=e;do n[e++]=48+t%10,t=Math.floor(t/10);while(t);for(let r=e-1;i<r;i++,r--){let o=n[i];n[i]=n[r],n[r]=o}return e}function*Kw(n,e,{defaultIndex:t,faces:i}){let r=new TextEncoder,o=[],a=r.encode('<triangle v1="'),c=r.encode('" v2="'),u=r.encode('" v3="'),h=0;for(let d=0;d<e.length;d+=3){let p=i?i[d/3]:t;if(!o[p]){let g=i?' paint_color="'+$w(p+1)+'"':"";o[p]=r.encode('" pid="1" p1="'+p+'" p2="'+p+'" p3="'+p+'"'+g+"/>")}let _=o[p];h+a.length+c.length+u.length+48+_.length>n.length&&(yield n.subarray(0,h),h=0),n.set(a,h),h=Eh(n,h+a.length,e[d]),n.set(c,h),h=Eh(n,h+c.length,e[d+1]),n.set(u,h),h=Eh(n,h+u.length,e[d+2]),n.set(_,h),h+=_.length}h&&(yield n.subarray(0,h))}function Qw(n,{assemblyName:e,bambuA1Mini:t=!1,placement:i,printProfile:r,candidateMetadata:o,filamentOrder:a,figureSupports:c}={}){let u=[],h=new Map,d=[],p=new Map,_=new Set,g=t&&a?.length>0,x=g?a.map($=>$.toLowerCase()):[];x.forEach(($,H)=>{h.has($)||h.set($,H)});function b($,H){let ae=g?$.toLowerCase():$;if(g){if(_.add(ae),Number.isInteger(H)&&x[H]===ae)return H;if(!h.has(ae))throw Error("\u51FA\u529B\u3059\u308B\u9762\u306E\u8272\u304C\u30D5\u30A3\u30E9\u30E1\u30F3\u30C8\u306E\u4E26\u3073\u306B\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002")}if(!h.has(ae)){if(t&&x.length===32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");h.set(ae,x.length),x.push(ae)}return h.get(ae)}let S=e&&n.length>1?{id:Symbol(),name:e}:null;for(let[$,H]of n.entries()){let ae=b(H.colors?.[0]??H.color,H.filamentSlot),de=!!H.colors||g&&!!H.faceFilamentSlots,_e=t?Uint8Array:Uint32Array,xe=de?new _e(H.triangles.length/3):null;if(xe)for(let Ne=0;Ne<xe.length;Ne++)xe[Ne]=b(H.colors?.[Ne]??H.color,H.faceFilamentSlots?.[Ne]??H.filamentSlot);if(u.push({defaultIndex:ae,faces:xe}),H.brimWidth!==void 0&&(!Number.isFinite(H.brimWidth)||H.brimWidth<0||H.brimWidth>20))throw Error("3MF\u306E\u30D6\u30EA\u30E0\u5E45\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let be={id:$+2,name:H.name,filament:ae+1,brimWidth:H.brimWidth,disableAutoSupport:H.disableAutoSupport===!0},Se=H.disableAutoSupport===!0||H.brimWidth!==void 0?H.group||{id:Symbol(),name:H.name}:S||H.group;if(Se){let Ne=p.get(Se.id);if(Ne||(Ne={id:n.length+2+p.size,name:Se.name,filament:be.filament,disableAutoSupport:H.disableAutoSupport===!0,brimWidth:H.brimWidth,parts:[]},p.set(Se.id,Ne),d.push(Ne)),Ne.brimWidth!==H.brimWidth||Ne.disableAutoSupport!==(H.disableAutoSupport===!0))throw Error("\u540C\u3058\u5370\u5237\u30DC\u30C7\u30A3\u5185\u3067\u30D6\u30EA\u30E0\u30FB\u30B5\u30DD\u30FC\u30C8\u8A2D\u5B9A\u304C\u7570\u306A\u308A\u307E\u3059\u3002");Ne.parts.push(be)}else d.push(be)}let T=new Set(x.map(Vn)),E=new Set(x.filter($=>!Mi($))),A=x.map($=>{let H=Vn($);if(!g&&Mi($)&&E.has(H)){let ae=parseInt(H.slice(1),16);do ae=(ae-1+16777216)%16777216,H="#"+ae.toString(16).padStart(6,"0");while(T.has(H));T.add(H)}return E.add(H),H.toUpperCase()}),P=A.map($=>'<m:color color="'+$+'FF"/>').join(""),I=i?' transform="'+[i.scale,0,0,0,i.scale,0,0,0,i.scale,...i.offset].join(" ")+'"':"",R=d.map(({id:$})=>'<item objectid="'+$+'"'+I+"/>").join(""),D=t?'<metadata name="Application">BambuStudio-02.04.00.70</metadata><metadata name="Designer">FORMA CAD</metadata><metadata name="BambuStudio:3mfVersion">1</metadata>':'<metadata name="Application">FormaCAD</metadata>'+(p.size?'<metadata name="BambuStudio:3mfVersion">1</metadata>':"");function*N($){for(let H=0;H<$.vertices.length;H+=3){let ae=$.vertices[H],de=$.vertices[H+1],_e=$.vertices[H+2];yield'<vertex x="'+ae+'" y="'+de+'" z="'+_e+'"/>'}}function*U($,H,ae,de,_e){if(t)yield*Kw(ae,$.triangles,u[H]);else for(let xe=0;xe<$.triangles.length;xe+=3){let be=$.triangles[xe],Se=$.triangles[xe+1],Ne=$.triangles[xe+2],Ve=_e?_e[xe/3]:de;yield'<triangle v1="'+be+'" v2="'+Se+'" v3="'+Ne+'" pid="1" p1="'+Ve+'" p2="'+Ve+'" p3="'+Ve+'"/>'}}function*G($,H=!1){let ae=t?new Uint8Array(131072):null;yield'<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="ja" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:forma="urn:forma-cad:metadata" requiredextensions="m">'+D+(o?'<metadata name="forma:Candidate" preserve="1">'+eo(JSON.stringify(o))+"</metadata>":"")+'<resources><m:colorgroup id="1">'+P+"</m:colorgroup>";for(let[de,_e]of n.entries()){let{defaultIndex:xe,faces:be}=u[de];if(yield'<object id="'+(de+2)+'" type="model" name="'+eo(_e.name)+'" pid="1" pindex="'+xe+'"><mesh><vertices>',!H){let Se=N(_e);yield*$?$.block(de,"vertices",Se):Se}if(yield"</vertices><triangles>",!H){let Se=U(_e,de,ae,xe,be);yield*$?$.block(de,"triangles",Se):Se}yield"</triangles></mesh></object>"}for(let de of p.values())yield'<object id="'+de.id+'" type="model" name="'+eo(de.name)+'"><components>'+de.parts.map(_e=>'<component objectid="'+_e.id+'"/>').join("")+"</components></object>";yield"</resources><build>"+R+"</build></model>"}let Z=($,H)=>'<metadata key="'+$+'" value="'+eo(String(H))+'"/>',V=d.map($=>'<object id="'+$.id+'">'+Z("name",$.name)+Z("extruder",$.filament??1)+($.disableAutoSupport?Z("enable_support","0"):"")+($.brimWidth!==void 0||$.disableAutoSupport?Z("brim_type",($.brimWidth??2.5)>0?"outer_only":"no_brim")+Z("brim_width",$.brimWidth??2.5):"")+($.parts||[]).map(H=>'<part id="'+H.id+'" subtype="normal_part">'+Z("name",H.name)+Z("extruder",H.filament)+Z("matrix","1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1")+"</part>").join("")+"</object>").join(""),q="<plate>"+Z("plater_id",1)+d.map(($,H)=>"<model_instance>"+Z("object_id",$.id)+Z("instance_id",0)+Z("identify_id",H+1)+"</model_instance>").join("")+"</plate>",te={};return r&&(te["Metadata/forma_print_profile.json"]=JSON.stringify(jr(r))),(t||p.size)&&(te["Metadata/model_settings.config"]='<?xml version="1.0" encoding="UTF-8"?><config>'+V+q+"</config>"),t&&(te["Metadata/project_settings.config"]=JSON.stringify(Og(A,r,c))),{model:G,config:te,materials:u,colorCount:g?_.size:h.size}}function n1(n,e){let{model:t,config:i,colorCount:r}=Qw(n,e);return{data:Fg(t,i),colorCount:r}}var i1=W(()=>{$s();bi();Rg();Gg();Mh();wh();wh()});function e2(n,e){let t=e*Math.PI/180,i=Math.cos(t),r=Math.sin(t),o=n.vertices,a=1/0,c=-1/0,u=1/0,h=-1/0,d=1/0,p=-1/0,_=1/0;for(let g=0;g<o.length;g+=3){let x=i*o[g]-r*o[g+1],b=r*o[g]+i*o[g+1];a=Math.min(x,a),c=Math.max(x,c),u=Math.min(b,u),h=Math.max(b,h),_=Math.min(_,x+b),d=Math.min(d,o[g+2]),p=Math.max(p,o[g+2])}return{left:a,bottom:u,z:d,c:i,s:r,w:c-a,h:h-u,height:p-d,diag:_-a-u,angle:e}}function r1(n,e,t){let i;for(let r of e){if(r.w>164||r.h>164||r.height>180-.2)continue;let o=new Set([8,172-r.w,(180-r.w)/2]),a=new Set([8,172-r.h,(180-r.h)/2]);t&&(o.add(62),a.add(68));for(let c of n)o.add(c.x+c.w+12),o.add(c.x-12-r.w),a.add(c.y+c.h+12),a.add(c.y-12-r.h);for(let c of o)for(let u of a){if(c<8-1e-4||c+r.w>172+1e-4||u<8-1e-4||u+r.h>172+1e-4||t&&c<62&&u<68&&c+u+r.diag<130)continue;let h={x:c,y:u,...r};if(!n.every(_=>t2(h,_)))continue;let p=(n.length||e[0].multiple?u+r.h+.35*(c+r.w):Math.hypot(c+r.w/2-180/2,u+r.h/2-180/2))+.008*(r.w+r.h)+(r.angle%90?4:r.angle?1:0);(!i||p<i.cost)&&(i={...h,cost:p})}}return i}function n2(n,e){let t=n.vertices,i=new Array(t.length),r=e.x-e.left,o=e.y-e.bottom;for(let a=0;a<t.length;a+=3)i[a]=e.c*t[a]-e.s*t[a+1]+r,i[a+1]=e.s*t[a]+e.c*t[a+1]+o,i[a+2]=Math.max(0,t[a+2]-e.z);return{...n,vertices:i,rotation:e.angle,translation:[r,o,-e.z]}}function s1(n,e){if(!n.length)throw Error("\u30D5\u30A3\u30AE\u30E5\u30A2\u306B\u51FA\u529B\u3059\u308B\u90E8\u54C1\u304C\u3042\u308A\u307E\u305B\u3093\u3002");let t=n.map((r,o)=>{let a=[0,90,180,270,45,-45,30,-30,60,-60,135,225].map(h=>e2(r,h)),{w:c,h:u}=a[0];return a[0].multiple=n.length>1,{choices:a,i:o,size:c*u,root:r.key==="main"}}).sort((r,o)=>o.root-r.root||o.size-r.size),i=[];for(let{choices:r,i:o}of t){let a=!1;for(let c of i){let u=r1(c,r,e);if(u){c.push({...u,i:o}),a=!0;break}}if(!a){let c=r1([],r,e);if(!c)throw Error(n[o].name+"\u304CA1 mini\u306E\u7BC4\u56F2\u306B\u53CE\u307E\u308A\u307E\u305B\u3093\u3002\u59FF\u52E2\u3092\u7E2E\u3081\u308B\u304B\u3001\u53EF\u52D5\u3067\u6B8B\u3059\u95A2\u7BC0\u3092\u5897\u3084\u3057\u3066\u304F\u3060\u3055\u3044\u3002");i.push([{...c,i:o}])}}return i.map(r=>r.sort((o,a)=>o.i-a.i).map(o=>n2(n[o.i],o)))}var t2,o1=W(()=>{t2=(n,e)=>n.x+n.w+12<=e.x+1e-5||e.x+e.w+12<=n.x+1e-5||n.y+n.h+12<=e.y+1e-5||e.y+e.h+12<=n.y+1e-5});var l1={};oy(l1,{figureOutput:()=>a1,makeFigure:()=>i2});function a1(n,{format:e="3mf",profile:t,support:i=!0,filamentOrder:r,colors:o}={},a=()=>{}){if(!["stl","3mf"].includes(e))throw Error("\u51FA\u529B\u5F62\u5F0F\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let c=e==="3mf",u={},h=[],d=new Set(c?n.flatMap(E=>[...new Set(E.colors)]):[]),p=[...new Set([...r||o||[],...d])].filter(E=>d.has(E)),_=jr(t);if(c&&(!p.length||p.length>4||p.some(E=>!/^#[0-9a-f]{6}$/i.test(E))))throw Error("\u30D5\u30A3\u30AE\u30E5\u30A2\u306E\u8272\u30921\u301C4\u8272\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let g="FORMA-"+(n.length===1?"\u56FA\u5B9A":"\u90E8\u5206\u53EF\u52D5")+"\u30D5\u30A3\u30AE\u30E5\u30A2",x=s1(n,p.length>1),b=new Map(n.map((E,A)=>[E.key,A+1])),S=0;for(let E of x){let A=String(++S).padStart(2,"0"),P=E.map(D=>({...D,name:String(b.get(D.key)).padStart(2,"0")+" "+D.name})),I=p.filter(D=>E.some(N=>N.colors.includes(D)));a("\u5370\u5237\u30D7\u30EC\u30FC\u30C8\u3092\u4F5C\u6210\u4E2D\u3000"+S+" / "+x.length);let R=x.length>1?"Plate-"+A:g;u[R+"."+e]=c?n1(P,{bambuA1Mini:!0,filamentOrder:I,printProfile:_,figureSupports:!!i}).data:new Uint8Array($a(P).buffer),h.push({plate:S,colors:I,units:P.map(({key:D,name:N,parent:U,instances:G,rotation:Z,translation:V})=>({key:D,name:N,parent:U,instances:G,rotation:Z,translation:V}))})}return x.length>1&&(u["Assembly.json"]=dn(JSON.stringify({units:"mm",plates:h},null,2)),u["Readme.txt"]=dn(`\uFEFF\u5404\u30D7\u30EC\u30FC\u30C8\u30921\u679A\u305A\u3064\u539F\u5BF8\u3067\u5370\u5237\u3057\u3066\u304F\u3060\u3055\u3044\u3002\r
`+h.map(E=>"Plate-"+String(E.plate).padStart(2,"0")+"\u3000"+E.units.map(A=>A.name).join("\u3001")+(c?"\u3000"+E.colors.join(" / "):"")).join(`\r
`)+`\r
\r
\u7403\u3092\u540C\u3058\u95A2\u7BC0\u306E\u53D7\u3051\u306B\u5DEE\u3057\u8FBC\u307F\u307E\u3059\u3002\r
`+n.filter(E=>E.parent).map(E=>E.name+" \u2192 "+n.find(A=>A.key===E.parent)?.name).join(`\r
`))),{data:x.length===1?Object.values(u)[0]:al(u,{level:0}),name:g+(x.length>1?".zip":"."+e),manifest:h,palette:p}}async function i2(n,e,t,i){let{separate:r,format:o,colors:a}=t,c=await uf(n,e,{separate:r,colors:o==="3mf"?a:null},i);return a1(c,t,i)}var c1=W(()=>{Cf();i1();df();$s();ff();o1()});ff();df();ze();ze();Bs();var Hb=180/Math.PI,Wb=n=>Math.max(-1,Math.min(1,n)),N0=n=>Math.atan2(Math.sin(n),Math.cos(n));function Yb(n){let[e,t,i]=n.map(g=>ai(g.joint.spec));if(![e,t,i].every(g=>g.axis==="z-"&&cn(g.facing)===cn(e.facing)))return;let r=cn(e.facing),o=(g,x)=>{let b=x.center[r]-g.center[r],S=g.center[2]-x.center[2];return{d:Math.hypot(b,S),t:Math.atan2(b,S),w:S,u:b}},a=o(e,t),c=o(t,i),u=o(e,i);if(a.w<=.1||c.w<=.1)return;let h=[e,t,i].map(g=>g.facing[1]==="+"?1:-1),d=Math.abs(c.t-a.t)>1e-4?Math.sign(c.t-a.t):h[1],p=n.map(g=>g.key);function _(g){if(g===0)return[0,0,0];let x=u.w-g,b=Math.hypot(x,u.u);if(x<=0||b<Math.abs(a.d-c.d)||b>a.d+c.d+1e-7)return;let S=d*Math.acos(Wb((b*b-a.d*a.d-c.d*c.d)/(2*a.d*c.d))),T=Math.atan2(u.u,x)-Math.atan2(c.d*Math.sin(S),a.d+c.d*Math.cos(S)),E=N0(T-a.t),A=N0(S-c.t+a.t),P=[E,A,-E-A].map((I,R)=>Hb*I*h[R]);return P.every(I=>Number.isFinite(I)&&Math.abs(I)<=90)?P:null}return{keys:p,height:u.w,root:new B(...e.center),angles:_}}function D0(n){let e=new Map(n.map(x=>[x.key,x])),t=[];if(n.some(x=>x.base))return null;for(let x of n){if(x.joint?.spec.kind!=="ankle")continue;let b=e.get(x.joint.parent),S=e.get(b?.joint?.parent);if(!b?.joint||!S?.joint||S.joint.parent!=="main")return null;let T=S.joint.spec.kind+"-"+b.joint.spec.kind;if(!["hip-knee","shoulder-elbow"].includes(T))return null;let E=Yb([S,b,x]);if(!E)return null;t.push(E)}if(!t.length)return null;let i=new Set(t.flatMap(x=>x.keys));if(i.size!==t.length*3)return null;let o=t.some(x=>e.get(x.keys[0]).joint.spec.kind==="shoulder")?["hip","knee","shoulder","elbow"]:["hip","knee"];if(n.some(x=>o.includes(x.joint?.spec.kind)&&!i.has(x.key)))return null;let a=t.map(x=>e.get(x.keys[2]).box?.min.z),c=Math.min(...a),u=e.get("main")?.box?.min.z;if(Number.isFinite(c)&&a.some(x=>x>c+1e-4))return null;let h=t.reduce((x,b)=>x.add(b.root),new B).multiplyScalar(1/t.length),d=0,p=Math.min(...t.map(x=>x.height));Number.isFinite(u-c)&&(p=Math.min(p,Math.max(0,u-c)));for(let x=0;x<28;x++){let b=(d+p)/2;t.every(S=>S.angles(b))?d=b:p=b}let _=Math.floor(d*10)/10;if(_<=0)return null;function g(x,b){if(!Number.isFinite(b)||b<0||b>_+1e-8)throw Error("\u8DB3\u88CF\u3092\u56FA\u5B9A\u3067\u304D\u308B\u9AD8\u3055\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let S={...x};for(let T of t){let E=T.angles(b);if(!E)throw Error("\u8DB3\u88CF\u306E\u4F4D\u7F6E\u3092\u4FDD\u3066\u307E\u305B\u3093\u3002\u4E0B\u3052\u308B\u91CF\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");for(let A=0;A<3;A++)S[T.keys[A]]=[E[A],0,0]}return{angles:S,lower:b,lock:!0}}return{keys:i,center:h,count:t.length,max:_,solve:g}}Xr();ze();Bs();Xr();var Ka=180/Math.PI,Zb=[0,0,0],qb=n=>new B(...n.joint.spec.center);function mf(n){let e=ai(n.joint.spec),t=new B(...e.n),i=new B().setComponent(cn(e.facing),e.facing[1]==="+"?1:-1);return[t.clone().cross(i),i,t]}var Qa=n=>new Qt().setFromRotationMatrix(n).normalize();function pf(n,e,t){let[i,r,o]=mf(n),a=Qa(new Me().makeBasis(i,r,o.negate())),c=a.clone().invert().multiply(t.clone().invert()).multiply(e).multiply(a),u=new jn().setFromQuaternion(c,"XYZ"),h=[u.x*Ka,u.y*Ka,-u.z*Ka].map(d=>Math.abs(d)<1e-8?0:Math.max(-90,Math.min(90,d)));if(![u.x,u.y,u.z].some(d=>Math.abs(d)*Ka>90.000001))return h}function gf(n,e=[]){if(!Array.isArray(e)||e.length>n.length||e.some(t=>!n.some(i=>i.joint&&i.key===t)))throw Error("\u56FA\u5B9A\u3059\u308B\u90E8\u4F4D\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return[...new Set(e)]}var _f=(n,e)=>n.elements.every((t,i)=>Math.abs(t-e.elements[i])<1e-5);function B0(n,e,t,i){let r=Yt(n,e.angles,e.lower),o=Yt(n,t.angles,t.lower);return i.every(a=>{let c=n.findIndex(u=>u.key===a);return c>=0&&_f(r[c],o[c])})}function Jb(n,e){let t=n.find(a=>a.key===e),i=n.find(a=>a.key===t?.joint?.parent),r=n.find(a=>a.key===i?.joint?.parent),o=[r,i,t].map(a=>a?.joint?.spec.kind).join("/");return["shoulder/elbow/wrist","shoulder/elbow/ankle","hip/knee/ankle"].includes(o)?[r,i,t]:[t]}function jb(n,e,t,i,r){let[o,a,c]=n.map(qb),[u,h,d]=n,[p,_,g]=n.map(Z=>t[e.get(Z.key)]),x=i[e.get(u.joint.parent)];if(!x)return;let b=o.clone().applyMatrix4(x),S=c.clone().applyMatrix4(g),T=S.clone().sub(b),E=T.length(),A=o.distanceTo(a),P=a.distanceTo(c);if(Math.min(E,A,P)<1e-5||E>A+P+1e-7||E<Math.abs(A-P)-1e-7)return;T.normalize();let I=(E*E+A*A-P*P)/(2*E),R=Math.sqrt(Math.max(0,A*A-I*I)),D=b.clone().addScaledVector(T,I),N=a.clone().applyMatrix4(p).sub(D).projectOnPlane(T);if(N.lengthSq()<1e-9&&N.copy(mf(h)[0]).transformDirection(p).cross(T).negate(),N.lengthSq()<1e-9&&N.copy(mf(h)[1]).transformDirection(p).cross(T),N.lengthSq()<1e-9)return;N.normalize();let U=(Z,V,q,te,$)=>{let H=q.clone().sub(V).transformDirection(Z),ae=$.clone().sub(te).normalize();return new Qt().setFromUnitVectors(H,ae).multiply(Qa(Z))},G;for(let Z of[1,-1]){let V=D.clone().addScaledVector(N,R*Z),q=U(p,o,a,b,V),te=U(_,a,c,V,S),$=[pf(u,q,Qa(x)),pf(h,te,q),pf(d,Qa(g),te)];if($.some(ae=>!ae))continue;let H=$.reduce((ae,de,_e)=>ae+de.reduce((xe,be,Se)=>xe+(be-(r[n[_e].key]||Zb)[Se])**2,0),0);(!G||H<G.score)&&(G={result:$,score:H})}return G?.result}function el(n,e,t,i=e.pinned){let r=gf(n,i);if(!r.length)return t;let o={...t.angles},a=new Map(n.map((d,p)=>[d.key,p])),c=Yt(n,e.angles,e.lower),u=Yt(n,o,t.lower),h=d=>{throw Error("\u300C"+n[a.get(d)].name+"\u300D\u3092\u56FA\u5B9A\u3067\u304D\u308B\u7BC4\u56F2\u3092\u8D85\u3048\u307E\u3059\u3002\u52D5\u304D\u3092\u5C0F\u3055\u304F\u3059\u308B\u304B\u3001\u56FA\u5B9A\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002")};for(let d of r){let p=a.get(d);if(_f(c[p],u[p]))continue;let _=Jb(n,d);if(_.length!==3)continue;let g=jb(_,a,c,u,e.angles);g||h(d),_.forEach((x,b)=>{o[x.key]=g[b]}),u=Yt(n,o,t.lower)}for(let d of r){let p=a.get(d);_f(c[p],u[p])||h(d)}return{...t,angles:o,pinned:r}}ze();cf();Xr();var yf=new WeakMap;function O0(n){if(!yf.has(n)){let e=new Vt;e.setAttribute("position",new Sn(n.vertices,3)),e.setIndex(Array.from(n.triangles)),yf.set(n,new kr(e,{targetLeafSize:4}))}return yf.get(n)}function G0({a:n,b:e,c:t},i){let r=e.x-n.x,o=e.y-n.y,a=e.z-n.z,c=t.x-n.x,u=t.y-n.y,h=t.z-n.z,d=o*h-a*u,p=a*c-r*h,_=r*u-o*c,g=-d*n.x-p*n.y-_*n.z,x=1e-10*(Math.abs(d)+Math.abs(p)+Math.abs(_)+1e-7),b=d*i.a.x+p*i.a.y+_*i.a.z+g,S=d*i.b.x+p*i.b.y+_*i.b.z+g,T=d*i.c.x+p*i.c.y+_*i.c.z+g;return b>x&&S>x&&T>x||b<-x&&S<-x&&T<-x}var $b={intersectsTriangles:(n,e)=>!G0(n,e)&&!G0(e,n)&&n.intersectsTriangle(e)},z0=new WeakMap,U0=new WeakMap;function Kb(n,e,t,i,r){let o=z0.get(n);if(r&&o?.has(e))return o.get(e);let a=t.clone().invert().multiply(i),c=U0.get(n),u=c?.get(e);if(u&&a.elements.every((d,p)=>Math.abs(d-u.position[p])<1e-10))return u.hit;let h=O0(n).bvhcast(O0(e),a,$b);return c||(c=new WeakMap,U0.set(n,c)),c.set(e,{position:a.elements,hit:h}),r&&(o||(o=new WeakMap,z0.set(n,o)),o.set(e,h)),h}var k0=n=>n.joint?n.key:n.owner||"main",X0=n=>n.pin&&R0.includes(n.key);function tl(n,e,t=!1,i){let r=[],o=[],a=n.map((c,u)=>new Fe().copy(c.box).applyMatrix4(e[u]));for(let c=0;c<n.length;c++)for(let u=c+1;u<n.length;u++){let h=n[c],d=n[u];if(k0(h)===k0(d)||!a[c].intersectsBox(a[u]))continue;let p=e[c],_=e[u],g=p.equals(_),x=!g&&(X0(h)?h:X0(d)?d:null);if(!(t&&!x)&&Kb(h,d,p,_,g))if(i?.(c,u),x){let b=x===h?d:h;r.push({panel:x.key,mover:b.key,label:x.name+" \xD7 "+b.name})}else o.push(h.name+" \xD7 "+d.name)}return{wear:r,other:o}}var Os=(n,e,t)=>Number.isFinite(n)&&n>=e&&n<=t,Qb=(n,e,t)=>Math.min(t,Math.max(e,n));function eS(n){let{density:e=1.27,shell:t=1.2,fill:i=100,rows:r=[]}=n||{};if(!Os(e,.1,25)||!Os(t,.1,10)||!Os(i,0,100)||!Array.isArray(r)||r.length>256||r.some(o=>!o||typeof o.part!="string"||o.part.length>250||o.grams!=null&&!Os(o.grams,.001,1e6)||o.fill!=null&&!Os(o.fill,0,100)))throw Error("\u5BC6\u5EA6 0.1\u301C25\u3001\u5916\u58C1 0.1\u301C10 mm\u3001\u5145\u586B\u7387 0\u301C100%\u3001\u5B9F\u6E2C 0.001 g \u4EE5\u4E0A\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return{density:e,shell:t,fill:i,rows:r}}function V0({vertices:n,triangles:e}){let t=0;for(let i=0;i<e.length;i+=3){let r=e[i]*3,o=e[i+1]*3,a=e[i+2]*3,c=n[o]-n[r],u=n[o+1]-n[r+1],h=n[o+2]-n[r+2],d=n[a]-n[r],p=n[a+1]-n[r+1],_=n[a+2]-n[r+2];t+=Math.hypot(u*_-h*p,h*d-c*_,c*p-u*d)/2}return t}function H0(n,e){let{density:t,shell:i,fill:r,rows:o}=eS(e),a=new Map(o.map(d=>[d.part,d])),c=new Map,u=0,h=0;for(let d of n){let p=a.get(d.id),_=3*d.volume/d.area,x=1-Qb(1-i/_,0,1)**3*(1-(p?.fill??r)/100),b=p?.grams??d.volume*x*t/1e3;if(!(b>0)||!Number.isFinite(b))throw Error("\u90E8\u54C1\u306E\u4F53\u7A4D\u3068\u91CD\u3055\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");h+=b,p?.grams&&u++,c.set(d.id,b)}return{weights:c,total:h,measured:u}}ze();ze();var W0=(n,e,t)=>(e[0]-n[0])*(t[1]-n[1])-(e[1]-n[1])*(t[0]-n[0]);function tS(n){let e=[...n].sort((i,r)=>i[0]-r[0]||i[1]-r[1]);function t(i){let r=[];for(let o of i){for(;r.length>=2&&W0(r.at(-2),r.at(-1),o)<=1e-9;)r.pop();r.push(o)}return r}return e.length<2?e:[...t(e).slice(0,-1),...t(e.reverse()).slice(0,-1)]}var nl=(n,e)=>new B(n[e*3],n[e*3+1],n[e*3+2]);function Y0({vertices:n,triangles:e}){let t=nl(n,0),i=new B,r=0,o=1/0;for(let d=0;d<n.length;d+=3)o=Math.min(o,n[d+2]);for(let d=0;d<e.length;d+=3){let p=nl(n,e[d]).sub(t),_=nl(n,e[d+1]).sub(t),g=nl(n,e[d+2]).sub(t),x=p.dot(_.clone().cross(g))/6;r+=x,i.addScaledVector(p.add(_).add(g),x/4)}if(Math.abs(r)<1e-9)throw Error("\u4F53\u7A4D\u3092\u6C42\u3081\u3089\u308C\u307E\u305B\u3093\u3002");i.divideScalar(r).add(t);let a=[];for(let d=0;d<n.length;d+=3)n[d+2]-o<.025&&a.push([n[d],n[d+1],o]);let c=tS(a),u=1/0,h=null;if(c.length>=3)for(let d=0;d<c.length;d++){let p=c[d],_=c[(d+1)%c.length],g=W0(p,_,[i.x,i.y])/Math.hypot(_[0]-p[0],_[1]-p[1]);g<u&&(u=g,h=[p,_])}return{center:i.toArray(),volume:Math.abs(r),z:o,hull:c,margin:Number.isFinite(u)?u:null,edge:h}}var Z0=([n,e],[t,i],[r,o])=>(t-n)*(o-e)-(i-e)*(r-n);function nS(n){let e=n.slice().sort((r,o)=>r[0]-o[0]||r[1]-o[1]),t=e.filter((r,o)=>!o||Math.hypot(r[0]-e[o-1][0],r[1]-e[o-1][1])>1e-6);if(t.length<3)return t;let i=r=>{let o=[];for(let a of r){for(;o.length>1&&Z0(o.at(-2),o.at(-1),a)<=1e-8;)o.pop();o.push(a)}return o.pop(),o};return[...i(t),...i(t.reverse())]}function q0(n,{up:e="+Z",density:t=1.24,weights:i=new Map,load:r=0,at:o}={}){if(!n.length||!/^[-+][XYZ]$/.test(e)||!Number.isFinite(t)||t<=0||!Number.isFinite(r)||r<0||r>0&&(!Array.isArray(o)||o.length!==3||!o.every(Number.isFinite)))throw Error("\u5BFE\u8C61\u306E\u90E8\u54C1\u3001\u91CD\u3055\u3001\u8377\u91CD\u70B9\u306E\u4F4D\u7F6E\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let a="XYZ".indexOf(e[1]),c=(a+1)%3,u=(a+2)%3,h=e[0]==="-"?-1:1,d=[0,0,0],p=[],_=1/0,g=0;for(let U of n){let G=U.vertices,Z=i.get(U.id)??U.volume*t/1e3;if(!U.center?.every(Number.isFinite)||!(Z>0)||!Number.isFinite(Z))throw Error("\u90E8\u54C1\u3054\u3068\u306E\u91CD\u3055\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");g+=Z;for(let V=0;V<3;V++)d[V]+=U.center[V]*Z;p.push({id:U.id,mass:Z});for(let V=a;V<G.length;V+=3)_=Math.min(_,h*G[V])}if(r>0){g+=r;for(let U=0;U<3;U++)d[U]+=o[U]*r}for(let U=0;U<3;U++)d[U]/=g;let x=[],b=[];for(let U of n){let G=U.vertices,Z=x.length;for(let V=0;V<G.length;V+=3)G[V+a]*h<=_+1e-4&&x.push([G[V+c],G[V+u]]);x.length>Z&&b.push(U.id)}let S=nS(x),T=[...d];T[a]=_*h;let E=U=>{let G=[...T];return G[c]=U[0],G[u]=U[1],G},A=d[a]*h-_,P={contacts:b,center:d,projection:T,height:A,total:g,summary:p,polygon:S.map(E),stable:!1};if(S.length<3||A<=0)return{...P,reason:S.length<3?"\u9762\u3067\u652F\u3048\u3089\u308C\u3066\u3044\u307E\u305B\u3093\u3002":"\u91CD\u5FC3\u304C\u5E8A\u4EE5\u4E0B\u3067\u3059\u3002\u8377\u91CD\u70B9\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"};let I=1/0,R;for(let U=0;U<S.length;U++){let G=S[U],Z=S[(U+1)%S.length],V=Z[0]-G[0],q=Z[1]-G[1],te=Math.hypot(V,q),$=Z0(G,Z,[d[c],d[u]])/te;$<I&&(I=$,R=[0,0,0],R[c]=q/te,R[u]=-V/te)}let D=Math.atan2(Math.max(0,I),A)*180/Math.PI,N=R.map((U,G)=>Math.abs(U)<.01?"":(U>0?"+":"\u2212")+"XYZ"[G]).filter(Boolean).join("\u3001");return{...P,margin:I,outward:R,angle:D,direction:N,stable:I>1e-6}}function J0(n,e=()=>null){let t=n.map(c=>{let u=Y0(c);return{id:c.id,name:c.name,area:V0(c),volume:u.volume,origin:new B(...u.center),center:[],vertices:[]}}),i=new B,r,o,a=c=>{let u=1/0;for(let[p,_]of t.entries()){let{vertices:g}=n[p],x=c[p],b=x.elements;i.copy(_.origin).applyMatrix4(x).toArray(_.center),_.vertices.length=0;let S=1/0;for(let T=0;T<g.length;T+=3){let E=b[2]*g[T]+b[6]*g[T+1]+b[10]*g[T+2]+b[14];E<S&&(S=E)}_.floor=S,u=Math.min(u,S)}for(let[p,_]of t.entries()){if(_.floor>u+1e-4)continue;let g=n[p].vertices,x=c[p],b=x.elements;for(let S=0;S<g.length;S+=3)b[2]*g[S]+b[6]*g[S+1]+b[10]*g[S+2]+b[14]<=u+1e-4&&(i.fromArray(g,S).applyMatrix4(x),_.vertices.push(i.x,i.y,i.z))}let h=e();r!==h&&(r=h,o=h?H0(t,h):null);let d=q0(t,o||void 0);return{...d,custom:!!o,measured:o?.measured,floor:u,names:n.filter(p=>d.contacts.includes(p.id)).map(p=>p.name)}};return a.bodies=t,a}var il=[0,0,0];function iS(n,e,t){if(!Array.isArray(e)||e.length<2||e.length>17)throw Error("\u3064\u306A\u3050\u30DD\u30FC\u30BA\u30922\u301C17\u500B\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");let i=e.map(h=>{let d=In(h.angles,n),p=h.lower??0;if(!Number.isFinite(p)||p<0||p>1e4)throw Error("\u8170\u3092\u4E0B\u3052\u308B\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(h.lock&&!t)throw Error("\u8DB3\u88CF\u3092\u56FA\u5B9A\u3067\u304D\u308B\u811A\u304C\u3042\u308A\u307E\u305B\u3093\u3002");return{...h,angles:d,lower:p,pinned:gf(n,h.pinned)}}),r=n.filter(h=>h.joint).map(h=>h.key),o=(h,d)=>Math.max(Math.abs(h.lower-d.lower),...r.flatMap(p=>(h.angles[p]||il).map((_,g)=>Math.abs(_-(d.angles[p]||il)[g])))),a=i.slice(1).map((h,d)=>{let p=i[d],_=p.lock&&h.lock,g=p.pinned.filter(S=>h.pinned.includes(S)&&B0(n,p,h,[S])),x=!!p.lock!=!!h.lock||p.pinned.length!==g.length||h.pinned.length!==g.length;return{a:p,b:h,at:S=>{if(S<=0)return p;if(S>=1)return h;let T=S*S*(3-2*S),E={},A=p.lower+(h.lower-p.lower)*T;for(let I of r)E[I]=(p.angles[I]||il).map((R,D)=>R+((h.angles[I]||il)[D]-R)*T);let P={joint:p.joint,axis:p.axis,pinned:g,..._?t.solve(E,A):{angles:E,lower:A,lock:!1}};return g.length?el(n,p,P,g):P},pins:g,released:x,length:o(p,h)}}),c=a.length;return{segments:a,distance:o,end:c,at:h=>{if(!Number.isFinite(h))throw Error("\u518D\u751F\u4F4D\u7F6E\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let d=Math.max(0,Math.min(c-1,Math.floor(h)));return a[d].at(h-d)}}}function*j0(n,e,t,i,r){let o=iS(n,e,t),a=r?null:J0(n,()=>i),c=r||(d=>{let p=Yt(n,d.angles,d.lower),_=a(p),g=[];return tl(n,p,!1,(x,b)=>{g.length<4&&g.push(n[x].name+" \xD7 "+n[b].name)}),{hits:g,risk:_.stable?_.angle<6?"near":"":"fall",margin:_.margin}}),u=o.at(0),h=[{t:0,...c(u)}];for(let[d,p]of o.segments.entries()){let _=Math.max(20,Math.ceil(p.length*1.5)),g=0;for(let x=1;x<=_;x++){let b=x/_;for(;g<b-1e-12;){let S=b,T=p.at(S);for(;o.distance(u,T)>1.00001;){if(S-g<1e-10)throw Error("\u533A\u9593 "+(d+1)+" \u3067\u56FA\u5B9A\u4F4D\u7F6E\u3092\u4FDD\u3063\u305F\u307E\u307E\u6ED1\u3089\u304B\u306B\u52D5\u304B\u305B\u307E\u305B\u3093\u3002\u9593\u306E\u59FF\u52E2\u3092\u8FFD\u52A0\u3059\u308B\u304B\u56FA\u5B9A\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002");S=(g+S)/2,T=p.at(S)}if(g=S,u=T,h.push({t:d+g,...c(T)}),h.length>9e3)throw Error("\u5909\u5316\u304C\u5927\u304D\u3044\u305F\u3081\u3001\u30DD\u30FC\u30BA\u6570\u3092\u6E1B\u3089\u3057\u3066\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");yield{progress:(d+g)/o.end}}}}return{frames:h}}Xr();function rS(n,e){let t=new Map;return tl(n,Yt(n,e.angles,e.lower),!1,(i,r)=>t.set(i+","+r,n[i].name+" \xD7 "+n[r].name)),t}var rl=[0,0,0];function*$0(n,e,t,i,r=o=>rS(n,o)){let o=In(e.angles,n),a=In(t.angles,n),c=[...new Set([...Object.keys(o),...Object.keys(a)])];function u(S){let T={},E=(e.lower||0)*(1-S)+(t.lower||0)*S;for(let P of c)T[P]=(o[P]||rl).map((I,R)=>I+((a[P]||rl)[R]-I)*S);let A=e.lock&&t.lock?i.solve(T,E):{angles:T,lower:E,lock:!1};return e.pinned?.length?el(n,e,A):A}let h=(S,T)=>Math.max(Math.abs((S.lower||0)-(T.lower||0)),...c.flatMap(E=>(S.angles[E]||rl).map((A,P)=>Math.abs((T.angles[E]||rl)[P]-A)))),d=h(e,t);if(d<1e-8)return{pose:t};let p=r(e),_=S=>{let T=r(S);for(let[E,A]of T)if(!p.has(E))return A;for(let E of p.keys())T.has(E)||p.delete(E)},g=Math.ceil(d),x=0,b=e;for(let S=1;S<=g;S++){let T=S/g;for(;x<T-1e-12;){let E=T,A=E===1?t:u(E);for(;h(b,A)>1.00001&&E-x>1e-10;)E=(x+E)/2,A=u(E);let P=_(A);if(P){for(;h(b,A)>.09999&&E-x>1e-10;){let I=(x+E)/2,R=u(I),D=_(R);D?(E=I,A=R,P=D):(x=I,b=R),yield{progress:x}}return{pose:b,hit:P}}x=E,b=A,yield{progress:x}}}return{pose:t}}var io,Ah,Th;self.onmessage=async({data:n})=>{let{id:e,kind:t}=n;Th=e;try{if(t==="start"){io=n.parts;for(let i of io)i.box=new Fe().setFromArray(i.vertices);Ah=D0(io)}else if(t==="cast"){let{makeFigure:i}=await Promise.resolve().then(()=>(c1(),l1)),r=await i(n.parts,n.pose,n.options,o=>postMessage({stage:o}));postMessage({figure:r},[r.data.buffer])}else if(t==="print"){let i=await L0(n.parts,n.pose,o=>postMessage({stage:o})),r=$a([i]).buffer;postMessage({output:r},[r])}else if(t==="stop"||t==="travel"){let i=performance.now(),r=t==="travel"?j0(io,n.poses,Ah,n.weights):$0(io,n.from,n.to,Ah);for(;Th===e;){let o=r.next();if(o.done){postMessage({id:e,result:o.value});return}performance.now()-i>=45&&(postMessage({id:e,progress:Math.round(o.value.progress*100)}),await new Promise(a=>setTimeout(a,0)),i=performance.now())}}}catch(i){Th===e&&postMessage({id:e,error:i.message||"\u59FF\u52E2\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002"})}};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

three/examples/jsm/libs/fflate.module.js:
  (*!
  fflate - fast JavaScript compression/decompression
  <https://101arrowz.github.io/fflate>
  Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
  version 0.8.2
  *)
*/
