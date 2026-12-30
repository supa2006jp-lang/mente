var Na=1;var Da=3,Mr=0,to=1,Sr=2;var Is=0,Ls=1,Ns=2,Ds=3,Us=4,Fs=5,Bs=6,Os=7,Ua=0,Fa=1,Ba=2;var eo=1,no=2,io=3,ro=4,so=5,oo=6,ao=7;var co=300,Oa=301,lo=302;var za=306,zs=1e3,li=1001,ks=1002;var ka=1006;var Va=1008;var Ga=1009;var Ha=1015;var Wa=1023;var fi=2300,ir=2301,er=2302,Vs=2303,Gs=2400,Hs=2401,Ws=2402;var uo="",ie="srgb",Xs="srgb-linear",qs="linear",nr="srgb";var Xa=35044;var ui=2e3,Ys=2001;function ih(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function rh(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function $s(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}var ma={},rr=null;function qa(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ot(...s){s=qa(s);let t="THREE."+s.shift();if(rr)rr("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Pt(...s){s=qa(s);let t="THREE."+s.shift();if(rr)rr("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Rn(...s){let t=s.join(" ");t in ma||(ma[t]=!0,Ot(...s))}var sh={[Is]:Ls,[Ns]:Bs,[Us]:Os,[Ds]:Fs,[Ls]:Is,[Bs]:Ns,[Os]:Us,[Fs]:Ds},en=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,t);t.target=null}}},Vt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Em=Math.PI/180,oh=180/Math.PI;function br(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Vt[s&255]+Vt[s>>8&255]+Vt[s>>16&255]+Vt[s>>24&255]+"-"+Vt[t&255]+Vt[t>>8&255]+"-"+Vt[t>>16&15|64]+Vt[t>>24&255]+"-"+Vt[e&63|128]+Vt[e>>8&255]+"-"+Vt[e>>16&255]+Vt[e>>24&255]+Vt[n&255]+Vt[n>>8&255]+Vt[n>>16&255]+Vt[n>>24&255]).toLowerCase()}function ot(s,t,e){return Math.max(t,Math.min(e,s))}function ah(s,t){return(s%t+t)%t}function us(s,t,e){return(1-e)*s+e*t}function ri(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:case Uint8ClampedArray:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Jt(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var Mt=class s{static{s.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ot(this.x,t.x,e.x),this.y=ot(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ot(this.x,t,e),this.y=ot(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ot(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*i+t.x,this.y=r*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Te=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,o,a){let c=n[i+0],l=n[i+1],u=n[i+2],h=n[i+3],f=r[o+0],m=r[o+1],g=r[o+2],x=r[o+3];if(h!==x||c!==f||l!==m||u!==g){let M=c*f+l*m+u*g+h*x;M<0&&(f=-f,m=-m,g=-g,x=-x,M=-M);let w=1-a;if(M<.9995){let _=Math.acos(M),v=Math.sin(_);w=Math.sin(w*_)/v,a=Math.sin(a*_)/v,c=c*w+f*a,l=l*w+m*a,u=u*w+g*a,h=h*w+x*a}else{c=c*w+f*a,l=l*w+m*a,u=u*w+g*a,h=h*w+x*a;let _=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=_,l*=_,u*=_,h*=_}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,r,o){let a=n[i],c=n[i+1],l=n[i+2],u=n[i+3],h=r[o],f=r[o+1],m=r[o+2],g=r[o+3];return t[e]=a*g+u*h+c*m-l*f,t[e+1]=c*g+u*f+l*h-a*m,t[e+2]=l*g+u*m+a*f-c*h,t[e+3]=u*g-a*h-c*f-l*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(i/2),h=a(r/2),f=c(n/2),m=c(i/2),g=c(r/2);switch(o){case"XYZ":this._x=f*u*h+l*m*g,this._y=l*m*h-f*u*g,this._z=l*u*g+f*m*h,this._w=l*u*h-f*m*g;break;case"YXZ":this._x=f*u*h+l*m*g,this._y=l*m*h-f*u*g,this._z=l*u*g-f*m*h,this._w=l*u*h+f*m*g;break;case"ZXY":this._x=f*u*h-l*m*g,this._y=l*m*h+f*u*g,this._z=l*u*g+f*m*h,this._w=l*u*h-f*m*g;break;case"ZYX":this._x=f*u*h-l*m*g,this._y=l*m*h+f*u*g,this._z=l*u*g-f*m*h,this._w=l*u*h+f*m*g;break;case"YZX":this._x=f*u*h+l*m*g,this._y=l*m*h+f*u*g,this._z=l*u*g-f*m*h,this._w=l*u*h-f*m*g;break;case"XZY":this._x=f*u*h-l*m*g,this._y=l*m*h-f*u*g,this._z=l*u*g+f*m*h,this._w=l*u*h+f*m*g;break;default:Ot("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],f=n+a+h;if(f>0){let m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(u-c)*m,this._y=(r-l)*m,this._z=(o-i)*m}else if(n>a&&n>h){let m=2*Math.sqrt(1+n-a-h);this._w=(u-c)/m,this._x=.25*m,this._y=(i+o)/m,this._z=(r+l)/m}else if(a>h){let m=2*Math.sqrt(1+a-n-h);this._w=(r-l)/m,this._x=(i+o)/m,this._y=.25*m,this._z=(c+u)/m}else{let m=2*Math.sqrt(1+h-n-a);this._w=(o-i)/m,this._x=(r+l)/m,this._y=(c+u)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ot(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+o*a+i*l-r*c,this._y=i*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-i*a,this._w=o*u-n*a-i*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,i=-i,r=-r,o=-o,a=-a);let c=1-e;if(a<.9995){let l=Math.acos(a),u=Math.sin(l);c=Math.sin(c*l)/u,e=Math.sin(e*l)/u,this._x=this._x*c+n*e,this._y=this._y*c+i*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+i*e,this._z=this._z*c+r*e,this._w=this._w*c+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class s{static{s.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ga.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ga.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*i-a*n),u=2*(a*e-r*i),h=2*(r*n-o*e);return this.x=e+c*l+o*h-a*u,this.y=n+c*u+a*l-r*h,this.z=i+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ot(this.x,t.x,e.x),this.y=ot(this.y,t.y,e.y),this.z=ot(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ot(this.x,t,e),this.y=ot(this.y,t,e),this.z=ot(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=i*c-r*a,this.y=r*o-n*c,this.z=n*a-i*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return hs.copy(this).projectOnVector(t),this.sub(hs)}reflect(t){return this.sub(hs.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ot(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},hs=new C,ga=new Te,st=class s{static{s.prototype.isMatrix3=!0}constructor(t,e,n,i,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,c,l)}set(t,e,n,i,r,o,a,c,l){let u=this.elements;return u[0]=t,u[1]=i,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],f=n[2],m=n[5],g=n[8],x=i[0],M=i[3],w=i[6],_=i[1],v=i[4],S=i[7],T=i[2],R=i[5],P=i[8];return r[0]=o*x+a*_+c*T,r[3]=o*M+a*v+c*R,r[6]=o*w+a*S+c*P,r[1]=l*x+u*_+h*T,r[4]=l*M+u*v+h*R,r[7]=l*w+u*S+h*P,r[2]=f*x+m*_+g*T,r[5]=f*M+m*v+g*R,r[8]=f*w+m*S+g*P,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-n*r*u+n*a*c+i*r*l-i*o*c}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,f=a*c-u*r,m=l*r-o*c,g=e*h+n*f+i*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=h*x,t[1]=(i*l-u*n)*x,t[2]=(a*n-i*o)*x,t[3]=f*x,t[4]=(u*e-i*c)*x,t[5]=(i*r-a*e)*x,t[6]=m*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-i*l,i*c,-i*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return Rn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(fs.makeScale(t,e)),this}rotate(t){return Rn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(fs.makeRotation(-t)),this}translate(t,e){return Rn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(fs.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},fs=new st,_a=new st().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),xa=new st().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ch(){let s={enabled:!0,workingColorSpace:Xs,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===nr&&(i.r=we(i.r),i.g=we(i.g),i.b=we(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===nr&&(i.r=Pn(i.r),i.g=Pn(i.g),i.b=Pn(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===uo?qs:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,r){return Rn("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(i,r)},toWorkingColorSpace:function(i,r){return Rn("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(i,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Xs]:{primaries:t,whitePoint:n,transfer:qs,toXYZ:_a,fromXYZ:xa,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ie},outputColorSpaceConfig:{drawingBufferColorSpace:ie}},[ie]:{primaries:t,whitePoint:n,transfer:nr,toXYZ:_a,fromXYZ:xa,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ie}}}),s}var ne=ch();function we(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Pn(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var gn,sr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{gn===void 0&&(gn=$s("canvas")),gn.width=t.width,gn.height=t.height;let i=gn.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=gn}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=$s("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=we(r[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(we(e[n]/255)*255):e[n]=we(e[n]);return{data:e,width:t.width,height:t.height}}else return Ot("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},lh=0,or=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:lh++}),this.uuid=br(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(ds(i[o].image)):r.push(ds(i[o]))}else r=ds(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function ds(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?sr.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ot("Texture: Unable to serialize Texture."),{})}var uh=0,ps=new C,In=class s extends en{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=li,i=li,r=ka,o=Va,a=Wa,c=Ga,l=s.DEFAULT_ANISOTROPY,u=uo){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:uh++}),this.uuid=br(),this.name="",this.source=new or(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Mt(0,0),this.repeat=new Mt(1,1),this.center=new Mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new st,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(ps).x}get height(){return this.source.getSize(ps).y}get depth(){return this.source.getSize(ps).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ot(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ot(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==co)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case zs:t.x=t.x-Math.floor(t.x);break;case li:t.x=t.x<0?0:1;break;case ks:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case zs:t.y=t.y-Math.floor(t.y);break;case li:t.y=t.y<0?0:1;break;case ks:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};In.DEFAULT_IMAGE=null;In.DEFAULT_MAPPING=co;In.DEFAULT_ANISOTROPY=1;var Ln=class s{static{s.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,c=t.elements,l=c[0],u=c[4],h=c[8],f=c[1],m=c[5],g=c[9],x=c[2],M=c[6],w=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-x)<.01&&Math.abs(g-M)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+x)<.1&&Math.abs(g+M)<.1&&Math.abs(l+m+w-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(l+1)/2,S=(m+1)/2,T=(w+1)/2,R=(u+f)/4,P=(h+x)/4,L=(g+M)/4;return v>S&&v>T?v<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(v),i=R/n,r=P/n):S>T?S<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(S),n=R/i,r=L/i):T<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(T),n=P/r,i=L/r),this.set(n,i,r,e),this}let _=Math.sqrt((M-g)*(M-g)+(h-x)*(h-x)+(f-u)*(f-u));return Math.abs(_)<.001&&(_=1),this.x=(M-g)/_,this.y=(h-x)/_,this.z=(f-u)/_,this.w=Math.acos((l+m+w-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ot(this.x,t.x,e.x),this.y=ot(this.y,t.y,e.y),this.z=ot(this.z,t.z,e.z),this.w=ot(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ot(this.x,t,e),this.y=ot(this.y,t,e),this.z=ot(this.z,t,e),this.w=ot(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var ft=class s{static{s.prototype.isMatrix4=!0}constructor(t,e,n,i,r,o,a,c,l,u,h,f,m,g,x,M){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,c,l,u,h,f,m,g,x,M)}set(t,e,n,i,r,o,a,c,l,u,h,f,m,g,x,M){let w=this.elements;return w[0]=t,w[4]=e,w[8]=n,w[12]=i,w[1]=r,w[5]=o,w[9]=a,w[13]=c,w[2]=l,w[6]=u,w[10]=h,w[14]=f,w[3]=m,w[7]=g,w[11]=x,w[15]=M,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/_n.setFromMatrixColumn(t,0).length(),r=1/_n.setFromMatrixColumn(t,1).length(),o=1/_n.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let f=o*u,m=o*h,g=a*u,x=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=m+g*l,e[5]=f-x*l,e[9]=-a*c,e[2]=x-f*l,e[6]=g+m*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*u,m=c*h,g=l*u,x=l*h;e[0]=f+x*a,e[4]=g*a-m,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=m*a-g,e[6]=x+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*u,m=c*h,g=l*u,x=l*h;e[0]=f-x*a,e[4]=-o*h,e[8]=g+m*a,e[1]=m+g*a,e[5]=o*u,e[9]=x-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*u,m=o*h,g=a*u,x=a*h;e[0]=c*u,e[4]=g*l-m,e[8]=f*l+x,e[1]=c*h,e[5]=x*l+f,e[9]=m*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,m=o*l,g=a*c,x=a*l;e[0]=c*u,e[4]=x-f*h,e[8]=g*h+m,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=m*h+g,e[10]=f-x*h}else if(t.order==="XZY"){let f=o*c,m=o*l,g=a*c,x=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=f*h+x,e[5]=o*u,e[9]=m*h-g,e[2]=g*h-m,e[6]=a*u,e[10]=x*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(hh,t,fh)}lookAt(t,e,n){let i=this.elements;return Kt.subVectors(t,e),Kt.lengthSq()===0&&(Kt.z=1),Kt.normalize(),Ne.crossVectors(n,Kt),Ne.lengthSq()===0&&(Math.abs(n.z)===1?Kt.x+=1e-4:Kt.z+=1e-4,Kt.normalize(),Ne.crossVectors(n,Kt)),Ne.normalize(),Hi.crossVectors(Kt,Ne),i[0]=Ne.x,i[4]=Hi.x,i[8]=Kt.x,i[1]=Ne.y,i[5]=Hi.y,i[9]=Kt.y,i[2]=Ne.z,i[6]=Hi.z,i[10]=Kt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],f=n[9],m=n[13],g=n[2],x=n[6],M=n[10],w=n[14],_=n[3],v=n[7],S=n[11],T=n[15],R=i[0],P=i[4],L=i[8],O=i[12],N=i[1],k=i[5],F=i[9],z=i[13],Y=i[2],$=i[6],H=i[10],et=i[14],at=i[3],ut=i[7],yt=i[11],Ct=i[15];return r[0]=o*R+a*N+c*Y+l*at,r[4]=o*P+a*k+c*$+l*ut,r[8]=o*L+a*F+c*H+l*yt,r[12]=o*O+a*z+c*et+l*Ct,r[1]=u*R+h*N+f*Y+m*at,r[5]=u*P+h*k+f*$+m*ut,r[9]=u*L+h*F+f*H+m*yt,r[13]=u*O+h*z+f*et+m*Ct,r[2]=g*R+x*N+M*Y+w*at,r[6]=g*P+x*k+M*$+w*ut,r[10]=g*L+x*F+M*H+w*yt,r[14]=g*O+x*z+M*et+w*Ct,r[3]=_*R+v*N+S*Y+T*at,r[7]=_*P+v*k+S*$+T*ut,r[11]=_*L+v*F+S*H+T*yt,r[15]=_*O+v*z+S*et+T*Ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],f=t[10],m=t[14],g=t[3],x=t[7],M=t[11],w=t[15],_=c*m-l*f,v=a*m-l*h,S=a*f-c*h,T=o*m-l*u,R=o*f-c*u,P=o*h-a*u;return e*(x*_-M*v+w*S)-n*(g*_-M*T+w*R)+i*(g*v-x*T+w*P)-r*(g*S-x*R+M*P)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],o=t[5],a=t[9],c=t[2],l=t[6],u=t[10];return e*(o*u-a*l)-n*(r*u-a*c)+i*(r*l-o*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],f=t[10],m=t[11],g=t[12],x=t[13],M=t[14],w=t[15],_=e*a-n*o,v=e*c-i*o,S=e*l-r*o,T=n*c-i*a,R=n*l-r*a,P=i*l-r*c,L=u*x-h*g,O=u*M-f*g,N=u*w-m*g,k=h*M-f*x,F=h*w-m*x,z=f*w-m*M,Y=_*z-v*F+S*k+T*N-R*O+P*L;if(Y===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let $=1/Y;return t[0]=(a*z-c*F+l*k)*$,t[1]=(i*F-n*z-r*k)*$,t[2]=(x*P-M*R+w*T)*$,t[3]=(f*R-h*P-m*T)*$,t[4]=(c*N-o*z-l*O)*$,t[5]=(e*z-i*N+r*O)*$,t[6]=(M*S-g*P-w*v)*$,t[7]=(u*P-f*S+m*v)*$,t[8]=(o*F-a*N+l*L)*$,t[9]=(n*N-e*F-r*L)*$,t[10]=(g*R-x*S+w*_)*$,t[11]=(h*S-u*R-m*_)*$,t[12]=(a*O-o*k-c*L)*$,t[13]=(e*k-n*O+i*L)*$,t[14]=(x*v-g*T-M*_)*$,t[15]=(u*T-h*v+f*_)*$,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,u*a+n,u*c-i*o,0,l*c-i*a,u*c+i*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,o){return this.set(1,n,r,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,f=r*l,m=r*u,g=r*h,x=o*u,M=o*h,w=a*h,_=c*l,v=c*u,S=c*h,T=n.x,R=n.y,P=n.z;return i[0]=(1-(x+w))*T,i[1]=(m+S)*T,i[2]=(g-v)*T,i[3]=0,i[4]=(m-S)*R,i[5]=(1-(f+w))*R,i[6]=(M+_)*R,i[7]=0,i[8]=(g+v)*P,i[9]=(M-_)*P,i[10]=(1-(f+x))*P,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=_n.set(i[0],i[1],i[2]).length(),a=_n.set(i[4],i[5],i[6]).length(),c=_n.set(i[8],i[9],i[10]).length();r<0&&(o=-o),ce.copy(this);let l=1/o,u=1/a,h=1/c;return ce.elements[0]*=l,ce.elements[1]*=l,ce.elements[2]*=l,ce.elements[4]*=u,ce.elements[5]*=u,ce.elements[6]*=u,ce.elements[8]*=h,ce.elements[9]*=h,ce.elements[10]*=h,e.setFromRotationMatrix(ce),n.x=o,n.y=a,n.z=c,this}makePerspective(t,e,n,i,r,o,a=ui,c=!1){let l=this.elements,u=2*r/(e-t),h=2*r/(n-i),f=(e+t)/(e-t),m=(n+i)/(n-i),g,x;if(c)g=r/(o-r),x=o*r/(o-r);else if(a===ui)g=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Ys)g=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=m,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,o,a=ui,c=!1){let l=this.elements,u=2/(e-t),h=2/(n-i),f=-(e+t)/(e-t),m=-(n+i)/(n-i),g,x;if(c)g=1/(o-r),x=o/(o-r);else if(a===ui)g=-2/(o-r),x=-(o+r)/(o-r);else if(a===Ys)g=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=h,l[9]=0,l[13]=m,l[2]=0,l[6]=0,l[10]=g,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},_n=new C,ce=new ft,hh=new C(0,0,0),fh=new C(1,1,1),Ne=new C,Hi=new C,Kt=new C,ya=new ft,va=new Te,di=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],o=i[4],a=i[8],c=i[1],l=i[5],u=i[9],h=i[2],f=i[6],m=i[10];switch(e){case"XYZ":this._y=Math.asin(ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,m),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(ot(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,m),this._y=0);break;default:Ot("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ya.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ya,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return va.setFromEuler(this),this.setFromQuaternion(va,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};di.DEFAULT_ORDER="XYZ";var ar=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},dh=0,Ma=new C,xn=new Te,ye=new ft,Wi=new C,si=new C,ph=new C,mh=new Te,Sa=new C(1,0,0),ba=new C(0,1,0),wa=new C(0,0,1),Ta={type:"added"},gh={type:"removed"},yn={type:"childadded",child:null},ms={type:"childremoved",child:null},nn=class s extends en{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:dh++}),this.uuid=br(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new C,e=new di,n=new Te,i=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ft},normalMatrix:{value:new st}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ar,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return xn.setFromAxisAngle(t,e),this.quaternion.multiply(xn),this}rotateOnWorldAxis(t,e){return xn.setFromAxisAngle(t,e),this.quaternion.premultiply(xn),this}rotateX(t){return this.rotateOnAxis(Sa,t)}rotateY(t){return this.rotateOnAxis(ba,t)}rotateZ(t){return this.rotateOnAxis(wa,t)}translateOnAxis(t,e){return Ma.copy(t).applyQuaternion(this.quaternion),this.position.add(Ma.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Sa,t)}translateY(t){return this.translateOnAxis(ba,t)}translateZ(t){return this.translateOnAxis(wa,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ye.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Wi.copy(t):Wi.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),si.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ye.lookAt(si,Wi,this.up):ye.lookAt(Wi,si,this.up),this.quaternion.setFromRotationMatrix(ye),i&&(ye.extractRotation(i.matrixWorld),xn.setFromRotationMatrix(ye),this.quaternion.premultiply(xn.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Pt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ta),yn.child=t,this.dispatchEvent(yn),yn.child=null):Pt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(gh),ms.child=t,this.dispatchEvent(ms),ms.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ye.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ye.multiply(t.parent.matrixWorld)),t.applyMatrix4(ye),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ta),yn.child=t,this.dispatchEvent(yn),yn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(si,t,ph),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(si,mh,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));i.material=a}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),f=o(t.skeletons),m=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=i,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};nn.DEFAULT_UP=new C(0,1,0);nn.DEFAULT_MATRIX_AUTO_UPDATE=!0;nn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ya={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},De={h:0,s:0,l:0},Xi={h:0,s:0,l:0};function gs(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var zt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ie){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=ne.workingColorSpace){if(t=ah(t,1),e=ot(e,0,1),n=ot(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=gs(o,r,t+1/3),this.g=gs(o,r,t),this.b=gs(o,r,t-1/3)}return ne.colorSpaceToWorking(this,i),this}setStyle(t,e=ie){function n(r){r!==void 0&&parseFloat(r)<1&&Ot("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ot("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Ot("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ie){let n=Ya[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ot("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=we(t.r),this.g=we(t.g),this.b=we(t.b),this}copyLinearToSRGB(t){return this.r=Pn(t.r),this.g=Pn(t.g),this.b=Pn(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ie){return ne.workingToColorSpace(Gt.copy(this),t),Math.round(ot(Gt.r*255,0,255))*65536+Math.round(ot(Gt.g*255,0,255))*256+Math.round(ot(Gt.b*255,0,255))}getHexString(t=ie){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.workingToColorSpace(Gt.copy(this),e);let n=Gt.r,i=Gt.g,r=Gt.b,o=Math.max(n,i,r),a=Math.min(n,i,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(i-r)/h+(i<r?6:0);break;case i:c=(r-n)/h+2;break;case r:c=(n-i)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=ne.workingColorSpace){return ne.workingToColorSpace(Gt.copy(this),e),t.r=Gt.r,t.g=Gt.g,t.b=Gt.b,t}getStyle(t=ie){ne.workingToColorSpace(Gt.copy(this),t);let e=Gt.r,n=Gt.g,i=Gt.b;return t!==ie?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(De),this.setHSL(De.h+t,De.s+e,De.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(De),t.getHSL(Xi);let n=us(De.h,Xi.h,e),i=us(De.s,Xi.s,e),r=us(De.l,Xi.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Gt=new zt;zt.NAMES=Ya;var le=new C,ve=new C,_s=new C,Me=new C,vn=new C,Mn=new C,Aa=new C,xs=new C,ys=new C,vs=new C,Ms=new Ln,Ss=new Ln,bs=new Ln,he=class s{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),le.subVectors(t,e),i.cross(le);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){le.subVectors(i,e),ve.subVectors(n,e),_s.subVectors(t,e);let o=le.dot(le),a=le.dot(ve),c=le.dot(_s),l=ve.dot(ve),u=ve.dot(_s),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;let f=1/h,m=(l*c-a*u)*f,g=(o*u-a*c)*f;return r.set(1-m-g,g,m)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Me)===null?!1:Me.x>=0&&Me.y>=0&&Me.x+Me.y<=1}static getInterpolation(t,e,n,i,r,o,a,c){return this.getBarycoord(t,e,n,i,Me)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Me.x),c.addScaledVector(o,Me.y),c.addScaledVector(a,Me.z),c)}static getInterpolatedAttribute(t,e,n,i,r,o){return Ms.setScalar(0),Ss.setScalar(0),bs.setScalar(0),Ms.fromBufferAttribute(t,e),Ss.fromBufferAttribute(t,n),bs.fromBufferAttribute(t,i),o.setScalar(0),o.addScaledVector(Ms,r.x),o.addScaledVector(Ss,r.y),o.addScaledVector(bs,r.z),o}static isFrontFacing(t,e,n,i){return le.subVectors(n,e),ve.subVectors(t,e),le.cross(ve).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return le.subVectors(this.c,this.b),ve.subVectors(this.a,this.b),le.cross(ve).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,o,a;vn.subVectors(i,n),Mn.subVectors(r,n),xs.subVectors(t,n);let c=vn.dot(xs),l=Mn.dot(xs);if(c<=0&&l<=0)return e.copy(n);ys.subVectors(t,i);let u=vn.dot(ys),h=Mn.dot(ys);if(u>=0&&h<=u)return e.copy(i);let f=c*h-u*l;if(f<=0&&c>=0&&u<=0)return o=c/(c-u),e.copy(n).addScaledVector(vn,o);vs.subVectors(t,r);let m=vn.dot(vs),g=Mn.dot(vs);if(g>=0&&m<=g)return e.copy(r);let x=m*l-c*g;if(x<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(n).addScaledVector(Mn,a);let M=u*g-m*h;if(M<=0&&h-u>=0&&m-g>=0)return Aa.subVectors(r,i),a=(h-u)/(h-u+(m-g)),e.copy(i).addScaledVector(Aa,a);let w=1/(M+x+f);return o=x*w,a=f*w,e.copy(n).addScaledVector(vn,o).addScaledVector(Mn,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},dt=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ue.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ue.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ue.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,ue):ue.fromBufferAttribute(r,o),ue.applyMatrix4(t.matrixWorld),this.expandByPoint(ue);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),qi.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),qi.copy(n.boundingBox)),qi.applyMatrix4(t.matrixWorld),this.union(qi)}let i=t.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ue),ue.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(oi),Yi.subVectors(this.max,oi),Sn.subVectors(t.a,oi),bn.subVectors(t.b,oi),wn.subVectors(t.c,oi),Ue.subVectors(bn,Sn),Fe.subVectors(wn,bn),Qe.subVectors(Sn,wn);let e=[0,-Ue.z,Ue.y,0,-Fe.z,Fe.y,0,-Qe.z,Qe.y,Ue.z,0,-Ue.x,Fe.z,0,-Fe.x,Qe.z,0,-Qe.x,-Ue.y,Ue.x,0,-Fe.y,Fe.x,0,-Qe.y,Qe.x,0];return!ws(e,Sn,bn,wn,Yi)||(e=[1,0,0,0,1,0,0,0,1],!ws(e,Sn,bn,wn,Yi))?!1:($i.crossVectors(Ue,Fe),e=[$i.x,$i.y,$i.z],ws(e,Sn,bn,wn,Yi))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ue).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ue).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Se[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Se[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Se[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Se[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Se[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Se[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Se[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Se[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Se),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Se=[new C,new C,new C,new C,new C,new C,new C,new C],ue=new C,qi=new dt,Sn=new C,bn=new C,wn=new C,Ue=new C,Fe=new C,Qe=new C,oi=new C,Yi=new C,$i=new C,tn=new C;function ws(s,t,e,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){tn.fromArray(s,r);let a=i.x*Math.abs(tn.x)+i.y*Math.abs(tn.y)+i.z*Math.abs(tn.z),c=t.dot(tn),l=e.dot(tn),u=n.dot(tn);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var Ut=new C,Zi=new Mt,_h=0,Wt=class extends en{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:_h++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Xa,this.updateRanges=[],this.gpuType=Ha,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Zi.fromBufferAttribute(this,e),Zi.applyMatrix3(t),this.setXY(e,Zi.x,Zi.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ut.fromBufferAttribute(this,e),Ut.applyMatrix3(t),this.setXYZ(e,Ut.x,Ut.y,Ut.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ut.fromBufferAttribute(this,e),Ut.applyMatrix4(t),this.setXYZ(e,Ut.x,Ut.y,Ut.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ut.fromBufferAttribute(this,e),Ut.applyNormalMatrix(t),this.setXYZ(e,Ut.x,Ut.y,Ut.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ut.fromBufferAttribute(this,e),Ut.transformDirection(t),this.setXYZ(e,Ut.x,Ut.y,Ut.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ri(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Jt(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ri(e,this.array)),e}setX(t,e){return this.normalized&&(e=Jt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ri(e,this.array)),e}setY(t,e){return this.normalized&&(e=Jt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ri(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Jt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ri(e,this.array)),e}setW(t,e){return this.normalized&&(e=Jt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Jt(e,this.array),n=Jt(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Jt(e,this.array),n=Jt(n,this.array),i=Jt(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=Jt(e,this.array),n=Jt(n,this.array),i=Jt(i,this.array),r=Jt(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var cr=class extends Wt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var lr=class extends Wt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Nn=class extends Wt{constructor(t,e,n){super(new Float32Array(t),e,n)}},xh=new dt,ai=new C,Ts=new C,ur=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):xh.setFromPoints(t).getCenter(n);let i=0;for(let r=0,o=t.length;r<o;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ai.subVectors(t,this.center);let e=ai.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(ai,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ts.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ai.copy(t.center).add(Ts)),this.expandByPoint(ai.copy(t.center).sub(Ts))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},yh=0,ee=new ft,As=new nn,Tn=new C,jt=new dt,ci=new dt,Bt=new C,rn=class s extends en{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:yh++}),this.uuid=br(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ih(t)?lr:cr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new st().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return ee.makeRotationFromQuaternion(t),this.applyMatrix4(ee),this}rotateX(t){return ee.makeRotationX(t),this.applyMatrix4(ee),this}rotateY(t){return ee.makeRotationY(t),this.applyMatrix4(ee),this}rotateZ(t){return ee.makeRotationZ(t),this.applyMatrix4(ee),this}translate(t,e,n){return ee.makeTranslation(t,e,n),this.applyMatrix4(ee),this}scale(t,e,n){return ee.makeScale(t,e,n),this.applyMatrix4(ee),this}lookAt(t){return As.lookAt(t),As.updateMatrix(),this.applyMatrix4(As.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Tn).negate(),this.translate(Tn.x,Tn.y,Tn.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Nn(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Ot("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new dt);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Pt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];jt.setFromBufferAttribute(r),this.morphTargetsRelative?(Bt.addVectors(this.boundingBox.min,jt.min),this.boundingBox.expandByPoint(Bt),Bt.addVectors(this.boundingBox.max,jt.max),this.boundingBox.expandByPoint(Bt)):(this.boundingBox.expandByPoint(jt.min),this.boundingBox.expandByPoint(jt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Pt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ur);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Pt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if(jt.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];ci.setFromBufferAttribute(a),this.morphTargetsRelative?(Bt.addVectors(jt.min,ci.min),jt.expandByPoint(Bt),Bt.addVectors(jt.max,ci.max),jt.expandByPoint(Bt)):(jt.expandByPoint(ci.min),jt.expandByPoint(ci.max))}jt.getCenter(n);let i=0;for(let r=0,o=t.count;r<o;r++)Bt.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Bt));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)Bt.fromBufferAttribute(a,l),c&&(Tn.fromBufferAttribute(t,l),Bt.add(Tn)),i=Math.max(i,n.distanceToSquared(Bt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Pt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Pt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Wt(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[];for(let L=0;L<n.count;L++)a[L]=new C,c[L]=new C;let l=new C,u=new C,h=new C,f=new Mt,m=new Mt,g=new Mt,x=new C,M=new C;function w(L,O,N){l.fromBufferAttribute(n,L),u.fromBufferAttribute(n,O),h.fromBufferAttribute(n,N),f.fromBufferAttribute(r,L),m.fromBufferAttribute(r,O),g.fromBufferAttribute(r,N),u.sub(l),h.sub(l),m.sub(f),g.sub(f);let k=1/(m.x*g.y-g.x*m.y);isFinite(k)&&(x.copy(u).multiplyScalar(g.y).addScaledVector(h,-m.y).multiplyScalar(k),M.copy(h).multiplyScalar(m.x).addScaledVector(u,-g.x).multiplyScalar(k),a[L].add(x),a[O].add(x),a[N].add(x),c[L].add(M),c[O].add(M),c[N].add(M))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let L=0,O=_.length;L<O;++L){let N=_[L],k=N.start,F=N.count;for(let z=k,Y=k+F;z<Y;z+=3)w(t.getX(z+0),t.getX(z+1),t.getX(z+2))}let v=new C,S=new C,T=new C,R=new C;function P(L){T.fromBufferAttribute(i,L),R.copy(T);let O=a[L];v.copy(O),v.sub(T.multiplyScalar(T.dot(O))).normalize(),S.crossVectors(R,O);let k=S.dot(c[L])<0?-1:1;o.setXYZW(L,v.x,v.y,v.z,k)}for(let L=0,O=_.length;L<O;++L){let N=_[L],k=N.start,F=N.count;for(let z=k,Y=k+F;z<Y;z+=3)P(t.getX(z+0)),P(t.getX(z+1)),P(t.getX(z+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Wt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);let i=new C,r=new C,o=new C,a=new C,c=new C,l=new C,u=new C,h=new C;if(t)for(let f=0,m=t.count;f<m;f+=3){let g=t.getX(f+0),x=t.getX(f+1),M=t.getX(f+2);i.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,M),u.subVectors(o,r),h.subVectors(i,r),u.cross(h),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,M),a.add(u),c.add(u),l.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(M,l.x,l.y,l.z)}else for(let f=0,m=e.count;f<m;f+=3)i.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),u.subVectors(o,r),h.subVectors(i,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Bt.fromBufferAttribute(t,e),Bt.normalize(),t.setXYZ(e,Bt.x,Bt.y,Bt.z)}toNonIndexed(){function t(a,c){let l=a.array,u=a.itemSize,h=a.normalized,f=new l.constructor(c.length*u),m=0,g=0;for(let x=0,M=c.length;x<M;x++){a.isInterleavedBufferAttribute?m=c[x]*a.data.stride+a.offset:m=c[x]*u;for(let w=0;w<u;w++)f[g++]=l[m++]}return new Wt(f,u,h)}if(this.index===null)return Ot("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let a in i){let c=i[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){let f=l[u],m=t(f,n);c.push(m)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let i={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){let m=l[h];u.push(m.toJSON(t.data))}u.length>0&&(i[c]=u,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let l in i){let u=i[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],h=r[l];for(let f=0,m=h.length;f<m;f++)u.push(h[f].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Es=new C,vh=new C,Mh=new st,sn=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Es.subVectors(n,e).cross(vh.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Es),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(i,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Mh.getNormalMatrix(t),i=this.coplanarPoint(Es).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}};var be=new C,Cs=new C,Ji=new C,Ki=new C,Dn=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,be)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=be.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(be.copy(this.origin).addScaledVector(this.direction,e),be.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Cs.copy(t).add(e).multiplyScalar(.5),Ji.copy(e).sub(t).normalize(),Ki.copy(this.origin).sub(Cs);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Ji),a=Ki.dot(this.direction),c=-Ki.dot(Ji),l=Ki.lengthSq(),u=Math.abs(1-o*o),h,f,m,g;if(u>0)if(h=o*c-a,f=o*a-c,g=r*u,h>=0)if(f>=-g)if(f<=g){let x=1/u;h*=x,f*=x,m=h*(h+o*f+2*a)+f*(o*h+f+2*c)+l}else f=r,h=Math.max(0,-(o*f+a)),m=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(o*f+a)),m=-h*h+f*(f+2*c)+l;else f<=-g?(h=Math.max(0,-(-o*r+a)),f=h>0?-r:Math.min(Math.max(-r,-c),r),m=-h*h+f*(f+2*c)+l):f<=g?(h=0,f=Math.min(Math.max(-r,-c),r),m=f*(f+2*c)+l):(h=Math.max(0,-(o*r+a)),f=h>0?r:Math.min(Math.max(-r,-c),r),m=-h*h+f*(f+2*c)+l);else f=o>0?-r:r,h=Math.max(0,-(o*f+a)),m=-h*h+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(Cs).addScaledVector(Ji,f),m}intersectSphere(t,e){if(t.radius<0)return null;be.subVectors(t.center,this.origin);let n=be.dot(this.direction),i=be.dot(be)-n*n,r=t.radius*t.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,i=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,i=(t.min.x-f.x)*l),u>=0?(r=(t.min.y-f.y)*u,o=(t.max.y-f.y)*u):(r=(t.max.y-f.y)*u,o=(t.min.y-f.y)*u),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),h>=0?(a=(t.min.z-f.z)*h,c=(t.max.z-f.z)*h):(a=(t.max.z-f.z)*h,c=(t.min.z-f.z)*h),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,be)!==null}intersectTriangle(t,e,n,i,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,u=a.z,h=t.x-o.x,f=t.y-o.y,m=t.z-o.z,g=e.x-o.x,x=e.y-o.y,M=e.z-o.z,w=n.x-o.x,_=n.y-o.y,v=n.z-o.z,S=Math.abs(c),T=Math.abs(l),R=Math.abs(u),P,L,O,N,k,F,z,Y,$,H,et,at;if(S>=T&&S>=R?(O=c,F=h,$=g,at=w,c>=0?(P=l,L=u,N=f,k=m,z=x,Y=M,H=_,et=v):(P=u,L=l,N=m,k=f,z=M,Y=x,H=v,et=_)):T>=R?(O=l,F=f,$=x,at=_,l>=0?(P=u,L=c,N=m,k=h,z=M,Y=g,H=v,et=w):(P=c,L=u,N=h,k=m,z=g,Y=M,H=w,et=v)):(O=u,F=m,$=M,at=v,u>=0?(P=c,L=l,N=h,k=f,z=g,Y=x,H=w,et=_):(P=l,L=c,N=f,k=h,z=x,Y=g,H=_,et=w)),O===0)return null;let ut=P/O,yt=L/O,Ct=1/O,Rt=N-ut*F,de=k-yt*F,Xe=z-ut*$,oe=Y-yt*$,fn=H-ut*at,dn=et-yt*at,me=fn*oe-dn*Xe,ge=Rt*dn-de*fn,_e=Xe*de-oe*Rt;if(i){if(me<0||ge<0||_e<0)return null}else if((me<0||ge<0||_e<0)&&(me>0||ge>0||_e>0))return null;let qe=me+ge+_e;if(qe===0)return null;let Pe=Ct*(me*F+ge*$+_e*at);return(qe>0?Pe<0:Pe>0)?null:this.at(Pe/qe,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}};function Sh(s,t,e=2){let n=t&&t.length,i=n?t[0]*e:s.length,r=$a(s,0,i,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=Eh(s,t,r,e)),s.length>80*e){a=s[0],c=s[1];let u=a,h=c;for(let f=e;f<i;f+=e){let m=s[f],g=s[f+1];m<a&&(a=m),g<c&&(c=g),m>u&&(u=m),g>h&&(h=g)}l=Math.max(u-a,h-c),l=l!==0?32767/l:0}return pi(r,o,e,a,c,l,0),o}function $a(s,t,e,n,i){let r;if(i===Oh(s,t,e,n)>0)for(let o=t;o<e;o+=n)r=Ea(o/n|0,s[o],s[o+1],r);else for(let o=e-n;o>=t;o-=n)r=Ea(o/n|0,s[o],s[o+1],r);return r&&Un(r,r.next)&&(gi(r),r=r.next),r}function on(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(Un(e,e.next)||It(e.prev,e,e.next)===0)){if(gi(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function pi(s,t,e,n,i,r,o){if(!s)return;!o&&r&&Lh(s,n,i,r);let a=s;for(;s.prev!==s.next;){let c=s.prev,l=s.next;if(r?wh(s,n,i,r):bh(s)){t.push(c.i,s.i,l.i),gi(s),s=l.next,a=l.next;continue}if(s=l,s===a){o?o===1?(s=Th(on(s),t),pi(s,t,e,n,i,r,2)):o===2&&Ah(s,t,e,n,i,r):pi(on(s),t,e,n,i,r,1);break}}}function bh(s){let t=s.prev,e=s,n=s.next;if(It(t,e,n)>=0)return!1;let i=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,u=Math.min(i,r,o),h=Math.min(a,c,l),f=Math.max(i,r,o),m=Math.max(a,c,l),g=n.next;for(;g!==t;){if(g.x>=u&&g.x<=f&&g.y>=h&&g.y<=m&&hi(i,a,r,c,o,l,g.x,g.y)&&It(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function wh(s,t,e,n){let i=s.prev,r=s,o=s.next;if(It(i,r,o)>=0)return!1;let a=i.x,c=r.x,l=o.x,u=i.y,h=r.y,f=o.y,m=Math.min(a,c,l),g=Math.min(u,h,f),x=Math.max(a,c,l),M=Math.max(u,h,f),w=Zs(m,g,t,e,n),_=Zs(x,M,t,e,n),v=s.prevZ,S=s.nextZ;for(;v&&v.z>=w&&S&&S.z<=_;){if(v.x>=m&&v.x<=x&&v.y>=g&&v.y<=M&&v!==i&&v!==o&&hi(a,u,c,h,l,f,v.x,v.y)&&It(v.prev,v,v.next)>=0||(v=v.prevZ,S.x>=m&&S.x<=x&&S.y>=g&&S.y<=M&&S!==i&&S!==o&&hi(a,u,c,h,l,f,S.x,S.y)&&It(S.prev,S,S.next)>=0))return!1;S=S.nextZ}for(;v&&v.z>=w;){if(v.x>=m&&v.x<=x&&v.y>=g&&v.y<=M&&v!==i&&v!==o&&hi(a,u,c,h,l,f,v.x,v.y)&&It(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;S&&S.z<=_;){if(S.x>=m&&S.x<=x&&S.y>=g&&S.y<=M&&S!==i&&S!==o&&hi(a,u,c,h,l,f,S.x,S.y)&&It(S.prev,S,S.next)>=0)return!1;S=S.nextZ}return!0}function Th(s,t){let e=s;do{let n=e.prev,i=e.next.next;!Un(n,i)&&Ja(n,e,e.next,i)&&mi(n,i)&&mi(i,n)&&(t.push(n.i,e.i,i.i),gi(e),gi(e.next),e=s=i),e=e.next}while(e!==s);return on(e)}function Ah(s,t,e,n,i,r){let o=s;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Uh(o,a)){let c=Ka(o,a);o=on(o,o.next),c=on(c,c.next),pi(o,t,e,n,i,r,0),pi(c,t,e,n,i,r,0);return}a=a.next}o=o.next}while(o!==s)}function Eh(s,t,e,n){let i=[];for(let r=0,o=t.length;r<o;r++){let a=t[r]*n,c=r<o-1?t[r+1]*n:s.length,l=$a(s,a,c,n,!1);l===l.next&&(l.steiner=!0),i.push(Dh(l))}i.sort(Ch);for(let r=0;r<i.length;r++)e=Rh(i[r],e);return e}function Ch(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function Rh(s,t){let e=Ph(s,t);if(!e)return t;let n=Ka(e,s);return on(n,n.next),on(e,e.next)}function Ph(s,t){let e=t,n=s.x,i=s.y,r=-1/0,o;if(Un(s,e))return e;do{if(Un(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let h=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=n&&h>r&&(r=h,o=e.x<e.next.x?e:e.next,h===n))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,c=o.x,l=o.y,u=1/0;e=o;do{if(n>=e.x&&e.x>=c&&n!==e.x&&Za(i<l?n:r,i,c,l,i<l?r:n,i,e.x,e.y)){let h=Math.abs(i-e.y)/(n-e.x);mi(e,s)&&(h<u||h===u&&(e.x>o.x||e.x===o.x&&Ih(o,e)))&&(o=e,u=h)}e=e.next}while(e!==a);return o}function Ih(s,t){return It(s.prev,s,t.prev)<0&&It(t.next,s,s.next)<0}function Lh(s,t,e,n){let i=s;do i.z===0&&(i.z=Zs(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Nh(i)}function Nh(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let l=0;l<e&&(a++,o=o.nextZ,!!o);l++);let c=e;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(i=n,n=n.nextZ,a--):(i=o,o=o.nextZ,c--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=o}r.nextZ=null,e*=2}while(t>1);return s}function Zs(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Dh(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Za(s,t,e,n,i,r,o,a){return(i-o)*(t-a)>=(s-o)*(r-a)&&(s-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(i-o)*(n-a)}function hi(s,t,e,n,i,r,o,a){return!(s===o&&t===a)&&Za(s,t,e,n,i,r,o,a)}function Uh(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!Fh(s,t)&&(mi(s,t)&&mi(t,s)&&Bh(s,t)&&(It(s.prev,s,t.prev)||It(s,t.prev,t))||Un(s,t)&&It(s.prev,s,s.next)>0&&It(t.prev,t,t.next)>0)}function It(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function Un(s,t){return s.x===t.x&&s.y===t.y}function Ja(s,t,e,n){let i=Qi(It(s,t,e)),r=Qi(It(s,t,n)),o=Qi(It(e,n,s)),a=Qi(It(e,n,t));return!!(i!==r&&o!==a||i===0&&ji(s,e,t)||r===0&&ji(s,n,t)||o===0&&ji(e,s,n)||a===0&&ji(e,t,n))}function ji(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function Qi(s){return s>0?1:s<0?-1:0}function Fh(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Ja(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function mi(s,t){return It(s.prev,s,s.next)<0?It(s,t,s.next)>=0&&It(s,s.prev,t)>=0:It(s,t,s.prev)<0||It(s,s.next,t)<0}function Bh(s,t){let e=s,n=!1,i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function Ka(s,t){let e=Js(s.i,s.x,s.y),n=Js(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Ea(s,t,e,n){let i=Js(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function gi(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Js(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Oh(s,t,e,n){let i=0;for(let r=t,o=e-n;r<e;r+=n)i+=(s[o]-s[r])*(s[r+1]+s[o+1]),o=r;return i}var Ks=class{static triangulate(t,e,n=2){return Sh(t,e,n)}},_i=class s{static area(t){let e=t.length,n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let n=[],i=[],r=[];Ca(t),Ra(n,t);let o=t.length;e.forEach(Ca);for(let c=0;c<e.length;c++)i.push(o),o+=e[c].length,Ra(n,e[c]);let a=Ks.triangulate(n,i);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function Ca(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Ra(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}function ja(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(Pa(i))i.isRenderTargetTexture?(Ot("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(Pa(i[0])){let r=[];for(let o=0,a=i.length;o<a;o++)r[o]=i[o].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function qt(s){let t={};for(let e=0;e<s.length;e++){let n=ja(s[e]);for(let i in n)t[i]=n[i]}return t}function Pa(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function An(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Rs(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Be=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=e[++n],t<i)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let o=0;o!==i;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},hr=class extends Be{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Gs,endingEnd:Gs}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,o=t+1,a=i[r],c=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case Hs:r=t,a=2*e-n;break;case Ws:r=i.length-2,a=e+i[r]-i[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Hs:o=t,c=2*n-e;break;case Ws:o=1,c=n+i[1]-i[0];break;default:o=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,m=this._weightNext,g=(n-e)/(i-e),x=g*g,M=x*g,w=-f*M+2*f*x-f*g,_=(1+f)*M+(-1.5-2*f)*x+(-.5+f)*g+1,v=(-1-m)*M+(1.5+m)*x+.5*g,S=m*M-m*x;for(let T=0;T!==a;++T)r[T]=w*o[u+T]+_*o[l+T]+v*o[c+T]+S*o[h+T];return r}},fr=class extends Be{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=(n-e)/(i-e),h=1-u;for(let f=0;f!==a;++f)r[f]=o[l+f]*h+o[c+f]*u;return r}},dr=class extends Be{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},pr=class extends Be{interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this.inTangents,h=this.outTangents;if(!u||!h){let g=(n-e)/(i-e),x=1-g;for(let M=0;M!==a;++M)r[M]=o[l+M]*x+o[c+M]*g;return r}let f=a*2,m=t-1;for(let g=0;g!==a;++g){let x=o[l+g],M=o[c+g],w=m*f+g*2,_=h[w],v=h[w+1],S=t*f+g*2,T=u[S],R=u[S+1],P=kh(n,e,_,T,i);r[g]=Qa(P,x,v,R,M)}return r}};function Qa(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function zh(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function kh(s,t,e,n,i){let r=(s-t)/(i-t);for(let o=0;o<8;o++){let a=Qa(r,t,e,n,i)-s;if(Math.abs(a)<1e-10)break;let c=zh(r,t,e,n,i);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var Qt=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=An(e,this.TimeBufferType),this.values=An(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:An(t.times,Array),values:An(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),Rs(t.settings)&&(n.settings={inTangents:An(t.settings.inTangents,Array),outTangents:An(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new dr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new fr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new hr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new pr(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case fi:e=this.InterpolantFactoryMethodDiscrete;break;case ir:e=this.InterpolantFactoryMethodLinear;break;case er:e=this.InterpolantFactoryMethodSmooth;break;case Vs:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ot("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return fi;case this.InterpolantFactoryMethodLinear:return ir;case this.InterpolantFactoryMethodSmooth:return er;case this.InterpolantFactoryMethodBezier:return Vs}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;Rs(this.settings)&&(Ia(this.settings.inTangents,t),Ia(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Pt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Pt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){Pt("KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){Pt("KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(i!==void 0&&rh(i))for(let a=0,c=i.length;a!==c;++a){let l=i[a];if(isNaN(l)){Pt("KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===er,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],u=t[a+1];if(l!==u&&(a!==1||l!==t[0]))if(i)c=!0;else{let h=a*n,f=h-n,m=h+n;for(let g=0;g!==n;++g){let x=e[h+g];if(x!==e[f+g]||x!==e[m+g]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let h=a*n,f=o*n;for(let m=0;m!==n;++m)e[f+m]=e[h+m]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,Rs(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function Ia(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}Qt.prototype.ValueTypeName="";Qt.prototype.TimeBufferType=Float32Array;Qt.prototype.ValueBufferType=Float32Array;Qt.prototype.DefaultInterpolation=ir;var Oe=class extends Qt{constructor(t,e,n){super(t,e,n)}};Oe.prototype.ValueTypeName="bool";Oe.prototype.ValueBufferType=Array;Oe.prototype.DefaultInterpolation=fi;Oe.prototype.InterpolantFactoryMethodLinear=void 0;Oe.prototype.InterpolantFactoryMethodSmooth=void 0;var mr=class extends Qt{constructor(t,e,n,i){super(t,e,n,i)}};mr.prototype.ValueTypeName="color";var gr=class extends Qt{constructor(t,e,n,i){super(t,e,n,i)}};gr.prototype.ValueTypeName="number";var _r=class extends Be{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(i-e),l=t*a;for(let u=l+a;l!==u;l+=4)Te.slerpFlat(r,0,o,l-a,o,l,c);return r}},xi=class extends Qt{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new _r(this.times,this.values,this.getValueSize(),t)}};xi.prototype.ValueTypeName="quaternion";xi.prototype.InterpolantFactoryMethodSmooth=void 0;var ze=class extends Qt{constructor(t,e,n){super(t,e,n)}};ze.prototype.ValueTypeName="string";ze.prototype.ValueBufferType=Array;ze.prototype.DefaultInterpolation=fi;ze.prototype.InterpolantFactoryMethodLinear=void 0;ze.prototype.InterpolantFactoryMethodSmooth=void 0;var xr=class extends Qt{constructor(t,e,n,i){super(t,e,n,i)}};xr.prototype.ValueTypeName="vector";var yr=class{constructor(t,e,n){let i=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&i.onStart!==void 0&&i.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,i.onProgress!==void 0&&i.onProgress(u,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=l.length;h<f;h+=2){let m=l[h],g=l[h+1];if(m.global&&(m.lastIndex=0),m.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},tc=new yr,vr=class{constructor(t){this.manager=t!==void 0?t:tc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};vr.DEFAULT_MATERIAL_NAME="__DEFAULT";var ho="\\[\\]\\.:\\/",Vh=new RegExp("["+ho+"]","g"),fo="[^"+ho+"]",Gh="[^"+ho.replace("\\.","")+"]",Hh=/((?:WC+[\/:])*)/.source.replace("WC",fo),Wh=/(WCOD+)?/.source.replace("WCOD",Gh),Xh=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fo),qh=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fo),Yh=new RegExp("^"+Hh+Wh+Xh+qh+"$"),$h=["material","materials","bones","map"],js=class{constructor(t,e,n){let i=n||Et.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Et=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Vh,"")}static parseTrackName(t){let e=Yh.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);$h.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ot("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){Pt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Pt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Pt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Pt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Pt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Pt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){Pt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[i];if(o===void 0){let l=e.nodeName;Pt("PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Pt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Pt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Et.Composite=js;Et.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Et.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Et.prototype.GetterByBindingType=[Et.prototype._getValue_direct,Et.prototype._getValue_array,Et.prototype._getValue_arrayElement,Et.prototype._getValue_toArray];Et.prototype.SetterByBindingTypeAndVersioning=[[Et.prototype._setValue_direct,Et.prototype._setValue_direct_setNeedsUpdate,Et.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_array,Et.prototype._setValue_array_setNeedsUpdate,Et.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_arrayElement,Et.prototype._setValue_arrayElement_setNeedsUpdate,Et.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Et.prototype._setValue_fromArray,Et.prototype._setValue_fromArray_setNeedsUpdate,Et.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Cm=new Float32Array(1);var Qs=class s{static{s.prototype.isMatrix2=!0}constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};var La=new C,tr=new C,En=new C,Cn=new C,Ps=new C,Zh=new C,Jh=new C,Xt=class{constructor(t=new C,e=new C){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){La.subVectors(t,this.start),tr.subVectors(this.end,this.start);let n=tr.dot(tr);if(n===0)return 0;let r=tr.dot(La)/n;return e&&(r=ot(r,0,1)),r}closestPointToPoint(t,e,n){let i=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(i).add(this.start)}distanceSqToLine3(t,e=Zh,n=Jh){let i=10000000000000001e-32,r,o,a=this.start,c=t.start,l=this.end,u=t.end;En.subVectors(l,a),Cn.subVectors(u,c),Ps.subVectors(a,c);let h=En.dot(En),f=Cn.dot(Cn),m=Cn.dot(Ps);if(h<=i&&f<=i)return e.copy(a),n.copy(c),e.sub(n),e.dot(e);if(h<=i)r=0,o=m/f,o=ot(o,0,1);else{let g=En.dot(Ps);if(f<=i)o=0,r=ot(-g/h,0,1);else{let x=En.dot(Cn),M=h*f-x*x;M!==0?r=ot((x*m-g*f)/M,0,1):r=0,o=(x*r+m)/f,o<0?(o=0,r=ot(-g/h,0,1)):o>1&&(o=1,r=ot((x-g)/h,0,1))}}return e.copy(a).addScaledVector(En,r),n.copy(c).addScaledVector(Cn,o),e.distanceToSquared(n)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Ot("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");var Kh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jh=`#ifdef USE_ALPHAHASH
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
#endif`,Qh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ef=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,nf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,rf=`#ifdef USE_AOMAP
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
#endif`,sf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,of=`#ifdef USE_BATCHING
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
#endif`,af=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,cf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,lf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,uf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,hf=`#ifdef USE_IRIDESCENCE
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
#endif`,ff=`#ifdef USE_BUMPMAP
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
#endif`,df=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,pf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,mf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,gf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,_f=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,xf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,yf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,vf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Mf=`#define PI 3.141592653589793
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
} // validated`,Sf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,bf=`vec3 transformedNormal = objectNormal;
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
#endif`,wf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Tf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Af=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ef=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Cf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Pf=`#ifdef USE_ENVMAP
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
#endif`,If=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Lf=`#ifdef USE_ENVMAP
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
#endif`,Nf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Df=`#ifdef USE_ENVMAP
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
#endif`,Uf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ff=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Bf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Of=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,zf=`#ifdef USE_GRADIENTMAP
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
}`,kf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Gf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hf=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Wf=`#ifdef USE_ENVMAP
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
#endif`,Xf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,qf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Yf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,$f=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Zf=`PhysicalMaterial material;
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
#endif`,Jf=`uniform sampler2D dfgLUT;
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
}`,Kf=`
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
#endif`,jf=`#if defined( RE_IndirectDiffuse )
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
#endif`,Qf=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,td=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,ed=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,nd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,id=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,sd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,od=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ad=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,cd=`#if defined( USE_POINTS_UV )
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
#endif`,ld=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ud=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,hd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,fd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,dd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,pd=`#ifdef USE_MORPHTARGETS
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
#endif`,md=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,_d=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,xd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,vd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Md=`#ifdef USE_NORMALMAP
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
#endif`,Sd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,bd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,wd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Td=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ad=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ed=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Cd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Pd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Id=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ld=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Nd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Dd=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ud=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Bd=`float getShadowMask() {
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
}`,Od=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zd=`#ifdef USE_SKINNING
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
#endif`,kd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Vd=`#ifdef USE_SKINNING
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
#endif`,Gd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Hd=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Wd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Xd=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,qd=`#ifdef USE_TRANSMISSION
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
#endif`,Yd=`#ifdef USE_TRANSMISSION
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
#endif`,$d=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Zd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Kd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,jd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qd=`uniform sampler2D t2D;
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
}`,tp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ep=`#ifdef ENVMAP_TYPE_CUBE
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
}`,np=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ip=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rp=`#include <common>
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
}`,sp=`#if DEPTH_PACKING == 3200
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
}`,op=`#define DISTANCE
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
}`,ap=`#define DISTANCE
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
}`,cp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,lp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,up=`uniform float scale;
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
}`,hp=`uniform vec3 diffuse;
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
}`,fp=`#include <common>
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
}`,dp=`uniform vec3 diffuse;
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
}`,pp=`#define LAMBERT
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
}`,mp=`#define LAMBERT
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
}`,gp=`#define MATCAP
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
}`,_p=`#define MATCAP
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
}`,xp=`#define NORMAL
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
}`,yp=`#define NORMAL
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
}`,vp=`#define PHONG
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
}`,Mp=`#define PHONG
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
}`,Sp=`#define STANDARD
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
}`,bp=`#define STANDARD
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
}`,wp=`#define TOON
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
}`,Tp=`#define TOON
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
}`,Ap=`uniform float size;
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
}`,Ep=`uniform vec3 diffuse;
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
}`,Cp=`#include <common>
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
}`,Rp=`uniform vec3 color;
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
}`,Pp=`uniform float rotation;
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
}`,Ip=`uniform vec3 diffuse;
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
}`,lt={alphahash_fragment:Kh,alphahash_pars_fragment:jh,alphamap_fragment:Qh,alphamap_pars_fragment:tf,alphatest_fragment:ef,alphatest_pars_fragment:nf,aomap_fragment:rf,aomap_pars_fragment:sf,batching_pars_vertex:of,batching_vertex:af,begin_vertex:cf,beginnormal_vertex:lf,bsdfs:uf,iridescence_fragment:hf,bumpmap_pars_fragment:ff,clipping_planes_fragment:df,clipping_planes_pars_fragment:pf,clipping_planes_pars_vertex:mf,clipping_planes_vertex:gf,color_fragment:_f,color_pars_fragment:xf,color_pars_vertex:yf,color_vertex:vf,common:Mf,cube_uv_reflection_fragment:Sf,defaultnormal_vertex:bf,displacementmap_pars_vertex:wf,displacementmap_vertex:Tf,emissivemap_fragment:Af,emissivemap_pars_fragment:Ef,colorspace_fragment:Cf,colorspace_pars_fragment:Rf,envmap_fragment:Pf,envmap_common_pars_fragment:If,envmap_pars_fragment:Lf,envmap_pars_vertex:Nf,envmap_physical_pars_fragment:Wf,envmap_vertex:Df,fog_vertex:Uf,fog_pars_vertex:Ff,fog_fragment:Bf,fog_pars_fragment:Of,gradientmap_pars_fragment:zf,lightmap_pars_fragment:kf,lights_lambert_fragment:Vf,lights_lambert_pars_fragment:Gf,lights_pars_begin:Hf,lights_toon_fragment:Xf,lights_toon_pars_fragment:qf,lights_phong_fragment:Yf,lights_phong_pars_fragment:$f,lights_physical_fragment:Zf,lights_physical_pars_fragment:Jf,lights_fragment_begin:Kf,lights_fragment_maps:jf,lights_fragment_end:Qf,lightprobes_pars_fragment:td,logdepthbuf_fragment:ed,logdepthbuf_pars_fragment:nd,logdepthbuf_pars_vertex:id,logdepthbuf_vertex:rd,map_fragment:sd,map_pars_fragment:od,map_particle_fragment:ad,map_particle_pars_fragment:cd,metalnessmap_fragment:ld,metalnessmap_pars_fragment:ud,morphinstance_vertex:hd,morphcolor_vertex:fd,morphnormal_vertex:dd,morphtarget_pars_vertex:pd,morphtarget_vertex:md,normal_fragment_begin:gd,normal_fragment_maps:_d,normal_pars_fragment:xd,normal_pars_vertex:yd,normal_vertex:vd,normalmap_pars_fragment:Md,clearcoat_normal_fragment_begin:Sd,clearcoat_normal_fragment_maps:bd,clearcoat_pars_fragment:wd,iridescence_pars_fragment:Td,opaque_fragment:Ad,packing:Ed,premultiplied_alpha_fragment:Cd,project_vertex:Rd,dithering_fragment:Pd,dithering_pars_fragment:Id,roughnessmap_fragment:Ld,roughnessmap_pars_fragment:Nd,shadowmap_pars_fragment:Dd,shadowmap_pars_vertex:Ud,shadowmap_vertex:Fd,shadowmask_pars_fragment:Bd,skinbase_vertex:Od,skinning_pars_vertex:zd,skinning_vertex:kd,skinnormal_vertex:Vd,specularmap_fragment:Gd,specularmap_pars_fragment:Hd,tonemapping_fragment:Wd,tonemapping_pars_fragment:Xd,transmission_fragment:qd,transmission_pars_fragment:Yd,uv_pars_fragment:$d,uv_pars_vertex:Zd,uv_vertex:Jd,worldpos_vertex:Kd,background_vert:jd,background_frag:Qd,backgroundCube_vert:tp,backgroundCube_frag:ep,cube_vert:np,cube_frag:ip,depth_vert:rp,depth_frag:sp,distance_vert:op,distance_frag:ap,equirect_vert:cp,equirect_frag:lp,linedashed_vert:up,linedashed_frag:hp,meshbasic_vert:fp,meshbasic_frag:dp,meshlambert_vert:pp,meshlambert_frag:mp,meshmatcap_vert:gp,meshmatcap_frag:_p,meshnormal_vert:xp,meshnormal_frag:yp,meshphong_vert:vp,meshphong_frag:Mp,meshphysical_vert:Sp,meshphysical_frag:bp,meshtoon_vert:wp,meshtoon_frag:Tp,points_vert:Ap,points_frag:Ep,shadow_vert:Cp,shadow_frag:Rp,sprite_vert:Pp,sprite_frag:Ip},K={common:{diffuse:{value:new zt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new st}},envmap:{envMap:{value:null},envMapRotation:{value:new st},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new st}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new st}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new st},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new st},normalScale:{value:new Mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new st},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new st}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new st}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new st}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new zt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new C},probesMax:{value:new C},probesResolution:{value:new C}},points:{diffuse:{value:new zt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0},uvTransform:{value:new st}},sprite:{diffuse:{value:new zt(16777215)},opacity:{value:1},center:{value:new Mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}}},ec={basic:{uniforms:qt([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.fog]),vertexShader:lt.meshbasic_vert,fragmentShader:lt.meshbasic_frag},lambert:{uniforms:qt([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new zt(0)},envMapIntensity:{value:1}}]),vertexShader:lt.meshlambert_vert,fragmentShader:lt.meshlambert_frag},phong:{uniforms:qt([K.common,K.specularmap,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.fog,K.lights,{emissive:{value:new zt(0)},specular:{value:new zt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:lt.meshphong_vert,fragmentShader:lt.meshphong_frag},standard:{uniforms:qt([K.common,K.envmap,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.roughnessmap,K.metalnessmap,K.fog,K.lights,{emissive:{value:new zt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:lt.meshphysical_vert,fragmentShader:lt.meshphysical_frag},toon:{uniforms:qt([K.common,K.aomap,K.lightmap,K.emissivemap,K.bumpmap,K.normalmap,K.displacementmap,K.gradientmap,K.fog,K.lights,{emissive:{value:new zt(0)}}]),vertexShader:lt.meshtoon_vert,fragmentShader:lt.meshtoon_frag},matcap:{uniforms:qt([K.common,K.bumpmap,K.normalmap,K.displacementmap,K.fog,{matcap:{value:null}}]),vertexShader:lt.meshmatcap_vert,fragmentShader:lt.meshmatcap_frag},points:{uniforms:qt([K.points,K.fog]),vertexShader:lt.points_vert,fragmentShader:lt.points_frag},dashed:{uniforms:qt([K.common,K.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:lt.linedashed_vert,fragmentShader:lt.linedashed_frag},depth:{uniforms:qt([K.common,K.displacementmap]),vertexShader:lt.depth_vert,fragmentShader:lt.depth_frag},normal:{uniforms:qt([K.common,K.bumpmap,K.normalmap,K.displacementmap,{opacity:{value:1}}]),vertexShader:lt.meshnormal_vert,fragmentShader:lt.meshnormal_frag},sprite:{uniforms:qt([K.sprite,K.fog]),vertexShader:lt.sprite_vert,fragmentShader:lt.sprite_frag},background:{uniforms:{uvTransform:{value:new st},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:lt.background_vert,fragmentShader:lt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new st}},vertexShader:lt.backgroundCube_vert,fragmentShader:lt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:lt.cube_vert,fragmentShader:lt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:lt.equirect_vert,fragmentShader:lt.equirect_frag},distance:{uniforms:qt([K.common,K.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:lt.distance_vert,fragmentShader:lt.distance_frag},shadow:{uniforms:qt([K.lights,K.fog,{color:{value:new zt(0)},opacity:{value:1}}]),vertexShader:lt.shadow_vert,fragmentShader:lt.shadow_frag}};ec.physical={uniforms:qt([ec.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new st},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new st},clearcoatNormalScale:{value:new Mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new st},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new st},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new st},sheen:{value:0},sheenColor:{value:new zt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new st},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new st},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new st},transmissionSamplerSize:{value:new Mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new st},attenuationDistance:{value:0},attenuationColor:{value:new zt(0)},specularColor:{value:new zt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new st},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new st},anisotropyVector:{value:new Mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new st}}]),vertexShader:lt.meshphysical_vert,fragmentShader:lt.meshphysical_frag};var Lp=new st;Lp.set(-1,0,0,0,1,0,0,0,1);var $v={[eo]:"LINEAR_TONE_MAPPING",[no]:"REINHARD_TONE_MAPPING",[io]:"CINEON_TONE_MAPPING",[ro]:"ACES_FILMIC_TONE_MAPPING",[oo]:"AGX_TONE_MAPPING",[ao]:"NEUTRAL_TONE_MAPPING",[so]:"CUSTOM_TONE_MAPPING"};var Zv=new Float32Array(16),Jv=new Float32Array(9),Kv=new Float32Array(4);var jv={[eo]:"Linear",[no]:"Reinhard",[io]:"Cineon",[ro]:"ACESFilmic",[oo]:"AgX",[ao]:"Neutral",[so]:"Custom"};var Qv={[Na]:"SHADOWMAP_TYPE_PCF",[Da]:"SHADOWMAP_TYPE_VSM"};var tM={[Oa]:"ENVMAP_TYPE_CUBE",[lo]:"ENVMAP_TYPE_CUBE",[za]:"ENVMAP_TYPE_CUBE_UV"};var eM={[lo]:"ENVMAP_MODE_REFRACTION"};var nM={[Ua]:"ENVMAP_BLENDING_MULTIPLY",[Fa]:"ENVMAP_BLENDING_MIX",[Ba]:"ENVMAP_BLENDING_ADD"};var Np=new st;Np.set(-1,0,0,0,1,0,0,0,1);var iM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);async function Dp(s={}){var t,e=s,n=!!globalThis.window,i=!!globalThis.WorkerGlobalScope,r=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(r){let{createRequire:d}=await import("node:module");var o=d(import.meta.url)}var a=!1;e.setup=function(){if(a)return;a=!0,e.initTBB();function d(A,I,V=(W=>W)){if(I)for(let W of I)A.push_back(V(W));return A}function p(A,I=(V=>V)){let V=[],W=A.size();for(let j=0;j<W;j++)V.push(I(A.get(j)));return V}function y(A,I=(V=>V)){let V=[],W=A.size();for(let j=0;j<W;j++){let it=A.get(j),ct=it.size(),Tt=[];for(let vt=0;vt<ct;vt++)Tt.push(I(it.get(vt)));V.push(Tt)}return V}function b(A){return A[0].length<3&&(A=[A]),d(new e.Vector2_vec2,A,I=>d(new e.Vector_vec2,I,V=>V instanceof Array?{x:V[0],y:V[1]}:V))}function E(A){for(let I=0;I<A.size();I++)A.get(I).delete();A.delete()}function D(A){return A[0]instanceof Array?{x:A[0][0],y:A[0][1]}:typeof A[0]=="number"?{x:A[0]||0,y:A[1]||0}:A[0]}function U(A){return A[0]instanceof Array?{x:A[0][0],y:A[0][1],z:A[0][2]}:typeof A[0]=="number"?{x:A[0]||0,y:A[1]||0,z:A[2]||0}:A[0]}function B(A){return A=="EvenOdd"?0:A=="NonZero"?1:A=="Negative"?3:2}function G(A){return A=="Round"?1:A=="Miter"?2:0}let X=e.CrossSection;function q(A,I="Positive"){if(A instanceof X)return A;{let V=b(A),W=new X(V,B(I));return E(V),W}}e.CrossSection.prototype.translate=function(...A){return this._Translate(D(A))},e.CrossSection.prototype.scale=function(A){return typeof A=="number"?this._Scale({x:A,y:A}):this._Scale(D([A]))},e.CrossSection.prototype.mirror=function(A){return this._Mirror(D([A]))},e.CrossSection.prototype.warp=function(A){let I=Je(function(W){let j=$t(W,"double"),it=$t(W+8,"double"),ct=[j,it];A(ct),pn(W,ct[0],"double"),pn(W+8,ct[1],"double")},"vi"),V=this._Warp(I);return Ke(I),V},e.CrossSection.prototype.decompose=function(){let A=this._Decompose(),I=p(A);return A.delete(),I},e.CrossSection.prototype.bounds=function(){let A=this._Bounds();return{min:["x","y"].map(I=>A.min[I]),max:["x","y"].map(I=>A.max[I])}},e.CrossSection.prototype.offset=function(A,I="Round",V=2,W=0){return this._Offset(A,G(I),V,W)},e.CrossSection.prototype.simplify=function(A=1e-6){return this._Simplify(A)},e.CrossSection.prototype.extrude=function(A,I=0,V=0,W=[1,1],j=!1){W=D([W]);let it=e._Extrude(this._ToPolygons(),A,I,V,W);return j?it.translate([0,0,-A/2]):it},e.CrossSection.prototype.revolve=function(A=0,I=360){return e._Revolve(this._ToPolygons(),A,I)},e.CrossSection.prototype.add=function(A){return this._add(q(A))},e.CrossSection.prototype.subtract=function(A){return this._subtract(q(A))},e.CrossSection.prototype.intersect=function(A){return this._intersect(q(A))},e.CrossSection.prototype.toPolygons=function(){let A=this._ToPolygons(),I=y(A,V=>[V.x,V.y]);return A.delete(),I},e.Manifold.prototype.smoothOut=function(A=52.5,I=0){return this._SmoothOut(A,I)},e.Manifold.prototype.warp=function(A){let I=Je(function(j){let it=$t(j,"double"),ct=$t(j+8,"double"),Tt=$t(j+16,"double"),vt=[it,ct,Tt];A(vt),pn(j,vt[0],"double"),pn(j+8,vt[1],"double"),pn(j+16,vt[2],"double")},"vi"),V=this._Warp(I);Ke(I);let W=V.status();if(W!=="NoError")throw new e.ManifoldError(W);return V},e.Manifold.prototype.warpBatch=function(A){let I=Je(function(j,it){let ct=e.HEAPF64??$;if(!ct)throw new Error("WASM heap is not initialized (HEAPF64 unavailable)");let Tt=new Float64Array(ct.buffer,j,it*3);A(Tt,it)},"vii"),V=this._WarpBatch(I);Ke(I);let W=V.status();if(W!=="NoError")throw new e.ManifoldError(W);return V},e.Manifold.prototype.calculateNormals=function(A=0,I=52.5){return this._CalculateNormals(A,I)},e.Manifold.prototype.smoothByNormals=function(A=0){return this._SmoothByNormals(A)},e.Manifold.prototype.setProperties=function(A,I){let V=this.numProp(),W=Je(function(it,ct,Tt){let vt=[];for(let At=0;At<A;++At)vt[At]=$t(it+8*At,"double");let pe=[];for(let At=0;At<3;++At)pe[At]=$t(ct+8*At,"double");let Le=[];for(let At=0;At<V;++At)Le[At]=$t(Tt+8*At,"double");I(vt,pe,Le);for(let At=0;At<A;++At)pn(it+8*At,vt[At],"double")},"viii"),j=this._SetProperties(A,W);return Ke(W),j},e.Manifold.prototype.translate=function(...A){return this._Translate(U(A))},e.Manifold.prototype.rotate=function(A,I,V){return Array.isArray(A)?this._Rotate(...A):this._Rotate(A,I||0,V||0)},e.Manifold.prototype.scale=function(A){return typeof A=="number"?this._Scale({x:A,y:A,z:A}):this._Scale(U([A]))},e.Manifold.prototype.mirror=function(A){return this._Mirror(U([A]))},e.Manifold.prototype.trimByPlane=function(A,I=0){return this._TrimByPlane(U([A]),I)},e.Manifold.prototype.slice=function(A=0){let I=this._Slice(A),V=new X(I,B("Positive"));return E(I),V},e.Manifold.prototype.project=function(){let A=this._Project(),I=new X(A,B("Positive"));return E(A),I},e.Manifold.prototype.rayCast=function(A,I){let V=this._RayCast(U([A]),U([I])),W=p(V,j=>({faceID:j.faceID,distance:j.distance,position:["x","y","z"].map(it=>j.position[it]),normal:["x","y","z"].map(it=>j.normal[it])}));return V.delete(),W},e.Manifold.prototype.split=function(A){let I=this._Split(A),V=p(I);return I.delete(),V},e.Manifold.prototype.splitByPlane=function(A,I=0){let V=this._SplitByPlane(U([A]),I),W=p(V);return V.delete(),W},e.Manifold.prototype.decompose=function(){let A=this._Decompose(),I=p(A);return A.delete(),I},e.Manifold.prototype.boundingBox=function(){let A=this._boundingBox();return{min:["x","y","z"].map(I=>A.min[I]),max:["x","y","z"].map(I=>A.max[I])}},e.Manifold.prototype.simplify=function(A=0){return this._Simplify(A)};class Z{constructor({numProp:I=3,triVerts:V=new Uint32Array,vertProperties:W=new Float32Array,mergeFromVert:j,mergeToVert:it,runIndex:ct,runOriginalID:Tt,faceID:vt,halfedgeTangent:pe,runTransform:Le,runFlags:At,tolerance:ls=0}={}){this.numProp=I,this.triVerts=V,this.vertProperties=W,this.mergeFromVert=j,this.mergeToVert=it,this.runIndex=ct,this.runOriginalID=Tt,this.faceID=vt,this.halfedgeTangent=pe,this.runTransform=Le,this.runFlags=At,this.tolerance=ls}get numTri(){return this.triVerts.length/3}get numVert(){return this.vertProperties.length/this.numProp}get numRun(){return this.runOriginalID.length}merge(){let{changed:I,mesh:V}=e._Merge(this);return Object.assign(this,{...V}),I}verts(I){return this.triVerts.subarray(3*I,3*(I+1))}position(I){return this.vertProperties.subarray(this.numProp*I,this.numProp*I+3)}extras(I){return this.vertProperties.subarray(this.numProp*I+3,this.numProp*(I+1))}tangent(I){return this.halfedgeTangent.subarray(4*I,4*(I+1))}transform(I){let V=new Array(16);for(let W of[0,1,2,3])for(let j of[0,1,2])V[4*W+j]=this.runTransform[12*I+3*W+j];return V[15]=1,V}backside(I){return this.runFlags!=null&&I<this.runFlags.length&&(this.runFlags[I]&1)!==0}hasNormals(I){return this.runFlags!=null&&I<this.runFlags.length&&(this.runFlags[I]&2)!==0}}e.Mesh=Z,e.Manifold.prototype.getMesh=function(A=-1){return new Z(this._GetMeshJS(A))},e.ManifoldError=function(I,...V){let W="Unknown error";switch(I){case"NonFiniteVertex":W="Non-finite vertex";break;case"NotManifold":W="Not manifold";break;case"VertexOutOfBounds":W="Vertex index out of bounds";break;case"PropertiesWrongLength":W="Properties have wrong length";break;case"MissingPositionProperties":W="Less than three properties";break;case"MergeVectorsDifferentLengths":W="Merge vectors have different lengths";break;case"MergeIndexOutOfBounds":W="Merge index out of bounds";break;case"TransformWrongLength":W="Transform vector has wrong length";break;case"RunIndexWrongLength":W="Run index vector has wrong length";break;case"FaceIDWrongLength":W="Face ID vector has wrong length";break;case"InvalidConstruction":W="Manifold constructed with invalid parameters";break;case"ResultTooLarge":W="Result exceeds maximum size";break;case"InvalidTangents":W="Invalid halfedge tangents";break}let j=Error.apply(this,[W,...V]);j.name=this.name="ManifoldError",this.message=j.message,this.stack=j.stack,this.code=I},e.ManifoldError.prototype=Object.create(Error.prototype,{constructor:{value:e.ManifoldError,writable:!0,configurable:!0}}),e.CrossSection=function(A,I="Positive"){let V=b(A),W=new X(V,B(I));return E(V),W},e.CrossSection.ofPolygons=function(A,I="Positive"){return new e.CrossSection(A,I)},e.CrossSection.square=function(...A){let I;A.length==0?I={x:1,y:1}:typeof A[0]=="number"?I={x:A[0],y:A[0]}:I=D(A);let V=A[1]||!1;return e._Square(I,V)},e.CrossSection.circle=function(A,I=0){return e._Circle(A,I)};function J(A){return function(...I){I.length==1&&(I=I[0]);let V=new e.Vector_crossSection;for(let j of I)V.push_back(q(j));let W=e["_crossSection"+A](V);return V.delete(),W}}e.CrossSection.compose=J("Compose"),e.CrossSection.union=J("UnionN"),e.CrossSection.difference=J("DifferenceN"),e.CrossSection.intersection=J("IntersectionN");function Q(A,I){d(A,I,V=>V instanceof Array?{x:V[0],y:V[1]}:V)}e.CrossSection.hull=function(...A){A.length==1&&(A=A[0]);let I=new e.Vector_vec2;for(let W of A)if(W instanceof X)e._crossSectionCollectVertices(I,W);else if(W instanceof Array&&W.length==2&&typeof W[0]=="number")I.push_back({x:W[0],y:W[1]});else if(W.x)I.push_back(W);else{let it=W[0].length==2&&typeof W[0][0]=="number"||W[0].x?[W]:W;for(let ct of it)Q(I,ct)}let V=e._crossSectionHullPoints(I);return I.delete(),V},e.CrossSection.prototype=Object.create(X.prototype),Object.defineProperty(e.CrossSection,Symbol.hasInstance,{get:()=>A=>A instanceof X});let tt=e.Manifold;e.Manifold=function(A){let I=new tt(A),V=I.status();if(V!=="NoError")throw new e.ManifoldError(V);return I},e.Manifold.ofMesh=function(A){return new e.Manifold(A)},e.Manifold.tetrahedron=function(){return e._Tetrahedron()},e.Manifold.cube=function(...A){let I;A.length==0?I={x:1,y:1,z:1}:typeof A[0]=="number"?I={x:A[0],y:A[0],z:A[0]}:I=U(A);let V=A[1]||!1;return e._Cube(I,V)},e.Manifold.cylinder=function(A,I,V=-1,W=0,j=!1){return e._Cylinder(A,I,V,W,j)},e.Manifold.sphere=function(A,I=0){return e._Sphere(A,I)},e.Manifold.smooth=function(A,I=[]){let V=new e.Vector_smoothness;d(V,I);let W=e._Smooth(A,V);return V.delete(),W},e.Manifold.extrude=function(A,I,V=0,W=0,j=[1,1],it=!1){return(A instanceof X?A:e.CrossSection(A,"Positive")).extrude(I,V,W,j,it)},e.Manifold.revolve=function(A,I=0,V=360){return(A instanceof X?A:e.CrossSection(A,"Positive")).revolve(I,V)},e.Manifold.reserveIDs=function(A){return e._ReserveIDs(A)};function nt(A){return function(...I){I.length==1&&(I=I[0]);let V=new e.Vector_manifold;for(let j of I)V.push_back(j);let W=e["_manifold"+A+"N"](V);return V.delete(),W}}e.Manifold.union=nt("Union"),e.Manifold.compose=e.Manifold.union,e.Manifold.difference=nt("Difference"),e.Manifold.intersection=nt("Intersection"),e.Manifold.levelSet=function(A,I,V,W=0,j=-1){let it={min:{x:I.min[0],y:I.min[1],z:I.min[2]},max:{x:I.max[0],y:I.max[1],z:I.max[2]}},ct=Je(function(vt){let pe=$t(vt,"double"),Le=$t(vt+8,"double"),At=$t(vt+16,"double");return A([pe,Le,At])},"di"),Tt=e._LevelSet(ct,it,V,W,j);return Ke(ct),Tt},e.ExecutionContext.prototype.fromMesh=function(A){return this._FromMesh(A)},e.ExecutionContext.prototype.smooth=function(A,I=[]){let V=new e.Vector_smoothness;d(V,I);let W=this._Smooth(A,V);return V.delete(),W},e.ExecutionContext.prototype.levelSet=function(A,I,V,W=0,j=-1){let it={min:{x:I.min[0],y:I.min[1],z:I.min[2]},max:{x:I.max[0],y:I.max[1],z:I.max[2]}},ct=Je(function(vt){let pe=$t(vt,"double"),Le=$t(vt+8,"double"),At=$t(vt+16,"double");return A([pe,Le,At])},"di"),Tt=this._LevelSet(ct,it,V,W,j);return Ke(ct),Tt};function rt(A,I){d(A,I,V=>V instanceof Array?{x:V[0],y:V[1],z:V[2]}:V)}e.Manifold.hull=function(...A){A.length==1&&(A=A[0]);let I=new e.Vector_vec3;for(let W of A)W instanceof tt?e._manifoldCollectVertices(I,W):W instanceof Array&&W.length==3&&typeof W[0]=="number"?I.push_back({x:W[0],y:W[1],z:W[2]}):W.x?I.push_back(W):rt(I,W);let V=e._manifoldHullPoints(I);return I.delete(),V},e.Manifold.prototype=Object.create(tt.prototype),Object.defineProperty(e.Manifold,Symbol.hasInstance,{get:()=>A=>A instanceof tt}),e.triangulate=function(A,I=-1,V=!0){let W=b(A),j=p(e._Triangulate(W,I,V),it=>[it[0],it[1],it[2]]);return E(W),j}};var c=[],l="./this.program",u=(d,p)=>{throw p},h=import.meta.url,f="";function m(d){return e.locateFile?e.locateFile(d,f):f+d}var g,x;if(r){var M=o("node:fs");h.startsWith("file:")&&(f=o("node:path").dirname(o("node:url").fileURLToPath(h))+"/"),x=d=>{d=T(d)?new URL(d):d;var p=M.readFileSync(d);return p},g=async(d,p=!0)=>{d=T(d)?new URL(d):d;var y=M.readFileSync(d,p?void 0:"utf8");return y},process.argv.length>1&&(l=process.argv[1].replace(/\\/g,"/")),c=process.argv.slice(2),u=(d,p)=>{throw process.exitCode=d,p}}else if(n||i){try{f=new URL(".",h).href}catch{}i&&(x=d=>{var p=new XMLHttpRequest;return p.open("GET",d,!1),p.responseType="arraybuffer",p.send(null),new Uint8Array(p.response)}),g=async d=>{if(T(d))return new Promise((y,b)=>{var E=new XMLHttpRequest;E.open("GET",d,!0),E.responseType="arraybuffer",E.onload=()=>{if(E.status==200||E.status==0&&E.response){y(E.response);return}b(E.status)},E.onerror=b,E.send(null)});var p=await fetch(d,{credentials:"same-origin"});if(p.ok)return p.arrayBuffer();throw new Error(p.status+" : "+p.url)}}var w=console.log.bind(console),_=console.error.bind(console),v,S=!1,T=d=>d.startsWith("file://"),R,P,L,O,N,k,F,z,Y,$,H,et,at=!1;function ut(){var d=Gi.buffer;L=new Int8Array(d),N=new Int16Array(d),O=new Uint8Array(d),k=new Uint16Array(d),F=new Int32Array(d),z=new Uint32Array(d),Y=new Float32Array(d),$=new Float64Array(d),H=new BigInt64Array(d),et=new BigUint64Array(d)}function yt(){if(e.preRun)for(typeof e.preRun=="function"&&(e.preRun=[e.preRun]);e.preRun.length;)_l(e.preRun.shift());Xo(Yo)}function Ct(){at=!0,je.J()}function Rt(){if(e.postRun)for(typeof e.postRun=="function"&&(e.postRun=[e.postRun]);e.postRun.length;)gl(e.postRun.shift());Xo(qo)}function de(d){e.onAbort?.(d),d="Aborted("+d+")",_(d),S=!0,d+=". Build with -sASSERTIONS for more info.";var p=new WebAssembly.RuntimeError(d);throw P?.(p),p}var Xe;function oe(){return e.locateFile?m("manifold.wasm"):new URL("manifold.wasm",import.meta.url).href}function fn(d){if(d==Xe&&v)return new Uint8Array(v);if(x)return x(d);throw"both async and sync fetching of the wasm failed"}async function dn(d){if(!v)try{var p=await g(d);return new Uint8Array(p)}catch{}return fn(d)}async function me(d,p){try{var y=await dn(d),b=await WebAssembly.instantiate(y,p);return b}catch(E){_(`failed to asynchronously prepare wasm: ${E}`),de(E)}}async function ge(d,p,y){if(!d&&!T(p)&&!r)try{var b=fetch(p,{credentials:"same-origin"}),E=await WebAssembly.instantiateStreaming(b,y);return E}catch(D){_(`wasm streaming compile failed: ${D}`),_("falling back to ArrayBuffer instantiation")}return me(p,y)}function _e(){var d={a:th};return d}async function qe(){function d(D,U){return je=D.exports,je=eh(je),Qu(je),ut(),je}function p(D){return d(D.instance)}var y=_e();if(e.instantiateWasm)return new Promise((D,U)=>{e.instantiateWasm(y,(B,G)=>{D(d(B,G))})});Xe??=oe();var b=await ge(v,Xe,y),E=p(b);return E}class Pe{name="ExitStatus";constructor(p){this.message=`Program terminated with exit(${p})`,this.status=p}}var Xo=d=>{for(;d.length>0;)d.shift()(e)},qo=[],gl=d=>qo.push(d),Yo=[],_l=d=>Yo.push(d);function $t(d,p="i8"){switch(p.endsWith("*")&&(p="*"),p){case"i1":return L[d>>>0];case"i8":return L[d>>>0];case"i16":return N[d>>>1>>>0];case"i32":return F[d>>>2>>>0];case"i64":return H[d>>>3>>>0];case"float":return Y[d>>>2>>>0];case"double":return $[d>>>3>>>0];case"*":return z[d>>>2>>>0];default:de(`invalid type for getValue: ${p}`)}}var xl=!0;function pn(d,p,y="i8"){switch(y.endsWith("*")&&(y="*"),y){case"i1":L[d>>>0]=p;break;case"i8":L[d>>>0]=p;break;case"i16":N[d>>>1>>>0]=p;break;case"i32":F[d>>>2>>>0]=p;break;case"i64":H[d>>>3>>>0]=BigInt(p);break;case"float":Y[d>>>2>>>0]=p;break;case"double":$[d>>>3>>>0]=p;break;case"*":z[d>>>2>>>0]=p;break;default:de(`invalid type for setValue: ${y}`)}}class yl{constructor(p){this.excPtr=p,this.ptr=p-24}set_type(p){z[this.ptr+4>>>2>>>0]=p}get_type(){return z[this.ptr+4>>>2>>>0]}set_destructor(p){z[this.ptr+8>>>2>>>0]=p}get_destructor(){return z[this.ptr+8>>>2>>>0]}set_caught(p){p=p?1:0,L[this.ptr+12>>>0]=p}get_caught(){return L[this.ptr+12>>>0]!=0}set_rethrown(p){p=p?1:0,L[this.ptr+13>>>0]=p}get_rethrown(){return L[this.ptr+13>>>0]!=0}init(p,y){this.set_adjusted_ptr(0),this.set_type(p),this.set_destructor(y)}set_adjusted_ptr(p){z[this.ptr+16>>>2>>>0]=p}get_adjusted_ptr(){return z[this.ptr+16>>>2>>>0]}}var $o=0,vl=0;function Ml(d,p,y){d>>>=0,p>>>=0,y>>>=0;var b=new yl(d);throw b.init(p,y),$o=d,vl++,$o}var Sl=()=>de(""),Li={},Jr=d=>{for(;d.length;){var p=d.pop(),y=d.pop();y(p)}};function Qn(d){return this.fromWireType(z[d>>>2>>>0])}var mn={},Ye={},Ni={},bl=class extends Error{constructor(p){super(p),this.name="InternalError"}},Di=d=>{throw new bl(d)},Ie=(d,p,y)=>{d.forEach(B=>Ni[B]=p);function b(B){var G=y(B);G.length!==d.length&&Di("Mismatched type converter count");for(var X=0;X<d.length;++X)Zt(d[X],G[X])}var E=new Array(p.length),D=[],U=0;for(let[B,G]of p.entries())Ye.hasOwnProperty(G)?E[B]=Ye[G]:(D.push(G),mn.hasOwnProperty(G)||(mn[G]=[]),mn[G].push(()=>{E[B]=Ye[G],++U,U===D.length&&b(E)}));D.length===0&&b(E)},wl=function(d){d>>>=0;var p=Li[d];delete Li[d];var y=p.rawConstructor,b=p.rawDestructor,E=p.fields,D=E.map(U=>U.getterReturnType).concat(E.map(U=>U.setterArgumentType));Ie([d],D,U=>{var B={};for(var[G,X]of E.entries()){let q=U[G],Z=X.getter,J=X.getterContext,Q=U[G+E.length],tt=X.setter,nt=X.setterContext;B[X.fieldName]={read:rt=>q.fromWireType(Z(J,rt)),write:(rt,A)=>{var I=[];tt(nt,rt,Q.toWireType(I,A)),Jr(I)},optional:q.optional}}return[{name:p.name,fromWireType:q=>{var Z={};for(var J in B)Z[J]=B[J].read(q);return b(q),Z},toWireType:(q,Z)=>{for(var J in B)if(!(J in Z)&&!B[J].optional)throw new TypeError(`Missing field: "${J}"`);var Q=y();for(J in B)B[J].write(Q,Z[J]);return q!==null&&q.push(b,Q),Q},readValueFromPointer:Qn,destructorFunction:b}]})},Nt=d=>{d>>>=0;for(var p="";;){var y=O[d++>>>0];if(!y)return p;p+=String.fromCharCode(y)}},ti=class extends Error{constructor(p){super(p),this.name="BindingError"}},mt=d=>{throw new ti(d)};function Tl(d,p,y={}){var b=p.name;if(d||mt(`type "${b}" must have a positive integer typeid pointer`),Ye.hasOwnProperty(d)){if(y.ignoreDuplicateRegistrations)return;mt(`Cannot register type '${b}' twice`)}if(Ye[d]=p,delete Ni[d],mn.hasOwnProperty(d)){var E=mn[d];delete mn[d],E.forEach(D=>D())}}function Zt(d,p,y={}){return Tl(d,p,y)}var Zo=(d,p,y)=>{switch(p){case 1:return y?b=>L[b>>>0]:b=>O[b>>>0];case 2:return y?b=>N[b>>>1>>>0]:b=>k[b>>>1>>>0];case 4:return y?b=>F[b>>>2>>>0]:b=>z[b>>>2>>>0];case 8:return y?b=>H[b>>>3>>>0]:b=>et[b>>>3>>>0];default:throw new TypeError(`invalid integer width (${p}): ${d}`)}},Al=function(d,p,y,b,E){d>>>=0,p>>>=0,y>>>=0,p=Nt(p);let D=b===0n,U=B=>B;if(D){let B=y*8;U=G=>BigInt.asUintN(B,G),E=U(E)}Zt(d,{name:p,fromWireType:U,toWireType:(B,G)=>(typeof G=="number"&&(G=BigInt(G)),G),readValueFromPointer:Zo(p,y,!D),destructorFunction:null})};function El(d,p,y,b){d>>>=0,p>>>=0,p=Nt(p),Zt(d,{name:p,fromWireType:function(E){return!!E},toWireType:function(E,D){return D?y:b},readValueFromPointer:function(E){return this.fromWireType(O[E>>>0])},destructorFunction:null})}var Cl=d=>({count:d.count,deleteScheduled:d.deleteScheduled,preservePointerOnDelete:d.preservePointerOnDelete,ptr:d.ptr,ptrType:d.ptrType,smartPtr:d.smartPtr,smartPtrType:d.smartPtrType}),Kr=d=>{function p(y){return y.$$.ptrType.registeredClass.name}mt(p(d)+" instance already deleted")},jr=!1,Jo=d=>{},Rl=d=>{d.smartPtr?d.smartPtrType.rawDestructor(d.smartPtr):d.ptrType.registeredClass.rawDestructor(d.ptr)},Ko=d=>{d.count.value-=1;var p=d.count.value===0;p&&Rl(d)},ei=d=>globalThis.FinalizationRegistry?(jr=new FinalizationRegistry(p=>{Ko(p.$$)}),ei=p=>{var y=p.$$,b=!!y.smartPtr;if(b){var E={$$:y};jr.register(p,E,p)}return p},Jo=p=>jr.unregister(p),ei(d)):(ei=p=>p,d),Ui=[],Pl=()=>{for(;Ui.length;){var d=Ui.pop();d.$$.deleteScheduled=!1,d.delete()}},jo,Il=()=>{let d=Fi.prototype;Object.assign(d,{isAliasOf(y){if(!(this instanceof Fi)||!(y instanceof Fi))return!1;var b=this.$$.ptrType.registeredClass,E=this.$$.ptr;y.$$=y.$$;for(var D=y.$$.ptrType.registeredClass,U=y.$$.ptr;b.baseClass;)E=b.upcast(E),b=b.baseClass;for(;D.baseClass;)U=D.upcast(U),D=D.baseClass;return b===D&&E===U},clone(){if(this.$$.ptr||Kr(this),this.$$.preservePointerOnDelete)return this.$$.count.value+=1,this;var y=ei(Object.create(Object.getPrototypeOf(this),{$$:{value:Cl(this.$$)}}));return y.$$.count.value+=1,y.$$.deleteScheduled=!1,y},delete(){this.$$.ptr||Kr(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&mt("Object already scheduled for deletion"),Jo(this),Ko(this.$$),this.$$.preservePointerOnDelete||(this.$$.smartPtr=void 0,this.$$.ptr=void 0)},isDeleted(){return!this.$$.ptr},deleteLater(){return this.$$.ptr||Kr(this),this.$$.deleteScheduled&&!this.$$.preservePointerOnDelete&&mt("Object already scheduled for deletion"),Ui.push(this),Ui.length===1&&jo&&jo(Pl),this.$$.deleteScheduled=!0,this}});let p=Symbol.dispose;p&&(d[p]=d.delete)};function Fi(){}var Bi=(d,p)=>Object.defineProperty(p,"name",{value:d}),Qo={},ta=(d,p,y)=>{if(d[p].overloadTable===void 0){var b=d[p];d[p]=function(...E){return d[p].overloadTable.hasOwnProperty(E.length)||mt(`Function '${y}' called with an invalid number of arguments (${E.length}) - expects one of (${d[p].overloadTable})!`),d[p].overloadTable[E.length].apply(this,E)},d[p].overloadTable=[],d[p].overloadTable[b.argCount]=b}},ni=(d,p,y)=>{e.hasOwnProperty(d)?((y===void 0||e[d].overloadTable!==void 0&&e[d].overloadTable[y]!==void 0)&&mt(`Cannot register public name '${d}' twice`),ta(e,d,d),e[d].overloadTable.hasOwnProperty(y)&&mt(`Cannot register multiple overloads of a function with the same number of arguments (${y})!`),e[d].overloadTable[y]=p):(e[d]=p,e[d].argCount=y)},Ll=48,Nl=57,Dl=d=>{d=d.replace(/[^a-zA-Z0-9_]/g,"$");var p=d.charCodeAt(0);return p>=Ll&&p<=Nl?`_${d}`:d};function Ul(d,p,y,b,E,D,U,B){this.name=d,this.constructor=p,this.instancePrototype=y,this.rawDestructor=b,this.baseClass=E,this.getActualType=D,this.upcast=U,this.downcast=B,this.pureVirtualFunctions=[]}var Qr=(d,p,y)=>{for(;p!==y;)p.upcast||mt(`Expected null or instance of ${y.name}, got an instance of ${p.name}`),d=p.upcast(d),p=p.baseClass;return d},ts=d=>{if(d===null)return"null";var p=typeof d;return p==="object"||p==="array"||p==="function"?d.toString():""+d};function Fl(d,p){if(p===null)return this.isReference&&mt(`null is not a valid ${this.name}`),0;p.$$||mt(`Cannot pass "${ts(p)}" as a ${this.name}`),p.$$.ptr||mt(`Cannot pass deleted object as a pointer of type ${this.name}`);var y=p.$$.ptrType.registeredClass,b=Qr(p.$$.ptr,y,this.registeredClass);return b}function Bl(d,p){var y;if(p===null)return this.isReference&&mt(`null is not a valid ${this.name}`),this.isSmartPointer?(y=this.rawConstructor(),d!==null&&d.push(this.rawDestructor,y),y):0;(!p||!p.$$)&&mt(`Cannot pass "${ts(p)}" as a ${this.name}`),p.$$.ptr||mt(`Cannot pass deleted object as a pointer of type ${this.name}`),!this.isConst&&p.$$.ptrType.isConst&&mt(`Cannot convert argument of type ${p.$$.smartPtrType?p.$$.smartPtrType.name:p.$$.ptrType.name} to parameter type ${this.name}`);var b=p.$$.ptrType.registeredClass;if(y=Qr(p.$$.ptr,b,this.registeredClass),this.isSmartPointer)switch(p.$$.smartPtr===void 0&&mt("Passing raw pointer to smart pointer is illegal"),this.sharingPolicy){case 0:p.$$.smartPtrType===this?y=p.$$.smartPtr:mt(`Cannot convert argument of type ${p.$$.smartPtrType?p.$$.smartPtrType.name:p.$$.ptrType.name} to parameter type ${this.name}`);break;case 1:y=p.$$.smartPtr;break;case 2:if(p.$$.smartPtrType===this)y=p.$$.smartPtr;else{var E=p.clone();y=this.rawShare(y,Dt.toHandle(()=>E.delete())),d!==null&&d.push(this.rawDestructor,y)}break;default:mt("Unsupported sharing policy")}return y}function Ol(d,p){if(p===null)return this.isReference&&mt(`null is not a valid ${this.name}`),0;p.$$||mt(`Cannot pass "${ts(p)}" as a ${this.name}`),p.$$.ptr||mt(`Cannot pass deleted object as a pointer of type ${this.name}`),p.$$.ptrType.isConst&&mt(`Cannot convert argument of type ${p.$$.ptrType.name} to parameter type ${this.name}`);var y=p.$$.ptrType.registeredClass,b=Qr(p.$$.ptr,y,this.registeredClass);return b}var ea=(d,p,y)=>{if(p===y)return d;if(y.baseClass===void 0)return null;var b=ea(d,p,y.baseClass);return b===null?null:y.downcast(b)},zl={},kl=(d,p)=>{for(p===void 0&&mt("ptr should not be undefined");d.baseClass;)p=d.upcast(p),d=d.baseClass;return p},Vl=(d,p)=>(p=kl(d,p),zl[p]),Oi=(d,p)=>{(!p.ptrType||!p.ptr)&&Di("makeClassHandle requires ptr and ptrType");var y=!!p.smartPtrType,b=!!p.smartPtr;return y!==b&&Di("Both smartPtrType and smartPtr must be specified"),p.count={value:1},ei(Object.create(d,{$$:{value:p,writable:!0}}))};function Gl(d){var p=this.getPointee(d);if(!p)return this.destructor(d),null;var y=Vl(this.registeredClass,p);if(y!==void 0){if(y.$$.count.value===0)return y.$$.ptr=p,y.$$.smartPtr=d,y.clone();var b=y.clone();return this.destructor(d),b}function E(){return this.isSmartPointer?Oi(this.registeredClass.instancePrototype,{ptrType:this.pointeeType,ptr:p,smartPtrType:this,smartPtr:d}):Oi(this.registeredClass.instancePrototype,{ptrType:this,ptr:d})}var D=this.registeredClass.getActualType(p),U=Qo[D];if(!U)return E.call(this);var B;this.isConst?B=U.constPointerType:B=U.pointerType;var G=ea(p,this.registeredClass,B.registeredClass);return G===null?E.call(this):this.isSmartPointer?Oi(B.registeredClass.instancePrototype,{ptrType:B,ptr:G,smartPtrType:this,smartPtr:d}):Oi(B.registeredClass.instancePrototype,{ptrType:B,ptr:G})}var Hl=()=>{Object.assign(zi.prototype,{getPointee(d){return this.rawGetPointee&&(d=this.rawGetPointee(d)),d},destructor(d){this.rawDestructor?.(d)},readValueFromPointer:Qn,fromWireType:Gl})};function zi(d,p,y,b,E,D,U,B,G,X,q){this.name=d,this.registeredClass=p,this.isReference=y,this.isConst=b,this.isSmartPointer=E,this.pointeeType=D,this.sharingPolicy=U,this.rawGetPointee=B,this.rawConstructor=G,this.rawShare=X,this.rawDestructor=q,!E&&p.baseClass===void 0?b?(this.toWireType=Fl,this.destructorFunction=null):(this.toWireType=Ol,this.destructorFunction=null):this.toWireType=Bl}var na=(d,p,y)=>{e.hasOwnProperty(d)||Di("Replacing nonexistent public symbol"),e[d].overloadTable!==void 0&&y!==void 0?e[d].overloadTable[y]=p:(e[d]=p,e[d].argCount=y)},ki=d=>ii.get(d),Wl=(d,p,y=[],b=!1)=>{var E=ki(p),D=E(...y);function U(B){return d[0]=="p"?B>>>0:B}return U(D)},Xl=(d,p,y=!1)=>(...b)=>Wl(d,p,b,y),ae=(d,p,y=!1)=>{d=Nt(d);function b(){if(d.includes("p"))return Xl(d,p,y);var D=ki(p);return D}var E=b();return typeof E!="function"&&mt(`unknown function pointer with signature ${d}: ${p}`),E};class ql extends Error{}var ia=d=>{var p=pa(d),y=Nt(p);return xe(p),y},Vi=(d,p)=>{var y=[],b={};function E(D){if(!b[D]&&!Ye[D]){if(Ni[D]){Ni[D].forEach(E);return}y.push(D),b[D]=!0}}throw p.forEach(E),new ql(`${d}: `+y.map(ia).join([", "]))};function Yl(d,p,y,b,E,D,U,B,G,X,q,Z,J){d>>>=0,p>>>=0,y>>>=0,b>>>=0,E>>>=0,D>>>=0,U>>>=0,B>>>=0,G>>>=0,X>>>=0,q>>>=0,Z>>>=0,J>>>=0,q=Nt(q),D=ae(E,D),B&&=ae(U,B),X&&=ae(G,X),J=ae(Z,J);var Q=Dl(q);ni(Q,function(){Vi(`Cannot construct ${q} due to unbound types`,[b])}),Ie([d,p,y],b?[b]:[],tt=>{tt=tt[0];var nt,rt;b?(nt=tt.registeredClass,rt=nt.instancePrototype):rt=Fi.prototype;var A=Bi(q,function(...ct){if(Object.getPrototypeOf(this)!==I)throw new ti(`Use 'new' to construct ${q}`);if(V.constructor_body===void 0)throw new ti(`${q} has no accessible constructor`);var Tt=V.constructor_body[ct.length];if(Tt===void 0)throw new ti(`Tried to invoke ctor of ${q} with invalid number of parameters (${ct.length}) - expected (${Object.keys(V.constructor_body).toString()}) parameters instead!`);return Tt.apply(this,ct)}),I=Object.create(rt,{constructor:{value:A}});A.prototype=I;var V=new Ul(q,A,I,J,nt,D,B,X);V.baseClass&&(V.baseClass.__derivedClasses??=[],V.baseClass.__derivedClasses.push(V));var W=new zi(q,V,!0,!1,!1),j=new zi(q+"*",V,!1,!1,!1),it=new zi(q+" const*",V,!1,!0,!1);return Qo[d]={pointerType:j,constPointerType:it},na(Q,A),[W,j,it]})}var es=(d,p)=>{for(var y=[],b=0;b<d;b++)y.push(z[p+b*4>>>2>>>0]);return y};function $l(d){for(var p=1;p<d.length;++p)if(d[p]!==null&&d[p].destructorFunction===void 0)return!0;return!1}var Zl={ftf:function(p,y,b,E,D,U,B){return function(){var G=b(E),X=U(G);return X}},tffn:function(p,y,b,E,D,U,B){return function(){var G=B(null,this);b(E,G)}},ttfn:function(p,y,b,E,D,U,B){return function(){var G=B(null,this),X=b(E,G),q=U(X);return q}},ttfnn:function(p,y,b,E,D,U,B,G){return function(X){var q=B(null,this),Z=G(null,X),J=b(E,q,Z),Q=U(J);return Q}},ttfnnn:function(p,y,b,E,D,U,B,G,X){return function(q,Z){var J=B(null,this),Q=G(null,q),tt=X(null,Z),nt=b(E,J,Q,tt),rt=U(nt);return rt}},ttfnntnnn:function(p,y,b,E,D,U,B,G,X,q,Z,J,Q){return function(tt,nt,rt,A,I){var V=B(null,this),W=G(null,tt),j=X(null,nt),it=q(null,rt),ct=Z(null,A),Tt=J(null,I),vt=b(E,V,W,j,it,ct,Tt);Q(j);var pe=U(vt);return pe}},tffnt:function(p,y,b,E,D,U,B,G,X){return function(q){var Z=B(null,this),J=G(null,q);b(E,Z,J),X(J)}},tffnnt:function(p,y,b,E,D,U,B,G,X,q){return function(Z,J){var Q=B(null,this),tt=G(null,Z),nt=X(null,J);b(E,Q,tt,nt),q(nt)}},ttfnnt:function(p,y,b,E,D,U,B,G,X,q){return function(Z,J){var Q=B(null,this),tt=G(null,Z),nt=X(null,J),rt=b(E,Q,tt,nt);q(nt);var A=U(rt);return A}},tffnn:function(p,y,b,E,D,U,B,G){return function(X){var q=B(null,this),Z=G(null,X);b(E,q,Z)}},tffnnn:function(p,y,b,E,D,U,B,G,X){return function(q,Z){var J=B(null,this),Q=G(null,q),tt=X(null,Z);b(E,J,Q,tt)}},ftfnn:function(p,y,b,E,D,U,B,G,X){return function(q,Z){var J=G(null,q),Q=X(null,Z),tt=b(E,J,Q),nt=U(tt);return nt}},ttfnt:function(p,y,b,E,D,U,B,G,X){return function(q){var Z=B(null,this),J=G(null,q),Q=b(E,Z,J);X(J);var tt=U(Q);return tt}},ttfnnnnn:function(p,y,b,E,D,U,B,G,X,q,Z){return function(J,Q,tt,nt){var rt=B(null,this),A=G(null,J),I=X(null,Q),V=q(null,tt),W=Z(null,nt),j=b(E,rt,A,I,V,W),it=U(j);return it}},ftftn:function(p,y,b,E,D,U,B,G,X,q){return function(Z,J){var Q=G(null,Z),tt=X(null,J),nt=b(E,Q,tt);q(Q);var rt=U(nt);return rt}},ftfn:function(p,y,b,E,D,U,B,G){return function(X){var q=G(null,X),Z=b(E,q),J=U(Z);return J}},fffnn:function(p,y,b,E,D,U,B,G,X){return function(q,Z){var J=G(null,q),Q=X(null,Z);b(E,J,Q)}},ttfntn:function(p,y,b,E,D,U,B,G,X,q){return function(Z,J){var Q=B(null,this),tt=G(null,Z),nt=X(null,J),rt=b(E,Q,tt,nt);q(tt);var A=U(rt);return A}},ttfnnnn:function(p,y,b,E,D,U,B,G,X,q){return function(Z,J,Q){var tt=B(null,this),nt=G(null,Z),rt=X(null,J),A=q(null,Q),I=b(E,tt,nt,rt,A),V=U(I);return V}},ttfntt:function(p,y,b,E,D,U,B,G,X,q,Z){return function(J,Q){var tt=B(null,this),nt=G(null,J),rt=X(null,Q),A=b(E,tt,nt,rt);q(nt),Z(rt);var I=U(A);return I}},ftfnnnnn:function(p,y,b,E,D,U,B,G,X,q,Z,J){return function(Q,tt,nt,rt,A){var I=G(null,Q),V=X(null,tt),W=q(null,nt),j=Z(null,rt),it=J(null,A),ct=b(E,I,V,W,j,it),Tt=U(ct);return Tt}},ftfnnnnt:function(p,y,b,E,D,U,B,G,X,q,Z,J,Q){return function(tt,nt,rt,A,I){var V=G(null,tt),W=X(null,nt),j=q(null,rt),it=Z(null,A),ct=J(null,I),Tt=b(E,V,W,j,it,ct);Q(ct);var vt=U(Tt);return vt}},ftfnnn:function(p,y,b,E,D,U,B,G,X,q){return function(Z,J,Q){var tt=G(null,Z),nt=X(null,J),rt=q(null,Q),A=b(E,tt,nt,rt),I=U(A);return I}},ftfntnnn:function(p,y,b,E,D,U,B,G,X,q,Z,J,Q){return function(tt,nt,rt,A,I){var V=G(null,tt),W=X(null,nt),j=q(null,rt),it=Z(null,A),ct=J(null,I),Tt=b(E,V,W,j,it,ct);Q(W);var vt=U(Tt);return vt}},fffn:function(p,y,b,E,D,U,B,G){return function(X){var q=G(null,X);b(E,q)}},fff:function(p,y,b,E,D,U,B){return function(){b(E)}}};function Jl(d,p,y,b){let E=[p?"t":"f",y?"t":"f",b?"t":"f"];for(let D=p?1:2;D<d.length;++D){let U=d[D],B="";U.destructorFunction===void 0?B="u":U.destructorFunction===null?B="n":B="t",E.push(B)}return E.join("")}function ns(d,p,y,b,E,D){var U=p.length;U<2&&mt("argTypes array size mismatch! Must at least get return value and 'this' types!");for(var B=p[1]!==null&&y!==null,G=$l(p),X=!p[0].isVoid,q=p[0],Z=p[1],J=[d,mt,b,E,Jr,q.fromWireType.bind(q),Z?.toWireType.bind(Z)],Q=2;Q<U;++Q){var tt=p[Q];J.push(tt.toWireType.bind(tt))}if(!G)for(var Q=B?1:2;Q<p.length;++Q)p[Q].destructorFunction!==null&&J.push(p[Q].destructorFunction);var nt=Jl(p,B,X,D),rt=Zl[nt](...J);return Bi(d,rt)}var Kl=function(d,p,y,b,E,D){d>>>=0,y>>>=0,b>>>=0,E>>>=0,D>>>=0;var U=es(p,y);E=ae(b,E),Ie([],[d],B=>{B=B[0];var G=`constructor ${B.name}`;if(B.registeredClass.constructor_body===void 0&&(B.registeredClass.constructor_body=[]),B.registeredClass.constructor_body[p-1]!==void 0)throw new ti(`Cannot register multiple constructors with identical number of parameters (${p-1}) for class '${B.name}'! Overload resolution is currently only performed using the parameter count, not actual type info!`);return B.registeredClass.constructor_body[p-1]=()=>{Vi(`Cannot construct ${B.name} due to unbound types`,U)},Ie([],U,X=>(X.splice(1,0,null),B.registeredClass.constructor_body[p-1]=ns(G,X,null,E,D),[])),[]})},ra=d=>{d=d.trim();let p=d.indexOf("(");return p===-1?d:d.slice(0,p)},jl=function(d,p,y,b,E,D,U,B,G,X){d>>>=0,p>>>=0,b>>>=0,E>>>=0,D>>>=0,U>>>=0;var q=es(y,b);p=Nt(p),p=ra(p),D=ae(E,D,G),Ie([],[d],Z=>{Z=Z[0];var J=`${Z.name}.${p}`;p.startsWith("@@")&&(p=Symbol[p.substring(2)]),B&&Z.registeredClass.pureVirtualFunctions.push(p);function Q(){Vi(`Cannot call ${J} due to unbound types`,q)}var tt=Z.registeredClass.instancePrototype,nt=tt[p];return nt===void 0||nt.overloadTable===void 0&&nt.className!==Z.name&&nt.argCount===y-2?(Q.argCount=y-2,Q.className=Z.name,tt[p]=Q):(ta(tt,p,J),tt[p].overloadTable[y-2]=Q),Ie([],q,rt=>{var A=ns(J,rt,Z,D,U,G);return tt[p].overloadTable===void 0?(A.argCount=y-2,tt[p]=A):tt[p].overloadTable[y-2]=A,[]}),[]})},sa=[],$e=[0,1,,1,null,1,!0,1,!1,1];function is(d){d>>>=0,d>9&&--$e[d+1]===0&&($e[d]=void 0,sa.push(d))}var Dt={toValue:d=>(d||mt(`Cannot use deleted val. handle = ${d}`),$e[d]),toHandle:d=>{switch(d){case void 0:return 2;case null:return 4;case!0:return 6;case!1:return 8;default:{let p=sa.pop()||$e.length;return $e[p]=d,$e[p+1]=1,p}}}},oa={name:"emscripten::val",fromWireType:d=>{var p=Dt.toValue(d);return is(d),p},toWireType:(d,p)=>Dt.toHandle(p),readValueFromPointer:Qn,destructorFunction:null};function Ql(d){return d>>>=0,Zt(d,oa)}var rs=(d,p,y)=>{switch(p){case 1:return y?function(b){return this.fromWireType(L[b>>>0])}:function(b){return this.fromWireType(O[b>>>0])};case 2:return y?function(b){return this.fromWireType(N[b>>>1>>>0])}:function(b){return this.fromWireType(k[b>>>1>>>0])};case 4:return y?function(b){return this.fromWireType(F[b>>>2>>>0])}:function(b){return this.fromWireType(z[b>>>2>>>0])};default:throw new TypeError(`invalid integer width (${p}): ${d}`)}};function tu(d){return d===0?"object":d===1?"number":"string"}function eu(d,p,y,b,E){d>>>=0,p>>>=0,y>>>=0,p=Nt(p);let D=tu(E);switch(D){case"object":{let X=function(){};X.values={},Zt(d,{name:p,constructor:X,valueType:D,fromWireType:function(q){return this.constructor.values[q]},toWireType:(q,Z)=>Z.value,readValueFromPointer:rs(p,y,b),destructorFunction:null}),ni(p,X);break}case"number":{var U={};Zt(d,{name:p,keysMap:U,valueType:D,fromWireType:X=>X,toWireType:(X,q)=>q,readValueFromPointer:rs(p,y,b),destructorFunction:null}),ni(p,U),delete e[p].argCount;break}case"string":{var B={},G={},U={};Zt(d,{name:p,valuesMap:B,reverseMap:G,keysMap:U,valueType:D,fromWireType:function(q){return this.reverseMap[q]},toWireType:function(q,Z){return this.valuesMap[Z]},readValueFromPointer:rs(p,y,b),destructorFunction:null}),ni(p,U),delete e[p].argCount;break}}}var aa=(d,p)=>{var y=Ye[d];return y===void 0&&mt(`${p} has unknown type ${ia(d)}`),y};function nu(d,p,y){d>>>=0,p>>>=0;var b=aa(d,"enum");switch(p=Nt(p),b.valueType){case"object":{var E=b.constructor,D=Object.create(b.constructor.prototype,{value:{value:y},constructor:{value:Bi(`${b.name}_${p}`,function(){})}});E.values[y]=D,E[p]=D;break}case"number":{b.keysMap[p]=y;break}case"string":{b.valuesMap[p]=y,b.reverseMap[y]=p,b.keysMap[p]=p;break}}}var iu=(d,p)=>{switch(p){case 4:return function(y){return this.fromWireType(Y[y>>>2>>>0])};case 8:return function(y){return this.fromWireType($[y>>>3>>>0])};default:throw new TypeError(`invalid float width (${p}): ${d}`)}},ru=function(d,p,y){d>>>=0,p>>>=0,y>>>=0,p=Nt(p),Zt(d,{name:p,fromWireType:b=>b,toWireType:(b,E)=>E,readValueFromPointer:iu(p,y),destructorFunction:null})};function su(d,p,y,b,E,D,U,B){d>>>=0,y>>>=0,b>>>=0,E>>>=0,D>>>=0;var G=es(p,y);d=Nt(d),d=ra(d),E=ae(b,E,U),ni(d,function(){Vi(`Cannot call ${d} due to unbound types`,G)},p-1),Ie([],G,X=>{var q=[X[0],null].concat(X.slice(1));return na(d,ns(d,q,null,E,D,U),p-1),[]})}var ou=function(d,p,y,b,E){d>>>=0,p>>>=0,y>>>=0,p=Nt(p);let D=b===0,U=G=>G;if(D){var B=32-8*y;U=G=>G<<B>>>B,E=U(E)}Zt(d,{name:p,fromWireType:U,toWireType:(G,X)=>X,readValueFromPointer:Zo(p,y,b!==0),destructorFunction:null})},au=(d,p,y)=>{let b=(E,D)=>{let U=0;return{next(){if(U>=E)return{done:!0};let B=U;return U++,{value:D(B),done:!1}},[Symbol.iterator](){return this}}};d[Symbol.iterator]||(d[Symbol.iterator]=function(){let E=this[p]();return b(E,D=>this[y](D))})},cu=function(d,p,y,b){d>>>=0,p>>>=0,y>>>=0,b>>>=0,y=Nt(y),b=Nt(b),Ie([],[d,p],E=>{let D=E[0];return au(D.registeredClass.instancePrototype,y,b),[]})};function lu(d,p,y){d>>>=0,y>>>=0;var b=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array],E=b[p];function D(U){var B=z[U>>>2>>>0],G=z[U+4>>>2>>>0];return new E(L.buffer,G,B)}y=Nt(y),Zt(d,{name:y,fromWireType:D,readValueFromPointer:D},{ignoreDuplicateRegistrations:!0})}var uu=Object.assign({optional:!0},oa);function hu(d,p){d>>>=0,p>>>=0,Zt(d,uu)}var fu=(d,p,y,b)=>{if(y>>>=0,!(b>0))return 0;for(var E=y,D=y+b-1,U=0;U<d.length;++U){var B=d.codePointAt(U);if(B<=127){if(y>=D)break;p[y++>>>0]=B}else if(B<=2047){if(y+1>=D)break;p[y++>>>0]=192|B>>6,p[y++>>>0]=128|B&63}else if(B<=65535){if(y+2>=D)break;p[y++>>>0]=224|B>>12,p[y++>>>0]=128|B>>6&63,p[y++>>>0]=128|B&63}else{if(y+3>=D)break;p[y++>>>0]=240|B>>18,p[y++>>>0]=128|B>>12&63,p[y++>>>0]=128|B>>6&63,p[y++>>>0]=128|B&63,U++}}return p[y>>>0]=0,y-E},du=(d,p,y)=>fu(d,O,p,y),pu=d=>{for(var p=0,y=0;y<d.length;++y){var b=d.charCodeAt(y);b<=127?p++:b<=2047?p+=2:b>=55296&&b<=57343?(p+=4,++y):p+=3}return p},ca=globalThis.TextDecoder&&new TextDecoder,la=(d,p,y,b)=>{var E=p+y;if(b)return E;for(;d[p]&&!(p>=E);)++p;return p},mu=(d,p=0,y,b)=>{p>>>=0;var E=la(d,p,y,b);if(E-p>16&&d.buffer&&ca)return ca.decode(d.subarray(p,E));for(var D="";p<E;){var U=d[p++];if(!(U&128)){D+=String.fromCharCode(U);continue}var B=d[p++]&63;if((U&224)==192){D+=String.fromCharCode((U&31)<<6|B);continue}var G=d[p++]&63;if((U&240)==224?U=(U&15)<<12|B<<6|G:U=(U&7)<<18|B<<12|G<<6|d[p++]&63,U<65536)D+=String.fromCharCode(U);else{var X=U-65536;D+=String.fromCharCode(55296|X>>10,56320|X&1023)}}return D},gu=(d,p,y)=>(d>>>=0,d?mu(O,d,p,y):"");function _u(d,p){d>>>=0,p>>>=0,p=Nt(p);var y=!0;Zt(d,{name:p,fromWireType(b){var E=z[b>>>2>>>0],D=b+4,U;if(y)U=gu(D,E,!0);else{U="";for(var B=0;B<E;++B)U+=String.fromCharCode(O[D+B>>>0])}return xe(b),U},toWireType(b,E){E instanceof ArrayBuffer&&(E=new Uint8Array(E));var D,U=typeof E=="string";U||ArrayBuffer.isView(E)&&E.BYTES_PER_ELEMENT==1||mt("Cannot pass non-string to std::string"),y&&U?D=pu(E):D=E.length;var B=cs(4+D+1),G=B+4;if(z[B>>>2>>>0]=D,U)if(y)du(E,G,D+1);else for(var X=0;X<D;++X){var q=E.charCodeAt(X);q>255&&(xe(B),mt("String has UTF-16 code units that do not fit in 8 bits")),O[G+X>>>0]=q}else O.set(E,G>>>0);return b!==null&&b.push(xe,B),B},readValueFromPointer:Qn,destructorFunction(b){xe(b)}})}var ua=globalThis.TextDecoder?new TextDecoder("utf-16le"):void 0,xu=(d,p,y)=>{var b=d>>>1,E=la(k,b,p/2,y);if(E-b>16&&ua)return ua.decode(k.subarray(b>>>0,E>>>0));for(var D="",U=b;U<E;++U){var B=k[U>>>0];D+=String.fromCharCode(B)}return D},yu=(d,p,y)=>{if(y??=2147483647,y<2)return 0;y-=2;for(var b=p,E=y<d.length*2?y/2:d.length,D=0;D<E;++D){var U=d.charCodeAt(D);N[p>>>1>>>0]=U,p+=2}return N[p>>>1>>>0]=0,p-b},vu=d=>d.length*2,Mu=(d,p,y)=>{for(var b="",E=d>>>2,D=0;!(D>=p/4);D++){var U=z[E+D>>>0];if(!U&&!y)break;b+=String.fromCodePoint(U)}return b},Su=(d,p,y)=>{if(p>>>=0,y??=2147483647,y<4)return 0;for(var b=p,E=b+y-4,D=0;D<d.length;++D){var U=d.codePointAt(D);if(U>65535&&D++,F[p>>>2>>>0]=U,p+=4,p+4>E)break}return F[p>>>2>>>0]=0,p-b},bu=d=>{for(var p=0,y=0;y<d.length;++y){var b=d.codePointAt(y);b>65535&&y++,p+=4}return p};function wu(d,p,y){d>>>=0,p>>>=0,y>>>=0,y=Nt(y);var b,E,D;p===2?(b=xu,E=yu,D=vu):(b=Mu,E=Su,D=bu),Zt(d,{name:y,fromWireType:U=>{var B=z[U>>>2>>>0],G=b(U+4,B*p,!0);return xe(U),G},toWireType:(U,B)=>{typeof B!="string"&&mt(`Cannot pass non-string to C++ string type ${y}`);var G=D(B),X=cs(4+G+p);return z[X>>>2>>>0]=G/p,E(B,X+4,G+p),U!==null&&U.push(xe,X),X},readValueFromPointer:Qn,destructorFunction(U){xe(U)}})}function Tu(d,p,y,b,E,D){d>>>=0,p>>>=0,y>>>=0,b>>>=0,E>>>=0,D>>>=0,Li[d]={name:Nt(p),rawConstructor:ae(y,b),rawDestructor:ae(E,D),fields:[]}}function Au(d,p,y,b,E,D,U,B,G,X){d>>>=0,p>>>=0,y>>>=0,b>>>=0,E>>>=0,D>>>=0,U>>>=0,B>>>=0,G>>>=0,X>>>=0,Li[d].fields.push({fieldName:Nt(p),getterReturnType:y,getter:ae(b,E),getterContext:D,setterArgumentType:U,setter:ae(B,G),setterContext:X})}var Eu=function(d,p){d>>>=0,p>>>=0,p=Nt(p),Zt(d,{isVoid:!0,name:p,fromWireType:()=>{},toWireType:(y,b)=>{}})};function Cu(d,p){d>>>=0,p>>>=0,d=Dt.toValue(d),p=Dt.toValue(p),d.set(p)}var ss=[],Ru=d=>{var p=ss.length;return ss.push(d),p},Pu=(d,p)=>{for(var y=new Array(d),b=0;b<d;++b)y[b]=aa(z[p+b*4>>>2>>>0],`parameter ${b}`);return y},Iu=(d,p,y)=>{var b=[],E=d(b,y);return b.length&&(z[p>>>2>>>0]=Dt.toHandle(b)),E},Lu={},ha=d=>{var p=Lu[d];return p===void 0?Nt(d):p},Nu=function(d,p,y){p>>>=0;var b=8,[E,...D]=Pu(d,p),U=E.toWireType.bind(E),B=D.map(Z=>Z.readValueFromPointer.bind(Z));d--;var G=new Array(d),X=(Z,J,Q,tt)=>{for(var nt=0,rt=0;rt<d;++rt)G[rt]=B[rt](tt+nt),nt+=b;var A;switch(y){case 0:A=Dt.toValue(Z).apply(null,G);break;case 2:A=Reflect.construct(Dt.toValue(Z),G);break;case 3:A=G[0];break;case 1:A=Dt.toValue(Z)[ha(J)](...G);break}return Iu(U,Q,A)},q=`methodCaller<(${D.map(Z=>Z.name)}) => ${E.name}>`;return Ru(Bi(q,X))};function Du(d,p){return d>>>=0,p>>>=0,d=Dt.toValue(d),p=Dt.toValue(p),d==p}function Uu(d,p){return d>>>=0,p>>>=0,d=Dt.toValue(d),p=Dt.toValue(p),Dt.toHandle(d[p])}function Fu(d){d>>>=0,d>9&&($e[d+1]+=1)}function Bu(d,p,y,b,E){return d>>>=0,p>>>=0,y>>>=0,b>>>=0,E>>>=0,ss[d](p,y,b,E)}function Ou(d){return d>>>=0,Dt.toHandle(ha(d))}function zu(){return Dt.toHandle({})}function ku(d){d>>>=0;var p=Dt.toValue(d);Jr(p),is(d)}function Vu(d,p,y){d>>>=0,p>>>=0,y>>>=0,d=Dt.toValue(d),p=Dt.toValue(p),y=Dt.toValue(y),d[p]=y}var Gu=()=>4294901760,Hu=(d,p)=>Math.ceil(d/p)*p,Wu=d=>{var p=Gi.buffer.byteLength,y=(d-p+65535)/65536|0;try{return Gi.grow(y),ut(),1}catch{}};function Xu(d){d>>>=0;var p=O.length,y=Gu();if(d>y)return!1;for(var b=1;b<=4;b*=2){var E=p*(1+.2/b);E=Math.min(E,d+100663296);var D=Math.min(y,Hu(Math.max(d,E),65536)),U=Wu(D);if(U)return!0}return!1}var qu=(d,p)=>{if(Ze)for(var y=d;y<d+p;y++){var b=ki(y);b&&Ze.set(b,y)}},Ze,Yu=d=>(Ze||(Ze=new WeakMap,qu(0,ii.length)),Ze.get(d)||0),os=[],$u=()=>os.length?os.pop():ii.grow(1),as=(d,p)=>ii.set(d,p),fa=d=>{let p=d.length;return[p%128|128,p>>7,...d]},Zu={i:127,p:127,j:126,f:125,d:124,e:111},da=d=>fa(Array.from(d,p=>{var y=Zu[p];return y})),Ju=(d,p)=>{var y=Uint8Array.of(0,97,115,109,1,0,0,0,1,...fa([1,96,...da(p.slice(1)),...da(p[0]==="v"?"":p[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),b=new WebAssembly.Module(y),E=new WebAssembly.Instance(b,{e:{f:d}}),D=E.exports.f;return D},Je=(d,p)=>{var y=Yu(d);if(y)return y;var b=$u();try{as(b,d)}catch(D){if(!(D instanceof TypeError))throw D;var E=Ju(d,p);as(b,E)}return Ze.set(d,b),b},Ke=d=>{Ze.delete(ki(d)),as(d,null),os.push(d)};if(Il(),Hl(),e.noExitRuntime&&(xl=e.noExitRuntime),e.print&&(w=e.print),e.printErr&&(_=e.printErr),e.wasmBinary&&(v=e.wasmBinary),e.arguments&&(c=e.arguments),e.thisProgram&&(l=e.thisProgram),e.preInit)for(typeof e.preInit=="function"&&(e.preInit=[e.preInit]);e.preInit.length>0;)e.preInit.shift()();e.addFunction=Je,e.removeFunction=Ke;var pa,cs,xe,Ku,ju,Gi,ii;function Qu(d){pa=d.K,cs=d.M,xe=d.N,Ku=Gi=d.I,ju=ii=d.L}var th={l:Ml,C:Sl,q:wl,z:Al,G:El,j:Yl,i:Kl,a:jl,E:Ql,x:eu,d:nu,y:ru,c:su,p:ou,m:cu,h:lu,n:hu,F:_u,w:wu,r:Tu,k:Au,H:Eu,u:Cu,g:Nu,b:is,o:Du,B:Uu,t:Fu,f:Bu,s:Ou,A:zu,e:ku,v:Vu,D:Xu};function eh(d){d=Object.assign({},d);var p=b=>E=>b(E)>>>0,y=b=>()=>b()>>>0;return d.K=p(d.K),d.M=p(d.M),d._emscripten_stack_alloc=p(d._emscripten_stack_alloc),d.emscripten_stack_get_current=y(d.emscripten_stack_get_current),d}function nh(){yt();function d(){e.calledRun=!0,!S&&(Ct(),R?.(e),e.onRuntimeInitialized?.(),Rt())}e.setStatus?(e.setStatus("Running..."),setTimeout(()=>{setTimeout(()=>e.setStatus(""),1),d()},1)):d()}var je;return je=await qe(),nh(),at?t=e:t=new Promise((d,p)=>{R=d,P=p}),t}var nc=Dp;var mo=s=>new Uint32Array(2**Math.ceil(Math.log2(Math.max(4,s*1.5))));function go(s,t,e=0){let n=Math.imul(s,73856093)^Math.imul(t,19349663)^Math.imul(e,83492791);return n^n>>>16}function ic(s,t=!1){let e=s.length/3,n=mo(e),i=new Uint32Array(e),r=t?new Float32Array(s.length):[],o=new Float64Array(3),a=new Uint32Array(o.buffer),c=0;for(let l=0;l<s.length;l+=3){let u=s[l],h=s[l+1],f=s[l+2];if(t&&(u=Math.fround(u),h=Math.fround(h),f=Math.fround(f)),!Number.isFinite(u)||!Number.isFinite(h)||!Number.isFinite(f)||!t&&(!Number.isFinite(Math.fround(u))||!Number.isFinite(Math.fround(h))||!Number.isFinite(Math.fround(f))))return null;o[0]=u||0,o[1]=h||0,o[2]=f||0;let m=go(a[0]^a[1],a[2]^a[3],a[4]^a[5])&n.length-1;for(;n[m];){let g=(n[m]-1)*3;if(r[g]===u&&r[g+1]===h&&r[g+2]===f)break;m=m+1&n.length-1}if(!n[m]){let g=c*3;r[g]=u,r[g+1]=h,r[g+2]=f,n[m]=++c}i[l/3]=n[m]-1}return{points:r,map:i}}function wr(s,t){return Number.isInteger(s)&&s>=0&&s<t}function rc(s,t,e,n){t*=3,e*=3,n*=3;let i=s[e]-s[t],r=s[e+1]-s[t+1],o=s[e+2]-s[t+2],a=s[n]-s[t],c=s[n+1]-s[t+1],l=s[n+2]-s[t+2];return r*l-o*c===0&&o*a-i*l===0&&i*c-r*a===0}var yi=class{constructor(t,e=!1){this.size=0,this.slots=mo(t),this.a=new Uint32Array(t),this.b=new Uint32Array(t),this.count=new Uint32Array(t),this.sign=new Int32Array(t),e&&(this.first=new Uint32Array(t),this.second=new Uint32Array(t))}reset(){return this.slots.fill(0),this.count.fill(0,0,this.size),this.sign.fill(0,0,this.size),this.size=0,this}add(t,e,n){let i=Math.min(t,e),r=Math.max(t,e),o=this.slots,a=go(i,r)&o.length-1;for(;o[a];){let l=o[a]-1;if(this.a[l]===i&&this.b[l]===r)break;a=a+1&o.length-1}o[a]||(this.a[this.size]=i,this.b[this.size]=r,o[a]=++this.size);let c=o[a]-1;this.first&&(this.count[c]===0?this.first[c]=n:this.count[c]===1&&(this.second[c]=n)),this.count[c]++,this.sign[c]+=t<e?1:-1}};function sc(s,t){let e=mo(s.length/3);return(n,i,r,o)=>{let a=Math.min(i,r,o),c=Math.max(i,r,o),l=i+r+o-a-c,u=go(a,l,c)&e.length-1;for(;e[u];){let h=e[u]-1,f=t[s[h]],m=t[s[h+1]],g=t[s[h+2]];if(Math.min(f,m,g)===a&&Math.max(f,m,g)===c&&f+m+g===i+r+o)return!0;u=u+1&e.length-1}return e[u]=n+1,!1}}function an(s,t){let e=3*t;return[s[e],s[e+1],s[e+2]]}function Up(s,t,e,n){t*=3,e*=3,n*=3;let i=s[t]-s[0],r=s[t+1]-s[1],o=s[t+2]-s[2],a=s[e]-s[0],c=s[e+1]-s[1],l=s[e+2]-s[2],u=s[n]-s[0],h=s[n+1]-s[1],f=s[n+2]-s[2];return(i*(c*f-l*h)+r*(l*u-a*f)+o*(a*h-c*u))/6}function Fp(s,t,e,n,i){function r(a){for(;i[a]!==a;)i[a]=i[i[a]],a=i[a];return a}for(let a=0;a<n.size;a++){if(n.count[a]!==2)continue;let c=r(n.first[a]),l=r(n.second[a]);c!==l&&(i[l]=c)}let o=new Map;for(let a=0;a<e.length;a+=3){let c=r(a/3),l=an(s,t[e[a]]),u=an(s,t[e[a+1]]),h=an(s,t[e[a+2]]),f=o.get(c);f||(f={origin:l,bounds:[l.slice(),l.slice()],volume:0,triangles:0},o.set(c,f));let{origin:m,bounds:g}=f,x=l.map((_,v)=>_-m[v]),M=u.map((_,v)=>_-m[v]),w=h.map((_,v)=>_-m[v]);f.volume+=(x[0]*(M[1]*w[2]-M[2]*w[1])+x[1]*(M[2]*w[0]-M[0]*w[2])+x[2]*(M[0]*w[1]-M[1]*w[0]))/6;for(let _=0;_<3;_++)g[0][_]=Math.min(g[0][_],l[_],u[_],h[_]),g[1][_]=Math.max(g[1][_],l[_],u[_],h[_]);f.triangles++}return[...o.values()].filter(a=>a.volume>0).sort((a,c)=>c.volume-a.volume).map(({origin:a,...c})=>c)}var Tr=4e5;function cn(s,{maxTriangles:t=Tr,maxSegments:e=300,includeComponents:n=!1,includeIssueSegments:i=!1,edgeBuffer:r=null}={}){let o=s.vertices,a=s.triangles,c=[],l=[],u={boundary:0,nonmanifold:0,orientation:0,duplicate:0},h=R=>({ok:!1,complete:!0,triangles:0,removedDegenerate:0,counts:u,issues:[{code:R}],segments:l,volume:0});if(!Array.isArray(o)||!Array.isArray(a)||!o.length||o.length%3||!a.length||a.length%3)return h("invalid-mesh");if(a.length/3>t)return{...h("inspection-limit"),complete:!1,triangles:a.length/3};let f=ic(o,!0);if(!f)return h("invalid-coordinate");let{points:m,map:g}=f,x=sc(a,g),M=!n&&r instanceof yi&&r.a.length>=a.length?r.reset():new yi(a.length,n),w=n?new Int32Array(a.length/3):null,_=null,v=0,S=0;for(let R=0;R<a.length;R+=3){let P=a[R],L=a[R+1],O=a[R+2];if(!wr(P,g.length)||!wr(L,g.length)||!wr(O,g.length))return h("invalid-index");let N=g[P],k=g[L],F=g[O];if(rc(m,N,k,F)){_??=a.slice(0,R),v++;continue}let z=R/3-v;w&&(w[z]=z),_?.push(P,L,O),x(R,N,k,F)&&u.duplicate++,S+=Up(m,N,k,F),M.add(N,k,z),M.add(k,F,z),M.add(F,N,z)}_??=a;let T=i?{boundary:[],nonmanifold:[],orientation:[]}:null;for(let R=0;R<M.size;R++){let P=M.count[R]===1?"boundary":M.count[R]>2?"nonmanifold":M.sign[R]!==0?"orientation":null;P&&(u[P]++,l.length<e*6&&l.push(...an(m,M.a[R]),...an(m,M.b[R])),T&&T[P].length<e*6&&T[P].push(...an(m,M.a[R]),...an(m,M.b[R])))}for(let R of Object.keys(u))u[R]&&c.push({code:R,count:u[R]});return _.length?!c.length&&!(S>0)&&c.push({code:S<0?"inverted":"zero-volume"}):c.push({code:"empty-mesh"}),{ok:!c.length,complete:!0,triangles:_.length/3,removedDegenerate:v,counts:u,issues:c,segments:l,segmentsTruncated:Object.values(u).reduce((R,P)=>R+P,0)>e,volume:S,...T?{issueSegments:T}:{},...v?{cleanTriangles:_}:{},...w&&!c.length?{components:Fp(m,g,_,M,w)}:{}}}var _o;async function oc(){return _o||(_o=nc(typeof self>"u"?{}:{locateFile:()=>new URL("manifold.wasm",self.location.href).href}).then(s=>(s.setup(),s)).catch(s=>{throw _o=null,s}))}var Fn=Math.pow(2,-24),vi=Symbol("SKIP_GENERATION"),Ar={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[vi]:!1};function bt(s,t,e){return e.min.x=t[s],e.min.y=t[s+1],e.min.z=t[s+2],e.max.x=t[s+3],e.max.y=t[s+4],e.max.z=t[s+5],e}function Mi(s){let t=-1,e=-1/0;for(let n=0;n<3;n++){let i=s[n+3]-s[n];i>e&&(e=i,t=n)}return t}function xo(s,t){t.set(s)}function yo(s,t,e){let n,i;for(let r=0;r<3;r++){let o=r+3;n=s[r],i=t[r],e[r]=n<i?n:i,n=s[o],i=t[o],e[o]=n>i?n:i}}function Si(s,t,e){for(let n=0;n<3;n++){let i=t[s+2*n],r=t[s+2*n+1],o=i-r,a=i+r;o<e[n]&&(e[n]=o),a>e[n+3]&&(e[n+3]=a)}}function Bn(s){let t=s[3]-s[0],e=s[4]-s[1],n=s[5]-s[2];return 2*(t*e+e*n+n*t)}function ht(s,t){return t[s+15]===65535}function xt(s,t){return t[s+6]}function St(s,t){return t[s+14]}function gt(s){return s+8}function _t(s,t){let e=t[s+6];return s+e*8}function On(s,t){return t[s+7]}function Er(s,t,e,n,i){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,u=-1/0,h=1/0,f=1/0,m=1/0,g=-1/0,x=-1/0,M=-1/0,w=s.offset||0;for(let _=(t-w)*6,v=(t+e-w)*6;_<v;_+=6){let S=s[_+0],T=s[_+1],R=S-T,P=S+T;R<r&&(r=R),P>c&&(c=P),S<h&&(h=S),S>g&&(g=S);let L=s[_+2],O=s[_+3],N=L-O,k=L+O;N<o&&(o=N),k>l&&(l=k),L<f&&(f=L),L>x&&(x=L);let F=s[_+4],z=s[_+5],Y=F-z,$=F+z;Y<a&&(a=Y),$>u&&(u=$),F<m&&(m=F),F>M&&(M=F)}n[0]=r,n[1]=o,n[2]=a,n[3]=c,n[4]=l,n[5]=u,i[0]=h,i[1]=f,i[2]=m,i[3]=g,i[4]=x,i[5]=M}var Ae=32,kp=(s,t)=>s.candidate-t.candidate,ke=new Array(Ae).fill().map(()=>({count:0,bounds:new Float32Array(6),rightCacheBounds:new Float32Array(6),leftCacheBounds:new Float32Array(6),candidate:0})),Cr=new Float32Array(6);function cc(s,t,e,n,i,r){let o=-1,a=0;if(r===0)o=Mi(t),o!==-1&&(a=(t[o]+t[o+3])/2);else if(r===1)o=Mi(s),o!==-1&&(a=Vp(e,n,i,o));else if(r===2){let c=Bn(s),l=1.25*i,u=e.offset||0,h=(n-u)*6,f=(n+i-u)*6;for(let m=0;m<3;m++){let g=t[m],w=(t[m+3]-g)/Ae;if(i<Ae/4){let _=[...ke];_.length=i;let v=0;for(let T=h;T<f;T+=6,v++){let R=_[v];R.candidate=e[T+2*m],R.count=0;let{bounds:P,leftCacheBounds:L,rightCacheBounds:O}=R;for(let N=0;N<3;N++)O[N]=1/0,O[N+3]=-1/0,L[N]=1/0,L[N+3]=-1/0,P[N]=1/0,P[N+3]=-1/0;Si(T,e,P)}_.sort(kp);let S=i;for(let T=0;T<S;T++){let R=_[T];for(;T+1<S&&_[T+1].candidate===R.candidate;)_.splice(T+1,1),S--}for(let T=h;T<f;T+=6){let R=e[T+2*m];for(let P=0;P<S;P++){let L=_[P];R>=L.candidate?Si(T,e,L.rightCacheBounds):(Si(T,e,L.leftCacheBounds),L.count++)}}for(let T=0;T<S;T++){let R=_[T],P=R.count,L=i-R.count,O=R.leftCacheBounds,N=R.rightCacheBounds,k=0;P!==0&&(k=Bn(O)/c);let F=0;L!==0&&(F=Bn(N)/c);let z=1+1.25*(k*P+F*L);z<l&&(o=m,l=z,a=R.candidate)}}else{for(let S=0;S<Ae;S++){let T=ke[S];T.count=0,T.candidate=g+w+S*w;let R=T.bounds;for(let P=0;P<3;P++)R[P]=1/0,R[P+3]=-1/0}for(let S=h;S<f;S+=6){let P=~~((e[S+2*m]-g)/w);P>=Ae&&(P=Ae-1);let L=ke[P];L.count++,Si(S,e,L.bounds)}let _=ke[Ae-1];xo(_.bounds,_.rightCacheBounds);for(let S=Ae-2;S>=0;S--){let T=ke[S],R=ke[S+1];yo(T.bounds,R.rightCacheBounds,T.rightCacheBounds)}let v=0;for(let S=0;S<Ae-1;S++){let T=ke[S],R=T.count,P=T.bounds,O=ke[S+1].rightCacheBounds;R!==0&&(v===0?xo(P,Cr):yo(P,Cr,Cr)),v+=R;let N=0,k=0;v!==0&&(N=Bn(Cr)/c);let F=i-v;F!==0&&(k=Bn(O)/c);let z=1+1.25*(N*v+k*F);z<l&&(o=m,l=z,a=T.candidate)}}}}else console.warn(`BVH: Invalid build strategy value ${r} used.`);return{axis:o,pos:a}}function Vp(s,t,e,n){let i=0,r=s.offset;for(let o=t,a=t+e;o<a;o++)i+=s[(o-r)*6+n*2];return i/e}var zn=class{constructor(){this.boundingData=new Float32Array(6)}};function lc(s,t,e,n,i,r){let o=n,a=n+i-1,c=r.pos,l=r.axis*2,u=e.offset||0;for(;;){for(;o<=a&&e[(o-u)*6+l]<c;)o++;for(;o<=a&&e[(a-u)*6+l]>=c;)a--;if(o<a){for(let h=0;h<t;h++){let f=s[o*t+h];s[o*t+h]=s[a*t+h],s[a*t+h]=f}for(let h=0;h<6;h++){let f=o-u,m=a-u,g=e[f*6+h];e[f*6+h]=e[m*6+h],e[m*6+h]=g}o++,a--}else return o}}var uc,Rr,vo,hc,Gp=Math.pow(2,32);function Pr(s){return"count"in s?1:1+Pr(s.left)+Pr(s.right)}function fc(s,t,e){return uc=new Float32Array(e),Rr=new Uint32Array(e),vo=new Uint16Array(e),hc=new Uint8Array(e),Mo(s,t)}function Mo(s,t){let e=s/4,n=s/2,i="count"in t,r=t.boundingData;for(let o=0;o<6;o++)uc[e+o]=r[o];if(i)return t.buffer?(hc.set(new Uint8Array(t.buffer),s),s+t.buffer.byteLength):(Rr[e+6]=t.offset,vo[n+14]=t.count,vo[n+15]=65535,s+32);{let{left:o,right:a,splitAxis:c}=t,l=s+32,u=Mo(l,o),h=s/32,m=u/32-h;if(m>Gp)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");return Rr[e+6]=m,Rr[e+7]=c,Mo(u,a)}}function Hp(s,t,e,n,i,r){let{maxDepth:o,verbose:a,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:u,onProgress:h}=i,f=s.primitiveBuffer,m=s.primitiveBufferStride,g=new Float32Array(6),x=!1,M=new zn;return Er(t,e,n,M.boundingData,g),_(M,e,n,g),M;function w(v){h&&h((v-r.offset)/r.count)}function _(v,S,T,R=null,P=0){!x&&P>=o&&(x=!0,a&&console.warn(`BVH: Max depth of ${o} reached when generating BVH. Consider increasing maxDepth.`));let L=T>l;if(T<=c&&!L||P>=o)return w(S+T),v.offset=S,v.count=T,v;let O=cc(v.boundingData,R,t,S,T,u),N=O.axis===-1?-1:lc(f,m,t,S,T,O);if(O.axis===-1||N===S||N===S+T){if(!L)return w(S+T),v.offset=S,v.count=T,v;O.axis=Math.max(0,Mi(v.boundingData)),N=S+Math.max(1,Math.floor(T/2))}v.splitAxis=O.axis;let k=new zn,F=S,z=N-S;v.left=k,Er(t,F,z,k.boundingData,g),_(k,F,z,g,P+1);let Y=new zn,$=N,H=T-z;return v.right=Y,Er(t,$,H,Y.boundingData,g),_(Y,$,H,g,P+1),v}}function dc(s,t){let e=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,n=s.getRootRanges(t.range),i=n[0],r=n[n.length-1],o={offset:i.offset,count:r.offset+r.count-i.offset},a=new Float32Array(6*o.count);a.offset=o.offset,s.computePrimitiveBounds(o.offset,o.count,a),s._roots=n.map(c=>{let l=Hp(s,a,c.offset,c.count,t,o),u=Pr(l),h=new e(32*u);return fc(0,l,h),h})}var Ve=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var So=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],e=null;this.setBuffer=n=>{e&&t.push(e),e=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{e=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},pt=new So;var Ge,Vn,kn=[],Ir=new Ve(()=>new dt);function pc(s,t,e,n,i,r){Ge=Ir.getPrimitive(),Vn=Ir.getPrimitive(),kn.push(Ge,Vn),pt.setBuffer(s._roots[t]);let o=bo(0,s.geometry,e,n,i,r);pt.clearBuffer(),Ir.releasePrimitive(Ge),Ir.releasePrimitive(Vn),kn.pop(),kn.pop();let a=kn.length;return a>0&&(Vn=kn[a-1],Ge=kn[a-2]),o}function bo(s,t,e,n,i=null,r=0,o=0){let{float32Array:a,uint16Array:c,uint32Array:l}=pt,u=s*2;if(ht(u,c)){let f=xt(s,l),m=St(u,c);return bt(s,a,Ge),n(f,m,!1,o,r+s/8,Ge)}else{let N=function(F){let{uint16Array:z,uint32Array:Y}=pt,$=F*2;for(;!ht($,z);)F=gt(F),$=F*2;return xt(F,Y)},k=function(F){let{uint16Array:z,uint32Array:Y}=pt,$=F*2;for(;!ht($,z);)F=_t(F,Y),$=F*2;return xt(F,Y)+St($,z)},f=gt(s),m=_t(s,l),g=f,x=m,M,w,_,v;if(i&&(_=Ge,v=Vn,bt(g,a,_),bt(x,a,v),M=i(_),w=i(v),w<M)){g=m,x=f;let F=M;M=w,w=F,_=v}_||(_=Ge,bt(g,a,_));let S=ht(g*2,c),T=e(_,S,M,o+1,r+g/8),R;if(T===2){let F=N(g),Y=k(g)-F;R=n(F,Y,!0,o+1,r+g/8,_)}else R=T&&bo(g,t,e,n,i,r,o+1);if(R)return!0;v=Vn,bt(x,a,v);let P=ht(x*2,c),L=e(v,P,w,o+1,r+x/8),O;if(L===2){let F=N(x),Y=k(x)-F;O=n(F,Y,!0,o+1,r+x/8,v)}else O=L&&bo(x,t,e,n,i,r,o+1);return!!O}}var bi=new pt.constructor,Lr=new pt.constructor,He=new Ve(()=>new dt),Gn=new dt,Hn=new dt,To=new dt,Ao=new dt,Eo=!1;function mc(s,t,e,n){if(Eo)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");Eo=!0;let i=s._roots,r=t._roots,o,a=0,c=0,l=new ft().copy(e).invert();for(let u=0,h=i.length;u<h;u++){bi.setBuffer(i[u]),c=0;let f=He.getPrimitive();bt(0,bi.float32Array,f),f.applyMatrix4(l);for(let m=0,g=r.length;m<g&&(Lr.setBuffer(r[m]),o=fe(0,0,e,l,n,a,c,0,0,f),Lr.clearBuffer(),c+=r[m].byteLength/32,!o);m++);if(He.releasePrimitive(f),bi.clearBuffer(),a+=i[u].byteLength/32,o)break}return Eo=!1,o}function fe(s,t,e,n,i,r=0,o=0,a=0,c=0,l=null,u=!1){let h,f;u?(h=Lr,f=bi):(h=bi,f=Lr);let m=h.float32Array,g=h.uint32Array,x=h.uint16Array,M=f.float32Array,w=f.uint32Array,_=f.uint16Array,v=s*2,S=t*2,T=ht(v,x),R=ht(S,_),P=!1;if(R&&T)u?P=i(xt(t,w),St(t*2,_),xt(s,g),St(s*2,x),c,o+t/8,a,r+s/8):P=i(xt(s,g),St(s*2,x),xt(t,w),St(t*2,_),a,r+s/8,c,o+t/8);else if(R){let L=He.getPrimitive();bt(t,M,L),L.applyMatrix4(e);let O=gt(s),N=_t(s,g);bt(O,m,Gn),bt(N,m,Hn);let k=L.intersectsBox(Gn),F=L.intersectsBox(Hn);P=k&&fe(t,O,n,e,i,o,r,c,a+1,L,!u)||F&&fe(t,N,n,e,i,o,r,c,a+1,L,!u),He.releasePrimitive(L)}else{let L=gt(t),O=_t(t,w);bt(L,M,To),bt(O,M,Ao);let N=l.intersectsBox(To),k=l.intersectsBox(Ao);if(N&&k)P=fe(s,L,e,n,i,r,o,a,c+1,l,u)||fe(s,O,e,n,i,r,o,a,c+1,l,u);else if(N)if(T)P=fe(s,L,e,n,i,r,o,a,c+1,l,u);else{let F=He.getPrimitive();F.copy(To).applyMatrix4(e);let z=gt(s),Y=_t(s,g);bt(z,m,Gn),bt(Y,m,Hn);let $=F.intersectsBox(Gn),H=F.intersectsBox(Hn);P=$&&fe(L,z,n,e,i,o,r,c,a+1,F,!u)||H&&fe(L,Y,n,e,i,o,r,c,a+1,F,!u),He.releasePrimitive(F)}else if(k)if(T)P=fe(s,O,e,n,i,r,o,a,c+1,l,u);else{let F=He.getPrimitive();F.copy(Ao).applyMatrix4(e);let z=gt(s),Y=_t(s,g);bt(z,m,Gn),bt(Y,m,Hn);let $=F.intersectsBox(Gn),H=F.intersectsBox(Hn);P=$&&fe(O,z,n,e,i,o,r,c,a+1,F,!u)||H&&fe(O,Y,n,e,i,o,r,c,a+1,F,!u),He.releasePrimitive(F)}}return P}var Nr=new class{constructor(){let s=null,t=null,e=null,n=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(r,o)=>{if(n)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=o,this.buffer=s=r._roots[o],this.uint16Array=e=new Uint16Array(s),this.uint32Array=t=new Uint32Array(s)},this.reset=()=>{this.root=null,this.buffer=s=null,this.uint16Array=e=null,this.uint32Array=t=null},this.getRangeStart=r=>{let o=r*2;for(;!ht(o,e);)r=gt(r),o=r*2;return xt(r,t)},this.getRangeEnd=r=>{let o=r*2;for(;!ht(o,e);)r=_t(r,t),o=r*2;return xt(r,t)+St(o,e)};let i=(r,o,a)=>{let c=o*2,l=ht(c,e);if(!r(a,l,o)&&!l){let h=gt(o),f=_t(o,t);i(r,h,a+1),i(r,f,a+1)}};this.traverseBuffer=r=>{if(n)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");n=!0;try{i(r,0,0)}finally{n=!1}},this.traverse=r=>{this.traverseBuffer((o,a,c)=>{if(a){let l=c*2,u=t[c+6],h=e[l+14];return r(o,a,new Float32Array(s,c*4,6),u,h)}else{let l=On(c,t);return r(o,a,new Float32Array(s,c*4,6),l)}})}}};var gc=new dt,Wn=new Float32Array(6),Dr=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(t){t={...Ar,...t},"maxLeafSize"in t&&(console.warn('BVH: "maxLeafSize" option has been deprecated. Use "targetLeafSize", instead.'),t={...t,targetLeafSize:t.maxLeafSize}),dc(this,t)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(t,e,n,i){let r=1/0,o=1/0,a=1/0,c=-1/0,l=-1/0,u=-1/0;for(let h=t,f=t+e;h<f;h++){this.writePrimitiveBounds(h,Wn,0);let[m,g,x,M,w,_]=Wn;m<r&&(r=m),M>c&&(c=M),g<o&&(o=g),w>l&&(l=w),x<a&&(a=x),_>u&&(u=_)}return n[i+0]=r,n[i+1]=o,n[i+2]=a,n[i+3]=c,n[i+4]=l,n[i+5]=u,n}computePrimitiveBounds(t,e,n){let i=n.offset||0;for(let r=t,o=t+e;r<o;r++){this.writePrimitiveBounds(r,Wn,0);let[a,c,l,u,h,f]=Wn,m=(a+u)/2,g=(c+h)/2,x=(l+f)/2,M=(u-a)/2,w=(h-c)/2,_=(f-l)/2,v=(r-i)*6;n[v+0]=m,n[v+1]=M+(Math.abs(m)+M)*Fn,n[v+2]=g,n[v+3]=w+(Math.abs(g)+w)*Fn,n[v+4]=x,n[v+5]=_+(Math.abs(x)+_)*Fn}return n}shiftPrimitiveOffsets(t){let e=this._indirectBuffer;if(e)for(let n=0,i=e.length;n<i;n++)e[n]+=t;else{let n=this._roots;for(let i=0;i<n.length;i++){let r=n[i],o=new Uint32Array(r),a=new Uint16Array(r),c=r.byteLength/32;for(let l=0;l<c;l++){let u=8*l,h=2*u;ht(h,a)&&(o[u+6]+=t)}}}}traverse(t,e=0){Nr.setBVH(this,e),Nr.traverse(t),Nr.reset()}refit(){let t=this._roots;for(let e=0,n=t.length;e<n;e++){let i=t[e],r=new Uint32Array(i),o=new Uint16Array(i),a=new Float32Array(i),c=i.byteLength/32;for(let l=c-1;l>=0;l--){let u=l*8,h=u*2;if(ht(h,o)){let m=xt(u,r),g=St(h,o);this.writePrimitiveRangeBounds(m,g,Wn,0),a.set(Wn,u)}else{let m=gt(u),g=_t(u,r);for(let x=0;x<3;x++){let M=a[m+x],w=a[m+x+3],_=a[g+x],v=a[g+x+3];a[u+x]=M<_?M:_,a[u+x+3]=w>v?w:v}}}}}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(n=>{bt(0,new Float32Array(n),gc),t.union(gc)}),t}shapecast(t){let{boundsTraverseOrder:e,intersectsBounds:n,intersectsRange:i,intersectsPrimitive:r,scratchPrimitive:o,iterate:a}=t;if(i&&r){let h=i;i=(f,m,g,x,M)=>h(f,m,g,x,M)?!0:a(f,m,this,r,g,x,o)}else i||(r?i=(h,f,m,g)=>a(h,f,this,r,m,g,o):i=(h,f,m)=>m);let c=!1,l=0,u=this._roots;for(let h=0,f=u.length;h<f;h++){let m=u[h];if(c=pc(this,h,n,i,e,l),c)break;l+=m.byteLength/32}return c}bvhcast(t,e,n){let{intersectsRanges:i}=n;return mc(this,t,e,i)}};function _c(){return typeof SharedArrayBuffer<"u"}function Co(s){return s.index?s.index.count:s.attributes.position.count}function We(s){return Co(s)/3}function Xp(s,t=ArrayBuffer){return s>65535?new Uint32Array(new t(4*s)):new Uint16Array(new t(2*s))}function xc(s,t){if(!s.index){let e=s.attributes.position.count,n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=Xp(e,n);s.setIndex(new Wt(i,1));for(let r=0;r<e;r++)i[r]=r}}function qp(s,t,e){let n=Co(s)/e,i=t||s.drawRange,r=i.start/e,o=(i.start+i.count)/e,a=Math.max(0,r),c=Math.min(n,o)-a;return{offset:Math.floor(a),count:Math.floor(c)}}function Yp(s,t){return s.groups.map(e=>({offset:e.start/t,count:e.count/t}))}function Ro(s,t,e){let n=qp(s,t,e),i=Yp(s,e);if(!i.length)return[n];let r=[],o=n.offset,a=n.offset+n.count,c=Co(s)/e,l=[];for(let f of i){let{offset:m,count:g}=f,x=m,M=isFinite(g)?g:c-m,w=m+M;x<a&&w>o&&(l.push({pos:Math.max(o,x),isStart:!0}),l.push({pos:Math.min(a,w),isStart:!1}))}l.sort((f,m)=>f.pos!==m.pos?f.pos-m.pos:f.type==="end"?-1:1);let u=0,h=null;for(let f of l){let m=f.pos;u!==0&&m!==h&&r.push({offset:h,count:m-h}),u+=f.isStart?1:-1,h=m}return r}function $p(s,t){let e=s[s.length-1],n=e.offset+e.count>2**16,i=s.reduce((l,u)=>l+u.count,0),r=n?4:2,o=t?new SharedArrayBuffer(i*r):new ArrayBuffer(i*r),a=n?new Uint32Array(o):new Uint16Array(o),c=0;for(let l=0;l<s.length;l++){let{offset:u,count:h}=s[l];for(let f=0;f<h;f++)a[c+f]=u+f;c+=h}return a}var Ur=class extends Dr{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(t){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(t){}constructor(t,e={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(e.useSharedArrayBuffer&&!_c())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=t,this.resolvePrimitiveIndex=e.indirect?n=>this._indirectBuffer[n]:n=>n,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,e={...Ar,...e},e[vi]||this.init(e)}init(t){let{geometry:e,primitiveStride:n}=this;if(t.indirect){let i=Ro(e,t.range,n),r=$p(i,t.useSharedArrayBuffer);this._indirectBuffer=r}else xc(e,t);super.init(t),!e.boundingBox&&t.setBoundingBox&&(e.boundingBox=this.getBoundingBox(new dt))}getRootRanges(t){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:Ro(this.geometry,t,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var te=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,e){let n=1/0,i=-1/0;for(let r=0,o=t.length;r<o;r++){let c=t[r][e];n=c<n?c:n,i=c>i?c:i}this.min=n,this.max=i}setFromPoints(t,e){let n=1/0,i=-1/0;for(let r=0,o=e.length;r<o;r++){let a=e[r],c=t.dot(a);n=c<n?c:n,i=c>i?c:i}this.min=n,this.max=i}isSeparated(t){return this.min>t.max||t.min>this.max}};te.prototype.setFromBox=(function(){let s=new C;return function(e,n){let i=n.min,r=n.max,o=1/0,a=-1/0;for(let c=0;c<=1;c++)for(let l=0;l<=1;l++)for(let u=0;u<=1;u++){s.x=i.x*c+r.x*(1-c),s.y=i.y*l+r.y*(1-l),s.z=i.z*u+r.z*(1-u);let h=e.dot(s);o=Math.min(h,o),a=Math.max(h,a)}this.min=o,this.max=a}})();var Zp=(function(){let s=new C,t=new C,e=new C;return function(i,r,o){let a=i.start,c=s,l=r.start,u=t;e.subVectors(a,l),s.subVectors(i.end,i.start),t.subVectors(r.end,r.start);let h=e.dot(u),f=u.dot(c),m=u.dot(u),g=e.dot(c),M=c.dot(c)*m-f*f,w,_;M!==0?w=(h*f-g*m)/M:w=0,_=(h+w*f)/m,o.x=w,o.y=_}})(),wi=(function(){let s=new Mt,t=new C,e=new C;return function(i,r,o,a){Zp(i,r,s);let c=s.x,l=s.y;if(c>=0&&c<=1&&l>=0&&l<=1){i.at(c,o),r.at(l,a);return}else if(c>=0&&c<=1){l<0?r.at(0,a):r.at(1,a),i.closestPointToPoint(a,!0,o);return}else if(l>=0&&l<=1){c<0?i.at(0,o):i.at(1,o),r.closestPointToPoint(o,!0,a);return}else{let u;c<0?u=i.start:u=i.end;let h;l<0?h=r.start:h=r.end;let f=t,m=e;if(i.closestPointToPoint(h,!0,t),r.closestPointToPoint(u,!0,e),f.distanceToSquared(h)<=m.distanceToSquared(u)){o.copy(f),a.copy(h);return}else{o.copy(u),a.copy(m);return}}}})(),yc=(function(){let s=new C,t=new C,e=new sn,n=new Xt;return function(r,o){let{radius:a,center:c}=r,{a:l,b:u,c:h}=o;if(n.start=l,n.end=u,n.closestPointToPoint(c,!0,s).distanceTo(c)<=a||(n.start=l,n.end=h,n.closestPointToPoint(c,!0,s).distanceTo(c)<=a)||(n.start=u,n.end=h,n.closestPointToPoint(c,!0,s).distanceTo(c)<=a))return!0;let x=o.getPlane(e);if(Math.abs(x.distanceToPoint(c))<=a){let w=x.projectPoint(c,t);if(o.containsPoint(w))return!0}return!1}})();var Jp=["x","y","z"],Ee=1e-15,vc=Ee*Ee;function re(s){return Math.abs(s)<Ee}var kt=class extends he{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new C),this.satBounds=new Array(4).fill().map(()=>new te),this.points=[this.a,this.b,this.c],this.plane=new sn,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Xt,this.needsUpdate=!0}intersectsSphere(t){return yc(t,this)}update(){let t=this.a,e=this.b,n=this.c,i=this.points,r=this.satAxes,o=this.satBounds,a=r[0],c=o[0];this.getNormal(a),c.setFromPoints(a,i);let l=r[1],u=o[1];l.subVectors(t,e),u.setFromPoints(l,i);let h=r[2],f=o[2];h.subVectors(e,n),f.setFromPoints(h,i);let m=r[3],g=o[3];m.subVectors(n,t),g.setFromPoints(m,i);let x=l.length(),M=h.length(),w=m.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,x<Ee?M<Ee||w<Ee?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(n)):M<Ee?w<Ee?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(t)):w<Ee&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(e)),this.plane.setFromNormalAndCoplanarPoint(a,t),this.needsUpdate=!1}};kt.prototype.closestPointToSegment=(function(){let s=new C,t=new C,e=new Xt;return function(i,r=null,o=null){let{start:a,end:c}=i,l=this.points,u,h=1/0;for(let f=0;f<3;f++){let m=(f+1)%3;e.start.copy(l[f]),e.end.copy(l[m]),wi(e,i,s,t),u=s.distanceToSquared(t),u<h&&(h=u,r&&r.copy(s),o&&o.copy(t))}return this.closestPointToPoint(a,s),u=a.distanceToSquared(s),u<h&&(h=u,r&&r.copy(s),o&&o.copy(a)),this.closestPointToPoint(c,s),u=c.distanceToSquared(s),u<h&&(h=u,r&&r.copy(s),o&&o.copy(c)),Math.sqrt(h)}})();kt.prototype.intersectsTriangle=(function(){let s=new kt,t=new te,e=new te,n=new C,i=new C,r=new C,o=new C,a=new Xt,c=new Xt,l=new C,u=new Mt,h=new Mt;function f(v,S,T,R){let P=n;!v.isDegenerateIntoPoint&&!v.isDegenerateIntoSegment?P.copy(v.plane.normal):P.copy(S.plane.normal);let L=v.satBounds,O=v.satAxes;for(let F=1;F<4;F++){let z=L[F],Y=O[F];if(t.setFromPoints(Y,S.points),z.isSeparated(t)||(o.copy(P).cross(Y),t.setFromPoints(o,v.points),e.setFromPoints(o,S.points),t.isSeparated(e)))return!1}let N=S.satBounds,k=S.satAxes;for(let F=1;F<4;F++){let z=N[F],Y=k[F];if(t.setFromPoints(Y,v.points),z.isSeparated(t)||(o.crossVectors(P,Y),t.setFromPoints(o,v.points),e.setFromPoints(o,S.points),t.isSeparated(e)))return!1}return T&&(R||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),T.start.set(0,0,0),T.end.set(0,0,0)),!0}function m(v,S,T,R,P,L,O,N,k,F,z){let Y=O/(O-N);F.x=R+(P-R)*Y,z.start.subVectors(S,v).multiplyScalar(Y).add(v),Y=O/(O-k),F.y=R+(L-R)*Y,z.end.subVectors(T,v).multiplyScalar(Y).add(v)}function g(v,S,T,R,P,L,O,N,k,F,z){if(P>0)m(v.c,v.a,v.b,R,S,T,k,O,N,F,z);else if(L>0)m(v.b,v.a,v.c,T,S,R,N,O,k,F,z);else if(N*k>0||O!=0)m(v.a,v.b,v.c,S,T,R,O,N,k,F,z);else if(N!=0)m(v.b,v.a,v.c,T,S,R,N,O,k,F,z);else if(k!=0)m(v.c,v.a,v.b,R,S,T,k,O,N,F,z);else return!0;return!1}function x(v,S,T,R){let P=S.degenerateSegment,L=v.plane.distanceToPoint(P.start),O=v.plane.distanceToPoint(P.end);return re(L)?re(O)?f(v,S,T,R):(T&&(T.start.copy(P.start),T.end.copy(P.start)),v.containsPoint(P.start)):re(O)?(T&&(T.start.copy(P.end),T.end.copy(P.end)),v.containsPoint(P.end)):v.plane.intersectLine(P,n)!=null?(T&&(T.start.copy(n),T.end.copy(n)),v.containsPoint(n)):!1}function M(v,S,T){let R=S.a;return re(v.plane.distanceToPoint(R))&&v.containsPoint(R)?(T&&(T.start.copy(R),T.end.copy(R)),!0):!1}function w(v,S,T){let R=v.degenerateSegment,P=S.a;return R.closestPointToPoint(P,!0,n),P.distanceToSquared(n)<vc?(T&&(T.start.copy(P),T.end.copy(P)),!0):!1}function _(v,S,T,R){if(v.isDegenerateIntoSegment)if(S.isDegenerateIntoSegment){let P=v.degenerateSegment,L=S.degenerateSegment,O=i,N=r;P.delta(O),L.delta(N);let k=n.subVectors(L.start,P.start),F=O.x*N.y-O.y*N.x;if(re(F))return!1;let z=(k.x*N.y-k.y*N.x)/F,Y=-(O.x*k.y-O.y*k.x)/F;if(z<0||z>1||Y<0||Y>1)return!1;let $=P.start.z+O.z*z,H=L.start.z+N.z*Y;return re($-H)?(T&&(T.start.copy(P.start).addScaledVector(O,z),T.end.copy(P.start).addScaledVector(O,z)),!0):!1}else return S.isDegenerateIntoPoint?w(v,S,T):x(S,v,T,R);else{if(v.isDegenerateIntoPoint)return S.isDegenerateIntoPoint?S.a.distanceToSquared(v.a)<vc?(T&&(T.start.copy(v.a),T.end.copy(v.a)),!0):!1:S.isDegenerateIntoSegment?w(S,v,T):M(S,v,T);if(S.isDegenerateIntoPoint)return M(v,S,T);if(S.isDegenerateIntoSegment)return x(v,S,T,R)}}return function(S,T=null,R=!1){this.needsUpdate&&this.update(),S.isExtendedTriangle?S.needsUpdate&&S.update():(s.copy(S),s.update(),S=s);let P=_(this,S,T,R);if(P!==void 0)return P;let L=this.plane,O=S.plane,N=O.distanceToPoint(this.a),k=O.distanceToPoint(this.b),F=O.distanceToPoint(this.c);re(N)&&(N=0),re(k)&&(k=0),re(F)&&(F=0);let z=N*k,Y=N*F;if(z>0&&Y>0)return!1;let $=L.distanceToPoint(S.a),H=L.distanceToPoint(S.b),et=L.distanceToPoint(S.c);re($)&&($=0),re(H)&&(H=0),re(et)&&(et=0);let at=$*H,ut=$*et;if(at>0&&ut>0)return!1;i.copy(L.normal),r.copy(O.normal);let yt=i.cross(r),Ct=0,Rt=Math.abs(yt.x),de=Math.abs(yt.y);de>Rt&&(Rt=de,Ct=1),Math.abs(yt.z)>Rt&&(Ct=2);let oe=Jp[Ct],fn=this.a[oe],dn=this.b[oe],me=this.c[oe],ge=S.a[oe],_e=S.b[oe],qe=S.c[oe];if(g(this,fn,dn,me,z,Y,N,k,F,u,a))return f(this,S,T,R);if(g(S,ge,_e,qe,at,ut,$,H,et,h,c))return f(this,S,T,R);if(u.y<u.x){let Pe=u.y;u.y=u.x,u.x=Pe,l.copy(a.start),a.start.copy(a.end),a.end.copy(l)}if(h.y<h.x){let Pe=h.y;h.y=h.x,h.x=Pe,l.copy(c.start),c.start.copy(c.end),c.end.copy(l)}return u.y<h.x||h.y<u.x?!1:(T&&(h.x>u.x?T.start.copy(c.start):T.start.copy(a.start),h.y<u.y?T.end.copy(c.end):T.end.copy(a.end)),!0)}})();kt.prototype.distanceToPoint=(function(){let s=new C;return function(e){return this.closestPointToPoint(e,s),e.distanceTo(s)}})();kt.prototype.distanceToTriangle=(function(){let s=new C,t=new C,e=["a","b","c"],n=new Xt,i=new Xt;return function(o,a=null,c=null){let l=a||c?n:null;if(this.intersectsTriangle(o,l,!0))return(a||c)&&(a&&l.getCenter(a),c&&l.getCenter(c)),0;let u=1/0;for(let h=0;h<3;h++){let f,m=e[h],g=o[m];this.closestPointToPoint(g,s),f=g.distanceToSquared(s),f<u&&(u=f,a&&a.copy(s),c&&c.copy(g));let x=this[m];o.closestPointToPoint(x,s),f=x.distanceToSquared(s),f<u&&(u=f,a&&a.copy(x),c&&c.copy(s))}for(let h=0;h<3;h++){let f=e[h],m=e[(h+1)%3];n.set(this[f],this[m]);for(let g=0;g<3;g++){let x=e[g],M=e[(g+1)%3];i.set(o[x],o[M]),wi(n,i,s,t);let w=s.distanceToSquared(t);w<u&&(u=w,a&&a.copy(s),c&&c.copy(t))}}return Math.sqrt(u)}})();var Lt=class{constructor(t,e,n){this.isOrientedBox=!0,this.min=new C,this.max=new C,this.matrix=new ft,this.invMatrix=new ft,this.points=new Array(8).fill().map(()=>new C),this.satAxes=new Array(3).fill().map(()=>new C),this.satBounds=new Array(3).fill().map(()=>new te),this.alignedSatBounds=new Array(3).fill().map(()=>new te),this.needsUpdate=!1,t&&this.min.copy(t),e&&this.max.copy(e),n&&this.matrix.copy(n)}set(t,e,n){this.min.copy(t),this.max.copy(e),this.matrix.copy(n),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};Lt.prototype.update=(function(){return function(){let t=this.matrix,e=this.min,n=this.max,i=this.points;for(let l=0;l<=1;l++)for(let u=0;u<=1;u++)for(let h=0;h<=1;h++){let f=1*l|2*u|4*h,m=i[f];m.x=l?n.x:e.x,m.y=u?n.y:e.y,m.z=h?n.z:e.z,m.applyMatrix4(t)}let r=this.satBounds,o=this.satAxes,a=i[0];for(let l=0;l<3;l++){let u=o[l],h=r[l],f=1<<l,m=i[f];u.subVectors(a,m),h.setFromPoints(u,i)}let c=this.alignedSatBounds;c[0].setFromPointsField(i,"x"),c[1].setFromPointsField(i,"y"),c[2].setFromPointsField(i,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();Lt.prototype.intersectsBox=(function(){let s=new te;return function(e){this.needsUpdate&&this.update();let n=e.min,i=e.max,r=this.satBounds,o=this.satAxes,a=this.alignedSatBounds;if(s.min=n.x,s.max=i.x,a[0].isSeparated(s)||(s.min=n.y,s.max=i.y,a[1].isSeparated(s))||(s.min=n.z,s.max=i.z,a[2].isSeparated(s)))return!1;for(let c=0;c<3;c++){let l=o[c],u=r[c];if(s.setFromBox(l,e),u.isSeparated(s))return!1}return!0}})();Lt.prototype.intersectsTriangle=(function(){let s=new kt,t=new Array(3),e=new te,n=new te,i=new C;return function(o){this.needsUpdate&&this.update(),o.isExtendedTriangle?o.needsUpdate&&o.update():(s.copy(o),s.update(),o=s);let a=this.satBounds,c=this.satAxes;t[0]=o.a,t[1]=o.b,t[2]=o.c;for(let f=0;f<3;f++){let m=a[f],g=c[f];if(e.setFromPoints(g,t),m.isSeparated(e))return!1}let l=o.satBounds,u=o.satAxes,h=this.points;for(let f=0;f<3;f++){let m=l[f],g=u[f];if(e.setFromPoints(g,h),m.isSeparated(e))return!1}for(let f=0;f<3;f++){let m=c[f];for(let g=0;g<4;g++){let x=u[g];if(i.crossVectors(m,x),e.setFromPoints(i,t),n.setFromPoints(i,h),e.isSeparated(n))return!1}}return!0}})();Lt.prototype.closestPointToPoint=(function(){return function(t,e){return this.needsUpdate&&this.update(),e.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),e}})();Lt.prototype.distanceToPoint=(function(){let s=new C;return function(e){return this.closestPointToPoint(e,s),e.distanceTo(s)}})();Lt.prototype.distanceToBox=(function(){let s=["x","y","z"],t=new Array(12).fill().map(()=>new Xt),e=new Array(12).fill().map(()=>new Xt),n=new C,i=new C;return function(o,a=0,c=null,l=null){if(this.needsUpdate&&this.update(),this.intersectsBox(o))return(c||l)&&(o.getCenter(i),this.closestPointToPoint(i,n),o.closestPointToPoint(n,i),c&&c.copy(n),l&&l.copy(i)),0;let u=a*a,h=o.min,f=o.max,m=this.points,g=1/0;for(let M=0;M<8;M++){let w=m[M];i.copy(w).clamp(h,f);let _=w.distanceToSquared(i);if(_<g&&(g=_,c&&c.copy(w),l&&l.copy(i),_<u))return Math.sqrt(_)}let x=0;for(let M=0;M<3;M++)for(let w=0;w<=1;w++)for(let _=0;_<=1;_++){let v=(M+1)%3,S=(M+2)%3,T=w<<v|_<<S,R=1<<M|w<<v|_<<S,P=m[T],L=m[R];t[x].set(P,L);let N=s[M],k=s[v],F=s[S],z=e[x],Y=z.start,$=z.end;Y[N]=h[N],Y[k]=w?h[k]:f[k],Y[F]=_?h[F]:f[k],$[N]=f[N],$[k]=w?h[k]:f[k],$[F]=_?h[F]:f[k],x++}for(let M=0;M<=1;M++)for(let w=0;w<=1;w++)for(let _=0;_<=1;_++){i.x=M?f.x:h.x,i.y=w?f.y:h.y,i.z=_?f.z:h.z,this.closestPointToPoint(i,n);let v=i.distanceToSquared(n);if(v<g&&(g=v,c&&c.copy(n),l&&l.copy(i),v<u))return Math.sqrt(v)}for(let M=0;M<12;M++){let w=t[M];for(let _=0;_<12;_++){let v=e[_];wi(w,v,n,i);let S=n.distanceToSquared(i);if(S<g&&(g=S,c&&c.copy(n),l&&l.copy(i),S<u))return Math.sqrt(S)}}return Math.sqrt(g)}})();var Po=class extends Ve{constructor(){super(()=>new kt)}},Yt=new Po;var Ti=new C,Io=new C;function Mc(s,t,e={},n=0,i=1/0){let r=n*n,o=i*i,a=1/0,c=null;if(s.shapecast({boundsTraverseOrder:u=>(Ti.copy(t).clamp(u.min,u.max),Ti.distanceToSquared(t)),intersectsBounds:(u,h,f)=>f<a&&f<o,intersectsTriangle:(u,h)=>{u.closestPointToPoint(t,Ti);let f=t.distanceToSquared(Ti);return f<a&&(Io.copy(Ti),a=f,c=h),f<r}}),a===1/0)return null;let l=Math.sqrt(a);return e.point?e.point.copy(Io):e.point=Io.clone(),e.distance=l,e.faceIndex=c,e}var Fr=parseInt("186")>=169,Kp=parseInt("186")<=161,ln=new C,un=new C,hn=new C,Br=new Mt,Or=new Mt,zr=new Mt,Sc=new C,bc=new C,wc=new C,Ai=new C;function jp(s,t,e,n,i,r,o,a){let c;if(r===to?c=s.intersectTriangle(n,e,t,!0,i):c=s.intersectTriangle(t,e,n,r!==Sr,i),c===null)return null;let l=s.origin.distanceTo(i);return l<o||l>a?null:{distance:l,point:i.clone()}}function Tc(s,t,e,n,i,r,o,a,c,l,u){ln.fromBufferAttribute(t,r),un.fromBufferAttribute(t,o),hn.fromBufferAttribute(t,a);let h=jp(s,ln,un,hn,Ai,c,l,u);if(h){if(n){Br.fromBufferAttribute(n,r),Or.fromBufferAttribute(n,o),zr.fromBufferAttribute(n,a),h.uv=new Mt;let m=he.getInterpolation(Ai,ln,un,hn,Br,Or,zr,h.uv);Fr||(h.uv=m)}if(i){Br.fromBufferAttribute(i,r),Or.fromBufferAttribute(i,o),zr.fromBufferAttribute(i,a),h.uv1=new Mt;let m=he.getInterpolation(Ai,ln,un,hn,Br,Or,zr,h.uv1);Fr||(h.uv1=m),Kp&&(h.uv2=h.uv1)}if(e){Sc.fromBufferAttribute(e,r),bc.fromBufferAttribute(e,o),wc.fromBufferAttribute(e,a),h.normal=new C;let m=he.getInterpolation(Ai,ln,un,hn,Sc,bc,wc,h.normal);h.normal.dot(s.direction)>0&&h.normal.multiplyScalar(-1),Fr||(h.normal=m)}let f={a:r,b:o,c:a,normal:new C,materialIndex:0};if(he.getNormal(ln,un,hn,f.normal),h.face=f,h.faceIndex=r,Fr){let m=new C;he.getBarycoord(Ai,ln,un,hn,m),h.barycoord=m}}return h}function Ac(s){return s&&s.isMaterial?s.side:s}function Xn(s,t,e,n,i,r,o){let a=n*3,c=a+0,l=a+1,u=a+2,{index:h,groups:f}=s;s.index&&(c=h.getX(c),l=h.getX(l),u=h.getX(u));let{position:m,normal:g,uv:x,uv1:M}=s.attributes;if(Array.isArray(t)){let w=n*3;for(let _=0,v=f.length;_<v;_++){let{start:S,count:T,materialIndex:R}=f[_];if(w>=S&&w<S+T){let P=Ac(t[R]),L=Tc(e,m,g,x,M,c,l,u,P,r,o);if(L)if(L.faceIndex=n,L.face.materialIndex=R,i)i.push(L);else return L}}}else{let w=Ac(t),_=Tc(e,m,g,x,M,c,l,u,w,r,o);if(_)if(_.faceIndex=n,_.face.materialIndex=0,i)i.push(_);else return _}return null}function wt(s,t,e,n){let i=s.a,r=s.b,o=s.c,a=t,c=t+1,l=t+2;e&&(a=e.getX(a),c=e.getX(c),l=e.getX(l)),i.x=n.getX(a),i.y=n.getY(a),i.z=n.getZ(a),r.x=n.getX(c),r.y=n.getY(c),r.z=n.getZ(c),o.x=n.getX(l),o.y=n.getY(l),o.z=n.getZ(l)}function Ec(s,t,e,n,i,r,o,a){let{geometry:c,_indirectBuffer:l}=s;for(let u=n,h=n+i;u<h;u++)Xn(c,t,e,u,r,o,a)}function Cc(s,t,e,n,i,r,o){let{geometry:a,_indirectBuffer:c}=s,l=1/0,u=null;for(let h=n,f=n+i;h<f;h++){let m;m=Xn(a,t,e,h,null,r,o),m&&m.distance<l&&(u=m,l=m.distance)}return u}function Rc(s,t,e,n,i,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let u=s,h=t+s;u<h;u++){let f;if(f=u,wt(o,f*3,c,l),o.needsUpdate=!0,n(o,f,i,r))return!0}return!1}function Pc(s,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=s.geometry,n=e.index?e.index.array:null,i=e.attributes.position,r,o,a,c,l=0,u=s._roots;for(let f=0,m=u.length;f<m;f++)r=u[f],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(f,m,g=!1){let x=f*2;if(ht(x,a)){let M=xt(f,o),w=St(x,a),_=1/0,v=1/0,S=1/0,T=-1/0,R=-1/0,P=-1/0;for(let L=3*M,O=3*(M+w);L<O;L++){let N=n[L],k=i.getX(N),F=i.getY(N),z=i.getZ(N);k<_&&(_=k),k>T&&(T=k),F<v&&(v=F),F>R&&(R=F),z<S&&(S=z),z>P&&(P=z)}return c[f+0]!==_||c[f+1]!==v||c[f+2]!==S||c[f+3]!==T||c[f+4]!==R||c[f+5]!==P?(c[f+0]=_,c[f+1]=v,c[f+2]=S,c[f+3]=T,c[f+4]=R,c[f+5]=P,!0):!1}else{let M=gt(f),w=_t(f,o),_=g,v=!1,S=!1;if(t){if(!_){let N=M/8+m/32,k=w/8+m/32;v=t.has(N),S=t.has(k),_=!v&&!S}}else v=!0,S=!0;let T=_||v,R=_||S,P=!1;T&&(P=h(M,m,_));let L=!1;R&&(L=h(w,m,_));let O=P||L;if(O)for(let N=0;N<3;N++){let k=M+N,F=w+N,z=c[k],Y=c[k+3],$=c[F],H=c[F+3];c[f+N]=z<$?z:$,c[f+N+3]=Y>H?Y:H}return O}}}function se(s,t,e,n,i){let r,o,a,c,l,u,h=1/e.direction.x,f=1/e.direction.y,m=1/e.direction.z,g=e.origin.x,x=e.origin.y,M=e.origin.z,w=t[s],_=t[s+3],v=t[s+1],S=t[s+3+1],T=t[s+2],R=t[s+3+2];return h>=0?(r=(w-g)*h,o=(_-g)*h):(r=(_-g)*h,o=(w-g)*h),f>=0?(a=(v-x)*f,c=(S-x)*f):(a=(S-x)*f,c=(v-x)*f),r>c||a>o||((a>r||isNaN(r))&&(r=a),(c<o||isNaN(o))&&(o=c),m>=0?(l=(T-M)*m,u=(R-M)*m):(l=(R-M)*m,u=(T-M)*m),r>u||l>o)?!1:((l>r||r!==r)&&(r=l),(u<o||o!==o)&&(o=u),r<=i&&o>=n)}function Ic(s,t,e,n,i,r,o,a){let{geometry:c,_indirectBuffer:l}=s;for(let u=n,h=n+i;u<h;u++){let f=l?l[u]:u;Xn(c,t,e,f,r,o,a)}}function Lc(s,t,e,n,i,r,o){let{geometry:a,_indirectBuffer:c}=s,l=1/0,u=null;for(let h=n,f=n+i;h<f;h++){let m;m=Xn(a,t,e,c?c[h]:h,null,r,o),m&&m.distance<l&&(u=m,l=m.distance)}return u}function Nc(s,t,e,n,i,r,o){let{geometry:a}=e,{index:c}=a,l=a.attributes.position;for(let u=s,h=t+s;u<h;u++){let f;if(f=e.resolveTriangleIndex(u),wt(o,f*3,c,l),o.needsUpdate=!0,n(o,f,i,r))return!0}return!1}function Dc(s,t,e,n,i,r,o){pt.setBuffer(s._roots[t]),Lo(0,s,e,n,i,r,o),pt.clearBuffer()}function Lo(s,t,e,n,i,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=pt,u=s*2;if(ht(u,c)){let f=xt(s,l),m=St(u,c);Ec(t,e,n,f,m,i,r,o)}else{let f=gt(s);se(f,a,n,r,o)&&Lo(f,t,e,n,i,r,o);let m=_t(s,l);se(m,a,n,r,o)&&Lo(m,t,e,n,i,r,o)}}var Qp=["x","y","z"];function Uc(s,t,e,n,i,r){pt.setBuffer(s._roots[t]);let o=No(0,s,e,n,i,r);return pt.clearBuffer(),o}function No(s,t,e,n,i,r){let{float32Array:o,uint16Array:a,uint32Array:c}=pt,l=s*2;if(ht(l,a)){let h=xt(s,c),f=St(l,a);return Cc(t,e,n,h,f,i,r)}else{let h=On(s,c),f=Qp[h],g=n.direction[f]>=0,x,M;g?(x=gt(s),M=_t(s,c)):(x=_t(s,c),M=gt(s));let _=se(x,o,n,i,r)?No(x,t,e,n,i,r):null;if(_){let T=_.point[f];if(g?T<=o[M+h]:T>=o[M+h+3])return _}let S=se(M,o,n,i,r)?No(M,t,e,n,i,r):null;return _&&S?_.distance<=S.distance?_:S:_||S||null}}var kr=new dt,qn=new kt,Yn=new kt,Ei=new ft,Fc=new Lt,Vr=new Lt;function Bc(s,t,e,n){pt.setBuffer(s._roots[t]);let i=Do(0,s,e,n);return pt.clearBuffer(),i}function Do(s,t,e,n,i=null){let{float32Array:r,uint16Array:o,uint32Array:a}=pt,c=s*2;if(i===null&&(e.boundingBox||e.computeBoundingBox(),Fc.set(e.boundingBox.min,e.boundingBox.max,n),i=Fc),ht(c,o)){let u=t.geometry,h=u.index,f=u.attributes.position,m=e.index,g=e.attributes.position,x=xt(s,a),M=St(c,o);if(Ei.copy(n).invert(),e.boundsTree)return bt(s,r,Vr),Vr.matrix.copy(Ei),Vr.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:_=>Vr.intersectsBox(_),intersectsTriangle:_=>{_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let v=x*3,S=(M+x)*3;v<S;v+=3)if(wt(Yn,v,h,f),Yn.needsUpdate=!0,_.intersectsTriangle(Yn))return!0;return!1}});{let w=We(e);for(let _=x*3,v=(M+x)*3;_<v;_+=3){wt(qn,_,h,f),qn.a.applyMatrix4(Ei),qn.b.applyMatrix4(Ei),qn.c.applyMatrix4(Ei),qn.needsUpdate=!0;for(let S=0,T=w*3;S<T;S+=3)if(wt(Yn,S,m,g),Yn.needsUpdate=!0,qn.intersectsTriangle(Yn))return!0}}}else{let u=gt(s),h=_t(s,a);return bt(u,r,kr),!!(i.intersectsBox(kr)&&Do(u,t,e,n,i)||(bt(h,r,kr),i.intersectsBox(kr)&&Do(h,t,e,n,i)))}}var Gr=new ft,Uo=new Lt,Ci=new Lt,tm=new C,em=new C,nm=new C,im=new C;function Oc(s,t,e,n={},i={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),Uo.set(t.boundingBox.min,t.boundingBox.max,e),Uo.needsUpdate=!0;let a=s.geometry,c=a.attributes.position,l=a.index,u=t.attributes.position,h=t.index,f=Yt.getPrimitive(),m=Yt.getPrimitive(),g=tm,x=em,M=null,w=null;i&&(M=nm,w=im);let _=1/0,v=null,S=null;return Gr.copy(e).invert(),Ci.matrix.copy(Gr),s.shapecast({boundsTraverseOrder:T=>Uo.distanceToBox(T),intersectsBounds:(T,R,P)=>P<_&&P<o?(R&&(Ci.min.copy(T.min),Ci.max.copy(T.max),Ci.needsUpdate=!0),!0):!1,intersectsRange:(T,R)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:L=>Ci.distanceToBox(L),intersectsBounds:(L,O,N)=>N<_&&N<o,intersectsRange:(L,O)=>{for(let N=L,k=L+O;N<k;N++){wt(m,3*N,h,u),m.a.applyMatrix4(e),m.b.applyMatrix4(e),m.c.applyMatrix4(e),m.needsUpdate=!0;for(let F=T,z=T+R;F<z;F++){wt(f,3*F,l,c),f.needsUpdate=!0;let Y=f.distanceToTriangle(m,g,M);if(Y<_&&(x.copy(g),w&&w.copy(M),_=Y,v=F,S=N),Y<r)return!0}}}});{let P=We(t);for(let L=0,O=P;L<O;L++){wt(m,3*L,h,u),m.a.applyMatrix4(e),m.b.applyMatrix4(e),m.c.applyMatrix4(e),m.needsUpdate=!0;for(let N=T,k=T+R;N<k;N++){wt(f,3*N,l,c),f.needsUpdate=!0;let F=f.distanceToTriangle(m,g,M);if(F<_&&(x.copy(g),w&&w.copy(M),_=F,v=N,S=L),F<r)return!0}}}}}),Yt.releasePrimitive(f),Yt.releasePrimitive(m),_===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=_,n.faceIndex=v,i&&(i.point?i.point.copy(w):i.point=w.clone(),i.point.applyMatrix4(Gr),x.applyMatrix4(Gr),i.distance=x.sub(i.point).length(),i.faceIndex=S),n)}function zc(s,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=s.geometry,n=e.index?e.index.array:null,i=e.attributes.position,r,o,a,c,l=0,u=s._roots;for(let f=0,m=u.length;f<m;f++)r=u[f],o=new Uint32Array(r),a=new Uint16Array(r),c=new Float32Array(r),h(0,l),l+=r.byteLength;function h(f,m,g=!1){let x=f*2;if(ht(x,a)){let M=xt(f,o),w=St(x,a),_=1/0,v=1/0,S=1/0,T=-1/0,R=-1/0,P=-1/0;for(let L=M,O=M+w;L<O;L++){let N=3*s.resolveTriangleIndex(L);for(let k=0;k<3;k++){let F=N+k;F=n?n[F]:F;let z=i.getX(F),Y=i.getY(F),$=i.getZ(F);z<_&&(_=z),z>T&&(T=z),Y<v&&(v=Y),Y>R&&(R=Y),$<S&&(S=$),$>P&&(P=$)}}return c[f+0]!==_||c[f+1]!==v||c[f+2]!==S||c[f+3]!==T||c[f+4]!==R||c[f+5]!==P?(c[f+0]=_,c[f+1]=v,c[f+2]=S,c[f+3]=T,c[f+4]=R,c[f+5]=P,!0):!1}else{let M=gt(f),w=_t(f,o),_=g,v=!1,S=!1;if(t){if(!_){let N=M/8+m/32,k=w/8+m/32;v=t.has(N),S=t.has(k),_=!v&&!S}}else v=!0,S=!0;let T=_||v,R=_||S,P=!1;T&&(P=h(M,m,_));let L=!1;R&&(L=h(w,m,_));let O=P||L;if(O)for(let N=0;N<3;N++){let k=M+N,F=w+N,z=c[k],Y=c[k+3],$=c[F],H=c[F+3];c[f+N]=z<$?z:$,c[f+N+3]=Y>H?Y:H}return O}}}function kc(s,t,e,n,i,r,o){pt.setBuffer(s._roots[t]),Fo(0,s,e,n,i,r,o),pt.clearBuffer()}function Fo(s,t,e,n,i,r,o){let{float32Array:a,uint16Array:c,uint32Array:l}=pt,u=s*2;if(ht(u,c)){let f=xt(s,l),m=St(u,c);Ic(t,e,n,f,m,i,r,o)}else{let f=gt(s);se(f,a,n,r,o)&&Fo(f,t,e,n,i,r,o);let m=_t(s,l);se(m,a,n,r,o)&&Fo(m,t,e,n,i,r,o)}}var rm=["x","y","z"];function Vc(s,t,e,n,i,r){pt.setBuffer(s._roots[t]);let o=Bo(0,s,e,n,i,r);return pt.clearBuffer(),o}function Bo(s,t,e,n,i,r){let{float32Array:o,uint16Array:a,uint32Array:c}=pt,l=s*2;if(ht(l,a)){let h=xt(s,c),f=St(l,a);return Lc(t,e,n,h,f,i,r)}else{let h=On(s,c),f=rm[h],g=n.direction[f]>=0,x,M;g?(x=gt(s),M=_t(s,c)):(x=_t(s,c),M=gt(s));let _=se(x,o,n,i,r)?Bo(x,t,e,n,i,r):null;if(_){let T=_.point[f];if(g?T<=o[M+h]:T>=o[M+h+3])return _}let S=se(M,o,n,i,r)?Bo(M,t,e,n,i,r):null;return _&&S?_.distance<=S.distance?_:S:_||S||null}}var Hr=new dt,$n=new kt,Zn=new kt,Ri=new ft,Gc=new Lt,Wr=new Lt;function Hc(s,t,e,n){pt.setBuffer(s._roots[t]);let i=Oo(0,s,e,n);return pt.clearBuffer(),i}function Oo(s,t,e,n,i=null){let{float32Array:r,uint16Array:o,uint32Array:a}=pt,c=s*2;if(i===null&&(e.boundingBox||e.computeBoundingBox(),Gc.set(e.boundingBox.min,e.boundingBox.max,n),i=Gc),ht(c,o)){let u=t.geometry,h=u.index,f=u.attributes.position,m=e.index,g=e.attributes.position,x=xt(s,a),M=St(c,o);if(Ri.copy(n).invert(),e.boundsTree)return bt(s,r,Wr),Wr.matrix.copy(Ri),Wr.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:_=>Wr.intersectsBox(_),intersectsTriangle:_=>{_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let v=x,S=M+x;v<S;v++)if(wt(Zn,3*t.resolveTriangleIndex(v),h,f),Zn.needsUpdate=!0,_.intersectsTriangle(Zn))return!0;return!1}});{let w=We(e);for(let _=x,v=M+x;_<v;_++){let S=t.resolveTriangleIndex(_);wt($n,3*S,h,f),$n.a.applyMatrix4(Ri),$n.b.applyMatrix4(Ri),$n.c.applyMatrix4(Ri),$n.needsUpdate=!0;for(let T=0,R=w*3;T<R;T+=3)if(wt(Zn,T,m,g),Zn.needsUpdate=!0,$n.intersectsTriangle(Zn))return!0}}}else{let u=gt(s),h=_t(s,a);return bt(u,r,Hr),!!(i.intersectsBox(Hr)&&Oo(u,t,e,n,i)||(bt(h,r,Hr),i.intersectsBox(Hr)&&Oo(h,t,e,n,i)))}}var Xr=new ft,zo=new Lt,Pi=new Lt,sm=new C,om=new C,am=new C,cm=new C;function Wc(s,t,e,n={},i={},r=0,o=1/0){t.boundingBox||t.computeBoundingBox(),zo.set(t.boundingBox.min,t.boundingBox.max,e),zo.needsUpdate=!0;let a=s.geometry,c=a.attributes.position,l=a.index,u=t.attributes.position,h=t.index,f=Yt.getPrimitive(),m=Yt.getPrimitive(),g=sm,x=om,M=null,w=null;i&&(M=am,w=cm);let _=1/0,v=null,S=null;return Xr.copy(e).invert(),Pi.matrix.copy(Xr),s.shapecast({boundsTraverseOrder:T=>zo.distanceToBox(T),intersectsBounds:(T,R,P)=>P<_&&P<o?(R&&(Pi.min.copy(T.min),Pi.max.copy(T.max),Pi.needsUpdate=!0),!0):!1,intersectsRange:(T,R)=>{if(t.boundsTree){let P=t.boundsTree;return P.shapecast({boundsTraverseOrder:L=>Pi.distanceToBox(L),intersectsBounds:(L,O,N)=>N<_&&N<o,intersectsRange:(L,O)=>{for(let N=L,k=L+O;N<k;N++){let F=P.resolveTriangleIndex(N);wt(m,3*F,h,u),m.a.applyMatrix4(e),m.b.applyMatrix4(e),m.c.applyMatrix4(e),m.needsUpdate=!0;for(let z=T,Y=T+R;z<Y;z++){let $=s.resolveTriangleIndex(z);wt(f,3*$,l,c),f.needsUpdate=!0;let H=f.distanceToTriangle(m,g,M);if(H<_&&(x.copy(g),w&&w.copy(M),_=H,v=z,S=N),H<r)return!0}}}})}else{let P=We(t);for(let L=0,O=P;L<O;L++){wt(m,3*L,h,u),m.a.applyMatrix4(e),m.b.applyMatrix4(e),m.c.applyMatrix4(e),m.needsUpdate=!0;for(let N=T,k=T+R;N<k;N++){let F=s.resolveTriangleIndex(N);wt(f,3*F,l,c),f.needsUpdate=!0;let z=f.distanceToTriangle(m,g,M);if(z<_&&(x.copy(g),w&&w.copy(M),_=z,v=N,S=L),z<r)return!0}}}}}),Yt.releasePrimitive(f),Yt.releasePrimitive(m),_===1/0?null:(n.point?n.point.copy(x):n.point=x.clone(),n.distance=_,n.faceIndex=v,i&&(i.point?i.point.copy(w):i.point=w.clone(),i.point.applyMatrix4(Xr),x.applyMatrix4(Xr),i.distance=x.sub(i.point).length(),i.faceIndex=S),n)}function ko(s,t,e){return s===null?null:(s.point.applyMatrix4(t.matrixWorld),s.distance=s.point.distanceTo(e.ray.origin),s.object=t,s)}var qr=new Lt,Yr=new Dn,Xc=new C,qc=new ft,Yc=new C,Vo=["getX","getY","getZ"],Jn=class s extends Ur{static serialize(t,e={}){e={cloneBuffers:!0,...e};let n=t.geometry,i=t._roots,r=t._indirectBuffer,o=n.getIndex(),a={version:1,roots:null,index:null,indirectBuffer:null};return e.cloneBuffers?(a.roots=i.map(c=>c.slice()),a.index=o?o.array.slice():null,a.indirectBuffer=r?r.slice():null):(a.roots=i,a.index=o?o.array:null,a.indirectBuffer=r),a}static deserialize(t,e,n={}){n={setIndex:!0,indirect:!!t.indirectBuffer,...n};let{index:i,roots:r,indirectBuffer:o}=t;t.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(r));let a=new s(e,{...n,[vi]:!0});if(a._roots=r,a._indirectBuffer=o||null,n.setIndex){let l=e.getIndex();if(l===null){let u=new Wt(t.index,1,!1);e.setIndex(u)}else l.array!==i&&(l.array.set(i),l.needsUpdate=!0)}return a;function c(l){for(let u=0;u<l.length;u++){let h=l[u],f=new Uint32Array(h),m=new Uint16Array(h);for(let g=0,x=h.byteLength/32;g<x;g++){let M=8*g,w=2*M;ht(w,m)||(f[M+6]=f[M+6]/8-g)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}constructor(t,e={}){e.maxLeafTris&&(console.warn('MeshBVH: "maxLeafTris" option has been deprecated. Use "targetLeafSize", instead.'),e={...e,targetLeafSize:e.maxLeafTris}),super(t,e)}shiftTriangleOffsets(t){return super.shiftPrimitiveOffsets(t)}writePrimitiveBounds(t,e,n){let i=this.geometry,r=this._indirectBuffer,o=i.attributes.position,a=i.index?i.index.array:null,l=(r?r[t]:t)*3,u=l+0,h=l+1,f=l+2;a&&(u=a[u],h=a[h],f=a[f]);for(let m=0;m<3;m++){let g=o[Vo[m]](u),x=o[Vo[m]](h),M=o[Vo[m]](f),w=g;x<w&&(w=x),M<w&&(w=M);let _=g;x>_&&(_=x),M>_&&(_=M),e[n+m]=w,e[n+m+3]=_}return e}computePrimitiveBounds(t,e,n){let i=this.geometry,r=this._indirectBuffer,o=i.attributes.position,a=i.index?i.index.array:null,c=o.normalized;if(t<0||e+t-n.offset>n.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let l=o.array,u=o.offset||0,h=3;o.isInterleavedBufferAttribute&&(h=o.data.stride);let f=["getX","getY","getZ"],m=n.offset;for(let g=t,x=t+e;g<x;g++){let w=(r?r[g]:g)*3,_=(g-m)*6,v=w+0,S=w+1,T=w+2;a&&(v=a[v],S=a[S],T=a[T]),c||(v=v*h+u,S=S*h+u,T=T*h+u);for(let R=0;R<3;R++){let P,L,O;c?(P=o[f[R]](v),L=o[f[R]](S),O=o[f[R]](T)):(P=l[v+R],L=l[S+R],O=l[T+R]);let N=P;L<N&&(N=L),O<N&&(N=O);let k=P;L>k&&(k=L),O>k&&(k=O);let F=(k-N)/2,z=R*2;n[_+z+0]=N+F,n[_+z+1]=F+(Math.abs(N)+F)*Fn}}return n}raycastObject3D(t,e,n=[]){let{material:i}=t;if(i===void 0)return;qc.copy(t.matrixWorld).invert(),Yr.copy(e.ray).applyMatrix4(qc),Yc.setFromMatrixScale(t.matrixWorld),Xc.copy(Yr.direction).multiply(Yc);let r=Xc.length(),o=e.near/r,a=e.far/r;if(e.firstHitOnly===!0){let c=this.raycastFirst(Yr,i,o,a);c=ko(c,t,e),c&&n.push(c)}else{let c=this.raycast(Yr,i,o,a);for(let l=0,u=c.length;l<u;l++){let h=ko(c[l],t,e);h&&n.push(h)}}return n}refit(t=null){return(this.indirect?zc:Pc)(this,t)}raycast(t,e=Mr,n=0,i=1/0){let r=this._roots,o=[],a=this.indirect?kc:Dc;for(let c=0,l=r.length;c<l;c++)a(this,c,e,t,o,n,i);return o}raycastFirst(t,e=Mr,n=0,i=1/0){let r=this._roots,o=null,a=this.indirect?Vc:Uc;for(let c=0,l=r.length;c<l;c++){let u=a(this,c,e,t,n,i);u!=null&&(o==null||u.distance<o.distance)&&(o=u)}return o}intersectsGeometry(t,e){let n=!1,i=this._roots,r=this.indirect?Hc:Bc;for(let o=0,a=i.length;o<a&&(n=r(this,o,t,e),!n);o++);return n}shapecast(t){let e=Yt.getPrimitive(),n=super.shapecast({...t,intersectsPrimitive:t.intersectsTriangle,scratchPrimitive:e,iterate:this.indirect?Nc:Rc});return Yt.releasePrimitive(e),n}bvhcast(t,e,n){let{intersectsRanges:i,intersectsTriangles:r}=n,o=Yt.getPrimitive(),a=this.geometry.index,c=this.geometry.attributes.position,l=this.indirect?g=>{let x=this.resolveTriangleIndex(g);wt(o,x*3,a,c)}:g=>{wt(o,g*3,a,c)},u=Yt.getPrimitive(),h=t.geometry.index,f=t.geometry.attributes.position,m=t.indirect?g=>{let x=t.resolveTriangleIndex(g);wt(u,x*3,h,f)}:g=>{wt(u,g*3,h,f)};if(r){if(!(t instanceof s))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let g=(x,M,w,_,v,S,T,R)=>{for(let P=w,L=w+_;P<L;P++){m(P),u.a.applyMatrix4(e),u.b.applyMatrix4(e),u.c.applyMatrix4(e),u.needsUpdate=!0;for(let O=x,N=x+M;O<N;O++)if(l(O),o.needsUpdate=!0,r(o,u,O,P,v,S,T,R))return!0}return!1};if(i){let x=i;i=function(M,w,_,v,S,T,R,P){return x(M,w,_,v,S,T,R,P)?!0:g(M,w,_,v,S,T,R,P)}}else i=g}return super.bvhcast(t,e,{intersectsRanges:i})}intersectsBox(t,e){return qr.set(t.min,t.max,e),qr.needsUpdate=!0,this.shapecast({intersectsBounds:n=>qr.intersectsBox(n),intersectsTriangle:n=>qr.intersectsTriangle(n)})}intersectsSphere(t){return this.shapecast({intersectsBounds:e=>t.intersectsBox(e),intersectsTriangle:e=>e.intersectsSphere(t)})}closestPointToGeometry(t,e,n={},i={},r=0,o=1/0){return(this.indirect?Wc:Oc)(this,t,e,n,i,r,o)}closestPointToPoint(t,e={},n=0,i=1/0){return Mc(this,t,e,n,i)}};var $c=400,lm=16,um=5,Zc=1e-7;function Jc(s){let t=new Map,e=new Map,n=s.map(()=>[]);for(let[i,r]of s.entries())for(let[o,a]of r.entries()){let c=r[(o+1)%3],l=a<c?a+","+c:c+","+a;t.has(l)||t.set(l,[]),t.get(l).push({a,b:c,face:i}),e.has(a)||e.set(a,[]),e.get(a).push(i)}for(let i of t.values()){if(i.length!==2)continue;let[r,o]=i,a=r.a===o.a;n[r.face].push({face:o.face,flip:a,a:r.a,b:r.b}),n[o.face].push({face:r.face,flip:a,a:r.a,b:r.b})}return{edges:t,neighbours:n,facesAtPoint:e}}function Kc(s,t,e){let n=new Array(t.length),i=[];for(let r of t.keys()){if(n[r]!==void 0)continue;n[r]=!1;let o=[r],a=new dt;for(let c of o){for(let l of t[c])a.expandByPoint(e[l]);for(let l of s.neighbours[c]){let u=n[c]!==l.flip;if(n[l.face]===void 0)n[l.face]=u,o.push(l.face);else if(n[l.face]!==u)return null}}i.push({faces:o,box:a})}return{shells:i,flips:n}}function hm(s,t,e){let n=new Set([s[0]]),i=[s[0]];for(let r of i)for(let o of e[r])(o.a===t||o.b===t)&&!n.has(o.face)&&(n.add(o.face),i.push(o.face));return n.size!==s.length}var fm=([s,t,e])=>[s,e,t],dm=(s,t)=>({vertices:s.flatMap(e=>e.toArray()),triangles:t.flat()});function pm(s,t){if(s.length<3||s.length>lm)return null;let e=s.map(h=>t[h]),n=e[0],i=e[1].clone().sub(n).normalize(),r=new C;for(let h=1;h<e.length-1;h++)r.add(e[h].clone().sub(n).cross(e[h+1].clone().sub(n)));if(r.lengthSq()<=Zc**4)return null;r.normalize();let o=r.clone().cross(i),a=new C,c=[];for(let h of e){if(a.subVectors(h,n),Math.abs(a.dot(r))>Zc||e.some(f=>f.distanceToSquared(h)>um**2))return null;c.push(new Mt(a.dot(i),a.dot(o)))}let l=(h,f,m)=>(f.x-h.x)*(m.y-h.y)-(f.y-h.y)*(m.x-h.x);for(let h=0;h<c.length;h++)for(let f=h+2;f<c.length;f++){if(h===0&&f===c.length-1)continue;let m=c[h],g=c[(h+1)%c.length],x=c[f],M=c[(f+1)%c.length];if(!(Math.max(m.x,g.x)<Math.min(x.x,M.x)||Math.max(x.x,M.x)<Math.min(m.x,g.x)||Math.max(m.y,g.y)<Math.min(x.y,M.y)||Math.max(x.y,M.y)<Math.min(m.y,g.y))&&l(m,g,x)*l(m,g,M)<=0&&l(x,M,m)*l(x,M,g)<=0)return null}let u=_i.triangulateShape(c,[]);return u.length!==s.length-2?null:u.map(([h,f,m])=>l(c[h],c[f],c[m])<0?[s[h],s[f],s[m]]:[s[h],s[m],s[f]])}function mm(s,t,e){let n=new Map,i=new Set;for(let o of s){let{a,b:c,face:l}=o[0],u=t[l]?c:a,h=t[l]?a:c;if(n.has(u)||i.has(h))return null;n.set(u,h),i.add(h)}let r=[];for(;n.size;){let o=n.keys().next().value,a=[],c=o;do{if(!n.has(c))return null;a.push(c);let u=n.get(c);n.delete(c),c=u}while(c!==o);let l=pm(a,e);r.push({ids:a,faces:l})}return r}function gm(s,t,e){let n=e[t[s.faces[0]][0]],i=new C,r=new C,o=new C,a=0;for(let c of s.faces){let[l,u,h]=t[c];a+=i.subVectors(e[l],n).dot(r.subVectors(e[u],n).cross(o.subVectors(e[h],n)))}return a/6}function _m(s,t,e,n){let i=new C,r=new C,o=new C,a=new C,c=0;for(let l of s.faces){let[u,h,f]=e[l];i.subVectors(n[u],t).normalize(),r.subVectors(n[h],t).normalize(),o.subVectors(n[f],t).normalize(),c+=2*Math.atan2(i.dot(a.crossVectors(r,o)),1+i.dot(r)+r.dot(o)+o.dot(i))}return Math.abs(c)>2*Math.PI}function xm(s,t,e=0){let n=new rn,i=new Float64Array(t.length*3),r=new dt().setFromPoints(t),o=r.getCenter(new C),a=new C;for(let[x,M]of t.entries())a.subVectors(M,o).toArray(i,x*3);n.setAttribute("position",new Wt(i,3)),n.setIndex(s.flat());let c=new dt,l=new dt,u=new C,h=r.getSize(new C),f=64*Number.EPSILON*Math.max(1,h.x,h.y,h.z);function m(x,M){return x.points.some((w,_)=>{u.subVectors(x.points[(_+1)%3],w).cross(x.plane.normal);let v=f*u.length();return M.points.every(S=>u.dot(a.subVectors(S,w))>v)})}let g;try{let x=new Jn(n,{indirect:!0});x.bvhcast(x,new ft,{intersectsTriangles(M,w,_,v){let S=x.resolveTriangleIndex(_),T=x.resolveTriangleIndex(v);return S>=T||e&&(S>=e||T<e)||s[S].some(R=>s[T].includes(R))||!c.setFromPoints(M.points).intersectsBox(l.setFromPoints(w.points))||!M.intersectsTriangle(w)||m(M,w)||m(w,M)?!1:(g=[s[S],s[T]],!0)}})}finally{n.dispose()}return g}function jc({points:s,triangles:t},{quick:e=!1,listRepairs:n=!1}={}){let i={boundary:0,nonmanifold:0,orientation:0,duplicate:0,degenerate:0,vertex:0,intersection:0},r=[],o=[],a=new Set,c=new C,l=new C,u=[],h=[],f=(H,et)=>[...s[H].toArray(),...s[et].toArray()],m=H=>H.flatMap((et,at)=>f(et,H[(at+1)%H.length])),g=new Map;function x(H,et,at=1,ut=[]){if(n){if(u.length>=120&&["duplicate","degenerate"].includes(H)){if(g.has(H)){g.get(H).count+=at;return}g.set(H,{id:H+"-rest",type:H,count:at,segments:et,caps:[]});return}u.push({id:H+"-"+u.length,type:H,count:at,segments:et,caps:ut.flat()})}}let M=!1;function w(H,et){if(r.length>=$c*6){M=!0;return}r.push(...s[H].toArray(),...s[et].toArray())}let _=H=>H.forEach((et,at)=>w(et,H[(at+1)%3]));for(let H of t){let[et,at,ut]=H.map(Ct=>s[Ct]);if(!c.subVectors(at,et).cross(l.subVectors(ut,et)).lengthSq()){i.degenerate++,n&&x("degenerate",m(H)),_(H);continue}let yt=[...H].sort((Ct,Rt)=>Ct-Rt).join(",");if(a.has(yt)){i.duplicate++,n&&x("duplicate",m(H)),_(H);continue}a.add(yt),o.push(H)}let v=Jc(o),S=[];for(let H of v.edges.values()){let[et,at]=H;if(H.length===1)i.boundary++,S.push(H);else if(H.length>2)i.nonmanifold++;else if(et.a===at.a)i.orientation++;else continue;w(et.a,et.b)}for(let[H,et]of v.facesAtPoint)hm(et,H,v.neighbours)&&(i.vertex++,_(o[et[0]]));u.push(...g.values());let T={mesh:dm(s,o),counts:i,segments:r,segmentsTruncated:M,...n?{repairs:u,unfilled:h}:{}},R=H=>({...T,message:H});if(!o.length)return R("\u9762\u7A4D\u306E\u3042\u308B\u9762\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002");if(i.nonmanifold||i.vertex)return R("\u9762\u306E\u63A5\u7D9A\u304C\u8907\u96D1\u306A\u305F\u3081\u3001\u81EA\u52D5\u4FEE\u6B63\u3067\u304D\u307E\u305B\u3093\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u30E1\u30C3\u30B7\u30E5\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let P=Kc(v,o,s);if(!P)return R("\u9762\u306E\u5411\u304D\u3092\u305D\u308D\u3048\u3089\u308C\u307E\u305B\u3093\u3002");let L=mm(S,P.flips,s);for(let H of L||[])H.faces?x("hole",m(H.ids),H.faces.length,H.faces):n&&h.push({segments:m(H.ids),count:H.ids.length});if(!L||L.some(H=>!H.faces))return R("\u81EA\u52D5\u3067\u585E\u3052\u308B\u306E\u306F\u3001\u76F4\u5F845 mm\u4EE5\u4E0B\u30FB16\u8FBA\u4EE5\u4E0B\u306E\u5E73\u3089\u306A\u7A74\u3067\u3059\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u958B\u3044\u305F\u8FBA\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let O=L.flatMap(H=>H.faces),N=[...o.map((H,et)=>P.flips[et]?fm(H):H),...O],k=Jc(N);if([...k.edges.values()].some(H=>H.length!==2||H[0].a===H[1].a))return R("\u7A74\u3092\u5B89\u5168\u306B\u585E\u3052\u307E\u305B\u3093\u3067\u3057\u305F\u3002");let F=e?null:xm(N,s);if(F)return i.intersection++,F.forEach(_),T.segmentsTruncated=M,R("\u4EA4\u5DEE\u3059\u308B\u9762\u3092\u691C\u51FA\u3057\u307E\u3057\u305F\u3002\u5143\u306E\u30BD\u30D5\u30C8\u3067\u30E1\u30C3\u30B7\u30E5\u3092\u4FEE\u5FA9\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let{shells:z}=Kc(k,N,s);for(let H of z)if(H.volume=gm(H,N,s),Math.abs(H.volume)<=1e-9)return R("\u9589\u3058\u305F\u4F53\u7A4D\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002");for(let H of z){let et=s[N[H.faces[0]][0]],at=z.filter(ut=>ut!==H&&Math.abs(ut.volume)>Math.abs(H.volume)&&ut.box.containsBox(H.box)&&_m(ut,et,N,s));H.depth=at.length,H.parent=at.reduce((ut,yt)=>!ut||Math.abs(yt.volume)<Math.abs(ut.volume)?yt:ut,null)}let Y=0;for(let H of z){let et=H.volume<0!=(H.depth%2===1),at=[],ut=0;for(let yt of H.faces)yt>=o.length||!!P.flips[yt]!==et&&(Y++,ut++,n&&at.length<$c*6&&at.push(...m(o[yt])),i.orientation||_(o[yt]));ut&&x("orientation",at,ut)}let $=i.degenerate||i.duplicate||O.length||Y?{degenerate:i.degenerate,duplicate:i.duplicate,filledFaces:O.length,flippedFaces:Y}:null;return{...T,segmentsTruncated:M,repair:$,solidFaces:N,shells:z}}function Qc(s){let t=cn(s);if(!t.ok||t.removedDegenerate)return{ok:!1,reason:"topology",audit:t};let e=jc({points:Array.from({length:s.vertices.length/3},(i,r)=>new C(...s.vertices.slice(r*3,r*3+3))),triangles:Array.from({length:s.triangles.length/3},(i,r)=>s.triangles.slice(r*3,r*3+3))}),n=!!e.solidFaces&&!e.repair&&!Object.values(e.counts).some(i=>i!==0);return{ok:n,reason:n?null:"intersection",audit:t,checked:e}}var tl=new WeakMap;function Go(s){let t=tl.get(s.vertices);if(!t){let e=new rn;e.setAttribute("position",new Nn(s.vertices,3)),e.setIndex(s.triangles),t={geometry:e,tree:new Jn(e)},tl.set(s.vertices,t)}return t.tree}var el={neck:["\u9996",6.7,6.96,6.3929,3.8335,1.9,.55],shoulder:["\u80A9",9.1,9.7,9.0217,4.9655,2.03,.55],elbow:["\u8098",9.1,9.7,8.8717,4.2455,2.03,.25],wrist:["\u624B\u9996",6.7,7.04,6.4529,3.8335,1.86,.46],waist:["\u8170",13,13.46,12.511,8.9,1.83,1.13],hip:["\u80A1\u95A2\u7BC0",10.7,11.3,10.3809,5.7735,2.03,1.15],knee:["\u819D",10.7,11.3,10.3909,5.7735,2.03,1.2],ankle:["\u8DB3\u9996",7.9,8.26,7.5773,4.3195,1.85,.87]},nl=[["z+","\u4E0A\u3078 \uFF0BZ"],["z-","\u4E0B\u3078 \u2212Z"],["x+","\u53F3\u3078 \uFF0BX"],["x-","\u5DE6\u3078 \u2212X"],["y+","\u5965\u3078 \uFF0BY"],["y-","\u624B\u524D\u3078 \u2212Y"]],Ce=s=>"xyz".indexOf(s[0]);function Kn(s){if(!s||!Object.hasOwn(el,s.kind)||!nl.some(([Rt])=>Rt===s.axis))throw Error("\u95A2\u7BC0\u306E\u7A2E\u985E\u3068\u7403\u53D7\u3051\u306E\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");let{center:t,kind:e,axis:n,adjust:i=0,span:r=[0,0]}=s;if(!Array.isArray(t)||t.length!==3||!t.every(Rt=>Number.isFinite(Rt)&&Math.abs(Rt)<1e4))throw Error("\u95A2\u7BC0\u306E\u4E2D\u5FC3\u4F4D\u7F6E\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let[,o,a,c,l,u,h]=el[e],{diameter:f=o,wall:m=u}=s;if(!Number.isFinite(f)||f<4||f>26||!Number.isFinite(m)||m<1.2||m>5)throw Error("\u7403\u5F84\u306F4\u301C26 mm\u3001\u53D7\u3051\u306E\u8089\u539A\u306F1.2\u301C5 mm\u3067\u3059\u3002");if(!Number.isFinite(i)||Math.abs(i)>.35)throw Error("\u53D7\u3051\u53E3\u306E\u76F4\u5F84\u8ABF\u6574\u306F \xB10.35 mm \u307E\u3067\u3067\u3059\u3002");let g=f/o,x=f/2,M=f+(a-o)*Math.min(1.4,g)+i*.5,w=c*g+i;if(M<=f+.03||w>=f-.009||w<f*.88)throw Error("\u53D7\u3051\u53E3\u304C\u7403\u3092\u4FDD\u6301\u3067\u304D\u306A\u3044\u304B\u3001\u72ED\u3059\u304E\u307E\u3059\u3002\u300C\u6A19\u6E96\u306E\u304D\u3064\u3055\u300D\u306B\u623B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let _=s.stem??Math.max(2.6,l*g);if(!Number.isFinite(_)||_<2.4||_>Math.min(w-.64,f*.8))throw Error("\u6839\u5143\u5F84\u306F2.4\u301C"+Math.floor(Math.min(w-.64,f*.8)*100)/100+" mm \u3067\u3059\u3002");let v=M/2+m,S=Math.sqrt(M*M-w*w)*.5,T=M/2+S+.14,R=M/2+S+Math.max(.9,f*.24);if(s.depth!=null&&(!Number.isFinite(s.depth)||s.depth<T||s.depth>R))throw Error("\u53D7\u3051\u306E\u6DF1\u3055\u306F "+Math.ceil(T*100)/100+"\u301C"+Math.floor(R*100)/100+" mm \u3067\u3059\u3002");let P=s.depth==null?Math.max(.25,h*g):s.depth-M/2-S,L=S+P,O=M/2+L,N=s.window??["shoulder","elbow","hip","knee","ankle"].includes(e),k=s.slits??["waist","shoulder","hip"].includes(e);if(typeof N!="boolean"||typeof k!="boolean")throw Error("\u53D7\u3051\u306E\u958B\u53E3\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let F=Math.max(x+1.15,L+Math.max(1.6,_*.42)),z=N?Math.max(Math.hypot(v,L)+1,f*(e==="ankle"?1.06:.965)):F,Y=s.reach??z;if(!Number.isFinite(Y)||Y<F-5e-4||Y>F+16)throw Error("\u7403\u306E\u4E2D\u5FC3\u304B\u3089\u6839\u5143\u307E\u3067\u306F "+Math.ceil(F*100)/100+"\u301C"+Math.floor((F+16)*100)/100+" mm \u3067\u3059\u3002");let $=Math.max(N?_/2+.64:0,x*.38,k?x*.35+.55:0);if(!Array.isArray(r)||r.length!==2||!r.every(Rt=>Number.isFinite(Rt)&&Rt>=0&&Rt<=1e4&&(Rt===0||Rt>=v*2+.1)))throw Error("\u5207\u308A\u51FA\u3059\u5E45\u306F 0\uFF08\u5236\u9650\u306A\u3057\uFF09\u304B\u3001\u53D7\u3051\u306E\u5916\u5F84 "+(v*2).toFixed(1)+" mm \u3088\u308A\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let H=Ce(n),et=(H+1)%3,at=(H+2)%3,ut=n[1]==="+"?1:-1,yt=[0,0,0];yt[H]=ut;let Ct=e==="shoulder"?"z+":e==="ankle"||e==="knee"?"y+":"y-";if(Ce(Ct)===H&&(Ct="xyz"[et]+"+"),s.facing!=null&&(Ct=s.facing),!nl.some(([Rt])=>Rt===Ct)||Ce(Ct)===H)throw Error("\u5207\u308A\u6B20\u304D\u306F\u7403\u53D7\u3051\u306E\u8EF8\u306B\u76F4\u4EA4\u3059\u308B\u5411\u304D\u3092\u9078\u3073\u307E\u3059\u3002");return{center:t,kind:e,axis:n,diameter:f,seat:M,mouth:w,stem:_,wall:m,lip:P,edge:L,depth:O,base:Y,cap:$,window:N,slits:k,outer:v,facing:Ct,idx:H,a:et,b:at,n:yt,sign:ut,span:r}}function Ii(s,t,e=0){if(!Number.isFinite(e)||e<0||e>1e4)throw Error("\u8170\u3092\u4E0B\u3052\u308B\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let n=new Map([["main",new ft().makeTranslation(0,0,-e)]]),i=new Map(s.map(o=>[o.key,o]));function r(o,a=0){if(n.has(o))return n.get(o);let c=i.get(o);if(!c||a>=s.length)throw Error("\u90E8\u54C1\u306E\u89AA\u5B50\u95A2\u4FC2\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let l=r(c.joint?.parent||c.owner||"main",a+1).clone();if(c.joint&&t[o]){let u=Kn(c.joint.spec),h=u.center,f=new C(...u.n),m=new C().setComponent(Ce(u.facing),u.facing[1]==="+"?1:-1),g=[f.clone().cross(m).normalize(),m,f];l.multiply(new ft().makeTranslation(...h));for(let[x,M]of g.entries()){let w=t[o][x]??0;if(!Number.isFinite(w)||Math.abs(w)>180)throw Error("\u95A2\u7BC0\u306E\u89D2\u5EA6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");l.multiply(new ft().makeRotationAxis(M,w*Math.PI/180))}l.multiply(new ft().makeTranslation(...h.map(x=>-x)))}return n.set(o,l),l}return s.map(o=>r(o.key))}var il=["shirt","flankR","flankL","pack","hat"];function jn(s,t){let e={};for(let[n,i]of Object.entries(s)){if(!t.some(r=>r.key===n&&r.joint)||!Array.isArray(i)||i.length!==3||i.some(r=>!Number.isFinite(r)||Math.abs(r)>90))throw Error("\u52D5\u304B\u3059\u95A2\u7BC0\u3068\u89D2\u5EA6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");i.some(r=>r!==0)&&(e[n]=i.slice())}return e}function Re(s,t,e,n,i,r=32){let o=new C(Math.abs(e.x)<.8?1:0,Math.abs(e.x)<.8?0:1,0).cross(e).normalize(),a=new C().crossVectors(e,o),c=t.clone().addScaledVector(e,n);for(let l=0;l<r;l++){let u=2*Math.PI*l/r;s.push(c.clone().addScaledVector(o,i*Math.cos(u)).addScaledVector(a,i*Math.sin(u)).toArray())}}function ym(s,t,e){let n=Kn(s.joint.spec),i=[],r=new C(...n.center).applyMatrix4(t),o=new C(...n.n),a=o.clone().transformDirection(e),c=o.transformDirection(t);return Re(i,r,a,-n.base-.36,n.outer*.83),Re(i,r,a,-n.base*.62,n.outer*.92),Re(i,r,c,-n.edge-.05,n.outer-.17),Re(i,r,c,-n.edge+.35,n.outer+.05),Re(i,r,c,Math.max(n.cap+.33,n.diameter*.26),n.outer+.05),Re(i,r,c,n.outer-.23,n.outer*.88),i}function vm(s,t){let e=new C(...s.origin).applyMatrix4(t),n=new C(...s.normal).transformDirection(t),i=[],{pin:r,depth:o,gap:a}=s.fit,c=r/2+a+.18;return Re(i,e,n,-.35,c),Re(i,e,n,o+a+.1,c),i}function Mm(s){let t=cn(s,{includeComponents:!0});return!t.complete||!t.ok||t.removedDegenerate||t.components?.length!==1?null:{...s,volume:t.volume}}async function rl(s,t,e=()=>{}){if(!s.some(c=>c.joint)||!s.some(c=>c.key==="main"))throw Error("\u7403\u4F53\u95A2\u7BC0\u306E\u3042\u308B\u4F5C\u54C1\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");let n=Ii(s,jn(t.angles,s),t.lower||0),{Manifold:i,Mesh:r}=await oc(),o=[],a=c=>(o.push(c),c);try{let c=[],l=[],u=new Map(s.map((w,_)=>[w.key,_]));for(let[w,_]of s.entries()){let v=n[w];e("\u90E8\u54C1\u3092\u914D\u7F6E\u3000"+(w+1)+" / "+s.length);let S=Float32Array.from(_.vertices);if((_.pin||_.inlay)&&_.normal&&_.origin){let P=new C(..._.normal),L=new C(..._.origin),O=new C;for(let N=0;N<S.length;N+=3){let k=O.fromArray(S,N).sub(L).dot(P)+(_.inlay||0);if(Math.abs(k)<.002)for(let F=0;F<3;F++)S[N+F]-=_.normal[F]*.04}}let T=new r({numProp:3,vertProperties:S,triVerts:Uint32Array.from(_.triangles)});T.merge();let R;try{R=a(new i(T))}catch{throw Error(_.name+"\u306E\u9762\u3092\u9589\u3058\u3089\u308C\u307E\u305B\u3093\u3002\u52A0\u5DE5\u3084\u7D30\u304B\u3055\u3092\u8ABF\u6574\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}if(R.status()!=="NoError"||!(R.volume()>0))throw Error(_.name+"\u306E\u5F62\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(c.push(a(R.transform(v.elements))),_.joint)l.push(a(i.hull(ym(_,v,n[u.get(_.joint.parent)]))));else if(_.pin&&_.fit&&_.origin)l.push(a(i.hull(vm(_,v))));else if(_.inlay&&_.origin){let P=[],L=new C(..._.normal).transformDirection(v),O=new C(..._.origin).applyMatrix4(v);for(let N of[-_.inlay-.4,-_.inlay+.4])Re(P,O,L,N,Math.min(1,_.inlay/4));l.push(a(i.hull(P)))}}e("\u95A2\u7BC0\u306E\u3059\u304D\u9593\u3092\u57CB\u3081\u3001\u5185\u90E8\u306E\u91CD\u306A\u308A\u3092\u53D6\u308A\u9664\u3044\u3066\u3044\u307E\u3059\u2026");let h=a(i.union([...c,...l]));if(h.status()!=="NoError"||!h.numTri())throw Error("\u90E8\u54C1\u3092\u4E00\u4F53\u5316\u3067\u304D\u307E\u305B\u3093\u3002\u89D2\u5EA6\u3092\u5C11\u3057\u5909\u3048\u3066\u304F\u3060\u3055\u3044\u3002");let m=h.decompose().map(a).filter(w=>w.volume()>1e-7);if(m.length!==1)throw Error("\u96E2\u308C\u305F\u90E8\u5206\u304C\u6B8B\u3063\u3066\u3044\u307E\u3059\uFF08"+m.length+"\u500B\uFF09\u3002\u53D6\u308A\u4ED8\u3051\u90E8\u54C1\u3084\u53F0\u5EA7\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");e("\u63A5\u5730\u4F4D\u7F6E\u3068STL\u306E\u9589\u3058\u305F\u9762\u3092\u691C\u67FB\u3057\u3066\u3044\u307E\u3059\u2026");let g=m[0],x=g.boundingBox().min[2],M=a(g.translate(0,0,-x));for(let w of[0,.002,.008,.025]){let _=w?a(M.simplify(w)):M;if(_.status()!=="NoError")continue;let v=_.getMesh(),S=Mm({vertices:Array.from(v.vertProperties),triangles:Array.from(v.triVerts)});if(S&&Math.abs(S.volume/g.volume()-1)<.005&&Qc(S).ok)return S}throw Error("STL\u306E\u9762\u304C\u6B63\u3057\u304F\u3064\u306A\u304C\u3089\u306A\u3044\u305F\u3081\u4FDD\u5B58\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002\u5C11\u3057\u95A2\u7BC0\u3092\u623B\u3057\u3066\u8A66\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}finally{for(let c of o.reverse())c.delete()}}function sl(s){let t=s.reduce((h,f)=>h+f.triangles.length/3,0),e=new DataView(new ArrayBuffer(84+t*50));e.setUint32(80,t,!0);let n=new C,i=new C,r=new C,o=new C,a=new C,c=84;function l(h){e.setFloat32(c,h.x,!0),e.setFloat32(c+4,h.y,!0),e.setFloat32(c+8,h.z,!0),c+=12}function u(h,f,m){let g=m*3;return h.set(Math.fround(f[g])+0,Math.fround(f[g+1])+0,Math.fround(f[g+2])+0)}for(let{vertices:h,triangles:f}of s)for(let m=0;m<f.length;m+=3)u(n,h,f[m]),u(i,h,f[m+1]),u(r,h,f[m+2]),o.subVectors(r,i).cross(a.subVectors(n,i)).normalize().normalize(),l(o),l(n),l(i),l(r),c+=2;return e}var Sm=180/Math.PI,bm=s=>Math.max(-1,Math.min(1,s)),ol=s=>Math.atan2(Math.sin(s),Math.cos(s));function wm(s){let[t,e,n]=s.map(m=>Kn(m.joint.spec));if(![t,e,n].every(m=>m.axis==="z-"&&Ce(m.facing)===Ce(t.facing)))return;let i=Ce(t.facing),r=(m,g)=>{let x=g.center[i]-m.center[i],M=m.center[2]-g.center[2];return{d:Math.hypot(x,M),t:Math.atan2(x,M),w:M,u:x}},o=r(t,e),a=r(e,n),c=r(t,n);if(o.w<=.1||a.w<=.1)return;let l=[t,e,n].map(m=>m.facing[1]==="+"?1:-1),u=Math.abs(a.t-o.t)>1e-4?Math.sign(a.t-o.t):l[1],h=s.map(m=>m.key);function f(m){if(m===0)return[0,0,0];let g=c.w-m,x=Math.hypot(g,c.u);if(g<=0||x<Math.abs(o.d-a.d)||x>o.d+a.d+1e-7)return;let M=u*Math.acos(bm((x*x-o.d*o.d-a.d*a.d)/(2*o.d*a.d))),w=Math.atan2(c.u,g)-Math.atan2(a.d*Math.sin(M),o.d+a.d*Math.cos(M)),_=ol(w-o.t),v=ol(M-a.t+o.t),S=[_,v,-_-v].map((T,R)=>Sm*T*l[R]);return S.every(T=>Number.isFinite(T)&&Math.abs(T)<=90)?S:null}return{keys:h,height:c.w,root:new C(...t.center),angles:f}}function al(s){let t=new Map(s.map(g=>[g.key,g])),e=[];if(s.some(g=>g.base))return null;for(let g of s){if(g.joint?.spec.kind!=="ankle")continue;let x=t.get(g.joint.parent),M=t.get(x?.joint?.parent);if(!x?.joint||!M?.joint||M.joint.parent!=="main")return null;let w=M.joint.spec.kind+"-"+x.joint.spec.kind;if(!["hip-knee","shoulder-elbow"].includes(w))return null;let _=wm([M,x,g]);if(!_)return null;e.push(_)}if(!e.length)return null;let n=new Set(e.flatMap(g=>g.keys));if(n.size!==e.length*3)return null;let r=e.some(g=>t.get(g.keys[0]).joint.spec.kind==="shoulder")?["hip","knee","shoulder","elbow"]:["hip","knee"];if(s.some(g=>r.includes(g.joint?.spec.kind)&&!n.has(g.key)))return null;let o=e.map(g=>t.get(g.keys[2]).box?.min.z),a=Math.min(...o),c=t.get("main")?.box?.min.z;if(Number.isFinite(a)&&o.some(g=>g>a+1e-4))return null;let l=e.reduce((g,x)=>g.add(x.root),new C).multiplyScalar(1/e.length),u=0,h=Math.min(...e.map(g=>g.height));Number.isFinite(c-a)&&(h=Math.min(h,Math.max(0,c-a)));for(let g=0;g<28;g++){let x=(u+h)/2;e.every(M=>M.angles(x))?u=x:h=x}let f=Math.floor(u*10)/10;if(f<=0)return null;function m(g,x){if(!Number.isFinite(x)||x<0||x>f+1e-8)throw Error("\u8DB3\u88CF\u3092\u56FA\u5B9A\u3067\u304D\u308B\u9AD8\u3055\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let M={...g};for(let w of e){let _=w.angles(x);if(!_)throw Error("\u8DB3\u88CF\u306E\u4F4D\u7F6E\u3092\u4FDD\u3066\u307E\u305B\u3093\u3002\u4E0B\u3052\u308B\u91CF\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");for(let v=0;v<3;v++)M[w.keys[v]]=[_[v],0,0]}return{angles:M,lower:x,lock:!0}}return{keys:n,center:l,count:e.length,max:f,solve:m}}var Ho=new WeakMap;function cl(s){if(!Ho.has(s)){let t=Go({vertices:Array.from(s.vertices),triangles:Array.from(s.triangles)});t.geometry.boundsTree=t,Ho.set(s,t)}return Ho.get(s)}var ll=new WeakMap,ul=new WeakMap;function Tm(s,t,e,n,i){let r=ll.get(s);if(i&&r?.has(t))return r.get(t);let o=e.clone().invert().multiply(n),a=ul.get(s),c=a?.get(t);if(c&&o.elements.every((u,h)=>Math.abs(u-c.position[h])<1e-10))return c.hit;let l=cl(s).intersectsGeometry(cl(t).geometry,o);return a||(a=new WeakMap,ul.set(s,a)),a.set(t,{position:o.elements,hit:l}),i&&(r||(r=new WeakMap,ll.set(s,r)),r.set(t,l)),l}var hl=s=>s.joint?s.key:s.owner||"main",fl=s=>s.pin&&il.includes(s.key);function dl(s,t,e=!1,n){let i=[],r=[],o=s.map((a,c)=>new dt().copy(a.box).applyMatrix4(t[c]));for(let a=0;a<s.length;a++)for(let c=a+1;c<s.length;c++){let l=s[a],u=s[c];if(hl(l)===hl(u)||!o[a].intersectsBox(o[c]))continue;let h=t[a],f=t[c],m=h.equals(f),g=!m&&(fl(l)?l:fl(u)?u:null);if(!(e&&!g)&&Tm(l,u,h,f,m))if(n?.(a,c),g){let x=g===l?u:l;i.push({panel:g.key,mover:x.key,label:g.name+" \xD7 "+x.name})}else r.push(l.name+" \xD7 "+u.name)}return{wear:i,other:r}}function Am(s,t){let e=new Map;return dl(s,Ii(s,t.angles,t.lower),!1,(n,i)=>e.set(n+","+i,s[n].name+" \xD7 "+s[i].name)),e}var $r=[0,0,0];function*pl(s,t,e,n,i=r=>Am(s,r)){let r=jn(t.angles,s),o=jn(e.angles,s),a=[...new Set([...Object.keys(r),...Object.keys(o)])];function c(M){let w={},_=(t.lower||0)*(1-M)+(e.lower||0)*M;for(let v of a)w[v]=(r[v]||$r).map((S,T)=>S+((o[v]||$r)[T]-S)*M);return t.lock&&e.lock?n.solve(w,_):{angles:w,lower:_,lock:!1}}let l=(M,w)=>Math.max(Math.abs((M.lower||0)-(w.lower||0)),...a.flatMap(_=>(M.angles[_]||$r).map((v,S)=>Math.abs((w.angles[_]||$r)[S]-v)))),u=l(t,e);if(u<1e-8)return{pose:e};let h=i(t),f=M=>{let w=i(M);for(let[_,v]of w)if(!h.has(_))return v;for(let _ of h.keys())w.has(_)||h.delete(_)},m=Math.ceil(u),g=0,x=t;for(let M=1;M<=m;M++){let w=M/m;for(;g<w-1e-12;){let _=w,v=_===1?e:c(_);for(;l(x,v)>1.00001&&_-g>1e-10;)_=(g+_)/2,v=c(_);let S=f(v);if(S){for(;l(x,v)>.09999&&_-g>1e-10;){let T=(g+_)/2,R=c(T),P=f(R);P?(_=T,v=R,S=P):(g=T,x=R),yield{progress:g}}return{pose:x,hit:S}}g=_,x=v,yield{progress:g}}}return{pose:e}}var Zr,ml,Wo;self.onmessage=async({data:s})=>{let{id:t,kind:e}=s;Wo=t;try{if(e==="start"){Zr=s.parts;for(let n of Zr)n.box=new dt().setFromArray(n.vertices);ml=al(Zr)}else if(e==="print"){let n=await rl(s.parts,s.pose,r=>postMessage({stage:r})),i=sl([n]).buffer;postMessage({output:i},[i])}else if(e==="stop"){let n=performance.now();for(let i=pl(Zr,s.from,s.to,ml);Wo===t;){let r=i.next();if(r.done){postMessage({id:t,result:r.value});return}performance.now()-n>=45&&(postMessage({id:t,progress:Math.round(r.value.progress*100)}),await new Promise(o=>setTimeout(o,0)),n=performance.now())}}}catch(n){Wo===t&&postMessage({id:t,error:n.message||"\u59FF\u52E2\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002"})}};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
