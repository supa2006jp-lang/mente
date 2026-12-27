var Hd=Object.create;var hc=Object.defineProperty;var Gd=Object.getOwnPropertyDescriptor;var Xd=Object.getOwnPropertyNames;var Wd=Object.getPrototypeOf,Yd=Object.prototype.hasOwnProperty;var qd=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}};var Zd=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Xd(t))!Yd.call(e,s)&&s!==n&&hc(e,s,{get:()=>t[s],enumerable:!(i=Gd(t,s))||i.enumerable});return e};var Bo=(e,t,n)=>(n=e!=null?Hd(Wd(e)):{},Zd(t||!e||!e.__esModule?hc(n,"default",{value:e,enumerable:!0}):n,e));var Ns=qd((z1,Ls)=>{(function(){"use strict";var e={};e.version="6.4.2.2",e.use_lines=!0,e.use_xyz=!1;var t=!1;typeof Ls<"u"&&Ls.exports?(Ls.exports=e,t=!0):(typeof define=="function"&&define.amd&&define(e),typeof document<"u"?window.ClipperLib=e:self.ClipperLib=e);var n;if(t){var i="chrome";n="Netscape"}else{var i=navigator.userAgent.toString().toLowerCase();n=navigator.appName}var s={};i.indexOf("chrome")!=-1&&i.indexOf("chromium")==-1?s.chrome=1:s.chrome=0,i.indexOf("chromium")!=-1?s.chromium=1:s.chromium=0,i.indexOf("safari")!=-1&&i.indexOf("chrome")==-1&&i.indexOf("chromium")==-1?s.safari=1:s.safari=0,i.indexOf("firefox")!=-1?s.firefox=1:s.firefox=0,i.indexOf("firefox/17")!=-1?s.firefox17=1:s.firefox17=0,i.indexOf("firefox/15")!=-1?s.firefox15=1:s.firefox15=0,i.indexOf("firefox/3")!=-1?s.firefox3=1:s.firefox3=0,i.indexOf("opera")!=-1?s.opera=1:s.opera=0,i.indexOf("msie 10")!=-1?s.msie10=1:s.msie10=0,i.indexOf("msie 9")!=-1?s.msie9=1:s.msie9=0,i.indexOf("msie 8")!=-1?s.msie8=1:s.msie8=0,i.indexOf("msie 7")!=-1?s.msie7=1:s.msie7=0,i.indexOf("msie ")!=-1?s.msie=1:s.msie=0,e.biginteger_used=null;var o,l=0xdeadbeefcafe,u=(l&16777215)==15715070;function c(r,a,d){e.biginteger_used=1,r!=null&&(typeof r=="number"&&typeof a>"u"?this.fromInt(r):typeof r=="number"?this.fromNumber(r,a,d):a==null&&typeof r!="string"?this.fromString(r,256):this.fromString(r,a))}function f(){return new c(null,void 0,void 0)}function h(r,a,d,v,M,R){for(;--R>=0;){var O=a*this[r++]+d[v]+M;M=Math.floor(O/67108864),d[v++]=O&67108863}return M}function g(r,a,d,v,M,R){for(var O=a&32767,U=a>>15;--R>=0;){var k=this[r]&32767,V=this[r++]>>15,W=U*k+V*O;k=O*k+((W&32767)<<15)+d[v]+(M&1073741823),M=(k>>>30)+(W>>>15)+U*V+(M>>>30),d[v++]=k&1073741823}return M}function y(r,a,d,v,M,R){for(var O=a&16383,U=a>>14;--R>=0;){var k=this[r]&16383,V=this[r++]>>14,W=U*k+V*O;k=O*k+((W&16383)<<14)+d[v]+M,M=(k>>28)+(W>>14)+U*V,d[v++]=k&268435455}return M}u&&n=="Microsoft Internet Explorer"?(c.prototype.am=g,o=30):u&&n!="Netscape"?(c.prototype.am=h,o=26):(c.prototype.am=y,o=28),c.prototype.DB=o,c.prototype.DM=(1<<o)-1,c.prototype.DV=1<<o;var _=52;c.prototype.FV=Math.pow(2,_),c.prototype.F1=_-o,c.prototype.F2=2*o-_;var S="0123456789abcdefghijklmnopqrstuvwxyz",w=new Array,E,C;for(E=48,C=0;C<=9;++C)w[E++]=C;for(E=97,C=10;C<36;++C)w[E++]=C;for(E=65,C=10;C<36;++C)w[E++]=C;function A(r){return S.charAt(r)}function x(r,a){var d=w[r.charCodeAt(a)];return d??-1}function m(r){for(var a=this.t-1;a>=0;--a)r[a]=this[a];r.t=this.t,r.s=this.s}function b(r){this.t=1,this.s=r<0?-1:0,r>0?this[0]=r:r<-1?this[0]=r+this.DV:this.t=0}function p(r){var a=f();return a.fromInt(r),a}function F(r,a){var d;if(a==16)d=4;else if(a==8)d=3;else if(a==256)d=8;else if(a==2)d=1;else if(a==32)d=5;else if(a==4)d=2;else{this.fromRadix(r,a);return}this.t=0,this.s=0;for(var v=r.length,M=!1,R=0;--v>=0;){var O=d==8?r[v]&255:x(r,v);if(O<0){r.charAt(v)=="-"&&(M=!0);continue}M=!1,R==0?this[this.t++]=O:R+d>this.DB?(this[this.t-1]|=(O&(1<<this.DB-R)-1)<<R,this[this.t++]=O>>this.DB-R):this[this.t-1]|=O<<R,R+=d,R>=this.DB&&(R-=this.DB)}d==8&&(r[0]&128)!=0&&(this.s=-1,R>0&&(this[this.t-1]|=(1<<this.DB-R)-1<<R)),this.clamp(),M&&c.ZERO.subTo(this,this)}function I(){for(var r=this.s&this.DM;this.t>0&&this[this.t-1]==r;)--this.t}function T(r){if(this.s<0)return"-"+this.negate().toString(r);var a;if(r==16)a=4;else if(r==8)a=3;else if(r==2)a=1;else if(r==32)a=5;else if(r==4)a=2;else return this.toRadix(r);var d=(1<<a)-1,v,M=!1,R="",O=this.t,U=this.DB-O*this.DB%a;if(O-- >0)for(U<this.DB&&(v=this[O]>>U)>0&&(M=!0,R=A(v));O>=0;)U<a?(v=(this[O]&(1<<U)-1)<<a-U,v|=this[--O]>>(U+=this.DB-a)):(v=this[O]>>(U-=a)&d,U<=0&&(U+=this.DB,--O)),v>0&&(M=!0),M&&(R+=A(v));return M?R:"0"}function P(){var r=f();return c.ZERO.subTo(this,r),r}function N(){return this.s<0?this.negate():this}function L(r){var a=this.s-r.s;if(a!=0)return a;var d=this.t;if(a=d-r.t,a!=0)return this.s<0?-a:a;for(;--d>=0;)if((a=this[d]-r[d])!=0)return a;return 0}function D(r){var a=1,d;return(d=r>>>16)!=0&&(r=d,a+=16),(d=r>>8)!=0&&(r=d,a+=8),(d=r>>4)!=0&&(r=d,a+=4),(d=r>>2)!=0&&(r=d,a+=2),(d=r>>1)!=0&&(r=d,a+=1),a}function z(){return this.t<=0?0:this.DB*(this.t-1)+D(this[this.t-1]^this.s&this.DM)}function H(r,a){var d;for(d=this.t-1;d>=0;--d)a[d+r]=this[d];for(d=r-1;d>=0;--d)a[d]=0;a.t=this.t+r,a.s=this.s}function X(r,a){for(var d=r;d<this.t;++d)a[d-r]=this[d];a.t=Math.max(this.t-r,0),a.s=this.s}function Y(r,a){var d=r%this.DB,v=this.DB-d,M=(1<<v)-1,R=Math.floor(r/this.DB),O=this.s<<d&this.DM,U;for(U=this.t-1;U>=0;--U)a[U+R+1]=this[U]>>v|O,O=(this[U]&M)<<d;for(U=R-1;U>=0;--U)a[U]=0;a[R]=O,a.t=this.t+R+1,a.s=this.s,a.clamp()}function q(r,a){a.s=this.s;var d=Math.floor(r/this.DB);if(d>=this.t){a.t=0;return}var v=r%this.DB,M=this.DB-v,R=(1<<v)-1;a[0]=this[d]>>v;for(var O=d+1;O<this.t;++O)a[O-d-1]|=(this[O]&R)<<M,a[O-d]=this[O]>>v;v>0&&(a[this.t-d-1]|=(this.s&R)<<M),a.t=this.t-d,a.clamp()}function J(r,a){for(var d=0,v=0,M=Math.min(r.t,this.t);d<M;)v+=this[d]-r[d],a[d++]=v&this.DM,v>>=this.DB;if(r.t<this.t){for(v-=r.s;d<this.t;)v+=this[d],a[d++]=v&this.DM,v>>=this.DB;v+=this.s}else{for(v+=this.s;d<r.t;)v-=r[d],a[d++]=v&this.DM,v>>=this.DB;v-=r.s}a.s=v<0?-1:0,v<-1?a[d++]=this.DV+v:v>0&&(a[d++]=v),a.t=d,a.clamp()}function lt(r,a){var d=this.abs(),v=r.abs(),M=d.t;for(a.t=M+v.t;--M>=0;)a[M]=0;for(M=0;M<v.t;++M)a[M+d.t]=d.am(0,v[M],a,M,0,d.t);a.s=0,a.clamp(),this.s!=r.s&&c.ZERO.subTo(a,a)}function j(r){for(var a=this.abs(),d=r.t=2*a.t;--d>=0;)r[d]=0;for(d=0;d<a.t-1;++d){var v=a.am(d,a[d],r,2*d,0,1);(r[d+a.t]+=a.am(d+1,2*a[d],r,2*d+1,v,a.t-d-1))>=a.DV&&(r[d+a.t]-=a.DV,r[d+a.t+1]=1)}r.t>0&&(r[r.t-1]+=a.am(d,a[d],r,2*d,0,1)),r.s=0,r.clamp()}function tt(r,a,d){var v=r.abs();if(!(v.t<=0)){var M=this.abs();if(M.t<v.t){a?.fromInt(0),d!=null&&this.copyTo(d);return}d==null&&(d=f());var R=f(),O=this.s,U=r.s,k=this.DB-D(v[v.t-1]);k>0?(v.lShiftTo(k,R),M.lShiftTo(k,d)):(v.copyTo(R),M.copyTo(d));var V=R.t,W=R[V-1];if(W!=0){var G=W*(1<<this.F1)+(V>1?R[V-2]>>this.F2:0),Z=this.FV/G,it=(1<<this.F1)/G,pt=1<<this.F2,mt=d.t,Dt=mt-V,de=a??f();for(R.dlShiftTo(Dt,de),d.compareTo(de)>=0&&(d[d.t++]=1,d.subTo(de,d)),c.ONE.dlShiftTo(V,de),de.subTo(R,R);R.t<V;)R[R.t++]=0;for(;--Dt>=0;){var Ve=d[--mt]==W?this.DM:Math.floor(d[mt]*Z+(d[mt-1]+pt)*it);if((d[mt]+=R.am(0,Ve,d,Dt,0,V))<Ve)for(R.dlShiftTo(Dt,de),d.subTo(de,d);d[mt]<--Ve;)d.subTo(de,d)}a!=null&&(d.drShiftTo(V,a),O!=U&&c.ZERO.subTo(a,a)),d.t=V,d.clamp(),k>0&&d.rShiftTo(k,d),O<0&&c.ZERO.subTo(d,d)}}}function rt(r){var a=f();return this.abs().divRemTo(r,null,a),this.s<0&&a.compareTo(c.ZERO)>0&&r.subTo(a,a),a}function Q(r){this.m=r}function et(r){return r.s<0||r.compareTo(this.m)>=0?r.mod(this.m):r}function wt(r){return r}function ht(r){r.divRemTo(this.m,null,r)}function ct(r,a,d){r.multiplyTo(a,d),this.reduce(d)}function nt(r,a){r.squareTo(a),this.reduce(a)}Q.prototype.convert=et,Q.prototype.revert=wt,Q.prototype.reduce=ht,Q.prototype.mulTo=ct,Q.prototype.sqrTo=nt;function ot(){if(this.t<1)return 0;var r=this[0];if((r&1)==0)return 0;var a=r&3;return a=a*(2-(r&15)*a)&15,a=a*(2-(r&255)*a)&255,a=a*(2-((r&65535)*a&65535))&65535,a=a*(2-r*a%this.DV)%this.DV,a>0?this.DV-a:-a}function st(r){this.m=r,this.mp=r.invDigit(),this.mpl=this.mp&32767,this.mph=this.mp>>15,this.um=(1<<r.DB-15)-1,this.mt2=2*r.t}function $t(r){var a=f();return r.abs().dlShiftTo(this.m.t,a),a.divRemTo(this.m,null,a),r.s<0&&a.compareTo(c.ZERO)>0&&this.m.subTo(a,a),a}function Et(r){var a=f();return r.copyTo(a),this.reduce(a),a}function xt(r){for(;r.t<=this.mt2;)r[r.t++]=0;for(var a=0;a<this.m.t;++a){var d=r[a]&32767,v=d*this.mpl+((d*this.mph+(r[a]>>15)*this.mpl&this.um)<<15)&r.DM;for(d=a+this.m.t,r[d]+=this.m.am(0,v,r,a,0,this.m.t);r[d]>=r.DV;)r[d]-=r.DV,r[++d]++}r.clamp(),r.drShiftTo(this.m.t,r),r.compareTo(this.m)>=0&&r.subTo(this.m,r)}function _t(r,a){r.squareTo(a),this.reduce(a)}function vt(r,a,d){r.multiplyTo(a,d),this.reduce(d)}st.prototype.convert=$t,st.prototype.revert=Et,st.prototype.reduce=xt,st.prototype.mulTo=vt,st.prototype.sqrTo=_t;function St(){return(this.t>0?this[0]&1:this.s)==0}function Ze(r,a){if(r>4294967295||r<1)return c.ONE;var d=f(),v=f(),M=a.convert(this),R=D(r)-1;for(M.copyTo(d);--R>=0;)if(a.sqrTo(d,v),(r&1<<R)>0)a.mulTo(v,M,d);else{var O=d;d=v,v=O}return a.revert(d)}function Rt(r,a){var d;return r<256||a.isEven()?d=new Q(a):d=new st(a),this.exp(r,d)}c.prototype.copyTo=m,c.prototype.fromInt=b,c.prototype.fromString=F,c.prototype.clamp=I,c.prototype.dlShiftTo=H,c.prototype.drShiftTo=X,c.prototype.lShiftTo=Y,c.prototype.rShiftTo=q,c.prototype.subTo=J,c.prototype.multiplyTo=lt,c.prototype.squareTo=j,c.prototype.divRemTo=tt,c.prototype.invDigit=ot,c.prototype.isEven=St,c.prototype.exp=Ze,c.prototype.toString=T,c.prototype.negate=P,c.prototype.abs=N,c.prototype.compareTo=L,c.prototype.bitLength=z,c.prototype.mod=rt,c.prototype.modPowInt=Rt,c.ZERO=p(0),c.ONE=p(1);function It(){var r=f();return this.copyTo(r),r}function Ut(){if(this.s<0){if(this.t==1)return this[0]-this.DV;if(this.t==0)return-1}else{if(this.t==1)return this[0];if(this.t==0)return 0}return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function kt(){return this.t==0?this.s:this[0]<<24>>24}function zt(){return this.t==0?this.s:this[0]<<16>>16}function Rn(r){return Math.floor(Math.LN2*this.DB/Math.log(r))}function Vt(){return this.s<0?-1:this.t<=0||this.t==1&&this[0]<=0?0:1}function Ht(r){if(r==null&&(r=10),this.signum()==0||r<2||r>36)return"0";var a=this.chunkSize(r),d=Math.pow(r,a),v=p(d),M=f(),R=f(),O="";for(this.divRemTo(v,M,R);M.signum()>0;)O=(d+R.intValue()).toString(r).substr(1)+O,M.divRemTo(v,M,R);return R.intValue().toString(r)+O}function Gt(r,a){this.fromInt(0),a==null&&(a=10);for(var d=this.chunkSize(a),v=Math.pow(a,d),M=!1,R=0,O=0,U=0;U<r.length;++U){var k=x(r,U);if(k<0){r.charAt(U)=="-"&&this.signum()==0&&(M=!0);continue}O=a*O+k,++R>=d&&(this.dMultiply(v),this.dAddOffset(O,0),R=0,O=0)}R>0&&(this.dMultiply(Math.pow(a,R)),this.dAddOffset(O,0)),M&&c.ZERO.subTo(this,this)}function Xt(r,a,d){if(typeof a=="number")if(r<2)this.fromInt(1);else for(this.fromNumber(r,d),this.testBit(r-1)||this.bitwiseTo(c.ONE.shiftLeft(r-1),Fo,this),this.isEven()&&this.dAddOffset(1,0);!this.isProbablePrime(a);)this.dAddOffset(2,0),this.bitLength()>r&&this.subTo(c.ONE.shiftLeft(r-1),this);else{var v=new Array,M=r&7;v.length=(r>>3)+1,a.nextBytes(v),M>0?v[0]&=(1<<M)-1:v[0]=0,this.fromString(v,256)}}function Wt(){var r=this.t,a=new Array;a[0]=this.s;var d=this.DB-r*this.DB%8,v,M=0;if(r-- >0)for(d<this.DB&&(v=this[r]>>d)!=(this.s&this.DM)>>d&&(a[M++]=v|this.s<<this.DB-d);r>=0;)d<8?(v=(this[r]&(1<<d)-1)<<8-d,v|=this[--r]>>(d+=this.DB-8)):(v=this[r]>>(d-=8)&255,d<=0&&(d+=this.DB,--r)),(v&128)!=0&&(v|=-256),M==0&&(this.s&128)!=(v&128)&&++M,(M>0||v!=this.s)&&(a[M++]=v);return a}function Do(r){return this.compareTo(r)==0}function Oo(r){return this.compareTo(r)<0?this:r}function Ur(r){return this.compareTo(r)>0?this:r}function Wf(r,a,d){var v,M,R=Math.min(r.t,this.t);for(v=0;v<R;++v)d[v]=a(this[v],r[v]);if(r.t<this.t){for(M=r.s&this.DM,v=R;v<this.t;++v)d[v]=a(this[v],M);d.t=this.t}else{for(M=this.s&this.DM,v=R;v<r.t;++v)d[v]=a(M,r[v]);d.t=r.t}d.s=a(this.s,r.s),d.clamp()}function Yf(r,a){return r&a}function qf(r){var a=f();return this.bitwiseTo(r,Yf,a),a}function Fo(r,a){return r|a}function Zf(r){var a=f();return this.bitwiseTo(r,Fo,a),a}function ac(r,a){return r^a}function Jf(r){var a=f();return this.bitwiseTo(r,ac,a),a}function lc(r,a){return r&~a}function $f(r){var a=f();return this.bitwiseTo(r,lc,a),a}function Kf(){for(var r=f(),a=0;a<this.t;++a)r[a]=this.DM&~this[a];return r.t=this.t,r.s=~this.s,r}function jf(r){var a=f();return r<0?this.rShiftTo(-r,a):this.lShiftTo(r,a),a}function Qf(r){var a=f();return r<0?this.lShiftTo(-r,a):this.rShiftTo(r,a),a}function td(r){if(r==0)return-1;var a=0;return(r&65535)==0&&(r>>=16,a+=16),(r&255)==0&&(r>>=8,a+=8),(r&15)==0&&(r>>=4,a+=4),(r&3)==0&&(r>>=2,a+=2),(r&1)==0&&++a,a}function ed(){for(var r=0;r<this.t;++r)if(this[r]!=0)return r*this.DB+td(this[r]);return this.s<0?this.t*this.DB:-1}function nd(r){for(var a=0;r!=0;)r&=r-1,++a;return a}function id(){for(var r=0,a=this.s&this.DM,d=0;d<this.t;++d)r+=nd(this[d]^a);return r}function rd(r){var a=Math.floor(r/this.DB);return a>=this.t?this.s!=0:(this[a]&1<<r%this.DB)!=0}function sd(r,a){var d=c.ONE.shiftLeft(r);return this.bitwiseTo(d,a,d),d}function od(r){return this.changeBit(r,Fo)}function ad(r){return this.changeBit(r,lc)}function ld(r){return this.changeBit(r,ac)}function cd(r,a){for(var d=0,v=0,M=Math.min(r.t,this.t);d<M;)v+=this[d]+r[d],a[d++]=v&this.DM,v>>=this.DB;if(r.t<this.t){for(v+=r.s;d<this.t;)v+=this[d],a[d++]=v&this.DM,v>>=this.DB;v+=this.s}else{for(v+=this.s;d<r.t;)v+=r[d],a[d++]=v&this.DM,v>>=this.DB;v+=r.s}a.s=v<0?-1:0,v>0?a[d++]=v:v<-1&&(a[d++]=this.DV+v),a.t=d,a.clamp()}function ud(r){var a=f();return this.addTo(r,a),a}function hd(r){var a=f();return this.subTo(r,a),a}function fd(r){var a=f();return this.multiplyTo(r,a),a}function dd(){var r=f();return this.squareTo(r),r}function pd(r){var a=f();return this.divRemTo(r,a,null),a}function md(r){var a=f();return this.divRemTo(r,null,a),a}function gd(r){var a=f(),d=f();return this.divRemTo(r,a,d),new Array(a,d)}function yd(r){this[this.t]=this.am(0,r-1,this,0,0,this.t),++this.t,this.clamp()}function xd(r,a){if(r!=0){for(;this.t<=a;)this[this.t++]=0;for(this[a]+=r;this[a]>=this.DV;)this[a]-=this.DV,++a>=this.t&&(this[this.t++]=0),++this[a]}}function Zi(){}function cc(r){return r}function _d(r,a,d){r.multiplyTo(a,d)}function vd(r,a){r.squareTo(a)}Zi.prototype.convert=cc,Zi.prototype.revert=cc,Zi.prototype.mulTo=_d,Zi.prototype.sqrTo=vd;function Sd(r){return this.exp(r,new Zi)}function Md(r,a,d){var v=Math.min(this.t+r.t,a);for(d.s=0,d.t=v;v>0;)d[--v]=0;var M;for(M=d.t-this.t;v<M;++v)d[v+this.t]=this.am(0,r[v],d,v,0,this.t);for(M=Math.min(r.t,a);v<M;++v)this.am(0,r[v],d,v,0,a-v);d.clamp()}function bd(r,a,d){--a;var v=d.t=this.t+r.t-a;for(d.s=0;--v>=0;)d[v]=0;for(v=Math.max(a-this.t,0);v<r.t;++v)d[this.t+v-a]=this.am(a-v,r[v],d,0,0,this.t+v-a);d.clamp(),d.drShiftTo(1,d)}function jn(r){this.r2=f(),this.q3=f(),c.ONE.dlShiftTo(2*r.t,this.r2),this.mu=this.r2.divide(r),this.m=r}function wd(r){if(r.s<0||r.t>2*this.m.t)return r.mod(this.m);if(r.compareTo(this.m)<0)return r;var a=f();return r.copyTo(a),this.reduce(a),a}function Ed(r){return r}function Td(r){for(r.drShiftTo(this.m.t-1,this.r2),r.t>this.m.t+1&&(r.t=this.m.t+1,r.clamp()),this.mu.multiplyUpperTo(this.r2,this.m.t+1,this.q3),this.m.multiplyLowerTo(this.q3,this.m.t+1,this.r2);r.compareTo(this.r2)<0;)r.dAddOffset(1,this.m.t+1);for(r.subTo(this.r2,r);r.compareTo(this.m)>=0;)r.subTo(this.m,r)}function Ad(r,a){r.squareTo(a),this.reduce(a)}function Pd(r,a,d){r.multiplyTo(a,d),this.reduce(d)}jn.prototype.convert=wd,jn.prototype.revert=Ed,jn.prototype.reduce=Td,jn.prototype.mulTo=Pd,jn.prototype.sqrTo=Ad;function Cd(r,a){var d=r.bitLength(),v,M=p(1),R;if(d<=0)return M;d<18?v=1:d<48?v=3:d<144?v=4:d<768?v=5:v=6,d<8?R=new Q(a):a.isEven()?R=new jn(a):R=new st(a);var O=new Array,U=3,k=v-1,V=(1<<v)-1;if(O[1]=R.convert(this),v>1){var W=f();for(R.sqrTo(O[1],W);U<=V;)O[U]=f(),R.mulTo(W,O[U-2],O[U]),U+=2}var G=r.t-1,Z,it=!0,pt=f(),mt;for(d=D(r[G])-1;G>=0;){for(d>=k?Z=r[G]>>d-k&V:(Z=(r[G]&(1<<d+1)-1)<<k-d,G>0&&(Z|=r[G-1]>>this.DB+d-k)),U=v;(Z&1)==0;)Z>>=1,--U;if((d-=U)<0&&(d+=this.DB,--G),it)O[Z].copyTo(M),it=!1;else{for(;U>1;)R.sqrTo(M,pt),R.sqrTo(pt,M),U-=2;U>0?R.sqrTo(M,pt):(mt=M,M=pt,pt=mt),R.mulTo(pt,O[Z],M)}for(;G>=0&&(r[G]&1<<d)==0;)R.sqrTo(M,pt),mt=M,M=pt,pt=mt,--d<0&&(d=this.DB-1,--G)}return R.revert(M)}function Id(r){var a=this.s<0?this.negate():this.clone(),d=r.s<0?r.negate():r.clone();if(a.compareTo(d)<0){var v=a;a=d,d=v}var M=a.getLowestSetBit(),R=d.getLowestSetBit();if(R<0)return a;for(M<R&&(R=M),R>0&&(a.rShiftTo(R,a),d.rShiftTo(R,d));a.signum()>0;)(M=a.getLowestSetBit())>0&&a.rShiftTo(M,a),(M=d.getLowestSetBit())>0&&d.rShiftTo(M,d),a.compareTo(d)>=0?(a.subTo(d,a),a.rShiftTo(1,a)):(d.subTo(a,d),d.rShiftTo(1,d));return R>0&&d.lShiftTo(R,d),d}function Rd(r){if(r<=0)return 0;var a=this.DV%r,d=this.s<0?r-1:0;if(this.t>0)if(a==0)d=this[0]%r;else for(var v=this.t-1;v>=0;--v)d=(a*d+this[v])%r;return d}function Ld(r){var a=r.isEven();if(this.isEven()&&a||r.signum()==0)return c.ZERO;for(var d=r.clone(),v=this.clone(),M=p(1),R=p(0),O=p(0),U=p(1);d.signum()!=0;){for(;d.isEven();)d.rShiftTo(1,d),a?((!M.isEven()||!R.isEven())&&(M.addTo(this,M),R.subTo(r,R)),M.rShiftTo(1,M)):R.isEven()||R.subTo(r,R),R.rShiftTo(1,R);for(;v.isEven();)v.rShiftTo(1,v),a?((!O.isEven()||!U.isEven())&&(O.addTo(this,O),U.subTo(r,U)),O.rShiftTo(1,O)):U.isEven()||U.subTo(r,U),U.rShiftTo(1,U);d.compareTo(v)>=0?(d.subTo(v,d),a&&M.subTo(O,M),R.subTo(U,R)):(v.subTo(d,v),a&&O.subTo(M,O),U.subTo(R,U))}if(v.compareTo(c.ONE)!=0)return c.ZERO;if(U.compareTo(r)>=0)return U.subtract(r);if(U.signum()<0)U.addTo(r,U);else return U;return U.signum()<0?U.add(r):U}var le=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,317,331,337,347,349,353,359,367,373,379,383,389,397,401,409,419,421,431,433,439,443,449,457,461,463,467,479,487,491,499,503,509,521,523,541,547,557,563,569,571,577,587,593,599,601,607,613,617,619,631,641,643,647,653,659,661,673,677,683,691,701,709,719,727,733,739,743,751,757,761,769,773,787,797,809,811,821,823,827,829,839,853,857,859,863,877,881,883,887,907,911,919,929,937,941,947,953,967,971,977,983,991,997],Nd=(1<<26)/le[le.length-1];function Dd(r){var a,d=this.abs();if(d.t==1&&d[0]<=le[le.length-1]){for(a=0;a<le.length;++a)if(d[0]==le[a])return!0;return!1}if(d.isEven())return!1;for(a=1;a<le.length;){for(var v=le[a],M=a+1;M<le.length&&v<Nd;)v*=le[M++];for(v=d.modInt(v);a<M;)if(v%le[a++]==0)return!1}return d.millerRabin(r)}function Od(r){var a=this.subtract(c.ONE),d=a.getLowestSetBit();if(d<=0)return!1;var v=a.shiftRight(d);r=r+1>>1,r>le.length&&(r=le.length);for(var M=f(),R=0;R<r;++R){M.fromInt(le[Math.floor(Math.random()*le.length)]);var O=M.modPow(v,this);if(O.compareTo(c.ONE)!=0&&O.compareTo(a)!=0){for(var U=1;U++<d&&O.compareTo(a)!=0;)if(O=O.modPowInt(2,this),O.compareTo(c.ONE)==0)return!1;if(O.compareTo(a)!=0)return!1}}return!0}c.prototype.chunkSize=Rn,c.prototype.toRadix=Ht,c.prototype.fromRadix=Gt,c.prototype.fromNumber=Xt,c.prototype.bitwiseTo=Wf,c.prototype.changeBit=sd,c.prototype.addTo=cd,c.prototype.dMultiply=yd,c.prototype.dAddOffset=xd,c.prototype.multiplyLowerTo=Md,c.prototype.multiplyUpperTo=bd,c.prototype.modInt=Rd,c.prototype.millerRabin=Od,c.prototype.clone=It,c.prototype.intValue=Ut,c.prototype.byteValue=kt,c.prototype.shortValue=zt,c.prototype.signum=Vt,c.prototype.toByteArray=Wt,c.prototype.equals=Do,c.prototype.min=Oo,c.prototype.max=Ur,c.prototype.and=qf,c.prototype.or=Zf,c.prototype.xor=Jf,c.prototype.andNot=$f,c.prototype.not=Kf,c.prototype.shiftLeft=jf,c.prototype.shiftRight=Qf,c.prototype.getLowestSetBit=ed,c.prototype.bitCount=id,c.prototype.testBit=rd,c.prototype.setBit=od,c.prototype.clearBit=ad,c.prototype.flipBit=ld,c.prototype.add=ud,c.prototype.subtract=hd,c.prototype.multiply=fd,c.prototype.divide=pd,c.prototype.remainder=md,c.prototype.divideAndRemainder=gd,c.prototype.modPow=Cd,c.prototype.modInverse=Ld,c.prototype.pow=Sd,c.prototype.gcd=Id,c.prototype.isProbablePrime=Dd,c.prototype.square=dd;var dt=c;dt.prototype.IsNegative=function(){return this.compareTo(dt.ZERO)==-1},dt.op_Equality=function(r,a){return r.compareTo(a)==0},dt.op_Inequality=function(r,a){return r.compareTo(a)!=0},dt.op_GreaterThan=function(r,a){return r.compareTo(a)>0},dt.op_LessThan=function(r,a){return r.compareTo(a)<0},dt.op_Addition=function(r,a){return new dt(r,void 0,void 0).add(new dt(a,void 0,void 0))},dt.op_Subtraction=function(r,a){return new dt(r,void 0,void 0).subtract(new dt(a,void 0,void 0))},dt.Int128Mul=function(r,a){return new dt(r,void 0,void 0).multiply(new dt(a,void 0,void 0))},dt.op_Division=function(r,a){return r.divide(a)},dt.prototype.ToDouble=function(){return parseFloat(this.toString())};var uc=function(r,a){var d;if(typeof Object.getOwnPropertyNames>"u"){for(d in a.prototype)(typeof r.prototype[d]>"u"||r.prototype[d]===Object.prototype[d])&&(r.prototype[d]=a.prototype[d]);for(d in a)typeof r[d]>"u"&&(r[d]=a[d]);r.$baseCtor=a}else{for(var v=Object.getOwnPropertyNames(a.prototype),M=0;M<v.length;M++)typeof Object.getOwnPropertyDescriptor(r.prototype,v[M])>"u"&&Object.defineProperty(r.prototype,v[M],Object.getOwnPropertyDescriptor(a.prototype,v[M]));for(d in a)typeof r[d]>"u"&&(r[d]=a[d]);r.$baseCtor=a}};e.Path=function(){return[]},e.Path.prototype.push=Array.prototype.push,e.Paths=function(){return[]},e.Paths.prototype.push=Array.prototype.push,e.DoublePoint=function(){var r=arguments;this.X=0,this.Y=0,r.length===1?(this.X=r[0].X,this.Y=r[0].Y):r.length===2&&(this.X=r[0],this.Y=r[1])},e.DoublePoint0=function(){this.X=0,this.Y=0},e.DoublePoint0.prototype=e.DoublePoint.prototype,e.DoublePoint1=function(r){this.X=r.X,this.Y=r.Y},e.DoublePoint1.prototype=e.DoublePoint.prototype,e.DoublePoint2=function(r,a){this.X=r,this.Y=a},e.DoublePoint2.prototype=e.DoublePoint.prototype,e.PolyNode=function(){this.m_Parent=null,this.m_polygon=new e.Path,this.m_Index=0,this.m_jointype=0,this.m_endtype=0,this.m_Childs=[],this.IsOpen=!1},e.PolyNode.prototype.IsHoleNode=function(){for(var r=!0,a=this.m_Parent;a!==null;)r=!r,a=a.m_Parent;return r},e.PolyNode.prototype.ChildCount=function(){return this.m_Childs.length},e.PolyNode.prototype.Contour=function(){return this.m_polygon},e.PolyNode.prototype.AddChild=function(r){var a=this.m_Childs.length;this.m_Childs.push(r),r.m_Parent=this,r.m_Index=a},e.PolyNode.prototype.GetNext=function(){return this.m_Childs.length>0?this.m_Childs[0]:this.GetNextSiblingUp()},e.PolyNode.prototype.GetNextSiblingUp=function(){return this.m_Parent===null?null:this.m_Index===this.m_Parent.m_Childs.length-1?this.m_Parent.GetNextSiblingUp():this.m_Parent.m_Childs[this.m_Index+1]},e.PolyNode.prototype.Childs=function(){return this.m_Childs},e.PolyNode.prototype.Parent=function(){return this.m_Parent},e.PolyNode.prototype.IsHole=function(){return this.IsHoleNode()},e.PolyTree=function(){this.m_AllPolys=[],e.PolyNode.call(this)},e.PolyTree.prototype.Clear=function(){for(var r=0,a=this.m_AllPolys.length;r<a;r++)this.m_AllPolys[r]=null;this.m_AllPolys.length=0,this.m_Childs.length=0},e.PolyTree.prototype.GetFirst=function(){return this.m_Childs.length>0?this.m_Childs[0]:null},e.PolyTree.prototype.Total=function(){var r=this.m_AllPolys.length;return r>0&&this.m_Childs[0]!==this.m_AllPolys[0]&&r--,r},uc(e.PolyTree,e.PolyNode),e.Math_Abs_Int64=e.Math_Abs_Int32=e.Math_Abs_Double=function(r){return Math.abs(r)},e.Math_Max_Int32_Int32=function(r,a){return Math.max(r,a)},s.msie||s.opera||s.safari?e.Cast_Int32=function(r){return r|0}:e.Cast_Int32=function(r){return~~r},typeof Number.toInteger>"u"&&(Number.toInteger=null),s.chrome?e.Cast_Int64=function(r){return r<-2147483648||r>2147483647?r<0?Math.ceil(r):Math.floor(r):~~r}:s.firefox&&typeof Number.toInteger=="function"?e.Cast_Int64=function(r){return Number.toInteger(r)}:s.msie7||s.msie8?e.Cast_Int64=function(r){return parseInt(r,10)}:s.msie?e.Cast_Int64=function(r){return r<-2147483648||r>2147483647?r<0?Math.ceil(r):Math.floor(r):r|0}:e.Cast_Int64=function(r){return r<0?Math.ceil(r):Math.floor(r)},e.Clear=function(r){r.length=0},e.PI=3.141592653589793,e.PI2=2*3.141592653589793,e.IntPoint=function(){var r=arguments,a=r.length;if(this.X=0,this.Y=0,e.use_xyz)if(this.Z=0,a===3)this.X=r[0],this.Y=r[1],this.Z=r[2];else if(a===2)this.X=r[0],this.Y=r[1],this.Z=0;else if(a===1)if(r[0]instanceof e.DoublePoint){var d=r[0];this.X=e.Clipper.Round(d.X),this.Y=e.Clipper.Round(d.Y),this.Z=0}else{var v=r[0];typeof v.Z>"u"&&(v.Z=0),this.X=v.X,this.Y=v.Y,this.Z=v.Z}else this.X=0,this.Y=0,this.Z=0;else if(a===2)this.X=r[0],this.Y=r[1];else if(a===1)if(r[0]instanceof e.DoublePoint){var d=r[0];this.X=e.Clipper.Round(d.X),this.Y=e.Clipper.Round(d.Y)}else{var v=r[0];this.X=v.X,this.Y=v.Y}else this.X=0,this.Y=0},e.IntPoint.op_Equality=function(r,a){return r.X===a.X&&r.Y===a.Y},e.IntPoint.op_Inequality=function(r,a){return r.X!==a.X||r.Y!==a.Y},e.IntPoint0=function(){this.X=0,this.Y=0,e.use_xyz&&(this.Z=0)},e.IntPoint0.prototype=e.IntPoint.prototype,e.IntPoint1=function(r){this.X=r.X,this.Y=r.Y,e.use_xyz&&(typeof r.Z>"u"?this.Z=0:this.Z=r.Z)},e.IntPoint1.prototype=e.IntPoint.prototype,e.IntPoint1dp=function(r){this.X=e.Clipper.Round(r.X),this.Y=e.Clipper.Round(r.Y),e.use_xyz&&(this.Z=0)},e.IntPoint1dp.prototype=e.IntPoint.prototype,e.IntPoint2=function(r,a,d){this.X=r,this.Y=a,e.use_xyz&&(typeof d>"u"?this.Z=0:this.Z=d)},e.IntPoint2.prototype=e.IntPoint.prototype,e.IntRect=function(){var r=arguments,a=r.length;if(a===4)this.left=r[0],this.top=r[1],this.right=r[2],this.bottom=r[3];else if(a===1){var d=r[0];this.left=d.left,this.top=d.top,this.right=d.right,this.bottom=d.bottom}else this.left=0,this.top=0,this.right=0,this.bottom=0},e.IntRect0=function(){this.left=0,this.top=0,this.right=0,this.bottom=0},e.IntRect0.prototype=e.IntRect.prototype,e.IntRect1=function(r){this.left=r.left,this.top=r.top,this.right=r.right,this.bottom=r.bottom},e.IntRect1.prototype=e.IntRect.prototype,e.IntRect4=function(r,a,d,v){this.left=r,this.top=a,this.right=d,this.bottom=v},e.IntRect4.prototype=e.IntRect.prototype,e.ClipType={ctIntersection:0,ctUnion:1,ctDifference:2,ctXor:3},e.PolyType={ptSubject:0,ptClip:1},e.PolyFillType={pftEvenOdd:0,pftNonZero:1,pftPositive:2,pftNegative:3},e.JoinType={jtSquare:0,jtRound:1,jtMiter:2},e.EndType={etOpenSquare:0,etOpenRound:1,etOpenButt:2,etClosedLine:3,etClosedPolygon:4},e.EdgeSide={esLeft:0,esRight:1},e.Direction={dRightToLeft:0,dLeftToRight:1},e.TEdge=function(){this.Bot=new e.IntPoint0,this.Curr=new e.IntPoint0,this.Top=new e.IntPoint0,this.Delta=new e.IntPoint0,this.Dx=0,this.PolyTyp=e.PolyType.ptSubject,this.Side=e.EdgeSide.esLeft,this.WindDelta=0,this.WindCnt=0,this.WindCnt2=0,this.OutIdx=0,this.Next=null,this.Prev=null,this.NextInLML=null,this.NextInAEL=null,this.PrevInAEL=null,this.NextInSEL=null,this.PrevInSEL=null},e.IntersectNode=function(){this.Edge1=null,this.Edge2=null,this.Pt=new e.IntPoint0},e.MyIntersectNodeSort=function(){},e.MyIntersectNodeSort.Compare=function(r,a){var d=a.Pt.Y-r.Pt.Y;return d>0?1:d<0?-1:0},e.LocalMinima=function(){this.Y=0,this.LeftBound=null,this.RightBound=null,this.Next=null},e.Scanbeam=function(){this.Y=0,this.Next=null},e.Maxima=function(){this.X=0,this.Next=null,this.Prev=null},e.OutRec=function(){this.Idx=0,this.IsHole=!1,this.IsOpen=!1,this.FirstLeft=null,this.Pts=null,this.BottomPt=null,this.PolyNode=null},e.OutPt=function(){this.Idx=0,this.Pt=new e.IntPoint0,this.Next=null,this.Prev=null},e.Join=function(){this.OutPt1=null,this.OutPt2=null,this.OffPt=new e.IntPoint0},e.ClipperBase=function(){this.m_MinimaList=null,this.m_CurrentLM=null,this.m_edges=new Array,this.m_UseFullRange=!1,this.m_HasOpenPaths=!1,this.PreserveCollinear=!1,this.m_Scanbeam=null,this.m_PolyOuts=null,this.m_ActiveEdges=null},e.ClipperBase.horizontal=-9007199254740992,e.ClipperBase.Skip=-2,e.ClipperBase.Unassigned=-1,e.ClipperBase.tolerance=1e-20,e.ClipperBase.loRange=47453132,e.ClipperBase.hiRange=0xfffffffffffff,e.ClipperBase.near_zero=function(r){return r>-e.ClipperBase.tolerance&&r<e.ClipperBase.tolerance},e.ClipperBase.IsHorizontal=function(r){return r.Delta.Y===0},e.ClipperBase.prototype.PointIsVertex=function(r,a){var d=a;do{if(e.IntPoint.op_Equality(d.Pt,r))return!0;d=d.Next}while(d!==a);return!1},e.ClipperBase.prototype.PointOnLineSegment=function(r,a,d,v){return v?r.X===a.X&&r.Y===a.Y||r.X===d.X&&r.Y===d.Y||r.X>a.X==r.X<d.X&&r.Y>a.Y==r.Y<d.Y&&dt.op_Equality(dt.Int128Mul(r.X-a.X,d.Y-a.Y),dt.Int128Mul(d.X-a.X,r.Y-a.Y)):r.X===a.X&&r.Y===a.Y||r.X===d.X&&r.Y===d.Y||r.X>a.X==r.X<d.X&&r.Y>a.Y==r.Y<d.Y&&(r.X-a.X)*(d.Y-a.Y)===(d.X-a.X)*(r.Y-a.Y)},e.ClipperBase.prototype.PointOnPolygon=function(r,a,d){for(var v=a;;){if(this.PointOnLineSegment(r,v.Pt,v.Next.Pt,d))return!0;if(v=v.Next,v===a)break}return!1},e.ClipperBase.prototype.SlopesEqual=e.ClipperBase.SlopesEqual=function(){var r=arguments,a=r.length,d,v,M,R,O,U,k;return a===3?(d=r[0],v=r[1],k=r[2],k?dt.op_Equality(dt.Int128Mul(d.Delta.Y,v.Delta.X),dt.Int128Mul(d.Delta.X,v.Delta.Y)):e.Cast_Int64(d.Delta.Y*v.Delta.X)===e.Cast_Int64(d.Delta.X*v.Delta.Y)):a===4?(M=r[0],R=r[1],O=r[2],k=r[3],k?dt.op_Equality(dt.Int128Mul(M.Y-R.Y,R.X-O.X),dt.Int128Mul(M.X-R.X,R.Y-O.Y)):e.Cast_Int64((M.Y-R.Y)*(R.X-O.X))-e.Cast_Int64((M.X-R.X)*(R.Y-O.Y))===0):(M=r[0],R=r[1],O=r[2],U=r[3],k=r[4],k?dt.op_Equality(dt.Int128Mul(M.Y-R.Y,O.X-U.X),dt.Int128Mul(M.X-R.X,O.Y-U.Y)):e.Cast_Int64((M.Y-R.Y)*(O.X-U.X))-e.Cast_Int64((M.X-R.X)*(O.Y-U.Y))===0)},e.ClipperBase.SlopesEqual3=function(r,a,d){return d?dt.op_Equality(dt.Int128Mul(r.Delta.Y,a.Delta.X),dt.Int128Mul(r.Delta.X,a.Delta.Y)):e.Cast_Int64(r.Delta.Y*a.Delta.X)===e.Cast_Int64(r.Delta.X*a.Delta.Y)},e.ClipperBase.SlopesEqual4=function(r,a,d,v){return v?dt.op_Equality(dt.Int128Mul(r.Y-a.Y,a.X-d.X),dt.Int128Mul(r.X-a.X,a.Y-d.Y)):e.Cast_Int64((r.Y-a.Y)*(a.X-d.X))-e.Cast_Int64((r.X-a.X)*(a.Y-d.Y))===0},e.ClipperBase.SlopesEqual5=function(r,a,d,v,M){return M?dt.op_Equality(dt.Int128Mul(r.Y-a.Y,d.X-v.X),dt.Int128Mul(r.X-a.X,d.Y-v.Y)):e.Cast_Int64((r.Y-a.Y)*(d.X-v.X))-e.Cast_Int64((r.X-a.X)*(d.Y-v.Y))===0},e.ClipperBase.prototype.Clear=function(){this.DisposeLocalMinimaList();for(var r=0,a=this.m_edges.length;r<a;++r){for(var d=0,v=this.m_edges[r].length;d<v;++d)this.m_edges[r][d]=null;e.Clear(this.m_edges[r])}e.Clear(this.m_edges),this.m_UseFullRange=!1,this.m_HasOpenPaths=!1},e.ClipperBase.prototype.DisposeLocalMinimaList=function(){for(;this.m_MinimaList!==null;){var r=this.m_MinimaList.Next;this.m_MinimaList=null,this.m_MinimaList=r}this.m_CurrentLM=null},e.ClipperBase.prototype.RangeTest=function(r,a){a.Value?(r.X>e.ClipperBase.hiRange||r.Y>e.ClipperBase.hiRange||-r.X>e.ClipperBase.hiRange||-r.Y>e.ClipperBase.hiRange)&&e.Error("Coordinate outside allowed range in RangeTest()."):(r.X>e.ClipperBase.loRange||r.Y>e.ClipperBase.loRange||-r.X>e.ClipperBase.loRange||-r.Y>e.ClipperBase.loRange)&&(a.Value=!0,this.RangeTest(r,a))},e.ClipperBase.prototype.InitEdge=function(r,a,d,v){r.Next=a,r.Prev=d,r.Curr.X=v.X,r.Curr.Y=v.Y,e.use_xyz&&(r.Curr.Z=v.Z),r.OutIdx=-1},e.ClipperBase.prototype.InitEdge2=function(r,a){r.Curr.Y>=r.Next.Curr.Y?(r.Bot.X=r.Curr.X,r.Bot.Y=r.Curr.Y,e.use_xyz&&(r.Bot.Z=r.Curr.Z),r.Top.X=r.Next.Curr.X,r.Top.Y=r.Next.Curr.Y,e.use_xyz&&(r.Top.Z=r.Next.Curr.Z)):(r.Top.X=r.Curr.X,r.Top.Y=r.Curr.Y,e.use_xyz&&(r.Top.Z=r.Curr.Z),r.Bot.X=r.Next.Curr.X,r.Bot.Y=r.Next.Curr.Y,e.use_xyz&&(r.Bot.Z=r.Next.Curr.Z)),this.SetDx(r),r.PolyTyp=a},e.ClipperBase.prototype.FindNextLocMin=function(r){for(var a;;){for(;e.IntPoint.op_Inequality(r.Bot,r.Prev.Bot)||e.IntPoint.op_Equality(r.Curr,r.Top);)r=r.Next;if(r.Dx!==e.ClipperBase.horizontal&&r.Prev.Dx!==e.ClipperBase.horizontal)break;for(;r.Prev.Dx===e.ClipperBase.horizontal;)r=r.Prev;for(a=r;r.Dx===e.ClipperBase.horizontal;)r=r.Next;if(r.Top.Y!==r.Prev.Bot.Y){a.Prev.Bot.X<r.Bot.X&&(r=a);break}}return r},e.ClipperBase.prototype.ProcessBound=function(r,a){var d,v=r,M;if(v.OutIdx===e.ClipperBase.Skip){if(r=v,a){for(;r.Top.Y===r.Next.Bot.Y;)r=r.Next;for(;r!==v&&r.Dx===e.ClipperBase.horizontal;)r=r.Prev}else{for(;r.Top.Y===r.Prev.Bot.Y;)r=r.Prev;for(;r!==v&&r.Dx===e.ClipperBase.horizontal;)r=r.Next}if(r===v)a?v=r.Next:v=r.Prev;else{a?r=v.Next:r=v.Prev;var R=new e.LocalMinima;R.Next=null,R.Y=r.Bot.Y,R.LeftBound=null,R.RightBound=r,r.WindDelta=0,v=this.ProcessBound(r,a),this.InsertLocalMinima(R)}return v}if(r.Dx===e.ClipperBase.horizontal&&(a?d=r.Prev:d=r.Next,d.Dx===e.ClipperBase.horizontal?d.Bot.X!==r.Bot.X&&d.Top.X!==r.Bot.X&&this.ReverseHorizontal(r):d.Bot.X!==r.Bot.X&&this.ReverseHorizontal(r)),d=r,a){for(;v.Top.Y===v.Next.Bot.Y&&v.Next.OutIdx!==e.ClipperBase.Skip;)v=v.Next;if(v.Dx===e.ClipperBase.horizontal&&v.Next.OutIdx!==e.ClipperBase.Skip){for(M=v;M.Prev.Dx===e.ClipperBase.horizontal;)M=M.Prev;M.Prev.Top.X>v.Next.Top.X&&(v=M.Prev)}for(;r!==v;)r.NextInLML=r.Next,r.Dx===e.ClipperBase.horizontal&&r!==d&&r.Bot.X!==r.Prev.Top.X&&this.ReverseHorizontal(r),r=r.Next;r.Dx===e.ClipperBase.horizontal&&r!==d&&r.Bot.X!==r.Prev.Top.X&&this.ReverseHorizontal(r),v=v.Next}else{for(;v.Top.Y===v.Prev.Bot.Y&&v.Prev.OutIdx!==e.ClipperBase.Skip;)v=v.Prev;if(v.Dx===e.ClipperBase.horizontal&&v.Prev.OutIdx!==e.ClipperBase.Skip){for(M=v;M.Next.Dx===e.ClipperBase.horizontal;)M=M.Next;(M.Next.Top.X===v.Prev.Top.X||M.Next.Top.X>v.Prev.Top.X)&&(v=M.Next)}for(;r!==v;)r.NextInLML=r.Prev,r.Dx===e.ClipperBase.horizontal&&r!==d&&r.Bot.X!==r.Next.Top.X&&this.ReverseHorizontal(r),r=r.Prev;r.Dx===e.ClipperBase.horizontal&&r!==d&&r.Bot.X!==r.Next.Top.X&&this.ReverseHorizontal(r),v=v.Prev}return v},e.ClipperBase.prototype.AddPath=function(r,a,d){e.use_lines?!d&&a===e.PolyType.ptClip&&e.Error("AddPath: Open paths must be subject."):d||e.Error("AddPath: Open paths have been disabled.");var v=r.length-1;if(d)for(;v>0&&e.IntPoint.op_Equality(r[v],r[0]);)--v;for(;v>0&&e.IntPoint.op_Equality(r[v],r[v-1]);)--v;if(d&&v<2||!d&&v<1)return!1;for(var M=new Array,R=0;R<=v;R++)M.push(new e.TEdge);var O=!0;M[1].Curr.X=r[1].X,M[1].Curr.Y=r[1].Y,e.use_xyz&&(M[1].Curr.Z=r[1].Z);var U={Value:this.m_UseFullRange};this.RangeTest(r[0],U),this.m_UseFullRange=U.Value,U.Value=this.m_UseFullRange,this.RangeTest(r[v],U),this.m_UseFullRange=U.Value,this.InitEdge(M[0],M[1],M[v],r[0]),this.InitEdge(M[v],M[0],M[v-1],r[v]);for(var R=v-1;R>=1;--R)U.Value=this.m_UseFullRange,this.RangeTest(r[R],U),this.m_UseFullRange=U.Value,this.InitEdge(M[R],M[R+1],M[R-1],r[R]);for(var k=M[0],V=k,W=k;;){if(V.Curr===V.Next.Curr&&(d||V.Next!==k)){if(V===V.Next)break;V===k&&(k=V.Next),V=this.RemoveEdge(V),W=V;continue}if(V.Prev===V.Next)break;if(d&&e.ClipperBase.SlopesEqual4(V.Prev.Curr,V.Curr,V.Next.Curr,this.m_UseFullRange)&&(!this.PreserveCollinear||!this.Pt2IsBetweenPt1AndPt3(V.Prev.Curr,V.Curr,V.Next.Curr))){V===k&&(k=V.Next),V=this.RemoveEdge(V),V=V.Prev,W=V;continue}if(V=V.Next,V===W||!d&&V.Next===k)break}if(!d&&V===V.Next||d&&V.Prev===V.Next)return!1;d||(this.m_HasOpenPaths=!0,k.Prev.OutIdx=e.ClipperBase.Skip),V=k;do this.InitEdge2(V,a),V=V.Next,O&&V.Curr.Y!==k.Curr.Y&&(O=!1);while(V!==k);if(O){if(d)return!1;V.Prev.OutIdx=e.ClipperBase.Skip;var G=new e.LocalMinima;for(G.Next=null,G.Y=V.Bot.Y,G.LeftBound=null,G.RightBound=V,G.RightBound.Side=e.EdgeSide.esRight,G.RightBound.WindDelta=0;V.Bot.X!==V.Prev.Top.X&&this.ReverseHorizontal(V),V.Next.OutIdx!==e.ClipperBase.Skip;)V.NextInLML=V.Next,V=V.Next;return this.InsertLocalMinima(G),this.m_edges.push(M),!0}this.m_edges.push(M);var Z,it=null;for(e.IntPoint.op_Equality(V.Prev.Bot,V.Prev.Top)&&(V=V.Next);V=this.FindNextLocMin(V),V!==it;){it===null&&(it=V);var G=new e.LocalMinima;G.Next=null,G.Y=V.Bot.Y,V.Dx<V.Prev.Dx?(G.LeftBound=V.Prev,G.RightBound=V,Z=!1):(G.LeftBound=V,G.RightBound=V.Prev,Z=!0),G.LeftBound.Side=e.EdgeSide.esLeft,G.RightBound.Side=e.EdgeSide.esRight,d?G.LeftBound.Next===G.RightBound?G.LeftBound.WindDelta=-1:G.LeftBound.WindDelta=1:G.LeftBound.WindDelta=0,G.RightBound.WindDelta=-G.LeftBound.WindDelta,V=this.ProcessBound(G.LeftBound,Z),V.OutIdx===e.ClipperBase.Skip&&(V=this.ProcessBound(V,Z));var pt=this.ProcessBound(G.RightBound,!Z);pt.OutIdx===e.ClipperBase.Skip&&(pt=this.ProcessBound(pt,!Z)),G.LeftBound.OutIdx===e.ClipperBase.Skip?G.LeftBound=null:G.RightBound.OutIdx===e.ClipperBase.Skip&&(G.RightBound=null),this.InsertLocalMinima(G),Z||(V=pt)}return!0},e.ClipperBase.prototype.AddPaths=function(r,a,d){for(var v=!1,M=0,R=r.length;M<R;++M)this.AddPath(r[M],a,d)&&(v=!0);return v},e.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3=function(r,a,d){return e.IntPoint.op_Equality(r,d)||e.IntPoint.op_Equality(r,a)||e.IntPoint.op_Equality(d,a)?!1:r.X!==d.X?a.X>r.X==a.X<d.X:a.Y>r.Y==a.Y<d.Y},e.ClipperBase.prototype.RemoveEdge=function(r){r.Prev.Next=r.Next,r.Next.Prev=r.Prev;var a=r.Next;return r.Prev=null,a},e.ClipperBase.prototype.SetDx=function(r){r.Delta.X=r.Top.X-r.Bot.X,r.Delta.Y=r.Top.Y-r.Bot.Y,r.Delta.Y===0?r.Dx=e.ClipperBase.horizontal:r.Dx=r.Delta.X/r.Delta.Y},e.ClipperBase.prototype.InsertLocalMinima=function(r){if(this.m_MinimaList===null)this.m_MinimaList=r;else if(r.Y>=this.m_MinimaList.Y)r.Next=this.m_MinimaList,this.m_MinimaList=r;else{for(var a=this.m_MinimaList;a.Next!==null&&r.Y<a.Next.Y;)a=a.Next;r.Next=a.Next,a.Next=r}},e.ClipperBase.prototype.PopLocalMinima=function(r,a){return a.v=this.m_CurrentLM,this.m_CurrentLM!==null&&this.m_CurrentLM.Y===r?(this.m_CurrentLM=this.m_CurrentLM.Next,!0):!1},e.ClipperBase.prototype.ReverseHorizontal=function(r){var a=r.Top.X;r.Top.X=r.Bot.X,r.Bot.X=a,e.use_xyz&&(a=r.Top.Z,r.Top.Z=r.Bot.Z,r.Bot.Z=a)},e.ClipperBase.prototype.Reset=function(){if(this.m_CurrentLM=this.m_MinimaList,this.m_CurrentLM!==null){this.m_Scanbeam=null;for(var r=this.m_MinimaList;r!==null;){this.InsertScanbeam(r.Y);var a=r.LeftBound;a!==null&&(a.Curr.X=a.Bot.X,a.Curr.Y=a.Bot.Y,e.use_xyz&&(a.Curr.Z=a.Bot.Z),a.OutIdx=e.ClipperBase.Unassigned),a=r.RightBound,a!==null&&(a.Curr.X=a.Bot.X,a.Curr.Y=a.Bot.Y,e.use_xyz&&(a.Curr.Z=a.Bot.Z),a.OutIdx=e.ClipperBase.Unassigned),r=r.Next}this.m_ActiveEdges=null}},e.ClipperBase.prototype.InsertScanbeam=function(r){if(this.m_Scanbeam===null)this.m_Scanbeam=new e.Scanbeam,this.m_Scanbeam.Next=null,this.m_Scanbeam.Y=r;else if(r>this.m_Scanbeam.Y){var a=new e.Scanbeam;a.Y=r,a.Next=this.m_Scanbeam,this.m_Scanbeam=a}else{for(var d=this.m_Scanbeam;d.Next!==null&&r<=d.Next.Y;)d=d.Next;if(r===d.Y)return;var v=new e.Scanbeam;v.Y=r,v.Next=d.Next,d.Next=v}},e.ClipperBase.prototype.PopScanbeam=function(r){return this.m_Scanbeam===null?(r.v=0,!1):(r.v=this.m_Scanbeam.Y,this.m_Scanbeam=this.m_Scanbeam.Next,!0)},e.ClipperBase.prototype.LocalMinimaPending=function(){return this.m_CurrentLM!==null},e.ClipperBase.prototype.CreateOutRec=function(){var r=new e.OutRec;return r.Idx=e.ClipperBase.Unassigned,r.IsHole=!1,r.IsOpen=!1,r.FirstLeft=null,r.Pts=null,r.BottomPt=null,r.PolyNode=null,this.m_PolyOuts.push(r),r.Idx=this.m_PolyOuts.length-1,r},e.ClipperBase.prototype.DisposeOutRec=function(r){var a=this.m_PolyOuts[r];a.Pts=null,a=null,this.m_PolyOuts[r]=null},e.ClipperBase.prototype.UpdateEdgeIntoAEL=function(r){r.NextInLML===null&&e.Error("UpdateEdgeIntoAEL: invalid call");var a=r.PrevInAEL,d=r.NextInAEL;return r.NextInLML.OutIdx=r.OutIdx,a!==null?a.NextInAEL=r.NextInLML:this.m_ActiveEdges=r.NextInLML,d!==null&&(d.PrevInAEL=r.NextInLML),r.NextInLML.Side=r.Side,r.NextInLML.WindDelta=r.WindDelta,r.NextInLML.WindCnt=r.WindCnt,r.NextInLML.WindCnt2=r.WindCnt2,r=r.NextInLML,r.Curr.X=r.Bot.X,r.Curr.Y=r.Bot.Y,r.PrevInAEL=a,r.NextInAEL=d,e.ClipperBase.IsHorizontal(r)||this.InsertScanbeam(r.Top.Y),r},e.ClipperBase.prototype.SwapPositionsInAEL=function(r,a){if(!(r.NextInAEL===r.PrevInAEL||a.NextInAEL===a.PrevInAEL)){if(r.NextInAEL===a){var d=a.NextInAEL;d!==null&&(d.PrevInAEL=r);var v=r.PrevInAEL;v!==null&&(v.NextInAEL=a),a.PrevInAEL=v,a.NextInAEL=r,r.PrevInAEL=a,r.NextInAEL=d}else if(a.NextInAEL===r){var M=r.NextInAEL;M!==null&&(M.PrevInAEL=a);var R=a.PrevInAEL;R!==null&&(R.NextInAEL=r),r.PrevInAEL=R,r.NextInAEL=a,a.PrevInAEL=r,a.NextInAEL=M}else{var O=r.NextInAEL,U=r.PrevInAEL;r.NextInAEL=a.NextInAEL,r.NextInAEL!==null&&(r.NextInAEL.PrevInAEL=r),r.PrevInAEL=a.PrevInAEL,r.PrevInAEL!==null&&(r.PrevInAEL.NextInAEL=r),a.NextInAEL=O,a.NextInAEL!==null&&(a.NextInAEL.PrevInAEL=a),a.PrevInAEL=U,a.PrevInAEL!==null&&(a.PrevInAEL.NextInAEL=a)}r.PrevInAEL===null?this.m_ActiveEdges=r:a.PrevInAEL===null&&(this.m_ActiveEdges=a)}},e.ClipperBase.prototype.DeleteFromAEL=function(r){var a=r.PrevInAEL,d=r.NextInAEL;a===null&&d===null&&r!==this.m_ActiveEdges||(a!==null?a.NextInAEL=d:this.m_ActiveEdges=d,d!==null&&(d.PrevInAEL=a),r.NextInAEL=null,r.PrevInAEL=null)},e.Clipper=function(r){typeof r>"u"&&(r=0),this.m_PolyOuts=null,this.m_ClipType=e.ClipType.ctIntersection,this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=null,this.m_IntersectNodeComparer=null,this.m_ExecuteLocked=!1,this.m_ClipFillType=e.PolyFillType.pftEvenOdd,this.m_SubjFillType=e.PolyFillType.pftEvenOdd,this.m_Joins=null,this.m_GhostJoins=null,this.m_UsingPolyTree=!1,this.ReverseSolution=!1,this.StrictlySimple=!1,e.ClipperBase.call(this),this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=new Array,this.m_IntersectNodeComparer=e.MyIntersectNodeSort.Compare,this.m_ExecuteLocked=!1,this.m_UsingPolyTree=!1,this.m_PolyOuts=new Array,this.m_Joins=new Array,this.m_GhostJoins=new Array,this.ReverseSolution=(1&r)!==0,this.StrictlySimple=(2&r)!==0,this.PreserveCollinear=(4&r)!==0,e.use_xyz&&(this.ZFillFunction=null)},e.Clipper.ioReverseSolution=1,e.Clipper.ioStrictlySimple=2,e.Clipper.ioPreserveCollinear=4,e.Clipper.prototype.Clear=function(){this.m_edges.length!==0&&(this.DisposeAllPolyPts(),e.ClipperBase.prototype.Clear.call(this))},e.Clipper.prototype.InsertMaxima=function(r){var a=new e.Maxima;if(a.X=r,this.m_Maxima===null)this.m_Maxima=a,this.m_Maxima.Next=null,this.m_Maxima.Prev=null;else if(r<this.m_Maxima.X)a.Next=this.m_Maxima,a.Prev=null,this.m_Maxima=a;else{for(var d=this.m_Maxima;d.Next!==null&&r>=d.Next.X;)d=d.Next;if(r===d.X)return;a.Next=d.Next,a.Prev=d,d.Next!==null&&(d.Next.Prev=a),d.Next=a}},e.Clipper.prototype.Execute=function(){var r=arguments,a=r.length,d=r[1]instanceof e.PolyTree;if(a===4&&!d){var v=r[0],M=r[1],R=r[2],O=r[3];if(this.m_ExecuteLocked)return!1;this.m_HasOpenPaths&&e.Error("Error: PolyTree struct is needed for open path clipping."),this.m_ExecuteLocked=!0,e.Clear(M),this.m_SubjFillType=R,this.m_ClipFillType=O,this.m_ClipType=v,this.m_UsingPolyTree=!1;try{var U=this.ExecuteInternal();U&&this.BuildResult(M)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return U}else if(a===4&&d){var v=r[0],k=r[1],R=r[2],O=r[3];if(this.m_ExecuteLocked)return!1;this.m_ExecuteLocked=!0,this.m_SubjFillType=R,this.m_ClipFillType=O,this.m_ClipType=v,this.m_UsingPolyTree=!0;try{var U=this.ExecuteInternal();U&&this.BuildResult2(k)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return U}else if(a===2&&!d){var v=r[0],M=r[1];return this.Execute(v,M,e.PolyFillType.pftEvenOdd,e.PolyFillType.pftEvenOdd)}else if(a===2&&d){var v=r[0],k=r[1];return this.Execute(v,k,e.PolyFillType.pftEvenOdd,e.PolyFillType.pftEvenOdd)}},e.Clipper.prototype.FixHoleLinkage=function(r){if(!(r.FirstLeft===null||r.IsHole!==r.FirstLeft.IsHole&&r.FirstLeft.Pts!==null)){for(var a=r.FirstLeft;a!==null&&(a.IsHole===r.IsHole||a.Pts===null);)a=a.FirstLeft;r.FirstLeft=a}},e.Clipper.prototype.ExecuteInternal=function(){try{this.Reset(),this.m_SortedEdges=null,this.m_Maxima=null;var r={},a={};if(!this.PopScanbeam(r))return!1;for(this.InsertLocalMinimaIntoAEL(r.v);this.PopScanbeam(a)||this.LocalMinimaPending();){if(this.ProcessHorizontals(),this.m_GhostJoins.length=0,!this.ProcessIntersections(a.v))return!1;this.ProcessEdgesAtTopOfScanbeam(a.v),r.v=a.v,this.InsertLocalMinimaIntoAEL(r.v)}var d,v,M;for(v=0,M=this.m_PolyOuts.length;v<M;v++)d=this.m_PolyOuts[v],!(d.Pts===null||d.IsOpen)&&(d.IsHole^this.ReverseSolution)==this.Area$1(d)>0&&this.ReversePolyPtLinks(d.Pts);for(this.JoinCommonEdges(),v=0,M=this.m_PolyOuts.length;v<M;v++)d=this.m_PolyOuts[v],d.Pts!==null&&(d.IsOpen?this.FixupOutPolyline(d):this.FixupOutPolygon(d));return this.StrictlySimple&&this.DoSimplePolygons(),!0}finally{this.m_Joins.length=0,this.m_GhostJoins.length=0}},e.Clipper.prototype.DisposeAllPolyPts=function(){for(var r=0,a=this.m_PolyOuts.length;r<a;++r)this.DisposeOutRec(r);e.Clear(this.m_PolyOuts)},e.Clipper.prototype.AddJoin=function(r,a,d){var v=new e.Join;v.OutPt1=r,v.OutPt2=a,v.OffPt.X=d.X,v.OffPt.Y=d.Y,e.use_xyz&&(v.OffPt.Z=d.Z),this.m_Joins.push(v)},e.Clipper.prototype.AddGhostJoin=function(r,a){var d=new e.Join;d.OutPt1=r,d.OffPt.X=a.X,d.OffPt.Y=a.Y,e.use_xyz&&(d.OffPt.Z=a.Z),this.m_GhostJoins.push(d)},e.Clipper.prototype.SetZ=function(r,a,d){if(this.ZFillFunction!==null){if(r.Z!==0||this.ZFillFunction===null)return;e.IntPoint.op_Equality(r,a.Bot)?r.Z=a.Bot.Z:e.IntPoint.op_Equality(r,a.Top)?r.Z=a.Top.Z:e.IntPoint.op_Equality(r,d.Bot)?r.Z=d.Bot.Z:e.IntPoint.op_Equality(r,d.Top)?r.Z=d.Top.Z:this.ZFillFunction(a.Bot,a.Top,d.Bot,d.Top,r)}},e.Clipper.prototype.InsertLocalMinimaIntoAEL=function(r){for(var a={},d,v;this.PopLocalMinima(r,a);){d=a.v.LeftBound,v=a.v.RightBound;var M=null;if(d===null?(this.InsertEdgeIntoAEL(v,null),this.SetWindingCount(v),this.IsContributing(v)&&(M=this.AddOutPt(v,v.Bot))):v===null?(this.InsertEdgeIntoAEL(d,null),this.SetWindingCount(d),this.IsContributing(d)&&(M=this.AddOutPt(d,d.Bot)),this.InsertScanbeam(d.Top.Y)):(this.InsertEdgeIntoAEL(d,null),this.InsertEdgeIntoAEL(v,d),this.SetWindingCount(d),v.WindCnt=d.WindCnt,v.WindCnt2=d.WindCnt2,this.IsContributing(d)&&(M=this.AddLocalMinPoly(d,v,d.Bot)),this.InsertScanbeam(d.Top.Y)),v!==null&&(e.ClipperBase.IsHorizontal(v)?(v.NextInLML!==null&&this.InsertScanbeam(v.NextInLML.Top.Y),this.AddEdgeToSEL(v)):this.InsertScanbeam(v.Top.Y)),!(d===null||v===null)){if(M!==null&&e.ClipperBase.IsHorizontal(v)&&this.m_GhostJoins.length>0&&v.WindDelta!==0)for(var R=0,O=this.m_GhostJoins.length;R<O;R++){var U=this.m_GhostJoins[R];this.HorzSegmentsOverlap(U.OutPt1.Pt.X,U.OffPt.X,v.Bot.X,v.Top.X)&&this.AddJoin(U.OutPt1,M,U.OffPt)}if(d.OutIdx>=0&&d.PrevInAEL!==null&&d.PrevInAEL.Curr.X===d.Bot.X&&d.PrevInAEL.OutIdx>=0&&e.ClipperBase.SlopesEqual5(d.PrevInAEL.Curr,d.PrevInAEL.Top,d.Curr,d.Top,this.m_UseFullRange)&&d.WindDelta!==0&&d.PrevInAEL.WindDelta!==0){var k=this.AddOutPt(d.PrevInAEL,d.Bot);this.AddJoin(M,k,d.Top)}if(d.NextInAEL!==v){if(v.OutIdx>=0&&v.PrevInAEL.OutIdx>=0&&e.ClipperBase.SlopesEqual5(v.PrevInAEL.Curr,v.PrevInAEL.Top,v.Curr,v.Top,this.m_UseFullRange)&&v.WindDelta!==0&&v.PrevInAEL.WindDelta!==0){var k=this.AddOutPt(v.PrevInAEL,v.Bot);this.AddJoin(M,k,v.Top)}var V=d.NextInAEL;if(V!==null)for(;V!==v;)this.IntersectEdges(v,V,d.Curr),V=V.NextInAEL}}}},e.Clipper.prototype.InsertEdgeIntoAEL=function(r,a){if(this.m_ActiveEdges===null)r.PrevInAEL=null,r.NextInAEL=null,this.m_ActiveEdges=r;else if(a===null&&this.E2InsertsBeforeE1(this.m_ActiveEdges,r))r.PrevInAEL=null,r.NextInAEL=this.m_ActiveEdges,this.m_ActiveEdges.PrevInAEL=r,this.m_ActiveEdges=r;else{for(a===null&&(a=this.m_ActiveEdges);a.NextInAEL!==null&&!this.E2InsertsBeforeE1(a.NextInAEL,r);)a=a.NextInAEL;r.NextInAEL=a.NextInAEL,a.NextInAEL!==null&&(a.NextInAEL.PrevInAEL=r),r.PrevInAEL=a,a.NextInAEL=r}},e.Clipper.prototype.E2InsertsBeforeE1=function(r,a){return a.Curr.X===r.Curr.X?a.Top.Y>r.Top.Y?a.Top.X<e.Clipper.TopX(r,a.Top.Y):r.Top.X>e.Clipper.TopX(a,r.Top.Y):a.Curr.X<r.Curr.X},e.Clipper.prototype.IsEvenOddFillType=function(r){return r.PolyTyp===e.PolyType.ptSubject?this.m_SubjFillType===e.PolyFillType.pftEvenOdd:this.m_ClipFillType===e.PolyFillType.pftEvenOdd},e.Clipper.prototype.IsEvenOddAltFillType=function(r){return r.PolyTyp===e.PolyType.ptSubject?this.m_ClipFillType===e.PolyFillType.pftEvenOdd:this.m_SubjFillType===e.PolyFillType.pftEvenOdd},e.Clipper.prototype.IsContributing=function(r){var a,d;switch(r.PolyTyp===e.PolyType.ptSubject?(a=this.m_SubjFillType,d=this.m_ClipFillType):(a=this.m_ClipFillType,d=this.m_SubjFillType),a){case e.PolyFillType.pftEvenOdd:if(r.WindDelta===0&&r.WindCnt!==1)return!1;break;case e.PolyFillType.pftNonZero:if(Math.abs(r.WindCnt)!==1)return!1;break;case e.PolyFillType.pftPositive:if(r.WindCnt!==1)return!1;break;default:if(r.WindCnt!==-1)return!1;break}switch(this.m_ClipType){case e.ClipType.ctIntersection:switch(d){case e.PolyFillType.pftEvenOdd:case e.PolyFillType.pftNonZero:return r.WindCnt2!==0;case e.PolyFillType.pftPositive:return r.WindCnt2>0;default:return r.WindCnt2<0}case e.ClipType.ctUnion:switch(d){case e.PolyFillType.pftEvenOdd:case e.PolyFillType.pftNonZero:return r.WindCnt2===0;case e.PolyFillType.pftPositive:return r.WindCnt2<=0;default:return r.WindCnt2>=0}case e.ClipType.ctDifference:if(r.PolyTyp===e.PolyType.ptSubject)switch(d){case e.PolyFillType.pftEvenOdd:case e.PolyFillType.pftNonZero:return r.WindCnt2===0;case e.PolyFillType.pftPositive:return r.WindCnt2<=0;default:return r.WindCnt2>=0}else switch(d){case e.PolyFillType.pftEvenOdd:case e.PolyFillType.pftNonZero:return r.WindCnt2!==0;case e.PolyFillType.pftPositive:return r.WindCnt2>0;default:return r.WindCnt2<0}case e.ClipType.ctXor:if(r.WindDelta===0)switch(d){case e.PolyFillType.pftEvenOdd:case e.PolyFillType.pftNonZero:return r.WindCnt2===0;case e.PolyFillType.pftPositive:return r.WindCnt2<=0;default:return r.WindCnt2>=0}else return!0}return!0},e.Clipper.prototype.SetWindingCount=function(r){for(var a=r.PrevInAEL;a!==null&&(a.PolyTyp!==r.PolyTyp||a.WindDelta===0);)a=a.PrevInAEL;if(a===null){var d=r.PolyTyp===e.PolyType.ptSubject?this.m_SubjFillType:this.m_ClipFillType;r.WindDelta===0?r.WindCnt=d===e.PolyFillType.pftNegative?-1:1:r.WindCnt=r.WindDelta,r.WindCnt2=0,a=this.m_ActiveEdges}else if(r.WindDelta===0&&this.m_ClipType!==e.ClipType.ctUnion)r.WindCnt=1,r.WindCnt2=a.WindCnt2,a=a.NextInAEL;else if(this.IsEvenOddFillType(r)){if(r.WindDelta===0){for(var v=!0,M=a.PrevInAEL;M!==null;)M.PolyTyp===a.PolyTyp&&M.WindDelta!==0&&(v=!v),M=M.PrevInAEL;r.WindCnt=v?0:1}else r.WindCnt=r.WindDelta;r.WindCnt2=a.WindCnt2,a=a.NextInAEL}else a.WindCnt*a.WindDelta<0?Math.abs(a.WindCnt)>1?a.WindDelta*r.WindDelta<0?r.WindCnt=a.WindCnt:r.WindCnt=a.WindCnt+r.WindDelta:r.WindCnt=r.WindDelta===0?1:r.WindDelta:r.WindDelta===0?r.WindCnt=a.WindCnt<0?a.WindCnt-1:a.WindCnt+1:a.WindDelta*r.WindDelta<0?r.WindCnt=a.WindCnt:r.WindCnt=a.WindCnt+r.WindDelta,r.WindCnt2=a.WindCnt2,a=a.NextInAEL;if(this.IsEvenOddAltFillType(r))for(;a!==r;)a.WindDelta!==0&&(r.WindCnt2=r.WindCnt2===0?1:0),a=a.NextInAEL;else for(;a!==r;)r.WindCnt2+=a.WindDelta,a=a.NextInAEL},e.Clipper.prototype.AddEdgeToSEL=function(r){this.m_SortedEdges===null?(this.m_SortedEdges=r,r.PrevInSEL=null,r.NextInSEL=null):(r.NextInSEL=this.m_SortedEdges,r.PrevInSEL=null,this.m_SortedEdges.PrevInSEL=r,this.m_SortedEdges=r)},e.Clipper.prototype.PopEdgeFromSEL=function(r){if(r.v=this.m_SortedEdges,r.v===null)return!1;var a=r.v;return this.m_SortedEdges=r.v.NextInSEL,this.m_SortedEdges!==null&&(this.m_SortedEdges.PrevInSEL=null),a.NextInSEL=null,a.PrevInSEL=null,!0},e.Clipper.prototype.CopyAELToSEL=function(){var r=this.m_ActiveEdges;for(this.m_SortedEdges=r;r!==null;)r.PrevInSEL=r.PrevInAEL,r.NextInSEL=r.NextInAEL,r=r.NextInAEL},e.Clipper.prototype.SwapPositionsInSEL=function(r,a){if(!(r.NextInSEL===null&&r.PrevInSEL===null)&&!(a.NextInSEL===null&&a.PrevInSEL===null)){if(r.NextInSEL===a){var d=a.NextInSEL;d!==null&&(d.PrevInSEL=r);var v=r.PrevInSEL;v!==null&&(v.NextInSEL=a),a.PrevInSEL=v,a.NextInSEL=r,r.PrevInSEL=a,r.NextInSEL=d}else if(a.NextInSEL===r){var d=r.NextInSEL;d!==null&&(d.PrevInSEL=a);var v=a.PrevInSEL;v!==null&&(v.NextInSEL=r),r.PrevInSEL=v,r.NextInSEL=a,a.PrevInSEL=r,a.NextInSEL=d}else{var d=r.NextInSEL,v=r.PrevInSEL;r.NextInSEL=a.NextInSEL,r.NextInSEL!==null&&(r.NextInSEL.PrevInSEL=r),r.PrevInSEL=a.PrevInSEL,r.PrevInSEL!==null&&(r.PrevInSEL.NextInSEL=r),a.NextInSEL=d,a.NextInSEL!==null&&(a.NextInSEL.PrevInSEL=a),a.PrevInSEL=v,a.PrevInSEL!==null&&(a.PrevInSEL.NextInSEL=a)}r.PrevInSEL===null?this.m_SortedEdges=r:a.PrevInSEL===null&&(this.m_SortedEdges=a)}},e.Clipper.prototype.AddLocalMaxPoly=function(r,a,d){this.AddOutPt(r,d),a.WindDelta===0&&this.AddOutPt(a,d),r.OutIdx===a.OutIdx?(r.OutIdx=-1,a.OutIdx=-1):r.OutIdx<a.OutIdx?this.AppendPolygon(r,a):this.AppendPolygon(a,r)},e.Clipper.prototype.AddLocalMinPoly=function(r,a,d){var v,M,R;if(e.ClipperBase.IsHorizontal(a)||r.Dx>a.Dx?(v=this.AddOutPt(r,d),a.OutIdx=r.OutIdx,r.Side=e.EdgeSide.esLeft,a.Side=e.EdgeSide.esRight,M=r,M.PrevInAEL===a?R=a.PrevInAEL:R=M.PrevInAEL):(v=this.AddOutPt(a,d),r.OutIdx=a.OutIdx,r.Side=e.EdgeSide.esRight,a.Side=e.EdgeSide.esLeft,M=a,M.PrevInAEL===r?R=r.PrevInAEL:R=M.PrevInAEL),R!==null&&R.OutIdx>=0&&R.Top.Y<d.Y&&M.Top.Y<d.Y){var O=e.Clipper.TopX(R,d.Y),U=e.Clipper.TopX(M,d.Y);if(O===U&&M.WindDelta!==0&&R.WindDelta!==0&&e.ClipperBase.SlopesEqual5(new e.IntPoint2(O,d.Y),R.Top,new e.IntPoint2(U,d.Y),M.Top,this.m_UseFullRange)){var k=this.AddOutPt(R,d);this.AddJoin(v,k,M.Top)}}return v},e.Clipper.prototype.AddOutPt=function(r,a){if(r.OutIdx<0){var d=this.CreateOutRec();d.IsOpen=r.WindDelta===0;var v=new e.OutPt;return d.Pts=v,v.Idx=d.Idx,v.Pt.X=a.X,v.Pt.Y=a.Y,e.use_xyz&&(v.Pt.Z=a.Z),v.Next=v,v.Prev=v,d.IsOpen||this.SetHoleState(r,d),r.OutIdx=d.Idx,v}else{var d=this.m_PolyOuts[r.OutIdx],M=d.Pts,R=r.Side===e.EdgeSide.esLeft;if(R&&e.IntPoint.op_Equality(a,M.Pt))return M;if(!R&&e.IntPoint.op_Equality(a,M.Prev.Pt))return M.Prev;var v=new e.OutPt;return v.Idx=d.Idx,v.Pt.X=a.X,v.Pt.Y=a.Y,e.use_xyz&&(v.Pt.Z=a.Z),v.Next=M,v.Prev=M.Prev,v.Prev.Next=v,M.Prev=v,R&&(d.Pts=v),v}},e.Clipper.prototype.GetLastOutPt=function(r){var a=this.m_PolyOuts[r.OutIdx];return r.Side===e.EdgeSide.esLeft?a.Pts:a.Pts.Prev},e.Clipper.prototype.SwapPoints=function(r,a){var d=new e.IntPoint1(r.Value);r.Value.X=a.Value.X,r.Value.Y=a.Value.Y,e.use_xyz&&(r.Value.Z=a.Value.Z),a.Value.X=d.X,a.Value.Y=d.Y,e.use_xyz&&(a.Value.Z=d.Z)},e.Clipper.prototype.HorzSegmentsOverlap=function(r,a,d,v){var M;return r>a&&(M=r,r=a,a=M),d>v&&(M=d,d=v,v=M),r<v&&d<a},e.Clipper.prototype.SetHoleState=function(r,a){for(var d=r.PrevInAEL,v=null;d!==null;)d.OutIdx>=0&&d.WindDelta!==0&&(v===null?v=d:v.OutIdx===d.OutIdx&&(v=null)),d=d.PrevInAEL;v===null?(a.FirstLeft=null,a.IsHole=!1):(a.FirstLeft=this.m_PolyOuts[v.OutIdx],a.IsHole=!a.FirstLeft.IsHole)},e.Clipper.prototype.GetDx=function(r,a){return r.Y===a.Y?e.ClipperBase.horizontal:(a.X-r.X)/(a.Y-r.Y)},e.Clipper.prototype.FirstIsBottomPt=function(r,a){for(var d=r.Prev;e.IntPoint.op_Equality(d.Pt,r.Pt)&&d!==r;)d=d.Prev;var v=Math.abs(this.GetDx(r.Pt,d.Pt));for(d=r.Next;e.IntPoint.op_Equality(d.Pt,r.Pt)&&d!==r;)d=d.Next;var M=Math.abs(this.GetDx(r.Pt,d.Pt));for(d=a.Prev;e.IntPoint.op_Equality(d.Pt,a.Pt)&&d!==a;)d=d.Prev;var R=Math.abs(this.GetDx(a.Pt,d.Pt));for(d=a.Next;e.IntPoint.op_Equality(d.Pt,a.Pt)&&d!==a;)d=d.Next;var O=Math.abs(this.GetDx(a.Pt,d.Pt));return Math.max(v,M)===Math.max(R,O)&&Math.min(v,M)===Math.min(R,O)?this.Area(r)>0:v>=R&&v>=O||M>=R&&M>=O},e.Clipper.prototype.GetBottomPt=function(r){for(var a=null,d=r.Next;d!==r;)d.Pt.Y>r.Pt.Y?(r=d,a=null):d.Pt.Y===r.Pt.Y&&d.Pt.X<=r.Pt.X&&(d.Pt.X<r.Pt.X?(a=null,r=d):d.Next!==r&&d.Prev!==r&&(a=d)),d=d.Next;if(a!==null)for(;a!==d;)for(this.FirstIsBottomPt(d,a)||(r=a),a=a.Next;e.IntPoint.op_Inequality(a.Pt,r.Pt);)a=a.Next;return r},e.Clipper.prototype.GetLowermostRec=function(r,a){r.BottomPt===null&&(r.BottomPt=this.GetBottomPt(r.Pts)),a.BottomPt===null&&(a.BottomPt=this.GetBottomPt(a.Pts));var d=r.BottomPt,v=a.BottomPt;return d.Pt.Y>v.Pt.Y?r:d.Pt.Y<v.Pt.Y?a:d.Pt.X<v.Pt.X?r:d.Pt.X>v.Pt.X||d.Next===d?a:v.Next===v||this.FirstIsBottomPt(d,v)?r:a},e.Clipper.prototype.OutRec1RightOfOutRec2=function(r,a){do if(r=r.FirstLeft,r===a)return!0;while(r!==null);return!1},e.Clipper.prototype.GetOutRec=function(r){for(var a=this.m_PolyOuts[r];a!==this.m_PolyOuts[a.Idx];)a=this.m_PolyOuts[a.Idx];return a},e.Clipper.prototype.AppendPolygon=function(r,a){var d=this.m_PolyOuts[r.OutIdx],v=this.m_PolyOuts[a.OutIdx],M;this.OutRec1RightOfOutRec2(d,v)?M=v:this.OutRec1RightOfOutRec2(v,d)?M=d:M=this.GetLowermostRec(d,v);var R=d.Pts,O=R.Prev,U=v.Pts,k=U.Prev;r.Side===e.EdgeSide.esLeft?a.Side===e.EdgeSide.esLeft?(this.ReversePolyPtLinks(U),U.Next=R,R.Prev=U,O.Next=k,k.Prev=O,d.Pts=k):(k.Next=R,R.Prev=k,U.Prev=O,O.Next=U,d.Pts=U):a.Side===e.EdgeSide.esRight?(this.ReversePolyPtLinks(U),O.Next=k,k.Prev=O,U.Next=R,R.Prev=U):(O.Next=U,U.Prev=O,R.Prev=k,k.Next=R),d.BottomPt=null,M===v&&(v.FirstLeft!==d&&(d.FirstLeft=v.FirstLeft),d.IsHole=v.IsHole),v.Pts=null,v.BottomPt=null,v.FirstLeft=d;var V=r.OutIdx,W=a.OutIdx;r.OutIdx=-1,a.OutIdx=-1;for(var G=this.m_ActiveEdges;G!==null;){if(G.OutIdx===W){G.OutIdx=V,G.Side=r.Side;break}G=G.NextInAEL}v.Idx=d.Idx},e.Clipper.prototype.ReversePolyPtLinks=function(r){if(r!==null){var a,d;a=r;do d=a.Next,a.Next=a.Prev,a.Prev=d,a=d;while(a!==r)}},e.Clipper.SwapSides=function(r,a){var d=r.Side;r.Side=a.Side,a.Side=d},e.Clipper.SwapPolyIndexes=function(r,a){var d=r.OutIdx;r.OutIdx=a.OutIdx,a.OutIdx=d},e.Clipper.prototype.IntersectEdges=function(r,a,d){var v=r.OutIdx>=0,M=a.OutIdx>=0;if(e.use_xyz&&this.SetZ(d,r,a),e.use_lines&&(r.WindDelta===0||a.WindDelta===0)){if(r.WindDelta===0&&a.WindDelta===0)return;r.PolyTyp===a.PolyTyp&&r.WindDelta!==a.WindDelta&&this.m_ClipType===e.ClipType.ctUnion?r.WindDelta===0?M&&(this.AddOutPt(r,d),v&&(r.OutIdx=-1)):v&&(this.AddOutPt(a,d),M&&(a.OutIdx=-1)):r.PolyTyp!==a.PolyTyp&&(r.WindDelta===0&&Math.abs(a.WindCnt)===1&&(this.m_ClipType!==e.ClipType.ctUnion||a.WindCnt2===0)?(this.AddOutPt(r,d),v&&(r.OutIdx=-1)):a.WindDelta===0&&Math.abs(r.WindCnt)===1&&(this.m_ClipType!==e.ClipType.ctUnion||r.WindCnt2===0)&&(this.AddOutPt(a,d),M&&(a.OutIdx=-1)));return}if(r.PolyTyp===a.PolyTyp)if(this.IsEvenOddFillType(r)){var R=r.WindCnt;r.WindCnt=a.WindCnt,a.WindCnt=R}else r.WindCnt+a.WindDelta===0?r.WindCnt=-r.WindCnt:r.WindCnt+=a.WindDelta,a.WindCnt-r.WindDelta===0?a.WindCnt=-a.WindCnt:a.WindCnt-=r.WindDelta;else this.IsEvenOddFillType(a)?r.WindCnt2=r.WindCnt2===0?1:0:r.WindCnt2+=a.WindDelta,this.IsEvenOddFillType(r)?a.WindCnt2=a.WindCnt2===0?1:0:a.WindCnt2-=r.WindDelta;var O,U,k,V;r.PolyTyp===e.PolyType.ptSubject?(O=this.m_SubjFillType,k=this.m_ClipFillType):(O=this.m_ClipFillType,k=this.m_SubjFillType),a.PolyTyp===e.PolyType.ptSubject?(U=this.m_SubjFillType,V=this.m_ClipFillType):(U=this.m_ClipFillType,V=this.m_SubjFillType);var W,G;switch(O){case e.PolyFillType.pftPositive:W=r.WindCnt;break;case e.PolyFillType.pftNegative:W=-r.WindCnt;break;default:W=Math.abs(r.WindCnt);break}switch(U){case e.PolyFillType.pftPositive:G=a.WindCnt;break;case e.PolyFillType.pftNegative:G=-a.WindCnt;break;default:G=Math.abs(a.WindCnt);break}if(v&&M)W!==0&&W!==1||G!==0&&G!==1||r.PolyTyp!==a.PolyTyp&&this.m_ClipType!==e.ClipType.ctXor?this.AddLocalMaxPoly(r,a,d):(this.AddOutPt(r,d),this.AddOutPt(a,d),e.Clipper.SwapSides(r,a),e.Clipper.SwapPolyIndexes(r,a));else if(v)(G===0||G===1)&&(this.AddOutPt(r,d),e.Clipper.SwapSides(r,a),e.Clipper.SwapPolyIndexes(r,a));else if(M)(W===0||W===1)&&(this.AddOutPt(a,d),e.Clipper.SwapSides(r,a),e.Clipper.SwapPolyIndexes(r,a));else if((W===0||W===1)&&(G===0||G===1)){var Z,it;switch(k){case e.PolyFillType.pftPositive:Z=r.WindCnt2;break;case e.PolyFillType.pftNegative:Z=-r.WindCnt2;break;default:Z=Math.abs(r.WindCnt2);break}switch(V){case e.PolyFillType.pftPositive:it=a.WindCnt2;break;case e.PolyFillType.pftNegative:it=-a.WindCnt2;break;default:it=Math.abs(a.WindCnt2);break}if(r.PolyTyp!==a.PolyTyp)this.AddLocalMinPoly(r,a,d);else if(W===1&&G===1)switch(this.m_ClipType){case e.ClipType.ctIntersection:Z>0&&it>0&&this.AddLocalMinPoly(r,a,d);break;case e.ClipType.ctUnion:Z<=0&&it<=0&&this.AddLocalMinPoly(r,a,d);break;case e.ClipType.ctDifference:(r.PolyTyp===e.PolyType.ptClip&&Z>0&&it>0||r.PolyTyp===e.PolyType.ptSubject&&Z<=0&&it<=0)&&this.AddLocalMinPoly(r,a,d);break;case e.ClipType.ctXor:this.AddLocalMinPoly(r,a,d);break}else e.Clipper.SwapSides(r,a)}},e.Clipper.prototype.DeleteFromSEL=function(r){var a=r.PrevInSEL,d=r.NextInSEL;a===null&&d===null&&r!==this.m_SortedEdges||(a!==null?a.NextInSEL=d:this.m_SortedEdges=d,d!==null&&(d.PrevInSEL=a),r.NextInSEL=null,r.PrevInSEL=null)},e.Clipper.prototype.ProcessHorizontals=function(){for(var r={};this.PopEdgeFromSEL(r);)this.ProcessHorizontal(r.v)},e.Clipper.prototype.GetHorzDirection=function(r,a){r.Bot.X<r.Top.X?(a.Left=r.Bot.X,a.Right=r.Top.X,a.Dir=e.Direction.dLeftToRight):(a.Left=r.Top.X,a.Right=r.Bot.X,a.Dir=e.Direction.dRightToLeft)},e.Clipper.prototype.ProcessHorizontal=function(r){var a={Dir:null,Left:null,Right:null};this.GetHorzDirection(r,a);for(var d=a.Dir,v=a.Left,M=a.Right,R=r.WindDelta===0,O=r,U=null;O.NextInLML!==null&&e.ClipperBase.IsHorizontal(O.NextInLML);)O=O.NextInLML;O.NextInLML===null&&(U=this.GetMaximaPair(O));var k=this.m_Maxima;if(k!==null)if(d===e.Direction.dLeftToRight){for(;k!==null&&k.X<=r.Bot.X;)k=k.Next;k!==null&&k.X>=O.Top.X&&(k=null)}else{for(;k.Next!==null&&k.Next.X<r.Bot.X;)k=k.Next;k.X<=O.Top.X&&(k=null)}for(var V=null;;){for(var W=r===O,G=this.GetNextInAEL(r,d);G!==null;){if(k!==null)if(d===e.Direction.dLeftToRight)for(;k!==null&&k.X<G.Curr.X;)r.OutIdx>=0&&!R&&this.AddOutPt(r,new e.IntPoint2(k.X,r.Bot.Y)),k=k.Next;else for(;k!==null&&k.X>G.Curr.X;)r.OutIdx>=0&&!R&&this.AddOutPt(r,new e.IntPoint2(k.X,r.Bot.Y)),k=k.Prev;if(d===e.Direction.dLeftToRight&&G.Curr.X>M||d===e.Direction.dRightToLeft&&G.Curr.X<v||G.Curr.X===r.Top.X&&r.NextInLML!==null&&G.Dx<r.NextInLML.Dx)break;if(r.OutIdx>=0&&!R){e.use_xyz&&(d===e.Direction.dLeftToRight?this.SetZ(G.Curr,r,G):this.SetZ(G.Curr,G,r)),V=this.AddOutPt(r,G.Curr);for(var Z=this.m_SortedEdges;Z!==null;){if(Z.OutIdx>=0&&this.HorzSegmentsOverlap(r.Bot.X,r.Top.X,Z.Bot.X,Z.Top.X)){var it=this.GetLastOutPt(Z);this.AddJoin(it,V,Z.Top)}Z=Z.NextInSEL}this.AddGhostJoin(V,r.Bot)}if(G===U&&W){r.OutIdx>=0&&this.AddLocalMaxPoly(r,U,r.Top),this.DeleteFromAEL(r),this.DeleteFromAEL(U);return}if(d===e.Direction.dLeftToRight){var pt=new e.IntPoint2(G.Curr.X,r.Curr.Y);this.IntersectEdges(r,G,pt)}else{var pt=new e.IntPoint2(G.Curr.X,r.Curr.Y);this.IntersectEdges(G,r,pt)}var mt=this.GetNextInAEL(G,d);this.SwapPositionsInAEL(r,G),G=mt}if(r.NextInLML===null||!e.ClipperBase.IsHorizontal(r.NextInLML))break;r=this.UpdateEdgeIntoAEL(r),r.OutIdx>=0&&this.AddOutPt(r,r.Bot),a={Dir:d,Left:v,Right:M},this.GetHorzDirection(r,a),d=a.Dir,v=a.Left,M=a.Right}if(r.OutIdx>=0&&V===null){V=this.GetLastOutPt(r);for(var Z=this.m_SortedEdges;Z!==null;){if(Z.OutIdx>=0&&this.HorzSegmentsOverlap(r.Bot.X,r.Top.X,Z.Bot.X,Z.Top.X)){var it=this.GetLastOutPt(Z);this.AddJoin(it,V,Z.Top)}Z=Z.NextInSEL}this.AddGhostJoin(V,r.Top)}if(r.NextInLML!==null)if(r.OutIdx>=0){if(V=this.AddOutPt(r,r.Top),r=this.UpdateEdgeIntoAEL(r),r.WindDelta===0)return;var Dt=r.PrevInAEL,mt=r.NextInAEL;if(Dt!==null&&Dt.Curr.X===r.Bot.X&&Dt.Curr.Y===r.Bot.Y&&Dt.WindDelta===0&&Dt.OutIdx>=0&&Dt.Curr.Y>Dt.Top.Y&&e.ClipperBase.SlopesEqual3(r,Dt,this.m_UseFullRange)){var it=this.AddOutPt(Dt,r.Bot);this.AddJoin(V,it,r.Top)}else if(mt!==null&&mt.Curr.X===r.Bot.X&&mt.Curr.Y===r.Bot.Y&&mt.WindDelta!==0&&mt.OutIdx>=0&&mt.Curr.Y>mt.Top.Y&&e.ClipperBase.SlopesEqual3(r,mt,this.m_UseFullRange)){var it=this.AddOutPt(mt,r.Bot);this.AddJoin(V,it,r.Top)}}else r=this.UpdateEdgeIntoAEL(r);else r.OutIdx>=0&&this.AddOutPt(r,r.Top),this.DeleteFromAEL(r)},e.Clipper.prototype.GetNextInAEL=function(r,a){return a===e.Direction.dLeftToRight?r.NextInAEL:r.PrevInAEL},e.Clipper.prototype.IsMinima=function(r){return r!==null&&r.Prev.NextInLML!==r&&r.Next.NextInLML!==r},e.Clipper.prototype.IsMaxima=function(r,a){return r!==null&&r.Top.Y===a&&r.NextInLML===null},e.Clipper.prototype.IsIntermediate=function(r,a){return r.Top.Y===a&&r.NextInLML!==null},e.Clipper.prototype.GetMaximaPair=function(r){return e.IntPoint.op_Equality(r.Next.Top,r.Top)&&r.Next.NextInLML===null?r.Next:e.IntPoint.op_Equality(r.Prev.Top,r.Top)&&r.Prev.NextInLML===null?r.Prev:null},e.Clipper.prototype.GetMaximaPairEx=function(r){var a=this.GetMaximaPair(r);return a===null||a.OutIdx===e.ClipperBase.Skip||a.NextInAEL===a.PrevInAEL&&!e.ClipperBase.IsHorizontal(a)?null:a},e.Clipper.prototype.ProcessIntersections=function(r){if(this.m_ActiveEdges===null)return!0;try{if(this.BuildIntersectList(r),this.m_IntersectList.length===0)return!0;if(this.m_IntersectList.length===1||this.FixupIntersectionOrder())this.ProcessIntersectList();else return!1}catch{this.m_SortedEdges=null,this.m_IntersectList.length=0,e.Error("ProcessIntersections error")}return this.m_SortedEdges=null,!0},e.Clipper.prototype.BuildIntersectList=function(r){if(this.m_ActiveEdges!==null){var a=this.m_ActiveEdges;for(this.m_SortedEdges=a;a!==null;)a.PrevInSEL=a.PrevInAEL,a.NextInSEL=a.NextInAEL,a.Curr.X=e.Clipper.TopX(a,r),a=a.NextInAEL;for(var d=!0;d&&this.m_SortedEdges!==null;){for(d=!1,a=this.m_SortedEdges;a.NextInSEL!==null;){var v=a.NextInSEL,M=new e.IntPoint0;if(a.Curr.X>v.Curr.X){this.IntersectPoint(a,v,M),M.Y<r&&(M=new e.IntPoint2(e.Clipper.TopX(a,r),r));var R=new e.IntersectNode;R.Edge1=a,R.Edge2=v,R.Pt.X=M.X,R.Pt.Y=M.Y,e.use_xyz&&(R.Pt.Z=M.Z),this.m_IntersectList.push(R),this.SwapPositionsInSEL(a,v),d=!0}else a=v}if(a.PrevInSEL!==null)a.PrevInSEL.NextInSEL=null;else break}this.m_SortedEdges=null}},e.Clipper.prototype.EdgesAdjacent=function(r){return r.Edge1.NextInSEL===r.Edge2||r.Edge1.PrevInSEL===r.Edge2},e.Clipper.IntersectNodeSort=function(r,a){return a.Pt.Y-r.Pt.Y},e.Clipper.prototype.FixupIntersectionOrder=function(){this.m_IntersectList.sort(this.m_IntersectNodeComparer),this.CopyAELToSEL();for(var r=this.m_IntersectList.length,a=0;a<r;a++){if(!this.EdgesAdjacent(this.m_IntersectList[a])){for(var d=a+1;d<r&&!this.EdgesAdjacent(this.m_IntersectList[d]);)d++;if(d===r)return!1;var v=this.m_IntersectList[a];this.m_IntersectList[a]=this.m_IntersectList[d],this.m_IntersectList[d]=v}this.SwapPositionsInSEL(this.m_IntersectList[a].Edge1,this.m_IntersectList[a].Edge2)}return!0},e.Clipper.prototype.ProcessIntersectList=function(){for(var r=0,a=this.m_IntersectList.length;r<a;r++){var d=this.m_IntersectList[r];this.IntersectEdges(d.Edge1,d.Edge2,d.Pt),this.SwapPositionsInAEL(d.Edge1,d.Edge2)}this.m_IntersectList.length=0};var Fd=function(r){return r<0?Math.ceil(r-.5):Math.round(r)},Bd=function(r){return r<0?Math.ceil(r-.5):Math.floor(r+.5)},Ud=function(r){return r<0?-Math.round(Math.abs(r)):Math.round(r)},kd=function(r){return r<0?(r-=.5,r<-2147483648?Math.ceil(r):r|0):(r+=.5,r>2147483647?Math.floor(r):r|0)};s.msie?e.Clipper.Round=Fd:s.chromium?e.Clipper.Round=Ud:s.safari?e.Clipper.Round=kd:e.Clipper.Round=Bd,e.Clipper.TopX=function(r,a){return a===r.Top.Y?r.Top.X:r.Bot.X+e.Clipper.Round(r.Dx*(a-r.Bot.Y))},e.Clipper.prototype.IntersectPoint=function(r,a,d){d.X=0,d.Y=0;var v,M;if(r.Dx===a.Dx){d.Y=r.Curr.Y,d.X=e.Clipper.TopX(r,d.Y);return}if(r.Delta.X===0)d.X=r.Bot.X,e.ClipperBase.IsHorizontal(a)?d.Y=a.Bot.Y:(M=a.Bot.Y-a.Bot.X/a.Dx,d.Y=e.Clipper.Round(d.X/a.Dx+M));else if(a.Delta.X===0)d.X=a.Bot.X,e.ClipperBase.IsHorizontal(r)?d.Y=r.Bot.Y:(v=r.Bot.Y-r.Bot.X/r.Dx,d.Y=e.Clipper.Round(d.X/r.Dx+v));else{v=r.Bot.X-r.Bot.Y*r.Dx,M=a.Bot.X-a.Bot.Y*a.Dx;var R=(M-v)/(r.Dx-a.Dx);d.Y=e.Clipper.Round(R),Math.abs(r.Dx)<Math.abs(a.Dx)?d.X=e.Clipper.Round(r.Dx*R+v):d.X=e.Clipper.Round(a.Dx*R+M)}if(d.Y<r.Top.Y||d.Y<a.Top.Y){if(r.Top.Y>a.Top.Y)return d.Y=r.Top.Y,d.X=e.Clipper.TopX(a,r.Top.Y),d.X<r.Top.X;d.Y=a.Top.Y,Math.abs(r.Dx)<Math.abs(a.Dx)?d.X=e.Clipper.TopX(r,d.Y):d.X=e.Clipper.TopX(a,d.Y)}d.Y>r.Curr.Y&&(d.Y=r.Curr.Y,Math.abs(r.Dx)>Math.abs(a.Dx)?d.X=e.Clipper.TopX(a,d.Y):d.X=e.Clipper.TopX(r,d.Y))},e.Clipper.prototype.ProcessEdgesAtTopOfScanbeam=function(r){for(var a=this.m_ActiveEdges;a!==null;){var d=this.IsMaxima(a,r);if(d){var v=this.GetMaximaPairEx(a);d=v===null||!e.ClipperBase.IsHorizontal(v)}if(d){this.StrictlySimple&&this.InsertMaxima(a.Top.X);var M=a.PrevInAEL;this.DoMaxima(a),M===null?a=this.m_ActiveEdges:a=M.NextInAEL}else{if(this.IsIntermediate(a,r)&&e.ClipperBase.IsHorizontal(a.NextInLML)?(a=this.UpdateEdgeIntoAEL(a),a.OutIdx>=0&&this.AddOutPt(a,a.Bot),this.AddEdgeToSEL(a)):(a.Curr.X=e.Clipper.TopX(a,r),a.Curr.Y=r),e.use_xyz&&(a.Top.Y===r?a.Curr.Z=a.Top.Z:a.Bot.Y===r?a.Curr.Z=a.Bot.Z:a.Curr.Z=0),this.StrictlySimple){var M=a.PrevInAEL;if(a.OutIdx>=0&&a.WindDelta!==0&&M!==null&&M.OutIdx>=0&&M.Curr.X===a.Curr.X&&M.WindDelta!==0){var R=new e.IntPoint1(a.Curr);e.use_xyz&&this.SetZ(R,M,a);var O=this.AddOutPt(M,R),U=this.AddOutPt(a,R);this.AddJoin(O,U,R)}}a=a.NextInAEL}}for(this.ProcessHorizontals(),this.m_Maxima=null,a=this.m_ActiveEdges;a!==null;){if(this.IsIntermediate(a,r)){var O=null;a.OutIdx>=0&&(O=this.AddOutPt(a,a.Top)),a=this.UpdateEdgeIntoAEL(a);var M=a.PrevInAEL,k=a.NextInAEL;if(M!==null&&M.Curr.X===a.Bot.X&&M.Curr.Y===a.Bot.Y&&O!==null&&M.OutIdx>=0&&M.Curr.Y===M.Top.Y&&e.ClipperBase.SlopesEqual5(a.Curr,a.Top,M.Curr,M.Top,this.m_UseFullRange)&&a.WindDelta!==0&&M.WindDelta!==0){var U=this.AddOutPt(ePrev2,a.Bot);this.AddJoin(O,U,a.Top)}else if(k!==null&&k.Curr.X===a.Bot.X&&k.Curr.Y===a.Bot.Y&&O!==null&&k.OutIdx>=0&&k.Curr.Y===k.Top.Y&&e.ClipperBase.SlopesEqual5(a.Curr,a.Top,k.Curr,k.Top,this.m_UseFullRange)&&a.WindDelta!==0&&k.WindDelta!==0){var U=this.AddOutPt(k,a.Bot);this.AddJoin(O,U,a.Top)}}a=a.NextInAEL}},e.Clipper.prototype.DoMaxima=function(r){var a=this.GetMaximaPairEx(r);if(a===null){r.OutIdx>=0&&this.AddOutPt(r,r.Top),this.DeleteFromAEL(r);return}for(var d=r.NextInAEL;d!==null&&d!==a;)this.IntersectEdges(r,d,r.Top),this.SwapPositionsInAEL(r,d),d=r.NextInAEL;r.OutIdx===-1&&a.OutIdx===-1?(this.DeleteFromAEL(r),this.DeleteFromAEL(a)):r.OutIdx>=0&&a.OutIdx>=0?(r.OutIdx>=0&&this.AddLocalMaxPoly(r,a,r.Top),this.DeleteFromAEL(r),this.DeleteFromAEL(a)):e.use_lines&&r.WindDelta===0?(r.OutIdx>=0&&(this.AddOutPt(r,r.Top),r.OutIdx=e.ClipperBase.Unassigned),this.DeleteFromAEL(r),a.OutIdx>=0&&(this.AddOutPt(a,r.Top),a.OutIdx=e.ClipperBase.Unassigned),this.DeleteFromAEL(a)):e.Error("DoMaxima error")},e.Clipper.ReversePaths=function(r){for(var a=0,d=r.length;a<d;a++)r[a].reverse()},e.Clipper.Orientation=function(r){return e.Clipper.Area(r)>=0},e.Clipper.prototype.PointCount=function(r){if(r===null)return 0;var a=0,d=r;do a++,d=d.Next;while(d!==r);return a},e.Clipper.prototype.BuildResult=function(r){e.Clear(r);for(var a=0,d=this.m_PolyOuts.length;a<d;a++){var v=this.m_PolyOuts[a];if(v.Pts!==null){var M=v.Pts.Prev,R=this.PointCount(M);if(!(R<2)){for(var O=new Array(R),U=0;U<R;U++)O[U]=M.Pt,M=M.Prev;r.push(O)}}}},e.Clipper.prototype.BuildResult2=function(r){r.Clear();for(var a=0,d=this.m_PolyOuts.length;a<d;a++){var v=this.m_PolyOuts[a],M=this.PointCount(v.Pts);if(!(v.IsOpen&&M<2||!v.IsOpen&&M<3)){this.FixHoleLinkage(v);var R=new e.PolyNode;r.m_AllPolys.push(R),v.PolyNode=R,R.m_polygon.length=M;for(var O=v.Pts.Prev,U=0;U<M;U++)R.m_polygon[U]=O.Pt,O=O.Prev}}for(var a=0,d=this.m_PolyOuts.length;a<d;a++){var v=this.m_PolyOuts[a];v.PolyNode!==null&&(v.IsOpen?(v.PolyNode.IsOpen=!0,r.AddChild(v.PolyNode)):v.FirstLeft!==null&&v.FirstLeft.PolyNode!==null?v.FirstLeft.PolyNode.AddChild(v.PolyNode):r.AddChild(v.PolyNode))}},e.Clipper.prototype.FixupOutPolyline=function(r){for(var a=r.Pts,d=a.Prev;a!==d;)if(a=a.Next,e.IntPoint.op_Equality(a.Pt,a.Prev.Pt)){a===d&&(d=a.Prev);var v=a.Prev;v.Next=a.Next,a.Next.Prev=v,a=v}a===a.Prev&&(r.Pts=null)},e.Clipper.prototype.FixupOutPolygon=function(r){var a=null;r.BottomPt=null;for(var d=r.Pts,v=this.PreserveCollinear||this.StrictlySimple;;){if(d.Prev===d||d.Prev===d.Next){r.Pts=null;return}if(e.IntPoint.op_Equality(d.Pt,d.Next.Pt)||e.IntPoint.op_Equality(d.Pt,d.Prev.Pt)||e.ClipperBase.SlopesEqual4(d.Prev.Pt,d.Pt,d.Next.Pt,this.m_UseFullRange)&&(!v||!this.Pt2IsBetweenPt1AndPt3(d.Prev.Pt,d.Pt,d.Next.Pt)))a=null,d.Prev.Next=d.Next,d.Next.Prev=d.Prev,d=d.Prev;else{if(d===a)break;a===null&&(a=d),d=d.Next}}r.Pts=d},e.Clipper.prototype.DupOutPt=function(r,a){var d=new e.OutPt;return d.Pt.X=r.Pt.X,d.Pt.Y=r.Pt.Y,e.use_xyz&&(d.Pt.Z=r.Pt.Z),d.Idx=r.Idx,a?(d.Next=r.Next,d.Prev=r,r.Next.Prev=d,r.Next=d):(d.Prev=r.Prev,d.Next=r,r.Prev.Next=d,r.Prev=d),d},e.Clipper.prototype.GetOverlap=function(r,a,d,v,M){return r<a?d<v?(M.Left=Math.max(r,d),M.Right=Math.min(a,v)):(M.Left=Math.max(r,v),M.Right=Math.min(a,d)):d<v?(M.Left=Math.max(a,d),M.Right=Math.min(r,v)):(M.Left=Math.max(a,v),M.Right=Math.min(r,d)),M.Left<M.Right},e.Clipper.prototype.JoinHorz=function(r,a,d,v,M,R){var O=r.Pt.X>a.Pt.X?e.Direction.dRightToLeft:e.Direction.dLeftToRight,U=d.Pt.X>v.Pt.X?e.Direction.dRightToLeft:e.Direction.dLeftToRight;if(O===U)return!1;if(O===e.Direction.dLeftToRight){for(;r.Next.Pt.X<=M.X&&r.Next.Pt.X>=r.Pt.X&&r.Next.Pt.Y===M.Y;)r=r.Next;R&&r.Pt.X!==M.X&&(r=r.Next),a=this.DupOutPt(r,!R),e.IntPoint.op_Inequality(a.Pt,M)&&(r=a,r.Pt.X=M.X,r.Pt.Y=M.Y,e.use_xyz&&(r.Pt.Z=M.Z),a=this.DupOutPt(r,!R))}else{for(;r.Next.Pt.X>=M.X&&r.Next.Pt.X<=r.Pt.X&&r.Next.Pt.Y===M.Y;)r=r.Next;!R&&r.Pt.X!==M.X&&(r=r.Next),a=this.DupOutPt(r,R),e.IntPoint.op_Inequality(a.Pt,M)&&(r=a,r.Pt.X=M.X,r.Pt.Y=M.Y,e.use_xyz&&(r.Pt.Z=M.Z),a=this.DupOutPt(r,R))}if(U===e.Direction.dLeftToRight){for(;d.Next.Pt.X<=M.X&&d.Next.Pt.X>=d.Pt.X&&d.Next.Pt.Y===M.Y;)d=d.Next;R&&d.Pt.X!==M.X&&(d=d.Next),v=this.DupOutPt(d,!R),e.IntPoint.op_Inequality(v.Pt,M)&&(d=v,d.Pt.X=M.X,d.Pt.Y=M.Y,e.use_xyz&&(d.Pt.Z=M.Z),v=this.DupOutPt(d,!R))}else{for(;d.Next.Pt.X>=M.X&&d.Next.Pt.X<=d.Pt.X&&d.Next.Pt.Y===M.Y;)d=d.Next;!R&&d.Pt.X!==M.X&&(d=d.Next),v=this.DupOutPt(d,R),e.IntPoint.op_Inequality(v.Pt,M)&&(d=v,d.Pt.X=M.X,d.Pt.Y=M.Y,e.use_xyz&&(d.Pt.Z=M.Z),v=this.DupOutPt(d,R))}return O===e.Direction.dLeftToRight===R?(r.Prev=d,d.Next=r,a.Next=v,v.Prev=a):(r.Next=d,d.Prev=r,a.Prev=v,v.Next=a),!0},e.Clipper.prototype.JoinPoints=function(r,a,d){var v=r.OutPt1,M=new e.OutPt,R=r.OutPt2,O=new e.OutPt,U=r.OutPt1.Pt.Y===r.OffPt.Y;if(U&&e.IntPoint.op_Equality(r.OffPt,r.OutPt1.Pt)&&e.IntPoint.op_Equality(r.OffPt,r.OutPt2.Pt)){if(a!==d)return!1;for(M=r.OutPt1.Next;M!==v&&e.IntPoint.op_Equality(M.Pt,r.OffPt);)M=M.Next;var k=M.Pt.Y>r.OffPt.Y;for(O=r.OutPt2.Next;O!==R&&e.IntPoint.op_Equality(O.Pt,r.OffPt);)O=O.Next;var V=O.Pt.Y>r.OffPt.Y;return k===V?!1:k?(M=this.DupOutPt(v,!1),O=this.DupOutPt(R,!0),v.Prev=R,R.Next=v,M.Next=O,O.Prev=M,r.OutPt1=v,r.OutPt2=M,!0):(M=this.DupOutPt(v,!0),O=this.DupOutPt(R,!1),v.Next=R,R.Prev=v,M.Prev=O,O.Next=M,r.OutPt1=v,r.OutPt2=M,!0)}else if(U){for(M=v;v.Prev.Pt.Y===v.Pt.Y&&v.Prev!==M&&v.Prev!==R;)v=v.Prev;for(;M.Next.Pt.Y===M.Pt.Y&&M.Next!==v&&M.Next!==R;)M=M.Next;if(M.Next===v||M.Next===R)return!1;for(O=R;R.Prev.Pt.Y===R.Pt.Y&&R.Prev!==O&&R.Prev!==M;)R=R.Prev;for(;O.Next.Pt.Y===O.Pt.Y&&O.Next!==R&&O.Next!==v;)O=O.Next;if(O.Next===R||O.Next===v)return!1;var W={Left:null,Right:null};if(!this.GetOverlap(v.Pt.X,M.Pt.X,R.Pt.X,O.Pt.X,W))return!1;var G=W.Left,Z=W.Right,it=new e.IntPoint0,pt;return v.Pt.X>=G&&v.Pt.X<=Z?(it.X=v.Pt.X,it.Y=v.Pt.Y,e.use_xyz&&(it.Z=v.Pt.Z),pt=v.Pt.X>M.Pt.X):R.Pt.X>=G&&R.Pt.X<=Z?(it.X=R.Pt.X,it.Y=R.Pt.Y,e.use_xyz&&(it.Z=R.Pt.Z),pt=R.Pt.X>O.Pt.X):M.Pt.X>=G&&M.Pt.X<=Z?(it.X=M.Pt.X,it.Y=M.Pt.Y,e.use_xyz&&(it.Z=M.Pt.Z),pt=M.Pt.X>v.Pt.X):(it.X=O.Pt.X,it.Y=O.Pt.Y,e.use_xyz&&(it.Z=O.Pt.Z),pt=O.Pt.X>R.Pt.X),r.OutPt1=v,r.OutPt2=R,this.JoinHorz(v,M,R,O,it,pt)}else{for(M=v.Next;e.IntPoint.op_Equality(M.Pt,v.Pt)&&M!==v;)M=M.Next;var mt=M.Pt.Y>v.Pt.Y||!e.ClipperBase.SlopesEqual4(v.Pt,M.Pt,r.OffPt,this.m_UseFullRange);if(mt){for(M=v.Prev;e.IntPoint.op_Equality(M.Pt,v.Pt)&&M!==v;)M=M.Prev;if(M.Pt.Y>v.Pt.Y||!e.ClipperBase.SlopesEqual4(v.Pt,M.Pt,r.OffPt,this.m_UseFullRange))return!1}for(O=R.Next;e.IntPoint.op_Equality(O.Pt,R.Pt)&&O!==R;)O=O.Next;var Dt=O.Pt.Y>R.Pt.Y||!e.ClipperBase.SlopesEqual4(R.Pt,O.Pt,r.OffPt,this.m_UseFullRange);if(Dt){for(O=R.Prev;e.IntPoint.op_Equality(O.Pt,R.Pt)&&O!==R;)O=O.Prev;if(O.Pt.Y>R.Pt.Y||!e.ClipperBase.SlopesEqual4(R.Pt,O.Pt,r.OffPt,this.m_UseFullRange))return!1}return M===v||O===R||M===O||a===d&&mt===Dt?!1:mt?(M=this.DupOutPt(v,!1),O=this.DupOutPt(R,!0),v.Prev=R,R.Next=v,M.Next=O,O.Prev=M,r.OutPt1=v,r.OutPt2=M,!0):(M=this.DupOutPt(v,!0),O=this.DupOutPt(R,!1),v.Next=R,R.Prev=v,M.Prev=O,O.Next=M,r.OutPt1=v,r.OutPt2=M,!0)}},e.Clipper.GetBounds=function(r){for(var a=0,d=r.length;a<d&&r[a].length===0;)a++;if(a===d)return new e.IntRect(0,0,0,0);var v=new e.IntRect;for(v.left=r[a][0].X,v.right=v.left,v.top=r[a][0].Y,v.bottom=v.top;a<d;a++)for(var M=0,R=r[a].length;M<R;M++)r[a][M].X<v.left?v.left=r[a][M].X:r[a][M].X>v.right&&(v.right=r[a][M].X),r[a][M].Y<v.top?v.top=r[a][M].Y:r[a][M].Y>v.bottom&&(v.bottom=r[a][M].Y);return v},e.Clipper.prototype.GetBounds2=function(r){var a=r,d=new e.IntRect;for(d.left=r.Pt.X,d.right=r.Pt.X,d.top=r.Pt.Y,d.bottom=r.Pt.Y,r=r.Next;r!==a;)r.Pt.X<d.left&&(d.left=r.Pt.X),r.Pt.X>d.right&&(d.right=r.Pt.X),r.Pt.Y<d.top&&(d.top=r.Pt.Y),r.Pt.Y>d.bottom&&(d.bottom=r.Pt.Y),r=r.Next;return d},e.Clipper.PointInPolygon=function(r,a){var d=0,v=a.length;if(v<3)return 0;for(var M=a[0],R=1;R<=v;++R){var O=R===v?a[0]:a[R];if(O.Y===r.Y&&(O.X===r.X||M.Y===r.Y&&O.X>r.X==M.X<r.X))return-1;if(M.Y<r.Y!=O.Y<r.Y){if(M.X>=r.X)if(O.X>r.X)d=1-d;else{var U=(M.X-r.X)*(O.Y-r.Y)-(O.X-r.X)*(M.Y-r.Y);if(U===0)return-1;U>0==O.Y>M.Y&&(d=1-d)}else if(O.X>r.X){var U=(M.X-r.X)*(O.Y-r.Y)-(O.X-r.X)*(M.Y-r.Y);if(U===0)return-1;U>0==O.Y>M.Y&&(d=1-d)}}M=O}return d},e.Clipper.prototype.PointInPolygon=function(r,a){var d=0,v=a,M=r.X,R=r.Y,O=a.Pt.X,U=a.Pt.Y;do{a=a.Next;var k=a.Pt.X,V=a.Pt.Y;if(V===R&&(k===M||U===R&&k>M==O<M))return-1;if(U<R!=V<R){if(O>=M)if(k>M)d=1-d;else{var W=(O-M)*(V-R)-(k-M)*(U-R);if(W===0)return-1;W>0==V>U&&(d=1-d)}else if(k>M){var W=(O-M)*(V-R)-(k-M)*(U-R);if(W===0)return-1;W>0==V>U&&(d=1-d)}}O=k,U=V}while(v!==a);return d},e.Clipper.prototype.Poly2ContainsPoly1=function(r,a){var d=r;do{var v=this.PointInPolygon(d.Pt,a);if(v>=0)return v>0;d=d.Next}while(d!==r);return!0},e.Clipper.prototype.FixupFirstLefts1=function(r,a){for(var d,v,M=0,R=this.m_PolyOuts.length;M<R;M++)d=this.m_PolyOuts[M],v=e.Clipper.ParseFirstLeft(d.FirstLeft),d.Pts!==null&&v===r&&this.Poly2ContainsPoly1(d.Pts,a.Pts)&&(d.FirstLeft=a)},e.Clipper.prototype.FixupFirstLefts2=function(r,a){for(var d=a.FirstLeft,v,M,R=0,O=this.m_PolyOuts.length;R<O;R++)v=this.m_PolyOuts[R],!(v.Pts===null||v===a||v===r)&&(M=e.Clipper.ParseFirstLeft(v.FirstLeft),!(M!==d&&M!==r&&M!==a)&&(this.Poly2ContainsPoly1(v.Pts,r.Pts)?v.FirstLeft=r:this.Poly2ContainsPoly1(v.Pts,a.Pts)?v.FirstLeft=a:(v.FirstLeft===r||v.FirstLeft===a)&&(v.FirstLeft=d)))},e.Clipper.prototype.FixupFirstLefts3=function(r,a){for(var d,v,M=0,R=this.m_PolyOuts.length;M<R;M++)d=this.m_PolyOuts[M],v=e.Clipper.ParseFirstLeft(d.FirstLeft),d.Pts!==null&&v===r&&(d.FirstLeft=a)},e.Clipper.ParseFirstLeft=function(r){for(;r!==null&&r.Pts===null;)r=r.FirstLeft;return r},e.Clipper.prototype.JoinCommonEdges=function(){for(var r=0,a=this.m_Joins.length;r<a;r++){var d=this.m_Joins[r],v=this.GetOutRec(d.OutPt1.Idx),M=this.GetOutRec(d.OutPt2.Idx);if(!(v.Pts===null||M.Pts===null)&&!(v.IsOpen||M.IsOpen)){var R;v===M?R=v:this.OutRec1RightOfOutRec2(v,M)?R=M:this.OutRec1RightOfOutRec2(M,v)?R=v:R=this.GetLowermostRec(v,M),this.JoinPoints(d,v,M)&&(v===M?(v.Pts=d.OutPt1,v.BottomPt=null,M=this.CreateOutRec(),M.Pts=d.OutPt2,this.UpdateOutPtIdxs(M),this.Poly2ContainsPoly1(M.Pts,v.Pts)?(M.IsHole=!v.IsHole,M.FirstLeft=v,this.m_UsingPolyTree&&this.FixupFirstLefts2(M,v),(M.IsHole^this.ReverseSolution)==this.Area$1(M)>0&&this.ReversePolyPtLinks(M.Pts)):this.Poly2ContainsPoly1(v.Pts,M.Pts)?(M.IsHole=v.IsHole,v.IsHole=!M.IsHole,M.FirstLeft=v.FirstLeft,v.FirstLeft=M,this.m_UsingPolyTree&&this.FixupFirstLefts2(v,M),(v.IsHole^this.ReverseSolution)==this.Area$1(v)>0&&this.ReversePolyPtLinks(v.Pts)):(M.IsHole=v.IsHole,M.FirstLeft=v.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(v,M))):(M.Pts=null,M.BottomPt=null,M.Idx=v.Idx,v.IsHole=R.IsHole,R===M&&(v.FirstLeft=M.FirstLeft),M.FirstLeft=v,this.m_UsingPolyTree&&this.FixupFirstLefts3(M,v)))}}},e.Clipper.prototype.UpdateOutPtIdxs=function(r){var a=r.Pts;do a.Idx=r.Idx,a=a.Prev;while(a!==r.Pts)},e.Clipper.prototype.DoSimplePolygons=function(){for(var r=0;r<this.m_PolyOuts.length;){var a=this.m_PolyOuts[r++],d=a.Pts;if(!(d===null||a.IsOpen))do{for(var v=d.Next;v!==a.Pts;){if(e.IntPoint.op_Equality(d.Pt,v.Pt)&&v.Next!==d&&v.Prev!==d){var M=d.Prev,R=v.Prev;d.Prev=R,R.Next=d,v.Prev=M,M.Next=v,a.Pts=d;var O=this.CreateOutRec();O.Pts=v,this.UpdateOutPtIdxs(O),this.Poly2ContainsPoly1(O.Pts,a.Pts)?(O.IsHole=!a.IsHole,O.FirstLeft=a,this.m_UsingPolyTree&&this.FixupFirstLefts2(O,a)):this.Poly2ContainsPoly1(a.Pts,O.Pts)?(O.IsHole=a.IsHole,a.IsHole=!O.IsHole,O.FirstLeft=a.FirstLeft,a.FirstLeft=O,this.m_UsingPolyTree&&this.FixupFirstLefts2(a,O)):(O.IsHole=a.IsHole,O.FirstLeft=a.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(a,O)),v=d}v=v.Next}d=d.Next}while(d!==a.Pts)}},e.Clipper.Area=function(r){if(!Array.isArray(r))return 0;var a=r.length;if(a<3)return 0;for(var d=0,v=0,M=a-1;v<a;++v)d+=(r[M].X+r[v].X)*(r[M].Y-r[v].Y),M=v;return-d*.5},e.Clipper.prototype.Area=function(r){var a=r;if(r===null)return 0;var d=0;do d=d+(r.Prev.Pt.X+r.Pt.X)*(r.Prev.Pt.Y-r.Pt.Y),r=r.Next;while(r!==a);return d*.5},e.Clipper.prototype.Area$1=function(r){return this.Area(r.Pts)},e.Clipper.SimplifyPolygon=function(r,a){var d=new Array,v=new e.Clipper(0);return v.StrictlySimple=!0,v.AddPath(r,e.PolyType.ptSubject,!0),v.Execute(e.ClipType.ctUnion,d,a,a),d},e.Clipper.SimplifyPolygons=function(r,a){typeof a>"u"&&(a=e.PolyFillType.pftEvenOdd);var d=new Array,v=new e.Clipper(0);return v.StrictlySimple=!0,v.AddPaths(r,e.PolyType.ptSubject,!0),v.Execute(e.ClipType.ctUnion,d,a,a),d},e.Clipper.DistanceSqrd=function(r,a){var d=r.X-a.X,v=r.Y-a.Y;return d*d+v*v},e.Clipper.DistanceFromLineSqrd=function(r,a,d){var v=a.Y-d.Y,M=d.X-a.X,R=v*a.X+M*a.Y;return R=v*r.X+M*r.Y-R,R*R/(v*v+M*M)},e.Clipper.SlopesNearCollinear=function(r,a,d,v){return Math.abs(r.X-a.X)>Math.abs(r.Y-a.Y)?r.X>a.X==r.X<d.X?e.Clipper.DistanceFromLineSqrd(r,a,d)<v:a.X>r.X==a.X<d.X?e.Clipper.DistanceFromLineSqrd(a,r,d)<v:e.Clipper.DistanceFromLineSqrd(d,r,a)<v:r.Y>a.Y==r.Y<d.Y?e.Clipper.DistanceFromLineSqrd(r,a,d)<v:a.Y>r.Y==a.Y<d.Y?e.Clipper.DistanceFromLineSqrd(a,r,d)<v:e.Clipper.DistanceFromLineSqrd(d,r,a)<v},e.Clipper.PointsAreClose=function(r,a,d){var v=r.X-a.X,M=r.Y-a.Y;return v*v+M*M<=d},e.Clipper.ExcludeOp=function(r){var a=r.Prev;return a.Next=r.Next,r.Next.Prev=a,a.Idx=0,a},e.Clipper.CleanPolygon=function(r,a){typeof a>"u"&&(a=1.415);var d=r.length;if(d===0)return new Array;for(var v=new Array(d),M=0;M<d;++M)v[M]=new e.OutPt;for(var M=0;M<d;++M)v[M].Pt=r[M],v[M].Next=v[(M+1)%d],v[M].Next.Prev=v[M],v[M].Idx=0;for(var R=a*a,O=v[0];O.Idx===0&&O.Next!==O.Prev;)e.Clipper.PointsAreClose(O.Pt,O.Prev.Pt,R)?(O=e.Clipper.ExcludeOp(O),d--):e.Clipper.PointsAreClose(O.Prev.Pt,O.Next.Pt,R)?(e.Clipper.ExcludeOp(O.Next),O=e.Clipper.ExcludeOp(O),d-=2):e.Clipper.SlopesNearCollinear(O.Prev.Pt,O.Pt,O.Next.Pt,R)?(O=e.Clipper.ExcludeOp(O),d--):(O.Idx=1,O=O.Next);d<3&&(d=0);for(var U=new Array(d),M=0;M<d;++M)U[M]=new e.IntPoint1(O.Pt),O=O.Next;return v=null,U},e.Clipper.CleanPolygons=function(r,a){for(var d=new Array(r.length),v=0,M=r.length;v<M;v++)d[v]=e.Clipper.CleanPolygon(r[v],a);return d},e.Clipper.Minkowski=function(r,a,d,v){var M=v?1:0,R=r.length,O=a.length,U=new Array;if(d)for(var k=0;k<O;k++){for(var V=new Array(R),W=0,G=r.length,Z=r[W];W<G;W++,Z=r[W])V[W]=new e.IntPoint2(a[k].X+Z.X,a[k].Y+Z.Y);U.push(V)}else for(var k=0;k<O;k++){for(var V=new Array(R),W=0,G=r.length,Z=r[W];W<G;W++,Z=r[W])V[W]=new e.IntPoint2(a[k].X-Z.X,a[k].Y-Z.Y);U.push(V)}for(var it=new Array,k=0;k<O-1+M;k++)for(var W=0;W<R;W++){var pt=new Array;pt.push(U[k%O][W%R]),pt.push(U[(k+1)%O][W%R]),pt.push(U[(k+1)%O][(W+1)%R]),pt.push(U[k%O][(W+1)%R]),e.Clipper.Orientation(pt)||pt.reverse(),it.push(pt)}return it},e.Clipper.MinkowskiSum=function(r,a,d){if(a[0]instanceof Array){for(var M=a,O=new e.Paths,R=new e.Clipper,U=0;U<M.length;++U){var k=e.Clipper.Minkowski(r,M[U],!0,d);if(R.AddPaths(k,e.PolyType.ptSubject,!0),d){var v=e.Clipper.TranslatePath(M[U],r[0]);R.AddPath(v,e.PolyType.ptClip,!0)}}return R.Execute(e.ClipType.ctUnion,O,e.PolyFillType.pftNonZero,e.PolyFillType.pftNonZero),O}else{var v=a,M=e.Clipper.Minkowski(r,v,!0,d),R=new e.Clipper;return R.AddPaths(M,e.PolyType.ptSubject,!0),R.Execute(e.ClipType.ctUnion,M,e.PolyFillType.pftNonZero,e.PolyFillType.pftNonZero),M}},e.Clipper.TranslatePath=function(r,a){for(var d=new e.Path,v=0;v<r.length;v++)d.push(new e.IntPoint2(r[v].X+a.X,r[v].Y+a.Y));return d},e.Clipper.MinkowskiDiff=function(r,a){var d=e.Clipper.Minkowski(r,a,!1,!0),v=new e.Clipper;return v.AddPaths(d,e.PolyType.ptSubject,!0),v.Execute(e.ClipType.ctUnion,d,e.PolyFillType.pftNonZero,e.PolyFillType.pftNonZero),d},e.Clipper.PolyTreeToPaths=function(r){var a=new Array;return e.Clipper.AddPolyNodeToPaths(r,e.Clipper.NodeType.ntAny,a),a},e.Clipper.AddPolyNodeToPaths=function(r,a,d){var v=!0;switch(a){case e.Clipper.NodeType.ntOpen:return;case e.Clipper.NodeType.ntClosed:v=!r.IsOpen;break;default:break}r.m_polygon.length>0&&v&&d.push(r.m_polygon);for(var M=0,R=r.Childs(),O=R.length,U=R[M];M<O;M++,U=R[M])e.Clipper.AddPolyNodeToPaths(U,a,d)},e.Clipper.OpenPathsFromPolyTree=function(r){for(var a=new e.Paths,d=0,v=r.ChildCount();d<v;d++)r.Childs()[d].IsOpen&&a.push(r.Childs()[d].m_polygon);return a},e.Clipper.ClosedPathsFromPolyTree=function(r){var a=new e.Paths;return e.Clipper.AddPolyNodeToPaths(r,e.Clipper.NodeType.ntClosed,a),a},uc(e.Clipper,e.ClipperBase),e.Clipper.NodeType={ntAny:0,ntOpen:1,ntClosed:2},e.ClipperOffset=function(r,a){typeof r>"u"&&(r=2),typeof a>"u"&&(a=e.ClipperOffset.def_arc_tolerance),this.m_destPolys=new e.Paths,this.m_srcPoly=new e.Path,this.m_destPoly=new e.Path,this.m_normals=new Array,this.m_delta=0,this.m_sinA=0,this.m_sin=0,this.m_cos=0,this.m_miterLim=0,this.m_StepsPerRad=0,this.m_lowest=new e.IntPoint0,this.m_polyNodes=new e.PolyNode,this.MiterLimit=r,this.ArcTolerance=a,this.m_lowest.X=-1},e.ClipperOffset.two_pi=6.28318530717959,e.ClipperOffset.def_arc_tolerance=.25,e.ClipperOffset.prototype.Clear=function(){e.Clear(this.m_polyNodes.Childs()),this.m_lowest.X=-1},e.ClipperOffset.Round=e.Clipper.Round,e.ClipperOffset.prototype.AddPath=function(r,a,d){var v=r.length-1;if(!(v<0)){var M=new e.PolyNode;if(M.m_jointype=a,M.m_endtype=d,d===e.EndType.etClosedLine||d===e.EndType.etClosedPolygon)for(;v>0&&e.IntPoint.op_Equality(r[0],r[v]);)v--;M.m_polygon.push(r[0]);for(var R=0,O=0,U=1;U<=v;U++)e.IntPoint.op_Inequality(M.m_polygon[R],r[U])&&(R++,M.m_polygon.push(r[U]),(r[U].Y>M.m_polygon[O].Y||r[U].Y===M.m_polygon[O].Y&&r[U].X<M.m_polygon[O].X)&&(O=R));if(!(d===e.EndType.etClosedPolygon&&R<2)&&(this.m_polyNodes.AddChild(M),d===e.EndType.etClosedPolygon))if(this.m_lowest.X<0)this.m_lowest=new e.IntPoint2(this.m_polyNodes.ChildCount()-1,O);else{var k=this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];(M.m_polygon[O].Y>k.Y||M.m_polygon[O].Y===k.Y&&M.m_polygon[O].X<k.X)&&(this.m_lowest=new e.IntPoint2(this.m_polyNodes.ChildCount()-1,O))}}},e.ClipperOffset.prototype.AddPaths=function(r,a,d){for(var v=0,M=r.length;v<M;v++)this.AddPath(r[v],a,d)},e.ClipperOffset.prototype.FixOrientations=function(){if(this.m_lowest.X>=0&&!e.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon))for(var r=0;r<this.m_polyNodes.ChildCount();r++){var a=this.m_polyNodes.Childs()[r];(a.m_endtype===e.EndType.etClosedPolygon||a.m_endtype===e.EndType.etClosedLine&&e.Clipper.Orientation(a.m_polygon))&&a.m_polygon.reverse()}else for(var r=0;r<this.m_polyNodes.ChildCount();r++){var a=this.m_polyNodes.Childs()[r];a.m_endtype===e.EndType.etClosedLine&&!e.Clipper.Orientation(a.m_polygon)&&a.m_polygon.reverse()}},e.ClipperOffset.GetUnitNormal=function(r,a){var d=a.X-r.X,v=a.Y-r.Y;if(d===0&&v===0)return new e.DoublePoint2(0,0);var M=1/Math.sqrt(d*d+v*v);return d*=M,v*=M,new e.DoublePoint2(v,-d)},e.ClipperOffset.prototype.DoOffset=function(r){if(this.m_destPolys=new Array,this.m_delta=r,e.ClipperBase.near_zero(r)){for(var a=0;a<this.m_polyNodes.ChildCount();a++){var d=this.m_polyNodes.Childs()[a];d.m_endtype===e.EndType.etClosedPolygon&&this.m_destPolys.push(d.m_polygon)}return}this.MiterLimit>2?this.m_miterLim=2/(this.MiterLimit*this.MiterLimit):this.m_miterLim=.5;var v;this.ArcTolerance<=0?v=e.ClipperOffset.def_arc_tolerance:this.ArcTolerance>Math.abs(r)*e.ClipperOffset.def_arc_tolerance?v=Math.abs(r)*e.ClipperOffset.def_arc_tolerance:v=this.ArcTolerance;var M=3.14159265358979/Math.acos(1-v/Math.abs(r));this.m_sin=Math.sin(e.ClipperOffset.two_pi/M),this.m_cos=Math.cos(e.ClipperOffset.two_pi/M),this.m_StepsPerRad=M/e.ClipperOffset.two_pi,r<0&&(this.m_sin=-this.m_sin);for(var a=0;a<this.m_polyNodes.ChildCount();a++){var d=this.m_polyNodes.Childs()[a];this.m_srcPoly=d.m_polygon;var R=this.m_srcPoly.length;if(!(R===0||r<=0&&(R<3||d.m_endtype!==e.EndType.etClosedPolygon))){if(this.m_destPoly=new Array,R===1){if(d.m_jointype===e.JoinType.jtRound)for(var O=1,U=0,k=1;k<=M;k++){this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[0].X+O*r),e.ClipperOffset.Round(this.m_srcPoly[0].Y+U*r)));var V=O;O=O*this.m_cos-this.m_sin*U,U=V*this.m_sin+U*this.m_cos}else for(var O=-1,U=-1,k=0;k<4;++k)this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[0].X+O*r),e.ClipperOffset.Round(this.m_srcPoly[0].Y+U*r))),O<0?O=1:U<0?U=1:O=-1;this.m_destPolys.push(this.m_destPoly);continue}this.m_normals.length=0;for(var k=0;k<R-1;k++)this.m_normals.push(e.ClipperOffset.GetUnitNormal(this.m_srcPoly[k],this.m_srcPoly[k+1]));if(d.m_endtype===e.EndType.etClosedLine||d.m_endtype===e.EndType.etClosedPolygon?this.m_normals.push(e.ClipperOffset.GetUnitNormal(this.m_srcPoly[R-1],this.m_srcPoly[0])):this.m_normals.push(new e.DoublePoint1(this.m_normals[R-2])),d.m_endtype===e.EndType.etClosedPolygon){for(var W=R-1,k=0;k<R;k++)W=this.OffsetPoint(k,W,d.m_jointype);this.m_destPolys.push(this.m_destPoly)}else if(d.m_endtype===e.EndType.etClosedLine){for(var W=R-1,k=0;k<R;k++)W=this.OffsetPoint(k,W,d.m_jointype);this.m_destPolys.push(this.m_destPoly),this.m_destPoly=new Array;for(var G=this.m_normals[R-1],k=R-1;k>0;k--)this.m_normals[k]=new e.DoublePoint2(-this.m_normals[k-1].X,-this.m_normals[k-1].Y);this.m_normals[0]=new e.DoublePoint2(-G.X,-G.Y),W=0;for(var k=R-1;k>=0;k--)W=this.OffsetPoint(k,W,d.m_jointype);this.m_destPolys.push(this.m_destPoly)}else{for(var W=0,k=1;k<R-1;++k)W=this.OffsetPoint(k,W,d.m_jointype);var Z;if(d.m_endtype===e.EndType.etOpenButt){var k=R-1;Z=new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[k].X+this.m_normals[k].X*r),e.ClipperOffset.Round(this.m_srcPoly[k].Y+this.m_normals[k].Y*r)),this.m_destPoly.push(Z),Z=new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[k].X-this.m_normals[k].X*r),e.ClipperOffset.Round(this.m_srcPoly[k].Y-this.m_normals[k].Y*r)),this.m_destPoly.push(Z)}else{var k=R-1;W=R-2,this.m_sinA=0,this.m_normals[k]=new e.DoublePoint2(-this.m_normals[k].X,-this.m_normals[k].Y),d.m_endtype===e.EndType.etOpenSquare?this.DoSquare(k,W):this.DoRound(k,W)}for(var k=R-1;k>0;k--)this.m_normals[k]=new e.DoublePoint2(-this.m_normals[k-1].X,-this.m_normals[k-1].Y);this.m_normals[0]=new e.DoublePoint2(-this.m_normals[1].X,-this.m_normals[1].Y),W=R-1;for(var k=W-1;k>0;--k)W=this.OffsetPoint(k,W,d.m_jointype);d.m_endtype===e.EndType.etOpenButt?(Z=new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[0].X-this.m_normals[0].X*r),e.ClipperOffset.Round(this.m_srcPoly[0].Y-this.m_normals[0].Y*r)),this.m_destPoly.push(Z),Z=new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[0].X+this.m_normals[0].X*r),e.ClipperOffset.Round(this.m_srcPoly[0].Y+this.m_normals[0].Y*r)),this.m_destPoly.push(Z)):(W=1,this.m_sinA=0,d.m_endtype===e.EndType.etOpenSquare?this.DoSquare(0,1):this.DoRound(0,1)),this.m_destPolys.push(this.m_destPoly)}}}},e.ClipperOffset.prototype.Execute=function(){var r=arguments,a=r[0]instanceof e.PolyTree;if(a){var d=r[0],v=r[1];d.Clear(),this.FixOrientations(),this.DoOffset(v);var M=new e.Clipper(0);if(M.AddPaths(this.m_destPolys,e.PolyType.ptSubject,!0),v>0)M.Execute(e.ClipType.ctUnion,d,e.PolyFillType.pftPositive,e.PolyFillType.pftPositive);else{var R=e.Clipper.GetBounds(this.m_destPolys),O=new e.Path;if(O.push(new e.IntPoint2(R.left-10,R.bottom+10)),O.push(new e.IntPoint2(R.right+10,R.bottom+10)),O.push(new e.IntPoint2(R.right+10,R.top-10)),O.push(new e.IntPoint2(R.left-10,R.top-10)),M.AddPath(O,e.PolyType.ptSubject,!0),M.ReverseSolution=!0,M.Execute(e.ClipType.ctUnion,d,e.PolyFillType.pftNegative,e.PolyFillType.pftNegative),d.ChildCount()===1&&d.Childs()[0].ChildCount()>0){var U=d.Childs()[0];d.Childs()[0]=U.Childs()[0],d.Childs()[0].m_Parent=d;for(var k=1;k<U.ChildCount();k++)d.AddChild(U.Childs()[k])}else d.Clear()}}else{var d=r[0],v=r[1];e.Clear(d),this.FixOrientations(),this.DoOffset(v);var M=new e.Clipper(0);if(M.AddPaths(this.m_destPolys,e.PolyType.ptSubject,!0),v>0)M.Execute(e.ClipType.ctUnion,d,e.PolyFillType.pftPositive,e.PolyFillType.pftPositive);else{var R=e.Clipper.GetBounds(this.m_destPolys),O=new e.Path;O.push(new e.IntPoint2(R.left-10,R.bottom+10)),O.push(new e.IntPoint2(R.right+10,R.bottom+10)),O.push(new e.IntPoint2(R.right+10,R.top-10)),O.push(new e.IntPoint2(R.left-10,R.top-10)),M.AddPath(O,e.PolyType.ptSubject,!0),M.ReverseSolution=!0,M.Execute(e.ClipType.ctUnion,d,e.PolyFillType.pftNegative,e.PolyFillType.pftNegative),d.length>0&&d.splice(0,1)}}},e.ClipperOffset.prototype.OffsetPoint=function(r,a,d){if(this.m_sinA=this.m_normals[a].X*this.m_normals[r].Y-this.m_normals[r].X*this.m_normals[a].Y,Math.abs(this.m_sinA*this.m_delta)<1){var v=this.m_normals[a].X*this.m_normals[r].X+this.m_normals[r].Y*this.m_normals[a].Y;if(v>0)return this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_normals[a].X*this.m_delta),e.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_normals[a].Y*this.m_delta))),a}else this.m_sinA>1?this.m_sinA=1:this.m_sinA<-1&&(this.m_sinA=-1);if(this.m_sinA*this.m_delta<0)this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_normals[a].X*this.m_delta),e.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_normals[a].Y*this.m_delta))),this.m_destPoly.push(new e.IntPoint1(this.m_srcPoly[r])),this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_normals[r].X*this.m_delta),e.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_normals[r].Y*this.m_delta)));else switch(d){case e.JoinType.jtMiter:{var M=1+(this.m_normals[r].X*this.m_normals[a].X+this.m_normals[r].Y*this.m_normals[a].Y);M>=this.m_miterLim?this.DoMiter(r,a,M):this.DoSquare(r,a);break}case e.JoinType.jtSquare:this.DoSquare(r,a);break;case e.JoinType.jtRound:this.DoRound(r,a);break}return a=r,a},e.ClipperOffset.prototype.DoSquare=function(r,a){var d=Math.tan(Math.atan2(this.m_sinA,this.m_normals[a].X*this.m_normals[r].X+this.m_normals[a].Y*this.m_normals[r].Y)/4);this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_delta*(this.m_normals[a].X-this.m_normals[a].Y*d)),e.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_delta*(this.m_normals[a].Y+this.m_normals[a].X*d)))),this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_delta*(this.m_normals[r].X+this.m_normals[r].Y*d)),e.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_delta*(this.m_normals[r].Y-this.m_normals[r].X*d))))},e.ClipperOffset.prototype.DoMiter=function(r,a,d){var v=this.m_delta/d;this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[r].X+(this.m_normals[a].X+this.m_normals[r].X)*v),e.ClipperOffset.Round(this.m_srcPoly[r].Y+(this.m_normals[a].Y+this.m_normals[r].Y)*v)))},e.ClipperOffset.prototype.DoRound=function(r,a){for(var d=Math.atan2(this.m_sinA,this.m_normals[a].X*this.m_normals[r].X+this.m_normals[a].Y*this.m_normals[r].Y),v=Math.max(e.Cast_Int32(e.ClipperOffset.Round(this.m_StepsPerRad*Math.abs(d))),1),M=this.m_normals[a].X,R=this.m_normals[a].Y,O,U=0;U<v;++U)this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[r].X+M*this.m_delta),e.ClipperOffset.Round(this.m_srcPoly[r].Y+R*this.m_delta))),O=M,M=M*this.m_cos-this.m_sin*R,R=O*this.m_sin+R*this.m_cos;this.m_destPoly.push(new e.IntPoint2(e.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_normals[r].X*this.m_delta),e.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_normals[r].Y*this.m_delta)))},e.Error=function(r){try{throw new Error(r)}catch(a){alert(a.message)}},e.JS={},e.JS.AreaOfPolygon=function(r,a){return a||(a=1),e.Clipper.Area(r)/(a*a)},e.JS.AreaOfPolygons=function(r,a){a||(a=1);for(var d=0,v=0;v<r.length;v++)d+=e.Clipper.Area(r[v]);return d/(a*a)},e.JS.BoundsOfPath=function(r,a){return e.JS.BoundsOfPaths([r],a)},e.JS.BoundsOfPaths=function(r,a){a||(a=1);var d=e.Clipper.GetBounds(r);return d.left/=a,d.bottom/=a,d.right/=a,d.top/=a,d},e.JS.Clean=function(v,a){if(!(v instanceof Array))return[];var d=v[0]instanceof Array,v=e.JS.Clone(v);if(typeof a!="number"||a===null)return e.Error("Delta is not a number in Clean()."),v;if(v.length===0||v.length===1&&v[0].length===0||a<0)return v;d||(v=[v]);for(var M=v.length,R,O,U,k,V,W,G,Z=[],it=0;it<M;it++)if(O=v[it],R=O.length,R!==0){if(R<3){U=O,Z.push(U);continue}for(U=O,k=a*a,V=O[0],W=1,G=1;G<R;G++)(O[G].X-V.X)*(O[G].X-V.X)+(O[G].Y-V.Y)*(O[G].Y-V.Y)<=k||(U[W]=O[G],V=O[G],W++);V=O[W-1],(O[0].X-V.X)*(O[0].X-V.X)+(O[0].Y-V.Y)*(O[0].Y-V.Y)<=k&&W--,W<R&&U.splice(W,R-W),U.length&&Z.push(U)}return!d&&Z.length?Z=Z[0]:!d&&Z.length===0?Z=[]:d&&Z.length===0&&(Z=[[]]),Z},e.JS.Clone=function(r){if(!(r instanceof Array))return[];if(r.length===0)return[];if(r.length===1&&r[0].length===0)return[[]];var a=r[0]instanceof Array;a||(r=[r]);var d=r.length,v,M,R,O,U=new Array(d);for(M=0;M<d;M++){for(v=r[M].length,O=new Array(v),R=0;R<v;R++)O[R]={X:r[M][R].X,Y:r[M][R].Y};U[M]=O}return a||(U=U[0]),U},e.JS.Lighten=function(r,a){if(!(r instanceof Array))return[];if(typeof a!="number"||a===null)return e.Error("Tolerance is not a number in Lighten()."),e.JS.Clone(r);if(r.length===0||r.length===1&&r[0].length===0||a<0)return e.JS.Clone(r);var d=r[0]instanceof Array;d||(r=[r]);var v,M,R,O,U,k,V,W,G,Z,it,pt,mt,Dt,de,Ve,Qn,zd=r.length,Vd=a*a,ti=[];for(v=0;v<zd;v++)if(R=r[v],k=R.length,k!==0){for(O=0;O<1e6;O++){for(U=[],k=R.length,R[k-1].X!==R[0].X||R[k-1].Y!==R[0].Y?(pt=1,R.push({X:R[0].X,Y:R[0].Y}),k=R.length):pt=0,it=[],M=0;M<k-2;M++)V=R[M],G=R[M+1],W=R[M+2],Ve=V.X,Qn=V.Y,mt=W.X-Ve,Dt=W.Y-Qn,(mt!==0||Dt!==0)&&(de=((G.X-Ve)*mt+(G.Y-Qn)*Dt)/(mt*mt+Dt*Dt),de>1?(Ve=W.X,Qn=W.Y):de>0&&(Ve+=mt*de,Qn+=Dt*de)),mt=G.X-Ve,Dt=G.Y-Qn,Z=mt*mt+Dt*Dt,Z<=Vd&&(it[M+1]=1,M++);for(U.push({X:R[0].X,Y:R[0].Y}),M=1;M<k-1;M++)it[M]||U.push({X:R[M].X,Y:R[M].Y});if(U.push({X:R[k-1].X,Y:R[k-1].Y}),pt&&R.pop(),it.length)R=U;else break}k=U.length,U[k-1].X===U[0].X&&U[k-1].Y===U[0].Y&&U.pop(),U.length>2&&ti.push(U)}return d||(ti=ti[0]),typeof ti>"u"&&(ti=[]),ti},e.JS.PerimeterOfPath=function(r,a,d){if(typeof r>"u")return 0;var v=Math.sqrt,M=0,R,O,U=0,k=0,V=0,W=0,G=r.length;if(G<2)return 0;for(a&&(r[G]=r[0],G++);--G;)R=r[G],U=R.X,k=R.Y,O=r[G-1],V=O.X,W=O.Y,M+=v((U-V)*(U-V)+(k-W)*(k-W));return a&&r.pop(),M/d},e.JS.PerimeterOfPaths=function(r,a,d){d||(d=1);for(var v=0,M=0;M<r.length;M++)v+=e.JS.PerimeterOfPath(r[M],a,d);return v},e.JS.ScaleDownPath=function(r,a){var d,v;for(a||(a=1),d=r.length;d--;)v=r[d],v.X=v.X/a,v.Y=v.Y/a},e.JS.ScaleDownPaths=function(r,a){var d,v,M;for(a||(a=1),d=r.length;d--;)for(v=r[d].length;v--;)M=r[d][v],M.X=M.X/a,M.Y=M.Y/a},e.JS.ScaleUpPath=function(r,a){var d,v,M=Math.round;for(a||(a=1),d=r.length;d--;)v=r[d],v.X=M(v.X*a),v.Y=M(v.Y*a)},e.JS.ScaleUpPaths=function(r,a){var d,v,M,R=Math.round;for(a||(a=1),d=r.length;d--;)for(v=r[d].length;v--;)M=r[d][v],M.X=R(M.X*a),M.Y=R(M.Y*a)},e.ExPolygons=function(){return[]},e.ExPolygon=function(){this.outer=null,this.holes=null},e.JS.AddOuterPolyNodeToExPolygons=function(r,a){var d=new e.ExPolygon;d.outer=r.Contour();var v=r.Childs(),M=v.length;d.holes=new Array(M);var R,O,U,k,V,W;for(U=0;U<M;U++)for(R=v[U],d.holes[U]=R.Contour(),k=0,V=R.Childs(),W=V.length;k<W;k++)O=V[k],e.JS.AddOuterPolyNodeToExPolygons(O,a);a.push(d)},e.JS.ExPolygonsToPaths=function(r){var a,d,v,M,R=new e.Paths;for(a=0,v=r.length;a<v;a++)for(R.push(r[a].outer),d=0,M=r[a].holes.length;d<M;d++)R.push(r[a].holes[d]);return R},e.JS.PolyTreeToExPolygons=function(r){var a=new e.ExPolygons,d,v,M,R;for(v=0,M=r.Childs(),R=M.length;v<R;v++)d=M[v],e.JS.AddOuterPolyNodeToExPolygons(d,a);return a}})()});var fc="fca3df0d47f6d7694c70473929e23bcf63eea83f511f025b0e9337b9c1a720b0";function dc(e){let t=e.surfaceProjection;if(e.kind!=="cadop"||e.spec||e.outputs?.length!==0||e.remove?.length!==0||!Array.isArray(t?.paths)||!t.paths.length||t.paths.length>1e4||typeof t.partial!="boolean"||t.hidden!==void 0&&typeof t.hidden!="boolean")throw Error("\u66F2\u9762\u6295\u5F71\u306E\u5C65\u6B74\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(t.bodyId!==void 0&&typeof t.bodyId!="string"||t.directions!==void 0&&(!Array.isArray(t.directions)||t.directions.length!==t.paths.length||t.directions.some(i=>!Array.isArray(i)||i.length!==3||i.some(s=>!Number.isFinite(s))||Math.abs(Math.hypot(...i)-1)>1e-5)))throw Error("\u66F2\u9762\u6295\u5F71\u306E\u65B9\u5411\u304C\u4E0D\u6B63\u3067\u3059\u3002");let n=0;for(let i of t.paths)if(!Array.isArray(i)||!i.length||(n+=i.length)>6e4||i.some(s=>!Array.isArray(s)||s.length!==3||s.some(o=>!Number.isFinite(o)||Math.abs(o)>1e5)))throw Error("\u66F2\u9762\u6295\u5F71\u306E\u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059\u3002")}function Jd(e){let t=e.region;return e.mode==="thin"&&["new","join"].includes(e.operation)&&(["rect","circle","ellipse"].includes(e.profile)||e.profile==="region"&&!!t&&!t.cadFace&&!t.bodyId&&!t.rimWidth&&!t.overlapSource)}function pc(e){let t=e?.thinFloor;if(t===void 0)return;if(e.kind==="sketch"||!Jd(e))throw Error("\u5E95\u3092\u4ED8\u3051\u308B\u306B\u306F\u9589\u3058\u305F\u30B9\u30B1\u30C3\u30C1\u3092\u9078\u3073\u3001\u8584\u3044\u62BC\u3057\u51FA\u3057\u3067\u65B0\u898F\u307E\u305F\u306F\u7D50\u5408\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(!Number.isFinite(t)||t<.1)throw Error("\u5E95\u306E\u539A\u3055\u306F0.1 mm\u4EE5\u4E0A\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let n=Math.abs(e.depth)*(e.symmetric?2:1);if(t>=n)throw Error("\u5E95\u306E\u539A\u3055\u306F\u62BC\u3057\u51FA\u3057\u306E\u5168\u9577\uFF08"+Number(n.toFixed(6))+" mm\uFF09\u3088\u308A\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}var zc=1;var Vc=3,Mi=0,Is=1,gr=2;var Hc=1;var Gc=100;var Xc=204,Wc=205;var ca=0,ua=1,ha=2,as=3,fa=4,da=5,pa=6,ma=7,Ra=0,Yc=1,qc=2;var La=1,Na=2,Da=3,Oa=4,Fa=5,Ba=6,Ua=7;var ka=300,Zc=301,za=302;var Jc=306,ga=1e3,tr=1001,ya=1002;var $c=1006;var Kc=1008;var jc=1009;var Qc=1015;var tu=1023;var sr=2300,ls=2301,rs=2302,xa=2303,_a=2400,va=2401,Sa=2402;var Va="",Ae="srgb",Ma="srgb-linear",ba="linear",ss="srgb";var os=7680;var eu=519;var nu=35044;var er=2e3,wa=2001;function $d(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Kd(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Ea(e){return document.createElementNS("http://www.w3.org/1999/xhtml",e)}var mc={},cs=null;function iu(e){let t=e[0];if(typeof t=="string"&&t.startsWith("TSL:")){let n=e[1];n&&n.isStackTrace?e[0]+=" "+n.getLocation():e[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return e}function Qt(...e){e=iu(e);let t="THREE."+e.shift();if(cs)cs("warn",t,...e);else{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function Zt(...e){e=iu(e);let t="THREE."+e.shift();if(cs)cs("error",t,...e);else{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function pi(...e){let t=e.join(" ");t in mc||(mc[t]=!0,Qt(...e))}var jd={[ca]:ua,[ha]:pa,[fa]:ma,[as]:da,[ua]:ca,[pa]:ha,[ma]:fa,[da]:as},gn=class{addEventListener(t,n){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(n)===-1&&i[t].push(n)}hasEventListener(t,n){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(n)!==-1}removeEventListener(t,n){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let o=s.indexOf(n);o!==-1&&s.splice(o,1)}}dispatchEvent(t){let n=this._listeners;if(n===void 0)return;let i=n[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let o=0,l=s.length;o<l;o++)s[o].call(this,t);t.target=null}}},se=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ox=Math.PI/180,Qd=180/Math.PI;function bi(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(se[e&255]+se[e>>8&255]+se[e>>16&255]+se[e>>24&255]+"-"+se[t&255]+se[t>>8&255]+"-"+se[t>>16&15|64]+se[t>>24&255]+"-"+se[n&63|128]+se[n>>8&255]+"-"+se[n>>16&255]+se[n>>24&255]+se[i&255]+se[i>>8&255]+se[i>>16&255]+se[i>>24&255]).toLowerCase()}function ut(e,t,n){return Math.max(t,Math.min(n,e))}function tp(e,t){return(e%t+t)%t}function Uo(e,t,n){return(1-n)*e+n*t}function Ji(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function pe(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var K=class e{static{e.prototype.isVector2=!0}constructor(t=0,n=0){this.x=t,this.y=n}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,n){return this.x=t,this.y=n,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let n=this.x,i=this.y,s=t.elements;return this.x=s[0]*n+s[3]*i+s[6],this.y=s[1]*n+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,n){return this.x=ut(this.x,t.x,n.x),this.y=ut(this.y,t.y,n.y),this}clampScalar(t,n){return this.x=ut(this.x,t,n),this.y=ut(this.y,t,n),this}clampLength(t,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,t,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let n=Math.sqrt(this.lengthSq()*t.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(t)/n;return Math.acos(ut(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let n=this.x-t.x,i=this.y-t.y;return n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this}lerpVectors(t,n,i){return this.x=t.x+(n.x-t.x)*i,this.y=t.y+(n.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this}rotateAround(t,n){let i=Math.cos(n),s=Math.sin(n),o=this.x-t.x,l=this.y-t.y;return this.x=o*i-l*s+t.x,this.y=o*s+l*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},en=class{constructor(t=0,n=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=n,this._z=i,this._w=s}static slerpFlat(t,n,i,s,o,l,u){let c=i[s+0],f=i[s+1],h=i[s+2],g=i[s+3],y=o[l+0],_=o[l+1],S=o[l+2],w=o[l+3];if(g!==w||c!==y||f!==_||h!==S){let E=c*y+f*_+h*S+g*w;E<0&&(y=-y,_=-_,S=-S,w=-w,E=-E);let C=1-u;if(E<.9995){let A=Math.acos(E),x=Math.sin(A);C=Math.sin(C*A)/x,u=Math.sin(u*A)/x,c=c*C+y*u,f=f*C+_*u,h=h*C+S*u,g=g*C+w*u}else{c=c*C+y*u,f=f*C+_*u,h=h*C+S*u,g=g*C+w*u;let A=1/Math.sqrt(c*c+f*f+h*h+g*g);c*=A,f*=A,h*=A,g*=A}}t[n]=c,t[n+1]=f,t[n+2]=h,t[n+3]=g}static multiplyQuaternionsFlat(t,n,i,s,o,l){let u=i[s],c=i[s+1],f=i[s+2],h=i[s+3],g=o[l],y=o[l+1],_=o[l+2],S=o[l+3];return t[n]=u*S+h*g+c*_-f*y,t[n+1]=c*S+h*y+f*g-u*_,t[n+2]=f*S+h*_+u*y-c*g,t[n+3]=h*S-u*g-c*y-f*_,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,n,i,s){return this._x=t,this._y=n,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,n=!0){let i=t._x,s=t._y,o=t._z,l=t._order,u=Math.cos,c=Math.sin,f=u(i/2),h=u(s/2),g=u(o/2),y=c(i/2),_=c(s/2),S=c(o/2);switch(l){case"XYZ":this._x=y*h*g+f*_*S,this._y=f*_*g-y*h*S,this._z=f*h*S+y*_*g,this._w=f*h*g-y*_*S;break;case"YXZ":this._x=y*h*g+f*_*S,this._y=f*_*g-y*h*S,this._z=f*h*S-y*_*g,this._w=f*h*g+y*_*S;break;case"ZXY":this._x=y*h*g-f*_*S,this._y=f*_*g+y*h*S,this._z=f*h*S+y*_*g,this._w=f*h*g-y*_*S;break;case"ZYX":this._x=y*h*g-f*_*S,this._y=f*_*g+y*h*S,this._z=f*h*S-y*_*g,this._w=f*h*g+y*_*S;break;case"YZX":this._x=y*h*g+f*_*S,this._y=f*_*g+y*h*S,this._z=f*h*S-y*_*g,this._w=f*h*g-y*_*S;break;case"XZY":this._x=y*h*g-f*_*S,this._y=f*_*g-y*h*S,this._z=f*h*S+y*_*g,this._w=f*h*g+y*_*S;break;default:Qt("Quaternion: .setFromEuler() encountered an unknown order: "+l)}return n===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,n){let i=n/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let n=t.elements,i=n[0],s=n[4],o=n[8],l=n[1],u=n[5],c=n[9],f=n[2],h=n[6],g=n[10],y=i+u+g;if(y>0){let _=.5/Math.sqrt(y+1);this._w=.25/_,this._x=(h-c)*_,this._y=(o-f)*_,this._z=(l-s)*_}else if(i>u&&i>g){let _=2*Math.sqrt(1+i-u-g);this._w=(h-c)/_,this._x=.25*_,this._y=(s+l)/_,this._z=(o+f)/_}else if(u>g){let _=2*Math.sqrt(1+u-i-g);this._w=(o-f)/_,this._x=(s+l)/_,this._y=.25*_,this._z=(c+h)/_}else{let _=2*Math.sqrt(1+g-i-u);this._w=(l-s)/_,this._x=(o+f)/_,this._y=(c+h)/_,this._z=.25*_}return this._onChangeCallback(),this}setFromUnitVectors(t,n){let i=t.dot(n)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*n.z-t.z*n.y,this._y=t.z*n.x-t.x*n.z,this._z=t.x*n.y-t.y*n.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ut(this.dot(t),-1,1)))}rotateTowards(t,n){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,n/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,n){let i=t._x,s=t._y,o=t._z,l=t._w,u=n._x,c=n._y,f=n._z,h=n._w;return this._x=i*h+l*u+s*f-o*c,this._y=s*h+l*c+o*u-i*f,this._z=o*h+l*f+i*c-s*u,this._w=l*h-i*u-s*c-o*f,this._onChangeCallback(),this}slerp(t,n){let i=t._x,s=t._y,o=t._z,l=t._w,u=this.dot(t);u<0&&(i=-i,s=-s,o=-o,l=-l,u=-u);let c=1-n;if(u<.9995){let f=Math.acos(u),h=Math.sin(f);c=Math.sin(c*f)/h,n=Math.sin(n*f)/h,this._x=this._x*c+i*n,this._y=this._y*c+s*n,this._z=this._z*c+o*n,this._w=this._w*c+l*n,this._onChangeCallback()}else this._x=this._x*c+i*n,this._y=this._y*c+s*n,this._z=this._z*c+o*n,this._w=this._w*c+l*n,this.normalize();return this}slerpQuaternions(t,n,i){return this.copy(t).slerp(n,i)}random(){let t=2*Math.PI*Math.random(),n=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),o=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),o*Math.sin(n),o*Math.cos(n))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,n=0){return this._x=t[n],this._y=t[n+1],this._z=t[n+2],this._w=t[n+3],this._onChangeCallback(),this}toArray(t=[],n=0){return t[n]=this._x,t[n+1]=this._y,t[n+2]=this._z,t[n+3]=this._w,t}fromBufferAttribute(t,n){return this._x=t.getX(n),this._y=t.getY(n),this._z=t.getZ(n),this._w=t.getW(n),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class e{static{e.prototype.isVector3=!0}constructor(t=0,n=0,i=0){this.x=t,this.y=n,this.z=i}set(t,n,i){return i===void 0&&(i=this.z),this.x=t,this.y=n,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this.z=t.z+n.z,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this.z+=t.z*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this.z=t.z-n.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,n){return this.x=t.x*n.x,this.y=t.y*n.y,this.z=t.z*n.z,this}applyEuler(t){return this.applyQuaternion(gc.setFromEuler(t))}applyAxisAngle(t,n){return this.applyQuaternion(gc.setFromAxisAngle(t,n))}applyMatrix3(t){let n=this.x,i=this.y,s=this.z,o=t.elements;return this.x=o[0]*n+o[3]*i+o[6]*s,this.y=o[1]*n+o[4]*i+o[7]*s,this.z=o[2]*n+o[5]*i+o[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let n=this.x,i=this.y,s=this.z,o=t.elements,l=1/(o[3]*n+o[7]*i+o[11]*s+o[15]);return this.x=(o[0]*n+o[4]*i+o[8]*s+o[12])*l,this.y=(o[1]*n+o[5]*i+o[9]*s+o[13])*l,this.z=(o[2]*n+o[6]*i+o[10]*s+o[14])*l,this}applyQuaternion(t){let n=this.x,i=this.y,s=this.z,o=t.x,l=t.y,u=t.z,c=t.w,f=2*(l*s-u*i),h=2*(u*n-o*s),g=2*(o*i-l*n);return this.x=n+c*f+l*g-u*h,this.y=i+c*h+u*f-o*g,this.z=s+c*g+o*h-l*f,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let n=this.x,i=this.y,s=this.z,o=t.elements;return this.x=o[0]*n+o[4]*i+o[8]*s,this.y=o[1]*n+o[5]*i+o[9]*s,this.z=o[2]*n+o[6]*i+o[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,n){return this.x=ut(this.x,t.x,n.x),this.y=ut(this.y,t.y,n.y),this.z=ut(this.z,t.z,n.z),this}clampScalar(t,n){return this.x=ut(this.x,t,n),this.y=ut(this.y,t,n),this.z=ut(this.z,t,n),this}clampLength(t,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,t,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this.z+=(t.z-this.z)*n,this}lerpVectors(t,n,i){return this.x=t.x+(n.x-t.x)*i,this.y=t.y+(n.y-t.y)*i,this.z=t.z+(n.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,n){let i=t.x,s=t.y,o=t.z,l=n.x,u=n.y,c=n.z;return this.x=s*c-o*u,this.y=o*l-i*c,this.z=i*u-s*l,this}projectOnVector(t){let n=t.lengthSq();if(n===0)return this.set(0,0,0);let i=t.dot(this)/n;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return ko.copy(this).projectOnVector(t),this.sub(ko)}reflect(t){return this.sub(ko.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let n=Math.sqrt(this.lengthSq()*t.lengthSq());if(n===0)return Math.PI/2;let i=this.dot(t)/n;return Math.acos(ut(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let n=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return n*n+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,n,i){let s=Math.sin(n)*t;return this.x=s*Math.sin(i),this.y=Math.cos(n)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,n,i){return this.x=t*Math.sin(n),this.y=i,this.z=t*Math.cos(n),this}setFromMatrixPosition(t){let n=t.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this}setFromMatrixScale(t){let n=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=n,this.y=i,this.z=s,this}setFromMatrixColumn(t,n){return this.fromArray(t.elements,n*4)}setFromMatrix3Column(t,n){return this.fromArray(t.elements,n*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this.z=t[n+2],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t[n+2]=this.z,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this.z=t.getZ(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,n=Math.random()*2-1,i=Math.sqrt(1-n*n);return this.x=i*Math.cos(t),this.y=n,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ko=new B,gc=new en,at=class e{static{e.prototype.isMatrix3=!0}constructor(t,n,i,s,o,l,u,c,f){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,i,s,o,l,u,c,f)}set(t,n,i,s,o,l,u,c,f){let h=this.elements;return h[0]=t,h[1]=s,h[2]=u,h[3]=n,h[4]=o,h[5]=c,h[6]=i,h[7]=l,h[8]=f,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let n=this.elements,i=t.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],this}extractBasis(t,n,i){return t.setFromMatrix3Column(this,0),n.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let n=t.elements;return this.set(n[0],n[4],n[8],n[1],n[5],n[9],n[2],n[6],n[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,n){let i=t.elements,s=n.elements,o=this.elements,l=i[0],u=i[3],c=i[6],f=i[1],h=i[4],g=i[7],y=i[2],_=i[5],S=i[8],w=s[0],E=s[3],C=s[6],A=s[1],x=s[4],m=s[7],b=s[2],p=s[5],F=s[8];return o[0]=l*w+u*A+c*b,o[3]=l*E+u*x+c*p,o[6]=l*C+u*m+c*F,o[1]=f*w+h*A+g*b,o[4]=f*E+h*x+g*p,o[7]=f*C+h*m+g*F,o[2]=y*w+_*A+S*b,o[5]=y*E+_*x+S*p,o[8]=y*C+_*m+S*F,this}multiplyScalar(t){let n=this.elements;return n[0]*=t,n[3]*=t,n[6]*=t,n[1]*=t,n[4]*=t,n[7]*=t,n[2]*=t,n[5]*=t,n[8]*=t,this}determinant(){let t=this.elements,n=t[0],i=t[1],s=t[2],o=t[3],l=t[4],u=t[5],c=t[6],f=t[7],h=t[8];return n*l*h-n*u*f-i*o*h+i*u*c+s*o*f-s*l*c}invert(){let t=this.elements,n=t[0],i=t[1],s=t[2],o=t[3],l=t[4],u=t[5],c=t[6],f=t[7],h=t[8],g=h*l-u*f,y=u*c-h*o,_=f*o-l*c,S=n*g+i*y+s*_;if(S===0)return this.set(0,0,0,0,0,0,0,0,0);let w=1/S;return t[0]=g*w,t[1]=(s*f-h*i)*w,t[2]=(u*i-s*l)*w,t[3]=y*w,t[4]=(h*n-s*c)*w,t[5]=(s*o-u*n)*w,t[6]=_*w,t[7]=(i*c-f*n)*w,t[8]=(l*n-i*o)*w,this}transpose(){let t,n=this.elements;return t=n[1],n[1]=n[3],n[3]=t,t=n[2],n[2]=n[6],n[6]=t,t=n[5],n[5]=n[7],n[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let n=this.elements;return t[0]=n[0],t[1]=n[3],t[2]=n[6],t[3]=n[1],t[4]=n[4],t[5]=n[7],t[6]=n[2],t[7]=n[5],t[8]=n[8],this}setUvTransform(t,n,i,s,o,l,u){let c=Math.cos(o),f=Math.sin(o);return this.set(i*c,i*f,-i*(c*l+f*u)+l+t,-s*f,s*c,-s*(-f*l+c*u)+u+n,0,0,1),this}scale(t,n){return pi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(zo.makeScale(t,n)),this}rotate(t){return pi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(zo.makeRotation(-t)),this}translate(t,n){return pi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(zo.makeTranslation(t,n)),this}makeTranslation(t,n){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,n,0,0,1),this}makeRotation(t){let n=Math.cos(t),i=Math.sin(t);return this.set(n,-i,0,i,n,0,0,0,1),this}makeScale(t,n){return this.set(t,0,0,0,n,0,0,0,1),this}equals(t){let n=this.elements,i=t.elements;for(let s=0;s<9;s++)if(n[s]!==i[s])return!1;return!0}fromArray(t,n=0){for(let i=0;i<9;i++)this.elements[i]=t[i+n];return this}toArray(t=[],n=0){let i=this.elements;return t[n]=i[0],t[n+1]=i[1],t[n+2]=i[2],t[n+3]=i[3],t[n+4]=i[4],t[n+5]=i[5],t[n+6]=i[6],t[n+7]=i[7],t[n+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},zo=new at,yc=new at().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),xc=new at().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ep(){let e={enabled:!0,workingColorSpace:Ma,spaces:{},convert:function(s,o,l){return this.enabled===!1||o===l||!o||!l||(this.spaces[o].transfer===ss&&(s.r=tn(s.r),s.g=tn(s.g),s.b=tn(s.b)),this.spaces[o].primaries!==this.spaces[l].primaries&&(s.applyMatrix3(this.spaces[o].toXYZ),s.applyMatrix3(this.spaces[l].fromXYZ)),this.spaces[l].transfer===ss&&(s.r=mi(s.r),s.g=mi(s.g),s.b=mi(s.b))),s},workingToColorSpace:function(s,o){return this.convert(s,this.workingColorSpace,o)},colorSpaceToWorking:function(s,o){return this.convert(s,o,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Va?ba:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,o=this.workingColorSpace){return s.fromArray(this.spaces[o].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,o,l){return s.copy(this.spaces[o].toXYZ).multiply(this.spaces[l].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,o){return pi("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),e.workingToColorSpace(s,o)},toWorkingColorSpace:function(s,o){return pi("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),e.colorSpaceToWorking(s,o)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],i=[.3127,.329];return e.define({[Ma]:{primaries:t,whitePoint:i,transfer:ba,toXYZ:yc,fromXYZ:xc,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Ae},outputColorSpaceConfig:{drawingBufferColorSpace:Ae}},[Ae]:{primaries:t,whitePoint:i,transfer:ss,toXYZ:yc,fromXYZ:xc,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Ae}}}),e}var Te=ep();function tn(e){return e<.04045?e*.0773993808:Math.pow(e*.9478672986+.0521327014,2.4)}function mi(e){return e<.0031308?e*12.92:1.055*Math.pow(e,.41666)-.055}var ei,us=class{static getDataURL(t,n="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{ei===void 0&&(ei=Ea("canvas")),ei.width=t.width,ei.height=t.height;let s=ei.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=ei}return i.toDataURL(n)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let n=Ea("canvas");n.width=t.width,n.height=t.height;let i=n.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),o=s.data;for(let l=0;l<o.length;l++)o[l]=tn(o[l]/255)*255;return i.putImageData(s,0,0),n}else if(t.data){let n=t.data.slice(0);for(let i=0;i<n.length;i++)n instanceof Uint8Array||n instanceof Uint8ClampedArray?n[i]=Math.floor(tn(n[i]/255)*255):n[i]=tn(n[i]);return{data:n,width:t.width,height:t.height}}else return Qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},np=0,hs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:np++}),this.uuid=bi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let n=this.data;return typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement?t.set(n.videoWidth,n.videoHeight,0):typeof VideoFrame<"u"&&n instanceof VideoFrame?t.set(n.displayWidth,n.displayHeight,0):n!==null?t.set(n.width,n.height,n.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let n=t===void 0||typeof t=="string";if(!n&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let l=0,u=s.length;l<u;l++)s[l].isDataTexture?o.push(Vo(s[l].image)):o.push(Vo(s[l]))}else o=Vo(s);i.url=o}return n||(t.images[this.uuid]=i),i}};function Vo(e){return typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap?us.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(Qt("Texture: Unable to serialize Texture."),{})}var ip=0,Ho=new B,gi=class e extends gn{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,i=tr,s=tr,o=$c,l=Kc,u=tu,c=jc,f=e.DEFAULT_ANISOTROPY,h=Va){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ip++}),this.uuid=bi(),this.name="",this.source=new hs(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=o,this.minFilter=l,this.anisotropy=f,this.format=u,this.internalFormat=null,this.type=c,this.offset=new K(0,0),this.repeat=new K(1,1),this.center=new K(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new at,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Ho).x}get height(){return this.source.getSize(Ho).y}get depth(){return this.source.getSize(Ho).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,n){this.updateRanges.push({start:t,count:n})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let n in t){let i=t[n];if(i===void 0){Qt(`Texture.setValues(): parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){Qt(`Texture.setValues(): property '${n}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[n]=i}}toJSON(t){let n=t===void 0||typeof t=="string";if(!n&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),n||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ka)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ga:t.x=t.x-Math.floor(t.x);break;case tr:t.x=t.x<0?0:1;break;case ya:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ga:t.y=t.y-Math.floor(t.y);break;case tr:t.y=t.y<0?0:1;break;case ya:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};gi.DEFAULT_IMAGE=null;gi.DEFAULT_MAPPING=ka;gi.DEFAULT_ANISOTROPY=1;var _e=class e{static{e.prototype.isVector4=!0}constructor(t=0,n=0,i=0,s=1){this.x=t,this.y=n,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,n,i,s){return this.x=t,this.y=n,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;case 3:this.w=n;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this.z=t.z+n.z,this.w=t.w+n.w,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this.z+=t.z*n,this.w+=t.w*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this.z=t.z-n.z,this.w=t.w-n.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let n=this.x,i=this.y,s=this.z,o=this.w,l=t.elements;return this.x=l[0]*n+l[4]*i+l[8]*s+l[12]*o,this.y=l[1]*n+l[5]*i+l[9]*s+l[13]*o,this.z=l[2]*n+l[6]*i+l[10]*s+l[14]*o,this.w=l[3]*n+l[7]*i+l[11]*s+l[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let n=Math.sqrt(1-t.w*t.w);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let n,i,s,o,c=t.elements,f=c[0],h=c[4],g=c[8],y=c[1],_=c[5],S=c[9],w=c[2],E=c[6],C=c[10];if(Math.abs(h-y)<.01&&Math.abs(g-w)<.01&&Math.abs(S-E)<.01){if(Math.abs(h+y)<.1&&Math.abs(g+w)<.1&&Math.abs(S+E)<.1&&Math.abs(f+_+C-3)<.1)return this.set(1,0,0,0),this;n=Math.PI;let x=(f+1)/2,m=(_+1)/2,b=(C+1)/2,p=(h+y)/4,F=(g+w)/4,I=(S+E)/4;return x>m&&x>b?x<.01?(i=0,s=.707106781,o=.707106781):(i=Math.sqrt(x),s=p/i,o=F/i):m>b?m<.01?(i=.707106781,s=0,o=.707106781):(s=Math.sqrt(m),i=p/s,o=I/s):b<.01?(i=.707106781,s=.707106781,o=0):(o=Math.sqrt(b),i=F/o,s=I/o),this.set(i,s,o,n),this}let A=Math.sqrt((E-S)*(E-S)+(g-w)*(g-w)+(y-h)*(y-h));return Math.abs(A)<.001&&(A=1),this.x=(E-S)/A,this.y=(g-w)/A,this.z=(y-h)/A,this.w=Math.acos((f+_+C-1)/2),this}setFromMatrixPosition(t){let n=t.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this.w=n[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,n){return this.x=ut(this.x,t.x,n.x),this.y=ut(this.y,t.y,n.y),this.z=ut(this.z,t.z,n.z),this.w=ut(this.w,t.w,n.w),this}clampScalar(t,n){return this.x=ut(this.x,t,n),this.y=ut(this.y,t,n),this.z=ut(this.z,t,n),this.w=ut(this.w,t,n),this}clampLength(t,n){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,t,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this.z+=(t.z-this.z)*n,this.w+=(t.w-this.w)*n,this}lerpVectors(t,n,i){return this.x=t.x+(n.x-t.x)*i,this.y=t.y+(n.y-t.y)*i,this.z=t.z+(n.z-t.z)*i,this.w=t.w+(n.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this.z=t[n+2],this.w=t[n+3],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t[n+2]=this.z,t[n+3]=this.w,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this.z=t.getZ(n),this.w=t.getW(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var ft=class e{static{e.prototype.isMatrix4=!0}constructor(t,n,i,s,o,l,u,c,f,h,g,y,_,S,w,E){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,i,s,o,l,u,c,f,h,g,y,_,S,w,E)}set(t,n,i,s,o,l,u,c,f,h,g,y,_,S,w,E){let C=this.elements;return C[0]=t,C[4]=n,C[8]=i,C[12]=s,C[1]=o,C[5]=l,C[9]=u,C[13]=c,C[2]=f,C[6]=h,C[10]=g,C[14]=y,C[3]=_,C[7]=S,C[11]=w,C[15]=E,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(t){let n=this.elements,i=t.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],n[9]=i[9],n[10]=i[10],n[11]=i[11],n[12]=i[12],n[13]=i[13],n[14]=i[14],n[15]=i[15],this}copyPosition(t){let n=this.elements,i=t.elements;return n[12]=i[12],n[13]=i[13],n[14]=i[14],this}setFromMatrix3(t){let n=t.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(t,n,i){return this.determinantAffine()===0?(t.set(1,0,0),n.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,n,i){return this.set(t.x,n.x,i.x,0,t.y,n.y,i.y,0,t.z,n.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let n=this.elements,i=t.elements,s=1/ni.setFromMatrixColumn(t,0).length(),o=1/ni.setFromMatrixColumn(t,1).length(),l=1/ni.setFromMatrixColumn(t,2).length();return n[0]=i[0]*s,n[1]=i[1]*s,n[2]=i[2]*s,n[3]=0,n[4]=i[4]*o,n[5]=i[5]*o,n[6]=i[6]*o,n[7]=0,n[8]=i[8]*l,n[9]=i[9]*l,n[10]=i[10]*l,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(t){let n=this.elements,i=t.x,s=t.y,o=t.z,l=Math.cos(i),u=Math.sin(i),c=Math.cos(s),f=Math.sin(s),h=Math.cos(o),g=Math.sin(o);if(t.order==="XYZ"){let y=l*h,_=l*g,S=u*h,w=u*g;n[0]=c*h,n[4]=-c*g,n[8]=f,n[1]=_+S*f,n[5]=y-w*f,n[9]=-u*c,n[2]=w-y*f,n[6]=S+_*f,n[10]=l*c}else if(t.order==="YXZ"){let y=c*h,_=c*g,S=f*h,w=f*g;n[0]=y+w*u,n[4]=S*u-_,n[8]=l*f,n[1]=l*g,n[5]=l*h,n[9]=-u,n[2]=_*u-S,n[6]=w+y*u,n[10]=l*c}else if(t.order==="ZXY"){let y=c*h,_=c*g,S=f*h,w=f*g;n[0]=y-w*u,n[4]=-l*g,n[8]=S+_*u,n[1]=_+S*u,n[5]=l*h,n[9]=w-y*u,n[2]=-l*f,n[6]=u,n[10]=l*c}else if(t.order==="ZYX"){let y=l*h,_=l*g,S=u*h,w=u*g;n[0]=c*h,n[4]=S*f-_,n[8]=y*f+w,n[1]=c*g,n[5]=w*f+y,n[9]=_*f-S,n[2]=-f,n[6]=u*c,n[10]=l*c}else if(t.order==="YZX"){let y=l*c,_=l*f,S=u*c,w=u*f;n[0]=c*h,n[4]=w-y*g,n[8]=S*g+_,n[1]=g,n[5]=l*h,n[9]=-u*h,n[2]=-f*h,n[6]=_*g+S,n[10]=y-w*g}else if(t.order==="XZY"){let y=l*c,_=l*f,S=u*c,w=u*f;n[0]=c*h,n[4]=-g,n[8]=f*h,n[1]=y*g+w,n[5]=l*h,n[9]=_*g-S,n[2]=S*g-_,n[6]=u*h,n[10]=w*g+y}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(t){return this.compose(rp,t,sp)}lookAt(t,n,i){let s=this.elements;return ye.subVectors(t,n),ye.lengthSq()===0&&(ye.z=1),ye.normalize(),fn.crossVectors(i,ye),fn.lengthSq()===0&&(Math.abs(i.z)===1?ye.x+=1e-4:ye.z+=1e-4,ye.normalize(),fn.crossVectors(i,ye)),fn.normalize(),kr.crossVectors(ye,fn),s[0]=fn.x,s[4]=kr.x,s[8]=ye.x,s[1]=fn.y,s[5]=kr.y,s[9]=ye.y,s[2]=fn.z,s[6]=kr.z,s[10]=ye.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,n){let i=t.elements,s=n.elements,o=this.elements,l=i[0],u=i[4],c=i[8],f=i[12],h=i[1],g=i[5],y=i[9],_=i[13],S=i[2],w=i[6],E=i[10],C=i[14],A=i[3],x=i[7],m=i[11],b=i[15],p=s[0],F=s[4],I=s[8],T=s[12],P=s[1],N=s[5],L=s[9],D=s[13],z=s[2],H=s[6],X=s[10],Y=s[14],q=s[3],J=s[7],lt=s[11],j=s[15];return o[0]=l*p+u*P+c*z+f*q,o[4]=l*F+u*N+c*H+f*J,o[8]=l*I+u*L+c*X+f*lt,o[12]=l*T+u*D+c*Y+f*j,o[1]=h*p+g*P+y*z+_*q,o[5]=h*F+g*N+y*H+_*J,o[9]=h*I+g*L+y*X+_*lt,o[13]=h*T+g*D+y*Y+_*j,o[2]=S*p+w*P+E*z+C*q,o[6]=S*F+w*N+E*H+C*J,o[10]=S*I+w*L+E*X+C*lt,o[14]=S*T+w*D+E*Y+C*j,o[3]=A*p+x*P+m*z+b*q,o[7]=A*F+x*N+m*H+b*J,o[11]=A*I+x*L+m*X+b*lt,o[15]=A*T+x*D+m*Y+b*j,this}multiplyScalar(t){let n=this.elements;return n[0]*=t,n[4]*=t,n[8]*=t,n[12]*=t,n[1]*=t,n[5]*=t,n[9]*=t,n[13]*=t,n[2]*=t,n[6]*=t,n[10]*=t,n[14]*=t,n[3]*=t,n[7]*=t,n[11]*=t,n[15]*=t,this}determinant(){let t=this.elements,n=t[0],i=t[4],s=t[8],o=t[12],l=t[1],u=t[5],c=t[9],f=t[13],h=t[2],g=t[6],y=t[10],_=t[14],S=t[3],w=t[7],E=t[11],C=t[15],A=c*_-f*y,x=u*_-f*g,m=u*y-c*g,b=l*_-f*h,p=l*y-c*h,F=l*g-u*h;return n*(w*A-E*x+C*m)-i*(S*A-E*b+C*p)+s*(S*x-w*b+C*F)-o*(S*m-w*p+E*F)}determinantAffine(){let t=this.elements,n=t[0],i=t[4],s=t[8],o=t[1],l=t[5],u=t[9],c=t[2],f=t[6],h=t[10];return n*(l*h-u*f)-i*(o*h-u*c)+s*(o*f-l*c)}transpose(){let t=this.elements,n;return n=t[1],t[1]=t[4],t[4]=n,n=t[2],t[2]=t[8],t[8]=n,n=t[6],t[6]=t[9],t[9]=n,n=t[3],t[3]=t[12],t[12]=n,n=t[7],t[7]=t[13],t[13]=n,n=t[11],t[11]=t[14],t[14]=n,this}setPosition(t,n,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=n,s[14]=i),this}invert(){let t=this.elements,n=t[0],i=t[1],s=t[2],o=t[3],l=t[4],u=t[5],c=t[6],f=t[7],h=t[8],g=t[9],y=t[10],_=t[11],S=t[12],w=t[13],E=t[14],C=t[15],A=n*u-i*l,x=n*c-s*l,m=n*f-o*l,b=i*c-s*u,p=i*f-o*u,F=s*f-o*c,I=h*w-g*S,T=h*E-y*S,P=h*C-_*S,N=g*E-y*w,L=g*C-_*w,D=y*C-_*E,z=A*D-x*L+m*N+b*P-p*T+F*I;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/z;return t[0]=(u*D-c*L+f*N)*H,t[1]=(s*L-i*D-o*N)*H,t[2]=(w*F-E*p+C*b)*H,t[3]=(y*p-g*F-_*b)*H,t[4]=(c*P-l*D-f*T)*H,t[5]=(n*D-s*P+o*T)*H,t[6]=(E*m-S*F-C*x)*H,t[7]=(h*F-y*m+_*x)*H,t[8]=(l*L-u*P+f*I)*H,t[9]=(i*P-n*L-o*I)*H,t[10]=(S*p-w*m+C*A)*H,t[11]=(g*m-h*p-_*A)*H,t[12]=(u*T-l*N-c*I)*H,t[13]=(n*N-i*T+s*I)*H,t[14]=(w*x-S*b-E*A)*H,t[15]=(h*b-g*x+y*A)*H,this}scale(t){let n=this.elements,i=t.x,s=t.y,o=t.z;return n[0]*=i,n[4]*=s,n[8]*=o,n[1]*=i,n[5]*=s,n[9]*=o,n[2]*=i,n[6]*=s,n[10]*=o,n[3]*=i,n[7]*=s,n[11]*=o,this}getMaxScaleOnAxis(){let t=this.elements,n=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(n,i,s))}makeTranslation(t,n,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,n,0,0,1,i,0,0,0,1),this}makeRotationX(t){let n=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,n,-i,0,0,i,n,0,0,0,0,1),this}makeRotationY(t){let n=Math.cos(t),i=Math.sin(t);return this.set(n,0,i,0,0,1,0,0,-i,0,n,0,0,0,0,1),this}makeRotationZ(t){let n=Math.cos(t),i=Math.sin(t);return this.set(n,-i,0,0,i,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,n){let i=Math.cos(n),s=Math.sin(n),o=1-i,l=t.x,u=t.y,c=t.z,f=o*l,h=o*u;return this.set(f*l+i,f*u-s*c,f*c+s*u,0,f*u+s*c,h*u+i,h*c-s*l,0,f*c-s*u,h*c+s*l,o*c*c+i,0,0,0,0,1),this}makeScale(t,n,i){return this.set(t,0,0,0,0,n,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,n,i,s,o,l){return this.set(1,i,o,0,t,1,l,0,n,s,1,0,0,0,0,1),this}compose(t,n,i){let s=this.elements,o=n._x,l=n._y,u=n._z,c=n._w,f=o+o,h=l+l,g=u+u,y=o*f,_=o*h,S=o*g,w=l*h,E=l*g,C=u*g,A=c*f,x=c*h,m=c*g,b=i.x,p=i.y,F=i.z;return s[0]=(1-(w+C))*b,s[1]=(_+m)*b,s[2]=(S-x)*b,s[3]=0,s[4]=(_-m)*p,s[5]=(1-(y+C))*p,s[6]=(E+A)*p,s[7]=0,s[8]=(S+x)*F,s[9]=(E-A)*F,s[10]=(1-(y+w))*F,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,n,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let o=this.determinantAffine();if(o===0)return i.set(1,1,1),n.identity(),this;let l=ni.set(s[0],s[1],s[2]).length(),u=ni.set(s[4],s[5],s[6]).length(),c=ni.set(s[8],s[9],s[10]).length();o<0&&(l=-l),Ne.copy(this);let f=1/l,h=1/u,g=1/c;return Ne.elements[0]*=f,Ne.elements[1]*=f,Ne.elements[2]*=f,Ne.elements[4]*=h,Ne.elements[5]*=h,Ne.elements[6]*=h,Ne.elements[8]*=g,Ne.elements[9]*=g,Ne.elements[10]*=g,n.setFromRotationMatrix(Ne),i.x=l,i.y=u,i.z=c,this}makePerspective(t,n,i,s,o,l,u=er,c=!1){let f=this.elements,h=2*o/(n-t),g=2*o/(i-s),y=(n+t)/(n-t),_=(i+s)/(i-s),S,w;if(c)S=o/(l-o),w=l*o/(l-o);else if(u===er)S=-(l+o)/(l-o),w=-2*l*o/(l-o);else if(u===wa)S=-l/(l-o),w=-l*o/(l-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+u);return f[0]=h,f[4]=0,f[8]=y,f[12]=0,f[1]=0,f[5]=g,f[9]=_,f[13]=0,f[2]=0,f[6]=0,f[10]=S,f[14]=w,f[3]=0,f[7]=0,f[11]=-1,f[15]=0,this}makeOrthographic(t,n,i,s,o,l,u=er,c=!1){let f=this.elements,h=2/(n-t),g=2/(i-s),y=-(n+t)/(n-t),_=-(i+s)/(i-s),S,w;if(c)S=1/(l-o),w=l/(l-o);else if(u===er)S=-2/(l-o),w=-(l+o)/(l-o);else if(u===wa)S=-1/(l-o),w=-o/(l-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+u);return f[0]=h,f[4]=0,f[8]=0,f[12]=y,f[1]=0,f[5]=g,f[9]=0,f[13]=_,f[2]=0,f[6]=0,f[10]=S,f[14]=w,f[3]=0,f[7]=0,f[11]=0,f[15]=1,this}equals(t){let n=this.elements,i=t.elements;for(let s=0;s<16;s++)if(n[s]!==i[s])return!1;return!0}fromArray(t,n=0){for(let i=0;i<16;i++)this.elements[i]=t[i+n];return this}toArray(t=[],n=0){let i=this.elements;return t[n]=i[0],t[n+1]=i[1],t[n+2]=i[2],t[n+3]=i[3],t[n+4]=i[4],t[n+5]=i[5],t[n+6]=i[6],t[n+7]=i[7],t[n+8]=i[8],t[n+9]=i[9],t[n+10]=i[10],t[n+11]=i[11],t[n+12]=i[12],t[n+13]=i[13],t[n+14]=i[14],t[n+15]=i[15],t}},ni=new B,Ne=new ft,rp=new B(0,0,0),sp=new B(1,1,1),fn=new B,kr=new B,ye=new B,_c=new ft,vc=new en,yi=class e{constructor(t=0,n=0,i=0,s=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,n,i,s=this._order){return this._x=t,this._y=n,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,n=this._order,i=!0){let s=t.elements,o=s[0],l=s[4],u=s[8],c=s[1],f=s[5],h=s[9],g=s[2],y=s[6],_=s[10];switch(n){case"XYZ":this._y=Math.asin(ut(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(-h,_),this._z=Math.atan2(-l,o)):(this._x=Math.atan2(y,f),this._z=0);break;case"YXZ":this._x=Math.asin(-ut(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(u,_),this._z=Math.atan2(c,f)):(this._y=Math.atan2(-g,o),this._z=0);break;case"ZXY":this._x=Math.asin(ut(y,-1,1)),Math.abs(y)<.9999999?(this._y=Math.atan2(-g,_),this._z=Math.atan2(-l,f)):(this._y=0,this._z=Math.atan2(c,o));break;case"ZYX":this._y=Math.asin(-ut(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(y,_),this._z=Math.atan2(c,o)):(this._x=0,this._z=Math.atan2(-l,f));break;case"YZX":this._z=Math.asin(ut(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,f),this._y=Math.atan2(-g,o)):(this._x=0,this._y=Math.atan2(u,_));break;case"XZY":this._z=Math.asin(-ut(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(y,f),this._y=Math.atan2(u,o)):(this._x=Math.atan2(-h,_),this._y=0);break;default:Qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,n,i){return _c.makeRotationFromQuaternion(t),this.setFromRotationMatrix(_c,n,i)}setFromVector3(t,n=this._order){return this.set(t.x,t.y,t.z,n)}reorder(t){return vc.setFromEuler(this),this.setFromQuaternion(vc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],n=0){return t[n]=this._x,t[n+1]=this._y,t[n+2]=this._z,t[n+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yi.DEFAULT_ORDER="XYZ";var fs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},op=0,Sc=new B,ii=new en,Je=new ft,zr=new B,$i=new B,ap=new B,lp=new en,Mc=new B(1,0,0),bc=new B(0,1,0),wc=new B(0,0,1),Ec={type:"added"},cp={type:"removed"},ri={type:"childadded",child:null},Go={type:"childremoved",child:null},yn=class e extends gn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:op++}),this.uuid=bi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new B,n=new yi,i=new en,s=new B(1,1,1);function o(){i.setFromEuler(n,!1)}function l(){n.setFromQuaternion(i,void 0,!1)}n._onChange(o),i._onChange(l),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new at}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,n){this.quaternion.setFromAxisAngle(t,n)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,n){return ii.setFromAxisAngle(t,n),this.quaternion.multiply(ii),this}rotateOnWorldAxis(t,n){return ii.setFromAxisAngle(t,n),this.quaternion.premultiply(ii),this}rotateX(t){return this.rotateOnAxis(Mc,t)}rotateY(t){return this.rotateOnAxis(bc,t)}rotateZ(t){return this.rotateOnAxis(wc,t)}translateOnAxis(t,n){return Sc.copy(t).applyQuaternion(this.quaternion),this.position.add(Sc.multiplyScalar(n)),this}translateX(t){return this.translateOnAxis(Mc,t)}translateY(t){return this.translateOnAxis(bc,t)}translateZ(t){return this.translateOnAxis(wc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Je.copy(this.matrixWorld).invert())}lookAt(t,n,i){t.isVector3?zr.copy(t):zr.set(t,n,i);let s=this.parent;this.updateWorldMatrix(!0,!1),$i.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Je.lookAt($i,zr,this.up):Je.lookAt(zr,$i,this.up),this.quaternion.setFromRotationMatrix(Je),s&&(Je.extractRotation(s.matrixWorld),ii.setFromRotationMatrix(Je),this.quaternion.premultiply(ii.invert()))}add(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return t===this?(Zt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ec),ri.child=t,this.dispatchEvent(ri),ri.child=null):Zt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let n=this.children.indexOf(t);return n!==-1&&(t.parent=null,this.children.splice(n,1),t.dispatchEvent(cp),Go.child=t,this.dispatchEvent(Go),Go.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Je.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Je.multiply(t.parent.matrixWorld)),t.applyMatrix4(Je),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ec),ri.child=t,this.dispatchEvent(ri),ri.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,n){if(this[t]===n)return this;for(let i=0,s=this.children.length;i<s;i++){let l=this.children[i].getObjectByProperty(t,n);if(l!==void 0)return l}}getObjectsByProperty(t,n,i=[]){this[t]===n&&i.push(this);let s=this.children;for(let o=0,l=s.length;o<l;o++)s[o].getObjectsByProperty(t,n,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($i,t,ap),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($i,lp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let n=this.matrixWorld.elements;return t.set(n[8],n[9],n[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverseVisible(t)}traverseAncestors(t){let n=this.parent;n!==null&&(t(n),n.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let n=t.x,i=t.y,s=t.z,o=this.matrix.elements;o[12]+=n-o[0]*n-o[4]*i-o[8]*s,o[13]+=i-o[1]*n-o[5]*i-o[9]*s,o[14]+=s-o[2]*n-o[6]*i-o[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].updateMatrixWorld(t)}updateWorldMatrix(t,n,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),n===!0){let o=this.children;for(let l=0,u=o.length;l<u;l++)o[l].updateWorldMatrix(!1,!0,i)}}toJSON(t){let n=t===void 0||typeof t=="string",i={};n&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(u=>({...u,boundingBox:u.boundingBox?u.boundingBox.toJSON():void 0,boundingSphere:u.boundingSphere?u.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(u=>({...u})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function o(u,c){return u[c.uuid]===void 0&&(u[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(t.geometries,this.geometry);let u=this.geometry.parameters;if(u!==void 0&&u.shapes!==void 0){let c=u.shapes;if(Array.isArray(c))for(let f=0,h=c.length;f<h;f++){let g=c[f];o(t.shapes,g)}else o(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let u=[];for(let c=0,f=this.material.length;c<f;c++)u.push(o(t.materials,this.material[c]));s.material=u}else s.material=o(t.materials,this.material);if(this.children.length>0){s.children=[];for(let u=0;u<this.children.length;u++)s.children.push(this.children[u].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let u=0;u<this.animations.length;u++){let c=this.animations[u];s.animations.push(o(t.animations,c))}}if(n){let u=l(t.geometries),c=l(t.materials),f=l(t.textures),h=l(t.images),g=l(t.shapes),y=l(t.skeletons),_=l(t.animations),S=l(t.nodes);u.length>0&&(i.geometries=u),c.length>0&&(i.materials=c),f.length>0&&(i.textures=f),h.length>0&&(i.images=h),g.length>0&&(i.shapes=g),y.length>0&&(i.skeletons=y),_.length>0&&(i.animations=_),S.length>0&&(i.nodes=S)}return i.object=s,i;function l(u){let c=[];for(let f in u){let h=u[f];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,n=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),n===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};yn.DEFAULT_UP=new B(0,1,0);yn.DEFAULT_MATRIX_AUTO_UPDATE=!0;yn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ru={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},dn={h:0,s:0,l:0},Vr={h:0,s:0,l:0};function Xo(e,t,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var te=class{constructor(t,n,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,n,i)}set(t,n,i){if(n===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,n,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,n=Ae){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Te.colorSpaceToWorking(this,n),this}setRGB(t,n,i,s=Te.workingColorSpace){return this.r=t,this.g=n,this.b=i,Te.colorSpaceToWorking(this,s),this}setHSL(t,n,i,s=Te.workingColorSpace){if(t=tp(t,1),n=ut(n,0,1),i=ut(i,0,1),n===0)this.r=this.g=this.b=i;else{let o=i<=.5?i*(1+n):i+n-i*n,l=2*i-o;this.r=Xo(l,o,t+1/3),this.g=Xo(l,o,t),this.b=Xo(l,o,t-1/3)}return Te.colorSpaceToWorking(this,s),this}setStyle(t,n=Ae){function i(o){o!==void 0&&parseFloat(o)<1&&Qt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let o,l=s[1],u=s[2];switch(l){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(u))return i(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,n);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(u))return i(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,n);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(u))return i(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,n);break;default:Qt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let o=s[1],l=o.length;if(l===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,n);if(l===6)return this.setHex(parseInt(o,16),n);Qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,n);return this}setColorName(t,n=Ae){let i=ru[t.toLowerCase()];return i!==void 0?this.setHex(i,n):Qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=tn(t.r),this.g=tn(t.g),this.b=tn(t.b),this}copyLinearToSRGB(t){return this.r=mi(t.r),this.g=mi(t.g),this.b=mi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ae){return Te.workingToColorSpace(oe.copy(this),t),Math.round(ut(oe.r*255,0,255))*65536+Math.round(ut(oe.g*255,0,255))*256+Math.round(ut(oe.b*255,0,255))}getHexString(t=Ae){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,n=Te.workingColorSpace){Te.workingToColorSpace(oe.copy(this),n);let i=oe.r,s=oe.g,o=oe.b,l=Math.max(i,s,o),u=Math.min(i,s,o),c,f,h=(u+l)/2;if(u===l)c=0,f=0;else{let g=l-u;switch(f=h<=.5?g/(l+u):g/(2-l-u),l){case i:c=(s-o)/g+(s<o?6:0);break;case s:c=(o-i)/g+2;break;case o:c=(i-s)/g+4;break}c/=6}return t.h=c,t.s=f,t.l=h,t}getRGB(t,n=Te.workingColorSpace){return Te.workingToColorSpace(oe.copy(this),n),t.r=oe.r,t.g=oe.g,t.b=oe.b,t}getStyle(t=Ae){Te.workingToColorSpace(oe.copy(this),t);let n=oe.r,i=oe.g,s=oe.b;return t!==Ae?`color(${t} ${n.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(n*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,n,i){return this.getHSL(dn),this.setHSL(dn.h+t,dn.s+n,dn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,n){return this.r=t.r+n.r,this.g=t.g+n.g,this.b=t.b+n.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,n){return this.r+=(t.r-this.r)*n,this.g+=(t.g-this.g)*n,this.b+=(t.b-this.b)*n,this}lerpColors(t,n,i){return this.r=t.r+(n.r-t.r)*i,this.g=t.g+(n.g-t.g)*i,this.b=t.b+(n.b-t.b)*i,this}lerpHSL(t,n){this.getHSL(dn),t.getHSL(Vr);let i=Uo(dn.h,Vr.h,n),s=Uo(dn.s,Vr.s,n),o=Uo(dn.l,Vr.l,n);return this.setHSL(i,s,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let n=this.r,i=this.g,s=this.b,o=t.elements;return this.r=o[0]*n+o[3]*i+o[6]*s,this.g=o[1]*n+o[4]*i+o[7]*s,this.b=o[2]*n+o[5]*i+o[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,n=0){return this.r=t[n],this.g=t[n+1],this.b=t[n+2],this}toArray(t=[],n=0){return t[n]=this.r,t[n+1]=this.g,t[n+2]=this.b,t}fromBufferAttribute(t,n){return this.r=t.getX(n),this.g=t.getY(n),this.b=t.getZ(n),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},oe=new te;te.NAMES=ru;var De=new B,$e=new B,Wo=new B,Ke=new B,si=new B,oi=new B,Tc=new B,Yo=new B,qo=new B,Zo=new B,Jo=new _e,$o=new _e,Ko=new _e,Ot=class e{constructor(t=new B,n=new B,i=new B){this.a=t,this.b=n,this.c=i}static getNormal(t,n,i,s){s.subVectors(i,n),De.subVectors(t,n),s.cross(De);let o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(t,n,i,s,o){De.subVectors(s,n),$e.subVectors(i,n),Wo.subVectors(t,n);let l=De.dot(De),u=De.dot($e),c=De.dot(Wo),f=$e.dot($e),h=$e.dot(Wo),g=l*f-u*u;if(g===0)return o.set(0,0,0),null;let y=1/g,_=(f*c-u*h)*y,S=(l*h-u*c)*y;return o.set(1-_-S,S,_)}static containsPoint(t,n,i,s){return this.getBarycoord(t,n,i,s,Ke)===null?!1:Ke.x>=0&&Ke.y>=0&&Ke.x+Ke.y<=1}static getInterpolation(t,n,i,s,o,l,u,c){return this.getBarycoord(t,n,i,s,Ke)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(o,Ke.x),c.addScaledVector(l,Ke.y),c.addScaledVector(u,Ke.z),c)}static getInterpolatedAttribute(t,n,i,s,o,l){return Jo.setScalar(0),$o.setScalar(0),Ko.setScalar(0),Jo.fromBufferAttribute(t,n),$o.fromBufferAttribute(t,i),Ko.fromBufferAttribute(t,s),l.setScalar(0),l.addScaledVector(Jo,o.x),l.addScaledVector($o,o.y),l.addScaledVector(Ko,o.z),l}static isFrontFacing(t,n,i,s){return De.subVectors(i,n),$e.subVectors(t,n),De.cross($e).dot(s)<0}set(t,n,i){return this.a.copy(t),this.b.copy(n),this.c.copy(i),this}setFromPointsAndIndices(t,n,i,s){return this.a.copy(t[n]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,n,i,s){return this.a.fromBufferAttribute(t,n),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return De.subVectors(this.c,this.b),$e.subVectors(this.a,this.b),De.cross($e).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,i,s,o){return e.getInterpolation(t,this.a,this.b,this.c,n,i,s,o)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,n){let i=this.a,s=this.b,o=this.c,l,u;si.subVectors(s,i),oi.subVectors(o,i),Yo.subVectors(t,i);let c=si.dot(Yo),f=oi.dot(Yo);if(c<=0&&f<=0)return n.copy(i);qo.subVectors(t,s);let h=si.dot(qo),g=oi.dot(qo);if(h>=0&&g<=h)return n.copy(s);let y=c*g-h*f;if(y<=0&&c>=0&&h<=0)return l=c/(c-h),n.copy(i).addScaledVector(si,l);Zo.subVectors(t,o);let _=si.dot(Zo),S=oi.dot(Zo);if(S>=0&&_<=S)return n.copy(o);let w=_*f-c*S;if(w<=0&&f>=0&&S<=0)return u=f/(f-S),n.copy(i).addScaledVector(oi,u);let E=h*S-_*g;if(E<=0&&g-h>=0&&_-S>=0)return Tc.subVectors(o,s),u=(g-h)/(g-h+(_-S)),n.copy(s).addScaledVector(Tc,u);let C=1/(E+w+y);return l=w*C,u=y*C,n.copy(i).addScaledVector(si,l).addScaledVector(oi,u)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},qt=class{constructor(t=new B(1/0,1/0,1/0),n=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=n}set(t,n){return this.min.copy(t),this.max.copy(n),this}setFromArray(t){this.makeEmpty();for(let n=0,i=t.length;n<i;n+=3)this.expandByPoint(Oe.fromArray(t,n));return this}setFromBufferAttribute(t){this.makeEmpty();for(let n=0,i=t.count;n<i;n++)this.expandByPoint(Oe.fromBufferAttribute(t,n));return this}setFromPoints(t){this.makeEmpty();for(let n=0,i=t.length;n<i;n++)this.expandByPoint(t[n]);return this}setFromCenterAndSize(t,n){let i=Oe.copy(n).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,n=!1){return this.makeEmpty(),this.expandByObject(t,n)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,n=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let o=i.getAttribute("position");if(n===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let l=0,u=o.count;l<u;l++)t.isMesh===!0?t.getVertexPosition(l,Oe):Oe.fromBufferAttribute(o,l),Oe.applyMatrix4(t.matrixWorld),this.expandByPoint(Oe);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Hr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Hr.copy(i.boundingBox)),Hr.applyMatrix4(t.matrixWorld),this.union(Hr)}let s=t.children;for(let o=0,l=s.length;o<l;o++)this.expandByObject(s[o],n);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,n){return n.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Oe),Oe.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let n,i;return t.normal.x>0?(n=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(n=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(n+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(n+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(n+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(n+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),n<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ki),Gr.subVectors(this.max,Ki),ai.subVectors(t.a,Ki),li.subVectors(t.b,Ki),ci.subVectors(t.c,Ki),pn.subVectors(li,ai),mn.subVectors(ci,li),Ln.subVectors(ai,ci);let n=[0,-pn.z,pn.y,0,-mn.z,mn.y,0,-Ln.z,Ln.y,pn.z,0,-pn.x,mn.z,0,-mn.x,Ln.z,0,-Ln.x,-pn.y,pn.x,0,-mn.y,mn.x,0,-Ln.y,Ln.x,0];return!jo(n,ai,li,ci,Gr)||(n=[1,0,0,0,1,0,0,0,1],!jo(n,ai,li,ci,Gr))?!1:(Xr.crossVectors(pn,mn),n=[Xr.x,Xr.y,Xr.z],jo(n,ai,li,ci,Gr))}clampPoint(t,n){return n.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Oe).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Oe).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(je[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),je[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),je[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),je[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),je[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),je[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),je[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),je[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(je),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},je=[new B,new B,new B,new B,new B,new B,new B,new B],Oe=new B,Hr=new qt,ai=new B,li=new B,ci=new B,pn=new B,mn=new B,Ln=new B,Ki=new B,Gr=new B,Xr=new B,Nn=new B;function jo(e,t,n,i,s){for(let o=0,l=e.length-3;o<=l;o+=3){Nn.fromArray(e,o);let u=s.x*Math.abs(Nn.x)+s.y*Math.abs(Nn.y)+s.z*Math.abs(Nn.z),c=t.dot(Nn),f=n.dot(Nn),h=i.dot(Nn);if(Math.max(-Math.max(c,f,h),Math.min(c,f,h))>u)return!1}return!0}var ne=new B,Wr=new K,up=0,Pt=class extends gn{constructor(t,n,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:up++}),this.name="",this.array=t,this.itemSize=n,this.count=t!==void 0?t.length/n:0,this.normalized=i,this.usage=nu,this.updateRanges=[],this.gpuType=Qc,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,n){this.updateRanges.push({start:t,count:n})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,n,i){t*=this.itemSize,i*=n.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[t+s]=n.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let n=0,i=this.count;n<i;n++)Wr.fromBufferAttribute(this,n),Wr.applyMatrix3(t),this.setXY(n,Wr.x,Wr.y);else if(this.itemSize===3)for(let n=0,i=this.count;n<i;n++)ne.fromBufferAttribute(this,n),ne.applyMatrix3(t),this.setXYZ(n,ne.x,ne.y,ne.z);return this}applyMatrix4(t){for(let n=0,i=this.count;n<i;n++)ne.fromBufferAttribute(this,n),ne.applyMatrix4(t),this.setXYZ(n,ne.x,ne.y,ne.z);return this}applyNormalMatrix(t){for(let n=0,i=this.count;n<i;n++)ne.fromBufferAttribute(this,n),ne.applyNormalMatrix(t),this.setXYZ(n,ne.x,ne.y,ne.z);return this}transformDirection(t){for(let n=0,i=this.count;n<i;n++)ne.fromBufferAttribute(this,n),ne.transformDirection(t),this.setXYZ(n,ne.x,ne.y,ne.z);return this}set(t,n=0){return this.array.set(t,n),this}getComponent(t,n){let i=this.array[t*this.itemSize+n];return this.normalized&&(i=Ji(i,this.array)),i}setComponent(t,n,i){return this.normalized&&(i=pe(i,this.array)),this.array[t*this.itemSize+n]=i,this}getX(t){let n=this.array[t*this.itemSize];return this.normalized&&(n=Ji(n,this.array)),n}setX(t,n){return this.normalized&&(n=pe(n,this.array)),this.array[t*this.itemSize]=n,this}getY(t){let n=this.array[t*this.itemSize+1];return this.normalized&&(n=Ji(n,this.array)),n}setY(t,n){return this.normalized&&(n=pe(n,this.array)),this.array[t*this.itemSize+1]=n,this}getZ(t){let n=this.array[t*this.itemSize+2];return this.normalized&&(n=Ji(n,this.array)),n}setZ(t,n){return this.normalized&&(n=pe(n,this.array)),this.array[t*this.itemSize+2]=n,this}getW(t){let n=this.array[t*this.itemSize+3];return this.normalized&&(n=Ji(n,this.array)),n}setW(t,n){return this.normalized&&(n=pe(n,this.array)),this.array[t*this.itemSize+3]=n,this}setXY(t,n,i){return t*=this.itemSize,this.normalized&&(n=pe(n,this.array),i=pe(i,this.array)),this.array[t+0]=n,this.array[t+1]=i,this}setXYZ(t,n,i,s){return t*=this.itemSize,this.normalized&&(n=pe(n,this.array),i=pe(i,this.array),s=pe(s,this.array)),this.array[t+0]=n,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,n,i,s,o){return t*=this.itemSize,this.normalized&&(n=pe(n,this.array),i=pe(i,this.array),s=pe(s,this.array),o=pe(o,this.array)),this.array[t+0]=n,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var xi=class extends Pt{constructor(t,n,i){super(new Uint16Array(t),n,i)}};var On=class extends Pt{constructor(t,n,i){super(new Uint32Array(t),n,i)}};var Pe=class extends Pt{constructor(t,n,i){super(new Float32Array(t),n,i)}},hp=new qt,ji=new B,Qo=new B,or=class{constructor(t=new B,n=-1){this.isSphere=!0,this.center=t,this.radius=n}set(t,n){return this.center.copy(t),this.radius=n,this}setFromPoints(t,n){let i=this.center;n!==void 0?i.copy(n):hp.setFromPoints(t).getCenter(i);let s=0;for(let o=0,l=t.length;o<l;o++)s=Math.max(s,i.distanceToSquared(t[o]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let n=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=n*n}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,n){let i=this.center.distanceToSquared(t);return n.copy(t),i>this.radius*this.radius&&(n.sub(this.center).normalize(),n.multiplyScalar(this.radius).add(this.center)),n}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ji.subVectors(t,this.center);let n=ji.lengthSq();if(n>this.radius*this.radius){let i=Math.sqrt(n),s=(i-this.radius)*.5;this.center.addScaledVector(ji,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Qo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ji.copy(t.center).add(Qo)),this.expandByPoint(ji.copy(t.center).sub(Qo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},fp=0,Ee=new ft,ta=new yn,ui=new B,xe=new qt,Qi=new qt,re=new B,ce=class e extends gn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fp++}),this.uuid=bi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new($d(t)?On:xi)(t,1):this.index=t,this}setIndirect(t,n=0){return this.indirect=t,this.indirectOffset=n,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,n){return this.attributes[t]=n,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,n,i=0){this.groups.push({start:t,count:n,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,n){this.drawRange.start=t,this.drawRange.count=n}applyMatrix4(t){let n=this.attributes.position;n!==void 0&&(n.applyMatrix4(t),n.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let o=new at().getNormalMatrix(t);i.applyNormalMatrix(o),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ee.makeRotationFromQuaternion(t),this.applyMatrix4(Ee),this}rotateX(t){return Ee.makeRotationX(t),this.applyMatrix4(Ee),this}rotateY(t){return Ee.makeRotationY(t),this.applyMatrix4(Ee),this}rotateZ(t){return Ee.makeRotationZ(t),this.applyMatrix4(Ee),this}translate(t,n,i){return Ee.makeTranslation(t,n,i),this.applyMatrix4(Ee),this}scale(t,n,i){return Ee.makeScale(t,n,i),this.applyMatrix4(Ee),this}lookAt(t){return ta.lookAt(t),ta.updateMatrix(),this.applyMatrix4(ta.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ui).negate(),this.translate(ui.x,ui.y,ui.z),this}setFromPoints(t){let n=this.getAttribute("position");if(n===void 0){let i=[];for(let s=0,o=t.length;s<o;s++){let l=t[s];i.push(l.x,l.y,l.z||0)}this.setAttribute("position",new Pe(i,3))}else{let i=Math.min(t.length,n.count);for(let s=0;s<i;s++){let o=t[s];n.setXYZ(s,o.x,o.y,o.z||0)}t.length>n.count&&Qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new qt);let t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),n)for(let i=0,s=n.length;i<s;i++){let o=n[i];xe.setFromBufferAttribute(o),this.morphTargetsRelative?(re.addVectors(this.boundingBox.min,xe.min),this.boundingBox.expandByPoint(re),re.addVectors(this.boundingBox.max,xe.max),this.boundingBox.expandByPoint(re)):(this.boundingBox.expandByPoint(xe.min),this.boundingBox.expandByPoint(xe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Zt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new or);let t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let i=this.boundingSphere.center;if(xe.setFromBufferAttribute(t),n)for(let o=0,l=n.length;o<l;o++){let u=n[o];Qi.setFromBufferAttribute(u),this.morphTargetsRelative?(re.addVectors(xe.min,Qi.min),xe.expandByPoint(re),re.addVectors(xe.max,Qi.max),xe.expandByPoint(re)):(xe.expandByPoint(Qi.min),xe.expandByPoint(Qi.max))}xe.getCenter(i);let s=0;for(let o=0,l=t.count;o<l;o++)re.fromBufferAttribute(t,o),s=Math.max(s,i.distanceToSquared(re));if(n)for(let o=0,l=n.length;o<l;o++){let u=n[o],c=this.morphTargetsRelative;for(let f=0,h=u.count;f<h;f++)re.fromBufferAttribute(u,f),c&&(ui.fromBufferAttribute(t,f),re.add(ui)),s=Math.max(s,i.distanceToSquared(re))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Zt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,n=this.attributes;if(t===null||n.position===void 0||n.normal===void 0||n.uv===void 0){Zt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=n.position,s=n.normal,o=n.uv,l=this.getAttribute("tangent");(l===void 0||l.count!==i.count)&&(l=new Pt(new Float32Array(4*i.count),4),this.setAttribute("tangent",l));let u=[],c=[];for(let I=0;I<i.count;I++)u[I]=new B,c[I]=new B;let f=new B,h=new B,g=new B,y=new K,_=new K,S=new K,w=new B,E=new B;function C(I,T,P){f.fromBufferAttribute(i,I),h.fromBufferAttribute(i,T),g.fromBufferAttribute(i,P),y.fromBufferAttribute(o,I),_.fromBufferAttribute(o,T),S.fromBufferAttribute(o,P),h.sub(f),g.sub(f),_.sub(y),S.sub(y);let N=1/(_.x*S.y-S.x*_.y);isFinite(N)&&(w.copy(h).multiplyScalar(S.y).addScaledVector(g,-_.y).multiplyScalar(N),E.copy(g).multiplyScalar(_.x).addScaledVector(h,-S.x).multiplyScalar(N),u[I].add(w),u[T].add(w),u[P].add(w),c[I].add(E),c[T].add(E),c[P].add(E))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let I=0,T=A.length;I<T;++I){let P=A[I],N=P.start,L=P.count;for(let D=N,z=N+L;D<z;D+=3)C(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let x=new B,m=new B,b=new B,p=new B;function F(I){b.fromBufferAttribute(s,I),p.copy(b);let T=u[I];x.copy(T),x.sub(b.multiplyScalar(b.dot(T))).normalize(),m.crossVectors(p,T);let N=m.dot(c[I])<0?-1:1;l.setXYZW(I,x.x,x.y,x.z,N)}for(let I=0,T=A.length;I<T;++I){let P=A[I],N=P.start,L=P.count;for(let D=N,z=N+L;D<z;D+=3)F(t.getX(D+0)),F(t.getX(D+1)),F(t.getX(D+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,n=this.getAttribute("position");if(n!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==n.count)i=new Pt(new Float32Array(n.count*3),3),this.setAttribute("normal",i);else for(let y=0,_=i.count;y<_;y++)i.setXYZ(y,0,0,0);let s=new B,o=new B,l=new B,u=new B,c=new B,f=new B,h=new B,g=new B;if(t)for(let y=0,_=t.count;y<_;y+=3){let S=t.getX(y+0),w=t.getX(y+1),E=t.getX(y+2);s.fromBufferAttribute(n,S),o.fromBufferAttribute(n,w),l.fromBufferAttribute(n,E),h.subVectors(l,o),g.subVectors(s,o),h.cross(g),u.fromBufferAttribute(i,S),c.fromBufferAttribute(i,w),f.fromBufferAttribute(i,E),u.add(h),c.add(h),f.add(h),i.setXYZ(S,u.x,u.y,u.z),i.setXYZ(w,c.x,c.y,c.z),i.setXYZ(E,f.x,f.y,f.z)}else for(let y=0,_=n.count;y<_;y+=3)s.fromBufferAttribute(n,y+0),o.fromBufferAttribute(n,y+1),l.fromBufferAttribute(n,y+2),h.subVectors(l,o),g.subVectors(s,o),h.cross(g),i.setXYZ(y+0,h.x,h.y,h.z),i.setXYZ(y+1,h.x,h.y,h.z),i.setXYZ(y+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let n=0,i=t.count;n<i;n++)re.fromBufferAttribute(t,n),re.normalize(),t.setXYZ(n,re.x,re.y,re.z)}toNonIndexed(){function t(u,c){let f=u.array,h=u.itemSize,g=u.normalized,y=new f.constructor(c.length*h),_=0,S=0;for(let w=0,E=c.length;w<E;w++){u.isInterleavedBufferAttribute?_=c[w]*u.data.stride+u.offset:_=c[w]*h;for(let C=0;C<h;C++)y[S++]=f[_++]}return new Pt(y,h,g)}if(this.index===null)return Qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let n=new e,i=this.index.array,s=this.attributes;for(let u in s){let c=s[u],f=t(c,i);n.setAttribute(u,f)}let o=this.morphAttributes;for(let u in o){let c=[],f=o[u];for(let h=0,g=f.length;h<g;h++){let y=f[h],_=t(y,i);c.push(_)}n.morphAttributes[u]=c}n.morphTargetsRelative=this.morphTargetsRelative;let l=this.groups;for(let u=0,c=l.length;u<c;u++){let f=l[u];n.addGroup(f.start,f.count,f.materialIndex)}return n}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let f in c)c[f]!==void 0&&(t[f]=c[f]);return t}t.data={attributes:{}};let n=this.index;n!==null&&(t.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});let i=this.attributes;for(let c in i){let f=i[c];t.data.attributes[c]=f.toJSON(t.data)}let s={},o=!1;for(let c in this.morphAttributes){let f=this.morphAttributes[c],h=[];for(let g=0,y=f.length;g<y;g++){let _=f[g];h.push(_.toJSON(t.data))}h.length>0&&(s[c]=h,o=!0)}o&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let l=this.groups;l.length>0&&(t.data.groups=JSON.parse(JSON.stringify(l)));let u=this.boundingSphere;return u!==null&&(t.data.boundingSphere=u.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let n={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let f in s){let h=s[f];this.setAttribute(f,h.clone(n))}let o=t.morphAttributes;for(let f in o){let h=[],g=o[f];for(let y=0,_=g.length;y<_;y++)h.push(g[y].clone(n));this.morphAttributes[f]=h}this.morphTargetsRelative=t.morphTargetsRelative;let l=t.groups;for(let f=0,h=l.length;f<h;f++){let g=l[f];this.addGroup(g.start,g.count,g.materialIndex)}let u=t.boundingBox;u!==null&&(this.boundingBox=u.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var ea=new B,dp=new B,pp=new at,Ce=class{constructor(t=new B(1,0,0),n=0){this.isPlane=!0,this.normal=t,this.constant=n}set(t,n){return this.normal.copy(t),this.constant=n,this}setComponents(t,n,i,s){return this.normal.set(t,n,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,n){return this.normal.copy(t),this.constant=-n.dot(this.normal),this}setFromCoplanarPoints(t,n,i){let s=ea.subVectors(i,n).cross(dp.subVectors(t,n)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,n){return n.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,n,i=!0){let s=t.delta(ea),o=this.normal.dot(s);if(o===0)return this.distanceToPoint(t.start)===0?n.copy(t.start):null;let l=-(t.start.dot(this.normal)+this.constant)/o;return i===!0&&(l<0||l>1)?null:n.copy(t.start).addScaledVector(s,l)}intersectsLine(t){let n=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return n<0&&i>0||i<0&&n>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,n){let i=n||pp.getNormalMatrix(t),s=this.coplanarPoint(ea).applyMatrix4(t),o=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},mp=0,ds=class extends gn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mp++}),this.uuid=bi(),this.name="",this.type="Material",this.blending=Hc,this.side=Mi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Xc,this.blendDst=Wc,this.blendEquation=Gc,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new te(0,0,0),this.blendAlpha=0,this.depthFunc=as,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=eu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=os,this.stencilZFail=os,this.stencilZPass=os,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let n in t){let i=t[n];if(i===void 0){Qt(`Material: parameter '${n}' has value of undefined.`);continue}let s=this[n];if(s===void 0){Qt(`Material: '${n}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[n]=i}}toJSON(t){let n=t===void 0||typeof t=="string";n&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(o=>o.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(o){let l=[];for(let u in o){let c=o[u];delete c.metadata,l.push(c)}return l}if(n){let o=s(t.textures),l=s(t.images);o.length>0&&(i.textures=o),l.length>0&&(i.images=l)}return i}fromJSON(t,n){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new te().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Ce().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=n[t.map]||null),t.matcap!==void 0&&(this.matcap=n[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=n[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=n[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=n[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new K().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=n[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=n[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=n[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=n[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=n[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=n[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=n[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=n[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=n[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=n[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=n[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=n[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=n[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=n[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new K().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=n[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=n[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=n[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=n[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=n[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=n[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=n[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let n=t.clippingPlanes,i=null;if(n!==null){let s=n.length;i=new Array(s);for(let o=0;o!==s;++o)i[o]=n[o].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Qe=new B,na=new B,Yr=new B,qr=new B,He=class{constructor(t=new B,n=new B(0,0,-1)){this.origin=t,this.direction=n}set(t,n){return this.origin.copy(t),this.direction.copy(n),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,n){return n.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Qe)),this}closestPointToPoint(t,n){n.subVectors(t,this.origin);let i=n.dot(this.direction);return i<0?n.copy(this.origin):n.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let n=Qe.subVectors(t,this.origin).dot(this.direction);return n<0?this.origin.distanceToSquared(t):(Qe.copy(this.origin).addScaledVector(this.direction,n),Qe.distanceToSquared(t))}distanceSqToSegment(t,n,i,s){na.copy(t).add(n).multiplyScalar(.5),Yr.copy(n).sub(t).normalize(),qr.copy(this.origin).sub(na);let o=t.distanceTo(n)*.5,l=-this.direction.dot(Yr),u=qr.dot(this.direction),c=-qr.dot(Yr),f=qr.lengthSq(),h=Math.abs(1-l*l),g,y,_,S;if(h>0)if(g=l*c-u,y=l*u-c,S=o*h,g>=0)if(y>=-S)if(y<=S){let w=1/h;g*=w,y*=w,_=g*(g+l*y+2*u)+y*(l*g+y+2*c)+f}else y=o,g=Math.max(0,-(l*y+u)),_=-g*g+y*(y+2*c)+f;else y=-o,g=Math.max(0,-(l*y+u)),_=-g*g+y*(y+2*c)+f;else y<=-S?(g=Math.max(0,-(-l*o+u)),y=g>0?-o:Math.min(Math.max(-o,-c),o),_=-g*g+y*(y+2*c)+f):y<=S?(g=0,y=Math.min(Math.max(-o,-c),o),_=y*(y+2*c)+f):(g=Math.max(0,-(l*o+u)),y=g>0?o:Math.min(Math.max(-o,-c),o),_=-g*g+y*(y+2*c)+f);else y=l>0?-o:o,g=Math.max(0,-(l*y+u)),_=-g*g+y*(y+2*c)+f;return i&&i.copy(this.origin).addScaledVector(this.direction,g),s&&s.copy(na).addScaledVector(Yr,y),_}intersectSphere(t,n){if(t.radius<0)return null;Qe.subVectors(t.center,this.origin);let i=Qe.dot(this.direction),s=Qe.dot(Qe)-i*i,o=t.radius*t.radius;if(s>o)return null;let l=Math.sqrt(o-s),u=i-l,c=i+l;return c<0?null:u<0?this.at(c,n):this.at(u,n)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let n=t.normal.dot(this.direction);if(n===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/n;return i>=0?i:null}intersectPlane(t,n){let i=this.distanceToPlane(t);return i===null?null:this.at(i,n)}intersectsPlane(t){let n=t.distanceToPoint(this.origin);return n===0||t.normal.dot(this.direction)*n<0}intersectBox(t,n){let i,s,o,l,u,c,f=1/this.direction.x,h=1/this.direction.y,g=1/this.direction.z,y=this.origin;return f>=0?(i=(t.min.x-y.x)*f,s=(t.max.x-y.x)*f):(i=(t.max.x-y.x)*f,s=(t.min.x-y.x)*f),h>=0?(o=(t.min.y-y.y)*h,l=(t.max.y-y.y)*h):(o=(t.max.y-y.y)*h,l=(t.min.y-y.y)*h),i>l||o>s||((o>i||isNaN(i))&&(i=o),(l<s||isNaN(s))&&(s=l),g>=0?(u=(t.min.z-y.z)*g,c=(t.max.z-y.z)*g):(u=(t.max.z-y.z)*g,c=(t.min.z-y.z)*g),i>c||u>s)||((u>i||i!==i)&&(i=u),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,n)}intersectsBox(t){return this.intersectBox(t,Qe)!==null}intersectTriangle(t,n,i,s,o){let l=this.origin,u=this.direction,c=u.x,f=u.y,h=u.z,g=t.x-l.x,y=t.y-l.y,_=t.z-l.z,S=n.x-l.x,w=n.y-l.y,E=n.z-l.z,C=i.x-l.x,A=i.y-l.y,x=i.z-l.z,m=Math.abs(c),b=Math.abs(f),p=Math.abs(h),F,I,T,P,N,L,D,z,H,X,Y,q;if(m>=b&&m>=p?(T=c,L=g,H=S,q=C,c>=0?(F=f,I=h,P=y,N=_,D=w,z=E,X=A,Y=x):(F=h,I=f,P=_,N=y,D=E,z=w,X=x,Y=A)):b>=p?(T=f,L=y,H=w,q=A,f>=0?(F=h,I=c,P=_,N=g,D=E,z=S,X=x,Y=C):(F=c,I=h,P=g,N=_,D=S,z=E,X=C,Y=x)):(T=h,L=_,H=E,q=x,h>=0?(F=c,I=f,P=g,N=y,D=S,z=w,X=C,Y=A):(F=f,I=c,P=y,N=g,D=w,z=S,X=A,Y=C)),T===0)return null;let J=F/T,lt=I/T,j=1/T,tt=P-J*L,rt=N-lt*L,Q=D-J*H,et=z-lt*H,wt=X-J*q,ht=Y-lt*q,ct=wt*et-ht*Q,nt=tt*ht-rt*wt,ot=Q*rt-et*tt;if(s){if(ct<0||nt<0||ot<0)return null}else if((ct<0||nt<0||ot<0)&&(ct>0||nt>0||ot>0))return null;let st=ct+nt+ot;if(st===0)return null;let $t=j*(ct*L+nt*H+ot*q);return(st>0?$t<0:$t>0)?null:this.at($t/st,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ps=class extends ds{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.combine=Ra,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Ac=new ft,Dn=new He,Zr=new or,Pc=new B,Jr=new B,$r=new B,Kr=new B,ia=new B,jr=new B,Cc=new B,Qr=new B,ar=class extends yn{constructor(t=new ce,n=new ps){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=n,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,n){return super.copy(t,n),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let n=this.geometry.morphAttributes,i=Object.keys(n);if(i.length>0){let s=n[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,l=s.length;o<l;o++){let u=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[u]=o}}}}getVertexPosition(t,n){let i=this.geometry,s=i.attributes.position,o=i.morphAttributes.position,l=i.morphTargetsRelative;n.fromBufferAttribute(s,t);let u=this.morphTargetInfluences;if(o&&u){jr.set(0,0,0);for(let c=0,f=o.length;c<f;c++){let h=u[c],g=o[c];h!==0&&(ia.fromBufferAttribute(g,t),l?jr.addScaledVector(ia,h):jr.addScaledVector(ia.sub(n),h))}n.add(jr)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,n){let i=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Zr.copy(i.boundingSphere),Zr.applyMatrix4(o),Dn.copy(t.ray).recast(t.near),!(Zr.containsPoint(Dn.origin)===!1&&(Dn.intersectSphere(Zr,Pc)===null||Dn.origin.distanceToSquared(Pc)>(t.far-t.near)**2))&&(Ac.copy(o).invert(),Dn.copy(t.ray).applyMatrix4(Ac),!(i.boundingBox!==null&&Dn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,n,Dn)))}_computeIntersections(t,n,i){let s,o=this.geometry,l=this.material,u=o.index,c=o.attributes.position,f=o.attributes.uv,h=o.attributes.uv1,g=o.attributes.normal,y=o.groups,_=o.drawRange;if(u!==null)if(Array.isArray(l))for(let S=0,w=y.length;S<w;S++){let E=y[S],C=l[E.materialIndex],A=Math.max(E.start,_.start),x=Math.min(u.count,Math.min(E.start+E.count,_.start+_.count));for(let m=A,b=x;m<b;m+=3){let p=u.getX(m),F=u.getX(m+1),I=u.getX(m+2);s=ts(this,C,t,i,f,h,g,p,F,I),s&&(s.faceIndex=Math.floor(m/3),s.face.materialIndex=E.materialIndex,n.push(s))}}else{let S=Math.max(0,_.start),w=Math.min(u.count,_.start+_.count);for(let E=S,C=w;E<C;E+=3){let A=u.getX(E),x=u.getX(E+1),m=u.getX(E+2);s=ts(this,l,t,i,f,h,g,A,x,m),s&&(s.faceIndex=Math.floor(E/3),n.push(s))}}else if(c!==void 0)if(Array.isArray(l))for(let S=0,w=y.length;S<w;S++){let E=y[S],C=l[E.materialIndex],A=Math.max(E.start,_.start),x=Math.min(c.count,Math.min(E.start+E.count,_.start+_.count));for(let m=A,b=x;m<b;m+=3){let p=m,F=m+1,I=m+2;s=ts(this,C,t,i,f,h,g,p,F,I),s&&(s.faceIndex=Math.floor(m/3),s.face.materialIndex=E.materialIndex,n.push(s))}}else{let S=Math.max(0,_.start),w=Math.min(c.count,_.start+_.count);for(let E=S,C=w;E<C;E+=3){let A=E,x=E+1,m=E+2;s=ts(this,l,t,i,f,h,g,A,x,m),s&&(s.faceIndex=Math.floor(E/3),n.push(s))}}}};function gp(e,t,n,i,s,o,l,u){let c;if(t.side===Is?c=i.intersectTriangle(l,o,s,!0,u):c=i.intersectTriangle(s,o,l,t.side===Mi,u),c===null)return null;Qr.copy(u),Qr.applyMatrix4(e.matrixWorld);let f=n.ray.origin.distanceTo(Qr);return f<n.near||f>n.far?null:{distance:f,point:Qr.clone(),object:e}}function ts(e,t,n,i,s,o,l,u,c,f){e.getVertexPosition(u,Jr),e.getVertexPosition(c,$r),e.getVertexPosition(f,Kr);let h=gp(e,t,n,i,Jr,$r,Kr,Cc);if(h){let g=new B;Ot.getBarycoord(Cc,Jr,$r,Kr,g),s&&(h.uv=Ot.getInterpolatedAttribute(s,u,c,f,g,new K)),o&&(h.uv1=Ot.getInterpolatedAttribute(o,u,c,f,g,new K)),l&&(h.normal=Ot.getInterpolatedAttribute(l,u,c,f,g,new B),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let y={a:u,b:c,c:f,normal:new B,materialIndex:0};Ot.getNormal(Jr,$r,Kr,y.normal),h.face=y,h.barycoord=g}return h}var ue=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Qt("Curve: .getPoint() not implemented.")}getPointAt(t,n){let i=this.getUtoTmapping(t);return this.getPoint(i,n)}getPoints(t=5){let n=[];for(let i=0;i<=t;i++)n.push(this.getPoint(i/t));return n}getSpacedPoints(t=5){let n=[];for(let i=0;i<=t;i++)n.push(this.getPointAt(i/t));return n}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let n=[],i,s=this.getPoint(0),o=0;n.push(0);for(let l=1;l<=t;l++)i=this.getPoint(l/t),o+=i.distanceTo(s),n.push(o),s=i;return this.cacheArcLengths=n,n}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,n=null){let i=this.getLengths(),s=0,o=i.length,l;n?l=n:l=t*i[o-1];let u=0,c=o-1,f;for(;u<=c;)if(s=Math.floor(u+(c-u)/2),f=i[s]-l,f<0)u=s+1;else if(f>0)c=s-1;else{c=s;break}if(s=c,i[s]===l)return s/(o-1);let h=i[s],y=i[s+1]-h,_=(l-h)/y;return(s+_)/(o-1)}getTangent(t,n){let s=t-1e-4,o=t+1e-4;s<0&&(s=0),o>1&&(o=1);let l=this.getPoint(s),u=this.getPoint(o),c=n||(l.isVector2?new K:new B);return c.copy(u).sub(l).normalize(),c}getTangentAt(t,n){let i=this.getUtoTmapping(t);return this.getTangent(i,n)}computeFrenetFrames(t,n=!1){let i=new B,s=[],o=[],l=[],u=new B,c=new ft;for(let _=0;_<=t;_++){let S=_/t;s[_]=this.getTangentAt(S,new B)}o[0]=new B,l[0]=new B;let f=Number.MAX_VALUE,h=Math.abs(s[0].x),g=Math.abs(s[0].y),y=Math.abs(s[0].z);h<=f&&(f=h,i.set(1,0,0)),g<=f&&(f=g,i.set(0,1,0)),y<=f&&i.set(0,0,1),u.crossVectors(s[0],i).normalize(),o[0].crossVectors(s[0],u),l[0].crossVectors(s[0],o[0]);for(let _=1;_<=t;_++){if(o[_]=o[_-1].clone(),l[_]=l[_-1].clone(),u.crossVectors(s[_-1],s[_]),u.length()>Number.EPSILON){u.normalize();let S=Math.acos(ut(s[_-1].dot(s[_]),-1,1));o[_].applyMatrix4(c.makeRotationAxis(u,S))}l[_].crossVectors(s[_],o[_])}if(n===!0){let _=Math.acos(ut(o[0].dot(o[t]),-1,1));_/=t,s[0].dot(u.crossVectors(o[0],o[t]))>0&&(_=-_);for(let S=1;S<=t;S++)o[S].applyMatrix4(c.makeRotationAxis(s[S],_*S)),l[S].crossVectors(s[S],o[S])}return{tangents:s,normals:o,binormals:l}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},_i=class extends ue{constructor(t=0,n=0,i=1,s=1,o=0,l=Math.PI*2,u=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=n,this.xRadius=i,this.yRadius=s,this.aStartAngle=o,this.aEndAngle=l,this.aClockwise=u,this.aRotation=c}getPoint(t,n=new K){let i=n,s=Math.PI*2,o=this.aEndAngle-this.aStartAngle,l=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=s;for(;o>s;)o-=s;o<Number.EPSILON&&(l?o=0:o=s),this.aClockwise===!0&&!l&&(o===s?o=-s:o=o-s);let u=this.aStartAngle+t*o,c=this.aX+this.xRadius*Math.cos(u),f=this.aY+this.yRadius*Math.sin(u);if(this.aRotation!==0){let h=Math.cos(this.aRotation),g=Math.sin(this.aRotation),y=c-this.aX,_=f-this.aY;c=y*h-_*g+this.aX,f=y*g+_*h+this.aY}return i.set(c,f)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ms=class extends _i{constructor(t,n,i,s,o,l){super(t,n,i,i,s,o,l),this.isArcCurve=!0,this.type="ArcCurve"}};function Ha(){let e=0,t=0,n=0,i=0;function s(o,l,u,c){e=o,t=u,n=-3*o+3*l-2*u-c,i=2*o-2*l+u+c}return{initCatmullRom:function(o,l,u,c,f){s(l,u,f*(u-o),f*(c-l))},initNonuniformCatmullRom:function(o,l,u,c,f,h,g){let y=(l-o)/f-(u-o)/(f+h)+(u-l)/h,_=(u-l)/h-(c-l)/(h+g)+(c-u)/g;y*=h,_*=h,s(l,u,y,_)},calc:function(o){let l=o*o,u=l*o;return e+t*o+n*l+i*u}}}var Ic=new B,Rc=new B,ra=new Ha,sa=new Ha,oa=new Ha,vi=class extends ue{constructor(t=[],n=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=n,this.curveType=i,this.tension=s}getPoint(t,n=new B){let i=n,s=this.points,o=s.length,l=(o-(this.closed?0:1))*t,u=Math.floor(l),c=l-u;this.closed?u+=u>0?0:(Math.floor(Math.abs(u)/o)+1)*o:c===0&&u===o-1&&(u=o-2,c=1);let f,h;this.closed||u>0?f=s[(u-1)%o]:(Rc.subVectors(s[0],s[1]).add(s[0]),f=Rc);let g=s[u%o],y=s[(u+1)%o];if(this.closed||u+2<o?h=s[(u+2)%o]:(Ic.subVectors(s[o-1],s[o-2]).add(s[o-1]),h=Ic),this.curveType==="centripetal"||this.curveType==="chordal"){let _=this.curveType==="chordal"?.5:.25,S=Math.pow(f.distanceToSquared(g),_),w=Math.pow(g.distanceToSquared(y),_),E=Math.pow(y.distanceToSquared(h),_);w<1e-4&&(w=1),S<1e-4&&(S=w),E<1e-4&&(E=w),ra.initNonuniformCatmullRom(f.x,g.x,y.x,h.x,S,w,E),sa.initNonuniformCatmullRom(f.y,g.y,y.y,h.y,S,w,E),oa.initNonuniformCatmullRom(f.z,g.z,y.z,h.z,S,w,E)}else this.curveType==="catmullrom"&&(ra.initCatmullRom(f.x,g.x,y.x,h.x,this.tension),sa.initCatmullRom(f.y,g.y,y.y,h.y,this.tension),oa.initCatmullRom(f.z,g.z,y.z,h.z,this.tension));return i.set(ra.calc(c),sa.calc(c),oa.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let n=0,i=t.points.length;n<i;n++){let s=t.points[n];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let n=0,i=this.points.length;n<i;n++){let s=this.points[n];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let n=0,i=t.points.length;n<i;n++){let s=t.points[n];this.points.push(new B().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Lc(e,t,n,i,s){let o=(i-t)*.5,l=(s-n)*.5,u=e*e,c=e*u;return(2*n-2*i+o+l)*c+(-3*n+3*i-2*o-l)*u+o*e+n}function yp(e,t){let n=1-e;return n*n*t}function xp(e,t){return 2*(1-e)*e*t}function _p(e,t){return e*e*t}function ir(e,t,n,i){return yp(e,t)+xp(e,n)+_p(e,i)}function vp(e,t){let n=1-e;return n*n*n*t}function Sp(e,t){let n=1-e;return 3*n*n*e*t}function Mp(e,t){return 3*(1-e)*e*e*t}function bp(e,t){return e*e*e*t}function rr(e,t,n,i,s){return vp(e,t)+Sp(e,n)+Mp(e,i)+bp(e,s)}var lr=class extends ue{constructor(t=new K,n=new K,i=new K,s=new K){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=n,this.v2=i,this.v3=s}getPoint(t,n=new K){let i=n,s=this.v0,o=this.v1,l=this.v2,u=this.v3;return i.set(rr(t,s.x,o.x,l.x,u.x),rr(t,s.y,o.y,l.y,u.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},gs=class extends ue{constructor(t=new B,n=new B,i=new B,s=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=n,this.v2=i,this.v3=s}getPoint(t,n=new B){let i=n,s=this.v0,o=this.v1,l=this.v2,u=this.v3;return i.set(rr(t,s.x,o.x,l.x,u.x),rr(t,s.y,o.y,l.y,u.y),rr(t,s.z,o.z,l.z,u.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},cr=class extends ue{constructor(t=new K,n=new K){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=n}getPoint(t,n=new K){let i=n;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,n){return this.getPoint(t,n)}getTangent(t,n=new K){return n.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,n){return this.getTangent(t,n)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ys=class extends ue{constructor(t=new B,n=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=n}getPoint(t,n=new B){let i=n;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,n){return this.getPoint(t,n)}getTangent(t,n=new B){return n.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,n){return this.getTangent(t,n)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ur=class extends ue{constructor(t=new K,n=new K,i=new K){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=n,this.v2=i}getPoint(t,n=new K){let i=n,s=this.v0,o=this.v1,l=this.v2;return i.set(ir(t,s.x,o.x,l.x),ir(t,s.y,o.y,l.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},xs=class extends ue{constructor(t=new B,n=new B,i=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=n,this.v2=i}getPoint(t,n=new B){let i=n,s=this.v0,o=this.v1,l=this.v2;return i.set(ir(t,s.x,o.x,l.x),ir(t,s.y,o.y,l.y),ir(t,s.z,o.z,l.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},hr=class extends ue{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,n=new K){let i=n,s=this.points,o=(s.length-1)*t,l=Math.floor(o),u=o-l,c=s[l===0?l:l-1],f=s[l],h=s[l>s.length-2?s.length-1:l+1],g=s[l>s.length-3?s.length-1:l+2];return i.set(Lc(u,c.x,f.x,h.x,g.x),Lc(u,c.y,f.y,h.y,g.y)),i}copy(t){super.copy(t),this.points=[];for(let n=0,i=t.points.length;n<i;n++){let s=t.points[n];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let n=0,i=this.points.length;n<i;n++){let s=this.points[n];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let n=0,i=t.points.length;n<i;n++){let s=t.points[n];this.points.push(new K().fromArray(s))}return this}},Nc=Object.freeze({__proto__:null,ArcCurve:ms,CatmullRomCurve3:vi,CubicBezierCurve:lr,CubicBezierCurve3:gs,EllipseCurve:_i,LineCurve:cr,LineCurve3:ys,QuadraticBezierCurve:ur,QuadraticBezierCurve3:xs,SplineCurve:hr}),_s=class extends ue{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),n=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(n)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Nc[i](n,t))}return this}getPoint(t,n){let i=t*this.getLength(),s=this.getCurveLengths(),o=0;for(;o<s.length;){if(s[o]>=i){let l=s[o]-i,u=this.curves[o],c=u.getLength(),f=c===0?0:1-l/c;return u.getPointAt(f,n)}o++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],n=0;for(let i=0,s=this.curves.length;i<s;i++)n+=this.curves[i].getLength(),t.push(n);return this.cacheLengths=t,t}getSpacedPoints(t=40){let n=[];for(let i=0;i<=t;i++)n.push(this.getPoint(i/t));return this.autoClose&&n.push(n[0]),n}getPoints(t=12){let n=[],i;for(let s=0,o=this.curves;s<o.length;s++){let l=o[s],u=l.isEllipseCurve?t*2:l.isLineCurve||l.isLineCurve3?1:l.isSplineCurve?t*l.points.length:t,c=l.getPoints(u);for(let f=0;f<c.length;f++){let h=c[f];i&&i.equals(h)||(n.push(h),i=h)}}return this.autoClose&&n.length>1&&!n[n.length-1].equals(n[0])&&n.push(n[0]),n}copy(t){super.copy(t),this.curves=[];for(let n=0,i=t.curves.length;n<i;n++){let s=t.curves[n];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let n=0,i=this.curves.length;n<i;n++){let s=this.curves[n];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let n=0,i=t.curves.length;n<i;n++){let s=t.curves[n];this.curves.push(new Nc[s.type]().fromJSON(s))}return this}},Ge=class extends _s{constructor(t){super(),this.type="Path",this.currentPoint=new K,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let n=1,i=t.length;n<i;n++)this.lineTo(t[n].x,t[n].y);return this}moveTo(t,n){return this.currentPoint.set(t,n),this}lineTo(t,n){let i=new cr(this.currentPoint.clone(),new K(t,n));return this.curves.push(i),this.currentPoint.set(t,n),this}quadraticCurveTo(t,n,i,s){let o=new ur(this.currentPoint.clone(),new K(t,n),new K(i,s));return this.curves.push(o),this.currentPoint.set(i,s),this}bezierCurveTo(t,n,i,s,o,l){let u=new lr(this.currentPoint.clone(),new K(t,n),new K(i,s),new K(o,l));return this.curves.push(u),this.currentPoint.set(o,l),this}splineThru(t){let n=[this.currentPoint.clone()].concat(t),i=new hr(n);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,n,i,s,o,l){let u=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+u,n+c,i,s,o,l),this}absarc(t,n,i,s,o,l){return this.absellipse(t,n,i,i,s,o,l),this}ellipse(t,n,i,s,o,l,u,c){let f=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+f,n+h,i,s,o,l,u,c),this}absellipse(t,n,i,s,o,l,u,c){let f=new _i(t,n,i,s,o,l,u,c);if(this.curves.length>0){let g=f.getPoint(0);g.equals(this.currentPoint)||this.lineTo(g.x,g.y)}this.curves.push(f);let h=f.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Fn=class extends Ge{constructor(t){super(t),this.uuid=bi(),this.type="Shape",this.holes=[]}getPointsHoles(t){let n=[];for(let i=0,s=this.holes.length;i<s;i++)n[i]=this.holes[i].getPoints(t);return n}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let n=0,i=t.holes.length;n<i;n++){let s=t.holes[n];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let n=0,i=this.holes.length;n<i;n++){let s=this.holes[n];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let n=0,i=t.holes.length;n<i;n++){let s=t.holes[n];this.holes.push(new Ge().fromJSON(s))}return this}};function wp(e,t,n=2){let i=t&&t.length,s=i?t[0]*n:e.length,o=su(e,0,s,n,!0),l=[];if(!o||o.next===o.prev)return l;let u,c,f;if(i&&(o=Cp(e,t,o,n)),e.length>80*n){u=e[0],c=e[1];let h=u,g=c;for(let y=n;y<s;y+=n){let _=e[y],S=e[y+1];_<u&&(u=_),S<c&&(c=S),_>h&&(h=_),S>g&&(g=S)}f=Math.max(h-u,g-c),f=f!==0?32767/f:0}return fr(o,l,n,u,c,f,0),l}function su(e,t,n,i,s){let o;if(s===zp(e,t,n,i)>0)for(let l=t;l<n;l+=i)o=Dc(l/i|0,e[l],e[l+1],o);else for(let l=n-i;l>=t;l-=i)o=Dc(l/i|0,e[l],e[l+1],o);return o&&Si(o,o.next)&&(pr(o),o=o.next),o}function Bn(e,t){if(!e)return e;t||(t=e);let n=e,i;do if(i=!1,!n.steiner&&(Si(n,n.next)||Jt(n.prev,n,n.next)===0)){if(pr(n),n=t=n.prev,n===n.next)break;i=!0}else n=n.next;while(i||n!==t);return t}function fr(e,t,n,i,s,o,l){if(!e)return;!l&&o&&Dp(e,i,s,o);let u=e;for(;e.prev!==e.next;){let c=e.prev,f=e.next;if(o?Tp(e,i,s,o):Ep(e)){t.push(c.i,e.i,f.i),pr(e),e=f.next,u=f.next;continue}if(e=f,e===u){l?l===1?(e=Ap(Bn(e),t),fr(e,t,n,i,s,o,2)):l===2&&Pp(e,t,n,i,s,o):fr(Bn(e),t,n,i,s,o,1);break}}}function Ep(e){let t=e.prev,n=e,i=e.next;if(Jt(t,n,i)>=0)return!1;let s=t.x,o=n.x,l=i.x,u=t.y,c=n.y,f=i.y,h=Math.min(s,o,l),g=Math.min(u,c,f),y=Math.max(s,o,l),_=Math.max(u,c,f),S=i.next;for(;S!==t;){if(S.x>=h&&S.x<=y&&S.y>=g&&S.y<=_&&nr(s,u,o,c,l,f,S.x,S.y)&&Jt(S.prev,S,S.next)>=0)return!1;S=S.next}return!0}function Tp(e,t,n,i){let s=e.prev,o=e,l=e.next;if(Jt(s,o,l)>=0)return!1;let u=s.x,c=o.x,f=l.x,h=s.y,g=o.y,y=l.y,_=Math.min(u,c,f),S=Math.min(h,g,y),w=Math.max(u,c,f),E=Math.max(h,g,y),C=Ta(_,S,t,n,i),A=Ta(w,E,t,n,i),x=e.prevZ,m=e.nextZ;for(;x&&x.z>=C&&m&&m.z<=A;){if(x.x>=_&&x.x<=w&&x.y>=S&&x.y<=E&&x!==s&&x!==l&&nr(u,h,c,g,f,y,x.x,x.y)&&Jt(x.prev,x,x.next)>=0||(x=x.prevZ,m.x>=_&&m.x<=w&&m.y>=S&&m.y<=E&&m!==s&&m!==l&&nr(u,h,c,g,f,y,m.x,m.y)&&Jt(m.prev,m,m.next)>=0))return!1;m=m.nextZ}for(;x&&x.z>=C;){if(x.x>=_&&x.x<=w&&x.y>=S&&x.y<=E&&x!==s&&x!==l&&nr(u,h,c,g,f,y,x.x,x.y)&&Jt(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;m&&m.z<=A;){if(m.x>=_&&m.x<=w&&m.y>=S&&m.y<=E&&m!==s&&m!==l&&nr(u,h,c,g,f,y,m.x,m.y)&&Jt(m.prev,m,m.next)>=0)return!1;m=m.nextZ}return!0}function Ap(e,t){let n=e;do{let i=n.prev,s=n.next.next;!Si(i,s)&&au(i,n,n.next,s)&&dr(i,s)&&dr(s,i)&&(t.push(i.i,n.i,s.i),pr(n),pr(n.next),n=e=s),n=n.next}while(n!==e);return Bn(n)}function Pp(e,t,n,i,s,o){let l=e;do{let u=l.next.next;for(;u!==l.prev;){if(l.i!==u.i&&Bp(l,u)){let c=lu(l,u);l=Bn(l,l.next),c=Bn(c,c.next),fr(l,t,n,i,s,o,0),fr(c,t,n,i,s,o,0);return}u=u.next}l=l.next}while(l!==e)}function Cp(e,t,n,i){let s=[];for(let o=0,l=t.length;o<l;o++){let u=t[o]*i,c=o<l-1?t[o+1]*i:e.length,f=su(e,u,c,i,!1);f===f.next&&(f.steiner=!0),s.push(Fp(f))}s.sort(Ip);for(let o=0;o<s.length;o++)n=Rp(s[o],n);return n}function Ip(e,t){let n=e.x-t.x;if(n===0&&(n=e.y-t.y,n===0)){let i=(e.next.y-e.y)/(e.next.x-e.x),s=(t.next.y-t.y)/(t.next.x-t.x);n=i-s}return n}function Rp(e,t){let n=Lp(e,t);if(!n)return t;let i=lu(n,e);return Bn(i,i.next),Bn(n,n.next)}function Lp(e,t){let n=t,i=e.x,s=e.y,o=-1/0,l;if(Si(e,n))return n;do{if(Si(e,n.next))return n.next;if(s<=n.y&&s>=n.next.y&&n.next.y!==n.y){let g=n.x+(s-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(g<=i&&g>o&&(o=g,l=n.x<n.next.x?n:n.next,g===i))return l}n=n.next}while(n!==t);if(!l)return null;let u=l,c=l.x,f=l.y,h=1/0;n=l;do{if(i>=n.x&&n.x>=c&&i!==n.x&&ou(s<f?i:o,s,c,f,s<f?o:i,s,n.x,n.y)){let g=Math.abs(s-n.y)/(i-n.x);dr(n,e)&&(g<h||g===h&&(n.x>l.x||n.x===l.x&&Np(l,n)))&&(l=n,h=g)}n=n.next}while(n!==u);return l}function Np(e,t){return Jt(e.prev,e,t.prev)<0&&Jt(t.next,e,e.next)<0}function Dp(e,t,n,i){let s=e;do s.z===0&&(s.z=Ta(s.x,s.y,t,n,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==e);s.prevZ.nextZ=null,s.prevZ=null,Op(s)}function Op(e){let t,n=1;do{let i=e,s;e=null;let o=null;for(t=0;i;){t++;let l=i,u=0;for(let f=0;f<n&&(u++,l=l.nextZ,!!l);f++);let c=n;for(;u>0||c>0&&l;)u!==0&&(c===0||!l||i.z<=l.z)?(s=i,i=i.nextZ,u--):(s=l,l=l.nextZ,c--),o?o.nextZ=s:e=s,s.prevZ=o,o=s;i=l}o.nextZ=null,n*=2}while(t>1);return e}function Ta(e,t,n,i,s){return e=(e-n)*s|0,t=(t-i)*s|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function Fp(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function ou(e,t,n,i,s,o,l,u){return(s-l)*(t-u)>=(e-l)*(o-u)&&(e-l)*(i-u)>=(n-l)*(t-u)&&(n-l)*(o-u)>=(s-l)*(i-u)}function nr(e,t,n,i,s,o,l,u){return!(e===l&&t===u)&&ou(e,t,n,i,s,o,l,u)}function Bp(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!Up(e,t)&&(dr(e,t)&&dr(t,e)&&kp(e,t)&&(Jt(e.prev,e,t.prev)||Jt(e,t.prev,t))||Si(e,t)&&Jt(e.prev,e,e.next)>0&&Jt(t.prev,t,t.next)>0)}function Jt(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Si(e,t){return e.x===t.x&&e.y===t.y}function au(e,t,n,i){let s=ns(Jt(e,t,n)),o=ns(Jt(e,t,i)),l=ns(Jt(n,i,e)),u=ns(Jt(n,i,t));return!!(s!==o&&l!==u||s===0&&es(e,n,t)||o===0&&es(e,i,t)||l===0&&es(n,e,i)||u===0&&es(n,t,i))}function es(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function ns(e){return e>0?1:e<0?-1:0}function Up(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&au(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function dr(e,t){return Jt(e.prev,e,e.next)<0?Jt(e,t,e.next)>=0&&Jt(e,e.prev,t)>=0:Jt(e,t,e.prev)<0||Jt(e,e.next,t)<0}function kp(e,t){let n=e,i=!1,s=(e.x+t.x)/2,o=(e.y+t.y)/2;do n.y>o!=n.next.y>o&&n.next.y!==n.y&&s<(n.next.x-n.x)*(o-n.y)/(n.next.y-n.y)+n.x&&(i=!i),n=n.next;while(n!==e);return i}function lu(e,t){let n=Aa(e.i,e.x,e.y),i=Aa(t.i,t.x,t.y),s=e.next,o=t.prev;return e.next=t,t.prev=e,n.next=s,s.prev=n,i.next=n,n.prev=i,o.next=i,i.prev=o,i}function Dc(e,t,n,i){let s=Aa(e,t,n);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function pr(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Aa(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function zp(e,t,n,i){let s=0;for(let o=t,l=n-i;o<n;o+=i)s+=(e[l]-e[o])*(e[o+1]+e[l+1]),l=o;return s}var Pa=class{static triangulate(t,n,i=2){return wp(t,n,i)}},Xe=class e{static area(t){let n=t.length,i=0;for(let s=n-1,o=0;o<n;s=o++)i+=t[s].x*t[o].y-t[o].x*t[s].y;return i*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(t,n){let i=[],s=[],o=[];Oc(t),Fc(i,t);let l=t.length;n.forEach(Oc);for(let c=0;c<n.length;c++)s.push(l),l+=n[c].length,Fc(i,n[c]);let u=Pa.triangulate(i,s);for(let c=0;c<u.length;c+=3)o.push(u.slice(c,c+3));return o}};function Oc(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Fc(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}function cu(e){let t={};for(let n in e){t[n]={};for(let i in e[n]){let s=e[n][i];if(Bc(s))s.isRenderTargetTexture?(Qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[n][i]=null):t[n][i]=s.clone();else if(Array.isArray(s))if(Bc(s[0])){let o=[];for(let l=0,u=s.length;l<u;l++)o[l]=s[l].clone();t[n][i]=o}else t[n][i]=s.slice();else t[n][i]=s}}return t}function he(e){let t={};for(let n=0;n<e.length;n++){let i=cu(e[n]);for(let s in i)t[s]=i[s]}return t}function Bc(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function hi(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT=="number"?new t(e):Array.prototype.slice.call(e)}function aa(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var xn=class{constructor(t,n,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new n.constructor(i),this.sampleValues=n,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let n=this.parameterPositions,i=this._cachedIndex,s=n[i],o=n[i-1];n:{t:{let l;e:{i:if(!(t<s)){for(let u=i+2;;){if(s===void 0){if(t<o)break i;return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===u)break;if(o=s,s=n[++i],t<s)break t}l=n.length;break e}if(!(t>=o)){let u=n[1];t<u&&(i=2,o=u);for(let c=i-2;;){if(o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=o,o=n[--i-1],t>=o)break t}l=i,i=0;break e}break n}for(;i<l;){let u=i+l>>>1;t<n[u]?l=u:i=u+1}if(s=n[i],o=n[i-1],o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=n.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,o,s)}return this.interpolate_(i,o,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let n=this.resultBuffer,i=this.sampleValues,s=this.valueSize,o=t*s;for(let l=0;l!==s;++l)n[l]=i[o+l];return n}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},vs=class extends xn{constructor(t,n,i,s){super(t,n,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:_a,endingEnd:_a}}intervalChanged_(t,n,i){let s=this.parameterPositions,o=t-2,l=t+1,u=s[o],c=s[l];if(u===void 0)switch(this.getSettings_().endingStart){case va:o=t,u=2*n-i;break;case Sa:o=s.length-2,u=n+s[o]-s[o+1];break;default:o=t,u=i}if(c===void 0)switch(this.getSettings_().endingEnd){case va:l=t,c=2*i-n;break;case Sa:l=1,c=i+s[1]-s[0];break;default:l=t-1,c=n}let f=(i-n)*.5,h=this.valueSize;this._weightPrev=f/(n-u),this._weightNext=f/(c-i),this._offsetPrev=o*h,this._offsetNext=l*h}interpolate_(t,n,i,s){let o=this.resultBuffer,l=this.sampleValues,u=this.valueSize,c=t*u,f=c-u,h=this._offsetPrev,g=this._offsetNext,y=this._weightPrev,_=this._weightNext,S=(i-n)/(s-n),w=S*S,E=w*S,C=-y*E+2*y*w-y*S,A=(1+y)*E+(-1.5-2*y)*w+(-.5+y)*S+1,x=(-1-_)*E+(1.5+_)*w+.5*S,m=_*E-_*w;for(let b=0;b!==u;++b)o[b]=C*l[h+b]+A*l[f+b]+x*l[c+b]+m*l[g+b];return o}},Ss=class extends xn{constructor(t,n,i,s){super(t,n,i,s)}interpolate_(t,n,i,s){let o=this.resultBuffer,l=this.sampleValues,u=this.valueSize,c=t*u,f=c-u,h=(i-n)/(s-n),g=1-h;for(let y=0;y!==u;++y)o[y]=l[f+y]*g+l[c+y]*h;return o}},Ms=class extends xn{constructor(t,n,i,s){super(t,n,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},bs=class extends xn{interpolate_(t,n,i,s){let o=this.resultBuffer,l=this.sampleValues,u=this.valueSize,c=t*u,f=c-u,h=this.inTangents,g=this.outTangents;if(!h||!g){let S=(i-n)/(s-n),w=1-S;for(let E=0;E!==u;++E)o[E]=l[f+E]*w+l[c+E]*S;return o}let y=u*2,_=t-1;for(let S=0;S!==u;++S){let w=l[f+S],E=l[c+S],C=_*y+S*2,A=g[C],x=g[C+1],m=t*y+S*2,b=h[m],p=h[m+1],F=Hp(i,n,A,b,s);o[S]=uu(F,w,x,p,E)}return o}};function uu(e,t,n,i,s){let o=1-e;return o*o*o*t+3*o*o*e*n+3*o*e*e*i+e*e*e*s}function Vp(e,t,n,i,s){let o=1-e;return 3*o*o*(n-t)+6*o*e*(i-n)+3*e*e*(s-i)}function Hp(e,t,n,i,s){let o=(e-t)/(s-t);for(let l=0;l<8;l++){let u=uu(o,t,n,i,s)-e;if(Math.abs(u)<1e-10)break;let c=Vp(o,t,n,i,s);if(Math.abs(c)<1e-10)break;o=Math.max(0,Math.min(1,o-u/c))}return o}var ve=class{constructor(t,n,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(n===void 0||n.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=hi(n,this.TimeBufferType),this.values=hi(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let n=t.constructor,i;if(n.toJSON!==this.toJSON)i=n.toJSON(t);else{i={name:t.name,times:hi(t.times,Array),values:hi(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),aa(t.settings)&&(i.settings={inTangents:hi(t.settings.inTangents,Array),outTangents:hi(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ms(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ss(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new vs(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let n=new bs(this.times,this.values,this.getValueSize(),t);return this.settings&&(n.inTangents=this.settings.inTangents,n.outTangents=this.settings.outTangents),n}setInterpolation(t){let n;switch(t){case sr:n=this.InterpolantFactoryMethodDiscrete;break;case ls:n=this.InterpolantFactoryMethodLinear;break;case rs:n=this.InterpolantFactoryMethodSmooth;break;case xa:n=this.InterpolantFactoryMethodBezier;break}if(n===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Qt("KeyframeTrack:",i),this}return this.createInterpolant=n,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return sr;case this.InterpolantFactoryMethodLinear:return ls;case this.InterpolantFactoryMethodSmooth:return rs;case this.InterpolantFactoryMethodBezier:return xa}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]+=t}return this}scale(t){if(t!==1){let n=this.times;for(let i=0,s=n.length;i!==s;++i)n[i]*=t;aa(this.settings)&&(Uc(this.settings.inTangents,t),Uc(this.settings.outTangents,t))}return this}trim(t,n){let i=this.times,s=i.length,o=0,l=s-1;for(;o!==s&&i[o]<t;)++o;for(;l!==-1&&i[l]>n;)--l;if(++l,o!==0||l!==s){o>=l&&(l=Math.max(l,1),o=l-1);let u=this.getValueSize();this.times=i.slice(o,l),this.values=this.values.slice(o*u,l*u)}return this}validate(){let t=!0,n=this.getValueSize();n-Math.floor(n)!==0&&(Zt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,o=i.length;o===0&&(Zt("KeyframeTrack: Track is empty.",this),t=!1);let l=null;for(let u=0;u!==o;u++){let c=i[u];if(typeof c=="number"&&isNaN(c)){Zt("KeyframeTrack: Time is not a valid number.",this,u,c),t=!1;break}if(l!==null&&l>c){Zt("KeyframeTrack: Out of order keys.",this,u,c,l),t=!1;break}l=c}if(s!==void 0&&Kd(s))for(let u=0,c=s.length;u!==c;++u){let f=s[u];if(isNaN(f)){Zt("KeyframeTrack: Value is not a valid number.",this,u,f),t=!1;break}}return t}optimize(){let t=this.times.slice(),n=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===rs,o=t.length-1,l=1;for(let u=1;u<o;++u){let c=!1,f=t[u],h=t[u+1];if(f!==h&&(u!==1||f!==t[0]))if(s)c=!0;else{let g=u*i,y=g-i,_=g+i;for(let S=0;S!==i;++S){let w=n[g+S];if(w!==n[y+S]||w!==n[_+S]){c=!0;break}}}if(c){if(u!==l){t[l]=t[u];let g=u*i,y=l*i;for(let _=0;_!==i;++_)n[y+_]=n[g+_]}++l}}if(o>0){t[l]=t[o];for(let u=o*i,c=l*i,f=0;f!==i;++f)n[c+f]=n[u+f];++l}return l!==t.length?(this.times=t.slice(0,l),this.values=n.slice(0,l*i)):(this.times=t,this.values=n),this}clone(){let t=this.times.slice(),n=this.values.slice(),i=this.constructor,s=new i(this.name,t,n);return s.createInterpolant=this.createInterpolant,aa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Uc(e,t){for(let n=0,i=e.length;n!==i;n+=2)e[n]*=t}ve.prototype.ValueTypeName="";ve.prototype.TimeBufferType=Float32Array;ve.prototype.ValueBufferType=Float32Array;ve.prototype.DefaultInterpolation=ls;var _n=class extends ve{constructor(t,n,i){super(t,n,i)}};_n.prototype.ValueTypeName="bool";_n.prototype.ValueBufferType=Array;_n.prototype.DefaultInterpolation=sr;_n.prototype.InterpolantFactoryMethodLinear=void 0;_n.prototype.InterpolantFactoryMethodSmooth=void 0;var ws=class extends ve{constructor(t,n,i,s){super(t,n,i,s)}};ws.prototype.ValueTypeName="color";var Es=class extends ve{constructor(t,n,i,s){super(t,n,i,s)}};Es.prototype.ValueTypeName="number";var Ts=class extends xn{constructor(t,n,i,s){super(t,n,i,s)}interpolate_(t,n,i,s){let o=this.resultBuffer,l=this.sampleValues,u=this.valueSize,c=(i-n)/(s-n),f=t*u;for(let h=f+u;f!==h;f+=4)en.slerpFlat(o,0,l,f-u,l,f,c);return o}},mr=class extends ve{constructor(t,n,i,s){super(t,n,i,s)}InterpolantFactoryMethodLinear(t){return new Ts(this.times,this.values,this.getValueSize(),t)}};mr.prototype.ValueTypeName="quaternion";mr.prototype.InterpolantFactoryMethodSmooth=void 0;var vn=class extends ve{constructor(t,n,i){super(t,n,i)}};vn.prototype.ValueTypeName="string";vn.prototype.ValueBufferType=Array;vn.prototype.DefaultInterpolation=sr;vn.prototype.InterpolantFactoryMethodLinear=void 0;vn.prototype.InterpolantFactoryMethodSmooth=void 0;var As=class extends ve{constructor(t,n,i,s){super(t,n,i,s)}};As.prototype.ValueTypeName="vector";var Ps=class{constructor(t,n,i){let s=this,o=!1,l=0,u=0,c,f=[];this.onStart=void 0,this.onLoad=t,this.onProgress=n,this.onError=i,this._abortController=null,this.itemStart=function(h){u++,o===!1&&s.onStart!==void 0&&s.onStart(h,l,u),o=!0},this.itemEnd=function(h){l++,s.onProgress!==void 0&&s.onProgress(h,l,u),l===u&&(o=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,g){return f.push(h,g),this},this.removeHandler=function(h){let g=f.indexOf(h);return g!==-1&&f.splice(g,2),this},this.getHandler=function(h){for(let g=0,y=f.length;g<y;g+=2){let _=f[g],S=f[g+1];if(_.global&&(_.lastIndex=0),_.test(h))return S}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},hu=new Ps,Cs=class{constructor(t){this.manager=t!==void 0?t:hu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,n){let i=this;return new Promise(function(s,o){i.load(t,s,n,o)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Cs.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ga="\\[\\]\\.:\\/",Gp=new RegExp("["+Ga+"]","g"),Xa="[^"+Ga+"]",Xp="[^"+Ga.replace("\\.","")+"]",Wp=/((?:WC+[\/:])*)/.source.replace("WC",Xa),Yp=/(WCOD+)?/.source.replace("WCOD",Xp),qp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Xa),Zp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Xa),Jp=new RegExp("^"+Wp+Yp+qp+Zp+"$"),$p=["material","materials","bones","map"],Ca=class{constructor(t,n,i){let s=i||Yt.parseTrackName(n);this._targetGroup=t,this._bindings=t.subscribe_(n,s)}getValue(t,n){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,n)}setValue(t,n){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,o=i.length;s!==o;++s)i[s].setValue(t,n)}bind(){let t=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=t.length;n!==i;++n)t[n].bind()}unbind(){let t=this._bindings;for(let n=this._targetGroup.nCachedObjects_,i=t.length;n!==i;++n)t[n].unbind()}},Yt=class e{constructor(t,n,i){this.path=n,this.parsedPath=i||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,i){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,i):new e(t,n,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Gp,"")}static parseTrackName(t){let n=Jp.exec(t);if(n===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:n[2],objectName:n[3],objectIndex:n[4],propertyName:n[5],propertyIndex:n[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let o=i.nodeName.substring(s+1);$p.indexOf(o)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=o)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,n){if(n===void 0||n===""||n==="."||n===-1||n===t.name||n===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(n);if(i!==void 0)return i}if(t.children){let i=function(o){for(let l=0;l<o.length;l++){let u=o[l];if(u.name===n||u.uuid===n)return u;let c=i(u.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,n){t[n]=this.targetObject[this.propertyName]}_getValue_array(t,n){let i=this.resolvedProperty;for(let s=0,o=i.length;s!==o;++s)t[n++]=i[s]}_getValue_arrayElement(t,n){t[n]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,n){this.resolvedProperty.toArray(t,n)}_setValue_direct(t,n){this.targetObject[this.propertyName]=t[n]}_setValue_direct_setNeedsUpdate(t,n){this.targetObject[this.propertyName]=t[n],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,n){this.targetObject[this.propertyName]=t[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,n){let i=this.resolvedProperty;for(let s=0,o=i.length;s!==o;++s)i[s]=t[n++]}_setValue_array_setNeedsUpdate(t,n){let i=this.resolvedProperty;for(let s=0,o=i.length;s!==o;++s)i[s]=t[n++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,n){let i=this.resolvedProperty;for(let s=0,o=i.length;s!==o;++s)i[s]=t[n++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,n){this.resolvedProperty[this.propertyIndex]=t[n]}_setValue_arrayElement_setNeedsUpdate(t,n){this.resolvedProperty[this.propertyIndex]=t[n],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,n){this.resolvedProperty[this.propertyIndex]=t[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,n){this.resolvedProperty.fromArray(t,n)}_setValue_fromArray_setNeedsUpdate(t,n){this.resolvedProperty.fromArray(t,n),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,n){this.resolvedProperty.fromArray(t,n),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,n){this.bind(),this.getValue(t,n)}_setValue_unbound(t,n){this.bind(),this.setValue(t,n)}bind(){let t=this.node,n=this.parsedPath,i=n.objectName,s=n.propertyName,o=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Qt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let f=n.objectIndex;switch(i){case"materials":if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Zt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Zt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===f){f=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Zt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Zt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(f!==void 0){if(t[f]===void 0){Zt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[f]}}let l=t[s];if(l===void 0){let f=n.nodeName;Zt("PropertyBinding: Trying to update property for track: "+f+"."+s+" but it wasn't found.",t);return}let u=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?u=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(u=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(o!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[o]!==void 0&&(o=t.morphTargetDictionary[o])}c=this.BindingType.ArrayElement,this.resolvedProperty=l,this.propertyIndex=o}else l.fromArray!==void 0&&l.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=l):Array.isArray(l)?(c=this.BindingType.EntireArray,this.resolvedProperty=l):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][u]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Yt.Composite=Ca;Yt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Yt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Yt.prototype.GetterByBindingType=[Yt.prototype._getValue_direct,Yt.prototype._getValue_array,Yt.prototype._getValue_arrayElement,Yt.prototype._getValue_toArray];Yt.prototype.SetterByBindingTypeAndVersioning=[[Yt.prototype._setValue_direct,Yt.prototype._setValue_direct_setNeedsUpdate,Yt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_array,Yt.prototype._setValue_array_setNeedsUpdate,Yt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_arrayElement,Yt.prototype._setValue_arrayElement_setNeedsUpdate,Yt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_fromArray,Yt.prototype._setValue_fromArray_setNeedsUpdate,Yt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Fx=new Float32Array(1);var Ia=class e{static{e.prototype.isMatrix2=!0}constructor(t,n,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,n,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,n=0){for(let i=0;i<4;i++)this.elements[i]=t[i+n];return this}set(t,n,i,s){let o=this.elements;return o[0]=t,o[2]=n,o[1]=i,o[3]=s,this}};var kc=new B,is=new B,fi=new B,di=new B,la=new B,Kp=new B,jp=new B,Lt=class{constructor(t=new B,n=new B){this.start=t,this.end=n}set(t,n){return this.start.copy(t),this.end.copy(n),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,n){return this.delta(n).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,n){kc.subVectors(t,this.start),is.subVectors(this.end,this.start);let i=is.dot(is);if(i===0)return 0;let o=is.dot(kc)/i;return n&&(o=ut(o,0,1)),o}closestPointToPoint(t,n,i){let s=this.closestPointToPointParameter(t,n);return this.delta(i).multiplyScalar(s).add(this.start)}distanceSqToLine3(t,n=Kp,i=jp){let s=10000000000000001e-32,o,l,u=this.start,c=t.start,f=this.end,h=t.end;fi.subVectors(f,u),di.subVectors(h,c),la.subVectors(u,c);let g=fi.dot(fi),y=di.dot(di),_=di.dot(la);if(g<=s&&y<=s)return n.copy(u),i.copy(c),n.sub(i),n.dot(n);if(g<=s)o=0,l=_/y,l=ut(l,0,1);else{let S=fi.dot(la);if(y<=s)l=0,o=ut(-S/g,0,1);else{let w=fi.dot(di),E=g*y-w*w;E!==0?o=ut((w*_-S*y)/E,0,1):o=0,l=(w*o+_)/y,l<0?(l=0,o=ut(-S/g,0,1)):l>1&&(l=1,o=ut((w-S)/g,0,1))}}return n.copy(u).addScaledVector(fi,o),i.copy(c).addScaledVector(di,l),n.distanceToSquared(i)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");var om=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,am=`#ifdef USE_ALPHAHASH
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
#endif`,lm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,um=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,hm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,fm=`#ifdef USE_AOMAP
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
#endif`,dm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,pm=`#ifdef USE_BATCHING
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
#endif`,mm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,gm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ym=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,xm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,_m=`#ifdef USE_IRIDESCENCE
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
#endif`,vm=`#ifdef USE_BUMPMAP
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
#endif`,Sm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Mm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,bm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,wm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Em=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Tm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Am=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Pm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Cm=`#define PI 3.141592653589793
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
} // validated`,Im=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Rm=`vec3 transformedNormal = objectNormal;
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
#endif`,Lm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Nm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Dm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Om=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Fm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Bm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Um=`#ifdef USE_ENVMAP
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
#endif`,km=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,zm=`#ifdef USE_ENVMAP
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
#endif`,Vm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Hm=`#ifdef USE_ENVMAP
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
#endif`,Gm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Wm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ym=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,qm=`#ifdef USE_GRADIENTMAP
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
}`,Zm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Jm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,$m=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Km=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,jm=`#ifdef USE_ENVMAP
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
#endif`,Qm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,tg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,eg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ng=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ig=`PhysicalMaterial material;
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
#endif`,rg=`uniform sampler2D dfgLUT;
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
}`,sg=`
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
#endif`,og=`#if defined( RE_IndirectDiffuse )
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
#endif`,ag=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lg=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,cg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ug=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,dg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,pg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,mg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,gg=`#if defined( USE_POINTS_UV )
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
#endif`,yg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,xg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_g=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,vg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Sg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Mg=`#ifdef USE_MORPHTARGETS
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
#endif`,bg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Eg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Tg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ag=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Cg=`#ifdef USE_NORMALMAP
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
#endif`,Ig=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Rg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Lg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ng=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Dg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Og=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Fg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Bg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ug=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,kg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,zg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Vg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Hg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Gg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Wg=`float getShadowMask() {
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
}`,Yg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,qg=`#ifdef USE_SKINNING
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
#endif`,Zg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Jg=`#ifdef USE_SKINNING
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
#endif`,$g=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Kg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,jg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Qg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,t0=`#ifdef USE_TRANSMISSION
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
#endif`,e0=`#ifdef USE_TRANSMISSION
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
#endif`,n0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,i0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,r0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,s0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,o0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,a0=`uniform sampler2D t2D;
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
}`,l0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,c0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,u0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,h0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,f0=`#include <common>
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
}`,d0=`#if DEPTH_PACKING == 3200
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
}`,p0=`#define DISTANCE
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
}`,m0=`#define DISTANCE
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
}`,g0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,y0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,x0=`uniform float scale;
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
}`,_0=`uniform vec3 diffuse;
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
}`,v0=`#include <common>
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
}`,S0=`uniform vec3 diffuse;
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
}`,M0=`#define LAMBERT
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
}`,b0=`#define LAMBERT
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
}`,w0=`#define MATCAP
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
}`,E0=`#define MATCAP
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
}`,T0=`#define NORMAL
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
}`,A0=`#define NORMAL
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
}`,P0=`#define PHONG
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
}`,C0=`#define PHONG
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
}`,I0=`#define STANDARD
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
}`,R0=`#define STANDARD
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
}`,L0=`#define TOON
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
}`,N0=`#define TOON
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
}`,D0=`uniform float size;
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
}`,O0=`uniform vec3 diffuse;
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
}`,F0=`#include <common>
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
}`,B0=`uniform vec3 color;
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
}`,U0=`uniform float rotation;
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
}`,k0=`uniform vec3 diffuse;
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
}`,gt={alphahash_fragment:om,alphahash_pars_fragment:am,alphamap_fragment:lm,alphamap_pars_fragment:cm,alphatest_fragment:um,alphatest_pars_fragment:hm,aomap_fragment:fm,aomap_pars_fragment:dm,batching_pars_vertex:pm,batching_vertex:mm,begin_vertex:gm,beginnormal_vertex:ym,bsdfs:xm,iridescence_fragment:_m,bumpmap_pars_fragment:vm,clipping_planes_fragment:Sm,clipping_planes_pars_fragment:Mm,clipping_planes_pars_vertex:bm,clipping_planes_vertex:wm,color_fragment:Em,color_pars_fragment:Tm,color_pars_vertex:Am,color_vertex:Pm,common:Cm,cube_uv_reflection_fragment:Im,defaultnormal_vertex:Rm,displacementmap_pars_vertex:Lm,displacementmap_vertex:Nm,emissivemap_fragment:Dm,emissivemap_pars_fragment:Om,colorspace_fragment:Fm,colorspace_pars_fragment:Bm,envmap_fragment:Um,envmap_common_pars_fragment:km,envmap_pars_fragment:zm,envmap_pars_vertex:Vm,envmap_physical_pars_fragment:jm,envmap_vertex:Hm,fog_vertex:Gm,fog_pars_vertex:Xm,fog_fragment:Wm,fog_pars_fragment:Ym,gradientmap_pars_fragment:qm,lightmap_pars_fragment:Zm,lights_lambert_fragment:Jm,lights_lambert_pars_fragment:$m,lights_pars_begin:Km,lights_toon_fragment:Qm,lights_toon_pars_fragment:tg,lights_phong_fragment:eg,lights_phong_pars_fragment:ng,lights_physical_fragment:ig,lights_physical_pars_fragment:rg,lights_fragment_begin:sg,lights_fragment_maps:og,lights_fragment_end:ag,lightprobes_pars_fragment:lg,logdepthbuf_fragment:cg,logdepthbuf_pars_fragment:ug,logdepthbuf_pars_vertex:hg,logdepthbuf_vertex:fg,map_fragment:dg,map_pars_fragment:pg,map_particle_fragment:mg,map_particle_pars_fragment:gg,metalnessmap_fragment:yg,metalnessmap_pars_fragment:xg,morphinstance_vertex:_g,morphcolor_vertex:vg,morphnormal_vertex:Sg,morphtarget_pars_vertex:Mg,morphtarget_vertex:bg,normal_fragment_begin:wg,normal_fragment_maps:Eg,normal_pars_fragment:Tg,normal_pars_vertex:Ag,normal_vertex:Pg,normalmap_pars_fragment:Cg,clearcoat_normal_fragment_begin:Ig,clearcoat_normal_fragment_maps:Rg,clearcoat_pars_fragment:Lg,iridescence_pars_fragment:Ng,opaque_fragment:Dg,packing:Og,premultiplied_alpha_fragment:Fg,project_vertex:Bg,dithering_fragment:Ug,dithering_pars_fragment:kg,roughnessmap_fragment:zg,roughnessmap_pars_fragment:Vg,shadowmap_pars_fragment:Hg,shadowmap_pars_vertex:Gg,shadowmap_vertex:Xg,shadowmask_pars_fragment:Wg,skinbase_vertex:Yg,skinning_pars_vertex:qg,skinning_vertex:Zg,skinnormal_vertex:Jg,specularmap_fragment:$g,specularmap_pars_fragment:Kg,tonemapping_fragment:jg,tonemapping_pars_fragment:Qg,transmission_fragment:t0,transmission_pars_fragment:e0,uv_pars_fragment:n0,uv_pars_vertex:i0,uv_vertex:r0,worldpos_vertex:s0,background_vert:o0,background_frag:a0,backgroundCube_vert:l0,backgroundCube_frag:c0,cube_vert:u0,cube_frag:h0,depth_vert:f0,depth_frag:d0,distance_vert:p0,distance_frag:m0,equirect_vert:g0,equirect_frag:y0,linedashed_vert:x0,linedashed_frag:_0,meshbasic_vert:v0,meshbasic_frag:S0,meshlambert_vert:M0,meshlambert_frag:b0,meshmatcap_vert:w0,meshmatcap_frag:E0,meshnormal_vert:T0,meshnormal_frag:A0,meshphong_vert:P0,meshphong_frag:C0,meshphysical_vert:I0,meshphysical_frag:R0,meshtoon_vert:L0,meshtoon_frag:N0,points_vert:D0,points_frag:O0,shadow_vert:F0,shadow_frag:B0,sprite_vert:U0,sprite_frag:k0},$={common:{diffuse:{value:new te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new at},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new at}},envmap:{envMap:{value:null},envMapRotation:{value:new at},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new at}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new at}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new at},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new at},normalScale:{value:new K(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new at},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new at}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new at}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new at}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new te(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new B},probesMax:{value:new B},probesResolution:{value:new B}},points:{diffuse:{value:new te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0},uvTransform:{value:new at}},sprite:{diffuse:{value:new te(16777215)},opacity:{value:1},center:{value:new K(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new at},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0}}},fu={basic:{uniforms:he([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:gt.meshbasic_vert,fragmentShader:gt.meshbasic_frag},lambert:{uniforms:he([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new te(0)},envMapIntensity:{value:1}}]),vertexShader:gt.meshlambert_vert,fragmentShader:gt.meshlambert_frag},phong:{uniforms:he([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new te(0)},specular:{value:new te(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:gt.meshphong_vert,fragmentShader:gt.meshphong_frag},standard:{uniforms:he([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:gt.meshphysical_vert,fragmentShader:gt.meshphysical_frag},toon:{uniforms:he([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new te(0)}}]),vertexShader:gt.meshtoon_vert,fragmentShader:gt.meshtoon_frag},matcap:{uniforms:he([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:gt.meshmatcap_vert,fragmentShader:gt.meshmatcap_frag},points:{uniforms:he([$.points,$.fog]),vertexShader:gt.points_vert,fragmentShader:gt.points_frag},dashed:{uniforms:he([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:gt.linedashed_vert,fragmentShader:gt.linedashed_frag},depth:{uniforms:he([$.common,$.displacementmap]),vertexShader:gt.depth_vert,fragmentShader:gt.depth_frag},normal:{uniforms:he([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:gt.meshnormal_vert,fragmentShader:gt.meshnormal_frag},sprite:{uniforms:he([$.sprite,$.fog]),vertexShader:gt.sprite_vert,fragmentShader:gt.sprite_frag},background:{uniforms:{uvTransform:{value:new at},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:gt.background_vert,fragmentShader:gt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new at}},vertexShader:gt.backgroundCube_vert,fragmentShader:gt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:gt.cube_vert,fragmentShader:gt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:gt.equirect_vert,fragmentShader:gt.equirect_frag},distance:{uniforms:he([$.common,$.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:gt.distance_vert,fragmentShader:gt.distance_frag},shadow:{uniforms:he([$.lights,$.fog,{color:{value:new te(0)},opacity:{value:1}}]),vertexShader:gt.shadow_vert,fragmentShader:gt.shadow_frag}};fu.physical={uniforms:he([fu.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new at},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new at},clearcoatNormalScale:{value:new K(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new at},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new at},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new at},sheen:{value:0},sheenColor:{value:new te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new at},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new at},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new at},transmissionSamplerSize:{value:new K},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new at},attenuationDistance:{value:0},attenuationColor:{value:new te(0)},specularColor:{value:new te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new at},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new at},anisotropyVector:{value:new K},anisotropyMap:{value:null},anisotropyMapTransform:{value:new at}}]),vertexShader:gt.meshphysical_vert,fragmentShader:gt.meshphysical_frag};var z0=new at;z0.set(-1,0,0,0,1,0,0,0,1);var T1={[La]:"LINEAR_TONE_MAPPING",[Na]:"REINHARD_TONE_MAPPING",[Da]:"CINEON_TONE_MAPPING",[Oa]:"ACES_FILMIC_TONE_MAPPING",[Ba]:"AGX_TONE_MAPPING",[Ua]:"NEUTRAL_TONE_MAPPING",[Fa]:"CUSTOM_TONE_MAPPING"};var A1=new Float32Array(16),P1=new Float32Array(9),C1=new Float32Array(4);var I1={[La]:"Linear",[Na]:"Reinhard",[Da]:"Cineon",[Oa]:"ACESFilmic",[Ba]:"AgX",[Ua]:"Neutral",[Fa]:"Custom"};var R1={[zc]:"SHADOWMAP_TYPE_PCF",[Vc]:"SHADOWMAP_TYPE_VSM"};var L1={[Zc]:"ENVMAP_TYPE_CUBE",[za]:"ENVMAP_TYPE_CUBE",[Jc]:"ENVMAP_TYPE_CUBE_UV"};var N1={[za]:"ENVMAP_MODE_REFRACTION"};var D1={[Ra]:"ENVMAP_BLENDING_MULTIPLY",[Yc]:"ENVMAP_BLENDING_MIX",[qc]:"ENVMAP_BLENDING_ADD"};var V0=new at;V0.set(-1,0,0,0,1,0,0,0,1);var O1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);var Ya=(e,t)=>Array.isArray(e)&&e.length===3&&e.every(n=>typeof n=="number"&&Number.isFinite(n)&&Math.abs(n)<=t);function du(e){if(e?.type!=="linkedCopy"||typeof e.id!="string"||!e.id||e.id.length>100||typeof e.target!="string"||!e.target||e.target.length>160||e.id===e.target)throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5143\u90E8\u54C1\u3068\u8B58\u5225\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059\u3002");let t=e.translation??[0,0,0],n=e.rotation??[0,0,0],i=e.pivot??[0,0,0];if(!Ya(t,1e4)||!Ya(n,36e4)||!Ya(i,1e6))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u914D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return{type:"linkedCopy",id:e.id,target:e.target,translation:[...t],rotation:[...n],pivot:[...i]}}function pu(e){let{translation:t,rotation:n,pivot:i}=du(e),s=new ft().makeTranslation(-i[0],-i[1],-i[2]);for(let o=0;o<3;o++)s.premultiply(new ft().makeRotationAxis(new B().setComponent(o,1),n[o]*Math.PI/180));return s.premultiply(new ft().makeTranslation(i[0]+t[0],i[1]+t[1],i[2]+t[2]))}function qa(e){let t=new Set,n=new Map;for(let i of e){if(["sketch","plane","referenceImage"].includes(i.kind))continue;let s=i.cadResult||(i.kind==="cadop"?i:null);if(i.spec?.type==="linkedCopy"){let l=du(i.spec);if(i.kind!=="cadop"||i.cadResult)throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5DE5\u7A0B\u7A2E\u5225\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(!t.has(l.target))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5143\u90E8\u54C1\u304C\u524D\u306E\u5DE5\u7A0B\u306B\u3042\u308A\u307E\u305B\u3093\u3002");if(t.has(l.id)||i.outputs?.length!==1||i.outputs[0].id!==l.id||i.remove?.length)throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u51FA\u529B\u304C\u4E0D\u6B63\u3067\u3059\u3002");t.add(l.id),n.set(l.id,{...l,featureId:i.id});continue}let o=s?.outputs?.map(l=>l.id)||[i.operation==="new"?i.id:i.target];for(let l of o)if(n.has(l))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306F\u76F4\u63A5\u52A0\u5DE5\u3067\u304D\u307E\u305B\u3093\u3002\u300C\u9023\u52D5\u30B3\u30D4\u30FC\u300D\u3067\u914D\u7F6E\u3092\u5909\u3048\u308B\u304B\u3001\u9023\u52D5\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002");for(let l of s?.remove||[])t.delete(l),n.delete(l);for(let l of o)l&&t.add(l)}for(let i of n.values())if(!t.has(i.target))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5143\u90E8\u54C1\u3092\u524A\u9664\u3067\u304D\u307E\u305B\u3093\u3002\u5148\u306B\u30B3\u30D4\u30FC\u306E\u9023\u52D5\u3092\u89E3\u9664\u3059\u308B\u304B\u3001\u30B3\u30D4\u30FC\u3082\u524A\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return n}function mu(e,t,n){let i=new Set,s=new Set,o=l=>{if(s.has(l))return;if(i.has(l))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u304C\u5FAA\u74B0\u3057\u3066\u3044\u307E\u3059\u3002");let u=e.get(l);if(!u)return;i.add(l),o(u.target);let c=t(u.target);if(!c)throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5143\u90E8\u54C1\u304C\u3042\u308A\u307E\u305B\u3093\u3002");n(l,c,u),i.delete(l),s.add(l)};for(let l of e.keys())o(l)}function nn(e){return(e.countersinkDiameter-e.diameter)/(2*Math.tan(e.countersinkAngle*Math.PI/360))}function Rs(e){if(e.countersink===void 0||e.countersink===!1)return;if(e.countersink!==!0||!e.hole||e.operation!=="cut"||e.profile!=="circle"||e.mode!=="solid"||e.region)throw Error("\u76BF\u306D\u3058\u7A74\u306F\u5186\u5F62\u306E\u7A74\u3042\u3051\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");if(e.counterbore)throw Error("\u76BF\u306D\u3058\u7A74\u3068\u5EA7\u3050\u308A\u306F\u3069\u3061\u3089\u304B\u4E00\u65B9\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");if(e.taperAngle||e.symmetric)throw Error("\u76BF\u306D\u3058\u7A74\u306F\u7247\u5074\u3001\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA60\xB0\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(e.diameter)||e.diameter<.1||e.diameter>1e4)throw Error("\u7A74\u5F84\u306F0.1\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(e.countersinkDiameter)||e.countersinkDiameter<=e.diameter||e.countersinkDiameter>1e4)throw Error("\u76BF\u5F84\u306F\u7A74\u5F84\u3088\u308A\u5927\u304D\u304F\u300110000 mm\u4EE5\u4E0B\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(e.countersinkAngle)||e.countersinkAngle<1||e.countersinkAngle>179)throw Error("\u76BF\u89D2\u5EA6\u306F1\u301C179\xB0\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");let t=nn(e);if(t<.001||e.countersinkDiameter-e.diameter<=1e-6)throw Error("\u76BF\u304C\u6D45\u3059\u304E\u307E\u3059\u3002\u76BF\u5F84\u3092\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(e.depth)||t>=Math.abs(e.depth)-1e-6)throw Error("\u76BF\u306E\u6DF1\u3055\uFF08"+Number(t.toFixed(3))+" mm\uFF09\u3088\u308A\u6DF1\u3044\u7A74\u3092\u6307\u5B9A\u3059\u308B\u304B\u3001\u76BF\u5F84\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044")}function gu(e,t=0){let n=nn(e),i=e.diameter/2,s=e.countersinkDiameter/2;return[[s+t*(s-i)/n,-t],[i,n],[i,Math.abs(e.depth)]]}var H0=Bo(Ns(),1);var Za=new WeakMap;function yu(e,t){return t instanceof Float64Array?(Za.set(e,new Pt(t,3)),e):wi(e,t)}function Un(e){return e?Za.get(e)||e.attributes.position:void 0}function wi(e,t){let n;if(Array.isArray(t)&&t.length>=512){n=new Float64Array(t.length);for(let i=0;i<t.length;i++)n[i]=t[i]}else n=new Float64Array(t);return Za.set(e,new Pt(n,3)),e}function xu(e){let t=e.clone(),n=Un(e);return t.setAttribute("position",n.clone()),t}function bt(e){return e.frame?Object.fromEntries(["u","v","n"].map(t=>[t,new B(...e.frame[t])])):e.plane==="XZ"?{u:new B(1,0,0),v:new B(0,0,-1),n:new B(0,1,0)}:e.plane==="YZ"?{u:new B(0,0,-1),v:new B(0,1,0),n:new B(1,0,0)}:{u:new B(1,0,0),v:new B(0,1,0),n:new B(0,0,1)}}function Sn(e){if(!e||["u","v","n"].some(s=>!Array.isArray(e[s])||e[s].length!==3||e[s].some(o=>!Number.isFinite(o))))throw Error("\u4F5C\u56F3\u5E73\u9762\u304C\u4E0D\u6B63\u3067\u3059");let{u:t,v:n,n:i}=bt({frame:e});if([t,n,i].some(s=>Math.abs(s.length()-1)>1e-5)||t.clone().cross(n).distanceTo(i)>1e-5)throw Error("\u4F5C\u56F3\u5E73\u9762\u306E\u8EF8\u304C\u4E0D\u6B63\u3067\u3059")}function kn(e){let t=bt(e);return new ft().makeBasis(t.u,t.v,t.n)}function zn(e,t){let n=bt(e);return n.u.multiplyScalar(t[0]).addScaledVector(n.v,t[1]).addScaledVector(n.n,e.offset)}var Ja={Z:[0,0,1],"-Z":[0,0,-1],X:[1,0,0],"-X":[-1,0,0],Y:[0,1,0],"-Y":[0,-1,0]},Ei=e=>!!(e.holeSlot||e.holePrint||e.holeChamfer||e.holeNut);function _u(e){if(!(!Ei(e)&&!e.holeInsert&&!e.holeAllowance&&e.holeFloor===void 0)){if(e.holeFloor!==void 0&&(!Number.isFinite(e.holeFloor)||e.holeFloor<.1||e.holeFloor>1e4||e.throughAll||e.holeInsert))throw Error("\u5E95\u539A\u306F\u6B62\u307E\u308A\u7A74\u30670.1 mm\u4EE5\u4E0A\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!e.hole||e.operation!=="cut"||e.profile!=="circle"||e.mode!=="solid"||e.kind!=="extrusion"||e.region)throw Error("\u7A74\u3042\u3051\u7528\u306E\u52A0\u5DE5\u5F62\u72B6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044");if(e.taperAngle||e.symmetric)throw Error("\u7A74\u3042\u3051\u306F\u7247\u5074\u30FB\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA60\xB0\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(e.diameter)||e.diameter<.1||e.diameter>1e4||!Number.isFinite(e.depth)||Math.abs(e.depth)<.1)throw Error("\u7A74\u5F84\u3068\u6DF1\u3055\u30920.1 mm\u4EE5\u4E0A\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(e.holeAllowance){let{shaft:t,seat:n}=e.holeAllowance;if(![t,n].every(i=>Number.isFinite(i)&&Math.abs(i)<=5))throw Error("\u5370\u5237\u88DC\u6B63\u306F\u76F4\u5F84\u3067\xB15 mm\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044")}if(e.holeInsert){let{outer:t,length:n,fit:i,extra:s}=e.holeInsert;if(e.holeSlot||e.holePrint||e.counterbore||e.countersink||e.throughAll)throw Error("\u30A4\u30F3\u30B5\u30FC\u30C8\u306F\u5358\u72EC\u306E\u6B62\u307E\u308A\u7A74\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(![t,n,i,s].every(Number.isFinite)||t<.1||t>1e4||n<.1||n>1e4||s<0||s>1e4||Math.abs(i)>t||t-i<.1)throw Error("\u30A4\u30F3\u30B5\u30FC\u30C8\u306E\u5916\u5F84\u30FB\u9577\u3055\u30FB\u4E0B\u7A74\u5F84\u30FB\u5E95\u306E\u4F59\u88D5\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044")}if(Ei(e)){if(e.countersink&&(e.holeSlot||e.holePrint))throw Error("\u9577\u7A74\u30FB\u30B5\u30DD\u30FC\u30C8\u8EFD\u6E1B\u306B\u306F\u4E38\u7A74\u304B\u5E73\u5E95\u306E\u5EA7\u3050\u308A\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");if(e.holeNut){let{across:t,depth:n,angle:i}=e.holeNut;if(e.holeSlot||e.holePrint||e.counterbore||e.countersink||e.holeChamfer||e.holeInsert||![t,n,i].every(Number.isFinite)||t<=e.diameter+.01||t>1e4||n<.1||n>=Math.abs(e.depth)-.01||Math.abs(i)>360)throw Error("\u516D\u89D2\u30CA\u30C3\u30C8\u306E\u4E8C\u9762\u5E45\u3068\u6DF1\u3055\u30FB\u5411\u304D\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044")}if(e.holeChamfer){let{entry:t,exit:n,at:i}=e.holeChamfer;if(![t,n].every(o=>Number.isFinite(o)&&o>=0&&o<=1e3&&(!o||o>=.01))||!t&&!n)throw Error("\u9762\u53D6\u308A\u5E45\u30920.01 mm\u4EE5\u4E0A\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(e.holePrint?.type==="tear")throw Error("\u6D99\u6EF4\u5F62\u3067\u306F\u9762\u53D6\u308A\u3092\u30AA\u30D5\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(e.countersink&&t)throw Error("\u76BF\u306D\u3058\u7A74\u306E\u5165\u53E3\u306F\u3059\u3067\u306B\u659C\u3081\u3067\u3059\u3002\u51FA\u53E3\u3060\u3051\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");if(n&&(!e.throughAll||!Number.isFinite(i)||i<=0||i>Math.abs(e.depth)+.001))throw Error("\u51FA\u53E3\u306E\u9762\u53D6\u308A\u306F\u5E73\u3089\u306A\u88CF\u9762\u304C\u3042\u308B\u8CAB\u901A\u7A74\u306B\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");let s=e.counterbore?e.counterboreDepth+(e.holePrint?.type==="bridge"?2*e.holePrint.layer:0):e.countersink?nn(e):t;if(e.counterbore&&t>=e.counterboreDepth-.001||s+n>=(n?i:Math.abs(e.depth))-.001)throw Error("\u9762\u53D6\u308A\u5E45\u3092\u5C0F\u3055\u304F\u3057\u3066\u76F4\u7DDA\u90E8\u5206\u3092\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044")}if(e.holeSlot){let{travel:t,angle:n}=e.holeSlot;if(!Number.isFinite(t)||t<.1||t+e.diameter>1e4||!Number.isFinite(n)||Math.abs(n)>360)throw Error("\u9577\u7A74\u306E\u4E2D\u5FC3\u9593\u8DDD\u96E2\u306F0.1 mm\u4EE5\u4E0A\u3001\u89D2\u5EA6\u306F\xB1360\xB0\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(e.holePrint)throw Error("\u9577\u7A74\u3068\u30B5\u30DD\u30FC\u30C8\u8EFD\u6E1B\u306F\u5225\u3005\u306B\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044")}if(e.holePrint){let{type:t,up:n,layer:i}=e.holePrint;if(!Object.hasOwn(Ja,n))throw Error("\u5370\u5237\u6642\u306E\u4E0A\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");let s=bt(e).n.dot(new B(...Ja[n]));if(t==="tear"){if(Math.abs(s)>1e-4)throw Error("\u6D99\u6EF4\u5F62\u306F\u6A2A\u7A74\u5C02\u7528\u3067\u3059\u3002\u7A74\u306E\u8EF8\u3068\u76F4\u89D2\u306B\u306A\u308B\u5370\u5237\u6642\u306E\u4E0A\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044")}else if(t==="bridge"){if(s*Math.sign(e.depth)<.999999)throw Error("\u5EA7\u3050\u308A\u306E\u5165\u53E3\u3092\u4E0B\u306B\u3057\u3066\u5370\u5237\u3057\u307E\u3059\u3002\u7A74\u306E\u5965\u304C\u4E0A\u306B\u306A\u308B\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");if(!e.counterbore)throw Error("\u6A4B\u6E21\u3057\u306B\u306F\u300C\u30AD\u30E3\u30C3\u30D7\u30DC\u30EB\u30C8\u7A74\u300D\u304B\u300C\u5EA7\u3050\u308A\u3092\u4ED8\u3051\u308B\u300D\u304C\u5FC5\u8981\u3067\u3059");if(!Number.isFinite(i)||i<.05||i>1)throw Error("\u7A4D\u5C64\u9AD8\u3055\u306F0.05\u301C1 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(e.counterboreDepth+2*i>=Math.abs(e.depth)-.001)throw Error("\u5EA7\u3050\u308A\u306E\u5965\u306B\u6A4B\u6E21\u3057\u7528\u306E2\u5C64\u3092\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044");if(e.counterboreDiameter<=e.diameter*Math.SQRT2+.01)throw Error("\u6A4B\u6E21\u3057\u306B\u306F\u5EA7\u3050\u308A\u5F84\u3092\u7A74\u5F84\u306E\u7D041.42\u500D\u4EE5\u4E0A\u306B\u5E83\u3052\u3066\u304F\u3060\u3055\u3044")}else throw Error("\u30B5\u30DD\u30FC\u30C8\u8EFD\u6E1B\u306E\u5F62\u72B6\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044")}}}}function G0(e){let t=e.diameter/2,n=e.counterboreDiameter/2,i=e.counterboreDepth,s=Math.abs(e.depth),o=[],l=(y,_,S,w,E={})=>o.push({shape:y,r:_,start:S,end:w,...E}),u=(y,_,S,w)=>{let E=w===void 0?{}:{endR:w};e.holeSlot?l("slot",y,_,S,{half:e.holeSlot.travel/2,...E}):e.holePrint?.type==="tear"?l("tear",y,_,S):l("circle",y,_,S,E)},{entry:c=0,exit:f=0,at:h}=e.holeChamfer||{},g=c;if(e.holeNut&&(g=e.holeNut.depth,l("hex",e.holeNut.across/2,0,g)),c){let y=e.counterbore?n:t;u(y+c,0,c,y)}if(e.countersink&&(g=nn(e),u(e.countersinkDiameter/2,0,g,t)),e.counterbore&&(u(n,c,i),g=i),e.holePrint?.type==="bridge"){let y=e.holePrint.layer,_=Math.min(.03,(n/Math.SQRT2-t)/4);l("window",n-_,i,i+y,{w:t+2*_}),l("square",t+_,i+y,i+2*y),g=i+2*y}if(f){u(t,g,h-f);let y=Math.min(.01,Math.max(0,s-h));u(t,h-f,h+y,t+f+y)}else u(t,g,s);return o}function X0(e){if(e.holeNut)return e.holeNut.angle*Math.PI/180;if(e.holeSlot)return e.holeSlot.angle*Math.PI/180;if(e.holePrint?.type!=="tear")return 0;let t=new B(...Ja[e.holePrint.up]),{u:n,v:i}=bt(e);return Math.atan2(-t.dot(n),t.dot(i))}function W0(e,t){let{r:n,half:i,w:s,shape:o}=e,l=Math.abs(Math.cos(t)),u=Math.sin(t),c=Math.abs(u);switch(o){case"slot":return n*l<=i*c?n/c:i*l+Math.sqrt(Math.max(0,n*n-i*i*c*c));case"tear":return u>l?Math.SQRT2*n/(l+u):n;case"window":return Math.min(n,s/c);case"square":return n/Math.max(l,c);case"hex":return n/Math.max(c,(Math.sqrt(3)*l+c)/2);default:return n}}function Y0(e){let t=Math.PI*2,n=Array.from({length:96},(i,s)=>t*s/96);for(let{shape:i,r:s,half:o,w:l}of e){if(i==="slot")for(let u=-24;u<=24;u++){let c=u*Math.PI/48,f=Math.atan2(s*Math.sin(c),o+s*Math.cos(c));n.push((f+t)%t,Math.PI-f)}if(i==="window"){let u=Math.asin(l/s);n.push(u,Math.PI-u,Math.PI+u,t-u)}}return n.sort((i,s)=>i-s).filter((i,s,o)=>(!s||i-o[s-1]>1e-9)&&i<t-1e-9)}function vu(e){let t=G0(e),n=Y0(t),i=Math.sign(e.depth),s=[],o=[];for(let h of t)for(let[g,y]of[[h.start,h.r],[h.end,h.endR??h.r]]){let _={...h,r:y},S=n.map(E=>{let C=W0(_,E);return[C*Math.cos(E),C*Math.sin(E),i*g]}),w=o.at(-1);(!w||!S.every((E,C)=>E.every((A,x)=>Math.abs(A-w[C][x])<1e-9)))&&o.push(S)}i<0&&o.reverse();let l=o[0],u=o.at(-1),c=(h,g)=>Math.abs(h[0]-g[0])<1e-9&&Math.abs(h[1]-g[1])<1e-9&&h[2]===g[2];for(let h=0;h<n.length;h++){let g=(h+1)%n.length;s.push(0,0,l[h][2],...l[g],...l[h],0,0,u[h][2],...u[h],...u[g]);for(let y=1;y<o.length;y++){let _=o[y-1],S=o[y];c(_[g],S[g])||s.push(..._[h],..._[g],...S[g]),c(_[h],S[h])||s.push(..._[h],...S[g],...S[h])}}let f=new ce;return f.setAttribute("position",new Pt(new Float64Array(s),3)),f.computeVertexNormals(),f.rotateZ(X0(e)).applyMatrix4(kn(e)).translate(e.x,e.y,e.z)}function Ds(e){if(e.capBolt&&(e.capBolt!==!0||!e.counterbore||e.symmetric||e.region))throw Error("\u30AD\u30E3\u30C3\u30D7\u30DC\u30EB\u30C8\u7A74\u306F\u5186\u5F62\u306E\u7A74\u306B\u7247\u5074\u304B\u3089\u5EA7\u3050\u308A\u3092\u4ED8\u3051\u3066\u304F\u3060\u3055\u3044");if(!(e.counterbore===void 0||e.counterbore===!1)){if(e.counterbore!==!0||!e.hole||e.operation!=="cut"||e.profile!=="circle"||e.mode!=="solid")throw Error("\u5EA7\u3050\u308A\u306F\u5186\u5F62\u306E\u7A74\u3042\u3051\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");if(e.taperAngle)throw Error("\u5EA7\u3050\u308A\u7A74\u306F\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA6\u30920\xB0\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(e.diameter)||e.diameter<.1||e.diameter>1e4)throw Error("\u7A74\u5F84\u306F0.1\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(e.counterboreDiameter)||e.counterboreDiameter<=e.diameter||e.counterboreDiameter>1e4)throw Error("\u5EA7\u3050\u308A\u5F84\u306F\u7A74\u306E\u76F4\u5F84\u3088\u308A\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(e.depth)||!Number.isFinite(e.counterboreDepth)||e.counterboreDepth<.1||e.counterboreDepth>=Math.abs(e.depth)-1e-6)throw Error("\u5EA7\u3050\u308A\u6DF1\u3055\u306F0.1 mm\u4EE5\u4E0A\u3001\u7A74\u306E\u6DF1\u3055\u672A\u6E80\u306B\u3057\u3066\u304F\u3060\u3055\u3044")}}function q0(e,t){let n=e.points,i=t==="start"?0:n.length-1,s=n[i],o=n[t==="start"?1:i-1],l=t==="start"?o[0]-s[0]:s[0]-o[0],u=t==="start"?o[1]-s[1]:s[1]-o[1],c=Math.hypot(l,u);return{point:s,angle:e.tangents?.[t]??Math.atan2(u,l)*180/Math.PI,length:c,handleLength:e.tangentLengths?.[t]??c/3}}function $a(e){let t=new vi(e.points.map(o=>new B(...o,0)),!!e.closed,"centripetal");if(e.closed||!["start","end"].some(o=>Number.isFinite(e.tangents?.[o])||Number.isFinite(e.tangentLengths?.[o])))return t;let n=e.points.length-1,i={};for(let o of["start","end"])if(Number.isFinite(e.tangents?.[o])||Number.isFinite(e.tangentLengths?.[o])){let{angle:l,handleLength:u}=q0(e,o),c=l*Math.PI/180,f=e.points,h=o==="start"?new B(f[1][0]-f[0][0],f[1][1]-f[0][1],0):new B(f.at(-1)[0]-f.at(-2)[0],f.at(-1)[1]-f.at(-2)[1],0);i[o]=new B(Math.cos(c)*u*3,Math.sin(c)*u*3,0).sub(h)}let s=new ue;return s.getPoint=(o,l=new B)=>{t.getPoint(o,l);let u=o*n;if(i.start&&u<=1&&l.addScaledVector(i.start,u*(1-u)*(1-u)),i.end&&u>=n-1){let c=u-(n-1);l.addScaledVector(i.end,c*c*(c-1))}return l},s}function Ka(e){return e.points.length<2?e.points.map(t=>[...t]):$a(e).getPoints(Math.max(32,e.points.length*16)).map(t=>[t.x,t.y])}function Su(e){return 4*Math.ceil(Math.max(128,Math.PI/Math.acos(1-Math.min(.005/e,1)))/4)}function Mu(e){return e&&Array.isArray(e.center)&&e.center.length===2&&e.center.every(t=>Number.isFinite(t)&&Math.abs(t)<=25e3)&&Number.isFinite(e.major)&&Number.isFinite(e.minor)&&e.major>=e.minor&&e.minor>0&&e.major<=25e3&&Number.isFinite(e.angle)}var Os=Object.freeze({version:1,zero:1e-9,topology:1e-7,contact:1e-6,angular:1e-6,relativeVolume:1e-8,minVolume:1e-8,microMax:.01,microMin:1e-5}),iw=Object.freeze([0,Os.contact]);function Fs(e,t){if(t.bevelEnabled!==!1||(t.steps??1)!==1)throw Error("\u7CBE\u5BC6\u62BC\u3057\u51FA\u3057\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");let n=Array.isArray(e)?e:[e],i=[],s=t.depth,o=(y,_,S,w,E,C)=>i.push(y.x,y.y,_,S.x,S.y,w,E.x,E.y,C),l=(y,_)=>{let S=y.filter((w,E)=>!E||w.distanceToSquared(y[E-1])>Os.zero**2);return S.length>1&&S[0].distanceToSquared(S.at(-1))<=Os.zero**2&&S.pop(),Xe.area(S)>0!==_&&S.reverse(),S},u=(y,_,S,w)=>{let E=[y,..._].flat(),C=Xe.triangulateShape(y,_);for(let A of C){let[x,m,b]=A.map(p=>E[p]);(m.x-x.x)*(b.y-x.y)-(m.y-x.y)*(b.x-x.x)<0&&([m,b]=[b,m]),S!=null&&o(x,S,b,S,m,S),w!=null&&o(x,w,m,w,b,w)}},c=(y,_,S)=>{for(let w=0;w<y.length;w++){let E=y[w],C=y[(w+1)%y.length];o(E,_,C,_,C,S),o(E,_,C,S,E,S)}},f=n.map(y=>{let _=y.extractPoints(t.curveSegments??12);return{contour:l(_.shape,!0),holes:_.holes.map(S=>l(S,!1))}}),h=t.floorDepth;if(h){let y=h<0,_=y?s+h:h,S=f.reduce((E,C)=>Math.abs(Xe.area(E.contour))>=Math.abs(Xe.area(C.contour))?E:C),w=f.filter(E=>E!==S).map(E=>E.contour);u(S.contour,[],y?null:0,y?s:null);for(let{contour:E,holes:C}of f){u(E,C,y?0:null,y?null:s);for(let A of[E,...C]){let x=A===S.contour;c(A,x||y?0:_,x||!y?s:_)}for(let A of C){let x=E===S.contour?w.filter(m=>Z0(m[0],A)):[];u(A,x,y?_:null,y?null:_)}}}else for(let{contour:y,holes:_}of f){u(y,_,0,s);for(let S of[y,..._])c(S,0,s)}let g=new ce;return g.setAttribute("position",new Pt(new Float64Array(i),3)),g.computeVertexNormals(),g}function Z0(e,t){let n=!1;for(let i=0,s=t.length-1;i<t.length;s=i++){let o=t[i],l=t[s];o.y>e.y!=l.y>e.y&&e.x<(l.x-o.x)*(e.y-o.y)/(l.y-o.y)+o.x&&(n=!n)}return n}function Bs(e){let t=e.attributes.position;return t.array instanceof Float64Array&&(wi(e,t.array),e.setAttribute("position",new Pe(t.array,3)),e.userData.cadCoordinatePrecision=!0),e}var yr=(e,t)=>e[0]*t[1]-e[1]*t[0],Us=(e,t)=>[e[0]-t[0],e[1]-t[1]],ja=(e,t)=>e[0]*t[0]+e[1]*t[1];function bu(e,t=!1){let n=e.reduce((s,o,l)=>s+yr(o,e[(l+1)%e.length]),0)/2,i=(n>0?1:-1)*(t?-1:1);return e.map((s,o)=>{let l=e[(o+1)%e.length],u=Us(l,s),c=Math.hypot(...u);if(c<1e-8)throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u8F2A\u90ED\u306B\u77ED\u3059\u304E\u308B\u8FBA\u304C\u3042\u308A\u307E\u3059");return{a:s,b:l,n:[i*u[1]/c,-i*u[0]/c],d:u.map(f=>f/c),length:c}})}function J0(e){let t=bu(e),n=Math.max(...e.flat().map(Math.abs),1),i=n*1e-8,s=t.map(l=>e.some(u=>ja(Us(u,l.a),l.n)>i)),o=t.map(()=>!1);if(!s.some(Boolean))throw Error("\u5185\u5074\u3092\u5224\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002\u30B3\u306E\u5B57\u306A\u3069\u306E\u51F9\u3093\u3060\u8F2A\u90ED\u3001\u307E\u305F\u306F\u7A74\u306E\u3042\u308B\u8F2A\u90ED\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");for(let l=0;l<t.length;l++)if(s[l]){let u=t[l],c=u.a.map((y,_)=>(y+u.b[_])/2),f=u.n.map(y=>-y),h=-1,g=1/0;for(let y=0;y<t.length;y++){if(l===y||s[y])continue;let _=t[y],S=Us(_.b,_.a),w=yr(f,S);if(Math.abs(w)<1e-10)continue;let E=Us(_.a,c),C=yr(E,S)/w,A=yr(E,f)/w;C>i&&A>=-1e-7&&A<=1+1e-7&&C<g&&ja(u.n,_.n)<-.5&&(g=C,h=y)}if(h<0)throw Error("\u5185\u5074\u3068\u5916\u5074\u306E\u5BFE\u5FDC\u3092\u5224\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002\u8F2A\u90ED\u3092\u5206\u3051\u3066\u62BC\u3057\u51FA\u3057\u3066\u304F\u3060\u3055\u3044");o[h]=!0}return{inner:s,outer:o}}function wu(e,t){let n=e.length>1,i=n?null:J0(e[0]);return e.map((s,o)=>{let l=bu(s,o>0),u=n?l.map(()=>t==="inner"?o>0:o===0):i[t];return{ring:s,edges:l,selected:u}})}function Eu(e){return e.flatMap(({ring:t,edges:n,selected:i})=>t.map((s,o)=>{let l=(o+t.length-1)%t.length,u=n[l].n,c=n[o].n,f=i[l]?1:0,h=i[o]?1:0,g=yr(u,c),y;if(Math.abs(g)<1e-9){if(ja(u,c)<0||f!==h)throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u8F2A\u90ED\u306E\u63A5\u7D9A\u3092\u5224\u5B9A\u3067\u304D\u307E\u305B\u3093");y=u.map(_=>_*f)}else y=[(f*c[1]-u[1]*h)/g,(u[0]*h-f*c[0])/g];return{x:s[0],y:s[1],dx:y[0],dy:y[1]}}))}var $0=80;function Tu(e){if(Au(e?.taperAngle??0),e?.taperMode!==void 0&&!["all","oneSide","inner","outer"].includes(e.taperMode))throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u65B9\u5F0F\u304C\u4E0D\u6B63\u3067\u3059");if(e?.taperSide!==void 0&&!["u+","u-","v+","v-"].includes(e.taperSide))throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u65B9\u5411\u304C\u4E0D\u6B63\u3067\u3059");if(e?.taperReference!==void 0&&!["normal","base"].includes(e.taperReference))throw Error("\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA6\u306E\u57FA\u6E96\u304C\u4E0D\u6B63\u3067\u3059")}function Au(e=0){if(typeof e!="number"||!Number.isFinite(e)||Math.abs(e)>$0)throw Error("\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA6\u306F\u221280\xB0\u301C80\xB0\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044");return e}function ks(e,t,n,i=0,s={}){if(Au(i),!i)return e;if(s.taperMode==="oneSide"){let c=s.taperSide??"u+",f=c[0]==="u"?0:1,h=c[1]==="+"?1:-1,g=e.attributes.position,y=Array.from({length:g.count},(A,x)=>f?g.getY(x):g.getX(x)),_=y.reduce((A,x)=>Math.min(A,x),1/0),S=y.reduce((A,x)=>Math.max(A,x),-1/0),w=S-_,E=h>0?_:S,C=Math.abs(n)*Math.tan(i*Math.PI/180);if(w<1e-8||w+C<.001)throw Error("\u3053\u306E\u89D2\u5EA6\u3067\u306F\u7247\u5074\u30C6\u30FC\u30D1\u30FC\u304C\u6F70\u308C\u307E\u3059\u3002\u89D2\u5EA6\u3084\u8DDD\u96E2\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044");for(let A=0;A<g.count;A++){let x=n<0?Math.abs(n)-g.getZ(A):g.getZ(A),m=x*Math.tan(i*Math.PI/180),b=y[A]+(y[A]-E)*m/w;f?g.setY(A,b):g.setX(A,b)}return g.needsUpdate=!0,e.computeVertexNormals(),e}let o=[];for(let c of t){let f=c.extractPoints(64);for(let[h,g]of[f.shape,...f.holes].entries()){let y=g.filter((w,E)=>!E||w.distanceTo(g[E-1])>1e-8);y.length>1&&y[0].distanceTo(y.at(-1))<1e-8&&y.pop();let _=y.reduce((w,E,C)=>w+E.x*y[(C+1)%y.length].y-E.y*y[(C+1)%y.length].x,0),S=(_>0?1:-1)*(h?-1:1);for(let w=0;w<y.length;w++){let E=y[w],C=y[(w+y.length-1)%y.length],A=y[(w+1)%y.length],x=E.distanceTo(C),m=A.distanceTo(E),b=S*(E.y-C.y)/x,p=-S*(E.x-C.x)/x,F=S*(A.y-E.y)/m,I=-S*(A.x-E.x)/m,T=1+b*F+p*I;if(T<1e-8)throw Error("\u3053\u306E\u8F2A\u90ED\u3067\u306F\u30C6\u30FC\u30D1\u30FC\u3092\u4F5C\u308C\u307E\u305B\u3093\u3002\u92ED\u3044\u89D2\u3092\u8ABF\u6574\u3057\u3066\u304F\u3060\u3055\u3044");o.push({x:E.x,y:E.y,dx:(b+F)/T,dy:(p+I)/T})}}}if(["inner","outer"].includes(s.taperMode)){o=[];for(let c of t){let f=c.extractPoints(64),h=[f.shape,...f.holes].map(g=>{let y=g.filter((_,S)=>!S||_.distanceTo(g[S-1])>1e-8);return y.length>1&&y[0].distanceTo(y.at(-1))<1e-8&&y.pop(),y.map(_=>[_.x,_.y])});o.push(...Eu(wu(h,s.taperMode)))}}let l=e.attributes.position,u=Math.tan(i*Math.PI/180);for(let c=0;c<l.count;c++){let f=n<0?Math.abs(n)-l.getZ(c):l.getZ(c);if(f<1e-8)continue;let h=l.getX(c),g=l.getY(c),y,_=1/0;for(let w of o){let E=(w.x-h)**2+(w.y-g)**2;E<_&&(_=E,y=w)}if(!y||_>1e-5)throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u8F2A\u90ED\u3092\u53D6\u5F97\u3067\u304D\u307E\u305B\u3093");let S=f*u;l.setXY(c,h+y.dx*S,g+y.dy*S)}return l.needsUpdate=!0,e.computeVertexNormals(),e}var Ie=Bo(Ns(),1);var Vn=1e5;function Ye(e){if(e.frame){let t=bt(e),n=new B(e.x,e.y,e.z);return{u:n.dot(t.u),v:n.dot(t.v),offset:n.dot(t.n)}}return e.plane==="XY"?{u:e.x,v:e.y,offset:e.z}:e.plane==="XZ"?{u:e.x,v:-e.z,offset:e.y}:{u:-e.z,v:e.y,offset:e.x}}function Hn(e){if(e.profile==="point"){let l=Ye(e);return[[l.u,l.v]]}let t=[];if(e.profile==="polyline"){let l=e.points.map(u=>[...u]);return e.closed&&l.push([...l[0]]),l}if(e.profile==="spline")return Ka(e);if(e.profile==="line")t.push([-e.width/2,0],[e.width/2,0]);else if(e.profile==="rect")t.push([-e.width/2,-e.height/2],[e.width/2,-e.height/2],[e.width/2,e.height/2],[-e.width/2,e.height/2],[-e.width/2,-e.height/2]);else if(e.profile==="ellipse"){let l=Su(e.width/2);for(let u=0;u<l;u++){let c=2*Math.PI*u/l;t.push([Math.cos(c)*e.width/2,Math.sin(c)*e.height/2])}t.push(t[0])}else if(e.profile==="circle")for(let l=0;l<=128;l++)t.push([Math.cos(l*Math.PI/64)*e.diameter/2,Math.sin(l*Math.PI/64)*e.diameter/2]);let n=e.angle*Math.PI/180,i=Math.cos(n),s=Math.sin(n),o=Ye(e);return t.map(([l,u])=>[o.u+l*i-u*s,o.v+l*s+u*i])}function rn(e){if(!e||!["XY","XZ","YZ","CUSTOM"].includes(e.plane)||!Number.isFinite(e.offset)||Math.abs(e.offset)>1e4||!Array.isArray(e.outer)||!Array.isArray(e.holes)||e.holes.length>150)throw Error("\u9818\u57DF\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(e.ellipses!==void 0&&(!Array.isArray(e.ellipses)||e.ellipses.length>151||!e.ellipses.every(Mu)))throw Error("\u6955\u5186\u306E\u8F2A\u90ED\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");e.plane==="CUSTOM"&&Sn(e.frame);let t=0;for(let n of[e.outer,...e.holes])if(!Array.isArray(n)||n.length<3||(t+=n.length)>2e4||n.some(i=>!Array.isArray(i)||i.length!==2||i.some(s=>!Number.isFinite(s)||Math.abs(s)>25e3)))throw Error("\u8F2A\u90ED\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");return e}function Pu(e){let t=new Fn(e.outer.map(n=>new K(...n)));for(let n of e.holes)t.holes.push(new Ge(n.map(i=>new K(...i))));return t}function K0(e,t){if(t.frame){let n=bt(t);return e.applyMatrix4(kn(t)),e.translate(...n.n.multiplyScalar(t.offset).toArray()),e}return t.plane==="XZ"&&e.rotateX(-Math.PI/2),t.plane==="YZ"&&e.rotateY(Math.PI/2),t.plane==="XY"?e.translate(0,0,t.offset):t.plane==="XZ"?e.translate(0,t.offset,0):e.translate(t.offset,0,0),e}function j0(e){let n=[];for(let i of e){let s=n.at(-1);(!s||Math.hypot(i[0]-s[0],i[1]-s[1])>=.001)&&n.push(i)}for(;n.length>3&&Math.hypot(n[0][0]-n.at(-1)[0],n[0][1]-n.at(-1)[1])<.001;)n.pop();return n.length>=3?n:e}function Q0(e,t,n,i=!1){let s=[e.outer,...i?[]:e.holes].map((_,S)=>{let w=j0(_).map(([E,C])=>({X:Math.round(E*Vn),Y:Math.round(C*Vn)}));return Ie.default.Clipper.Orientation(w)!==(S===0)&&w.reverse(),w}),o=_=>{if(_===0)return s;let S=new Ie.default.ClipperOffset(4);S.AddPaths(s,Ie.default.JoinType.jtMiter,Ie.default.EndType.etClosedPolygon);let w=[];return S.Execute(w,_*Vn),w},l=n==="outside"?t:n==="center"?t/2:0,u=n==="inside"?t:n==="center"?t/2:0,c=o(l),f=o(-u);if(!f.length)throw Error("\u58C1\u539A\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002\u5185\u5074\u306E\u7A7A\u9593\u3092\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let h=new Ie.default.Clipper;h.AddPaths(c,Ie.default.PolyType.ptSubject,!0),h.AddPaths(f,Ie.default.PolyType.ptClip,!0);let g=new Ie.default.PolyTree;h.Execute(Ie.default.ClipType.ctDifference,g,Ie.default.PolyFillType.pftNonZero,Ie.default.PolyFillType.pftNonZero);let y=[];for(let _=g.GetFirst();_;_=_.GetNext())_.IsHole()||y.push(Pu({outer:_.Contour().map(S=>[S.X/Vn,S.Y/Vn]),holes:_.Childs().filter(S=>S.IsHole()).map(S=>S.Contour().map(w=>[w.X/Vn,w.Y/Vn]))}));if(!y.length)throw Error("\u8584\u3044\u62BC\u3057\u51FA\u3057\u306E\u9818\u57DF\u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093\u3002");return y}function Cu(e,t,n="solid",i=2,s="inside",o=!1,l=0,u={}){rn(e);let c=n==="thin"?Q0(e,i,s,o):[Pu(e)],f=n==="thin"?Math.sign(t)*(u.thinFloor??0):0,h=Fs(c,{depth:Math.abs(t),bevelEnabled:!1,steps:1,floorDepth:f});return ks(h,c,t,l,u),t<0&&h.translate(0,0,t),Bs(K0(h,e))}var iy=8;var sE=Array.from({length:iy},(e,t)=>t);function Qa(e){return e?.kind==="extrusion"&&e.hole===!0&&e.operation==="cut"||e?.kind==="cadop"&&e.spec?.type==="shell"}function tl(e){return e?.machiningSuppressed===!0&&Qa(e)}var el=e=>typeof e=="string"&&e.length>0&&e.length<=100,Ru=e=>Array.isArray(e)&&e.length===3&&e.every(t=>Number.isFinite(t)&&Math.abs(t)<1e5);function Lu(e){let t=e?.solidBoundaryLink;if(t!==void 0&&(e.kind!=="sketch"||!t||t.version!==1||t.ownerId!==e.id||!el(t.bundleId)||typeof t.enabled!="boolean"||!el(t.bodyId)||!Array.isArray(t.sourceIds)||!t.sourceIds.length||t.sourceIds.length>150||t.sourceIds.some(n=>!el(n))||new Set(t.sourceIds).size!==t.sourceIds.length||!Number.isInteger(t.index)||!Number.isInteger(t.count)||t.count<1||t.count>150||t.index<0||t.index>=t.count||!Array.isArray(t.bounds)||t.bounds.length!==2||!t.bounds.every(Ru)||t.bounds[0].some((n,i)=>n>t.bounds[1][i])||!Ru(t.seed)||typeof t.topology!="string"||t.topology.length>1e5))throw Error("\u30BD\u30EA\u30C3\u30C9\u5883\u754C\u306E\u8FFD\u5F93\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059")}function Nu(e){let t=e?.sketchMirrorLink;if(t!==void 0){if(e.kind!=="sketch"||!t||t.version!==1||t.ownerId!==e.id||typeof t.enabled!="boolean")throw Error("\u30DF\u30E9\u30FC\u8FFD\u5F93\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");for(let[n,i]of[["source",t.source],["axis",t.axis]])if(!i||typeof i.featureId!="string"||!i.featureId||i.featureId.length>100||!Number.isInteger(i.index)||i.index<0||i.index>19999||n==="source"&&typeof i.whole!="boolean"||n==="axis"&&i.whole!==void 0)throw Error("\u30DF\u30E9\u30FC\u8FFD\u5F93\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059")}}var NE=Math.PI*2;var oy={coincident:"\u7AEF\u70B9\u4E00\u81F4",horizontal:"\u6C34\u5E73",vertical:"\u5782\u76F4",equal:"\u540C\u3058\u9577\u3055",parallel:"\u5E73\u884C",perpendicular:"\u76F4\u89D2",contact:"\u63A5\u89E6",midpoint:"\u4E2D\u70B9",center:"\u4E2D\u592E\u914D\u7F6E",pointOnEdge:"\u7DDA\u3078\u63A5\u7D9A",symmetric:"\u5DE6\u53F3\u5BFE\u79F0",slider:"\u30B9\u30E9\u30A4\u30C0\u30FC",length:"\u9577\u3055\u56FA\u5B9A",fixed:"\u4F4D\u7F6E\u56FA\u5B9A"};function ay(e){let t=["contactKind","lineParameter","contactAngle","contactDirection","firstParameter","secondParameter","firstCurve","secondCurve"];if(e.type!=="contact"){if(t.some(n=>e[n]!==void 0))throw Error("\u63A5\u89E6\u4F4D\u7F6E\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");return}if(e.contactKind==="curves"){if(["firstCurve","secondCurve"].some(n=>!e[n]||!Number.isInteger(e[n].path)||e[n].path<0||e[n].path>255||!Number.isFinite(e[n].parameter)||e[n].parameter<0||e[n].parameter>1)||["lineParameter","contactAngle","contactDirection","firstParameter","secondParameter"].some(n=>e[n]!==void 0))throw Error("\u56F3\u5F62\u306E\u63A5\u89E6\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");return}if(e.firstCurve!==void 0||e.secondCurve!==void 0)throw Error("\u56F3\u5F62\u306E\u63A5\u89E6\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");if(e.contactKind===void 0){if(["firstParameter","secondParameter"].some(n=>!Number.isFinite(e[n])||e[n]<0||e[n]>1)||t.slice(1,4).some(n=>e[n]!==void 0))throw Error("\u63A5\u89E6\u4F4D\u7F6E\u306F\u4E21\u65B9\u306E\u7DDA\u5206\u306E\u7BC4\u56F2\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");return}if(e.firstParameter!==void 0||e.secondParameter!==void 0)throw Error("\u5186\u306E\u63A5\u89E6\u4F4D\u7F6E\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");if(e.contactKind==="circle-line"){if(!Number.isFinite(e.lineParameter)||e.lineParameter<0||e.lineParameter>1||!Number.isFinite(e.contactAngle)||Math.abs(e.contactAngle)>Math.PI+1e-12||e.contactDirection!==void 0)throw Error("\u5186\u3068\u7DDA\u5206\u306E\u63A5\u89E6\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059")}else if(e.contactKind==="circle-circle"){if(!Array.isArray(e.contactDirection)||e.contactDirection.length!==2||e.contactDirection.some(n=>!Number.isFinite(n))||Math.abs(Math.hypot(...e.contactDirection)-1)>1e-8||e.lineParameter!==void 0||e.contactAngle!==void 0)throw Error("\u5186\u540C\u58EB\u306E\u63A5\u89E6\u65B9\u5411\u304C\u4E0D\u6B63\u3067\u3059")}else throw Error("\u63A5\u89E6\u306E\u7A2E\u985E\u304C\u4E0D\u6B63\u3067\u3059")}function Du(e){if(e?.sketchConstraintsEnabled!==void 0&&(e.kind!=="sketch"||typeof e.sketchConstraintsEnabled!="boolean"))throw Error("\u62D8\u675F\u6A5F\u80FD\u306EON/OFF\u304C\u4E0D\u6B63\u3067\u3059");if(!(!e||e.sketchConstraints===void 0)){if(e.kind!=="sketch"||!Array.isArray(e.sketchConstraints)||e.sketchConstraints.length>200)throw Error("\u30B9\u30B1\u30C3\u30C1\u62D8\u675F\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");for(let t of e.sketchConstraints){if(!t||typeof t.id!="string"||!t.id||t.id.length>100||!Object.hasOwn(oy,t.type))throw Error("\u30B9\u30B1\u30C3\u30C1\u62D8\u675F\u306E\u7A2E\u985E\u304C\u4E0D\u6B63\u3067\u3059");let n=[t.first,...["equal","coincident","parallel","perpendicular","pointOnEdge","contact","midpoint","center","symmetric","slider"].includes(t.type)?[t.second]:[],...t.type==="symmetric"?[t.axis]:[]];if(n.some(i=>!i||typeof i.featureId!="string"||!i.featureId||i.featureId.length>100||!Number.isInteger(i.index)||i.index<0||i.index>255||i.whole!==void 0&&typeof i.whole!="boolean")||t.first.featureId!==e.id||n.length===1&&t.second!==void 0)throw Error("\u30B9\u30B1\u30C3\u30C1\u62D8\u675F\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059");if(t.type!=="symmetric"&&t.axis!==void 0)throw Error("\u5BFE\u79F0\u8EF8\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059");if(t.enabled!==void 0&&typeof t.enabled!="boolean")throw Error("\u62D8\u675F\u306EON/OFF\u306F\u771F\u507D\u5024\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(t.type==="pointOnEdge"&&(!Number.isFinite(t.parameter)||t.parameter<0||t.parameter>1)||t.type!=="pointOnEdge"&&t.parameter!==void 0)throw Error("\u63A5\u7D9A\u4F4D\u7F6E\u306F\u57FA\u6E96\u7DDA\u306E\u7BC4\u56F2\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(ay(t),t.type==="length"&&(!Number.isFinite(t.value)||t.value<.1||t.value>1e4)||t.type!=="length"&&t.value!==void 0)throw Error("\u56FA\u5B9A\u3059\u308B\u9577\u3055\u306F0.1\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(t.type==="fixed"&&(!Array.isArray(t.position)||t.position.length!==3||t.position.some(i=>!Number.isFinite(i)||Math.abs(i)>1e5))||t.type!=="fixed"&&t.position!==void 0)throw Error("\u56FA\u5B9A\u4F4D\u7F6E\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059")}}}function nl(e){if(e.unextrudedTargetMode!==void 0&&!["all","selected"].includes(e.unextrudedTargetMode))throw Error("\u672A\u62BC\u3057\u51FA\u3057\u90E8\u5206\u306E\u5224\u5B9A\u5BFE\u8C61\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.unextrudedOnly!==void 0&&typeof e.unextrudedOnly!="boolean")throw Error("\u672A\u62BC\u3057\u51FA\u3057\u90E8\u5206\u3060\u3051\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.unextrudedOnly&&(!e.overlapOnly||!["new","join"].includes(e.operation)||e.region?.overlapSource))throw Error("\u672A\u62BC\u3057\u51FA\u3057\u90E8\u5206\u3060\u3051\u306E\u8A2D\u5B9A\u306F\u30B9\u30B1\u30C3\u30C1\u5168\u4F53\u306E\u65B0\u898F\u30FB\u7D50\u5408\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");if(e.overlapOnly!==void 0&&typeof e.overlapOnly!="boolean")throw Error("\u91CD\u306A\u308B\u90E8\u5206\u3060\u3051\u306E\u62BC\u3057\u51FA\u3057\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.overlapOnly){if(e.region?.overlapSource&&(rn(e.region.overlapSource),e.region.overlapSource.overlapSource))throw Error("\u91CD\u306A\u308A\u306E\u5143\u9818\u57DF\u304C\u4E0D\u6B63\u3067\u3059");if(e.region?.partitionSide!==void 0&&!["inside","outside"].includes(e.region.partitionSide))throw Error("\u533A\u5207\u3089\u308C\u305F\u9818\u57DF\u306E\u5185\u5916\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.region?.overlapPoint&&(!Array.isArray(e.region.overlapPoint)||e.region.overlapPoint.length!==3||e.region.overlapPoint.some(t=>!Number.isFinite(t)||Math.abs(t)>25e3)))throw Error("\u91CD\u306A\u308B\u9818\u57DF\u306E\u9078\u629E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");if(e.mode!=="solid"||e.holesOnly)throw Error("\u91CD\u306A\u308B\u90E8\u5206\u3060\u3051\u306E\u62BC\u3057\u51FA\u3057\u306F\u901A\u5E38\u306E\u62BC\u3057\u51FA\u3057\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");if(!Array.isArray(e.overlapTargets)||!e.overlapTargets.length||e.overlapTargets.length>100||new Set(e.overlapTargets).size!==e.overlapTargets.length||e.overlapTargets.some(t=>typeof t!="string"||!t||t.length>100))throw Error("\u91CD\u306A\u308A\u3092\u5224\u5B9A\u3059\u308B\u5BFE\u8C61\u30DC\u30C7\u30A3\u30921\u3064\u4EE5\u4E0A\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044")}}var Mn=Bo(Ns(),1);function Ou(e){if(e.profileOffset!==void 0){if(!Number.isFinite(e.profileOffset)||Math.abs(e.profileOffset)>1e4)throw Error("OS\u8DDD\u96E2\u306F\u221210000\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(e.kind!=="extrusion"||e.profile!=="region"||e.mode!=="solid"||e.holesOnly)throw Error("OS\u62BC\u51FA\u306F\u9589\u3058\u305F\u30B9\u30B1\u30C3\u30C1\u9818\u57DF\u307E\u305F\u306F\u30BD\u30EA\u30C3\u30C9\u306E\u5E73\u9762\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044")}}function Fu(e,t){if(!Number.isFinite(t)||Math.abs(t)>1e4)throw Error("OS\u8DDD\u96E2\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044");if(!t)return[structuredClone(e)];let n=1e5,i=(u,c)=>{let f=u.map(([h,g])=>({X:Math.round(h*n),Y:Math.round(g*n)}));return Mn.default.Clipper.Orientation(f)!==c&&f.reverse(),f},s=new Mn.default.ClipperOffset(4,.002*n),o=new Mn.default.PolyTree;s.AddPaths([i(e.outer,!0),...e.holes.map(u=>i(u,!1))],Mn.default.JoinType.jtMiter,Mn.default.EndType.etClosedPolygon),s.Execute(o,t*n);let l=[];for(let u=o.GetFirst();u;u=u.GetNext()){if(u.IsHole())continue;let c=u.Contour().map(g=>[g.X/n,g.Y/n]),f=u.Childs().filter(g=>g.IsHole()).map(g=>g.Contour().map(y=>[y.X/n,y.Y/n])),h=(Math.abs(Mn.default.Clipper.Area(u.Contour()))-u.Childs().filter(g=>g.IsHole()).reduce((g,y)=>g+Math.abs(Mn.default.Clipper.Area(y.Contour())),0))/n**2;h>1e-7&&l.push({...e,id:e.id+":os:"+l.length,outer:c,holes:f,area:h})}if(!l.length)throw Error("\u3053\u306EOS\u8DDD\u96E2\u3067\u306F\u62BC\u3057\u51FA\u3059\u9818\u57DF\u304C\u306A\u304F\u306A\u308A\u307E\u3059\u3002\u8DDD\u96E2\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044");return l}function Bu(e,t){if(!t||!Array.isArray(t.normal)||t.normal.length!==3||t.normal.some(l=>!Number.isFinite(l))||Math.abs(Math.hypot(...t.normal)-1)>1e-5||!Number.isFinite(t.offset)||Math.abs(t.offset)>1e5)throw Error("\u5230\u9054\u5148\u306E\u9762\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");let n=bt(e.region||e).n,i=n.toArray().reduce((l,u,c)=>l+u*t.normal[c],0);if(Math.abs(i)<1-1e-6)throw Error("\u62BC\u3057\u51FA\u3057\u958B\u59CB\u9762\u3068\u5E73\u884C\u306A\u5E73\u9762\u3092\u5230\u9054\u5148\u306B\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");let s=e.region?e.region.offset:n.x*e.x+n.y*e.y+n.z*e.z,o=t.offset/i-s;if(!Number.isFinite(o)||Math.abs(o)<.1)throw Error("\u958B\u59CB\u9762\u3068\u540C\u3058\u4F4D\u7F6E\u3067\u3059\u30020.1 mm\u4EE5\u4E0A\u96E2\u308C\u305F\u9762\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");if(Math.abs(o)>1e4)throw Error("\u5230\u9054\u5148\u307E\u3067\u306E\u8DDD\u96E2\u306F10000 mm\u4EE5\u4E0B\u306B\u3057\u3066\u304F\u3060\u3055\u3044");return e.symmetric?Math.abs(o):o}var pT=Object.freeze({purpose:"thread-display",version:1,tolerance:.1,angularTolerance:.35}),mT=Object.freeze({tolerance:.02,angularTolerance:.12});var ly="transparent";var yT=ly+":";function Uu(e){if(e.barrier!==void 0&&typeof e.barrier!="boolean")throw Error("\u30D0\u30EA\u30A2\u62BC\u3057\u51FA\u3057\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.barrierGap!==void 0&&(!Number.isFinite(e.barrierGap)||e.barrierGap<0||e.barrierGap>1e3))throw Error("\u30D0\u30EA\u30A2\u306E\u3059\u304D\u9593\u306F0\u301C1000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(e.barrierBodies!==void 0&&(!Array.isArray(e.barrierBodies)||e.barrierBodies.length>100||new Set(e.barrierBodies).size!==e.barrierBodies.length||e.barrierBodies.some(t=>typeof t!="string"||!t||t.length>100)))throw Error("\u907F\u3051\u308B\u30DC\u30C7\u30A3\u306E\u6307\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.barrierSide!==void 0&&!["both","inside","outside"].includes(e.barrierSide))throw Error("\u30D0\u30EA\u30A2\u306E\u5185\u5074\u30FB\u5916\u5074\u306E\u6307\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.barrierFragments!==void 0&&(!e.barrierFragments||typeof e.barrierFragments!="object"||Array.isArray(e.barrierFragments)||Object.entries(e.barrierFragments).length>100||Object.entries(e.barrierFragments).some(([t,n])=>!t||t.length>1e3||!Array.isArray(n)||!n.length||n.length>100||new Set(n).size!==n.length||n.some(i=>typeof i!="string"||!i||i.length>1e3))))throw Error("\u5404\u9818\u57DF\u306E\u6B8B\u3059\u584A\u30921\u500B\u4EE5\u4E0A\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");if(e.barrier&&(e.kind!=="extrusion"||e.operation==="cut"||e.holesOnly||e.untilSolid))throw Error("\u30D0\u30EA\u30A2\u62BC\u3057\u51FA\u3057\u306F\u65B0\u898F\u30DC\u30C7\u30A3\u30FB\u7D50\u5408\u3067\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002\u300C\u30BD\u30EA\u30C3\u30C9\u306E\u8868\u9762\u307E\u3067\u300D\u3068\u306F\u540C\u6642\u306B\u4F7F\u3048\u307E\u305B\u3093")}function ku(e,{nonUniform:t=!1}={}){let n=e.length>2&&Math.hypot(e[0][0]-e.at(-1)[0],e[0][1]-e.at(-1)[1])<1e-7?e.slice(0,-1):e;if(n.length<32)return null;let i;if(t){let[u,c]=n[0],f=n[Math.floor(n.length/3)],h=n[Math.floor(n.length*2/3)],g=f[0]-u,y=f[1]-c,_=h[0]-u,S=h[1]-c,w=2*(g*S-y*_),E=g*g+y*y,C=_*_+S*S;if(Math.abs(w)<1e-12)return null;i=[u+(S*E-y*C)/w,c+(g*C-_*E)/w]}else i=n.reduce((u,c)=>[u[0]+c[0]/n.length,u[1]+c[1]/n.length],[0,0]);let s=Math.hypot(n[0][0]-i[0],n[0][1]-i[1]);if(s<.001||!n.every(u=>Math.abs(Math.hypot(u[0]-i[0],u[1]-i[1])-s)<1e-4))return null;let o=0,l=0;for(let u=0;u<n.length;u++){let c=n[u],f=n[(u+1)%n.length],h=c[0]-i[0],g=c[1]-i[1],y=f[0]-i[0],_=f[1]-i[1],S=Math.atan2(h*_-g*y,h*y+g*_);if(t&&Math.abs(S)<1e-5){o+=S;continue}if(Math.abs(S)<1e-8||Math.abs(S)>Math.PI/8||l&&Math.sign(S)!==l)return null;l=Math.sign(S),o+=S}return Math.abs(Math.abs(o)-Math.PI*2)<1e-6?{center:i,radius:s,sign:l}:null}function zu(e){if(e.holeSlot||e.holePrint?.type==="tear")return[];if(e.kind==="sketch"||e.kind==="cadop"||e.kind==="plane"||e.kind==="referenceImage"||e.taperAngle||e.holesOnly)return[];let{entry:t=0,exit:n=0,at:i}=e.holeChamfer||{},s=n?Math.sign(e.depth)*(i-n):e.depth,o=e.region||e,l=bt(o).n,u=Math.sign(e.depth)*(e.countersink?nn(e):e.counterbore?e.counterboreDepth+(e.holePrint?.type==="bridge"?2*e.holePrint.layer:0):e.holeNut?.depth??t),c=Math.min(u,s),f=Math.max(u,s),h=[];if(e.profile==="circle"?h=[{origin:new B(e.x,e.y,e.z),radius:e.diameter/2,hole:!1}]:e.profile==="region"&&(h=[e.region.outer,...e.mode==="solid"&&e.capHoles||e.mode==="thin"&&e.skipHoleWalls?[]:e.region.holes].flatMap((g,y)=>{let _=ku(g);return _?[{origin:zn(o,_.center),radius:_.radius,hole:y>0}]:[]})),e.counterbore&&e.profile==="circle"){let g=e.counterboreDiameter/2;return[{...h[0],axis:l,min:c,max:f,tolerance:Math.max(.002,h[0].radius*.003)},{...h[0],axis:l,radius:g,min:Math.min(Math.sign(u)*t,Math.sign(u)*e.counterboreDepth),max:Math.max(Math.sign(u)*t,Math.sign(u)*e.counterboreDepth),tolerance:Math.max(.002,g*.003)}]}return h.flatMap(g=>{let y=e.side==="outside"?e.wall:e.side==="center"?e.wall/2:0,_=e.side==="inside"?e.wall:e.side==="center"?e.wall/2:0;return(e.mode==="thin"?g.hole?[g.radius+_,g.radius-y]:[g.radius+y,g.radius-_]:[g.radius]).flatMap((w,E)=>{if(w<=0)return[];let C={...g,axis:l,min:c,max:f,radius:w,tolerance:Math.max(.002,w*.003)};if(!e.thinFloor)return[C];let A=g.hole||E?e.thinFloor:0;if(e.symmetric){let x=Math.abs(e.depth);return A?[{...C,min:-x,max:-A/2},{...C,min:A/2,max:x}]:[{...C,min:-x,max:x}]}return[{...C,...s>0?{min:A}:{max:-A}}]})})}function xr(e,t=!1){let n=e[0].index!==null,i=new Set(Object.keys(e[0].attributes)),s=new Set(Object.keys(e[0].morphAttributes)),o={},l={},u=e[0].morphTargetsRelative,c=new ce,f=0;for(let h=0;h<e.length;++h){let g=e[h],y=0;if(n!==(g.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let _ in g.attributes){if(!i.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+_+'" attribute exists among all geometries, or in none of them.'),null;o[_]===void 0&&(o[_]=[]),o[_].push(g.attributes[_]),y++}if(y!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(u!==g.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let _ in g.morphAttributes){if(!s.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;l[_]===void 0&&(l[_]=[]),l[_].push(g.morphAttributes[_])}if(t){let _;if(n)_=g.index.count;else if(g.attributes.position!==void 0)_=g.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(f,_,h),f+=_}}if(n){let h=0,g=[];for(let y=0;y<e.length;++y){let _=e[y].index;for(let S=0;S<_.count;++S)g.push(_.getX(S)+h);h+=e[y].attributes.position.count}c.setIndex(g)}for(let h in o){let g=Vu(o[h]);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,g)}for(let h in l){let g=l[h][0].length;if(g!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let y=0;y<g;++y){let _=[];for(let w=0;w<l[h].length;++w)_.push(l[h][w][y]);let S=Vu(_);if(!S)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(S)}}}return c}function Vu(e){let t,n,i,s=-1,o=0;for(let f=0;f<e.length;++f){let h=e[f];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(n===void 0&&(n=h.itemSize),n!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;o+=h.count*n}let l=new t(o),u=new Pt(l,n,i),c=0;for(let f=0;f<e.length;++f){let h=e[f];if(h.isInterleavedBufferAttribute){let g=c/n;for(let y=0,_=h.count;y<_;y++)for(let S=0;S<n;S++){let w=h.getComponent(y,S);u.setComponent(y+g,S,w)}}else l.set(h.array,c);c+=h.count*n}return s!==void 0&&(u.gpuType=s),u}function Hu(e){if(e.symmetric!==void 0&&typeof e.symmetric!="boolean")throw Error("\u62BC\u3057\u51FA\u3057\u65B9\u5411\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.symmetric&&(e.untilSolid||e.gridExtentPlane))throw Error("\u5BFE\u79F0\u62BC\u3057\u51FA\u3057\u3067\u306F\u7247\u5074\u306E\u5230\u9054\u9762\u3092\u6307\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002\u7247\u5074\u306B\u5207\u308A\u66FF\u3048\u3066\u304F\u3060\u3055\u3044")}function Gu(e,t){let n=bt(t.region||t).n,i=t.region?.offset??n.dot(new B(t.x,t.y,t.z)),s=Math.max(1e-5,Math.abs(i)*2e-7),o=[];try{for(let l of e){let u=l.index?l.toNonIndexed():l,c=u.attributes.position,f=[],h=new B,g=Math.abs(i);for(let S of c.array)g=Math.max(g,Math.abs(S));let y=Math.max(s,g*2e-7);for(let S=0;S<c.count;S+=3)[0,1,2].every(w=>Math.abs(h.fromBufferAttribute(c,S+w).dot(n)-i)<y)||f.push(S,S+1,S+2);let _=new ce;for(let[S,w]of Object.entries(u.attributes)){let E=[];for(let C of f)for(let A=0;A<w.itemSize;A++)E.push(w.array[C*w.itemSize+A]);_.setAttribute(S,new Pt(new w.array.constructor(E),w.itemSize,w.normalized))}o.push(_),u!==l&&u.dispose()}return xr(o)}finally{for(let l of o)l.dispose()}}function Xu(e){if(!e||![e.x,e.y,e.width,e.height].every(Number.isFinite)||e.x<0||e.y<0||e.width<=0||e.height<=0||e.x+e.width>1.00000001||e.y+e.height>1.00000001)throw Error("\u30C8\u30EA\u30DF\u30F3\u30B0\u7BC4\u56F2\u3092\u5199\u771F\u306E\u5185\u5074\u306B\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");return e}function Wu(e){if(e.crop!==void 0&&Xu(e.crop),e.surface!==void 0){let t=e.surface,n=i=>Array.isArray(i)&&i.length>=3&&i.length<=2e4&&i.every(s=>Array.isArray(s)&&s.length===2&&s.every(o=>Number.isFinite(o)&&Math.abs(o)<=1e5));if(!t||typeof t.bodyId!="string"||!t.bodyId||t.bodyId.length>100||!n(t.outer)||!Array.isArray(t.holes)||t.holes.length>100||t.holes.some(i=>!n(i))||t.fittedAngle!==void 0&&(!Number.isFinite(t.fittedAngle)||Math.abs(t.fittedAngle)>36e3))throw Error("\u5199\u771F\u3092\u8CBC\u308B\u9762\u306E\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059")}if(Sn(e.frame),typeof e.data!="string"||e.data.length>12e6||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(e.data))throw Error("\u4E0B\u7D75\u306E\u753B\u50CF\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");if(![e.width,e.height,e.offset,e.angle,e.opacity,...e.center||[]].every(Number.isFinite)||e.center?.length!==2||e.width<.01||e.height<.01||e.width>1e4||e.height>1e4||Math.abs(e.offset)>1e4||e.center.some(t=>Math.abs(t)>1e4)||Math.abs(e.angle)>36e3||e.opacity<0||e.opacity>1)throw Error("\u4E0B\u7D75\u306E\u4F4D\u7F6E\u30FB\u5927\u304D\u3055\u304C\u4E0D\u6B63\u3067\u3059");return e}var Yu=new WeakMap;function il(e){let t=Yu.get(e);if(!t)return;Yu.delete(e);let n=t.deref();if(!(!n||n.length!==e.length)){for(let i=0;i<n.length;i++)if(!Object.is(e[i],n[i]))return;return n}}var cy=1e-4;function qu(e){let t=e.gapFill?.sources;if(!Array.isArray(t)||t.length!==2||![e.gapFill.width,e.gapFill.span].every(n=>Number.isFinite(n)&&n>cy)||t.some(n=>!n||n.gapFill||n.overlapSource||!Array.isArray(n.sourceIds??[])||n.holes?.length))throw Error("\u9699\u9593\u3092\u57CB\u3081\u308B\u5143\u306E\u9577\u65B9\u5F62\u30922\u3064\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044");return t.forEach(rn),t}var zs=(e,t,n,i)=>[[e,t],[n,t],[n,i],[e,i]],WT=[zs(0,0,38,8),zs(0,0,8,38),zs(19.7,8,34.3,13.6),zs(8,19.7,13.6,34.3),[[8,8],[34.5,8],[8,34.5]]];var Ti=Math.pow(2,-24),_r=Symbol("SKIP_GENERATION"),Vs={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[_r]:!1};function Ft(e,t,n){return n.min.x=t[e],n.min.y=t[e+1],n.min.z=t[e+2],n.max.x=t[e+3],n.max.y=t[e+4],n.max.z=t[e+5],n}function vr(e){let t=-1,n=-1/0;for(let i=0;i<3;i++){let s=e[i+3]-e[i];s>n&&(n=s,t=i)}return t}function rl(e,t){t.set(e)}function sl(e,t,n){let i,s;for(let o=0;o<3;o++){let l=o+3;i=e[o],s=t[o],n[o]=i<s?i:s,i=e[l],s=t[l],n[l]=i>s?i:s}}function Sr(e,t,n){for(let i=0;i<3;i++){let s=t[e+2*i],o=t[e+2*i+1],l=s-o,u=s+o;l<n[i]&&(n[i]=l),u>n[i+3]&&(n[i+3]=u)}}function Ai(e){let t=e[3]-e[0],n=e[4]-e[1],i=e[5]-e[2];return 2*(t*n+n*i+i*t)}function yt(e,t){return t[e+15]===65535}function Ct(e,t){return t[e+6]}function Nt(e,t){return t[e+14]}function Tt(e){return e+8}function At(e,t){let n=t[e+6];return e+n*8}function Pi(e,t){return t[e+7]}function Hs(e,t,n,i,s){let o=1/0,l=1/0,u=1/0,c=-1/0,f=-1/0,h=-1/0,g=1/0,y=1/0,_=1/0,S=-1/0,w=-1/0,E=-1/0,C=e.offset||0;for(let A=(t-C)*6,x=(t+n-C)*6;A<x;A+=6){let m=e[A+0],b=e[A+1],p=m-b,F=m+b;p<o&&(o=p),F>c&&(c=F),m<g&&(g=m),m>S&&(S=m);let I=e[A+2],T=e[A+3],P=I-T,N=I+T;P<l&&(l=P),N>f&&(f=N),I<y&&(y=I),I>w&&(w=I);let L=e[A+4],D=e[A+5],z=L-D,H=L+D;z<u&&(u=z),H>h&&(h=H),L<_&&(_=L),L>E&&(E=L)}i[0]=o,i[1]=l,i[2]=u,i[3]=c,i[4]=f,i[5]=h,s[0]=g,s[1]=y,s[2]=_,s[3]=S,s[4]=w,s[5]=E}var sn=32,fy=(e,t)=>e.candidate-t.candidate,bn=new Array(sn).fill().map(()=>({count:0,bounds:new Float32Array(6),rightCacheBounds:new Float32Array(6),leftCacheBounds:new Float32Array(6),candidate:0})),Gs=new Float32Array(6);function Ju(e,t,n,i,s,o){let l=-1,u=0;if(o===0)l=vr(t),l!==-1&&(u=(t[l]+t[l+3])/2);else if(o===1)l=vr(e),l!==-1&&(u=dy(n,i,s,l));else if(o===2){let c=Ai(e),f=1.25*s,h=n.offset||0,g=(i-h)*6,y=(i+s-h)*6;for(let _=0;_<3;_++){let S=t[_],C=(t[_+3]-S)/sn;if(s<sn/4){let A=[...bn];A.length=s;let x=0;for(let b=g;b<y;b+=6,x++){let p=A[x];p.candidate=n[b+2*_],p.count=0;let{bounds:F,leftCacheBounds:I,rightCacheBounds:T}=p;for(let P=0;P<3;P++)T[P]=1/0,T[P+3]=-1/0,I[P]=1/0,I[P+3]=-1/0,F[P]=1/0,F[P+3]=-1/0;Sr(b,n,F)}A.sort(fy);let m=s;for(let b=0;b<m;b++){let p=A[b];for(;b+1<m&&A[b+1].candidate===p.candidate;)A.splice(b+1,1),m--}for(let b=g;b<y;b+=6){let p=n[b+2*_];for(let F=0;F<m;F++){let I=A[F];p>=I.candidate?Sr(b,n,I.rightCacheBounds):(Sr(b,n,I.leftCacheBounds),I.count++)}}for(let b=0;b<m;b++){let p=A[b],F=p.count,I=s-p.count,T=p.leftCacheBounds,P=p.rightCacheBounds,N=0;F!==0&&(N=Ai(T)/c);let L=0;I!==0&&(L=Ai(P)/c);let D=1+1.25*(N*F+L*I);D<f&&(l=_,f=D,u=p.candidate)}}else{for(let m=0;m<sn;m++){let b=bn[m];b.count=0,b.candidate=S+C+m*C;let p=b.bounds;for(let F=0;F<3;F++)p[F]=1/0,p[F+3]=-1/0}for(let m=g;m<y;m+=6){let F=~~((n[m+2*_]-S)/C);F>=sn&&(F=sn-1);let I=bn[F];I.count++,Sr(m,n,I.bounds)}let A=bn[sn-1];rl(A.bounds,A.rightCacheBounds);for(let m=sn-2;m>=0;m--){let b=bn[m],p=bn[m+1];sl(b.bounds,p.rightCacheBounds,b.rightCacheBounds)}let x=0;for(let m=0;m<sn-1;m++){let b=bn[m],p=b.count,F=b.bounds,T=bn[m+1].rightCacheBounds;p!==0&&(x===0?rl(F,Gs):sl(F,Gs,Gs)),x+=p;let P=0,N=0;x!==0&&(P=Ai(Gs)/c);let L=s-x;L!==0&&(N=Ai(T)/c);let D=1+1.25*(P*x+N*L);D<f&&(l=_,f=D,u=b.candidate)}}}}else console.warn(`BVH: Invalid build strategy value ${o} used.`);return{axis:l,pos:u}}function dy(e,t,n,i){let s=0,o=e.offset;for(let l=t,u=t+n;l<u;l++)s+=e[(l-o)*6+i*2];return s/n}var Ci=class{constructor(){this.boundingData=new Float32Array(6)}};function $u(e,t,n,i,s,o){let l=i,u=i+s-1,c=o.pos,f=o.axis*2,h=n.offset||0;for(;;){for(;l<=u&&n[(l-h)*6+f]<c;)l++;for(;l<=u&&n[(u-h)*6+f]>=c;)u--;if(l<u){for(let g=0;g<t;g++){let y=e[l*t+g];e[l*t+g]=e[u*t+g],e[u*t+g]=y}for(let g=0;g<6;g++){let y=l-h,_=u-h,S=n[y*6+g];n[y*6+g]=n[_*6+g],n[_*6+g]=S}l++,u--}else return l}}var Ku,Xs,ol,ju,py=Math.pow(2,32);function Ws(e){return"count"in e?1:1+Ws(e.left)+Ws(e.right)}function Qu(e,t,n){return Ku=new Float32Array(n),Xs=new Uint32Array(n),ol=new Uint16Array(n),ju=new Uint8Array(n),al(e,t)}function al(e,t){let n=e/4,i=e/2,s="count"in t,o=t.boundingData;for(let l=0;l<6;l++)Ku[n+l]=o[l];if(s)return t.buffer?(ju.set(new Uint8Array(t.buffer),e),e+t.buffer.byteLength):(Xs[n+6]=t.offset,ol[i+14]=t.count,ol[i+15]=65535,e+32);{let{left:l,right:u,splitAxis:c}=t,f=e+32,h=al(f,l),g=e/32,_=h/32-g;if(_>py)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");return Xs[n+6]=_,Xs[n+7]=c,al(h,u)}}function my(e,t,n,i,s,o){let{maxDepth:l,verbose:u,targetLeafSize:c,_strictLeafSize:f=1/0,strategy:h,onProgress:g}=s,y=e.primitiveBuffer,_=e.primitiveBufferStride,S=new Float32Array(6),w=!1,E=new Ci;return Hs(t,n,i,E.boundingData,S),A(E,n,i,S),E;function C(x){g&&g((x-o.offset)/o.count)}function A(x,m,b,p=null,F=0){!w&&F>=l&&(w=!0,u&&console.warn(`BVH: Max depth of ${l} reached when generating BVH. Consider increasing maxDepth.`));let I=b>f;if(b<=c&&!I||F>=l)return C(m+b),x.offset=m,x.count=b,x;let T=Ju(x.boundingData,p,t,m,b,h),P=T.axis===-1?-1:$u(y,_,t,m,b,T);if(T.axis===-1||P===m||P===m+b){if(!I)return C(m+b),x.offset=m,x.count=b,x;T.axis=Math.max(0,vr(x.boundingData)),P=m+Math.max(1,Math.floor(b/2))}x.splitAxis=T.axis;let N=new Ci,L=m,D=P-m;x.left=N,Hs(t,L,D,N.boundingData,S),A(N,L,D,S,F+1);let z=new Ci,H=P,X=b-D;return x.right=z,Hs(t,H,X,z.boundingData,S),A(z,H,X,S,F+1),x}}function th(e,t){let n=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=e.getRootRanges(t.range),s=i[0],o=i[i.length-1],l={offset:s.offset,count:o.offset+o.count-s.offset},u=new Float32Array(6*l.count);u.offset=l.offset,e.computePrimitiveBounds(l.offset,l.count,u),e._roots=i.map(c=>{let f=my(e,u,c.offset,c.count,t,l),h=Ws(f),g=new n(32*h);return Qu(0,f,g),g})}var wn=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var ll=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],n=null;this.setBuffer=i=>{n&&t.push(n),n=i,this.float32Array=new Float32Array(i),this.uint16Array=new Uint16Array(i),this.uint32Array=new Uint32Array(i)},this.clearBuffer=()=>{n=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},Mt=new ll;var En,Ri,Ii=[],Ys=new wn(()=>new qt);function eh(e,t,n,i,s,o){En=Ys.getPrimitive(),Ri=Ys.getPrimitive(),Ii.push(En,Ri),Mt.setBuffer(e._roots[t]);let l=cl(0,e.geometry,n,i,s,o);Mt.clearBuffer(),Ys.releasePrimitive(En),Ys.releasePrimitive(Ri),Ii.pop(),Ii.pop();let u=Ii.length;return u>0&&(Ri=Ii[u-1],En=Ii[u-2]),l}function cl(e,t,n,i,s=null,o=0,l=0){let{float32Array:u,uint16Array:c,uint32Array:f}=Mt,h=e*2;if(yt(h,c)){let y=Ct(e,f),_=Nt(h,c);return Ft(e,u,En),i(y,_,!1,l,o+e/8,En)}else{let P=function(L){let{uint16Array:D,uint32Array:z}=Mt,H=L*2;for(;!yt(H,D);)L=Tt(L),H=L*2;return Ct(L,z)},N=function(L){let{uint16Array:D,uint32Array:z}=Mt,H=L*2;for(;!yt(H,D);)L=At(L,z),H=L*2;return Ct(L,z)+Nt(H,D)},y=Tt(e),_=At(e,f),S=y,w=_,E,C,A,x;if(s&&(A=En,x=Ri,Ft(S,u,A),Ft(w,u,x),E=s(A),C=s(x),C<E)){S=_,w=y;let L=E;E=C,C=L,A=x}A||(A=En,Ft(S,u,A));let m=yt(S*2,c),b=n(A,m,E,l+1,o+S/8),p;if(b===2){let L=P(S),z=N(S)-L;p=i(L,z,!0,l+1,o+S/8,A)}else p=b&&cl(S,t,n,i,s,o,l+1);if(p)return!0;x=Ri,Ft(w,u,x);let F=yt(w*2,c),I=n(x,F,C,l+1,o+w/8),T;if(I===2){let L=P(w),z=N(w)-L;T=i(L,z,!0,l+1,o+w/8,x)}else T=I&&cl(w,t,n,i,s,o,l+1);return!!T}}var Mr=new Mt.constructor,qs=new Mt.constructor,Tn=new wn(()=>new qt),Li=new qt,Ni=new qt,hl=new qt,fl=new qt,dl=!1;function nh(e,t,n,i){if(dl)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");dl=!0;let s=e._roots,o=t._roots,l,u=0,c=0,f=new ft().copy(n).invert();for(let h=0,g=s.length;h<g;h++){Mr.setBuffer(s[h]),c=0;let y=Tn.getPrimitive();Ft(0,Mr.float32Array,y),y.applyMatrix4(f);for(let _=0,S=o.length;_<S&&(qs.setBuffer(o[_]),l=Fe(0,0,n,f,i,u,c,0,0,y),qs.clearBuffer(),c+=o[_].byteLength/32,!l);_++);if(Tn.releasePrimitive(y),Mr.clearBuffer(),u+=s[h].byteLength/32,l)break}return dl=!1,l}function Fe(e,t,n,i,s,o=0,l=0,u=0,c=0,f=null,h=!1){let g,y;h?(g=qs,y=Mr):(g=Mr,y=qs);let _=g.float32Array,S=g.uint32Array,w=g.uint16Array,E=y.float32Array,C=y.uint32Array,A=y.uint16Array,x=e*2,m=t*2,b=yt(x,w),p=yt(m,A),F=!1;if(p&&b)h?F=s(Ct(t,C),Nt(t*2,A),Ct(e,S),Nt(e*2,w),c,l+t/8,u,o+e/8):F=s(Ct(e,S),Nt(e*2,w),Ct(t,C),Nt(t*2,A),u,o+e/8,c,l+t/8);else if(p){let I=Tn.getPrimitive();Ft(t,E,I),I.applyMatrix4(n);let T=Tt(e),P=At(e,S);Ft(T,_,Li),Ft(P,_,Ni);let N=I.intersectsBox(Li),L=I.intersectsBox(Ni);F=N&&Fe(t,T,i,n,s,l,o,c,u+1,I,!h)||L&&Fe(t,P,i,n,s,l,o,c,u+1,I,!h),Tn.releasePrimitive(I)}else{let I=Tt(t),T=At(t,C);Ft(I,E,hl),Ft(T,E,fl);let P=f.intersectsBox(hl),N=f.intersectsBox(fl);if(P&&N)F=Fe(e,I,n,i,s,o,l,u,c+1,f,h)||Fe(e,T,n,i,s,o,l,u,c+1,f,h);else if(P)if(b)F=Fe(e,I,n,i,s,o,l,u,c+1,f,h);else{let L=Tn.getPrimitive();L.copy(hl).applyMatrix4(n);let D=Tt(e),z=At(e,S);Ft(D,_,Li),Ft(z,_,Ni);let H=L.intersectsBox(Li),X=L.intersectsBox(Ni);F=H&&Fe(I,D,i,n,s,l,o,c,u+1,L,!h)||X&&Fe(I,z,i,n,s,l,o,c,u+1,L,!h),Tn.releasePrimitive(L)}else if(N)if(b)F=Fe(e,T,n,i,s,o,l,u,c+1,f,h);else{let L=Tn.getPrimitive();L.copy(fl).applyMatrix4(n);let D=Tt(e),z=At(e,S);Ft(D,_,Li),Ft(z,_,Ni);let H=L.intersectsBox(Li),X=L.intersectsBox(Ni);F=H&&Fe(T,D,i,n,s,l,o,c,u+1,L,!h)||X&&Fe(T,z,i,n,s,l,o,c,u+1,L,!h),Tn.releasePrimitive(L)}}return F}var Zs=new class{constructor(){let e=null,t=null,n=null,i=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(o,l)=>{if(i)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=l,this.buffer=e=o._roots[l],this.uint16Array=n=new Uint16Array(e),this.uint32Array=t=new Uint32Array(e)},this.reset=()=>{this.root=null,this.buffer=e=null,this.uint16Array=n=null,this.uint32Array=t=null},this.getRangeStart=o=>{let l=o*2;for(;!yt(l,n);)o=Tt(o),l=o*2;return Ct(o,t)},this.getRangeEnd=o=>{let l=o*2;for(;!yt(l,n);)o=At(o,t),l=o*2;return Ct(o,t)+Nt(l,n)};let s=(o,l,u)=>{let c=l*2,f=yt(c,n);if(!o(u,f,l)&&!f){let g=Tt(l),y=At(l,t);s(o,g,u+1),s(o,y,u+1)}};this.traverseBuffer=o=>{if(i)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");i=!0;try{s(o,0,0)}finally{i=!1}},this.traverse=o=>{this.traverseBuffer((l,u,c)=>{if(u){let f=c*2,h=t[c+6],g=n[f+14];return o(l,u,new Float32Array(e,c*4,6),h,g)}else{let f=Pi(c,t);return o(l,u,new Float32Array(e,c*4,6),f)}})}}};var ih=new qt,Di=new Float32Array(6),Js=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(t){t={...Vs,...t},"maxLeafSize"in t&&(console.warn('BVH: "maxLeafSize" option has been deprecated. Use "targetLeafSize", instead.'),t={...t,targetLeafSize:t.maxLeafSize}),th(this,t)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(t,n,i,s){let o=1/0,l=1/0,u=1/0,c=-1/0,f=-1/0,h=-1/0;for(let g=t,y=t+n;g<y;g++){this.writePrimitiveBounds(g,Di,0);let[_,S,w,E,C,A]=Di;_<o&&(o=_),E>c&&(c=E),S<l&&(l=S),C>f&&(f=C),w<u&&(u=w),A>h&&(h=A)}return i[s+0]=o,i[s+1]=l,i[s+2]=u,i[s+3]=c,i[s+4]=f,i[s+5]=h,i}computePrimitiveBounds(t,n,i){let s=i.offset||0;for(let o=t,l=t+n;o<l;o++){this.writePrimitiveBounds(o,Di,0);let[u,c,f,h,g,y]=Di,_=(u+h)/2,S=(c+g)/2,w=(f+y)/2,E=(h-u)/2,C=(g-c)/2,A=(y-f)/2,x=(o-s)*6;i[x+0]=_,i[x+1]=E+(Math.abs(_)+E)*Ti,i[x+2]=S,i[x+3]=C+(Math.abs(S)+C)*Ti,i[x+4]=w,i[x+5]=A+(Math.abs(w)+A)*Ti}return i}shiftPrimitiveOffsets(t){let n=this._indirectBuffer;if(n)for(let i=0,s=n.length;i<s;i++)n[i]+=t;else{let i=this._roots;for(let s=0;s<i.length;s++){let o=i[s],l=new Uint32Array(o),u=new Uint16Array(o),c=o.byteLength/32;for(let f=0;f<c;f++){let h=8*f,g=2*h;yt(g,u)&&(l[h+6]+=t)}}}}traverse(t,n=0){Zs.setBVH(this,n),Zs.traverse(t),Zs.reset()}refit(){let t=this._roots;for(let n=0,i=t.length;n<i;n++){let s=t[n],o=new Uint32Array(s),l=new Uint16Array(s),u=new Float32Array(s),c=s.byteLength/32;for(let f=c-1;f>=0;f--){let h=f*8,g=h*2;if(yt(g,l)){let _=Ct(h,o),S=Nt(g,l);this.writePrimitiveRangeBounds(_,S,Di,0),u.set(Di,h)}else{let _=Tt(h),S=At(h,o);for(let w=0;w<3;w++){let E=u[_+w],C=u[_+w+3],A=u[S+w],x=u[S+w+3];u[h+w]=E<A?E:A,u[h+w+3]=C>x?C:x}}}}}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(i=>{Ft(0,new Float32Array(i),ih),t.union(ih)}),t}shapecast(t){let{boundsTraverseOrder:n,intersectsBounds:i,intersectsRange:s,intersectsPrimitive:o,scratchPrimitive:l,iterate:u}=t;if(s&&o){let g=s;s=(y,_,S,w,E)=>g(y,_,S,w,E)?!0:u(y,_,this,o,S,w,l)}else s||(o?s=(g,y,_,S)=>u(g,y,this,o,_,S,l):s=(g,y,_)=>_);let c=!1,f=0,h=this._roots;for(let g=0,y=h.length;g<y;g++){let _=h[g];if(c=eh(this,g,i,s,n,f),c)break;f+=_.byteLength/32}return c}bvhcast(t,n,i){let{intersectsRanges:s}=i;return nh(this,t,n,s)}};function rh(){return typeof SharedArrayBuffer<"u"}function pl(e){return e.index?e.index.count:e.attributes.position.count}function An(e){return pl(e)/3}function yy(e,t=ArrayBuffer){return e>65535?new Uint32Array(new t(4*e)):new Uint16Array(new t(2*e))}function sh(e,t){if(!e.index){let n=e.attributes.position.count,i=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,s=yy(n,i);e.setIndex(new Pt(s,1));for(let o=0;o<n;o++)s[o]=o}}function xy(e,t,n){let i=pl(e)/n,s=t||e.drawRange,o=s.start/n,l=(s.start+s.count)/n,u=Math.max(0,o),c=Math.min(i,l)-u;return{offset:Math.floor(u),count:Math.floor(c)}}function _y(e,t){return e.groups.map(n=>({offset:n.start/t,count:n.count/t}))}function ml(e,t,n){let i=xy(e,t,n),s=_y(e,n);if(!s.length)return[i];let o=[],l=i.offset,u=i.offset+i.count,c=pl(e)/n,f=[];for(let y of s){let{offset:_,count:S}=y,w=_,E=isFinite(S)?S:c-_,C=_+E;w<u&&C>l&&(f.push({pos:Math.max(l,w),isStart:!0}),f.push({pos:Math.min(u,C),isStart:!1}))}f.sort((y,_)=>y.pos!==_.pos?y.pos-_.pos:y.type==="end"?-1:1);let h=0,g=null;for(let y of f){let _=y.pos;h!==0&&_!==g&&o.push({offset:g,count:_-g}),h+=y.isStart?1:-1,g=_}return o}function vy(e,t){let n=e[e.length-1],i=n.offset+n.count>2**16,s=e.reduce((f,h)=>f+h.count,0),o=i?4:2,l=t?new SharedArrayBuffer(s*o):new ArrayBuffer(s*o),u=i?new Uint32Array(l):new Uint16Array(l),c=0;for(let f=0;f<e.length;f++){let{offset:h,count:g}=e[f];for(let y=0;y<g;y++)u[c+y]=h+y;c+=g}return u}var $s=class extends Js{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(t){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(t){}constructor(t,n={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(n.useSharedArrayBuffer&&!rh())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=t,this.resolvePrimitiveIndex=n.indirect?i=>this._indirectBuffer[i]:i=>i,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,n={...Vs,...n},n[_r]||this.init(n)}init(t){let{geometry:n,primitiveStride:i}=this;if(t.indirect){let s=ml(n,t.range,i),o=vy(s,t.useSharedArrayBuffer);this._indirectBuffer=o}else sh(n,t);super.init(t),!n.boundingBox&&t.setBoundingBox&&(n.boundingBox=this.getBoundingBox(new qt))}getRootRanges(t){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:ml(this.geometry,t,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var Se=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,n){let i=1/0,s=-1/0;for(let o=0,l=t.length;o<l;o++){let c=t[o][n];i=c<i?c:i,s=c>s?c:s}this.min=i,this.max=s}setFromPoints(t,n){let i=1/0,s=-1/0;for(let o=0,l=n.length;o<l;o++){let u=n[o],c=t.dot(u);i=c<i?c:i,s=c>s?c:s}this.min=i,this.max=s}isSeparated(t){return this.min>t.max||t.min>this.max}};Se.prototype.setFromBox=(function(){let e=new B;return function(n,i){let s=i.min,o=i.max,l=1/0,u=-1/0;for(let c=0;c<=1;c++)for(let f=0;f<=1;f++)for(let h=0;h<=1;h++){e.x=s.x*c+o.x*(1-c),e.y=s.y*f+o.y*(1-f),e.z=s.z*h+o.z*(1-h);let g=n.dot(e);l=Math.min(g,l),u=Math.max(g,u)}this.min=l,this.max=u}})();var Sy=(function(){let e=new B,t=new B,n=new B;return function(s,o,l){let u=s.start,c=e,f=o.start,h=t;n.subVectors(u,f),e.subVectors(s.end,s.start),t.subVectors(o.end,o.start);let g=n.dot(h),y=h.dot(c),_=h.dot(h),S=n.dot(c),E=c.dot(c)*_-y*y,C,A;E!==0?C=(g*y-S*_)/E:C=0,A=(g+C*y)/_,l.x=C,l.y=A}})(),br=(function(){let e=new K,t=new B,n=new B;return function(s,o,l,u){Sy(s,o,e);let c=e.x,f=e.y;if(c>=0&&c<=1&&f>=0&&f<=1){s.at(c,l),o.at(f,u);return}else if(c>=0&&c<=1){f<0?o.at(0,u):o.at(1,u),s.closestPointToPoint(u,!0,l);return}else if(f>=0&&f<=1){c<0?s.at(0,l):s.at(1,l),o.closestPointToPoint(l,!0,u);return}else{let h;c<0?h=s.start:h=s.end;let g;f<0?g=o.start:g=o.end;let y=t,_=n;if(s.closestPointToPoint(g,!0,t),o.closestPointToPoint(h,!0,n),y.distanceToSquared(g)<=_.distanceToSquared(h)){l.copy(y),u.copy(g);return}else{l.copy(h),u.copy(_);return}}}})(),oh=(function(){let e=new B,t=new B,n=new Ce,i=new Lt;return function(o,l){let{radius:u,center:c}=o,{a:f,b:h,c:g}=l;if(i.start=f,i.end=h,i.closestPointToPoint(c,!0,e).distanceTo(c)<=u||(i.start=f,i.end=g,i.closestPointToPoint(c,!0,e).distanceTo(c)<=u)||(i.start=h,i.end=g,i.closestPointToPoint(c,!0,e).distanceTo(c)<=u))return!0;let w=l.getPlane(n);if(Math.abs(w.distanceToPoint(c))<=u){let C=w.projectPoint(c,t);if(l.containsPoint(C))return!0}return!1}})();var My=["x","y","z"],on=1e-15,ah=on*on;function Re(e){return Math.abs(e)<on}var Kt=class extends Ot{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new B),this.satBounds=new Array(4).fill().map(()=>new Se),this.points=[this.a,this.b,this.c],this.plane=new Ce,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Lt,this.needsUpdate=!0}intersectsSphere(t){return oh(t,this)}update(){let t=this.a,n=this.b,i=this.c,s=this.points,o=this.satAxes,l=this.satBounds,u=o[0],c=l[0];this.getNormal(u),c.setFromPoints(u,s);let f=o[1],h=l[1];f.subVectors(t,n),h.setFromPoints(f,s);let g=o[2],y=l[2];g.subVectors(n,i),y.setFromPoints(g,s);let _=o[3],S=l[3];_.subVectors(i,t),S.setFromPoints(_,s);let w=f.length(),E=g.length(),C=_.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,w<on?E<on||C<on?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(i)):E<on?C<on?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(t)):C<on&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(i),this.degenerateSegment.end.copy(n)),this.plane.setFromNormalAndCoplanarPoint(u,t),this.needsUpdate=!1}};Kt.prototype.closestPointToSegment=(function(){let e=new B,t=new B,n=new Lt;return function(s,o=null,l=null){let{start:u,end:c}=s,f=this.points,h,g=1/0;for(let y=0;y<3;y++){let _=(y+1)%3;n.start.copy(f[y]),n.end.copy(f[_]),br(n,s,e,t),h=e.distanceToSquared(t),h<g&&(g=h,o&&o.copy(e),l&&l.copy(t))}return this.closestPointToPoint(u,e),h=u.distanceToSquared(e),h<g&&(g=h,o&&o.copy(e),l&&l.copy(u)),this.closestPointToPoint(c,e),h=c.distanceToSquared(e),h<g&&(g=h,o&&o.copy(e),l&&l.copy(c)),Math.sqrt(g)}})();Kt.prototype.intersectsTriangle=(function(){let e=new Kt,t=new Se,n=new Se,i=new B,s=new B,o=new B,l=new B,u=new Lt,c=new Lt,f=new B,h=new K,g=new K;function y(x,m,b,p){let F=i;!x.isDegenerateIntoPoint&&!x.isDegenerateIntoSegment?F.copy(x.plane.normal):F.copy(m.plane.normal);let I=x.satBounds,T=x.satAxes;for(let L=1;L<4;L++){let D=I[L],z=T[L];if(t.setFromPoints(z,m.points),D.isSeparated(t)||(l.copy(F).cross(z),t.setFromPoints(l,x.points),n.setFromPoints(l,m.points),t.isSeparated(n)))return!1}let P=m.satBounds,N=m.satAxes;for(let L=1;L<4;L++){let D=P[L],z=N[L];if(t.setFromPoints(z,x.points),D.isSeparated(t)||(l.crossVectors(F,z),t.setFromPoints(l,x.points),n.setFromPoints(l,m.points),t.isSeparated(n)))return!1}return b&&(p||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),b.start.set(0,0,0),b.end.set(0,0,0)),!0}function _(x,m,b,p,F,I,T,P,N,L,D){let z=T/(T-P);L.x=p+(F-p)*z,D.start.subVectors(m,x).multiplyScalar(z).add(x),z=T/(T-N),L.y=p+(I-p)*z,D.end.subVectors(b,x).multiplyScalar(z).add(x)}function S(x,m,b,p,F,I,T,P,N,L,D){if(F>0)_(x.c,x.a,x.b,p,m,b,N,T,P,L,D);else if(I>0)_(x.b,x.a,x.c,b,m,p,P,T,N,L,D);else if(P*N>0||T!=0)_(x.a,x.b,x.c,m,b,p,T,P,N,L,D);else if(P!=0)_(x.b,x.a,x.c,b,m,p,P,T,N,L,D);else if(N!=0)_(x.c,x.a,x.b,p,m,b,N,T,P,L,D);else return!0;return!1}function w(x,m,b,p){let F=m.degenerateSegment,I=x.plane.distanceToPoint(F.start),T=x.plane.distanceToPoint(F.end);return Re(I)?Re(T)?y(x,m,b,p):(b&&(b.start.copy(F.start),b.end.copy(F.start)),x.containsPoint(F.start)):Re(T)?(b&&(b.start.copy(F.end),b.end.copy(F.end)),x.containsPoint(F.end)):x.plane.intersectLine(F,i)!=null?(b&&(b.start.copy(i),b.end.copy(i)),x.containsPoint(i)):!1}function E(x,m,b){let p=m.a;return Re(x.plane.distanceToPoint(p))&&x.containsPoint(p)?(b&&(b.start.copy(p),b.end.copy(p)),!0):!1}function C(x,m,b){let p=x.degenerateSegment,F=m.a;return p.closestPointToPoint(F,!0,i),F.distanceToSquared(i)<ah?(b&&(b.start.copy(F),b.end.copy(F)),!0):!1}function A(x,m,b,p){if(x.isDegenerateIntoSegment)if(m.isDegenerateIntoSegment){let F=x.degenerateSegment,I=m.degenerateSegment,T=s,P=o;F.delta(T),I.delta(P);let N=i.subVectors(I.start,F.start),L=T.x*P.y-T.y*P.x;if(Re(L))return!1;let D=(N.x*P.y-N.y*P.x)/L,z=-(T.x*N.y-T.y*N.x)/L;if(D<0||D>1||z<0||z>1)return!1;let H=F.start.z+T.z*D,X=I.start.z+P.z*z;return Re(H-X)?(b&&(b.start.copy(F.start).addScaledVector(T,D),b.end.copy(F.start).addScaledVector(T,D)),!0):!1}else return m.isDegenerateIntoPoint?C(x,m,b):w(m,x,b,p);else{if(x.isDegenerateIntoPoint)return m.isDegenerateIntoPoint?m.a.distanceToSquared(x.a)<ah?(b&&(b.start.copy(x.a),b.end.copy(x.a)),!0):!1:m.isDegenerateIntoSegment?C(m,x,b):E(m,x,b);if(m.isDegenerateIntoPoint)return E(x,m,b);if(m.isDegenerateIntoSegment)return w(x,m,b,p)}}return function(m,b=null,p=!1){this.needsUpdate&&this.update(),m.isExtendedTriangle?m.needsUpdate&&m.update():(e.copy(m),e.update(),m=e);let F=A(this,m,b,p);if(F!==void 0)return F;let I=this.plane,T=m.plane,P=T.distanceToPoint(this.a),N=T.distanceToPoint(this.b),L=T.distanceToPoint(this.c);Re(P)&&(P=0),Re(N)&&(N=0),Re(L)&&(L=0);let D=P*N,z=P*L;if(D>0&&z>0)return!1;let H=I.distanceToPoint(m.a),X=I.distanceToPoint(m.b),Y=I.distanceToPoint(m.c);Re(H)&&(H=0),Re(X)&&(X=0),Re(Y)&&(Y=0);let q=H*X,J=H*Y;if(q>0&&J>0)return!1;s.copy(I.normal),o.copy(T.normal);let lt=s.cross(o),j=0,tt=Math.abs(lt.x),rt=Math.abs(lt.y);rt>tt&&(tt=rt,j=1),Math.abs(lt.z)>tt&&(j=2);let et=My[j],wt=this.a[et],ht=this.b[et],ct=this.c[et],nt=m.a[et],ot=m.b[et],st=m.c[et];if(S(this,wt,ht,ct,D,z,P,N,L,h,u))return y(this,m,b,p);if(S(m,nt,ot,st,q,J,H,X,Y,g,c))return y(this,m,b,p);if(h.y<h.x){let $t=h.y;h.y=h.x,h.x=$t,f.copy(u.start),u.start.copy(u.end),u.end.copy(f)}if(g.y<g.x){let $t=g.y;g.y=g.x,g.x=$t,f.copy(c.start),c.start.copy(c.end),c.end.copy(f)}return h.y<g.x||g.y<h.x?!1:(b&&(g.x>h.x?b.start.copy(c.start):b.start.copy(u.start),g.y<h.y?b.end.copy(c.end):b.end.copy(u.end)),!0)}})();Kt.prototype.distanceToPoint=(function(){let e=new B;return function(n){return this.closestPointToPoint(n,e),n.distanceTo(e)}})();Kt.prototype.distanceToTriangle=(function(){let e=new B,t=new B,n=["a","b","c"],i=new Lt,s=new Lt;return function(l,u=null,c=null){let f=u||c?i:null;if(this.intersectsTriangle(l,f,!0))return(u||c)&&(u&&f.getCenter(u),c&&f.getCenter(c)),0;let h=1/0;for(let g=0;g<3;g++){let y,_=n[g],S=l[_];this.closestPointToPoint(S,e),y=S.distanceToSquared(e),y<h&&(h=y,u&&u.copy(e),c&&c.copy(S));let w=this[_];l.closestPointToPoint(w,e),y=w.distanceToSquared(e),y<h&&(h=y,u&&u.copy(w),c&&c.copy(e))}for(let g=0;g<3;g++){let y=n[g],_=n[(g+1)%3];i.set(this[y],this[_]);for(let S=0;S<3;S++){let w=n[S],E=n[(S+1)%3];s.set(l[w],l[E]),br(i,s,e,t);let C=e.distanceToSquared(t);C<h&&(h=C,u&&u.copy(e),c&&c.copy(t))}}return Math.sqrt(h)}})();var jt=class{constructor(t,n,i){this.isOrientedBox=!0,this.min=new B,this.max=new B,this.matrix=new ft,this.invMatrix=new ft,this.points=new Array(8).fill().map(()=>new B),this.satAxes=new Array(3).fill().map(()=>new B),this.satBounds=new Array(3).fill().map(()=>new Se),this.alignedSatBounds=new Array(3).fill().map(()=>new Se),this.needsUpdate=!1,t&&this.min.copy(t),n&&this.max.copy(n),i&&this.matrix.copy(i)}set(t,n,i){this.min.copy(t),this.max.copy(n),this.matrix.copy(i),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};jt.prototype.update=(function(){return function(){let t=this.matrix,n=this.min,i=this.max,s=this.points;for(let f=0;f<=1;f++)for(let h=0;h<=1;h++)for(let g=0;g<=1;g++){let y=1*f|2*h|4*g,_=s[y];_.x=f?i.x:n.x,_.y=h?i.y:n.y,_.z=g?i.z:n.z,_.applyMatrix4(t)}let o=this.satBounds,l=this.satAxes,u=s[0];for(let f=0;f<3;f++){let h=l[f],g=o[f],y=1<<f,_=s[y];h.subVectors(u,_),g.setFromPoints(h,s)}let c=this.alignedSatBounds;c[0].setFromPointsField(s,"x"),c[1].setFromPointsField(s,"y"),c[2].setFromPointsField(s,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();jt.prototype.intersectsBox=(function(){let e=new Se;return function(n){this.needsUpdate&&this.update();let i=n.min,s=n.max,o=this.satBounds,l=this.satAxes,u=this.alignedSatBounds;if(e.min=i.x,e.max=s.x,u[0].isSeparated(e)||(e.min=i.y,e.max=s.y,u[1].isSeparated(e))||(e.min=i.z,e.max=s.z,u[2].isSeparated(e)))return!1;for(let c=0;c<3;c++){let f=l[c],h=o[c];if(e.setFromBox(f,n),h.isSeparated(e))return!1}return!0}})();jt.prototype.intersectsTriangle=(function(){let e=new Kt,t=new Array(3),n=new Se,i=new Se,s=new B;return function(l){this.needsUpdate&&this.update(),l.isExtendedTriangle?l.needsUpdate&&l.update():(e.copy(l),e.update(),l=e);let u=this.satBounds,c=this.satAxes;t[0]=l.a,t[1]=l.b,t[2]=l.c;for(let y=0;y<3;y++){let _=u[y],S=c[y];if(n.setFromPoints(S,t),_.isSeparated(n))return!1}let f=l.satBounds,h=l.satAxes,g=this.points;for(let y=0;y<3;y++){let _=f[y],S=h[y];if(n.setFromPoints(S,g),_.isSeparated(n))return!1}for(let y=0;y<3;y++){let _=c[y];for(let S=0;S<4;S++){let w=h[S];if(s.crossVectors(_,w),n.setFromPoints(s,t),i.setFromPoints(s,g),n.isSeparated(i))return!1}}return!0}})();jt.prototype.closestPointToPoint=(function(){return function(t,n){return this.needsUpdate&&this.update(),n.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),n}})();jt.prototype.distanceToPoint=(function(){let e=new B;return function(n){return this.closestPointToPoint(n,e),n.distanceTo(e)}})();jt.prototype.distanceToBox=(function(){let e=["x","y","z"],t=new Array(12).fill().map(()=>new Lt),n=new Array(12).fill().map(()=>new Lt),i=new B,s=new B;return function(l,u=0,c=null,f=null){if(this.needsUpdate&&this.update(),this.intersectsBox(l))return(c||f)&&(l.getCenter(s),this.closestPointToPoint(s,i),l.closestPointToPoint(i,s),c&&c.copy(i),f&&f.copy(s)),0;let h=u*u,g=l.min,y=l.max,_=this.points,S=1/0;for(let E=0;E<8;E++){let C=_[E];s.copy(C).clamp(g,y);let A=C.distanceToSquared(s);if(A<S&&(S=A,c&&c.copy(C),f&&f.copy(s),A<h))return Math.sqrt(A)}let w=0;for(let E=0;E<3;E++)for(let C=0;C<=1;C++)for(let A=0;A<=1;A++){let x=(E+1)%3,m=(E+2)%3,b=C<<x|A<<m,p=1<<E|C<<x|A<<m,F=_[b],I=_[p];t[w].set(F,I);let P=e[E],N=e[x],L=e[m],D=n[w],z=D.start,H=D.end;z[P]=g[P],z[N]=C?g[N]:y[N],z[L]=A?g[L]:y[N],H[P]=y[P],H[N]=C?g[N]:y[N],H[L]=A?g[L]:y[N],w++}for(let E=0;E<=1;E++)for(let C=0;C<=1;C++)for(let A=0;A<=1;A++){s.x=E?y.x:g.x,s.y=C?y.y:g.y,s.z=A?y.z:g.z,this.closestPointToPoint(s,i);let x=s.distanceToSquared(i);if(x<S&&(S=x,c&&c.copy(i),f&&f.copy(s),x<h))return Math.sqrt(x)}for(let E=0;E<12;E++){let C=t[E];for(let A=0;A<12;A++){let x=n[A];br(C,x,i,s);let m=i.distanceToSquared(s);if(m<S&&(S=m,c&&c.copy(i),f&&f.copy(s),m<h))return Math.sqrt(m)}}return Math.sqrt(S)}})();var gl=class extends wn{constructor(){super(()=>new Kt)}},fe=new gl;var wr=new B,yl=new B;function lh(e,t,n={},i=0,s=1/0){let o=i*i,l=s*s,u=1/0,c=null;if(e.shapecast({boundsTraverseOrder:h=>(wr.copy(t).clamp(h.min,h.max),wr.distanceToSquared(t)),intersectsBounds:(h,g,y)=>y<u&&y<l,intersectsTriangle:(h,g)=>{h.closestPointToPoint(t,wr);let y=t.distanceToSquared(wr);return y<u&&(yl.copy(wr),u=y,c=g),y<o}}),u===1/0)return null;let f=Math.sqrt(u);return n.point?n.point.copy(yl):n.point=yl.clone(),n.distance=f,n.faceIndex=c,n}var Ks=parseInt("186")>=169,by=parseInt("186")<=161,Gn=new B,Xn=new B,Wn=new B,js=new K,Qs=new K,to=new K,ch=new B,uh=new B,hh=new B,Er=new B;function wy(e,t,n,i,s,o,l,u){let c;if(o===Is?c=e.intersectTriangle(i,n,t,!0,s):c=e.intersectTriangle(t,n,i,o!==gr,s),c===null)return null;let f=e.origin.distanceTo(s);return f<l||f>u?null:{distance:f,point:s.clone()}}function fh(e,t,n,i,s,o,l,u,c,f,h){Gn.fromBufferAttribute(t,o),Xn.fromBufferAttribute(t,l),Wn.fromBufferAttribute(t,u);let g=wy(e,Gn,Xn,Wn,Er,c,f,h);if(g){if(i){js.fromBufferAttribute(i,o),Qs.fromBufferAttribute(i,l),to.fromBufferAttribute(i,u),g.uv=new K;let _=Ot.getInterpolation(Er,Gn,Xn,Wn,js,Qs,to,g.uv);Ks||(g.uv=_)}if(s){js.fromBufferAttribute(s,o),Qs.fromBufferAttribute(s,l),to.fromBufferAttribute(s,u),g.uv1=new K;let _=Ot.getInterpolation(Er,Gn,Xn,Wn,js,Qs,to,g.uv1);Ks||(g.uv1=_),by&&(g.uv2=g.uv1)}if(n){ch.fromBufferAttribute(n,o),uh.fromBufferAttribute(n,l),hh.fromBufferAttribute(n,u),g.normal=new B;let _=Ot.getInterpolation(Er,Gn,Xn,Wn,ch,uh,hh,g.normal);g.normal.dot(e.direction)>0&&g.normal.multiplyScalar(-1),Ks||(g.normal=_)}let y={a:o,b:l,c:u,normal:new B,materialIndex:0};if(Ot.getNormal(Gn,Xn,Wn,y.normal),g.face=y,g.faceIndex=o,Ks){let _=new B;Ot.getBarycoord(Er,Gn,Xn,Wn,_),g.barycoord=_}}return g}function dh(e){return e&&e.isMaterial?e.side:e}function Oi(e,t,n,i,s,o,l){let u=i*3,c=u+0,f=u+1,h=u+2,{index:g,groups:y}=e;e.index&&(c=g.getX(c),f=g.getX(f),h=g.getX(h));let{position:_,normal:S,uv:w,uv1:E}=e.attributes;if(Array.isArray(t)){let C=i*3;for(let A=0,x=y.length;A<x;A++){let{start:m,count:b,materialIndex:p}=y[A];if(C>=m&&C<m+b){let F=dh(t[p]),I=fh(n,_,S,w,E,c,f,h,F,o,l);if(I)if(I.faceIndex=i,I.face.materialIndex=p,s)s.push(I);else return I}}}else{let C=dh(t),A=fh(n,_,S,w,E,c,f,h,C,o,l);if(A)if(A.faceIndex=i,A.face.materialIndex=0,s)s.push(A);else return A}return null}function Bt(e,t,n,i){let s=e.a,o=e.b,l=e.c,u=t,c=t+1,f=t+2;n&&(u=n.getX(u),c=n.getX(c),f=n.getX(f)),s.x=i.getX(u),s.y=i.getY(u),s.z=i.getZ(u),o.x=i.getX(c),o.y=i.getY(c),o.z=i.getZ(c),l.x=i.getX(f),l.y=i.getY(f),l.z=i.getZ(f)}function ph(e,t,n,i,s,o,l,u){let{geometry:c,_indirectBuffer:f}=e;for(let h=i,g=i+s;h<g;h++)Oi(c,t,n,h,o,l,u)}function mh(e,t,n,i,s,o,l){let{geometry:u,_indirectBuffer:c}=e,f=1/0,h=null;for(let g=i,y=i+s;g<y;g++){let _;_=Oi(u,t,n,g,null,o,l),_&&_.distance<f&&(h=_,f=_.distance)}return h}function gh(e,t,n,i,s,o,l){let{geometry:u}=n,{index:c}=u,f=u.attributes.position;for(let h=e,g=t+e;h<g;h++){let y;if(y=h,Bt(l,y*3,c,f),l.needsUpdate=!0,i(l,y,s,o))return!0}return!1}function yh(e,t=null){t&&Array.isArray(t)&&(t=new Set(t));let n=e.geometry,i=n.index?n.index.array:null,s=n.attributes.position,o,l,u,c,f=0,h=e._roots;for(let y=0,_=h.length;y<_;y++)o=h[y],l=new Uint32Array(o),u=new Uint16Array(o),c=new Float32Array(o),g(0,f),f+=o.byteLength;function g(y,_,S=!1){let w=y*2;if(yt(w,u)){let E=Ct(y,l),C=Nt(w,u),A=1/0,x=1/0,m=1/0,b=-1/0,p=-1/0,F=-1/0;for(let I=3*E,T=3*(E+C);I<T;I++){let P=i[I],N=s.getX(P),L=s.getY(P),D=s.getZ(P);N<A&&(A=N),N>b&&(b=N),L<x&&(x=L),L>p&&(p=L),D<m&&(m=D),D>F&&(F=D)}return c[y+0]!==A||c[y+1]!==x||c[y+2]!==m||c[y+3]!==b||c[y+4]!==p||c[y+5]!==F?(c[y+0]=A,c[y+1]=x,c[y+2]=m,c[y+3]=b,c[y+4]=p,c[y+5]=F,!0):!1}else{let E=Tt(y),C=At(y,l),A=S,x=!1,m=!1;if(t){if(!A){let P=E/8+_/32,N=C/8+_/32;x=t.has(P),m=t.has(N),A=!x&&!m}}else x=!0,m=!0;let b=A||x,p=A||m,F=!1;b&&(F=g(E,_,A));let I=!1;p&&(I=g(C,_,A));let T=F||I;if(T)for(let P=0;P<3;P++){let N=E+P,L=C+P,D=c[N],z=c[N+3],H=c[L],X=c[L+3];c[y+P]=D<H?D:H,c[y+P+3]=z>X?z:X}return T}}}function Le(e,t,n,i,s){let o,l,u,c,f,h,g=1/n.direction.x,y=1/n.direction.y,_=1/n.direction.z,S=n.origin.x,w=n.origin.y,E=n.origin.z,C=t[e],A=t[e+3],x=t[e+1],m=t[e+3+1],b=t[e+2],p=t[e+3+2];return g>=0?(o=(C-S)*g,l=(A-S)*g):(o=(A-S)*g,l=(C-S)*g),y>=0?(u=(x-w)*y,c=(m-w)*y):(u=(m-w)*y,c=(x-w)*y),o>c||u>l||((u>o||isNaN(o))&&(o=u),(c<l||isNaN(l))&&(l=c),_>=0?(f=(b-E)*_,h=(p-E)*_):(f=(p-E)*_,h=(b-E)*_),o>h||f>l)?!1:((f>o||o!==o)&&(o=f),(h<l||l!==l)&&(l=h),o<=s&&l>=i)}function xh(e,t,n,i,s,o,l,u){let{geometry:c,_indirectBuffer:f}=e;for(let h=i,g=i+s;h<g;h++){let y=f?f[h]:h;Oi(c,t,n,y,o,l,u)}}function _h(e,t,n,i,s,o,l){let{geometry:u,_indirectBuffer:c}=e,f=1/0,h=null;for(let g=i,y=i+s;g<y;g++){let _;_=Oi(u,t,n,c?c[g]:g,null,o,l),_&&_.distance<f&&(h=_,f=_.distance)}return h}function vh(e,t,n,i,s,o,l){let{geometry:u}=n,{index:c}=u,f=u.attributes.position;for(let h=e,g=t+e;h<g;h++){let y;if(y=n.resolveTriangleIndex(h),Bt(l,y*3,c,f),l.needsUpdate=!0,i(l,y,s,o))return!0}return!1}function Sh(e,t,n,i,s,o,l){Mt.setBuffer(e._roots[t]),xl(0,e,n,i,s,o,l),Mt.clearBuffer()}function xl(e,t,n,i,s,o,l){let{float32Array:u,uint16Array:c,uint32Array:f}=Mt,h=e*2;if(yt(h,c)){let y=Ct(e,f),_=Nt(h,c);ph(t,n,i,y,_,s,o,l)}else{let y=Tt(e);Le(y,u,i,o,l)&&xl(y,t,n,i,s,o,l);let _=At(e,f);Le(_,u,i,o,l)&&xl(_,t,n,i,s,o,l)}}var Ey=["x","y","z"];function Mh(e,t,n,i,s,o){Mt.setBuffer(e._roots[t]);let l=_l(0,e,n,i,s,o);return Mt.clearBuffer(),l}function _l(e,t,n,i,s,o){let{float32Array:l,uint16Array:u,uint32Array:c}=Mt,f=e*2;if(yt(f,u)){let g=Ct(e,c),y=Nt(f,u);return mh(t,n,i,g,y,s,o)}else{let g=Pi(e,c),y=Ey[g],S=i.direction[y]>=0,w,E;S?(w=Tt(e),E=At(e,c)):(w=At(e,c),E=Tt(e));let A=Le(w,l,i,s,o)?_l(w,t,n,i,s,o):null;if(A){let b=A.point[y];if(S?b<=l[E+g]:b>=l[E+g+3])return A}let m=Le(E,l,i,s,o)?_l(E,t,n,i,s,o):null;return A&&m?A.distance<=m.distance?A:m:A||m||null}}var eo=new qt,Fi=new Kt,Bi=new Kt,Tr=new ft,bh=new jt,no=new jt;function wh(e,t,n,i){Mt.setBuffer(e._roots[t]);let s=vl(0,e,n,i);return Mt.clearBuffer(),s}function vl(e,t,n,i,s=null){let{float32Array:o,uint16Array:l,uint32Array:u}=Mt,c=e*2;if(s===null&&(n.boundingBox||n.computeBoundingBox(),bh.set(n.boundingBox.min,n.boundingBox.max,i),s=bh),yt(c,l)){let h=t.geometry,g=h.index,y=h.attributes.position,_=n.index,S=n.attributes.position,w=Ct(e,u),E=Nt(c,l);if(Tr.copy(i).invert(),n.boundsTree)return Ft(e,o,no),no.matrix.copy(Tr),no.needsUpdate=!0,n.boundsTree.shapecast({intersectsBounds:A=>no.intersectsBox(A),intersectsTriangle:A=>{A.a.applyMatrix4(i),A.b.applyMatrix4(i),A.c.applyMatrix4(i),A.needsUpdate=!0;for(let x=w*3,m=(E+w)*3;x<m;x+=3)if(Bt(Bi,x,g,y),Bi.needsUpdate=!0,A.intersectsTriangle(Bi))return!0;return!1}});{let C=An(n);for(let A=w*3,x=(E+w)*3;A<x;A+=3){Bt(Fi,A,g,y),Fi.a.applyMatrix4(Tr),Fi.b.applyMatrix4(Tr),Fi.c.applyMatrix4(Tr),Fi.needsUpdate=!0;for(let m=0,b=C*3;m<b;m+=3)if(Bt(Bi,m,_,S),Bi.needsUpdate=!0,Fi.intersectsTriangle(Bi))return!0}}}else{let h=Tt(e),g=At(e,u);return Ft(h,o,eo),!!(s.intersectsBox(eo)&&vl(h,t,n,i,s)||(Ft(g,o,eo),s.intersectsBox(eo)&&vl(g,t,n,i,s)))}}var io=new ft,Sl=new jt,Ar=new jt,Ty=new B,Ay=new B,Py=new B,Cy=new B;function Eh(e,t,n,i={},s={},o=0,l=1/0){t.boundingBox||t.computeBoundingBox(),Sl.set(t.boundingBox.min,t.boundingBox.max,n),Sl.needsUpdate=!0;let u=e.geometry,c=u.attributes.position,f=u.index,h=t.attributes.position,g=t.index,y=fe.getPrimitive(),_=fe.getPrimitive(),S=Ty,w=Ay,E=null,C=null;s&&(E=Py,C=Cy);let A=1/0,x=null,m=null;return io.copy(n).invert(),Ar.matrix.copy(io),e.shapecast({boundsTraverseOrder:b=>Sl.distanceToBox(b),intersectsBounds:(b,p,F)=>F<A&&F<l?(p&&(Ar.min.copy(b.min),Ar.max.copy(b.max),Ar.needsUpdate=!0),!0):!1,intersectsRange:(b,p)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:I=>Ar.distanceToBox(I),intersectsBounds:(I,T,P)=>P<A&&P<l,intersectsRange:(I,T)=>{for(let P=I,N=I+T;P<N;P++){Bt(_,3*P,g,h),_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let L=b,D=b+p;L<D;L++){Bt(y,3*L,f,c),y.needsUpdate=!0;let z=y.distanceToTriangle(_,S,E);if(z<A&&(w.copy(S),C&&C.copy(E),A=z,x=L,m=P),z<o)return!0}}}});{let F=An(t);for(let I=0,T=F;I<T;I++){Bt(_,3*I,g,h),_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let P=b,N=b+p;P<N;P++){Bt(y,3*P,f,c),y.needsUpdate=!0;let L=y.distanceToTriangle(_,S,E);if(L<A&&(w.copy(S),C&&C.copy(E),A=L,x=P,m=I),L<o)return!0}}}}}),fe.releasePrimitive(y),fe.releasePrimitive(_),A===1/0?null:(i.point?i.point.copy(w):i.point=w.clone(),i.distance=A,i.faceIndex=x,s&&(s.point?s.point.copy(C):s.point=C.clone(),s.point.applyMatrix4(io),w.applyMatrix4(io),s.distance=w.sub(s.point).length(),s.faceIndex=m),i)}function Th(e,t=null){t&&Array.isArray(t)&&(t=new Set(t));let n=e.geometry,i=n.index?n.index.array:null,s=n.attributes.position,o,l,u,c,f=0,h=e._roots;for(let y=0,_=h.length;y<_;y++)o=h[y],l=new Uint32Array(o),u=new Uint16Array(o),c=new Float32Array(o),g(0,f),f+=o.byteLength;function g(y,_,S=!1){let w=y*2;if(yt(w,u)){let E=Ct(y,l),C=Nt(w,u),A=1/0,x=1/0,m=1/0,b=-1/0,p=-1/0,F=-1/0;for(let I=E,T=E+C;I<T;I++){let P=3*e.resolveTriangleIndex(I);for(let N=0;N<3;N++){let L=P+N;L=i?i[L]:L;let D=s.getX(L),z=s.getY(L),H=s.getZ(L);D<A&&(A=D),D>b&&(b=D),z<x&&(x=z),z>p&&(p=z),H<m&&(m=H),H>F&&(F=H)}}return c[y+0]!==A||c[y+1]!==x||c[y+2]!==m||c[y+3]!==b||c[y+4]!==p||c[y+5]!==F?(c[y+0]=A,c[y+1]=x,c[y+2]=m,c[y+3]=b,c[y+4]=p,c[y+5]=F,!0):!1}else{let E=Tt(y),C=At(y,l),A=S,x=!1,m=!1;if(t){if(!A){let P=E/8+_/32,N=C/8+_/32;x=t.has(P),m=t.has(N),A=!x&&!m}}else x=!0,m=!0;let b=A||x,p=A||m,F=!1;b&&(F=g(E,_,A));let I=!1;p&&(I=g(C,_,A));let T=F||I;if(T)for(let P=0;P<3;P++){let N=E+P,L=C+P,D=c[N],z=c[N+3],H=c[L],X=c[L+3];c[y+P]=D<H?D:H,c[y+P+3]=z>X?z:X}return T}}}function Ah(e,t,n,i,s,o,l){Mt.setBuffer(e._roots[t]),Ml(0,e,n,i,s,o,l),Mt.clearBuffer()}function Ml(e,t,n,i,s,o,l){let{float32Array:u,uint16Array:c,uint32Array:f}=Mt,h=e*2;if(yt(h,c)){let y=Ct(e,f),_=Nt(h,c);xh(t,n,i,y,_,s,o,l)}else{let y=Tt(e);Le(y,u,i,o,l)&&Ml(y,t,n,i,s,o,l);let _=At(e,f);Le(_,u,i,o,l)&&Ml(_,t,n,i,s,o,l)}}var Iy=["x","y","z"];function Ph(e,t,n,i,s,o){Mt.setBuffer(e._roots[t]);let l=bl(0,e,n,i,s,o);return Mt.clearBuffer(),l}function bl(e,t,n,i,s,o){let{float32Array:l,uint16Array:u,uint32Array:c}=Mt,f=e*2;if(yt(f,u)){let g=Ct(e,c),y=Nt(f,u);return _h(t,n,i,g,y,s,o)}else{let g=Pi(e,c),y=Iy[g],S=i.direction[y]>=0,w,E;S?(w=Tt(e),E=At(e,c)):(w=At(e,c),E=Tt(e));let A=Le(w,l,i,s,o)?bl(w,t,n,i,s,o):null;if(A){let b=A.point[y];if(S?b<=l[E+g]:b>=l[E+g+3])return A}let m=Le(E,l,i,s,o)?bl(E,t,n,i,s,o):null;return A&&m?A.distance<=m.distance?A:m:A||m||null}}var ro=new qt,Ui=new Kt,ki=new Kt,Pr=new ft,Ch=new jt,so=new jt;function Ih(e,t,n,i){Mt.setBuffer(e._roots[t]);let s=wl(0,e,n,i);return Mt.clearBuffer(),s}function wl(e,t,n,i,s=null){let{float32Array:o,uint16Array:l,uint32Array:u}=Mt,c=e*2;if(s===null&&(n.boundingBox||n.computeBoundingBox(),Ch.set(n.boundingBox.min,n.boundingBox.max,i),s=Ch),yt(c,l)){let h=t.geometry,g=h.index,y=h.attributes.position,_=n.index,S=n.attributes.position,w=Ct(e,u),E=Nt(c,l);if(Pr.copy(i).invert(),n.boundsTree)return Ft(e,o,so),so.matrix.copy(Pr),so.needsUpdate=!0,n.boundsTree.shapecast({intersectsBounds:A=>so.intersectsBox(A),intersectsTriangle:A=>{A.a.applyMatrix4(i),A.b.applyMatrix4(i),A.c.applyMatrix4(i),A.needsUpdate=!0;for(let x=w,m=E+w;x<m;x++)if(Bt(ki,3*t.resolveTriangleIndex(x),g,y),ki.needsUpdate=!0,A.intersectsTriangle(ki))return!0;return!1}});{let C=An(n);for(let A=w,x=E+w;A<x;A++){let m=t.resolveTriangleIndex(A);Bt(Ui,3*m,g,y),Ui.a.applyMatrix4(Pr),Ui.b.applyMatrix4(Pr),Ui.c.applyMatrix4(Pr),Ui.needsUpdate=!0;for(let b=0,p=C*3;b<p;b+=3)if(Bt(ki,b,_,S),ki.needsUpdate=!0,Ui.intersectsTriangle(ki))return!0}}}else{let h=Tt(e),g=At(e,u);return Ft(h,o,ro),!!(s.intersectsBox(ro)&&wl(h,t,n,i,s)||(Ft(g,o,ro),s.intersectsBox(ro)&&wl(g,t,n,i,s)))}}var oo=new ft,El=new jt,Cr=new jt,Ry=new B,Ly=new B,Ny=new B,Dy=new B;function Rh(e,t,n,i={},s={},o=0,l=1/0){t.boundingBox||t.computeBoundingBox(),El.set(t.boundingBox.min,t.boundingBox.max,n),El.needsUpdate=!0;let u=e.geometry,c=u.attributes.position,f=u.index,h=t.attributes.position,g=t.index,y=fe.getPrimitive(),_=fe.getPrimitive(),S=Ry,w=Ly,E=null,C=null;s&&(E=Ny,C=Dy);let A=1/0,x=null,m=null;return oo.copy(n).invert(),Cr.matrix.copy(oo),e.shapecast({boundsTraverseOrder:b=>El.distanceToBox(b),intersectsBounds:(b,p,F)=>F<A&&F<l?(p&&(Cr.min.copy(b.min),Cr.max.copy(b.max),Cr.needsUpdate=!0),!0):!1,intersectsRange:(b,p)=>{if(t.boundsTree){let F=t.boundsTree;return F.shapecast({boundsTraverseOrder:I=>Cr.distanceToBox(I),intersectsBounds:(I,T,P)=>P<A&&P<l,intersectsRange:(I,T)=>{for(let P=I,N=I+T;P<N;P++){let L=F.resolveTriangleIndex(P);Bt(_,3*L,g,h),_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let D=b,z=b+p;D<z;D++){let H=e.resolveTriangleIndex(D);Bt(y,3*H,f,c),y.needsUpdate=!0;let X=y.distanceToTriangle(_,S,E);if(X<A&&(w.copy(S),C&&C.copy(E),A=X,x=D,m=P),X<o)return!0}}}})}else{let F=An(t);for(let I=0,T=F;I<T;I++){Bt(_,3*I,g,h),_.a.applyMatrix4(n),_.b.applyMatrix4(n),_.c.applyMatrix4(n),_.needsUpdate=!0;for(let P=b,N=b+p;P<N;P++){let L=e.resolveTriangleIndex(P);Bt(y,3*L,f,c),y.needsUpdate=!0;let D=y.distanceToTriangle(_,S,E);if(D<A&&(w.copy(S),C&&C.copy(E),A=D,x=P,m=I),D<o)return!0}}}}}),fe.releasePrimitive(y),fe.releasePrimitive(_),A===1/0?null:(i.point?i.point.copy(w):i.point=w.clone(),i.distance=A,i.faceIndex=x,s&&(s.point?s.point.copy(C):s.point=C.clone(),s.point.applyMatrix4(oo),w.applyMatrix4(oo),s.distance=w.sub(s.point).length(),s.faceIndex=m),i)}function Tl(e,t,n){return e===null?null:(e.point.applyMatrix4(t.matrixWorld),e.distance=e.point.distanceTo(n.ray.origin),e.object=t,e)}var ao=new jt,lo=new He,Lh=new B,Nh=new ft,Dh=new B,Al=["getX","getY","getZ"],co=class e extends $s{static serialize(t,n={}){n={cloneBuffers:!0,...n};let i=t.geometry,s=t._roots,o=t._indirectBuffer,l=i.getIndex(),u={version:1,roots:null,index:null,indirectBuffer:null};return n.cloneBuffers?(u.roots=s.map(c=>c.slice()),u.index=l?l.array.slice():null,u.indirectBuffer=o?o.slice():null):(u.roots=s,u.index=l?l.array:null,u.indirectBuffer=o),u}static deserialize(t,n,i={}){i={setIndex:!0,indirect:!!t.indirectBuffer,...i};let{index:s,roots:o,indirectBuffer:l}=t;t.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(o));let u=new e(n,{...i,[_r]:!0});if(u._roots=o,u._indirectBuffer=l||null,i.setIndex){let f=n.getIndex();if(f===null){let h=new Pt(t.index,1,!1);n.setIndex(h)}else f.array!==s&&(f.array.set(s),f.needsUpdate=!0)}return u;function c(f){for(let h=0;h<f.length;h++){let g=f[h],y=new Uint32Array(g),_=new Uint16Array(g);for(let S=0,w=g.byteLength/32;S<w;S++){let E=8*S,C=2*E;yt(C,_)||(y[E+6]=y[E+6]/8-S)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}constructor(t,n={}){n.maxLeafTris&&(console.warn('MeshBVH: "maxLeafTris" option has been deprecated. Use "targetLeafSize", instead.'),n={...n,targetLeafSize:n.maxLeafTris}),super(t,n)}shiftTriangleOffsets(t){return super.shiftPrimitiveOffsets(t)}writePrimitiveBounds(t,n,i){let s=this.geometry,o=this._indirectBuffer,l=s.attributes.position,u=s.index?s.index.array:null,f=(o?o[t]:t)*3,h=f+0,g=f+1,y=f+2;u&&(h=u[h],g=u[g],y=u[y]);for(let _=0;_<3;_++){let S=l[Al[_]](h),w=l[Al[_]](g),E=l[Al[_]](y),C=S;w<C&&(C=w),E<C&&(C=E);let A=S;w>A&&(A=w),E>A&&(A=E),n[i+_]=C,n[i+_+3]=A}return n}computePrimitiveBounds(t,n,i){let s=this.geometry,o=this._indirectBuffer,l=s.attributes.position,u=s.index?s.index.array:null,c=l.normalized;if(t<0||n+t-i.offset>i.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let f=l.array,h=l.offset||0,g=3;l.isInterleavedBufferAttribute&&(g=l.data.stride);let y=["getX","getY","getZ"],_=i.offset;for(let S=t,w=t+n;S<w;S++){let C=(o?o[S]:S)*3,A=(S-_)*6,x=C+0,m=C+1,b=C+2;u&&(x=u[x],m=u[m],b=u[b]),c||(x=x*g+h,m=m*g+h,b=b*g+h);for(let p=0;p<3;p++){let F,I,T;c?(F=l[y[p]](x),I=l[y[p]](m),T=l[y[p]](b)):(F=f[x+p],I=f[m+p],T=f[b+p]);let P=F;I<P&&(P=I),T<P&&(P=T);let N=F;I>N&&(N=I),T>N&&(N=T);let L=(N-P)/2,D=p*2;i[A+D+0]=P+L,i[A+D+1]=L+(Math.abs(P)+L)*Ti}}return i}raycastObject3D(t,n,i=[]){let{material:s}=t;if(s===void 0)return;Nh.copy(t.matrixWorld).invert(),lo.copy(n.ray).applyMatrix4(Nh),Dh.setFromMatrixScale(t.matrixWorld),Lh.copy(lo.direction).multiply(Dh);let o=Lh.length(),l=n.near/o,u=n.far/o;if(n.firstHitOnly===!0){let c=this.raycastFirst(lo,s,l,u);c=Tl(c,t,n),c&&i.push(c)}else{let c=this.raycast(lo,s,l,u);for(let f=0,h=c.length;f<h;f++){let g=Tl(c[f],t,n);g&&i.push(g)}}return i}refit(t=null){return(this.indirect?Th:yh)(this,t)}raycast(t,n=Mi,i=0,s=1/0){let o=this._roots,l=[],u=this.indirect?Ah:Sh;for(let c=0,f=o.length;c<f;c++)u(this,c,n,t,l,i,s);return l}raycastFirst(t,n=Mi,i=0,s=1/0){let o=this._roots,l=null,u=this.indirect?Ph:Mh;for(let c=0,f=o.length;c<f;c++){let h=u(this,c,n,t,i,s);h!=null&&(l==null||h.distance<l.distance)&&(l=h)}return l}intersectsGeometry(t,n){let i=!1,s=this._roots,o=this.indirect?Ih:wh;for(let l=0,u=s.length;l<u&&(i=o(this,l,t,n),!i);l++);return i}shapecast(t){let n=fe.getPrimitive(),i=super.shapecast({...t,intersectsPrimitive:t.intersectsTriangle,scratchPrimitive:n,iterate:this.indirect?vh:gh});return fe.releasePrimitive(n),i}bvhcast(t,n,i){let{intersectsRanges:s,intersectsTriangles:o}=i,l=fe.getPrimitive(),u=this.geometry.index,c=this.geometry.attributes.position,f=this.indirect?S=>{let w=this.resolveTriangleIndex(S);Bt(l,w*3,u,c)}:S=>{Bt(l,S*3,u,c)},h=fe.getPrimitive(),g=t.geometry.index,y=t.geometry.attributes.position,_=t.indirect?S=>{let w=t.resolveTriangleIndex(S);Bt(h,w*3,g,y)}:S=>{Bt(h,S*3,g,y)};if(o){if(!(t instanceof e))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let S=(w,E,C,A,x,m,b,p)=>{for(let F=C,I=C+A;F<I;F++){_(F),h.a.applyMatrix4(n),h.b.applyMatrix4(n),h.c.applyMatrix4(n),h.needsUpdate=!0;for(let T=w,P=w+E;T<P;T++)if(f(T),l.needsUpdate=!0,o(l,h,T,F,x,m,b,p))return!0}return!1};if(s){let w=s;s=function(E,C,A,x,m,b,p,F){return w(E,C,A,x,m,b,p,F)?!0:S(E,C,A,x,m,b,p,F)}}else s=S}return super.bvhcast(t,n,{intersectsRanges:s})}intersectsBox(t,n){return ao.set(t.min,t.max,n),ao.needsUpdate=!0,this.shapecast({intersectsBounds:i=>ao.intersectsBox(i),intersectsTriangle:i=>ao.intersectsTriangle(i)})}intersectsSphere(t){return this.shapecast({intersectsBounds:n=>t.intersectsBox(n),intersectsTriangle:n=>n.intersectsSphere(t)})}closestPointToGeometry(t,n,i={},s={},o=0,l=1/0){return(this.indirect?Rh:Eh)(this,t,n,i,s,o,l)}closestPointToPoint(t,n={},i=0,s=1/0){return lh(this,t,n,i,s)}};var Oh=Math.pow(10,-Math.log10(1e-6)),Oy=5e-7*Oh;function Be(e){return~~(e*Oh+Oy)}function Fh(e){return`${Be(e.x)},${Be(e.y)}`}function Pl(e){return`${Be(e.x)},${Be(e.y)},${Be(e.z)}`}function Bh(e){return`${Be(e.x)},${Be(e.y)},${Be(e.z)},${Be(e.w)}`}function Uh(e,t,n){n.direction.subVectors(t,e).normalize();let i=e.dot(n.direction);return n.origin.copy(e).addScaledVector(n.direction,-i),n}function uo(){return typeof SharedArrayBuffer<"u"}function kh(e){if(e.buffer instanceof SharedArrayBuffer)return e;let t=e.constructor,n=e.buffer,i=new SharedArrayBuffer(n.byteLength),s=new Uint8Array(n);return new Uint8Array(i).set(s,0),new t(i)}function Fy(e){return e.index?e.index.count:e.attributes.position.count}function zi(e){return Fy(e)/3}var By=1e-8,Uy=new B;function Vh(e){return~~(e/3)}function Hh(e){return e%3}function zh(e,t){return e.start-t.start}function Cl(e,t){return Uy.subVectors(t,e.origin).dot(e.direction)}function Gh(e,t,n,i=By){e.sort(zh),t.sort(zh);for(let u=0;u<e.length;u++){let c=e[u];for(let f=0;f<t.length;f++){let h=t[f];if(!(h.start>c.end)){if(c.end<h.start||h.end<c.start)continue;if(c.start<=h.start&&c.end>=h.end)o(h.end,c.end)||e.splice(u+1,0,{start:h.end,end:c.end,index:c.index}),c.end=h.start,h.start=0,h.end=0;else if(c.start>=h.start&&c.end<=h.end)o(c.end,h.end)||t.splice(f+1,0,{start:c.end,end:h.end,index:h.index}),h.end=c.start,c.start=0,c.end=0;else if(c.start<=h.start&&c.end<=h.end){let g=c.end;c.end=h.start,h.start=g}else if(c.start>=h.start&&c.end>=h.end){let g=h.end;h.end=c.start,c.start=g}else throw new Error}if(n.has(c.index)||n.set(c.index,[]),n.has(h.index)||n.set(h.index,[]),n.get(c.index).push(h.index),n.get(h.index).push(c.index),l(h)&&(t.splice(f,1),f--),l(c)){e.splice(u,1),u--;break}}}s(e),s(t);function s(u){for(let c=0;c<u.length;c++)l(u[c])&&(u.splice(c,1),c--)}function o(u,c){return Math.abs(c-u)<i}function l(u){return Math.abs(u.end-u.start)<i}}var ho=class{constructor(){this._rays=[]}addRay(t){this._rays.push(t)}findClosestRay(t){let n=this._rays,i=t.clone();i.direction.multiplyScalar(-1);let s=1/0,o=null;for(let c=0,f=n.length;c<f;c++){let h=n[c];if(l(h,t)&&l(h,i))continue;let g=u(h,t),y=u(h,i),_=Math.min(g,y);_<s&&(s=_,o=h)}return o;function l(c,f){let h=c.origin.distanceTo(f.origin)>1e-5;return c.direction.angleTo(f.direction)>1e-4||h}function u(c,f){let h=c.origin.distanceTo(f.origin),g=c.direction.angleTo(f.direction);return h/1e-5+g/1e-4}}};var Il=new B,Rl=new B,fo=new He;function Xh(e,t,n){let i=e.attributes,s=e.index,o=i.position,l=new Map,u=new Map,c=Array.from(t),f=new ho;for(let h=0,g=c.length;h<g;h++){let y=c[h],_=Vh(y),S=Hh(y),w=3*_+S,E=3*_+(S+1)%3;s&&(w=s.getX(w),E=s.getX(E)),Il.fromBufferAttribute(o,w),Rl.fromBufferAttribute(o,E),Uh(Il,Rl,fo);let C,A=f.findClosestRay(fo);A===null&&(A=fo.clone(),f.addRay(A)),u.has(A)||u.set(A,{forward:[],reverse:[],ray:A}),C=u.get(A);let x=Cl(A,Il),m=Cl(A,Rl);x>m&&([x,m]=[m,x]),fo.direction.dot(A.direction)<0?C.reverse.push({start:x,end:m,index:y}):C.forward.push({start:x,end:m,index:y})}return u.forEach(({forward:h,reverse:g},y)=>{Gh(h,g,l,n),h.length===0&&g.length===0&&u.delete(y)}),{disjointConnectivityMap:l,fragmentMap:u}}var ky=new K,Ll=new B,zy=new _e,Nl=["","",""],po=class{constructor(){this.data=null,this.disjointConnections=null,this.unmatchedDisjointEdges=null,this.unmatchedEdges=-1,this.matchedEdges=-1,this.useDrawRange=!0,this.useAllAttributes=!1,this.matchDisjointEdges=!1,this.degenerateEpsilon=1e-8}getSiblingTriangleIndex(t,n){let i=this.data[t*3+n];return i===-1?-1:~~(i/3)}getSiblingEdgeIndex(t,n){let i=this.data[t*3+n];return i===-1?-1:i%3}getDisjointSiblingTriangleIndices(t,n){let i=t*3+n,s=this.disjointConnections.get(i);return s?s.map(o=>~~(o/3)):[]}getDisjointSiblingEdgeIndices(t,n){let i=t*3+n,s=this.disjointConnections.get(i);return s?s.map(o=>o%3):[]}isFullyConnected(){return this.unmatchedEdges===0}updateFrom(t){let{useAllAttributes:n,useDrawRange:i,matchDisjointEdges:s,degenerateEpsilon:o}=this,l=n?x:A,u=new Map,{attributes:c}=t,f=n?Object.keys(c):null,h=t.index,g=c.position,y=zi(t),_=y,S=0;i&&(S=t.drawRange.start,t.drawRange.count!==1/0&&(y=~~(t.drawRange.count/3)));let w=this.data;(!w||w.length<3*_)&&(w=new Int32Array(3*_)),w.fill(-1);let E=0,C=new Set;for(let m=S,b=y*3+S;m<b;m+=3){let p=m;for(let F=0;F<3;F++){let I=p+F;h&&(I=h.getX(I)),Nl[F]=l(I)}for(let F=0;F<3;F++){let I=(F+1)%3,T=Nl[F],P=Nl[I],N=`${P}_${T}`;if(u.has(N)){let L=p+F,D=u.get(N);w[L]=D,w[D]=L,u.delete(N),E+=2,C.delete(D)}else{let L=`${T}_${P}`,D=p+F;u.set(L,D),C.add(D)}}}if(s){let{fragmentMap:m,disjointConnectivityMap:b}=Xh(t,C,o);C.clear(),m.forEach(({forward:p,reverse:F})=>{p.forEach(({index:I})=>C.add(I)),F.forEach(({index:I})=>C.add(I))}),this.unmatchedDisjointEdges=m,this.disjointConnections=b,E=y*3-C.size}this.matchedEdges=E,this.unmatchedEdges=C.size,this.data=w;function A(m){return Ll.fromBufferAttribute(g,m),Pl(Ll)}function x(m){let b="";for(let p=0,F=f.length;p<F;p++){let I=c[f[p]],T;switch(I.itemSize){case 1:T=Be(I.getX(m));break;case 2:T=Fh(ky.fromBufferAttribute(I,m));break;case 3:T=Pl(Ll.fromBufferAttribute(I,m));break;case 4:T=Bh(zy.fromBufferAttribute(I,m));break}b!==""&&(b+="|"),b+=T}return b}}};var an=class extends ar{constructor(...t){super(...t),this.isBrush=!0,this._previousMatrix=new ft,this._previousMatrix.elements.fill(0),this._halfEdges=null,this._boundsTree=null,this._groupIndices=null,this._hash=null}markUpdated(){this._previousMatrix.copy(this.matrix)}isDirty(){let{matrix:t,_previousMatrix:n}=this,i=t.elements,s=n.elements;for(let o=0;o<16;o++)if(i[o]!==s[o])return!0;return!1}prepareGeometry(){let t=this.geometry,n=t.attributes,i=uo(),s=t.index,o=t.attributes.position,l=s?`${s.uuid}_${s.count}_${s.version}`:"-1_-1_-1",u=`${o.uuid}_${o.count}_${o.version}`,c=`${t.uuid}_${l}_${u}`;if(this._hash===c)return;if(this._hash=c,i)for(let y in n){let _=n[y];if(_.isInterleavedBufferAttribute)throw new Error("Brush: InterleavedBufferAttributes are not supported.");_.array=kh(_.array)}t.boundsTree=new co(t,{maxLeafSize:3,indirect:!0,useSharedArrayBuffer:i}),t.halfEdges||(t.halfEdges=new po),t.halfEdges.updateFrom(t);let f=zi(t);(!t.groupIndices||t.groupIndices.length!==f)&&(t.groupIndices=new Uint16Array(f));let h=t.groupIndices,g=t.groups;for(let y=0,_=g.length;y<_;y++){let{start:S,count:w}=g[y];for(let E=S/3,C=(S+w)/3;E<C;E++)h[E]=y}}disposeCacheData(){let{geometry:t}=this;t.halfEdges=null,t.boundsTree=null,t.groupIndices=null}};var Vy=Object.getOwnPropertyNames,Me=(e,t)=>function(){return t||(0,e[Vy(e)[0]])((t={exports:{}}).exports,t),t.exports},mo=Me({"node_modules/binary-search-bounds/search-bounds.js"(e,t){"use strict";function n(c,f,h,g,y){for(var _=y+1;g<=y;){var S=g+y>>>1,w=c[S],E=h!==void 0?h(w,f):w-f;E>=0?(_=S,y=S-1):g=S+1}return _}function i(c,f,h,g,y){for(var _=y+1;g<=y;){var S=g+y>>>1,w=c[S],E=h!==void 0?h(w,f):w-f;E>0?(_=S,y=S-1):g=S+1}return _}function s(c,f,h,g,y){for(var _=g-1;g<=y;){var S=g+y>>>1,w=c[S],E=h!==void 0?h(w,f):w-f;E<0?(_=S,g=S+1):y=S-1}return _}function o(c,f,h,g,y){for(var _=g-1;g<=y;){var S=g+y>>>1,w=c[S],E=h!==void 0?h(w,f):w-f;E<=0?(_=S,g=S+1):y=S-1}return _}function l(c,f,h,g,y){for(;g<=y;){var _=g+y>>>1,S=c[_],w=h!==void 0?h(S,f):S-f;if(w===0)return _;w<=0?g=_+1:y=_-1}return-1}function u(c,f,h,g,y,_){return typeof h=="function"?_(c,f,h,g===void 0?0:g|0,y===void 0?c.length-1:y|0):_(c,f,void 0,h===void 0?0:h|0,g===void 0?c.length-1:g|0)}t.exports={ge:function(c,f,h,g,y){return u(c,f,h,g,y,n)},gt:function(c,f,h,g,y){return u(c,f,h,g,y,i)},lt:function(c,f,h,g,y){return u(c,f,h,g,y,s)},le:function(c,f,h,g,y){return u(c,f,h,g,y,o)},eq:function(c,f,h,g,y){return u(c,f,h,g,y,l)}}}}),Dl=Me({"node_modules/two-product/two-product.js"(e,t){"use strict";t.exports=i;var n=+(Math.pow(2,27)+1);function i(s,o,l){var u=s*o,c=n*s,f=c-s,h=c-f,g=s-h,y=n*o,_=y-o,S=y-_,w=o-S,E=u-h*S,C=E-g*S,A=C-h*w,x=g*w-A;return l?(l[0]=x,l[1]=u,l):[x,u]}}}),Wh=Me({"node_modules/robust-sum/robust-sum.js"(e,t){"use strict";t.exports=i;function n(s,o){var l=s+o,u=l-s,c=l-u,f=o-u,h=s-c,g=h+f;return g?[g,l]:[l]}function i(s,o){var l=s.length|0,u=o.length|0;if(l===1&&u===1)return n(s[0],o[0]);var c=l+u,f=new Array(c),h=0,g=0,y=0,_=Math.abs,S=s[g],w=_(S),E=o[y],C=_(E),A,x;w<C?(x=S,g+=1,g<l&&(S=s[g],w=_(S))):(x=E,y+=1,y<u&&(E=o[y],C=_(E))),g<l&&w<C||y>=u?(A=S,g+=1,g<l&&(S=s[g],w=_(S))):(A=E,y+=1,y<u&&(E=o[y],C=_(E)));for(var m=A+x,b=m-A,p=x-b,F=p,I=m,T,P,N,L,D;g<l&&y<u;)w<C?(A=S,g+=1,g<l&&(S=s[g],w=_(S))):(A=E,y+=1,y<u&&(E=o[y],C=_(E))),x=F,m=A+x,b=m-A,p=x-b,p&&(f[h++]=p),T=I+m,P=T-I,N=T-P,L=m-P,D=I-N,F=D+L,I=T;for(;g<l;)A=S,x=F,m=A+x,b=m-A,p=x-b,p&&(f[h++]=p),T=I+m,P=T-I,N=T-P,L=m-P,D=I-N,F=D+L,I=T,g+=1,g<l&&(S=s[g]);for(;y<u;)A=E,x=F,m=A+x,b=m-A,p=x-b,p&&(f[h++]=p),T=I+m,P=T-I,N=T-P,L=m-P,D=I-N,F=D+L,I=T,y+=1,y<u&&(E=o[y]);return F&&(f[h++]=F),I&&(f[h++]=I),h||(f[h++]=0),f.length=h,f}}}),Hy=Me({"node_modules/two-sum/two-sum.js"(e,t){"use strict";t.exports=n;function n(i,s,o){var l=i+s,u=l-i,c=l-u,f=s-u,h=i-c;return o?(o[0]=h+f,o[1]=l,o):[h+f,l]}}}),Yh=Me({"node_modules/robust-scale/robust-scale.js"(e,t){"use strict";var n=Dl(),i=Hy();t.exports=s;function s(o,l){var u=o.length;if(u===1){var c=n(o[0],l);return c[0]?c:[c[1]]}var f=new Array(2*u),h=[.1,.1],g=[.1,.1],y=0;n(o[0],l,h),h[0]&&(f[y++]=h[0]);for(var _=1;_<u;++_){n(o[_],l,g);var S=h[1];i(S,g[0],h),h[0]&&(f[y++]=h[0]);var w=g[1],E=h[1],C=w+E,A=C-w,x=E-A;h[1]=C,x&&(f[y++]=x)}return h[1]&&(f[y++]=h[1]),y===0&&(f[y++]=0),f.length=y,f}}}),qh=Me({"node_modules/robust-subtract/robust-diff.js"(e,t){"use strict";t.exports=i;function n(s,o){var l=s+o,u=l-s,c=l-u,f=o-u,h=s-c,g=h+f;return g?[g,l]:[l]}function i(s,o){var l=s.length|0,u=o.length|0;if(l===1&&u===1)return n(s[0],-o[0]);var c=l+u,f=new Array(c),h=0,g=0,y=0,_=Math.abs,S=s[g],w=_(S),E=-o[y],C=_(E),A,x;w<C?(x=S,g+=1,g<l&&(S=s[g],w=_(S))):(x=E,y+=1,y<u&&(E=-o[y],C=_(E))),g<l&&w<C||y>=u?(A=S,g+=1,g<l&&(S=s[g],w=_(S))):(A=E,y+=1,y<u&&(E=-o[y],C=_(E)));for(var m=A+x,b=m-A,p=x-b,F=p,I=m,T,P,N,L,D;g<l&&y<u;)w<C?(A=S,g+=1,g<l&&(S=s[g],w=_(S))):(A=E,y+=1,y<u&&(E=-o[y],C=_(E))),x=F,m=A+x,b=m-A,p=x-b,p&&(f[h++]=p),T=I+m,P=T-I,N=T-P,L=m-P,D=I-N,F=D+L,I=T;for(;g<l;)A=S,x=F,m=A+x,b=m-A,p=x-b,p&&(f[h++]=p),T=I+m,P=T-I,N=T-P,L=m-P,D=I-N,F=D+L,I=T,g+=1,g<l&&(S=s[g]);for(;y<u;)A=E,x=F,m=A+x,b=m-A,p=x-b,p&&(f[h++]=p),T=I+m,P=T-I,N=T-P,L=m-P,D=I-N,F=D+L,I=T,y+=1,y<u&&(E=-o[y]);return F&&(f[h++]=F),I&&(f[h++]=I),h||(f[h++]=0),f.length=h,f}}}),Gy=Me({"node_modules/robust-orientation/orientation.js"(e,t){"use strict";var n=Dl(),i=Wh(),s=Yh(),o=qh(),l=5,u=11102230246251565e-32,c=(3+16*u)*u,f=(7+56*u)*u;function h(m,b,p,F){return function(T,P,N){var L=m(m(b(P[1],N[0]),b(-N[1],P[0])),m(b(T[1],P[0]),b(-P[1],T[0]))),D=m(b(T[1],N[0]),b(-N[1],T[0])),z=F(L,D);return z[z.length-1]}}function g(m,b,p,F){return function(T,P,N,L){var D=m(m(p(m(b(N[1],L[0]),b(-L[1],N[0])),P[2]),m(p(m(b(P[1],L[0]),b(-L[1],P[0])),-N[2]),p(m(b(P[1],N[0]),b(-N[1],P[0])),L[2]))),m(p(m(b(P[1],L[0]),b(-L[1],P[0])),T[2]),m(p(m(b(T[1],L[0]),b(-L[1],T[0])),-P[2]),p(m(b(T[1],P[0]),b(-P[1],T[0])),L[2])))),z=m(m(p(m(b(N[1],L[0]),b(-L[1],N[0])),T[2]),m(p(m(b(T[1],L[0]),b(-L[1],T[0])),-N[2]),p(m(b(T[1],N[0]),b(-N[1],T[0])),L[2]))),m(p(m(b(P[1],N[0]),b(-N[1],P[0])),T[2]),m(p(m(b(T[1],N[0]),b(-N[1],T[0])),-P[2]),p(m(b(T[1],P[0]),b(-P[1],T[0])),N[2])))),H=F(D,z);return H[H.length-1]}}function y(m,b,p,F){return function(T,P,N,L,D){var z=m(m(m(p(m(p(m(b(L[1],D[0]),b(-D[1],L[0])),N[2]),m(p(m(b(N[1],D[0]),b(-D[1],N[0])),-L[2]),p(m(b(N[1],L[0]),b(-L[1],N[0])),D[2]))),P[3]),m(p(m(p(m(b(L[1],D[0]),b(-D[1],L[0])),P[2]),m(p(m(b(P[1],D[0]),b(-D[1],P[0])),-L[2]),p(m(b(P[1],L[0]),b(-L[1],P[0])),D[2]))),-N[3]),p(m(p(m(b(N[1],D[0]),b(-D[1],N[0])),P[2]),m(p(m(b(P[1],D[0]),b(-D[1],P[0])),-N[2]),p(m(b(P[1],N[0]),b(-N[1],P[0])),D[2]))),L[3]))),m(p(m(p(m(b(N[1],L[0]),b(-L[1],N[0])),P[2]),m(p(m(b(P[1],L[0]),b(-L[1],P[0])),-N[2]),p(m(b(P[1],N[0]),b(-N[1],P[0])),L[2]))),-D[3]),m(p(m(p(m(b(L[1],D[0]),b(-D[1],L[0])),P[2]),m(p(m(b(P[1],D[0]),b(-D[1],P[0])),-L[2]),p(m(b(P[1],L[0]),b(-L[1],P[0])),D[2]))),T[3]),p(m(p(m(b(L[1],D[0]),b(-D[1],L[0])),T[2]),m(p(m(b(T[1],D[0]),b(-D[1],T[0])),-L[2]),p(m(b(T[1],L[0]),b(-L[1],T[0])),D[2]))),-P[3])))),m(m(p(m(p(m(b(P[1],D[0]),b(-D[1],P[0])),T[2]),m(p(m(b(T[1],D[0]),b(-D[1],T[0])),-P[2]),p(m(b(T[1],P[0]),b(-P[1],T[0])),D[2]))),L[3]),m(p(m(p(m(b(P[1],L[0]),b(-L[1],P[0])),T[2]),m(p(m(b(T[1],L[0]),b(-L[1],T[0])),-P[2]),p(m(b(T[1],P[0]),b(-P[1],T[0])),L[2]))),-D[3]),p(m(p(m(b(N[1],L[0]),b(-L[1],N[0])),P[2]),m(p(m(b(P[1],L[0]),b(-L[1],P[0])),-N[2]),p(m(b(P[1],N[0]),b(-N[1],P[0])),L[2]))),T[3]))),m(p(m(p(m(b(N[1],L[0]),b(-L[1],N[0])),T[2]),m(p(m(b(T[1],L[0]),b(-L[1],T[0])),-N[2]),p(m(b(T[1],N[0]),b(-N[1],T[0])),L[2]))),-P[3]),m(p(m(p(m(b(P[1],L[0]),b(-L[1],P[0])),T[2]),m(p(m(b(T[1],L[0]),b(-L[1],T[0])),-P[2]),p(m(b(T[1],P[0]),b(-P[1],T[0])),L[2]))),N[3]),p(m(p(m(b(P[1],N[0]),b(-N[1],P[0])),T[2]),m(p(m(b(T[1],N[0]),b(-N[1],T[0])),-P[2]),p(m(b(T[1],P[0]),b(-P[1],T[0])),N[2]))),-L[3]))))),H=m(m(m(p(m(p(m(b(L[1],D[0]),b(-D[1],L[0])),N[2]),m(p(m(b(N[1],D[0]),b(-D[1],N[0])),-L[2]),p(m(b(N[1],L[0]),b(-L[1],N[0])),D[2]))),T[3]),p(m(p(m(b(L[1],D[0]),b(-D[1],L[0])),T[2]),m(p(m(b(T[1],D[0]),b(-D[1],T[0])),-L[2]),p(m(b(T[1],L[0]),b(-L[1],T[0])),D[2]))),-N[3])),m(p(m(p(m(b(N[1],D[0]),b(-D[1],N[0])),T[2]),m(p(m(b(T[1],D[0]),b(-D[1],T[0])),-N[2]),p(m(b(T[1],N[0]),b(-N[1],T[0])),D[2]))),L[3]),p(m(p(m(b(N[1],L[0]),b(-L[1],N[0])),T[2]),m(p(m(b(T[1],L[0]),b(-L[1],T[0])),-N[2]),p(m(b(T[1],N[0]),b(-N[1],T[0])),L[2]))),-D[3]))),m(m(p(m(p(m(b(N[1],D[0]),b(-D[1],N[0])),P[2]),m(p(m(b(P[1],D[0]),b(-D[1],P[0])),-N[2]),p(m(b(P[1],N[0]),b(-N[1],P[0])),D[2]))),T[3]),p(m(p(m(b(N[1],D[0]),b(-D[1],N[0])),T[2]),m(p(m(b(T[1],D[0]),b(-D[1],T[0])),-N[2]),p(m(b(T[1],N[0]),b(-N[1],T[0])),D[2]))),-P[3])),m(p(m(p(m(b(P[1],D[0]),b(-D[1],P[0])),T[2]),m(p(m(b(T[1],D[0]),b(-D[1],T[0])),-P[2]),p(m(b(T[1],P[0]),b(-P[1],T[0])),D[2]))),N[3]),p(m(p(m(b(P[1],N[0]),b(-N[1],P[0])),T[2]),m(p(m(b(T[1],N[0]),b(-N[1],T[0])),-P[2]),p(m(b(T[1],P[0]),b(-P[1],T[0])),N[2]))),-D[3])))),X=F(z,H);return X[X.length-1]}}function _(m){var b=m===3?h:m===4?g:y;return b(i,n,s,o)}var S=_(3),w=_(4),E=[function(){return 0},function(){return 0},function(b,p){return p[0]-b[0]},function(b,p,F){var I=(b[1]-F[1])*(p[0]-F[0]),T=(b[0]-F[0])*(p[1]-F[1]),P=I-T,N;if(I>0){if(T<=0)return P;N=I+T}else if(I<0){if(T>=0)return P;N=-(I+T)}else return P;var L=c*N;return P>=L||P<=-L?P:S(b,p,F)},function(b,p,F,I){var T=b[0]-I[0],P=p[0]-I[0],N=F[0]-I[0],L=b[1]-I[1],D=p[1]-I[1],z=F[1]-I[1],H=b[2]-I[2],X=p[2]-I[2],Y=F[2]-I[2],q=P*z,J=N*D,lt=N*L,j=T*z,tt=T*D,rt=P*L,Q=H*(q-J)+X*(lt-j)+Y*(tt-rt),et=(Math.abs(q)+Math.abs(J))*Math.abs(H)+(Math.abs(lt)+Math.abs(j))*Math.abs(X)+(Math.abs(tt)+Math.abs(rt))*Math.abs(Y),wt=f*et;return Q>wt||-Q>wt?Q:w(b,p,F,I)}];function C(m){var b=E[m.length];return b||(b=E[m.length]=_(m.length)),b.apply(void 0,m)}function A(m,b,p,F,I,T,P){return function(L,D,z,H,X){switch(arguments.length){case 0:case 1:return 0;case 2:return F(L,D);case 3:return I(L,D,z);case 4:return T(L,D,z,H);case 5:return P(L,D,z,H,X)}for(var Y=new Array(arguments.length),q=0;q<arguments.length;++q)Y[q]=arguments[q];return m(Y)}}function x(){for(;E.length<=l;)E.push(_(E.length));t.exports=A.apply(void 0,[C].concat(E));for(var m=0;m<=l;++m)t.exports[m]=E[m]}x()}}),Xy=Me({"node_modules/cdt2d/lib/monotone.js"(e,t){"use strict";var n=mo(),i=Gy()[3],s=0,o=1,l=2;t.exports=w;function u(E,C,A,x,m){this.a=E,this.b=C,this.idx=A,this.lowerIds=x,this.upperIds=m}function c(E,C,A,x){this.a=E,this.b=C,this.type=A,this.idx=x}function f(E,C){var A=E.a[0]-C.a[0]||E.a[1]-C.a[1]||E.type-C.type;return A||E.type!==s&&(A=i(E.a,E.b,C.b),A)?A:E.idx-C.idx}function h(E,C){return i(E.a,E.b,C)}function g(E,C,A,x,m){for(var b=n.lt(C,x,h),p=n.gt(C,x,h),F=b;F<p;++F){for(var I=C[F],T=I.lowerIds,N=T.length;N>1&&i(A[T[N-2]],A[T[N-1]],x)>0;)E.push([T[N-1],T[N-2],m]),N-=1;T.length=N,T.push(m);for(var P=I.upperIds,N=P.length;N>1&&i(A[P[N-2]],A[P[N-1]],x)<0;)E.push([P[N-2],P[N-1],m]),N-=1;P.length=N,P.push(m)}}function y(E,C){var A;return E.a[0]<C.a[0]?A=i(E.a,E.b,C.a):A=i(C.b,C.a,E.a),A||(C.b[0]<E.b[0]?A=i(E.a,E.b,C.b):A=i(C.b,C.a,E.b),A||E.idx-C.idx)}function _(E,C,A){var x=n.le(E,A,y),m=E[x],b=m.upperIds,p=b[b.length-1];m.upperIds=[p],E.splice(x+1,0,new u(A.a,A.b,A.idx,[p],b))}function S(E,C,A){var x=A.a;A.a=A.b,A.b=x;var m=n.eq(E,A,y),b=E[m],p=E[m-1];p.upperIds=b.upperIds,E.splice(m,1)}function w(E,C){for(var A=E.length,x=C.length,m=[],b=0;b<A;++b)m.push(new c(E[b],null,s,b));for(var b=0;b<x;++b){var p=C[b],F=E[p[0]],I=E[p[1]];F[0]<I[0]?m.push(new c(F,I,l,b),new c(I,F,o,b)):F[0]>I[0]&&m.push(new c(I,F,l,b),new c(F,I,o,b))}m.sort(f);for(var T=m[0].a[0]-(1+Math.abs(m[0].a[0]))*Math.pow(2,-52),P=[new u([T,1],[T,0],-1,[],[],[],[])],N=[],b=0,L=m.length;b<L;++b){var D=m[b],z=D.type;z===s?g(N,P,E,D.a,D.idx):z===l?_(P,E,D):S(P,E,D)}return N}}}),Wy=Me({"node_modules/cdt2d/lib/triangulation.js"(e,t){"use strict";var n=mo();t.exports=l;function i(u,c){this.stars=u,this.edges=c}var s=i.prototype;function o(u,c,f){for(var h=1,g=u.length;h<g;h+=2)if(u[h-1]===c&&u[h]===f){u[h-1]=u[g-2],u[h]=u[g-1],u.length=g-2;return}}s.isConstraint=(function(){var u=[0,0];function c(f,h){return f[0]-h[0]||f[1]-h[1]}return function(f,h){return u[0]=Math.min(f,h),u[1]=Math.max(f,h),n.eq(this.edges,u,c)>=0}})(),s.removeTriangle=function(u,c,f){var h=this.stars;o(h[u],c,f),o(h[c],f,u),o(h[f],u,c)},s.addTriangle=function(u,c,f){var h=this.stars;h[u].push(c,f),h[c].push(f,u),h[f].push(u,c)},s.opposite=function(u,c){for(var f=this.stars[c],h=1,g=f.length;h<g;h+=2)if(f[h]===u)return f[h-1];return-1},s.flip=function(u,c){var f=this.opposite(u,c),h=this.opposite(c,u);this.removeTriangle(u,c,f),this.removeTriangle(c,u,h),this.addTriangle(u,h,f),this.addTriangle(c,f,h)},s.edges=function(){for(var u=this.stars,c=[],f=0,h=u.length;f<h;++f)for(var g=u[f],y=0,_=g.length;y<_;y+=2)c.push([g[y],g[y+1]]);return c},s.cells=function(){for(var u=this.stars,c=[],f=0,h=u.length;f<h;++f)for(var g=u[f],y=0,_=g.length;y<_;y+=2){var S=g[y],w=g[y+1];f<Math.min(S,w)&&c.push([f,S,w])}return c};function l(u,c){for(var f=new Array(u),h=0;h<u;++h)f[h]=[];return new i(f,c)}}}),Yy=Me({"node_modules/robust-in-sphere/in-sphere.js"(e,t){"use strict";var n=Dl(),i=Wh(),s=qh(),o=Yh(),l=6;function u(x){var m=x===3?g:x===4?y:x===5?_:S;return m(i,s,n,o)}function c(){return 0}function f(){return 0}function h(){return 0}function g(x,m,b,p){function F(I,T,P){var N=b(I[0],I[0]),L=p(N,T[0]),D=p(N,P[0]),z=b(T[0],T[0]),H=p(z,I[0]),X=p(z,P[0]),Y=b(P[0],P[0]),q=p(Y,I[0]),J=p(Y,T[0]),lt=x(m(J,X),m(H,L)),j=m(q,D),tt=m(lt,j);return tt[tt.length-1]}return F}function y(x,m,b,p){function F(I,T,P,N){var L=x(b(I[0],I[0]),b(I[1],I[1])),D=p(L,T[0]),z=p(L,P[0]),H=p(L,N[0]),X=x(b(T[0],T[0]),b(T[1],T[1])),Y=p(X,I[0]),q=p(X,P[0]),J=p(X,N[0]),lt=x(b(P[0],P[0]),b(P[1],P[1])),j=p(lt,I[0]),tt=p(lt,T[0]),rt=p(lt,N[0]),Q=x(b(N[0],N[0]),b(N[1],N[1])),et=p(Q,I[0]),wt=p(Q,T[0]),ht=p(Q,P[0]),ct=x(x(p(m(ht,rt),T[1]),x(p(m(wt,J),-P[1]),p(m(tt,q),N[1]))),x(p(m(wt,J),I[1]),x(p(m(et,H),-T[1]),p(m(Y,D),N[1])))),nt=x(x(p(m(ht,rt),I[1]),x(p(m(et,H),-P[1]),p(m(j,z),N[1]))),x(p(m(tt,q),I[1]),x(p(m(j,z),-T[1]),p(m(Y,D),P[1])))),ot=m(ct,nt);return ot[ot.length-1]}return F}function _(x,m,b,p){function F(I,T,P,N,L){var D=x(b(I[0],I[0]),x(b(I[1],I[1]),b(I[2],I[2]))),z=p(D,T[0]),H=p(D,P[0]),X=p(D,N[0]),Y=p(D,L[0]),q=x(b(T[0],T[0]),x(b(T[1],T[1]),b(T[2],T[2]))),J=p(q,I[0]),lt=p(q,P[0]),j=p(q,N[0]),tt=p(q,L[0]),rt=x(b(P[0],P[0]),x(b(P[1],P[1]),b(P[2],P[2]))),Q=p(rt,I[0]),et=p(rt,T[0]),wt=p(rt,N[0]),ht=p(rt,L[0]),ct=x(b(N[0],N[0]),x(b(N[1],N[1]),b(N[2],N[2]))),nt=p(ct,I[0]),ot=p(ct,T[0]),st=p(ct,P[0]),$t=p(ct,L[0]),Et=x(b(L[0],L[0]),x(b(L[1],L[1]),b(L[2],L[2]))),xt=p(Et,I[0]),_t=p(Et,T[0]),vt=p(Et,P[0]),St=p(Et,N[0]),Ze=x(x(x(p(x(p(m(St,$t),P[1]),x(p(m(vt,ht),-N[1]),p(m(st,wt),L[1]))),T[2]),x(p(x(p(m(St,$t),T[1]),x(p(m(_t,tt),-N[1]),p(m(ot,j),L[1]))),-P[2]),p(x(p(m(vt,ht),T[1]),x(p(m(_t,tt),-P[1]),p(m(et,lt),L[1]))),N[2]))),x(p(x(p(m(st,wt),T[1]),x(p(m(ot,j),-P[1]),p(m(et,lt),N[1]))),-L[2]),x(p(x(p(m(St,$t),T[1]),x(p(m(_t,tt),-N[1]),p(m(ot,j),L[1]))),I[2]),p(x(p(m(St,$t),I[1]),x(p(m(xt,Y),-N[1]),p(m(nt,X),L[1]))),-T[2])))),x(x(p(x(p(m(_t,tt),I[1]),x(p(m(xt,Y),-T[1]),p(m(J,z),L[1]))),N[2]),x(p(x(p(m(ot,j),I[1]),x(p(m(nt,X),-T[1]),p(m(J,z),N[1]))),-L[2]),p(x(p(m(st,wt),T[1]),x(p(m(ot,j),-P[1]),p(m(et,lt),N[1]))),I[2]))),x(p(x(p(m(st,wt),I[1]),x(p(m(nt,X),-P[1]),p(m(Q,H),N[1]))),-T[2]),x(p(x(p(m(ot,j),I[1]),x(p(m(nt,X),-T[1]),p(m(J,z),N[1]))),P[2]),p(x(p(m(et,lt),I[1]),x(p(m(Q,H),-T[1]),p(m(J,z),P[1]))),-N[2]))))),Rt=x(x(x(p(x(p(m(St,$t),P[1]),x(p(m(vt,ht),-N[1]),p(m(st,wt),L[1]))),I[2]),p(x(p(m(St,$t),I[1]),x(p(m(xt,Y),-N[1]),p(m(nt,X),L[1]))),-P[2])),x(p(x(p(m(vt,ht),I[1]),x(p(m(xt,Y),-P[1]),p(m(Q,H),L[1]))),N[2]),p(x(p(m(st,wt),I[1]),x(p(m(nt,X),-P[1]),p(m(Q,H),N[1]))),-L[2]))),x(x(p(x(p(m(vt,ht),T[1]),x(p(m(_t,tt),-P[1]),p(m(et,lt),L[1]))),I[2]),p(x(p(m(vt,ht),I[1]),x(p(m(xt,Y),-P[1]),p(m(Q,H),L[1]))),-T[2])),x(p(x(p(m(_t,tt),I[1]),x(p(m(xt,Y),-T[1]),p(m(J,z),L[1]))),P[2]),p(x(p(m(et,lt),I[1]),x(p(m(Q,H),-T[1]),p(m(J,z),P[1]))),-L[2])))),It=m(Ze,Rt);return It[It.length-1]}return F}function S(x,m,b,p){function F(I,T,P,N,L,D){var z=x(x(b(I[0],I[0]),b(I[1],I[1])),x(b(I[2],I[2]),b(I[3],I[3]))),H=p(z,T[0]),X=p(z,P[0]),Y=p(z,N[0]),q=p(z,L[0]),J=p(z,D[0]),lt=x(x(b(T[0],T[0]),b(T[1],T[1])),x(b(T[2],T[2]),b(T[3],T[3]))),j=p(lt,I[0]),tt=p(lt,P[0]),rt=p(lt,N[0]),Q=p(lt,L[0]),et=p(lt,D[0]),wt=x(x(b(P[0],P[0]),b(P[1],P[1])),x(b(P[2],P[2]),b(P[3],P[3]))),ht=p(wt,I[0]),ct=p(wt,T[0]),nt=p(wt,N[0]),ot=p(wt,L[0]),st=p(wt,D[0]),$t=x(x(b(N[0],N[0]),b(N[1],N[1])),x(b(N[2],N[2]),b(N[3],N[3]))),Et=p($t,I[0]),xt=p($t,T[0]),_t=p($t,P[0]),vt=p($t,L[0]),St=p($t,D[0]),Ze=x(x(b(L[0],L[0]),b(L[1],L[1])),x(b(L[2],L[2]),b(L[3],L[3]))),Rt=p(Ze,I[0]),It=p(Ze,T[0]),Ut=p(Ze,P[0]),kt=p(Ze,N[0]),zt=p(Ze,D[0]),Rn=x(x(b(D[0],D[0]),b(D[1],D[1])),x(b(D[2],D[2]),b(D[3],D[3]))),Vt=p(Rn,I[0]),Ht=p(Rn,T[0]),Gt=p(Rn,P[0]),Xt=p(Rn,N[0]),Wt=p(Rn,L[0]),Do=x(x(x(p(x(x(p(x(p(m(Wt,zt),N[1]),x(p(m(Xt,St),-L[1]),p(m(kt,vt),D[1]))),P[2]),p(x(p(m(Wt,zt),P[1]),x(p(m(Gt,st),-L[1]),p(m(Ut,ot),D[1]))),-N[2])),x(p(x(p(m(Xt,St),P[1]),x(p(m(Gt,st),-N[1]),p(m(_t,nt),D[1]))),L[2]),p(x(p(m(kt,vt),P[1]),x(p(m(Ut,ot),-N[1]),p(m(_t,nt),L[1]))),-D[2]))),T[3]),x(p(x(x(p(x(p(m(Wt,zt),N[1]),x(p(m(Xt,St),-L[1]),p(m(kt,vt),D[1]))),T[2]),p(x(p(m(Wt,zt),T[1]),x(p(m(Ht,et),-L[1]),p(m(It,Q),D[1]))),-N[2])),x(p(x(p(m(Xt,St),T[1]),x(p(m(Ht,et),-N[1]),p(m(xt,rt),D[1]))),L[2]),p(x(p(m(kt,vt),T[1]),x(p(m(It,Q),-N[1]),p(m(xt,rt),L[1]))),-D[2]))),-P[3]),p(x(x(p(x(p(m(Wt,zt),P[1]),x(p(m(Gt,st),-L[1]),p(m(Ut,ot),D[1]))),T[2]),p(x(p(m(Wt,zt),T[1]),x(p(m(Ht,et),-L[1]),p(m(It,Q),D[1]))),-P[2])),x(p(x(p(m(Gt,st),T[1]),x(p(m(Ht,et),-P[1]),p(m(ct,tt),D[1]))),L[2]),p(x(p(m(Ut,ot),T[1]),x(p(m(It,Q),-P[1]),p(m(ct,tt),L[1]))),-D[2]))),N[3]))),x(x(p(x(x(p(x(p(m(Xt,St),P[1]),x(p(m(Gt,st),-N[1]),p(m(_t,nt),D[1]))),T[2]),p(x(p(m(Xt,St),T[1]),x(p(m(Ht,et),-N[1]),p(m(xt,rt),D[1]))),-P[2])),x(p(x(p(m(Gt,st),T[1]),x(p(m(Ht,et),-P[1]),p(m(ct,tt),D[1]))),N[2]),p(x(p(m(_t,nt),T[1]),x(p(m(xt,rt),-P[1]),p(m(ct,tt),N[1]))),-D[2]))),-L[3]),p(x(x(p(x(p(m(kt,vt),P[1]),x(p(m(Ut,ot),-N[1]),p(m(_t,nt),L[1]))),T[2]),p(x(p(m(kt,vt),T[1]),x(p(m(It,Q),-N[1]),p(m(xt,rt),L[1]))),-P[2])),x(p(x(p(m(Ut,ot),T[1]),x(p(m(It,Q),-P[1]),p(m(ct,tt),L[1]))),N[2]),p(x(p(m(_t,nt),T[1]),x(p(m(xt,rt),-P[1]),p(m(ct,tt),N[1]))),-L[2]))),D[3])),x(p(x(x(p(x(p(m(Wt,zt),N[1]),x(p(m(Xt,St),-L[1]),p(m(kt,vt),D[1]))),T[2]),p(x(p(m(Wt,zt),T[1]),x(p(m(Ht,et),-L[1]),p(m(It,Q),D[1]))),-N[2])),x(p(x(p(m(Xt,St),T[1]),x(p(m(Ht,et),-N[1]),p(m(xt,rt),D[1]))),L[2]),p(x(p(m(kt,vt),T[1]),x(p(m(It,Q),-N[1]),p(m(xt,rt),L[1]))),-D[2]))),I[3]),p(x(x(p(x(p(m(Wt,zt),N[1]),x(p(m(Xt,St),-L[1]),p(m(kt,vt),D[1]))),I[2]),p(x(p(m(Wt,zt),I[1]),x(p(m(Vt,J),-L[1]),p(m(Rt,q),D[1]))),-N[2])),x(p(x(p(m(Xt,St),I[1]),x(p(m(Vt,J),-N[1]),p(m(Et,Y),D[1]))),L[2]),p(x(p(m(kt,vt),I[1]),x(p(m(Rt,q),-N[1]),p(m(Et,Y),L[1]))),-D[2]))),-T[3])))),x(x(x(p(x(x(p(x(p(m(Wt,zt),T[1]),x(p(m(Ht,et),-L[1]),p(m(It,Q),D[1]))),I[2]),p(x(p(m(Wt,zt),I[1]),x(p(m(Vt,J),-L[1]),p(m(Rt,q),D[1]))),-T[2])),x(p(x(p(m(Ht,et),I[1]),x(p(m(Vt,J),-T[1]),p(m(j,H),D[1]))),L[2]),p(x(p(m(It,Q),I[1]),x(p(m(Rt,q),-T[1]),p(m(j,H),L[1]))),-D[2]))),N[3]),p(x(x(p(x(p(m(Xt,St),T[1]),x(p(m(Ht,et),-N[1]),p(m(xt,rt),D[1]))),I[2]),p(x(p(m(Xt,St),I[1]),x(p(m(Vt,J),-N[1]),p(m(Et,Y),D[1]))),-T[2])),x(p(x(p(m(Ht,et),I[1]),x(p(m(Vt,J),-T[1]),p(m(j,H),D[1]))),N[2]),p(x(p(m(xt,rt),I[1]),x(p(m(Et,Y),-T[1]),p(m(j,H),N[1]))),-D[2]))),-L[3])),x(p(x(x(p(x(p(m(kt,vt),T[1]),x(p(m(It,Q),-N[1]),p(m(xt,rt),L[1]))),I[2]),p(x(p(m(kt,vt),I[1]),x(p(m(Rt,q),-N[1]),p(m(Et,Y),L[1]))),-T[2])),x(p(x(p(m(It,Q),I[1]),x(p(m(Rt,q),-T[1]),p(m(j,H),L[1]))),N[2]),p(x(p(m(xt,rt),I[1]),x(p(m(Et,Y),-T[1]),p(m(j,H),N[1]))),-L[2]))),D[3]),p(x(x(p(x(p(m(Xt,St),P[1]),x(p(m(Gt,st),-N[1]),p(m(_t,nt),D[1]))),T[2]),p(x(p(m(Xt,St),T[1]),x(p(m(Ht,et),-N[1]),p(m(xt,rt),D[1]))),-P[2])),x(p(x(p(m(Gt,st),T[1]),x(p(m(Ht,et),-P[1]),p(m(ct,tt),D[1]))),N[2]),p(x(p(m(_t,nt),T[1]),x(p(m(xt,rt),-P[1]),p(m(ct,tt),N[1]))),-D[2]))),I[3]))),x(x(p(x(x(p(x(p(m(Xt,St),P[1]),x(p(m(Gt,st),-N[1]),p(m(_t,nt),D[1]))),I[2]),p(x(p(m(Xt,St),I[1]),x(p(m(Vt,J),-N[1]),p(m(Et,Y),D[1]))),-P[2])),x(p(x(p(m(Gt,st),I[1]),x(p(m(Vt,J),-P[1]),p(m(ht,X),D[1]))),N[2]),p(x(p(m(_t,nt),I[1]),x(p(m(Et,Y),-P[1]),p(m(ht,X),N[1]))),-D[2]))),-T[3]),p(x(x(p(x(p(m(Xt,St),T[1]),x(p(m(Ht,et),-N[1]),p(m(xt,rt),D[1]))),I[2]),p(x(p(m(Xt,St),I[1]),x(p(m(Vt,J),-N[1]),p(m(Et,Y),D[1]))),-T[2])),x(p(x(p(m(Ht,et),I[1]),x(p(m(Vt,J),-T[1]),p(m(j,H),D[1]))),N[2]),p(x(p(m(xt,rt),I[1]),x(p(m(Et,Y),-T[1]),p(m(j,H),N[1]))),-D[2]))),P[3])),x(p(x(x(p(x(p(m(Gt,st),T[1]),x(p(m(Ht,et),-P[1]),p(m(ct,tt),D[1]))),I[2]),p(x(p(m(Gt,st),I[1]),x(p(m(Vt,J),-P[1]),p(m(ht,X),D[1]))),-T[2])),x(p(x(p(m(Ht,et),I[1]),x(p(m(Vt,J),-T[1]),p(m(j,H),D[1]))),P[2]),p(x(p(m(ct,tt),I[1]),x(p(m(ht,X),-T[1]),p(m(j,H),P[1]))),-D[2]))),-N[3]),p(x(x(p(x(p(m(_t,nt),T[1]),x(p(m(xt,rt),-P[1]),p(m(ct,tt),N[1]))),I[2]),p(x(p(m(_t,nt),I[1]),x(p(m(Et,Y),-P[1]),p(m(ht,X),N[1]))),-T[2])),x(p(x(p(m(xt,rt),I[1]),x(p(m(Et,Y),-T[1]),p(m(j,H),N[1]))),P[2]),p(x(p(m(ct,tt),I[1]),x(p(m(ht,X),-T[1]),p(m(j,H),P[1]))),-N[2]))),D[3]))))),Oo=x(x(x(p(x(x(p(x(p(m(Wt,zt),N[1]),x(p(m(Xt,St),-L[1]),p(m(kt,vt),D[1]))),P[2]),p(x(p(m(Wt,zt),P[1]),x(p(m(Gt,st),-L[1]),p(m(Ut,ot),D[1]))),-N[2])),x(p(x(p(m(Xt,St),P[1]),x(p(m(Gt,st),-N[1]),p(m(_t,nt),D[1]))),L[2]),p(x(p(m(kt,vt),P[1]),x(p(m(Ut,ot),-N[1]),p(m(_t,nt),L[1]))),-D[2]))),I[3]),x(p(x(x(p(x(p(m(Wt,zt),N[1]),x(p(m(Xt,St),-L[1]),p(m(kt,vt),D[1]))),I[2]),p(x(p(m(Wt,zt),I[1]),x(p(m(Vt,J),-L[1]),p(m(Rt,q),D[1]))),-N[2])),x(p(x(p(m(Xt,St),I[1]),x(p(m(Vt,J),-N[1]),p(m(Et,Y),D[1]))),L[2]),p(x(p(m(kt,vt),I[1]),x(p(m(Rt,q),-N[1]),p(m(Et,Y),L[1]))),-D[2]))),-P[3]),p(x(x(p(x(p(m(Wt,zt),P[1]),x(p(m(Gt,st),-L[1]),p(m(Ut,ot),D[1]))),I[2]),p(x(p(m(Wt,zt),I[1]),x(p(m(Vt,J),-L[1]),p(m(Rt,q),D[1]))),-P[2])),x(p(x(p(m(Gt,st),I[1]),x(p(m(Vt,J),-P[1]),p(m(ht,X),D[1]))),L[2]),p(x(p(m(Ut,ot),I[1]),x(p(m(Rt,q),-P[1]),p(m(ht,X),L[1]))),-D[2]))),N[3]))),x(x(p(x(x(p(x(p(m(Xt,St),P[1]),x(p(m(Gt,st),-N[1]),p(m(_t,nt),D[1]))),I[2]),p(x(p(m(Xt,St),I[1]),x(p(m(Vt,J),-N[1]),p(m(Et,Y),D[1]))),-P[2])),x(p(x(p(m(Gt,st),I[1]),x(p(m(Vt,J),-P[1]),p(m(ht,X),D[1]))),N[2]),p(x(p(m(_t,nt),I[1]),x(p(m(Et,Y),-P[1]),p(m(ht,X),N[1]))),-D[2]))),-L[3]),p(x(x(p(x(p(m(kt,vt),P[1]),x(p(m(Ut,ot),-N[1]),p(m(_t,nt),L[1]))),I[2]),p(x(p(m(kt,vt),I[1]),x(p(m(Rt,q),-N[1]),p(m(Et,Y),L[1]))),-P[2])),x(p(x(p(m(Ut,ot),I[1]),x(p(m(Rt,q),-P[1]),p(m(ht,X),L[1]))),N[2]),p(x(p(m(_t,nt),I[1]),x(p(m(Et,Y),-P[1]),p(m(ht,X),N[1]))),-L[2]))),D[3])),x(p(x(x(p(x(p(m(Wt,zt),P[1]),x(p(m(Gt,st),-L[1]),p(m(Ut,ot),D[1]))),T[2]),p(x(p(m(Wt,zt),T[1]),x(p(m(Ht,et),-L[1]),p(m(It,Q),D[1]))),-P[2])),x(p(x(p(m(Gt,st),T[1]),x(p(m(Ht,et),-P[1]),p(m(ct,tt),D[1]))),L[2]),p(x(p(m(Ut,ot),T[1]),x(p(m(It,Q),-P[1]),p(m(ct,tt),L[1]))),-D[2]))),I[3]),p(x(x(p(x(p(m(Wt,zt),P[1]),x(p(m(Gt,st),-L[1]),p(m(Ut,ot),D[1]))),I[2]),p(x(p(m(Wt,zt),I[1]),x(p(m(Vt,J),-L[1]),p(m(Rt,q),D[1]))),-P[2])),x(p(x(p(m(Gt,st),I[1]),x(p(m(Vt,J),-P[1]),p(m(ht,X),D[1]))),L[2]),p(x(p(m(Ut,ot),I[1]),x(p(m(Rt,q),-P[1]),p(m(ht,X),L[1]))),-D[2]))),-T[3])))),x(x(x(p(x(x(p(x(p(m(Wt,zt),T[1]),x(p(m(Ht,et),-L[1]),p(m(It,Q),D[1]))),I[2]),p(x(p(m(Wt,zt),I[1]),x(p(m(Vt,J),-L[1]),p(m(Rt,q),D[1]))),-T[2])),x(p(x(p(m(Ht,et),I[1]),x(p(m(Vt,J),-T[1]),p(m(j,H),D[1]))),L[2]),p(x(p(m(It,Q),I[1]),x(p(m(Rt,q),-T[1]),p(m(j,H),L[1]))),-D[2]))),P[3]),p(x(x(p(x(p(m(Gt,st),T[1]),x(p(m(Ht,et),-P[1]),p(m(ct,tt),D[1]))),I[2]),p(x(p(m(Gt,st),I[1]),x(p(m(Vt,J),-P[1]),p(m(ht,X),D[1]))),-T[2])),x(p(x(p(m(Ht,et),I[1]),x(p(m(Vt,J),-T[1]),p(m(j,H),D[1]))),P[2]),p(x(p(m(ct,tt),I[1]),x(p(m(ht,X),-T[1]),p(m(j,H),P[1]))),-D[2]))),-L[3])),x(p(x(x(p(x(p(m(Ut,ot),T[1]),x(p(m(It,Q),-P[1]),p(m(ct,tt),L[1]))),I[2]),p(x(p(m(Ut,ot),I[1]),x(p(m(Rt,q),-P[1]),p(m(ht,X),L[1]))),-T[2])),x(p(x(p(m(It,Q),I[1]),x(p(m(Rt,q),-T[1]),p(m(j,H),L[1]))),P[2]),p(x(p(m(ct,tt),I[1]),x(p(m(ht,X),-T[1]),p(m(j,H),P[1]))),-L[2]))),D[3]),p(x(x(p(x(p(m(kt,vt),P[1]),x(p(m(Ut,ot),-N[1]),p(m(_t,nt),L[1]))),T[2]),p(x(p(m(kt,vt),T[1]),x(p(m(It,Q),-N[1]),p(m(xt,rt),L[1]))),-P[2])),x(p(x(p(m(Ut,ot),T[1]),x(p(m(It,Q),-P[1]),p(m(ct,tt),L[1]))),N[2]),p(x(p(m(_t,nt),T[1]),x(p(m(xt,rt),-P[1]),p(m(ct,tt),N[1]))),-L[2]))),I[3]))),x(x(p(x(x(p(x(p(m(kt,vt),P[1]),x(p(m(Ut,ot),-N[1]),p(m(_t,nt),L[1]))),I[2]),p(x(p(m(kt,vt),I[1]),x(p(m(Rt,q),-N[1]),p(m(Et,Y),L[1]))),-P[2])),x(p(x(p(m(Ut,ot),I[1]),x(p(m(Rt,q),-P[1]),p(m(ht,X),L[1]))),N[2]),p(x(p(m(_t,nt),I[1]),x(p(m(Et,Y),-P[1]),p(m(ht,X),N[1]))),-L[2]))),-T[3]),p(x(x(p(x(p(m(kt,vt),T[1]),x(p(m(It,Q),-N[1]),p(m(xt,rt),L[1]))),I[2]),p(x(p(m(kt,vt),I[1]),x(p(m(Rt,q),-N[1]),p(m(Et,Y),L[1]))),-T[2])),x(p(x(p(m(It,Q),I[1]),x(p(m(Rt,q),-T[1]),p(m(j,H),L[1]))),N[2]),p(x(p(m(xt,rt),I[1]),x(p(m(Et,Y),-T[1]),p(m(j,H),N[1]))),-L[2]))),P[3])),x(p(x(x(p(x(p(m(Ut,ot),T[1]),x(p(m(It,Q),-P[1]),p(m(ct,tt),L[1]))),I[2]),p(x(p(m(Ut,ot),I[1]),x(p(m(Rt,q),-P[1]),p(m(ht,X),L[1]))),-T[2])),x(p(x(p(m(It,Q),I[1]),x(p(m(Rt,q),-T[1]),p(m(j,H),L[1]))),P[2]),p(x(p(m(ct,tt),I[1]),x(p(m(ht,X),-T[1]),p(m(j,H),P[1]))),-L[2]))),-N[3]),p(x(x(p(x(p(m(_t,nt),T[1]),x(p(m(xt,rt),-P[1]),p(m(ct,tt),N[1]))),I[2]),p(x(p(m(_t,nt),I[1]),x(p(m(Et,Y),-P[1]),p(m(ht,X),N[1]))),-T[2])),x(p(x(p(m(xt,rt),I[1]),x(p(m(Et,Y),-T[1]),p(m(j,H),N[1]))),P[2]),p(x(p(m(ct,tt),I[1]),x(p(m(ht,X),-T[1]),p(m(j,H),P[1]))),-N[2]))),L[3]))))),Ur=m(Do,Oo);return Ur[Ur.length-1]}return F}var w=[c,f,h];function E(x){var m=w[x.length];return m||(m=w[x.length]=u(x.length)),m.apply(void 0,x)}function C(x,m,b,p,F,I,T,P){function N(L,D,z,H,X,Y){switch(arguments.length){case 0:case 1:return 0;case 2:return p(L,D);case 3:return F(L,D,z);case 4:return I(L,D,z,H);case 5:return T(L,D,z,H,X);case 6:return P(L,D,z,H,X,Y)}for(var q=new Array(arguments.length),J=0;J<arguments.length;++J)q[J]=arguments[J];return x(q)}return N}function A(){for(;w.length<=l;)w.push(u(w.length));t.exports=C.apply(void 0,[E].concat(w));for(var x=0;x<=l;++x)t.exports[x]=w[x]}A()}}),qy=Me({"node_modules/cdt2d/lib/delaunay.js"(e,t){"use strict";var n=Yy()[4],i=mo();t.exports=o;function s(l,u,c,f,h,g){var y=u.opposite(f,h);if(!(y<0)){if(h<f){var _=f;f=h,h=_,_=g,g=y,y=_}u.isConstraint(f,h)||n(l[f],l[h],l[g],l[y])<0&&c.push(f,h)}}function o(l,u){for(var c=[],f=l.length,h=u.stars,g=0;g<f;++g)for(var y=h[g],_=1;_<y.length;_+=2){var S=y[_];if(!(S<g)&&!u.isConstraint(g,S)){for(var w=y[_-1],E=-1,C=1;C<y.length;C+=2)if(y[C-1]===S){E=y[C];break}E<0||n(l[g],l[S],l[w],l[E])<0&&c.push(g,S)}}for(;c.length>0;){for(var S=c.pop(),g=c.pop(),w=-1,E=-1,y=h[g],A=1;A<y.length;A+=2){var x=y[A-1],m=y[A];x===S?E=m:m===S&&(w=x)}w<0||E<0||n(l[g],l[S],l[w],l[E])>=0||(u.flip(g,S),s(l,u,c,w,g,E),s(l,u,c,g,E,w),s(l,u,c,E,S,w),s(l,u,c,S,w,E))}}}}),Zy=Me({"node_modules/cdt2d/lib/filter.js"(e,t){"use strict";var n=mo();t.exports=c;function i(f,h,g,y,_,S,w){this.cells=f,this.neighbor=h,this.flags=y,this.constraint=g,this.active=_,this.next=S,this.boundary=w}var s=i.prototype;function o(f,h){return f[0]-h[0]||f[1]-h[1]||f[2]-h[2]}s.locate=(function(){var f=[0,0,0];return function(h,g,y){var _=h,S=g,w=y;return g<y?g<h&&(_=g,S=y,w=h):y<h&&(_=y,S=h,w=g),_<0?-1:(f[0]=_,f[1]=S,f[2]=w,n.eq(this.cells,f,o))}})();function l(f,h){for(var g=f.cells(),y=g.length,_=0;_<y;++_){var S=g[_],w=S[0],E=S[1],C=S[2];E<C?E<w&&(S[0]=E,S[1]=C,S[2]=w):C<w&&(S[0]=C,S[1]=w,S[2]=E)}g.sort(o);for(var A=new Array(y),_=0;_<A.length;++_)A[_]=0;var x=[],m=[],b=new Array(3*y),p=new Array(3*y),F=null;h&&(F=[]);for(var I=new i(g,b,p,A,x,m,F),_=0;_<y;++_)for(var S=g[_],T=0;T<3;++T){var w=S[T],E=S[(T+1)%3],P=b[3*_+T]=I.locate(E,w,f.opposite(E,w)),N=p[3*_+T]=f.isConstraint(w,E);P<0&&(N?m.push(_):(x.push(_),A[_]=1),h&&F.push([E,w,-1]))}return I}function u(f,h,g){for(var y=0,_=0;_<f.length;++_)h[_]===g&&(f[y++]=f[_]);return f.length=y,f}function c(f,h,g){var y=l(f,g);if(h===0)return g?y.cells.concat(y.boundary):y.cells;for(var _=1,S=y.active,w=y.next,E=y.flags,C=y.cells,A=y.constraint,x=y.neighbor;S.length>0||w.length>0;){for(;S.length>0;){var m=S.pop();if(E[m]!==-_){E[m]=_;for(var b=C[m],p=0;p<3;++p){var F=x[3*m+p];F>=0&&E[F]===0&&(A[3*m+p]?w.push(F):(S.push(F),E[F]=_))}}}var I=w;w=S,S=I,w.length=0,_=-_}var T=u(C,E,h);return g?T.concat(y.boundary):T}}}),Jy=Me({"node_modules/cdt2d/cdt2d.js"(e,t){var n=Xy(),i=Wy(),s=qy(),o=Zy();t.exports=h;function l(g){return[Math.min(g[0],g[1]),Math.max(g[0],g[1])]}function u(g,y){return g[0]-y[0]||g[1]-y[1]}function c(g){return g.map(l).sort(u)}function f(g,y,_){return y in g?g[y]:_}function h(g,y,_){Array.isArray(y)?(_=_||{},y=y||[]):(_=y||{},y=[]);var S=!!f(_,"delaunay",!0),w=!!f(_,"interior",!0),E=!!f(_,"exterior",!0),C=!!f(_,"infinity",!1);if(!w&&!E||g.length===0)return[];var A=n(g,y);if(S||w!==E||C){for(var x=i(g.length,c(y)),m=0;m<A.length;++m){var b=A[m];x.addTriangle(b[0],b[1],b[2])}return S&&s(g,x),E?w?C?o(x,0,C):x.cells():o(x,1,C):o(x,-1)}else return A}}}),Zh=Jy();var be=class{constructor(t){this.createFn=t,this._pool=[],this._index=0}getInstance(){return this._index>=this._pool.length&&this._pool.push(this.createFn()),this._pool[this._index++]}clear(){this._index=0}reset(){this._pool.length=0,this._index=0}};var Jh=1e-16,$y=1e-16,Yn=new B,$h=new B,Kh=new be(()=>({param:0,index:0})),Ky=new be(()=>new B);function jy(e,t,n,i){Kh.clear(),t.length=0,n.length=0;for(let f=0,h=e.length;f<h;f++){let g=e[f];c(g.start),c(g.end)}for(let f=0,h=e.length;f<h;f++){let g=e[f];for(let y=f+1;y<h;y++){let _=e[y];g.distanceSqToLine3(_,Yn,$h)<Jh*i&&c($h)}}let s=[];for(let f=0,h=e.length;f<h;f++){s.length=0;let g=e[f];for(let y=0,_=t.length;y<_;y++){let S=t[y],w=g.closestPointToPointParameter(S,!0);if(g.at(w,Yn),S.distanceToSquared(Yn)<Jh*i){let E=Kh.getInstance();E.param=w,E.index=y,s.push(E)}}s.sort(u);for(let y=0,_=s.length-1;y<_;y++){let S=s[y].index,w=s[y+1].index;S!==w&&n.push([S,w])}}let o=new Set,l=0;for(let f=0,h=n.length;f<h;f++){let g=n[f],y=Math.min(g[0],g[1]),_=Math.max(g[0],g[1]),S=y+","+_;o.has(S)||(o.add(S),n[l++]=g)}n.length=l;function u(f,h){return f.param-h.param}function c(f){for(let h=0;h<t.length;h++){let g=t[h];if(f===g||f.distanceToSquared(g)<$y*i)return h}return t.push(Ky.getInstance().copy(f)),t.length-1}}var Ir=class{constructor(){this.trianglePool=new be(()=>new Kt),this.linePool=new be(()=>new Lt),this.triangles=[],this.triangleIndices=[],this.constrainedEdges=[],this.triangleConnectivity=[],this.normal=new B,this.projOrigin=new B,this.projU=new B,this.projV=new B,this.baseTri=new Kt,this.baseIndices=new Array(3)}initialize(t,n=null,i=null,s=null){this.reset();let{normal:o,baseTri:l,projU:u,projV:c,projOrigin:f,constrainedEdges:h,linePool:g,baseIndices:y}=this;t.getNormal(o),l.copy(t),l.update(),y[0]=n,y[1]=i,y[2]=s,h.length=0;let _=g.getInstance();_.start.copy(l.a),_.end.copy(l.b);let S=g.getInstance();S.start.copy(l.b),S.end.copy(l.c);let w=g.getInstance();w.start.copy(l.c),w.end.copy(l.a),h.push(_,S,w),f.copy(l.a),u.subVectors(l.b,l.a).normalize(),c.crossVectors(o,u).normalize()}addConstraintEdge(t){let{constrainedEdges:n,linePool:i}=this,s=i.getInstance().copy(t);n.push(s)}_to2D(t,n){let{projOrigin:i,projU:s,projV:o}=this;return Yn.subVectors(t,i),n.set(Yn.dot(s),Yn.dot(o),0)}_from2D(t,n,i){let{projOrigin:s,projU:o,projV:l}=this;return i.copy(s).addScaledVector(o,t).addScaledVector(l,n),i}triangulate(){let{triangles:t,trianglePool:n,triangleConnectivity:i,triangleIndices:s,linePool:o,baseTri:l,constrainedEdges:u,baseIndices:c}=this;t.length=0,n.clear();let f=[];for(let C=0,A=u.length;C<A;C++){let x=u[C],m=o.getInstance();this._to2D(x.start,m.start),this._to2D(x.end,m.end),f.push(m)}let h=0;for(let C=0;C<3;C++){let A=this._to2D(l.points[C],Yn);h=Math.max(h,Math.abs(A.x),Math.abs(A.y))}let g=[],y=[];jy(f,g,y,h);let _=[];for(let C=0,A=g.length;C<A;C++){let x=g[C];_.push([x.x,x.y])}let S=Zh(_,y,{exterior:!1}),w=new Map;for(let C=0,A=y.length;C<A;C++){let x=y[C];w.set(`${x[0]}_${x[1]}`,-1),w.set(`${x[1]}_${x[0]}`,-1)}let E=`${c[0]}_${c[1]}_${c[2]}_`;for(let C=0,A=S.length;C<A;C++){let x=S[C],[m,b,p]=x,F=n.getInstance();this._from2D(_[m][0],_[m][1],F.a),this._from2D(_[b][0],_[b][1],F.b),this._from2D(_[p][0],_[p][1],F.c),t.push(F);let I=[];i.push(I);let T=[];s.push(T);for(let P=0;P<3;P++){let N=x[P];T.push(N<3?c[N]:E+N);let L=x[(P+1)%3],D=`${N}_${L}`;if(w.has(D)){let z=w.get(D);z!==-1&&(I.push(z),i[z].push(C))}else{let z=`${L}_${N}`;w.set(z,C)}}}}reset(){this.trianglePool.clear(),this.linePool.clear(),this.triangles.length=0,this.triangleIndices.length=0,this.triangleConnectivity.length=0,this.constrainedEdges.length=0}};var Qy=1e-14,Ol=new B,jh=new B,Qh=new B;function Ue(e,t=Qy){Ol.subVectors(e.b,e.a),jh.subVectors(e.c,e.a),Qh.subVectors(e.b,e.c);let n=Ol.angleTo(jh),i=Ol.angleTo(Qh),s=Math.PI-n-i;return Math.abs(n)<t||Math.abs(i)<t||Math.abs(s)<t||e.a.distanceToSquared(e.b)<t||e.a.distanceToSquared(e.c)<t||e.b.distanceToSquared(e.c)<t}var Fl=1e-10,Rr=1e-10,ln=new Lt,ee=new Lt,cn=new B,tf=new B,ef=new B,go=new Ce,Bl=new Kt,Lr=class{constructor(){this.trianglePool=new be(()=>new Ot),this.triangles=[],this.normal=new B}initialize(t){this.reset();let{triangles:n,trianglePool:i,normal:s}=this;if(Array.isArray(t))for(let o=0,l=t.length;o<l;o++){let u=t[o];if(o===0)u.getNormal(s);else if(Math.abs(1-u.getNormal(cn).dot(s))>Fl)throw new Error("Triangle Splitter: Cannot initialize with triangles that have different normals.");let c=i.getInstance();c.copy(u),n.push(c)}else{t.getNormal(s);let o=i.getInstance();o.copy(t),n.push(o)}}splitByTriangle(t,n){let{triangles:i}=this;if(n){for(let o=0,l=i.length;o<l;o++){let u=i[o];u.coplanarCount=0}let s=[t.a,t.b,t.c];for(let o=0;o<3;o++){let l=(o+1)%3,u=s[o],c=s[l];t.getNormal(tf).normalize(),cn.subVectors(c,u).normalize(),ef.crossVectors(tf,cn),go.setFromNormalAndCoplanarPoint(ef,u),this.splitByPlane(go,t)}}else t.getPlane(go),this.splitByPlane(go,t)}splitByPlane(t,n){let{triangles:i,trianglePool:s}=this;Bl.copy(n),Bl.needsUpdate=!0;for(let o=0,l=i.length;o<l;o++){let u=i[o];if(!Bl.intersectsTriangle(u,ln,!0))continue;let{a:c,b:f,c:h}=u,g=0,y=-1,_=!1,S=[],w=[],E=[c,f,h];for(let C=0;C<3;C++){let A=(C+1)%3;ln.start.copy(E[C]),ln.end.copy(E[A]);let x=t.distanceToPoint(ln.start),m=t.distanceToPoint(ln.end);if(Math.abs(x)<Rr&&Math.abs(m)<Rr){_=!0;break}if(x>0?S.push(C):w.push(C),Math.abs(x)<Rr)continue;let b=!!t.intersectLine(ln,cn);!b&&Math.abs(m)<Rr&&(cn.copy(ln.end),b=!0),b&&!(cn.distanceTo(ln.start)<Fl)&&(cn.distanceTo(ln.end)<Fl&&(y=C),g===0?ee.start.copy(cn):ee.end.copy(cn),g++)}if(!_&&g===2&&ee.distance()>Rr)if(y!==-1){y=(y+1)%3;let C=0;C===y&&(C=(C+1)%3);let A=C+1;A===y&&(A=(A+1)%3);let x=s.getInstance();x.a.copy(E[A]),x.b.copy(ee.end),x.c.copy(ee.start),Ue(x)||i.push(x),u.a.copy(E[C]),u.b.copy(ee.start),u.c.copy(ee.end),Ue(u)&&(i.splice(o,1),o--,l--)}else{let C=S.length>=2?w[0]:S[0];if(C===0){let p=ee.start;ee.start=ee.end,ee.end=p}let A=(C+1)%3,x=(C+2)%3,m=s.getInstance(),b=s.getInstance();E[A].distanceToSquared(ee.start)<E[x].distanceToSquared(ee.end)?(m.a.copy(E[A]),m.b.copy(ee.start),m.c.copy(ee.end),b.a.copy(E[A]),b.b.copy(E[x]),b.c.copy(ee.start)):(m.a.copy(E[x]),m.b.copy(ee.start),m.c.copy(ee.end),b.a.copy(E[A]),b.b.copy(E[x]),b.c.copy(ee.end)),u.a.copy(E[C]),u.b.copy(ee.end),u.c.copy(ee.start),Ue(m)||i.push(m),Ue(b)||i.push(b),Ue(u)&&(i.splice(o,1),o--,l--)}else g===3&&console.warn("TriangleClipper: Coplanar clip not handled")}}reset(){this.triangles.length=0,this.trianglePool.clear()}};var Nr=class{constructor(){this.coplanarSet=new Map,this.intersectionSet=new Map,this.edgeSet=new Map,this.ids=[]}add(t,n,i=!1){let{intersectionSet:s,coplanarSet:o,ids:l}=this;s.has(t)||(s.set(t,[]),l.push(t)),s.get(t).push(n),i&&(o.has(t)||o.set(t,new Set),o.get(t).add(n))}addIntersectionEdge(t,n){let{edgeSet:i}=this;i.has(t)||i.set(t,new Set),i.get(t).add(n)}getIntersectionEdges(t){return this.edgeSet.get(t)||null}};var Ul=1e-10,tx=1e-15,ex=1e-10,nx=1e-10,nf=new Lt,Vi=new Lt,rf=new B,sf=new B,of=new B,kl=new Ce,Hi=new B,yo=new B;function lf(e,t){e.getNormal(Hi),t.getNormal(yo);let n=Hi.dot(yo);if(Math.abs(1-Math.abs(n))>=ex)return!1;let i=Hi.dot(e.a),s=Hi.dot(t.a);return Math.abs(i-s)<nx}function af(e,t,n,i){let s=0,o=1;e.delta(rf);let l=[t.a,t.b,t.c];for(let u=0;u<3;u++){let c=l[u],f=l[(u+1)%3];sf.subVectors(f,c),of.crossVectors(n,sf),kl.setFromNormalAndCoplanarPoint(of,c);let h=kl.distanceToPoint(e.start),g=kl.normal.dot(rf);if(Math.abs(g)<tx){if(h<-Ul)return null;continue}let y=-h/g;if(g>0?s=Math.max(s,y):o=Math.min(o,y),s>o+Ul)return null}return o-s<Ul?null:(e.at(s,i.start),e.at(o,i.end),i)}function zl(e,t,n){let i=0;e.getNormal(Hi),t.getNormal(yo);let s=[t.a,t.b,t.c];for(let l=0;l<3;l++){Vi.start.copy(s[l]),Vi.end.copy(s[(l+1)%3]);let u=af(Vi,e,Hi,nf);u!==null&&(i>=n.length&&n.push(new Lt),n[i].copy(u),i++)}let o=[e.a,e.b,e.c];for(let l=0;l<3;l++){Vi.start.copy(o[l]),Vi.end.copy(o[(l+1)%3]);let u=af(Vi,t,yo,nf);u!==null&&(i>=n.length&&n.push(new Lt),n[i].copy(u),i++)}return i}var Gi=new He,cf=new ft,xo=new Lt,Vl=[],_o=new be(()=>new Lt),Xi=-1,Wi=1,Dr=-2,Or=2,Yi=0,qn=1,So=2,vo=null;function Hl(e){vo=e}function Gl(e,t,n=null){e.getMidpoint(Gi.origin),e.getNormal(Gi.direction),n&&(Gi.origin.applyMatrix4(n),Gi.direction.transformDirection(n));let i=t.raycastFirst(Gi,gr);return!!(i&&Gi.direction.dot(i.face.normal)>0)?Xi:Wi}function ff(e,t){let n=new Nr,i=new Nr;return _o.clear(),cf.copy(e.matrixWorld).invert().multiply(t.matrixWorld),e.geometry.boundsTree.bvhcast(t.geometry.boundsTree,cf,{intersectsTriangles(s,o,l,u){if(!Ue(s)&&!Ue(o)){let f=(lf(s,o)?zl(s,o,Vl):0)>2;if(f||s.intersectsTriangle(o,xo,!0)){let g=e.geometry.boundsTree.resolveTriangleIndex(l),y=t.geometry.boundsTree.resolveTriangleIndex(u);if(n.add(g,y,f),i.add(y,g,f),f){let _=zl(s,o,Vl);for(let S=0;S<_;S++){let w=_o.getInstance().copy(Vl[S]);n.addIntersectionEdge(g,w),i.addIntersectionEdge(y,w)}}else{let _=_o.getInstance().copy(xo),S=_o.getInstance().copy(xo);n.addIntersectionEdge(g,_),i.addIntersectionEdge(y,S)}vo&&(vo.addEdge(xo),vo.addIntersectingTriangles(l,s,u,o))}}return!1}}),{aIntersections:n,bIntersections:i}}function Xl(e,t,n=!1){switch(e){case 0:if(t===Wi||t===Or&&!n)return qn;break;case 1:if(n){if(t===Xi)return Yi}else if(t===Wi||t===Dr)return qn;break;case 2:if(n){if(t===Wi||t===Dr)return qn}else if(t===Xi)return Yi;break;case 4:if(t===Xi)return Yi;if(t===Wi)return qn;break;case 3:if(t===Xi||t===Or&&!n)return qn;break;case 5:if(!n&&(t===Wi||t===Dr))return qn;break;case 6:if(!n&&(t===Xi||t===Or))return qn;break;default:throw new Error(`Unrecognized CSG operation enum "${e}".`)}return So}var Wl=class{constructor(t){this.triangle=new Ot().copy(t),this.intersects={}}addTriangle(t,n){this.intersects[t]=new Ot().copy(n)}getIntersectArray(){let t=[],{intersects:n}=this;for(let i in n)t.push(n[i]);return t}},Mo=class{constructor(){this.data={}}addTriangleIntersection(t,n,i,s){let{data:o}=this;o[t]||(o[t]=new Wl(n)),o[t].addTriangle(i,s)}getTrianglesAsArray(t=null){let{data:n}=this,i=[];if(t!==null)t in n&&i.push(n[t].triangle);else for(let s in n)i.push(n[s].triangle);return i}getTriangleIndices(){return Object.keys(this.data).map(t=>parseInt(t))}getIntersectionIndices(t){let{data:n}=this;return n[t]?Object.keys(n[t].intersects).map(i=>parseInt(i)):[]}getIntersectionsAsArray(t=null,n=null){let{data:i}=this,s=new Set,o=[],l=u=>{if(i[u])if(n!==null)i[u].intersects[n]&&o.push(i[u].intersects[n]);else{let c=i[u].intersects;for(let f in c)s.has(f)||(s.add(f),o.push(c[f]))}};if(t!==null)l(t);else for(let u in i)l(u);return o}reset(){this.data={}}},bo=class{constructor(){this.enabled=!1,this.triangleIntersectsA=new Mo,this.triangleIntersectsB=new Mo,this.intersectionEdges=[]}addIntersectingTriangles(t,n,i,s){let{triangleIntersectsA:o,triangleIntersectsB:l}=this;o.addTriangleIntersection(t,n,i,s),l.addTriangleIntersection(i,s,t,n)}addEdge(t){this.intersectionEdges.push(t.clone())}reset(){this.triangleIntersectsA.reset(),this.triangleIntersectsB.reset(),this.intersectionEdges=[]}init(){this.enabled&&(this.reset(),Hl(this))}complete(){this.enabled&&Hl(null)}};var we=new ft,Zn=new ft,me=new ft,Cn=new at,ke=new Ot,Jn=new Ot,ze=new Ot,Pn=new Ot,$n=[],qe=[],wo=new Set,df=new B,pf=new B,mf=new be(()=>new Ot),gf=new B,Eo=[];function _f(e,t,n,i,s,o={}){let{useGroups:l=!0}=o,{aIntersections:u,bIntersections:c}=ff(e,t),f=[],h=null,g;return g=l?0:-1,xf(e,t,u,n,!1,s,g),yf(e,t,u,n,!1,i,s,g),n.findIndex(_=>_!==6&&_!==5)!==-1&&(s.forEach(_=>_.clearIndexMap()),g=l?e.geometry.groups.length||1:-1,xf(t,e,c,n,!0,s,g),yf(t,e,c,n,!0,i,s,g)),s.forEach(_=>_.clearIndexMap()),$n.length=0,{groups:f,materials:h}}function yf(e,t,n,i,s,o,l,u=0){we.copy(t.matrixWorld).invert().multiply(e.matrixWorld),Zn.copy(we).invert(),s?me.copy(we):me.identity();let c=me.determinant()<0;Cn.getNormalMatrix(me).multiplyScalar(c?-1:1);let f=e.geometry.groupIndices,h=e.geometry.index,g=e.geometry.attributes.position,y=t.geometry.boundsTree,_=t.geometry.index,S=t.geometry.attributes.position,w=n.ids;for(let E=0,C=w.length;E<C;E++){let A=w[E],x=u===-1?0:f[A]+u,m=3*A,b=m+0,p=m+1,F=m+2;h&&(b=h.getX(b),p=h.getX(p),F=h.getX(F)),ke.a.fromBufferAttribute(g,b),ke.b.fromBufferAttribute(g,p),ke.c.fromBufferAttribute(g,F),s&&(ke.a.applyMatrix4(we),ke.b.applyMatrix4(we),ke.c.applyMatrix4(we)),o.reset(),o.initialize(ke,b,p,F),Eo.length=0,mf.clear(),ke.getNormal(pf);let I=n.coplanarSet.get(A);if(I)for(let L of I){let D=3*L,z=D+0,H=D+1,X=D+2;_&&(z=_.getX(z),H=_.getX(H),X=_.getX(X));let Y=mf.getInstance();Y.a.fromBufferAttribute(S,z),Y.b.fromBufferAttribute(S,H),Y.c.fromBufferAttribute(S,X),s||(Y.a.applyMatrix4(Zn),Y.b.applyMatrix4(Zn),Y.c.applyMatrix4(Zn)),Eo.push(Y)}if(o.addConstraintEdge){let L=n.getIntersectionEdges(A);if(L)for(let D of L)o.addConstraintEdge(D);o.triangulate()}else{let D=n.intersectionSet.get(A);for(let z=0,H=D.length;z<H;z++){let X=D[z],Y=I&&I.has(X),q=3*X,J=q+0,lt=q+1,j=q+2;_&&(J=_.getX(J),lt=_.getX(lt),j=_.getX(j)),Jn.a.fromBufferAttribute(S,J),Jn.b.fromBufferAttribute(S,lt),Jn.c.fromBufferAttribute(S,j),s||(Jn.a.applyMatrix4(Zn),Jn.b.applyMatrix4(Zn),Jn.c.applyMatrix4(Zn)),o.splitByTriangle(Jn,Y)}}let{triangles:T,triangleIndices:P=[],triangleConnectivity:N=[]}=o;for(let L=0,D=l.length;L<D;L++)l[L].initInterpolatedAttributeData(e.geometry,me,Cn,b,p,F);wo.clear();for(let L=0,D=T.length;L<D;L++){if(wo.has(L))continue;let z=T[L],H=s?null:we,X=null;z.getMidpoint(df);for(let Y=0,q=Eo.length;Y<q;Y++){let J=Eo[Y];if(J.containsPoint(df)){J.getNormal(gf),X=pf.dot(gf)>0?Or:Dr;break}}X===null&&(X=Gl(z,y,H)),$n.length=0,qe.length=0;for(let Y=0,q=i.length;Y<q;Y++){let J=Xl(i[Y],X,s);J!==So&&($n.push(J),qe.push(l[Y]))}if(qe.length!==0){let Y=[L];for(;Y.length>0;){let q=Y.pop();if(wo.has(q))continue;wo.add(q);let J=P[q],lt=null,j=null,tt=null;J&&(lt=J[0],j=J[1],tt=J[2]);let rt=T[q];ke.getBarycoord(rt.a,Pn.a),ke.getBarycoord(rt.b,Pn.b),ke.getBarycoord(rt.c,Pn.c);for(let Q=0,et=qe.length;Q<et;Q++){let wt=qe[Q],ct=$n[Q]===Yi,nt=c!==ct;wt.appendInterpolatedAttributeData(x,Pn.a,lt,nt),nt?(wt.appendInterpolatedAttributeData(x,Pn.c,tt,nt),wt.appendInterpolatedAttributeData(x,Pn.b,j,nt)):(wt.appendInterpolatedAttributeData(x,Pn.b,j,nt),wt.appendInterpolatedAttributeData(x,Pn.c,tt,nt))}}}}}return w.length}function xf(e,t,n,i,s,o,l=0){we.copy(t.matrixWorld).invert().multiply(e.matrixWorld),s?me.copy(we):me.identity();let u=me.determinant()<0;Cn.getNormalMatrix(me).multiplyScalar(u?-1:1);let c=t.geometry.boundsTree,f=e.geometry.groupIndices,h=e.geometry.index,y=e.geometry.attributes.position,_=[],S=e.geometry.halfEdges,w=new Set(n.ids),E=zi(e.geometry);for(let C=0;C<E&&w.size!==E;C++){if(w.has(C))continue;w.add(C),_.push(C);let A=3*C,x=A+0,m=A+1,b=A+2;h&&(x=h.getX(x),m=h.getX(m),b=h.getX(b)),ze.a.fromBufferAttribute(y,x),ze.b.fromBufferAttribute(y,m),ze.c.fromBufferAttribute(y,b),s&&(ze.a.applyMatrix4(we),ze.b.applyMatrix4(we),ze.c.applyMatrix4(we));let p=Gl(ze,c,s?null:we);$n.length=0,qe.length=0;for(let F=0,I=i.length;F<I;F++){let T=Xl(i[F],p,s);T!==So&&($n.push(T),qe.push(o[F]))}for(;_.length>0;){let F=_.pop();for(let I=0;I<3;I++){let T=S.getSiblingTriangleIndex(F,I);T!==-1&&!w.has(T)&&(_.push(T),w.add(T))}if(qe.length!==0){let I=3*F,T=I+0,P=I+1,N=I+2;h&&(T=h.getX(T),P=h.getX(P),N=h.getX(N));let L=l===-1?0:f[F]+l;if(ze.a.fromBufferAttribute(y,T),ze.b.fromBufferAttribute(y,P),ze.c.fromBufferAttribute(y,N),!Ue(ze))for(let D=0,z=qe.length;D<z;D++){let H=qe[D],q=$n[D]===Yi!==u;H.appendIndexFromGeometry(e.geometry,me,Cn,L,T,q),q?(H.appendIndexFromGeometry(e.geometry,me,Cn,L,N,q),H.appendIndexFromGeometry(e.geometry,me,Cn,L,P,q)):(H.appendIndexFromGeometry(e.geometry,me,Cn,L,P,q),H.appendIndexFromGeometry(e.geometry,me,Cn,L,N,q))}}}}}function sx(e){return e=~~e,e+4-e%4}var To=class{constructor(t,n=500){this.expansionFactor=1.5,this.type=t,this.length=0,this.array=null,this.setSize(n)}setType(t){if(t===this.type)return;if(this.length!==0)throw new Error("TypeBackedArray: Cannot change the type while there is used data in the buffer.");let n=this.array.buffer;this.array=new t(n),this.type=t}setSize(t){if(this.array&&t===this.array.length)return;let n=this.type,i=uo()?SharedArrayBuffer:ArrayBuffer,s=new n(new i(sx(t*n.BYTES_PER_ELEMENT)));this.array&&s.set(this.array,0),this.array=s}expand(){let{array:t,expansionFactor:n}=this;this.setSize(t.length*n)}push(...t){let{array:n,length:i}=this;i+t.length>n.length&&(this.expand(),n=this.array);for(let s=0,o=t.length;s<o;s++)n[i+s]=t[s];this.length+=t.length}clear(){this.length=0}};var ge=new B,Yl=new B,ql=new B,Zl=new B,Ao=new _e,ox=new _e,ax=new _e,lx=new _e;function cx(e,t,n,i,s,o=!1,l=!1){return s.set(0,0,0,0).addScaledVector(e,i.x).addScaledVector(t,i.y).addScaledVector(n,i.z),o&&s.normalize(),l&&s.multiplyScalar(-1),s}function vf(e,t,n){switch(t){case 1:n.push(e.x);break;case 2:n.push(e.x,e.y);break;case 3:n.push(e.x,e.y,e.z);break;case 4:n.push(e.x,e.y,e.z,e.w);break}}var Fr=class extends To{get count(){return this.length/this.itemSize}constructor(...t){super(...t),this.itemSize=1,this.normalized=!1}},Po=class{constructor(){this.attributeData={},this.groupIndices=[],this.forwardIndexMap=new Map,this.invertedIndexMap=new Map,this.interpolatedFields={}}initFromGeometry(t,n){this.clear();let{attributeData:i}=this,s=t.attributes;for(let o=0,l=n.length;o<l;o++){let u=n[o],c=s[u],f=c.array.constructor;i[u]||(i[u]=new Fr(f)),i[u].setType(f),i[u].itemSize=c.itemSize,i[u].normalized=c.normalized}for(let o in i.attributes)n.includes(o)||i.delete(o)}initInterpolatedAttributeData(t,n,i,s,o,l){let{attributeData:u,interpolatedFields:c}=this,{attributes:f}=t;for(let h in u){let g=f[h];if(!g)throw new Error(`CSG Operations: Attribute ${h} not available on geometry.`);let y,_,S;if(h==="position"?(y=Yl.fromBufferAttribute(g,s).applyMatrix4(n),_=ql.fromBufferAttribute(g,o).applyMatrix4(n),S=Zl.fromBufferAttribute(g,l).applyMatrix4(n)):h==="normal"?(y=Yl.fromBufferAttribute(g,s).applyNormalMatrix(i),_=ql.fromBufferAttribute(g,o).applyNormalMatrix(i),S=Zl.fromBufferAttribute(g,l).applyNormalMatrix(i)):h==="tangent"?(y=Yl.fromBufferAttribute(g,s).transformDirection(n),_=ql.fromBufferAttribute(g,o).transformDirection(n),S=Zl.fromBufferAttribute(g,l).transformDirection(n)):(y=ox.fromBufferAttribute(g,s),_=ax.fromBufferAttribute(g,o),S=lx.fromBufferAttribute(g,l)),!c[h])c[h]=[y.clone(),_.clone(),S.clone()];else{let w=c[h];w[0].copy(y),w[1].copy(_),w[2].copy(S)}}}appendInterpolatedAttributeData(t,n,i=null,s=!1){let{groupIndices:o,attributeData:l,interpolatedFields:u,forwardIndexMap:c,invertedIndexMap:f}=this;for(;o.length<=t;)o.push(new Fr(Uint32Array));let h=s?f:c,g=o[t];if(i!==null&&h.has(i))g.push(h.get(i));else{h.set(i,l.position.count),g.push(l.position.count);for(let y in u){let _=l[y],S=y==="normal"||y==="tangent",w=s&&S,E=_.itemSize,[C,A,x]=u[y];cx(C,A,x,n,Ao,S,w),vf(Ao,E,_)}}}appendIndexFromGeometry(t,n,i,s,o,l=!1){let{groupIndices:u,attributeData:c,forwardIndexMap:f,invertedIndexMap:h}=this;for(;u.length<=s;)u.push(new Fr(Uint32Array));let g=l?h:f,y=u[s];if(o!==null&&g.has(o))y.push(g.get(o));else{g.set(o,c.position.count),y.push(c.position.count);let{attributes:_}=t;for(let S in c){let w=c[S],E=_[S];if(!E)throw new Error(`CSG Operations: Attribute ${S} not available on geometry.`);let C=E.itemSize;S==="position"?(ge.fromBufferAttribute(E,o).applyMatrix4(n),w.push(ge.x,ge.y,ge.z)):S==="normal"?(ge.fromBufferAttribute(E,o).applyNormalMatrix(i),l&&ge.multiplyScalar(-1),w.push(ge.x,ge.y,ge.z)):S==="tangent"?(ge.fromBufferAttribute(E,o).transformDirection(n),l&&ge.multiplyScalar(-1),w.push(ge.x,ge.y,ge.z)):(Ao.fromBufferAttribute(E,o),vf(Ao,C,w))}}}buildGeometry(t,n){let i=!1,{groupIndices:s,attributeData:o}=this,{attributes:l,index:u}=t;for(let h in o){let g=o[h],{type:y,itemSize:_,normalized:S,length:w,count:E}=g,C=g.array.buffer,A=l[h];(!A||A.count<E||A.array.type!==y)&&(A=new Pt(new y(w),_,S),t.setAttribute(h,A),i=!0),A.array.set(new y(C,0,w),0),A.needsUpdate=!0}let c=s.reduce((h,g)=>g.count+h,0);(!t.index||u.count<c||u.array.type!==Uint32Array)&&(t.setIndex(new Pt(new Uint32Array(c),1)),i=!0),t.clearGroups();let f=0;for(let h=0,g=Math.min(n.length,s.length);h<g;h++){let{index:y,materialIndex:_}=n[h],{count:S}=s[y],w=s[y].array.buffer;S!==0&&(t.index.array.set(new Uint32Array(w,0,S),f),t.addGroup(f,S,_),f+=S)}t.setDrawRange(0,f),t.boundsTree=null,t.boundingBox=null,t.boundingSphere=null,i&&t.dispose()}clearIndexMap(){this.forwardIndexMap.clear(),this.invertedIndexMap.clear()}clear(){let{groupIndices:t,attributeData:n}=this;this.interpolatedFields={};for(let i in n)n[i].clear();t.forEach(i=>{i.clear()}),this.clearIndexMap()}};function Sf(e,t){for(let n in e.attributes)t.includes(n)||(e.deleteAttribute(n),e.dispose());return e}function Mf(e,t){let n=[];for(let i=0,s=e.length;i<s;i++){let o=e[i],l=t[o.materialIndex];n.push({...o,materialIndex:t.indexOf(l)})}return n}function bf(e,t){let n=[],i=new Map;for(let s=0,o=e.length;s<o;s++){let l=e[s];i.has(l.materialIndex)||(i.set(l.materialIndex,n.length),n.push(t[l.materialIndex])),l.materialIndex=i.get(l.materialIndex)}return n}function wf(e){for(let t=0;t<e.length-1;t++){let n=e[t],i=e[t+1];if(n.materialIndex===i.materialIndex){let s=n.start,o=i.start+i.count;i.start=s,i.count=o-s,e.splice(t,1),t--}}}function Jl(e,t){let n=t;return Array.isArray(t)||(n=[],e.forEach(i=>{n[i.materialIndex]=t})),n}var Co=class{get useCDTClipping(){return this.triangleSplitter instanceof Ir}set useCDTClipping(t){t!==this.useCDTClipping&&(this.triangleSplitter=t?new Ir:new Lr)}constructor(){this.triangleSplitter=new Lr,this.geometryBuilders=[],this.attributes=["position","uv","normal"],this.useGroups=!0,this.consolidateGroups=!0,this.removeUnusedMaterials=!0,this.debug=new bo}getGroupRanges(t){return!this.useGroups||t.groups.length===0?[{start:0,count:1/0,materialIndex:0}]:t.groups.map(i=>({...i}))}evaluate(t,n,i,s=new an){let o=!0;if(Array.isArray(i)||(i=[i]),Array.isArray(s)||(s=[s],o=!1),s.length!==i.length)throw new Error("Evaluator: operations and target array passed as different sizes.");t.prepareGeometry(),n.prepareGeometry();let{triangleSplitter:l,geometryBuilders:u,attributes:c,useGroups:f,consolidateGroups:h,removeUnusedMaterials:g,debug:y}=this;for(;u.length<s.length;)u.push(new Po);s.forEach((x,m)=>{u[m].initFromGeometry(t.geometry,c),Sf(x.geometry,c)}),y.init(),_f(t,n,i,l,u,{useGroups:f}),y.complete();let _=this.getGroupRanges(t.geometry),S=Jl(_,t.material),w=this.getGroupRanges(n.geometry),E=Jl(w,n.material);w.forEach(x=>x.materialIndex+=S.length);let C=[...S,...E],A=[..._,...w].map((x,m)=>({...x,index:m}));return f?f&&h&&(A=Mf(A,C),A.sort((x,m)=>x.materialIndex-m.materialIndex)):A=[{start:0,count:1/0,index:0,materialIndex:0}],s.forEach((x,m)=>{let b=x.geometry;u[m].buildGeometry(b,A),t.matrixWorld.decompose(x.position,x.quaternion,x.scale),x.updateMatrix(),x.matrixWorld.copy(t.matrixWorld),f?(x.material=C,h&&wf(b.groups),g&&(x.material=bf(b.groups,C))):x.material=C[0]}),o?s:s[0]}evaluateHierarchy(t,n=new an){t.updateMatrixWorld(!0);let i=(o,l)=>{let u=o.children;for(let c=0,f=u.length;c<f;c++){let h=u[c];h.isOperationGroup?i(h,l):l(h)}},s=o=>{let l=o.children,u=!1;for(let f=0,h=l.length;f<h;f++){let g=l[f];u=s(g)||u}let c=o.isDirty();if(c&&o.markUpdated(),u&&!o.isOperationGroup){let f;return i(o,h=>{f?f=this.evaluate(f,h,h.operation):f=this.evaluate(o,h,h.operation)}),o._cachedGeometry=f.geometry,o._cachedMaterials=f.material,!0}else return u||c};return s(t),n.geometry=t._cachedGeometry,n.material=t._cachedMaterials,n}reset(){this.triangleSplitter.reset()}};var Ql=new Co;Ql.useGroups=!1;Ql.attributes=["position","normal"];var hx={profile:["point","rect","circle","ellipse","line","region","spline","polyline"],mode:["solid","thin"],side:["inside","outside","center"],plane:["XY","XZ","YZ","CUSTOM"],operation:["new","join","cut"]};function Ef(e,t=1/0){for(let n=0;n<e.length;n++)if(!Number.isFinite(e[n])||Math.abs(e[n])>t)return!1;return!0}function fx({id:e,vertices:t,triangles:n}){if(typeof e!="string"||!Array.isArray(t)||t.length>3e6||t.length%3||!Array.isArray(n)||n.length>3e6||n.length%3||!Ef(t,1e5))throw Error("\u7ACB\u4F53\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");let i=t.length/3;for(let s=0;s<n.length;s++){let o=n[s];if(!Number.isInteger(o)||o<0||o>=i)throw Error("\u7ACB\u4F53\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059")}}function qi(e){if(e?.surfaceProjection!==void 0&&dc(e),Du(e),Nu(e),Rs(e),Ds(e),_u(e),Lu(e),Tu(e),!e||typeof e!="object")throw Error("\u5F62\u72B6\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(e.machiningSuppressed!==void 0){let t=e.cadResult??e;if(typeof e.machiningSuppressed!="boolean"||!Qa(e)||e.machiningSuppressed&&(t.outputs?.length!==0||t.remove?.length!==0))throw Error("\u52A0\u5DE5\u5DE5\u7A0B\u306E\u4E00\u6642\u89E3\u9664\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059")}if(e.openingSketch!==void 0){let t=e.openingSketch;if(e.kind!=="sketch"||!t||typeof t.sketchId!="string"||!t.sketchId||t.sketchId.length>100||!Number.isInteger(t.index)||t.index<0||!Number.isFinite(t.clearance)||t.clearance<0||t.clearance>1e4||t.clearance>0&&t.clearance<.001||!Array.isArray(t.outline)||t.outline.length<3||t.outline.length>2e4||t.outline.some(n=>!Array.isArray(n)||n.length!==2||n.some(i=>!Number.isFinite(i)||Math.abs(i)>25e3)))throw Error("\u958B\u53E3\u30B9\u30B1\u30C3\u30C1\u306E\u5143\u306E\u8F2A\u90ED\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059")}if(e.sketchSection!==void 0&&(typeof e.sketchSection!="boolean"||e.kind!=="sketch"))throw Error("\u30B9\u30B1\u30C3\u30C1\u306E\u65AD\u9762\u8868\u793A\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.construction!==void 0&&(typeof e.construction!="boolean"||e.kind!=="sketch"))throw Error("\u88DC\u52A9\u7DDA\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(Hu(e),nl(e),Ou(e),Uu(e),e.endPlane!==void 0){if(e.kind!=="extrusion"||e.gridExtentPlane||e.throughAll||e.untilSolid)throw Error("\u5230\u9054\u5148\u306E\u9762\u3068\u30B0\u30EA\u30C3\u30C9\u30FB\u8CAB\u901A\u30FB\u30BD\u30EA\u30C3\u30C9\u63A5\u89E6\u306F\u540C\u6642\u306B\u4F7F\u3048\u307E\u305B\u3093");Bu(e,e.endPlane)}if(e.offsetLink!==void 0){let t=e.offsetLink;if(e.kind!=="sketch"||!t||typeof t!="object"||!Number.isFinite(t.distance)||Math.abs(t.distance)<.001||Math.abs(t.distance)>1e4||typeof t.allAround!="boolean"||!Number.isInteger(t.index)||!Number.isInteger(t.count)||t.count<1||t.count>150||t.index<0||t.index>=t.count)throw Error("\u30AA\u30D5\u30BB\u30C3\u30C8\u306E\u8FFD\u5F93\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059");if(rn(t.region),!t.region.overlapSource)throw Error("\u30AA\u30D5\u30BB\u30C3\u30C8\u5143\u306E\u533A\u5207\u3089\u308C\u305F\u9818\u57DF\u304C\u3042\u308A\u307E\u305B\u3093");nl({overlapOnly:!0,mode:"solid",region:t.region,overlapTargets:t.region.overlapTargets})}if(e.sourceSketchIds!==void 0&&(!Array.isArray(e.sourceSketchIds)||e.sourceSketchIds.length>150||e.sourceSketchIds.some(t=>typeof t!="string"||!t||t.length>100)))throw Error("\u62BC\u3057\u51FA\u3057\u5143\u306E\u30B9\u30B1\u30C3\u30C1\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059");if(e.kind==="referenceImage")return Wu(e);if(e.cadResult&&qi({kind:"cadop",...e.cadResult}),e.kind==="plane"){if(Sn(e.frame),e.anchor!==void 0&&(!Array.isArray(e.anchor)||e.anchor.length!==3||e.anchor.some(t=>!Number.isFinite(t)||Math.abs(t)>1e5)||Math.abs(new B(...e.anchor).dot(bt(e).n)-e.offset)>1e-4))throw Error("\u5E73\u9762\u306E\u4E2D\u5FC3\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");if(!Number.isFinite(e.offset)||Math.abs(e.offset)>1e4)throw Error("\u5E73\u9762\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");return e}if(e.kind==="cadop"){if(!Array.isArray(e.outputs)||e.outputs.length>100||!Array.isArray(e.remove))throw Error("CAD\u5DE5\u7A0B\u304C\u4E0D\u6B63\u3067\u3059");for(let t of e.outputs)fx(t);return e}if(e.contactOnly!==void 0&&typeof e.contactOnly!="boolean")throw Error("\u63A5\u89E6\u90E8\u5206\u3060\u3051\u306E\u62BC\u3057\u51FA\u3057\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.untilSolid!==void 0&&typeof e.untilSolid!="boolean")throw Error("\u30BD\u30EA\u30C3\u30C9\u63A5\u89E6\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.untilSolid&&(e.gridExtentPlane||e.throughAll||e.cutAllBodies))throw Error("\u30BD\u30EA\u30C3\u30C9\u63A5\u89E6\u3068\u30B0\u30EA\u30C3\u30C9\u30FB\u8CAB\u901A\u306F\u540C\u6642\u306B\u4F7F\u3048\u307E\u305B\u3093");if(e.targetBodies&&(e.targetAllBodies===!0||e.cutAllBodies===!0))throw Error("\u5BFE\u8C61\u30DC\u30C7\u30A3\u306E\u6307\u5B9A\u65B9\u6CD5\u304C\u4E0D\u6B63\u3067\u3059");if(e.targetBodies!==void 0&&(!Array.isArray(e.targetBodies)||!e.targetBodies.length||e.targetBodies.length>100||new Set(e.targetBodies).size!==e.targetBodies.length||e.targetBodies.some(t=>typeof t!="string"||!t||t.length>100)))throw Error("\u52A0\u5DE5\u3059\u308B\u5BFE\u8C61\u30DC\u30C7\u30A3\u30921\u500B\u4EE5\u4E0A\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");if(e.targetAllBodies!==void 0&&typeof e.targetAllBodies!="boolean")throw Error("\u5168\u3066\u306E\u5BFE\u8C61\u30DC\u30C7\u30A3\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.cutAllBodies!==void 0&&typeof e.cutAllBodies!="boolean")throw Error("\u5168\u30DC\u30C7\u30A3\u5207\u308A\u53D6\u308A\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.thinSourceFill!==void 0&&typeof e.thinSourceFill!="boolean")throw Error("\u8584\u3044\u62BC\u3057\u51FA\u3057\u306E\u6839\u5143\u88DC\u5B8C\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.skipHoleWalls!==void 0&&typeof e.skipHoleWalls!="boolean")throw Error("\u7A74\u5074\u306E\u8584\u3044\u62BC\u3057\u51FA\u3057\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.gridExtentPlane!==void 0&&!["XY","XZ","YZ"].includes(e.gridExtentPlane))throw Error("\u30B0\u30EA\u30C3\u30C9\u5E73\u9762\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(e.plane==="CUSTOM"&&Sn(e.frame),["spline","polyline"].includes(e.profile)&&(!Array.isArray(e.points)||e.points.length<2||e.points.length>(e.profile==="polyline"?2e4:200)||e.points.some(t=>!Array.isArray(t)||t.length!==2||t.some(n=>!Number.isFinite(n)||Math.abs(n)>25e3))))throw Error("\u30B9\u30D7\u30E9\u30A4\u30F3\u306E\u70B9\u304C\u4E0D\u6B63\u3067\u3059");if(e.profile==="spline"&&e.tangents!==void 0&&(!e.tangents||typeof e.tangents!="object"||Array.isArray(e.tangents)||Object.entries(e.tangents).some(([t,n])=>!["start","end"].includes(t)||n!==null&&(!Number.isFinite(n)||Math.abs(n)>360))))throw Error("\u63A5\u7DDA\u306E\u89D2\u5EA6\u306F\u2212360\u301C360\xB0\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(e.profile==="spline"&&e.tangentLengths!==void 0&&(!e.tangentLengths||typeof e.tangentLengths!="object"||Array.isArray(e.tangentLengths)||Object.entries(e.tangentLengths).some(([t,n])=>!["start","end"].includes(t)||!Number.isFinite(n)||n<.01||n>1e4)))throw Error("\u63A5\u7DDA\u30CF\u30F3\u30C9\u30EB\u306E\u9577\u3055\u306F0.01\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");for(let[t,n]of Object.entries(hx))if(!n.includes(e[t]))throw Error("\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059: "+t);for(let t of["width","height","diameter","depth","wall","x","y","z","angle"])if(typeof e[t]!="number"||!Number.isFinite(e[t])||Math.abs(e[t])>1e4)throw Error("\u5BF8\u6CD5\u306F\u6709\u9650\u306E\u6570\u5024\uFF08\xB110000mm\u4EE5\u5185\uFF09\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(e.profile==="ellipse"&&(!(e.width>=e.height)||e.height<=0))throw Error("\u6955\u5186\u306E\u9577\u5F84\u306F\u77ED\u5F84\u4EE5\u4E0A\u3001\u77ED\u5F84\u306F0\u3088\u308A\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");for(let t of e.profile==="ellipse"?["diameter","wall"]:["width","height","diameter","wall"])if(e[t]<.1)throw Error("\u5BF8\u6CD5\u30FB\u58C1\u539A\u306F0.1mm\u4EE5\u4E0A\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(Math.abs(e.depth)<.1)throw Error("\u62BC\u3057\u51FA\u3057\u8DDD\u96E2\u306F\u7D76\u5BFE\u50240.1mm\u4EE5\u4E0A\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(pc(e),e.holesOnly&&(e.operation!=="new"||e.mode!=="solid"||e.profile!=="region"||!e.region?.holes?.length))throw Error("\u65B0\u898F\uFF08\u7A74\u3060\u3051\uFF09\u306F\u7A74\u306E\u3042\u308B\u5E73\u9762\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");if(e.profile==="line"&&e.mode!=="thin")throw Error("\u76F4\u7DDA\u306B\u306F\u8584\u3044\u62BC\u3057\u51FA\u3057\u3092\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(e.profile==="point"&&e.kind!=="sketch")throw Error("\u70B9\u306F\u62BC\u3057\u51FA\u305B\u307E\u305B\u3093");if(e.kind==="sketch"&&e.profile==="region")throw Error("\u9818\u57DF\u306F\u62BC\u3057\u51FA\u3057\u5DE5\u7A0B\u306B\u306E\u307F\u4F7F\u7528\u3067\u304D\u307E\u3059");if(e.profile==="region"&&(rn(e.region),e.region.gapFill&&qu(e.region),e.region.plane!==e.plane))throw Error("\u9818\u57DF\u306E\u5E73\u9762\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093");if(e.mode==="thin"&&e.profile!=="line"&&e.profile!=="region"){let t=e.side==="inside"?e.wall:e.side==="center"?e.wall/2:0;if((e.profile==="circle"?e.diameter:Math.min(e.width,e.height))-2*t<.1)throw Error("\u58C1\u539A\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002\u5185\u5074\u306B0.1mm\u4EE5\u4E0A\u306E\u7A7A\u9593\u3092\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}return e}function $l(e,t,n){return e.moveTo(-t/2,-n/2),e.lineTo(t/2,-n/2),e.lineTo(t/2,n/2),e.lineTo(-t/2,n/2),e.closePath(),e}function dx(e){return Bs(px(e))}function px(e){let t=qi(e);if(!t.symmetric)return Io(t);let n=Math.abs(t.depth),i=bt(t.region||t).n;if(!t.taperAngle&&!t.thinFloor)return Io({...t,symmetric:!1,depth:n*2}).translate(...i.multiplyScalar(-n).toArray());let s=[];try{for(let o of[1,-1])s.push(Io({...t,symmetric:!1,depth:o*n,thinFloor:t.thinFloor&&t.thinFloor/2}));return Gu(s,t)}finally{for(let o of s)o.dispose()}}function Kl(...e){let t=Cu(...e);try{return xu(t)}finally{t.dispose()}}function mx(e){let t=[],i=Math.sign(e.depth),s=e.diameter/2,o=e.counterboreDiameter/2,l=e.counterboreDepth,u=e.countersink?gu(e):[[o,0],[o,l],[s,l],[s,Math.abs(e.depth)]];i<0&&u.reverse();let c=([_,S])=>Array.from({length:128},(w,E)=>{let C=2*Math.PI*E/128;return[_*Math.cos(C),_*Math.sin(C),i*S]}),f=u.map(c),h=f[0],g=f.at(-1);for(let _=0;_<128;_++){let S=(_+1)%128;t.push(0,0,h[_][2],...h[S],...h[_],0,0,g[_][2],...g[_],...g[S]);for(let w=1;w<f.length;w++){let E=f[w-1],C=f[w];t.push(...E[_],...E[S],...C[S],...E[_],...C[S],...C[_])}}let y=new ce;return y.setAttribute("position",new Pt(new Float64Array(t),3)),y.computeVertexNormals(),y.applyMatrix4(kn(e)).translate(e.x,e.y,e.z)}function Io(e){if(Ei(e))return vu(e);if(e.countersink||e.counterbore)return mx(e);let t=e;if(t.profileOffset){let l=Fu(t.capHoles?{...t.region,holes:[]}:t.region,t.profileOffset),u=l.map(c=>Io({...t,profileOffset:0,region:c}));if(u.length===1)return u[0];try{return xr(u)}finally{u.forEach(c=>c.dispose())}}if(t.holesOnly){let l=t.region.holes.map(c=>Kl({...t.region,outer:c,holes:[]},t.depth,"solid",2,"inside",!1,t.taperAngle??0,t)),u=xr(l);for(let c of l)c.dispose();return u}if(t.capHoles&&t.mode==="solid"&&t.region&&(t={...t,region:{...t.region,holes:[]}}),t.profile==="region")return Kl(t.region,t.depth,t.mode,t.wall,t.side,t.skipHoleWalls===!0,t.taperAngle??0,t);let n=new Fn,i=t.mode==="thin"?t.side==="outside"?t.wall:t.side==="center"?t.wall/2:0:0,s=t.side==="inside"?t.wall:t.side==="center"?t.wall/2:0;if(t.profile==="ellipse"){if(t.mode==="thin"){let l={...t,offset:Ye(t).offset,outer:Hn(t).slice(0,-1),holes:[]};return Kl(l,t.depth,t.mode,t.wall,t.side,!1,t.taperAngle??0,t)}n.absellipse(0,0,t.width/2,t.height/2,0,2*Math.PI,!1)}else if(t.profile==="rect")$l(n,t.width+2*i,t.height+2*i),t.mode==="thin"&&n.holes.push($l(new Ge,t.width-2*s,t.height-2*s));else if(t.profile==="circle"){if(n.absarc(0,0,t.diameter/2+i,0,Math.PI*2,!1),t.mode==="thin"){let l=new Ge;l.absarc(0,0,t.diameter/2-s,0,Math.PI*2,!0),n.holes.push(l)}}else{$l(n,t.width,t.wall);let l=t.side==="inside"?t.wall/2:t.side==="outside"?-t.wall/2:0;n.getPoints(),n.userData={shift:l}}let o=Fs(n,{depth:Math.abs(t.depth),bevelEnabled:!1,curveSegments:64,steps:1,floorDepth:Math.sign(t.depth)*(t.thinFloor??0)});return ks(o,[n],t.depth,t.taperAngle??0,t),t.profile==="line"&&o.translate(0,n.userData.shift,0),t.depth<0&&o.translate(0,0,t.depth),o.rotateZ(t.angle*Math.PI/180),t.frame?o.applyMatrix4(kn(t)):t.plane==="XZ"&&o.rotateX(-Math.PI/2),!t.frame&&t.plane==="YZ"&&o.rotateY(Math.PI/2),o.translate(t.x,t.y,t.z),o}function jl(e,t,n,i=il(e)){if(i)return e=i,t===Pe&&e instanceof Float32Array||t===On&&e instanceof Uint32Array?new Pt(e,n):new t(e,n);let s=new t(e.length,n),o=s.array;for(let l=0;l<e.length;l++)o[l]=e[l];return s}function gx(e){let t=new ce,n=il(e.vertices);t.setAttribute("position",jl(e.vertices,Pe,3,n||null)),n?yu(t,n):wi(t,e.vertices);let i=e.vertices.length/3>65535&&e.triangles.some(s=>s>=65535);return t.setIndex(jl(e.triangles,i?On:xi,1)),Array.isArray(e.normals)&&e.normals.length===e.vertices.length&&Ef(e.normals)?t.setAttribute("normal",jl(e.normals,Pe,3)):(t.computeVertexNormals(),t.userData.derivedCadNormals=!0),t.userData.cadCoordinatePrecision=e.cadCoordinatePrecision===!0,t.userData.faceGroups=e.faceGroups,t.userData.planarFaces=e.planarFaces,t}function Tf(e,{onLegacyStep:t,retain:n,retainLink:i}={}){let s=new Map,o=new Map,l=new Map;e.forEach((c,f)=>{for(let h of c.cadResult?.outputs||(c.kind==="cadop"?c.outputs:[]))o.set(h.id,f);n&&!c.cadResult&&(!c.kind||c.kind==="extrusion")&&c.operation!=="new"&&l.set(c.target,f)});let u=i?qa(e):null;try{for(let c=0;c<e.length;c++){let f=e[c];if(f.cadResult&&(f={kind:"cadop",...f.cadResult}),f.kind==="sketch"||f.kind==="plane"||f.kind==="referenceImage")continue;if(f.kind==="cadop"){f={...f,outputs:f.outputs.filter(y=>o.get(y.id)===c)},qi(f);for(let y of f.remove)s.get(y)?.geometry?.dispose(),s.delete(y);for(let y of f.outputs){if(s.get(y.id)?.geometry?.dispose(),u?.has(y.id)){s.set(y.id,{pendingLink:!0});continue}let _=(l.get(y.id)??-1)<c&&n?.(y.id,f,y);if(_){s.set(y.id,{retained:!0,reference:_,walls:[]});continue}let S=new an(gx(y));S.updateMatrixWorld(!0),s.set(y.id,S)}continue}if((o.get(f.operation==="new"?f.id:f.target)??-1)>c)continue;let h=f.operation==="new"&&(l.get(f.id)??-1)<c&&n?.(f.id,f);if(h){qi(f),s.set(f.id,{retained:!0,reference:h,walls:[],primitive:f});continue}let g=new an(dx(f));if(g.updateMatrixWorld(!0),n&&f.operation==="new"&&(g.primitive=f),f.operation==="new")s.set(f.id,g);else{let y=s.get(f.target);if(!y)throw g.geometry.dispose(),Error("\u7DE8\u96C6\u5BFE\u8C61\u306E\u30DC\u30C7\u30A3\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u5148\u306B\u65B0\u898F\u30DC\u30C7\u30A3\u3092\u4F5C\u6210\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let _;try{_=Ql.evaluate(y,g,f.operation==="cut"?1:0),_.updateMatrixWorld(!0)}finally{g.geometry.dispose()}y.geometry.dispose(),s.set(f.target,_),t?.(c,f.target,_)}}for(let c of s.values())c.geometry&&(c.geometry.userData.circularWalls=[]);for(let c of e){let f=s.get(c.operation==="new"?c.id:c.target);if(f&&!f.pendingLink&&!tl(c))for(let h of zu(c))(f.retained?f.walls:f.geometry.userData.circularWalls).push(h)}return mu(u||qa(e),c=>s.get(c),(c,f,h)=>{let g=f.retained&&i?.(c,h);if(g){s.set(c,{retained:!0,reference:g,link:h,walls:[]});return}let y=f.reference||f.geometry,_=y.clone(),S=Un(y),w=pu(h);f.retained||w.multiply(f.matrixWorld);let E=new B,C=new Array(S.count*3);for(let x=0;x<S.count;x++)E.fromBufferAttribute(S,x).applyMatrix4(w).toArray(C,x*3);_.setAttribute("position",new Pe(C,3)),wi(_,C),_.computeVertexNormals(),_.boundingBox=null,_.boundingSphere=null,_.userData={cadCoordinatePrecision:!0,linkedSource:h.target};let A=new an(_);A.link=h,A.updateMatrixWorld(!0),s.get(c)?.geometry?.dispose(),s.set(c,A)}),s}catch(c){for(let f of s.values())f.geometry?.dispose();throw c}}var yx=new Set(["name","historyGroup","groupId","groupNumber","groupHidden","textOutline","solidBoundaryLink","offsetLink","bodyColors","automaticBodyColors"]),Af=e=>Object.fromEntries(Object.entries(e).filter(([t])=>!yx.has(t)));function In(e){let t=new Map;for(let n of e){let i=n.cadResult||(n.kind==="cadop"?n:null);if(i){for(let s of i.remove||[])t.delete(s);for(let s of i.outputs||[])t.set(s.id,{legacy:!1,steps:[{kind:"cadop",id:n.id,outputs:[s],remove:[]}]});continue}if(!["sketch","plane","referenceImage"].includes(n.kind))if(n.operation==="new")t.set(n.id,{legacy:!1,steps:[Af(n)]});else{let s=t.get(n.target);s&&(s.steps.push(Af(n)),s.legacy=!0)}}for(let[n,i]of t)i.legacy&&(i.key=JSON.stringify([n,i.steps]));return t}function Br(e,t,{packed:n=!1}={}){let i=t.geometry,s=Un(i),o=i.attributes.normal,l=c=>n?c.slice():Array.from(c),u=i.index?l(i.index.array):(n?Uint32Array:Array).from({length:s.count},(c,f)=>f);return{id:e,vertices:l(s.array),triangles:u,...o?{normals:l(o.array)}:{},...i.userData.faceGroups?{faceGroups:structuredClone(i.userData.faceGroups)}:{},...i.userData.planarFaces?{planarFaces:[...i.userData.planarFaces]}:{},cadCoordinatePrecision:i.userData.cadCoordinatePrecision===!0}}function Pf(e){return ArrayBuffer.isView(e.vertices)?{...e,vertices:Array.from(e.vertices),triangles:Array.from(e.triangles),...e.normals?{normals:Array.from(e.normals)}:{}}:e}function xx(e,t){if(!t?.length)return e;let n=new Map(t.map(i=>[i.id,{...i}]));return e.map(i=>{let s=i.operation==="new"?i.id:i.target,o=n.get(s);return!o||--o.length!==0?i:{kind:"cadop",id:i.id,remove:[],outputs:[Pf(o.output)]}})}function Cf({features:e,seeds:t},n,i){let s=new Map,o=In(e),l,u=0,c=new Map;i&&e.forEach((h,g)=>{(h.operation==="cut"||h.operation==="join")&&c.set(h.target,g)});function f(h,g,y){let _=Br(h,y,{packed:!0}),S=g.key,w=(_.vertices.length+_.triangles.length+(_.normals?.length||0))*8+S.length*2,E=s.get(S);for(E&&(u-=E.size),s.delete(S),s.set(S,{key:S,output:_,stepCount:g.steps.length,size:w}),u+=w;u>96*1024*1024&&s.size>1;){let C=s.keys().next().value;u-=s.get(C).size,s.delete(C)}}try{l=Tf(xx(e,t),{onLegacyStep:(h,g,y)=>{if(n?.(h,g),i){c.get(g)>h&&i(h,g,y);return}let _=In(e.slice(0,h+1)).get(g);_?.legacy&&o.get(g)?.key!==_.key&&f(g,_,y)}});for(let[h,g]of o)if(g.legacy){let y=l.get(h),_=Br(h,y,{packed:!0});s.delete(g.key),s.set(g.key,{key:g.key,output:_,stepCount:g.steps.length})}return[...s.values()].map(({key:h,output:g,stepCount:y})=>({key:h,output:g,stepCount:y}))}finally{for(let h of l?.values()||[])h.geometry.dispose()}}function tc(e){return e.flatMap(({output:t})=>[t.vertices.buffer,t.triangles.buffer,...t.normals?[t.normals.buffer]:[]])}function If(e,t){let n=e.attributes.position,i=e.index,s=new Uint32Array(n.array.buffer,n.array.byteOffset,n.array.length),o=2166136261;for(let l of t){let{start:u,count:c}=l??{};if(!Number.isInteger(u)||!Number.isInteger(c)||u<0||c<=0||u%3||c%3||u+c>(i?.count??n.count))return null;for(let f=u;f<u+c;f++){let h=i?i.getX(f):f;for(let g=0;g<3;g++)o=Math.imul(o^s[h*3+g],16777619)}}return(o>>>0).toString(16)}var Ro=128,un=1e-7,Rf=e=>new B(e.x,e.y,e.z);function Lf(e){let{u:t,v:n,n:i}=bt(e);if(!([t,n,i].some(s=>Math.abs(s.lengthSq()-1)>1e-10)||t.clone().cross(n).distanceTo(i)>1e-10))return t.applyAxisAngle(i,e.angle*Math.PI/180),n.applyAxisAngle(i,e.angle*Math.PI/180),{u:t,v:n,n:i}}function Nf(e){return(!e.kind||e.kind==="extrusion")&&e.mode==="solid"&&!e.cadResult&&!e.symmetric&&!e.taperAngle&&!Ei(e)&&!e.holeInsert&&!e.thinFloor&&!e.profileOffset&&!e.region&&!e.holesOnly&&!e.targetAllBodies&&!e.cutAllBodies&&!e.targetBodies?.length&&!e.machiningSuppressed&&!e.barrier&&!e.overlapOnly&&!e.contactOnly&&!e.untilSolid&&!e.linkedCopy&&!e.surfaceProjection}function Ff(e){let[t,...n]=e;if(!n.length||n.length>256||t.operation!=="new"||t.profile!=="rect"||t.counterbore||t.countersink||!Nf(t))return;let i=Lf(t);if(!i)return;let{u:s,v:o,n:l}=i,u=Rf(t),c=t.width/2,f=t.height/2,h=Math.min(t.depth,0),g=Math.max(t.depth,0),y=[];for(let _ of n){if(_.operation!=="cut"||_.target!==t.id||_.profile!=="circle"||!Nf(_))return;let S=Lf(_);if(!S||S.n.clone().cross(l).length()>1e-10)return;let w=Rf(_).sub(u),E=w.dot(s),C=w.dot(o),A=_.diameter/2,x=_.counterbore||_.countersink;if(x||_.capBolt)try{Rs(_),Ds(_)}catch{return}let m=_.counterbore?_.counterboreDiameter/2:_.countersink?_.countersinkDiameter/2:A;if(Math.abs(E)+m>=c-un||Math.abs(C)+m>=f-un||y.some(z=>Math.hypot(z.x-E,z.y-C)<=z.radius+m+un))return;let b=w.dot(l),p=b+_.depth*S.n.dot(l),F=Math.min(b,p),I=Math.max(b,p),T=I>=g-un,P=F<=h+un;if(!T&&!P||I<=h+un||F>=g-un)return;let N;if(x){let z=p<b,H=z?g:h,X=_.counterbore?_.counterboreDepth:nn(_);if(Math.abs(b-H)>un||X>=g-h-un)return;N={fromTop:z,shoulder:H+(z?-X:X),flat:!!_.counterbore}}let L=N?bt(_).u:S.u,D=Math.atan2(L.dot(o),L.dot(s));y.push({x:E,y:C,r:A,radius:m,seat:N,top:T,bottom:P,z0:P?h:F,z1:T?g:I,phase:D})}return{id:t.id,center:u,u:s,v:o,n:l,w:c,h:f,low:h,high:g,holes:y}}function Df({x:e,y:t,r:n,phase:i}){return Array.from({length:Ro},(s,o)=>{let l=i+2*Math.PI*o/Ro;return new K(e+n*Math.cos(l),t+n*Math.sin(l))})}function Of(e,t,n){let{w:i,h:s,center:o,u:l,v:u,n:c,high:f,low:h}=e,g=[],y=[],_=[];function S(b,p,F){let I=g.length/3;return g.push(o.x+b*l.x+p*u.x+F*c.x,o.y+b*l.y+p*u.y+F*c.y,o.z+b*l.z+p*u.z+F*c.z),I}let w=(b,p)=>b.map(F=>S(F.x,F.y,p)),E=[[-i,-s],[i,-s],[i,s],[-i,s]].map(([b,p])=>new K(b,p)),C=w(E,f),A=w(E,h);function x(b,p,F){for(let I=0;I<b.length;I++){let T=(I+1)%b.length;F?y.push(b[I],b[T],p[T],b[I],p[T],p[I]):y.push(b[I],p[I],p[T],b[I],p[T],b[T])}}x(C,A,!1);for(let b=0;b<t;b++){let p=e.holes[b],F=Df(p),{seat:I}=p,T=I?Df({...p,r:p.radius}):F,P=I?.fromTop?T:F,N=I&&!I.fromTop?T:F,L=w(P,p.z1),D=w(N,p.z0);_.push({hole:p,topRing:P,bottomRing:N,above:L,below:D});let z=[L];I&&(I.flat&&I.fromTop&&z.push(w(T,I.shoulder)),z.push(w(F,I.shoulder)),I.flat&&!I.fromTop&&z.push(w(T,I.shoulder))),z.push(D);for(let X=1;X<z.length;X++)x(z[X-1],z[X],!0);if(p.top&&p.bottom)continue;let H=S(p.x,p.y,p.top?p.z0:p.z1);for(let X=0;X<Ro;X++){let Y=(X+1)%Ro;p.top?y.push(H,D[X],D[Y]):y.push(H,L[Y],L[X])}}let m=b=>n?b.map(p=>p.clone().rotateAround(new K,n)):b.slice();for(let b of[!0,!1]){let p=_.filter(({hole:T})=>b?T.top:T.bottom),F=[...b?C:A,...p.flatMap(T=>b?T.above:T.below)],I=Xe.triangulateShape(m(E),p.map(T=>m(b?T.topRing:T.bottomRing)));if(I.length!==F.length+2*p.length-2)return;for(let[T,P,N]of I)y.push(F[T],F[b?P:N],F[b?N:P])}return _x(e.id,g,y)}function _x(e,t,n){let i=t.length/3,s=new Set;for(let g=0;g<n.length;g+=3)for(let y=0;y<3;y++){let _=n[g+y],S=n[g+(y+1)%3],w=_*i+S;if(_===S||s.has(w))return;s.add(w)}for(let g of s)if(!s.has(g%i*i+Math.floor(g/i)))return;let o=new Float64Array(n.length*3),l=new Uint32Array(n.length),u=new Float32Array(o.length),c=new B,f=new B,h=new B;for(let g=0;g<n.length;g+=3){if(c.fromArray(t,n[g]*3),f.fromArray(t,n[g+1]*3),h.fromArray(t,n[g+2]*3),c.toArray(o,g*3),f.toArray(o,g*3+3),h.toArray(o,g*3+6),f.sub(c).cross(h.sub(c)),!(f.lengthSq()>1e-26))return;f.normalize();for(let y=g;y<g+3;y++)l[y]=y,f.toArray(u,y*3)}return{id:e,vertices:o,triangles:l,normals:u,cadCoordinatePrecision:!0,roundPlate:!0}}function ec(e,t=e.holes.length){if(!(t<1||t>e.holes.length))return Of(e,t,0)??Of(e,t,.317)}var vx=32*1024*1024,nc=(e,t,n)=>({key:JSON.stringify([e,t]),stepCount:t.length,output:n});function Sx(e,t,n,i){for(let s of new Set([1,i.holes.length-1,i.holes.length-2,2,3,4,5,6]))s<1||s>=i.holes.length||e(i.holes.slice(0,s).reduce((o,l)=>o+Mx*(l.seat?.flat?2:l.seat?1.5:1),0),()=>{let o=ec(i,s);if(o)return nc(t,n.slice(0,s+1),o)})}var Mx=540*3*40;function bx(e,t,n){let i;for(let s of t){let o=s.bodyFaceColors?.[n];if(o?.length){for(let l of o)if(!l?.fingerprint||l.unresolved||l.brushSubdivision||!Array.isArray(l.ranges)||!l.ranges.length||(i??={array:new Float32Array(e.vertices),count:e.vertices.length/3},If({attributes:{position:i}},l.ranges)!==l.fingerprint))return!1}}return!0}function Bf(e,t){let{features:n}=e,i=new Set,s=[],o=[],l=vx;function u(h,g){h>l||o.length>=48||(l-=h,o.push(g))}if(n.every(h=>!h.cadResult&&(!h.kind||h.kind==="extrusion")))for(let[h,g]of In(n)){if(!g.legacy)continue;let{steps:y}=g;if(y.some(S=>S.volumeParts||S.qrColors||S.faceFilamentSlots))continue;let _=Ff(y);if(_){if(t){if(!t.some(S=>S.key===g.key&&S.output.roundPlate))continue}else{for(let w of y)qi(w);let S=ec(_);if(!S||!bx(S,y,h))continue;s.push(nc(h,y,S))}i.add(h),y.some(S=>S.bodyFaceColors?.[h]?.length)||Sx(u,h,y,_)}}if(t)return{current:t,queue:o};let f=i.size?n.filter(h=>!i.has(h.operation==="new"?h.id:h.target)):n;if(f.length){let h=(g,y,_)=>{let S=_.geometry,w=S.attributes.position.count*36+(S.index?.count??S.attributes.position.count)*4;u(w,()=>{let E=In(f.slice(0,g+1)).get(y);if(E?.legacy)return nc(y,E.steps,Br(y,_,{packed:!0}))})};s.push(...Cf({...e,features:f},void 0,h))}return{current:s,queue:o}}var kf={bytes:67108864,entries:48};function wx(e,t){let{usage:n,quota:i}=e||{};if(!Number.isFinite(n)||!Number.isFinite(i)||n<0||i<0)return kf;let s=Math.max(0,i-n),o=t<=2?64:t<=4?128:256,l=[256,192,128,96,64,32,16,8].find(u=>u<=o&&u*1048576*16<=s)||0;return{bytes:l*1048576,entries:Math.min(320,Math.ceil(l/16)*24)}}var ic,Uf=0;async function sc(e=!1){let t=Date.now();return(e||!ic||t>=Uf)&&(Uf=t+3e4,ic=Kn(()=>globalThis.navigator?.storage?.estimate?.(),150).then(n=>wx(n,globalThis.navigator?.deviceMemory))),ic}var rc;function Ex(){if(!globalThis.indexedDB)throw Error("\u3053\u306E\u74B0\u5883\u3067\u306F\u30D6\u30E9\u30A6\u30B6\u30FC\u306B\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093");return rc??=new Promise((e,t)=>{let n=globalThis.indexedDB.open("forma-display-results",1);n.onupgradeneeded=()=>{for(let i of["rows","usage","options"])n.result.createObjectStore(i)},n.onsuccess=()=>{let i=n.result;i.onversionchange=()=>{i.close(),rc=null},e(i)},n.onerror=()=>t(n.error),n.onblocked=()=>t(Error("\u4FDD\u5B58\u9818\u57DF\u306F\u307B\u304B\u306E\u753B\u9762\u304C\u4F7F\u7528\u4E2D\u3067\u3059"))}).catch(e=>{throw rc=null,e})}async function hn(e,t){let n=await Ex();return new Promise((i,s)=>{let o=n.transaction(["rows","usage","options"],e),l=o.objectStore("rows"),u=o.objectStore("usage"),c=o.objectStore("options"),f,h=c.get("settings");h.onsuccess=()=>{let g=h.result||{enabled:!0,revision:0};t({rows:l,usage:u,options:c,settings:g,done:y=>{f=y}})},o.oncomplete=()=>i(f),o.onabort=()=>s(o.error||Error("\u4FDD\u5B58\u9818\u57DF\u306B\u30A2\u30AF\u30BB\u30B9\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F"))})}var zf=36e5,Lo=(e,t)=>Math.max(0,Math.min(8,e.hits||0)-Math.floor(Math.max(0,t-e.time)/zf));function Vf(e,t,n,i,s=kf){let o=s.bytes-n,l=c=>c.time+zf*Lo(c,i),u=new Set;for(let c of e.filter(f=>f.id!==t).sort((f,h)=>l(h)-l(f)||h.time-f.time))c.bytes<=o&&u.size<s.entries-1&&(o-=c.bytes,u.add(c.id));return u}function Tx(e,t){Kn(()=>hn("readwrite",({usage:n,settings:i})=>{if(!i.enabled||t!==i.revision)return;let s=n.get(e);s.onsuccess=()=>{let o=s.result;if(!o)return;let l=Date.now();n.put({...o,time:l,hits:Math.min(8,Lo(o,l)+1)},e)}}))}function Ax(e,t){let n=new Set(e);return hn("readonly",({rows:i,usage:s,settings:o,done:l})=>{if(!o.enabled||o.revision!==t)return;let u=new Map,c=s.getAll();c.onsuccess=()=>{for(let{clean:f}of c.result)if(Array.isArray(f))for(let h of f)Array.isArray(h)&&n.has(h[0])&&u.set(h[0],{mesh:null,check:h[1]});for(let{id:f}of c.result)if(n.has(f)){let h=i.get(f);h.onsuccess=()=>{h.result&&u.set(f,h.result)}}l(u)}})}async function Px(e,t){let n=await sc(),i=new Map(e.map(o=>[o.key,o])),s=[...i.values()].reduce((o,l)=>o+l.bytes,0);return!(s>0&&s<=n.bytes/2)||i.size>n.entries?!1:hn("readwrite",({rows:o,usage:l,settings:u,done:c})=>{if(!u.enabled||u.revision!==t)return;let f=l.getAll();f.onsuccess=()=>{let h=Date.now(),g=new Map(f.result.map(S=>[S.id,S])),y=f.result.filter(S=>!i.has(S.id)),_=Vf(y,null,s,h,{...n,entries:n.entries-i.size+1});for(let S of y)_.has(S.id)||(l.delete(S.id),o.delete(S.id));for(let{key:S,data:w,bytes:E,reused:C,clean:A}of i.values()){let x=g.get(S),m=C&&x&&w.check===x.check;l.put({id:S,bytes:E,time:h,check:w.check,clean:A,hits:m?Math.min(8,Lo(x,h)+1):0},S),m||o.put(w,S)}c(!0)}})}function Cx(e,t){Kn(()=>hn("readwrite",({usage:n,settings:i})=>{if(!i.enabled||t!==i.revision)return;let s=Date.now(),o=new Set(e),l=n.getAll();l.onsuccess=()=>{for(let u of l.result)o.has(u.id)&&n.put({...u,time:s,hits:Math.min(8,Lo(u,s)+1)},u.id)}}))}var Hf={readMany:Ax,writeMany:Px,promoteMany:Cx,viewportHints:()=>hn("readonly",({usage:e,settings:t,done:n})=>{if(!t.enabled)return;let i=e.getAllKeys(IDBKeyRange.bound("viewport:","viewport;"));i.onsuccess=()=>n(new Set(i.result.map(s=>s.slice(s.lastIndexOf(":")+1))))}),status:async()=>{let e=await sc(!0);return hn("readonly",({usage:t,settings:n,done:i})=>{let s=t.getAll();s.onsuccess=()=>i({...n,limits:e,bytes:s.result.reduce((o,l)=>o+l.bytes,0),count:s.result.length})})},change:({enabled:e,clear:t=!1})=>hn("readwrite",({rows:n,usage:i,options:s,settings:o,done:l})=>{t&&(n.clear(),i.clear());let u={revision:o.revision+1,enabled:e??o.enabled};s.put(u,"settings"),l(u)}),read:e=>hn("readonly",({rows:t,settings:n,done:i})=>{if(!n.enabled)return;let s=t.get(e);s.onsuccess=()=>i({revision:n.revision,data:s.result,reused:()=>Tx(e,n.revision)})}),write:async(e,t,n,i)=>{let s=await sc();if(i>0&&i<=s.bytes/2)return hn("readwrite",({rows:o,usage:l,settings:u,done:c})=>{if(!u.enabled||u.revision!==t)return;let f=l.getAll();f.onsuccess=()=>{let h=Date.now(),g=Vf(f.result,e,i,h,s);for(let y of f.result)y.id!==e&&!g.has(y.id)&&(l.delete(y.id),o.delete(y.id));l.put({id:e,bytes:i,time:h,hits:0},e),o.put(n,e),c(!0)}})}};async function Kn(e,t=300){let n;try{return await Promise.race([e(),new Promise(i=>{n=setTimeout(i,t)})])}catch{return}finally{clearTimeout(n)}}async function No(e){let t=typeof e=="string"?new TextEncoder().encode(e):e,n=await globalThis.crypto.subtle.digest("SHA-256",t);return Array.from(new Uint8Array(n),i=>i.toString(16).padStart(2,"0")).join("")}async function Gf(e,t,n=Hf){if(!e.length||e.some(h=>h.cadResult||h.kind&&h.kind!=="extrusion"))return;let i=[...In(e).entries()].filter(([,h])=>h.legacy);if(!i.length)return;let s="body:"+await No(JSON.stringify([2,t,i.map(([,h])=>h.key)])),o=await n.read(s);if(!o)return;let l=(h,g)=>{let[y,_]=i[h];return g===_.steps.length?_.key:JSON.stringify([y,_.steps.slice(0,g)])};async function u(h){let g=[];for(let{slot:y,length:_,vertices:S,triangles:w,normals:E,precise:C,roundPlate:A}of h){if(!Number.isInteger(y)||!i[y]||!Number.isInteger(_)||_<2||_>i[y][1].steps.length||!(S instanceof Float32Array||S instanceof Float64Array)||S.length%3||!(w instanceof Uint16Array||w instanceof Uint32Array)||w.length%3||E&&(!(E instanceof Float32Array||E instanceof Float64Array)||E.length!==S.length))throw Error("Invalid display record");let x=[y,_,C,!!A];for(let m of[S,w,E])m&&x.push(m.constructor.name,await No(m));g.push(x)}return No(JSON.stringify([s,g]))}async function c(){let h=o.data;if(!h?.items?.length||h.items.length>e.length||await u(h.items)!==h.check)return;let g=new Set(i.map(([,_])=>_.key)),y=h.items.map(({slot:_,length:S,vertices:w,triangles:E,normals:C,precise:A,roundPlate:x})=>{let[m]=i[_],b=l(_,S);return g.delete(b),{key:b,stepCount:S,output:{id:m,vertices:w,triangles:E,...C?{normals:C}:{},...x?{roundPlate:!0}:{},cadCoordinatePrecision:A}}});if(!g.size)return o.reused?.(),y}async function f(h){let g=[],y=0,_=new Set(i.map(([,w])=>w.key));for(let w of[...h].reverse()){let{output:E,stepCount:C}=w,{id:A,vertices:x,triangles:m,normals:b}=E,p=x.byteLength+m.byteLength+(b?.byteLength||0)+256,F=i.findIndex(([I])=>I===A);F<0||!Number.isFinite(p)||y+p>67108864/2||E.faceGroups||E.planarFaces||l(F,C)!==w.key||(g.unshift({slot:F,length:C,vertices:x,triangles:m,normals:b,precise:!!E.cadCoordinatePrecision,roundPlate:!!E.roundPlate}),_.delete(w.key),y+=p)}if(_.size||!g.length)return;let S=await u(g);return n.write(s,o.revision,{items:g,check:S},y)}return{restore:c,save:f}}var oc;function Xf(e,t){e!==oc||!t.length||setTimeout(()=>{if(e===oc){try{let n=t.shift()();n&&self.postMessage({id:e,checkpoint:n},tc([n]))}catch{}Xf(e,t)}},0)}self.onmessage=async({data:{id:e,spec:t}})=>{oc=e;try{let n=t.persist?await Kn(()=>Gf(t.features,fc)):null,i=n&&await Kn(n.restore),{current:s,queue:o}=Bf(t,i),l=i?"reused":n&&await Kn(()=>n.save(s))?"stored":null;self.postMessage({id:e,result:{records:s,reuse:l}},tc(s)),Xf(e,o)}catch(n){self.postMessage({id:e,error:n.message||String(n)})}};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
