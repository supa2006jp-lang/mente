var xy=Object.create;var xc=Object.defineProperty;var vy=Object.getOwnPropertyDescriptor;var My=Object.getOwnPropertyNames;var by=Object.getPrototypeOf,Sy=Object.prototype.hasOwnProperty;var W=(n,e,t)=>()=>{if(t)throw t[0];try{return n&&(e=n(n=0)),e}catch(i){throw t=[i],i}};var rt=(n,e)=>()=>{try{return e||n((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}},wy=(n,e)=>{for(var t in e)xc(n,t,{get:e[t],enumerable:!0})},Ey=(n,e,t,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of My(e))!Sy.call(n,r)&&r!==t&&xc(n,r,{get:()=>e[r],enumerable:!(i=vy(e,r))||i.enumerable});return n};var Zh=(n,e,t)=>(t=n!=null?xy(by(n)):{},Ey(e||!n||!n.__esModule?xc(t,"default",{value:n,enumerable:!0}):t,n));function Ay(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Ty(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function au(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function zd(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function lt(...n){n=zd(n);let e="THREE."+n.shift();if(ta)ta("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function ot(...n){n=zd(n);let e="THREE."+n.shift();if(ta)ta("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function xr(...n){let e=n.join(" ");e in qh||(qh[e]=!0,lt(...n))}function Cs(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(bt[n&255]+bt[n>>8&255]+bt[n>>16&255]+bt[n>>24&255]+"-"+bt[e&255]+bt[e>>8&255]+"-"+bt[e>>16&15|64]+bt[e>>24&255]+"-"+bt[t&63|128]+bt[t>>8&255]+"-"+bt[t>>16&255]+bt[t>>24&255]+bt[i&255]+bt[i>>8&255]+bt[i>>16&255]+bt[i>>24&255]).toLowerCase()}function Te(n,e,t){return Math.max(e,Math.min(t,n))}function Iy(n,e){return(n%e+e)%e}function vc(n,e,t){return(1-t)*n+t*e}function us(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:case Uint8ClampedArray:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Nt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Fy(){let n={enabled:!0,workingColorSpace:su,spaces:{},convert:function(r,o,a){return this.enabled===!1||o===a||!o||!a||(this.spaces[o].transfer===qo&&(r.r=wn(r.r),r.g=wn(r.g),r.b=wn(r.b)),this.spaces[o].primaries!==this.spaces[a].primaries&&(r.applyMatrix3(this.spaces[o].toXYZ),r.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===qo&&(r.r=vr(r.r),r.g=vr(r.g),r.b=vr(r.b))),r},workingToColorSpace:function(r,o){return this.convert(r,this.workingColorSpace,o)},colorSpaceToWorking:function(r,o){return this.convert(r,o,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Eu?ou:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,o=this.workingColorSpace){return r.fromArray(this.spaces[o].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,o,a){return r.copy(this.spaces[o].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(r,o){return xr("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(r,o)},toWorkingColorSpace:function(r,o){return xr("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(r,o)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[su]:{primaries:e,whitePoint:i,transfer:ou,toXYZ:Jh,fromXYZ:$h,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Kt},outputColorSpaceConfig:{drawingBufferColorSpace:Kt}},[Kt]:{primaries:e,whitePoint:i,transfer:qo,toXYZ:Jh,fromXYZ:$h,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Kt}}}),n}function wn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function vr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}function Sc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?na.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(lt("Texture: Unable to serialize Texture."),{})}function Ac(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}function Nc(n,e,t,i,r){for(let o=0,a=n.length-3;o<=a;o+=3){wi.fromArray(n,o);let c=r.x*Math.abs(wi.x)+r.y*Math.abs(wi.y)+r.z*Math.abs(wi.z),u=e.dot(wi),h=t.dot(wi),d=i.dot(wi);if(Math.max(-Math.max(u,h,d),Math.min(u,h,d))>c)return!1}return!0}function Yy(n,e,t,i,r,o,a,c){let u;if(e.side===Sa?u=i.intersectTriangle(a,o,r,!0,c):u=i.intersectTriangle(r,o,a,e.side===Ar,c),u===null)return null;Do.copy(c),Do.applyMatrix4(n.matrixWorld);let h=t.ray.origin.distanceTo(Do);return h<t.near||h>t.far?null:{distance:h,point:Do.clone(),object:n}}function Bo(n,e,t,i,r,o,a,c,u,h){n.getVertexPosition(c,Fo),n.getVertexPosition(u,Ro),n.getVertexPosition(h,Lo);let d=Yy(n,e,t,i,Fo,Ro,Lo,ld);if(d){let p=new B;Et.getBarycoord(ld,Fo,Ro,Lo,p),r&&(d.uv=Et.getInterpolatedAttribute(r,c,u,h,p,new Oe)),o&&(d.uv1=Et.getInterpolatedAttribute(o,c,u,h,p,new Oe)),a&&(d.normal=Et.getInterpolatedAttribute(a,c,u,h,p,new B),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let m={a:c,b:u,c:h,normal:new B,materialIndex:0};Et.getNormal(Fo,Ro,Lo,m.normal),d.face=m,d.barycoord=p}return d}function zc(n,e){return n-e}function qy(n,e){return n.z-e.z}function jy(n,e){return e.z-n.z}function ex(n,e,t=0){let i=e.itemSize;if(n.isInterleavedBufferAttribute||n.array.constructor!==e.array.constructor){let r=n.count;for(let o=0;o<r;o++)for(let a=0;a<i;a++)e.setComponent(o+t,a,n.getComponent(o,a))}else e.array.set(n.array,t*i);e.needsUpdate=!0}function Pi(n,e){if(n.constructor!==e.constructor){let t=Math.min(n.length,e.length);for(let i=0;i<t;i++)e[i]=n[i]}else{let t=Math.min(n.length,e.length);e.set(new n.constructor(n.buffer,0,t))}}function Uo(n,e,t,i,r,o,a){let c=n.geometry.attributes.position;if(ua.fromBufferAttribute(c,r),fa.fromBufferAttribute(c,o),t.distanceSqToSegment(ua,fa,Xc,hd)>i)return;Xc.applyMatrix4(n.matrixWorld);let h=e.ray.origin.distanceTo(Xc);if(!(h<e.near||h>e.far))return{distance:h,point:hd.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}function _d(n,e,t,i,r,o,a){let c=cu.distanceSqToPoint(n);if(c<t){let u=new B;cu.closestPointToPoint(n,u),u.applyMatrix4(i);let h=r.ray.origin.distanceTo(u);if(h<r.near||h>r.far)return;o.push({distance:h,distanceToRay:Math.sqrt(c),point:u,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}function tx(n,e,t=2){let i=e&&e.length,r=i?e[0]*t:n.length,o=Xd(n,0,r,t,!0),a=[];if(!o||o.next===o.prev)return a;let c,u,h;if(i&&(o=ox(n,e,o,t)),n.length>80*t){c=n[0],u=n[1];let d=c,p=u;for(let m=t;m<r;m+=t){let g=n[m],y=n[m+1];g<c&&(c=g),y<u&&(u=y),g>d&&(d=g),y>p&&(p=y)}h=Math.max(d-c,p-u),h=h!==0?32767/h:0}return ws(o,a,t,c,u,h,0),a}function Xd(n,e,t,i,r){let o;if(r===gx(n,e,t,i)>0)for(let a=e;a<t;a+=i)o=gd(a/i|0,n[a],n[a+1],o);else for(let a=t-i;a>=e;a-=i)o=gd(a/i|0,n[a],n[a+1],o);return o&&Er(o,o.next)&&(As(o),o=o.next),o}function Ri(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Er(t,t.next)||at(t.prev,t,t.next)===0)){if(As(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function ws(n,e,t,i,r,o,a){if(!n)return;!a&&o&&fx(n,i,r,o);let c=n;for(;n.prev!==n.next;){let u=n.prev,h=n.next;if(o?ix(n,i,r,o):nx(n)){e.push(u.i,n.i,h.i),As(n),n=h.next,c=h.next;continue}if(n=h,n===c){a?a===1?(n=rx(Ri(n),e),ws(n,e,t,i,r,o,2)):a===2&&sx(n,e,t,i,r,o):ws(Ri(n),e,t,i,r,o,1);break}}}function nx(n){let e=n.prev,t=n,i=n.next;if(at(e,t,i)>=0)return!1;let r=e.x,o=t.x,a=i.x,c=e.y,u=t.y,h=i.y,d=Math.min(r,o,a),p=Math.min(c,u,h),m=Math.max(r,o,a),g=Math.max(c,u,h),y=i.next;for(;y!==e;){if(y.x>=d&&y.x<=m&&y.y>=p&&y.y<=g&&ys(r,c,o,u,a,h,y.x,y.y)&&at(y.prev,y,y.next)>=0)return!1;y=y.next}return!0}function ix(n,e,t,i){let r=n.prev,o=n,a=n.next;if(at(r,o,a)>=0)return!1;let c=r.x,u=o.x,h=a.x,d=r.y,p=o.y,m=a.y,g=Math.min(c,u,h),y=Math.min(d,p,m),M=Math.max(c,u,h),S=Math.max(d,p,m),T=uu(g,y,e,t,i),E=uu(M,S,e,t,i),A=n.prevZ,P=n.nextZ;for(;A&&A.z>=T&&P&&P.z<=E;){if(A.x>=g&&A.x<=M&&A.y>=y&&A.y<=S&&A!==r&&A!==a&&ys(c,d,u,p,h,m,A.x,A.y)&&at(A.prev,A,A.next)>=0||(A=A.prevZ,P.x>=g&&P.x<=M&&P.y>=y&&P.y<=S&&P!==r&&P!==a&&ys(c,d,u,p,h,m,P.x,P.y)&&at(P.prev,P,P.next)>=0))return!1;P=P.nextZ}for(;A&&A.z>=T;){if(A.x>=g&&A.x<=M&&A.y>=y&&A.y<=S&&A!==r&&A!==a&&ys(c,d,u,p,h,m,A.x,A.y)&&at(A.prev,A,A.next)>=0)return!1;A=A.prevZ}for(;P&&P.z<=E;){if(P.x>=g&&P.x<=M&&P.y>=y&&P.y<=S&&P!==r&&P!==a&&ys(c,d,u,p,h,m,P.x,P.y)&&at(P.prev,P,P.next)>=0)return!1;P=P.nextZ}return!0}function rx(n,e){let t=n;do{let i=t.prev,r=t.next.next;!Er(i,r)&&Hd(i,t,t.next,r)&&Es(i,r)&&Es(r,i)&&(e.push(i.i,t.i,r.i),As(t),As(t.next),t=n=r),t=t.next}while(t!==n);return Ri(t)}function sx(n,e,t,i,r,o){let a=n;do{let c=a.next.next;for(;c!==a.prev;){if(a.i!==c.i&&px(a,c)){let u=Wd(a,c);a=Ri(a,a.next),u=Ri(u,u.next),ws(a,e,t,i,r,o,0),ws(u,e,t,i,r,o,0);return}c=c.next}a=a.next}while(a!==n)}function ox(n,e,t,i){let r=[];for(let o=0,a=e.length;o<a;o++){let c=e[o]*i,u=o<a-1?e[o+1]*i:n.length,h=Xd(n,c,u,i,!1);h===h.next&&(h.steiner=!0),r.push(dx(h))}r.sort(ax);for(let o=0;o<r.length;o++)t=lx(r[o],t);return t}function ax(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),r=(e.next.y-e.y)/(e.next.x-e.x);t=i-r}return t}function lx(n,e){let t=cx(n,e);if(!t)return e;let i=Wd(t,n);return Ri(i,i.next),Ri(t,t.next)}function cx(n,e){let t=e,i=n.x,r=n.y,o=-1/0,a;if(Er(n,t))return t;do{if(Er(n,t.next))return t.next;if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){let p=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(p<=i&&p>o&&(o=p,a=t.x<t.next.x?t:t.next,p===i))return a}t=t.next}while(t!==e);if(!a)return null;let c=a,u=a.x,h=a.y,d=1/0;t=a;do{if(i>=t.x&&t.x>=u&&i!==t.x&&Vd(r<h?i:o,r,u,h,r<h?o:i,r,t.x,t.y)){let p=Math.abs(r-t.y)/(i-t.x);Es(t,n)&&(p<d||p===d&&(t.x>a.x||t.x===a.x&&ux(a,t)))&&(a=t,d=p)}t=t.next}while(t!==c);return a}function ux(n,e){return at(n.prev,n,e.prev)<0&&at(e.next,n,n.next)<0}function fx(n,e,t,i){let r=n;do r.z===0&&(r.z=uu(r.x,r.y,e,t,i)),r.prevZ=r.prev,r.nextZ=r.next,r=r.next;while(r!==n);r.prevZ.nextZ=null,r.prevZ=null,hx(r)}function hx(n){let e,t=1;do{let i=n,r;n=null;let o=null;for(e=0;i;){e++;let a=i,c=0;for(let h=0;h<t&&(c++,a=a.nextZ,!!a);h++);let u=t;for(;c>0||u>0&&a;)c!==0&&(u===0||!a||i.z<=a.z)?(r=i,i=i.nextZ,c--):(r=a,a=a.nextZ,u--),o?o.nextZ=r:n=r,r.prevZ=o,o=r;i=a}o.nextZ=null,t*=2}while(e>1);return n}function uu(n,e,t,i,r){return n=(n-t)*r|0,e=(e-i)*r|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function dx(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Vd(n,e,t,i,r,o,a,c){return(r-a)*(e-c)>=(n-a)*(o-c)&&(n-a)*(i-c)>=(t-a)*(e-c)&&(t-a)*(o-c)>=(r-a)*(i-c)}function ys(n,e,t,i,r,o,a,c){return!(n===a&&e===c)&&Vd(n,e,t,i,r,o,a,c)}function px(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!mx(n,e)&&(Es(n,e)&&Es(e,n)&&_x(n,e)&&(at(n.prev,n,e.prev)||at(n,e.prev,e))||Er(n,e)&&at(n.prev,n,n.next)>0&&at(e.prev,e,e.next)>0)}function at(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Er(n,e){return n.x===e.x&&n.y===e.y}function Hd(n,e,t,i){let r=Wo(at(n,e,t)),o=Wo(at(n,e,i)),a=Wo(at(t,i,n)),c=Wo(at(t,i,e));return!!(r!==o&&a!==c||r===0&&Ho(n,t,e)||o===0&&Ho(n,i,e)||a===0&&Ho(t,n,i)||c===0&&Ho(t,e,i))}function Ho(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Wo(n){return n>0?1:n<0?-1:0}function mx(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Hd(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Es(n,e){return at(n.prev,n,n.next)<0?at(n,e,n.next)>=0&&at(n,n.prev,e)>=0:at(n,e,n.prev)<0||at(n,n.next,e)<0}function _x(n,e){let t=n,i=!1,r=(n.x+e.x)/2,o=(n.y+e.y)/2;do t.y>o!=t.next.y>o&&t.next.y!==t.y&&r<(t.next.x-t.x)*(o-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Wd(n,e){let t=fu(n.i,n.x,n.y),i=fu(e.i,e.x,e.y),r=n.next,o=e.prev;return n.next=e,e.prev=n,t.next=r,r.prev=t,i.next=t,t.prev=i,o.next=i,i.prev=o,i}function gd(n,e,t,i){let r=fu(n,e,t);return i?(r.next=i.next,r.prev=i,i.next.prev=r,i.next=r):(r.prev=r,r.next=r),r}function As(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function fu(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function gx(n,e,t,i){let r=0;for(let o=e,a=t-i;o<t;o+=i)r+=(n[a]-n[o])*(n[o+1]+n[a+1]),a=o;return r}function yd(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function xd(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}function Yd(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let r=n[t][i];if(vd(r))r.isRenderTargetTexture?(lt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone();else if(Array.isArray(r))if(vd(r[0])){let o=[];for(let a=0,c=r.length;a<c;a++)o[a]=r[a].clone();e[t][i]=o}else e[t][i]=r.slice();else e[t][i]=r}}return e}function Ft(n){let e={};for(let t=0;t<n.length;t++){let i=Yd(n[t]);for(let r in i)e[r]=i[r]}return e}function vd(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function _r(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function Vc(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}function Zd(n,e,t,i,r){let o=1-n;return o*o*o*e+3*o*o*n*t+3*o*n*n*i+n*n*n*r}function yx(n,e,t,i,r){let o=1-n;return 3*o*o*(t-e)+6*o*n*(i-t)+3*n*n*(r-i)}function xx(n,e,t,i,r){let o=(n-e)/(r-e);for(let a=0;a<8;a++){let c=Zd(o,e,t,i,r)-n;if(Math.abs(c)<1e-10)break;let u=yx(o,e,t,i,r);if(Math.abs(u)<1e-10)break;o=Math.max(0,Math.min(1,o-c/u))}return o}function Md(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}var Sd,wd,Ar,Sa,wa,Ed,Ad,Td,Pd,Wc,Yc,Zc,Jo,qc,jc,Jc,$c,mu,Cd,Id,_u,gu,yu,xu,vu,Mu,bu,Su,Fd,wu,Rd,Kc,gs,Qc,eu,Ld,Nd,Dd,Bd,$o,Ko,Od,xs,Qo,Zo,tu,nu,iu,ru,Eu,Kt,su,ou,qo,jo,Gd,kd,qn,ea,qh,ta,Py,jn,bt,C2,Cy,Oe,Qt,B,Mc,jh,Ae,bc,Jh,$h,Xt,or,na,Ry,ia,Ly,wc,Ci,br,Me,ar,sn,Ny,Dy,Hn,Mo,zt,Kh,Qh,Jn,ra,By,ed,lr,xn,bo,fs,Oy,Gy,td,nd,id,rd,ky,cr,Ec,pn,Ud,Wn,So,st,St,on,vn,Tc,Mn,ur,fr,sd,Pc,Cc,Ic,Fc,Rc,Lc,Et,Re,bn,an,wo,hr,dr,pr,Yn,Zn,Si,hs,Eo,Ao,wi,ht,To,zy,yt,sa,oa,En,Uy,ds,Dc,Vt,Xy,$t,Bc,mr,Ut,ps,_t,Ht,Oc,Vy,Hy,Bt,Wy,Sr,Sn,Gc,Po,Co,An,aa,od,Ei,Io,ad,Fo,Ro,Lo,kc,No,ld,Do,Ii,Mr,Ai,Zy,Oo,wr,cd,la,lu,Dt,Jy,$y,Ky,Go,Ti,ms,ud,Qy,Uc,wt,ko,vs,ca,ua,fa,fd,_s,zo,Xc,hd,Fi,dd,pd,Ms,bs,ha,md,cu,Xo,Vo,Ss,hu,Ts,$n,da,pa,ma,_a,Wt,Kn,ga,ya,xa,Ps,Qn,va,Ma,qd,ba,Au,vx,Tu,Mx,bx,Sx,wx,Ex,Ax,Tx,du,nt,I2,pu,bd,Yo,gr,yr,Hc,Px,Cx,It,Pu=W(()=>{Sd=1,wd=3,Ar=0,Sa=1,wa=2,Ed=1,Ad=100,Td=204,Pd=205,Wc=0,Yc=1,Zc=2,Jo=3,qc=4,jc=5,Jc=6,$c=7,mu=0,Cd=1,Id=2,_u=1,gu=2,yu=3,xu=4,vu=5,Mu=6,bu=7,Su=300,Fd=301,wu=302,Rd=306,Kc=1e3,gs=1001,Qc=1002,eu=1003,Ld=1006,Nd=1008,Dd=1009,Bd=1014,$o=1015,Ko=1023,Od=1029,xs=2300,Qo=2301,Zo=2302,tu=2303,nu=2400,iu=2401,ru=2402,Eu="",Kt="srgb",su="srgb-linear",ou="linear",qo="srgb",jo=7680,Gd=519,kd=35044,qn=2e3,ea=2001;qh={},ta=null;Py={[Wc]:Yc,[Zc]:Jc,[qc]:$c,[Jo]:jc,[Yc]:Wc,[Jc]:Zc,[$c]:qc,[jc]:Jo},jn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let r=i[e];if(r!==void 0){let o=r.indexOf(t);o!==-1&&r.splice(o,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let r=i.slice(0);for(let o=0,a=r.length;o<a;o++)r[o].call(this,e);e.target=null}}},bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],C2=Math.PI/180,Cy=180/Math.PI;Oe=class n{static{n.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Te(this.x,e.x,t.x),this.y=Te(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Te(this.x,e,t),this.y=Te(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Te(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Te(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),r=Math.sin(t),o=this.x-e.x,a=this.y-e.y;return this.x=o*i-a*r+e.x,this.y=o*r+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Qt=class{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,o,a,c){let u=i[r+0],h=i[r+1],d=i[r+2],p=i[r+3],m=o[a+0],g=o[a+1],y=o[a+2],M=o[a+3];if(p!==M||u!==m||h!==g||d!==y){let S=u*m+h*g+d*y+p*M;S<0&&(m=-m,g=-g,y=-y,M=-M,S=-S);let T=1-c;if(S<.9995){let E=Math.acos(S),A=Math.sin(E);T=Math.sin(T*E)/A,c=Math.sin(c*E)/A,u=u*T+m*c,h=h*T+g*c,d=d*T+y*c,p=p*T+M*c}else{u=u*T+m*c,h=h*T+g*c,d=d*T+y*c,p=p*T+M*c;let E=1/Math.sqrt(u*u+h*h+d*d+p*p);u*=E,h*=E,d*=E,p*=E}}e[t]=u,e[t+1]=h,e[t+2]=d,e[t+3]=p}static multiplyQuaternionsFlat(e,t,i,r,o,a){let c=i[r],u=i[r+1],h=i[r+2],d=i[r+3],p=o[a],m=o[a+1],g=o[a+2],y=o[a+3];return e[t]=c*y+d*p+u*g-h*m,e[t+1]=u*y+d*m+h*p-c*g,e[t+2]=h*y+d*g+c*m-u*p,e[t+3]=d*y-c*p-u*m-h*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,r=e._y,o=e._z,a=e._order,c=Math.cos,u=Math.sin,h=c(i/2),d=c(r/2),p=c(o/2),m=u(i/2),g=u(r/2),y=u(o/2);switch(a){case"XYZ":this._x=m*d*p+h*g*y,this._y=h*g*p-m*d*y,this._z=h*d*y+m*g*p,this._w=h*d*p-m*g*y;break;case"YXZ":this._x=m*d*p+h*g*y,this._y=h*g*p-m*d*y,this._z=h*d*y-m*g*p,this._w=h*d*p+m*g*y;break;case"ZXY":this._x=m*d*p-h*g*y,this._y=h*g*p+m*d*y,this._z=h*d*y+m*g*p,this._w=h*d*p-m*g*y;break;case"ZYX":this._x=m*d*p-h*g*y,this._y=h*g*p+m*d*y,this._z=h*d*y-m*g*p,this._w=h*d*p+m*g*y;break;case"YZX":this._x=m*d*p+h*g*y,this._y=h*g*p+m*d*y,this._z=h*d*y-m*g*p,this._w=h*d*p-m*g*y;break;case"XZY":this._x=m*d*p-h*g*y,this._y=h*g*p-m*d*y,this._z=h*d*y+m*g*p,this._w=h*d*p+m*g*y;break;default:lt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],r=t[4],o=t[8],a=t[1],c=t[5],u=t[9],h=t[2],d=t[6],p=t[10],m=i+c+p;if(m>0){let g=.5/Math.sqrt(m+1);this._w=.25/g,this._x=(d-u)*g,this._y=(o-h)*g,this._z=(a-r)*g}else if(i>c&&i>p){let g=2*Math.sqrt(1+i-c-p);this._w=(d-u)/g,this._x=.25*g,this._y=(r+a)/g,this._z=(o+h)/g}else if(c>p){let g=2*Math.sqrt(1+c-i-p);this._w=(o-h)/g,this._x=(r+a)/g,this._y=.25*g,this._z=(u+d)/g}else{let g=2*Math.sqrt(1+p-i-c);this._w=(a-r)/g,this._x=(o+h)/g,this._y=(u+d)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Te(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,r=e._y,o=e._z,a=e._w,c=t._x,u=t._y,h=t._z,d=t._w;return this._x=i*d+a*c+r*h-o*u,this._y=r*d+a*u+o*c-i*h,this._z=o*d+a*h+i*u-r*c,this._w=a*d-i*c-r*u-o*h,this._onChangeCallback(),this}slerp(e,t){let i=e._x,r=e._y,o=e._z,a=e._w,c=this.dot(e);c<0&&(i=-i,r=-r,o=-o,a=-a,c=-c);let u=1-t;if(c<.9995){let h=Math.acos(c),d=Math.sin(h);u=Math.sin(u*h)/d,t=Math.sin(t*h)/d,this._x=this._x*u+i*t,this._y=this._y*u+r*t,this._z=this._z*u+o*t,this._w=this._w*u+a*t,this._onChangeCallback()}else this._x=this._x*u+i*t,this._y=this._y*u+r*t,this._z=this._z*u+o*t,this._w=this._w*u+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),o=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),o*Math.sin(t),o*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class n{static{n.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(jh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(jh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,r=this.z,o=e.elements;return this.x=o[0]*t+o[3]*i+o[6]*r,this.y=o[1]*t+o[4]*i+o[7]*r,this.z=o[2]*t+o[5]*i+o[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,o=e.elements,a=1/(o[3]*t+o[7]*i+o[11]*r+o[15]);return this.x=(o[0]*t+o[4]*i+o[8]*r+o[12])*a,this.y=(o[1]*t+o[5]*i+o[9]*r+o[13])*a,this.z=(o[2]*t+o[6]*i+o[10]*r+o[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,r=this.z,o=e.x,a=e.y,c=e.z,u=e.w,h=2*(a*r-c*i),d=2*(c*t-o*r),p=2*(o*i-a*t);return this.x=t+u*h+a*p-c*d,this.y=i+u*d+c*h-o*p,this.z=r+u*p+o*d-a*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,r=this.z,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*r,this.y=o[1]*t+o[5]*i+o[9]*r,this.z=o[2]*t+o[6]*i+o[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Te(this.x,e.x,t.x),this.y=Te(this.y,e.y,t.y),this.z=Te(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Te(this.x,e,t),this.y=Te(this.y,e,t),this.z=Te(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Te(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,r=e.y,o=e.z,a=t.x,c=t.y,u=t.z;return this.x=r*u-o*c,this.y=o*a-i*u,this.z=i*c-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Mc.copy(this).projectOnVector(e),this.sub(Mc)}reflect(e){return this.sub(Mc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Te(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Mc=new B,jh=new Qt,Ae=class n{static{n.prototype.isMatrix3=!0}constructor(e,t,i,r,o,a,c,u,h){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,o,a,c,u,h)}set(e,t,i,r,o,a,c,u,h){let d=this.elements;return d[0]=e,d[1]=r,d[2]=c,d[3]=t,d[4]=o,d[5]=u,d[6]=i,d[7]=a,d[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,o=this.elements,a=i[0],c=i[3],u=i[6],h=i[1],d=i[4],p=i[7],m=i[2],g=i[5],y=i[8],M=r[0],S=r[3],T=r[6],E=r[1],A=r[4],P=r[7],C=r[2],F=r[5],N=r[8];return o[0]=a*M+c*E+u*C,o[3]=a*S+c*A+u*F,o[6]=a*T+c*P+u*N,o[1]=h*M+d*E+p*C,o[4]=h*S+d*A+p*F,o[7]=h*T+d*P+p*N,o[2]=m*M+g*E+y*C,o[5]=m*S+g*A+y*F,o[8]=m*T+g*P+y*N,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],r=e[2],o=e[3],a=e[4],c=e[5],u=e[6],h=e[7],d=e[8];return t*a*d-t*c*h-i*o*d+i*c*u+r*o*h-r*a*u}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],o=e[3],a=e[4],c=e[5],u=e[6],h=e[7],d=e[8],p=d*a-c*h,m=c*u-d*o,g=h*o-a*u,y=t*p+i*m+r*g;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/y;return e[0]=p*M,e[1]=(r*h-d*i)*M,e[2]=(c*i-r*a)*M,e[3]=m*M,e[4]=(d*t-r*u)*M,e[5]=(r*o-c*t)*M,e[6]=g*M,e[7]=(i*u-h*t)*M,e[8]=(a*t-i*o)*M,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,o,a,c){let u=Math.cos(o),h=Math.sin(o);return this.set(i*u,i*h,-i*(u*a+h*c)+a+e,-r*h,r*u,-r*(-h*a+u*c)+c+t,0,0,1),this}scale(e,t){return xr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(bc.makeScale(e,t)),this}rotate(e){return xr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(bc.makeRotation(-e)),this}translate(e,t){return xr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(bc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},bc=new Ae,Jh=new Ae().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$h=new Ae().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Xt=Fy();na=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{or===void 0&&(or=au("canvas")),or.width=e.width,or.height=e.height;let r=or.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=or}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=au("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let r=i.getImageData(0,0,e.width,e.height),o=r.data;for(let a=0;a<o.length;a++)o[a]=wn(o[a]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(wn(t[i]/255)*255):t[i]=wn(t[i]);return{data:t,width:e.width,height:e.height}}else return lt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Ry=0,ia=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ry++}),this.uuid=Cs(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let o;if(Array.isArray(r)){o=[];for(let a=0,c=r.length;a<c;a++)r[a].isDataTexture?o.push(Sc(r[a].image)):o.push(Sc(r[a]))}else o=Sc(r);i.url=o}return t||(e.images[this.uuid]=i),i}};Ly=0,wc=new B,Ci=class n extends jn{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=gs,r=gs,o=Ld,a=Nd,c=Ko,u=Dd,h=n.DEFAULT_ANISOTROPY,d=Eu){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ly++}),this.uuid=Cs(),this.name="",this.source=new ia(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=o,this.minFilter=a,this.anisotropy=h,this.format=c,this.internalFormat=null,this.type=u,this.offset=new Oe(0,0),this.repeat=new Oe(1,1),this.center=new Oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ae,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(wc).x}get height(){return this.source.getSize(wc).y}get depth(){return this.source.getSize(wc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){lt(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){lt(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Su)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Kc:e.x=e.x-Math.floor(e.x);break;case gs:e.x=e.x<0?0:1;break;case Qc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Kc:e.y=e.y-Math.floor(e.y);break;case gs:e.y=e.y<0?0:1;break;case Qc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ci.DEFAULT_IMAGE=null;Ci.DEFAULT_MAPPING=Su;Ci.DEFAULT_ANISOTROPY=1;br=class n{static{n.prototype.isVector4=!0}constructor(e=0,t=0,i=0,r=1){this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,o=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*r+a[12]*o,this.y=a[1]*t+a[5]*i+a[9]*r+a[13]*o,this.z=a[2]*t+a[6]*i+a[10]*r+a[14]*o,this.w=a[3]*t+a[7]*i+a[11]*r+a[15]*o,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,o,u=e.elements,h=u[0],d=u[4],p=u[8],m=u[1],g=u[5],y=u[9],M=u[2],S=u[6],T=u[10];if(Math.abs(d-m)<.01&&Math.abs(p-M)<.01&&Math.abs(y-S)<.01){if(Math.abs(d+m)<.1&&Math.abs(p+M)<.1&&Math.abs(y+S)<.1&&Math.abs(h+g+T-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let A=(h+1)/2,P=(g+1)/2,C=(T+1)/2,F=(d+m)/4,N=(p+M)/4,D=(y+S)/4;return A>P&&A>C?A<.01?(i=0,r=.707106781,o=.707106781):(i=Math.sqrt(A),r=F/i,o=N/i):P>C?P<.01?(i=.707106781,r=0,o=.707106781):(r=Math.sqrt(P),i=F/r,o=D/r):C<.01?(i=.707106781,r=.707106781,o=0):(o=Math.sqrt(C),i=N/o,r=D/o),this.set(i,r,o,t),this}let E=Math.sqrt((S-y)*(S-y)+(p-M)*(p-M)+(m-d)*(m-d));return Math.abs(E)<.001&&(E=1),this.x=(S-y)/E,this.y=(p-M)/E,this.z=(m-d)/E,this.w=Math.acos((h+g+T-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Te(this.x,e.x,t.x),this.y=Te(this.y,e.y,t.y),this.z=Te(this.z,e.z,t.z),this.w=Te(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Te(this.x,e,t),this.y=Te(this.y,e,t),this.z=Te(this.z,e,t),this.w=Te(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Te(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Me=class n{static{n.prototype.isMatrix4=!0}constructor(e,t,i,r,o,a,c,u,h,d,p,m,g,y,M,S){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,o,a,c,u,h,d,p,m,g,y,M,S)}set(e,t,i,r,o,a,c,u,h,d,p,m,g,y,M,S){let T=this.elements;return T[0]=e,T[4]=t,T[8]=i,T[12]=r,T[1]=o,T[5]=a,T[9]=c,T[13]=u,T[2]=h,T[6]=d,T[10]=p,T[14]=m,T[3]=g,T[7]=y,T[11]=M,T[15]=S,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,r=1/ar.setFromMatrixColumn(e,0).length(),o=1/ar.setFromMatrixColumn(e,1).length(),a=1/ar.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*o,t[5]=i[5]*o,t[6]=i[6]*o,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,r=e.y,o=e.z,a=Math.cos(i),c=Math.sin(i),u=Math.cos(r),h=Math.sin(r),d=Math.cos(o),p=Math.sin(o);if(e.order==="XYZ"){let m=a*d,g=a*p,y=c*d,M=c*p;t[0]=u*d,t[4]=-u*p,t[8]=h,t[1]=g+y*h,t[5]=m-M*h,t[9]=-c*u,t[2]=M-m*h,t[6]=y+g*h,t[10]=a*u}else if(e.order==="YXZ"){let m=u*d,g=u*p,y=h*d,M=h*p;t[0]=m+M*c,t[4]=y*c-g,t[8]=a*h,t[1]=a*p,t[5]=a*d,t[9]=-c,t[2]=g*c-y,t[6]=M+m*c,t[10]=a*u}else if(e.order==="ZXY"){let m=u*d,g=u*p,y=h*d,M=h*p;t[0]=m-M*c,t[4]=-a*p,t[8]=y+g*c,t[1]=g+y*c,t[5]=a*d,t[9]=M-m*c,t[2]=-a*h,t[6]=c,t[10]=a*u}else if(e.order==="ZYX"){let m=a*d,g=a*p,y=c*d,M=c*p;t[0]=u*d,t[4]=y*h-g,t[8]=m*h+M,t[1]=u*p,t[5]=M*h+m,t[9]=g*h-y,t[2]=-h,t[6]=c*u,t[10]=a*u}else if(e.order==="YZX"){let m=a*u,g=a*h,y=c*u,M=c*h;t[0]=u*d,t[4]=M-m*p,t[8]=y*p+g,t[1]=p,t[5]=a*d,t[9]=-c*d,t[2]=-h*d,t[6]=g*p+y,t[10]=m-M*p}else if(e.order==="XZY"){let m=a*u,g=a*h,y=c*u,M=c*h;t[0]=u*d,t[4]=-p,t[8]=h*d,t[1]=m*p+M,t[5]=a*d,t[9]=g*p-y,t[2]=y*p-g,t[6]=c*d,t[10]=M*p+m}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ny,e,Dy)}lookAt(e,t,i){let r=this.elements;return zt.subVectors(e,t),zt.lengthSq()===0&&(zt.z=1),zt.normalize(),Hn.crossVectors(i,zt),Hn.lengthSq()===0&&(Math.abs(i.z)===1?zt.x+=1e-4:zt.z+=1e-4,zt.normalize(),Hn.crossVectors(i,zt)),Hn.normalize(),Mo.crossVectors(zt,Hn),r[0]=Hn.x,r[4]=Mo.x,r[8]=zt.x,r[1]=Hn.y,r[5]=Mo.y,r[9]=zt.y,r[2]=Hn.z,r[6]=Mo.z,r[10]=zt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,o=this.elements,a=i[0],c=i[4],u=i[8],h=i[12],d=i[1],p=i[5],m=i[9],g=i[13],y=i[2],M=i[6],S=i[10],T=i[14],E=i[3],A=i[7],P=i[11],C=i[15],F=r[0],N=r[4],D=r[8],O=r[12],k=r[1],Y=r[5],V=r[9],q=r[13],te=r[2],$=r[6],H=r[10],ae=r[14],fe=r[3],_e=r[7],xe=r[11],be=r[15];return o[0]=a*F+c*k+u*te+h*fe,o[4]=a*N+c*Y+u*$+h*_e,o[8]=a*D+c*V+u*H+h*xe,o[12]=a*O+c*q+u*ae+h*be,o[1]=d*F+p*k+m*te+g*fe,o[5]=d*N+p*Y+m*$+g*_e,o[9]=d*D+p*V+m*H+g*xe,o[13]=d*O+p*q+m*ae+g*be,o[2]=y*F+M*k+S*te+T*fe,o[6]=y*N+M*Y+S*$+T*_e,o[10]=y*D+M*V+S*H+T*xe,o[14]=y*O+M*q+S*ae+T*be,o[3]=E*F+A*k+P*te+C*fe,o[7]=E*N+A*Y+P*$+C*_e,o[11]=E*D+A*V+P*H+C*xe,o[15]=E*O+A*q+P*ae+C*be,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],r=e[8],o=e[12],a=e[1],c=e[5],u=e[9],h=e[13],d=e[2],p=e[6],m=e[10],g=e[14],y=e[3],M=e[7],S=e[11],T=e[15],E=u*g-h*m,A=c*g-h*p,P=c*m-u*p,C=a*g-h*d,F=a*m-u*d,N=a*p-c*d;return t*(M*E-S*A+T*P)-i*(y*E-S*C+T*F)+r*(y*A-M*C+T*N)-o*(y*P-M*F+S*N)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],r=e[8],o=e[1],a=e[5],c=e[9],u=e[2],h=e[6],d=e[10];return t*(a*d-c*h)-i*(o*d-c*u)+r*(o*h-a*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],o=e[3],a=e[4],c=e[5],u=e[6],h=e[7],d=e[8],p=e[9],m=e[10],g=e[11],y=e[12],M=e[13],S=e[14],T=e[15],E=t*c-i*a,A=t*u-r*a,P=t*h-o*a,C=i*u-r*c,F=i*h-o*c,N=r*h-o*u,D=d*M-p*y,O=d*S-m*y,k=d*T-g*y,Y=p*S-m*M,V=p*T-g*M,q=m*T-g*S,te=E*q-A*V+P*Y+C*k-F*O+N*D;if(te===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let $=1/te;return e[0]=(c*q-u*V+h*Y)*$,e[1]=(r*V-i*q-o*Y)*$,e[2]=(M*N-S*F+T*C)*$,e[3]=(m*F-p*N-g*C)*$,e[4]=(u*k-a*q-h*O)*$,e[5]=(t*q-r*k+o*O)*$,e[6]=(S*P-y*N-T*A)*$,e[7]=(d*N-m*P+g*A)*$,e[8]=(a*V-c*k+h*D)*$,e[9]=(i*k-t*V-o*D)*$,e[10]=(y*F-M*P+T*E)*$,e[11]=(p*P-d*F-g*E)*$,e[12]=(c*O-a*Y-u*D)*$,e[13]=(t*Y-i*O+r*D)*$,e[14]=(M*A-y*C-S*E)*$,e[15]=(d*C-p*A+m*E)*$,this}scale(e){let t=this.elements,i=e.x,r=e.y,o=e.z;return t[0]*=i,t[4]*=r,t[8]*=o,t[1]*=i,t[5]*=r,t[9]*=o,t[2]*=i,t[6]*=r,t[10]*=o,t[3]*=i,t[7]*=r,t[11]*=o,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),r=Math.sin(t),o=1-i,a=e.x,c=e.y,u=e.z,h=o*a,d=o*c;return this.set(h*a+i,h*c-r*u,h*u+r*c,0,h*c+r*u,d*c+i,d*u-r*a,0,h*u-r*c,d*u+r*a,o*u*u+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,o,a){return this.set(1,i,o,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){let r=this.elements,o=t._x,a=t._y,c=t._z,u=t._w,h=o+o,d=a+a,p=c+c,m=o*h,g=o*d,y=o*p,M=a*d,S=a*p,T=c*p,E=u*h,A=u*d,P=u*p,C=i.x,F=i.y,N=i.z;return r[0]=(1-(M+T))*C,r[1]=(g+P)*C,r[2]=(y-A)*C,r[3]=0,r[4]=(g-P)*F,r[5]=(1-(m+T))*F,r[6]=(S+E)*F,r[7]=0,r[8]=(y+A)*N,r[9]=(S-E)*N,r[10]=(1-(m+M))*N,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let o=this.determinantAffine();if(o===0)return i.set(1,1,1),t.identity(),this;let a=ar.set(r[0],r[1],r[2]).length(),c=ar.set(r[4],r[5],r[6]).length(),u=ar.set(r[8],r[9],r[10]).length();o<0&&(a=-a),sn.copy(this);let h=1/a,d=1/c,p=1/u;return sn.elements[0]*=h,sn.elements[1]*=h,sn.elements[2]*=h,sn.elements[4]*=d,sn.elements[5]*=d,sn.elements[6]*=d,sn.elements[8]*=p,sn.elements[9]*=p,sn.elements[10]*=p,t.setFromRotationMatrix(sn),i.x=a,i.y=c,i.z=u,this}makePerspective(e,t,i,r,o,a,c=qn,u=!1){let h=this.elements,d=2*o/(t-e),p=2*o/(i-r),m=(t+e)/(t-e),g=(i+r)/(i-r),y,M;if(u)y=o/(a-o),M=a*o/(a-o);else if(c===qn)y=-(a+o)/(a-o),M=-2*a*o/(a-o);else if(c===ea)y=-a/(a-o),M=-a*o/(a-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+c);return h[0]=d,h[4]=0,h[8]=m,h[12]=0,h[1]=0,h[5]=p,h[9]=g,h[13]=0,h[2]=0,h[6]=0,h[10]=y,h[14]=M,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(e,t,i,r,o,a,c=qn,u=!1){let h=this.elements,d=2/(t-e),p=2/(i-r),m=-(t+e)/(t-e),g=-(i+r)/(i-r),y,M;if(u)y=1/(a-o),M=a/(a-o);else if(c===qn)y=-2/(a-o),M=-(a+o)/(a-o);else if(c===ea)y=-1/(a-o),M=-o/(a-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+c);return h[0]=d,h[4]=0,h[8]=0,h[12]=m,h[1]=0,h[5]=p,h[9]=0,h[13]=g,h[2]=0,h[6]=0,h[10]=y,h[14]=M,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ar=new B,sn=new Me,Ny=new B(0,0,0),Dy=new B(1,1,1),Hn=new B,Mo=new B,zt=new B,Kh=new Me,Qh=new Qt,Jn=class n{constructor(e=0,t=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let r=e.elements,o=r[0],a=r[4],c=r[8],u=r[1],h=r[5],d=r[9],p=r[2],m=r[6],g=r[10];switch(t){case"XYZ":this._y=Math.asin(Te(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,g),this._z=Math.atan2(-a,o)):(this._x=Math.atan2(m,h),this._z=0);break;case"YXZ":this._x=Math.asin(-Te(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(c,g),this._z=Math.atan2(u,h)):(this._y=Math.atan2(-p,o),this._z=0);break;case"ZXY":this._x=Math.asin(Te(m,-1,1)),Math.abs(m)<.9999999?(this._y=Math.atan2(-p,g),this._z=Math.atan2(-a,h)):(this._y=0,this._z=Math.atan2(u,o));break;case"ZYX":this._y=Math.asin(-Te(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(m,g),this._z=Math.atan2(u,o)):(this._x=0,this._z=Math.atan2(-a,h));break;case"YZX":this._z=Math.asin(Te(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(-d,h),this._y=Math.atan2(-p,o)):(this._x=0,this._y=Math.atan2(c,g));break;case"XZY":this._z=Math.asin(-Te(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(m,h),this._y=Math.atan2(c,o)):(this._x=Math.atan2(-d,g),this._y=0);break;default:lt("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Kh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Kh,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Qh.setFromEuler(this),this.setFromQuaternion(Qh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Jn.DEFAULT_ORDER="XYZ";ra=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},By=0,ed=new B,lr=new Qt,xn=new Me,bo=new B,fs=new B,Oy=new B,Gy=new Qt,td=new B(1,0,0),nd=new B(0,1,0),id=new B(0,0,1),rd={type:"added"},ky={type:"removed"},cr={type:"childadded",child:null},Ec={type:"childremoved",child:null},pn=class n extends jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:By++}),this.uuid=Cs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new B,t=new Jn,i=new Qt,r=new B(1,1,1);function o(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(o),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Me},normalMatrix:{value:new Ae}}),this.matrix=new Me,this.matrixWorld=new Me,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ra,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return lr.setFromAxisAngle(e,t),this.quaternion.multiply(lr),this}rotateOnWorldAxis(e,t){return lr.setFromAxisAngle(e,t),this.quaternion.premultiply(lr),this}rotateX(e){return this.rotateOnAxis(td,e)}rotateY(e){return this.rotateOnAxis(nd,e)}rotateZ(e){return this.rotateOnAxis(id,e)}translateOnAxis(e,t){return ed.copy(e).applyQuaternion(this.quaternion),this.position.add(ed.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(td,e)}translateY(e){return this.translateOnAxis(nd,e)}translateZ(e){return this.translateOnAxis(id,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(xn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?bo.copy(e):bo.set(e,t,i);let r=this.parent;this.updateWorldMatrix(!0,!1),fs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xn.lookAt(fs,bo,this.up):xn.lookAt(bo,fs,this.up),this.quaternion.setFromRotationMatrix(xn),r&&(xn.extractRotation(r.matrixWorld),lr.setFromRotationMatrix(xn),this.quaternion.premultiply(lr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(rd),cr.child=e,this.dispatchEvent(cr),cr.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ky),Ec.child=e,this.dispatchEvent(Ec),Ec.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),xn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),xn.multiply(e.parent.matrixWorld)),e.applyMatrix4(xn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(rd),cr.child=e,this.dispatchEvent(cr),cr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fs,e,Oy),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(fs,Gy,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,r=e.z,o=this.matrix.elements;o[12]+=t-o[0]*t-o[4]*i-o[8]*r,o[13]+=i-o[1]*t-o[5]*i-o[9]*r,o[14]+=r-o[2]*t-o[6]*i-o[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let o=this.children;for(let a=0,c=o.length;a<c;a++)o[a].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(c=>({...c,boundingBox:c.boundingBox?c.boundingBox.toJSON():void 0,boundingSphere:c.boundingSphere?c.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(c=>({...c})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function o(c,u){return c[u.uuid]===void 0&&(c[u.uuid]=u.toJSON(e)),u.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=o(e.geometries,this.geometry);let c=this.geometry.parameters;if(c!==void 0&&c.shapes!==void 0){let u=c.shapes;if(Array.isArray(u))for(let h=0,d=u.length;h<d;h++){let p=u[h];o(e.shapes,p)}else o(e.shapes,u)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let c=[];for(let u=0,h=this.material.length;u<h;u++)c.push(o(e.materials,this.material[u]));r.material=c}else r.material=o(e.materials,this.material);if(this.children.length>0){r.children=[];for(let c=0;c<this.children.length;c++)r.children.push(this.children[c].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let c=0;c<this.animations.length;c++){let u=this.animations[c];r.animations.push(o(e.animations,u))}}if(t){let c=a(e.geometries),u=a(e.materials),h=a(e.textures),d=a(e.images),p=a(e.shapes),m=a(e.skeletons),g=a(e.animations),y=a(e.nodes);c.length>0&&(i.geometries=c),u.length>0&&(i.materials=u),h.length>0&&(i.textures=h),d.length>0&&(i.images=d),p.length>0&&(i.shapes=p),m.length>0&&(i.skeletons=m),g.length>0&&(i.animations=g),y.length>0&&(i.nodes=y)}return i.object=r,i;function a(c){let u=[];for(let h in c){let d=c[h];delete d.metadata,u.push(d)}return u}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let r=e.children[i];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};pn.DEFAULT_UP=new B(0,1,0);pn.DEFAULT_MATRIX_AUTO_UPDATE=!0;pn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;Ud={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wn={h:0,s:0,l:0},So={h:0,s:0,l:0};st=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Kt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Xt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,r=Xt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Xt.colorSpaceToWorking(this,r),this}setHSL(e,t,i,r=Xt.workingColorSpace){if(e=Iy(e,1),t=Te(t,0,1),i=Te(i,0,1),t===0)this.r=this.g=this.b=i;else{let o=i<=.5?i*(1+t):i+t-i*t,a=2*i-o;this.r=Ac(a,o,e+1/3),this.g=Ac(a,o,e),this.b=Ac(a,o,e-1/3)}return Xt.colorSpaceToWorking(this,r),this}setStyle(e,t=Kt){function i(o){o!==void 0&&parseFloat(o)<1&&lt("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let o,a=r[1],c=r[2];switch(a){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return i(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,t);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return i(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,t);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(c))return i(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,t);break;default:lt("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let o=r[1],a=o.length;if(a===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(o,16),t);lt("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Kt){let i=Ud[e.toLowerCase()];return i!==void 0?this.setHex(i,t):lt("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=wn(e.r),this.g=wn(e.g),this.b=wn(e.b),this}copyLinearToSRGB(e){return this.r=vr(e.r),this.g=vr(e.g),this.b=vr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Kt){return Xt.workingToColorSpace(St.copy(this),e),Math.round(Te(St.r*255,0,255))*65536+Math.round(Te(St.g*255,0,255))*256+Math.round(Te(St.b*255,0,255))}getHexString(e=Kt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Xt.workingColorSpace){Xt.workingToColorSpace(St.copy(this),t);let i=St.r,r=St.g,o=St.b,a=Math.max(i,r,o),c=Math.min(i,r,o),u,h,d=(c+a)/2;if(c===a)u=0,h=0;else{let p=a-c;switch(h=d<=.5?p/(a+c):p/(2-a-c),a){case i:u=(r-o)/p+(r<o?6:0);break;case r:u=(o-i)/p+2;break;case o:u=(i-r)/p+4;break}u/=6}return e.h=u,e.s=h,e.l=d,e}getRGB(e,t=Xt.workingColorSpace){return Xt.workingToColorSpace(St.copy(this),t),e.r=St.r,e.g=St.g,e.b=St.b,e}getStyle(e=Kt){Xt.workingToColorSpace(St.copy(this),e);let t=St.r,i=St.g,r=St.b;return e!==Kt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Wn),this.setHSL(Wn.h+e,Wn.s+t,Wn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Wn),e.getHSL(So);let i=vc(Wn.h,So.h,t),r=vc(Wn.s,So.s,t),o=vc(Wn.l,So.l,t);return this.setHSL(i,r,o),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,r=this.b,o=e.elements;return this.r=o[0]*t+o[3]*i+o[6]*r,this.g=o[1]*t+o[4]*i+o[7]*r,this.b=o[2]*t+o[5]*i+o[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},St=new st;st.NAMES=Ud;on=new B,vn=new B,Tc=new B,Mn=new B,ur=new B,fr=new B,sd=new B,Pc=new B,Cc=new B,Ic=new B,Fc=new br,Rc=new br,Lc=new br,Et=class n{constructor(e=new B,t=new B,i=new B){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),on.subVectors(e,t),r.cross(on);let o=r.lengthSq();return o>0?r.multiplyScalar(1/Math.sqrt(o)):r.set(0,0,0)}static getBarycoord(e,t,i,r,o){on.subVectors(r,t),vn.subVectors(i,t),Tc.subVectors(e,t);let a=on.dot(on),c=on.dot(vn),u=on.dot(Tc),h=vn.dot(vn),d=vn.dot(Tc),p=a*h-c*c;if(p===0)return o.set(0,0,0),null;let m=1/p,g=(h*u-c*d)*m,y=(a*d-c*u)*m;return o.set(1-g-y,y,g)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,Mn)===null?!1:Mn.x>=0&&Mn.y>=0&&Mn.x+Mn.y<=1}static getInterpolation(e,t,i,r,o,a,c,u){return this.getBarycoord(e,t,i,r,Mn)===null?(u.x=0,u.y=0,"z"in u&&(u.z=0),"w"in u&&(u.w=0),null):(u.setScalar(0),u.addScaledVector(o,Mn.x),u.addScaledVector(a,Mn.y),u.addScaledVector(c,Mn.z),u)}static getInterpolatedAttribute(e,t,i,r,o,a){return Fc.setScalar(0),Rc.setScalar(0),Lc.setScalar(0),Fc.fromBufferAttribute(e,t),Rc.fromBufferAttribute(e,i),Lc.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Fc,o.x),a.addScaledVector(Rc,o.y),a.addScaledVector(Lc,o.z),a}static isFrontFacing(e,t,i,r){return on.subVectors(i,t),vn.subVectors(e,t),on.cross(vn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return on.subVectors(this.c,this.b),vn.subVectors(this.a,this.b),on.cross(vn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,o){return n.getInterpolation(e,this.a,this.b,this.c,t,i,r,o)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,r=this.b,o=this.c,a,c;ur.subVectors(r,i),fr.subVectors(o,i),Pc.subVectors(e,i);let u=ur.dot(Pc),h=fr.dot(Pc);if(u<=0&&h<=0)return t.copy(i);Cc.subVectors(e,r);let d=ur.dot(Cc),p=fr.dot(Cc);if(d>=0&&p<=d)return t.copy(r);let m=u*p-d*h;if(m<=0&&u>=0&&d<=0)return a=u/(u-d),t.copy(i).addScaledVector(ur,a);Ic.subVectors(e,o);let g=ur.dot(Ic),y=fr.dot(Ic);if(y>=0&&g<=y)return t.copy(o);let M=g*h-u*y;if(M<=0&&h>=0&&y<=0)return c=h/(h-y),t.copy(i).addScaledVector(fr,c);let S=d*y-g*p;if(S<=0&&p-d>=0&&g-y>=0)return sd.subVectors(o,r),c=(p-d)/(p-d+(g-y)),t.copy(r).addScaledVector(sd,c);let T=1/(S+M+m);return a=M*T,c=m*T,t.copy(i).addScaledVector(ur,a).addScaledVector(fr,c)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Re=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(an.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(an.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=an.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let o=i.getAttribute("position");if(t===!0&&o!==void 0&&e.isInstancedMesh!==!0)for(let a=0,c=o.count;a<c;a++)e.isMesh===!0?e.getVertexPosition(a,an):an.fromBufferAttribute(o,a),an.applyMatrix4(e.matrixWorld),this.expandByPoint(an);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),wo.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),wo.copy(i.boundingBox)),wo.applyMatrix4(e.matrixWorld),this.union(wo)}let r=e.children;for(let o=0,a=r.length;o<a;o++)this.expandByObject(r[o],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,an),an.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(hs),Eo.subVectors(this.max,hs),hr.subVectors(e.a,hs),dr.subVectors(e.b,hs),pr.subVectors(e.c,hs),Yn.subVectors(dr,hr),Zn.subVectors(pr,dr),Si.subVectors(hr,pr);let t=[0,-Yn.z,Yn.y,0,-Zn.z,Zn.y,0,-Si.z,Si.y,Yn.z,0,-Yn.x,Zn.z,0,-Zn.x,Si.z,0,-Si.x,-Yn.y,Yn.x,0,-Zn.y,Zn.x,0,-Si.y,Si.x,0];return!Nc(t,hr,dr,pr,Eo)||(t=[1,0,0,0,1,0,0,0,1],!Nc(t,hr,dr,pr,Eo))?!1:(Ao.crossVectors(Yn,Zn),t=[Ao.x,Ao.y,Ao.z],Nc(t,hr,dr,pr,Eo))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,an).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(an).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},bn=[new B,new B,new B,new B,new B,new B,new B,new B],an=new B,wo=new Re,hr=new B,dr=new B,pr=new B,Yn=new B,Zn=new B,Si=new B,hs=new B,Eo=new B,Ao=new B,wi=new B;ht=new B,To=new Oe,zy=0,yt=class extends jn{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:zy++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=kd,this.updateRanges=[],this.gpuType=$o,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,o=this.itemSize;r<o;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)To.fromBufferAttribute(this,t),To.applyMatrix3(e),this.setXY(t,To.x,To.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)ht.fromBufferAttribute(this,t),ht.applyMatrix3(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)ht.fromBufferAttribute(this,t),ht.applyMatrix4(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)ht.fromBufferAttribute(this,t),ht.applyNormalMatrix(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)ht.fromBufferAttribute(this,t),ht.transformDirection(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=us(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Nt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=us(t,this.array)),t}setX(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=us(t,this.array)),t}setY(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=us(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=us(t,this.array)),t}setW(e,t){return this.normalized&&(t=Nt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array),r=Nt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,o){return e*=this.itemSize,this.normalized&&(t=Nt(t,this.array),i=Nt(i,this.array),r=Nt(r,this.array),o=Nt(o,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=o,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}},sa=class extends yt{constructor(e,t,i){super(new Uint16Array(e),t,i)}},oa=class extends yt{constructor(e,t,i){super(new Uint32Array(e),t,i)}},En=class extends yt{constructor(e,t,i){super(new Float32Array(e),t,i)}},Uy=new Re,ds=new B,Dc=new B,Vt=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Uy.setFromPoints(e).getCenter(i);let r=0;for(let o=0,a=e.length;o<a;o++)r=Math.max(r,i.distanceToSquared(e[o]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ds.subVectors(e,this.center);let t=ds.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(ds,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Dc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ds.copy(e.center).add(Dc)),this.expandByPoint(ds.copy(e.center).sub(Dc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Xy=0,$t=new Me,Bc=new pn,mr=new B,Ut=new Re,ps=new Re,_t=new B,Ht=class n extends jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Xy++}),this.uuid=Cs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ay(e)?oa:sa)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let o=new Ae().getNormalMatrix(e);i.applyNormalMatrix(o),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return $t.makeRotationFromQuaternion(e),this.applyMatrix4($t),this}rotateX(e){return $t.makeRotationX(e),this.applyMatrix4($t),this}rotateY(e){return $t.makeRotationY(e),this.applyMatrix4($t),this}rotateZ(e){return $t.makeRotationZ(e),this.applyMatrix4($t),this}translate(e,t,i){return $t.makeTranslation(e,t,i),this.applyMatrix4($t),this}scale(e,t,i){return $t.makeScale(e,t,i),this.applyMatrix4($t),this}lookAt(e){return Bc.lookAt(e),Bc.updateMatrix(),this.applyMatrix4(Bc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(mr).negate(),this.translate(mr.x,mr.y,mr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let r=0,o=e.length;r<o;r++){let a=e[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new En(i,3))}else{let i=Math.min(e.length,t.count);for(let r=0;r<i;r++){let o=e[r];t.setXYZ(r,o.x,o.y,o.z||0)}e.length>t.count&&lt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Re);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){let o=t[i];Ut.setFromBufferAttribute(o),this.morphTargetsRelative?(_t.addVectors(this.boundingBox.min,Ut.min),this.boundingBox.expandByPoint(_t),_t.addVectors(this.boundingBox.max,Ut.max),this.boundingBox.expandByPoint(_t)):(this.boundingBox.expandByPoint(Ut.min),this.boundingBox.expandByPoint(Ut.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Vt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){let i=this.boundingSphere.center;if(Ut.setFromBufferAttribute(e),t)for(let o=0,a=t.length;o<a;o++){let c=t[o];ps.setFromBufferAttribute(c),this.morphTargetsRelative?(_t.addVectors(Ut.min,ps.min),Ut.expandByPoint(_t),_t.addVectors(Ut.max,ps.max),Ut.expandByPoint(_t)):(Ut.expandByPoint(ps.min),Ut.expandByPoint(ps.max))}Ut.getCenter(i);let r=0;for(let o=0,a=e.count;o<a;o++)_t.fromBufferAttribute(e,o),r=Math.max(r,i.distanceToSquared(_t));if(t)for(let o=0,a=t.length;o<a;o++){let c=t[o],u=this.morphTargetsRelative;for(let h=0,d=c.count;h<d;h++)_t.fromBufferAttribute(c,h),u&&(mr.fromBufferAttribute(e,h),_t.add(mr)),r=Math.max(r,i.distanceToSquared(_t))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,r=t.normal,o=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new yt(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let c=[],u=[];for(let D=0;D<i.count;D++)c[D]=new B,u[D]=new B;let h=new B,d=new B,p=new B,m=new Oe,g=new Oe,y=new Oe,M=new B,S=new B;function T(D,O,k){h.fromBufferAttribute(i,D),d.fromBufferAttribute(i,O),p.fromBufferAttribute(i,k),m.fromBufferAttribute(o,D),g.fromBufferAttribute(o,O),y.fromBufferAttribute(o,k),d.sub(h),p.sub(h),g.sub(m),y.sub(m);let Y=1/(g.x*y.y-y.x*g.y);isFinite(Y)&&(M.copy(d).multiplyScalar(y.y).addScaledVector(p,-g.y).multiplyScalar(Y),S.copy(p).multiplyScalar(g.x).addScaledVector(d,-y.x).multiplyScalar(Y),c[D].add(M),c[O].add(M),c[k].add(M),u[D].add(S),u[O].add(S),u[k].add(S))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let D=0,O=E.length;D<O;++D){let k=E[D],Y=k.start,V=k.count;for(let q=Y,te=Y+V;q<te;q+=3)T(e.getX(q+0),e.getX(q+1),e.getX(q+2))}let A=new B,P=new B,C=new B,F=new B;function N(D){C.fromBufferAttribute(r,D),F.copy(C);let O=c[D];A.copy(O),A.sub(C.multiplyScalar(C.dot(O))).normalize(),P.crossVectors(F,O);let Y=P.dot(u[D])<0?-1:1;a.setXYZW(D,A.x,A.y,A.z,Y)}for(let D=0,O=E.length;D<O;++D){let k=E[D],Y=k.start,V=k.count;for(let q=Y,te=Y+V;q<te;q+=3)N(e.getX(q+0)),N(e.getX(q+1)),N(e.getX(q+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new yt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let m=0,g=i.count;m<g;m++)i.setXYZ(m,0,0,0);let r=new B,o=new B,a=new B,c=new B,u=new B,h=new B,d=new B,p=new B;if(e)for(let m=0,g=e.count;m<g;m+=3){let y=e.getX(m+0),M=e.getX(m+1),S=e.getX(m+2);r.fromBufferAttribute(t,y),o.fromBufferAttribute(t,M),a.fromBufferAttribute(t,S),d.subVectors(a,o),p.subVectors(r,o),d.cross(p),c.fromBufferAttribute(i,y),u.fromBufferAttribute(i,M),h.fromBufferAttribute(i,S),c.add(d),u.add(d),h.add(d),i.setXYZ(y,c.x,c.y,c.z),i.setXYZ(M,u.x,u.y,u.z),i.setXYZ(S,h.x,h.y,h.z)}else for(let m=0,g=t.count;m<g;m+=3)r.fromBufferAttribute(t,m+0),o.fromBufferAttribute(t,m+1),a.fromBufferAttribute(t,m+2),d.subVectors(a,o),p.subVectors(r,o),d.cross(p),i.setXYZ(m+0,d.x,d.y,d.z),i.setXYZ(m+1,d.x,d.y,d.z),i.setXYZ(m+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)_t.fromBufferAttribute(e,t),_t.normalize(),e.setXYZ(t,_t.x,_t.y,_t.z)}toNonIndexed(){function e(c,u){let h=c.array,d=c.itemSize,p=c.normalized,m=new h.constructor(u.length*d),g=0,y=0;for(let M=0,S=u.length;M<S;M++){c.isInterleavedBufferAttribute?g=u[M]*c.data.stride+c.offset:g=u[M]*d;for(let T=0;T<d;T++)m[y++]=h[g++]}return new yt(m,d,p)}if(this.index===null)return lt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,r=this.attributes;for(let c in r){let u=r[c],h=e(u,i);t.setAttribute(c,h)}let o=this.morphAttributes;for(let c in o){let u=[],h=o[c];for(let d=0,p=h.length;d<p;d++){let m=h[d],g=e(m,i);u.push(g)}t.morphAttributes[c]=u}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let c=0,u=a.length;c<u;c++){let h=a[c];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let u=this.parameters;for(let h in u)u[h]!==void 0&&(e[h]=u[h]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let u in i){let h=i[u];e.data.attributes[u]=h.toJSON(e.data)}let r={},o=!1;for(let u in this.morphAttributes){let h=this.morphAttributes[u],d=[];for(let p=0,m=h.length;p<m;p++){let g=h[p];d.push(g.toJSON(e.data))}d.length>0&&(r[u]=d,o=!0)}o&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let c=this.boundingSphere;return c!==null&&(e.data.boundingSphere=c.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let r=e.attributes;for(let h in r){let d=r[h];this.setAttribute(h,d.clone(t))}let o=e.morphAttributes;for(let h in o){let d=[],p=o[h];for(let m=0,g=p.length;m<g;m++)d.push(p[m].clone(t));this.morphAttributes[h]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let h=0,d=a.length;h<d;h++){let p=a[h];this.addGroup(p.start,p.count,p.materialIndex)}let c=e.boundingBox;c!==null&&(this.boundingBox=c.clone());let u=e.boundingSphere;return u!==null&&(this.boundingSphere=u.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Oc=new B,Vy=new B,Hy=new Ae,Bt=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let r=Oc.subVectors(i,t).cross(Vy.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let r=e.delta(Oc),o=this.normal.dot(r);if(o===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/o;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Hy.getNormalMatrix(e),r=this.coplanarPoint(Oc).applyMatrix4(e),o=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(o),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Wy=0,Sr=class extends jn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Wy++}),this.uuid=Cs(),this.name="",this.type="Material",this.blending=Ed,this.side=Ar,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Td,this.blendDst=Pd,this.blendEquation=Ad,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new st(0,0,0),this.blendAlpha=0,this.depthFunc=Jo,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Gd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=jo,this.stencilZFail=jo,this.stencilZPass=jo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){lt(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){lt(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector2&&i&&i.isVector2||r&&r.isEuler&&i&&i.isEuler||r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(o=>o.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(o){let a=[];for(let c in o){let u=o[c];delete u.metadata,a.push(u)}return a}if(t){let o=r(e.textures),a=r(e.images);o.length>0&&(i.textures=o),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new st().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Bt().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Oe().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Oe().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let r=t.length;i=new Array(r);for(let o=0;o!==r;++o)i[o]=t[o].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Sn=new B,Gc=new B,Po=new B,Co=new B,An=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Sn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Sn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Sn.copy(this.origin).addScaledVector(this.direction,t),Sn.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){Gc.copy(e).add(t).multiplyScalar(.5),Po.copy(t).sub(e).normalize(),Co.copy(this.origin).sub(Gc);let o=e.distanceTo(t)*.5,a=-this.direction.dot(Po),c=Co.dot(this.direction),u=-Co.dot(Po),h=Co.lengthSq(),d=Math.abs(1-a*a),p,m,g,y;if(d>0)if(p=a*u-c,m=a*c-u,y=o*d,p>=0)if(m>=-y)if(m<=y){let M=1/d;p*=M,m*=M,g=p*(p+a*m+2*c)+m*(a*p+m+2*u)+h}else m=o,p=Math.max(0,-(a*m+c)),g=-p*p+m*(m+2*u)+h;else m=-o,p=Math.max(0,-(a*m+c)),g=-p*p+m*(m+2*u)+h;else m<=-y?(p=Math.max(0,-(-a*o+c)),m=p>0?-o:Math.min(Math.max(-o,-u),o),g=-p*p+m*(m+2*u)+h):m<=y?(p=0,m=Math.min(Math.max(-o,-u),o),g=m*(m+2*u)+h):(p=Math.max(0,-(a*o+c)),m=p>0?o:Math.min(Math.max(-o,-u),o),g=-p*p+m*(m+2*u)+h);else m=a>0?-o:o,p=Math.max(0,-(a*m+c)),g=-p*p+m*(m+2*u)+h;return i&&i.copy(this.origin).addScaledVector(this.direction,p),r&&r.copy(Gc).addScaledVector(Po,m),g}intersectSphere(e,t){if(e.radius<0)return null;Sn.subVectors(e.center,this.origin);let i=Sn.dot(this.direction),r=Sn.dot(Sn)-i*i,o=e.radius*e.radius;if(r>o)return null;let a=Math.sqrt(o-r),c=i-a,u=i+a;return u<0?null:c<0?this.at(u,t):this.at(c,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,o,a,c,u,h=1/this.direction.x,d=1/this.direction.y,p=1/this.direction.z,m=this.origin;return h>=0?(i=(e.min.x-m.x)*h,r=(e.max.x-m.x)*h):(i=(e.max.x-m.x)*h,r=(e.min.x-m.x)*h),d>=0?(o=(e.min.y-m.y)*d,a=(e.max.y-m.y)*d):(o=(e.max.y-m.y)*d,a=(e.min.y-m.y)*d),i>a||o>r||((o>i||isNaN(i))&&(i=o),(a<r||isNaN(r))&&(r=a),p>=0?(c=(e.min.z-m.z)*p,u=(e.max.z-m.z)*p):(c=(e.max.z-m.z)*p,u=(e.min.z-m.z)*p),i>u||c>r)||((c>i||i!==i)&&(i=c),(u<r||r!==r)&&(r=u),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,Sn)!==null}intersectTriangle(e,t,i,r,o){let a=this.origin,c=this.direction,u=c.x,h=c.y,d=c.z,p=e.x-a.x,m=e.y-a.y,g=e.z-a.z,y=t.x-a.x,M=t.y-a.y,S=t.z-a.z,T=i.x-a.x,E=i.y-a.y,A=i.z-a.z,P=Math.abs(u),C=Math.abs(h),F=Math.abs(d),N,D,O,k,Y,V,q,te,$,H,ae,fe;if(P>=C&&P>=F?(O=u,V=p,$=y,fe=T,u>=0?(N=h,D=d,k=m,Y=g,q=M,te=S,H=E,ae=A):(N=d,D=h,k=g,Y=m,q=S,te=M,H=A,ae=E)):C>=F?(O=h,V=m,$=M,fe=E,h>=0?(N=d,D=u,k=g,Y=p,q=S,te=y,H=A,ae=T):(N=u,D=d,k=p,Y=g,q=y,te=S,H=T,ae=A)):(O=d,V=g,$=S,fe=A,d>=0?(N=u,D=h,k=p,Y=m,q=y,te=M,H=T,ae=E):(N=h,D=u,k=m,Y=p,q=M,te=y,H=E,ae=T)),O===0)return null;let _e=N/O,xe=D/O,be=1/O,Se=k-_e*V,Fe=Y-xe*V,Ve=q-_e*$,He=te-xe*$,Pt=H-_e*fe,rn=ae-xe*fe,Ct=Pt*He-rn*Ve,Gt=Se*rn-Fe*Pt,Lt=Ve*Fe-He*Se;if(r){if(Ct<0||Gt<0||Lt<0)return null}else if((Ct<0||Gt<0||Lt<0)&&(Ct>0||Gt>0||Lt>0))return null;let mt=Ct+Gt+Lt;if(mt===0)return null;let kt=be*(Ct*V+Gt*$+Lt*fe);return(mt>0?kt<0:kt>0)?null:this.at(kt/mt,o)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},aa=class extends Sr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new st(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Jn,this.combine=mu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},od=new Me,Ei=new An,Io=new Vt,ad=new B,Fo=new B,Ro=new B,Lo=new B,kc=new B,No=new B,ld=new B,Do=new B,Ii=class extends pn{constructor(e=new Ht,t=new aa){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,a=r.length;o<a;o++){let c=r[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=o}}}}getVertexPosition(e,t){let i=this.geometry,r=i.attributes.position,o=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(r,e);let c=this.morphTargetInfluences;if(o&&c){No.set(0,0,0);for(let u=0,h=o.length;u<h;u++){let d=c[u],p=o[u];d!==0&&(kc.fromBufferAttribute(p,e),a?No.addScaledVector(kc,d):No.addScaledVector(kc.sub(t),d))}t.add(No)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.material,o=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Io.copy(i.boundingSphere),Io.applyMatrix4(o),Ei.copy(e.ray).recast(e.near),!(Io.containsPoint(Ei.origin)===!1&&(Ei.intersectSphere(Io,ad)===null||Ei.origin.distanceToSquared(ad)>(e.far-e.near)**2))&&(od.copy(o).invert(),Ei.copy(e.ray).applyMatrix4(od),!(i.boundingBox!==null&&Ei.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Ei)))}_computeIntersections(e,t,i){let r,o=this.geometry,a=this.material,c=o.index,u=o.attributes.position,h=o.attributes.uv,d=o.attributes.uv1,p=o.attributes.normal,m=o.groups,g=o.drawRange;if(c!==null)if(Array.isArray(a))for(let y=0,M=m.length;y<M;y++){let S=m[y],T=a[S.materialIndex],E=Math.max(S.start,g.start),A=Math.min(c.count,Math.min(S.start+S.count,g.start+g.count));for(let P=E,C=A;P<C;P+=3){let F=c.getX(P),N=c.getX(P+1),D=c.getX(P+2);r=Bo(this,T,e,i,h,d,p,F,N,D),r&&(r.faceIndex=Math.floor(P/3),r.face.materialIndex=S.materialIndex,t.push(r))}}else{let y=Math.max(0,g.start),M=Math.min(c.count,g.start+g.count);for(let S=y,T=M;S<T;S+=3){let E=c.getX(S),A=c.getX(S+1),P=c.getX(S+2);r=Bo(this,a,e,i,h,d,p,E,A,P),r&&(r.faceIndex=Math.floor(S/3),t.push(r))}}else if(u!==void 0)if(Array.isArray(a))for(let y=0,M=m.length;y<M;y++){let S=m[y],T=a[S.materialIndex],E=Math.max(S.start,g.start),A=Math.min(u.count,Math.min(S.start+S.count,g.start+g.count));for(let P=E,C=A;P<C;P+=3){let F=P,N=P+1,D=P+2;r=Bo(this,T,e,i,h,d,p,F,N,D),r&&(r.faceIndex=Math.floor(P/3),r.face.materialIndex=S.materialIndex,t.push(r))}}else{let y=Math.max(0,g.start),M=Math.min(u.count,g.start+g.count);for(let S=y,T=M;S<T;S+=3){let E=S,A=S+1,P=S+2;r=Bo(this,a,e,i,h,d,p,E,A,P),r&&(r.faceIndex=Math.floor(S/3),t.push(r))}}}};Mr=class extends Ci{constructor(e=null,t=1,i=1,r,o,a,c,u,h=eu,d=eu,p,m){super(null,a,c,u,h,d,r,o,p,m),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ai=new Vt,Zy=new Oe(.5,.5),Oo=new B,wr=class{constructor(e=new Bt,t=new Bt,i=new Bt,r=new Bt,o=new Bt,a=new Bt){this.planes=[e,t,i,r,o,a]}set(e,t,i,r,o,a){let c=this.planes;return c[0].copy(e),c[1].copy(t),c[2].copy(i),c[3].copy(r),c[4].copy(o),c[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=qn,i=!1){let r=this.planes,o=e.elements,a=o[0],c=o[1],u=o[2],h=o[3],d=o[4],p=o[5],m=o[6],g=o[7],y=o[8],M=o[9],S=o[10],T=o[11],E=o[12],A=o[13],P=o[14],C=o[15];if(r[0].setComponents(h-a,g-d,T-y,C-E).normalize(),r[1].setComponents(h+a,g+d,T+y,C+E).normalize(),r[2].setComponents(h+c,g+p,T+M,C+A).normalize(),r[3].setComponents(h-c,g-p,T-M,C-A).normalize(),i)r[4].setComponents(u,m,S,P).normalize(),r[5].setComponents(h-u,g-m,T-S,C-P).normalize();else if(r[4].setComponents(h-u,g-m,T-S,C-P).normalize(),t===qn)r[5].setComponents(h+u,g+m,T+S,C+P).normalize();else if(t===ea)r[5].setComponents(u,m,S,P).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ai.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ai.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ai)}intersectsSprite(e){Ai.center.set(0,0,0);let t=Zy.distanceTo(e.center);return Ai.radius=.7071067811865476+t,Ai.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ai)}intersectsSphere(e){let t=this.planes,i=e.center,r=-e.radius;for(let o=0;o<6;o++)if(t[o].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let r=t[i];if(Oo.x=r.normal.x>0?e.max.x:e.min.x,Oo.y=r.normal.y>0?e.max.y:e.min.y,Oo.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Oo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},cd=new Me,la=class n{constructor(){this.coordinateSystem=qn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let r=0;r<t.length;r++){let o=t[r];cd.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse),i[r]===void 0&&(i[r]=new wr),i[r].setFromProjectionMatrix(cd,o.coordinateSystem,o.reversedDepth)}return this._count=t.length,this}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new wr),t[r].copy(i[r]);return this._count=e._count,this}clone(){return new n().copy(this)}};lu=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t,i,r){let o=this.pool,a=this.list;this.index>=o.length&&o.push({start:-1,count:-1,z:-1,index:-1});let c=o[this.index];a.push(c),this.index++,c.start=e,c.count=t,c.z=i,c.index=r}reset(){this.list.length=0,this.index=0}},Dt=new Me,Jy=new st(1,1,1),$y=new wr,Ky=new la,Go=new Re,Ti=new Vt,ms=new B,ud=new B,Qy=new B,Uc=new lu,wt=new Ii,ko=[];vs=class extends Ii{constructor(e,t,i=t*2,r){super(new Ht,r),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=e,this._maxVertexCount=t,this._maxIndexCount=i,this._multiDrawCounts=new Int32Array(e),this._multiDrawStarts=new Int32Array(e),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._matricesTexture=null,this._indirectTexture=null,this._colorsTexture=null,this._initMatricesTexture(),this._initIndirectTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_initMatricesTexture(){let e=Math.sqrt(this._maxInstanceCount*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4),i=new Mr(t,e,e,Ko,$o);this._matricesTexture=i}_initIndirectTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Uint32Array(e*e),i=new Mr(t,e,e,Od,Bd);this._indirectTexture=i}_initColorsTexture(){let e=Math.sqrt(this._maxInstanceCount);e=Math.ceil(e);let t=new Float32Array(e*e*4).fill(1),i=new Mr(t,e,e,Ko,$o);i.colorSpace=Xt.workingColorSpace,this._colorsTexture=i}_initializeGeometry(e){let t=this.geometry,i=this._maxVertexCount,r=this._maxIndexCount;if(this._geometryInitialized===!1){for(let o in e.attributes){let a=e.getAttribute(o),{array:c,itemSize:u,normalized:h}=a,d=new c.constructor(i*u),p=new yt(d,u,h);t.setAttribute(o,p)}if(e.getIndex()!==null){let o=i>65535?new Uint32Array(r):new Uint16Array(r);t.setIndex(new yt(o,1))}this._geometryInitialized=!0}}_validateGeometry(e){let t=this.geometry;if(!!e.getIndex()!=!!t.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let i in t.attributes){if(!e.hasAttribute(i))throw new Error(`THREE.BatchedMesh: Added geometry missing "${i}". All geometries must have consistent attributes.`);let r=e.getAttribute(i),o=t.getAttribute(i);if(r.itemSize!==o.itemSize||r.normalized!==o.normalized)throw new Error("THREE.BatchedMesh: All attributes must have a consistent itemSize and normalized value.")}}validateInstanceId(e){let t=this._instanceInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${e}. Instance is either out of range or has been deleted.`)}validateGeometryId(e){let t=this._geometryInfo;if(e<0||e>=t.length||t[e].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${e}. Geometry is either out of range or has been deleted.`)}setCustomSort(e){return this.customSort=e,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Re);let e=this.boundingBox,t=this._instanceInfo;e.makeEmpty();for(let i=0,r=t.length;i<r;i++){if(t[i].active===!1)continue;let o=t[i].geometryIndex;this.getMatrixAt(i,Dt),this.getBoundingBoxAt(o,Go).applyMatrix4(Dt),e.union(Go)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Vt);let e=this.boundingSphere,t=this._instanceInfo;e.makeEmpty();for(let i=0,r=t.length;i<r;i++){if(t[i].active===!1)continue;let o=t[i].geometryIndex;this.getMatrixAt(i,Dt),this.getBoundingSphereAt(o,Ti).applyMatrix4(Dt),e.union(Ti)}}addInstance(e){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let i={visible:!0,active:!0,geometryIndex:e},r=null;this._availableInstanceIds.length>0?(this._availableInstanceIds.sort(zc),r=this._availableInstanceIds.shift(),this._instanceInfo[r]=i):(r=this._instanceInfo.length,this._instanceInfo.push(i));let o=this._matricesTexture;Dt.identity().toArray(o.image.data,r*16),o.needsUpdate=!0;let a=this._colorsTexture;return a&&(Jy.toArray(a.image.data,r*4),a.needsUpdate=!0),this._visibilityChanged=!0,r}addGeometry(e,t=-1,i=-1){this._initializeGeometry(e),this._validateGeometry(e);let r={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},o=this._geometryInfo;r.vertexStart=this._nextVertexStart,r.reservedVertexCount=t===-1?e.getAttribute("position").count:t;let a=e.getIndex();if(a!==null&&(r.indexStart=this._nextIndexStart,r.reservedIndexCount=i===-1?a.count:i),r.indexStart!==-1&&r.indexStart+r.reservedIndexCount>this._maxIndexCount||r.vertexStart+r.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let u;return this._availableGeometryIds.length>0?(this._availableGeometryIds.sort(zc),u=this._availableGeometryIds.shift(),o[u]=r):(u=this._geometryCount,this._geometryCount++,o.push(r)),this.setGeometryAt(u,e),this._nextIndexStart=r.indexStart+r.reservedIndexCount,this._nextVertexStart=r.vertexStart+r.reservedVertexCount,u}setGeometryAt(e,t){if(e>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(t);let i=this.geometry,r=i.getIndex()!==null,o=i.getIndex(),a=t.getIndex(),c=this._geometryInfo[e];if(r&&a.count>c.reservedIndexCount||t.attributes.position.count>c.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let u=c.vertexStart,h=c.reservedVertexCount;c.vertexCount=t.getAttribute("position").count;for(let d in i.attributes){let p=t.getAttribute(d),m=i.getAttribute(d);ex(p,m,u);let g=p.itemSize;for(let y=p.count,M=h;y<M;y++){let S=u+y;for(let T=0;T<g;T++)m.setComponent(S,T,0)}m.needsUpdate=!0,m.addUpdateRange(u*g,h*g)}if(r){let d=c.indexStart,p=c.reservedIndexCount;c.indexCount=t.getIndex().count;for(let m=0;m<a.count;m++)o.setX(d+m,u+a.getX(m));for(let m=a.count,g=p;m<g;m++)o.setX(d+m,u);o.needsUpdate=!0,o.addUpdateRange(d,c.reservedIndexCount)}return c.start=r?c.indexStart:c.vertexStart,c.count=r?c.indexCount:c.vertexCount,c.boundingBox=null,t.boundingBox!==null&&(c.boundingBox=t.boundingBox.clone()),c.boundingSphere=null,t.boundingSphere!==null&&(c.boundingSphere=t.boundingSphere.clone()),this._visibilityChanged=!0,e}deleteGeometry(e){let t=this._geometryInfo;if(e>=t.length||t[e].active===!1)return this;let i=this._instanceInfo;for(let r=0,o=i.length;r<o;r++)i[r].active&&i[r].geometryIndex===e&&this.deleteInstance(r);return t[e].active=!1,this._availableGeometryIds.push(e),this._visibilityChanged=!0,this}deleteInstance(e){return this.validateInstanceId(e),this._instanceInfo[e].active=!1,this._availableInstanceIds.push(e),this._visibilityChanged=!0,this}optimize(){let e=0,t=0,i=this._geometryInfo,r=i.map((a,c)=>c).sort((a,c)=>i[a].vertexStart-i[c].vertexStart),o=this.geometry;for(let a=0,c=i.length;a<c;a++){let u=r[a],h=i[u];if(h.active!==!1){if(o.index!==null){if(h.indexStart!==t){let{indexStart:d,vertexStart:p,reservedIndexCount:m}=h,g=o.index,y=g.array,M=e-p;for(let S=d;S<d+m;S++)y[S]=y[S]+M;g.array.copyWithin(t,d,d+m),g.addUpdateRange(t,m),g.needsUpdate=!0,h.indexStart=t}t+=h.reservedIndexCount}if(h.vertexStart!==e){let{vertexStart:d,reservedVertexCount:p}=h,m=o.attributes;for(let g in m){let y=m[g],{array:M,itemSize:S}=y;M.copyWithin(e*S,d*S,(d+p)*S),y.addUpdateRange(e*S,p*S),y.needsUpdate=!0}h.vertexStart=e}e+=h.reservedVertexCount,h.start=o.index?h.indexStart:h.vertexStart}}return this._nextIndexStart=t,this._nextVertexStart=e,this._visibilityChanged=!0,this}getBoundingBoxAt(e,t){if(e>=this._geometryCount)return null;let i=this.geometry,r=this._geometryInfo[e];if(r.boundingBox===null){let o=new Re,a=i.index,c=i.attributes.position;for(let u=r.start,h=r.start+r.count;u<h;u++){let d=u;a&&(d=a.getX(d)),o.expandByPoint(ms.fromBufferAttribute(c,d))}r.boundingBox=o}return t.copy(r.boundingBox),t}getBoundingSphereAt(e,t){if(e>=this._geometryCount)return null;let i=this.geometry,r=this._geometryInfo[e];if(r.boundingSphere===null){let o=new Vt;this.getBoundingBoxAt(e,Go),Go.getCenter(o.center);let a=i.index,c=i.attributes.position,u=0;for(let h=r.start,d=r.start+r.count;h<d;h++){let p=h;a&&(p=a.getX(p)),ms.fromBufferAttribute(c,p),u=Math.max(u,o.center.distanceToSquared(ms))}o.radius=Math.sqrt(u),r.boundingSphere=o}return t.copy(r.boundingSphere),t}setMatrixAt(e,t){this.validateInstanceId(e);let i=this._matricesTexture,r=this._matricesTexture.image.data;return t.toArray(r,e*16),i.needsUpdate=!0,this}getMatrixAt(e,t){return this.validateInstanceId(e),t.fromArray(this._matricesTexture.image.data,e*16)}setColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null&&this._initColorsTexture(),t.toArray(this._colorsTexture.image.data,e*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(e,t){return this.validateInstanceId(e),this._colorsTexture===null?t.isVector4?t.set(1,1,1,1):t.setRGB(1,1,1):t.fromArray(this._colorsTexture.image.data,e*4)}setVisibleAt(e,t){return this.validateInstanceId(e),this._instanceInfo[e].visible===t?this:(this._instanceInfo[e].visible=t,this._visibilityChanged=!0,this)}getVisibleAt(e){return this.validateInstanceId(e),this._instanceInfo[e].visible}setGeometryIdAt(e,t){return this.validateInstanceId(e),this.validateGeometryId(t),this._instanceInfo[e].geometryIndex=t,this._visibilityChanged=!0,this}getGeometryIdAt(e){return this.validateInstanceId(e),this._instanceInfo[e].geometryIndex}getGeometryRangeAt(e,t={}){this.validateGeometryId(e);let i=this._geometryInfo[e];return t.vertexStart=i.vertexStart,t.vertexCount=i.vertexCount,t.reservedVertexCount=i.reservedVertexCount,t.indexStart=i.indexStart,t.indexCount=i.indexCount,t.reservedIndexCount=i.reservedIndexCount,t.start=i.start,t.count=i.count,t}setInstanceCount(e){let t=this._availableInstanceIds,i=this._instanceInfo;for(t.sort(zc);t[t.length-1]===i.length-1;)i.pop(),t.pop();if(e<i.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${e} are being used. Cannot shrink instance count.`);let r=new Int32Array(e),o=new Int32Array(e);Pi(this._multiDrawCounts,r),Pi(this._multiDrawStarts,o),this._multiDrawCounts=r,this._multiDrawStarts=o,this._maxInstanceCount=e;let a=this._indirectTexture,c=this._matricesTexture,u=this._colorsTexture;a.dispose(),this._initIndirectTexture(),Pi(a.image.data,this._indirectTexture.image.data),c.dispose(),this._initMatricesTexture(),Pi(c.image.data,this._matricesTexture.image.data),u&&(u.dispose(),this._initColorsTexture(),Pi(u.image.data,this._colorsTexture.image.data))}setGeometrySize(e,t){let i=[...this._geometryInfo].filter(c=>c.active);if(Math.max(...i.map(c=>c.vertexStart+c.reservedVertexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${t}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...i.map(u=>u.indexStart+u.reservedIndexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${t}. Cannot shrink further.`);let o=this.geometry;o.dispose(),this._maxVertexCount=e,this._maxIndexCount=t,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new Ht,this._initializeGeometry(o));let a=this.geometry;o.index&&Pi(o.index.array,a.index.array);for(let c in o.attributes)Pi(o.attributes[c].array,a.attributes[c].array)}raycast(e,t){let i=this._instanceInfo,r=this._geometryInfo,o=this.matrixWorld,a=this.geometry;wt.material=this.material,wt.geometry.index=a.index,wt.geometry.attributes=a.attributes,wt.geometry.boundingBox===null&&(wt.geometry.boundingBox=new Re),wt.geometry.boundingSphere===null&&(wt.geometry.boundingSphere=new Vt);for(let c=0,u=i.length;c<u;c++){if(!i[c].visible||!i[c].active)continue;let h=i[c].geometryIndex,d=r[h];wt.geometry.setDrawRange(d.start,d.count),this.getMatrixAt(c,wt.matrixWorld).premultiply(o),this.getBoundingBoxAt(h,wt.geometry.boundingBox),this.getBoundingSphereAt(h,wt.geometry.boundingSphere),wt.raycast(e,ko);for(let p=0,m=ko.length;p<m;p++){let g=ko[p];g.object=this,g.batchId=c,t.push(g)}ko.length=0}wt.material=null,wt.geometry.index=null,wt.geometry.attributes={},wt.geometry.setDrawRange(0,1/0)}copy(e){return super.copy(e),this.geometry=e.geometry.clone(),this.perObjectFrustumCulled=e.perObjectFrustumCulled,this.sortObjects=e.sortObjects,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this._geometryInfo=e._geometryInfo.map(t=>({...t,boundingBox:t.boundingBox!==null?t.boundingBox.clone():null,boundingSphere:t.boundingSphere!==null?t.boundingSphere.clone():null})),this._instanceInfo=e._instanceInfo.map(t=>({...t})),this._availableInstanceIds=e._availableInstanceIds.slice(),this._availableGeometryIds=e._availableGeometryIds.slice(),this._nextIndexStart=e._nextIndexStart,this._nextVertexStart=e._nextVertexStart,this._geometryCount=e._geometryCount,this._maxInstanceCount=e._maxInstanceCount,this._maxVertexCount=e._maxVertexCount,this._maxIndexCount=e._maxIndexCount,this._geometryInitialized=e._geometryInitialized,this._multiDrawCounts=e._multiDrawCounts.slice(),this._multiDrawStarts=e._multiDrawStarts.slice(),this._multiDrawBytesPerElement=e._multiDrawBytesPerElement,this._indirectTexture=e._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=e._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),this._colorsTexture!==null&&(this._colorsTexture=e._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()),this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null)}onBeforeRender(e,t,i,r,o){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=r.getIndex(),c=a===null?1:a.array.BYTES_PER_ELEMENT,u=1;o.wireframe&&(u=2,c=r.attributes.position.count>65535?4:2);let h=this._instanceInfo,d=this._multiDrawStarts,p=this._multiDrawCounts,m=this._geometryInfo,g=this.perObjectFrustumCulled,y=this._indirectTexture,M=y.image.data,S=i.isArrayCamera?Ky:$y;g&&(i.isArrayCamera?S.setFromArrayCamera(i):(Dt.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse).multiply(this.matrixWorld),S.setFromProjectionMatrix(Dt,i.coordinateSystem,i.reversedDepth)));let T=0;if(this.sortObjects){Dt.copy(this.matrixWorld).invert(),ms.setFromMatrixPosition(i.matrixWorld).applyMatrix4(Dt),ud.set(0,0,-1).transformDirection(i.matrixWorld).transformDirection(Dt);for(let P=0,C=h.length;P<C;P++)if(h[P].visible&&h[P].active){let F=h[P].geometryIndex;this.getMatrixAt(P,Dt),this.getBoundingSphereAt(F,Ti).applyMatrix4(Dt);let N=!1;if(g&&(N=!S.intersectsSphere(Ti)),!N){let D=m[F],O=Qy.subVectors(Ti.center,ms).dot(ud);Uc.push(D.start,D.count,O,P)}}let E=Uc.list,A=this.customSort;A===null?E.sort(o.transparent?jy:qy):A.call(this,E,i);for(let P=0,C=E.length;P<C;P++){let F=E[P];d[T]=F.start*c*u,p[T]=F.count*u,M[T]=F.index,T++}Uc.reset()}else for(let E=0,A=h.length;E<A;E++)if(h[E].visible&&h[E].active){let P=h[E].geometryIndex,C=!1;if(g&&(this.getMatrixAt(E,Dt),this.getBoundingSphereAt(P,Ti).applyMatrix4(Dt),C=!S.intersectsSphere(Ti)),!C){let F=m[P];d[T]=F.start*c*u,p[T]=F.count*u,M[T]=E,T++}}y.needsUpdate=!0,this._multiDrawCount=T,this._multiDrawBytesPerElement=c,this._visibilityChanged=!1}onBeforeShadow(e,t,i,r,o,a){this.onBeforeRender(e,null,r,o,a)}},ca=class extends Sr{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new st(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},ua=new B,fa=new B,fd=new Me,_s=new An,zo=new Vt,Xc=new B,hd=new B,Fi=class extends pn{constructor(e=new Ht,t=new ca){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let r=1,o=t.count;r<o;r++)ua.fromBufferAttribute(t,r-1),fa.fromBufferAttribute(t,r),i[r]=i[r-1],i[r]+=ua.distanceTo(fa);e.setAttribute("lineDistance",new En(i,1))}else lt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.matrixWorld,o=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),zo.copy(i.boundingSphere),zo.applyMatrix4(r),zo.radius+=o,e.ray.intersectsSphere(zo)===!1)return;fd.copy(r).invert(),_s.copy(e.ray).applyMatrix4(fd);let c=o/((this.scale.x+this.scale.y+this.scale.z)/3),u=c*c,h=this.isLineSegments?2:1,d=i.index,m=i.attributes.position;if(d!==null){let g=Math.max(0,a.start),y=Math.min(d.count,a.start+a.count);for(let M=g,S=y-1;M<S;M+=h){let T=d.getX(M),E=d.getX(M+1),A=Uo(this,e,_s,u,T,E,M);A&&t.push(A)}if(this.isLineLoop){let M=d.getX(y-1),S=d.getX(g),T=Uo(this,e,_s,u,M,S,y-1);T&&t.push(T)}}else{let g=Math.max(0,a.start),y=Math.min(m.count,a.start+a.count);for(let M=g,S=y-1;M<S;M+=h){let T=Uo(this,e,_s,u,M,M+1,M);T&&t.push(T)}if(this.isLineLoop){let M=Uo(this,e,_s,u,y-1,g,y-1);M&&t.push(M)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,a=r.length;o<a;o++){let c=r[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=o}}}}};dd=new B,pd=new B,Ms=class extends Fi{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let r=0,o=t.count;r<o;r+=2)dd.fromBufferAttribute(t,r),pd.fromBufferAttribute(t,r+1),i[r]=r===0?0:i[r-1],i[r+1]=i[r]+dd.distanceTo(pd);e.setAttribute("lineDistance",new En(i,1))}else lt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},bs=class extends Fi{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},ha=class extends Sr{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new st(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},md=new Me,cu=new An,Xo=new Vt,Vo=new B,Ss=class extends pn{constructor(e=new Ht,t=new ha){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.matrixWorld,o=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Xo.copy(i.boundingSphere),Xo.applyMatrix4(r),Xo.radius+=o,e.ray.intersectsSphere(Xo)===!1)return;md.copy(r).invert(),cu.copy(e.ray).applyMatrix4(md);let c=o/((this.scale.x+this.scale.y+this.scale.z)/3),u=c*c,h=i.index,p=i.attributes.position;if(h!==null){let m=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let y=m,M=g;y<M;y++){let S=h.getX(y);Vo.fromBufferAttribute(p,S),_d(Vo,S,u,r,e,t,this)}}else{let m=Math.max(0,a.start),g=Math.min(p.count,a.start+a.count);for(let y=m,M=g;y<M;y++)Vo.fromBufferAttribute(p,y),_d(Vo,y,u,r,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,a=r.length;o<a;o++){let c=r[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=o}}}}};hu=class{static triangulate(e,t,i=2){return tx(e,t,i)}},Ts=class n{static area(e){let t=e.length,i=0;for(let r=t-1,o=0;o<t;r=o++)i+=e[r].x*e[o].y-e[o].x*e[r].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],r=[],o=[];yd(e),xd(i,e);let a=e.length;t.forEach(yd);for(let u=0;u<t.length;u++)r.push(a),a+=t[u].length,xd(i,t[u]);let c=hu.triangulate(i,r);for(let u=0;u<c.length;u+=3)o.push(c.slice(u,u+3));return o}};$n=class{constructor(e,t,i,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,r=t[i],o=t[i-1];n:{e:{let a;t:{i:if(!(e<r)){for(let c=i+2;;){if(r===void 0){if(e<o)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===c)break;if(o=r,r=t[++i],e<r)break e}a=t.length;break t}if(!(e>=o)){let c=t[1];e<c&&(i=2,o=c);for(let u=i-2;;){if(o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===u)break;if(r=o,o=t[--i-1],e>=o)break e}a=i,i=0;break t}break n}for(;i<a;){let c=i+a>>>1;e<t[c]?a=c:i=c+1}if(r=t[i],o=t[i-1],o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,o,r)}return this.interpolate_(i,o,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,o=e*r;for(let a=0;a!==r;++a)t[a]=i[o+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},da=class extends $n{constructor(e,t,i,r){super(e,t,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:nu,endingEnd:nu}}intervalChanged_(e,t,i){let r=this.parameterPositions,o=e-2,a=e+1,c=r[o],u=r[a];if(c===void 0)switch(this.getSettings_().endingStart){case iu:o=e,c=2*t-i;break;case ru:o=r.length-2,c=t+r[o]-r[o+1];break;default:o=e,c=i}if(u===void 0)switch(this.getSettings_().endingEnd){case iu:a=e,u=2*i-t;break;case ru:a=1,u=i+r[1]-r[0];break;default:a=e-1,u=t}let h=(i-t)*.5,d=this.valueSize;this._weightPrev=h/(t-c),this._weightNext=h/(u-i),this._offsetPrev=o*d,this._offsetNext=a*d}interpolate_(e,t,i,r){let o=this.resultBuffer,a=this.sampleValues,c=this.valueSize,u=e*c,h=u-c,d=this._offsetPrev,p=this._offsetNext,m=this._weightPrev,g=this._weightNext,y=(i-t)/(r-t),M=y*y,S=M*y,T=-m*S+2*m*M-m*y,E=(1+m)*S+(-1.5-2*m)*M+(-.5+m)*y+1,A=(-1-g)*S+(1.5+g)*M+.5*y,P=g*S-g*M;for(let C=0;C!==c;++C)o[C]=T*a[d+C]+E*a[h+C]+A*a[u+C]+P*a[p+C];return o}},pa=class extends $n{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let o=this.resultBuffer,a=this.sampleValues,c=this.valueSize,u=e*c,h=u-c,d=(i-t)/(r-t),p=1-d;for(let m=0;m!==c;++m)o[m]=a[h+m]*p+a[u+m]*d;return o}},ma=class extends $n{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e){return this.copySampleValue_(e-1)}},_a=class extends $n{interpolate_(e,t,i,r){let o=this.resultBuffer,a=this.sampleValues,c=this.valueSize,u=e*c,h=u-c,d=this.inTangents,p=this.outTangents;if(!d||!p){let y=(i-t)/(r-t),M=1-y;for(let S=0;S!==c;++S)o[S]=a[h+S]*M+a[u+S]*y;return o}let m=c*2,g=e-1;for(let y=0;y!==c;++y){let M=a[h+y],S=a[u+y],T=g*m+y*2,E=p[T],A=p[T+1],P=e*m+y*2,C=d[P],F=d[P+1],N=xx(i,t,E,C,r);o[y]=Zd(N,M,A,F,S)}return o}};Wt=class{constructor(e,t,i,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=_r(t,this.TimeBufferType),this.values=_r(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:_r(e.times,Array),values:_r(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(i.interpolation=r),Vc(e.settings)&&(i.settings={inTangents:_r(e.settings.inTangents,Array),outTangents:_r(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new ma(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new pa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new da(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new _a(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case xs:t=this.InterpolantFactoryMethodDiscrete;break;case Qo:t=this.InterpolantFactoryMethodLinear;break;case Zo:t=this.InterpolantFactoryMethodSmooth;break;case tu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return lt("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return xs;case this.InterpolantFactoryMethodLinear:return Qo;case this.InterpolantFactoryMethodSmooth:return Zo;case this.InterpolantFactoryMethodBezier:return tu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]*=e;Vc(this.settings)&&(Md(this.settings.inTangents,e),Md(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,r=i.length,o=0,a=r-1;for(;o!==r&&i[o]<e;)++o;for(;a!==-1&&i[a]>t;)--a;if(++a,o!==0||a!==r){o>=a&&(a=Math.max(a,1),o=a-1);let c=this.getValueSize();this.times=i.slice(o,a),this.values=this.values.slice(o*c,a*c)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ot("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,r=this.values,o=i.length;o===0&&(ot("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let c=0;c!==o;c++){let u=i[c];if(typeof u=="number"&&isNaN(u)){ot("KeyframeTrack: Time is not a valid number.",this,c,u),e=!1;break}if(a!==null&&a>u){ot("KeyframeTrack: Out of order keys.",this,c,u,a),e=!1;break}a=u}if(r!==void 0&&Ty(r))for(let c=0,u=r.length;c!==u;++c){let h=r[c];if(isNaN(h)){ot("KeyframeTrack: Value is not a valid number.",this,c,h),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===Zo,o=e.length-1,a=1;for(let c=1;c<o;++c){let u=!1,h=e[c],d=e[c+1];if(h!==d&&(c!==1||h!==e[0]))if(r)u=!0;else{let p=c*i,m=p-i,g=p+i;for(let y=0;y!==i;++y){let M=t[p+y];if(M!==t[m+y]||M!==t[g+y]){u=!0;break}}}if(u){if(c!==a){e[a]=e[c];let p=c*i,m=a*i;for(let g=0;g!==i;++g)t[m+g]=t[p+g]}++a}}if(o>0){e[a]=e[o];for(let c=o*i,u=a*i,h=0;h!==i;++h)t[u+h]=t[c+h];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,r=new i(this.name,e,t);return r.createInterpolant=this.createInterpolant,Vc(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};Wt.prototype.ValueTypeName="";Wt.prototype.TimeBufferType=Float32Array;Wt.prototype.ValueBufferType=Float32Array;Wt.prototype.DefaultInterpolation=Qo;Kn=class extends Wt{constructor(e,t,i){super(e,t,i)}};Kn.prototype.ValueTypeName="bool";Kn.prototype.ValueBufferType=Array;Kn.prototype.DefaultInterpolation=xs;Kn.prototype.InterpolantFactoryMethodLinear=void 0;Kn.prototype.InterpolantFactoryMethodSmooth=void 0;ga=class extends Wt{constructor(e,t,i,r){super(e,t,i,r)}};ga.prototype.ValueTypeName="color";ya=class extends Wt{constructor(e,t,i,r){super(e,t,i,r)}};ya.prototype.ValueTypeName="number";xa=class extends $n{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let o=this.resultBuffer,a=this.sampleValues,c=this.valueSize,u=(i-t)/(r-t),h=e*c;for(let d=h+c;h!==d;h+=4)Qt.slerpFlat(o,0,a,h-c,a,h,u);return o}},Ps=class extends Wt{constructor(e,t,i,r){super(e,t,i,r)}InterpolantFactoryMethodLinear(e){return new xa(this.times,this.values,this.getValueSize(),e)}};Ps.prototype.ValueTypeName="quaternion";Ps.prototype.InterpolantFactoryMethodSmooth=void 0;Qn=class extends Wt{constructor(e,t,i){super(e,t,i)}};Qn.prototype.ValueTypeName="string";Qn.prototype.ValueBufferType=Array;Qn.prototype.DefaultInterpolation=xs;Qn.prototype.InterpolantFactoryMethodLinear=void 0;Qn.prototype.InterpolantFactoryMethodSmooth=void 0;va=class extends Wt{constructor(e,t,i,r){super(e,t,i,r)}};va.prototype.ValueTypeName="vector";Ma=class{constructor(e,t,i){let r=this,o=!1,a=0,c=0,u,h=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(d){c++,o===!1&&r.onStart!==void 0&&r.onStart(d,a,c),o=!0},this.itemEnd=function(d){a++,r.onProgress!==void 0&&r.onProgress(d,a,c),a===c&&(o=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(d){r.onError!==void 0&&r.onError(d)},this.resolveURL=function(d){return d=d.normalize("NFC"),u?u(d):d},this.setURLModifier=function(d){return u=d,this},this.addHandler=function(d,p){return h.push(d,p),this},this.removeHandler=function(d){let p=h.indexOf(d);return p!==-1&&h.splice(p,2),this},this.getHandler=function(d){for(let p=0,m=h.length;p<m;p+=2){let g=h[p],y=h[p+1];if(g.global&&(g.lastIndex=0),g.test(d))return y}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},qd=new Ma,ba=class{constructor(e){this.manager=e!==void 0?e:qd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(r,o){i.load(e,r,t,o)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ba.DEFAULT_MATERIAL_NAME="__DEFAULT";Au="\\[\\]\\.:\\/",vx=new RegExp("["+Au+"]","g"),Tu="[^"+Au+"]",Mx="[^"+Au.replace("\\.","")+"]",bx=/((?:WC+[\/:])*)/.source.replace("WC",Tu),Sx=/(WCOD+)?/.source.replace("WCOD",Mx),wx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Tu),Ex=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Tu),Ax=new RegExp("^"+bx+Sx+wx+Ex+"$"),Tx=["material","materials","bones","map"],du=class{constructor(e,t,i){let r=i||nt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,o=i.length;r!==o;++r)i[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},nt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(vx,"")}static parseTrackName(e){let t=Ax.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let o=i.nodeName.substring(r+1);Tx.indexOf(o)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=o)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(o){for(let a=0;a<o.length;a++){let c=o[a];if(c.name===t||c.uuid===t)return c;let u=i(c.children);if(u)return u}return null},r=i(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let r=0,o=i.length;r!==o;++r)e[t++]=i[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let r=0,o=i.length;r!==o;++r)i[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,o=i.length;r!==o;++r)i[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,o=i.length;r!==o;++r)i[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,r=t.propertyName,o=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){lt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let h=t.objectIndex;switch(i){case"materials":if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===h){h=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(h!==void 0){if(e[h]===void 0){ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[h]}}let a=e[r];if(a===void 0){let h=t.nodeName;ot("PropertyBinding: Trying to update property for track: "+h+"."+r+" but it wasn't found.",e);return}let c=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?c=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(c=this.Versioning.MatrixWorldNeedsUpdate);let u=this.BindingType.Direct;if(o!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[o]!==void 0&&(o=e.morphTargetDictionary[o])}u=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=o}else a.fromArray!==void 0&&a.toArray!==void 0?(u=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(u=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=r;this.getValue=this.GetterByBindingType[u],this.setValue=this.SetterByBindingTypeAndVersioning[u][c]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};nt.Composite=du;nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};nt.prototype.GetterByBindingType=[nt.prototype._getValue_direct,nt.prototype._getValue_array,nt.prototype._getValue_arrayElement,nt.prototype._getValue_toArray];nt.prototype.SetterByBindingTypeAndVersioning=[[nt.prototype._setValue_direct,nt.prototype._setValue_direct_setNeedsUpdate,nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_array,nt.prototype._setValue_array_setNeedsUpdate,nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_arrayElement,nt.prototype._setValue_arrayElement_setNeedsUpdate,nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_fromArray,nt.prototype._setValue_fromArray_setNeedsUpdate,nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];I2=new Float32Array(1),pu=class n{static{n.prototype.isMatrix2=!0}constructor(e,t,i,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,r){let o=this.elements;return o[0]=e,o[2]=t,o[1]=i,o[3]=r,this}},bd=new B,Yo=new B,gr=new B,yr=new B,Hc=new B,Px=new B,Cx=new B,It=class{constructor(e=new B,t=new B){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){bd.subVectors(e,this.start),Yo.subVectors(this.end,this.start);let i=Yo.dot(Yo);if(i===0)return 0;let o=Yo.dot(bd)/i;return t&&(o=Te(o,0,1)),o}closestPointToPoint(e,t,i){let r=this.closestPointToPointParameter(e,t);return this.delta(i).multiplyScalar(r).add(this.start)}distanceSqToLine3(e,t=Px,i=Cx){let r=10000000000000001e-32,o,a,c=this.start,u=e.start,h=this.end,d=e.end;gr.subVectors(h,c),yr.subVectors(d,u),Hc.subVectors(c,u);let p=gr.dot(gr),m=yr.dot(yr),g=yr.dot(Hc);if(p<=r&&m<=r)return t.copy(c),i.copy(u),t.sub(i),t.dot(t);if(p<=r)o=0,a=g/m,a=Te(a,0,1);else{let y=gr.dot(Hc);if(m<=r)a=0,o=Te(-y/p,0,1);else{let M=gr.dot(yr),S=p*m-M*M;S!==0?o=Te((M*g-y*m)/S,0,1):o=0,a=(M*o+g)/m,a<0?(a=0,o=Te(-y/p,0,1)):a>1&&(a=1,o=Te((M-y)/p,0,1))}}return t.copy(c).addScaledVector(gr,o),i.copy(u).addScaledVector(yr,a),t.distanceToSquared(i)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?lt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186")});var Ix,Fx,Rx,Lx,Nx,Dx,Bx,Ox,Gx,kx,zx,Ux,Xx,Vx,Hx,Wx,Yx,Zx,qx,jx,Jx,$x,Kx,Qx,ev,tv,nv,iv,rv,sv,ov,av,lv,cv,uv,fv,hv,dv,pv,mv,_v,gv,yv,xv,vv,Mv,bv,Sv,wv,Ev,Av,Tv,Pv,Cv,Iv,Fv,Rv,Lv,Nv,Dv,Bv,Ov,Gv,kv,zv,Uv,Xv,Vv,Hv,Wv,Yv,Zv,qv,jv,Jv,$v,Kv,Qv,eM,tM,nM,iM,rM,sM,oM,aM,lM,cM,uM,fM,hM,dM,pM,mM,_M,gM,yM,xM,vM,MM,bM,SM,wM,EM,AM,TM,PM,CM,IM,FM,RM,LM,NM,DM,BM,OM,GM,kM,zM,UM,XM,VM,HM,WM,YM,ZM,qM,jM,JM,$M,KM,QM,eb,tb,nb,ib,rb,sb,ob,ab,lb,cb,Ne,de,jd,ub,PC,CC,IC,FC,RC,LC,NC,DC,BC,fb,OC,Ge=W(()=>{Pu();Pu();Ix=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fx=`#ifdef USE_ALPHAHASH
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
#endif`,Rx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Lx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Nx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Dx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Bx=`#ifdef USE_AOMAP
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
#endif`,Ox=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Gx=`#ifdef USE_BATCHING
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
#endif`,kx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ux=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Xx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Vx=`#ifdef USE_IRIDESCENCE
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
#endif`,Hx=`#ifdef USE_BUMPMAP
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
#endif`,Wx=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Yx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,qx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,jx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Jx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,$x=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Kx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Qx=`#define PI 3.141592653589793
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
} // validated`,ev=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,tv=`vec3 transformedNormal = objectNormal;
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
#endif`,nv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,iv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,rv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,sv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ov="gl_FragColor = linearToOutputTexel( gl_FragColor );",av=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,lv=`#ifdef USE_ENVMAP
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
#endif`,cv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,uv=`#ifdef USE_ENVMAP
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
#endif`,fv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,hv=`#ifdef USE_ENVMAP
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
#endif`,dv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,pv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,mv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,_v=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gv=`#ifdef USE_GRADIENTMAP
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
}`,yv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,vv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Mv=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,bv=`#ifdef USE_ENVMAP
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
#endif`,Sv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,wv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ev=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Av=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Tv=`PhysicalMaterial material;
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
#endif`,Pv=`uniform sampler2D dfgLUT;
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
}`,Cv=`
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
#endif`,Iv=`#if defined( RE_IndirectDiffuse )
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
#endif`,Fv=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Rv=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,Lv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Nv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Bv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ov=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Gv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,kv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,zv=`#if defined( USE_POINTS_UV )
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
#endif`,Uv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Xv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Vv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Hv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Wv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Yv=`#ifdef USE_MORPHTARGETS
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
#endif`,Zv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,jv=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Jv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$v=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Qv=`#ifdef USE_NORMALMAP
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
#endif`,eM=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,tM=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,nM=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iM=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,sM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,oM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,aM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,uM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,fM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,dM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,pM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,mM=`float getShadowMask() {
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
}`,_M=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,gM=`#ifdef USE_SKINNING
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
#endif`,yM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,xM=`#ifdef USE_SKINNING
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
#endif`,vM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,MM=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,bM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,SM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,wM=`#ifdef USE_TRANSMISSION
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
#endif`,EM=`#ifdef USE_TRANSMISSION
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
#endif`,AM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,TM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,PM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,CM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,IM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,FM=`uniform sampler2D t2D;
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
}`,RM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,LM=`#ifdef ENVMAP_TYPE_CUBE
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
}`,NM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,DM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,BM=`#include <common>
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
}`,OM=`#if DEPTH_PACKING == 3200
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
}`,GM=`#define DISTANCE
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
}`,kM=`#define DISTANCE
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
}`,zM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,UM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,XM=`uniform float scale;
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
}`,VM=`uniform vec3 diffuse;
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
}`,HM=`#include <common>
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
}`,WM=`uniform vec3 diffuse;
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
}`,YM=`#define LAMBERT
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
}`,ZM=`#define LAMBERT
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
}`,qM=`#define MATCAP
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
}`,jM=`#define MATCAP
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
}`,JM=`#define NORMAL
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
}`,$M=`#define NORMAL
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
}`,KM=`#define PHONG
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
}`,QM=`#define PHONG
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
}`,eb=`#define STANDARD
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
}`,tb=`#define STANDARD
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
}`,nb=`#define TOON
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
}`,ib=`#define TOON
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
}`,rb=`uniform float size;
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
}`,sb=`uniform vec3 diffuse;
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
}`,ob=`#include <common>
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
}`,ab=`uniform vec3 color;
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
}`,lb=`uniform float rotation;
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
}`,cb=`uniform vec3 diffuse;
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
}`,Ne={alphahash_fragment:Ix,alphahash_pars_fragment:Fx,alphamap_fragment:Rx,alphamap_pars_fragment:Lx,alphatest_fragment:Nx,alphatest_pars_fragment:Dx,aomap_fragment:Bx,aomap_pars_fragment:Ox,batching_pars_vertex:Gx,batching_vertex:kx,begin_vertex:zx,beginnormal_vertex:Ux,bsdfs:Xx,iridescence_fragment:Vx,bumpmap_pars_fragment:Hx,clipping_planes_fragment:Wx,clipping_planes_pars_fragment:Yx,clipping_planes_pars_vertex:Zx,clipping_planes_vertex:qx,color_fragment:jx,color_pars_fragment:Jx,color_pars_vertex:$x,color_vertex:Kx,common:Qx,cube_uv_reflection_fragment:ev,defaultnormal_vertex:tv,displacementmap_pars_vertex:nv,displacementmap_vertex:iv,emissivemap_fragment:rv,emissivemap_pars_fragment:sv,colorspace_fragment:ov,colorspace_pars_fragment:av,envmap_fragment:lv,envmap_common_pars_fragment:cv,envmap_pars_fragment:uv,envmap_pars_vertex:fv,envmap_physical_pars_fragment:bv,envmap_vertex:hv,fog_vertex:dv,fog_pars_vertex:pv,fog_fragment:mv,fog_pars_fragment:_v,gradientmap_pars_fragment:gv,lightmap_pars_fragment:yv,lights_lambert_fragment:xv,lights_lambert_pars_fragment:vv,lights_pars_begin:Mv,lights_toon_fragment:Sv,lights_toon_pars_fragment:wv,lights_phong_fragment:Ev,lights_phong_pars_fragment:Av,lights_physical_fragment:Tv,lights_physical_pars_fragment:Pv,lights_fragment_begin:Cv,lights_fragment_maps:Iv,lights_fragment_end:Fv,lightprobes_pars_fragment:Rv,logdepthbuf_fragment:Lv,logdepthbuf_pars_fragment:Nv,logdepthbuf_pars_vertex:Dv,logdepthbuf_vertex:Bv,map_fragment:Ov,map_pars_fragment:Gv,map_particle_fragment:kv,map_particle_pars_fragment:zv,metalnessmap_fragment:Uv,metalnessmap_pars_fragment:Xv,morphinstance_vertex:Vv,morphcolor_vertex:Hv,morphnormal_vertex:Wv,morphtarget_pars_vertex:Yv,morphtarget_vertex:Zv,normal_fragment_begin:qv,normal_fragment_maps:jv,normal_pars_fragment:Jv,normal_pars_vertex:$v,normal_vertex:Kv,normalmap_pars_fragment:Qv,clearcoat_normal_fragment_begin:eM,clearcoat_normal_fragment_maps:tM,clearcoat_pars_fragment:nM,iridescence_pars_fragment:iM,opaque_fragment:rM,packing:sM,premultiplied_alpha_fragment:oM,project_vertex:aM,dithering_fragment:lM,dithering_pars_fragment:cM,roughnessmap_fragment:uM,roughnessmap_pars_fragment:fM,shadowmap_pars_fragment:hM,shadowmap_pars_vertex:dM,shadowmap_vertex:pM,shadowmask_pars_fragment:mM,skinbase_vertex:_M,skinning_pars_vertex:gM,skinning_vertex:yM,skinnormal_vertex:xM,specularmap_fragment:vM,specularmap_pars_fragment:MM,tonemapping_fragment:bM,tonemapping_pars_fragment:SM,transmission_fragment:wM,transmission_pars_fragment:EM,uv_pars_fragment:AM,uv_pars_vertex:TM,uv_vertex:PM,worldpos_vertex:CM,background_vert:IM,background_frag:FM,backgroundCube_vert:RM,backgroundCube_frag:LM,cube_vert:NM,cube_frag:DM,depth_vert:BM,depth_frag:OM,distance_vert:GM,distance_frag:kM,equirect_vert:zM,equirect_frag:UM,linedashed_vert:XM,linedashed_frag:VM,meshbasic_vert:HM,meshbasic_frag:WM,meshlambert_vert:YM,meshlambert_frag:ZM,meshmatcap_vert:qM,meshmatcap_frag:jM,meshnormal_vert:JM,meshnormal_frag:$M,meshphong_vert:KM,meshphong_frag:QM,meshphysical_vert:eb,meshphysical_frag:tb,meshtoon_vert:nb,meshtoon_frag:ib,points_vert:rb,points_frag:sb,shadow_vert:ob,shadow_frag:ab,sprite_vert:lb,sprite_frag:cb},de={common:{diffuse:{value:new st(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ae},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ae}},envmap:{envMap:{value:null},envMapRotation:{value:new Ae},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ae}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ae}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ae},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ae},normalScale:{value:new Oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ae},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ae}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ae}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ae}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new st(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new B},probesMax:{value:new B},probesResolution:{value:new B}},points:{diffuse:{value:new st(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0},uvTransform:{value:new Ae}},sprite:{diffuse:{value:new st(16777215)},opacity:{value:1},center:{value:new Oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ae},alphaMap:{value:null},alphaMapTransform:{value:new Ae},alphaTest:{value:0}}},jd={basic:{uniforms:Ft([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.fog]),vertexShader:Ne.meshbasic_vert,fragmentShader:Ne.meshbasic_frag},lambert:{uniforms:Ft([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new st(0)},envMapIntensity:{value:1}}]),vertexShader:Ne.meshlambert_vert,fragmentShader:Ne.meshlambert_frag},phong:{uniforms:Ft([de.common,de.specularmap,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.fog,de.lights,{emissive:{value:new st(0)},specular:{value:new st(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ne.meshphong_vert,fragmentShader:Ne.meshphong_frag},standard:{uniforms:Ft([de.common,de.envmap,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.roughnessmap,de.metalnessmap,de.fog,de.lights,{emissive:{value:new st(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag},toon:{uniforms:Ft([de.common,de.aomap,de.lightmap,de.emissivemap,de.bumpmap,de.normalmap,de.displacementmap,de.gradientmap,de.fog,de.lights,{emissive:{value:new st(0)}}]),vertexShader:Ne.meshtoon_vert,fragmentShader:Ne.meshtoon_frag},matcap:{uniforms:Ft([de.common,de.bumpmap,de.normalmap,de.displacementmap,de.fog,{matcap:{value:null}}]),vertexShader:Ne.meshmatcap_vert,fragmentShader:Ne.meshmatcap_frag},points:{uniforms:Ft([de.points,de.fog]),vertexShader:Ne.points_vert,fragmentShader:Ne.points_frag},dashed:{uniforms:Ft([de.common,de.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ne.linedashed_vert,fragmentShader:Ne.linedashed_frag},depth:{uniforms:Ft([de.common,de.displacementmap]),vertexShader:Ne.depth_vert,fragmentShader:Ne.depth_frag},normal:{uniforms:Ft([de.common,de.bumpmap,de.normalmap,de.displacementmap,{opacity:{value:1}}]),vertexShader:Ne.meshnormal_vert,fragmentShader:Ne.meshnormal_frag},sprite:{uniforms:Ft([de.sprite,de.fog]),vertexShader:Ne.sprite_vert,fragmentShader:Ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Ae},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ne.background_vert,fragmentShader:Ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ae}},vertexShader:Ne.backgroundCube_vert,fragmentShader:Ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ne.cube_vert,fragmentShader:Ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ne.equirect_vert,fragmentShader:Ne.equirect_frag},distance:{uniforms:Ft([de.common,de.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ne.distance_vert,fragmentShader:Ne.distance_frag},shadow:{uniforms:Ft([de.lights,de.fog,{color:{value:new st(0)},opacity:{value:1}}]),vertexShader:Ne.shadow_vert,fragmentShader:Ne.shadow_frag}};jd.physical={uniforms:Ft([jd.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ae},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ae},clearcoatNormalScale:{value:new Oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ae},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ae},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ae},sheen:{value:0},sheenColor:{value:new st(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ae},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ae},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ae},transmissionSamplerSize:{value:new Oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ae},attenuationDistance:{value:0},attenuationColor:{value:new st(0)},specularColor:{value:new st(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ae},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ae},anisotropyVector:{value:new Oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ae}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag};ub=new Ae;ub.set(-1,0,0,0,1,0,0,0,1);PC={[_u]:"LINEAR_TONE_MAPPING",[gu]:"REINHARD_TONE_MAPPING",[yu]:"CINEON_TONE_MAPPING",[xu]:"ACES_FILMIC_TONE_MAPPING",[Mu]:"AGX_TONE_MAPPING",[bu]:"NEUTRAL_TONE_MAPPING",[vu]:"CUSTOM_TONE_MAPPING"},CC=new Float32Array(16),IC=new Float32Array(9),FC=new Float32Array(4),RC={[_u]:"Linear",[gu]:"Reinhard",[yu]:"Cineon",[xu]:"ACESFilmic",[Mu]:"AgX",[bu]:"Neutral",[vu]:"Custom"},LC={[Sd]:"SHADOWMAP_TYPE_PCF",[wd]:"SHADOWMAP_TYPE_VSM"},NC={[Fd]:"ENVMAP_TYPE_CUBE",[wu]:"ENVMAP_TYPE_CUBE",[Rd]:"ENVMAP_TYPE_CUBE_UV"},DC={[wu]:"ENVMAP_MODE_REFRACTION"},BC={[mu]:"ENVMAP_BLENDING_MULTIPLY",[Cd]:"ENVMAP_BLENDING_MIX",[Id]:"ENVMAP_BLENDING_ADD"},fb=new Ae;fb.set(-1,0,0,0,1,0,0,0,1);OC=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183])});var Tr,Is,Ea,Aa=W(()=>{Tr=Math.pow(2,-24),Is=Symbol("SKIP_GENERATION"),Ea={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[Is]:!1}});function $e(n,e,t){return t.min.x=e[n],t.min.y=e[n+1],t.min.z=e[n+2],t.max.x=e[n+3],t.max.y=e[n+4],t.max.z=e[n+5],t}function Fs(n){let e=-1,t=-1/0;for(let i=0;i<3;i++){let r=n[i+3]-n[i];r>t&&(t=r,e=i)}return e}function Cu(n,e){e.set(n)}function Iu(n,e,t){let i,r;for(let o=0;o<3;o++){let a=o+3;i=n[o],r=e[o],t[o]=i<r?i:r,i=n[a],r=e[a],t[a]=i>r?i:r}}function Rs(n,e,t){for(let i=0;i<3;i++){let r=e[n+2*i],o=e[n+2*i+1],a=r-o,c=r+o;a<t[i]&&(t[i]=a),c>t[i+3]&&(t[i+3]=c)}}function Pr(n){let e=n[3]-n[0],t=n[4]-n[1],i=n[5]-n[2];return 2*(e*t+t*i+i*e)}var ei=W(()=>{});function Be(n,e){return e[n+15]===65535}function We(n,e){return e[n+6]}function je(n,e){return e[n+14]}function ze(n){return n+8}function Ue(n,e){let t=e[n+6];return n+t*8}function Cr(n,e){return e[n+7]}var Ot=W(()=>{});function Ta(n,e,t,i,r){let o=1/0,a=1/0,c=1/0,u=-1/0,h=-1/0,d=-1/0,p=1/0,m=1/0,g=1/0,y=-1/0,M=-1/0,S=-1/0,T=n.offset||0;for(let E=(e-T)*6,A=(e+t-T)*6;E<A;E+=6){let P=n[E+0],C=n[E+1],F=P-C,N=P+C;F<o&&(o=F),N>u&&(u=N),P<p&&(p=P),P>y&&(y=P);let D=n[E+2],O=n[E+3],k=D-O,Y=D+O;k<a&&(a=k),Y>h&&(h=Y),D<m&&(m=D),D>M&&(M=D);let V=n[E+4],q=n[E+5],te=V-q,$=V+q;te<c&&(c=te),$>d&&(d=$),V<g&&(g=V),V>S&&(S=V)}i[0]=o,i[1]=a,i[2]=c,i[3]=u,i[4]=h,i[5]=d,r[0]=p,r[1]=m,r[2]=g,r[3]=y,r[4]=M,r[5]=S}var Jd=W(()=>{});function Kd(n,e,t,i,r,o){let a=-1,c=0;if(o===0)a=Fs(e),a!==-1&&(c=(e[a]+e[a+3])/2);else if(o===1)a=Fs(n),a!==-1&&(c=_b(t,i,r,a));else if(o===2){let u=Pr(n),h=1.25*r,d=t.offset||0,p=(i-d)*6,m=(i+r-d)*6;for(let g=0;g<3;g++){let y=e[g],T=(e[g+3]-y)/Tn;if(r<Tn/4){let E=[...ti];E.length=r;let A=0;for(let C=p;C<m;C+=6,A++){let F=E[A];F.candidate=t[C+2*g],F.count=0;let{bounds:N,leftCacheBounds:D,rightCacheBounds:O}=F;for(let k=0;k<3;k++)O[k]=1/0,O[k+3]=-1/0,D[k]=1/0,D[k+3]=-1/0,N[k]=1/0,N[k+3]=-1/0;Rs(C,t,N)}E.sort(mb);let P=r;for(let C=0;C<P;C++){let F=E[C];for(;C+1<P&&E[C+1].candidate===F.candidate;)E.splice(C+1,1),P--}for(let C=p;C<m;C+=6){let F=t[C+2*g];for(let N=0;N<P;N++){let D=E[N];F>=D.candidate?Rs(C,t,D.rightCacheBounds):(Rs(C,t,D.leftCacheBounds),D.count++)}}for(let C=0;C<P;C++){let F=E[C],N=F.count,D=r-F.count,O=F.leftCacheBounds,k=F.rightCacheBounds,Y=0;N!==0&&(Y=Pr(O)/u);let V=0;D!==0&&(V=Pr(k)/u);let q=1+1.25*(Y*N+V*D);q<h&&(a=g,h=q,c=F.candidate)}}else{for(let P=0;P<Tn;P++){let C=ti[P];C.count=0,C.candidate=y+T+P*T;let F=C.bounds;for(let N=0;N<3;N++)F[N]=1/0,F[N+3]=-1/0}for(let P=p;P<m;P+=6){let N=~~((t[P+2*g]-y)/T);N>=Tn&&(N=Tn-1);let D=ti[N];D.count++,Rs(P,t,D.bounds)}let E=ti[Tn-1];Cu(E.bounds,E.rightCacheBounds);for(let P=Tn-2;P>=0;P--){let C=ti[P],F=ti[P+1];Iu(C.bounds,F.rightCacheBounds,C.rightCacheBounds)}let A=0;for(let P=0;P<Tn-1;P++){let C=ti[P],F=C.count,N=C.bounds,O=ti[P+1].rightCacheBounds;F!==0&&(A===0?Cu(N,Pa):Iu(N,Pa,Pa)),A+=F;let k=0,Y=0;A!==0&&(k=Pr(Pa)/u);let V=r-A;V!==0&&(Y=Pr(O)/u);let q=1+1.25*(k*A+Y*V);q<h&&(a=g,h=q,c=C.candidate)}}}}else console.warn(`BVH: Invalid build strategy value ${o} used.`);return{axis:a,pos:c}}function _b(n,e,t,i){let r=0,o=n.offset;for(let a=e,c=e+t;a<c;a++)r+=n[(a-o)*6+i*2];return r/t}var Tn,mb,ti,Pa,Qd=W(()=>{ei();Tn=32,mb=(n,e)=>n.candidate-e.candidate,ti=new Array(Tn).fill().map(()=>({count:0,bounds:new Float32Array(6),rightCacheBounds:new Float32Array(6),leftCacheBounds:new Float32Array(6),candidate:0})),Pa=new Float32Array(6)});var Ir,ep=W(()=>{Ir=class{constructor(){this.boundingData=new Float32Array(6)}}});function tp(n,e,t,i,r,o){let a=i,c=i+r-1,u=o.pos,h=o.axis*2,d=t.offset||0;for(;;){for(;a<=c&&t[(a-d)*6+h]<u;)a++;for(;a<=c&&t[(c-d)*6+h]>=u;)c--;if(a<c){for(let p=0;p<e;p++){let m=n[a*e+p];n[a*e+p]=n[c*e+p],n[c*e+p]=m}for(let p=0;p<6;p++){let m=a-d,g=c-d,y=t[m*6+p];t[m*6+p]=t[g*6+p],t[g*6+p]=y}a++,c--}else return a}}var np=W(()=>{});function Ia(n){return"count"in n?1:1+Ia(n.left)+Ia(n.right)}function sp(n,e,t){return ip=new Float32Array(t),Ca=new Uint32Array(t),Fu=new Uint16Array(t),rp=new Uint8Array(t),Ru(n,e)}function Ru(n,e){let t=n/4,i=n/2,r="count"in e,o=e.boundingData;for(let a=0;a<6;a++)ip[t+a]=o[a];if(r)return e.buffer?(rp.set(new Uint8Array(e.buffer),n),n+e.buffer.byteLength):(Ca[t+6]=e.offset,Fu[i+14]=e.count,Fu[i+15]=65535,n+32);{let{left:a,right:c,splitAxis:u}=e,h=n+32,d=Ru(h,a),p=n/32,g=d/32-p;if(g>gb)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");return Ca[t+6]=g,Ca[t+7]=u,Ru(d,c)}}var ip,Ca,Fu,rp,gb,op=W(()=>{gb=Math.pow(2,32)});function yb(n,e,t,i,r,o){let{maxDepth:a,verbose:c,targetLeafSize:u,_strictLeafSize:h=1/0,strategy:d,onProgress:p}=r,m=n.primitiveBuffer,g=n.primitiveBufferStride,y=new Float32Array(6),M=!1,S=new Ir;return Ta(e,t,i,S.boundingData,y),E(S,t,i,y),S;function T(A){p&&p((A-o.offset)/o.count)}function E(A,P,C,F=null,N=0){!M&&N>=a&&(M=!0,c&&console.warn(`BVH: Max depth of ${a} reached when generating BVH. Consider increasing maxDepth.`));let D=C>h;if(C<=u&&!D||N>=a)return T(P+C),A.offset=P,A.count=C,A;let O=Kd(A.boundingData,F,e,P,C,d),k=O.axis===-1?-1:tp(m,g,e,P,C,O);if(O.axis===-1||k===P||k===P+C){if(!D)return T(P+C),A.offset=P,A.count=C,A;O.axis=Math.max(0,Fs(A.boundingData)),k=P+Math.max(1,Math.floor(C/2))}A.splitAxis=O.axis;let Y=new Ir,V=P,q=k-P;A.left=Y,Ta(e,V,q,Y.boundingData,y),E(Y,V,q,y,N+1);let te=new Ir,$=k,H=C-q;return A.right=te,Ta(e,$,H,te.boundingData,y),E(te,$,H,y,N+1),A}}function ap(n,e){let t=e.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=n.getRootRanges(e.range),r=i[0],o=i[i.length-1],a={offset:r.offset,count:o.offset+o.count-r.offset},c=new Float32Array(6*a.count);c.offset=a.offset,n.computePrimitiveBounds(a.offset,a.count,c),n._roots=i.map(u=>{let h=yb(n,c,u.offset,u.count,e,a),d=Ia(h),p=new t(32*d);return sp(0,h,p),p})}var lp=W(()=>{Jd();Qd();ei();ep();np();op()});var ni,Fa=W(()=>{ni=class{constructor(e){this._getNewPrimitive=e,this._primitives=[]}getPrimitive(){let e=this._primitives;return e.length===0?this._getNewPrimitive():e.pop()}releasePrimitive(e){this._primitives.push(e)}}});var Lu,ke,Pn=W(()=>{Lu=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let e=[],t=null;this.setBuffer=i=>{t&&e.push(t),t=i,this.float32Array=new Float32Array(i),this.uint16Array=new Uint16Array(i),this.uint32Array=new Uint32Array(i)},this.clearBuffer=()=>{t=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,e.length!==0&&this.setBuffer(e.pop())}}},ke=new Lu});function cp(n,e,t,i,r,o){ii=Ra.getPrimitive(),Rr=Ra.getPrimitive(),Fr.push(ii,Rr),ke.setBuffer(n._roots[e]);let a=Nu(0,n.geometry,t,i,r,o);ke.clearBuffer(),Ra.releasePrimitive(ii),Ra.releasePrimitive(Rr),Fr.pop(),Fr.pop();let c=Fr.length;return c>0&&(Rr=Fr[c-1],ii=Fr[c-2]),a}function Nu(n,e,t,i,r=null,o=0,a=0){let{float32Array:c,uint16Array:u,uint32Array:h}=ke,d=n*2;if(Be(d,u)){let m=We(n,h),g=je(d,u);return $e(n,c,ii),i(m,g,!1,a,o+n/8,ii)}else{let k=function(V){let{uint16Array:q,uint32Array:te}=ke,$=V*2;for(;!Be($,q);)V=ze(V),$=V*2;return We(V,te)},Y=function(V){let{uint16Array:q,uint32Array:te}=ke,$=V*2;for(;!Be($,q);)V=Ue(V,te),$=V*2;return We(V,te)+je($,q)},m=ze(n),g=Ue(n,h),y=m,M=g,S,T,E,A;if(r&&(E=ii,A=Rr,$e(y,c,E),$e(M,c,A),S=r(E),T=r(A),T<S)){y=g,M=m;let V=S;S=T,T=V,E=A}E||(E=ii,$e(y,c,E));let P=Be(y*2,u),C=t(E,P,S,a+1,o+y/8),F;if(C===2){let V=k(y),te=Y(y)-V;F=i(V,te,!0,a+1,o+y/8,E)}else F=C&&Nu(y,e,t,i,r,o,a+1);if(F)return!0;A=Rr,$e(M,c,A);let N=Be(M*2,u),D=t(A,N,T,a+1,o+M/8),O;if(D===2){let V=k(M),te=Y(M)-V;O=i(V,te,!0,a+1,o+M/8,A)}else O=D&&Nu(M,e,t,i,r,o,a+1);return!!O}}var ii,Rr,Fr,Ra,up=W(()=>{Ge();ei();Fa();Ot();Pn();Fr=[],Ra=new ni(()=>new Re)});function fp(n,e,t,i){if(Gu)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");Gu=!0;let r=n._roots,o=e._roots,a,c=0,u=0,h=new Me().copy(t).invert();for(let d=0,p=r.length;d<p;d++){Ls.setBuffer(r[d]),u=0;let m=ri.getPrimitive();$e(0,Ls.float32Array,m),m.applyMatrix4(h);for(let g=0,y=o.length;g<y&&(La.setBuffer(o[g]),a=ln(0,0,t,h,i,c,u,0,0,m),La.clearBuffer(),u+=o[g].byteLength/32,!a);g++);if(ri.releasePrimitive(m),Ls.clearBuffer(),c+=r[d].byteLength/32,a)break}return Gu=!1,a}function ln(n,e,t,i,r,o=0,a=0,c=0,u=0,h=null,d=!1){let p,m;d?(p=La,m=Ls):(p=Ls,m=La);let g=p.float32Array,y=p.uint32Array,M=p.uint16Array,S=m.float32Array,T=m.uint32Array,E=m.uint16Array,A=n*2,P=e*2,C=Be(A,M),F=Be(P,E),N=!1;if(F&&C)d?N=r(We(e,T),je(e*2,E),We(n,y),je(n*2,M),u,a+e/8,c,o+n/8):N=r(We(n,y),je(n*2,M),We(e,T),je(e*2,E),c,o+n/8,u,a+e/8);else if(F){let D=ri.getPrimitive();$e(e,S,D),D.applyMatrix4(t);let O=ze(n),k=Ue(n,y);$e(O,g,Lr),$e(k,g,Nr);let Y=D.intersectsBox(Lr),V=D.intersectsBox(Nr);N=Y&&ln(e,O,i,t,r,a,o,u,c+1,D,!d)||V&&ln(e,k,i,t,r,a,o,u,c+1,D,!d),ri.releasePrimitive(D)}else{let D=ze(e),O=Ue(e,T);$e(D,S,Bu),$e(O,S,Ou);let k=h.intersectsBox(Bu),Y=h.intersectsBox(Ou);if(k&&Y)N=ln(n,D,t,i,r,o,a,c,u+1,h,d)||ln(n,O,t,i,r,o,a,c,u+1,h,d);else if(k)if(C)N=ln(n,D,t,i,r,o,a,c,u+1,h,d);else{let V=ri.getPrimitive();V.copy(Bu).applyMatrix4(t);let q=ze(n),te=Ue(n,y);$e(q,g,Lr),$e(te,g,Nr);let $=V.intersectsBox(Lr),H=V.intersectsBox(Nr);N=$&&ln(D,q,i,t,r,a,o,u,c+1,V,!d)||H&&ln(D,te,i,t,r,a,o,u,c+1,V,!d),ri.releasePrimitive(V)}else if(Y)if(C)N=ln(n,O,t,i,r,o,a,c,u+1,h,d);else{let V=ri.getPrimitive();V.copy(Ou).applyMatrix4(t);let q=ze(n),te=Ue(n,y);$e(q,g,Lr),$e(te,g,Nr);let $=V.intersectsBox(Lr),H=V.intersectsBox(Nr);N=$&&ln(O,q,i,t,r,a,o,u,c+1,V,!d)||H&&ln(O,te,i,t,r,a,o,u,c+1,V,!d),ri.releasePrimitive(V)}}return N}var Ls,La,ri,Lr,Nr,Bu,Ou,Gu,hp=W(()=>{Ge();Pn();Ot();ei();Fa();Ls=new ke.constructor,La=new ke.constructor,ri=new ni(()=>new Re),Lr=new Re,Nr=new Re,Bu=new Re,Ou=new Re,Gu=!1});var Na,dp=W(()=>{Ot();Na=new class{constructor(){let n=null,e=null,t=null,i=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(o,a)=>{if(i)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=a,this.buffer=n=o._roots[a],this.uint16Array=t=new Uint16Array(n),this.uint32Array=e=new Uint32Array(n)},this.reset=()=>{this.root=null,this.buffer=n=null,this.uint16Array=t=null,this.uint32Array=e=null},this.getRangeStart=o=>{let a=o*2;for(;!Be(a,t);)o=ze(o),a=o*2;return We(o,e)},this.getRangeEnd=o=>{let a=o*2;for(;!Be(a,t);)o=Ue(o,e),a=o*2;return We(o,e)+je(a,t)};let r=(o,a,c)=>{let u=a*2,h=Be(u,t);if(!o(c,h,a)&&!h){let p=ze(a),m=Ue(a,e);r(o,p,c+1),r(o,m,c+1)}};this.traverseBuffer=o=>{if(i)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");i=!0;try{r(o,0,0)}finally{i=!1}},this.traverse=o=>{this.traverseBuffer((a,c,u)=>{if(c){let h=u*2,d=e[u+6],p=t[h+14];return o(a,c,new Float32Array(n,u*4,6),d,p)}else{let h=Cr(u,e);return o(a,c,new Float32Array(n,u*4,6),h)}})}}}});var pp,Dr,Da,ku=W(()=>{Ge();Aa();ei();Ot();lp();up();hp();dp();pp=new Re,Dr=new Float32Array(6),Da=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(e){e={...Ea,...e},"maxLeafSize"in e&&(console.warn('BVH: "maxLeafSize" option has been deprecated. Use "targetLeafSize", instead.'),e={...e,targetLeafSize:e.maxLeafSize}),ap(this,e)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(e,t,i,r){let o=1/0,a=1/0,c=1/0,u=-1/0,h=-1/0,d=-1/0;for(let p=e,m=e+t;p<m;p++){this.writePrimitiveBounds(p,Dr,0);let[g,y,M,S,T,E]=Dr;g<o&&(o=g),S>u&&(u=S),y<a&&(a=y),T>h&&(h=T),M<c&&(c=M),E>d&&(d=E)}return i[r+0]=o,i[r+1]=a,i[r+2]=c,i[r+3]=u,i[r+4]=h,i[r+5]=d,i}computePrimitiveBounds(e,t,i){let r=i.offset||0;for(let o=e,a=e+t;o<a;o++){this.writePrimitiveBounds(o,Dr,0);let[c,u,h,d,p,m]=Dr,g=(c+d)/2,y=(u+p)/2,M=(h+m)/2,S=(d-c)/2,T=(p-u)/2,E=(m-h)/2,A=(o-r)*6;i[A+0]=g,i[A+1]=S+(Math.abs(g)+S)*Tr,i[A+2]=y,i[A+3]=T+(Math.abs(y)+T)*Tr,i[A+4]=M,i[A+5]=E+(Math.abs(M)+E)*Tr}return i}shiftPrimitiveOffsets(e){let t=this._indirectBuffer;if(t)for(let i=0,r=t.length;i<r;i++)t[i]+=e;else{let i=this._roots;for(let r=0;r<i.length;r++){let o=i[r],a=new Uint32Array(o),c=new Uint16Array(o),u=o.byteLength/32;for(let h=0;h<u;h++){let d=8*h,p=2*d;Be(p,c)&&(a[d+6]+=e)}}}}traverse(e,t=0){Na.setBVH(this,t),Na.traverse(e),Na.reset()}refit(){let e=this._roots;for(let t=0,i=e.length;t<i;t++){let r=e[t],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),u=r.byteLength/32;for(let h=u-1;h>=0;h--){let d=h*8,p=d*2;if(Be(p,a)){let g=We(d,o),y=je(p,a);this.writePrimitiveRangeBounds(g,y,Dr,0),c.set(Dr,d)}else{let g=ze(d),y=Ue(d,o);for(let M=0;M<3;M++){let S=c[g+M],T=c[g+M+3],E=c[y+M],A=c[y+M+3];c[d+M]=S<E?S:E,c[d+M+3]=T>A?T:A}}}}}getBoundingBox(e){return e.makeEmpty(),this._roots.forEach(i=>{$e(0,new Float32Array(i),pp),e.union(pp)}),e}shapecast(e){let{boundsTraverseOrder:t,intersectsBounds:i,intersectsRange:r,intersectsPrimitive:o,scratchPrimitive:a,iterate:c}=e;if(r&&o){let p=r;r=(m,g,y,M,S)=>p(m,g,y,M,S)?!0:c(m,g,this,o,y,M,a)}else r||(o?r=(p,m,g,y)=>c(p,m,this,o,g,y,a):r=(p,m,g)=>g);let u=!1,h=0,d=this._roots;for(let p=0,m=d.length;p<m;p++){let g=d[p];if(u=cp(this,p,i,r,t,h),u)break;h+=g.byteLength/32}return u}bvhcast(e,t,i){let{intersectsRanges:r}=i;return fp(this,e,t,r)}}});function mp(){return typeof SharedArrayBuffer<"u"}var _p=W(()=>{});function zu(n){return n.index?n.index.count:n.attributes.position.count}function si(n){return zu(n)/3}function vb(n,e=ArrayBuffer){return n>65535?new Uint32Array(new e(4*n)):new Uint16Array(new e(2*n))}function gp(n,e){if(!n.index){let t=n.attributes.position.count,i=e.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,r=vb(t,i);n.setIndex(new yt(r,1));for(let o=0;o<t;o++)r[o]=o}}function Mb(n,e,t){let i=zu(n)/t,r=e||n.drawRange,o=r.start/t,a=(r.start+r.count)/t,c=Math.max(0,o),u=Math.min(i,a)-c;return{offset:Math.floor(c),count:Math.floor(u)}}function bb(n,e){return n.groups.map(t=>({offset:t.start/e,count:t.count/e}))}function Uu(n,e,t){let i=Mb(n,e,t),r=bb(n,t);if(!r.length)return[i];let o=[],a=i.offset,c=i.offset+i.count,u=zu(n)/t,h=[];for(let m of r){let{offset:g,count:y}=m,M=g,S=isFinite(y)?y:u-g,T=g+S;M<c&&T>a&&(h.push({pos:Math.max(a,M),isStart:!0}),h.push({pos:Math.min(c,T),isStart:!1}))}h.sort((m,g)=>m.pos!==g.pos?m.pos-g.pos:m.type==="end"?-1:1);let d=0,p=null;for(let m of h){let g=m.pos;d!==0&&g!==p&&o.push({offset:p,count:g-p}),d+=m.isStart?1:-1,p=g}return o}var Br=W(()=>{Ge()});function Sb(n,e){let t=n[n.length-1],i=t.offset+t.count>2**16,r=n.reduce((h,d)=>h+d.count,0),o=i?4:2,a=e?new SharedArrayBuffer(r*o):new ArrayBuffer(r*o),c=i?new Uint32Array(a):new Uint16Array(a),u=0;for(let h=0;h<n.length;h++){let{offset:d,count:p}=n[h];for(let m=0;m<p;m++)c[u+m]=d+m;u+=p}return c}var Ba,Xu=W(()=>{Ge();Aa();_p();Br();ku();Ba=class extends Da{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(e){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(e){}constructor(e,t={}){if(e.isBufferGeometry){if(e.index&&e.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(t.useSharedArrayBuffer&&!mp())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=e,this.resolvePrimitiveIndex=t.indirect?i=>this._indirectBuffer[i]:i=>i,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,t={...Ea,...t},t[Is]||this.init(t)}init(e){let{geometry:t,primitiveStride:i}=this;if(e.indirect){let r=Uu(t,e.range,i),o=Sb(r,e.useSharedArrayBuffer);this._indirectBuffer=o}else gp(t,e);super.init(e),!t.boundingBox&&e.setBoundingBox&&(t.boundingBox=this.getBoundingBox(new Re))}getRootRanges(e){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:Uu(this.geometry,e,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}}});var Yt,Vu=W(()=>{Ge();Yt=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(e,t){let i=1/0,r=-1/0;for(let o=0,a=e.length;o<a;o++){let u=e[o][t];i=u<i?u:i,r=u>r?u:r}this.min=i,this.max=r}setFromPoints(e,t){let i=1/0,r=-1/0;for(let o=0,a=t.length;o<a;o++){let c=t[o],u=e.dot(c);i=u<i?u:i,r=u>r?u:r}this.min=i,this.max=r}isSeparated(e){return this.min>e.max||e.min>this.max}};Yt.prototype.setFromBox=(function(){let n=new B;return function(t,i){let r=i.min,o=i.max,a=1/0,c=-1/0;for(let u=0;u<=1;u++)for(let h=0;h<=1;h++)for(let d=0;d<=1;d++){n.x=r.x*u+o.x*(1-u),n.y=r.y*h+o.y*(1-h),n.z=r.z*d+o.z*(1-d);let p=t.dot(n);a=Math.min(p,a),c=Math.max(p,c)}this.min=a,this.max=c}})()});var wb,Ns,yp,Hu=W(()=>{Ge();wb=(function(){let n=new B,e=new B,t=new B;return function(r,o,a){let c=r.start,u=n,h=o.start,d=e;t.subVectors(c,h),n.subVectors(r.end,r.start),e.subVectors(o.end,o.start);let p=t.dot(d),m=d.dot(u),g=d.dot(d),y=t.dot(u),S=u.dot(u)*g-m*m,T,E;S!==0?T=(p*m-y*g)/S:T=0,E=(p+T*m)/g,a.x=T,a.y=E}})(),Ns=(function(){let n=new Oe,e=new B,t=new B;return function(r,o,a,c){wb(r,o,n);let u=n.x,h=n.y;if(u>=0&&u<=1&&h>=0&&h<=1){r.at(u,a),o.at(h,c);return}else if(u>=0&&u<=1){h<0?o.at(0,c):o.at(1,c),r.closestPointToPoint(c,!0,a);return}else if(h>=0&&h<=1){u<0?r.at(0,a):r.at(1,a),o.closestPointToPoint(a,!0,c);return}else{let d;u<0?d=r.start:d=r.end;let p;h<0?p=o.start:p=o.end;let m=e,g=t;if(r.closestPointToPoint(p,!0,e),o.closestPointToPoint(d,!0,t),m.distanceToSquared(p)<=g.distanceToSquared(d)){a.copy(m),c.copy(p);return}else{a.copy(d),c.copy(g);return}}}})(),yp=(function(){let n=new B,e=new B,t=new Bt,i=new It;return function(o,a){let{radius:c,center:u}=o,{a:h,b:d,c:p}=a;if(i.start=h,i.end=d,i.closestPointToPoint(u,!0,n).distanceTo(u)<=c||(i.start=h,i.end=p,i.closestPointToPoint(u,!0,n).distanceTo(u)<=c)||(i.start=d,i.end=p,i.closestPointToPoint(u,!0,n).distanceTo(u)<=c))return!0;let M=a.getPlane(t);if(Math.abs(M.distanceToPoint(u))<=c){let T=M.projectPoint(u,e);if(a.containsPoint(T))return!0}return!1}})()});function en(n){return Math.abs(n)<Cn}var Eb,Cn,xp,xt,Or=W(()=>{Ge();Vu();Hu();Eb=["x","y","z"],Cn=1e-15,xp=Cn*Cn;xt=class extends Et{constructor(...e){super(...e),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new B),this.satBounds=new Array(4).fill().map(()=>new Yt),this.points=[this.a,this.b,this.c],this.plane=new Bt,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new It,this.needsUpdate=!0}intersectsSphere(e){return yp(e,this)}update(){let e=this.a,t=this.b,i=this.c,r=this.points,o=this.satAxes,a=this.satBounds,c=o[0],u=a[0];this.getNormal(c),u.setFromPoints(c,r);let h=o[1],d=a[1];h.subVectors(e,t),d.setFromPoints(h,r);let p=o[2],m=a[2];p.subVectors(t,i),m.setFromPoints(p,r);let g=o[3],y=a[3];g.subVectors(i,e),y.setFromPoints(g,r);let M=h.length(),S=p.length(),T=g.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,M<Cn?S<Cn||T<Cn?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(i)):S<Cn?T<Cn?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(e)):T<Cn&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(i),this.degenerateSegment.end.copy(t)),this.plane.setFromNormalAndCoplanarPoint(c,e),this.needsUpdate=!1}};xt.prototype.closestPointToSegment=(function(){let n=new B,e=new B,t=new It;return function(r,o=null,a=null){let{start:c,end:u}=r,h=this.points,d,p=1/0;for(let m=0;m<3;m++){let g=(m+1)%3;t.start.copy(h[m]),t.end.copy(h[g]),Ns(t,r,n,e),d=n.distanceToSquared(e),d<p&&(p=d,o&&o.copy(n),a&&a.copy(e))}return this.closestPointToPoint(c,n),d=c.distanceToSquared(n),d<p&&(p=d,o&&o.copy(n),a&&a.copy(c)),this.closestPointToPoint(u,n),d=u.distanceToSquared(n),d<p&&(p=d,o&&o.copy(n),a&&a.copy(u)),Math.sqrt(p)}})();xt.prototype.intersectsTriangle=(function(){let n=new xt,e=new Yt,t=new Yt,i=new B,r=new B,o=new B,a=new B,c=new It,u=new It,h=new B,d=new Oe,p=new Oe;function m(A,P,C,F){let N=i;!A.isDegenerateIntoPoint&&!A.isDegenerateIntoSegment?N.copy(A.plane.normal):N.copy(P.plane.normal);let D=A.satBounds,O=A.satAxes;for(let V=1;V<4;V++){let q=D[V],te=O[V];if(e.setFromPoints(te,P.points),q.isSeparated(e)||(a.copy(N).cross(te),e.setFromPoints(a,A.points),t.setFromPoints(a,P.points),e.isSeparated(t)))return!1}let k=P.satBounds,Y=P.satAxes;for(let V=1;V<4;V++){let q=k[V],te=Y[V];if(e.setFromPoints(te,A.points),q.isSeparated(e)||(a.crossVectors(N,te),e.setFromPoints(a,A.points),t.setFromPoints(a,P.points),e.isSeparated(t)))return!1}return C&&(F||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),C.start.set(0,0,0),C.end.set(0,0,0)),!0}function g(A,P,C,F,N,D,O,k,Y,V,q){let te=O/(O-k);V.x=F+(N-F)*te,q.start.subVectors(P,A).multiplyScalar(te).add(A),te=O/(O-Y),V.y=F+(D-F)*te,q.end.subVectors(C,A).multiplyScalar(te).add(A)}function y(A,P,C,F,N,D,O,k,Y,V,q){if(N>0)g(A.c,A.a,A.b,F,P,C,Y,O,k,V,q);else if(D>0)g(A.b,A.a,A.c,C,P,F,k,O,Y,V,q);else if(k*Y>0||O!=0)g(A.a,A.b,A.c,P,C,F,O,k,Y,V,q);else if(k!=0)g(A.b,A.a,A.c,C,P,F,k,O,Y,V,q);else if(Y!=0)g(A.c,A.a,A.b,F,P,C,Y,O,k,V,q);else return!0;return!1}function M(A,P,C,F){let N=P.degenerateSegment,D=A.plane.distanceToPoint(N.start),O=A.plane.distanceToPoint(N.end);return en(D)?en(O)?m(A,P,C,F):(C&&(C.start.copy(N.start),C.end.copy(N.start)),A.containsPoint(N.start)):en(O)?(C&&(C.start.copy(N.end),C.end.copy(N.end)),A.containsPoint(N.end)):A.plane.intersectLine(N,i)!=null?(C&&(C.start.copy(i),C.end.copy(i)),A.containsPoint(i)):!1}function S(A,P,C){let F=P.a;return en(A.plane.distanceToPoint(F))&&A.containsPoint(F)?(C&&(C.start.copy(F),C.end.copy(F)),!0):!1}function T(A,P,C){let F=A.degenerateSegment,N=P.a;return F.closestPointToPoint(N,!0,i),N.distanceToSquared(i)<xp?(C&&(C.start.copy(N),C.end.copy(N)),!0):!1}function E(A,P,C,F){if(A.isDegenerateIntoSegment)if(P.isDegenerateIntoSegment){let N=A.degenerateSegment,D=P.degenerateSegment,O=r,k=o;N.delta(O),D.delta(k);let Y=i.subVectors(D.start,N.start),V=O.x*k.y-O.y*k.x;if(en(V))return!1;let q=(Y.x*k.y-Y.y*k.x)/V,te=-(O.x*Y.y-O.y*Y.x)/V;if(q<0||q>1||te<0||te>1)return!1;let $=N.start.z+O.z*q,H=D.start.z+k.z*te;return en($-H)?(C&&(C.start.copy(N.start).addScaledVector(O,q),C.end.copy(N.start).addScaledVector(O,q)),!0):!1}else return P.isDegenerateIntoPoint?T(A,P,C):M(P,A,C,F);else{if(A.isDegenerateIntoPoint)return P.isDegenerateIntoPoint?P.a.distanceToSquared(A.a)<xp?(C&&(C.start.copy(A.a),C.end.copy(A.a)),!0):!1:P.isDegenerateIntoSegment?T(P,A,C):S(P,A,C);if(P.isDegenerateIntoPoint)return S(A,P,C);if(P.isDegenerateIntoSegment)return M(A,P,C,F)}}return function(P,C=null,F=!1){this.needsUpdate&&this.update(),P.isExtendedTriangle?P.needsUpdate&&P.update():(n.copy(P),n.update(),P=n);let N=E(this,P,C,F);if(N!==void 0)return N;let D=this.plane,O=P.plane,k=O.distanceToPoint(this.a),Y=O.distanceToPoint(this.b),V=O.distanceToPoint(this.c);en(k)&&(k=0),en(Y)&&(Y=0),en(V)&&(V=0);let q=k*Y,te=k*V;if(q>0&&te>0)return!1;let $=D.distanceToPoint(P.a),H=D.distanceToPoint(P.b),ae=D.distanceToPoint(P.c);en($)&&($=0),en(H)&&(H=0),en(ae)&&(ae=0);let fe=$*H,_e=$*ae;if(fe>0&&_e>0)return!1;r.copy(D.normal),o.copy(O.normal);let xe=r.cross(o),be=0,Se=Math.abs(xe.x),Fe=Math.abs(xe.y);Fe>Se&&(Se=Fe,be=1),Math.abs(xe.z)>Se&&(be=2);let He=Eb[be],Pt=this.a[He],rn=this.b[He],Ct=this.c[He],Gt=P.a[He],Lt=P.b[He],mt=P.c[He];if(y(this,Pt,rn,Ct,q,te,k,Y,V,d,c))return m(this,P,C,F);if(y(P,Gt,Lt,mt,fe,_e,$,H,ae,p,u))return m(this,P,C,F);if(d.y<d.x){let kt=d.y;d.y=d.x,d.x=kt,h.copy(c.start),c.start.copy(c.end),c.end.copy(h)}if(p.y<p.x){let kt=p.y;p.y=p.x,p.x=kt,h.copy(u.start),u.start.copy(u.end),u.end.copy(h)}return d.y<p.x||p.y<d.x?!1:(C&&(p.x>d.x?C.start.copy(u.start):C.start.copy(c.start),p.y<d.y?C.end.copy(u.end):C.end.copy(c.end)),!0)}})();xt.prototype.distanceToPoint=(function(){let n=new B;return function(t){return this.closestPointToPoint(t,n),t.distanceTo(n)}})();xt.prototype.distanceToTriangle=(function(){let n=new B,e=new B,t=["a","b","c"],i=new It,r=new It;return function(a,c=null,u=null){let h=c||u?i:null;if(this.intersectsTriangle(a,h,!0))return(c||u)&&(c&&h.getCenter(c),u&&h.getCenter(u)),0;let d=1/0;for(let p=0;p<3;p++){let m,g=t[p],y=a[g];this.closestPointToPoint(y,n),m=y.distanceToSquared(n),m<d&&(d=m,c&&c.copy(n),u&&u.copy(y));let M=this[g];a.closestPointToPoint(M,n),m=M.distanceToSquared(n),m<d&&(d=m,c&&c.copy(M),u&&u.copy(n))}for(let p=0;p<3;p++){let m=t[p],g=t[(p+1)%3];i.set(this[m],this[g]);for(let y=0;y<3;y++){let M=t[y],S=t[(y+1)%3];r.set(a[M],a[S]),Ns(i,r,n,e);let T=n.distanceToSquared(e);T<d&&(d=T,c&&c.copy(n),u&&u.copy(e))}}return Math.sqrt(d)}})()});var ct,Ni=W(()=>{Ge();Vu();Or();Hu();ct=class{constructor(e,t,i){this.isOrientedBox=!0,this.min=new B,this.max=new B,this.matrix=new Me,this.invMatrix=new Me,this.points=new Array(8).fill().map(()=>new B),this.satAxes=new Array(3).fill().map(()=>new B),this.satBounds=new Array(3).fill().map(()=>new Yt),this.alignedSatBounds=new Array(3).fill().map(()=>new Yt),this.needsUpdate=!1,e&&this.min.copy(e),t&&this.max.copy(t),i&&this.matrix.copy(i)}set(e,t,i){this.min.copy(e),this.max.copy(t),this.matrix.copy(i),this.needsUpdate=!0}copy(e){this.min.copy(e.min),this.max.copy(e.max),this.matrix.copy(e.matrix),this.needsUpdate=!0}};ct.prototype.update=(function(){return function(){let e=this.matrix,t=this.min,i=this.max,r=this.points;for(let h=0;h<=1;h++)for(let d=0;d<=1;d++)for(let p=0;p<=1;p++){let m=1*h|2*d|4*p,g=r[m];g.x=h?i.x:t.x,g.y=d?i.y:t.y,g.z=p?i.z:t.z,g.applyMatrix4(e)}let o=this.satBounds,a=this.satAxes,c=r[0];for(let h=0;h<3;h++){let d=a[h],p=o[h],m=1<<h,g=r[m];d.subVectors(c,g),p.setFromPoints(d,r)}let u=this.alignedSatBounds;u[0].setFromPointsField(r,"x"),u[1].setFromPointsField(r,"y"),u[2].setFromPointsField(r,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();ct.prototype.intersectsBox=(function(){let n=new Yt;return function(t){this.needsUpdate&&this.update();let i=t.min,r=t.max,o=this.satBounds,a=this.satAxes,c=this.alignedSatBounds;if(n.min=i.x,n.max=r.x,c[0].isSeparated(n)||(n.min=i.y,n.max=r.y,c[1].isSeparated(n))||(n.min=i.z,n.max=r.z,c[2].isSeparated(n)))return!1;for(let u=0;u<3;u++){let h=a[u],d=o[u];if(n.setFromBox(h,t),d.isSeparated(n))return!1}return!0}})();ct.prototype.intersectsTriangle=(function(){let n=new xt,e=new Array(3),t=new Yt,i=new Yt,r=new B;return function(a){this.needsUpdate&&this.update(),a.isExtendedTriangle?a.needsUpdate&&a.update():(n.copy(a),n.update(),a=n);let c=this.satBounds,u=this.satAxes;e[0]=a.a,e[1]=a.b,e[2]=a.c;for(let m=0;m<3;m++){let g=c[m],y=u[m];if(t.setFromPoints(y,e),g.isSeparated(t))return!1}let h=a.satBounds,d=a.satAxes,p=this.points;for(let m=0;m<3;m++){let g=h[m],y=d[m];if(t.setFromPoints(y,p),g.isSeparated(t))return!1}for(let m=0;m<3;m++){let g=u[m];for(let y=0;y<4;y++){let M=d[y];if(r.crossVectors(g,M),t.setFromPoints(r,e),i.setFromPoints(r,p),t.isSeparated(i))return!1}}return!0}})();ct.prototype.closestPointToPoint=(function(){return function(e,t){return this.needsUpdate&&this.update(),t.copy(e).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),t}})();ct.prototype.distanceToPoint=(function(){let n=new B;return function(t){return this.closestPointToPoint(t,n),t.distanceTo(n)}})();ct.prototype.distanceToBox=(function(){let n=["x","y","z"],e=new Array(12).fill().map(()=>new It),t=new Array(12).fill().map(()=>new It),i=new B,r=new B;return function(a,c=0,u=null,h=null){if(this.needsUpdate&&this.update(),this.intersectsBox(a))return(u||h)&&(a.getCenter(r),this.closestPointToPoint(r,i),a.closestPointToPoint(i,r),u&&u.copy(i),h&&h.copy(r)),0;let d=c*c,p=a.min,m=a.max,g=this.points,y=1/0;for(let S=0;S<8;S++){let T=g[S];r.copy(T).clamp(p,m);let E=T.distanceToSquared(r);if(E<y&&(y=E,u&&u.copy(T),h&&h.copy(r),E<d))return Math.sqrt(E)}let M=0;for(let S=0;S<3;S++)for(let T=0;T<=1;T++)for(let E=0;E<=1;E++){let A=(S+1)%3,P=(S+2)%3,C=T<<A|E<<P,F=1<<S|T<<A|E<<P,N=g[C],D=g[F];e[M].set(N,D);let k=n[S],Y=n[A],V=n[P],q=t[M],te=q.start,$=q.end;te[k]=p[k],te[Y]=T?p[Y]:m[Y],te[V]=E?p[V]:m[Y],$[k]=m[k],$[Y]=T?p[Y]:m[Y],$[V]=E?p[V]:m[Y],M++}for(let S=0;S<=1;S++)for(let T=0;T<=1;T++)for(let E=0;E<=1;E++){r.x=S?m.x:p.x,r.y=T?m.y:p.y,r.z=E?m.z:p.z,this.closestPointToPoint(r,i);let A=r.distanceToSquared(i);if(A<y&&(y=A,u&&u.copy(i),h&&h.copy(r),A<d))return Math.sqrt(A)}for(let S=0;S<12;S++){let T=e[S];for(let E=0;E<12;E++){let A=t[E];Ns(T,A,i,r);let P=i.distanceToSquared(r);if(P<y&&(y=P,u&&u.copy(i),h&&h.copy(r),P<d))return Math.sqrt(P)}}return Math.sqrt(y)}})()});var Wu,Rt,Oa=W(()=>{Or();Fa();Wu=class extends ni{constructor(){super(()=>new xt)}},Rt=new Wu});function vp(n,e,t={},i=0,r=1/0){let o=i*i,a=r*r,c=1/0,u=null;if(n.shapecast({boundsTraverseOrder:d=>(Ds.copy(e).clamp(d.min,d.max),Ds.distanceToSquared(e)),intersectsBounds:(d,p,m)=>m<c&&m<a,intersectsTriangle:(d,p)=>{d.closestPointToPoint(e,Ds);let m=e.distanceToSquared(Ds);return m<c&&(Yu.copy(Ds),c=m,u=p),m<o}}),c===1/0)return null;let h=Math.sqrt(c);return t.point?t.point.copy(Yu):t.point=Yu.clone(),t.distance=h,t.faceIndex=u,t}var Ds,Yu,Mp=W(()=>{Ge();Ds=new B,Yu=new B});function Tb(n,e,t,i,r,o,a,c){let u;if(o===Sa?u=n.intersectTriangle(i,t,e,!0,r):u=n.intersectTriangle(e,t,i,o!==wa,r),u===null)return null;let h=n.origin.distanceTo(r);return h<a||h>c?null:{distance:h,point:r.clone()}}function Ep(n,e,t,i,r,o,a,c,u,h,d){Di.fromBufferAttribute(e,o),Bi.fromBufferAttribute(e,a),Oi.fromBufferAttribute(e,c);let p=Tb(n,Di,Bi,Oi,Bs,u,h,d);if(p){if(i){ka.fromBufferAttribute(i,o),za.fromBufferAttribute(i,a),Ua.fromBufferAttribute(i,c),p.uv=new Oe;let g=Et.getInterpolation(Bs,Di,Bi,Oi,ka,za,Ua,p.uv);Ga||(p.uv=g)}if(r){ka.fromBufferAttribute(r,o),za.fromBufferAttribute(r,a),Ua.fromBufferAttribute(r,c),p.uv1=new Oe;let g=Et.getInterpolation(Bs,Di,Bi,Oi,ka,za,Ua,p.uv1);Ga||(p.uv1=g),Ab&&(p.uv2=p.uv1)}if(t){bp.fromBufferAttribute(t,o),Sp.fromBufferAttribute(t,a),wp.fromBufferAttribute(t,c),p.normal=new B;let g=Et.getInterpolation(Bs,Di,Bi,Oi,bp,Sp,wp,p.normal);p.normal.dot(n.direction)>0&&p.normal.multiplyScalar(-1),Ga||(p.normal=g)}let m={a:o,b:a,c,normal:new B,materialIndex:0};if(Et.getNormal(Di,Bi,Oi,m.normal),p.face=m,p.faceIndex=o,Ga){let g=new B;Et.getBarycoord(Bs,Di,Bi,Oi,g),p.barycoord=g}}return p}function Ap(n){return n&&n.isMaterial?n.side:n}function Gr(n,e,t,i,r,o,a){let c=i*3,u=c+0,h=c+1,d=c+2,{index:p,groups:m}=n;n.index&&(u=p.getX(u),h=p.getX(h),d=p.getX(d));let{position:g,normal:y,uv:M,uv1:S}=n.attributes;if(Array.isArray(e)){let T=i*3;for(let E=0,A=m.length;E<A;E++){let{start:P,count:C,materialIndex:F}=m[E];if(T>=P&&T<P+C){let N=Ap(e[F]),D=Ep(t,g,y,M,S,u,h,d,N,o,a);if(D)if(D.faceIndex=i,D.face.materialIndex=F,r)r.push(D);else return D}}}else{let T=Ap(e),E=Ep(t,g,y,M,S,u,h,d,T,o,a);if(E)if(E.faceIndex=i,E.face.materialIndex=0,r)r.push(E);else return E}return null}var Ga,Ab,Di,Bi,Oi,ka,za,Ua,bp,Sp,wp,Bs,Zu=W(()=>{Ge();Ga=parseInt("186")>=169,Ab=parseInt("186")<=161,Di=new B,Bi=new B,Oi=new B,ka=new Oe,za=new Oe,Ua=new Oe,bp=new B,Sp=new B,wp=new B,Bs=new B});function Ke(n,e,t,i){let r=n.a,o=n.b,a=n.c,c=e,u=e+1,h=e+2;t&&(c=t.getX(c),u=t.getX(u),h=t.getX(h)),r.x=i.getX(c),r.y=i.getY(c),r.z=i.getZ(c),o.x=i.getX(u),o.y=i.getY(u),o.z=i.getZ(u),a.x=i.getX(h),a.y=i.getY(h),a.z=i.getZ(h)}var oi=W(()=>{});function Tp(n,e,t,i,r,o,a,c){let{geometry:u,_indirectBuffer:h}=n;for(let d=i,p=i+r;d<p;d++)Gr(u,e,t,d,o,a,c)}function Pp(n,e,t,i,r,o,a){let{geometry:c,_indirectBuffer:u}=n,h=1/0,d=null;for(let p=i,m=i+r;p<m;p++){let g;g=Gr(c,e,t,p,null,o,a),g&&g.distance<h&&(d=g,h=g.distance)}return d}function Cp(n,e,t,i,r,o,a){let{geometry:c}=t,{index:u}=c,h=c.attributes.position;for(let d=n,p=e+n;d<p;d++){let m;if(m=d,Ke(a,m*3,u,h),a.needsUpdate=!0,i(a,m,r,o))return!0}return!1}var Xa=W(()=>{Zu();oi()});function Ip(n,e=null){e&&Array.isArray(e)&&(e=new Set(e));let t=n.geometry,i=t.index?t.index.array:null,r=t.attributes.position,o,a,c,u,h=0,d=n._roots;for(let m=0,g=d.length;m<g;m++)o=d[m],a=new Uint32Array(o),c=new Uint16Array(o),u=new Float32Array(o),p(0,h),h+=o.byteLength;function p(m,g,y=!1){let M=m*2;if(Be(M,c)){let S=We(m,a),T=je(M,c),E=1/0,A=1/0,P=1/0,C=-1/0,F=-1/0,N=-1/0;for(let D=3*S,O=3*(S+T);D<O;D++){let k=i[D],Y=r.getX(k),V=r.getY(k),q=r.getZ(k);Y<E&&(E=Y),Y>C&&(C=Y),V<A&&(A=V),V>F&&(F=V),q<P&&(P=q),q>N&&(N=q)}return u[m+0]!==E||u[m+1]!==A||u[m+2]!==P||u[m+3]!==C||u[m+4]!==F||u[m+5]!==N?(u[m+0]=E,u[m+1]=A,u[m+2]=P,u[m+3]=C,u[m+4]=F,u[m+5]=N,!0):!1}else{let S=ze(m),T=Ue(m,a),E=y,A=!1,P=!1;if(e){if(!E){let k=S/8+g/32,Y=T/8+g/32;A=e.has(k),P=e.has(Y),E=!A&&!P}}else A=!0,P=!0;let C=E||A,F=E||P,N=!1;C&&(N=p(S,g,E));let D=!1;F&&(D=p(T,g,E));let O=N||D;if(O)for(let k=0;k<3;k++){let Y=S+k,V=T+k,q=u[Y],te=u[Y+3],$=u[V],H=u[V+3];u[m+k]=q<$?q:$,u[m+k+3]=te>H?te:H}return O}}}var Fp=W(()=>{Ot()});function tn(n,e,t,i,r){let o,a,c,u,h,d,p=1/t.direction.x,m=1/t.direction.y,g=1/t.direction.z,y=t.origin.x,M=t.origin.y,S=t.origin.z,T=e[n],E=e[n+3],A=e[n+1],P=e[n+3+1],C=e[n+2],F=e[n+3+2];return p>=0?(o=(T-y)*p,a=(E-y)*p):(o=(E-y)*p,a=(T-y)*p),m>=0?(c=(A-M)*m,u=(P-M)*m):(c=(P-M)*m,u=(A-M)*m),o>u||c>a||((c>o||isNaN(o))&&(o=c),(u<a||isNaN(a))&&(a=u),g>=0?(h=(C-S)*g,d=(F-S)*g):(h=(F-S)*g,d=(C-S)*g),o>d||h>a)?!1:((h>o||o!==o)&&(o=h),(d<a||a!==a)&&(a=d),o<=r&&a>=i)}var Os=W(()=>{});function Rp(n,e,t,i,r,o,a,c){let{geometry:u,_indirectBuffer:h}=n;for(let d=i,p=i+r;d<p;d++){let m=h?h[d]:d;Gr(u,e,t,m,o,a,c)}}function Lp(n,e,t,i,r,o,a){let{geometry:c,_indirectBuffer:u}=n,h=1/0,d=null;for(let p=i,m=i+r;p<m;p++){let g;g=Gr(c,e,t,u?u[p]:p,null,o,a),g&&g.distance<h&&(d=g,h=g.distance)}return d}function Np(n,e,t,i,r,o,a){let{geometry:c}=t,{index:u}=c,h=c.attributes.position;for(let d=n,p=e+n;d<p;d++){let m;if(m=t.resolveTriangleIndex(d),Ke(a,m*3,u,h),a.needsUpdate=!0,i(a,m,r,o))return!0}return!1}var Va=W(()=>{Zu();oi()});function Dp(n,e,t,i,r,o,a){ke.setBuffer(n._roots[e]),qu(0,n,t,i,r,o,a),ke.clearBuffer()}function qu(n,e,t,i,r,o,a){let{float32Array:c,uint16Array:u,uint32Array:h}=ke,d=n*2;if(Be(d,u)){let m=We(n,h),g=je(d,u);Tp(e,t,i,m,g,r,o,a)}else{let m=ze(n);tn(m,c,i,o,a)&&qu(m,e,t,i,r,o,a);let g=Ue(n,h);tn(g,c,i,o,a)&&qu(g,e,t,i,r,o,a)}}var Bp=W(()=>{Os();Ot();Pn();Xa()});function Op(n,e,t,i,r,o){ke.setBuffer(n._roots[e]);let a=ju(0,n,t,i,r,o);return ke.clearBuffer(),a}function ju(n,e,t,i,r,o){let{float32Array:a,uint16Array:c,uint32Array:u}=ke,h=n*2;if(Be(h,c)){let p=We(n,u),m=je(h,c);return Pp(e,t,i,p,m,r,o)}else{let p=Cr(n,u),m=Pb[p],y=i.direction[m]>=0,M,S;y?(M=ze(n),S=Ue(n,u)):(M=Ue(n,u),S=ze(n));let E=tn(M,a,i,r,o)?ju(M,e,t,i,r,o):null;if(E){let C=E.point[m];if(y?C<=a[S+p]:C>=a[S+p+3])return E}let P=tn(S,a,i,r,o)?ju(S,e,t,i,r,o):null;return E&&P?E.distance<=P.distance?E:P:E||P||null}}var Pb,Gp=W(()=>{Ot();Pn();Os();Xa();Pb=["x","y","z"]});function zp(n,e,t,i){ke.setBuffer(n._roots[e]);let r=Ju(0,n,t,i);return ke.clearBuffer(),r}function Ju(n,e,t,i,r=null){let{float32Array:o,uint16Array:a,uint32Array:c}=ke,u=n*2;if(r===null&&(t.boundingBox||t.computeBoundingBox(),kp.set(t.boundingBox.min,t.boundingBox.max,i),r=kp),Be(u,a)){let d=e.geometry,p=d.index,m=d.attributes.position,g=t.index,y=t.attributes.position,M=We(n,c),S=je(u,a);if(Gs.copy(i).invert(),t.boundsTree)return $e(n,o,Wa),Wa.matrix.copy(Gs),Wa.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:E=>Wa.intersectsBox(E),intersectsTriangle:E=>{E.a.applyMatrix4(i),E.b.applyMatrix4(i),E.c.applyMatrix4(i),E.needsUpdate=!0;for(let A=M*3,P=(S+M)*3;A<P;A+=3)if(Ke(zr,A,p,m),zr.needsUpdate=!0,E.intersectsTriangle(zr))return!0;return!1}});{let T=si(t);for(let E=M*3,A=(S+M)*3;E<A;E+=3){Ke(kr,E,p,m),kr.a.applyMatrix4(Gs),kr.b.applyMatrix4(Gs),kr.c.applyMatrix4(Gs),kr.needsUpdate=!0;for(let P=0,C=T*3;P<C;P+=3)if(Ke(zr,P,g,y),zr.needsUpdate=!0,kr.intersectsTriangle(zr))return!0}}}else{let d=ze(n),p=Ue(n,c);return $e(d,o,Ha),!!(r.intersectsBox(Ha)&&Ju(d,e,t,i,r)||($e(p,o,Ha),r.intersectsBox(Ha)&&Ju(p,e,t,i,r)))}}var Ha,kr,zr,Gs,kp,Wa,Up=W(()=>{Ge();Ni();Or();oi();ei();Ot();Pn();Br();Ha=new Re,kr=new xt,zr=new xt,Gs=new Me,kp=new ct,Wa=new ct});function Xp(n,e,t,i={},r={},o=0,a=1/0){e.boundingBox||e.computeBoundingBox(),$u.set(e.boundingBox.min,e.boundingBox.max,t),$u.needsUpdate=!0;let c=n.geometry,u=c.attributes.position,h=c.index,d=e.attributes.position,p=e.index,m=Rt.getPrimitive(),g=Rt.getPrimitive(),y=Cb,M=Ib,S=null,T=null;r&&(S=Fb,T=Rb);let E=1/0,A=null,P=null;return Ya.copy(t).invert(),ks.matrix.copy(Ya),n.shapecast({boundsTraverseOrder:C=>$u.distanceToBox(C),intersectsBounds:(C,F,N)=>N<E&&N<a?(F&&(ks.min.copy(C.min),ks.max.copy(C.max),ks.needsUpdate=!0),!0):!1,intersectsRange:(C,F)=>{if(e.boundsTree)return e.boundsTree.shapecast({boundsTraverseOrder:D=>ks.distanceToBox(D),intersectsBounds:(D,O,k)=>k<E&&k<a,intersectsRange:(D,O)=>{for(let k=D,Y=D+O;k<Y;k++){Ke(g,3*k,p,d),g.a.applyMatrix4(t),g.b.applyMatrix4(t),g.c.applyMatrix4(t),g.needsUpdate=!0;for(let V=C,q=C+F;V<q;V++){Ke(m,3*V,h,u),m.needsUpdate=!0;let te=m.distanceToTriangle(g,y,S);if(te<E&&(M.copy(y),T&&T.copy(S),E=te,A=V,P=k),te<o)return!0}}}});{let N=si(e);for(let D=0,O=N;D<O;D++){Ke(g,3*D,p,d),g.a.applyMatrix4(t),g.b.applyMatrix4(t),g.c.applyMatrix4(t),g.needsUpdate=!0;for(let k=C,Y=C+F;k<Y;k++){Ke(m,3*k,h,u),m.needsUpdate=!0;let V=m.distanceToTriangle(g,y,S);if(V<E&&(M.copy(y),T&&T.copy(S),E=V,A=k,P=D),V<o)return!0}}}}}),Rt.releasePrimitive(m),Rt.releasePrimitive(g),E===1/0?null:(i.point?i.point.copy(M):i.point=M.clone(),i.distance=E,i.faceIndex=A,r&&(r.point?r.point.copy(T):r.point=T.clone(),r.point.applyMatrix4(Ya),M.applyMatrix4(Ya),r.distance=M.sub(r.point).length(),r.faceIndex=P),i)}var Ya,$u,ks,Cb,Ib,Fb,Rb,Vp=W(()=>{Ge();Ni();oi();Br();Oa();Ya=new Me,$u=new ct,ks=new ct,Cb=new B,Ib=new B,Fb=new B,Rb=new B});function Hp(n,e=null){e&&Array.isArray(e)&&(e=new Set(e));let t=n.geometry,i=t.index?t.index.array:null,r=t.attributes.position,o,a,c,u,h=0,d=n._roots;for(let m=0,g=d.length;m<g;m++)o=d[m],a=new Uint32Array(o),c=new Uint16Array(o),u=new Float32Array(o),p(0,h),h+=o.byteLength;function p(m,g,y=!1){let M=m*2;if(Be(M,c)){let S=We(m,a),T=je(M,c),E=1/0,A=1/0,P=1/0,C=-1/0,F=-1/0,N=-1/0;for(let D=S,O=S+T;D<O;D++){let k=3*n.resolveTriangleIndex(D);for(let Y=0;Y<3;Y++){let V=k+Y;V=i?i[V]:V;let q=r.getX(V),te=r.getY(V),$=r.getZ(V);q<E&&(E=q),q>C&&(C=q),te<A&&(A=te),te>F&&(F=te),$<P&&(P=$),$>N&&(N=$)}}return u[m+0]!==E||u[m+1]!==A||u[m+2]!==P||u[m+3]!==C||u[m+4]!==F||u[m+5]!==N?(u[m+0]=E,u[m+1]=A,u[m+2]=P,u[m+3]=C,u[m+4]=F,u[m+5]=N,!0):!1}else{let S=ze(m),T=Ue(m,a),E=y,A=!1,P=!1;if(e){if(!E){let k=S/8+g/32,Y=T/8+g/32;A=e.has(k),P=e.has(Y),E=!A&&!P}}else A=!0,P=!0;let C=E||A,F=E||P,N=!1;C&&(N=p(S,g,E));let D=!1;F&&(D=p(T,g,E));let O=N||D;if(O)for(let k=0;k<3;k++){let Y=S+k,V=T+k,q=u[Y],te=u[Y+3],$=u[V],H=u[V+3];u[m+k]=q<$?q:$,u[m+k+3]=te>H?te:H}return O}}}var Wp=W(()=>{Ot()});function Yp(n,e,t,i,r,o,a){ke.setBuffer(n._roots[e]),Ku(0,n,t,i,r,o,a),ke.clearBuffer()}function Ku(n,e,t,i,r,o,a){let{float32Array:c,uint16Array:u,uint32Array:h}=ke,d=n*2;if(Be(d,u)){let m=We(n,h),g=je(d,u);Rp(e,t,i,m,g,r,o,a)}else{let m=ze(n);tn(m,c,i,o,a)&&Ku(m,e,t,i,r,o,a);let g=Ue(n,h);tn(g,c,i,o,a)&&Ku(g,e,t,i,r,o,a)}}var Zp=W(()=>{Os();Ot();Pn();Va()});function qp(n,e,t,i,r,o){ke.setBuffer(n._roots[e]);let a=Qu(0,n,t,i,r,o);return ke.clearBuffer(),a}function Qu(n,e,t,i,r,o){let{float32Array:a,uint16Array:c,uint32Array:u}=ke,h=n*2;if(Be(h,c)){let p=We(n,u),m=je(h,c);return Lp(e,t,i,p,m,r,o)}else{let p=Cr(n,u),m=Lb[p],y=i.direction[m]>=0,M,S;y?(M=ze(n),S=Ue(n,u)):(M=Ue(n,u),S=ze(n));let E=tn(M,a,i,r,o)?Qu(M,e,t,i,r,o):null;if(E){let C=E.point[m];if(y?C<=a[S+p]:C>=a[S+p+3])return E}let P=tn(S,a,i,r,o)?Qu(S,e,t,i,r,o):null;return E&&P?E.distance<=P.distance?E:P:E||P||null}}var Lb,jp=W(()=>{Ot();Pn();Os();Va();Lb=["x","y","z"]});function $p(n,e,t,i){ke.setBuffer(n._roots[e]);let r=ef(0,n,t,i);return ke.clearBuffer(),r}function ef(n,e,t,i,r=null){let{float32Array:o,uint16Array:a,uint32Array:c}=ke,u=n*2;if(r===null&&(t.boundingBox||t.computeBoundingBox(),Jp.set(t.boundingBox.min,t.boundingBox.max,i),r=Jp),Be(u,a)){let d=e.geometry,p=d.index,m=d.attributes.position,g=t.index,y=t.attributes.position,M=We(n,c),S=je(u,a);if(zs.copy(i).invert(),t.boundsTree)return $e(n,o,qa),qa.matrix.copy(zs),qa.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:E=>qa.intersectsBox(E),intersectsTriangle:E=>{E.a.applyMatrix4(i),E.b.applyMatrix4(i),E.c.applyMatrix4(i),E.needsUpdate=!0;for(let A=M,P=S+M;A<P;A++)if(Ke(Xr,3*e.resolveTriangleIndex(A),p,m),Xr.needsUpdate=!0,E.intersectsTriangle(Xr))return!0;return!1}});{let T=si(t);for(let E=M,A=S+M;E<A;E++){let P=e.resolveTriangleIndex(E);Ke(Ur,3*P,p,m),Ur.a.applyMatrix4(zs),Ur.b.applyMatrix4(zs),Ur.c.applyMatrix4(zs),Ur.needsUpdate=!0;for(let C=0,F=T*3;C<F;C+=3)if(Ke(Xr,C,g,y),Xr.needsUpdate=!0,Ur.intersectsTriangle(Xr))return!0}}}else{let d=ze(n),p=Ue(n,c);return $e(d,o,Za),!!(r.intersectsBox(Za)&&ef(d,e,t,i,r)||($e(p,o,Za),r.intersectsBox(Za)&&ef(p,e,t,i,r)))}}var Za,Ur,Xr,zs,Jp,qa,Kp=W(()=>{Ge();Ni();Or();oi();ei();Ot();Pn();Br();Za=new Re,Ur=new xt,Xr=new xt,zs=new Me,Jp=new ct,qa=new ct});function Qp(n,e,t,i={},r={},o=0,a=1/0){e.boundingBox||e.computeBoundingBox(),tf.set(e.boundingBox.min,e.boundingBox.max,t),tf.needsUpdate=!0;let c=n.geometry,u=c.attributes.position,h=c.index,d=e.attributes.position,p=e.index,m=Rt.getPrimitive(),g=Rt.getPrimitive(),y=Nb,M=Db,S=null,T=null;r&&(S=Bb,T=Ob);let E=1/0,A=null,P=null;return ja.copy(t).invert(),Us.matrix.copy(ja),n.shapecast({boundsTraverseOrder:C=>tf.distanceToBox(C),intersectsBounds:(C,F,N)=>N<E&&N<a?(F&&(Us.min.copy(C.min),Us.max.copy(C.max),Us.needsUpdate=!0),!0):!1,intersectsRange:(C,F)=>{if(e.boundsTree){let N=e.boundsTree;return N.shapecast({boundsTraverseOrder:D=>Us.distanceToBox(D),intersectsBounds:(D,O,k)=>k<E&&k<a,intersectsRange:(D,O)=>{for(let k=D,Y=D+O;k<Y;k++){let V=N.resolveTriangleIndex(k);Ke(g,3*V,p,d),g.a.applyMatrix4(t),g.b.applyMatrix4(t),g.c.applyMatrix4(t),g.needsUpdate=!0;for(let q=C,te=C+F;q<te;q++){let $=n.resolveTriangleIndex(q);Ke(m,3*$,h,u),m.needsUpdate=!0;let H=m.distanceToTriangle(g,y,S);if(H<E&&(M.copy(y),T&&T.copy(S),E=H,A=q,P=k),H<o)return!0}}}})}else{let N=si(e);for(let D=0,O=N;D<O;D++){Ke(g,3*D,p,d),g.a.applyMatrix4(t),g.b.applyMatrix4(t),g.c.applyMatrix4(t),g.needsUpdate=!0;for(let k=C,Y=C+F;k<Y;k++){let V=n.resolveTriangleIndex(k);Ke(m,3*V,h,u),m.needsUpdate=!0;let q=m.distanceToTriangle(g,y,S);if(q<E&&(M.copy(y),T&&T.copy(S),E=q,A=k,P=D),q<o)return!0}}}}}),Rt.releasePrimitive(m),Rt.releasePrimitive(g),E===1/0?null:(i.point?i.point.copy(M):i.point=M.clone(),i.distance=E,i.faceIndex=A,r&&(r.point?r.point.copy(T):r.point=T.clone(),r.point.applyMatrix4(ja),M.applyMatrix4(ja),r.distance=M.sub(r.point).length(),r.faceIndex=P),i)}var ja,tf,Us,Nb,Db,Bb,Ob,e0=W(()=>{Ge();Ni();oi();Br();Oa();ja=new Me,tf=new ct,Us=new ct,Nb=new B,Db=new B,Bb=new B,Ob=new B});function nf(n,e,t){return n===null?null:(n.point.applyMatrix4(e.matrixWorld),n.distance=n.point.distanceTo(t.ray.origin),n.object=e,n)}var t0=W(()=>{});var Ja,$a,n0,i0,r0,rf,Vr,s0=W(()=>{Ge();Aa();Ni();Oa();Mp();Ot();Xa();Fp();Bp();Gp();Up();Vp();Va();Wp();Zp();jp();Kp();e0();oi();t0();Xu();Ja=new ct,$a=new An,n0=new B,i0=new Me,r0=new B,rf=["getX","getY","getZ"],Vr=class n extends Ba{static serialize(e,t={}){t={cloneBuffers:!0,...t};let i=e.geometry,r=e._roots,o=e._indirectBuffer,a=i.getIndex(),c={version:1,roots:null,index:null,indirectBuffer:null};return t.cloneBuffers?(c.roots=r.map(u=>u.slice()),c.index=a?a.array.slice():null,c.indirectBuffer=o?o.slice():null):(c.roots=r,c.index=a?a.array:null,c.indirectBuffer=o),c}static deserialize(e,t,i={}){i={setIndex:!0,indirect:!!e.indirectBuffer,...i};let{index:r,roots:o,indirectBuffer:a}=e;e.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),u(o));let c=new n(t,{...i,[Is]:!0});if(c._roots=o,c._indirectBuffer=a||null,i.setIndex){let h=t.getIndex();if(h===null){let d=new yt(e.index,1,!1);t.setIndex(d)}else h.array!==r&&(h.array.set(r),h.needsUpdate=!0)}return c;function u(h){for(let d=0;d<h.length;d++){let p=h[d],m=new Uint32Array(p),g=new Uint16Array(p);for(let y=0,M=p.byteLength/32;y<M;y++){let S=8*y,T=2*S;Be(T,g)||(m[S+6]=m[S+6]/8-y)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}constructor(e,t={}){t.maxLeafTris&&(console.warn('MeshBVH: "maxLeafTris" option has been deprecated. Use "targetLeafSize", instead.'),t={...t,targetLeafSize:t.maxLeafTris}),super(e,t)}shiftTriangleOffsets(e){return super.shiftPrimitiveOffsets(e)}writePrimitiveBounds(e,t,i){let r=this.geometry,o=this._indirectBuffer,a=r.attributes.position,c=r.index?r.index.array:null,h=(o?o[e]:e)*3,d=h+0,p=h+1,m=h+2;c&&(d=c[d],p=c[p],m=c[m]);for(let g=0;g<3;g++){let y=a[rf[g]](d),M=a[rf[g]](p),S=a[rf[g]](m),T=y;M<T&&(T=M),S<T&&(T=S);let E=y;M>E&&(E=M),S>E&&(E=S),t[i+g]=T,t[i+g+3]=E}return t}computePrimitiveBounds(e,t,i){let r=this.geometry,o=this._indirectBuffer,a=r.attributes.position,c=r.index?r.index.array:null,u=a.normalized;if(e<0||t+e-i.offset>i.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let h=a.array,d=a.offset||0,p=3;a.isInterleavedBufferAttribute&&(p=a.data.stride);let m=["getX","getY","getZ"],g=i.offset;for(let y=e,M=e+t;y<M;y++){let T=(o?o[y]:y)*3,E=(y-g)*6,A=T+0,P=T+1,C=T+2;c&&(A=c[A],P=c[P],C=c[C]),u||(A=A*p+d,P=P*p+d,C=C*p+d);for(let F=0;F<3;F++){let N,D,O;u?(N=a[m[F]](A),D=a[m[F]](P),O=a[m[F]](C)):(N=h[A+F],D=h[P+F],O=h[C+F]);let k=N;D<k&&(k=D),O<k&&(k=O);let Y=N;D>Y&&(Y=D),O>Y&&(Y=O);let V=(Y-k)/2,q=F*2;i[E+q+0]=k+V,i[E+q+1]=V+(Math.abs(k)+V)*Tr}}return i}raycastObject3D(e,t,i=[]){let{material:r}=e;if(r===void 0)return;i0.copy(e.matrixWorld).invert(),$a.copy(t.ray).applyMatrix4(i0),r0.setFromMatrixScale(e.matrixWorld),n0.copy($a.direction).multiply(r0);let o=n0.length(),a=t.near/o,c=t.far/o;if(t.firstHitOnly===!0){let u=this.raycastFirst($a,r,a,c);u=nf(u,e,t),u&&i.push(u)}else{let u=this.raycast($a,r,a,c);for(let h=0,d=u.length;h<d;h++){let p=nf(u[h],e,t);p&&i.push(p)}}return i}refit(e=null){return(this.indirect?Hp:Ip)(this,e)}raycast(e,t=Ar,i=0,r=1/0){let o=this._roots,a=[],c=this.indirect?Yp:Dp;for(let u=0,h=o.length;u<h;u++)c(this,u,t,e,a,i,r);return a}raycastFirst(e,t=Ar,i=0,r=1/0){let o=this._roots,a=null,c=this.indirect?qp:Op;for(let u=0,h=o.length;u<h;u++){let d=c(this,u,t,e,i,r);d!=null&&(a==null||d.distance<a.distance)&&(a=d)}return a}intersectsGeometry(e,t){let i=!1,r=this._roots,o=this.indirect?$p:zp;for(let a=0,c=r.length;a<c&&(i=o(this,a,e,t),!i);a++);return i}shapecast(e){let t=Rt.getPrimitive(),i=super.shapecast({...e,intersectsPrimitive:e.intersectsTriangle,scratchPrimitive:t,iterate:this.indirect?Np:Cp});return Rt.releasePrimitive(t),i}bvhcast(e,t,i){let{intersectsRanges:r,intersectsTriangles:o}=i,a=Rt.getPrimitive(),c=this.geometry.index,u=this.geometry.attributes.position,h=this.indirect?y=>{let M=this.resolveTriangleIndex(y);Ke(a,M*3,c,u)}:y=>{Ke(a,y*3,c,u)},d=Rt.getPrimitive(),p=e.geometry.index,m=e.geometry.attributes.position,g=e.indirect?y=>{let M=e.resolveTriangleIndex(y);Ke(d,M*3,p,m)}:y=>{Ke(d,y*3,p,m)};if(o){if(!(e instanceof n))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let y=(M,S,T,E,A,P,C,F)=>{for(let N=T,D=T+E;N<D;N++){g(N),d.a.applyMatrix4(t),d.b.applyMatrix4(t),d.c.applyMatrix4(t),d.needsUpdate=!0;for(let O=M,k=M+S;O<k;O++)if(h(O),a.needsUpdate=!0,o(a,d,O,N,A,P,C,F))return!0}return!1};if(r){let M=r;r=function(S,T,E,A,P,C,F,N){return M(S,T,E,A,P,C,F,N)?!0:y(S,T,E,A,P,C,F,N)}}else r=y}return super.bvhcast(e,t,{intersectsRanges:r})}intersectsBox(e,t){return Ja.set(e.min,e.max,t),Ja.needsUpdate=!0,this.shapecast({intersectsBounds:i=>Ja.intersectsBox(i),intersectsTriangle:i=>Ja.intersectsTriangle(i)})}intersectsSphere(e){return this.shapecast({intersectsBounds:t=>e.intersectsBox(t),intersectsTriangle:t=>t.intersectsSphere(e)})}closestPointToGeometry(e,t,i={},r={},o=0,a=1/0){return(this.indirect?Qp:Xp)(this,e,t,i,r,o,a)}closestPointToPoint(e,t={},i=0,r=1/0){return vp(this,e,t,i,r)}}});var o0=W(()=>{});var a0=W(()=>{});var l0=W(()=>{});var kR,zR,c0=W(()=>{kR=parseInt("186")>=169,zR=parseInt("186")<=161});var u0=W(()=>{});var HR,WR,f0=W(()=>{Ge();HR=parseInt("186")>=166,WR={Mesh:Ii.prototype.raycast,Line:Fi.prototype.raycast,LineSegments:Ms.prototype.raycast,LineLoop:bs.prototype.raycast,Points:Ss.prototype.raycast,BatchedMesh:vs.prototype.raycast}});var h0=W(()=>{});var d0=W(()=>{});var p0=W(()=>{});var m0,_0=W(()=>{m0=`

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
`});var g0=W(()=>{});var y0,x0=W(()=>{y0=`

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
`});var v0=W(()=>{});var sf=W(()=>{_0();g0();x0();v0()});var oL,of=W(()=>{ku();Xu();s0();o0();a0();l0();c0();u0();f0();Or();Ni();d0();h0();p0();sf();sf();oL=`
	${m0}
	${y0}
`});var Ka=W(()=>{});var b0=W(()=>{});var S0=W(()=>{b0()});var w0=W(()=>{S0()});function un(n){if(!n||!Object.hasOwn(E0,n.kind)||!A0.some(([Se])=>Se===n.axis))throw Error("\u95A2\u7BC0\u306E\u7A2E\u985E\u3068\u7403\u53D7\u3051\u306E\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");let{center:e,kind:t,axis:i,adjust:r=0,span:o=[0,0]}=n;if(!Array.isArray(e)||e.length!==3||!e.every(Se=>Number.isFinite(Se)&&Math.abs(Se)<1e4))throw Error("\u95A2\u7BC0\u306E\u4E2D\u5FC3\u4F4D\u7F6E\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let[,a,c,u,h,d,p]=E0[t],{diameter:m=a,wall:g=d}=n;if(!Number.isFinite(m)||m<4||m>26||!Number.isFinite(g)||g<1.2||g>5)throw Error("\u7403\u5F84\u306F4\u301C26 mm\u3001\u53D7\u3051\u306E\u8089\u539A\u306F1.2\u301C5 mm\u3067\u3059\u3002");if(!Number.isFinite(r)||Math.abs(r)>.35)throw Error("\u53D7\u3051\u53E3\u306E\u76F4\u5F84\u8ABF\u6574\u306F \xB10.35 mm \u307E\u3067\u3067\u3059\u3002");let y=m/a,M=m/2,S=m+(c-a)*Math.min(1.4,y)+r*.5,T=u*y+r;if(S<=m+.03||T>=m-.009||T<m*.88)throw Error("\u53D7\u3051\u53E3\u304C\u7403\u3092\u4FDD\u6301\u3067\u304D\u306A\u3044\u304B\u3001\u72ED\u3059\u304E\u307E\u3059\u3002\u300C\u6A19\u6E96\u306E\u304D\u3064\u3055\u300D\u306B\u623B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let E=n.stem??Math.max(2.6,h*y);if(!Number.isFinite(E)||E<2.4||E>Math.min(T-.64,m*.8))throw Error("\u6839\u5143\u5F84\u306F2.4\u301C"+Math.floor(Math.min(T-.64,m*.8)*100)/100+" mm \u3067\u3059\u3002");let A=S/2+g,P=Math.sqrt(S*S-T*T)*.5,C=S/2+P+.14,F=S/2+P+Math.max(.9,m*.24);if(n.depth!=null&&(!Number.isFinite(n.depth)||n.depth<C||n.depth>F))throw Error("\u53D7\u3051\u306E\u6DF1\u3055\u306F "+Math.ceil(C*100)/100+"\u301C"+Math.floor(F*100)/100+" mm \u3067\u3059\u3002");let N=n.depth==null?Math.max(.25,p*y):n.depth-S/2-P,D=P+N,O=S/2+D,k=n.window??["shoulder","elbow","hip","knee","ankle"].includes(t),Y=n.slits??["waist","shoulder","hip"].includes(t);if(typeof k!="boolean"||typeof Y!="boolean")throw Error("\u53D7\u3051\u306E\u958B\u53E3\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let V=Math.max(M+1.15,D+Math.max(1.6,E*.42)),q=k?Math.max(Math.hypot(A,D)+1,m*(t==="ankle"?1.06:.965)):V,te=n.reach??q;if(!Number.isFinite(te)||te<V-5e-4||te>V+16)throw Error("\u7403\u306E\u4E2D\u5FC3\u304B\u3089\u6839\u5143\u307E\u3067\u306F "+Math.ceil(V*100)/100+"\u301C"+Math.floor((V+16)*100)/100+" mm \u3067\u3059\u3002");let $=Math.max(k?E/2+.64:0,M*.38,Y?M*.35+.55:0);if(!Array.isArray(o)||o.length!==2||!o.every(Se=>Number.isFinite(Se)&&Se>=0&&Se<=1e4&&(Se===0||Se>=A*2+.1)))throw Error("\u5207\u308A\u51FA\u3059\u5E45\u306F 0\uFF08\u5236\u9650\u306A\u3057\uFF09\u304B\u3001\u53D7\u3051\u306E\u5916\u5F84 "+(A*2).toFixed(1)+" mm \u3088\u308A\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let H=cn(i),ae=(H+1)%3,fe=(H+2)%3,_e=i[1]==="+"?1:-1,xe=[0,0,0];xe[H]=_e;let be=t==="shoulder"?"z+":t==="ankle"||t==="knee"?"y+":"y-";if(cn(be)===H&&(be="xyz"[ae]+"+"),n.facing!=null&&(be=n.facing),!A0.some(([Se])=>Se===be)||cn(be)===H)throw Error("\u5207\u308A\u6B20\u304D\u306F\u7403\u53D7\u3051\u306E\u8EF8\u306B\u76F4\u4EA4\u3059\u308B\u5411\u304D\u3092\u9078\u3073\u307E\u3059\u3002");return{center:e,kind:t,axis:i,diameter:m,seat:S,mouth:T,stem:E,wall:g,lip:N,edge:D,depth:O,base:te,cap:$,window:k,slits:Y,outer:A,facing:be,idx:H,a:ae,b:fe,n:xe,sign:_e,span:o}}var E0,A0,cn,Gi=W(()=>{Ka();w0();E0={neck:["\u9996",6.7,6.96,6.3929,3.8335,1.9,.55],shoulder:["\u80A9",9.1,9.7,9.0217,4.9655,2.03,.55],elbow:["\u8098",9.1,9.7,8.8717,4.2455,2.03,.25],wrist:["\u624B\u9996",6.7,7.04,6.4529,3.8335,1.86,.46],waist:["\u8170",13,13.46,12.511,8.9,1.83,1.13],hip:["\u80A1\u95A2\u7BC0",10.7,11.3,10.3809,5.7735,2.03,1.15],knee:["\u819D",10.7,11.3,10.3909,5.7735,2.03,1.2],ankle:["\u8DB3\u9996",7.9,8.26,7.5773,4.3195,1.85,.87]},A0=[["z+","\u4E0A\u3078 \uFF0BZ"],["z-","\u4E0B\u3078 \u2212Z"],["x+","\u53F3\u3078 \uFF0BX"],["x-","\u5DE6\u3078 \u2212X"],["y+","\u5965\u3078 \uFF0BY"],["y-","\u624B\u524D\u3078 \u2212Y"]],cn=n=>"xyz".indexOf(n[0])});function Tt(n,e,t=0){if(!Number.isFinite(t)||t<0||t>1e4)throw Error("\u8170\u3092\u4E0B\u3052\u308B\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let i=new Map([["main",new Me().makeTranslation(0,0,-t)]]),r=new Map(n.map(a=>[a.key,a]));function o(a,c=0){if(i.has(a))return i.get(a);let u=r.get(a);if(!u||c>=n.length)throw Error("\u90E8\u54C1\u306E\u89AA\u5B50\u95A2\u4FC2\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let h=o(u.joint?.parent||u.owner||"main",c+1).clone();if(u.joint&&e[a]){let d=un(u.joint.spec),p=d.center,m=new B(...d.n),g=new B().setComponent(cn(d.facing),d.facing[1]==="+"?1:-1),y=[m.clone().cross(g).normalize(),g,m];h.multiply(new Me().makeTranslation(...p));for(let[M,S]of y.entries()){let T=e[a][M]??0;if(!Number.isFinite(T)||Math.abs(T)>180)throw Error("\u95A2\u7BC0\u306E\u89D2\u5EA6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");h.multiply(new Me().makeRotationAxis(S,T*Math.PI/180))}h.multiply(new Me().makeTranslation(...p.map(M=>-M)))}return i.set(a,h),h}return n.map(a=>o(a.key))}function fn(n,e){let t={};for(let[i,r]of Object.entries(n)){if(!e.some(o=>o.key===i&&o.joint)||!Array.isArray(r)||r.length!==3||r.some(o=>!Number.isFinite(o)||Math.abs(o)>90))throw Error("\u52D5\u304B\u3059\u95A2\u7BC0\u3068\u89D2\u5EA6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");r.some(o=>o!==0)&&(t[i]=r.slice())}return t}var T0,ai=W(()=>{Ge();Gi();T0=["shirt","flankR","flankL","pack","hat"]});var df,Wb,O0,ki,li,zi=W(()=>{df="transparent",Wb="#f0f4f8",O0=df+":",ki=n=>typeof n=="string"&&(n===df||n.startsWith(O0)),li=n=>n===df?Wb:ki(n)?n.slice(O0.length):n});var G0=W(()=>{zi()});function z0(n,e=[]){let t=new Map(n.map((c,u)=>[c.key,u])),i=new Set(e);if(!t.has("main")||!n.some(c=>c.joint)||t.size!==n.length)throw Error("\u7403\u4F53\u95A2\u7BC0\u306E\u3042\u308B\u4F5C\u54C1\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");if(i.size!==e.length||[...i].some(c=>!n[t.get(c)]?.joint))throw Error("\u6B8B\u3059\u95A2\u7BC0\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let r=["main",...n.filter(c=>i.has(c.key)).map(c=>c.key)],o=r.map(c=>({key:c,name:n[t.get(c)].name||c,instances:[]})),a=n.map((c,u)=>{let h=c,d=0;for(;h.key!=="main"&&!i.has(h.key);)if(h=n[t.get(h.joint?.parent||h.owner||"main")],!h||++d>=n.length)throw Error("\u95A2\u7BC0\u30FB\u88C5\u98FE\u306E\u53D6\u308A\u4ED8\u3051\u5148\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let p=r.indexOf(h.key);return o[p].instances.push(u),p});for(let c of o){if(c.key==="main")continue;let u=n[t.get(c.key)],h=o[a[t.get(u.joint.parent)]];if(!h||h===c)throw Error("\u7403\u3068\u53D7\u3051\u306E\u7D44\u307F\u5408\u308F\u305B\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");c.parent=h.key}return{live:i,groups:o,at:a,byKey:t}}var U0=W(()=>{G0();zi()});async function Yb(n={}){var e,t=n,i=!!globalThis.window,r=!!globalThis.WorkerGlobalScope,o=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(o){let{createRequire:v}=await import("node:module");var a=v(import.meta.url)}var c=!1;t.setup=function(){if(c)return;c=!0,t.initTBB();function v(G,Z,ee=(re=>re)){if(Z)for(let re of Z)G.push_back(ee(re));return G}function b(G,Z=(ee=>ee)){let ee=[],re=G.size();for(let pe=0;pe<re;pe++)ee.push(Z(G.get(pe)));return ee}function R(G,Z=(ee=>ee)){let ee=[],re=G.size();for(let pe=0;pe<re;pe++){let we=G.get(pe),Le=we.size(),et=[];for(let qe=0;qe<Le;qe++)et.push(Z(we.get(qe)));ee.push(et)}return ee}function L(G){return G[0].length<3&&(G=[G]),v(new t.Vector2_vec2,G,Z=>v(new t.Vector_vec2,Z,ee=>ee instanceof Array?{x:ee[0],y:ee[1]}:ee))}function X(G){for(let Z=0;Z<G.size();Z++)G.get(Z).delete();G.delete()}function j(G){return G[0]instanceof Array?{x:G[0][0],y:G[0][1]}:typeof G[0]=="number"?{x:G[0]||0,y:G[1]||0}:G[0]}function J(G){return G[0]instanceof Array?{x:G[0][0],y:G[0][1],z:G[0][2]}:typeof G[0]=="number"?{x:G[0]||0,y:G[1]||0,z:G[2]||0}:G[0]}function K(G){return G=="EvenOdd"?0:G=="NonZero"?1:G=="Negative"?3:2}function ne(G){return G=="Round"?1:G=="Miter"?2:0}let se=t.CrossSection;function le(G,Z="Positive"){if(G instanceof se)return G;{let ee=L(G),re=new se(ee,K(Z));return X(ee),re}}t.CrossSection.prototype.translate=function(...G){return this._Translate(j(G))},t.CrossSection.prototype.scale=function(G){return typeof G=="number"?this._Scale({x:G,y:G}):this._Scale(j([G]))},t.CrossSection.prototype.mirror=function(G){return this._Mirror(j([G]))},t.CrossSection.prototype.warp=function(G){let Z=vi(function(re){let pe=vt(re,"double"),we=vt(re+8,"double"),Le=[pe,we];G(Le),Gn(re,Le[0],"double"),Gn(re+8,Le[1],"double")},"vi"),ee=this._Warp(Z);return Mi(Z),ee},t.CrossSection.prototype.decompose=function(){let G=this._Decompose(),Z=b(G);return G.delete(),Z},t.CrossSection.prototype.bounds=function(){let G=this._Bounds();return{min:["x","y"].map(Z=>G.min[Z]),max:["x","y"].map(Z=>G.max[Z])}},t.CrossSection.prototype.offset=function(G,Z="Round",ee=2,re=0){return this._Offset(G,ne(Z),ee,re)},t.CrossSection.prototype.simplify=function(G=1e-6){return this._Simplify(G)},t.CrossSection.prototype.extrude=function(G,Z=0,ee=0,re=[1,1],pe=!1){re=j([re]);let we=t._Extrude(this._ToPolygons(),G,Z,ee,re);return pe?we.translate([0,0,-G/2]):we},t.CrossSection.prototype.revolve=function(G=0,Z=360){return t._Revolve(this._ToPolygons(),G,Z)},t.CrossSection.prototype.add=function(G){return this._add(le(G))},t.CrossSection.prototype.subtract=function(G){return this._subtract(le(G))},t.CrossSection.prototype.intersect=function(G){return this._intersect(le(G))},t.CrossSection.prototype.toPolygons=function(){let G=this._ToPolygons(),Z=R(G,ee=>[ee.x,ee.y]);return G.delete(),Z},t.Manifold.prototype.smoothOut=function(G=52.5,Z=0){return this._SmoothOut(G,Z)},t.Manifold.prototype.warp=function(G){let Z=vi(function(pe){let we=vt(pe,"double"),Le=vt(pe+8,"double"),et=vt(pe+16,"double"),qe=[we,Le,et];G(qe),Gn(pe,qe[0],"double"),Gn(pe+8,qe[1],"double"),Gn(pe+16,qe[2],"double")},"vi"),ee=this._Warp(Z);Mi(Z);let re=ee.status();if(re!=="NoError")throw new t.ManifoldError(re);return ee},t.Manifold.prototype.warpBatch=function(G){let Z=vi(function(pe,we){let Le=t.HEAPF64??$;if(!Le)throw new Error("WASM heap is not initialized (HEAPF64 unavailable)");let et=new Float64Array(Le.buffer,pe,we*3);G(et,we)},"vii"),ee=this._WarpBatch(Z);Mi(Z);let re=ee.status();if(re!=="NoError")throw new t.ManifoldError(re);return ee},t.Manifold.prototype.calculateNormals=function(G=0,Z=52.5){return this._CalculateNormals(G,Z)},t.Manifold.prototype.smoothByNormals=function(G=0){return this._SmoothByNormals(G)},t.Manifold.prototype.setProperties=function(G,Z){let ee=this.numProp(),re=vi(function(we,Le,et){let qe=[];for(let tt=0;tt<G;++tt)qe[tt]=vt(we+8*tt,"double");let dn=[];for(let tt=0;tt<3;++tt)dn[tt]=vt(Le+8*tt,"double");let Vn=[];for(let tt=0;tt<ee;++tt)Vn[tt]=vt(et+8*tt,"double");Z(qe,dn,Vn);for(let tt=0;tt<G;++tt)Gn(we+8*tt,qe[tt],"double")},"viii"),pe=this._SetProperties(G,re);return Mi(re),pe},t.Manifold.prototype.translate=function(...G){return this._Translate(J(G))},t.Manifold.prototype.rotate=function(G,Z,ee){return Array.isArray(G)?this._Rotate(...G):this._Rotate(G,Z||0,ee||0)},t.Manifold.prototype.scale=function(G){return typeof G=="number"?this._Scale({x:G,y:G,z:G}):this._Scale(J([G]))},t.Manifold.prototype.mirror=function(G){return this._Mirror(J([G]))},t.Manifold.prototype.trimByPlane=function(G,Z=0){return this._TrimByPlane(J([G]),Z)},t.Manifold.prototype.slice=function(G=0){let Z=this._Slice(G),ee=new se(Z,K("Positive"));return X(Z),ee},t.Manifold.prototype.project=function(){let G=this._Project(),Z=new se(G,K("Positive"));return X(G),Z},t.Manifold.prototype.rayCast=function(G,Z){let ee=this._RayCast(J([G]),J([Z])),re=b(ee,pe=>({faceID:pe.faceID,distance:pe.distance,position:["x","y","z"].map(we=>pe.position[we]),normal:["x","y","z"].map(we=>pe.normal[we])}));return ee.delete(),re},t.Manifold.prototype.split=function(G){let Z=this._Split(G),ee=b(Z);return Z.delete(),ee},t.Manifold.prototype.splitByPlane=function(G,Z=0){let ee=this._SplitByPlane(J([G]),Z),re=b(ee);return ee.delete(),re},t.Manifold.prototype.decompose=function(){let G=this._Decompose(),Z=b(G);return G.delete(),Z},t.Manifold.prototype.boundingBox=function(){let G=this._boundingBox();return{min:["x","y","z"].map(Z=>G.min[Z]),max:["x","y","z"].map(Z=>G.max[Z])}},t.Manifold.prototype.simplify=function(G=0){return this._Simplify(G)};class ue{constructor({numProp:Z=3,triVerts:ee=new Uint32Array,vertProperties:re=new Float32Array,mergeFromVert:pe,mergeToVert:we,runIndex:Le,runOriginalID:et,faceID:qe,halfedgeTangent:dn,runTransform:Vn,runFlags:tt,tolerance:yc=0}={}){this.numProp=Z,this.triVerts=ee,this.vertProperties=re,this.mergeFromVert=pe,this.mergeToVert=we,this.runIndex=Le,this.runOriginalID=et,this.faceID=qe,this.halfedgeTangent=dn,this.runTransform=Vn,this.runFlags=tt,this.tolerance=yc}get numTri(){return this.triVerts.length/3}get numVert(){return this.vertProperties.length/this.numProp}get numRun(){return this.runOriginalID.length}merge(){let{changed:Z,mesh:ee}=t._Merge(this);return Object.assign(this,{...ee}),Z}verts(Z){return this.triVerts.subarray(3*Z,3*(Z+1))}position(Z){return this.vertProperties.subarray(this.numProp*Z,this.numProp*Z+3)}extras(Z){return this.vertProperties.subarray(this.numProp*Z+3,this.numProp*(Z+1))}tangent(Z){return this.halfedgeTangent.subarray(4*Z,4*(Z+1))}transform(Z){let ee=new Array(16);for(let re of[0,1,2,3])for(let pe of[0,1,2])ee[4*re+pe]=this.runTransform[12*Z+3*re+pe];return ee[15]=1,ee}backside(Z){return this.runFlags!=null&&Z<this.runFlags.length&&(this.runFlags[Z]&1)!==0}hasNormals(Z){return this.runFlags!=null&&Z<this.runFlags.length&&(this.runFlags[Z]&2)!==0}}t.Mesh=ue,t.Manifold.prototype.getMesh=function(G=-1){return new ue(this._GetMeshJS(G))},t.ManifoldError=function(Z,...ee){let re="Unknown error";switch(Z){case"NonFiniteVertex":re="Non-finite vertex";break;case"NotManifold":re="Not manifold";break;case"VertexOutOfBounds":re="Vertex index out of bounds";break;case"PropertiesWrongLength":re="Properties have wrong length";break;case"MissingPositionProperties":re="Less than three properties";break;case"MergeVectorsDifferentLengths":re="Merge vectors have different lengths";break;case"MergeIndexOutOfBounds":re="Merge index out of bounds";break;case"TransformWrongLength":re="Transform vector has wrong length";break;case"RunIndexWrongLength":re="Run index vector has wrong length";break;case"FaceIDWrongLength":re="Face ID vector has wrong length";break;case"InvalidConstruction":re="Manifold constructed with invalid parameters";break;case"ResultTooLarge":re="Result exceeds maximum size";break;case"InvalidTangents":re="Invalid halfedge tangents";break}let pe=Error.apply(this,[re,...ee]);pe.name=this.name="ManifoldError",this.message=pe.message,this.stack=pe.stack,this.code=Z},t.ManifoldError.prototype=Object.create(Error.prototype,{constructor:{value:t.ManifoldError,writable:!0,configurable:!0}}),t.CrossSection=function(G,Z="Positive"){let ee=L(G),re=new se(ee,K(Z));return X(ee),re},t.CrossSection.ofPolygons=function(G,Z="Positive"){return new t.CrossSection(G,Z)},t.CrossSection.square=function(...G){let Z;G.length==0?Z={x:1,y:1}:typeof G[0]=="number"?Z={x:G[0],y:G[0]}:Z=j(G);let ee=G[1]||!1;return t._Square(Z,ee)},t.CrossSection.circle=function(G,Z=0){return t._Circle(G,Z)};function he(G){return function(...Z){Z.length==1&&(Z=Z[0]);let ee=new t.Vector_crossSection;for(let pe of Z)ee.push_back(le(pe));let re=t["_crossSection"+G](ee);return ee.delete(),re}}t.CrossSection.compose=he("Compose"),t.CrossSection.union=he("UnionN"),t.CrossSection.difference=he("DifferenceN"),t.CrossSection.intersection=he("IntersectionN");function me(G,Z){v(G,Z,ee=>ee instanceof Array?{x:ee[0],y:ee[1]}:ee)}t.CrossSection.hull=function(...G){G.length==1&&(G=G[0]);let Z=new t.Vector_vec2;for(let re of G)if(re instanceof se)t._crossSectionCollectVertices(Z,re);else if(re instanceof Array&&re.length==2&&typeof re[0]=="number")Z.push_back({x:re[0],y:re[1]});else if(re.x)Z.push_back(re);else{let we=re[0].length==2&&typeof re[0][0]=="number"||re[0].x?[re]:re;for(let Le of we)me(Z,Le)}let ee=t._crossSectionHullPoints(Z);return Z.delete(),ee},t.CrossSection.prototype=Object.create(se.prototype),Object.defineProperty(t.CrossSection,Symbol.hasInstance,{get:()=>G=>G instanceof se});let ge=t.Manifold;t.Manifold=function(G){let Z=new ge(G),ee=Z.status();if(ee!=="NoError")throw new t.ManifoldError(ee);return Z},t.Manifold.ofMesh=function(G){return new t.Manifold(G)},t.Manifold.tetrahedron=function(){return t._Tetrahedron()},t.Manifold.cube=function(...G){let Z;G.length==0?Z={x:1,y:1,z:1}:typeof G[0]=="number"?Z={x:G[0],y:G[0],z:G[0]}:Z=J(G);let ee=G[1]||!1;return t._Cube(Z,ee)},t.Manifold.cylinder=function(G,Z,ee=-1,re=0,pe=!1){return t._Cylinder(G,Z,ee,re,pe)},t.Manifold.sphere=function(G,Z=0){return t._Sphere(G,Z)},t.Manifold.smooth=function(G,Z=[]){let ee=new t.Vector_smoothness;v(ee,Z);let re=t._Smooth(G,ee);return ee.delete(),re},t.Manifold.extrude=function(G,Z,ee=0,re=0,pe=[1,1],we=!1){return(G instanceof se?G:t.CrossSection(G,"Positive")).extrude(Z,ee,re,pe,we)},t.Manifold.revolve=function(G,Z=0,ee=360){return(G instanceof se?G:t.CrossSection(G,"Positive")).revolve(Z,ee)},t.Manifold.reserveIDs=function(G){return t._ReserveIDs(G)};function ve(G){return function(...Z){Z.length==1&&(Z=Z[0]);let ee=new t.Vector_manifold;for(let pe of Z)ee.push_back(pe);let re=t["_manifold"+G+"N"](ee);return ee.delete(),re}}t.Manifold.union=ve("Union"),t.Manifold.compose=t.Manifold.union,t.Manifold.difference=ve("Difference"),t.Manifold.intersection=ve("Intersection"),t.Manifold.levelSet=function(G,Z,ee,re=0,pe=-1){let we={min:{x:Z.min[0],y:Z.min[1],z:Z.min[2]},max:{x:Z.max[0],y:Z.max[1],z:Z.max[2]}},Le=vi(function(qe){let dn=vt(qe,"double"),Vn=vt(qe+8,"double"),tt=vt(qe+16,"double");return G([dn,Vn,tt])},"di"),et=t._LevelSet(Le,we,ee,re,pe);return Mi(Le),et},t.ExecutionContext.prototype.fromMesh=function(G){return this._FromMesh(G)},t.ExecutionContext.prototype.smooth=function(G,Z=[]){let ee=new t.Vector_smoothness;v(ee,Z);let re=this._Smooth(G,ee);return ee.delete(),re},t.ExecutionContext.prototype.levelSet=function(G,Z,ee,re=0,pe=-1){let we={min:{x:Z.min[0],y:Z.min[1],z:Z.min[2]},max:{x:Z.max[0],y:Z.max[1],z:Z.max[2]}},Le=vi(function(qe){let dn=vt(qe,"double"),Vn=vt(qe+8,"double"),tt=vt(qe+16,"double");return G([dn,Vn,tt])},"di"),et=this._LevelSet(Le,we,ee,re,pe);return Mi(Le),et};function Ee(G,Z){v(G,Z,ee=>ee instanceof Array?{x:ee[0],y:ee[1],z:ee[2]}:ee)}t.Manifold.hull=function(...G){G.length==1&&(G=G[0]);let Z=new t.Vector_vec3;for(let re of G)re instanceof ge?t._manifoldCollectVertices(Z,re):re instanceof Array&&re.length==3&&typeof re[0]=="number"?Z.push_back({x:re[0],y:re[1],z:re[2]}):re.x?Z.push_back(re):Ee(Z,re);let ee=t._manifoldHullPoints(Z);return Z.delete(),ee},t.Manifold.prototype=Object.create(ge.prototype),Object.defineProperty(t.Manifold,Symbol.hasInstance,{get:()=>G=>G instanceof ge}),t.triangulate=function(G,Z=-1,ee=!0){let re=L(G),pe=b(t._Triangulate(re,Z,ee),we=>[we[0],we[1],we[2]]);return X(re),pe}};var u=[],h="./this.program",d=(v,b)=>{throw b},p=import.meta.url,m="";function g(v){return t.locateFile?t.locateFile(v,m):m+v}var y,M;if(o){var S=a("node:fs");p.startsWith("file:")&&(m=a("node:path").dirname(a("node:url").fileURLToPath(p))+"/"),M=v=>{v=C(v)?new URL(v):v;var b=S.readFileSync(v);return b},y=async(v,b=!0)=>{v=C(v)?new URL(v):v;var R=S.readFileSync(v,b?void 0:"utf8");return R},process.argv.length>1&&(h=process.argv[1].replace(/\\/g,"/")),u=process.argv.slice(2),d=(v,b)=>{throw process.exitCode=v,b}}else if(i||r){try{m=new URL(".",p).href}catch{}r&&(M=v=>{var b=new XMLHttpRequest;return b.open("GET",v,!1),b.responseType="arraybuffer",b.send(null),new Uint8Array(b.response)}),y=async v=>{if(C(v))return new Promise((R,L)=>{var X=new XMLHttpRequest;X.open("GET",v,!0),X.responseType="arraybuffer",X.onload=()=>{if(X.status==200||X.status==0&&X.response){R(X.response);return}L(X.status)},X.onerror=L,X.send(null)});var b=await fetch(v,{credentials:"same-origin"});if(b.ok)return b.arrayBuffer();throw new Error(b.status+" : "+b.url)}}var T=console.log.bind(console),E=console.error.bind(console),A,P=!1,C=v=>v.startsWith("file://"),F,N,D,O,k,Y,V,q,te,$,H,ae,fe=!1;function _e(){var v=vo.buffer;D=new Int8Array(v),k=new Int16Array(v),O=new Uint8Array(v),Y=new Uint16Array(v),V=new Int32Array(v),q=new Uint32Array(v),te=new Float32Array(v),$=new Float64Array(v),H=new BigInt64Array(v),ae=new BigUint64Array(v)}function xe(){if(t.preRun)for(typeof t.preRun=="function"&&(t.preRun=[t.preRun]);t.preRun.length;)Nl(t.preRun.shift());Bn(lo)}function be(){fe=!0,bi.J()}function Se(){if(t.postRun)for(typeof t.postRun=="function"&&(t.postRun=[t.postRun]);t.postRun.length;)Ll(t.postRun.shift());Bn(On)}function Fe(v){t.onAbort?.(v),v="Aborted("+v+")",E(v),P=!0,v+=". Build with -sASSERTIONS for more info.";var b=new WebAssembly.RuntimeError(v);throw N?.(b),b}var Ve;function He(){return t.locateFile?g("manifold.wasm"):new URL("manifold.wasm",import.meta.url).href}function Pt(v){if(v==Ve&&A)return new Uint8Array(A);if(M)return M(v);throw"both async and sync fetching of the wasm failed"}async function rn(v){if(!A)try{var b=await y(v);return new Uint8Array(b)}catch{}return Pt(v)}async function Ct(v,b){try{var R=await rn(v),L=await WebAssembly.instantiate(R,b);return L}catch(X){E(`failed to asynchronously prepare wasm: ${X}`),Fe(X)}}async function Gt(v,b,R){if(!v&&!C(b)&&!o)try{var L=fetch(b,{credentials:"same-origin"}),X=await WebAssembly.instantiateStreaming(L,R);return X}catch(j){E(`wasm streaming compile failed: ${j}`),E("falling back to ArrayBuffer instantiation")}return Ct(b,R)}function Lt(){var v={a:_y};return v}async function mt(){function v(j,J){return bi=j.exports,bi=gy(bi),my(bi),_e(),bi}function b(j){return v(j.instance)}var R=Lt();if(t.instantiateWasm)return new Promise((j,J)=>{t.instantiateWasm(R,(K,ne)=>{j(v(K,ne))})});Ve??=He();var L=await Gt(A,Ve,R),X=b(L);return X}class kt{name="ExitStatus";constructor(b){this.message=`Program terminated with exit(${b})`,this.status=b}}var Bn=v=>{for(;v.length>0;)v.shift()(t)},On=[],Ll=v=>On.push(v),lo=[],Nl=v=>lo.push(v);function vt(v,b="i8"){switch(b.endsWith("*")&&(b="*"),b){case"i1":return D[v>>>0];case"i8":return D[v>>>0];case"i16":return k[v>>>1>>>0];case"i32":return V[v>>>2>>>0];case"i64":return H[v>>>3>>>0];case"float":return te[v>>>2>>>0];case"double":return $[v>>>3>>>0];case"*":return q[v>>>2>>>0];default:Fe(`invalid type for getValue: ${b}`)}}var Dl=!0;function Gn(v,b,R="i8"){switch(R.endsWith("*")&&(R="*"),R){case"i1":D[v>>>0]=b;break;case"i8":D[v>>>0]=b;break;case"i16":k[v>>>1>>>0]=b;break;case"i32":V[v>>>2>>>0]=b;break;case"i64":H[v>>>3>>>0]=BigInt(b);break;case"float":te[v>>>2>>>0]=b;break;case"double":$[v>>>3>>>0]=b;break;case"*":q[v>>>2>>>0]=b;break;default:Fe(`invalid type for setValue: ${R}`)}}class Bl{constructor(b){this.excPtr=b,this.ptr=b-24}set_type(b){q[this.ptr+4>>>2>>>0]=b}get_type(){return q[this.ptr+4>>>2>>>0]}set_destructor(b){q[this.ptr+8>>>2>>>0]=b}get_destructor(){return q[this.ptr+8>>>2>>>0]}set_caught(b){b=b?1:0,D[this.ptr+12>>>0]=b}get_caught(){return D[this.ptr+12>>>0]!=0}set_rethrown(b){b=b?1:0,D[this.ptr+13>>>0]=b}get_rethrown(){return D[this.ptr+13>>>0]!=0}init(b,R){this.set_adjusted_ptr(0),this.set_type(b),this.set_destructor(R)}set_adjusted_ptr(b){q[this.ptr+16>>>2>>>0]=b}get_adjusted_ptr(){return q[this.ptr+16>>>2>>>0]}}var co=0,Ol=0;function Gl(v,b,R){v>>>=0,b>>>=0,R>>>=0;var L=new Bl(v);throw L.init(b,R),co=v,Ol++,co}var kl=()=>Fe(""),qi={},ss=v=>{for(;v.length;){var b=v.pop(),R=v.pop();R(b)}};function mi(v){return this.fromWireType(q[v>>>2>>>0])}var kn={},_n={},ji={},zl=class extends Error{constructor(b){super(b),this.name="InternalError"}},Ji=v=>{throw new zl(v)},hn=(v,b,R)=>{v.forEach(K=>ji[K]=b);function L(K){var ne=R(K);ne.length!==v.length&&Ji("Mismatched type converter count");for(var se=0;se<v.length;++se)gt(v[se],ne[se])}var X=new Array(b.length),j=[],J=0;for(let[K,ne]of b.entries())_n.hasOwnProperty(ne)?X[K]=_n[ne]:(j.push(ne),kn.hasOwnProperty(ne)||(kn[ne]=[]),kn[ne].push(()=>{X[K]=_n[ne],++J,J===j.length&&L(X)}));j.length===0&&L(X)},Ul=function(v){v>>>=0;var b=qi[v];delete qi[v];var R=b.rawConstructor,L=b.rawDestructor,X=b.fields,j=X.map(J=>J.getterReturnType).concat(X.map(J=>J.setterArgumentType));hn([v],j,J=>{var K={};for(var[ne,se]of X.entries()){let le=J[ne],ue=se.getter,he=se.getterContext,me=J[ne+X.length],ge=se.setter,ve=se.setterContext;K[se.fieldName]={read:Ee=>le.fromWireType(ue(he,Ee)),write:(Ee,G)=>{var Z=[];ge(ve,Ee,me.toWireType(Z,G)),ss(Z)},optional:le.optional}}return[{name:b.name,fromWireType:le=>{var ue={};for(var he in K)ue[he]=K[he].read(le);return L(le),ue},toWireType:(le,ue)=>{for(var he in K)if(!(he in ue)&&!K[he].optional)throw new TypeError(`Missing field: "${he}"`);var me=R();for(he in K)K[he].write(me,ue[he]);return le!==null&&le.push(L,me),me},readValueFromPointer:mi,destructorFunction:L}]})},it=v=>{v>>>=0;for(var b="";;){var R=O[v++>>>0];if(!R)return b;b+=String.fromCharCode(R)}},_i=class extends Error{constructor(b){super(b),this.name="BindingError"}},De=v=>{throw new _i(v)};function Xl(v,b,R={}){var L=b.name;if(v||De(`type "${L}" must have a positive integer typeid pointer`),_n.hasOwnProperty(v)){if(R.ignoreDuplicateRegistrations)return;De(`Cannot register type '${L}' twice`)}if(_n[v]=b,delete ji[v],kn.hasOwnProperty(v)){var X=kn[v];delete kn[v],X.forEach(j=>j())}}function gt(v,b,R={}){return Xl(v,b,R)}var uo=(v,b,R)=>{switch(b){case 1:return R?L=>D[L>>>0]:L=>O[L>>>0];case 2:return R?L=>k[L>>>1>>>0]:L=>Y[L>>>1>>>0];case 4:return R?L=>V[L>>>2>>>0]:L=>q[L>>>2>>>0];case 8:return R?L=>H[L>>>3>>>0]:L=>ae[L>>>3>>>0];default:throw new TypeError(`invalid integer width (${b}): ${v}`)}},Vl=function(v,b,R,L,X){v>>>=0,b>>>=0,R>>>=0,b=it(b);let j=L===0n,J=K=>K;if(j){let K=R*8;J=ne=>BigInt.asUintN(K,ne),X=J(X)}gt(v,{name:b,fromWireType:J,toWireType:(K,ne)=>(typeof ne=="number"&&(ne=BigInt(ne)),ne),readValueFromPointer:uo(b,R,!j),destructorFunction:null})};function Hl(v,b,R,L){v>>>=0,b>>>=0,b=it(b),gt(v,{name:b,fromWireType:function(X){return!!X},toWireType:function(X,j){return j?R:L},readValueFromPointer:function(X){return this.fromWireType(O[X>>>0])},destructorFunction:null})}var Wl=v=>({count:v.count,deleteScheduled:v.deleteScheduled,preservePointerOnDelete:v.preservePointerOnDelete,ptr:v.ptr,ptrType:v.ptrType,smartPtr:v.smartPtr,smartPtrType:v.smartPtrType}),os=v=>{function b(R){return R.$$.ptrType.registeredClass.name}De(b(v)+" instance already deleted")},as=!1,fo=v=>{},Yl=v=>{v.smartPtr?v.smartPtrType.rawDestructor(v.smartPtr):v.ptrType.registeredClass.rawDestructor(v.ptr)},ho=v=>{v.count.value-=1;var b=v.count.value===0;b&&Yl(v)},gi=v=>globalThis.FinalizationRegistry?(as=new FinalizationRegistry(b=>{ho(b.$$)}),gi=b=>{var R=b.$$,L=!!R.smartPtr;if(L){var X={$$:R};as.register(b,X,b)}return b},fo=b=>as.unregister(b),gi(v)):(gi=b=>b,v),$i=[],Zl=()=>{for(;$i.length;){var v=$i.pop();v.$$.deleteScheduled=!1,v.delete()}},po,ql=()=>{let v=Ki.prototype;Object.assign(v,{isAliasOf(R){if(!(this instanceof Ki)||!(R instanceof Ki))return!1;var L=this.$$.ptrType.registeredClass,X=this.$$.ptr;R.$$=R.$$;for(var j=R.$$.ptrType.registeredClass,J=R.$$.ptr;L.baseClass;)X=L.upcast(X),L=L.baseClass;for(;j.baseClass;)J=j.upcast(J),j=j.baseClass;return L===j&&X===J},clone(){if(this.$$.ptr||os(this),this.$$.preservePointerOnDelete)return this.$$.count.value+=1,this;var R=gi(Object.create(Object.getPrototypeOf(this),{$$:{value:Wl(this.$$)}}));return R.$$.count.value+=1,R.$$.deleteScheduled=!1,R},delete(){this.$$.ptr||os(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&De("Object already scheduled for deletion"),fo(this),ho(this.$$),this.$$.preservePointerOnDelete||(this.$$.smartPtr=void 0,this.$$.ptr=void 0)},isDeleted(){return!this.$$.ptr},deleteLater(){return this.$$.ptr||os(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&De("Object already scheduled for deletion"),$i.push(this),$i.length===1&&po&&po(Zl),this.$$.deleteScheduled=!0,this}});let b=Symbol.dispose;b&&(v[b]=v.delete)};function Ki(){}var Qi=(v,b)=>Object.defineProperty(b,"name",{value:v}),mo={},_o=(v,b,R)=>{if(v[b].overloadTable===void 0){var L=v[b];v[b]=function(...X){return v[b].overloadTable.hasOwnProperty(X.length)||De(`Function '${R}' called with an invalid number of arguments (${X.length}) - expects one of (${v[b].overloadTable})!`),v[b].overloadTable[X.length].apply(this,X)},v[b].overloadTable=[],v[b].overloadTable[L.argCount]=L}},yi=(v,b,R)=>{t.hasOwnProperty(v)?((R===void 0||t[v].overloadTable!==void 0&&t[v].overloadTable[R]!==void 0)&&De(`Cannot register public name '${v}' twice`),_o(t,v,v),t[v].overloadTable.hasOwnProperty(R)&&De(`Cannot register multiple overloads of a function with the same number of arguments (${R})!`),t[v].overloadTable[R]=b):(t[v]=b,t[v].argCount=R)},jl=48,Jl=57,$l=v=>{v=v.replace(/[^a-zA-Z0-9_]/g,"$");var b=v.charCodeAt(0);return b>=jl&&b<=Jl?`_${v}`:v};function Kl(v,b,R,L,X,j,J,K){this.name=v,this.constructor=b,this.instancePrototype=R,this.rawDestructor=L,this.baseClass=X,this.getActualType=j,this.upcast=J,this.downcast=K,this.pureVirtualFunctions=[]}var gn=(v,b,R)=>{for(;b!==R;)b.upcast||De(`Expected null or instance of ${R.name}, got an instance of ${b.name}`),v=b.upcast(v),b=b.baseClass;return v},er=v=>{if(v===null)return"null";var b=typeof v;return b==="object"||b==="array"||b==="function"?v.toString():""+v};function Ql(v,b){if(b===null)return this.isReference&&De(`null is not a valid ${this.name}`),0;b.$$||De(`Cannot pass "${er(b)}" as a ${this.name}`),b.$$.ptr||De(`Cannot pass deleted object as a pointer of type ${this.name}`);var R=b.$$.ptrType.registeredClass,L=gn(b.$$.ptr,R,this.registeredClass);return L}function ec(v,b){var R;if(b===null)return this.isReference&&De(`null is not a valid ${this.name}`),this.isSmartPointer?(R=this.rawConstructor(),v!==null&&v.push(this.rawDestructor,R),R):0;(!b||!b.$$)&&De(`Cannot pass "${er(b)}" as a ${this.name}`),b.$$.ptr||De(`Cannot pass deleted object as a pointer of type ${this.name}`),!this.isConst&&b.$$.ptrType.isConst&&De(`Cannot convert argument of type ${b.$$.smartPtrType?b.$$.smartPtrType.name:b.$$.ptrType.name} to parameter type ${this.name}`);var L=b.$$.ptrType.registeredClass;if(R=gn(b.$$.ptr,L,this.registeredClass),this.isSmartPointer)switch(b.$$.smartPtr===void 0&&De("Passing raw pointer to smart pointer is illegal"),this.sharingPolicy){case 0:b.$$.smartPtrType===this?R=b.$$.smartPtr:De(`Cannot convert argument of type ${b.$$.smartPtrType?b.$$.smartPtrType.name:b.$$.ptrType.name} to parameter type ${this.name}`);break;case 1:R=b.$$.smartPtr;break;case 2:if(b.$$.smartPtrType===this)R=b.$$.smartPtr;else{var X=b.clone();R=this.rawShare(R,I.toHandle(()=>X.delete())),v!==null&&v.push(this.rawDestructor,R)}break;default:De("Unsupported sharing policy")}return R}function tc(v,b){if(b===null)return this.isReference&&De(`null is not a valid ${this.name}`),0;b.$$||De(`Cannot pass "${er(b)}" as a ${this.name}`),b.$$.ptr||De(`Cannot pass deleted object as a pointer of type ${this.name}`),b.$$.ptrType.isConst&&De(`Cannot convert argument of type ${b.$$.ptrType.name} to parameter type ${this.name}`);var R=b.$$.ptrType.registeredClass,L=gn(b.$$.ptr,R,this.registeredClass);return L}var go=(v,b,R)=>{if(b===R)return v;if(R.baseClass===void 0)return null;var L=go(v,b,R.baseClass);return L===null?null:R.downcast(L)},nc={},zn=(v,b)=>{for(b===void 0&&De("ptr should not be undefined");v.baseClass;)b=v.upcast(b),v=v.baseClass;return b},ic=(v,b)=>(b=zn(v,b),nc[b]),tr=(v,b)=>{(!b.ptrType||!b.ptr)&&Ji("makeClassHandle requires ptr and ptrType");var R=!!b.smartPtrType,L=!!b.smartPtr;return R!==L&&Ji("Both smartPtrType and smartPtr must be specified"),b.count={value:1},gi(Object.create(v,{$$:{value:b,writable:!0}}))};function rc(v){var b=this.getPointee(v);if(!b)return this.destructor(v),null;var R=ic(this.registeredClass,b);if(R!==void 0){if(R.$$.count.value===0)return R.$$.ptr=b,R.$$.smartPtr=v,R.clone();var L=R.clone();return this.destructor(v),L}function X(){return this.isSmartPointer?tr(this.registeredClass.instancePrototype,{ptrType:this.pointeeType,ptr:b,smartPtrType:this,smartPtr:v}):tr(this.registeredClass.instancePrototype,{ptrType:this,ptr:v})}var j=this.registeredClass.getActualType(b),J=mo[j];if(!J)return X.call(this);var K;this.isConst?K=J.constPointerType:K=J.pointerType;var ne=go(b,this.registeredClass,K.registeredClass);return ne===null?X.call(this):this.isSmartPointer?tr(K.registeredClass.instancePrototype,{ptrType:K,ptr:ne,smartPtrType:this,smartPtr:v}):tr(K.registeredClass.instancePrototype,{ptrType:K,ptr:ne})}var sc=()=>{Object.assign(nr.prototype,{getPointee(v){return this.rawGetPointee&&(v=this.rawGetPointee(v)),v},destructor(v){this.rawDestructor?.(v)},readValueFromPointer:mi,fromWireType:rc})};function nr(v,b,R,L,X,j,J,K,ne,se,le){this.name=v,this.registeredClass=b,this.isReference=R,this.isConst=L,this.isSmartPointer=X,this.pointeeType=j,this.sharingPolicy=J,this.rawGetPointee=K,this.rawConstructor=ne,this.rawShare=se,this.rawDestructor=le,!X&&b.baseClass===void 0?L?(this.toWireType=Ql,this.destructorFunction=null):(this.toWireType=tc,this.destructorFunction=null):this.toWireType=ec}var yo=(v,b,R)=>{t.hasOwnProperty(v)||Ji("Replacing nonexistent public symbol"),t[v].overloadTable!==void 0&&R!==void 0?t[v].overloadTable[R]=b:(t[v]=b,t[v].argCount=R)},ir=v=>cs.get(v),oc=(v,b,R=[],L=!1)=>{var X=ir(b),j=X(...R);function J(K){return v[0]=="p"?K>>>0:K}return J(j)},ac=(v,b,R=!1)=>(...L)=>oc(v,b,L,R),Je=(v,b,R=!1)=>{v=it(v);function L(){if(v.includes("p"))return ac(v,b,R);var j=ir(b);return j}var X=L();return typeof X!="function"&&De(`unknown function pointer with signature ${v}: ${b}`),X};class lc extends Error{}var xo=v=>{var b=Yh(v),R=it(b);return yn(b),R},rr=(v,b)=>{var R=[],L={};function X(j){if(!L[j]&&!_n[j]){if(ji[j]){ji[j].forEach(X);return}R.push(j),L[j]=!0}}throw b.forEach(X),new lc(`${v}: `+R.map(xo).join([", "]))};function Pe(v,b,R,L,X,j,J,K,ne,se,le,ue,he){v>>>=0,b>>>=0,R>>>=0,L>>>=0,X>>>=0,j>>>=0,J>>>=0,K>>>=0,ne>>>=0,se>>>=0,le>>>=0,ue>>>=0,he>>>=0,le=it(le),j=Je(X,j),K&&=Je(J,K),se&&=Je(ne,se),he=Je(ue,he);var me=$l(le);yi(me,function(){rr(`Cannot construct ${le} due to unbound types`,[L])}),hn([v,b,R],L?[L]:[],ge=>{ge=ge[0];var ve,Ee;L?(ve=ge.registeredClass,Ee=ve.instancePrototype):Ee=Ki.prototype;var G=Qi(le,function(...Le){if(Object.getPrototypeOf(this)!==Z)throw new _i(`Use 'new' to construct ${le}`);if(ee.constructor_body===void 0)throw new _i(`${le} has no accessible constructor`);var et=ee.constructor_body[Le.length];if(et===void 0)throw new _i(`Tried to invoke ctor of ${le} with invalid number of parameters (${Le.length}) - expected (${Object.keys(ee.constructor_body).toString()}) parameters instead!`);return et.apply(this,Le)}),Z=Object.create(Ee,{constructor:{value:G}});G.prototype=Z;var ee=new Kl(le,G,Z,he,ve,j,K,se);ee.baseClass&&(ee.baseClass.__derivedClasses??=[],ee.baseClass.__derivedClasses.push(ee));var re=new nr(le,ee,!0,!1,!1),pe=new nr(le+"*",ee,!1,!1,!1),we=new nr(le+" const*",ee,!1,!0,!1);return mo[v]={pointerType:pe,constPointerType:we},yo(me,G),[re,pe,we]})}var sr=(v,b)=>{for(var R=[],L=0;L<v;L++)R.push(q[b+L*4>>>2>>>0]);return R};function cc(v){for(var b=1;b<v.length;++b)if(v[b]!==null&&v[b].destructorFunction===void 0)return!0;return!1}var uc={ftf:function(b,R,L,X,j,J,K){return function(){var ne=L(X),se=J(ne);return se}},tffn:function(b,R,L,X,j,J,K){return function(){var ne=K(null,this);L(X,ne)}},ttfn:function(b,R,L,X,j,J,K){return function(){var ne=K(null,this),se=L(X,ne),le=J(se);return le}},ttfnn:function(b,R,L,X,j,J,K,ne){return function(se){var le=K(null,this),ue=ne(null,se),he=L(X,le,ue),me=J(he);return me}},ttfnnn:function(b,R,L,X,j,J,K,ne,se){return function(le,ue){var he=K(null,this),me=ne(null,le),ge=se(null,ue),ve=L(X,he,me,ge),Ee=J(ve);return Ee}},ttfnntnnn:function(b,R,L,X,j,J,K,ne,se,le,ue,he,me){return function(ge,ve,Ee,G,Z){var ee=K(null,this),re=ne(null,ge),pe=se(null,ve),we=le(null,Ee),Le=ue(null,G),et=he(null,Z),qe=L(X,ee,re,pe,we,Le,et);me(pe);var dn=J(qe);return dn}},tffnt:function(b,R,L,X,j,J,K,ne,se){return function(le){var ue=K(null,this),he=ne(null,le);L(X,ue,he),se(he)}},tffnnt:function(b,R,L,X,j,J,K,ne,se,le){return function(ue,he){var me=K(null,this),ge=ne(null,ue),ve=se(null,he);L(X,me,ge,ve),le(ve)}},ttfnnt:function(b,R,L,X,j,J,K,ne,se,le){return function(ue,he){var me=K(null,this),ge=ne(null,ue),ve=se(null,he),Ee=L(X,me,ge,ve);le(ve);var G=J(Ee);return G}},tffnn:function(b,R,L,X,j,J,K,ne){return function(se){var le=K(null,this),ue=ne(null,se);L(X,le,ue)}},tffnnn:function(b,R,L,X,j,J,K,ne,se){return function(le,ue){var he=K(null,this),me=ne(null,le),ge=se(null,ue);L(X,he,me,ge)}},ftfnn:function(b,R,L,X,j,J,K,ne,se){return function(le,ue){var he=ne(null,le),me=se(null,ue),ge=L(X,he,me),ve=J(ge);return ve}},ttfnt:function(b,R,L,X,j,J,K,ne,se){return function(le){var ue=K(null,this),he=ne(null,le),me=L(X,ue,he);se(he);var ge=J(me);return ge}},ttfnnnnn:function(b,R,L,X,j,J,K,ne,se,le,ue){return function(he,me,ge,ve){var Ee=K(null,this),G=ne(null,he),Z=se(null,me),ee=le(null,ge),re=ue(null,ve),pe=L(X,Ee,G,Z,ee,re),we=J(pe);return we}},ftftn:function(b,R,L,X,j,J,K,ne,se,le){return function(ue,he){var me=ne(null,ue),ge=se(null,he),ve=L(X,me,ge);le(me);var Ee=J(ve);return Ee}},ftfn:function(b,R,L,X,j,J,K,ne){return function(se){var le=ne(null,se),ue=L(X,le),he=J(ue);return he}},fffnn:function(b,R,L,X,j,J,K,ne,se){return function(le,ue){var he=ne(null,le),me=se(null,ue);L(X,he,me)}},ttfntn:function(b,R,L,X,j,J,K,ne,se,le){return function(ue,he){var me=K(null,this),ge=ne(null,ue),ve=se(null,he),Ee=L(X,me,ge,ve);le(ge);var G=J(Ee);return G}},ttfnnnn:function(b,R,L,X,j,J,K,ne,se,le){return function(ue,he,me){var ge=K(null,this),ve=ne(null,ue),Ee=se(null,he),G=le(null,me),Z=L(X,ge,ve,Ee,G),ee=J(Z);return ee}},ttfntt:function(b,R,L,X,j,J,K,ne,se,le,ue){return function(he,me){var ge=K(null,this),ve=ne(null,he),Ee=se(null,me),G=L(X,ge,ve,Ee);le(ve),ue(Ee);var Z=J(G);return Z}},ftfnnnnn:function(b,R,L,X,j,J,K,ne,se,le,ue,he){return function(me,ge,ve,Ee,G){var Z=ne(null,me),ee=se(null,ge),re=le(null,ve),pe=ue(null,Ee),we=he(null,G),Le=L(X,Z,ee,re,pe,we),et=J(Le);return et}},ftfnnnnt:function(b,R,L,X,j,J,K,ne,se,le,ue,he,me){return function(ge,ve,Ee,G,Z){var ee=ne(null,ge),re=se(null,ve),pe=le(null,Ee),we=ue(null,G),Le=he(null,Z),et=L(X,ee,re,pe,we,Le);me(Le);var qe=J(et);return qe}},ftfnnn:function(b,R,L,X,j,J,K,ne,se,le){return function(ue,he,me){var ge=ne(null,ue),ve=se(null,he),Ee=le(null,me),G=L(X,ge,ve,Ee),Z=J(G);return Z}},ftfntnnn:function(b,R,L,X,j,J,K,ne,se,le,ue,he,me){return function(ge,ve,Ee,G,Z){var ee=ne(null,ge),re=se(null,ve),pe=le(null,Ee),we=ue(null,G),Le=he(null,Z),et=L(X,ee,re,pe,we,Le);me(re);var qe=J(et);return qe}},fffn:function(b,R,L,X,j,J,K,ne){return function(se){var le=ne(null,se);L(X,le)}},fff:function(b,R,L,X,j,J,K){return function(){L(X)}}};function fc(v,b,R,L){let X=[b?"t":"f",R?"t":"f",L?"t":"f"];for(let j=b?1:2;j<v.length;++j){let J=v[j],K="";J.destructorFunction===void 0?K="u":J.destructorFunction===null?K="n":K="t",X.push(K)}return X.join("")}function ls(v,b,R,L,X,j){var J=b.length;J<2&&De("argTypes array size mismatch! Must at least get return value and 'this' types!");for(var K=b[1]!==null&&R!==null,ne=cc(b),se=!b[0].isVoid,le=b[0],ue=b[1],he=[v,De,L,X,ss,le.fromWireType.bind(le),ue?.toWireType.bind(ue)],me=2;me<J;++me){var ge=b[me];he.push(ge.toWireType.bind(ge))}if(!ne)for(var me=K?1:2;me<b.length;++me)b[me].destructorFunction!==null&&he.push(b[me].destructorFunction);var ve=fc(b,K,se,j),Ee=uc[ve](...he);return Qi(v,Ee)}var s=function(v,b,R,L,X,j){v>>>=0,R>>>=0,L>>>=0,X>>>=0,j>>>=0;var J=sr(b,R);X=Je(L,X),hn([],[v],K=>{K=K[0];var ne=`constructor ${K.name}`;if(K.registeredClass.constructor_body===void 0&&(K.registeredClass.constructor_body=[]),K.registeredClass.constructor_body[b-1]!==void 0)throw new _i(`Cannot register multiple constructors with identical number of parameters (${b-1}) for class '${K.name}'! Overload resolution is currently only performed using the parameter count, not actual type info!`);return K.registeredClass.constructor_body[b-1]=()=>{rr(`Cannot construct ${K.name} due to unbound types`,J)},hn([],J,se=>(se.splice(1,0,null),K.registeredClass.constructor_body[b-1]=ls(ne,se,null,X,j),[])),[]})},l=v=>{v=v.trim();let b=v.indexOf("(");return b===-1?v:v.slice(0,b)},f=function(v,b,R,L,X,j,J,K,ne,se){v>>>=0,b>>>=0,L>>>=0,X>>>=0,j>>>=0,J>>>=0;var le=sr(R,L);b=it(b),b=l(b),j=Je(X,j,ne),hn([],[v],ue=>{ue=ue[0];var he=`${ue.name}.${b}`;b.startsWith("@@")&&(b=Symbol[b.substring(2)]),K&&ue.registeredClass.pureVirtualFunctions.push(b);function me(){rr(`Cannot call ${he} due to unbound types`,le)}var ge=ue.registeredClass.instancePrototype,ve=ge[b];return ve===void 0||ve.overloadTable===void 0&&ve.className!==ue.name&&ve.argCount===R-2?(me.argCount=R-2,me.className=ue.name,ge[b]=me):(_o(ge,b,he),ge[b].overloadTable[R-2]=me),hn([],le,Ee=>{var G=ls(he,Ee,ue,j,J,ne);return ge[b].overloadTable===void 0?(G.argCount=R-2,ge[b]=G):ge[b].overloadTable[R-2]=G,[]}),[]})},_=[],x=[0,1,,1,null,1,!0,1,!1,1];function w(v){v>>>=0,v>9&&--x[v+1]===0&&(x[v]=void 0,_.push(v))}var I={toValue:v=>(v||De(`Cannot use deleted val. handle = ${v}`),x[v]),toHandle:v=>{switch(v){case void 0:return 2;case null:return 4;case!0:return 6;case!1:return 8;default:{let b=_.pop()||x.length;return x[b]=v,x[b+1]=1,b}}}},z={name:"emscripten::val",fromWireType:v=>{var b=I.toValue(v);return w(v),b},toWireType:(v,b)=>I.toHandle(b),readValueFromPointer:mi,destructorFunction:null};function U(v){return v>>>=0,gt(v,z)}var Q=(v,b,R)=>{switch(b){case 1:return R?function(L){return this.fromWireType(D[L>>>0])}:function(L){return this.fromWireType(O[L>>>0])};case 2:return R?function(L){return this.fromWireType(k[L>>>1>>>0])}:function(L){return this.fromWireType(Y[L>>>1>>>0])};case 4:return R?function(L){return this.fromWireType(V[L>>>2>>>0])}:function(L){return this.fromWireType(q[L>>>2>>>0])};default:throw new TypeError(`invalid integer width (${b}): ${v}`)}};function oe(v){return v===0?"object":v===1?"number":"string"}function ie(v,b,R,L,X){v>>>=0,b>>>=0,R>>>=0,b=it(b);let j=oe(X);switch(j){case"object":{let se=function(){};se.values={},gt(v,{name:b,constructor:se,valueType:j,fromWireType:function(le){return this.constructor.values[le]},toWireType:(le,ue)=>ue.value,readValueFromPointer:Q(b,R,L),destructorFunction:null}),yi(b,se);break}case"number":{var J={};gt(v,{name:b,keysMap:J,valueType:j,fromWireType:se=>se,toWireType:(se,le)=>le,readValueFromPointer:Q(b,R,L),destructorFunction:null}),yi(b,J),delete t[b].argCount;break}case"string":{var K={},ne={},J={};gt(v,{name:b,valuesMap:K,reverseMap:ne,keysMap:J,valueType:j,fromWireType:function(le){return this.reverseMap[le]},toWireType:function(le,ue){return this.valuesMap[ue]},readValueFromPointer:Q(b,R,L),destructorFunction:null}),yi(b,J),delete t[b].argCount;break}}}var ce=(v,b)=>{var R=_n[v];return R===void 0&&De(`${b} has unknown type ${xo(v)}`),R};function ye(v,b,R){v>>>=0,b>>>=0;var L=ce(v,"enum");switch(b=it(b),L.valueType){case"object":{var X=L.constructor,j=Object.create(L.constructor.prototype,{value:{value:R},constructor:{value:Qi(`${L.name}_${b}`,function(){})}});X.values[R]=j,X[b]=j;break}case"number":{L.keysMap[b]=R;break}case"string":{L.valuesMap[b]=R,L.reverseMap[R]=b,L.keysMap[b]=b;break}}}var Ce=(v,b)=>{switch(b){case 4:return function(R){return this.fromWireType(te[R>>>2>>>0])};case 8:return function(R){return this.fromWireType($[R>>>3>>>0])};default:throw new TypeError(`invalid float width (${b}): ${v}`)}},Ie=function(v,b,R){v>>>=0,b>>>=0,R>>>=0,b=it(b),gt(v,{name:b,fromWireType:L=>L,toWireType:(L,X)=>X,readValueFromPointer:Ce(b,R),destructorFunction:null})};function Ze(v,b,R,L,X,j,J,K){v>>>=0,R>>>=0,L>>>=0,X>>>=0,j>>>=0;var ne=sr(b,R);v=it(v),v=l(v),X=Je(L,X,J),yi(v,function(){rr(`Cannot call ${v} due to unbound types`,ne)},b-1),hn([],ne,se=>{var le=[se[0],null].concat(se.slice(1));return yo(v,ls(v,le,null,X,j,J),b-1),[]})}var Mt=function(v,b,R,L,X){v>>>=0,b>>>=0,R>>>=0,b=it(b);let j=L===0,J=ne=>ne;if(j){var K=32-8*R;J=ne=>ne<<K>>>K,X=J(X)}gt(v,{name:b,fromWireType:J,toWireType:(ne,se)=>se,readValueFromPointer:uo(b,R,L!==0),destructorFunction:null})},Jt=(v,b,R)=>{let L=(X,j)=>{let J=0;return{next(){if(J>=X)return{done:!0};let K=J;return J++,{value:j(K),done:!1}},[Symbol.iterator](){return this}}};v[Symbol.iterator]||(v[Symbol.iterator]=function(){let X=this[b]();return L(X,j=>this[R](j))})},Un=function(v,b,R,L){v>>>=0,b>>>=0,R>>>=0,L>>>=0,R=it(R),L=it(L),hn([],[v,b],X=>{let j=X[0];return Jt(j.registeredClass.instancePrototype,R,L),[]})};function hc(v,b,R){v>>>=0,R>>>=0;var L=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array],X=L[b];function j(J){var K=q[J>>>2>>>0],ne=q[J+4>>>2>>>0];return new X(D.buffer,ne,K)}R=it(R),gt(v,{name:R,fromWireType:j,readValueFromPointer:j},{ignoreDuplicateRegistrations:!0})}var dc=Object.assign({optional:!0},z);function Xn(v,b){v>>>=0,b>>>=0,gt(v,dc)}var P1=(v,b,R,L)=>{if(R>>>=0,!(L>0))return 0;for(var X=R,j=R+L-1,J=0;J<v.length;++J){var K=v.codePointAt(J);if(K<=127){if(R>=j)break;b[R++>>>0]=K}else if(K<=2047){if(R+1>=j)break;b[R++>>>0]=192|K>>6,b[R++>>>0]=128|K&63}else if(K<=65535){if(R+2>=j)break;b[R++>>>0]=224|K>>12,b[R++>>>0]=128|K>>6&63,b[R++>>>0]=128|K&63}else{if(R+3>=j)break;b[R++>>>0]=240|K>>18,b[R++>>>0]=128|K>>12&63,b[R++>>>0]=128|K>>6&63,b[R++>>>0]=128|K&63,J++}}return b[R>>>0]=0,R-X},C1=(v,b,R)=>P1(v,O,b,R),I1=v=>{for(var b=0,R=0;R<v.length;++R){var L=v.charCodeAt(R);L<=127?b++:L<=2047?b+=2:L>=55296&&L<=57343?(b+=4,++R):b+=3}return b},zh=globalThis.TextDecoder&&new TextDecoder,Uh=(v,b,R,L)=>{var X=b+R;if(L)return X;for(;v[b]&&!(b>=X);)++b;return b},F1=(v,b=0,R,L)=>{b>>>=0;var X=Uh(v,b,R,L);if(X-b>16&&v.buffer&&zh)return zh.decode(v.subarray(b,X));for(var j="";b<X;){var J=v[b++];if(!(J&128)){j+=String.fromCharCode(J);continue}var K=v[b++]&63;if((J&224)==192){j+=String.fromCharCode((J&31)<<6|K);continue}var ne=v[b++]&63;if((J&240)==224?J=(J&15)<<12|K<<6|ne:J=(J&7)<<18|K<<12|ne<<6|v[b++]&63,J<65536)j+=String.fromCharCode(J);else{var se=J-65536;j+=String.fromCharCode(55296|se>>10,56320|se&1023)}}return j},R1=(v,b,R)=>(v>>>=0,v?F1(O,v,b,R):"");function L1(v,b){v>>>=0,b>>>=0,b=it(b);var R=!0;gt(v,{name:b,fromWireType(L){var X=q[L>>>2>>>0],j=L+4,J;if(R)J=R1(j,X,!0);else{J="";for(var K=0;K<X;++K)J+=String.fromCharCode(O[j+K>>>0])}return yn(L),J},toWireType(L,X){X instanceof ArrayBuffer&&(X=new Uint8Array(X));var j,J=typeof X=="string";J||ArrayBuffer.isView(X)&&X.BYTES_PER_ELEMENT==1||De("Cannot pass non-string to std::string"),R&&J?j=I1(X):j=X.length;var K=gc(4+j+1),ne=K+4;if(q[K>>>2>>>0]=j,J)if(R)C1(X,ne,j+1);else for(var se=0;se<j;++se){var le=X.charCodeAt(se);le>255&&(yn(K),De("String has UTF-16 code units that do not fit in 8 bits")),O[ne+se>>>0]=le}else O.set(X,ne>>>0);return L!==null&&L.push(yn,K),K},readValueFromPointer:mi,destructorFunction(L){yn(L)}})}var Xh=globalThis.TextDecoder?new TextDecoder("utf-16le"):void 0,N1=(v,b,R)=>{var L=v>>>1,X=Uh(Y,L,b/2,R);if(X-L>16&&Xh)return Xh.decode(Y.subarray(L>>>0,X>>>0));for(var j="",J=L;J<X;++J){var K=Y[J>>>0];j+=String.fromCharCode(K)}return j},D1=(v,b,R)=>{if(R??=2147483647,R<2)return 0;R-=2;for(var L=b,X=R<v.length*2?R/2:v.length,j=0;j<X;++j){var J=v.charCodeAt(j);k[b>>>1>>>0]=J,b+=2}return k[b>>>1>>>0]=0,b-L},B1=v=>v.length*2,O1=(v,b,R)=>{for(var L="",X=v>>>2,j=0;!(j>=b/4);j++){var J=q[X+j>>>0];if(!J&&!R)break;L+=String.fromCodePoint(J)}return L},G1=(v,b,R)=>{if(b>>>=0,R??=2147483647,R<4)return 0;for(var L=b,X=L+R-4,j=0;j<v.length;++j){var J=v.codePointAt(j);if(J>65535&&j++,V[b>>>2>>>0]=J,b+=4,b+4>X)break}return V[b>>>2>>>0]=0,b-L},k1=v=>{for(var b=0,R=0;R<v.length;++R){var L=v.codePointAt(R);L>65535&&R++,b+=4}return b};function z1(v,b,R){v>>>=0,b>>>=0,R>>>=0,R=it(R);var L,X,j;b===2?(L=N1,X=D1,j=B1):(L=O1,X=G1,j=k1),gt(v,{name:R,fromWireType:J=>{var K=q[J>>>2>>>0],ne=L(J+4,K*b,!0);return yn(J),ne},toWireType:(J,K)=>{typeof K!="string"&&De(`Cannot pass non-string to C++ string type ${R}`);var ne=j(K),se=gc(4+ne+b);return q[se>>>2>>>0]=ne/b,X(K,se+4,ne+b),J!==null&&J.push(yn,se),se},readValueFromPointer:mi,destructorFunction(J){yn(J)}})}function U1(v,b,R,L,X,j){v>>>=0,b>>>=0,R>>>=0,L>>>=0,X>>>=0,j>>>=0,qi[v]={name:it(b),rawConstructor:Je(R,L),rawDestructor:Je(X,j),fields:[]}}function X1(v,b,R,L,X,j,J,K,ne,se){v>>>=0,b>>>=0,R>>>=0,L>>>=0,X>>>=0,j>>>=0,J>>>=0,K>>>=0,ne>>>=0,se>>>=0,qi[v].fields.push({fieldName:it(b),getterReturnType:R,getter:Je(L,X),getterContext:j,setterArgumentType:J,setter:Je(K,ne),setterContext:se})}var V1=function(v,b){v>>>=0,b>>>=0,b=it(b),gt(v,{isVoid:!0,name:b,fromWireType:()=>{},toWireType:(R,L)=>{}})};function H1(v,b){v>>>=0,b>>>=0,v=I.toValue(v),b=I.toValue(b),v.set(b)}var pc=[],W1=v=>{var b=pc.length;return pc.push(v),b},Y1=(v,b)=>{for(var R=new Array(v),L=0;L<v;++L)R[L]=ce(q[b+L*4>>>2>>>0],`parameter ${L}`);return R},Z1=(v,b,R)=>{var L=[],X=v(L,R);return L.length&&(q[b>>>2>>>0]=I.toHandle(L)),X},q1={},Vh=v=>{var b=q1[v];return b===void 0?it(v):b},j1=function(v,b,R){b>>>=0;var L=8,[X,...j]=Y1(v,b),J=X.toWireType.bind(X),K=j.map(ue=>ue.readValueFromPointer.bind(ue));v--;var ne=new Array(v),se=(ue,he,me,ge)=>{for(var ve=0,Ee=0;Ee<v;++Ee)ne[Ee]=K[Ee](ge+ve),ve+=L;var G;switch(R){case 0:G=I.toValue(ue).apply(null,ne);break;case 2:G=Reflect.construct(I.toValue(ue),ne);break;case 3:G=ne[0];break;case 1:G=I.toValue(ue)[Vh(he)](...ne);break}return Z1(J,me,G)},le=`methodCaller<(${j.map(ue=>ue.name)}) => ${X.name}>`;return W1(Qi(le,se))};function J1(v,b){return v>>>=0,b>>>=0,v=I.toValue(v),b=I.toValue(b),v==b}function $1(v,b){return v>>>=0,b>>>=0,v=I.toValue(v),b=I.toValue(b),I.toHandle(v[b])}function K1(v){v>>>=0,v>9&&(x[v+1]+=1)}function Q1(v,b,R,L,X){return v>>>=0,b>>>=0,R>>>=0,L>>>=0,X>>>=0,pc[v](b,R,L,X)}function ey(v){return v>>>=0,I.toHandle(Vh(v))}function ty(){return I.toHandle({})}function ny(v){v>>>=0;var b=I.toValue(v);ss(b),w(v)}function iy(v,b,R){v>>>=0,b>>>=0,R>>>=0,v=I.toValue(v),b=I.toValue(b),R=I.toValue(R),v[b]=R}var ry=()=>4294901760,sy=(v,b)=>Math.ceil(v/b)*b,oy=v=>{var b=vo.buffer.byteLength,R=(v-b+65535)/65536|0;try{return vo.grow(R),_e(),1}catch{}};function ay(v){v>>>=0;var b=O.length,R=ry();if(v>R)return!1;for(var L=1;L<=4;L*=2){var X=b*(1+.2/L);X=Math.min(X,v+100663296);var j=Math.min(R,sy(Math.max(v,X),65536)),J=oy(j);if(J)return!0}return!1}var ly=(v,b)=>{if(xi)for(var R=v;R<v+b;R++){var L=ir(R);L&&xi.set(L,R)}},xi,cy=v=>(xi||(xi=new WeakMap,ly(0,cs.length)),xi.get(v)||0),mc=[],uy=()=>mc.length?mc.pop():cs.grow(1),_c=(v,b)=>cs.set(v,b),Hh=v=>{let b=v.length;return[b%128|128,b>>7,...v]},fy={i:127,p:127,j:126,f:125,d:124,e:111},Wh=v=>Hh(Array.from(v,b=>{var R=fy[b];return R})),hy=(v,b)=>{var R=Uint8Array.of(0,97,115,109,1,0,0,0,1,...Hh([1,96,...Wh(b.slice(1)),...Wh(b[0]==="v"?"":b[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),L=new WebAssembly.Module(R),X=new WebAssembly.Instance(L,{e:{f:v}}),j=X.exports.f;return j},vi=(v,b)=>{var R=cy(v);if(R)return R;var L=uy();try{_c(L,v)}catch(j){if(!(j instanceof TypeError))throw j;var X=hy(v,b);_c(L,X)}return xi.set(v,L),L},Mi=v=>{xi.delete(ir(v)),_c(v,null),mc.push(v)};if(ql(),sc(),t.noExitRuntime&&(Dl=t.noExitRuntime),t.print&&(T=t.print),t.printErr&&(E=t.printErr),t.wasmBinary&&(A=t.wasmBinary),t.arguments&&(u=t.arguments),t.thisProgram&&(h=t.thisProgram),t.preInit)for(typeof t.preInit=="function"&&(t.preInit=[t.preInit]);t.preInit.length>0;)t.preInit.shift()();t.addFunction=vi,t.removeFunction=Mi;var Yh,gc,yn,dy,py,vo,cs;function my(v){Yh=v.K,gc=v.M,yn=v.N,dy=vo=v.I,py=cs=v.L}var _y={l:Gl,C:kl,q:Ul,z:Vl,G:Hl,j:Pe,i:s,a:f,E:U,x:ie,d:ye,y:Ie,c:Ze,p:Mt,m:Un,h:hc,n:Xn,F:L1,w:z1,r:U1,k:X1,H:V1,u:H1,g:j1,b:w,o:J1,B:$1,t:K1,f:Q1,s:ey,A:ty,e:ny,v:iy,D:ay};function gy(v){v=Object.assign({},v);var b=L=>X=>L(X)>>>0,R=L=>()=>L()>>>0;return v.K=b(v.K),v.M=b(v.M),v._emscripten_stack_alloc=b(v._emscripten_stack_alloc),v.emscripten_stack_get_current=R(v.emscripten_stack_get_current),v}function yy(){xe();function v(){t.calledRun=!0,!P&&(be(),F?.(t),t.onRuntimeInitialized?.(),Se())}t.setStatus?(t.setStatus("Running..."),setTimeout(()=>{setTimeout(()=>t.setStatus(""),1),v()},1)):v()}var bi;return bi=await mt(),yy(),fe?e=t:e=new Promise((v,b)=>{F=v,N=b}),e}var X0,V0=W(()=>{X0=Yb});function mf(n,e,t=0){let i=Math.imul(n,73856093)^Math.imul(e,19349663)^Math.imul(t,83492791);return i^i>>>16}function _f(n,e=!1){let t=n.length/3,i=pf(t),r=new Uint32Array(t),o=e?new Float32Array(n.length):[],a=new Float64Array(3),c=new Uint32Array(a.buffer),u=0;for(let h=0;h<n.length;h+=3){let d=n[h],p=n[h+1],m=n[h+2];if(e&&(d=Math.fround(d),p=Math.fround(p),m=Math.fround(m)),!Number.isFinite(d)||!Number.isFinite(p)||!Number.isFinite(m)||!e&&(!Number.isFinite(Math.fround(d))||!Number.isFinite(Math.fround(p))||!Number.isFinite(Math.fround(m))))return null;a[0]=d||0,a[1]=p||0,a[2]=m||0;let g=mf(c[0]^c[1],c[2]^c[3],c[4]^c[5])&i.length-1;for(;i[g];){let y=(i[g]-1)*3;if(o[y]===d&&o[y+1]===p&&o[y+2]===m)break;g=g+1&i.length-1}if(!i[g]){let y=u*3;o[y]=d,o[y+1]=p,o[y+2]=m,i[g]=++u}r[h/3]=i[g]-1}return{points:o,map:r}}function Xs(n,e){return Number.isInteger(n)&&n>=0&&n<e}function gf(n,e,t,i){e*=3,t*=3,i*=3;let r=n[t]-n[e],o=n[t+1]-n[e+1],a=n[t+2]-n[e+2],c=n[i]-n[e],u=n[i+1]-n[e+1],h=n[i+2]-n[e+2];return o*h-a*u===0&&a*c-r*h===0&&r*u-o*c===0}function H0(n,e){let t=pf(n.length/3);return(i,r,o,a)=>{let c=Math.min(r,o,a),u=Math.max(r,o,a),h=r+o+a-c-u,d=mf(c,h,u)&t.length-1;for(;t[d];){let p=t[d]-1,m=e[n[p]],g=e[n[p+1]],y=e[n[p+2]];if(Math.min(m,g,y)===c&&Math.max(m,g,y)===u&&m+g+y===r+o+a)return!0;d=d+1&t.length-1}return t[d]=i+1,!1}}var pf,qr,yf=W(()=>{pf=n=>new Uint32Array(2**Math.ceil(Math.log2(Math.max(4,n*1.5))));qr=class{constructor(e,t=!1){this.size=0,this.slots=pf(e),this.a=new Uint32Array(e),this.b=new Uint32Array(e),this.count=new Uint32Array(e),this.sign=new Int32Array(e),t&&(this.first=new Uint32Array(e),this.second=new Uint32Array(e))}reset(){return this.slots.fill(0),this.count.fill(0,0,this.size),this.sign.fill(0,0,this.size),this.size=0,this}add(e,t,i){let r=Math.min(e,t),o=Math.max(e,t),a=this.slots,c=mf(r,o)&a.length-1;for(;a[c];){let h=a[c]-1;if(this.a[h]===r&&this.b[h]===o)break;c=c+1&a.length-1}a[c]||(this.a[this.size]=r,this.b[this.size]=o,a[c]=++this.size);let u=a[c]-1;this.first&&(this.count[u]===0?this.first[u]=i:this.count[u]===1&&(this.second[u]=i)),this.count[u]++,this.sign[u]+=e<t?1:-1}}});function Ui(n,e){let t=3*e;return[n[t],n[t+1],n[t+2]]}function Zb(n,e,t,i){e*=3,t*=3,i*=3;let r=n[e]-n[0],o=n[e+1]-n[1],a=n[e+2]-n[2],c=n[t]-n[0],u=n[t+1]-n[1],h=n[t+2]-n[2],d=n[i]-n[0],p=n[i+1]-n[1],m=n[i+2]-n[2];return(r*(u*m-h*p)+o*(h*d-c*m)+a*(c*p-u*d))/6}function qb(n,e,t,i,r){function o(c){for(;r[c]!==c;)r[c]=r[r[c]],c=r[c];return c}for(let c=0;c<i.size;c++){if(i.count[c]!==2)continue;let u=o(i.first[c]),h=o(i.second[c]);u!==h&&(r[h]=u)}let a=new Map;for(let c=0;c<t.length;c+=3){let u=o(c/3),h=Ui(n,e[t[c]]),d=Ui(n,e[t[c+1]]),p=Ui(n,e[t[c+2]]),m=a.get(u);m||(m={origin:h,bounds:[h.slice(),h.slice()],volume:0,triangles:0},a.set(u,m));let{origin:g,bounds:y}=m,M=h.map((E,A)=>E-g[A]),S=d.map((E,A)=>E-g[A]),T=p.map((E,A)=>E-g[A]);m.volume+=(M[0]*(S[1]*T[2]-S[2]*T[1])+M[1]*(S[2]*T[0]-S[0]*T[2])+M[2]*(S[0]*T[1]-S[1]*T[0]))/6;for(let E=0;E<3;E++)y[0][E]=Math.min(y[0][E],h[E],d[E],p[E]),y[1][E]=Math.max(y[1][E],h[E],d[E],p[E]);m.triangles++}return[...a.values()].filter(c=>c.volume>0).sort((c,u)=>u.volume-c.volume).map(({origin:c,...u})=>u)}function In(n,{maxTriangles:e=nl,maxSegments:t=300,includeComponents:i=!1,includeIssueSegments:r=!1,edgeBuffer:o=null}={}){let a=n.vertices,c=n.triangles,u=[],h=[],d={boundary:0,nonmanifold:0,orientation:0,duplicate:0},p=F=>({ok:!1,complete:!0,triangles:0,removedDegenerate:0,counts:d,issues:[{code:F}],segments:h,volume:0});if(!Array.isArray(a)||!Array.isArray(c)||!a.length||a.length%3||!c.length||c.length%3)return p("invalid-mesh");if(c.length/3>e)return{...p("inspection-limit"),complete:!1,triangles:c.length/3};let m=_f(a,!0);if(!m)return p("invalid-coordinate");let{points:g,map:y}=m,M=H0(c,y),S=!i&&o instanceof qr&&o.a.length>=c.length?o.reset():new qr(c.length,i),T=i?new Int32Array(c.length/3):null,E=null,A=0,P=0;for(let F=0;F<c.length;F+=3){let N=c[F],D=c[F+1],O=c[F+2];if(!Xs(N,y.length)||!Xs(D,y.length)||!Xs(O,y.length))return p("invalid-index");let k=y[N],Y=y[D],V=y[O];if(gf(g,k,Y,V)){E??=c.slice(0,F),A++;continue}let q=F/3-A;T&&(T[q]=q),E?.push(N,D,O),M(F,k,Y,V)&&d.duplicate++,P+=Zb(g,k,Y,V),S.add(k,Y,q),S.add(Y,V,q),S.add(V,k,q)}E??=c;let C=r?{boundary:[],nonmanifold:[],orientation:[]}:null;for(let F=0;F<S.size;F++){let N=S.count[F]===1?"boundary":S.count[F]>2?"nonmanifold":S.sign[F]!==0?"orientation":null;N&&(d[N]++,h.length<t*6&&h.push(...Ui(g,S.a[F]),...Ui(g,S.b[F])),C&&C[N].length<t*6&&C[N].push(...Ui(g,S.a[F]),...Ui(g,S.b[F])))}for(let F of Object.keys(d))d[F]&&u.push({code:F,count:d[F]});return E.length?!u.length&&!(P>0)&&u.push({code:P<0?"inverted":"zero-volume"}):u.push({code:"empty-mesh"}),{ok:!u.length,complete:!0,triangles:E.length/3,removedDegenerate:A,counts:d,issues:u,segments:h,segmentsTruncated:Object.values(d).reduce((F,N)=>F+N,0)>t,volume:P,...C?{issueSegments:C}:{},...A?{cleanTriangles:E}:{},...T&&!u.length?{components:qb(g,y,E,S,T)}:{}}}var nl,Fn=W(()=>{yf();nl=4e5});var W0=W(()=>{Fn()});var xf=W(()=>{Fn()});async function Y0(){return vf||(vf=X0(typeof self>"u"?{}:{locateFile:()=>new URL("manifold.wasm",self.location.href).href}).then(n=>(n.setup(),n)).catch(n=>{throw vf=null,n}))}var vf,Z0=W(()=>{V0();W0();xf();Fn()});function J0(n){let e=new Map,t=new Map,i=n.map(()=>[]);for(let[r,o]of n.entries())for(let[a,c]of o.entries()){let u=o[(a+1)%3],h=c<u?c+","+u:u+","+c;e.has(h)||e.set(h,[]),e.get(h).push({a:c,b:u,face:r}),t.has(c)||t.set(c,[]),t.get(c).push(r)}for(let r of e.values()){if(r.length!==2)continue;let[o,a]=r,c=o.a===a.a;i[o.face].push({face:a.face,flip:c,a:o.a,b:o.b}),i[a.face].push({face:o.face,flip:c,a:o.a,b:o.b})}return{edges:e,neighbours:i,facesAtPoint:t}}function $0(n,e,t){let i=new Array(e.length),r=[];for(let o of e.keys()){if(i[o]!==void 0)continue;i[o]=!1;let a=[o],c=new Re;for(let u of a){for(let h of e[u])c.expandByPoint(t[h]);for(let h of n.neighbours[u]){let d=i[u]!==h.flip;if(i[h.face]===void 0)i[h.face]=d,a.push(h.face);else if(i[h.face]!==d)return null}}r.push({faces:a,box:c})}return{shells:r,flips:i}}function Qb(n,e,t){let i=new Set([n[0]]),r=[n[0]];for(let o of r)for(let a of t[o])(a.a===e||a.b===e)&&!i.has(a.face)&&(i.add(a.face),r.push(a.face));return i.size!==n.length}function nS(n,e){if(n.length<3||n.length>$b)return null;let t=n.map(p=>e[p]),i=t[0],r=t[1].clone().sub(i).normalize(),o=new B;for(let p=1;p<t.length-1;p++)o.add(t[p].clone().sub(i).cross(t[p+1].clone().sub(i)));if(o.lengthSq()<=j0**4)return null;o.normalize();let a=o.clone().cross(r),c=new B,u=[];for(let p of t){if(c.subVectors(p,i),Math.abs(c.dot(o))>j0||t.some(m=>m.distanceToSquared(p)>Kb**2))return null;u.push(new Oe(c.dot(r),c.dot(a)))}let h=(p,m,g)=>(m.x-p.x)*(g.y-p.y)-(m.y-p.y)*(g.x-p.x);for(let p=0;p<u.length;p++)for(let m=p+2;m<u.length;m++){if(p===0&&m===u.length-1)continue;let g=u[p],y=u[(p+1)%u.length],M=u[m],S=u[(m+1)%u.length];if(!(Math.max(g.x,y.x)<Math.min(M.x,S.x)||Math.max(M.x,S.x)<Math.min(g.x,y.x)||Math.max(g.y,y.y)<Math.min(M.y,S.y)||Math.max(M.y,S.y)<Math.min(g.y,y.y))&&h(g,y,M)*h(g,y,S)<=0&&h(M,S,g)*h(M,S,y)<=0)return null}let d=Ts.triangulateShape(u,[]);return d.length!==n.length-2?null:d.map(([p,m,g])=>h(u[p],u[m],u[g])<0?[n[p],n[m],n[g]]:[n[p],n[g],n[m]])}function iS(n,e,t){let i=new Map,r=new Set;for(let a of n){let{a:c,b:u,face:h}=a[0],d=e[h]?u:c,p=e[h]?c:u;if(i.has(d)||r.has(p))return null;i.set(d,p),r.add(p)}let o=[];for(;i.size;){let a=i.keys().next().value,c=[],u=a;do{if(!i.has(u))return null;c.push(u);let d=i.get(u);i.delete(u),u=d}while(u!==a);let h=nS(c,t);o.push({ids:c,faces:h})}return o}function rS(n,e,t){let i=t[e[n.faces[0]][0]],r=new B,o=new B,a=new B,c=0;for(let u of n.faces){let[h,d,p]=e[u];c+=r.subVectors(t[h],i).dot(o.subVectors(t[d],i).cross(a.subVectors(t[p],i)))}return c/6}function sS(n,e,t,i){let r=new B,o=new B,a=new B,c=new B,u=0;for(let h of n.faces){let[d,p,m]=t[h];r.subVectors(i[d],e).normalize(),o.subVectors(i[p],e).normalize(),a.subVectors(i[m],e).normalize(),u+=2*Math.atan2(r.dot(c.crossVectors(o,a)),1+r.dot(o)+o.dot(a)+a.dot(r))}return Math.abs(u)>2*Math.PI}function oS(n,e,t=0,i=null){let r=new Ht,o=new Float64Array(e.length*3),a=new Re().setFromPoints(e),c=a.getCenter(new B),u=new B;for(let[S,T]of e.entries())u.subVectors(T,c).toArray(o,S*3);r.setAttribute("position",new yt(o,3)),r.setIndex(n.flat());let h=new Re,d=new Re,p=new B,m=a.getSize(new B),g=64*Number.EPSILON*Math.max(1,m.x,m.y,m.z);function y(S,T){return S.points.some((E,A)=>{p.subVectors(S.points[(A+1)%3],E).cross(S.plane.normal);let P=g*p.length();return T.points.every(C=>p.dot(u.subVectors(C,E))>P)})}let M;try{let S=new Vr(r,{indirect:!0});S.bvhcast(S,new Me,{intersectsTriangles(T,E,A,P){let C=S.resolveTriangleIndex(A),F=S.resolveTriangleIndex(P);return C>=F||t&&(C>=t||F<t)||n[C].some(N=>n[F].includes(N))||i&&!n[C].some(N=>i[N])&&!n[F].some(N=>i[N])||!h.setFromPoints(T.points).intersectsBox(d.setFromPoints(E.points))||!T.intersectsTriangle(E)||y(T,E)||y(E,T)?!1:(M=[n[C],n[F]],!0)}})}finally{r.dispose()}return M}function K0({points:n,triangles:e},{quick:t=!1,listRepairs:i=!1}={}){let r={boundary:0,nonmanifold:0,orientation:0,duplicate:0,degenerate:0,vertex:0,intersection:0},o=[],a=[],c=new Set,u=new B,h=new B,d=[],p=[],m=(H,ae)=>[...n[H].toArray(),...n[ae].toArray()],g=H=>H.flatMap((ae,fe)=>m(ae,H[(fe+1)%H.length])),y=new Map;function M(H,ae,fe=1,_e=[]){if(i){if(d.length>=120&&["duplicate","degenerate"].includes(H)){if(y.has(H)){y.get(H).count+=fe;return}y.set(H,{id:H+"-rest",type:H,count:fe,segments:ae,caps:[]});return}d.push({id:H+"-"+d.length,type:H,count:fe,segments:ae,caps:_e.flat()})}}let S=!1;function T(H,ae){if(o.length>=q0*6){S=!0;return}o.push(...n[H].toArray(),...n[ae].toArray())}let E=H=>H.forEach((ae,fe)=>T(ae,H[(fe+1)%3]));for(let H of e){let[ae,fe,_e]=H.map(be=>n[be]);if(!u.subVectors(fe,ae).cross(h.subVectors(_e,ae)).lengthSq()){r.degenerate++,i&&M("degenerate",g(H)),E(H);continue}let xe=[...H].sort((be,Se)=>be-Se).join(",");if(c.has(xe)){r.duplicate++,i&&M("duplicate",g(H)),E(H);continue}c.add(xe),a.push(H)}let A=J0(a),P=[];for(let H of A.edges.values()){let[ae,fe]=H;if(H.length===1)r.boundary++,P.push(H);else if(H.length>2)r.nonmanifold++;else if(ae.a===fe.a)r.orientation++;else continue;T(ae.a,ae.b)}for(let[H,ae]of A.facesAtPoint)Qb(ae,H,A.neighbours)&&(r.vertex++,E(a[ae[0]]));d.push(...y.values());let C={mesh:tS(n,a),counts:r,segments:o,segmentsTruncated:S,...i?{repairs:d,unfilled:p}:{}},F=H=>({...C,message:H});if(!a.length)return F("\u9762\u7A4D\u306E\u3042\u308B\u9762\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002");if(r.nonmanifold||r.vertex)return F("\u9762\u306E\u63A5\u7D9A\u304C\u8907\u96D1\u306A\u305F\u3081\u3001\u81EA\u52D5\u4FEE\u6B63\u3067\u304D\u307E\u305B\u3093\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u30E1\u30C3\u30B7\u30E5\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let N=$0(A,a,n);if(!N)return F("\u9762\u306E\u5411\u304D\u3092\u305D\u308D\u3048\u3089\u308C\u307E\u305B\u3093\u3002");let D=iS(P,N.flips,n);for(let H of D||[])H.faces?M("hole",g(H.ids),H.faces.length,H.faces):i&&p.push({segments:g(H.ids),count:H.ids.length});if(!D||D.some(H=>!H.faces))return F("\u81EA\u52D5\u3067\u585E\u3052\u308B\u306E\u306F\u3001\u76F4\u5F845 mm\u4EE5\u4E0B\u30FB16\u8FBA\u4EE5\u4E0B\u306E\u5E73\u3089\u306A\u7A74\u3067\u3059\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u958B\u3044\u305F\u8FBA\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let O=D.flatMap(H=>H.faces),k=[...a.map((H,ae)=>N.flips[ae]?eS(H):H),...O],Y=J0(k);if([...Y.edges.values()].some(H=>H.length!==2||H[0].a===H[1].a))return F("\u7A74\u3092\u5B89\u5168\u306B\u585E\u3052\u307E\u305B\u3093\u3067\u3057\u305F\u3002");let V=t?null:oS(k,n);if(V)return r.intersection++,V.forEach(E),C.segmentsTruncated=S,F("\u4EA4\u5DEE\u3059\u308B\u9762\u3092\u691C\u51FA\u3057\u307E\u3057\u305F\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u30E1\u30C3\u30B7\u30E5\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let{shells:q}=$0(Y,k,n);for(let H of q)if(H.volume=rS(H,k,n),Math.abs(H.volume)<=1e-9)return F("\u9589\u3058\u305F\u4F53\u7A4D\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002");for(let H of q){let ae=n[k[H.faces[0]][0]],fe=q.filter(_e=>_e!==H&&Math.abs(_e.volume)>Math.abs(H.volume)&&_e.box.containsBox(H.box)&&sS(_e,ae,k,n));H.depth=fe.length,H.parent=fe.reduce((_e,xe)=>!_e||Math.abs(xe.volume)<Math.abs(_e.volume)?xe:_e,null)}let te=0;for(let H of q){let ae=H.volume<0!=(H.depth%2===1),fe=[],_e=0;for(let xe of H.faces)xe>=a.length||!!N.flips[xe]!==ae&&(te++,_e++,i&&fe.length<q0*6&&fe.push(...g(a[xe])),r.orientation||E(a[xe]));_e&&M("orientation",fe,_e)}let $=r.degenerate||r.duplicate||O.length||te?{degenerate:r.degenerate,duplicate:r.duplicate,filledFaces:O.length,flippedFaces:te}:null;return{...C,segmentsTruncated:S,repair:$,solidFaces:k,shells:q}}var q0,$b,Kb,j0,eS,tS,Q0=W(()=>{Ge();of();q0=400,$b=16,Kb=5,j0=1e-7;eS=([n,e,t])=>[n,t,e],tS=(n,e)=>({vertices:n.flatMap(t=>t.toArray()),triangles:e.flat()})});function Xi(n){let e=In(n);if(!e.ok||e.removedDegenerate)return{ok:!1,reason:"topology",audit:e};let t=K0({points:Array.from({length:n.vertices.length/3},(r,o)=>new B(...n.vertices.slice(o*3,o*3+3))),triangles:Array.from({length:n.triangles.length/3},(r,o)=>n.triangles.slice(o*3,o*3+3))}),i=!!t.solidFaces&&!t.repair&&!Object.values(t.counts).some(r=>r!==0);return{ok:i,reason:i?null:"intersection",audit:e,checked:t}}var Vi=W(()=>{Ge();Fn();Q0()});function Rn(n,e,t,i,r,o=32){let a=new B(Math.abs(t.x)<.8?1:0,Math.abs(t.x)<.8?0:1,0).cross(t).normalize(),c=new B().crossVectors(t,a),u=e.clone().addScaledVector(t,i);for(let h=0;h<o;h++){let d=2*Math.PI*h/o;n.push(u.clone().addScaledVector(a,r*Math.cos(d)).addScaledVector(c,r*Math.sin(d)).toArray())}}function aS(n,e,t){let i=un(n.joint.spec),r=[],o=new B(...i.center).applyMatrix4(e),a=new B(...i.n),c=a.clone().transformDirection(t),u=a.transformDirection(e);return Rn(r,o,c,-i.base-.36,i.outer*.83),Rn(r,o,c,-i.base*.62,i.outer*.92),Rn(r,o,u,-i.edge-.05,i.outer-.17),Rn(r,o,u,-i.edge+.35,i.outer+.05),Rn(r,o,u,Math.max(i.cap+.33,i.diameter*.26),i.outer+.05),Rn(r,o,u,i.outer-.23,i.outer*.88),r}function lS(n,e){let t=new B(...n.origin).applyMatrix4(e),i=new B(...n.normal).transformDirection(e),r=[],{pin:o,depth:a,gap:c}=n.fit,u=o/2+c+.18;return Rn(r,t,i,-.35,u),Rn(r,t,i,a+c+.1,u),r}function cS(n){let e=In(n,{includeComponents:!0});return!e.complete||!e.ok||e.removedDegenerate||e.components?.length!==1?null:{...n,volume:e.volume}}function uS(n,e){let t=new Array(n.triVerts.length/3);for(let[i,r]of n.runOriginalID.entries()){let o=n.runIndex[i]/3,a=n.runIndex[i+1]/3;if(o===a)continue;let c=e.get(r);if(!c)throw Error("\u4E00\u4F53\u5316\u3057\u305F\u9762\u306E\u8272\u3092\u5FA9\u5143\u3067\u304D\u307E\u305B\u3093\u3002");t.fill(c,o,a)}if(!t.length||t.includes(void 0))throw Error("\u8272\u3092\u5272\u308A\u5F53\u3066\u3089\u308C\u306A\u3044\u9762\u304C\u3042\u308A\u307E\u3059\u3002");return t}function fS(n,e,t){for(let i of[0,.002,.008,.025]){let r=i?e(n.simplify(i)):n;if(r.status()!=="NoError")continue;let o=r.getMesh(),a=cS({vertices:Array.from(o.vertProperties),triangles:Array.from(o.triVerts)});if(a&&Math.abs(a.volume/n.volume()-1)<.005&&Xi(a).ok)return t&&(a.colors=uS(o,t)),a}throw Error("\u9762\u304C\u6B63\u3057\u304F\u3064\u306A\u304C\u3089\u306A\u3044\u305F\u3081\u4FDD\u5B58\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002\u5C11\u3057\u95A2\u7BC0\u3092\u623B\u3057\u3066\u8A66\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}async function Mf(n,e,{separate:t=[],colors:i=null,ground:r=!1}={},o=()=>{}){let{live:a,groups:c,at:u,byKey:h}=z0(n,t);if(i&&(!Array.isArray(i)||i.length!==n.length||i.some(T=>!/^#[a-f0-9]{6}$/i.test(T))||new Set(i).size>4))throw Error("\u5404\u90E8\u54C1\u306B1\u301C4\u8272\u3092\u5272\u308A\u5F53\u3066\u3066\u304F\u3060\u3055\u3044\u3002");let d=Tt(n,fn(e.angles,n),e.lower||0),{Manifold:p,Mesh:m}=await Y0(),g=i?new Map:null,y=[],M=T=>(y.push(T),T),S=(T,E)=>{if(M(T),!g)return T;let A=M(T.asOriginal());return g.set(A.originalID(),i[E]),A};try{let T=c.map(()=>[]),E=c.map(()=>[]),A=[];for(let[C,F]of n.entries()){let N=d[C];o("\u90E8\u54C1\u3092\u914D\u7F6E\u3000"+(C+1)+" / "+n.length);let D=Float32Array.from(F.vertices);if((F.pin||F.inlay)&&F.normal&&F.origin){let V=new B(...F.normal),q=new B(...F.origin),te=new B;for(let $=0;$<D.length;$+=3){let H=te.fromArray(D,$).sub(q).dot(V)+(F.inlay||0);if(Math.abs(H)<.002)for(let ae=0;ae<3;ae++)D[$+ae]-=F.normal[ae]*.04}}let O=new m({numProp:3,vertProperties:D,triVerts:Uint32Array.from(F.triangles)});O.merge();let k;try{k=M(new p(O))}catch{throw Error(F.name+"\u306E\u9762\u3092\u9589\u3058\u3089\u308C\u307E\u305B\u3093\u3002\u52A0\u5DE5\u3084\u7D30\u304B\u3055\u3092\u8ABF\u6574\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}if(k.status()!=="NoError"||!(k.volume()>0))throw Error(F.name+"\u306E\u5F62\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");T[u[C]].push(S(k.transform(N.elements),C));let Y=V=>E[u[C]].push(S(p.hull(V),C));if(F.joint)a.has(F.key)||Y(aS(F,N,d[h.get(F.joint.parent)]));else if(F.pin&&F.fit&&F.origin)Y(lS(F,N));else if(F.inlay&&F.origin){let V=[],q=new B(...F.normal).transformDirection(N),te=new B(...F.origin).applyMatrix4(N);for(let $ of[-F.inlay-.4,-F.inlay+.4])Rn(V,te,q,$,Math.min(1,F.inlay/4));Y(V)}}let P=[];for(let[C,F]of c.entries()){o("\u56FA\u5B9A\u3059\u308B\u95A2\u7BC0\u306E\u3059\u304D\u9593\u3092\u57CB\u3081\u3066\u3044\u307E\u3059\u3000"+(C+1)+" / "+c.length);let N=[...T[C],...E[C]],D=N.length===1?N[0]:M(p.union(N));if(D.status()!=="NoError"||!D.numTri())throw Error(F.name+"\u3092\u4E00\u4F53\u5316\u3067\u304D\u307E\u305B\u3093\u3002\u89D2\u5EA6\u3092\u5C11\u3057\u5909\u3048\u3066\u304F\u3060\u3055\u3044\u3002");let O=D.decompose().map(M).filter(V=>V.volume()>1e-7);if(O.length!==1)throw Error(F.name+" \u306B\u96E2\u308C\u305F\u90E8\u5206\u304C\u6B8B\u3063\u3066\u3044\u307E\u3059\uFF08"+O.length+"\u500B\uFF09\u3002\u53D6\u308A\u4ED8\u3051\u90E8\u54C1\u3084\u53F0\u5EA7\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let k=O[0];P.push(k);let Y=r?M(k.translate(0,0,-k.boundingBox().min[2])):k;o("\u9589\u3058\u305F\u9762\u3092\u691C\u67FB\u3057\u3066\u3044\u307E\u3059\u3000"+F.name),A.push({...F,...fS(Y,M,g)})}for(let C=1;C<P.length;C++)for(let F=0;F<C;F++){let N=P[F].boundingBox(),D=P[C].boundingBox();if(N.min.some((k,Y)=>k>=D.max[Y]||D.min[Y]>=N.max[Y]))continue;let O=M(P[F].intersect(P[C]));if(O.status()!=="NoError"||O.volume()>.001)throw Error(c[F].name+" \u3068 "+c[C].name+" \u304C\u91CD\u306A\u308A\u307E\u3059\u3002\u6B8B\u3059\u95A2\u7BC0\u304B\u89D2\u5EA6\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}return A}finally{for(let T of y.reverse())T.delete()}}async function em(n,e,t){let[i]=await Mf(n,e,{ground:!0},t);return{vertices:i.vertices,triangles:i.triangles,volume:i.volume}}var bf=W(()=>{U0();Ge();Z0();Fn();Vi();Gi();ai()});var Sf=W(()=>{});var il=W(()=>{Sf();Fn()});function rl(n){let e=n.reduce((p,m)=>p+m.triangles.length/3,0),t=new DataView(new ArrayBuffer(84+e*50));t.setUint32(80,e,!0);let i=new B,r=new B,o=new B,a=new B,c=new B,u=84;function h(p){t.setFloat32(u,p.x,!0),t.setFloat32(u+4,p.y,!0),t.setFloat32(u+8,p.z,!0),u+=12}function d(p,m,g){let y=g*3;return p.set(Math.fround(m[y])+0,Math.fround(m[y+1])+0,Math.fround(m[y+2])+0)}for(let{vertices:p,triangles:m}of n)for(let g=0;g<m.length;g+=3)d(i,p,m[g]),d(r,p,m[g+1]),d(o,p,m[g+2]),a.subVectors(o,r).cross(c.subVectors(i,r)).normalize().normalize(),h(a),h(i),h(r),h(o),u+=2;return t}var wf=W(()=>{il();Ge()});function FS(n,e){return Tm(n,e||{},0,0)}function mn(n,e){if(e){for(var t=new ut(n.length),i=0;i<n.length;++i)t[i]=n.charCodeAt(i);return t}if(ym)return ym.encode(n);for(var r=n.length,o=new ut(n.length+(n.length>>1)),a=0,c=function(d){o[a++]=d},i=0;i<r;++i){if(a+5>o.length){var u=new ut(a+8+(r-i<<1));u.set(o),o=u}var h=n.charCodeAt(i);h<128||e?c(h):h<2048?(c(192|h>>6),c(128|h&63)):h>55295&&h<57344?(h=65536+(h&1047552)|n.charCodeAt(++i)&1023,c(240|h>>18),c(128|h>>12&63),c(128|h>>6&63),c(128|h&63)):(c(224|h>>12),c(128|h>>6&63),c(128|h&63))}return Sm(o,0,a)}function ul(n,e){e||(e={});var t={},i=[];Pm(n,"",t,e);var r=0,o=0;for(var a in t){var c=t[a],u=c[0],h=c[1],d=h.level==0?0:8,p=mn(a),m=p.length,g=h.comment,y=g&&mn(g),M=y&&y.length,S=jr(h.extra);m>65535&&qt(11);var T=d?FS(u,h):u,E=T.length,A=Am();A.p(u),i.push(Nf(h,{size:u.length,crc:A.d(),c:T,f:p,m:y,u:m!=a.length||y&&g.length!=M,o:r,compression:d})),r+=30+m+S+E,o+=76+2*(m+S)+(M||0)+E}for(var P=new ut(o+22),C=r,F=o-r,N=0;N<i.length;++N){var p=i[N];cl(P,p.o,p,p.f,p.u,p.c.length);var D=30+p.f.length+jr(p.extra);P.set(p.c,p.o+D),cl(P,r,p,p.f,p.u,p.c.length,p.o,p.m),r+=16+D+(p.m?p.m.length:0)}return Cm(P,r,i.length,F,C),P}var ut,Zt,Ff,Rf,Lf,pm,xm,vm,SS,Tf,Mm,E4,mm,Pf,Ln,Xe,Ys,Hi,Xe,Xe,Xe,Xe,ll,Xe,wS,ES,bm,Sm,AS,qt,Nn,Hs,Af,Cf,_m,Ws,wm,gm,TS,Em,PS,CS,Am,Tm,Nf,ft,IS,Pm,ym,RS,LS,NS,jr,cl,Cm,If,Df,Im,Bf=W(()=>{ut=Uint8Array,Zt=Uint16Array,Ff=Int32Array,Rf=new ut([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Lf=new ut([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),pm=new ut([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),xm=function(n,e){for(var t=new Zt(31),i=0;i<31;++i)t[i]=e+=1<<n[i-1];for(var r=new Ff(t[30]),i=1;i<30;++i)for(var o=t[i];o<t[i+1];++o)r[o]=o-t[i]<<5|i;return{b:t,r}},vm=xm(Rf,2),SS=vm.b,Tf=vm.r;SS[28]=258,Tf[258]=28;Mm=xm(Lf,0),E4=Mm.b,mm=Mm.r,Pf=new Zt(32768);for(Xe=0;Xe<32768;++Xe)Ln=(Xe&43690)>>1|(Xe&21845)<<1,Ln=(Ln&52428)>>2|(Ln&13107)<<2,Ln=(Ln&61680)>>4|(Ln&3855)<<4,Pf[Xe]=((Ln&65280)>>8|(Ln&255)<<8)>>1;Ys=(function(n,e,t){for(var i=n.length,r=0,o=new Zt(e);r<i;++r)n[r]&&++o[n[r]-1];var a=new Zt(e);for(r=1;r<e;++r)a[r]=a[r-1]+o[r-1]<<1;var c;if(t){c=new Zt(1<<e);var u=15-e;for(r=0;r<i;++r)if(n[r])for(var h=r<<4|n[r],d=e-n[r],p=a[n[r]-1]++<<d,m=p|(1<<d)-1;p<=m;++p)c[Pf[p]>>u]=h}else for(c=new Zt(i),r=0;r<i;++r)n[r]&&(c[r]=Pf[a[n[r]-1]++]>>15-n[r]);return c}),Hi=new ut(288);for(Xe=0;Xe<144;++Xe)Hi[Xe]=8;for(Xe=144;Xe<256;++Xe)Hi[Xe]=9;for(Xe=256;Xe<280;++Xe)Hi[Xe]=7;for(Xe=280;Xe<288;++Xe)Hi[Xe]=8;ll=new ut(32);for(Xe=0;Xe<32;++Xe)ll[Xe]=5;wS=Ys(Hi,9,0),ES=Ys(ll,5,0),bm=function(n){return(n+7)/8|0},Sm=function(n,e,t){return(e==null||e<0)&&(e=0),(t==null||t>n.length)&&(t=n.length),new ut(n.subarray(e,t))},AS=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],qt=function(n,e,t){var i=new Error(e||AS[n]);if(i.code=n,Error.captureStackTrace&&Error.captureStackTrace(i,qt),!t)throw i;return i},Nn=function(n,e,t){t<<=e&7;var i=e/8|0;n[i]|=t,n[i+1]|=t>>8},Hs=function(n,e,t){t<<=e&7;var i=e/8|0;n[i]|=t,n[i+1]|=t>>8,n[i+2]|=t>>16},Af=function(n,e){for(var t=[],i=0;i<n.length;++i)n[i]&&t.push({s:i,f:n[i]});var r=t.length,o=t.slice();if(!r)return{t:Em,l:0};if(r==1){var a=new ut(t[0].s+1);return a[t[0].s]=1,{t:a,l:1}}t.sort(function(C,F){return C.f-F.f}),t.push({s:-1,f:25001});var c=t[0],u=t[1],h=0,d=1,p=2;for(t[0]={s:-1,f:c.f+u.f,l:c,r:u};d!=r-1;)c=t[t[h].f<t[p].f?h++:p++],u=t[h!=d&&t[h].f<t[p].f?h++:p++],t[d++]={s:-1,f:c.f+u.f,l:c,r:u};for(var m=o[0].s,i=1;i<r;++i)o[i].s>m&&(m=o[i].s);var g=new Zt(m+1),y=Cf(t[d-1],g,0);if(y>e){var i=0,M=0,S=y-e,T=1<<S;for(o.sort(function(F,N){return g[N.s]-g[F.s]||F.f-N.f});i<r;++i){var E=o[i].s;if(g[E]>e)M+=T-(1<<y-g[E]),g[E]=e;else break}for(M>>=S;M>0;){var A=o[i].s;g[A]<e?M-=1<<e-g[A]++-1:++i}for(;i>=0&&M;--i){var P=o[i].s;g[P]==e&&(--g[P],++M)}y=e}return{t:new ut(g),l:y}},Cf=function(n,e,t){return n.s==-1?Math.max(Cf(n.l,e,t+1),Cf(n.r,e,t+1)):e[n.s]=t},_m=function(n){for(var e=n.length;e&&!n[--e];);for(var t=new Zt(++e),i=0,r=n[0],o=1,a=function(u){t[i++]=u},c=1;c<=e;++c)if(n[c]==r&&c!=e)++o;else{if(!r&&o>2){for(;o>138;o-=138)a(32754);o>2&&(a(o>10?o-11<<5|28690:o-3<<5|12305),o=0)}else if(o>3){for(a(r),--o;o>6;o-=6)a(8304);o>2&&(a(o-3<<5|8208),o=0)}for(;o--;)a(r);o=1,r=n[c]}return{c:t.subarray(0,i),n:e}},Ws=function(n,e){for(var t=0,i=0;i<e.length;++i)t+=n[i]*e[i];return t},wm=function(n,e,t){var i=t.length,r=bm(e+2);n[r]=i&255,n[r+1]=i>>8,n[r+2]=n[r]^255,n[r+3]=n[r+1]^255;for(var o=0;o<i;++o)n[r+o+4]=t[o];return(r+4+i)*8},gm=function(n,e,t,i,r,o,a,c,u,h,d){Nn(e,d++,t),++r[256];for(var p=Af(r,15),m=p.t,g=p.l,y=Af(o,15),M=y.t,S=y.l,T=_m(m),E=T.c,A=T.n,P=_m(M),C=P.c,F=P.n,N=new Zt(19),D=0;D<E.length;++D)++N[E[D]&31];for(var D=0;D<C.length;++D)++N[C[D]&31];for(var O=Af(N,7),k=O.t,Y=O.l,V=19;V>4&&!k[pm[V-1]];--V);var q=h+5<<3,te=Ws(r,Hi)+Ws(o,ll)+a,$=Ws(r,m)+Ws(o,M)+a+14+3*V+Ws(N,k)+2*N[16]+3*N[17]+7*N[18];if(u>=0&&q<=te&&q<=$)return wm(e,d,n.subarray(u,u+h));var H,ae,fe,_e;if(Nn(e,d,1+($<te)),d+=2,$<te){H=Ys(m,g,0),ae=m,fe=Ys(M,S,0),_e=M;var xe=Ys(k,Y,0);Nn(e,d,A-257),Nn(e,d+5,F-1),Nn(e,d+10,V-4),d+=14;for(var D=0;D<V;++D)Nn(e,d+3*D,k[pm[D]]);d+=3*V;for(var be=[E,C],Se=0;Se<2;++Se)for(var Fe=be[Se],D=0;D<Fe.length;++D){var Ve=Fe[D]&31;Nn(e,d,xe[Ve]),d+=k[Ve],Ve>15&&(Nn(e,d,Fe[D]>>5&127),d+=Fe[D]>>12)}}else H=wS,ae=Hi,fe=ES,_e=ll;for(var D=0;D<c;++D){var He=i[D];if(He>255){var Ve=He>>18&31;Hs(e,d,H[Ve+257]),d+=ae[Ve+257],Ve>7&&(Nn(e,d,He>>23&31),d+=Rf[Ve]);var Pt=He&31;Hs(e,d,fe[Pt]),d+=_e[Pt],Pt>3&&(Hs(e,d,He>>5&8191),d+=Lf[Pt])}else Hs(e,d,H[He]),d+=ae[He]}return Hs(e,d,H[256]),d+ae[256]},TS=new Ff([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),Em=new ut(0),PS=function(n,e,t,i,r,o){var a=o.z||n.length,c=new ut(i+a+5*(1+Math.ceil(a/7e3))+r),u=c.subarray(i,c.length-r),h=o.l,d=(o.r||0)&7;if(e){d&&(u[0]=o.r>>3);for(var p=TS[e-1],m=p>>13,g=p&8191,y=(1<<t)-1,M=o.p||new Zt(32768),S=o.h||new Zt(y+1),T=Math.ceil(t/3),E=2*T,A=function(On){return(n[On]^n[On+1]<<T^n[On+2]<<E)&y},P=new Ff(25e3),C=new Zt(288),F=new Zt(32),N=0,D=0,O=o.i||0,k=0,Y=o.w||0,V=0;O+2<a;++O){var q=A(O),te=O&32767,$=S[q];if(M[te]=$,S[q]=te,Y<=O){var H=a-O;if((N>7e3||k>24576)&&(H>423||!h)){d=gm(n,u,0,P,C,F,D,k,V,O-V,d),k=N=D=0,V=O;for(var ae=0;ae<286;++ae)C[ae]=0;for(var ae=0;ae<30;++ae)F[ae]=0}var fe=2,_e=0,xe=g,be=te-$&32767;if(H>2&&q==A(O-be))for(var Se=Math.min(m,H)-1,Fe=Math.min(32767,O),Ve=Math.min(258,H);be<=Fe&&--xe&&te!=$;){if(n[O+fe]==n[O+fe-be]){for(var He=0;He<Ve&&n[O+He]==n[O+He-be];++He);if(He>fe){if(fe=He,_e=be,He>Se)break;for(var Pt=Math.min(be,He-2),rn=0,ae=0;ae<Pt;++ae){var Ct=O-be+ae&32767,Gt=M[Ct],Lt=Ct-Gt&32767;Lt>rn&&(rn=Lt,$=Ct)}}}te=$,$=M[te],be+=te-$&32767}if(_e){P[k++]=268435456|Tf[fe]<<18|mm[_e];var mt=Tf[fe]&31,kt=mm[_e]&31;D+=Rf[mt]+Lf[kt],++C[257+mt],++F[kt],Y=O+fe,++N}else P[k++]=n[O],++C[n[O]]}}for(O=Math.max(O,Y);O<a;++O)P[k++]=n[O],++C[n[O]];d=gm(n,u,h,P,C,F,D,k,V,O-V,d),h||(o.r=d&7|u[d/8|0]<<3,d-=7,o.h=S,o.p=M,o.i=O,o.w=Y)}else{for(var O=o.w||0;O<a+h;O+=65535){var Bn=O+65535;Bn>=a&&(u[d/8|0]=h,Bn=a),d=wm(u,d+1,n.subarray(O,Bn))}o.i=a}return Sm(c,0,i+bm(d)+r)},CS=(function(){for(var n=new Int32Array(256),e=0;e<256;++e){for(var t=e,i=9;--i;)t=(t&1&&-306674912)^t>>>1;n[e]=t}return n})(),Am=function(){var n=-1;return{p:function(e){for(var t=n,i=0;i<e.length;++i)t=CS[t&255^e[i]]^t>>>8;n=t},d:function(){return~n}}},Tm=function(n,e,t,i,r){if(!r&&(r={l:1},e.dictionary)){var o=e.dictionary.subarray(-32768),a=new ut(o.length+n.length);a.set(o),a.set(n,o.length),n=a,r.w=o.length}return PS(n,e.level==null?6:e.level,e.mem==null?r.l?Math.ceil(Math.max(8,Math.min(13,Math.log(n.length)))*1.5):20:12+e.mem,t,i,r)},Nf=function(n,e){var t={};for(var i in n)t[i]=n[i];for(var i in e)t[i]=e[i];return t},ft=function(n,e,t){for(;t;++e)n[e]=t,t>>>=8},IS=(function(){function n(e,t){if(typeof e=="function"&&(t=e,e={}),this.ondata=t,this.o=e||{},this.s={l:0,i:32768,w:32768,z:32768},this.b=new ut(98304),this.o.dictionary){var i=this.o.dictionary.subarray(-32768);this.b.set(i,32768-i.length),this.s.i=32768-i.length}}return n.prototype.p=function(e,t){this.ondata(Tm(e,this.o,0,0,this.s),t)},n.prototype.push=function(e,t){this.ondata||qt(5),this.s.l&&qt(4);var i=e.length+this.s.z;if(i>this.b.length){if(i>2*this.b.length-32768){var r=new ut(i&-32768);r.set(this.b.subarray(0,this.s.z)),this.b=r}var o=this.b.length-this.s.z;this.b.set(e.subarray(0,o),this.s.z),this.s.z=this.b.length,this.p(this.b,!1),this.b.set(this.b.subarray(-32768)),this.b.set(e.subarray(o),32768),this.s.z=e.length-o+32768,this.s.i=32766,this.s.w=32768}else this.b.set(e,this.s.z),this.s.z+=e.length;this.s.l=t&1,(this.s.z>this.s.w+8191||t)&&(this.p(this.b,t||!1),this.s.w=this.s.i,this.s.i-=2)},n.prototype.flush=function(){this.ondata||qt(5),this.s.l&&qt(4),this.p(this.b,!1),this.s.w=this.s.i,this.s.i-=2},n})();Pm=function(n,e,t,i){for(var r in n){var o=n[r],a=e+r,c=i;Array.isArray(o)&&(c=Nf(i,o[1]),o=o[0]),o instanceof ut?t[a]=[o,c]:(t[a+="/"]=[new ut(0),c],Pm(o,a,t,i))}},ym=typeof TextEncoder<"u"&&new TextEncoder,RS=typeof TextDecoder<"u"&&new TextDecoder,LS=0;try{RS.decode(Em,{stream:!0}),LS=1}catch{}NS=function(n){return n==1?3:n<6?2:n==9?1:0},jr=function(n){var e=0;if(n)for(var t in n){var i=n[t].length;i>65535&&qt(9),e+=i+4}return e},cl=function(n,e,t,i,r,o,a,c){var u=i.length,h=t.extra,d=c&&c.length,p=jr(h);ft(n,e,a!=null?33639248:67324752),e+=4,a!=null&&(n[e++]=20,n[e++]=t.os),n[e]=20,e+=2,n[e++]=t.flag<<1|(o<0&&8),n[e++]=r&&8,n[e++]=t.compression&255,n[e++]=t.compression>>8;var m=new Date(t.mtime==null?Date.now():t.mtime),g=m.getFullYear()-1980;if((g<0||g>119)&&qt(10),ft(n,e,g<<25|m.getMonth()+1<<21|m.getDate()<<16|m.getHours()<<11|m.getMinutes()<<5|m.getSeconds()>>1),e+=4,o!=-1&&(ft(n,e,t.crc),ft(n,e+4,o<0?-o-2:o),ft(n,e+8,t.size)),ft(n,e+12,u),ft(n,e+14,p),e+=16,a!=null&&(ft(n,e,d),ft(n,e+6,t.attrs),ft(n,e+10,a),e+=14),n.set(i,e),e+=u,p)for(var y in h){var M=h[y],S=M.length;ft(n,e,+y),ft(n,e+2,S),n.set(M,e+4),e+=4+S}return d&&(n.set(c,e),e+=d),e},Cm=function(n,e,t,i,r){ft(n,e,101010256),ft(n,e+8,t),ft(n,e+10,t),ft(n,e+12,i),ft(n,e+16,r)},If=(function(){function n(e){this.filename=e,this.c=Am(),this.size=0,this.compression=0}return n.prototype.process=function(e,t){this.ondata(null,e,t)},n.prototype.push=function(e,t){this.ondata||qt(5),this.c.p(e),this.size+=e.length,t&&(this.crc=this.c.d()),this.process(e,t||!1)},n})(),Df=(function(){function n(e,t){var i=this;t||(t={}),If.call(this,e),this.d=new IS(t,function(r,o){i.ondata(null,r,o)}),this.compression=8,this.flag=NS(t.level)}return n.prototype.process=function(e,t){try{this.d.push(e,t)}catch(i){this.ondata(i,null,t)}},n.prototype.push=function(e,t){If.prototype.push.call(this,e,t)},n})(),Im=(function(){function n(e){this.ondata=e,this.u=[],this.d=1}return n.prototype.add=function(e){var t=this;if(this.ondata||qt(5),this.d&2)this.ondata(qt(4+(this.d&1)*8,0,1),null,!1);else{var i=mn(e.filename),r=i.length,o=e.comment,a=o&&mn(o),c=r!=e.filename.length||a&&o.length!=a.length,u=r+jr(e.extra)+30;r>65535&&this.ondata(qt(11,0,1),null,!1);var h=new ut(u);cl(h,0,e,i,c,-1);var d=[h],p=function(){for(var S=0,T=d;S<T.length;S++){var E=T[S];t.ondata(null,E,!1)}d=[]},m=this.d;this.d=0;var g=this.u.length,y=Nf(e,{f:i,u:c,o:a,t:function(){e.terminate&&e.terminate()},r:function(){if(p(),m){var S=t.u[g+1];S?S.r():t.d=1}m=1}}),M=0;e.ondata=function(S,T,E){if(S)t.ondata(S,T,E),t.terminate();else if(M+=T.length,d.push(T),E){var A=new ut(16);ft(A,0,134695760),ft(A,4,e.crc),ft(A,8,M),ft(A,12,e.size),d.push(A),y.c=M,y.b=u+M+16,y.crc=e.crc,y.size=e.size,m&&y.r(),m=1}else m&&p()},this.u.push(y)}},n.prototype.end=function(){var e=this;if(this.d&2){this.ondata(qt(4+(this.d&1)*8,0,1),null,!0);return}this.d?this.e():this.u.push({r:function(){e.d&1&&(e.u.splice(-1,1),e.e())},t:function(){}}),this.d=3},n.prototype.e=function(){for(var e=0,t=0,i=0,r=0,o=this.u;r<o.length;r++){var a=o[r];i+=46+a.f.length+jr(a.extra)+(a.o?a.o.length:0)}for(var c=new ut(i+22),u=0,h=this.u;u<h.length;u++){var a=h[u];cl(c,e,a,a.f,a.u,-a.c-2,t,a.o),e+=46+a.f.length+jr(a.extra)+(a.o?a.o.length:0),t+=a.b}Cm(c,e,this.u.length,i,t),this.ondata(null,c,!0),this.d=2},n.prototype.terminate=function(){for(var e=0,t=this.u;e<t.length;e++){var i=t[e];i.t()}this.d=2},n})()});var Fm=W(()=>{});var Rm=W(()=>{Fm()});var Lm=W(()=>{});var DS,B4,Nm=W(()=>{Rm();Lm();DS=()=>({version:1,printed:[],numbers:[],guide:null}),B4=DS()});var Dm=W(()=>{});var Bm=W(()=>{});var Om,z4,Gm=W(()=>{Om=()=>({side:"right",heights:!1,target:null}),z4={version:1,layout:Om(),individual:Om()}});var km=W(()=>{});var zm=W(()=>{});var Um=W(()=>{});var Of=W(()=>{});var Xm=W(()=>{Of()});var Gf=W(()=>{Xm()});var kf=W(()=>{});var zf=W(()=>{});var Vm,Hm=W(()=>{Vm={supportMode:"linked",sideLevels:{},protectedRegions:[],segmented:!1,segmentHeight:30,segmentWebLines:2,observations:[]}});var Wm,Ym=W(()=>{zf();Wm={rootMinThickness:1.2,minBedArea:25,contactOverrides:[],manualContacts:null,columnOrigins:[],heightLocks:[]}});var lD,fl=W(()=>{zf();Hm();Ym();lD=Object.freeze({...Wm,...Vm,followSource:!0,supportLayout:"individual",branchDiameter:3,branchRootDiameter:4,direction:0,gap:6.1,pitch:19,tabWidth:.86,tabHeight:.64,disableAutoSupport:!0,sizing:"manual",material:"PETG",nozzleDiameter:.6,lineWidth:.66,layerHeight:.24,lines:2,layers:3,removal:"plain",toolClearance:3,wallStyle:"solid",bed:[180,180,180],bedOrigin:"center",protectedFaces:[],supportSizing:"manual",wallThickness:1.8,wallLines:3,footThickness:.84,footLayers:4,footWidth:3.55,braceThickness:2.8,braceLines:4,rootExtra:0,sides:2,heightMode:"uniform",toolCheck:!1,toolJawWidth:.8,toolJawThickness:1.2,toolOpening:2,toolReach:20,preferredContacts:[],wallMode:"straight",contourStep:6,cutOffset:.6,stageGapLimit:30})});var qm=W(()=>{fl();Jr()});var Jr=W(()=>{Gf();kf();qm()});var Uf=W(()=>{Jr()});var Jm=W(()=>{Jr()});var OS,AD,TD,hl=W(()=>{Ge();OS={"z+":new Me,"z-":new Me().makeRotationX(Math.PI),"x+":new Me().makeRotationY(-Math.PI/2),"x-":new Me().makeRotationY(Math.PI/2),"y+":new Me().makeRotationX(Math.PI/2),"y-":new Me().makeRotationX(-Math.PI/2)};for(let n of Object.values(OS))n.elements=n.elements.map(Math.round);AD=new Me().set(0,-1,0,0,1,0,0,0,0,0,1,0,0,0,0,1),TD=new Me});var Xf=W(()=>{Uf();Jm();Gf();kf();hl();Jr()});var $m=W(()=>{Xf()});var Km=W(()=>{zm();Um();Uf();Of();Jr();$m();Xf();hl();fl()});var gB,Qm=W(()=>{km();Km();gB=64*1024*1024});var e_=W(()=>{});var t_=W(()=>{e_()});var PB,n_=W(()=>{Qm();t_();PB=8*1024*1024});var Vf=W(()=>{});var dl=W(()=>{Vf()});var r_=W(()=>{dl()});var s_=W(()=>{fl();dl()});var o_=W(()=>{dl()});function Hf(n){return String(n).replace(/[０-９．＋－＊／（）]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/[×✕]/g,"*").replace(/÷/g,"/").replace(/[−–]/g,"-")}var Wf=W(()=>{});function pl(n){if(n!=null&&(typeof n!="object"||Array.isArray(n)))throw Error("\u540D\u524D\u4ED8\u304D\u5BF8\u6CD5\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");let e=Object.entries(n||{});if(e.length>64)throw Error("\u540D\u524D\u4ED8\u304D\u5BF8\u6CD5\u306F64\u500B\u307E\u3067\u767B\u9332\u3067\u304D\u307E\u3059");let t=Object.create(null);for(let[i,r]of e){if(!zS.test(i))throw Error("\u5BF8\u6CD5\u540D\u306F\u6587\u5B57\u307E\u305F\u306F _ \u3067\u59CB\u3081\u300132\u6587\u5B57\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(r)||Math.abs(r)>1e4)throw Error("\u5BF8\u6CD5\u300C"+i+"\u300D\u306F -10000\u301C10000 mm \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");t[i]=r}return t}var zS,Yf=W(()=>{Wf();zS=/^[\p{L}_][\p{L}\p{N}_]{0,31}$/u});function a_(n={}){if(!n||typeof n!="object"||Array.isArray(n)||Object.keys(n).length>64)throw Error("\u5BF8\u6CD5\u306E\u5F0F\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=Object.create(null);for(let[t,i]of Object.entries(n)){if(pl({[t]:0}),typeof i!="string"||!i.trim()||i.length>256)throw Error("\u5BF8\u6CD5\u300C"+t+"\u300D\u306E\u5F0F\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");e[t]=Hf(i).trim().replace(/^=/,"").trim()}return e}var l_=W(()=>{Yf();Wf()});var c_=rt((YB,ml)=>{(function(){"use strict";var n={};n.version="6.4.2.2",n.use_lines=!0,n.use_xyz=!1;var e=!1;typeof ml<"u"&&ml.exports?(ml.exports=n,e=!0):(typeof define=="function"&&define.amd&&define(n),typeof document<"u"?window.ClipperLib=n:self.ClipperLib=n);var t;if(e){var i="chrome";t="Netscape"}else{var i=navigator.userAgent.toString().toLowerCase();t=navigator.appName}var r={};i.indexOf("chrome")!=-1&&i.indexOf("chromium")==-1?r.chrome=1:r.chrome=0,i.indexOf("chromium")!=-1?r.chromium=1:r.chromium=0,i.indexOf("safari")!=-1&&i.indexOf("chrome")==-1&&i.indexOf("chromium")==-1?r.safari=1:r.safari=0,i.indexOf("firefox")!=-1?r.firefox=1:r.firefox=0,i.indexOf("firefox/17")!=-1?r.firefox17=1:r.firefox17=0,i.indexOf("firefox/15")!=-1?r.firefox15=1:r.firefox15=0,i.indexOf("firefox/3")!=-1?r.firefox3=1:r.firefox3=0,i.indexOf("opera")!=-1?r.opera=1:r.opera=0,i.indexOf("msie 10")!=-1?r.msie10=1:r.msie10=0,i.indexOf("msie 9")!=-1?r.msie9=1:r.msie9=0,i.indexOf("msie 8")!=-1?r.msie8=1:r.msie8=0,i.indexOf("msie 7")!=-1?r.msie7=1:r.msie7=0,i.indexOf("msie ")!=-1?r.msie=1:r.msie=0,n.biginteger_used=null;var o,a=0xdeadbeefcafe,c=(a&16777215)==15715070;function u(s,l,f){n.biginteger_used=1,s!=null&&(typeof s=="number"&&typeof l>"u"?this.fromInt(s):typeof s=="number"?this.fromNumber(s,l,f):l==null&&typeof s!="string"?this.fromString(s,256):this.fromString(s,l))}function h(){return new u(null,void 0,void 0)}function d(s,l,f,_,x,w){for(;--w>=0;){var I=l*this[s++]+f[_]+x;x=Math.floor(I/67108864),f[_++]=I&67108863}return x}function p(s,l,f,_,x,w){for(var I=l&32767,z=l>>15;--w>=0;){var U=this[s]&32767,Q=this[s++]>>15,oe=z*U+Q*I;U=I*U+((oe&32767)<<15)+f[_]+(x&1073741823),x=(U>>>30)+(oe>>>15)+z*Q+(x>>>30),f[_++]=U&1073741823}return x}function m(s,l,f,_,x,w){for(var I=l&16383,z=l>>14;--w>=0;){var U=this[s]&16383,Q=this[s++]>>14,oe=z*U+Q*I;U=I*U+((oe&16383)<<14)+f[_]+x,x=(U>>28)+(oe>>14)+z*Q,f[_++]=U&268435455}return x}c&&t=="Microsoft Internet Explorer"?(u.prototype.am=p,o=30):c&&t!="Netscape"?(u.prototype.am=d,o=26):(u.prototype.am=m,o=28),u.prototype.DB=o,u.prototype.DM=(1<<o)-1,u.prototype.DV=1<<o;var g=52;u.prototype.FV=Math.pow(2,g),u.prototype.F1=g-o,u.prototype.F2=2*o-g;var y="0123456789abcdefghijklmnopqrstuvwxyz",M=new Array,S,T;for(S=48,T=0;T<=9;++T)M[S++]=T;for(S=97,T=10;T<36;++T)M[S++]=T;for(S=65,T=10;T<36;++T)M[S++]=T;function E(s){return y.charAt(s)}function A(s,l){var f=M[s.charCodeAt(l)];return f??-1}function P(s){for(var l=this.t-1;l>=0;--l)s[l]=this[l];s.t=this.t,s.s=this.s}function C(s){this.t=1,this.s=s<0?-1:0,s>0?this[0]=s:s<-1?this[0]=s+this.DV:this.t=0}function F(s){var l=h();return l.fromInt(s),l}function N(s,l){var f;if(l==16)f=4;else if(l==8)f=3;else if(l==256)f=8;else if(l==2)f=1;else if(l==32)f=5;else if(l==4)f=2;else{this.fromRadix(s,l);return}this.t=0,this.s=0;for(var _=s.length,x=!1,w=0;--_>=0;){var I=f==8?s[_]&255:A(s,_);if(I<0){s.charAt(_)=="-"&&(x=!0);continue}x=!1,w==0?this[this.t++]=I:w+f>this.DB?(this[this.t-1]|=(I&(1<<this.DB-w)-1)<<w,this[this.t++]=I>>this.DB-w):this[this.t-1]|=I<<w,w+=f,w>=this.DB&&(w-=this.DB)}f==8&&(s[0]&128)!=0&&(this.s=-1,w>0&&(this[this.t-1]|=(1<<this.DB-w)-1<<w)),this.clamp(),x&&u.ZERO.subTo(this,this)}function D(){for(var s=this.s&this.DM;this.t>0&&this[this.t-1]==s;)--this.t}function O(s){if(this.s<0)return"-"+this.negate().toString(s);var l;if(s==16)l=4;else if(s==8)l=3;else if(s==2)l=1;else if(s==32)l=5;else if(s==4)l=2;else return this.toRadix(s);var f=(1<<l)-1,_,x=!1,w="",I=this.t,z=this.DB-I*this.DB%l;if(I-- >0)for(z<this.DB&&(_=this[I]>>z)>0&&(x=!0,w=E(_));I>=0;)z<l?(_=(this[I]&(1<<z)-1)<<l-z,_|=this[--I]>>(z+=this.DB-l)):(_=this[I]>>(z-=l)&f,z<=0&&(z+=this.DB,--I)),_>0&&(x=!0),x&&(w+=E(_));return x?w:"0"}function k(){var s=h();return u.ZERO.subTo(this,s),s}function Y(){return this.s<0?this.negate():this}function V(s){var l=this.s-s.s;if(l!=0)return l;var f=this.t;if(l=f-s.t,l!=0)return this.s<0?-l:l;for(;--f>=0;)if((l=this[f]-s[f])!=0)return l;return 0}function q(s){var l=1,f;return(f=s>>>16)!=0&&(s=f,l+=16),(f=s>>8)!=0&&(s=f,l+=8),(f=s>>4)!=0&&(s=f,l+=4),(f=s>>2)!=0&&(s=f,l+=2),(f=s>>1)!=0&&(s=f,l+=1),l}function te(){return this.t<=0?0:this.DB*(this.t-1)+q(this[this.t-1]^this.s&this.DM)}function $(s,l){var f;for(f=this.t-1;f>=0;--f)l[f+s]=this[f];for(f=s-1;f>=0;--f)l[f]=0;l.t=this.t+s,l.s=this.s}function H(s,l){for(var f=s;f<this.t;++f)l[f-s]=this[f];l.t=Math.max(this.t-s,0),l.s=this.s}function ae(s,l){var f=s%this.DB,_=this.DB-f,x=(1<<_)-1,w=Math.floor(s/this.DB),I=this.s<<f&this.DM,z;for(z=this.t-1;z>=0;--z)l[z+w+1]=this[z]>>_|I,I=(this[z]&x)<<f;for(z=w-1;z>=0;--z)l[z]=0;l[w]=I,l.t=this.t+w+1,l.s=this.s,l.clamp()}function fe(s,l){l.s=this.s;var f=Math.floor(s/this.DB);if(f>=this.t){l.t=0;return}var _=s%this.DB,x=this.DB-_,w=(1<<_)-1;l[0]=this[f]>>_;for(var I=f+1;I<this.t;++I)l[I-f-1]|=(this[I]&w)<<x,l[I-f]=this[I]>>_;_>0&&(l[this.t-f-1]|=(this.s&w)<<x),l.t=this.t-f,l.clamp()}function _e(s,l){for(var f=0,_=0,x=Math.min(s.t,this.t);f<x;)_+=this[f]-s[f],l[f++]=_&this.DM,_>>=this.DB;if(s.t<this.t){for(_-=s.s;f<this.t;)_+=this[f],l[f++]=_&this.DM,_>>=this.DB;_+=this.s}else{for(_+=this.s;f<s.t;)_-=s[f],l[f++]=_&this.DM,_>>=this.DB;_-=s.s}l.s=_<0?-1:0,_<-1?l[f++]=this.DV+_:_>0&&(l[f++]=_),l.t=f,l.clamp()}function xe(s,l){var f=this.abs(),_=s.abs(),x=f.t;for(l.t=x+_.t;--x>=0;)l[x]=0;for(x=0;x<_.t;++x)l[x+f.t]=f.am(0,_[x],l,x,0,f.t);l.s=0,l.clamp(),this.s!=s.s&&u.ZERO.subTo(l,l)}function be(s){for(var l=this.abs(),f=s.t=2*l.t;--f>=0;)s[f]=0;for(f=0;f<l.t-1;++f){var _=l.am(f,l[f],s,2*f,0,1);(s[f+l.t]+=l.am(f+1,2*l[f],s,2*f+1,_,l.t-f-1))>=l.DV&&(s[f+l.t]-=l.DV,s[f+l.t+1]=1)}s.t>0&&(s[s.t-1]+=l.am(f,l[f],s,2*f,0,1)),s.s=0,s.clamp()}function Se(s,l,f){var _=s.abs();if(!(_.t<=0)){var x=this.abs();if(x.t<_.t){l?.fromInt(0),f!=null&&this.copyTo(f);return}f==null&&(f=h());var w=h(),I=this.s,z=s.s,U=this.DB-q(_[_.t-1]);U>0?(_.lShiftTo(U,w),x.lShiftTo(U,f)):(_.copyTo(w),x.copyTo(f));var Q=w.t,oe=w[Q-1];if(oe!=0){var ie=oe*(1<<this.F1)+(Q>1?w[Q-2]>>this.F2:0),ce=this.FV/ie,ye=(1<<this.F1)/ie,Ce=1<<this.F2,Ie=f.t,Ze=Ie-Q,Mt=l??h();for(w.dlShiftTo(Ze,Mt),f.compareTo(Mt)>=0&&(f[f.t++]=1,f.subTo(Mt,f)),u.ONE.dlShiftTo(Q,Mt),Mt.subTo(w,w);w.t<Q;)w[w.t++]=0;for(;--Ze>=0;){var Jt=f[--Ie]==oe?this.DM:Math.floor(f[Ie]*ce+(f[Ie-1]+Ce)*ye);if((f[Ie]+=w.am(0,Jt,f,Ze,0,Q))<Jt)for(w.dlShiftTo(Ze,Mt),f.subTo(Mt,f);f[Ie]<--Jt;)f.subTo(Mt,f)}l!=null&&(f.drShiftTo(Q,l),I!=z&&u.ZERO.subTo(l,l)),f.t=Q,f.clamp(),U>0&&f.rShiftTo(U,f),I<0&&u.ZERO.subTo(f,f)}}}function Fe(s){var l=h();return this.abs().divRemTo(s,null,l),this.s<0&&l.compareTo(u.ZERO)>0&&s.subTo(l,l),l}function Ve(s){this.m=s}function He(s){return s.s<0||s.compareTo(this.m)>=0?s.mod(this.m):s}function Pt(s){return s}function rn(s){s.divRemTo(this.m,null,s)}function Ct(s,l,f){s.multiplyTo(l,f),this.reduce(f)}function Gt(s,l){s.squareTo(l),this.reduce(l)}Ve.prototype.convert=He,Ve.prototype.revert=Pt,Ve.prototype.reduce=rn,Ve.prototype.mulTo=Ct,Ve.prototype.sqrTo=Gt;function Lt(){if(this.t<1)return 0;var s=this[0];if((s&1)==0)return 0;var l=s&3;return l=l*(2-(s&15)*l)&15,l=l*(2-(s&255)*l)&255,l=l*(2-((s&65535)*l&65535))&65535,l=l*(2-s*l%this.DV)%this.DV,l>0?this.DV-l:-l}function mt(s){this.m=s,this.mp=s.invDigit(),this.mpl=this.mp&32767,this.mph=this.mp>>15,this.um=(1<<s.DB-15)-1,this.mt2=2*s.t}function kt(s){var l=h();return s.abs().dlShiftTo(this.m.t,l),l.divRemTo(this.m,null,l),s.s<0&&l.compareTo(u.ZERO)>0&&this.m.subTo(l,l),l}function Bn(s){var l=h();return s.copyTo(l),this.reduce(l),l}function On(s){for(;s.t<=this.mt2;)s[s.t++]=0;for(var l=0;l<this.m.t;++l){var f=s[l]&32767,_=f*this.mpl+((f*this.mph+(s[l]>>15)*this.mpl&this.um)<<15)&s.DM;for(f=l+this.m.t,s[f]+=this.m.am(0,_,s,l,0,this.m.t);s[f]>=s.DV;)s[f]-=s.DV,s[++f]++}s.clamp(),s.drShiftTo(this.m.t,s),s.compareTo(this.m)>=0&&s.subTo(this.m,s)}function Ll(s,l){s.squareTo(l),this.reduce(l)}function lo(s,l,f){s.multiplyTo(l,f),this.reduce(f)}mt.prototype.convert=kt,mt.prototype.revert=Bn,mt.prototype.reduce=On,mt.prototype.mulTo=lo,mt.prototype.sqrTo=Ll;function Nl(){return(this.t>0?this[0]&1:this.s)==0}function vt(s,l){if(s>4294967295||s<1)return u.ONE;var f=h(),_=h(),x=l.convert(this),w=q(s)-1;for(x.copyTo(f);--w>=0;)if(l.sqrTo(f,_),(s&1<<w)>0)l.mulTo(_,x,f);else{var I=f;f=_,_=I}return l.revert(f)}function Dl(s,l){var f;return s<256||l.isEven()?f=new Ve(l):f=new mt(l),this.exp(s,f)}u.prototype.copyTo=P,u.prototype.fromInt=C,u.prototype.fromString=N,u.prototype.clamp=D,u.prototype.dlShiftTo=$,u.prototype.drShiftTo=H,u.prototype.lShiftTo=ae,u.prototype.rShiftTo=fe,u.prototype.subTo=_e,u.prototype.multiplyTo=xe,u.prototype.squareTo=be,u.prototype.divRemTo=Se,u.prototype.invDigit=Lt,u.prototype.isEven=Nl,u.prototype.exp=vt,u.prototype.toString=O,u.prototype.negate=k,u.prototype.abs=Y,u.prototype.compareTo=V,u.prototype.bitLength=te,u.prototype.mod=Fe,u.prototype.modPowInt=Dl,u.ZERO=F(0),u.ONE=F(1);function Gn(){var s=h();return this.copyTo(s),s}function Bl(){if(this.s<0){if(this.t==1)return this[0]-this.DV;if(this.t==0)return-1}else{if(this.t==1)return this[0];if(this.t==0)return 0}return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function co(){return this.t==0?this.s:this[0]<<24>>24}function Ol(){return this.t==0?this.s:this[0]<<16>>16}function Gl(s){return Math.floor(Math.LN2*this.DB/Math.log(s))}function kl(){return this.s<0?-1:this.t<=0||this.t==1&&this[0]<=0?0:1}function qi(s){if(s==null&&(s=10),this.signum()==0||s<2||s>36)return"0";var l=this.chunkSize(s),f=Math.pow(s,l),_=F(f),x=h(),w=h(),I="";for(this.divRemTo(_,x,w);x.signum()>0;)I=(f+w.intValue()).toString(s).substr(1)+I,x.divRemTo(_,x,w);return w.intValue().toString(s)+I}function ss(s,l){this.fromInt(0),l==null&&(l=10);for(var f=this.chunkSize(l),_=Math.pow(l,f),x=!1,w=0,I=0,z=0;z<s.length;++z){var U=A(s,z);if(U<0){s.charAt(z)=="-"&&this.signum()==0&&(x=!0);continue}I=l*I+U,++w>=f&&(this.dMultiply(_),this.dAddOffset(I,0),w=0,I=0)}w>0&&(this.dMultiply(Math.pow(l,w)),this.dAddOffset(I,0)),x&&u.ZERO.subTo(this,this)}function mi(s,l,f){if(typeof l=="number")if(s<2)this.fromInt(1);else for(this.fromNumber(s,f),this.testBit(s-1)||this.bitwiseTo(u.ONE.shiftLeft(s-1),it,this),this.isEven()&&this.dAddOffset(1,0);!this.isProbablePrime(l);)this.dAddOffset(2,0),this.bitLength()>s&&this.subTo(u.ONE.shiftLeft(s-1),this);else{var _=new Array,x=s&7;_.length=(s>>3)+1,l.nextBytes(_),x>0?_[0]&=(1<<x)-1:_[0]=0,this.fromString(_,256)}}function kn(){var s=this.t,l=new Array;l[0]=this.s;var f=this.DB-s*this.DB%8,_,x=0;if(s-- >0)for(f<this.DB&&(_=this[s]>>f)!=(this.s&this.DM)>>f&&(l[x++]=_|this.s<<this.DB-f);s>=0;)f<8?(_=(this[s]&(1<<f)-1)<<8-f,_|=this[--s]>>(f+=this.DB-8)):(_=this[s]>>(f-=8)&255,f<=0&&(f+=this.DB,--s)),(_&128)!=0&&(_|=-256),x==0&&(this.s&128)!=(_&128)&&++x,(x>0||_!=this.s)&&(l[x++]=_);return l}function _n(s){return this.compareTo(s)==0}function ji(s){return this.compareTo(s)<0?this:s}function zl(s){return this.compareTo(s)>0?this:s}function Ji(s,l,f){var _,x,w=Math.min(s.t,this.t);for(_=0;_<w;++_)f[_]=l(this[_],s[_]);if(s.t<this.t){for(x=s.s&this.DM,_=w;_<this.t;++_)f[_]=l(this[_],x);f.t=this.t}else{for(x=this.s&this.DM,_=w;_<s.t;++_)f[_]=l(x,s[_]);f.t=s.t}f.s=l(this.s,s.s),f.clamp()}function hn(s,l){return s&l}function Ul(s){var l=h();return this.bitwiseTo(s,hn,l),l}function it(s,l){return s|l}function _i(s){var l=h();return this.bitwiseTo(s,it,l),l}function De(s,l){return s^l}function Xl(s){var l=h();return this.bitwiseTo(s,De,l),l}function gt(s,l){return s&~l}function uo(s){var l=h();return this.bitwiseTo(s,gt,l),l}function Vl(){for(var s=h(),l=0;l<this.t;++l)s[l]=this.DM&~this[l];return s.t=this.t,s.s=~this.s,s}function Hl(s){var l=h();return s<0?this.rShiftTo(-s,l):this.lShiftTo(s,l),l}function Wl(s){var l=h();return s<0?this.lShiftTo(-s,l):this.rShiftTo(s,l),l}function os(s){if(s==0)return-1;var l=0;return(s&65535)==0&&(s>>=16,l+=16),(s&255)==0&&(s>>=8,l+=8),(s&15)==0&&(s>>=4,l+=4),(s&3)==0&&(s>>=2,l+=2),(s&1)==0&&++l,l}function as(){for(var s=0;s<this.t;++s)if(this[s]!=0)return s*this.DB+os(this[s]);return this.s<0?this.t*this.DB:-1}function fo(s){for(var l=0;s!=0;)s&=s-1,++l;return l}function Yl(){for(var s=0,l=this.s&this.DM,f=0;f<this.t;++f)s+=fo(this[f]^l);return s}function ho(s){var l=Math.floor(s/this.DB);return l>=this.t?this.s!=0:(this[l]&1<<s%this.DB)!=0}function gi(s,l){var f=u.ONE.shiftLeft(s);return this.bitwiseTo(f,l,f),f}function $i(s){return this.changeBit(s,it)}function Zl(s){return this.changeBit(s,gt)}function po(s){return this.changeBit(s,De)}function ql(s,l){for(var f=0,_=0,x=Math.min(s.t,this.t);f<x;)_+=this[f]+s[f],l[f++]=_&this.DM,_>>=this.DB;if(s.t<this.t){for(_+=s.s;f<this.t;)_+=this[f],l[f++]=_&this.DM,_>>=this.DB;_+=this.s}else{for(_+=this.s;f<s.t;)_+=s[f],l[f++]=_&this.DM,_>>=this.DB;_+=s.s}l.s=_<0?-1:0,_>0?l[f++]=_:_<-1&&(l[f++]=this.DV+_),l.t=f,l.clamp()}function Ki(s){var l=h();return this.addTo(s,l),l}function Qi(s){var l=h();return this.subTo(s,l),l}function mo(s){var l=h();return this.multiplyTo(s,l),l}function _o(){var s=h();return this.squareTo(s),s}function yi(s){var l=h();return this.divRemTo(s,l,null),l}function jl(s){var l=h();return this.divRemTo(s,null,l),l}function Jl(s){var l=h(),f=h();return this.divRemTo(s,l,f),new Array(l,f)}function $l(s){this[this.t]=this.am(0,s-1,this,0,0,this.t),++this.t,this.clamp()}function Kl(s,l){if(s!=0){for(;this.t<=l;)this[this.t++]=0;for(this[l]+=s;this[l]>=this.DV;)this[l]-=this.DV,++l>=this.t&&(this[this.t++]=0),++this[l]}}function gn(){}function er(s){return s}function Ql(s,l,f){s.multiplyTo(l,f)}function ec(s,l){s.squareTo(l)}gn.prototype.convert=er,gn.prototype.revert=er,gn.prototype.mulTo=Ql,gn.prototype.sqrTo=ec;function tc(s){return this.exp(s,new gn)}function go(s,l,f){var _=Math.min(this.t+s.t,l);for(f.s=0,f.t=_;_>0;)f[--_]=0;var x;for(x=f.t-this.t;_<x;++_)f[_+this.t]=this.am(0,s[_],f,_,0,this.t);for(x=Math.min(s.t,l);_<x;++_)this.am(0,s[_],f,_,0,l-_);f.clamp()}function nc(s,l,f){--l;var _=f.t=this.t+s.t-l;for(f.s=0;--_>=0;)f[_]=0;for(_=Math.max(l-this.t,0);_<s.t;++_)f[this.t+_-l]=this.am(l-_,s[_],f,0,0,this.t+_-l);f.clamp(),f.drShiftTo(1,f)}function zn(s){this.r2=h(),this.q3=h(),u.ONE.dlShiftTo(2*s.t,this.r2),this.mu=this.r2.divide(s),this.m=s}function ic(s){if(s.s<0||s.t>2*this.m.t)return s.mod(this.m);if(s.compareTo(this.m)<0)return s;var l=h();return s.copyTo(l),this.reduce(l),l}function tr(s){return s}function rc(s){for(s.drShiftTo(this.m.t-1,this.r2),s.t>this.m.t+1&&(s.t=this.m.t+1,s.clamp()),this.mu.multiplyUpperTo(this.r2,this.m.t+1,this.q3),this.m.multiplyLowerTo(this.q3,this.m.t+1,this.r2);s.compareTo(this.r2)<0;)s.dAddOffset(1,this.m.t+1);for(s.subTo(this.r2,s);s.compareTo(this.m)>=0;)s.subTo(this.m,s)}function sc(s,l){s.squareTo(l),this.reduce(l)}function nr(s,l,f){s.multiplyTo(l,f),this.reduce(f)}zn.prototype.convert=ic,zn.prototype.revert=tr,zn.prototype.reduce=rc,zn.prototype.mulTo=nr,zn.prototype.sqrTo=sc;function yo(s,l){var f=s.bitLength(),_,x=F(1),w;if(f<=0)return x;f<18?_=1:f<48?_=3:f<144?_=4:f<768?_=5:_=6,f<8?w=new Ve(l):l.isEven()?w=new zn(l):w=new mt(l);var I=new Array,z=3,U=_-1,Q=(1<<_)-1;if(I[1]=w.convert(this),_>1){var oe=h();for(w.sqrTo(I[1],oe);z<=Q;)I[z]=h(),w.mulTo(oe,I[z-2],I[z]),z+=2}var ie=s.t-1,ce,ye=!0,Ce=h(),Ie;for(f=q(s[ie])-1;ie>=0;){for(f>=U?ce=s[ie]>>f-U&Q:(ce=(s[ie]&(1<<f+1)-1)<<U-f,ie>0&&(ce|=s[ie-1]>>this.DB+f-U)),z=_;(ce&1)==0;)ce>>=1,--z;if((f-=z)<0&&(f+=this.DB,--ie),ye)I[ce].copyTo(x),ye=!1;else{for(;z>1;)w.sqrTo(x,Ce),w.sqrTo(Ce,x),z-=2;z>0?w.sqrTo(x,Ce):(Ie=x,x=Ce,Ce=Ie),w.mulTo(Ce,I[ce],x)}for(;ie>=0&&(s[ie]&1<<f)==0;)w.sqrTo(x,Ce),Ie=x,x=Ce,Ce=Ie,--f<0&&(f=this.DB-1,--ie)}return w.revert(x)}function ir(s){var l=this.s<0?this.negate():this.clone(),f=s.s<0?s.negate():s.clone();if(l.compareTo(f)<0){var _=l;l=f,f=_}var x=l.getLowestSetBit(),w=f.getLowestSetBit();if(w<0)return l;for(x<w&&(w=x),w>0&&(l.rShiftTo(w,l),f.rShiftTo(w,f));l.signum()>0;)(x=l.getLowestSetBit())>0&&l.rShiftTo(x,l),(x=f.getLowestSetBit())>0&&f.rShiftTo(x,f),l.compareTo(f)>=0?(l.subTo(f,l),l.rShiftTo(1,l)):(f.subTo(l,f),f.rShiftTo(1,f));return w>0&&f.lShiftTo(w,f),f}function oc(s){if(s<=0)return 0;var l=this.DV%s,f=this.s<0?s-1:0;if(this.t>0)if(l==0)f=this[0]%s;else for(var _=this.t-1;_>=0;--_)f=(l*f+this[_])%s;return f}function ac(s){var l=s.isEven();if(this.isEven()&&l||s.signum()==0)return u.ZERO;for(var f=s.clone(),_=this.clone(),x=F(1),w=F(0),I=F(0),z=F(1);f.signum()!=0;){for(;f.isEven();)f.rShiftTo(1,f),l?((!x.isEven()||!w.isEven())&&(x.addTo(this,x),w.subTo(s,w)),x.rShiftTo(1,x)):w.isEven()||w.subTo(s,w),w.rShiftTo(1,w);for(;_.isEven();)_.rShiftTo(1,_),l?((!I.isEven()||!z.isEven())&&(I.addTo(this,I),z.subTo(s,z)),I.rShiftTo(1,I)):z.isEven()||z.subTo(s,z),z.rShiftTo(1,z);f.compareTo(_)>=0?(f.subTo(_,f),l&&x.subTo(I,x),w.subTo(z,w)):(_.subTo(f,_),l&&I.subTo(x,I),z.subTo(w,z))}if(_.compareTo(u.ONE)!=0)return u.ZERO;if(z.compareTo(s)>=0)return z.subtract(s);if(z.signum()<0)z.addTo(s,z);else return z;return z.signum()<0?z.add(s):z}var Je=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,317,331,337,347,349,353,359,367,373,379,383,389,397,401,409,419,421,431,433,439,443,449,457,461,463,467,479,487,491,499,503,509,521,523,541,547,557,563,569,571,577,587,593,599,601,607,613,617,619,631,641,643,647,653,659,661,673,677,683,691,701,709,719,727,733,739,743,751,757,761,769,773,787,797,809,811,821,823,827,829,839,853,857,859,863,877,881,883,887,907,911,919,929,937,941,947,953,967,971,977,983,991,997],lc=(1<<26)/Je[Je.length-1];function xo(s){var l,f=this.abs();if(f.t==1&&f[0]<=Je[Je.length-1]){for(l=0;l<Je.length;++l)if(f[0]==Je[l])return!0;return!1}if(f.isEven())return!1;for(l=1;l<Je.length;){for(var _=Je[l],x=l+1;x<Je.length&&_<lc;)_*=Je[x++];for(_=f.modInt(_);l<x;)if(_%Je[l++]==0)return!1}return f.millerRabin(s)}function rr(s){var l=this.subtract(u.ONE),f=l.getLowestSetBit();if(f<=0)return!1;var _=l.shiftRight(f);s=s+1>>1,s>Je.length&&(s=Je.length);for(var x=h(),w=0;w<s;++w){x.fromInt(Je[Math.floor(Math.random()*Je.length)]);var I=x.modPow(_,this);if(I.compareTo(u.ONE)!=0&&I.compareTo(l)!=0){for(var z=1;z++<f&&I.compareTo(l)!=0;)if(I=I.modPowInt(2,this),I.compareTo(u.ONE)==0)return!1;if(I.compareTo(l)!=0)return!1}}return!0}u.prototype.chunkSize=Gl,u.prototype.toRadix=qi,u.prototype.fromRadix=ss,u.prototype.fromNumber=mi,u.prototype.bitwiseTo=Ji,u.prototype.changeBit=gi,u.prototype.addTo=ql,u.prototype.dMultiply=$l,u.prototype.dAddOffset=Kl,u.prototype.multiplyLowerTo=go,u.prototype.multiplyUpperTo=nc,u.prototype.modInt=oc,u.prototype.millerRabin=rr,u.prototype.clone=Gn,u.prototype.intValue=Bl,u.prototype.byteValue=co,u.prototype.shortValue=Ol,u.prototype.signum=kl,u.prototype.toByteArray=kn,u.prototype.equals=_n,u.prototype.min=ji,u.prototype.max=zl,u.prototype.and=Ul,u.prototype.or=_i,u.prototype.xor=Xl,u.prototype.andNot=uo,u.prototype.not=Vl,u.prototype.shiftLeft=Hl,u.prototype.shiftRight=Wl,u.prototype.getLowestSetBit=as,u.prototype.bitCount=Yl,u.prototype.testBit=ho,u.prototype.setBit=$i,u.prototype.clearBit=Zl,u.prototype.flipBit=po,u.prototype.add=Ki,u.prototype.subtract=Qi,u.prototype.multiply=mo,u.prototype.divide=yi,u.prototype.remainder=jl,u.prototype.divideAndRemainder=Jl,u.prototype.modPow=yo,u.prototype.modInverse=ac,u.prototype.pow=tc,u.prototype.gcd=ir,u.prototype.isProbablePrime=xo,u.prototype.square=_o;var Pe=u;Pe.prototype.IsNegative=function(){return this.compareTo(Pe.ZERO)==-1},Pe.op_Equality=function(s,l){return s.compareTo(l)==0},Pe.op_Inequality=function(s,l){return s.compareTo(l)!=0},Pe.op_GreaterThan=function(s,l){return s.compareTo(l)>0},Pe.op_LessThan=function(s,l){return s.compareTo(l)<0},Pe.op_Addition=function(s,l){return new Pe(s,void 0,void 0).add(new Pe(l,void 0,void 0))},Pe.op_Subtraction=function(s,l){return new Pe(s,void 0,void 0).subtract(new Pe(l,void 0,void 0))},Pe.Int128Mul=function(s,l){return new Pe(s,void 0,void 0).multiply(new Pe(l,void 0,void 0))},Pe.op_Division=function(s,l){return s.divide(l)},Pe.prototype.ToDouble=function(){return parseFloat(this.toString())};var sr=function(s,l){var f;if(typeof Object.getOwnPropertyNames>"u"){for(f in l.prototype)(typeof s.prototype[f]>"u"||s.prototype[f]===Object.prototype[f])&&(s.prototype[f]=l.prototype[f]);for(f in l)typeof s[f]>"u"&&(s[f]=l[f]);s.$baseCtor=l}else{for(var _=Object.getOwnPropertyNames(l.prototype),x=0;x<_.length;x++)typeof Object.getOwnPropertyDescriptor(s.prototype,_[x])>"u"&&Object.defineProperty(s.prototype,_[x],Object.getOwnPropertyDescriptor(l.prototype,_[x]));for(f in l)typeof s[f]>"u"&&(s[f]=l[f]);s.$baseCtor=l}};n.Path=function(){return[]},n.Path.prototype.push=Array.prototype.push,n.Paths=function(){return[]},n.Paths.prototype.push=Array.prototype.push,n.DoublePoint=function(){var s=arguments;this.X=0,this.Y=0,s.length===1?(this.X=s[0].X,this.Y=s[0].Y):s.length===2&&(this.X=s[0],this.Y=s[1])},n.DoublePoint0=function(){this.X=0,this.Y=0},n.DoublePoint0.prototype=n.DoublePoint.prototype,n.DoublePoint1=function(s){this.X=s.X,this.Y=s.Y},n.DoublePoint1.prototype=n.DoublePoint.prototype,n.DoublePoint2=function(s,l){this.X=s,this.Y=l},n.DoublePoint2.prototype=n.DoublePoint.prototype,n.PolyNode=function(){this.m_Parent=null,this.m_polygon=new n.Path,this.m_Index=0,this.m_jointype=0,this.m_endtype=0,this.m_Childs=[],this.IsOpen=!1},n.PolyNode.prototype.IsHoleNode=function(){for(var s=!0,l=this.m_Parent;l!==null;)s=!s,l=l.m_Parent;return s},n.PolyNode.prototype.ChildCount=function(){return this.m_Childs.length},n.PolyNode.prototype.Contour=function(){return this.m_polygon},n.PolyNode.prototype.AddChild=function(s){var l=this.m_Childs.length;this.m_Childs.push(s),s.m_Parent=this,s.m_Index=l},n.PolyNode.prototype.GetNext=function(){return this.m_Childs.length>0?this.m_Childs[0]:this.GetNextSiblingUp()},n.PolyNode.prototype.GetNextSiblingUp=function(){return this.m_Parent===null?null:this.m_Index===this.m_Parent.m_Childs.length-1?this.m_Parent.GetNextSiblingUp():this.m_Parent.m_Childs[this.m_Index+1]},n.PolyNode.prototype.Childs=function(){return this.m_Childs},n.PolyNode.prototype.Parent=function(){return this.m_Parent},n.PolyNode.prototype.IsHole=function(){return this.IsHoleNode()},n.PolyTree=function(){this.m_AllPolys=[],n.PolyNode.call(this)},n.PolyTree.prototype.Clear=function(){for(var s=0,l=this.m_AllPolys.length;s<l;s++)this.m_AllPolys[s]=null;this.m_AllPolys.length=0,this.m_Childs.length=0},n.PolyTree.prototype.GetFirst=function(){return this.m_Childs.length>0?this.m_Childs[0]:null},n.PolyTree.prototype.Total=function(){var s=this.m_AllPolys.length;return s>0&&this.m_Childs[0]!==this.m_AllPolys[0]&&s--,s},sr(n.PolyTree,n.PolyNode),n.Math_Abs_Int64=n.Math_Abs_Int32=n.Math_Abs_Double=function(s){return Math.abs(s)},n.Math_Max_Int32_Int32=function(s,l){return Math.max(s,l)},r.msie||r.opera||r.safari?n.Cast_Int32=function(s){return s|0}:n.Cast_Int32=function(s){return~~s},typeof Number.toInteger>"u"&&(Number.toInteger=null),r.chrome?n.Cast_Int64=function(s){return s<-2147483648||s>2147483647?s<0?Math.ceil(s):Math.floor(s):~~s}:r.firefox&&typeof Number.toInteger=="function"?n.Cast_Int64=function(s){return Number.toInteger(s)}:r.msie7||r.msie8?n.Cast_Int64=function(s){return parseInt(s,10)}:r.msie?n.Cast_Int64=function(s){return s<-2147483648||s>2147483647?s<0?Math.ceil(s):Math.floor(s):s|0}:n.Cast_Int64=function(s){return s<0?Math.ceil(s):Math.floor(s)},n.Clear=function(s){s.length=0},n.PI=3.141592653589793,n.PI2=2*3.141592653589793,n.IntPoint=function(){var s=arguments,l=s.length;if(this.X=0,this.Y=0,n.use_xyz)if(this.Z=0,l===3)this.X=s[0],this.Y=s[1],this.Z=s[2];else if(l===2)this.X=s[0],this.Y=s[1],this.Z=0;else if(l===1)if(s[0]instanceof n.DoublePoint){var f=s[0];this.X=n.Clipper.Round(f.X),this.Y=n.Clipper.Round(f.Y),this.Z=0}else{var _=s[0];typeof _.Z>"u"&&(_.Z=0),this.X=_.X,this.Y=_.Y,this.Z=_.Z}else this.X=0,this.Y=0,this.Z=0;else if(l===2)this.X=s[0],this.Y=s[1];else if(l===1)if(s[0]instanceof n.DoublePoint){var f=s[0];this.X=n.Clipper.Round(f.X),this.Y=n.Clipper.Round(f.Y)}else{var _=s[0];this.X=_.X,this.Y=_.Y}else this.X=0,this.Y=0},n.IntPoint.op_Equality=function(s,l){return s.X===l.X&&s.Y===l.Y},n.IntPoint.op_Inequality=function(s,l){return s.X!==l.X||s.Y!==l.Y},n.IntPoint0=function(){this.X=0,this.Y=0,n.use_xyz&&(this.Z=0)},n.IntPoint0.prototype=n.IntPoint.prototype,n.IntPoint1=function(s){this.X=s.X,this.Y=s.Y,n.use_xyz&&(typeof s.Z>"u"?this.Z=0:this.Z=s.Z)},n.IntPoint1.prototype=n.IntPoint.prototype,n.IntPoint1dp=function(s){this.X=n.Clipper.Round(s.X),this.Y=n.Clipper.Round(s.Y),n.use_xyz&&(this.Z=0)},n.IntPoint1dp.prototype=n.IntPoint.prototype,n.IntPoint2=function(s,l,f){this.X=s,this.Y=l,n.use_xyz&&(typeof f>"u"?this.Z=0:this.Z=f)},n.IntPoint2.prototype=n.IntPoint.prototype,n.IntRect=function(){var s=arguments,l=s.length;if(l===4)this.left=s[0],this.top=s[1],this.right=s[2],this.bottom=s[3];else if(l===1){var f=s[0];this.left=f.left,this.top=f.top,this.right=f.right,this.bottom=f.bottom}else this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0=function(){this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0.prototype=n.IntRect.prototype,n.IntRect1=function(s){this.left=s.left,this.top=s.top,this.right=s.right,this.bottom=s.bottom},n.IntRect1.prototype=n.IntRect.prototype,n.IntRect4=function(s,l,f,_){this.left=s,this.top=l,this.right=f,this.bottom=_},n.IntRect4.prototype=n.IntRect.prototype,n.ClipType={ctIntersection:0,ctUnion:1,ctDifference:2,ctXor:3},n.PolyType={ptSubject:0,ptClip:1},n.PolyFillType={pftEvenOdd:0,pftNonZero:1,pftPositive:2,pftNegative:3},n.JoinType={jtSquare:0,jtRound:1,jtMiter:2},n.EndType={etOpenSquare:0,etOpenRound:1,etOpenButt:2,etClosedLine:3,etClosedPolygon:4},n.EdgeSide={esLeft:0,esRight:1},n.Direction={dRightToLeft:0,dLeftToRight:1},n.TEdge=function(){this.Bot=new n.IntPoint0,this.Curr=new n.IntPoint0,this.Top=new n.IntPoint0,this.Delta=new n.IntPoint0,this.Dx=0,this.PolyTyp=n.PolyType.ptSubject,this.Side=n.EdgeSide.esLeft,this.WindDelta=0,this.WindCnt=0,this.WindCnt2=0,this.OutIdx=0,this.Next=null,this.Prev=null,this.NextInLML=null,this.NextInAEL=null,this.PrevInAEL=null,this.NextInSEL=null,this.PrevInSEL=null},n.IntersectNode=function(){this.Edge1=null,this.Edge2=null,this.Pt=new n.IntPoint0},n.MyIntersectNodeSort=function(){},n.MyIntersectNodeSort.Compare=function(s,l){var f=l.Pt.Y-s.Pt.Y;return f>0?1:f<0?-1:0},n.LocalMinima=function(){this.Y=0,this.LeftBound=null,this.RightBound=null,this.Next=null},n.Scanbeam=function(){this.Y=0,this.Next=null},n.Maxima=function(){this.X=0,this.Next=null,this.Prev=null},n.OutRec=function(){this.Idx=0,this.IsHole=!1,this.IsOpen=!1,this.FirstLeft=null,this.Pts=null,this.BottomPt=null,this.PolyNode=null},n.OutPt=function(){this.Idx=0,this.Pt=new n.IntPoint0,this.Next=null,this.Prev=null},n.Join=function(){this.OutPt1=null,this.OutPt2=null,this.OffPt=new n.IntPoint0},n.ClipperBase=function(){this.m_MinimaList=null,this.m_CurrentLM=null,this.m_edges=new Array,this.m_UseFullRange=!1,this.m_HasOpenPaths=!1,this.PreserveCollinear=!1,this.m_Scanbeam=null,this.m_PolyOuts=null,this.m_ActiveEdges=null},n.ClipperBase.horizontal=-9007199254740992,n.ClipperBase.Skip=-2,n.ClipperBase.Unassigned=-1,n.ClipperBase.tolerance=1e-20,n.ClipperBase.loRange=47453132,n.ClipperBase.hiRange=0xfffffffffffff,n.ClipperBase.near_zero=function(s){return s>-n.ClipperBase.tolerance&&s<n.ClipperBase.tolerance},n.ClipperBase.IsHorizontal=function(s){return s.Delta.Y===0},n.ClipperBase.prototype.PointIsVertex=function(s,l){var f=l;do{if(n.IntPoint.op_Equality(f.Pt,s))return!0;f=f.Next}while(f!==l);return!1},n.ClipperBase.prototype.PointOnLineSegment=function(s,l,f,_){return _?s.X===l.X&&s.Y===l.Y||s.X===f.X&&s.Y===f.Y||s.X>l.X==s.X<f.X&&s.Y>l.Y==s.Y<f.Y&&Pe.op_Equality(Pe.Int128Mul(s.X-l.X,f.Y-l.Y),Pe.Int128Mul(f.X-l.X,s.Y-l.Y)):s.X===l.X&&s.Y===l.Y||s.X===f.X&&s.Y===f.Y||s.X>l.X==s.X<f.X&&s.Y>l.Y==s.Y<f.Y&&(s.X-l.X)*(f.Y-l.Y)===(f.X-l.X)*(s.Y-l.Y)},n.ClipperBase.prototype.PointOnPolygon=function(s,l,f){for(var _=l;;){if(this.PointOnLineSegment(s,_.Pt,_.Next.Pt,f))return!0;if(_=_.Next,_===l)break}return!1},n.ClipperBase.prototype.SlopesEqual=n.ClipperBase.SlopesEqual=function(){var s=arguments,l=s.length,f,_,x,w,I,z,U;return l===3?(f=s[0],_=s[1],U=s[2],U?Pe.op_Equality(Pe.Int128Mul(f.Delta.Y,_.Delta.X),Pe.Int128Mul(f.Delta.X,_.Delta.Y)):n.Cast_Int64(f.Delta.Y*_.Delta.X)===n.Cast_Int64(f.Delta.X*_.Delta.Y)):l===4?(x=s[0],w=s[1],I=s[2],U=s[3],U?Pe.op_Equality(Pe.Int128Mul(x.Y-w.Y,w.X-I.X),Pe.Int128Mul(x.X-w.X,w.Y-I.Y)):n.Cast_Int64((x.Y-w.Y)*(w.X-I.X))-n.Cast_Int64((x.X-w.X)*(w.Y-I.Y))===0):(x=s[0],w=s[1],I=s[2],z=s[3],U=s[4],U?Pe.op_Equality(Pe.Int128Mul(x.Y-w.Y,I.X-z.X),Pe.Int128Mul(x.X-w.X,I.Y-z.Y)):n.Cast_Int64((x.Y-w.Y)*(I.X-z.X))-n.Cast_Int64((x.X-w.X)*(I.Y-z.Y))===0)},n.ClipperBase.SlopesEqual3=function(s,l,f){return f?Pe.op_Equality(Pe.Int128Mul(s.Delta.Y,l.Delta.X),Pe.Int128Mul(s.Delta.X,l.Delta.Y)):n.Cast_Int64(s.Delta.Y*l.Delta.X)===n.Cast_Int64(s.Delta.X*l.Delta.Y)},n.ClipperBase.SlopesEqual4=function(s,l,f,_){return _?Pe.op_Equality(Pe.Int128Mul(s.Y-l.Y,l.X-f.X),Pe.Int128Mul(s.X-l.X,l.Y-f.Y)):n.Cast_Int64((s.Y-l.Y)*(l.X-f.X))-n.Cast_Int64((s.X-l.X)*(l.Y-f.Y))===0},n.ClipperBase.SlopesEqual5=function(s,l,f,_,x){return x?Pe.op_Equality(Pe.Int128Mul(s.Y-l.Y,f.X-_.X),Pe.Int128Mul(s.X-l.X,f.Y-_.Y)):n.Cast_Int64((s.Y-l.Y)*(f.X-_.X))-n.Cast_Int64((s.X-l.X)*(f.Y-_.Y))===0},n.ClipperBase.prototype.Clear=function(){this.DisposeLocalMinimaList();for(var s=0,l=this.m_edges.length;s<l;++s){for(var f=0,_=this.m_edges[s].length;f<_;++f)this.m_edges[s][f]=null;n.Clear(this.m_edges[s])}n.Clear(this.m_edges),this.m_UseFullRange=!1,this.m_HasOpenPaths=!1},n.ClipperBase.prototype.DisposeLocalMinimaList=function(){for(;this.m_MinimaList!==null;){var s=this.m_MinimaList.Next;this.m_MinimaList=null,this.m_MinimaList=s}this.m_CurrentLM=null},n.ClipperBase.prototype.RangeTest=function(s,l){l.Value?(s.X>n.ClipperBase.hiRange||s.Y>n.ClipperBase.hiRange||-s.X>n.ClipperBase.hiRange||-s.Y>n.ClipperBase.hiRange)&&n.Error("Coordinate outside allowed range in RangeTest()."):(s.X>n.ClipperBase.loRange||s.Y>n.ClipperBase.loRange||-s.X>n.ClipperBase.loRange||-s.Y>n.ClipperBase.loRange)&&(l.Value=!0,this.RangeTest(s,l))},n.ClipperBase.prototype.InitEdge=function(s,l,f,_){s.Next=l,s.Prev=f,s.Curr.X=_.X,s.Curr.Y=_.Y,n.use_xyz&&(s.Curr.Z=_.Z),s.OutIdx=-1},n.ClipperBase.prototype.InitEdge2=function(s,l){s.Curr.Y>=s.Next.Curr.Y?(s.Bot.X=s.Curr.X,s.Bot.Y=s.Curr.Y,n.use_xyz&&(s.Bot.Z=s.Curr.Z),s.Top.X=s.Next.Curr.X,s.Top.Y=s.Next.Curr.Y,n.use_xyz&&(s.Top.Z=s.Next.Curr.Z)):(s.Top.X=s.Curr.X,s.Top.Y=s.Curr.Y,n.use_xyz&&(s.Top.Z=s.Curr.Z),s.Bot.X=s.Next.Curr.X,s.Bot.Y=s.Next.Curr.Y,n.use_xyz&&(s.Bot.Z=s.Next.Curr.Z)),this.SetDx(s),s.PolyTyp=l},n.ClipperBase.prototype.FindNextLocMin=function(s){for(var l;;){for(;n.IntPoint.op_Inequality(s.Bot,s.Prev.Bot)||n.IntPoint.op_Equality(s.Curr,s.Top);)s=s.Next;if(s.Dx!==n.ClipperBase.horizontal&&s.Prev.Dx!==n.ClipperBase.horizontal)break;for(;s.Prev.Dx===n.ClipperBase.horizontal;)s=s.Prev;for(l=s;s.Dx===n.ClipperBase.horizontal;)s=s.Next;if(s.Top.Y!==s.Prev.Bot.Y){l.Prev.Bot.X<s.Bot.X&&(s=l);break}}return s},n.ClipperBase.prototype.ProcessBound=function(s,l){var f,_=s,x;if(_.OutIdx===n.ClipperBase.Skip){if(s=_,l){for(;s.Top.Y===s.Next.Bot.Y;)s=s.Next;for(;s!==_&&s.Dx===n.ClipperBase.horizontal;)s=s.Prev}else{for(;s.Top.Y===s.Prev.Bot.Y;)s=s.Prev;for(;s!==_&&s.Dx===n.ClipperBase.horizontal;)s=s.Next}if(s===_)l?_=s.Next:_=s.Prev;else{l?s=_.Next:s=_.Prev;var w=new n.LocalMinima;w.Next=null,w.Y=s.Bot.Y,w.LeftBound=null,w.RightBound=s,s.WindDelta=0,_=this.ProcessBound(s,l),this.InsertLocalMinima(w)}return _}if(s.Dx===n.ClipperBase.horizontal&&(l?f=s.Prev:f=s.Next,f.Dx===n.ClipperBase.horizontal?f.Bot.X!==s.Bot.X&&f.Top.X!==s.Bot.X&&this.ReverseHorizontal(s):f.Bot.X!==s.Bot.X&&this.ReverseHorizontal(s)),f=s,l){for(;_.Top.Y===_.Next.Bot.Y&&_.Next.OutIdx!==n.ClipperBase.Skip;)_=_.Next;if(_.Dx===n.ClipperBase.horizontal&&_.Next.OutIdx!==n.ClipperBase.Skip){for(x=_;x.Prev.Dx===n.ClipperBase.horizontal;)x=x.Prev;x.Prev.Top.X>_.Next.Top.X&&(_=x.Prev)}for(;s!==_;)s.NextInLML=s.Next,s.Dx===n.ClipperBase.horizontal&&s!==f&&s.Bot.X!==s.Prev.Top.X&&this.ReverseHorizontal(s),s=s.Next;s.Dx===n.ClipperBase.horizontal&&s!==f&&s.Bot.X!==s.Prev.Top.X&&this.ReverseHorizontal(s),_=_.Next}else{for(;_.Top.Y===_.Prev.Bot.Y&&_.Prev.OutIdx!==n.ClipperBase.Skip;)_=_.Prev;if(_.Dx===n.ClipperBase.horizontal&&_.Prev.OutIdx!==n.ClipperBase.Skip){for(x=_;x.Next.Dx===n.ClipperBase.horizontal;)x=x.Next;(x.Next.Top.X===_.Prev.Top.X||x.Next.Top.X>_.Prev.Top.X)&&(_=x.Next)}for(;s!==_;)s.NextInLML=s.Prev,s.Dx===n.ClipperBase.horizontal&&s!==f&&s.Bot.X!==s.Next.Top.X&&this.ReverseHorizontal(s),s=s.Prev;s.Dx===n.ClipperBase.horizontal&&s!==f&&s.Bot.X!==s.Next.Top.X&&this.ReverseHorizontal(s),_=_.Prev}return _},n.ClipperBase.prototype.AddPath=function(s,l,f){n.use_lines?!f&&l===n.PolyType.ptClip&&n.Error("AddPath: Open paths must be subject."):f||n.Error("AddPath: Open paths have been disabled.");var _=s.length-1;if(f)for(;_>0&&n.IntPoint.op_Equality(s[_],s[0]);)--_;for(;_>0&&n.IntPoint.op_Equality(s[_],s[_-1]);)--_;if(f&&_<2||!f&&_<1)return!1;for(var x=new Array,w=0;w<=_;w++)x.push(new n.TEdge);var I=!0;x[1].Curr.X=s[1].X,x[1].Curr.Y=s[1].Y,n.use_xyz&&(x[1].Curr.Z=s[1].Z);var z={Value:this.m_UseFullRange};this.RangeTest(s[0],z),this.m_UseFullRange=z.Value,z.Value=this.m_UseFullRange,this.RangeTest(s[_],z),this.m_UseFullRange=z.Value,this.InitEdge(x[0],x[1],x[_],s[0]),this.InitEdge(x[_],x[0],x[_-1],s[_]);for(var w=_-1;w>=1;--w)z.Value=this.m_UseFullRange,this.RangeTest(s[w],z),this.m_UseFullRange=z.Value,this.InitEdge(x[w],x[w+1],x[w-1],s[w]);for(var U=x[0],Q=U,oe=U;;){if(Q.Curr===Q.Next.Curr&&(f||Q.Next!==U)){if(Q===Q.Next)break;Q===U&&(U=Q.Next),Q=this.RemoveEdge(Q),oe=Q;continue}if(Q.Prev===Q.Next)break;if(f&&n.ClipperBase.SlopesEqual4(Q.Prev.Curr,Q.Curr,Q.Next.Curr,this.m_UseFullRange)&&(!this.PreserveCollinear||!this.Pt2IsBetweenPt1AndPt3(Q.Prev.Curr,Q.Curr,Q.Next.Curr))){Q===U&&(U=Q.Next),Q=this.RemoveEdge(Q),Q=Q.Prev,oe=Q;continue}if(Q=Q.Next,Q===oe||!f&&Q.Next===U)break}if(!f&&Q===Q.Next||f&&Q.Prev===Q.Next)return!1;f||(this.m_HasOpenPaths=!0,U.Prev.OutIdx=n.ClipperBase.Skip),Q=U;do this.InitEdge2(Q,l),Q=Q.Next,I&&Q.Curr.Y!==U.Curr.Y&&(I=!1);while(Q!==U);if(I){if(f)return!1;Q.Prev.OutIdx=n.ClipperBase.Skip;var ie=new n.LocalMinima;for(ie.Next=null,ie.Y=Q.Bot.Y,ie.LeftBound=null,ie.RightBound=Q,ie.RightBound.Side=n.EdgeSide.esRight,ie.RightBound.WindDelta=0;Q.Bot.X!==Q.Prev.Top.X&&this.ReverseHorizontal(Q),Q.Next.OutIdx!==n.ClipperBase.Skip;)Q.NextInLML=Q.Next,Q=Q.Next;return this.InsertLocalMinima(ie),this.m_edges.push(x),!0}this.m_edges.push(x);var ce,ye=null;for(n.IntPoint.op_Equality(Q.Prev.Bot,Q.Prev.Top)&&(Q=Q.Next);Q=this.FindNextLocMin(Q),Q!==ye;){ye===null&&(ye=Q);var ie=new n.LocalMinima;ie.Next=null,ie.Y=Q.Bot.Y,Q.Dx<Q.Prev.Dx?(ie.LeftBound=Q.Prev,ie.RightBound=Q,ce=!1):(ie.LeftBound=Q,ie.RightBound=Q.Prev,ce=!0),ie.LeftBound.Side=n.EdgeSide.esLeft,ie.RightBound.Side=n.EdgeSide.esRight,f?ie.LeftBound.Next===ie.RightBound?ie.LeftBound.WindDelta=-1:ie.LeftBound.WindDelta=1:ie.LeftBound.WindDelta=0,ie.RightBound.WindDelta=-ie.LeftBound.WindDelta,Q=this.ProcessBound(ie.LeftBound,ce),Q.OutIdx===n.ClipperBase.Skip&&(Q=this.ProcessBound(Q,ce));var Ce=this.ProcessBound(ie.RightBound,!ce);Ce.OutIdx===n.ClipperBase.Skip&&(Ce=this.ProcessBound(Ce,!ce)),ie.LeftBound.OutIdx===n.ClipperBase.Skip?ie.LeftBound=null:ie.RightBound.OutIdx===n.ClipperBase.Skip&&(ie.RightBound=null),this.InsertLocalMinima(ie),ce||(Q=Ce)}return!0},n.ClipperBase.prototype.AddPaths=function(s,l,f){for(var _=!1,x=0,w=s.length;x<w;++x)this.AddPath(s[x],l,f)&&(_=!0);return _},n.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3=function(s,l,f){return n.IntPoint.op_Equality(s,f)||n.IntPoint.op_Equality(s,l)||n.IntPoint.op_Equality(f,l)?!1:s.X!==f.X?l.X>s.X==l.X<f.X:l.Y>s.Y==l.Y<f.Y},n.ClipperBase.prototype.RemoveEdge=function(s){s.Prev.Next=s.Next,s.Next.Prev=s.Prev;var l=s.Next;return s.Prev=null,l},n.ClipperBase.prototype.SetDx=function(s){s.Delta.X=s.Top.X-s.Bot.X,s.Delta.Y=s.Top.Y-s.Bot.Y,s.Delta.Y===0?s.Dx=n.ClipperBase.horizontal:s.Dx=s.Delta.X/s.Delta.Y},n.ClipperBase.prototype.InsertLocalMinima=function(s){if(this.m_MinimaList===null)this.m_MinimaList=s;else if(s.Y>=this.m_MinimaList.Y)s.Next=this.m_MinimaList,this.m_MinimaList=s;else{for(var l=this.m_MinimaList;l.Next!==null&&s.Y<l.Next.Y;)l=l.Next;s.Next=l.Next,l.Next=s}},n.ClipperBase.prototype.PopLocalMinima=function(s,l){return l.v=this.m_CurrentLM,this.m_CurrentLM!==null&&this.m_CurrentLM.Y===s?(this.m_CurrentLM=this.m_CurrentLM.Next,!0):!1},n.ClipperBase.prototype.ReverseHorizontal=function(s){var l=s.Top.X;s.Top.X=s.Bot.X,s.Bot.X=l,n.use_xyz&&(l=s.Top.Z,s.Top.Z=s.Bot.Z,s.Bot.Z=l)},n.ClipperBase.prototype.Reset=function(){if(this.m_CurrentLM=this.m_MinimaList,this.m_CurrentLM!==null){this.m_Scanbeam=null;for(var s=this.m_MinimaList;s!==null;){this.InsertScanbeam(s.Y);var l=s.LeftBound;l!==null&&(l.Curr.X=l.Bot.X,l.Curr.Y=l.Bot.Y,n.use_xyz&&(l.Curr.Z=l.Bot.Z),l.OutIdx=n.ClipperBase.Unassigned),l=s.RightBound,l!==null&&(l.Curr.X=l.Bot.X,l.Curr.Y=l.Bot.Y,n.use_xyz&&(l.Curr.Z=l.Bot.Z),l.OutIdx=n.ClipperBase.Unassigned),s=s.Next}this.m_ActiveEdges=null}},n.ClipperBase.prototype.InsertScanbeam=function(s){if(this.m_Scanbeam===null)this.m_Scanbeam=new n.Scanbeam,this.m_Scanbeam.Next=null,this.m_Scanbeam.Y=s;else if(s>this.m_Scanbeam.Y){var l=new n.Scanbeam;l.Y=s,l.Next=this.m_Scanbeam,this.m_Scanbeam=l}else{for(var f=this.m_Scanbeam;f.Next!==null&&s<=f.Next.Y;)f=f.Next;if(s===f.Y)return;var _=new n.Scanbeam;_.Y=s,_.Next=f.Next,f.Next=_}},n.ClipperBase.prototype.PopScanbeam=function(s){return this.m_Scanbeam===null?(s.v=0,!1):(s.v=this.m_Scanbeam.Y,this.m_Scanbeam=this.m_Scanbeam.Next,!0)},n.ClipperBase.prototype.LocalMinimaPending=function(){return this.m_CurrentLM!==null},n.ClipperBase.prototype.CreateOutRec=function(){var s=new n.OutRec;return s.Idx=n.ClipperBase.Unassigned,s.IsHole=!1,s.IsOpen=!1,s.FirstLeft=null,s.Pts=null,s.BottomPt=null,s.PolyNode=null,this.m_PolyOuts.push(s),s.Idx=this.m_PolyOuts.length-1,s},n.ClipperBase.prototype.DisposeOutRec=function(s){var l=this.m_PolyOuts[s];l.Pts=null,l=null,this.m_PolyOuts[s]=null},n.ClipperBase.prototype.UpdateEdgeIntoAEL=function(s){s.NextInLML===null&&n.Error("UpdateEdgeIntoAEL: invalid call");var l=s.PrevInAEL,f=s.NextInAEL;return s.NextInLML.OutIdx=s.OutIdx,l!==null?l.NextInAEL=s.NextInLML:this.m_ActiveEdges=s.NextInLML,f!==null&&(f.PrevInAEL=s.NextInLML),s.NextInLML.Side=s.Side,s.NextInLML.WindDelta=s.WindDelta,s.NextInLML.WindCnt=s.WindCnt,s.NextInLML.WindCnt2=s.WindCnt2,s=s.NextInLML,s.Curr.X=s.Bot.X,s.Curr.Y=s.Bot.Y,s.PrevInAEL=l,s.NextInAEL=f,n.ClipperBase.IsHorizontal(s)||this.InsertScanbeam(s.Top.Y),s},n.ClipperBase.prototype.SwapPositionsInAEL=function(s,l){if(!(s.NextInAEL===s.PrevInAEL||l.NextInAEL===l.PrevInAEL)){if(s.NextInAEL===l){var f=l.NextInAEL;f!==null&&(f.PrevInAEL=s);var _=s.PrevInAEL;_!==null&&(_.NextInAEL=l),l.PrevInAEL=_,l.NextInAEL=s,s.PrevInAEL=l,s.NextInAEL=f}else if(l.NextInAEL===s){var x=s.NextInAEL;x!==null&&(x.PrevInAEL=l);var w=l.PrevInAEL;w!==null&&(w.NextInAEL=s),s.PrevInAEL=w,s.NextInAEL=l,l.PrevInAEL=s,l.NextInAEL=x}else{var I=s.NextInAEL,z=s.PrevInAEL;s.NextInAEL=l.NextInAEL,s.NextInAEL!==null&&(s.NextInAEL.PrevInAEL=s),s.PrevInAEL=l.PrevInAEL,s.PrevInAEL!==null&&(s.PrevInAEL.NextInAEL=s),l.NextInAEL=I,l.NextInAEL!==null&&(l.NextInAEL.PrevInAEL=l),l.PrevInAEL=z,l.PrevInAEL!==null&&(l.PrevInAEL.NextInAEL=l)}s.PrevInAEL===null?this.m_ActiveEdges=s:l.PrevInAEL===null&&(this.m_ActiveEdges=l)}},n.ClipperBase.prototype.DeleteFromAEL=function(s){var l=s.PrevInAEL,f=s.NextInAEL;l===null&&f===null&&s!==this.m_ActiveEdges||(l!==null?l.NextInAEL=f:this.m_ActiveEdges=f,f!==null&&(f.PrevInAEL=l),s.NextInAEL=null,s.PrevInAEL=null)},n.Clipper=function(s){typeof s>"u"&&(s=0),this.m_PolyOuts=null,this.m_ClipType=n.ClipType.ctIntersection,this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=null,this.m_IntersectNodeComparer=null,this.m_ExecuteLocked=!1,this.m_ClipFillType=n.PolyFillType.pftEvenOdd,this.m_SubjFillType=n.PolyFillType.pftEvenOdd,this.m_Joins=null,this.m_GhostJoins=null,this.m_UsingPolyTree=!1,this.ReverseSolution=!1,this.StrictlySimple=!1,n.ClipperBase.call(this),this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=new Array,this.m_IntersectNodeComparer=n.MyIntersectNodeSort.Compare,this.m_ExecuteLocked=!1,this.m_UsingPolyTree=!1,this.m_PolyOuts=new Array,this.m_Joins=new Array,this.m_GhostJoins=new Array,this.ReverseSolution=(1&s)!==0,this.StrictlySimple=(2&s)!==0,this.PreserveCollinear=(4&s)!==0,n.use_xyz&&(this.ZFillFunction=null)},n.Clipper.ioReverseSolution=1,n.Clipper.ioStrictlySimple=2,n.Clipper.ioPreserveCollinear=4,n.Clipper.prototype.Clear=function(){this.m_edges.length!==0&&(this.DisposeAllPolyPts(),n.ClipperBase.prototype.Clear.call(this))},n.Clipper.prototype.InsertMaxima=function(s){var l=new n.Maxima;if(l.X=s,this.m_Maxima===null)this.m_Maxima=l,this.m_Maxima.Next=null,this.m_Maxima.Prev=null;else if(s<this.m_Maxima.X)l.Next=this.m_Maxima,l.Prev=null,this.m_Maxima=l;else{for(var f=this.m_Maxima;f.Next!==null&&s>=f.Next.X;)f=f.Next;if(s===f.X)return;l.Next=f.Next,l.Prev=f,f.Next!==null&&(f.Next.Prev=l),f.Next=l}},n.Clipper.prototype.Execute=function(){var s=arguments,l=s.length,f=s[1]instanceof n.PolyTree;if(l===4&&!f){var _=s[0],x=s[1],w=s[2],I=s[3];if(this.m_ExecuteLocked)return!1;this.m_HasOpenPaths&&n.Error("Error: PolyTree struct is needed for open path clipping."),this.m_ExecuteLocked=!0,n.Clear(x),this.m_SubjFillType=w,this.m_ClipFillType=I,this.m_ClipType=_,this.m_UsingPolyTree=!1;try{var z=this.ExecuteInternal();z&&this.BuildResult(x)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return z}else if(l===4&&f){var _=s[0],U=s[1],w=s[2],I=s[3];if(this.m_ExecuteLocked)return!1;this.m_ExecuteLocked=!0,this.m_SubjFillType=w,this.m_ClipFillType=I,this.m_ClipType=_,this.m_UsingPolyTree=!0;try{var z=this.ExecuteInternal();z&&this.BuildResult2(U)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return z}else if(l===2&&!f){var _=s[0],x=s[1];return this.Execute(_,x,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}else if(l===2&&f){var _=s[0],U=s[1];return this.Execute(_,U,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}},n.Clipper.prototype.FixHoleLinkage=function(s){if(!(s.FirstLeft===null||s.IsHole!==s.FirstLeft.IsHole&&s.FirstLeft.Pts!==null)){for(var l=s.FirstLeft;l!==null&&(l.IsHole===s.IsHole||l.Pts===null);)l=l.FirstLeft;s.FirstLeft=l}},n.Clipper.prototype.ExecuteInternal=function(){try{this.Reset(),this.m_SortedEdges=null,this.m_Maxima=null;var s={},l={};if(!this.PopScanbeam(s))return!1;for(this.InsertLocalMinimaIntoAEL(s.v);this.PopScanbeam(l)||this.LocalMinimaPending();){if(this.ProcessHorizontals(),this.m_GhostJoins.length=0,!this.ProcessIntersections(l.v))return!1;this.ProcessEdgesAtTopOfScanbeam(l.v),s.v=l.v,this.InsertLocalMinimaIntoAEL(s.v)}var f,_,x;for(_=0,x=this.m_PolyOuts.length;_<x;_++)f=this.m_PolyOuts[_],!(f.Pts===null||f.IsOpen)&&(f.IsHole^this.ReverseSolution)==this.Area$1(f)>0&&this.ReversePolyPtLinks(f.Pts);for(this.JoinCommonEdges(),_=0,x=this.m_PolyOuts.length;_<x;_++)f=this.m_PolyOuts[_],f.Pts!==null&&(f.IsOpen?this.FixupOutPolyline(f):this.FixupOutPolygon(f));return this.StrictlySimple&&this.DoSimplePolygons(),!0}finally{this.m_Joins.length=0,this.m_GhostJoins.length=0}},n.Clipper.prototype.DisposeAllPolyPts=function(){for(var s=0,l=this.m_PolyOuts.length;s<l;++s)this.DisposeOutRec(s);n.Clear(this.m_PolyOuts)},n.Clipper.prototype.AddJoin=function(s,l,f){var _=new n.Join;_.OutPt1=s,_.OutPt2=l,_.OffPt.X=f.X,_.OffPt.Y=f.Y,n.use_xyz&&(_.OffPt.Z=f.Z),this.m_Joins.push(_)},n.Clipper.prototype.AddGhostJoin=function(s,l){var f=new n.Join;f.OutPt1=s,f.OffPt.X=l.X,f.OffPt.Y=l.Y,n.use_xyz&&(f.OffPt.Z=l.Z),this.m_GhostJoins.push(f)},n.Clipper.prototype.SetZ=function(s,l,f){if(this.ZFillFunction!==null){if(s.Z!==0||this.ZFillFunction===null)return;n.IntPoint.op_Equality(s,l.Bot)?s.Z=l.Bot.Z:n.IntPoint.op_Equality(s,l.Top)?s.Z=l.Top.Z:n.IntPoint.op_Equality(s,f.Bot)?s.Z=f.Bot.Z:n.IntPoint.op_Equality(s,f.Top)?s.Z=f.Top.Z:this.ZFillFunction(l.Bot,l.Top,f.Bot,f.Top,s)}},n.Clipper.prototype.InsertLocalMinimaIntoAEL=function(s){for(var l={},f,_;this.PopLocalMinima(s,l);){f=l.v.LeftBound,_=l.v.RightBound;var x=null;if(f===null?(this.InsertEdgeIntoAEL(_,null),this.SetWindingCount(_),this.IsContributing(_)&&(x=this.AddOutPt(_,_.Bot))):_===null?(this.InsertEdgeIntoAEL(f,null),this.SetWindingCount(f),this.IsContributing(f)&&(x=this.AddOutPt(f,f.Bot)),this.InsertScanbeam(f.Top.Y)):(this.InsertEdgeIntoAEL(f,null),this.InsertEdgeIntoAEL(_,f),this.SetWindingCount(f),_.WindCnt=f.WindCnt,_.WindCnt2=f.WindCnt2,this.IsContributing(f)&&(x=this.AddLocalMinPoly(f,_,f.Bot)),this.InsertScanbeam(f.Top.Y)),_!==null&&(n.ClipperBase.IsHorizontal(_)?(_.NextInLML!==null&&this.InsertScanbeam(_.NextInLML.Top.Y),this.AddEdgeToSEL(_)):this.InsertScanbeam(_.Top.Y)),!(f===null||_===null)){if(x!==null&&n.ClipperBase.IsHorizontal(_)&&this.m_GhostJoins.length>0&&_.WindDelta!==0)for(var w=0,I=this.m_GhostJoins.length;w<I;w++){var z=this.m_GhostJoins[w];this.HorzSegmentsOverlap(z.OutPt1.Pt.X,z.OffPt.X,_.Bot.X,_.Top.X)&&this.AddJoin(z.OutPt1,x,z.OffPt)}if(f.OutIdx>=0&&f.PrevInAEL!==null&&f.PrevInAEL.Curr.X===f.Bot.X&&f.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(f.PrevInAEL.Curr,f.PrevInAEL.Top,f.Curr,f.Top,this.m_UseFullRange)&&f.WindDelta!==0&&f.PrevInAEL.WindDelta!==0){var U=this.AddOutPt(f.PrevInAEL,f.Bot);this.AddJoin(x,U,f.Top)}if(f.NextInAEL!==_){if(_.OutIdx>=0&&_.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(_.PrevInAEL.Curr,_.PrevInAEL.Top,_.Curr,_.Top,this.m_UseFullRange)&&_.WindDelta!==0&&_.PrevInAEL.WindDelta!==0){var U=this.AddOutPt(_.PrevInAEL,_.Bot);this.AddJoin(x,U,_.Top)}var Q=f.NextInAEL;if(Q!==null)for(;Q!==_;)this.IntersectEdges(_,Q,f.Curr),Q=Q.NextInAEL}}}},n.Clipper.prototype.InsertEdgeIntoAEL=function(s,l){if(this.m_ActiveEdges===null)s.PrevInAEL=null,s.NextInAEL=null,this.m_ActiveEdges=s;else if(l===null&&this.E2InsertsBeforeE1(this.m_ActiveEdges,s))s.PrevInAEL=null,s.NextInAEL=this.m_ActiveEdges,this.m_ActiveEdges.PrevInAEL=s,this.m_ActiveEdges=s;else{for(l===null&&(l=this.m_ActiveEdges);l.NextInAEL!==null&&!this.E2InsertsBeforeE1(l.NextInAEL,s);)l=l.NextInAEL;s.NextInAEL=l.NextInAEL,l.NextInAEL!==null&&(l.NextInAEL.PrevInAEL=s),s.PrevInAEL=l,l.NextInAEL=s}},n.Clipper.prototype.E2InsertsBeforeE1=function(s,l){return l.Curr.X===s.Curr.X?l.Top.Y>s.Top.Y?l.Top.X<n.Clipper.TopX(s,l.Top.Y):s.Top.X>n.Clipper.TopX(l,s.Top.Y):l.Curr.X<s.Curr.X},n.Clipper.prototype.IsEvenOddFillType=function(s){return s.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType===n.PolyFillType.pftEvenOdd:this.m_ClipFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsEvenOddAltFillType=function(s){return s.PolyTyp===n.PolyType.ptSubject?this.m_ClipFillType===n.PolyFillType.pftEvenOdd:this.m_SubjFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsContributing=function(s){var l,f;switch(s.PolyTyp===n.PolyType.ptSubject?(l=this.m_SubjFillType,f=this.m_ClipFillType):(l=this.m_ClipFillType,f=this.m_SubjFillType),l){case n.PolyFillType.pftEvenOdd:if(s.WindDelta===0&&s.WindCnt!==1)return!1;break;case n.PolyFillType.pftNonZero:if(Math.abs(s.WindCnt)!==1)return!1;break;case n.PolyFillType.pftPositive:if(s.WindCnt!==1)return!1;break;default:if(s.WindCnt!==-1)return!1;break}switch(this.m_ClipType){case n.ClipType.ctIntersection:switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2!==0;case n.PolyFillType.pftPositive:return s.WindCnt2>0;default:return s.WindCnt2<0}case n.ClipType.ctUnion:switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2===0;case n.PolyFillType.pftPositive:return s.WindCnt2<=0;default:return s.WindCnt2>=0}case n.ClipType.ctDifference:if(s.PolyTyp===n.PolyType.ptSubject)switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2===0;case n.PolyFillType.pftPositive:return s.WindCnt2<=0;default:return s.WindCnt2>=0}else switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2!==0;case n.PolyFillType.pftPositive:return s.WindCnt2>0;default:return s.WindCnt2<0}case n.ClipType.ctXor:if(s.WindDelta===0)switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return s.WindCnt2===0;case n.PolyFillType.pftPositive:return s.WindCnt2<=0;default:return s.WindCnt2>=0}else return!0}return!0},n.Clipper.prototype.SetWindingCount=function(s){for(var l=s.PrevInAEL;l!==null&&(l.PolyTyp!==s.PolyTyp||l.WindDelta===0);)l=l.PrevInAEL;if(l===null){var f=s.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType:this.m_ClipFillType;s.WindDelta===0?s.WindCnt=f===n.PolyFillType.pftNegative?-1:1:s.WindCnt=s.WindDelta,s.WindCnt2=0,l=this.m_ActiveEdges}else if(s.WindDelta===0&&this.m_ClipType!==n.ClipType.ctUnion)s.WindCnt=1,s.WindCnt2=l.WindCnt2,l=l.NextInAEL;else if(this.IsEvenOddFillType(s)){if(s.WindDelta===0){for(var _=!0,x=l.PrevInAEL;x!==null;)x.PolyTyp===l.PolyTyp&&x.WindDelta!==0&&(_=!_),x=x.PrevInAEL;s.WindCnt=_?0:1}else s.WindCnt=s.WindDelta;s.WindCnt2=l.WindCnt2,l=l.NextInAEL}else l.WindCnt*l.WindDelta<0?Math.abs(l.WindCnt)>1?l.WindDelta*s.WindDelta<0?s.WindCnt=l.WindCnt:s.WindCnt=l.WindCnt+s.WindDelta:s.WindCnt=s.WindDelta===0?1:s.WindDelta:s.WindDelta===0?s.WindCnt=l.WindCnt<0?l.WindCnt-1:l.WindCnt+1:l.WindDelta*s.WindDelta<0?s.WindCnt=l.WindCnt:s.WindCnt=l.WindCnt+s.WindDelta,s.WindCnt2=l.WindCnt2,l=l.NextInAEL;if(this.IsEvenOddAltFillType(s))for(;l!==s;)l.WindDelta!==0&&(s.WindCnt2=s.WindCnt2===0?1:0),l=l.NextInAEL;else for(;l!==s;)s.WindCnt2+=l.WindDelta,l=l.NextInAEL},n.Clipper.prototype.AddEdgeToSEL=function(s){this.m_SortedEdges===null?(this.m_SortedEdges=s,s.PrevInSEL=null,s.NextInSEL=null):(s.NextInSEL=this.m_SortedEdges,s.PrevInSEL=null,this.m_SortedEdges.PrevInSEL=s,this.m_SortedEdges=s)},n.Clipper.prototype.PopEdgeFromSEL=function(s){if(s.v=this.m_SortedEdges,s.v===null)return!1;var l=s.v;return this.m_SortedEdges=s.v.NextInSEL,this.m_SortedEdges!==null&&(this.m_SortedEdges.PrevInSEL=null),l.NextInSEL=null,l.PrevInSEL=null,!0},n.Clipper.prototype.CopyAELToSEL=function(){var s=this.m_ActiveEdges;for(this.m_SortedEdges=s;s!==null;)s.PrevInSEL=s.PrevInAEL,s.NextInSEL=s.NextInAEL,s=s.NextInAEL},n.Clipper.prototype.SwapPositionsInSEL=function(s,l){if(!(s.NextInSEL===null&&s.PrevInSEL===null)&&!(l.NextInSEL===null&&l.PrevInSEL===null)){if(s.NextInSEL===l){var f=l.NextInSEL;f!==null&&(f.PrevInSEL=s);var _=s.PrevInSEL;_!==null&&(_.NextInSEL=l),l.PrevInSEL=_,l.NextInSEL=s,s.PrevInSEL=l,s.NextInSEL=f}else if(l.NextInSEL===s){var f=s.NextInSEL;f!==null&&(f.PrevInSEL=l);var _=l.PrevInSEL;_!==null&&(_.NextInSEL=s),s.PrevInSEL=_,s.NextInSEL=l,l.PrevInSEL=s,l.NextInSEL=f}else{var f=s.NextInSEL,_=s.PrevInSEL;s.NextInSEL=l.NextInSEL,s.NextInSEL!==null&&(s.NextInSEL.PrevInSEL=s),s.PrevInSEL=l.PrevInSEL,s.PrevInSEL!==null&&(s.PrevInSEL.NextInSEL=s),l.NextInSEL=f,l.NextInSEL!==null&&(l.NextInSEL.PrevInSEL=l),l.PrevInSEL=_,l.PrevInSEL!==null&&(l.PrevInSEL.NextInSEL=l)}s.PrevInSEL===null?this.m_SortedEdges=s:l.PrevInSEL===null&&(this.m_SortedEdges=l)}},n.Clipper.prototype.AddLocalMaxPoly=function(s,l,f){this.AddOutPt(s,f),l.WindDelta===0&&this.AddOutPt(l,f),s.OutIdx===l.OutIdx?(s.OutIdx=-1,l.OutIdx=-1):s.OutIdx<l.OutIdx?this.AppendPolygon(s,l):this.AppendPolygon(l,s)},n.Clipper.prototype.AddLocalMinPoly=function(s,l,f){var _,x,w;if(n.ClipperBase.IsHorizontal(l)||s.Dx>l.Dx?(_=this.AddOutPt(s,f),l.OutIdx=s.OutIdx,s.Side=n.EdgeSide.esLeft,l.Side=n.EdgeSide.esRight,x=s,x.PrevInAEL===l?w=l.PrevInAEL:w=x.PrevInAEL):(_=this.AddOutPt(l,f),s.OutIdx=l.OutIdx,s.Side=n.EdgeSide.esRight,l.Side=n.EdgeSide.esLeft,x=l,x.PrevInAEL===s?w=s.PrevInAEL:w=x.PrevInAEL),w!==null&&w.OutIdx>=0&&w.Top.Y<f.Y&&x.Top.Y<f.Y){var I=n.Clipper.TopX(w,f.Y),z=n.Clipper.TopX(x,f.Y);if(I===z&&x.WindDelta!==0&&w.WindDelta!==0&&n.ClipperBase.SlopesEqual5(new n.IntPoint2(I,f.Y),w.Top,new n.IntPoint2(z,f.Y),x.Top,this.m_UseFullRange)){var U=this.AddOutPt(w,f);this.AddJoin(_,U,x.Top)}}return _},n.Clipper.prototype.AddOutPt=function(s,l){if(s.OutIdx<0){var f=this.CreateOutRec();f.IsOpen=s.WindDelta===0;var _=new n.OutPt;return f.Pts=_,_.Idx=f.Idx,_.Pt.X=l.X,_.Pt.Y=l.Y,n.use_xyz&&(_.Pt.Z=l.Z),_.Next=_,_.Prev=_,f.IsOpen||this.SetHoleState(s,f),s.OutIdx=f.Idx,_}else{var f=this.m_PolyOuts[s.OutIdx],x=f.Pts,w=s.Side===n.EdgeSide.esLeft;if(w&&n.IntPoint.op_Equality(l,x.Pt))return x;if(!w&&n.IntPoint.op_Equality(l,x.Prev.Pt))return x.Prev;var _=new n.OutPt;return _.Idx=f.Idx,_.Pt.X=l.X,_.Pt.Y=l.Y,n.use_xyz&&(_.Pt.Z=l.Z),_.Next=x,_.Prev=x.Prev,_.Prev.Next=_,x.Prev=_,w&&(f.Pts=_),_}},n.Clipper.prototype.GetLastOutPt=function(s){var l=this.m_PolyOuts[s.OutIdx];return s.Side===n.EdgeSide.esLeft?l.Pts:l.Pts.Prev},n.Clipper.prototype.SwapPoints=function(s,l){var f=new n.IntPoint1(s.Value);s.Value.X=l.Value.X,s.Value.Y=l.Value.Y,n.use_xyz&&(s.Value.Z=l.Value.Z),l.Value.X=f.X,l.Value.Y=f.Y,n.use_xyz&&(l.Value.Z=f.Z)},n.Clipper.prototype.HorzSegmentsOverlap=function(s,l,f,_){var x;return s>l&&(x=s,s=l,l=x),f>_&&(x=f,f=_,_=x),s<_&&f<l},n.Clipper.prototype.SetHoleState=function(s,l){for(var f=s.PrevInAEL,_=null;f!==null;)f.OutIdx>=0&&f.WindDelta!==0&&(_===null?_=f:_.OutIdx===f.OutIdx&&(_=null)),f=f.PrevInAEL;_===null?(l.FirstLeft=null,l.IsHole=!1):(l.FirstLeft=this.m_PolyOuts[_.OutIdx],l.IsHole=!l.FirstLeft.IsHole)},n.Clipper.prototype.GetDx=function(s,l){return s.Y===l.Y?n.ClipperBase.horizontal:(l.X-s.X)/(l.Y-s.Y)},n.Clipper.prototype.FirstIsBottomPt=function(s,l){for(var f=s.Prev;n.IntPoint.op_Equality(f.Pt,s.Pt)&&f!==s;)f=f.Prev;var _=Math.abs(this.GetDx(s.Pt,f.Pt));for(f=s.Next;n.IntPoint.op_Equality(f.Pt,s.Pt)&&f!==s;)f=f.Next;var x=Math.abs(this.GetDx(s.Pt,f.Pt));for(f=l.Prev;n.IntPoint.op_Equality(f.Pt,l.Pt)&&f!==l;)f=f.Prev;var w=Math.abs(this.GetDx(l.Pt,f.Pt));for(f=l.Next;n.IntPoint.op_Equality(f.Pt,l.Pt)&&f!==l;)f=f.Next;var I=Math.abs(this.GetDx(l.Pt,f.Pt));return Math.max(_,x)===Math.max(w,I)&&Math.min(_,x)===Math.min(w,I)?this.Area(s)>0:_>=w&&_>=I||x>=w&&x>=I},n.Clipper.prototype.GetBottomPt=function(s){for(var l=null,f=s.Next;f!==s;)f.Pt.Y>s.Pt.Y?(s=f,l=null):f.Pt.Y===s.Pt.Y&&f.Pt.X<=s.Pt.X&&(f.Pt.X<s.Pt.X?(l=null,s=f):f.Next!==s&&f.Prev!==s&&(l=f)),f=f.Next;if(l!==null)for(;l!==f;)for(this.FirstIsBottomPt(f,l)||(s=l),l=l.Next;n.IntPoint.op_Inequality(l.Pt,s.Pt);)l=l.Next;return s},n.Clipper.prototype.GetLowermostRec=function(s,l){s.BottomPt===null&&(s.BottomPt=this.GetBottomPt(s.Pts)),l.BottomPt===null&&(l.BottomPt=this.GetBottomPt(l.Pts));var f=s.BottomPt,_=l.BottomPt;return f.Pt.Y>_.Pt.Y?s:f.Pt.Y<_.Pt.Y?l:f.Pt.X<_.Pt.X?s:f.Pt.X>_.Pt.X||f.Next===f?l:_.Next===_||this.FirstIsBottomPt(f,_)?s:l},n.Clipper.prototype.OutRec1RightOfOutRec2=function(s,l){do if(s=s.FirstLeft,s===l)return!0;while(s!==null);return!1},n.Clipper.prototype.GetOutRec=function(s){for(var l=this.m_PolyOuts[s];l!==this.m_PolyOuts[l.Idx];)l=this.m_PolyOuts[l.Idx];return l},n.Clipper.prototype.AppendPolygon=function(s,l){var f=this.m_PolyOuts[s.OutIdx],_=this.m_PolyOuts[l.OutIdx],x;this.OutRec1RightOfOutRec2(f,_)?x=_:this.OutRec1RightOfOutRec2(_,f)?x=f:x=this.GetLowermostRec(f,_);var w=f.Pts,I=w.Prev,z=_.Pts,U=z.Prev;s.Side===n.EdgeSide.esLeft?l.Side===n.EdgeSide.esLeft?(this.ReversePolyPtLinks(z),z.Next=w,w.Prev=z,I.Next=U,U.Prev=I,f.Pts=U):(U.Next=w,w.Prev=U,z.Prev=I,I.Next=z,f.Pts=z):l.Side===n.EdgeSide.esRight?(this.ReversePolyPtLinks(z),I.Next=U,U.Prev=I,z.Next=w,w.Prev=z):(I.Next=z,z.Prev=I,w.Prev=U,U.Next=w),f.BottomPt=null,x===_&&(_.FirstLeft!==f&&(f.FirstLeft=_.FirstLeft),f.IsHole=_.IsHole),_.Pts=null,_.BottomPt=null,_.FirstLeft=f;var Q=s.OutIdx,oe=l.OutIdx;s.OutIdx=-1,l.OutIdx=-1;for(var ie=this.m_ActiveEdges;ie!==null;){if(ie.OutIdx===oe){ie.OutIdx=Q,ie.Side=s.Side;break}ie=ie.NextInAEL}_.Idx=f.Idx},n.Clipper.prototype.ReversePolyPtLinks=function(s){if(s!==null){var l,f;l=s;do f=l.Next,l.Next=l.Prev,l.Prev=f,l=f;while(l!==s)}},n.Clipper.SwapSides=function(s,l){var f=s.Side;s.Side=l.Side,l.Side=f},n.Clipper.SwapPolyIndexes=function(s,l){var f=s.OutIdx;s.OutIdx=l.OutIdx,l.OutIdx=f},n.Clipper.prototype.IntersectEdges=function(s,l,f){var _=s.OutIdx>=0,x=l.OutIdx>=0;if(n.use_xyz&&this.SetZ(f,s,l),n.use_lines&&(s.WindDelta===0||l.WindDelta===0)){if(s.WindDelta===0&&l.WindDelta===0)return;s.PolyTyp===l.PolyTyp&&s.WindDelta!==l.WindDelta&&this.m_ClipType===n.ClipType.ctUnion?s.WindDelta===0?x&&(this.AddOutPt(s,f),_&&(s.OutIdx=-1)):_&&(this.AddOutPt(l,f),x&&(l.OutIdx=-1)):s.PolyTyp!==l.PolyTyp&&(s.WindDelta===0&&Math.abs(l.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||l.WindCnt2===0)?(this.AddOutPt(s,f),_&&(s.OutIdx=-1)):l.WindDelta===0&&Math.abs(s.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||s.WindCnt2===0)&&(this.AddOutPt(l,f),x&&(l.OutIdx=-1)));return}if(s.PolyTyp===l.PolyTyp)if(this.IsEvenOddFillType(s)){var w=s.WindCnt;s.WindCnt=l.WindCnt,l.WindCnt=w}else s.WindCnt+l.WindDelta===0?s.WindCnt=-s.WindCnt:s.WindCnt+=l.WindDelta,l.WindCnt-s.WindDelta===0?l.WindCnt=-l.WindCnt:l.WindCnt-=s.WindDelta;else this.IsEvenOddFillType(l)?s.WindCnt2=s.WindCnt2===0?1:0:s.WindCnt2+=l.WindDelta,this.IsEvenOddFillType(s)?l.WindCnt2=l.WindCnt2===0?1:0:l.WindCnt2-=s.WindDelta;var I,z,U,Q;s.PolyTyp===n.PolyType.ptSubject?(I=this.m_SubjFillType,U=this.m_ClipFillType):(I=this.m_ClipFillType,U=this.m_SubjFillType),l.PolyTyp===n.PolyType.ptSubject?(z=this.m_SubjFillType,Q=this.m_ClipFillType):(z=this.m_ClipFillType,Q=this.m_SubjFillType);var oe,ie;switch(I){case n.PolyFillType.pftPositive:oe=s.WindCnt;break;case n.PolyFillType.pftNegative:oe=-s.WindCnt;break;default:oe=Math.abs(s.WindCnt);break}switch(z){case n.PolyFillType.pftPositive:ie=l.WindCnt;break;case n.PolyFillType.pftNegative:ie=-l.WindCnt;break;default:ie=Math.abs(l.WindCnt);break}if(_&&x)oe!==0&&oe!==1||ie!==0&&ie!==1||s.PolyTyp!==l.PolyTyp&&this.m_ClipType!==n.ClipType.ctXor?this.AddLocalMaxPoly(s,l,f):(this.AddOutPt(s,f),this.AddOutPt(l,f),n.Clipper.SwapSides(s,l),n.Clipper.SwapPolyIndexes(s,l));else if(_)(ie===0||ie===1)&&(this.AddOutPt(s,f),n.Clipper.SwapSides(s,l),n.Clipper.SwapPolyIndexes(s,l));else if(x)(oe===0||oe===1)&&(this.AddOutPt(l,f),n.Clipper.SwapSides(s,l),n.Clipper.SwapPolyIndexes(s,l));else if((oe===0||oe===1)&&(ie===0||ie===1)){var ce,ye;switch(U){case n.PolyFillType.pftPositive:ce=s.WindCnt2;break;case n.PolyFillType.pftNegative:ce=-s.WindCnt2;break;default:ce=Math.abs(s.WindCnt2);break}switch(Q){case n.PolyFillType.pftPositive:ye=l.WindCnt2;break;case n.PolyFillType.pftNegative:ye=-l.WindCnt2;break;default:ye=Math.abs(l.WindCnt2);break}if(s.PolyTyp!==l.PolyTyp)this.AddLocalMinPoly(s,l,f);else if(oe===1&&ie===1)switch(this.m_ClipType){case n.ClipType.ctIntersection:ce>0&&ye>0&&this.AddLocalMinPoly(s,l,f);break;case n.ClipType.ctUnion:ce<=0&&ye<=0&&this.AddLocalMinPoly(s,l,f);break;case n.ClipType.ctDifference:(s.PolyTyp===n.PolyType.ptClip&&ce>0&&ye>0||s.PolyTyp===n.PolyType.ptSubject&&ce<=0&&ye<=0)&&this.AddLocalMinPoly(s,l,f);break;case n.ClipType.ctXor:this.AddLocalMinPoly(s,l,f);break}else n.Clipper.SwapSides(s,l)}},n.Clipper.prototype.DeleteFromSEL=function(s){var l=s.PrevInSEL,f=s.NextInSEL;l===null&&f===null&&s!==this.m_SortedEdges||(l!==null?l.NextInSEL=f:this.m_SortedEdges=f,f!==null&&(f.PrevInSEL=l),s.NextInSEL=null,s.PrevInSEL=null)},n.Clipper.prototype.ProcessHorizontals=function(){for(var s={};this.PopEdgeFromSEL(s);)this.ProcessHorizontal(s.v)},n.Clipper.prototype.GetHorzDirection=function(s,l){s.Bot.X<s.Top.X?(l.Left=s.Bot.X,l.Right=s.Top.X,l.Dir=n.Direction.dLeftToRight):(l.Left=s.Top.X,l.Right=s.Bot.X,l.Dir=n.Direction.dRightToLeft)},n.Clipper.prototype.ProcessHorizontal=function(s){var l={Dir:null,Left:null,Right:null};this.GetHorzDirection(s,l);for(var f=l.Dir,_=l.Left,x=l.Right,w=s.WindDelta===0,I=s,z=null;I.NextInLML!==null&&n.ClipperBase.IsHorizontal(I.NextInLML);)I=I.NextInLML;I.NextInLML===null&&(z=this.GetMaximaPair(I));var U=this.m_Maxima;if(U!==null)if(f===n.Direction.dLeftToRight){for(;U!==null&&U.X<=s.Bot.X;)U=U.Next;U!==null&&U.X>=I.Top.X&&(U=null)}else{for(;U.Next!==null&&U.Next.X<s.Bot.X;)U=U.Next;U.X<=I.Top.X&&(U=null)}for(var Q=null;;){for(var oe=s===I,ie=this.GetNextInAEL(s,f);ie!==null;){if(U!==null)if(f===n.Direction.dLeftToRight)for(;U!==null&&U.X<ie.Curr.X;)s.OutIdx>=0&&!w&&this.AddOutPt(s,new n.IntPoint2(U.X,s.Bot.Y)),U=U.Next;else for(;U!==null&&U.X>ie.Curr.X;)s.OutIdx>=0&&!w&&this.AddOutPt(s,new n.IntPoint2(U.X,s.Bot.Y)),U=U.Prev;if(f===n.Direction.dLeftToRight&&ie.Curr.X>x||f===n.Direction.dRightToLeft&&ie.Curr.X<_||ie.Curr.X===s.Top.X&&s.NextInLML!==null&&ie.Dx<s.NextInLML.Dx)break;if(s.OutIdx>=0&&!w){n.use_xyz&&(f===n.Direction.dLeftToRight?this.SetZ(ie.Curr,s,ie):this.SetZ(ie.Curr,ie,s)),Q=this.AddOutPt(s,ie.Curr);for(var ce=this.m_SortedEdges;ce!==null;){if(ce.OutIdx>=0&&this.HorzSegmentsOverlap(s.Bot.X,s.Top.X,ce.Bot.X,ce.Top.X)){var ye=this.GetLastOutPt(ce);this.AddJoin(ye,Q,ce.Top)}ce=ce.NextInSEL}this.AddGhostJoin(Q,s.Bot)}if(ie===z&&oe){s.OutIdx>=0&&this.AddLocalMaxPoly(s,z,s.Top),this.DeleteFromAEL(s),this.DeleteFromAEL(z);return}if(f===n.Direction.dLeftToRight){var Ce=new n.IntPoint2(ie.Curr.X,s.Curr.Y);this.IntersectEdges(s,ie,Ce)}else{var Ce=new n.IntPoint2(ie.Curr.X,s.Curr.Y);this.IntersectEdges(ie,s,Ce)}var Ie=this.GetNextInAEL(ie,f);this.SwapPositionsInAEL(s,ie),ie=Ie}if(s.NextInLML===null||!n.ClipperBase.IsHorizontal(s.NextInLML))break;s=this.UpdateEdgeIntoAEL(s),s.OutIdx>=0&&this.AddOutPt(s,s.Bot),l={Dir:f,Left:_,Right:x},this.GetHorzDirection(s,l),f=l.Dir,_=l.Left,x=l.Right}if(s.OutIdx>=0&&Q===null){Q=this.GetLastOutPt(s);for(var ce=this.m_SortedEdges;ce!==null;){if(ce.OutIdx>=0&&this.HorzSegmentsOverlap(s.Bot.X,s.Top.X,ce.Bot.X,ce.Top.X)){var ye=this.GetLastOutPt(ce);this.AddJoin(ye,Q,ce.Top)}ce=ce.NextInSEL}this.AddGhostJoin(Q,s.Top)}if(s.NextInLML!==null)if(s.OutIdx>=0){if(Q=this.AddOutPt(s,s.Top),s=this.UpdateEdgeIntoAEL(s),s.WindDelta===0)return;var Ze=s.PrevInAEL,Ie=s.NextInAEL;if(Ze!==null&&Ze.Curr.X===s.Bot.X&&Ze.Curr.Y===s.Bot.Y&&Ze.WindDelta===0&&Ze.OutIdx>=0&&Ze.Curr.Y>Ze.Top.Y&&n.ClipperBase.SlopesEqual3(s,Ze,this.m_UseFullRange)){var ye=this.AddOutPt(Ze,s.Bot);this.AddJoin(Q,ye,s.Top)}else if(Ie!==null&&Ie.Curr.X===s.Bot.X&&Ie.Curr.Y===s.Bot.Y&&Ie.WindDelta!==0&&Ie.OutIdx>=0&&Ie.Curr.Y>Ie.Top.Y&&n.ClipperBase.SlopesEqual3(s,Ie,this.m_UseFullRange)){var ye=this.AddOutPt(Ie,s.Bot);this.AddJoin(Q,ye,s.Top)}}else s=this.UpdateEdgeIntoAEL(s);else s.OutIdx>=0&&this.AddOutPt(s,s.Top),this.DeleteFromAEL(s)},n.Clipper.prototype.GetNextInAEL=function(s,l){return l===n.Direction.dLeftToRight?s.NextInAEL:s.PrevInAEL},n.Clipper.prototype.IsMinima=function(s){return s!==null&&s.Prev.NextInLML!==s&&s.Next.NextInLML!==s},n.Clipper.prototype.IsMaxima=function(s,l){return s!==null&&s.Top.Y===l&&s.NextInLML===null},n.Clipper.prototype.IsIntermediate=function(s,l){return s.Top.Y===l&&s.NextInLML!==null},n.Clipper.prototype.GetMaximaPair=function(s){return n.IntPoint.op_Equality(s.Next.Top,s.Top)&&s.Next.NextInLML===null?s.Next:n.IntPoint.op_Equality(s.Prev.Top,s.Top)&&s.Prev.NextInLML===null?s.Prev:null},n.Clipper.prototype.GetMaximaPairEx=function(s){var l=this.GetMaximaPair(s);return l===null||l.OutIdx===n.ClipperBase.Skip||l.NextInAEL===l.PrevInAEL&&!n.ClipperBase.IsHorizontal(l)?null:l},n.Clipper.prototype.ProcessIntersections=function(s){if(this.m_ActiveEdges===null)return!0;try{if(this.BuildIntersectList(s),this.m_IntersectList.length===0)return!0;if(this.m_IntersectList.length===1||this.FixupIntersectionOrder())this.ProcessIntersectList();else return!1}catch{this.m_SortedEdges=null,this.m_IntersectList.length=0,n.Error("ProcessIntersections error")}return this.m_SortedEdges=null,!0},n.Clipper.prototype.BuildIntersectList=function(s){if(this.m_ActiveEdges!==null){var l=this.m_ActiveEdges;for(this.m_SortedEdges=l;l!==null;)l.PrevInSEL=l.PrevInAEL,l.NextInSEL=l.NextInAEL,l.Curr.X=n.Clipper.TopX(l,s),l=l.NextInAEL;for(var f=!0;f&&this.m_SortedEdges!==null;){for(f=!1,l=this.m_SortedEdges;l.NextInSEL!==null;){var _=l.NextInSEL,x=new n.IntPoint0;if(l.Curr.X>_.Curr.X){this.IntersectPoint(l,_,x),x.Y<s&&(x=new n.IntPoint2(n.Clipper.TopX(l,s),s));var w=new n.IntersectNode;w.Edge1=l,w.Edge2=_,w.Pt.X=x.X,w.Pt.Y=x.Y,n.use_xyz&&(w.Pt.Z=x.Z),this.m_IntersectList.push(w),this.SwapPositionsInSEL(l,_),f=!0}else l=_}if(l.PrevInSEL!==null)l.PrevInSEL.NextInSEL=null;else break}this.m_SortedEdges=null}},n.Clipper.prototype.EdgesAdjacent=function(s){return s.Edge1.NextInSEL===s.Edge2||s.Edge1.PrevInSEL===s.Edge2},n.Clipper.IntersectNodeSort=function(s,l){return l.Pt.Y-s.Pt.Y},n.Clipper.prototype.FixupIntersectionOrder=function(){this.m_IntersectList.sort(this.m_IntersectNodeComparer),this.CopyAELToSEL();for(var s=this.m_IntersectList.length,l=0;l<s;l++){if(!this.EdgesAdjacent(this.m_IntersectList[l])){for(var f=l+1;f<s&&!this.EdgesAdjacent(this.m_IntersectList[f]);)f++;if(f===s)return!1;var _=this.m_IntersectList[l];this.m_IntersectList[l]=this.m_IntersectList[f],this.m_IntersectList[f]=_}this.SwapPositionsInSEL(this.m_IntersectList[l].Edge1,this.m_IntersectList[l].Edge2)}return!0},n.Clipper.prototype.ProcessIntersectList=function(){for(var s=0,l=this.m_IntersectList.length;s<l;s++){var f=this.m_IntersectList[s];this.IntersectEdges(f.Edge1,f.Edge2,f.Pt),this.SwapPositionsInAEL(f.Edge1,f.Edge2)}this.m_IntersectList.length=0};var cc=function(s){return s<0?Math.ceil(s-.5):Math.round(s)},uc=function(s){return s<0?Math.ceil(s-.5):Math.floor(s+.5)},fc=function(s){return s<0?-Math.round(Math.abs(s)):Math.round(s)},ls=function(s){return s<0?(s-=.5,s<-2147483648?Math.ceil(s):s|0):(s+=.5,s>2147483647?Math.floor(s):s|0)};r.msie?n.Clipper.Round=cc:r.chromium?n.Clipper.Round=fc:r.safari?n.Clipper.Round=ls:n.Clipper.Round=uc,n.Clipper.TopX=function(s,l){return l===s.Top.Y?s.Top.X:s.Bot.X+n.Clipper.Round(s.Dx*(l-s.Bot.Y))},n.Clipper.prototype.IntersectPoint=function(s,l,f){f.X=0,f.Y=0;var _,x;if(s.Dx===l.Dx){f.Y=s.Curr.Y,f.X=n.Clipper.TopX(s,f.Y);return}if(s.Delta.X===0)f.X=s.Bot.X,n.ClipperBase.IsHorizontal(l)?f.Y=l.Bot.Y:(x=l.Bot.Y-l.Bot.X/l.Dx,f.Y=n.Clipper.Round(f.X/l.Dx+x));else if(l.Delta.X===0)f.X=l.Bot.X,n.ClipperBase.IsHorizontal(s)?f.Y=s.Bot.Y:(_=s.Bot.Y-s.Bot.X/s.Dx,f.Y=n.Clipper.Round(f.X/s.Dx+_));else{_=s.Bot.X-s.Bot.Y*s.Dx,x=l.Bot.X-l.Bot.Y*l.Dx;var w=(x-_)/(s.Dx-l.Dx);f.Y=n.Clipper.Round(w),Math.abs(s.Dx)<Math.abs(l.Dx)?f.X=n.Clipper.Round(s.Dx*w+_):f.X=n.Clipper.Round(l.Dx*w+x)}if(f.Y<s.Top.Y||f.Y<l.Top.Y){if(s.Top.Y>l.Top.Y)return f.Y=s.Top.Y,f.X=n.Clipper.TopX(l,s.Top.Y),f.X<s.Top.X;f.Y=l.Top.Y,Math.abs(s.Dx)<Math.abs(l.Dx)?f.X=n.Clipper.TopX(s,f.Y):f.X=n.Clipper.TopX(l,f.Y)}f.Y>s.Curr.Y&&(f.Y=s.Curr.Y,Math.abs(s.Dx)>Math.abs(l.Dx)?f.X=n.Clipper.TopX(l,f.Y):f.X=n.Clipper.TopX(s,f.Y))},n.Clipper.prototype.ProcessEdgesAtTopOfScanbeam=function(s){for(var l=this.m_ActiveEdges;l!==null;){var f=this.IsMaxima(l,s);if(f){var _=this.GetMaximaPairEx(l);f=_===null||!n.ClipperBase.IsHorizontal(_)}if(f){this.StrictlySimple&&this.InsertMaxima(l.Top.X);var x=l.PrevInAEL;this.DoMaxima(l),x===null?l=this.m_ActiveEdges:l=x.NextInAEL}else{if(this.IsIntermediate(l,s)&&n.ClipperBase.IsHorizontal(l.NextInLML)?(l=this.UpdateEdgeIntoAEL(l),l.OutIdx>=0&&this.AddOutPt(l,l.Bot),this.AddEdgeToSEL(l)):(l.Curr.X=n.Clipper.TopX(l,s),l.Curr.Y=s),n.use_xyz&&(l.Top.Y===s?l.Curr.Z=l.Top.Z:l.Bot.Y===s?l.Curr.Z=l.Bot.Z:l.Curr.Z=0),this.StrictlySimple){var x=l.PrevInAEL;if(l.OutIdx>=0&&l.WindDelta!==0&&x!==null&&x.OutIdx>=0&&x.Curr.X===l.Curr.X&&x.WindDelta!==0){var w=new n.IntPoint1(l.Curr);n.use_xyz&&this.SetZ(w,x,l);var I=this.AddOutPt(x,w),z=this.AddOutPt(l,w);this.AddJoin(I,z,w)}}l=l.NextInAEL}}for(this.ProcessHorizontals(),this.m_Maxima=null,l=this.m_ActiveEdges;l!==null;){if(this.IsIntermediate(l,s)){var I=null;l.OutIdx>=0&&(I=this.AddOutPt(l,l.Top)),l=this.UpdateEdgeIntoAEL(l);var x=l.PrevInAEL,U=l.NextInAEL;if(x!==null&&x.Curr.X===l.Bot.X&&x.Curr.Y===l.Bot.Y&&I!==null&&x.OutIdx>=0&&x.Curr.Y===x.Top.Y&&n.ClipperBase.SlopesEqual5(l.Curr,l.Top,x.Curr,x.Top,this.m_UseFullRange)&&l.WindDelta!==0&&x.WindDelta!==0){var z=this.AddOutPt(ePrev2,l.Bot);this.AddJoin(I,z,l.Top)}else if(U!==null&&U.Curr.X===l.Bot.X&&U.Curr.Y===l.Bot.Y&&I!==null&&U.OutIdx>=0&&U.Curr.Y===U.Top.Y&&n.ClipperBase.SlopesEqual5(l.Curr,l.Top,U.Curr,U.Top,this.m_UseFullRange)&&l.WindDelta!==0&&U.WindDelta!==0){var z=this.AddOutPt(U,l.Bot);this.AddJoin(I,z,l.Top)}}l=l.NextInAEL}},n.Clipper.prototype.DoMaxima=function(s){var l=this.GetMaximaPairEx(s);if(l===null){s.OutIdx>=0&&this.AddOutPt(s,s.Top),this.DeleteFromAEL(s);return}for(var f=s.NextInAEL;f!==null&&f!==l;)this.IntersectEdges(s,f,s.Top),this.SwapPositionsInAEL(s,f),f=s.NextInAEL;s.OutIdx===-1&&l.OutIdx===-1?(this.DeleteFromAEL(s),this.DeleteFromAEL(l)):s.OutIdx>=0&&l.OutIdx>=0?(s.OutIdx>=0&&this.AddLocalMaxPoly(s,l,s.Top),this.DeleteFromAEL(s),this.DeleteFromAEL(l)):n.use_lines&&s.WindDelta===0?(s.OutIdx>=0&&(this.AddOutPt(s,s.Top),s.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(s),l.OutIdx>=0&&(this.AddOutPt(l,s.Top),l.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(l)):n.Error("DoMaxima error")},n.Clipper.ReversePaths=function(s){for(var l=0,f=s.length;l<f;l++)s[l].reverse()},n.Clipper.Orientation=function(s){return n.Clipper.Area(s)>=0},n.Clipper.prototype.PointCount=function(s){if(s===null)return 0;var l=0,f=s;do l++,f=f.Next;while(f!==s);return l},n.Clipper.prototype.BuildResult=function(s){n.Clear(s);for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var _=this.m_PolyOuts[l];if(_.Pts!==null){var x=_.Pts.Prev,w=this.PointCount(x);if(!(w<2)){for(var I=new Array(w),z=0;z<w;z++)I[z]=x.Pt,x=x.Prev;s.push(I)}}}},n.Clipper.prototype.BuildResult2=function(s){s.Clear();for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var _=this.m_PolyOuts[l],x=this.PointCount(_.Pts);if(!(_.IsOpen&&x<2||!_.IsOpen&&x<3)){this.FixHoleLinkage(_);var w=new n.PolyNode;s.m_AllPolys.push(w),_.PolyNode=w,w.m_polygon.length=x;for(var I=_.Pts.Prev,z=0;z<x;z++)w.m_polygon[z]=I.Pt,I=I.Prev}}for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var _=this.m_PolyOuts[l];_.PolyNode!==null&&(_.IsOpen?(_.PolyNode.IsOpen=!0,s.AddChild(_.PolyNode)):_.FirstLeft!==null&&_.FirstLeft.PolyNode!==null?_.FirstLeft.PolyNode.AddChild(_.PolyNode):s.AddChild(_.PolyNode))}},n.Clipper.prototype.FixupOutPolyline=function(s){for(var l=s.Pts,f=l.Prev;l!==f;)if(l=l.Next,n.IntPoint.op_Equality(l.Pt,l.Prev.Pt)){l===f&&(f=l.Prev);var _=l.Prev;_.Next=l.Next,l.Next.Prev=_,l=_}l===l.Prev&&(s.Pts=null)},n.Clipper.prototype.FixupOutPolygon=function(s){var l=null;s.BottomPt=null;for(var f=s.Pts,_=this.PreserveCollinear||this.StrictlySimple;;){if(f.Prev===f||f.Prev===f.Next){s.Pts=null;return}if(n.IntPoint.op_Equality(f.Pt,f.Next.Pt)||n.IntPoint.op_Equality(f.Pt,f.Prev.Pt)||n.ClipperBase.SlopesEqual4(f.Prev.Pt,f.Pt,f.Next.Pt,this.m_UseFullRange)&&(!_||!this.Pt2IsBetweenPt1AndPt3(f.Prev.Pt,f.Pt,f.Next.Pt)))l=null,f.Prev.Next=f.Next,f.Next.Prev=f.Prev,f=f.Prev;else{if(f===l)break;l===null&&(l=f),f=f.Next}}s.Pts=f},n.Clipper.prototype.DupOutPt=function(s,l){var f=new n.OutPt;return f.Pt.X=s.Pt.X,f.Pt.Y=s.Pt.Y,n.use_xyz&&(f.Pt.Z=s.Pt.Z),f.Idx=s.Idx,l?(f.Next=s.Next,f.Prev=s,s.Next.Prev=f,s.Next=f):(f.Prev=s.Prev,f.Next=s,s.Prev.Next=f,s.Prev=f),f},n.Clipper.prototype.GetOverlap=function(s,l,f,_,x){return s<l?f<_?(x.Left=Math.max(s,f),x.Right=Math.min(l,_)):(x.Left=Math.max(s,_),x.Right=Math.min(l,f)):f<_?(x.Left=Math.max(l,f),x.Right=Math.min(s,_)):(x.Left=Math.max(l,_),x.Right=Math.min(s,f)),x.Left<x.Right},n.Clipper.prototype.JoinHorz=function(s,l,f,_,x,w){var I=s.Pt.X>l.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight,z=f.Pt.X>_.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight;if(I===z)return!1;if(I===n.Direction.dLeftToRight){for(;s.Next.Pt.X<=x.X&&s.Next.Pt.X>=s.Pt.X&&s.Next.Pt.Y===x.Y;)s=s.Next;w&&s.Pt.X!==x.X&&(s=s.Next),l=this.DupOutPt(s,!w),n.IntPoint.op_Inequality(l.Pt,x)&&(s=l,s.Pt.X=x.X,s.Pt.Y=x.Y,n.use_xyz&&(s.Pt.Z=x.Z),l=this.DupOutPt(s,!w))}else{for(;s.Next.Pt.X>=x.X&&s.Next.Pt.X<=s.Pt.X&&s.Next.Pt.Y===x.Y;)s=s.Next;!w&&s.Pt.X!==x.X&&(s=s.Next),l=this.DupOutPt(s,w),n.IntPoint.op_Inequality(l.Pt,x)&&(s=l,s.Pt.X=x.X,s.Pt.Y=x.Y,n.use_xyz&&(s.Pt.Z=x.Z),l=this.DupOutPt(s,w))}if(z===n.Direction.dLeftToRight){for(;f.Next.Pt.X<=x.X&&f.Next.Pt.X>=f.Pt.X&&f.Next.Pt.Y===x.Y;)f=f.Next;w&&f.Pt.X!==x.X&&(f=f.Next),_=this.DupOutPt(f,!w),n.IntPoint.op_Inequality(_.Pt,x)&&(f=_,f.Pt.X=x.X,f.Pt.Y=x.Y,n.use_xyz&&(f.Pt.Z=x.Z),_=this.DupOutPt(f,!w))}else{for(;f.Next.Pt.X>=x.X&&f.Next.Pt.X<=f.Pt.X&&f.Next.Pt.Y===x.Y;)f=f.Next;!w&&f.Pt.X!==x.X&&(f=f.Next),_=this.DupOutPt(f,w),n.IntPoint.op_Inequality(_.Pt,x)&&(f=_,f.Pt.X=x.X,f.Pt.Y=x.Y,n.use_xyz&&(f.Pt.Z=x.Z),_=this.DupOutPt(f,w))}return I===n.Direction.dLeftToRight===w?(s.Prev=f,f.Next=s,l.Next=_,_.Prev=l):(s.Next=f,f.Prev=s,l.Prev=_,_.Next=l),!0},n.Clipper.prototype.JoinPoints=function(s,l,f){var _=s.OutPt1,x=new n.OutPt,w=s.OutPt2,I=new n.OutPt,z=s.OutPt1.Pt.Y===s.OffPt.Y;if(z&&n.IntPoint.op_Equality(s.OffPt,s.OutPt1.Pt)&&n.IntPoint.op_Equality(s.OffPt,s.OutPt2.Pt)){if(l!==f)return!1;for(x=s.OutPt1.Next;x!==_&&n.IntPoint.op_Equality(x.Pt,s.OffPt);)x=x.Next;var U=x.Pt.Y>s.OffPt.Y;for(I=s.OutPt2.Next;I!==w&&n.IntPoint.op_Equality(I.Pt,s.OffPt);)I=I.Next;var Q=I.Pt.Y>s.OffPt.Y;return U===Q?!1:U?(x=this.DupOutPt(_,!1),I=this.DupOutPt(w,!0),_.Prev=w,w.Next=_,x.Next=I,I.Prev=x,s.OutPt1=_,s.OutPt2=x,!0):(x=this.DupOutPt(_,!0),I=this.DupOutPt(w,!1),_.Next=w,w.Prev=_,x.Prev=I,I.Next=x,s.OutPt1=_,s.OutPt2=x,!0)}else if(z){for(x=_;_.Prev.Pt.Y===_.Pt.Y&&_.Prev!==x&&_.Prev!==w;)_=_.Prev;for(;x.Next.Pt.Y===x.Pt.Y&&x.Next!==_&&x.Next!==w;)x=x.Next;if(x.Next===_||x.Next===w)return!1;for(I=w;w.Prev.Pt.Y===w.Pt.Y&&w.Prev!==I&&w.Prev!==x;)w=w.Prev;for(;I.Next.Pt.Y===I.Pt.Y&&I.Next!==w&&I.Next!==_;)I=I.Next;if(I.Next===w||I.Next===_)return!1;var oe={Left:null,Right:null};if(!this.GetOverlap(_.Pt.X,x.Pt.X,w.Pt.X,I.Pt.X,oe))return!1;var ie=oe.Left,ce=oe.Right,ye=new n.IntPoint0,Ce;return _.Pt.X>=ie&&_.Pt.X<=ce?(ye.X=_.Pt.X,ye.Y=_.Pt.Y,n.use_xyz&&(ye.Z=_.Pt.Z),Ce=_.Pt.X>x.Pt.X):w.Pt.X>=ie&&w.Pt.X<=ce?(ye.X=w.Pt.X,ye.Y=w.Pt.Y,n.use_xyz&&(ye.Z=w.Pt.Z),Ce=w.Pt.X>I.Pt.X):x.Pt.X>=ie&&x.Pt.X<=ce?(ye.X=x.Pt.X,ye.Y=x.Pt.Y,n.use_xyz&&(ye.Z=x.Pt.Z),Ce=x.Pt.X>_.Pt.X):(ye.X=I.Pt.X,ye.Y=I.Pt.Y,n.use_xyz&&(ye.Z=I.Pt.Z),Ce=I.Pt.X>w.Pt.X),s.OutPt1=_,s.OutPt2=w,this.JoinHorz(_,x,w,I,ye,Ce)}else{for(x=_.Next;n.IntPoint.op_Equality(x.Pt,_.Pt)&&x!==_;)x=x.Next;var Ie=x.Pt.Y>_.Pt.Y||!n.ClipperBase.SlopesEqual4(_.Pt,x.Pt,s.OffPt,this.m_UseFullRange);if(Ie){for(x=_.Prev;n.IntPoint.op_Equality(x.Pt,_.Pt)&&x!==_;)x=x.Prev;if(x.Pt.Y>_.Pt.Y||!n.ClipperBase.SlopesEqual4(_.Pt,x.Pt,s.OffPt,this.m_UseFullRange))return!1}for(I=w.Next;n.IntPoint.op_Equality(I.Pt,w.Pt)&&I!==w;)I=I.Next;var Ze=I.Pt.Y>w.Pt.Y||!n.ClipperBase.SlopesEqual4(w.Pt,I.Pt,s.OffPt,this.m_UseFullRange);if(Ze){for(I=w.Prev;n.IntPoint.op_Equality(I.Pt,w.Pt)&&I!==w;)I=I.Prev;if(I.Pt.Y>w.Pt.Y||!n.ClipperBase.SlopesEqual4(w.Pt,I.Pt,s.OffPt,this.m_UseFullRange))return!1}return x===_||I===w||x===I||l===f&&Ie===Ze?!1:Ie?(x=this.DupOutPt(_,!1),I=this.DupOutPt(w,!0),_.Prev=w,w.Next=_,x.Next=I,I.Prev=x,s.OutPt1=_,s.OutPt2=x,!0):(x=this.DupOutPt(_,!0),I=this.DupOutPt(w,!1),_.Next=w,w.Prev=_,x.Prev=I,I.Next=x,s.OutPt1=_,s.OutPt2=x,!0)}},n.Clipper.GetBounds=function(s){for(var l=0,f=s.length;l<f&&s[l].length===0;)l++;if(l===f)return new n.IntRect(0,0,0,0);var _=new n.IntRect;for(_.left=s[l][0].X,_.right=_.left,_.top=s[l][0].Y,_.bottom=_.top;l<f;l++)for(var x=0,w=s[l].length;x<w;x++)s[l][x].X<_.left?_.left=s[l][x].X:s[l][x].X>_.right&&(_.right=s[l][x].X),s[l][x].Y<_.top?_.top=s[l][x].Y:s[l][x].Y>_.bottom&&(_.bottom=s[l][x].Y);return _},n.Clipper.prototype.GetBounds2=function(s){var l=s,f=new n.IntRect;for(f.left=s.Pt.X,f.right=s.Pt.X,f.top=s.Pt.Y,f.bottom=s.Pt.Y,s=s.Next;s!==l;)s.Pt.X<f.left&&(f.left=s.Pt.X),s.Pt.X>f.right&&(f.right=s.Pt.X),s.Pt.Y<f.top&&(f.top=s.Pt.Y),s.Pt.Y>f.bottom&&(f.bottom=s.Pt.Y),s=s.Next;return f},n.Clipper.PointInPolygon=function(s,l){var f=0,_=l.length;if(_<3)return 0;for(var x=l[0],w=1;w<=_;++w){var I=w===_?l[0]:l[w];if(I.Y===s.Y&&(I.X===s.X||x.Y===s.Y&&I.X>s.X==x.X<s.X))return-1;if(x.Y<s.Y!=I.Y<s.Y){if(x.X>=s.X)if(I.X>s.X)f=1-f;else{var z=(x.X-s.X)*(I.Y-s.Y)-(I.X-s.X)*(x.Y-s.Y);if(z===0)return-1;z>0==I.Y>x.Y&&(f=1-f)}else if(I.X>s.X){var z=(x.X-s.X)*(I.Y-s.Y)-(I.X-s.X)*(x.Y-s.Y);if(z===0)return-1;z>0==I.Y>x.Y&&(f=1-f)}}x=I}return f},n.Clipper.prototype.PointInPolygon=function(s,l){var f=0,_=l,x=s.X,w=s.Y,I=l.Pt.X,z=l.Pt.Y;do{l=l.Next;var U=l.Pt.X,Q=l.Pt.Y;if(Q===w&&(U===x||z===w&&U>x==I<x))return-1;if(z<w!=Q<w){if(I>=x)if(U>x)f=1-f;else{var oe=(I-x)*(Q-w)-(U-x)*(z-w);if(oe===0)return-1;oe>0==Q>z&&(f=1-f)}else if(U>x){var oe=(I-x)*(Q-w)-(U-x)*(z-w);if(oe===0)return-1;oe>0==Q>z&&(f=1-f)}}I=U,z=Q}while(_!==l);return f},n.Clipper.prototype.Poly2ContainsPoly1=function(s,l){var f=s;do{var _=this.PointInPolygon(f.Pt,l);if(_>=0)return _>0;f=f.Next}while(f!==s);return!0},n.Clipper.prototype.FixupFirstLefts1=function(s,l){for(var f,_,x=0,w=this.m_PolyOuts.length;x<w;x++)f=this.m_PolyOuts[x],_=n.Clipper.ParseFirstLeft(f.FirstLeft),f.Pts!==null&&_===s&&this.Poly2ContainsPoly1(f.Pts,l.Pts)&&(f.FirstLeft=l)},n.Clipper.prototype.FixupFirstLefts2=function(s,l){for(var f=l.FirstLeft,_,x,w=0,I=this.m_PolyOuts.length;w<I;w++)_=this.m_PolyOuts[w],!(_.Pts===null||_===l||_===s)&&(x=n.Clipper.ParseFirstLeft(_.FirstLeft),!(x!==f&&x!==s&&x!==l)&&(this.Poly2ContainsPoly1(_.Pts,s.Pts)?_.FirstLeft=s:this.Poly2ContainsPoly1(_.Pts,l.Pts)?_.FirstLeft=l:(_.FirstLeft===s||_.FirstLeft===l)&&(_.FirstLeft=f)))},n.Clipper.prototype.FixupFirstLefts3=function(s,l){for(var f,_,x=0,w=this.m_PolyOuts.length;x<w;x++)f=this.m_PolyOuts[x],_=n.Clipper.ParseFirstLeft(f.FirstLeft),f.Pts!==null&&_===s&&(f.FirstLeft=l)},n.Clipper.ParseFirstLeft=function(s){for(;s!==null&&s.Pts===null;)s=s.FirstLeft;return s},n.Clipper.prototype.JoinCommonEdges=function(){for(var s=0,l=this.m_Joins.length;s<l;s++){var f=this.m_Joins[s],_=this.GetOutRec(f.OutPt1.Idx),x=this.GetOutRec(f.OutPt2.Idx);if(!(_.Pts===null||x.Pts===null)&&!(_.IsOpen||x.IsOpen)){var w;_===x?w=_:this.OutRec1RightOfOutRec2(_,x)?w=x:this.OutRec1RightOfOutRec2(x,_)?w=_:w=this.GetLowermostRec(_,x),this.JoinPoints(f,_,x)&&(_===x?(_.Pts=f.OutPt1,_.BottomPt=null,x=this.CreateOutRec(),x.Pts=f.OutPt2,this.UpdateOutPtIdxs(x),this.Poly2ContainsPoly1(x.Pts,_.Pts)?(x.IsHole=!_.IsHole,x.FirstLeft=_,this.m_UsingPolyTree&&this.FixupFirstLefts2(x,_),(x.IsHole^this.ReverseSolution)==this.Area$1(x)>0&&this.ReversePolyPtLinks(x.Pts)):this.Poly2ContainsPoly1(_.Pts,x.Pts)?(x.IsHole=_.IsHole,_.IsHole=!x.IsHole,x.FirstLeft=_.FirstLeft,_.FirstLeft=x,this.m_UsingPolyTree&&this.FixupFirstLefts2(_,x),(_.IsHole^this.ReverseSolution)==this.Area$1(_)>0&&this.ReversePolyPtLinks(_.Pts)):(x.IsHole=_.IsHole,x.FirstLeft=_.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(_,x))):(x.Pts=null,x.BottomPt=null,x.Idx=_.Idx,_.IsHole=w.IsHole,w===x&&(_.FirstLeft=x.FirstLeft),x.FirstLeft=_,this.m_UsingPolyTree&&this.FixupFirstLefts3(x,_)))}}},n.Clipper.prototype.UpdateOutPtIdxs=function(s){var l=s.Pts;do l.Idx=s.Idx,l=l.Prev;while(l!==s.Pts)},n.Clipper.prototype.DoSimplePolygons=function(){for(var s=0;s<this.m_PolyOuts.length;){var l=this.m_PolyOuts[s++],f=l.Pts;if(!(f===null||l.IsOpen))do{for(var _=f.Next;_!==l.Pts;){if(n.IntPoint.op_Equality(f.Pt,_.Pt)&&_.Next!==f&&_.Prev!==f){var x=f.Prev,w=_.Prev;f.Prev=w,w.Next=f,_.Prev=x,x.Next=_,l.Pts=f;var I=this.CreateOutRec();I.Pts=_,this.UpdateOutPtIdxs(I),this.Poly2ContainsPoly1(I.Pts,l.Pts)?(I.IsHole=!l.IsHole,I.FirstLeft=l,this.m_UsingPolyTree&&this.FixupFirstLefts2(I,l)):this.Poly2ContainsPoly1(l.Pts,I.Pts)?(I.IsHole=l.IsHole,l.IsHole=!I.IsHole,I.FirstLeft=l.FirstLeft,l.FirstLeft=I,this.m_UsingPolyTree&&this.FixupFirstLefts2(l,I)):(I.IsHole=l.IsHole,I.FirstLeft=l.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(l,I)),_=f}_=_.Next}f=f.Next}while(f!==l.Pts)}},n.Clipper.Area=function(s){if(!Array.isArray(s))return 0;var l=s.length;if(l<3)return 0;for(var f=0,_=0,x=l-1;_<l;++_)f+=(s[x].X+s[_].X)*(s[x].Y-s[_].Y),x=_;return-f*.5},n.Clipper.prototype.Area=function(s){var l=s;if(s===null)return 0;var f=0;do f=f+(s.Prev.Pt.X+s.Pt.X)*(s.Prev.Pt.Y-s.Pt.Y),s=s.Next;while(s!==l);return f*.5},n.Clipper.prototype.Area$1=function(s){return this.Area(s.Pts)},n.Clipper.SimplifyPolygon=function(s,l){var f=new Array,_=new n.Clipper(0);return _.StrictlySimple=!0,_.AddPath(s,n.PolyType.ptSubject,!0),_.Execute(n.ClipType.ctUnion,f,l,l),f},n.Clipper.SimplifyPolygons=function(s,l){typeof l>"u"&&(l=n.PolyFillType.pftEvenOdd);var f=new Array,_=new n.Clipper(0);return _.StrictlySimple=!0,_.AddPaths(s,n.PolyType.ptSubject,!0),_.Execute(n.ClipType.ctUnion,f,l,l),f},n.Clipper.DistanceSqrd=function(s,l){var f=s.X-l.X,_=s.Y-l.Y;return f*f+_*_},n.Clipper.DistanceFromLineSqrd=function(s,l,f){var _=l.Y-f.Y,x=f.X-l.X,w=_*l.X+x*l.Y;return w=_*s.X+x*s.Y-w,w*w/(_*_+x*x)},n.Clipper.SlopesNearCollinear=function(s,l,f,_){return Math.abs(s.X-l.X)>Math.abs(s.Y-l.Y)?s.X>l.X==s.X<f.X?n.Clipper.DistanceFromLineSqrd(s,l,f)<_:l.X>s.X==l.X<f.X?n.Clipper.DistanceFromLineSqrd(l,s,f)<_:n.Clipper.DistanceFromLineSqrd(f,s,l)<_:s.Y>l.Y==s.Y<f.Y?n.Clipper.DistanceFromLineSqrd(s,l,f)<_:l.Y>s.Y==l.Y<f.Y?n.Clipper.DistanceFromLineSqrd(l,s,f)<_:n.Clipper.DistanceFromLineSqrd(f,s,l)<_},n.Clipper.PointsAreClose=function(s,l,f){var _=s.X-l.X,x=s.Y-l.Y;return _*_+x*x<=f},n.Clipper.ExcludeOp=function(s){var l=s.Prev;return l.Next=s.Next,s.Next.Prev=l,l.Idx=0,l},n.Clipper.CleanPolygon=function(s,l){typeof l>"u"&&(l=1.415);var f=s.length;if(f===0)return new Array;for(var _=new Array(f),x=0;x<f;++x)_[x]=new n.OutPt;for(var x=0;x<f;++x)_[x].Pt=s[x],_[x].Next=_[(x+1)%f],_[x].Next.Prev=_[x],_[x].Idx=0;for(var w=l*l,I=_[0];I.Idx===0&&I.Next!==I.Prev;)n.Clipper.PointsAreClose(I.Pt,I.Prev.Pt,w)?(I=n.Clipper.ExcludeOp(I),f--):n.Clipper.PointsAreClose(I.Prev.Pt,I.Next.Pt,w)?(n.Clipper.ExcludeOp(I.Next),I=n.Clipper.ExcludeOp(I),f-=2):n.Clipper.SlopesNearCollinear(I.Prev.Pt,I.Pt,I.Next.Pt,w)?(I=n.Clipper.ExcludeOp(I),f--):(I.Idx=1,I=I.Next);f<3&&(f=0);for(var z=new Array(f),x=0;x<f;++x)z[x]=new n.IntPoint1(I.Pt),I=I.Next;return _=null,z},n.Clipper.CleanPolygons=function(s,l){for(var f=new Array(s.length),_=0,x=s.length;_<x;_++)f[_]=n.Clipper.CleanPolygon(s[_],l);return f},n.Clipper.Minkowski=function(s,l,f,_){var x=_?1:0,w=s.length,I=l.length,z=new Array;if(f)for(var U=0;U<I;U++){for(var Q=new Array(w),oe=0,ie=s.length,ce=s[oe];oe<ie;oe++,ce=s[oe])Q[oe]=new n.IntPoint2(l[U].X+ce.X,l[U].Y+ce.Y);z.push(Q)}else for(var U=0;U<I;U++){for(var Q=new Array(w),oe=0,ie=s.length,ce=s[oe];oe<ie;oe++,ce=s[oe])Q[oe]=new n.IntPoint2(l[U].X-ce.X,l[U].Y-ce.Y);z.push(Q)}for(var ye=new Array,U=0;U<I-1+x;U++)for(var oe=0;oe<w;oe++){var Ce=new Array;Ce.push(z[U%I][oe%w]),Ce.push(z[(U+1)%I][oe%w]),Ce.push(z[(U+1)%I][(oe+1)%w]),Ce.push(z[U%I][(oe+1)%w]),n.Clipper.Orientation(Ce)||Ce.reverse(),ye.push(Ce)}return ye},n.Clipper.MinkowskiSum=function(s,l,f){if(l[0]instanceof Array){for(var x=l,I=new n.Paths,w=new n.Clipper,z=0;z<x.length;++z){var U=n.Clipper.Minkowski(s,x[z],!0,f);if(w.AddPaths(U,n.PolyType.ptSubject,!0),f){var _=n.Clipper.TranslatePath(x[z],s[0]);w.AddPath(_,n.PolyType.ptClip,!0)}}return w.Execute(n.ClipType.ctUnion,I,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),I}else{var _=l,x=n.Clipper.Minkowski(s,_,!0,f),w=new n.Clipper;return w.AddPaths(x,n.PolyType.ptSubject,!0),w.Execute(n.ClipType.ctUnion,x,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),x}},n.Clipper.TranslatePath=function(s,l){for(var f=new n.Path,_=0;_<s.length;_++)f.push(new n.IntPoint2(s[_].X+l.X,s[_].Y+l.Y));return f},n.Clipper.MinkowskiDiff=function(s,l){var f=n.Clipper.Minkowski(s,l,!1,!0),_=new n.Clipper;return _.AddPaths(f,n.PolyType.ptSubject,!0),_.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),f},n.Clipper.PolyTreeToPaths=function(s){var l=new Array;return n.Clipper.AddPolyNodeToPaths(s,n.Clipper.NodeType.ntAny,l),l},n.Clipper.AddPolyNodeToPaths=function(s,l,f){var _=!0;switch(l){case n.Clipper.NodeType.ntOpen:return;case n.Clipper.NodeType.ntClosed:_=!s.IsOpen;break;default:break}s.m_polygon.length>0&&_&&f.push(s.m_polygon);for(var x=0,w=s.Childs(),I=w.length,z=w[x];x<I;x++,z=w[x])n.Clipper.AddPolyNodeToPaths(z,l,f)},n.Clipper.OpenPathsFromPolyTree=function(s){for(var l=new n.Paths,f=0,_=s.ChildCount();f<_;f++)s.Childs()[f].IsOpen&&l.push(s.Childs()[f].m_polygon);return l},n.Clipper.ClosedPathsFromPolyTree=function(s){var l=new n.Paths;return n.Clipper.AddPolyNodeToPaths(s,n.Clipper.NodeType.ntClosed,l),l},sr(n.Clipper,n.ClipperBase),n.Clipper.NodeType={ntAny:0,ntOpen:1,ntClosed:2},n.ClipperOffset=function(s,l){typeof s>"u"&&(s=2),typeof l>"u"&&(l=n.ClipperOffset.def_arc_tolerance),this.m_destPolys=new n.Paths,this.m_srcPoly=new n.Path,this.m_destPoly=new n.Path,this.m_normals=new Array,this.m_delta=0,this.m_sinA=0,this.m_sin=0,this.m_cos=0,this.m_miterLim=0,this.m_StepsPerRad=0,this.m_lowest=new n.IntPoint0,this.m_polyNodes=new n.PolyNode,this.MiterLimit=s,this.ArcTolerance=l,this.m_lowest.X=-1},n.ClipperOffset.two_pi=6.28318530717959,n.ClipperOffset.def_arc_tolerance=.25,n.ClipperOffset.prototype.Clear=function(){n.Clear(this.m_polyNodes.Childs()),this.m_lowest.X=-1},n.ClipperOffset.Round=n.Clipper.Round,n.ClipperOffset.prototype.AddPath=function(s,l,f){var _=s.length-1;if(!(_<0)){var x=new n.PolyNode;if(x.m_jointype=l,x.m_endtype=f,f===n.EndType.etClosedLine||f===n.EndType.etClosedPolygon)for(;_>0&&n.IntPoint.op_Equality(s[0],s[_]);)_--;x.m_polygon.push(s[0]);for(var w=0,I=0,z=1;z<=_;z++)n.IntPoint.op_Inequality(x.m_polygon[w],s[z])&&(w++,x.m_polygon.push(s[z]),(s[z].Y>x.m_polygon[I].Y||s[z].Y===x.m_polygon[I].Y&&s[z].X<x.m_polygon[I].X)&&(I=w));if(!(f===n.EndType.etClosedPolygon&&w<2)&&(this.m_polyNodes.AddChild(x),f===n.EndType.etClosedPolygon))if(this.m_lowest.X<0)this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,I);else{var U=this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];(x.m_polygon[I].Y>U.Y||x.m_polygon[I].Y===U.Y&&x.m_polygon[I].X<U.X)&&(this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,I))}}},n.ClipperOffset.prototype.AddPaths=function(s,l,f){for(var _=0,x=s.length;_<x;_++)this.AddPath(s[_],l,f)},n.ClipperOffset.prototype.FixOrientations=function(){if(this.m_lowest.X>=0&&!n.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon))for(var s=0;s<this.m_polyNodes.ChildCount();s++){var l=this.m_polyNodes.Childs()[s];(l.m_endtype===n.EndType.etClosedPolygon||l.m_endtype===n.EndType.etClosedLine&&n.Clipper.Orientation(l.m_polygon))&&l.m_polygon.reverse()}else for(var s=0;s<this.m_polyNodes.ChildCount();s++){var l=this.m_polyNodes.Childs()[s];l.m_endtype===n.EndType.etClosedLine&&!n.Clipper.Orientation(l.m_polygon)&&l.m_polygon.reverse()}},n.ClipperOffset.GetUnitNormal=function(s,l){var f=l.X-s.X,_=l.Y-s.Y;if(f===0&&_===0)return new n.DoublePoint2(0,0);var x=1/Math.sqrt(f*f+_*_);return f*=x,_*=x,new n.DoublePoint2(_,-f)},n.ClipperOffset.prototype.DoOffset=function(s){if(this.m_destPolys=new Array,this.m_delta=s,n.ClipperBase.near_zero(s)){for(var l=0;l<this.m_polyNodes.ChildCount();l++){var f=this.m_polyNodes.Childs()[l];f.m_endtype===n.EndType.etClosedPolygon&&this.m_destPolys.push(f.m_polygon)}return}this.MiterLimit>2?this.m_miterLim=2/(this.MiterLimit*this.MiterLimit):this.m_miterLim=.5;var _;this.ArcTolerance<=0?_=n.ClipperOffset.def_arc_tolerance:this.ArcTolerance>Math.abs(s)*n.ClipperOffset.def_arc_tolerance?_=Math.abs(s)*n.ClipperOffset.def_arc_tolerance:_=this.ArcTolerance;var x=3.14159265358979/Math.acos(1-_/Math.abs(s));this.m_sin=Math.sin(n.ClipperOffset.two_pi/x),this.m_cos=Math.cos(n.ClipperOffset.two_pi/x),this.m_StepsPerRad=x/n.ClipperOffset.two_pi,s<0&&(this.m_sin=-this.m_sin);for(var l=0;l<this.m_polyNodes.ChildCount();l++){var f=this.m_polyNodes.Childs()[l];this.m_srcPoly=f.m_polygon;var w=this.m_srcPoly.length;if(!(w===0||s<=0&&(w<3||f.m_endtype!==n.EndType.etClosedPolygon))){if(this.m_destPoly=new Array,w===1){if(f.m_jointype===n.JoinType.jtRound)for(var I=1,z=0,U=1;U<=x;U++){this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+I*s),n.ClipperOffset.Round(this.m_srcPoly[0].Y+z*s)));var Q=I;I=I*this.m_cos-this.m_sin*z,z=Q*this.m_sin+z*this.m_cos}else for(var I=-1,z=-1,U=0;U<4;++U)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+I*s),n.ClipperOffset.Round(this.m_srcPoly[0].Y+z*s))),I<0?I=1:z<0?z=1:I=-1;this.m_destPolys.push(this.m_destPoly);continue}this.m_normals.length=0;for(var U=0;U<w-1;U++)this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[U],this.m_srcPoly[U+1]));if(f.m_endtype===n.EndType.etClosedLine||f.m_endtype===n.EndType.etClosedPolygon?this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[w-1],this.m_srcPoly[0])):this.m_normals.push(new n.DoublePoint1(this.m_normals[w-2])),f.m_endtype===n.EndType.etClosedPolygon){for(var oe=w-1,U=0;U<w;U++)oe=this.OffsetPoint(U,oe,f.m_jointype);this.m_destPolys.push(this.m_destPoly)}else if(f.m_endtype===n.EndType.etClosedLine){for(var oe=w-1,U=0;U<w;U++)oe=this.OffsetPoint(U,oe,f.m_jointype);this.m_destPolys.push(this.m_destPoly),this.m_destPoly=new Array;for(var ie=this.m_normals[w-1],U=w-1;U>0;U--)this.m_normals[U]=new n.DoublePoint2(-this.m_normals[U-1].X,-this.m_normals[U-1].Y);this.m_normals[0]=new n.DoublePoint2(-ie.X,-ie.Y),oe=0;for(var U=w-1;U>=0;U--)oe=this.OffsetPoint(U,oe,f.m_jointype);this.m_destPolys.push(this.m_destPoly)}else{for(var oe=0,U=1;U<w-1;++U)oe=this.OffsetPoint(U,oe,f.m_jointype);var ce;if(f.m_endtype===n.EndType.etOpenButt){var U=w-1;ce=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[U].X+this.m_normals[U].X*s),n.ClipperOffset.Round(this.m_srcPoly[U].Y+this.m_normals[U].Y*s)),this.m_destPoly.push(ce),ce=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[U].X-this.m_normals[U].X*s),n.ClipperOffset.Round(this.m_srcPoly[U].Y-this.m_normals[U].Y*s)),this.m_destPoly.push(ce)}else{var U=w-1;oe=w-2,this.m_sinA=0,this.m_normals[U]=new n.DoublePoint2(-this.m_normals[U].X,-this.m_normals[U].Y),f.m_endtype===n.EndType.etOpenSquare?this.DoSquare(U,oe):this.DoRound(U,oe)}for(var U=w-1;U>0;U--)this.m_normals[U]=new n.DoublePoint2(-this.m_normals[U-1].X,-this.m_normals[U-1].Y);this.m_normals[0]=new n.DoublePoint2(-this.m_normals[1].X,-this.m_normals[1].Y),oe=w-1;for(var U=oe-1;U>0;--U)oe=this.OffsetPoint(U,oe,f.m_jointype);f.m_endtype===n.EndType.etOpenButt?(ce=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X-this.m_normals[0].X*s),n.ClipperOffset.Round(this.m_srcPoly[0].Y-this.m_normals[0].Y*s)),this.m_destPoly.push(ce),ce=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+this.m_normals[0].X*s),n.ClipperOffset.Round(this.m_srcPoly[0].Y+this.m_normals[0].Y*s)),this.m_destPoly.push(ce)):(oe=1,this.m_sinA=0,f.m_endtype===n.EndType.etOpenSquare?this.DoSquare(0,1):this.DoRound(0,1)),this.m_destPolys.push(this.m_destPoly)}}}},n.ClipperOffset.prototype.Execute=function(){var s=arguments,l=s[0]instanceof n.PolyTree;if(l){var f=s[0],_=s[1];f.Clear(),this.FixOrientations(),this.DoOffset(_);var x=new n.Clipper(0);if(x.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),_>0)x.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var w=n.Clipper.GetBounds(this.m_destPolys),I=new n.Path;if(I.push(new n.IntPoint2(w.left-10,w.bottom+10)),I.push(new n.IntPoint2(w.right+10,w.bottom+10)),I.push(new n.IntPoint2(w.right+10,w.top-10)),I.push(new n.IntPoint2(w.left-10,w.top-10)),x.AddPath(I,n.PolyType.ptSubject,!0),x.ReverseSolution=!0,x.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),f.ChildCount()===1&&f.Childs()[0].ChildCount()>0){var z=f.Childs()[0];f.Childs()[0]=z.Childs()[0],f.Childs()[0].m_Parent=f;for(var U=1;U<z.ChildCount();U++)f.AddChild(z.Childs()[U])}else f.Clear()}}else{var f=s[0],_=s[1];n.Clear(f),this.FixOrientations(),this.DoOffset(_);var x=new n.Clipper(0);if(x.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),_>0)x.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var w=n.Clipper.GetBounds(this.m_destPolys),I=new n.Path;I.push(new n.IntPoint2(w.left-10,w.bottom+10)),I.push(new n.IntPoint2(w.right+10,w.bottom+10)),I.push(new n.IntPoint2(w.right+10,w.top-10)),I.push(new n.IntPoint2(w.left-10,w.top-10)),x.AddPath(I,n.PolyType.ptSubject,!0),x.ReverseSolution=!0,x.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),f.length>0&&f.splice(0,1)}}},n.ClipperOffset.prototype.OffsetPoint=function(s,l,f){if(this.m_sinA=this.m_normals[l].X*this.m_normals[s].Y-this.m_normals[s].X*this.m_normals[l].Y,Math.abs(this.m_sinA*this.m_delta)<1){var _=this.m_normals[l].X*this.m_normals[s].X+this.m_normals[s].Y*this.m_normals[l].Y;if(_>0)return this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_normals[l].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_normals[l].Y*this.m_delta))),l}else this.m_sinA>1?this.m_sinA=1:this.m_sinA<-1&&(this.m_sinA=-1);if(this.m_sinA*this.m_delta<0)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_normals[l].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_normals[l].Y*this.m_delta))),this.m_destPoly.push(new n.IntPoint1(this.m_srcPoly[s])),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_normals[s].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_normals[s].Y*this.m_delta)));else switch(f){case n.JoinType.jtMiter:{var x=1+(this.m_normals[s].X*this.m_normals[l].X+this.m_normals[s].Y*this.m_normals[l].Y);x>=this.m_miterLim?this.DoMiter(s,l,x):this.DoSquare(s,l);break}case n.JoinType.jtSquare:this.DoSquare(s,l);break;case n.JoinType.jtRound:this.DoRound(s,l);break}return l=s,l},n.ClipperOffset.prototype.DoSquare=function(s,l){var f=Math.tan(Math.atan2(this.m_sinA,this.m_normals[l].X*this.m_normals[s].X+this.m_normals[l].Y*this.m_normals[s].Y)/4);this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_delta*(this.m_normals[l].X-this.m_normals[l].Y*f)),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_delta*(this.m_normals[l].Y+this.m_normals[l].X*f)))),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_delta*(this.m_normals[s].X+this.m_normals[s].Y*f)),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_delta*(this.m_normals[s].Y-this.m_normals[s].X*f))))},n.ClipperOffset.prototype.DoMiter=function(s,l,f){var _=this.m_delta/f;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+(this.m_normals[l].X+this.m_normals[s].X)*_),n.ClipperOffset.Round(this.m_srcPoly[s].Y+(this.m_normals[l].Y+this.m_normals[s].Y)*_)))},n.ClipperOffset.prototype.DoRound=function(s,l){for(var f=Math.atan2(this.m_sinA,this.m_normals[l].X*this.m_normals[s].X+this.m_normals[l].Y*this.m_normals[s].Y),_=Math.max(n.Cast_Int32(n.ClipperOffset.Round(this.m_StepsPerRad*Math.abs(f))),1),x=this.m_normals[l].X,w=this.m_normals[l].Y,I,z=0;z<_;++z)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+x*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+w*this.m_delta))),I=x,x=x*this.m_cos-this.m_sin*w,w=I*this.m_sin+w*this.m_cos;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[s].X+this.m_normals[s].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[s].Y+this.m_normals[s].Y*this.m_delta)))},n.Error=function(s){try{throw new Error(s)}catch(l){alert(l.message)}},n.JS={},n.JS.AreaOfPolygon=function(s,l){return l||(l=1),n.Clipper.Area(s)/(l*l)},n.JS.AreaOfPolygons=function(s,l){l||(l=1);for(var f=0,_=0;_<s.length;_++)f+=n.Clipper.Area(s[_]);return f/(l*l)},n.JS.BoundsOfPath=function(s,l){return n.JS.BoundsOfPaths([s],l)},n.JS.BoundsOfPaths=function(s,l){l||(l=1);var f=n.Clipper.GetBounds(s);return f.left/=l,f.bottom/=l,f.right/=l,f.top/=l,f},n.JS.Clean=function(_,l){if(!(_ instanceof Array))return[];var f=_[0]instanceof Array,_=n.JS.Clone(_);if(typeof l!="number"||l===null)return n.Error("Delta is not a number in Clean()."),_;if(_.length===0||_.length===1&&_[0].length===0||l<0)return _;f||(_=[_]);for(var x=_.length,w,I,z,U,Q,oe,ie,ce=[],ye=0;ye<x;ye++)if(I=_[ye],w=I.length,w!==0){if(w<3){z=I,ce.push(z);continue}for(z=I,U=l*l,Q=I[0],oe=1,ie=1;ie<w;ie++)(I[ie].X-Q.X)*(I[ie].X-Q.X)+(I[ie].Y-Q.Y)*(I[ie].Y-Q.Y)<=U||(z[oe]=I[ie],Q=I[ie],oe++);Q=I[oe-1],(I[0].X-Q.X)*(I[0].X-Q.X)+(I[0].Y-Q.Y)*(I[0].Y-Q.Y)<=U&&oe--,oe<w&&z.splice(oe,w-oe),z.length&&ce.push(z)}return!f&&ce.length?ce=ce[0]:!f&&ce.length===0?ce=[]:f&&ce.length===0&&(ce=[[]]),ce},n.JS.Clone=function(s){if(!(s instanceof Array))return[];if(s.length===0)return[];if(s.length===1&&s[0].length===0)return[[]];var l=s[0]instanceof Array;l||(s=[s]);var f=s.length,_,x,w,I,z=new Array(f);for(x=0;x<f;x++){for(_=s[x].length,I=new Array(_),w=0;w<_;w++)I[w]={X:s[x][w].X,Y:s[x][w].Y};z[x]=I}return l||(z=z[0]),z},n.JS.Lighten=function(s,l){if(!(s instanceof Array))return[];if(typeof l!="number"||l===null)return n.Error("Tolerance is not a number in Lighten()."),n.JS.Clone(s);if(s.length===0||s.length===1&&s[0].length===0||l<0)return n.JS.Clone(s);var f=s[0]instanceof Array;f||(s=[s]);var _,x,w,I,z,U,Q,oe,ie,ce,ye,Ce,Ie,Ze,Mt,Jt,Un,hc=s.length,dc=l*l,Xn=[];for(_=0;_<hc;_++)if(w=s[_],U=w.length,U!==0){for(I=0;I<1e6;I++){for(z=[],U=w.length,w[U-1].X!==w[0].X||w[U-1].Y!==w[0].Y?(Ce=1,w.push({X:w[0].X,Y:w[0].Y}),U=w.length):Ce=0,ye=[],x=0;x<U-2;x++)Q=w[x],ie=w[x+1],oe=w[x+2],Jt=Q.X,Un=Q.Y,Ie=oe.X-Jt,Ze=oe.Y-Un,(Ie!==0||Ze!==0)&&(Mt=((ie.X-Jt)*Ie+(ie.Y-Un)*Ze)/(Ie*Ie+Ze*Ze),Mt>1?(Jt=oe.X,Un=oe.Y):Mt>0&&(Jt+=Ie*Mt,Un+=Ze*Mt)),Ie=ie.X-Jt,Ze=ie.Y-Un,ce=Ie*Ie+Ze*Ze,ce<=dc&&(ye[x+1]=1,x++);for(z.push({X:w[0].X,Y:w[0].Y}),x=1;x<U-1;x++)ye[x]||z.push({X:w[x].X,Y:w[x].Y});if(z.push({X:w[U-1].X,Y:w[U-1].Y}),Ce&&w.pop(),ye.length)w=z;else break}U=z.length,z[U-1].X===z[0].X&&z[U-1].Y===z[0].Y&&z.pop(),z.length>2&&Xn.push(z)}return f||(Xn=Xn[0]),typeof Xn>"u"&&(Xn=[]),Xn},n.JS.PerimeterOfPath=function(s,l,f){if(typeof s>"u")return 0;var _=Math.sqrt,x=0,w,I,z=0,U=0,Q=0,oe=0,ie=s.length;if(ie<2)return 0;for(l&&(s[ie]=s[0],ie++);--ie;)w=s[ie],z=w.X,U=w.Y,I=s[ie-1],Q=I.X,oe=I.Y,x+=_((z-Q)*(z-Q)+(U-oe)*(U-oe));return l&&s.pop(),x/f},n.JS.PerimeterOfPaths=function(s,l,f){f||(f=1);for(var _=0,x=0;x<s.length;x++)_+=n.JS.PerimeterOfPath(s[x],l,f);return _},n.JS.ScaleDownPath=function(s,l){var f,_;for(l||(l=1),f=s.length;f--;)_=s[f],_.X=_.X/l,_.Y=_.Y/l},n.JS.ScaleDownPaths=function(s,l){var f,_,x;for(l||(l=1),f=s.length;f--;)for(_=s[f].length;_--;)x=s[f][_],x.X=x.X/l,x.Y=x.Y/l},n.JS.ScaleUpPath=function(s,l){var f,_,x=Math.round;for(l||(l=1),f=s.length;f--;)_=s[f],_.X=x(_.X*l),_.Y=x(_.Y*l)},n.JS.ScaleUpPaths=function(s,l){var f,_,x,w=Math.round;for(l||(l=1),f=s.length;f--;)for(_=s[f].length;_--;)x=s[f][_],x.X=w(x.X*l),x.Y=w(x.Y*l)},n.ExPolygons=function(){return[]},n.ExPolygon=function(){this.outer=null,this.holes=null},n.JS.AddOuterPolyNodeToExPolygons=function(s,l){var f=new n.ExPolygon;f.outer=s.Contour();var _=s.Childs(),x=_.length;f.holes=new Array(x);var w,I,z,U,Q,oe;for(z=0;z<x;z++)for(w=_[z],f.holes[z]=w.Contour(),U=0,Q=w.Childs(),oe=Q.length;U<oe;U++)I=Q[U],n.JS.AddOuterPolyNodeToExPolygons(I,l);l.push(f)},n.JS.ExPolygonsToPaths=function(s){var l,f,_,x,w=new n.Paths;for(l=0,_=s.length;l<_;l++)for(w.push(s[l].outer),f=0,x=s[l].holes.length;f<x;f++)w.push(s[l].holes[f]);return w},n.JS.PolyTreeToExPolygons=function(s){var l=new n.ExPolygons,f,_,x,w;for(_=0,x=s.Childs(),w=x.length;_<w;_++)f=x[_],n.JS.AddOuterPolyNodeToExPolygons(f,l);return l}})()});var Zf=W(()=>{});var jt=W(()=>{Zf()});function qf(n){return n.frame?Object.fromEntries(["u","v","n"].map(e=>[e,new B(...n.frame[e])])):n.plane==="XZ"?{u:new B(1,0,0),v:new B(0,0,-1),n:new B(0,1,0)}:n.plane==="YZ"?{u:new B(0,0,-1),v:new B(0,1,0),n:new B(1,0,0)}:{u:new B(1,0,0),v:new B(0,1,0),n:new B(0,0,1)}}function _l(n){if(!n||["u","v","n"].some(r=>!Array.isArray(n[r])||n[r].length!==3||n[r].some(o=>!Number.isFinite(o))))throw Error("\u4F5C\u56F3\u5E73\u9762\u304C\u4E0D\u6B63\u3067\u3059");let{u:e,v:t,n:i}=qf({frame:n});if([e,t,i].some(r=>Math.abs(r.length()-1)>1e-5)||e.clone().cross(t).distanceTo(i)>1e-5)throw Error("\u4F5C\u56F3\u5E73\u9762\u306E\u8EF8\u304C\u4E0D\u6B63\u3067\u3059")}var XS,Zs=W(()=>{XS=Zh(c_(),1);Ge();jt()});function VS(n){if(!n||!qs(n.origin))throw Error("\u57FA\u6E96\u9762\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return _l(n),{origin:[...n.origin],...Object.fromEntries(["u","v","n"].map(e=>[e,[...n[e]]]))}}function HS(n){if(n.kind==="extrusion"&&["cut","join"].includes(n.operation)&&["circle","rect"].includes(n.profile)&&["XY","XZ","YZ","CUSTOM"].includes(n.plane)&&!n.region&&!n.barrier&&!n.untilSolid&&!n.faceBatch&&!n.throughAll&&!n.endPlane&&!n.gridExtentPlane&&!n.targetBodies?.length&&!n.targetAllBodies&&!n.cutAllBodies&&!n.machiningSuppressed){if(!qs([n.x,n.y,n.z])||!Number.isFinite(n.depth)||!n.target)throw Error("\u62BC\u3057\u51FA\u3057\u306E\u4F4D\u7F6E\u30FB\u8DDD\u96E2\u30FB\u5BFE\u8C61\u304C\u4E0D\u6B63\u3067\u3059\u3002");n.frame&&_l(n.frame);let t=structuredClone(n);for(let i of["cadResult","dimensionLinks","sourceSketchIds","sketchConstraints","bodyNames","bodyColors","bodyAppearance","bodyFaceColors"])delete t[i];return{kind:"extrusion",feature:t}}let e=n.kind==="cadop"&&n.spec;if(e&&["fillet","chamfer","shell"].includes(e.type)&&!e.face&&!e.targets?.length&&!e.partialMode&&!e.suppressed&&!n.machiningSuppressed){let t=structuredClone(e);if(t.edges?.some(i=>i.bodyId&&i.bodyId!==t.target)||t.faces?.some(i=>i.bodyId&&i.bodyId!==t.target))throw Error("\u8907\u6570\u90E8\u54C1\u306B\u307E\u305F\u304C\u308B\u5DE5\u7A0B\u306F\u767B\u9332\u3067\u304D\u307E\u305B\u3093\u3002");for(let i of[...t.edges||[],...t.faces||[]]){if(!qs(i.point))throw Error("\u52A0\u5DE5\u53C2\u7167\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(i.normal&&!qs(i.normal))throw Error("\u52A0\u5DE5\u53C2\u7167\u306E\u5411\u304D\u304C\u4E0D\u6B63\u3067\u3059\u3002")}return{kind:"cadop",spec:t}}throw Error("\u3053\u306E\u5DE5\u7A0B\u306F\u624B\u9806\u767B\u9332\u306E\u5BFE\u8C61\u5916\u3067\u3059\u3002\u56FA\u5B9A\u8DDD\u96E2\u306E\u5186\u30FB\u9577\u65B9\u5F62\u306E\u5207\u308A\u53D6\u308A\u30FB\u7D50\u5408\uFF08\u7A74\u30FB\u5EA7\u3050\u308A\u3092\u542B\u3080\uFF09\u3001\u8FBA\u6307\u5B9A\u307E\u305F\u306F\u5168\u8FBA\u306E\u9762\u53D6\u308A\u30FB\u30D5\u30A3\u30EC\u30C3\u30C8\u3001\u30B7\u30A7\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}function u_(n){if(!n||typeof n.id!="string"||!n.id||n.id.length>100||typeof n.name!="string"||!n.name.trim()||n.name.length>60||!qs(n.origin)||!Array.isArray(n.steps)||!n.steps.length||n.steps.length>12)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.steps.map(t=>HS(t.kind==="extrusion"?t.feature:{kind:"cadop",spec:t.spec}));if(JSON.stringify(e).length>1e5)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u30C7\u30FC\u30BF\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002");return{id:n.id,name:n.name.trim(),origin:[...n.origin],...n.frame?{frame:VS(n.frame)}:{},steps:e}}var qs,f_=W(()=>{Zs();qs=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&Math.abs(e)<=1e6)});function WS(n={}){if(n??={},typeof n!="object"||Array.isArray(n))throw Error("\u8A2D\u8A08\u8A2D\u5B9A\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.recipes??[];if(!Array.isArray(e)||e.length>30)throw Error("\u52A0\u5DE5\u624B\u9806\u306F30\u4EF6\u307E\u3067\u3067\u3059\u3002");let t={version:1,dimensionRules:a_(n.dimensionRules??{}),recipes:e.map(u_)};if(new Set(t.recipes.map(i=>i.id)).size!==e.length)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u8B58\u5225\u5B50\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059\u3002");return t}var iO,h_=W(()=>{l_();f_();iO=WS()});var jf=W(()=>{});var d_=W(()=>{jt()});var p_=W(()=>{jt()});var m_=W(()=>{});var Jf=W(()=>{jt()});var $f=W(()=>{jt();Zs()});var Kf=W(()=>{m_();jt();Zf();Jf();$f()});var __=W(()=>{Kf();$f();Jf()});var g_=W(()=>{jt();__()});var y_=W(()=>{jt();d_();p_();g_()});var ui=rt(Wi=>{var Qf,JS=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];Wi.getSymbolSize=function(e){if(!e)throw new Error('"version" cannot be null or undefined');if(e<1||e>40)throw new Error('"version" should be in range from 1 to 40');return e*4+17};Wi.getSymbolTotalCodewords=function(e){return JS[e]};Wi.getBCHDigit=function(n){let e=0;for(;n!==0;)e++,n>>>=1;return e};Wi.setToSJISFunction=function(e){if(typeof e!="function")throw new Error('"toSJISFunc" is not a valid function.');Qf=e};Wi.isKanjiModeEnabled=function(){return typeof Qf<"u"};Wi.toSJIS=function(e){return Qf(e)}});var gl=rt(nn=>{nn.L={bit:1};nn.M={bit:0};nn.Q={bit:3};nn.H={bit:2};function $S(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"l":case"low":return nn.L;case"m":case"medium":return nn.M;case"q":case"quartile":return nn.Q;case"h":case"high":return nn.H;default:throw new Error("Unknown EC Level: "+n)}}nn.isValid=function(e){return e&&typeof e.bit<"u"&&e.bit>=0&&e.bit<4};nn.from=function(e,t){if(nn.isValid(e))return e;try{return $S(e)}catch{return t}}});var M_=rt((HO,v_)=>{function x_(){this.buffer=[],this.length=0}x_.prototype={get:function(n){let e=Math.floor(n/8);return(this.buffer[e]>>>7-n%8&1)===1},put:function(n,e){for(let t=0;t<e;t++)this.putBit((n>>>e-t-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(n){let e=Math.floor(this.length/8);this.buffer.length<=e&&this.buffer.push(0),n&&(this.buffer[e]|=128>>>this.length%8),this.length++}};v_.exports=x_});var S_=rt((WO,b_)=>{function js(n){if(!n||n<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=n,this.data=new Uint8Array(n*n),this.reservedBit=new Uint8Array(n*n)}js.prototype.set=function(n,e,t,i){let r=n*this.size+e;this.data[r]=t,i&&(this.reservedBit[r]=!0)};js.prototype.get=function(n,e){return this.data[n*this.size+e]};js.prototype.xor=function(n,e,t){this.data[n*this.size+e]^=t};js.prototype.isReserved=function(n,e){return this.reservedBit[n*this.size+e]};b_.exports=js});var w_=rt(yl=>{var KS=ui().getSymbolSize;yl.getRowColCoords=function(e){if(e===1)return[];let t=Math.floor(e/7)+2,i=KS(e),r=i===145?26:Math.ceil((i-13)/(2*t-2))*2,o=[i-7];for(let a=1;a<t-1;a++)o[a]=o[a-1]-r;return o.push(6),o.reverse()};yl.getPositions=function(e){let t=[],i=yl.getRowColCoords(e),r=i.length;for(let o=0;o<r;o++)for(let a=0;a<r;a++)o===0&&a===0||o===0&&a===r-1||o===r-1&&a===0||t.push([i[o],i[a]]);return t}});var T_=rt(A_=>{var QS=ui().getSymbolSize,E_=7;A_.getPositions=function(e){let t=QS(e);return[[0,0],[t-E_,0],[0,t-E_]]}});var P_=rt(Qe=>{Qe.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var Yi={N1:3,N2:3,N3:40,N4:10};Qe.isValid=function(e){return e!=null&&e!==""&&!isNaN(e)&&e>=0&&e<=7};Qe.from=function(e){return Qe.isValid(e)?parseInt(e,10):void 0};Qe.getPenaltyN1=function(e){let t=e.size,i=0,r=0,o=0,a=null,c=null;for(let u=0;u<t;u++){r=o=0,a=c=null;for(let h=0;h<t;h++){let d=e.get(u,h);d===a?r++:(r>=5&&(i+=Yi.N1+(r-5)),a=d,r=1),d=e.get(h,u),d===c?o++:(o>=5&&(i+=Yi.N1+(o-5)),c=d,o=1)}r>=5&&(i+=Yi.N1+(r-5)),o>=5&&(i+=Yi.N1+(o-5))}return i};Qe.getPenaltyN2=function(e){let t=e.size,i=0;for(let r=0;r<t-1;r++)for(let o=0;o<t-1;o++){let a=e.get(r,o)+e.get(r,o+1)+e.get(r+1,o)+e.get(r+1,o+1);(a===4||a===0)&&i++}return i*Yi.N2};Qe.getPenaltyN3=function(e){let t=e.size,i=0,r=0,o=0;for(let a=0;a<t;a++){r=o=0;for(let c=0;c<t;c++)r=r<<1&2047|e.get(a,c),c>=10&&(r===1488||r===93)&&i++,o=o<<1&2047|e.get(c,a),c>=10&&(o===1488||o===93)&&i++}return i*Yi.N3};Qe.getPenaltyN4=function(e){let t=0,i=e.data.length;for(let o=0;o<i;o++)t+=e.data[o];return Math.abs(Math.ceil(t*100/i/5)-10)*Yi.N4};function ew(n,e,t){switch(n){case Qe.Patterns.PATTERN000:return(e+t)%2===0;case Qe.Patterns.PATTERN001:return e%2===0;case Qe.Patterns.PATTERN010:return t%3===0;case Qe.Patterns.PATTERN011:return(e+t)%3===0;case Qe.Patterns.PATTERN100:return(Math.floor(e/2)+Math.floor(t/3))%2===0;case Qe.Patterns.PATTERN101:return e*t%2+e*t%3===0;case Qe.Patterns.PATTERN110:return(e*t%2+e*t%3)%2===0;case Qe.Patterns.PATTERN111:return(e*t%3+(e+t)%2)%2===0;default:throw new Error("bad maskPattern:"+n)}}Qe.applyMask=function(e,t){let i=t.size;for(let r=0;r<i;r++)for(let o=0;o<i;o++)t.isReserved(o,r)||t.xor(o,r,ew(e,o,r))};Qe.getBestMask=function(e,t){let i=Object.keys(Qe.Patterns).length,r=0,o=1/0;for(let a=0;a<i;a++){t(a),Qe.applyMask(a,e);let c=Qe.getPenaltyN1(e)+Qe.getPenaltyN2(e)+Qe.getPenaltyN3(e)+Qe.getPenaltyN4(e);Qe.applyMask(a,e),c<o&&(o=c,r=a)}return r}});var th=rt(eh=>{var fi=gl(),xl=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],vl=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];eh.getBlocksCount=function(e,t){switch(t){case fi.L:return xl[(e-1)*4+0];case fi.M:return xl[(e-1)*4+1];case fi.Q:return xl[(e-1)*4+2];case fi.H:return xl[(e-1)*4+3];default:return}};eh.getTotalCodewordsCount=function(e,t){switch(t){case fi.L:return vl[(e-1)*4+0];case fi.M:return vl[(e-1)*4+1];case fi.Q:return vl[(e-1)*4+2];case fi.H:return vl[(e-1)*4+3];default:return}}});var C_=rt(bl=>{var Js=new Uint8Array(512),Ml=new Uint8Array(256);(function(){let e=1;for(let t=0;t<255;t++)Js[t]=e,Ml[e]=t,e<<=1,e&256&&(e^=285);for(let t=255;t<512;t++)Js[t]=Js[t-255]})();bl.log=function(e){if(e<1)throw new Error("log("+e+")");return Ml[e]};bl.exp=function(e){return Js[e]};bl.mul=function(e,t){return e===0||t===0?0:Js[Ml[e]+Ml[t]]}});var I_=rt($s=>{var nh=C_();$s.mul=function(e,t){let i=new Uint8Array(e.length+t.length-1);for(let r=0;r<e.length;r++)for(let o=0;o<t.length;o++)i[r+o]^=nh.mul(e[r],t[o]);return i};$s.mod=function(e,t){let i=new Uint8Array(e);for(;i.length-t.length>=0;){let r=i[0];for(let a=0;a<t.length;a++)i[a]^=nh.mul(t[a],r);let o=0;for(;o<i.length&&i[o]===0;)o++;i=i.slice(o)}return i};$s.generateECPolynomial=function(e){let t=new Uint8Array([1]);for(let i=0;i<e;i++)t=$s.mul(t,new Uint8Array([1,nh.exp(i)]));return t}});var L_=rt((KO,R_)=>{var F_=I_();function ih(n){this.genPoly=void 0,this.degree=n,this.degree&&this.initialize(this.degree)}ih.prototype.initialize=function(e){this.degree=e,this.genPoly=F_.generateECPolynomial(this.degree)};ih.prototype.encode=function(e){if(!this.genPoly)throw new Error("Encoder not initialized");let t=new Uint8Array(e.length+this.degree);t.set(e);let i=F_.mod(t,this.genPoly),r=this.degree-i.length;if(r>0){let o=new Uint8Array(this.degree);return o.set(i,r),o}return i};R_.exports=ih});var rh=rt(N_=>{N_.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}});var sh=rt(Dn=>{var D_="[0-9]+",tw="[A-Z $%*+\\-./:]+",Ks="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";Ks=Ks.replace(/u/g,"\\u");var nw="(?:(?![A-Z0-9 $%*+\\-./:]|"+Ks+`)(?:.|[\r
]))+`;Dn.KANJI=new RegExp(Ks,"g");Dn.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");Dn.BYTE=new RegExp(nw,"g");Dn.NUMERIC=new RegExp(D_,"g");Dn.ALPHANUMERIC=new RegExp(tw,"g");var iw=new RegExp("^"+Ks+"$"),rw=new RegExp("^"+D_+"$"),sw=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");Dn.testKanji=function(e){return iw.test(e)};Dn.testNumeric=function(e){return rw.test(e)};Dn.testAlphanumeric=function(e){return sw.test(e)}});var hi=rt(pt=>{var ow=rh(),oh=sh();pt.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};pt.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};pt.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};pt.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};pt.MIXED={bit:-1};pt.getCharCountIndicator=function(e,t){if(!e.ccBits)throw new Error("Invalid mode: "+e);if(!ow.isValid(t))throw new Error("Invalid version: "+t);return t>=1&&t<10?e.ccBits[0]:t<27?e.ccBits[1]:e.ccBits[2]};pt.getBestModeForData=function(e){return oh.testNumeric(e)?pt.NUMERIC:oh.testAlphanumeric(e)?pt.ALPHANUMERIC:oh.testKanji(e)?pt.KANJI:pt.BYTE};pt.toString=function(e){if(e&&e.id)return e.id;throw new Error("Invalid mode")};pt.isValid=function(e){return e&&e.bit&&e.ccBits};function aw(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"numeric":return pt.NUMERIC;case"alphanumeric":return pt.ALPHANUMERIC;case"kanji":return pt.KANJI;case"byte":return pt.BYTE;default:throw new Error("Unknown mode: "+n)}}pt.from=function(e,t){if(pt.isValid(e))return e;try{return aw(e)}catch{return t}}});var z_=rt(Zi=>{var Sl=ui(),lw=th(),B_=gl(),di=hi(),ah=rh(),G_=7973,O_=Sl.getBCHDigit(G_);function cw(n,e,t){for(let i=1;i<=40;i++)if(e<=Zi.getCapacity(i,t,n))return i}function k_(n,e){return di.getCharCountIndicator(n,e)+4}function uw(n,e){let t=0;return n.forEach(function(i){let r=k_(i.mode,e);t+=r+i.getBitsLength()}),t}function fw(n,e){for(let t=1;t<=40;t++)if(uw(n,t)<=Zi.getCapacity(t,e,di.MIXED))return t}Zi.from=function(e,t){return ah.isValid(e)?parseInt(e,10):t};Zi.getCapacity=function(e,t,i){if(!ah.isValid(e))throw new Error("Invalid QR Code version");typeof i>"u"&&(i=di.BYTE);let r=Sl.getSymbolTotalCodewords(e),o=lw.getTotalCodewordsCount(e,t),a=(r-o)*8;if(i===di.MIXED)return a;let c=a-k_(i,e);switch(i){case di.NUMERIC:return Math.floor(c/10*3);case di.ALPHANUMERIC:return Math.floor(c/11*2);case di.KANJI:return Math.floor(c/13);case di.BYTE:default:return Math.floor(c/8)}};Zi.getBestVersionForData=function(e,t){let i,r=B_.from(t,B_.M);if(Array.isArray(e)){if(e.length>1)return fw(e,r);if(e.length===0)return 1;i=e[0]}else i=e;return cw(i.mode,i.getLength(),r)};Zi.getEncodedBits=function(e){if(!ah.isValid(e)||e<7)throw new Error("Invalid QR Code version");let t=e<<12;for(;Sl.getBCHDigit(t)-O_>=0;)t^=G_<<Sl.getBCHDigit(t)-O_;return e<<12|t}});var H_=rt(V_=>{var lh=ui(),X_=1335,hw=21522,U_=lh.getBCHDigit(X_);V_.getEncodedBits=function(e,t){let i=e.bit<<3|t,r=i<<10;for(;lh.getBCHDigit(r)-U_>=0;)r^=X_<<lh.getBCHDigit(r)-U_;return(i<<10|r)^hw}});var Y_=rt((r5,W_)=>{var dw=hi();function $r(n){this.mode=dw.NUMERIC,this.data=n.toString()}$r.getBitsLength=function(e){return 10*Math.floor(e/3)+(e%3?e%3*3+1:0)};$r.prototype.getLength=function(){return this.data.length};$r.prototype.getBitsLength=function(){return $r.getBitsLength(this.data.length)};$r.prototype.write=function(e){let t,i,r;for(t=0;t+3<=this.data.length;t+=3)i=this.data.substr(t,3),r=parseInt(i,10),e.put(r,10);let o=this.data.length-t;o>0&&(i=this.data.substr(t),r=parseInt(i,10),e.put(r,o*3+1))};W_.exports=$r});var q_=rt((s5,Z_)=>{var pw=hi(),ch=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function Kr(n){this.mode=pw.ALPHANUMERIC,this.data=n}Kr.getBitsLength=function(e){return 11*Math.floor(e/2)+6*(e%2)};Kr.prototype.getLength=function(){return this.data.length};Kr.prototype.getBitsLength=function(){return Kr.getBitsLength(this.data.length)};Kr.prototype.write=function(e){let t;for(t=0;t+2<=this.data.length;t+=2){let i=ch.indexOf(this.data[t])*45;i+=ch.indexOf(this.data[t+1]),e.put(i,11)}this.data.length%2&&e.put(ch.indexOf(this.data[t]),6)};Z_.exports=Kr});var J_=rt((o5,j_)=>{var mw=hi();function Qr(n){this.mode=mw.BYTE,typeof n=="string"?this.data=new TextEncoder().encode(n):this.data=new Uint8Array(n)}Qr.getBitsLength=function(e){return e*8};Qr.prototype.getLength=function(){return this.data.length};Qr.prototype.getBitsLength=function(){return Qr.getBitsLength(this.data.length)};Qr.prototype.write=function(n){for(let e=0,t=this.data.length;e<t;e++)n.put(this.data[e],8)};j_.exports=Qr});var K_=rt((a5,$_)=>{var _w=hi(),gw=ui();function es(n){this.mode=_w.KANJI,this.data=n}es.getBitsLength=function(e){return e*13};es.prototype.getLength=function(){return this.data.length};es.prototype.getBitsLength=function(){return es.getBitsLength(this.data.length)};es.prototype.write=function(n){let e;for(e=0;e<this.data.length;e++){let t=gw.toSJIS(this.data[e]);if(t>=33088&&t<=40956)t-=33088;else if(t>=57408&&t<=60351)t-=49472;else throw new Error("Invalid SJIS character: "+this.data[e]+`
Make sure your charset is UTF-8`);t=(t>>>8&255)*192+(t&255),n.put(t,13)}};$_.exports=es});var Q_=rt((l5,uh)=>{"use strict";var Qs={single_source_shortest_paths:function(n,e,t){var i={},r={};r[e]=0;var o=Qs.PriorityQueue.make();o.push(e,0);for(var a,c,u,h,d,p,m,g,y;!o.empty();){a=o.pop(),c=a.value,h=a.cost,d=n[c]||{};for(u in d)d.hasOwnProperty(u)&&(p=d[u],m=h+p,g=r[u],y=typeof r[u]>"u",(y||g>m)&&(r[u]=m,o.push(u,m),i[u]=c))}if(typeof t<"u"&&typeof r[t]>"u"){var M=["Could not find a path from ",e," to ",t,"."].join("");throw new Error(M)}return i},extract_shortest_path_from_predecessor_list:function(n,e){for(var t=[],i=e,r;i;)t.push(i),r=n[i],i=n[i];return t.reverse(),t},find_path:function(n,e,t){var i=Qs.single_source_shortest_paths(n,e,t);return Qs.extract_shortest_path_from_predecessor_list(i,t)},PriorityQueue:{make:function(n){var e=Qs.PriorityQueue,t={},i;n=n||{};for(i in e)e.hasOwnProperty(i)&&(t[i]=e[i]);return t.queue=[],t.sorter=n.sorter||e.default_sorter,t},default_sorter:function(n,e){return n.cost-e.cost},push:function(n,e){var t={value:n,cost:e};this.queue.push(t),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof uh<"u"&&(uh.exports=Qs)});var ag=rt(ts=>{var Ye=hi(),ng=Y_(),ig=q_(),rg=J_(),sg=K_(),eo=sh(),wl=ui(),yw=Q_();function eg(n){return unescape(encodeURIComponent(n)).length}function to(n,e,t){let i=[],r;for(;(r=n.exec(t))!==null;)i.push({data:r[0],index:r.index,mode:e,length:r[0].length});return i}function og(n){let e=to(eo.NUMERIC,Ye.NUMERIC,n),t=to(eo.ALPHANUMERIC,Ye.ALPHANUMERIC,n),i,r;return wl.isKanjiModeEnabled()?(i=to(eo.BYTE,Ye.BYTE,n),r=to(eo.KANJI,Ye.KANJI,n)):(i=to(eo.BYTE_KANJI,Ye.BYTE,n),r=[]),e.concat(t,i,r).sort(function(a,c){return a.index-c.index}).map(function(a){return{data:a.data,mode:a.mode,length:a.length}})}function fh(n,e){switch(e){case Ye.NUMERIC:return ng.getBitsLength(n);case Ye.ALPHANUMERIC:return ig.getBitsLength(n);case Ye.KANJI:return sg.getBitsLength(n);case Ye.BYTE:return rg.getBitsLength(n)}}function xw(n){return n.reduce(function(e,t){let i=e.length-1>=0?e[e.length-1]:null;return i&&i.mode===t.mode?(e[e.length-1].data+=t.data,e):(e.push(t),e)},[])}function vw(n){let e=[];for(let t=0;t<n.length;t++){let i=n[t];switch(i.mode){case Ye.NUMERIC:e.push([i,{data:i.data,mode:Ye.ALPHANUMERIC,length:i.length},{data:i.data,mode:Ye.BYTE,length:i.length}]);break;case Ye.ALPHANUMERIC:e.push([i,{data:i.data,mode:Ye.BYTE,length:i.length}]);break;case Ye.KANJI:e.push([i,{data:i.data,mode:Ye.BYTE,length:eg(i.data)}]);break;case Ye.BYTE:e.push([{data:i.data,mode:Ye.BYTE,length:eg(i.data)}])}}return e}function Mw(n,e){let t={},i={start:{}},r=["start"];for(let o=0;o<n.length;o++){let a=n[o],c=[];for(let u=0;u<a.length;u++){let h=a[u],d=""+o+u;c.push(d),t[d]={node:h,lastCount:0},i[d]={};for(let p=0;p<r.length;p++){let m=r[p];t[m]&&t[m].node.mode===h.mode?(i[m][d]=fh(t[m].lastCount+h.length,h.mode)-fh(t[m].lastCount,h.mode),t[m].lastCount+=h.length):(t[m]&&(t[m].lastCount=h.length),i[m][d]=fh(h.length,h.mode)+4+Ye.getCharCountIndicator(h.mode,e))}}r=c}for(let o=0;o<r.length;o++)i[r[o]].end=0;return{map:i,table:t}}function tg(n,e){let t,i=Ye.getBestModeForData(n);if(t=Ye.from(e,i),t!==Ye.BYTE&&t.bit<i.bit)throw new Error('"'+n+'" cannot be encoded with mode '+Ye.toString(t)+`.
 Suggested mode is: `+Ye.toString(i));switch(t===Ye.KANJI&&!wl.isKanjiModeEnabled()&&(t=Ye.BYTE),t){case Ye.NUMERIC:return new ng(n);case Ye.ALPHANUMERIC:return new ig(n);case Ye.KANJI:return new sg(n);case Ye.BYTE:return new rg(n)}}ts.fromArray=function(e){return e.reduce(function(t,i){return typeof i=="string"?t.push(tg(i,null)):i.data&&t.push(tg(i.data,i.mode)),t},[])};ts.fromString=function(e,t){let i=og(e,wl.isKanjiModeEnabled()),r=vw(i),o=Mw(r,t),a=yw.find_path(o.map,"start","end"),c=[];for(let u=1;u<a.length-1;u++)c.push(o.table[a[u]].node);return ts.fromArray(xw(c))};ts.rawSplit=function(e){return ts.fromArray(og(e,wl.isKanjiModeEnabled()))}});var cg=rt(lg=>{var Al=ui(),hh=gl(),bw=M_(),Sw=S_(),ww=w_(),Ew=T_(),mh=P_(),_h=th(),Aw=L_(),El=z_(),Tw=H_(),Pw=hi(),dh=ag();function Cw(n,e){let t=n.size,i=Ew.getPositions(e);for(let r=0;r<i.length;r++){let o=i[r][0],a=i[r][1];for(let c=-1;c<=7;c++)if(!(o+c<=-1||t<=o+c))for(let u=-1;u<=7;u++)a+u<=-1||t<=a+u||(c>=0&&c<=6&&(u===0||u===6)||u>=0&&u<=6&&(c===0||c===6)||c>=2&&c<=4&&u>=2&&u<=4?n.set(o+c,a+u,!0,!0):n.set(o+c,a+u,!1,!0))}}function Iw(n){let e=n.size;for(let t=8;t<e-8;t++){let i=t%2===0;n.set(t,6,i,!0),n.set(6,t,i,!0)}}function Fw(n,e){let t=ww.getPositions(e);for(let i=0;i<t.length;i++){let r=t[i][0],o=t[i][1];for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)a===-2||a===2||c===-2||c===2||a===0&&c===0?n.set(r+a,o+c,!0,!0):n.set(r+a,o+c,!1,!0)}}function Rw(n,e){let t=n.size,i=El.getEncodedBits(e),r,o,a;for(let c=0;c<18;c++)r=Math.floor(c/3),o=c%3+t-8-3,a=(i>>c&1)===1,n.set(r,o,a,!0),n.set(o,r,a,!0)}function ph(n,e,t){let i=n.size,r=Tw.getEncodedBits(e,t),o,a;for(o=0;o<15;o++)a=(r>>o&1)===1,o<6?n.set(o,8,a,!0):o<8?n.set(o+1,8,a,!0):n.set(i-15+o,8,a,!0),o<8?n.set(8,i-o-1,a,!0):o<9?n.set(8,15-o-1+1,a,!0):n.set(8,15-o-1,a,!0);n.set(i-8,8,1,!0)}function Lw(n,e){let t=n.size,i=-1,r=t-1,o=7,a=0;for(let c=t-1;c>0;c-=2)for(c===6&&c--;;){for(let u=0;u<2;u++)if(!n.isReserved(r,c-u)){let h=!1;a<e.length&&(h=(e[a]>>>o&1)===1),n.set(r,c-u,h),o--,o===-1&&(a++,o=7)}if(r+=i,r<0||t<=r){r-=i,i=-i;break}}}function Nw(n,e,t){let i=new bw;t.forEach(function(u){i.put(u.mode.bit,4),i.put(u.getLength(),Pw.getCharCountIndicator(u.mode,n)),u.write(i)});let r=Al.getSymbolTotalCodewords(n),o=_h.getTotalCodewordsCount(n,e),a=(r-o)*8;for(i.getLengthInBits()+4<=a&&i.put(0,4);i.getLengthInBits()%8!==0;)i.putBit(0);let c=(a-i.getLengthInBits())/8;for(let u=0;u<c;u++)i.put(u%2?17:236,8);return Dw(i,n,e)}function Dw(n,e,t){let i=Al.getSymbolTotalCodewords(e),r=_h.getTotalCodewordsCount(e,t),o=i-r,a=_h.getBlocksCount(e,t),c=i%a,u=a-c,h=Math.floor(i/a),d=Math.floor(o/a),p=d+1,m=h-d,g=new Aw(m),y=0,M=new Array(a),S=new Array(a),T=0,E=new Uint8Array(n.buffer);for(let N=0;N<a;N++){let D=N<u?d:p;M[N]=E.slice(y,y+D),S[N]=g.encode(M[N]),y+=D,T=Math.max(T,D)}let A=new Uint8Array(i),P=0,C,F;for(C=0;C<T;C++)for(F=0;F<a;F++)C<M[F].length&&(A[P++]=M[F][C]);for(C=0;C<m;C++)for(F=0;F<a;F++)A[P++]=S[F][C];return A}function Bw(n,e,t,i){let r;if(Array.isArray(n))r=dh.fromArray(n);else if(typeof n=="string"){let h=e;if(!h){let d=dh.rawSplit(n);h=El.getBestVersionForData(d,t)}r=dh.fromString(n,h||40)}else throw new Error("Invalid data");let o=El.getBestVersionForData(r,t);if(!o)throw new Error("The amount of data is too big to be stored in a QR Code");if(!e)e=o;else if(e<o)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+o+`.
`);let a=Nw(e,t,r),c=Al.getSymbolSize(e),u=new Sw(c);return Cw(u,e),Iw(u),Fw(u,e),ph(u,t,0),e>=7&&Rw(u,e),Lw(u,a),isNaN(i)&&(i=mh.getBestMask(u,ph.bind(null,u,t))),mh.applyMask(i,u),ph(u,t,i),{modules:u,version:e,errorCorrectionLevel:t,maskPattern:i,segments:r}}lg.create=function(e,t){if(typeof e>"u"||e==="")throw new Error("No input text");let i=hh.M,r,o;return typeof t<"u"&&(i=hh.from(t.errorCorrectionLevel,hh.M),r=El.from(t.version),o=mh.from(t.maskPattern),t.toSJISFunc&&Al.setToSJISFunction(t.toSJISFunc)),Bw(e,r,i,o)}});var Ow,ug=W(()=>{Ow=Zh(cg(),1);Zs()});var gh=W(()=>{jt();ug();hl()});var fg=W(()=>{});var yh=W(()=>{jt();fg();gh()});var hg=W(()=>{});var Tl=W(()=>{jt();gh();yh();Zs();zi();hg()});function dg(n){if(n!=null){if(!["face","edge"].includes(n.kind)||!Pl(n.relative)||!Pl(n.point)||!Array.isArray(n.frame)||n.frame.length!==16||!n.frame.every(Number.isFinite))throw Error("\u30E1\u30E2\u306E\u9762\u30FB\u8FBA\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.kind==="face"&&(!n.face?.ranges?.length||n.face.ranges.length>1e4||n.face.ranges.some(e=>!Number.isInteger(e.start)||!Number.isInteger(e.count)||e.start<0||e.start%3||e.count<=0||e.count%3)||typeof n.face.fingerprint!="string"))throw Error("\u30E1\u30E2\u306E\u9762\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.kind==="edge"&&(!Pl(n.start)||!Pl(n.end)||!Number.isFinite(n.fraction)||n.fraction<0||n.fraction>1))throw Error("\u30E1\u30E2\u306E\u8FBA\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(JSON.stringify(n).length>3e5)throw Error("\u30E1\u30E2\u306E\u53C2\u7167\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002");return structuredClone(n)}}var Pl,pg=W(()=>{jf();y_();Tl();Kf();Pl=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&Math.abs(e)<=1e9)});function Ww(n={}){if(n??={},typeof n!="object"||Array.isArray(n))throw Error("\u5BF8\u6CD5\u30BB\u30C3\u30C8\u30FB\u30E1\u30E2\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.dimensionSets||[],t=n.notes||[];if(!Array.isArray(e)||e.length>40||!Array.isArray(t)||t.length>100)throw Error("\u5BF8\u6CD5\u30BB\u30C3\u30C8\u306F40\u4EF6\u3001\u4FEE\u6B63\u30E1\u30E2\u306F100\u4EF6\u307E\u3067\u3067\u3059\u3002");let i={version:1,dimensionSets:e.map(r=>({id:no(r.id,100,"\u8B58\u5225\u5B50"),name:no(r.name,60,"\u30BB\u30C3\u30C8\u540D"),values:pl(r.values)})),notes:t.map(r=>{if(!Hw(r.anchor))throw Error("\u30E1\u30E2\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return{id:no(r.id,100,"\u8B58\u5225\u5B50"),bodyId:no(r.bodyId,160,"\u90E8\u54C1"),text:no(r.text,500,"\u30E1\u30E2"),anchor:[...r.anchor],...r.attachment?{attachment:dg(r.attachment)}:{},done:r.done===!0,includeAI:r.includeAI!==!1}})};for(let r of[i.dimensionSets,i.notes])if(new Set(r.map(o=>o.id)).size!==r.length)throw Error("\u8B58\u5225\u5B50\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059\u3002");return i}var no,Hw,Y5,mg=W(()=>{pg();Yf();no=(n,e,t)=>{if(typeof n!="string"||!n.trim()||n.length>e)throw Error(t+"\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return n.trim()},Hw=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&e>=0&&e<=1);Y5=Ww()});var Cl=W(()=>{});var gg=W(()=>{Cl()});function vg(n={},e=[]){let t=new Set,i=new Set,r=[];for(let o of(Array.isArray(n?.folders)?n.folders:[]).slice(0,100)){if(!o||typeof o.id!="string"||!yg(o.id)||i.has(o.id)||typeof o.name!="string"||!o.name.trim()||o.name.length>60)continue;i.add(o.id);let a=xh(o.entries,xg).filter(c=>t.has(c)?!1:(t.add(c),!0));r.push({id:o.id,name:o.name.trim(),entries:a})}return{version:1,excludedExportBodies:xh(n?.excludedExportBodies??e,yg),locked:xh(n?.locked,xg),folders:r}}var xh,yg,xg,Mg=W(()=>{xh=(n,e,t=15e3)=>[...new Set(Array.isArray(n)?n.filter(i=>typeof i=="string"&&e(i)):[])].slice(0,t),yg=n=>n.length>0&&n.length<=160,xg=n=>/^(body|sketch):.{1,160}$/u.test(n)});var Q5,bg=W(()=>{Mg();Q5={version:1,views:[],hiddenBodies:[],parts:vg(),requirements:{bodyCount:null,minSize:[null,null,null],maxSize:[null,null,null],preserveExisting:!1,autoRepair:!0,maxRepairs:2}}});var Sg=W(()=>{});var wg=W(()=>{ns()});var vh,sG,Ag=W(()=>{vh={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]},sG={XY:vh.Z,XZ:vh.Y,YZ:vh.X}});var Mh=W(()=>{});var Tg=W(()=>{Mh()});var bh=W(()=>{Ag();Tg()});var Pg=W(()=>{bh()});var Cg=W(()=>{Pg()});var io=W(()=>{Vi()});var Il=W(()=>{});var Sh=W(()=>{io();Vi()});var ro=W(()=>{Il();Vi();io()});var Ng=W(()=>{Sh();Ka();Vi();io();Il()});var wh=W(()=>{Vi();io();Il();Sh();Ka();ro();Ng()});var Bg=W(()=>{wh();ro()});var Og=W(()=>{ro()});var Gg=W(()=>{});var kg=W(()=>{Gg()});var zg=W(()=>{kg()});var Ug=W(()=>{zg()});var Xg=W(()=>{ro()});var Vg=W(()=>{Bg();Og();Ug();Xg();wh()});function pi(n){let e={...Eh(),...n};for(let[t,i,r]of[["nozzleDiameter",.1,3],["layerHeight",.02,2],["minWall",.1,20],["clearance",0,5]])if(e[t]==null&&(e[t]=t==="layerHeight"?Math.min(.24,e.nozzleDiameter):Eh()[t]),!Number.isFinite(e[t])||e[t]<i||e[t]>r)throw Error("\u5370\u5237\u6761\u4EF6\u306E\u6570\u5024\u304C\u7BC4\u56F2\u5916\u3067\u3059\uFF1A"+t);if(e.layerHeight>e.nozzleDiameter||!Array.isArray(e.bed)||e.bed.length!==3||e.bed.some(t=>!Number.isFinite(t)||t<20||t>2e3)||typeof e.printer!="string"||e.printer.length>80||typeof e.material!="string"||!e.material.trim()||e.material.length>40)throw Error("\u5370\u5237\u6761\u4EF6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return{version:1,printer:e.printer,material:e.material,nozzleDiameter:e.nozzleDiameter,layerHeight:e.layerHeight,minWall:e.minWall,clearance:e.clearance,bed:[...e.bed]}}var Eh,jw,Ah,Eg,Jw,ns=W(()=>{Nm();Dm();Bm();Gm();n_();r_();s_();o_();h_();mg();gg();bg();Sg();wg();Cg();Vg();Eh=()=>({version:1,printer:"A1 mini",material:"PETG",nozzleDiameter:.6,layerHeight:.24,minWall:1.2,clearance:.3,bed:[180,180,180]});jw=Eh(),Ah=(n=!1)=>{typeof window<"u"&&window.dispatchEvent(new CustomEvent("forma-project-settings",{detail:{profile:Eg(),restoring:n}}))},Eg=()=>structuredClone(jw),Jw=!1;for(let n of["forma-rib-calibration","forma-rib-presets","forma-rib-trials"])globalThis.addEventListener?.(n,()=>{Jw||Ah(!1)});globalThis.addEventListener?.("forma-rib-search-changed",()=>Ah(!1));globalThis.addEventListener?.("forma-rib-view-changed",()=>Ah(!1))});function*Kw(n){let e=new TextEncoder,t=new Uint8Array(256*1024),i=0,r="";for(let o of n){if(o instanceof Uint8Array){i&&(yield t.subarray(0,i),i=0),r&&(yield e.encode(r),r=""),yield o;continue}if(r+=o,!(r.length<32768))for(;r.length;){let{read:a,written:c}=e.encodeInto(r,t.subarray(i));i+=c,r=r.slice(a),(r.length||i===t.length)&&(yield t.subarray(0,i),i=0)}}i&&(yield t.subarray(0,i)),r&&(yield e.encode(r))}function Qw(n){let e=[],t=0,i=new Im((o,a)=>{if(o)throw o;e.push(a),t+=a.length});function r(o,a){let c=new Df(o,{level:6});i.add(c),c.push(a instanceof Uint8Array?a:mn(a),!0)}return r("[Content_Types].xml",Wg),r("_rels/.rels",Yg),i.add(n),(o,a=!1)=>{for(let[h,d]of Object.entries(o))r(h,d);if(i.end(),a)return new Blob(e,{type:"model/3mf"});let c=new Uint8Array(t),u=0;for(let h of e)c.set(h,u),u+=h.length;return c}}function Zg(n,e={}){if(typeof n!="function"){let r={"[Content_Types].xml":Wg,"_rels/.rels":Yg,[Hg]:n,...e};return ul(Object.fromEntries(Object.entries(r).map(([o,a])=>[o,a instanceof Uint8Array?a:mn(a)])),{level:6})}let t=new Df(Hg,{level:6}),i=Qw(t);for(let r of Kw(n()))t.push(r,!1);return t.push($w,!0),i(e)}var Wg,Yg,Hg,$w,so,qg=W(()=>{Bf();Wg='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>',Yg='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',Hg="3D/3dmodel.model",$w=new Uint8Array(0);so=n=>String(n).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[e])});var Jg,jg=W(()=>{Jg={source:"Bambu Studio installed factory profiles; A1 mini, Generic PLA/PETG",variants:{"PLA-0.4":{project:{name:"0.20mm Standard @BBL A1M",from:"system",nozzle_diameter:["0.4"],printer_variant:"0.4",auxiliary_fan:"0",apply_top_surface_compensation:"0",fan_direction:"undefine",best_object_pos:"0.7x0.5",default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_print_profile:"0.20mm Standard @BBL A1M",deretraction_speed:["30"],extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_clearance_dist_to_rod:"56.5",extruder_colour:["#018001"],enable_long_retraction_when_cut:"2",enable_pre_heating:"0",extruder_offset:["0x0"],gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",extruder_max_nozzle_count:["1"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],long_retractions_when_cut:["0"],machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_x:["20000","20000"],machine_max_acceleration_y:["20000","20000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_prepare_compensation_time:"260",machine_switch_extruder_time:"0",machine_unload_filament_time:"34",machine_hotend_change_time:"0",master_extruder_id:"1",max_layer_height:["0.28"],min_layer_height:["0.08"],nozzle_height:"4.76",nozzle_flush_dataset:["0"],printable_height:"180",printer_settings_id:"Bambu Lab A1 mini 0.4 nozzle",printer_structure:"i3",printer_technology:"FFF",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["0.8"],retraction_minimum_travel:["1"],retraction_speed:["30"],scan_first_layer:"0",silent_mode:"0",single_extruder_multi_material:"1",support_air_filtration:"0",support_cooling_filter:"0",cooling_filter_enabled:"0",auto_disable_filter_on_overheat:"0",support_chamber_temp_control:"0",support_object_skip_flush:"0",wipe:["1"],wrapping_exclude_area:[],z_hop:["0.4"],upward_compatible_machine:["Bambu Lab P1S 0.4 nozzle","Bambu Lab P1P 0.4 nozzle","Bambu Lab X1 0.4 nozzle","Bambu Lab X1 Carbon 0.4 nozzle","Bambu Lab X1E 0.4 nozzle","Bambu Lab A1 0.4 nozzle","Bambu Lab H2D 0.4 nozzle","Bambu Lab H2D Pro 0.4 nozzle","Bambu Lab H2S 0.4 nozzle","Bambu Lab P2S 0.4 nozzle","Bambu Lab H2C 0.4 nozzle"],machine_start_gcode:`;===== machine: A1 mini =========================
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
{endif}`,filament_type:"PETG",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"70",hot_plate_temp_initial_layer:"70",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"255",nozzle_temperature_initial_layer:"255",nozzle_temperature_range_high:"270",nozzle_temperature_range_low:"220",overhang_fan_speed:"90",overhang_fan_threshold:"10%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"12",slow_down_min_speed:"20",supertack_plate_temp:"70",supertack_plate_temp_initial_layer:"70",temperature_vitrification:"70",textured_plate_temp:"70",textured_plate_temp_initial_layer:"70",volumetric_speed_coefficients:"0 0 0 0 0 0"}}}}});var is,$g=W(()=>{is={project:{accel_to_decel_enable:"0",accel_to_decel_factor:"50%",apply_scarf_seam_on_circles:"1",apply_top_surface_compensation:"0",auto_disable_filter_on_overheat:"0",auxiliary_fan:"0",avoid_crossing_wall_includes_support:"0",bed_custom_model:"",bed_custom_texture:"",bed_exclude_area:[],bed_temperature_formula:"by_first_filament",before_layer_change_gcode:"",best_object_pos:"0.7,0.5",bottom_color_penetration_layers:"4",bottom_shell_layers:"4",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_angle:"0",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["50"],brim_object_gap:"0.1",brim_type:"auto_brim",brim_width:"5",change_filament_gcode:`;===== A1mini 20251031 =====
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
{endif}`,filament_type:"PLA",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"60",hot_plate_temp_initial_layer:"60",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"220",nozzle_temperature_initial_layer:"220",nozzle_temperature_range_high:"240",nozzle_temperature_range_low:"190",overhang_fan_speed:"100",overhang_fan_threshold:"50%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"8",slow_down_min_speed:"20",supertack_plate_temp:"45",supertack_plate_temp_initial_layer:"45",temperature_vitrification:"45",textured_plate_temp:"65",textured_plate_temp_initial_layer:"65",volumetric_speed_coefficients:"0 0 0 0 0 0"}}});function Th(n){let e=i2(n);return{first:e?.[1]??.2,pitch:Number(n?.layerHeight??e?.[2]??.16)}}var n2,i2,Ph=W(()=>{n2={"PLA-0.4":[.42,.2,.2],"PETG-0.4":[.42,.2,.2],"PLA-0.6":[.62,.3,.24],"PETG-0.6":[.62,.3,.24]},i2=n=>n&&n2[n.material+"-"+n.nozzleDiameter]});function Kg(n,e,t){let i=n.length;if(i>32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let r=e?pi(e):null,o=r?Jg.variants[r.material+"-"+r.nozzleDiameter]:null;if(r&&(!o||!/^(Bambu Lab )?A1 mini$/i.test(r.printer)||r.bed.some(d=>d!==180)))throw Error("Bambu\u5C02\u75283MF\u306FA1 mini\u30FBPLA/PETG\u30FB0.4/0.6 mm\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002\u4ED6\u306E\u6761\u4EF6\u306F\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u51FA\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let a={...is.project,...o?.project};i>1&&(a.wipe_tower_x=["10"],a.wipe_tower_y=["8"]),o&&(a.print_compatible_printers=[o.project.printer_settings_id]);for(let[d,p]of Object.entries({...is.filament,...o?.filament}))a[d]=Array(i).fill(p);if(r?.material==="PETG"&&a.curr_bed_type==="Cool Plate"&&Number(a.cool_plate_temp[0])===0){a.curr_bed_type="Textured PEI Plate";for(let d of["textured_plate_temp","textured_plate_temp_initial_layer"])a[d]=a[d].map(p=>String(Math.min(Number(p),65)))}for(let d of["inherits_group","different_settings_to_system"]){let[p,m,g]=is.project[d];a[d]=[p,...Array(i).fill(m),g]}a.filament_colour=n,a.default_filament_colour=n,a.filament_self_index=n.map((d,p)=>String(p+1));let[c,u]=is.project.flush_volumes_vector;a.flush_volumes_vector=n.flatMap(()=>[c,u]);let h=is.project.flush_volumes_matrix[1];if(a.flush_volumes_matrix=n.flatMap((d,p)=>n.map((m,g)=>p===g?"0":h)),r){let d=Number(a.min_layer_height?.[0]||.02),p=Number(a.max_layer_height?.[0]||r.nozzleDiameter);if(r.layerHeight<d||r.layerHeight>p)throw Error("\u3053\u306E\u30CE\u30BA\u30EB\u306E\u7A4D\u5C64\u30D4\u30C3\u30C1\u306F "+d+"\u301C"+p+" mm\u3067\u3059\u3002\u5370\u5237\u6761\u4EF6\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let m={layer_height:String(r.layerHeight),wall_loops:String(Math.max(2,Math.ceil(r.minWall/r.nozzleDiameter)))};typeof t=="boolean"&&(m.enable_support=t?"1":"0",t&&Object.assign(m,{support_type:"normal(auto)",support_style:"snug",brim_type:"outer_only",brim_width:"3"}));let g=Object.keys(m).filter(S=>a[S]!==m[S]);Object.assign(a,m);let y=["textured_plate_temp","textured_plate_temp_initial_layer"].filter(S=>a[S]?.[0]!==void 0&&a[S][0]!==o.filament[S]).join(";"),M={"Generic PETG @BBL A1M":"GFG99","Generic PLA @BBL A1M":"GFL99"}[o.filament.filament_settings_id];M&&(a.filament_ids=Array(i).fill(M)),a.inherits_group=Array(i+2).fill(""),a.different_settings_to_system=[g.join(";"),...Array(i).fill(y),""]}return a}var Qg=W(()=>{jg();ns();$g();Ph()});function r2(){let n=globalThis.navigator?.deviceMemory??4;return(n>=8?32:n>=4?16:4)*1024**2}function e1(n,e){if(n==="brep")return typeof e=="string"&&e.length>=4096?"b:"+e.length+":"+e.slice(-24):null;if(!(e?.length>=512))return null;let t=Array.isArray(e)?n==="vertices"?"Float64Array":"Uint32Array":e.constructor?.name;if(!["Float64Array","Float32Array","Uint32Array","Uint16Array","Uint8Array"].includes(t))return null;let i=e[0],r=e[e.length>>1],o=e[e.length-1];return[i,r,o].every(Number.isFinite)?[n,t,e.length,i,r,o].join(":"):null}function o2(n,e){if(typeof n=="string")return n===e;if(n.length!==e.length||!Array.isArray(n)&&n.constructor!==e.constructor)return!1;for(let t=0;t<e.length;t++)if(!Object.is(n[t],e[t]))return!1;return!0}function t1({capacity:n=r2(),limit:e=384,idle:t=9e4}={}){let i=0,r,o=new Map;function a(){clearTimeout(r),o.clear()}function c(){let u=new Map,h=new Map,d=new Set;for(let[E,A]of o)u.has(A.key)||u.set(A.key,[]),u.get(A.key).push([E,A.value]);let p=[],m=[],g=n,y=0;function M(E,A,P,C){let F=e1(A,P);if(!F)return!1;let N=u.get(F);if(!N)return!1;for(let D=N.length-1;D>=Math.max(0,N.length-8);D--){let[O,k]=N[D];if(o2(P,k))return delete E[A],p.push([E,A,O,C&&Array.isArray(P)]),y+=oo(k),!0}return!1}function S(E,A){if(!A||d.has(A)||h.size>=e||oo(A)>g)return;let P=e1(E,A);if(!P)return;let C=++i;d.add(A),g-=oo(A),h.set(C,{key:P,value:s2(A)}),m.push([C,A])}function T(E){if(!Array.isArray(E)){a();return}let A=new Map(o);a();let P=n;for(let C of E){let F=h.get(C)||A.get(C);!F||oo(F.value)>P||o.size>=e||(P-=oo(F.value),o.set(C,F))}o.size&&(r=setTimeout(a,t),r.unref?.())}return{lookup:M,remember:S,acknowledge:T,wire:{references:p,store:m},get savedBytes(){return y}}}return{begin:c,clear:a}}var oo,s2,n1=W(()=>{oo=n=>typeof n=="string"?n.length*2:n.byteLength,s2=n=>typeof n=="string"?n:n.slice()});function i1(n=globalThis.performance?.memory){let e=n?.usedJSHeapSize,t=n?.jsHeapSizeLimit;return e>0&&t>0?e>=t*.82?2:e>=t*.68?1:0:0}function a2({now:n=()=>performance.now(),later:e=setTimeout,cancel:t=clearTimeout}={}){let i=new Set,r=0,o=0,a,c=0,u=0,h=()=>!globalThis.document?.hidden&&n()<r;function d(M){let S=n();if(M.type==="pointercancel"||M.type==="blur"){r=0;return}let T=M.type==="wheel"||M.buttons||M.type==="pointerdown";r=Math.max(r,S+(T?115:45));let E=S-M.timeStamp;E>48&&E<3e3&&(o=S+450)}function p(){return{busy:n()<o||i.size>=6?2:h()||i.size>=2?1:0,memory:i1()}}function m(){if(a!==void 0||!i.size)return;let M=n(),S=h()?Math.min(r-M,Math.max(0,c+180-M)):12;a=e(g,Math.max(0,S))}function g(){a=void 0;let M=n(),S=h();if(!S||M-c>=180){let T=S?1:globalThis.document?.hidden?i.size:3;for(let E of i)if(E(),!--T)break;c=M}m()}function y(M,S=!1){if(!(S||M.aborted||!h()&&!i.size))return i.size||(c=n()),u++,new Promise(T=>{function E(){i.delete(E),M.removeEventListener("abort",E),!i.size&&a!==void 0&&(t(a),a=void 0),T()}i.add(E),M.addEventListener("abort",E,{once:!0}),m()})}return{input:d,pressure:p,wait:y,get delayed(){return u},get pending(){return i.size}}}var Kz,r1=W(()=>{Kz=a2()});function l2(n=import.meta.url,e=globalThis.document){let t=new URL(n);if(t.search)return t.search;let i=e?.querySelector?.('script[src^="app.js?"],script[src*="/app.js?"]');return i?.src?new URL(i.src,n).search:""}function s1(n,e=import.meta.url){let t=new URL(n,e);return t.search=l2(e),t}var o1=W(()=>{});function a1(n,{timeout:e=6e4,idle:t=3e4}={}){let i,r,o,a,c=0,u=[];function h(){clearTimeout(o),r?.terminate(),r=null}function d(y,M,S){i===y&&(clearTimeout(a),i=null,y.signal?.removeEventListener("abort",y.abort),M?y.reject(M):y.resolve(S),m())}function p(y,M){i===y&&(h(),d(y,M))}function m(){if(i)return;if(clearTimeout(o),!u.length){r&&(o=setTimeout(h,t));return}let y=i=u.shift();try{if(!r){let S=r=n();S.onmessage=({data:T})=>{S!==r||!i||T.id!==i.id||(T.error?d(i,Object.assign(Error(T.error),{code:T.code,workerResponse:!0})):d(i,null,T.result))},S.onerror=T=>{S===r&&i&&(T.preventDefault?.(),p(i,Error(T.message||"\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u51E6\u7406\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F")))},S.onmessageerror=()=>{S===r&&i&&p(i,Error("\u51E6\u7406\u7D50\u679C\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F"))}}a=setTimeout(()=>p(y,Error("\u51E6\u7406\u6642\u9593\u306E\u4E0A\u9650\u3092\u8D85\u3048\u307E\u3057\u305F")),e);let M=y.prepare();r.postMessage({id:y.id,payload:M.payload},M.transfer||[])}catch(M){p(y,M)}}function g(y,{signal:M,priority:S=!1}={}){return new Promise((T,E)=>{let A={id:++c,prepare:y,signal:M,resolve:T,reject:E};if(A.abort=()=>{let P=M.reason||new DOMException("\u30AD\u30E3\u30F3\u30BB\u30EB","AbortError");if(i===A)p(A,P);else{let C=u.indexOf(A);C>=0&&u.splice(C,1),E(P)}},M?.aborted){A.abort();return}M?.addEventListener("abort",A.abort,{once:!0}),S?u.unshift(A):u.push(A),m()})}return{run:g}}function l1(n,e=import.meta.url){let t=s1(n,e);return new Worker(t,{type:"module"})}var c1=W(()=>{o1()});var Ch=W(()=>{Vf()});var u1=W(()=>{Ch();Mh()});var f1=W(()=>{u1()});function u2({now:n=c2,limit:e=120,threshold:t=200}={}){let i=!0,r=0,o=0,a=[],c=new Set,u=()=>{for(let m of c)m()};function h(){r++,a.length=0,u()}function d(m,g,y="done"){!i||!Number.isFinite(g)||g<0||g<8&&y==="done"||(a.push({id:++o,label:m,ms:g,slow:g>=t,state:y}),a.length>e&&a.shift(),u())}function p(m){if(!i)return()=>{};let g=n(),y=r,M=!1;return(S="done",T=m)=>{M||!i||r!==y||(M=!0,d(T,Math.max(0,n()-g),S))}}return{begin:p,record:d,clear:h,threshold:t,get enabled(){return i},setEnabled(m){i=!!m,r++,u()},list:()=>a.map(m=>({...m})).reverse(),subscribe(m){return c.add(m),()=>c.delete(m)}}}var c2,mU,h1=W(()=>{c2=()=>globalThis.performance?.now()??Date.now();mU=u2()});var AU,TU,Ih=W(()=>{n1();Cl();r1();c1();f1();h1();AU=t1(),TU=a1(()=>l1("export-io-worker.js"),{timeout:24e4,idle:9e4})});function f2(n,e){let t=new Set,i=0;function r(o){if(typeof o=="string"){i+=16+o.length*2;return}if(!(o===null||typeof o!="object")&&!t.has(o)){if(t.add(o),i+=64,ArrayBuffer.isView(o)){r(o.buffer);return}if(o instanceof ArrayBuffer){i+=o.byteLength;return}if(Array.isArray(o)){i+=o.length*8;for(let a=0;a<o.length&&i<=e;a++)typeof o[a]!="number"&&r(o[a])}else for(let a of Object.keys(o)){if(i+=16+a.length*2,i>e)return;r(o[a])}}}return r(n),i}var ao,h2,Fh=W(()=>{il();Sf();ao=class{constructor(e=64*1024*1024,t=96){this.maxEntries=Math.max(1,t),this.maxBytes=e,this.entries=new Map,this.bytes=0,this.checks=e>=1024*1024?new Map:null}get(e){let t=this.entries.get(e);return t?(this.entries.delete(e),this.entries.set(e,t),structuredClone(t.value)):null}set(e,t){let i=f2(t,this.maxBytes);if(!(i>this.maxBytes)){for(this.delete(e);this.bytes+i>this.maxBytes||this.entries.size>=this.maxEntries;)this.delete(this.entries.keys().next().value);this.entries.set(e,{value:structuredClone(t),bytes:i}),this.bytes+=i}}delete(e){let t=this.entries.get(e);t&&(this.bytes-=t.bytes,this.entries.delete(e))}clear(){this.entries.clear(),this.bytes=0,this.checks?.clear()}},h2=new ao});var BU,OU,d1=W(()=>{jf();Ch();BU=Object.freeze({purpose:"thread-display",version:1,tolerance:.1,angularTolerance:.35}),OU=Object.freeze({tolerance:.02,angularTolerance:.12})});var p1=W(()=>{d1();yh();zi();Tl();bh()});var Rh=W(()=>{yf();Fn()});var m1,n6,_1=W(()=>{Fh();Rh();m1=globalThis.navigator?.deviceMemory??4,n6=new ao((m1>=8?64:m1>=4?32:8)*1024*1024,384)});var Lh=W(()=>{Fh();il();Tl();jt();p1();zi();Rh();Fn();xf();Ih();Cl();_1()});function g2(n){if(n<3)return String(n*4);let e=n-3;return(e%15).toString(16).toUpperCase()+"F".repeat(Math.floor(e/15))+"C"}function Nh(n,e,t){if(!Number.isSafeInteger(t)||t<0)throw Error("3MF\u306E\u4E09\u89D2\u5F62\u306E\u53C2\u7167\u5148\u304C\u4E0D\u6B63\u3067\u3059");let i=e;do n[e++]=48+t%10,t=Math.floor(t/10);while(t);for(let r=e-1;i<r;i++,r--){let o=n[i];n[i]=n[r],n[r]=o}return e}function*y2(n,e,{defaultIndex:t,faces:i}){let r=new TextEncoder,o=[],a=r.encode('<triangle v1="'),c=r.encode('" v2="'),u=r.encode('" v3="'),h=0;for(let d=0;d<e.length;d+=3){let p=i?i[d/3]:t;if(!o[p]){let g=i?' paint_color="'+g2(p+1)+'"':"";o[p]=r.encode('" pid="1" p1="'+p+'" p2="'+p+'" p3="'+p+'"'+g+"/>")}let m=o[p];h+a.length+c.length+u.length+48+m.length>n.length&&(yield n.subarray(0,h),h=0),n.set(a,h),h=Nh(n,h+a.length,e[d]),n.set(c,h),h=Nh(n,h+c.length,e[d+1]),n.set(u,h),h=Nh(n,h+u.length,e[d+2]),n.set(m,h),h+=m.length}h&&(yield n.subarray(0,h))}function x2(n,{assemblyName:e,bambuA1Mini:t=!1,placement:i,printProfile:r,candidateMetadata:o,filamentOrder:a,figureSupports:c}={}){let u=[],h=new Map,d=[],p=new Map,m=new Set,g=t&&a?.length>0,y=g?a.map($=>$.toLowerCase()):[];y.forEach(($,H)=>{h.has($)||h.set($,H)});function M($,H){let ae=g?$.toLowerCase():$;if(g){if(m.add(ae),Number.isInteger(H)&&y[H]===ae)return H;if(!h.has(ae))throw Error("\u51FA\u529B\u3059\u308B\u9762\u306E\u8272\u304C\u30D5\u30A3\u30E9\u30E1\u30F3\u30C8\u306E\u4E26\u3073\u306B\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002")}if(!h.has(ae)){if(t&&y.length===32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");h.set(ae,y.length),y.push(ae)}return h.get(ae)}let S=e&&n.length>1?{id:Symbol(),name:e}:null;for(let[$,H]of n.entries()){let ae=M(H.colors?.[0]??H.color,H.filamentSlot),fe=!!H.colors||g&&!!H.faceFilamentSlots,_e=t?Uint8Array:Uint32Array,xe=fe?new _e(H.triangles.length/3):null;if(xe)for(let Fe=0;Fe<xe.length;Fe++)xe[Fe]=M(H.colors?.[Fe]??H.color,H.faceFilamentSlots?.[Fe]??H.filamentSlot);if(u.push({defaultIndex:ae,faces:xe}),H.brimWidth!==void 0&&(!Number.isFinite(H.brimWidth)||H.brimWidth<0||H.brimWidth>20))throw Error("3MF\u306E\u30D6\u30EA\u30E0\u5E45\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let be={id:$+2,name:H.name,filament:ae+1,brimWidth:H.brimWidth,disableAutoSupport:H.disableAutoSupport===!0},Se=H.disableAutoSupport===!0||H.brimWidth!==void 0?H.group||{id:Symbol(),name:H.name}:S||H.group;if(Se){let Fe=p.get(Se.id);if(Fe||(Fe={id:n.length+2+p.size,name:Se.name,filament:be.filament,disableAutoSupport:H.disableAutoSupport===!0,brimWidth:H.brimWidth,parts:[]},p.set(Se.id,Fe),d.push(Fe)),Fe.brimWidth!==H.brimWidth||Fe.disableAutoSupport!==(H.disableAutoSupport===!0))throw Error("\u540C\u3058\u5370\u5237\u30DC\u30C7\u30A3\u5185\u3067\u30D6\u30EA\u30E0\u30FB\u30B5\u30DD\u30FC\u30C8\u8A2D\u5B9A\u304C\u7570\u306A\u308A\u307E\u3059\u3002");Fe.parts.push(be)}else d.push(be)}let T=new Set(y.map(li)),E=new Set(y.filter($=>!ki($))),A=y.map($=>{let H=li($);if(!g&&ki($)&&E.has(H)){let ae=parseInt(H.slice(1),16);do ae=(ae-1+16777216)%16777216,H="#"+ae.toString(16).padStart(6,"0");while(T.has(H));T.add(H)}return E.add(H),H.toUpperCase()}),P=A.map($=>'<m:color color="'+$+'FF"/>').join(""),C=i?' transform="'+[i.scale,0,0,0,i.scale,0,0,0,i.scale,...i.offset].join(" ")+'"':"",F=d.map(({id:$})=>'<item objectid="'+$+'"'+C+"/>").join(""),N=t?'<metadata name="Application">BambuStudio-02.04.00.70</metadata><metadata name="Designer">FORMA CAD</metadata><metadata name="BambuStudio:3mfVersion">1</metadata>':'<metadata name="Application">FormaCAD</metadata>'+(p.size?'<metadata name="BambuStudio:3mfVersion">1</metadata>':"");function*D($){for(let H=0;H<$.vertices.length;H+=3){let ae=$.vertices[H],fe=$.vertices[H+1],_e=$.vertices[H+2];yield'<vertex x="'+ae+'" y="'+fe+'" z="'+_e+'"/>'}}function*O($,H,ae,fe,_e){if(t)yield*y2(ae,$.triangles,u[H]);else for(let xe=0;xe<$.triangles.length;xe+=3){let be=$.triangles[xe],Se=$.triangles[xe+1],Fe=$.triangles[xe+2],Ve=_e?_e[xe/3]:fe;yield'<triangle v1="'+be+'" v2="'+Se+'" v3="'+Fe+'" pid="1" p1="'+Ve+'" p2="'+Ve+'" p3="'+Ve+'"/>'}}function*k($,H=!1){let ae=t?new Uint8Array(131072):null;yield'<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="ja" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:forma="urn:forma-cad:metadata" requiredextensions="m">'+N+(o?'<metadata name="forma:Candidate" preserve="1">'+so(JSON.stringify(o))+"</metadata>":"")+'<resources><m:colorgroup id="1">'+P+"</m:colorgroup>";for(let[fe,_e]of n.entries()){let{defaultIndex:xe,faces:be}=u[fe];if(yield'<object id="'+(fe+2)+'" type="model" name="'+so(_e.name)+'" pid="1" pindex="'+xe+'"><mesh><vertices>',!H){let Se=D(_e);yield*$?$.block(fe,"vertices",Se):Se}if(yield"</vertices><triangles>",!H){let Se=O(_e,fe,ae,xe,be);yield*$?$.block(fe,"triangles",Se):Se}yield"</triangles></mesh></object>"}for(let fe of p.values())yield'<object id="'+fe.id+'" type="model" name="'+so(fe.name)+'"><components>'+fe.parts.map(_e=>'<component objectid="'+_e.id+'"/>').join("")+"</components></object>";yield"</resources><build>"+F+"</build></model>"}let Y=($,H)=>'<metadata key="'+$+'" value="'+so(String(H))+'"/>',V=d.map($=>'<object id="'+$.id+'">'+Y("name",$.name)+Y("extruder",$.filament??1)+($.disableAutoSupport?Y("enable_support","0"):"")+($.brimWidth!==void 0||$.disableAutoSupport?Y("brim_type",($.brimWidth??2.5)>0?"outer_only":"no_brim")+Y("brim_width",$.brimWidth??2.5):"")+($.parts||[]).map(H=>'<part id="'+H.id+'" subtype="normal_part">'+Y("name",H.name)+Y("extruder",H.filament)+Y("matrix","1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1")+"</part>").join("")+"</object>").join(""),q="<plate>"+Y("plater_id",1)+d.map(($,H)=>"<model_instance>"+Y("object_id",$.id)+Y("instance_id",0)+Y("identify_id",H+1)+"</model_instance>").join("")+"</plate>",te={};return r&&(te["Metadata/forma_print_profile.json"]=JSON.stringify(pi(r))),(t||p.size)&&(te["Metadata/model_settings.config"]='<?xml version="1.0" encoding="UTF-8"?><config>'+V+q+"</config>"),t&&(te["Metadata/project_settings.config"]=JSON.stringify(Kg(A,r,c))),{model:k,config:te,materials:u,colorCount:g?m.size:h.size}}function g1(n,e){let{model:t,config:i,colorCount:r}=x2(n,e);return{data:Zg(t,i),colorCount:r}}var y1=W(()=>{ns();zi();qg();Qg();Ih();Lh();Lh()});function v2(n,e){let t=e*Math.PI/180,i=Math.cos(t),r=Math.sin(t),o=n.vertices,a=1/0,c=-1/0,u=1/0,h=-1/0,d=1/0,p=-1/0,m=1/0;for(let g=0;g<o.length;g+=3){let y=i*o[g]-r*o[g+1],M=r*o[g]+i*o[g+1];a=Math.min(y,a),c=Math.max(y,c),u=Math.min(M,u),h=Math.max(M,h),m=Math.min(m,y+M),d=Math.min(d,o[g+2]),p=Math.max(p,o[g+2])}return{left:a,bottom:u,z:d,c:i,s:r,w:c-a,h:h-u,height:p-d,diag:m-a-u,angle:e}}function x1(n,e,t){let i;for(let r of e){if(r.w>164||r.h>164||r.height>180-.2)continue;let o=new Set([8,172-r.w,(180-r.w)/2]),a=new Set([8,172-r.h,(180-r.h)/2]);t&&(o.add(62),a.add(68));for(let c of n)o.add(c.x+c.w+12),o.add(c.x-12-r.w),a.add(c.y+c.h+12),a.add(c.y-12-r.h);for(let c of o)for(let u of a){if(c<8-1e-4||c+r.w>172+1e-4||u<8-1e-4||u+r.h>172+1e-4||t&&c<62&&u<68&&c+u+r.diag<130)continue;let h={x:c,y:u,...r};if(!n.every(m=>M2(h,m)))continue;let p=(n.length||e[0].multiple?u+r.h+.35*(c+r.w):Math.hypot(c+r.w/2-180/2,u+r.h/2-180/2))+.008*(r.w+r.h)+(r.angle%90?4:r.angle?1:0);(!i||p<i.cost)&&(i={...h,cost:p})}}return i}function b2(n,e){let t=n.vertices,i=new Array(t.length),r=e.x-e.left,o=e.y-e.bottom;for(let a=0;a<t.length;a+=3)i[a]=e.c*t[a]-e.s*t[a+1]+r,i[a+1]=e.s*t[a]+e.c*t[a+1]+o,i[a+2]=Math.max(0,t[a+2]-e.z);return{...n,vertices:i,rotation:e.angle,translation:[r,o,-e.z]}}function Fl(n,e){if(!n.length)throw Error("\u30D5\u30A3\u30AE\u30E5\u30A2\u306B\u51FA\u529B\u3059\u308B\u90E8\u54C1\u304C\u3042\u308A\u307E\u305B\u3093\u3002");let t=n.map((r,o)=>{let a=[0,90,180,270,45,-45,30,-30,60,-60,135,225].map(h=>v2(r,h)),{w:c,h:u}=a[0];return a[0].multiple=n.length>1,{choices:a,i:o,size:c*u,root:r.key==="main"}}).sort((r,o)=>o.root-r.root||o.size-r.size),i=[];for(let{choices:r,i:o}of t){let a=!1;for(let c of i){let u=x1(c,r,e);if(u){c.push({...u,i:o}),a=!0;break}}if(!a){let c=x1([],r,e);if(!c)throw Error(n[o].name+"\u304CA1 mini\u306E\u7BC4\u56F2\u306B\u53CE\u307E\u308A\u307E\u305B\u3093\u3002\u59FF\u52E2\u3092\u7E2E\u3081\u308B\u304B\u3001\u53EF\u52D5\u3067\u6B8B\u3059\u95A2\u7BC0\u3092\u5897\u3084\u3057\u3066\u304F\u3060\u3055\u3044\u3002");i.push([{...c,i:o}])}}return i.map(r=>r.sort((o,a)=>o.i-a.i).map(o=>b2(n[o.i],o)))}var M2,Dh=W(()=>{M2=(n,e)=>n.x+n.w+12<=e.x+1e-5||e.x+e.w+12<=n.x+1e-5||n.y+n.h+12<=e.y+1e-5||e.y+e.h+12<=n.y+1e-5});function Oh(n,e="base"){if(!Object.hasOwn(v1,e))throw Error("\u5370\u5237\u306E\u5411\u304D\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(e==="base")return n;let t=v1[e];return n.map(i=>{let r=i.vertices,o=new Array(r.length);for(let a=0;a<r.length;a+=3)for(let c=0;c<3;c++)o[a+c]=Math.sign(t[c])*r[a+Math.abs(t[c])-1];return{...i,vertices:o}})}function b1(n){let e=[0,0,0,0];for(let t of n){if(!t)continue;let i=[Rl,Rl,Rl,Rl],r=M1(t),o=Math.min(...e);for(let a=0;a<4;a++)if(t&1<<a){i[a]=o+r;for(let c=0;c<4;c++)t&1<<c&&(r===1||a!==c)&&(i[a]=Math.min(i[a],e[c]+r-1))}e=i}return Math.min(...e)}function w2(n){let e=[],t=0,i=0;for(let o=0;o<n.length;o++){let a=M1(n[o]);if(t=Math.max(t,a),a<2)continue;i++;let c=e.at(-1);c&&c.end===o&&c.n===a?c.end=o+1:e.push({start:o+1,end:o+1,n:a})}let r=e.sort((o,a)=>a.n-o.n||a.end-a.start-(o.end-o.start)||o.start-a.start).slice(0,4);return{peak:t,multi:i,hot:r}}function Bh(n,{first:e,pitch:t}){return n<=e+1e-7?0:Math.ceil((n-e-1e-7)/t)}function E2(n,e,t){let i=0;for(let d of n)for(let p=2;p<d.vertices.length;p+=3)i=Math.max(i,d.vertices[p]);let r=Bh(i,t)+1,o=e.map(()=>new Int32Array(r+1)),a=e.map(()=>0),c=new Uint8Array(r),u=0,h=0;for(let{vertices:d,triangles:p,colors:m}of n){if(m?.length*3!==p.length)throw Error("\u5370\u5237\u9762\u306E\u8272\u3092\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3002");for(let g=0;g<p.length;g+=3){let y=3*p[g],M=3*p[g+1],S=3*p[g+2],T=Math.min(d[y+2],d[M+2],d[S+2]),E=Math.max(d[y+2],d[M+2],d[S+2]),A=d[M]-d[y],P=d[M+1]-d[y+1],C=d[M+2]-d[y+2],F=d[S]-d[y],N=d[S+1]-d[y+1],D=d[S+2]-d[y+2],O=A*N-P*F,k=Math.hypot(P*D-C*N,C*F-A*D,O);if(!k)continue;let Y=e.indexOf(m[g/3]);if(Y<0)throw Error("\u30AB\u30E9\u30FC\u30D1\u30EC\u30C3\u30C8\u306B\u306A\u3044\u8272\u304C\u3042\u308A\u307E\u3059\u3002");a[Y]+=k/2,O<0&&E<=t.first+1e-4?h-=O/2:O<-.70710678*k&&(u-=O/2);let V=Bh(E,t),q=Bh(T,t);Math.abs(T-t.first-q*t.pitch)<1e-6&&(E-T>1e-6||O<0)&&q++;let te=Math.min(r-1,q),$=Math.max(te,V);o[Y][te]++,o[Y][$+1]--}}return o.forEach((d,p)=>{let m=0;for(let g=0;g<r;g++)m+=d[g],m>0&&(c[g]|=1<<p)}),{masks:c,area:a,height:i,overhang:u,bedArea:h,count:r,changes:b1(c),...w2(c)}}function A2(n,e,t){let i=[],r=e.map((o,a)=>n.reduce((c,u)=>c+u.area[a],0));for(let o=0;o<e.length;o++)for(let a=o+1;a<e.length;a++){let[c,u]=r[o]<r[a]?[o,a]:[a,o],h=n.reduce((p,m)=>p+b1(m.masks.map(g=>g&1<<c?g&~(1<<c)|1<<u:g)),0);if(h>=t)continue;let d=[1,3,5].reduce((p,m)=>p+(parseInt(e[o].slice(m,m+2),16)-parseInt(e[a].slice(m,m+2),16))**2,0);i.push({from:e[c],to:e[u],changes:h,saved:t-h,contrast:Math.sqrt(d),area:r[c]})}return i.sort((o,a)=>a.saved-o.saved||o.contrast-a.contrast)}function S1(n,{profile:e,filamentOrder:t,colors:i}={},r=()=>{}){let o=new Set(n.flatMap(d=>[...new Set(d.colors)])),a=[...new Set([...t||i||[],...o])].filter(d=>o.has(d));if(!a.length||a.length>4||a.some(d=>!/^#[a-f0-9]{6}$/i.test(d)))throw Error("\u5370\u5237\u8272\u30921\u301C4\u8272\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let c=Th(pi(e)),u=[],h=[];for(let[d,p]of Object.entries(S2)){r("\u8272\u66FF\u3048\u3092\u6BD4\u8F03\u4E2D\u3000"+p);let m;try{m=Fl(Oh(n,d),a.length>1)}catch(S){h.push({side:d,reason:S.message});continue}let g=m.map(S=>E2(S,a,c)),y=S=>g.reduce((T,E)=>T+E[S],0),M=y("changes");u.push({side:d,plates:g,changes:M,multi:y("multi"),overhang:y("overhang"),bedArea:y("bedArea"),merges:A2(g,a,M)})}if(!u.length)throw Error(h[0]?.reason||"A1 mini\u306B\u53CE\u307E\u308B\u5411\u304D\u304C\u3042\u308A\u307E\u305B\u3093\u3002");return u.sort((d,p)=>d.plates.length-p.plates.length||d.changes-p.changes||d.overhang-p.overhang||p.bedArea-d.bedArea),{heights:c,palette:a,choices:u,skipped:h}}var S2,v1,M1,Rl,w1=W(()=>{Dh();Ph();ns();S2={base:"\u5E95\u3092\u4E0B",back:"\u80CC\u4E2D\u3092\u4E0B",front:"\u6B63\u9762\u3092\u4E0B",left:"\u5DE6\u5074\u3092\u4E0B",right:"\u53F3\u5074\u3092\u4E0B",top:"\u982D\u3092\u4E0B"},v1={base:[1,2,3],back:[1,3,-2],front:[1,-3,2],left:[-3,2,1],right:[3,2,-1],top:[1,-2,-3]};M1=n=>(n&1)+(n>>1&1)+(n>>2&1)+(n>>3&1),Rl=1e9});var A1={};wy(A1,{figureOutput:()=>E1,makeFigure:()=>T2});function E1(n,{format:e="3mf",profile:t,support:i=!0,filamentOrder:r,colors:o,side:a="base"}={},c=()=>{}){if(!["stl","3mf"].includes(e))throw Error("\u51FA\u529B\u5F62\u5F0F\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let u=e==="3mf",h={},d=[],p=new Set(u?n.flatMap(A=>[...new Set(A.colors)]):[]),m=[...new Set([...r||o||[],...p])].filter(A=>p.has(A)),g=pi(t);if(u&&(!m.length||m.length>4||m.some(A=>!/^#[0-9a-f]{6}$/i.test(A))))throw Error("\u30D5\u30A3\u30AE\u30E5\u30A2\u306E\u8272\u30921\u301C4\u8272\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let y="FORMA-"+(n.length===1?"\u56FA\u5B9A":"\u90E8\u5206\u53EF\u52D5")+"\u30D5\u30A3\u30AE\u30E5\u30A2",M=Fl(Oh(n,a),m.length>1),S=new Map(n.map((A,P)=>[A.key,P+1])),T=0;for(let A of M){let P=String(++T).padStart(2,"0"),C=A.map(D=>({...D,name:String(S.get(D.key)).padStart(2,"0")+" "+D.name})),F=m.filter(D=>A.some(O=>O.colors.includes(D)));c("\u5370\u5237\u30D7\u30EC\u30FC\u30C8\u3092\u4F5C\u6210\u4E2D\u3000"+T+" / "+M.length);let N=M.length>1?"Plate-"+P:y;h[N+"."+e]=u?g1(C,{bambuA1Mini:!0,filamentOrder:F,printProfile:g,figureSupports:!!i}).data:new Uint8Array(rl(C).buffer),d.push({plate:T,side:a,colors:F,units:C.map(({key:D,name:O,parent:k,instances:Y,rotation:V,translation:q})=>({key:D,name:O,parent:k,instances:Y,rotation:V,translation:q}))})}return M.length>1&&(h["Assembly.json"]=mn(JSON.stringify({units:"mm",plates:d},null,2)),h["Readme.txt"]=mn(`\uFEFF\u5404\u30D7\u30EC\u30FC\u30C8\u30921\u679A\u305A\u3064\u539F\u5BF8\u3067\u5370\u5237\u3057\u3066\u304F\u3060\u3055\u3044\u3002\r
`+d.map(A=>"Plate-"+String(A.plate).padStart(2,"0")+"\u3000"+A.units.map(P=>P.name).join("\u3001")+(u?"\u3000"+A.colors.join(" / "):"")).join(`\r
`)+`\r
\r
\u7403\u3092\u540C\u3058\u95A2\u7BC0\u306E\u53D7\u3051\u306B\u5DEE\u3057\u8FBC\u307F\u307E\u3059\u3002\r
`+n.filter(A=>A.parent).map(A=>A.name+" \u2192 "+n.find(P=>P.key===A.parent)?.name).join(`\r
`))),{data:M.length===1?Object.values(h)[0]:ul(h,{level:0}),name:y+(M.length>1?".zip":"."+e),manifest:d,palette:m}}async function T2(n,e,t,i){let{separate:r,format:o,colors:a}=t,c=await Mf(n,e,{separate:r,colors:o==="3mf"||o==="review"?a:null},i);return o==="review"?S1(c,t,i):E1(c,t,i)}var T1=W(()=>{Bf();y1();wf();ns();bf();w1();Dh()});ai();Ge();Gi();ai();var Qa=180/Math.PI,kb=[0,0,0],zb=n=>new B(...n.joint.spec.center);function lf(n){let e=un(n.joint.spec),t=new B(...e.n),i=new B().setComponent(cn(e.facing),e.facing[1]==="+"?1:-1);return[t.clone().cross(i),i,t]}var el=n=>new Qt().setFromRotationMatrix(n).normalize();function af(n,e,t){let[i,r,o]=lf(n),a=el(new Me().makeBasis(i,r,o.negate())),c=a.clone().invert().multiply(t.clone().invert()).multiply(e).multiply(a),u=new Jn().setFromQuaternion(c,"XYZ"),h=[u.x*Qa,u.y*Qa,-u.z*Qa].map(d=>Math.abs(d)<1e-8?0:Math.max(-90,Math.min(90,d)));if(![u.x,u.y,u.z].some(d=>Math.abs(d)*Qa>90.000001))return h}function uf(n,e=[]){if(!Array.isArray(e)||e.length>n.length||e.some(t=>!n.some(i=>i.joint&&i.key===t)))throw Error("\u56FA\u5B9A\u3059\u308B\u90E8\u4F4D\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return[...new Set(e)]}var cf=(n,e)=>n.elements.every((t,i)=>Math.abs(t-e.elements[i])<1e-5);function P0(n,e,t,i){let r=Tt(n,e.angles,e.lower),o=Tt(n,t.angles,t.lower);return i.every(a=>{let c=n.findIndex(u=>u.key===a);return c>=0&&cf(r[c],o[c])})}function ff(n,e){let t=n.find(a=>a.key===e),i=n.find(a=>a.key===t?.joint?.parent),r=n.find(a=>a.key===i?.joint?.parent),o=[r,i,t].map(a=>a?.joint?.spec.kind).join("/");return["shoulder/elbow/wrist","shoulder/elbow/ankle","hip/knee/ankle"].includes(o)?[r,i,t]:[t]}function Ub(n,e,t,i,r,o){let[a,c,u]=n.map(zb),[h,d,p]=n,[m,g,y]=n.map(V=>t[e.get(V.key)]),M=i[e.get(h.joint.parent)];if(!M)return;let S=a.clone().applyMatrix4(M),T=u.clone().applyMatrix4(y),E=T.clone().sub(S),A=E.length(),P=a.distanceTo(c),C=c.distanceTo(u);if(Math.min(A,P,C)<1e-5||A>P+C+1e-7||A<Math.abs(P-C)-1e-7)return;E.normalize();let F=(A*A+P*P-C*C)/(2*A),N=Math.sqrt(Math.max(0,P*P-F*F)),D=S.clone().addScaledVector(E,F),O=c.clone().applyMatrix4(m).sub(D).projectOnPlane(E);if(O.lengthSq()<1e-9&&O.copy(lf(d)[0]).transformDirection(m).cross(E).negate(),O.lengthSq()<1e-9&&O.copy(lf(d)[1]).transformDirection(m).cross(E),O.lengthSq()<1e-9)return;O.normalize();let k=(V,q,te,$,H)=>{let ae=te.clone().sub(q).transformDirection(V),fe=H.clone().sub($).normalize();return new Qt().setFromUnitVectors(ae,fe).multiply(el(V))},Y;for(let V of[1,-1]){let q=D.clone().addScaledVector(O,N*V),te=k(m,a,c,S,q),$=k(g,c,u,q,T),H=[af(h,te,el(M)),af(d,$,te),af(p,el(y),$)];if(H.some(fe=>!fe)||o&&H[1][0]*o<-1e-5)continue;let ae=H.reduce((fe,_e,xe)=>fe+_e.reduce((be,Se,Fe)=>be+(Se-(r[n[xe].key]||kb)[Fe])**2,0),0);(!Y||ae<Y.score)&&(Y={result:H,score:ae})}return Y?.result}function Hr(n,e,t,i=e.pinned){let r=uf(n,i);if(!r.length)return t;let o={...t.angles},a=new Map(n.map((d,p)=>[d.key,p])),c=Tt(n,e.angles,e.lower),u=Tt(n,o,t.lower),h=d=>{throw Error("\u300C"+n[a.get(d)].name+"\u300D\u3092\u56FA\u5B9A\u3067\u304D\u308B\u7BC4\u56F2\u3092\u8D85\u3048\u307E\u3059\u3002\u52D5\u304D\u3092\u5C0F\u3055\u304F\u3059\u308B\u304B\u3001\u56FA\u5B9A\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002")};for(let d of r){let p=a.get(d);if(cf(c[p],u[p]))continue;let m=ff(n,d);if(m.length!==3)continue;let g=Ub(m,a,c,u,e.angles,e.limits?.[m[1].key]);g||h(d),m.forEach((y,M)=>{o[y.key]=g[M]}),u=Tt(n,o,t.lower)}for(let d of r){let p=a.get(d);cf(c[p],u[p])||h(d)}return{...t,angles:o,pinned:r}}Ge();of();ai();var hf=new WeakMap;function C0(n){if(!hf.has(n)){let e=new Ht;e.setAttribute("position",new En(n.vertices,3)),e.setIndex(Array.from(n.triangles)),hf.set(n,new Vr(e,{targetLeafSize:4}))}return hf.get(n)}function I0({a:n,b:e,c:t},i){let r=e.x-n.x,o=e.y-n.y,a=e.z-n.z,c=t.x-n.x,u=t.y-n.y,h=t.z-n.z,d=o*h-a*u,p=a*c-r*h,m=r*u-o*c,g=-d*n.x-p*n.y-m*n.z,y=1e-10*(Math.abs(d)+Math.abs(p)+Math.abs(m)+1e-7),M=d*i.a.x+p*i.a.y+m*i.a.z+g,S=d*i.b.x+p*i.b.y+m*i.b.z+g,T=d*i.c.x+p*i.c.y+m*i.c.z+g;return M>y&&S>y&&T>y||M<-y&&S<-y&&T<-y}var Xb={intersectsTriangles:(n,e)=>!I0(n,e)&&!I0(e,n)&&n.intersectsTriangle(e)},F0=new WeakMap,R0=new WeakMap;function Vb(n,e,t,i,r){let o=F0.get(n);if(r&&o?.has(e))return o.get(e);let a=t.clone().invert().multiply(i),c=R0.get(n),u=c?.get(e);if(u&&a.elements.every((d,p)=>Math.abs(d-u.position[p])<1e-10))return u.hit;let h=C0(n).bvhcast(C0(e),a,Xb);return c||(c=new WeakMap,R0.set(n,c)),c.set(e,{position:a.elements,hit:h}),r&&(o||(o=new WeakMap,F0.set(n,o)),o.set(e,h)),h}var L0=n=>n.joint?n.key:n.owner||"main",N0=n=>n.pin&&T0.includes(n.key);function Wr(n,e,t=!1,i,r){let o=[],a=[],c=n.map((u,h)=>new Re().copy(u.box).applyMatrix4(e[h]));for(let u=0;u<n.length;u++)for(let h=u+1;h<n.length;h++){if(r&&!r(u,h))continue;let d=n[u],p=n[h];if(L0(d)===L0(p)||!c[u].intersectsBox(c[h]))continue;let m=e[u],g=e[h],y=m.equals(g),M=!y&&(N0(d)?d:N0(p)?p:null);if(!(t&&!M)&&Vb(d,p,m,g,y))if(i?.(u,h),M){let S=M===d?p:d;o.push({panel:M.key,mover:S.key,label:M.name+" \xD7 "+S.name})}else a.push(d.name+" \xD7 "+p.name)}return{wear:o,other:a}}Gi();var D0=n=>["elbow","knee"].includes(n?.joint?.spec.kind);function tl(n,e={}){if(!e||typeof e!="object"||Array.isArray(e)||Object.entries(e).some(([t,i])=>![1,-1].includes(i)||!n.some(r=>r.key===t&&D0(r))))throw Error("\u8098\u30FB\u819D\u306E\u66F2\u3052\u308B\u5411\u304D\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return{...e}}function Yr(n,e,t){for(let[i,r]of Object.entries(t||{}))if((e[i]?.[0]||0)*r<-1e-5){let o=n.find(a=>a.key===i);throw Error("\u300C"+o.name+"\u300D\u306E\u66F2\u3052\u308B\u5411\u304D\u304C\u9006\u3067\u3059\u3002\u89D2\u5EA6\u30920\xB0\u306B\u623B\u3059\u304B\u3001\u300C\u53EF\u52D5\u57DF\u300D\u3067\u5411\u304D\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}}function Zr(n,e,t){Yr(n,e,t);let i={...t};for(let r of n)if(D0(r)){let o=e[r.key]?.[0]||0;!i[r.key]&&Math.abs(o)>1e-5&&(i[r.key]=Math.sign(o))}return i}function Hb(n){let e=[];for(let{angle:t,state:i}of n){let r=e.at(-1);r?.state===i&&r.end===t-1?r.end=t:e.push({start:t,end:t,state:i})}return e}function*B0(n,e,t){let{joint:i,axis:r}=e,o=Number(r),a=fn(e.angles,n);if(!n.some(y=>y.joint&&y.key===i)||![0,1,2].includes(o))throw Error("\u8ABF\u3079\u308B\u95A2\u7BC0\u3068\u56DE\u8EE2\u8EF8\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");let c=tl(n,e.limits),u=new Set([i]);for(let y=-1;y!==u.size;){y=u.size;for(let M of n)u.has(M.joint?.parent||M.owner)&&u.add(M.key)}let h=n.map(y=>u.has(y.key)),d=!!e.pinned?.length,p=h.map(y=>y?i:"");if(d)for(let y of e.pinned){if(!u.has(y))continue;let M=ff(n,y);if(M.length===3)for(let[S,T]of n.entries()){let E=T.joint?T.key:T.owner;E===y?p[S]="":M.some(A=>A.key===E)&&(p[S]=E)}}let m=t||(y=>{let M=[];return Wr(n,Tt(n,y.angles,y.lower),!1,(S,T)=>{M.length<3&&M.push(n[S].name+" \xD7 "+n[T].name)},(S,T)=>p[S]!==p[T]),M}),g=[];for(let y=-90;y<=90;y++){let M=a[i]?.slice()||[0,0,0];M[o]=y;let S={...e,angles:{...a,[i]:M}},T="";try{Yr(n,S.angles,c),d&&(S=Hr(n,e,S),Yr(n,S.angles,c))}catch(P){T=P.message}let E=T?[]:m(S),A=T?"limited":E.length?"hit":"free";g.push({angle:y,state:A,reason:T||E.join("\u3001")}),yield{progress:(y+91)/181}}return{samples:g,bands:Hb(g)}}bf();wf();Ge();Ge();Gi();var pS=180/Math.PI,mS=n=>Math.max(-1,Math.min(1,n)),tm=n=>Math.atan2(Math.sin(n),Math.cos(n));function _S(n){let[e,t,i]=n.map(g=>un(g.joint.spec));if(![e,t,i].every(g=>g.axis==="z-"&&cn(g.facing)===cn(e.facing)))return;let r=cn(e.facing),o=(g,y)=>{let M=y.center[r]-g.center[r],S=g.center[2]-y.center[2];return{d:Math.hypot(M,S),t:Math.atan2(M,S),w:S,u:M}},a=o(e,t),c=o(t,i),u=o(e,i);if(a.w<=.1||c.w<=.1)return;let h=[e,t,i].map(g=>g.facing[1]==="+"?1:-1),d=Math.abs(c.t-a.t)>1e-4?Math.sign(c.t-a.t):h[1],p=n.map(g=>g.key);function m(g,y){if(g===0)return[0,0,0];let M=u.w-g,S=Math.hypot(M,u.u);if(M<=0||S<Math.abs(a.d-c.d)||S>a.d+c.d+1e-7)return;let T=y?h[1]*y:d;if(Math.abs(c.t-a.t)>1e-4&&T!==d)return;let E=T*Math.acos(mS((S*S-a.d*a.d-c.d*c.d)/(2*a.d*c.d))),A=Math.atan2(u.u,M)-Math.atan2(c.d*Math.sin(E),a.d+c.d*Math.cos(E)),P=tm(A-a.t),C=tm(E-c.t+a.t),F=[P,C,-P-C].map((N,D)=>pS*N*h[D]);return F.every(N=>Number.isFinite(N)&&Math.abs(N)<=90)?F:null}return{keys:p,height:u.w,root:new B(...e.center),angles:m}}function nm(n){let e=new Map(n.map(y=>[y.key,y])),t=[];if(n.some(y=>y.base))return null;for(let y of n){if(y.joint?.spec.kind!=="ankle")continue;let M=e.get(y.joint.parent),S=e.get(M?.joint?.parent);if(!M?.joint||!S?.joint||S.joint.parent!=="main")return null;let T=S.joint.spec.kind+"-"+M.joint.spec.kind;if(!["hip-knee","shoulder-elbow"].includes(T))return null;let E=_S([S,M,y]);if(!E)return null;t.push(E)}if(!t.length)return null;let i=new Set(t.flatMap(y=>y.keys));if(i.size!==t.length*3)return null;let o=t.some(y=>e.get(y.keys[0]).joint.spec.kind==="shoulder")?["hip","knee","shoulder","elbow"]:["hip","knee"];if(n.some(y=>o.includes(y.joint?.spec.kind)&&!i.has(y.key)))return null;let a=t.map(y=>e.get(y.keys[2]).box?.min.z),c=Math.min(...a),u=e.get("main")?.box?.min.z;if(Number.isFinite(c)&&a.some(y=>y>c+1e-4))return null;let h=t.reduce((y,M)=>y.add(M.root),new B).multiplyScalar(1/t.length),d=0,p=Math.min(...t.map(y=>y.height));Number.isFinite(u-c)&&(p=Math.min(p,Math.max(0,u-c)));for(let y=0;y<28;y++){let M=(d+p)/2;t.every(S=>S.angles(M))?d=M:p=M}let m=Math.floor(d*10)/10;if(m<=0)return null;function g(y,M,S={}){if(!Number.isFinite(M)||M<0||M>m+1e-8)throw Error("\u8DB3\u88CF\u3092\u56FA\u5B9A\u3067\u304D\u308B\u9AD8\u3055\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let T={...y};for(let E of t){let A=E.angles(M,S[E.keys[1]]);if(!A)throw Error("\u8DB3\u88CF\u306E\u4F4D\u7F6E\u3092\u4FDD\u3066\u307E\u305B\u3093\u3002\u4E0B\u3052\u308B\u91CF\u304B\u3001\u8098\u30FB\u819D\u306E\u66F2\u3052\u308B\u5411\u304D\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");for(let P=0;P<3;P++)T[E.keys[P]]=[A[P],0,0]}return{angles:T,lower:M,lock:!0}}return{keys:i,center:h,count:t.length,max:m,solve:g}}ai();Ge();Ge();Gi();ai();function im(n){let e=new Set(n.filter(r=>r.joint).map(r=>r.joint.parent)),t=new Map(n.map(r=>[r.key,r])),i=[];for(let[r,o]of n.entries()){if(!o.joint||e.has(o.key))continue;let a=un(o.joint.spec);if(!["shoulder","hip","elbow","knee","wrist","ankle"].includes(a.kind))continue;let c=[];for(let M=o;M?.joint&&c.length<4&&["shoulder","hip","elbow","knee","wrist","ankle"].includes(M.joint.spec.kind);M=t.get(M.joint.parent))c.unshift(M);let u=o.vertices,h=new B(...a.n),d=new B(...a.center),p=new B,m=new B,g=0;for(let M=0;M<u.length;M+=3)g=Math.max(g,p.fromArray(u,M).sub(d).dot(h));let y=0;for(let M=0;M<u.length;M+=3)p.fromArray(u,M).sub(d).dot(h)>=g*.62&&(m.add(p.add(d)),y++);!y||g<.1||(m.multiplyScalar(1/y),i.push({index:r,part:o,chain:c,tip:m}))}return i}function rm(n,e,t=im(n)){if(!Array.isArray(e)||e.length>t.length||new Set(e.map(i=>i?.key)).size!==e.length)throw Error("\u6301\u3061\u7269\u306F\u624B\u8DB3\u306E\u5148\u3054\u3068\u306B1\u500B\u305A\u3064\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return e.map(i=>{let r=t.find(o=>o.part.key===i?.key);if(!r||!Number.isFinite(i.grams)||i.grams<=0||i.grams>1e5||!Array.isArray(i.offset)||i.offset.length!==3||i.offset.some(o=>!Number.isFinite(o)||Math.abs(o)>1e4))throw Error("\u6301\u3064\u90E8\u4F4D\u3001\u91CD\u3055\uFF080\u3088\u308A\u5927\u304D\u304F100000 g\u307E\u3067\uFF09\u3001\u91CD\u5FC3\u306E\u305A\u308C\uFF08\xB110000 mm\uFF09\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return{index:r.index,grams:i.grams,at:r.tip.clone().add(new B(...i.offset)),origin:r.tip}})}function sm(n,e){let t=new B,i=0,r=n.map(({index:o,grams:a,at:c,origin:u})=>{let h=c.clone().applyMatrix4(e[o]);return t.addScaledVector(h,a),i+=a,{index:o,grams:a,point:h.toArray(),from:u.clone().applyMatrix4(e[o]).toArray()}});return{load:i,at:t.divideScalar(i||1).toArray(),payload:r}}var Vs=(n,e,t)=>Number.isFinite(n)&&n>=e&&n<=t,gS=(n,e,t)=>Math.min(t,Math.max(e,n));function yS(n){let{density:e=1.27,shell:t=1.2,fill:i=100,rows:r=[]}=n||{};if(!Vs(e,.1,25)||!Vs(t,.1,10)||!Vs(i,0,100)||!Array.isArray(r)||r.length>256||r.some(o=>!o||typeof o.part!="string"||o.part.length>250||o.grams!=null&&!Vs(o.grams,.001,1e6)||o.fill!=null&&!Vs(o.fill,0,100)))throw Error("\u5BC6\u5EA6 0.1\u301C25\u3001\u5916\u58C1 0.1\u301C10 mm\u3001\u5145\u586B\u7387 0\u301C100%\u3001\u5B9F\u6E2C 0.001 g \u4EE5\u4E0A\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return{density:e,shell:t,fill:i,rows:r}}function om({vertices:n,triangles:e}){let t=0;for(let i=0;i<e.length;i+=3){let r=e[i]*3,o=e[i+1]*3,a=e[i+2]*3,c=n[o]-n[r],u=n[o+1]-n[r+1],h=n[o+2]-n[r+2],d=n[a]-n[r],p=n[a+1]-n[r+1],m=n[a+2]-n[r+2];t+=Math.hypot(u*m-h*p,h*d-c*m,c*p-u*d)/2}return t}function am(n,e){let{density:t,shell:i,fill:r,rows:o}=yS(e),a=new Map(o.map(d=>[d.part,d])),c=new Map,u=0,h=0;for(let d of n){let p=a.get(d.id),m=3*d.volume/d.area,y=1-gS(1-i/m,0,1)**3*(1-(p?.fill??r)/100),M=p?.grams??d.volume*y*t/1e3;if(!(M>0)||!Number.isFinite(M))throw Error("\u90E8\u54C1\u306E\u4F53\u7A4D\u3068\u91CD\u3055\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");h+=M,p?.grams&&u++,c.set(d.id,M)}return{weights:c,total:h,measured:u}}Ge();Ge();var lm=(n,e,t)=>(e[0]-n[0])*(t[1]-n[1])-(e[1]-n[1])*(t[0]-n[0]);function xS(n){let e=[...n].sort((i,r)=>i[0]-r[0]||i[1]-r[1]);function t(i){let r=[];for(let o of i){for(;r.length>=2&&lm(r.at(-2),r.at(-1),o)<=1e-9;)r.pop();r.push(o)}return r}return e.length<2?e:[...t(e).slice(0,-1),...t(e.reverse()).slice(0,-1)]}var sl=(n,e)=>new B(n[e*3],n[e*3+1],n[e*3+2]);function cm({vertices:n,triangles:e}){let t=sl(n,0),i=new B,r=0,o=1/0;for(let d=0;d<n.length;d+=3)o=Math.min(o,n[d+2]);for(let d=0;d<e.length;d+=3){let p=sl(n,e[d]).sub(t),m=sl(n,e[d+1]).sub(t),g=sl(n,e[d+2]).sub(t),y=p.dot(m.clone().cross(g))/6;r+=y,i.addScaledVector(p.add(m).add(g),y/4)}if(Math.abs(r)<1e-9)throw Error("\u4F53\u7A4D\u3092\u6C42\u3081\u3089\u308C\u307E\u305B\u3093\u3002");i.divideScalar(r).add(t);let a=[];for(let d=0;d<n.length;d+=3)n[d+2]-o<.025&&a.push([n[d],n[d+1],o]);let c=xS(a),u=1/0,h=null;if(c.length>=3)for(let d=0;d<c.length;d++){let p=c[d],m=c[(d+1)%c.length],g=lm(p,m,[i.x,i.y])/Math.hypot(m[0]-p[0],m[1]-p[1]);g<u&&(u=g,h=[p,m])}return{center:i.toArray(),volume:Math.abs(r),z:o,hull:c,margin:Number.isFinite(u)?u:null,edge:h}}var um=([n,e],[t,i],[r,o])=>(t-n)*(o-e)-(i-e)*(r-n);function vS(n){let e=n.slice().sort((r,o)=>r[0]-o[0]||r[1]-o[1]),t=e.filter((r,o)=>!o||Math.hypot(r[0]-e[o-1][0],r[1]-e[o-1][1])>1e-6);if(t.length<3)return t;let i=r=>{let o=[];for(let a of r){for(;o.length>1&&um(o.at(-2),o.at(-1),a)<=1e-8;)o.pop();o.push(a)}return o.pop(),o};return[...i(t),...i(t.reverse())]}function Ef(n,{up:e="+Z",density:t=1.24,weights:i=new Map,load:r=0,at:o}={}){if(!n.length||!/^[-+][XYZ]$/.test(e)||!Number.isFinite(t)||t<=0||!Number.isFinite(r)||r<0||r>0&&(!Array.isArray(o)||o.length!==3||!o.every(Number.isFinite)))throw Error("\u5BFE\u8C61\u306E\u90E8\u54C1\u3001\u91CD\u3055\u3001\u8377\u91CD\u70B9\u306E\u4F4D\u7F6E\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let a="XYZ".indexOf(e[1]),c=(a+1)%3,u=(a+2)%3,h=e[0]==="-"?-1:1,d=[0,0,0],p=[],m=1/0,g=0;for(let O of n){let k=O.vertices,Y=i.get(O.id)??O.volume*t/1e3;if(!O.center?.every(Number.isFinite)||!(Y>0)||!Number.isFinite(Y))throw Error("\u90E8\u54C1\u3054\u3068\u306E\u91CD\u3055\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");g+=Y;for(let V=0;V<3;V++)d[V]+=O.center[V]*Y;p.push({id:O.id,mass:Y});for(let V=a;V<k.length;V+=3)m=Math.min(m,h*k[V])}if(r>0){g+=r;for(let O=0;O<3;O++)d[O]+=o[O]*r}for(let O=0;O<3;O++)d[O]/=g;let y=[],M=[];for(let O of n){let k=O.vertices,Y=y.length;for(let V=0;V<k.length;V+=3)k[V+a]*h<=m+1e-4&&y.push([k[V+c],k[V+u]]);y.length>Y&&M.push(O.id)}let S=vS(y),T=[...d];T[a]=m*h;let E=O=>{let k=[...T];return k[c]=O[0],k[u]=O[1],k},A=d[a]*h-m,P={contacts:M,center:d,projection:T,height:A,total:g,summary:p,polygon:S.map(E),stable:!1};if(S.length<3||A<=0)return{...P,reason:S.length<3?"\u9762\u3067\u652F\u3048\u3089\u308C\u3066\u3044\u307E\u305B\u3093\u3002":"\u91CD\u5FC3\u304C\u5E8A\u4EE5\u4E0B\u3067\u3059\u3002\u8377\u91CD\u70B9\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002"};let C=1/0,F;for(let O=0;O<S.length;O++){let k=S[O],Y=S[(O+1)%S.length],V=Y[0]-k[0],q=Y[1]-k[1],te=Math.hypot(V,q),$=um(k,Y,[d[c],d[u]])/te;$<C&&(C=$,F=[0,0,0],F[c]=q/te,F[u]=-V/te)}let N=Math.atan2(Math.max(0,C),A)*180/Math.PI,D=F.map((O,k)=>Math.abs(O)<.01?"":(O>0?"+":"\u2212")+"XYZ"[k]).filter(Boolean).join("\u3001");return{...P,margin:C,outward:F,angle:N,direction:D,stable:C>1e-6}}function fm(n,e=()=>null,t=()=>null){let i=n.map(d=>{let p=cm(d);return{id:d.id,name:d.name,area:om(d),volume:p.volume,origin:new B(...p.center),center:[],vertices:[]}}),r=new B,o,a,c,u,h=d=>{let p=1/0;for(let[T,E]of i.entries()){let{vertices:A}=n[T],P=d[T],C=P.elements;r.copy(E.origin).applyMatrix4(P).toArray(E.center),E.vertices.length=0;let F=1/0;for(let N=0;N<A.length;N+=3){let D=C[2]*A[N]+C[6]*A[N+1]+C[10]*A[N+2]+C[14];D<F&&(F=D)}E.floor=F,p=Math.min(p,F)}for(let[T,E]of i.entries()){if(E.floor>p+1e-4)continue;let A=n[T].vertices,P=d[T],C=P.elements;for(let F=0;F<A.length;F+=3)C[2]*A[F]+C[6]*A[F+1]+C[10]*A[F+2]+C[14]<=p+1e-4&&(r.fromArray(A,F).applyMatrix4(P),E.vertices.push(r.x,r.y,r.z))}let m=e();o!==m&&(o=m,a=m?am(i,m):null);let g=t();g!==c&&(u=g?.length?rm(n,g):[],c=g);let y=u?.length?sm(u,d):null,M=Ef(i,a||void 0),S=y?Ef(i,{...a,...y}):M;return{...S,...y?{...y,unloaded:M}:{},custom:!!a,measured:a?.measured,floor:p,names:n.filter(T=>S.contacts.includes(T.id)).map(T=>T.name)}};return h.bodies=i,h}var ol=[0,0,0];function MS(n,e,t){if(!Array.isArray(e)||e.length<2||e.length>17)throw Error("\u3064\u306A\u3050\u30DD\u30FC\u30BA\u30922\u301C17\u500B\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");let i=e.map(h=>{let d=fn(h.angles,n),p=h.lower??0;if(!Number.isFinite(p)||p<0||p>1e4)throw Error("\u8170\u3092\u4E0B\u3052\u308B\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(h.limits&&Yr(n,d,tl(n,h.limits)),h.lock&&!t)throw Error("\u8DB3\u88CF\u3092\u56FA\u5B9A\u3067\u304D\u308B\u811A\u304C\u3042\u308A\u307E\u305B\u3093\u3002");return{...h,angles:d,lower:p,pinned:uf(n,h.pinned)}}),r=n.filter(h=>h.joint).map(h=>h.key),o=(h,d)=>Math.max(Math.abs(h.lower-d.lower),...r.flatMap(p=>(h.angles[p]||ol).map((m,g)=>Math.abs(m-(d.angles[p]||ol)[g])))),a=i.slice(1).map((h,d)=>{let p=i[d],m=p.lock&&h.lock,g=m?Zr(n,h.angles,Zr(n,p.angles,p.limits)):p.limits,y=p.pinned.filter(T=>h.pinned.includes(T)&&P0(n,p,h,[T])),M=!!p.lock!=!!h.lock||p.pinned.length!==y.length||h.pinned.length!==y.length;return{a:p,b:h,at:T=>{if(T<=0)return p;if(T>=1)return h;let E=T*T*(3-2*T),A={},P=p.lower+(h.lower-p.lower)*E;for(let F of r)A[F]=(p.angles[F]||ol).map((N,D)=>N+((h.angles[F]||ol)[D]-N)*E);let C={joint:p.joint,axis:p.axis,pinned:y,...m?t.solve(A,P,g):{angles:A,lower:P,lock:!1}};return y.length?Hr(n,p,C,y):C},pins:y,released:M,length:o(p,h)}}),c=a.length;return{segments:a,distance:o,end:c,at:h=>{if(!Number.isFinite(h))throw Error("\u518D\u751F\u4F4D\u7F6E\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let d=Math.max(0,Math.min(c-1,Math.floor(h)));return a[d].at(h-d)}}}function*hm(n,e,t,i,r,o){let a=MS(n,e,t),c=r?null:fm(n,()=>i,()=>o),u=r||(p=>{let m=Tt(n,p.angles,p.lower),g=c(m),y=[];return Wr(n,m,!1,(M,S)=>{y.length<4&&y.push(n[M].name+" \xD7 "+n[S].name)}),{hits:y,risk:g.stable?g.angle<6?"near":"":"fall",margin:g.margin}}),h=a.at(0),d=[{t:0,...u(h)}];for(let[p,m]of a.segments.entries()){let g=Math.max(20,Math.ceil(m.length*1.5)),y=0;for(let M=1;M<=g;M++){let S=M/g;for(;y<S-1e-12;){let T=S,E=m.at(T);for(;a.distance(h,E)>1.00001;){if(T-y<1e-10)throw Error("\u533A\u9593 "+(p+1)+" \u3067\u56FA\u5B9A\u4F4D\u7F6E\u3092\u4FDD\u3063\u305F\u307E\u307E\u6ED1\u3089\u304B\u306B\u52D5\u304B\u305B\u307E\u305B\u3093\u3002\u9593\u306E\u59FF\u52E2\u3092\u8FFD\u52A0\u3059\u308B\u304B\u56FA\u5B9A\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002");T=(y+T)/2,E=m.at(T)}if(y=T,h=E,d.push({t:p+y,...u(E)}),d.length>9e3)throw Error("\u5909\u5316\u304C\u5927\u304D\u3044\u305F\u3081\u3001\u30DD\u30FC\u30BA\u6570\u3092\u6E1B\u3089\u3057\u3066\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");yield{progress:(p+y)/a.end}}}}return{frames:d}}ai();function bS(n,e){let t=new Map;return Wr(n,Tt(n,e.angles,e.lower),!1,(i,r)=>t.set(i+","+r,n[i].name+" \xD7 "+n[r].name)),t}var al=[0,0,0];function*dm(n,e,t,i,r=o=>bS(n,o)){let o=fn(e.angles,n),a=fn(t.angles,n),c=[...new Set([...Object.keys(o),...Object.keys(a)])],u=e.lock&&t.lock,h=u?Zr(n,a,Zr(n,o,e.limits)):e.limits;function d(E){let A={},P=(e.lower||0)*(1-E)+(t.lower||0)*E;for(let F of c)A[F]=(o[F]||al).map((N,D)=>N+((a[F]||al)[D]-N)*E);let C=u?i.solve(A,P,h):{angles:A,lower:P,lock:!1};return e.pinned?.length?Hr(n,e,C):C}let p=(E,A)=>Math.max(Math.abs((E.lower||0)-(A.lower||0)),...c.flatMap(P=>(E.angles[P]||al).map((C,F)=>Math.abs((A.angles[P]||al)[F]-C)))),m=p(e,t);if(m<1e-8)return{pose:t};let g=r(e),y=E=>{let A=r(E);for(let[P,C]of A)if(!g.has(P))return C;for(let P of g.keys())A.has(P)||g.delete(P)},M=Math.ceil(m),S=0,T=e;for(let E=1;E<=M;E++){let A=E/M;for(;S<A-1e-12;){let P=A,C=P===1?t:d(P);for(;p(T,C)>1.00001&&P-S>1e-10;)P=(S+P)/2,C=d(P);let F=y(C);if(F){for(;p(T,C)>.09999&&P-S>1e-10;){let N=(S+P)/2,D=d(N),O=y(D);O?(P=N,C=D,F=O):(S=N,T=D),yield{progress:S}}return{pose:T,hit:F}}S=P,T=C,yield{progress:S}}}return{pose:t}}var rs,Gh,kh;self.onmessage=async({data:n})=>{let{id:e,kind:t}=n;kh=e;try{if(t==="start"){rs=n.parts;for(let i of rs)i.box=new Re().setFromArray(i.vertices);Gh=nm(rs)}else if(t==="cast"){let{makeFigure:i}=await Promise.resolve().then(()=>(T1(),A1)),r=await i(n.parts,n.pose,n.options,o=>postMessage({stage:o}));postMessage({figure:r},r.data?[r.data.buffer]:[])}else if(t==="print"){let i=await em(n.parts,n.pose,o=>postMessage({stage:o})),r=rl([i]).buffer;postMessage({output:r},[r])}else if(t==="stop"||t==="travel"||t==="range"){let i=performance.now(),r=t==="range"?B0(rs,n.pose):t==="travel"?hm(rs,n.poses,Gh,n.weights,void 0,n.payload):dm(rs,n.from,n.to,Gh);for(;kh===e;){let o=r.next();if(o.done){postMessage({id:e,result:o.value});return}performance.now()-i>=45&&(postMessage({id:e,progress:Math.round(o.value.progress*100)}),await new Promise(a=>setTimeout(a,0)),i=performance.now())}}}catch(i){kh===e&&postMessage({id:e,error:i.message||"\u59FF\u52E2\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002"})}};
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
