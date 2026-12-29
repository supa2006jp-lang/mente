var Xd=Object.create;var fc=Object.defineProperty;var Wd=Object.getOwnPropertyDescriptor;var Yd=Object.getOwnPropertyNames;var qd=Object.getPrototypeOf,Zd=Object.prototype.hasOwnProperty;var Jd=(n,t)=>()=>{try{return t||n((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}};var $d=(n,t,e,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Yd(t))!Zd.call(n,s)&&s!==e&&fc(n,s,{get:()=>t[s],enumerable:!(i=Wd(t,s))||i.enumerable});return n};var Bo=(n,t,e)=>(e=n!=null?Xd(qd(n)):{},$d(t||!n||!n.__esModule?fc(e,"default",{value:n,enumerable:!0}):e,n));var Ns=Jd((G1,Ls)=>{(function(){"use strict";var n={};n.version="6.4.2.2",n.use_lines=!0,n.use_xyz=!1;var t=!1;typeof Ls<"u"&&Ls.exports?(Ls.exports=n,t=!0):(typeof define=="function"&&define.amd&&define(n),typeof document<"u"?window.ClipperLib=n:self.ClipperLib=n);var e;if(t){var i="chrome";e="Netscape"}else{var i=navigator.userAgent.toString().toLowerCase();e=navigator.appName}var s={};i.indexOf("chrome")!=-1&&i.indexOf("chromium")==-1?s.chrome=1:s.chrome=0,i.indexOf("chromium")!=-1?s.chromium=1:s.chromium=0,i.indexOf("safari")!=-1&&i.indexOf("chrome")==-1&&i.indexOf("chromium")==-1?s.safari=1:s.safari=0,i.indexOf("firefox")!=-1?s.firefox=1:s.firefox=0,i.indexOf("firefox/17")!=-1?s.firefox17=1:s.firefox17=0,i.indexOf("firefox/15")!=-1?s.firefox15=1:s.firefox15=0,i.indexOf("firefox/3")!=-1?s.firefox3=1:s.firefox3=0,i.indexOf("opera")!=-1?s.opera=1:s.opera=0,i.indexOf("msie 10")!=-1?s.msie10=1:s.msie10=0,i.indexOf("msie 9")!=-1?s.msie9=1:s.msie9=0,i.indexOf("msie 8")!=-1?s.msie8=1:s.msie8=0,i.indexOf("msie 7")!=-1?s.msie7=1:s.msie7=0,i.indexOf("msie ")!=-1?s.msie=1:s.msie=0,n.biginteger_used=null;var o,a=0xdeadbeefcafe,u=(a&16777215)==15715070;function c(r,l,f){n.biginteger_used=1,r!=null&&(typeof r=="number"&&typeof l>"u"?this.fromInt(r):typeof r=="number"?this.fromNumber(r,l,f):l==null&&typeof r!="string"?this.fromString(r,256):this.fromString(r,l))}function p(){return new c(null,void 0,void 0)}function h(r,l,f,v,M,R){for(;--R>=0;){var O=l*this[r++]+f[v]+M;M=Math.floor(O/67108864),f[v++]=O&67108863}return M}function d(r,l,f,v,M,R){for(var O=l&32767,U=l>>15;--R>=0;){var k=this[r]&32767,V=this[r++]>>15,W=U*k+V*O;k=O*k+((W&32767)<<15)+f[v]+(M&1073741823),M=(k>>>30)+(W>>>15)+U*V+(M>>>30),f[v++]=k&1073741823}return M}function y(r,l,f,v,M,R){for(var O=l&16383,U=l>>14;--R>=0;){var k=this[r]&16383,V=this[r++]>>14,W=U*k+V*O;k=O*k+((W&16383)<<14)+f[v]+M,M=(k>>28)+(W>>14)+U*V,f[v++]=k&268435455}return M}u&&e=="Microsoft Internet Explorer"?(c.prototype.am=d,o=30):u&&e!="Netscape"?(c.prototype.am=h,o=26):(c.prototype.am=y,o=28),c.prototype.DB=o,c.prototype.DM=(1<<o)-1,c.prototype.DV=1<<o;var _=52;c.prototype.FV=Math.pow(2,_),c.prototype.F1=_-o,c.prototype.F2=2*o-_;var S="0123456789abcdefghijklmnopqrstuvwxyz",w=new Array,E,C;for(E=48,C=0;C<=9;++C)w[E++]=C;for(E=97,C=10;C<36;++C)w[E++]=C;for(E=65,C=10;C<36;++C)w[E++]=C;function A(r){return S.charAt(r)}function x(r,l){var f=w[r.charCodeAt(l)];return f??-1}function g(r){for(var l=this.t-1;l>=0;--l)r[l]=this[l];r.t=this.t,r.s=this.s}function b(r){this.t=1,this.s=r<0?-1:0,r>0?this[0]=r:r<-1?this[0]=r+this.DV:this.t=0}function m(r){var l=p();return l.fromInt(r),l}function F(r,l){var f;if(l==16)f=4;else if(l==8)f=3;else if(l==256)f=8;else if(l==2)f=1;else if(l==32)f=5;else if(l==4)f=2;else{this.fromRadix(r,l);return}this.t=0,this.s=0;for(var v=r.length,M=!1,R=0;--v>=0;){var O=f==8?r[v]&255:x(r,v);if(O<0){r.charAt(v)=="-"&&(M=!0);continue}M=!1,R==0?this[this.t++]=O:R+f>this.DB?(this[this.t-1]|=(O&(1<<this.DB-R)-1)<<R,this[this.t++]=O>>this.DB-R):this[this.t-1]|=O<<R,R+=f,R>=this.DB&&(R-=this.DB)}f==8&&(r[0]&128)!=0&&(this.s=-1,R>0&&(this[this.t-1]|=(1<<this.DB-R)-1<<R)),this.clamp(),M&&c.ZERO.subTo(this,this)}function I(){for(var r=this.s&this.DM;this.t>0&&this[this.t-1]==r;)--this.t}function T(r){if(this.s<0)return"-"+this.negate().toString(r);var l;if(r==16)l=4;else if(r==8)l=3;else if(r==2)l=1;else if(r==32)l=5;else if(r==4)l=2;else return this.toRadix(r);var f=(1<<l)-1,v,M=!1,R="",O=this.t,U=this.DB-O*this.DB%l;if(O-- >0)for(U<this.DB&&(v=this[O]>>U)>0&&(M=!0,R=A(v));O>=0;)U<l?(v=(this[O]&(1<<U)-1)<<l-U,v|=this[--O]>>(U+=this.DB-l)):(v=this[O]>>(U-=l)&f,U<=0&&(U+=this.DB,--O)),v>0&&(M=!0),M&&(R+=A(v));return M?R:"0"}function P(){var r=p();return c.ZERO.subTo(this,r),r}function N(){return this.s<0?this.negate():this}function L(r){var l=this.s-r.s;if(l!=0)return l;var f=this.t;if(l=f-r.t,l!=0)return this.s<0?-l:l;for(;--f>=0;)if((l=this[f]-r[f])!=0)return l;return 0}function D(r){var l=1,f;return(f=r>>>16)!=0&&(r=f,l+=16),(f=r>>8)!=0&&(r=f,l+=8),(f=r>>4)!=0&&(r=f,l+=4),(f=r>>2)!=0&&(r=f,l+=2),(f=r>>1)!=0&&(r=f,l+=1),l}function z(){return this.t<=0?0:this.DB*(this.t-1)+D(this[this.t-1]^this.s&this.DM)}function H(r,l){var f;for(f=this.t-1;f>=0;--f)l[f+r]=this[f];for(f=r-1;f>=0;--f)l[f]=0;l.t=this.t+r,l.s=this.s}function X(r,l){for(var f=r;f<this.t;++f)l[f-r]=this[f];l.t=Math.max(this.t-r,0),l.s=this.s}function Y(r,l){var f=r%this.DB,v=this.DB-f,M=(1<<v)-1,R=Math.floor(r/this.DB),O=this.s<<f&this.DM,U;for(U=this.t-1;U>=0;--U)l[U+R+1]=this[U]>>v|O,O=(this[U]&M)<<f;for(U=R-1;U>=0;--U)l[U]=0;l[R]=O,l.t=this.t+R+1,l.s=this.s,l.clamp()}function q(r,l){l.s=this.s;var f=Math.floor(r/this.DB);if(f>=this.t){l.t=0;return}var v=r%this.DB,M=this.DB-v,R=(1<<v)-1;l[0]=this[f]>>v;for(var O=f+1;O<this.t;++O)l[O-f-1]|=(this[O]&R)<<M,l[O-f]=this[O]>>v;v>0&&(l[this.t-f-1]|=(this.s&R)<<M),l.t=this.t-f,l.clamp()}function J(r,l){for(var f=0,v=0,M=Math.min(r.t,this.t);f<M;)v+=this[f]-r[f],l[f++]=v&this.DM,v>>=this.DB;if(r.t<this.t){for(v-=r.s;f<this.t;)v+=this[f],l[f++]=v&this.DM,v>>=this.DB;v+=this.s}else{for(v+=this.s;f<r.t;)v-=r[f],l[f++]=v&this.DM,v>>=this.DB;v-=r.s}l.s=v<0?-1:0,v<-1?l[f++]=this.DV+v:v>0&&(l[f++]=v),l.t=f,l.clamp()}function lt(r,l){var f=this.abs(),v=r.abs(),M=f.t;for(l.t=M+v.t;--M>=0;)l[M]=0;for(M=0;M<v.t;++M)l[M+f.t]=f.am(0,v[M],l,M,0,f.t);l.s=0,l.clamp(),this.s!=r.s&&c.ZERO.subTo(l,l)}function j(r){for(var l=this.abs(),f=r.t=2*l.t;--f>=0;)r[f]=0;for(f=0;f<l.t-1;++f){var v=l.am(f,l[f],r,2*f,0,1);(r[f+l.t]+=l.am(f+1,2*l[f],r,2*f+1,v,l.t-f-1))>=l.DV&&(r[f+l.t]-=l.DV,r[f+l.t+1]=1)}r.t>0&&(r[r.t-1]+=l.am(f,l[f],r,2*f,0,1)),r.s=0,r.clamp()}function tt(r,l,f){var v=r.abs();if(!(v.t<=0)){var M=this.abs();if(M.t<v.t){l?.fromInt(0),f!=null&&this.copyTo(f);return}f==null&&(f=p());var R=p(),O=this.s,U=r.s,k=this.DB-D(v[v.t-1]);k>0?(v.lShiftTo(k,R),M.lShiftTo(k,f)):(v.copyTo(R),M.copyTo(f));var V=R.t,W=R[V-1];if(W!=0){var G=W*(1<<this.F1)+(V>1?R[V-2]>>this.F2:0),Z=this.FV/G,it=(1<<this.F1)/G,pt=1<<this.F2,mt=f.t,Dt=mt-V,de=l??p();for(R.dlShiftTo(Dt,de),f.compareTo(de)>=0&&(f[f.t++]=1,f.subTo(de,f)),c.ONE.dlShiftTo(V,de),de.subTo(R,R);R.t<V;)R[R.t++]=0;for(;--Dt>=0;){var He=f[--mt]==W?this.DM:Math.floor(f[mt]*Z+(f[mt-1]+pt)*it);if((f[mt]+=R.am(0,He,f,Dt,0,V))<He)for(R.dlShiftTo(Dt,de),f.subTo(de,f);f[mt]<--He;)f.subTo(de,f)}l!=null&&(f.drShiftTo(V,l),O!=U&&c.ZERO.subTo(l,l)),f.t=V,f.clamp(),k>0&&f.rShiftTo(k,f),O<0&&c.ZERO.subTo(f,f)}}}function rt(r){var l=p();return this.abs().divRemTo(r,null,l),this.s<0&&l.compareTo(c.ZERO)>0&&r.subTo(l,l),l}function Q(r){this.m=r}function et(r){return r.s<0||r.compareTo(this.m)>=0?r.mod(this.m):r}function wt(r){return r}function ht(r){r.divRemTo(this.m,null,r)}function ct(r,l,f){r.multiplyTo(l,f),this.reduce(f)}function nt(r,l){r.squareTo(l),this.reduce(l)}Q.prototype.convert=et,Q.prototype.revert=wt,Q.prototype.reduce=ht,Q.prototype.mulTo=ct,Q.prototype.sqrTo=nt;function ot(){if(this.t<1)return 0;var r=this[0];if((r&1)==0)return 0;var l=r&3;return l=l*(2-(r&15)*l)&15,l=l*(2-(r&255)*l)&255,l=l*(2-((r&65535)*l&65535))&65535,l=l*(2-r*l%this.DV)%this.DV,l>0?this.DV-l:-l}function st(r){this.m=r,this.mp=r.invDigit(),this.mpl=this.mp&32767,this.mph=this.mp>>15,this.um=(1<<r.DB-15)-1,this.mt2=2*r.t}function $t(r){var l=p();return r.abs().dlShiftTo(this.m.t,l),l.divRemTo(this.m,null,l),r.s<0&&l.compareTo(c.ZERO)>0&&this.m.subTo(l,l),l}function Et(r){var l=p();return r.copyTo(l),this.reduce(l),l}function xt(r){for(;r.t<=this.mt2;)r[r.t++]=0;for(var l=0;l<this.m.t;++l){var f=r[l]&32767,v=f*this.mpl+((f*this.mph+(r[l]>>15)*this.mpl&this.um)<<15)&r.DM;for(f=l+this.m.t,r[f]+=this.m.am(0,v,r,l,0,this.m.t);r[f]>=r.DV;)r[f]-=r.DV,r[++f]++}r.clamp(),r.drShiftTo(this.m.t,r),r.compareTo(this.m)>=0&&r.subTo(this.m,r)}function _t(r,l){r.squareTo(l),this.reduce(l)}function vt(r,l,f){r.multiplyTo(l,f),this.reduce(f)}st.prototype.convert=$t,st.prototype.revert=Et,st.prototype.reduce=xt,st.prototype.mulTo=vt,st.prototype.sqrTo=_t;function St(){return(this.t>0?this[0]&1:this.s)==0}function Je(r,l){if(r>4294967295||r<1)return c.ONE;var f=p(),v=p(),M=l.convert(this),R=D(r)-1;for(M.copyTo(f);--R>=0;)if(l.sqrTo(f,v),(r&1<<R)>0)l.mulTo(v,M,f);else{var O=f;f=v,v=O}return l.revert(f)}function Rt(r,l){var f;return r<256||l.isEven()?f=new Q(l):f=new st(l),this.exp(r,f)}c.prototype.copyTo=g,c.prototype.fromInt=b,c.prototype.fromString=F,c.prototype.clamp=I,c.prototype.dlShiftTo=H,c.prototype.drShiftTo=X,c.prototype.lShiftTo=Y,c.prototype.rShiftTo=q,c.prototype.subTo=J,c.prototype.multiplyTo=lt,c.prototype.squareTo=j,c.prototype.divRemTo=tt,c.prototype.invDigit=ot,c.prototype.isEven=St,c.prototype.exp=Je,c.prototype.toString=T,c.prototype.negate=P,c.prototype.abs=N,c.prototype.compareTo=L,c.prototype.bitLength=z,c.prototype.mod=rt,c.prototype.modPowInt=Rt,c.ZERO=m(0),c.ONE=m(1);function It(){var r=p();return this.copyTo(r),r}function Ut(){if(this.s<0){if(this.t==1)return this[0]-this.DV;if(this.t==0)return-1}else{if(this.t==1)return this[0];if(this.t==0)return 0}return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function kt(){return this.t==0?this.s:this[0]<<24>>24}function zt(){return this.t==0?this.s:this[0]<<16>>16}function Ln(r){return Math.floor(Math.LN2*this.DB/Math.log(r))}function Vt(){return this.s<0?-1:this.t<=0||this.t==1&&this[0]<=0?0:1}function Ht(r){if(r==null&&(r=10),this.signum()==0||r<2||r>36)return"0";var l=this.chunkSize(r),f=Math.pow(r,l),v=m(f),M=p(),R=p(),O="";for(this.divRemTo(v,M,R);M.signum()>0;)O=(f+R.intValue()).toString(r).substr(1)+O,M.divRemTo(v,M,R);return R.intValue().toString(r)+O}function Gt(r,l){this.fromInt(0),l==null&&(l=10);for(var f=this.chunkSize(l),v=Math.pow(l,f),M=!1,R=0,O=0,U=0;U<r.length;++U){var k=x(r,U);if(k<0){r.charAt(U)=="-"&&this.signum()==0&&(M=!0);continue}O=l*O+k,++R>=f&&(this.dMultiply(v),this.dAddOffset(O,0),R=0,O=0)}R>0&&(this.dMultiply(Math.pow(l,R)),this.dAddOffset(O,0)),M&&c.ZERO.subTo(this,this)}function Xt(r,l,f){if(typeof l=="number")if(r<2)this.fromInt(1);else for(this.fromNumber(r,f),this.testBit(r-1)||this.bitwiseTo(c.ONE.shiftLeft(r-1),Fo,this),this.isEven()&&this.dAddOffset(1,0);!this.isProbablePrime(l);)this.dAddOffset(2,0),this.bitLength()>r&&this.subTo(c.ONE.shiftLeft(r-1),this);else{var v=new Array,M=r&7;v.length=(r>>3)+1,l.nextBytes(v),M>0?v[0]&=(1<<M)-1:v[0]=0,this.fromString(v,256)}}function Wt(){var r=this.t,l=new Array;l[0]=this.s;var f=this.DB-r*this.DB%8,v,M=0;if(r-- >0)for(f<this.DB&&(v=this[r]>>f)!=(this.s&this.DM)>>f&&(l[M++]=v|this.s<<this.DB-f);r>=0;)f<8?(v=(this[r]&(1<<f)-1)<<8-f,v|=this[--r]>>(f+=this.DB-8)):(v=this[r]>>(f-=8)&255,f<=0&&(f+=this.DB,--r)),(v&128)!=0&&(v|=-256),M==0&&(this.s&128)!=(v&128)&&++M,(M>0||v!=this.s)&&(l[M++]=v);return l}function Do(r){return this.compareTo(r)==0}function Oo(r){return this.compareTo(r)<0?this:r}function Ur(r){return this.compareTo(r)>0?this:r}function qf(r,l,f){var v,M,R=Math.min(r.t,this.t);for(v=0;v<R;++v)f[v]=l(this[v],r[v]);if(r.t<this.t){for(M=r.s&this.DM,v=R;v<this.t;++v)f[v]=l(this[v],M);f.t=this.t}else{for(M=this.s&this.DM,v=R;v<r.t;++v)f[v]=l(M,r[v]);f.t=r.t}f.s=l(this.s,r.s),f.clamp()}function Zf(r,l){return r&l}function Jf(r){var l=p();return this.bitwiseTo(r,Zf,l),l}function Fo(r,l){return r|l}function $f(r){var l=p();return this.bitwiseTo(r,Fo,l),l}function lc(r,l){return r^l}function Kf(r){var l=p();return this.bitwiseTo(r,lc,l),l}function cc(r,l){return r&~l}function jf(r){var l=p();return this.bitwiseTo(r,cc,l),l}function Qf(){for(var r=p(),l=0;l<this.t;++l)r[l]=this.DM&~this[l];return r.t=this.t,r.s=~this.s,r}function td(r){var l=p();return r<0?this.rShiftTo(-r,l):this.lShiftTo(r,l),l}function ed(r){var l=p();return r<0?this.lShiftTo(-r,l):this.rShiftTo(r,l),l}function nd(r){if(r==0)return-1;var l=0;return(r&65535)==0&&(r>>=16,l+=16),(r&255)==0&&(r>>=8,l+=8),(r&15)==0&&(r>>=4,l+=4),(r&3)==0&&(r>>=2,l+=2),(r&1)==0&&++l,l}function id(){for(var r=0;r<this.t;++r)if(this[r]!=0)return r*this.DB+nd(this[r]);return this.s<0?this.t*this.DB:-1}function rd(r){for(var l=0;r!=0;)r&=r-1,++l;return l}function sd(){for(var r=0,l=this.s&this.DM,f=0;f<this.t;++f)r+=rd(this[f]^l);return r}function od(r){var l=Math.floor(r/this.DB);return l>=this.t?this.s!=0:(this[l]&1<<r%this.DB)!=0}function ad(r,l){var f=c.ONE.shiftLeft(r);return this.bitwiseTo(f,l,f),f}function ld(r){return this.changeBit(r,Fo)}function cd(r){return this.changeBit(r,cc)}function ud(r){return this.changeBit(r,lc)}function hd(r,l){for(var f=0,v=0,M=Math.min(r.t,this.t);f<M;)v+=this[f]+r[f],l[f++]=v&this.DM,v>>=this.DB;if(r.t<this.t){for(v+=r.s;f<this.t;)v+=this[f],l[f++]=v&this.DM,v>>=this.DB;v+=this.s}else{for(v+=this.s;f<r.t;)v+=r[f],l[f++]=v&this.DM,v>>=this.DB;v+=r.s}l.s=v<0?-1:0,v>0?l[f++]=v:v<-1&&(l[f++]=this.DV+v),l.t=f,l.clamp()}function fd(r){var l=p();return this.addTo(r,l),l}function dd(r){var l=p();return this.subTo(r,l),l}function pd(r){var l=p();return this.multiplyTo(r,l),l}function md(){var r=p();return this.squareTo(r),r}function gd(r){var l=p();return this.divRemTo(r,l,null),l}function yd(r){var l=p();return this.divRemTo(r,null,l),l}function xd(r){var l=p(),f=p();return this.divRemTo(r,l,f),new Array(l,f)}function _d(r){this[this.t]=this.am(0,r-1,this,0,0,this.t),++this.t,this.clamp()}function vd(r,l){if(r!=0){for(;this.t<=l;)this[this.t++]=0;for(this[l]+=r;this[l]>=this.DV;)this[l]-=this.DV,++l>=this.t&&(this[this.t++]=0),++this[l]}}function Zi(){}function uc(r){return r}function Sd(r,l,f){r.multiplyTo(l,f)}function Md(r,l){r.squareTo(l)}Zi.prototype.convert=uc,Zi.prototype.revert=uc,Zi.prototype.mulTo=Sd,Zi.prototype.sqrTo=Md;function bd(r){return this.exp(r,new Zi)}function wd(r,l,f){var v=Math.min(this.t+r.t,l);for(f.s=0,f.t=v;v>0;)f[--v]=0;var M;for(M=f.t-this.t;v<M;++v)f[v+this.t]=this.am(0,r[v],f,v,0,this.t);for(M=Math.min(r.t,l);v<M;++v)this.am(0,r[v],f,v,0,l-v);f.clamp()}function Ed(r,l,f){--l;var v=f.t=this.t+r.t-l;for(f.s=0;--v>=0;)f[v]=0;for(v=Math.max(l-this.t,0);v<r.t;++v)f[this.t+v-l]=this.am(l-v,r[v],f,0,0,this.t+v-l);f.clamp(),f.drShiftTo(1,f)}function jn(r){this.r2=p(),this.q3=p(),c.ONE.dlShiftTo(2*r.t,this.r2),this.mu=this.r2.divide(r),this.m=r}function Td(r){if(r.s<0||r.t>2*this.m.t)return r.mod(this.m);if(r.compareTo(this.m)<0)return r;var l=p();return r.copyTo(l),this.reduce(l),l}function Ad(r){return r}function Pd(r){for(r.drShiftTo(this.m.t-1,this.r2),r.t>this.m.t+1&&(r.t=this.m.t+1,r.clamp()),this.mu.multiplyUpperTo(this.r2,this.m.t+1,this.q3),this.m.multiplyLowerTo(this.q3,this.m.t+1,this.r2);r.compareTo(this.r2)<0;)r.dAddOffset(1,this.m.t+1);for(r.subTo(this.r2,r);r.compareTo(this.m)>=0;)r.subTo(this.m,r)}function Cd(r,l){r.squareTo(l),this.reduce(l)}function Id(r,l,f){r.multiplyTo(l,f),this.reduce(f)}jn.prototype.convert=Td,jn.prototype.revert=Ad,jn.prototype.reduce=Pd,jn.prototype.mulTo=Id,jn.prototype.sqrTo=Cd;function Rd(r,l){var f=r.bitLength(),v,M=m(1),R;if(f<=0)return M;f<18?v=1:f<48?v=3:f<144?v=4:f<768?v=5:v=6,f<8?R=new Q(l):l.isEven()?R=new jn(l):R=new st(l);var O=new Array,U=3,k=v-1,V=(1<<v)-1;if(O[1]=R.convert(this),v>1){var W=p();for(R.sqrTo(O[1],W);U<=V;)O[U]=p(),R.mulTo(W,O[U-2],O[U]),U+=2}var G=r.t-1,Z,it=!0,pt=p(),mt;for(f=D(r[G])-1;G>=0;){for(f>=k?Z=r[G]>>f-k&V:(Z=(r[G]&(1<<f+1)-1)<<k-f,G>0&&(Z|=r[G-1]>>this.DB+f-k)),U=v;(Z&1)==0;)Z>>=1,--U;if((f-=U)<0&&(f+=this.DB,--G),it)O[Z].copyTo(M),it=!1;else{for(;U>1;)R.sqrTo(M,pt),R.sqrTo(pt,M),U-=2;U>0?R.sqrTo(M,pt):(mt=M,M=pt,pt=mt),R.mulTo(pt,O[Z],M)}for(;G>=0&&(r[G]&1<<f)==0;)R.sqrTo(M,pt),mt=M,M=pt,pt=mt,--f<0&&(f=this.DB-1,--G)}return R.revert(M)}function Ld(r){var l=this.s<0?this.negate():this.clone(),f=r.s<0?r.negate():r.clone();if(l.compareTo(f)<0){var v=l;l=f,f=v}var M=l.getLowestSetBit(),R=f.getLowestSetBit();if(R<0)return l;for(M<R&&(R=M),R>0&&(l.rShiftTo(R,l),f.rShiftTo(R,f));l.signum()>0;)(M=l.getLowestSetBit())>0&&l.rShiftTo(M,l),(M=f.getLowestSetBit())>0&&f.rShiftTo(M,f),l.compareTo(f)>=0?(l.subTo(f,l),l.rShiftTo(1,l)):(f.subTo(l,f),f.rShiftTo(1,f));return R>0&&f.lShiftTo(R,f),f}function Nd(r){if(r<=0)return 0;var l=this.DV%r,f=this.s<0?r-1:0;if(this.t>0)if(l==0)f=this[0]%r;else for(var v=this.t-1;v>=0;--v)f=(l*f+this[v])%r;return f}function Dd(r){var l=r.isEven();if(this.isEven()&&l||r.signum()==0)return c.ZERO;for(var f=r.clone(),v=this.clone(),M=m(1),R=m(0),O=m(0),U=m(1);f.signum()!=0;){for(;f.isEven();)f.rShiftTo(1,f),l?((!M.isEven()||!R.isEven())&&(M.addTo(this,M),R.subTo(r,R)),M.rShiftTo(1,M)):R.isEven()||R.subTo(r,R),R.rShiftTo(1,R);for(;v.isEven();)v.rShiftTo(1,v),l?((!O.isEven()||!U.isEven())&&(O.addTo(this,O),U.subTo(r,U)),O.rShiftTo(1,O)):U.isEven()||U.subTo(r,U),U.rShiftTo(1,U);f.compareTo(v)>=0?(f.subTo(v,f),l&&M.subTo(O,M),R.subTo(U,R)):(v.subTo(f,v),l&&O.subTo(M,O),U.subTo(R,U))}if(v.compareTo(c.ONE)!=0)return c.ZERO;if(U.compareTo(r)>=0)return U.subtract(r);if(U.signum()<0)U.addTo(r,U);else return U;return U.signum()<0?U.add(r):U}var le=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,317,331,337,347,349,353,359,367,373,379,383,389,397,401,409,419,421,431,433,439,443,449,457,461,463,467,479,487,491,499,503,509,521,523,541,547,557,563,569,571,577,587,593,599,601,607,613,617,619,631,641,643,647,653,659,661,673,677,683,691,701,709,719,727,733,739,743,751,757,761,769,773,787,797,809,811,821,823,827,829,839,853,857,859,863,877,881,883,887,907,911,919,929,937,941,947,953,967,971,977,983,991,997],Od=(1<<26)/le[le.length-1];function Fd(r){var l,f=this.abs();if(f.t==1&&f[0]<=le[le.length-1]){for(l=0;l<le.length;++l)if(f[0]==le[l])return!0;return!1}if(f.isEven())return!1;for(l=1;l<le.length;){for(var v=le[l],M=l+1;M<le.length&&v<Od;)v*=le[M++];for(v=f.modInt(v);l<M;)if(v%le[l++]==0)return!1}return f.millerRabin(r)}function Bd(r){var l=this.subtract(c.ONE),f=l.getLowestSetBit();if(f<=0)return!1;var v=l.shiftRight(f);r=r+1>>1,r>le.length&&(r=le.length);for(var M=p(),R=0;R<r;++R){M.fromInt(le[Math.floor(Math.random()*le.length)]);var O=M.modPow(v,this);if(O.compareTo(c.ONE)!=0&&O.compareTo(l)!=0){for(var U=1;U++<f&&O.compareTo(l)!=0;)if(O=O.modPowInt(2,this),O.compareTo(c.ONE)==0)return!1;if(O.compareTo(l)!=0)return!1}}return!0}c.prototype.chunkSize=Ln,c.prototype.toRadix=Ht,c.prototype.fromRadix=Gt,c.prototype.fromNumber=Xt,c.prototype.bitwiseTo=qf,c.prototype.changeBit=ad,c.prototype.addTo=hd,c.prototype.dMultiply=_d,c.prototype.dAddOffset=vd,c.prototype.multiplyLowerTo=wd,c.prototype.multiplyUpperTo=Ed,c.prototype.modInt=Nd,c.prototype.millerRabin=Bd,c.prototype.clone=It,c.prototype.intValue=Ut,c.prototype.byteValue=kt,c.prototype.shortValue=zt,c.prototype.signum=Vt,c.prototype.toByteArray=Wt,c.prototype.equals=Do,c.prototype.min=Oo,c.prototype.max=Ur,c.prototype.and=Jf,c.prototype.or=$f,c.prototype.xor=Kf,c.prototype.andNot=jf,c.prototype.not=Qf,c.prototype.shiftLeft=td,c.prototype.shiftRight=ed,c.prototype.getLowestSetBit=id,c.prototype.bitCount=sd,c.prototype.testBit=od,c.prototype.setBit=ld,c.prototype.clearBit=cd,c.prototype.flipBit=ud,c.prototype.add=fd,c.prototype.subtract=dd,c.prototype.multiply=pd,c.prototype.divide=gd,c.prototype.remainder=yd,c.prototype.divideAndRemainder=xd,c.prototype.modPow=Rd,c.prototype.modInverse=Dd,c.prototype.pow=bd,c.prototype.gcd=Ld,c.prototype.isProbablePrime=Fd,c.prototype.square=md;var dt=c;dt.prototype.IsNegative=function(){return this.compareTo(dt.ZERO)==-1},dt.op_Equality=function(r,l){return r.compareTo(l)==0},dt.op_Inequality=function(r,l){return r.compareTo(l)!=0},dt.op_GreaterThan=function(r,l){return r.compareTo(l)>0},dt.op_LessThan=function(r,l){return r.compareTo(l)<0},dt.op_Addition=function(r,l){return new dt(r,void 0,void 0).add(new dt(l,void 0,void 0))},dt.op_Subtraction=function(r,l){return new dt(r,void 0,void 0).subtract(new dt(l,void 0,void 0))},dt.Int128Mul=function(r,l){return new dt(r,void 0,void 0).multiply(new dt(l,void 0,void 0))},dt.op_Division=function(r,l){return r.divide(l)},dt.prototype.ToDouble=function(){return parseFloat(this.toString())};var hc=function(r,l){var f;if(typeof Object.getOwnPropertyNames>"u"){for(f in l.prototype)(typeof r.prototype[f]>"u"||r.prototype[f]===Object.prototype[f])&&(r.prototype[f]=l.prototype[f]);for(f in l)typeof r[f]>"u"&&(r[f]=l[f]);r.$baseCtor=l}else{for(var v=Object.getOwnPropertyNames(l.prototype),M=0;M<v.length;M++)typeof Object.getOwnPropertyDescriptor(r.prototype,v[M])>"u"&&Object.defineProperty(r.prototype,v[M],Object.getOwnPropertyDescriptor(l.prototype,v[M]));for(f in l)typeof r[f]>"u"&&(r[f]=l[f]);r.$baseCtor=l}};n.Path=function(){return[]},n.Path.prototype.push=Array.prototype.push,n.Paths=function(){return[]},n.Paths.prototype.push=Array.prototype.push,n.DoublePoint=function(){var r=arguments;this.X=0,this.Y=0,r.length===1?(this.X=r[0].X,this.Y=r[0].Y):r.length===2&&(this.X=r[0],this.Y=r[1])},n.DoublePoint0=function(){this.X=0,this.Y=0},n.DoublePoint0.prototype=n.DoublePoint.prototype,n.DoublePoint1=function(r){this.X=r.X,this.Y=r.Y},n.DoublePoint1.prototype=n.DoublePoint.prototype,n.DoublePoint2=function(r,l){this.X=r,this.Y=l},n.DoublePoint2.prototype=n.DoublePoint.prototype,n.PolyNode=function(){this.m_Parent=null,this.m_polygon=new n.Path,this.m_Index=0,this.m_jointype=0,this.m_endtype=0,this.m_Childs=[],this.IsOpen=!1},n.PolyNode.prototype.IsHoleNode=function(){for(var r=!0,l=this.m_Parent;l!==null;)r=!r,l=l.m_Parent;return r},n.PolyNode.prototype.ChildCount=function(){return this.m_Childs.length},n.PolyNode.prototype.Contour=function(){return this.m_polygon},n.PolyNode.prototype.AddChild=function(r){var l=this.m_Childs.length;this.m_Childs.push(r),r.m_Parent=this,r.m_Index=l},n.PolyNode.prototype.GetNext=function(){return this.m_Childs.length>0?this.m_Childs[0]:this.GetNextSiblingUp()},n.PolyNode.prototype.GetNextSiblingUp=function(){return this.m_Parent===null?null:this.m_Index===this.m_Parent.m_Childs.length-1?this.m_Parent.GetNextSiblingUp():this.m_Parent.m_Childs[this.m_Index+1]},n.PolyNode.prototype.Childs=function(){return this.m_Childs},n.PolyNode.prototype.Parent=function(){return this.m_Parent},n.PolyNode.prototype.IsHole=function(){return this.IsHoleNode()},n.PolyTree=function(){this.m_AllPolys=[],n.PolyNode.call(this)},n.PolyTree.prototype.Clear=function(){for(var r=0,l=this.m_AllPolys.length;r<l;r++)this.m_AllPolys[r]=null;this.m_AllPolys.length=0,this.m_Childs.length=0},n.PolyTree.prototype.GetFirst=function(){return this.m_Childs.length>0?this.m_Childs[0]:null},n.PolyTree.prototype.Total=function(){var r=this.m_AllPolys.length;return r>0&&this.m_Childs[0]!==this.m_AllPolys[0]&&r--,r},hc(n.PolyTree,n.PolyNode),n.Math_Abs_Int64=n.Math_Abs_Int32=n.Math_Abs_Double=function(r){return Math.abs(r)},n.Math_Max_Int32_Int32=function(r,l){return Math.max(r,l)},s.msie||s.opera||s.safari?n.Cast_Int32=function(r){return r|0}:n.Cast_Int32=function(r){return~~r},typeof Number.toInteger>"u"&&(Number.toInteger=null),s.chrome?n.Cast_Int64=function(r){return r<-2147483648||r>2147483647?r<0?Math.ceil(r):Math.floor(r):~~r}:s.firefox&&typeof Number.toInteger=="function"?n.Cast_Int64=function(r){return Number.toInteger(r)}:s.msie7||s.msie8?n.Cast_Int64=function(r){return parseInt(r,10)}:s.msie?n.Cast_Int64=function(r){return r<-2147483648||r>2147483647?r<0?Math.ceil(r):Math.floor(r):r|0}:n.Cast_Int64=function(r){return r<0?Math.ceil(r):Math.floor(r)},n.Clear=function(r){r.length=0},n.PI=3.141592653589793,n.PI2=2*3.141592653589793,n.IntPoint=function(){var r=arguments,l=r.length;if(this.X=0,this.Y=0,n.use_xyz)if(this.Z=0,l===3)this.X=r[0],this.Y=r[1],this.Z=r[2];else if(l===2)this.X=r[0],this.Y=r[1],this.Z=0;else if(l===1)if(r[0]instanceof n.DoublePoint){var f=r[0];this.X=n.Clipper.Round(f.X),this.Y=n.Clipper.Round(f.Y),this.Z=0}else{var v=r[0];typeof v.Z>"u"&&(v.Z=0),this.X=v.X,this.Y=v.Y,this.Z=v.Z}else this.X=0,this.Y=0,this.Z=0;else if(l===2)this.X=r[0],this.Y=r[1];else if(l===1)if(r[0]instanceof n.DoublePoint){var f=r[0];this.X=n.Clipper.Round(f.X),this.Y=n.Clipper.Round(f.Y)}else{var v=r[0];this.X=v.X,this.Y=v.Y}else this.X=0,this.Y=0},n.IntPoint.op_Equality=function(r,l){return r.X===l.X&&r.Y===l.Y},n.IntPoint.op_Inequality=function(r,l){return r.X!==l.X||r.Y!==l.Y},n.IntPoint0=function(){this.X=0,this.Y=0,n.use_xyz&&(this.Z=0)},n.IntPoint0.prototype=n.IntPoint.prototype,n.IntPoint1=function(r){this.X=r.X,this.Y=r.Y,n.use_xyz&&(typeof r.Z>"u"?this.Z=0:this.Z=r.Z)},n.IntPoint1.prototype=n.IntPoint.prototype,n.IntPoint1dp=function(r){this.X=n.Clipper.Round(r.X),this.Y=n.Clipper.Round(r.Y),n.use_xyz&&(this.Z=0)},n.IntPoint1dp.prototype=n.IntPoint.prototype,n.IntPoint2=function(r,l,f){this.X=r,this.Y=l,n.use_xyz&&(typeof f>"u"?this.Z=0:this.Z=f)},n.IntPoint2.prototype=n.IntPoint.prototype,n.IntRect=function(){var r=arguments,l=r.length;if(l===4)this.left=r[0],this.top=r[1],this.right=r[2],this.bottom=r[3];else if(l===1){var f=r[0];this.left=f.left,this.top=f.top,this.right=f.right,this.bottom=f.bottom}else this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0=function(){this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0.prototype=n.IntRect.prototype,n.IntRect1=function(r){this.left=r.left,this.top=r.top,this.right=r.right,this.bottom=r.bottom},n.IntRect1.prototype=n.IntRect.prototype,n.IntRect4=function(r,l,f,v){this.left=r,this.top=l,this.right=f,this.bottom=v},n.IntRect4.prototype=n.IntRect.prototype,n.ClipType={ctIntersection:0,ctUnion:1,ctDifference:2,ctXor:3},n.PolyType={ptSubject:0,ptClip:1},n.PolyFillType={pftEvenOdd:0,pftNonZero:1,pftPositive:2,pftNegative:3},n.JoinType={jtSquare:0,jtRound:1,jtMiter:2},n.EndType={etOpenSquare:0,etOpenRound:1,etOpenButt:2,etClosedLine:3,etClosedPolygon:4},n.EdgeSide={esLeft:0,esRight:1},n.Direction={dRightToLeft:0,dLeftToRight:1},n.TEdge=function(){this.Bot=new n.IntPoint0,this.Curr=new n.IntPoint0,this.Top=new n.IntPoint0,this.Delta=new n.IntPoint0,this.Dx=0,this.PolyTyp=n.PolyType.ptSubject,this.Side=n.EdgeSide.esLeft,this.WindDelta=0,this.WindCnt=0,this.WindCnt2=0,this.OutIdx=0,this.Next=null,this.Prev=null,this.NextInLML=null,this.NextInAEL=null,this.PrevInAEL=null,this.NextInSEL=null,this.PrevInSEL=null},n.IntersectNode=function(){this.Edge1=null,this.Edge2=null,this.Pt=new n.IntPoint0},n.MyIntersectNodeSort=function(){},n.MyIntersectNodeSort.Compare=function(r,l){var f=l.Pt.Y-r.Pt.Y;return f>0?1:f<0?-1:0},n.LocalMinima=function(){this.Y=0,this.LeftBound=null,this.RightBound=null,this.Next=null},n.Scanbeam=function(){this.Y=0,this.Next=null},n.Maxima=function(){this.X=0,this.Next=null,this.Prev=null},n.OutRec=function(){this.Idx=0,this.IsHole=!1,this.IsOpen=!1,this.FirstLeft=null,this.Pts=null,this.BottomPt=null,this.PolyNode=null},n.OutPt=function(){this.Idx=0,this.Pt=new n.IntPoint0,this.Next=null,this.Prev=null},n.Join=function(){this.OutPt1=null,this.OutPt2=null,this.OffPt=new n.IntPoint0},n.ClipperBase=function(){this.m_MinimaList=null,this.m_CurrentLM=null,this.m_edges=new Array,this.m_UseFullRange=!1,this.m_HasOpenPaths=!1,this.PreserveCollinear=!1,this.m_Scanbeam=null,this.m_PolyOuts=null,this.m_ActiveEdges=null},n.ClipperBase.horizontal=-9007199254740992,n.ClipperBase.Skip=-2,n.ClipperBase.Unassigned=-1,n.ClipperBase.tolerance=1e-20,n.ClipperBase.loRange=47453132,n.ClipperBase.hiRange=0xfffffffffffff,n.ClipperBase.near_zero=function(r){return r>-n.ClipperBase.tolerance&&r<n.ClipperBase.tolerance},n.ClipperBase.IsHorizontal=function(r){return r.Delta.Y===0},n.ClipperBase.prototype.PointIsVertex=function(r,l){var f=l;do{if(n.IntPoint.op_Equality(f.Pt,r))return!0;f=f.Next}while(f!==l);return!1},n.ClipperBase.prototype.PointOnLineSegment=function(r,l,f,v){return v?r.X===l.X&&r.Y===l.Y||r.X===f.X&&r.Y===f.Y||r.X>l.X==r.X<f.X&&r.Y>l.Y==r.Y<f.Y&&dt.op_Equality(dt.Int128Mul(r.X-l.X,f.Y-l.Y),dt.Int128Mul(f.X-l.X,r.Y-l.Y)):r.X===l.X&&r.Y===l.Y||r.X===f.X&&r.Y===f.Y||r.X>l.X==r.X<f.X&&r.Y>l.Y==r.Y<f.Y&&(r.X-l.X)*(f.Y-l.Y)===(f.X-l.X)*(r.Y-l.Y)},n.ClipperBase.prototype.PointOnPolygon=function(r,l,f){for(var v=l;;){if(this.PointOnLineSegment(r,v.Pt,v.Next.Pt,f))return!0;if(v=v.Next,v===l)break}return!1},n.ClipperBase.prototype.SlopesEqual=n.ClipperBase.SlopesEqual=function(){var r=arguments,l=r.length,f,v,M,R,O,U,k;return l===3?(f=r[0],v=r[1],k=r[2],k?dt.op_Equality(dt.Int128Mul(f.Delta.Y,v.Delta.X),dt.Int128Mul(f.Delta.X,v.Delta.Y)):n.Cast_Int64(f.Delta.Y*v.Delta.X)===n.Cast_Int64(f.Delta.X*v.Delta.Y)):l===4?(M=r[0],R=r[1],O=r[2],k=r[3],k?dt.op_Equality(dt.Int128Mul(M.Y-R.Y,R.X-O.X),dt.Int128Mul(M.X-R.X,R.Y-O.Y)):n.Cast_Int64((M.Y-R.Y)*(R.X-O.X))-n.Cast_Int64((M.X-R.X)*(R.Y-O.Y))===0):(M=r[0],R=r[1],O=r[2],U=r[3],k=r[4],k?dt.op_Equality(dt.Int128Mul(M.Y-R.Y,O.X-U.X),dt.Int128Mul(M.X-R.X,O.Y-U.Y)):n.Cast_Int64((M.Y-R.Y)*(O.X-U.X))-n.Cast_Int64((M.X-R.X)*(O.Y-U.Y))===0)},n.ClipperBase.SlopesEqual3=function(r,l,f){return f?dt.op_Equality(dt.Int128Mul(r.Delta.Y,l.Delta.X),dt.Int128Mul(r.Delta.X,l.Delta.Y)):n.Cast_Int64(r.Delta.Y*l.Delta.X)===n.Cast_Int64(r.Delta.X*l.Delta.Y)},n.ClipperBase.SlopesEqual4=function(r,l,f,v){return v?dt.op_Equality(dt.Int128Mul(r.Y-l.Y,l.X-f.X),dt.Int128Mul(r.X-l.X,l.Y-f.Y)):n.Cast_Int64((r.Y-l.Y)*(l.X-f.X))-n.Cast_Int64((r.X-l.X)*(l.Y-f.Y))===0},n.ClipperBase.SlopesEqual5=function(r,l,f,v,M){return M?dt.op_Equality(dt.Int128Mul(r.Y-l.Y,f.X-v.X),dt.Int128Mul(r.X-l.X,f.Y-v.Y)):n.Cast_Int64((r.Y-l.Y)*(f.X-v.X))-n.Cast_Int64((r.X-l.X)*(f.Y-v.Y))===0},n.ClipperBase.prototype.Clear=function(){this.DisposeLocalMinimaList();for(var r=0,l=this.m_edges.length;r<l;++r){for(var f=0,v=this.m_edges[r].length;f<v;++f)this.m_edges[r][f]=null;n.Clear(this.m_edges[r])}n.Clear(this.m_edges),this.m_UseFullRange=!1,this.m_HasOpenPaths=!1},n.ClipperBase.prototype.DisposeLocalMinimaList=function(){for(;this.m_MinimaList!==null;){var r=this.m_MinimaList.Next;this.m_MinimaList=null,this.m_MinimaList=r}this.m_CurrentLM=null},n.ClipperBase.prototype.RangeTest=function(r,l){l.Value?(r.X>n.ClipperBase.hiRange||r.Y>n.ClipperBase.hiRange||-r.X>n.ClipperBase.hiRange||-r.Y>n.ClipperBase.hiRange)&&n.Error("Coordinate outside allowed range in RangeTest()."):(r.X>n.ClipperBase.loRange||r.Y>n.ClipperBase.loRange||-r.X>n.ClipperBase.loRange||-r.Y>n.ClipperBase.loRange)&&(l.Value=!0,this.RangeTest(r,l))},n.ClipperBase.prototype.InitEdge=function(r,l,f,v){r.Next=l,r.Prev=f,r.Curr.X=v.X,r.Curr.Y=v.Y,n.use_xyz&&(r.Curr.Z=v.Z),r.OutIdx=-1},n.ClipperBase.prototype.InitEdge2=function(r,l){r.Curr.Y>=r.Next.Curr.Y?(r.Bot.X=r.Curr.X,r.Bot.Y=r.Curr.Y,n.use_xyz&&(r.Bot.Z=r.Curr.Z),r.Top.X=r.Next.Curr.X,r.Top.Y=r.Next.Curr.Y,n.use_xyz&&(r.Top.Z=r.Next.Curr.Z)):(r.Top.X=r.Curr.X,r.Top.Y=r.Curr.Y,n.use_xyz&&(r.Top.Z=r.Curr.Z),r.Bot.X=r.Next.Curr.X,r.Bot.Y=r.Next.Curr.Y,n.use_xyz&&(r.Bot.Z=r.Next.Curr.Z)),this.SetDx(r),r.PolyTyp=l},n.ClipperBase.prototype.FindNextLocMin=function(r){for(var l;;){for(;n.IntPoint.op_Inequality(r.Bot,r.Prev.Bot)||n.IntPoint.op_Equality(r.Curr,r.Top);)r=r.Next;if(r.Dx!==n.ClipperBase.horizontal&&r.Prev.Dx!==n.ClipperBase.horizontal)break;for(;r.Prev.Dx===n.ClipperBase.horizontal;)r=r.Prev;for(l=r;r.Dx===n.ClipperBase.horizontal;)r=r.Next;if(r.Top.Y!==r.Prev.Bot.Y){l.Prev.Bot.X<r.Bot.X&&(r=l);break}}return r},n.ClipperBase.prototype.ProcessBound=function(r,l){var f,v=r,M;if(v.OutIdx===n.ClipperBase.Skip){if(r=v,l){for(;r.Top.Y===r.Next.Bot.Y;)r=r.Next;for(;r!==v&&r.Dx===n.ClipperBase.horizontal;)r=r.Prev}else{for(;r.Top.Y===r.Prev.Bot.Y;)r=r.Prev;for(;r!==v&&r.Dx===n.ClipperBase.horizontal;)r=r.Next}if(r===v)l?v=r.Next:v=r.Prev;else{l?r=v.Next:r=v.Prev;var R=new n.LocalMinima;R.Next=null,R.Y=r.Bot.Y,R.LeftBound=null,R.RightBound=r,r.WindDelta=0,v=this.ProcessBound(r,l),this.InsertLocalMinima(R)}return v}if(r.Dx===n.ClipperBase.horizontal&&(l?f=r.Prev:f=r.Next,f.Dx===n.ClipperBase.horizontal?f.Bot.X!==r.Bot.X&&f.Top.X!==r.Bot.X&&this.ReverseHorizontal(r):f.Bot.X!==r.Bot.X&&this.ReverseHorizontal(r)),f=r,l){for(;v.Top.Y===v.Next.Bot.Y&&v.Next.OutIdx!==n.ClipperBase.Skip;)v=v.Next;if(v.Dx===n.ClipperBase.horizontal&&v.Next.OutIdx!==n.ClipperBase.Skip){for(M=v;M.Prev.Dx===n.ClipperBase.horizontal;)M=M.Prev;M.Prev.Top.X>v.Next.Top.X&&(v=M.Prev)}for(;r!==v;)r.NextInLML=r.Next,r.Dx===n.ClipperBase.horizontal&&r!==f&&r.Bot.X!==r.Prev.Top.X&&this.ReverseHorizontal(r),r=r.Next;r.Dx===n.ClipperBase.horizontal&&r!==f&&r.Bot.X!==r.Prev.Top.X&&this.ReverseHorizontal(r),v=v.Next}else{for(;v.Top.Y===v.Prev.Bot.Y&&v.Prev.OutIdx!==n.ClipperBase.Skip;)v=v.Prev;if(v.Dx===n.ClipperBase.horizontal&&v.Prev.OutIdx!==n.ClipperBase.Skip){for(M=v;M.Next.Dx===n.ClipperBase.horizontal;)M=M.Next;(M.Next.Top.X===v.Prev.Top.X||M.Next.Top.X>v.Prev.Top.X)&&(v=M.Next)}for(;r!==v;)r.NextInLML=r.Prev,r.Dx===n.ClipperBase.horizontal&&r!==f&&r.Bot.X!==r.Next.Top.X&&this.ReverseHorizontal(r),r=r.Prev;r.Dx===n.ClipperBase.horizontal&&r!==f&&r.Bot.X!==r.Next.Top.X&&this.ReverseHorizontal(r),v=v.Prev}return v},n.ClipperBase.prototype.AddPath=function(r,l,f){n.use_lines?!f&&l===n.PolyType.ptClip&&n.Error("AddPath: Open paths must be subject."):f||n.Error("AddPath: Open paths have been disabled.");var v=r.length-1;if(f)for(;v>0&&n.IntPoint.op_Equality(r[v],r[0]);)--v;for(;v>0&&n.IntPoint.op_Equality(r[v],r[v-1]);)--v;if(f&&v<2||!f&&v<1)return!1;for(var M=new Array,R=0;R<=v;R++)M.push(new n.TEdge);var O=!0;M[1].Curr.X=r[1].X,M[1].Curr.Y=r[1].Y,n.use_xyz&&(M[1].Curr.Z=r[1].Z);var U={Value:this.m_UseFullRange};this.RangeTest(r[0],U),this.m_UseFullRange=U.Value,U.Value=this.m_UseFullRange,this.RangeTest(r[v],U),this.m_UseFullRange=U.Value,this.InitEdge(M[0],M[1],M[v],r[0]),this.InitEdge(M[v],M[0],M[v-1],r[v]);for(var R=v-1;R>=1;--R)U.Value=this.m_UseFullRange,this.RangeTest(r[R],U),this.m_UseFullRange=U.Value,this.InitEdge(M[R],M[R+1],M[R-1],r[R]);for(var k=M[0],V=k,W=k;;){if(V.Curr===V.Next.Curr&&(f||V.Next!==k)){if(V===V.Next)break;V===k&&(k=V.Next),V=this.RemoveEdge(V),W=V;continue}if(V.Prev===V.Next)break;if(f&&n.ClipperBase.SlopesEqual4(V.Prev.Curr,V.Curr,V.Next.Curr,this.m_UseFullRange)&&(!this.PreserveCollinear||!this.Pt2IsBetweenPt1AndPt3(V.Prev.Curr,V.Curr,V.Next.Curr))){V===k&&(k=V.Next),V=this.RemoveEdge(V),V=V.Prev,W=V;continue}if(V=V.Next,V===W||!f&&V.Next===k)break}if(!f&&V===V.Next||f&&V.Prev===V.Next)return!1;f||(this.m_HasOpenPaths=!0,k.Prev.OutIdx=n.ClipperBase.Skip),V=k;do this.InitEdge2(V,l),V=V.Next,O&&V.Curr.Y!==k.Curr.Y&&(O=!1);while(V!==k);if(O){if(f)return!1;V.Prev.OutIdx=n.ClipperBase.Skip;var G=new n.LocalMinima;for(G.Next=null,G.Y=V.Bot.Y,G.LeftBound=null,G.RightBound=V,G.RightBound.Side=n.EdgeSide.esRight,G.RightBound.WindDelta=0;V.Bot.X!==V.Prev.Top.X&&this.ReverseHorizontal(V),V.Next.OutIdx!==n.ClipperBase.Skip;)V.NextInLML=V.Next,V=V.Next;return this.InsertLocalMinima(G),this.m_edges.push(M),!0}this.m_edges.push(M);var Z,it=null;for(n.IntPoint.op_Equality(V.Prev.Bot,V.Prev.Top)&&(V=V.Next);V=this.FindNextLocMin(V),V!==it;){it===null&&(it=V);var G=new n.LocalMinima;G.Next=null,G.Y=V.Bot.Y,V.Dx<V.Prev.Dx?(G.LeftBound=V.Prev,G.RightBound=V,Z=!1):(G.LeftBound=V,G.RightBound=V.Prev,Z=!0),G.LeftBound.Side=n.EdgeSide.esLeft,G.RightBound.Side=n.EdgeSide.esRight,f?G.LeftBound.Next===G.RightBound?G.LeftBound.WindDelta=-1:G.LeftBound.WindDelta=1:G.LeftBound.WindDelta=0,G.RightBound.WindDelta=-G.LeftBound.WindDelta,V=this.ProcessBound(G.LeftBound,Z),V.OutIdx===n.ClipperBase.Skip&&(V=this.ProcessBound(V,Z));var pt=this.ProcessBound(G.RightBound,!Z);pt.OutIdx===n.ClipperBase.Skip&&(pt=this.ProcessBound(pt,!Z)),G.LeftBound.OutIdx===n.ClipperBase.Skip?G.LeftBound=null:G.RightBound.OutIdx===n.ClipperBase.Skip&&(G.RightBound=null),this.InsertLocalMinima(G),Z||(V=pt)}return!0},n.ClipperBase.prototype.AddPaths=function(r,l,f){for(var v=!1,M=0,R=r.length;M<R;++M)this.AddPath(r[M],l,f)&&(v=!0);return v},n.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3=function(r,l,f){return n.IntPoint.op_Equality(r,f)||n.IntPoint.op_Equality(r,l)||n.IntPoint.op_Equality(f,l)?!1:r.X!==f.X?l.X>r.X==l.X<f.X:l.Y>r.Y==l.Y<f.Y},n.ClipperBase.prototype.RemoveEdge=function(r){r.Prev.Next=r.Next,r.Next.Prev=r.Prev;var l=r.Next;return r.Prev=null,l},n.ClipperBase.prototype.SetDx=function(r){r.Delta.X=r.Top.X-r.Bot.X,r.Delta.Y=r.Top.Y-r.Bot.Y,r.Delta.Y===0?r.Dx=n.ClipperBase.horizontal:r.Dx=r.Delta.X/r.Delta.Y},n.ClipperBase.prototype.InsertLocalMinima=function(r){if(this.m_MinimaList===null)this.m_MinimaList=r;else if(r.Y>=this.m_MinimaList.Y)r.Next=this.m_MinimaList,this.m_MinimaList=r;else{for(var l=this.m_MinimaList;l.Next!==null&&r.Y<l.Next.Y;)l=l.Next;r.Next=l.Next,l.Next=r}},n.ClipperBase.prototype.PopLocalMinima=function(r,l){return l.v=this.m_CurrentLM,this.m_CurrentLM!==null&&this.m_CurrentLM.Y===r?(this.m_CurrentLM=this.m_CurrentLM.Next,!0):!1},n.ClipperBase.prototype.ReverseHorizontal=function(r){var l=r.Top.X;r.Top.X=r.Bot.X,r.Bot.X=l,n.use_xyz&&(l=r.Top.Z,r.Top.Z=r.Bot.Z,r.Bot.Z=l)},n.ClipperBase.prototype.Reset=function(){if(this.m_CurrentLM=this.m_MinimaList,this.m_CurrentLM!==null){this.m_Scanbeam=null;for(var r=this.m_MinimaList;r!==null;){this.InsertScanbeam(r.Y);var l=r.LeftBound;l!==null&&(l.Curr.X=l.Bot.X,l.Curr.Y=l.Bot.Y,n.use_xyz&&(l.Curr.Z=l.Bot.Z),l.OutIdx=n.ClipperBase.Unassigned),l=r.RightBound,l!==null&&(l.Curr.X=l.Bot.X,l.Curr.Y=l.Bot.Y,n.use_xyz&&(l.Curr.Z=l.Bot.Z),l.OutIdx=n.ClipperBase.Unassigned),r=r.Next}this.m_ActiveEdges=null}},n.ClipperBase.prototype.InsertScanbeam=function(r){if(this.m_Scanbeam===null)this.m_Scanbeam=new n.Scanbeam,this.m_Scanbeam.Next=null,this.m_Scanbeam.Y=r;else if(r>this.m_Scanbeam.Y){var l=new n.Scanbeam;l.Y=r,l.Next=this.m_Scanbeam,this.m_Scanbeam=l}else{for(var f=this.m_Scanbeam;f.Next!==null&&r<=f.Next.Y;)f=f.Next;if(r===f.Y)return;var v=new n.Scanbeam;v.Y=r,v.Next=f.Next,f.Next=v}},n.ClipperBase.prototype.PopScanbeam=function(r){return this.m_Scanbeam===null?(r.v=0,!1):(r.v=this.m_Scanbeam.Y,this.m_Scanbeam=this.m_Scanbeam.Next,!0)},n.ClipperBase.prototype.LocalMinimaPending=function(){return this.m_CurrentLM!==null},n.ClipperBase.prototype.CreateOutRec=function(){var r=new n.OutRec;return r.Idx=n.ClipperBase.Unassigned,r.IsHole=!1,r.IsOpen=!1,r.FirstLeft=null,r.Pts=null,r.BottomPt=null,r.PolyNode=null,this.m_PolyOuts.push(r),r.Idx=this.m_PolyOuts.length-1,r},n.ClipperBase.prototype.DisposeOutRec=function(r){var l=this.m_PolyOuts[r];l.Pts=null,l=null,this.m_PolyOuts[r]=null},n.ClipperBase.prototype.UpdateEdgeIntoAEL=function(r){r.NextInLML===null&&n.Error("UpdateEdgeIntoAEL: invalid call");var l=r.PrevInAEL,f=r.NextInAEL;return r.NextInLML.OutIdx=r.OutIdx,l!==null?l.NextInAEL=r.NextInLML:this.m_ActiveEdges=r.NextInLML,f!==null&&(f.PrevInAEL=r.NextInLML),r.NextInLML.Side=r.Side,r.NextInLML.WindDelta=r.WindDelta,r.NextInLML.WindCnt=r.WindCnt,r.NextInLML.WindCnt2=r.WindCnt2,r=r.NextInLML,r.Curr.X=r.Bot.X,r.Curr.Y=r.Bot.Y,r.PrevInAEL=l,r.NextInAEL=f,n.ClipperBase.IsHorizontal(r)||this.InsertScanbeam(r.Top.Y),r},n.ClipperBase.prototype.SwapPositionsInAEL=function(r,l){if(!(r.NextInAEL===r.PrevInAEL||l.NextInAEL===l.PrevInAEL)){if(r.NextInAEL===l){var f=l.NextInAEL;f!==null&&(f.PrevInAEL=r);var v=r.PrevInAEL;v!==null&&(v.NextInAEL=l),l.PrevInAEL=v,l.NextInAEL=r,r.PrevInAEL=l,r.NextInAEL=f}else if(l.NextInAEL===r){var M=r.NextInAEL;M!==null&&(M.PrevInAEL=l);var R=l.PrevInAEL;R!==null&&(R.NextInAEL=r),r.PrevInAEL=R,r.NextInAEL=l,l.PrevInAEL=r,l.NextInAEL=M}else{var O=r.NextInAEL,U=r.PrevInAEL;r.NextInAEL=l.NextInAEL,r.NextInAEL!==null&&(r.NextInAEL.PrevInAEL=r),r.PrevInAEL=l.PrevInAEL,r.PrevInAEL!==null&&(r.PrevInAEL.NextInAEL=r),l.NextInAEL=O,l.NextInAEL!==null&&(l.NextInAEL.PrevInAEL=l),l.PrevInAEL=U,l.PrevInAEL!==null&&(l.PrevInAEL.NextInAEL=l)}r.PrevInAEL===null?this.m_ActiveEdges=r:l.PrevInAEL===null&&(this.m_ActiveEdges=l)}},n.ClipperBase.prototype.DeleteFromAEL=function(r){var l=r.PrevInAEL,f=r.NextInAEL;l===null&&f===null&&r!==this.m_ActiveEdges||(l!==null?l.NextInAEL=f:this.m_ActiveEdges=f,f!==null&&(f.PrevInAEL=l),r.NextInAEL=null,r.PrevInAEL=null)},n.Clipper=function(r){typeof r>"u"&&(r=0),this.m_PolyOuts=null,this.m_ClipType=n.ClipType.ctIntersection,this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=null,this.m_IntersectNodeComparer=null,this.m_ExecuteLocked=!1,this.m_ClipFillType=n.PolyFillType.pftEvenOdd,this.m_SubjFillType=n.PolyFillType.pftEvenOdd,this.m_Joins=null,this.m_GhostJoins=null,this.m_UsingPolyTree=!1,this.ReverseSolution=!1,this.StrictlySimple=!1,n.ClipperBase.call(this),this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=new Array,this.m_IntersectNodeComparer=n.MyIntersectNodeSort.Compare,this.m_ExecuteLocked=!1,this.m_UsingPolyTree=!1,this.m_PolyOuts=new Array,this.m_Joins=new Array,this.m_GhostJoins=new Array,this.ReverseSolution=(1&r)!==0,this.StrictlySimple=(2&r)!==0,this.PreserveCollinear=(4&r)!==0,n.use_xyz&&(this.ZFillFunction=null)},n.Clipper.ioReverseSolution=1,n.Clipper.ioStrictlySimple=2,n.Clipper.ioPreserveCollinear=4,n.Clipper.prototype.Clear=function(){this.m_edges.length!==0&&(this.DisposeAllPolyPts(),n.ClipperBase.prototype.Clear.call(this))},n.Clipper.prototype.InsertMaxima=function(r){var l=new n.Maxima;if(l.X=r,this.m_Maxima===null)this.m_Maxima=l,this.m_Maxima.Next=null,this.m_Maxima.Prev=null;else if(r<this.m_Maxima.X)l.Next=this.m_Maxima,l.Prev=null,this.m_Maxima=l;else{for(var f=this.m_Maxima;f.Next!==null&&r>=f.Next.X;)f=f.Next;if(r===f.X)return;l.Next=f.Next,l.Prev=f,f.Next!==null&&(f.Next.Prev=l),f.Next=l}},n.Clipper.prototype.Execute=function(){var r=arguments,l=r.length,f=r[1]instanceof n.PolyTree;if(l===4&&!f){var v=r[0],M=r[1],R=r[2],O=r[3];if(this.m_ExecuteLocked)return!1;this.m_HasOpenPaths&&n.Error("Error: PolyTree struct is needed for open path clipping."),this.m_ExecuteLocked=!0,n.Clear(M),this.m_SubjFillType=R,this.m_ClipFillType=O,this.m_ClipType=v,this.m_UsingPolyTree=!1;try{var U=this.ExecuteInternal();U&&this.BuildResult(M)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return U}else if(l===4&&f){var v=r[0],k=r[1],R=r[2],O=r[3];if(this.m_ExecuteLocked)return!1;this.m_ExecuteLocked=!0,this.m_SubjFillType=R,this.m_ClipFillType=O,this.m_ClipType=v,this.m_UsingPolyTree=!0;try{var U=this.ExecuteInternal();U&&this.BuildResult2(k)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return U}else if(l===2&&!f){var v=r[0],M=r[1];return this.Execute(v,M,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}else if(l===2&&f){var v=r[0],k=r[1];return this.Execute(v,k,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}},n.Clipper.prototype.FixHoleLinkage=function(r){if(!(r.FirstLeft===null||r.IsHole!==r.FirstLeft.IsHole&&r.FirstLeft.Pts!==null)){for(var l=r.FirstLeft;l!==null&&(l.IsHole===r.IsHole||l.Pts===null);)l=l.FirstLeft;r.FirstLeft=l}},n.Clipper.prototype.ExecuteInternal=function(){try{this.Reset(),this.m_SortedEdges=null,this.m_Maxima=null;var r={},l={};if(!this.PopScanbeam(r))return!1;for(this.InsertLocalMinimaIntoAEL(r.v);this.PopScanbeam(l)||this.LocalMinimaPending();){if(this.ProcessHorizontals(),this.m_GhostJoins.length=0,!this.ProcessIntersections(l.v))return!1;this.ProcessEdgesAtTopOfScanbeam(l.v),r.v=l.v,this.InsertLocalMinimaIntoAEL(r.v)}var f,v,M;for(v=0,M=this.m_PolyOuts.length;v<M;v++)f=this.m_PolyOuts[v],!(f.Pts===null||f.IsOpen)&&(f.IsHole^this.ReverseSolution)==this.Area$1(f)>0&&this.ReversePolyPtLinks(f.Pts);for(this.JoinCommonEdges(),v=0,M=this.m_PolyOuts.length;v<M;v++)f=this.m_PolyOuts[v],f.Pts!==null&&(f.IsOpen?this.FixupOutPolyline(f):this.FixupOutPolygon(f));return this.StrictlySimple&&this.DoSimplePolygons(),!0}finally{this.m_Joins.length=0,this.m_GhostJoins.length=0}},n.Clipper.prototype.DisposeAllPolyPts=function(){for(var r=0,l=this.m_PolyOuts.length;r<l;++r)this.DisposeOutRec(r);n.Clear(this.m_PolyOuts)},n.Clipper.prototype.AddJoin=function(r,l,f){var v=new n.Join;v.OutPt1=r,v.OutPt2=l,v.OffPt.X=f.X,v.OffPt.Y=f.Y,n.use_xyz&&(v.OffPt.Z=f.Z),this.m_Joins.push(v)},n.Clipper.prototype.AddGhostJoin=function(r,l){var f=new n.Join;f.OutPt1=r,f.OffPt.X=l.X,f.OffPt.Y=l.Y,n.use_xyz&&(f.OffPt.Z=l.Z),this.m_GhostJoins.push(f)},n.Clipper.prototype.SetZ=function(r,l,f){if(this.ZFillFunction!==null){if(r.Z!==0||this.ZFillFunction===null)return;n.IntPoint.op_Equality(r,l.Bot)?r.Z=l.Bot.Z:n.IntPoint.op_Equality(r,l.Top)?r.Z=l.Top.Z:n.IntPoint.op_Equality(r,f.Bot)?r.Z=f.Bot.Z:n.IntPoint.op_Equality(r,f.Top)?r.Z=f.Top.Z:this.ZFillFunction(l.Bot,l.Top,f.Bot,f.Top,r)}},n.Clipper.prototype.InsertLocalMinimaIntoAEL=function(r){for(var l={},f,v;this.PopLocalMinima(r,l);){f=l.v.LeftBound,v=l.v.RightBound;var M=null;if(f===null?(this.InsertEdgeIntoAEL(v,null),this.SetWindingCount(v),this.IsContributing(v)&&(M=this.AddOutPt(v,v.Bot))):v===null?(this.InsertEdgeIntoAEL(f,null),this.SetWindingCount(f),this.IsContributing(f)&&(M=this.AddOutPt(f,f.Bot)),this.InsertScanbeam(f.Top.Y)):(this.InsertEdgeIntoAEL(f,null),this.InsertEdgeIntoAEL(v,f),this.SetWindingCount(f),v.WindCnt=f.WindCnt,v.WindCnt2=f.WindCnt2,this.IsContributing(f)&&(M=this.AddLocalMinPoly(f,v,f.Bot)),this.InsertScanbeam(f.Top.Y)),v!==null&&(n.ClipperBase.IsHorizontal(v)?(v.NextInLML!==null&&this.InsertScanbeam(v.NextInLML.Top.Y),this.AddEdgeToSEL(v)):this.InsertScanbeam(v.Top.Y)),!(f===null||v===null)){if(M!==null&&n.ClipperBase.IsHorizontal(v)&&this.m_GhostJoins.length>0&&v.WindDelta!==0)for(var R=0,O=this.m_GhostJoins.length;R<O;R++){var U=this.m_GhostJoins[R];this.HorzSegmentsOverlap(U.OutPt1.Pt.X,U.OffPt.X,v.Bot.X,v.Top.X)&&this.AddJoin(U.OutPt1,M,U.OffPt)}if(f.OutIdx>=0&&f.PrevInAEL!==null&&f.PrevInAEL.Curr.X===f.Bot.X&&f.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(f.PrevInAEL.Curr,f.PrevInAEL.Top,f.Curr,f.Top,this.m_UseFullRange)&&f.WindDelta!==0&&f.PrevInAEL.WindDelta!==0){var k=this.AddOutPt(f.PrevInAEL,f.Bot);this.AddJoin(M,k,f.Top)}if(f.NextInAEL!==v){if(v.OutIdx>=0&&v.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(v.PrevInAEL.Curr,v.PrevInAEL.Top,v.Curr,v.Top,this.m_UseFullRange)&&v.WindDelta!==0&&v.PrevInAEL.WindDelta!==0){var k=this.AddOutPt(v.PrevInAEL,v.Bot);this.AddJoin(M,k,v.Top)}var V=f.NextInAEL;if(V!==null)for(;V!==v;)this.IntersectEdges(v,V,f.Curr),V=V.NextInAEL}}}},n.Clipper.prototype.InsertEdgeIntoAEL=function(r,l){if(this.m_ActiveEdges===null)r.PrevInAEL=null,r.NextInAEL=null,this.m_ActiveEdges=r;else if(l===null&&this.E2InsertsBeforeE1(this.m_ActiveEdges,r))r.PrevInAEL=null,r.NextInAEL=this.m_ActiveEdges,this.m_ActiveEdges.PrevInAEL=r,this.m_ActiveEdges=r;else{for(l===null&&(l=this.m_ActiveEdges);l.NextInAEL!==null&&!this.E2InsertsBeforeE1(l.NextInAEL,r);)l=l.NextInAEL;r.NextInAEL=l.NextInAEL,l.NextInAEL!==null&&(l.NextInAEL.PrevInAEL=r),r.PrevInAEL=l,l.NextInAEL=r}},n.Clipper.prototype.E2InsertsBeforeE1=function(r,l){return l.Curr.X===r.Curr.X?l.Top.Y>r.Top.Y?l.Top.X<n.Clipper.TopX(r,l.Top.Y):r.Top.X>n.Clipper.TopX(l,r.Top.Y):l.Curr.X<r.Curr.X},n.Clipper.prototype.IsEvenOddFillType=function(r){return r.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType===n.PolyFillType.pftEvenOdd:this.m_ClipFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsEvenOddAltFillType=function(r){return r.PolyTyp===n.PolyType.ptSubject?this.m_ClipFillType===n.PolyFillType.pftEvenOdd:this.m_SubjFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsContributing=function(r){var l,f;switch(r.PolyTyp===n.PolyType.ptSubject?(l=this.m_SubjFillType,f=this.m_ClipFillType):(l=this.m_ClipFillType,f=this.m_SubjFillType),l){case n.PolyFillType.pftEvenOdd:if(r.WindDelta===0&&r.WindCnt!==1)return!1;break;case n.PolyFillType.pftNonZero:if(Math.abs(r.WindCnt)!==1)return!1;break;case n.PolyFillType.pftPositive:if(r.WindCnt!==1)return!1;break;default:if(r.WindCnt!==-1)return!1;break}switch(this.m_ClipType){case n.ClipType.ctIntersection:switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return r.WindCnt2!==0;case n.PolyFillType.pftPositive:return r.WindCnt2>0;default:return r.WindCnt2<0}case n.ClipType.ctUnion:switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return r.WindCnt2===0;case n.PolyFillType.pftPositive:return r.WindCnt2<=0;default:return r.WindCnt2>=0}case n.ClipType.ctDifference:if(r.PolyTyp===n.PolyType.ptSubject)switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return r.WindCnt2===0;case n.PolyFillType.pftPositive:return r.WindCnt2<=0;default:return r.WindCnt2>=0}else switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return r.WindCnt2!==0;case n.PolyFillType.pftPositive:return r.WindCnt2>0;default:return r.WindCnt2<0}case n.ClipType.ctXor:if(r.WindDelta===0)switch(f){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return r.WindCnt2===0;case n.PolyFillType.pftPositive:return r.WindCnt2<=0;default:return r.WindCnt2>=0}else return!0}return!0},n.Clipper.prototype.SetWindingCount=function(r){for(var l=r.PrevInAEL;l!==null&&(l.PolyTyp!==r.PolyTyp||l.WindDelta===0);)l=l.PrevInAEL;if(l===null){var f=r.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType:this.m_ClipFillType;r.WindDelta===0?r.WindCnt=f===n.PolyFillType.pftNegative?-1:1:r.WindCnt=r.WindDelta,r.WindCnt2=0,l=this.m_ActiveEdges}else if(r.WindDelta===0&&this.m_ClipType!==n.ClipType.ctUnion)r.WindCnt=1,r.WindCnt2=l.WindCnt2,l=l.NextInAEL;else if(this.IsEvenOddFillType(r)){if(r.WindDelta===0){for(var v=!0,M=l.PrevInAEL;M!==null;)M.PolyTyp===l.PolyTyp&&M.WindDelta!==0&&(v=!v),M=M.PrevInAEL;r.WindCnt=v?0:1}else r.WindCnt=r.WindDelta;r.WindCnt2=l.WindCnt2,l=l.NextInAEL}else l.WindCnt*l.WindDelta<0?Math.abs(l.WindCnt)>1?l.WindDelta*r.WindDelta<0?r.WindCnt=l.WindCnt:r.WindCnt=l.WindCnt+r.WindDelta:r.WindCnt=r.WindDelta===0?1:r.WindDelta:r.WindDelta===0?r.WindCnt=l.WindCnt<0?l.WindCnt-1:l.WindCnt+1:l.WindDelta*r.WindDelta<0?r.WindCnt=l.WindCnt:r.WindCnt=l.WindCnt+r.WindDelta,r.WindCnt2=l.WindCnt2,l=l.NextInAEL;if(this.IsEvenOddAltFillType(r))for(;l!==r;)l.WindDelta!==0&&(r.WindCnt2=r.WindCnt2===0?1:0),l=l.NextInAEL;else for(;l!==r;)r.WindCnt2+=l.WindDelta,l=l.NextInAEL},n.Clipper.prototype.AddEdgeToSEL=function(r){this.m_SortedEdges===null?(this.m_SortedEdges=r,r.PrevInSEL=null,r.NextInSEL=null):(r.NextInSEL=this.m_SortedEdges,r.PrevInSEL=null,this.m_SortedEdges.PrevInSEL=r,this.m_SortedEdges=r)},n.Clipper.prototype.PopEdgeFromSEL=function(r){if(r.v=this.m_SortedEdges,r.v===null)return!1;var l=r.v;return this.m_SortedEdges=r.v.NextInSEL,this.m_SortedEdges!==null&&(this.m_SortedEdges.PrevInSEL=null),l.NextInSEL=null,l.PrevInSEL=null,!0},n.Clipper.prototype.CopyAELToSEL=function(){var r=this.m_ActiveEdges;for(this.m_SortedEdges=r;r!==null;)r.PrevInSEL=r.PrevInAEL,r.NextInSEL=r.NextInAEL,r=r.NextInAEL},n.Clipper.prototype.SwapPositionsInSEL=function(r,l){if(!(r.NextInSEL===null&&r.PrevInSEL===null)&&!(l.NextInSEL===null&&l.PrevInSEL===null)){if(r.NextInSEL===l){var f=l.NextInSEL;f!==null&&(f.PrevInSEL=r);var v=r.PrevInSEL;v!==null&&(v.NextInSEL=l),l.PrevInSEL=v,l.NextInSEL=r,r.PrevInSEL=l,r.NextInSEL=f}else if(l.NextInSEL===r){var f=r.NextInSEL;f!==null&&(f.PrevInSEL=l);var v=l.PrevInSEL;v!==null&&(v.NextInSEL=r),r.PrevInSEL=v,r.NextInSEL=l,l.PrevInSEL=r,l.NextInSEL=f}else{var f=r.NextInSEL,v=r.PrevInSEL;r.NextInSEL=l.NextInSEL,r.NextInSEL!==null&&(r.NextInSEL.PrevInSEL=r),r.PrevInSEL=l.PrevInSEL,r.PrevInSEL!==null&&(r.PrevInSEL.NextInSEL=r),l.NextInSEL=f,l.NextInSEL!==null&&(l.NextInSEL.PrevInSEL=l),l.PrevInSEL=v,l.PrevInSEL!==null&&(l.PrevInSEL.NextInSEL=l)}r.PrevInSEL===null?this.m_SortedEdges=r:l.PrevInSEL===null&&(this.m_SortedEdges=l)}},n.Clipper.prototype.AddLocalMaxPoly=function(r,l,f){this.AddOutPt(r,f),l.WindDelta===0&&this.AddOutPt(l,f),r.OutIdx===l.OutIdx?(r.OutIdx=-1,l.OutIdx=-1):r.OutIdx<l.OutIdx?this.AppendPolygon(r,l):this.AppendPolygon(l,r)},n.Clipper.prototype.AddLocalMinPoly=function(r,l,f){var v,M,R;if(n.ClipperBase.IsHorizontal(l)||r.Dx>l.Dx?(v=this.AddOutPt(r,f),l.OutIdx=r.OutIdx,r.Side=n.EdgeSide.esLeft,l.Side=n.EdgeSide.esRight,M=r,M.PrevInAEL===l?R=l.PrevInAEL:R=M.PrevInAEL):(v=this.AddOutPt(l,f),r.OutIdx=l.OutIdx,r.Side=n.EdgeSide.esRight,l.Side=n.EdgeSide.esLeft,M=l,M.PrevInAEL===r?R=r.PrevInAEL:R=M.PrevInAEL),R!==null&&R.OutIdx>=0&&R.Top.Y<f.Y&&M.Top.Y<f.Y){var O=n.Clipper.TopX(R,f.Y),U=n.Clipper.TopX(M,f.Y);if(O===U&&M.WindDelta!==0&&R.WindDelta!==0&&n.ClipperBase.SlopesEqual5(new n.IntPoint2(O,f.Y),R.Top,new n.IntPoint2(U,f.Y),M.Top,this.m_UseFullRange)){var k=this.AddOutPt(R,f);this.AddJoin(v,k,M.Top)}}return v},n.Clipper.prototype.AddOutPt=function(r,l){if(r.OutIdx<0){var f=this.CreateOutRec();f.IsOpen=r.WindDelta===0;var v=new n.OutPt;return f.Pts=v,v.Idx=f.Idx,v.Pt.X=l.X,v.Pt.Y=l.Y,n.use_xyz&&(v.Pt.Z=l.Z),v.Next=v,v.Prev=v,f.IsOpen||this.SetHoleState(r,f),r.OutIdx=f.Idx,v}else{var f=this.m_PolyOuts[r.OutIdx],M=f.Pts,R=r.Side===n.EdgeSide.esLeft;if(R&&n.IntPoint.op_Equality(l,M.Pt))return M;if(!R&&n.IntPoint.op_Equality(l,M.Prev.Pt))return M.Prev;var v=new n.OutPt;return v.Idx=f.Idx,v.Pt.X=l.X,v.Pt.Y=l.Y,n.use_xyz&&(v.Pt.Z=l.Z),v.Next=M,v.Prev=M.Prev,v.Prev.Next=v,M.Prev=v,R&&(f.Pts=v),v}},n.Clipper.prototype.GetLastOutPt=function(r){var l=this.m_PolyOuts[r.OutIdx];return r.Side===n.EdgeSide.esLeft?l.Pts:l.Pts.Prev},n.Clipper.prototype.SwapPoints=function(r,l){var f=new n.IntPoint1(r.Value);r.Value.X=l.Value.X,r.Value.Y=l.Value.Y,n.use_xyz&&(r.Value.Z=l.Value.Z),l.Value.X=f.X,l.Value.Y=f.Y,n.use_xyz&&(l.Value.Z=f.Z)},n.Clipper.prototype.HorzSegmentsOverlap=function(r,l,f,v){var M;return r>l&&(M=r,r=l,l=M),f>v&&(M=f,f=v,v=M),r<v&&f<l},n.Clipper.prototype.SetHoleState=function(r,l){for(var f=r.PrevInAEL,v=null;f!==null;)f.OutIdx>=0&&f.WindDelta!==0&&(v===null?v=f:v.OutIdx===f.OutIdx&&(v=null)),f=f.PrevInAEL;v===null?(l.FirstLeft=null,l.IsHole=!1):(l.FirstLeft=this.m_PolyOuts[v.OutIdx],l.IsHole=!l.FirstLeft.IsHole)},n.Clipper.prototype.GetDx=function(r,l){return r.Y===l.Y?n.ClipperBase.horizontal:(l.X-r.X)/(l.Y-r.Y)},n.Clipper.prototype.FirstIsBottomPt=function(r,l){for(var f=r.Prev;n.IntPoint.op_Equality(f.Pt,r.Pt)&&f!==r;)f=f.Prev;var v=Math.abs(this.GetDx(r.Pt,f.Pt));for(f=r.Next;n.IntPoint.op_Equality(f.Pt,r.Pt)&&f!==r;)f=f.Next;var M=Math.abs(this.GetDx(r.Pt,f.Pt));for(f=l.Prev;n.IntPoint.op_Equality(f.Pt,l.Pt)&&f!==l;)f=f.Prev;var R=Math.abs(this.GetDx(l.Pt,f.Pt));for(f=l.Next;n.IntPoint.op_Equality(f.Pt,l.Pt)&&f!==l;)f=f.Next;var O=Math.abs(this.GetDx(l.Pt,f.Pt));return Math.max(v,M)===Math.max(R,O)&&Math.min(v,M)===Math.min(R,O)?this.Area(r)>0:v>=R&&v>=O||M>=R&&M>=O},n.Clipper.prototype.GetBottomPt=function(r){for(var l=null,f=r.Next;f!==r;)f.Pt.Y>r.Pt.Y?(r=f,l=null):f.Pt.Y===r.Pt.Y&&f.Pt.X<=r.Pt.X&&(f.Pt.X<r.Pt.X?(l=null,r=f):f.Next!==r&&f.Prev!==r&&(l=f)),f=f.Next;if(l!==null)for(;l!==f;)for(this.FirstIsBottomPt(f,l)||(r=l),l=l.Next;n.IntPoint.op_Inequality(l.Pt,r.Pt);)l=l.Next;return r},n.Clipper.prototype.GetLowermostRec=function(r,l){r.BottomPt===null&&(r.BottomPt=this.GetBottomPt(r.Pts)),l.BottomPt===null&&(l.BottomPt=this.GetBottomPt(l.Pts));var f=r.BottomPt,v=l.BottomPt;return f.Pt.Y>v.Pt.Y?r:f.Pt.Y<v.Pt.Y?l:f.Pt.X<v.Pt.X?r:f.Pt.X>v.Pt.X||f.Next===f?l:v.Next===v||this.FirstIsBottomPt(f,v)?r:l},n.Clipper.prototype.OutRec1RightOfOutRec2=function(r,l){do if(r=r.FirstLeft,r===l)return!0;while(r!==null);return!1},n.Clipper.prototype.GetOutRec=function(r){for(var l=this.m_PolyOuts[r];l!==this.m_PolyOuts[l.Idx];)l=this.m_PolyOuts[l.Idx];return l},n.Clipper.prototype.AppendPolygon=function(r,l){var f=this.m_PolyOuts[r.OutIdx],v=this.m_PolyOuts[l.OutIdx],M;this.OutRec1RightOfOutRec2(f,v)?M=v:this.OutRec1RightOfOutRec2(v,f)?M=f:M=this.GetLowermostRec(f,v);var R=f.Pts,O=R.Prev,U=v.Pts,k=U.Prev;r.Side===n.EdgeSide.esLeft?l.Side===n.EdgeSide.esLeft?(this.ReversePolyPtLinks(U),U.Next=R,R.Prev=U,O.Next=k,k.Prev=O,f.Pts=k):(k.Next=R,R.Prev=k,U.Prev=O,O.Next=U,f.Pts=U):l.Side===n.EdgeSide.esRight?(this.ReversePolyPtLinks(U),O.Next=k,k.Prev=O,U.Next=R,R.Prev=U):(O.Next=U,U.Prev=O,R.Prev=k,k.Next=R),f.BottomPt=null,M===v&&(v.FirstLeft!==f&&(f.FirstLeft=v.FirstLeft),f.IsHole=v.IsHole),v.Pts=null,v.BottomPt=null,v.FirstLeft=f;var V=r.OutIdx,W=l.OutIdx;r.OutIdx=-1,l.OutIdx=-1;for(var G=this.m_ActiveEdges;G!==null;){if(G.OutIdx===W){G.OutIdx=V,G.Side=r.Side;break}G=G.NextInAEL}v.Idx=f.Idx},n.Clipper.prototype.ReversePolyPtLinks=function(r){if(r!==null){var l,f;l=r;do f=l.Next,l.Next=l.Prev,l.Prev=f,l=f;while(l!==r)}},n.Clipper.SwapSides=function(r,l){var f=r.Side;r.Side=l.Side,l.Side=f},n.Clipper.SwapPolyIndexes=function(r,l){var f=r.OutIdx;r.OutIdx=l.OutIdx,l.OutIdx=f},n.Clipper.prototype.IntersectEdges=function(r,l,f){var v=r.OutIdx>=0,M=l.OutIdx>=0;if(n.use_xyz&&this.SetZ(f,r,l),n.use_lines&&(r.WindDelta===0||l.WindDelta===0)){if(r.WindDelta===0&&l.WindDelta===0)return;r.PolyTyp===l.PolyTyp&&r.WindDelta!==l.WindDelta&&this.m_ClipType===n.ClipType.ctUnion?r.WindDelta===0?M&&(this.AddOutPt(r,f),v&&(r.OutIdx=-1)):v&&(this.AddOutPt(l,f),M&&(l.OutIdx=-1)):r.PolyTyp!==l.PolyTyp&&(r.WindDelta===0&&Math.abs(l.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||l.WindCnt2===0)?(this.AddOutPt(r,f),v&&(r.OutIdx=-1)):l.WindDelta===0&&Math.abs(r.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||r.WindCnt2===0)&&(this.AddOutPt(l,f),M&&(l.OutIdx=-1)));return}if(r.PolyTyp===l.PolyTyp)if(this.IsEvenOddFillType(r)){var R=r.WindCnt;r.WindCnt=l.WindCnt,l.WindCnt=R}else r.WindCnt+l.WindDelta===0?r.WindCnt=-r.WindCnt:r.WindCnt+=l.WindDelta,l.WindCnt-r.WindDelta===0?l.WindCnt=-l.WindCnt:l.WindCnt-=r.WindDelta;else this.IsEvenOddFillType(l)?r.WindCnt2=r.WindCnt2===0?1:0:r.WindCnt2+=l.WindDelta,this.IsEvenOddFillType(r)?l.WindCnt2=l.WindCnt2===0?1:0:l.WindCnt2-=r.WindDelta;var O,U,k,V;r.PolyTyp===n.PolyType.ptSubject?(O=this.m_SubjFillType,k=this.m_ClipFillType):(O=this.m_ClipFillType,k=this.m_SubjFillType),l.PolyTyp===n.PolyType.ptSubject?(U=this.m_SubjFillType,V=this.m_ClipFillType):(U=this.m_ClipFillType,V=this.m_SubjFillType);var W,G;switch(O){case n.PolyFillType.pftPositive:W=r.WindCnt;break;case n.PolyFillType.pftNegative:W=-r.WindCnt;break;default:W=Math.abs(r.WindCnt);break}switch(U){case n.PolyFillType.pftPositive:G=l.WindCnt;break;case n.PolyFillType.pftNegative:G=-l.WindCnt;break;default:G=Math.abs(l.WindCnt);break}if(v&&M)W!==0&&W!==1||G!==0&&G!==1||r.PolyTyp!==l.PolyTyp&&this.m_ClipType!==n.ClipType.ctXor?this.AddLocalMaxPoly(r,l,f):(this.AddOutPt(r,f),this.AddOutPt(l,f),n.Clipper.SwapSides(r,l),n.Clipper.SwapPolyIndexes(r,l));else if(v)(G===0||G===1)&&(this.AddOutPt(r,f),n.Clipper.SwapSides(r,l),n.Clipper.SwapPolyIndexes(r,l));else if(M)(W===0||W===1)&&(this.AddOutPt(l,f),n.Clipper.SwapSides(r,l),n.Clipper.SwapPolyIndexes(r,l));else if((W===0||W===1)&&(G===0||G===1)){var Z,it;switch(k){case n.PolyFillType.pftPositive:Z=r.WindCnt2;break;case n.PolyFillType.pftNegative:Z=-r.WindCnt2;break;default:Z=Math.abs(r.WindCnt2);break}switch(V){case n.PolyFillType.pftPositive:it=l.WindCnt2;break;case n.PolyFillType.pftNegative:it=-l.WindCnt2;break;default:it=Math.abs(l.WindCnt2);break}if(r.PolyTyp!==l.PolyTyp)this.AddLocalMinPoly(r,l,f);else if(W===1&&G===1)switch(this.m_ClipType){case n.ClipType.ctIntersection:Z>0&&it>0&&this.AddLocalMinPoly(r,l,f);break;case n.ClipType.ctUnion:Z<=0&&it<=0&&this.AddLocalMinPoly(r,l,f);break;case n.ClipType.ctDifference:(r.PolyTyp===n.PolyType.ptClip&&Z>0&&it>0||r.PolyTyp===n.PolyType.ptSubject&&Z<=0&&it<=0)&&this.AddLocalMinPoly(r,l,f);break;case n.ClipType.ctXor:this.AddLocalMinPoly(r,l,f);break}else n.Clipper.SwapSides(r,l)}},n.Clipper.prototype.DeleteFromSEL=function(r){var l=r.PrevInSEL,f=r.NextInSEL;l===null&&f===null&&r!==this.m_SortedEdges||(l!==null?l.NextInSEL=f:this.m_SortedEdges=f,f!==null&&(f.PrevInSEL=l),r.NextInSEL=null,r.PrevInSEL=null)},n.Clipper.prototype.ProcessHorizontals=function(){for(var r={};this.PopEdgeFromSEL(r);)this.ProcessHorizontal(r.v)},n.Clipper.prototype.GetHorzDirection=function(r,l){r.Bot.X<r.Top.X?(l.Left=r.Bot.X,l.Right=r.Top.X,l.Dir=n.Direction.dLeftToRight):(l.Left=r.Top.X,l.Right=r.Bot.X,l.Dir=n.Direction.dRightToLeft)},n.Clipper.prototype.ProcessHorizontal=function(r){var l={Dir:null,Left:null,Right:null};this.GetHorzDirection(r,l);for(var f=l.Dir,v=l.Left,M=l.Right,R=r.WindDelta===0,O=r,U=null;O.NextInLML!==null&&n.ClipperBase.IsHorizontal(O.NextInLML);)O=O.NextInLML;O.NextInLML===null&&(U=this.GetMaximaPair(O));var k=this.m_Maxima;if(k!==null)if(f===n.Direction.dLeftToRight){for(;k!==null&&k.X<=r.Bot.X;)k=k.Next;k!==null&&k.X>=O.Top.X&&(k=null)}else{for(;k.Next!==null&&k.Next.X<r.Bot.X;)k=k.Next;k.X<=O.Top.X&&(k=null)}for(var V=null;;){for(var W=r===O,G=this.GetNextInAEL(r,f);G!==null;){if(k!==null)if(f===n.Direction.dLeftToRight)for(;k!==null&&k.X<G.Curr.X;)r.OutIdx>=0&&!R&&this.AddOutPt(r,new n.IntPoint2(k.X,r.Bot.Y)),k=k.Next;else for(;k!==null&&k.X>G.Curr.X;)r.OutIdx>=0&&!R&&this.AddOutPt(r,new n.IntPoint2(k.X,r.Bot.Y)),k=k.Prev;if(f===n.Direction.dLeftToRight&&G.Curr.X>M||f===n.Direction.dRightToLeft&&G.Curr.X<v||G.Curr.X===r.Top.X&&r.NextInLML!==null&&G.Dx<r.NextInLML.Dx)break;if(r.OutIdx>=0&&!R){n.use_xyz&&(f===n.Direction.dLeftToRight?this.SetZ(G.Curr,r,G):this.SetZ(G.Curr,G,r)),V=this.AddOutPt(r,G.Curr);for(var Z=this.m_SortedEdges;Z!==null;){if(Z.OutIdx>=0&&this.HorzSegmentsOverlap(r.Bot.X,r.Top.X,Z.Bot.X,Z.Top.X)){var it=this.GetLastOutPt(Z);this.AddJoin(it,V,Z.Top)}Z=Z.NextInSEL}this.AddGhostJoin(V,r.Bot)}if(G===U&&W){r.OutIdx>=0&&this.AddLocalMaxPoly(r,U,r.Top),this.DeleteFromAEL(r),this.DeleteFromAEL(U);return}if(f===n.Direction.dLeftToRight){var pt=new n.IntPoint2(G.Curr.X,r.Curr.Y);this.IntersectEdges(r,G,pt)}else{var pt=new n.IntPoint2(G.Curr.X,r.Curr.Y);this.IntersectEdges(G,r,pt)}var mt=this.GetNextInAEL(G,f);this.SwapPositionsInAEL(r,G),G=mt}if(r.NextInLML===null||!n.ClipperBase.IsHorizontal(r.NextInLML))break;r=this.UpdateEdgeIntoAEL(r),r.OutIdx>=0&&this.AddOutPt(r,r.Bot),l={Dir:f,Left:v,Right:M},this.GetHorzDirection(r,l),f=l.Dir,v=l.Left,M=l.Right}if(r.OutIdx>=0&&V===null){V=this.GetLastOutPt(r);for(var Z=this.m_SortedEdges;Z!==null;){if(Z.OutIdx>=0&&this.HorzSegmentsOverlap(r.Bot.X,r.Top.X,Z.Bot.X,Z.Top.X)){var it=this.GetLastOutPt(Z);this.AddJoin(it,V,Z.Top)}Z=Z.NextInSEL}this.AddGhostJoin(V,r.Top)}if(r.NextInLML!==null)if(r.OutIdx>=0){if(V=this.AddOutPt(r,r.Top),r=this.UpdateEdgeIntoAEL(r),r.WindDelta===0)return;var Dt=r.PrevInAEL,mt=r.NextInAEL;if(Dt!==null&&Dt.Curr.X===r.Bot.X&&Dt.Curr.Y===r.Bot.Y&&Dt.WindDelta===0&&Dt.OutIdx>=0&&Dt.Curr.Y>Dt.Top.Y&&n.ClipperBase.SlopesEqual3(r,Dt,this.m_UseFullRange)){var it=this.AddOutPt(Dt,r.Bot);this.AddJoin(V,it,r.Top)}else if(mt!==null&&mt.Curr.X===r.Bot.X&&mt.Curr.Y===r.Bot.Y&&mt.WindDelta!==0&&mt.OutIdx>=0&&mt.Curr.Y>mt.Top.Y&&n.ClipperBase.SlopesEqual3(r,mt,this.m_UseFullRange)){var it=this.AddOutPt(mt,r.Bot);this.AddJoin(V,it,r.Top)}}else r=this.UpdateEdgeIntoAEL(r);else r.OutIdx>=0&&this.AddOutPt(r,r.Top),this.DeleteFromAEL(r)},n.Clipper.prototype.GetNextInAEL=function(r,l){return l===n.Direction.dLeftToRight?r.NextInAEL:r.PrevInAEL},n.Clipper.prototype.IsMinima=function(r){return r!==null&&r.Prev.NextInLML!==r&&r.Next.NextInLML!==r},n.Clipper.prototype.IsMaxima=function(r,l){return r!==null&&r.Top.Y===l&&r.NextInLML===null},n.Clipper.prototype.IsIntermediate=function(r,l){return r.Top.Y===l&&r.NextInLML!==null},n.Clipper.prototype.GetMaximaPair=function(r){return n.IntPoint.op_Equality(r.Next.Top,r.Top)&&r.Next.NextInLML===null?r.Next:n.IntPoint.op_Equality(r.Prev.Top,r.Top)&&r.Prev.NextInLML===null?r.Prev:null},n.Clipper.prototype.GetMaximaPairEx=function(r){var l=this.GetMaximaPair(r);return l===null||l.OutIdx===n.ClipperBase.Skip||l.NextInAEL===l.PrevInAEL&&!n.ClipperBase.IsHorizontal(l)?null:l},n.Clipper.prototype.ProcessIntersections=function(r){if(this.m_ActiveEdges===null)return!0;try{if(this.BuildIntersectList(r),this.m_IntersectList.length===0)return!0;if(this.m_IntersectList.length===1||this.FixupIntersectionOrder())this.ProcessIntersectList();else return!1}catch{this.m_SortedEdges=null,this.m_IntersectList.length=0,n.Error("ProcessIntersections error")}return this.m_SortedEdges=null,!0},n.Clipper.prototype.BuildIntersectList=function(r){if(this.m_ActiveEdges!==null){var l=this.m_ActiveEdges;for(this.m_SortedEdges=l;l!==null;)l.PrevInSEL=l.PrevInAEL,l.NextInSEL=l.NextInAEL,l.Curr.X=n.Clipper.TopX(l,r),l=l.NextInAEL;for(var f=!0;f&&this.m_SortedEdges!==null;){for(f=!1,l=this.m_SortedEdges;l.NextInSEL!==null;){var v=l.NextInSEL,M=new n.IntPoint0;if(l.Curr.X>v.Curr.X){this.IntersectPoint(l,v,M),M.Y<r&&(M=new n.IntPoint2(n.Clipper.TopX(l,r),r));var R=new n.IntersectNode;R.Edge1=l,R.Edge2=v,R.Pt.X=M.X,R.Pt.Y=M.Y,n.use_xyz&&(R.Pt.Z=M.Z),this.m_IntersectList.push(R),this.SwapPositionsInSEL(l,v),f=!0}else l=v}if(l.PrevInSEL!==null)l.PrevInSEL.NextInSEL=null;else break}this.m_SortedEdges=null}},n.Clipper.prototype.EdgesAdjacent=function(r){return r.Edge1.NextInSEL===r.Edge2||r.Edge1.PrevInSEL===r.Edge2},n.Clipper.IntersectNodeSort=function(r,l){return l.Pt.Y-r.Pt.Y},n.Clipper.prototype.FixupIntersectionOrder=function(){this.m_IntersectList.sort(this.m_IntersectNodeComparer),this.CopyAELToSEL();for(var r=this.m_IntersectList.length,l=0;l<r;l++){if(!this.EdgesAdjacent(this.m_IntersectList[l])){for(var f=l+1;f<r&&!this.EdgesAdjacent(this.m_IntersectList[f]);)f++;if(f===r)return!1;var v=this.m_IntersectList[l];this.m_IntersectList[l]=this.m_IntersectList[f],this.m_IntersectList[f]=v}this.SwapPositionsInSEL(this.m_IntersectList[l].Edge1,this.m_IntersectList[l].Edge2)}return!0},n.Clipper.prototype.ProcessIntersectList=function(){for(var r=0,l=this.m_IntersectList.length;r<l;r++){var f=this.m_IntersectList[r];this.IntersectEdges(f.Edge1,f.Edge2,f.Pt),this.SwapPositionsInAEL(f.Edge1,f.Edge2)}this.m_IntersectList.length=0};var Ud=function(r){return r<0?Math.ceil(r-.5):Math.round(r)},kd=function(r){return r<0?Math.ceil(r-.5):Math.floor(r+.5)},zd=function(r){return r<0?-Math.round(Math.abs(r)):Math.round(r)},Vd=function(r){return r<0?(r-=.5,r<-2147483648?Math.ceil(r):r|0):(r+=.5,r>2147483647?Math.floor(r):r|0)};s.msie?n.Clipper.Round=Ud:s.chromium?n.Clipper.Round=zd:s.safari?n.Clipper.Round=Vd:n.Clipper.Round=kd,n.Clipper.TopX=function(r,l){return l===r.Top.Y?r.Top.X:r.Bot.X+n.Clipper.Round(r.Dx*(l-r.Bot.Y))},n.Clipper.prototype.IntersectPoint=function(r,l,f){f.X=0,f.Y=0;var v,M;if(r.Dx===l.Dx){f.Y=r.Curr.Y,f.X=n.Clipper.TopX(r,f.Y);return}if(r.Delta.X===0)f.X=r.Bot.X,n.ClipperBase.IsHorizontal(l)?f.Y=l.Bot.Y:(M=l.Bot.Y-l.Bot.X/l.Dx,f.Y=n.Clipper.Round(f.X/l.Dx+M));else if(l.Delta.X===0)f.X=l.Bot.X,n.ClipperBase.IsHorizontal(r)?f.Y=r.Bot.Y:(v=r.Bot.Y-r.Bot.X/r.Dx,f.Y=n.Clipper.Round(f.X/r.Dx+v));else{v=r.Bot.X-r.Bot.Y*r.Dx,M=l.Bot.X-l.Bot.Y*l.Dx;var R=(M-v)/(r.Dx-l.Dx);f.Y=n.Clipper.Round(R),Math.abs(r.Dx)<Math.abs(l.Dx)?f.X=n.Clipper.Round(r.Dx*R+v):f.X=n.Clipper.Round(l.Dx*R+M)}if(f.Y<r.Top.Y||f.Y<l.Top.Y){if(r.Top.Y>l.Top.Y)return f.Y=r.Top.Y,f.X=n.Clipper.TopX(l,r.Top.Y),f.X<r.Top.X;f.Y=l.Top.Y,Math.abs(r.Dx)<Math.abs(l.Dx)?f.X=n.Clipper.TopX(r,f.Y):f.X=n.Clipper.TopX(l,f.Y)}f.Y>r.Curr.Y&&(f.Y=r.Curr.Y,Math.abs(r.Dx)>Math.abs(l.Dx)?f.X=n.Clipper.TopX(l,f.Y):f.X=n.Clipper.TopX(r,f.Y))},n.Clipper.prototype.ProcessEdgesAtTopOfScanbeam=function(r){for(var l=this.m_ActiveEdges;l!==null;){var f=this.IsMaxima(l,r);if(f){var v=this.GetMaximaPairEx(l);f=v===null||!n.ClipperBase.IsHorizontal(v)}if(f){this.StrictlySimple&&this.InsertMaxima(l.Top.X);var M=l.PrevInAEL;this.DoMaxima(l),M===null?l=this.m_ActiveEdges:l=M.NextInAEL}else{if(this.IsIntermediate(l,r)&&n.ClipperBase.IsHorizontal(l.NextInLML)?(l=this.UpdateEdgeIntoAEL(l),l.OutIdx>=0&&this.AddOutPt(l,l.Bot),this.AddEdgeToSEL(l)):(l.Curr.X=n.Clipper.TopX(l,r),l.Curr.Y=r),n.use_xyz&&(l.Top.Y===r?l.Curr.Z=l.Top.Z:l.Bot.Y===r?l.Curr.Z=l.Bot.Z:l.Curr.Z=0),this.StrictlySimple){var M=l.PrevInAEL;if(l.OutIdx>=0&&l.WindDelta!==0&&M!==null&&M.OutIdx>=0&&M.Curr.X===l.Curr.X&&M.WindDelta!==0){var R=new n.IntPoint1(l.Curr);n.use_xyz&&this.SetZ(R,M,l);var O=this.AddOutPt(M,R),U=this.AddOutPt(l,R);this.AddJoin(O,U,R)}}l=l.NextInAEL}}for(this.ProcessHorizontals(),this.m_Maxima=null,l=this.m_ActiveEdges;l!==null;){if(this.IsIntermediate(l,r)){var O=null;l.OutIdx>=0&&(O=this.AddOutPt(l,l.Top)),l=this.UpdateEdgeIntoAEL(l);var M=l.PrevInAEL,k=l.NextInAEL;if(M!==null&&M.Curr.X===l.Bot.X&&M.Curr.Y===l.Bot.Y&&O!==null&&M.OutIdx>=0&&M.Curr.Y===M.Top.Y&&n.ClipperBase.SlopesEqual5(l.Curr,l.Top,M.Curr,M.Top,this.m_UseFullRange)&&l.WindDelta!==0&&M.WindDelta!==0){var U=this.AddOutPt(ePrev2,l.Bot);this.AddJoin(O,U,l.Top)}else if(k!==null&&k.Curr.X===l.Bot.X&&k.Curr.Y===l.Bot.Y&&O!==null&&k.OutIdx>=0&&k.Curr.Y===k.Top.Y&&n.ClipperBase.SlopesEqual5(l.Curr,l.Top,k.Curr,k.Top,this.m_UseFullRange)&&l.WindDelta!==0&&k.WindDelta!==0){var U=this.AddOutPt(k,l.Bot);this.AddJoin(O,U,l.Top)}}l=l.NextInAEL}},n.Clipper.prototype.DoMaxima=function(r){var l=this.GetMaximaPairEx(r);if(l===null){r.OutIdx>=0&&this.AddOutPt(r,r.Top),this.DeleteFromAEL(r);return}for(var f=r.NextInAEL;f!==null&&f!==l;)this.IntersectEdges(r,f,r.Top),this.SwapPositionsInAEL(r,f),f=r.NextInAEL;r.OutIdx===-1&&l.OutIdx===-1?(this.DeleteFromAEL(r),this.DeleteFromAEL(l)):r.OutIdx>=0&&l.OutIdx>=0?(r.OutIdx>=0&&this.AddLocalMaxPoly(r,l,r.Top),this.DeleteFromAEL(r),this.DeleteFromAEL(l)):n.use_lines&&r.WindDelta===0?(r.OutIdx>=0&&(this.AddOutPt(r,r.Top),r.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(r),l.OutIdx>=0&&(this.AddOutPt(l,r.Top),l.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(l)):n.Error("DoMaxima error")},n.Clipper.ReversePaths=function(r){for(var l=0,f=r.length;l<f;l++)r[l].reverse()},n.Clipper.Orientation=function(r){return n.Clipper.Area(r)>=0},n.Clipper.prototype.PointCount=function(r){if(r===null)return 0;var l=0,f=r;do l++,f=f.Next;while(f!==r);return l},n.Clipper.prototype.BuildResult=function(r){n.Clear(r);for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var v=this.m_PolyOuts[l];if(v.Pts!==null){var M=v.Pts.Prev,R=this.PointCount(M);if(!(R<2)){for(var O=new Array(R),U=0;U<R;U++)O[U]=M.Pt,M=M.Prev;r.push(O)}}}},n.Clipper.prototype.BuildResult2=function(r){r.Clear();for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var v=this.m_PolyOuts[l],M=this.PointCount(v.Pts);if(!(v.IsOpen&&M<2||!v.IsOpen&&M<3)){this.FixHoleLinkage(v);var R=new n.PolyNode;r.m_AllPolys.push(R),v.PolyNode=R,R.m_polygon.length=M;for(var O=v.Pts.Prev,U=0;U<M;U++)R.m_polygon[U]=O.Pt,O=O.Prev}}for(var l=0,f=this.m_PolyOuts.length;l<f;l++){var v=this.m_PolyOuts[l];v.PolyNode!==null&&(v.IsOpen?(v.PolyNode.IsOpen=!0,r.AddChild(v.PolyNode)):v.FirstLeft!==null&&v.FirstLeft.PolyNode!==null?v.FirstLeft.PolyNode.AddChild(v.PolyNode):r.AddChild(v.PolyNode))}},n.Clipper.prototype.FixupOutPolyline=function(r){for(var l=r.Pts,f=l.Prev;l!==f;)if(l=l.Next,n.IntPoint.op_Equality(l.Pt,l.Prev.Pt)){l===f&&(f=l.Prev);var v=l.Prev;v.Next=l.Next,l.Next.Prev=v,l=v}l===l.Prev&&(r.Pts=null)},n.Clipper.prototype.FixupOutPolygon=function(r){var l=null;r.BottomPt=null;for(var f=r.Pts,v=this.PreserveCollinear||this.StrictlySimple;;){if(f.Prev===f||f.Prev===f.Next){r.Pts=null;return}if(n.IntPoint.op_Equality(f.Pt,f.Next.Pt)||n.IntPoint.op_Equality(f.Pt,f.Prev.Pt)||n.ClipperBase.SlopesEqual4(f.Prev.Pt,f.Pt,f.Next.Pt,this.m_UseFullRange)&&(!v||!this.Pt2IsBetweenPt1AndPt3(f.Prev.Pt,f.Pt,f.Next.Pt)))l=null,f.Prev.Next=f.Next,f.Next.Prev=f.Prev,f=f.Prev;else{if(f===l)break;l===null&&(l=f),f=f.Next}}r.Pts=f},n.Clipper.prototype.DupOutPt=function(r,l){var f=new n.OutPt;return f.Pt.X=r.Pt.X,f.Pt.Y=r.Pt.Y,n.use_xyz&&(f.Pt.Z=r.Pt.Z),f.Idx=r.Idx,l?(f.Next=r.Next,f.Prev=r,r.Next.Prev=f,r.Next=f):(f.Prev=r.Prev,f.Next=r,r.Prev.Next=f,r.Prev=f),f},n.Clipper.prototype.GetOverlap=function(r,l,f,v,M){return r<l?f<v?(M.Left=Math.max(r,f),M.Right=Math.min(l,v)):(M.Left=Math.max(r,v),M.Right=Math.min(l,f)):f<v?(M.Left=Math.max(l,f),M.Right=Math.min(r,v)):(M.Left=Math.max(l,v),M.Right=Math.min(r,f)),M.Left<M.Right},n.Clipper.prototype.JoinHorz=function(r,l,f,v,M,R){var O=r.Pt.X>l.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight,U=f.Pt.X>v.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight;if(O===U)return!1;if(O===n.Direction.dLeftToRight){for(;r.Next.Pt.X<=M.X&&r.Next.Pt.X>=r.Pt.X&&r.Next.Pt.Y===M.Y;)r=r.Next;R&&r.Pt.X!==M.X&&(r=r.Next),l=this.DupOutPt(r,!R),n.IntPoint.op_Inequality(l.Pt,M)&&(r=l,r.Pt.X=M.X,r.Pt.Y=M.Y,n.use_xyz&&(r.Pt.Z=M.Z),l=this.DupOutPt(r,!R))}else{for(;r.Next.Pt.X>=M.X&&r.Next.Pt.X<=r.Pt.X&&r.Next.Pt.Y===M.Y;)r=r.Next;!R&&r.Pt.X!==M.X&&(r=r.Next),l=this.DupOutPt(r,R),n.IntPoint.op_Inequality(l.Pt,M)&&(r=l,r.Pt.X=M.X,r.Pt.Y=M.Y,n.use_xyz&&(r.Pt.Z=M.Z),l=this.DupOutPt(r,R))}if(U===n.Direction.dLeftToRight){for(;f.Next.Pt.X<=M.X&&f.Next.Pt.X>=f.Pt.X&&f.Next.Pt.Y===M.Y;)f=f.Next;R&&f.Pt.X!==M.X&&(f=f.Next),v=this.DupOutPt(f,!R),n.IntPoint.op_Inequality(v.Pt,M)&&(f=v,f.Pt.X=M.X,f.Pt.Y=M.Y,n.use_xyz&&(f.Pt.Z=M.Z),v=this.DupOutPt(f,!R))}else{for(;f.Next.Pt.X>=M.X&&f.Next.Pt.X<=f.Pt.X&&f.Next.Pt.Y===M.Y;)f=f.Next;!R&&f.Pt.X!==M.X&&(f=f.Next),v=this.DupOutPt(f,R),n.IntPoint.op_Inequality(v.Pt,M)&&(f=v,f.Pt.X=M.X,f.Pt.Y=M.Y,n.use_xyz&&(f.Pt.Z=M.Z),v=this.DupOutPt(f,R))}return O===n.Direction.dLeftToRight===R?(r.Prev=f,f.Next=r,l.Next=v,v.Prev=l):(r.Next=f,f.Prev=r,l.Prev=v,v.Next=l),!0},n.Clipper.prototype.JoinPoints=function(r,l,f){var v=r.OutPt1,M=new n.OutPt,R=r.OutPt2,O=new n.OutPt,U=r.OutPt1.Pt.Y===r.OffPt.Y;if(U&&n.IntPoint.op_Equality(r.OffPt,r.OutPt1.Pt)&&n.IntPoint.op_Equality(r.OffPt,r.OutPt2.Pt)){if(l!==f)return!1;for(M=r.OutPt1.Next;M!==v&&n.IntPoint.op_Equality(M.Pt,r.OffPt);)M=M.Next;var k=M.Pt.Y>r.OffPt.Y;for(O=r.OutPt2.Next;O!==R&&n.IntPoint.op_Equality(O.Pt,r.OffPt);)O=O.Next;var V=O.Pt.Y>r.OffPt.Y;return k===V?!1:k?(M=this.DupOutPt(v,!1),O=this.DupOutPt(R,!0),v.Prev=R,R.Next=v,M.Next=O,O.Prev=M,r.OutPt1=v,r.OutPt2=M,!0):(M=this.DupOutPt(v,!0),O=this.DupOutPt(R,!1),v.Next=R,R.Prev=v,M.Prev=O,O.Next=M,r.OutPt1=v,r.OutPt2=M,!0)}else if(U){for(M=v;v.Prev.Pt.Y===v.Pt.Y&&v.Prev!==M&&v.Prev!==R;)v=v.Prev;for(;M.Next.Pt.Y===M.Pt.Y&&M.Next!==v&&M.Next!==R;)M=M.Next;if(M.Next===v||M.Next===R)return!1;for(O=R;R.Prev.Pt.Y===R.Pt.Y&&R.Prev!==O&&R.Prev!==M;)R=R.Prev;for(;O.Next.Pt.Y===O.Pt.Y&&O.Next!==R&&O.Next!==v;)O=O.Next;if(O.Next===R||O.Next===v)return!1;var W={Left:null,Right:null};if(!this.GetOverlap(v.Pt.X,M.Pt.X,R.Pt.X,O.Pt.X,W))return!1;var G=W.Left,Z=W.Right,it=new n.IntPoint0,pt;return v.Pt.X>=G&&v.Pt.X<=Z?(it.X=v.Pt.X,it.Y=v.Pt.Y,n.use_xyz&&(it.Z=v.Pt.Z),pt=v.Pt.X>M.Pt.X):R.Pt.X>=G&&R.Pt.X<=Z?(it.X=R.Pt.X,it.Y=R.Pt.Y,n.use_xyz&&(it.Z=R.Pt.Z),pt=R.Pt.X>O.Pt.X):M.Pt.X>=G&&M.Pt.X<=Z?(it.X=M.Pt.X,it.Y=M.Pt.Y,n.use_xyz&&(it.Z=M.Pt.Z),pt=M.Pt.X>v.Pt.X):(it.X=O.Pt.X,it.Y=O.Pt.Y,n.use_xyz&&(it.Z=O.Pt.Z),pt=O.Pt.X>R.Pt.X),r.OutPt1=v,r.OutPt2=R,this.JoinHorz(v,M,R,O,it,pt)}else{for(M=v.Next;n.IntPoint.op_Equality(M.Pt,v.Pt)&&M!==v;)M=M.Next;var mt=M.Pt.Y>v.Pt.Y||!n.ClipperBase.SlopesEqual4(v.Pt,M.Pt,r.OffPt,this.m_UseFullRange);if(mt){for(M=v.Prev;n.IntPoint.op_Equality(M.Pt,v.Pt)&&M!==v;)M=M.Prev;if(M.Pt.Y>v.Pt.Y||!n.ClipperBase.SlopesEqual4(v.Pt,M.Pt,r.OffPt,this.m_UseFullRange))return!1}for(O=R.Next;n.IntPoint.op_Equality(O.Pt,R.Pt)&&O!==R;)O=O.Next;var Dt=O.Pt.Y>R.Pt.Y||!n.ClipperBase.SlopesEqual4(R.Pt,O.Pt,r.OffPt,this.m_UseFullRange);if(Dt){for(O=R.Prev;n.IntPoint.op_Equality(O.Pt,R.Pt)&&O!==R;)O=O.Prev;if(O.Pt.Y>R.Pt.Y||!n.ClipperBase.SlopesEqual4(R.Pt,O.Pt,r.OffPt,this.m_UseFullRange))return!1}return M===v||O===R||M===O||l===f&&mt===Dt?!1:mt?(M=this.DupOutPt(v,!1),O=this.DupOutPt(R,!0),v.Prev=R,R.Next=v,M.Next=O,O.Prev=M,r.OutPt1=v,r.OutPt2=M,!0):(M=this.DupOutPt(v,!0),O=this.DupOutPt(R,!1),v.Next=R,R.Prev=v,M.Prev=O,O.Next=M,r.OutPt1=v,r.OutPt2=M,!0)}},n.Clipper.GetBounds=function(r){for(var l=0,f=r.length;l<f&&r[l].length===0;)l++;if(l===f)return new n.IntRect(0,0,0,0);var v=new n.IntRect;for(v.left=r[l][0].X,v.right=v.left,v.top=r[l][0].Y,v.bottom=v.top;l<f;l++)for(var M=0,R=r[l].length;M<R;M++)r[l][M].X<v.left?v.left=r[l][M].X:r[l][M].X>v.right&&(v.right=r[l][M].X),r[l][M].Y<v.top?v.top=r[l][M].Y:r[l][M].Y>v.bottom&&(v.bottom=r[l][M].Y);return v},n.Clipper.prototype.GetBounds2=function(r){var l=r,f=new n.IntRect;for(f.left=r.Pt.X,f.right=r.Pt.X,f.top=r.Pt.Y,f.bottom=r.Pt.Y,r=r.Next;r!==l;)r.Pt.X<f.left&&(f.left=r.Pt.X),r.Pt.X>f.right&&(f.right=r.Pt.X),r.Pt.Y<f.top&&(f.top=r.Pt.Y),r.Pt.Y>f.bottom&&(f.bottom=r.Pt.Y),r=r.Next;return f},n.Clipper.PointInPolygon=function(r,l){var f=0,v=l.length;if(v<3)return 0;for(var M=l[0],R=1;R<=v;++R){var O=R===v?l[0]:l[R];if(O.Y===r.Y&&(O.X===r.X||M.Y===r.Y&&O.X>r.X==M.X<r.X))return-1;if(M.Y<r.Y!=O.Y<r.Y){if(M.X>=r.X)if(O.X>r.X)f=1-f;else{var U=(M.X-r.X)*(O.Y-r.Y)-(O.X-r.X)*(M.Y-r.Y);if(U===0)return-1;U>0==O.Y>M.Y&&(f=1-f)}else if(O.X>r.X){var U=(M.X-r.X)*(O.Y-r.Y)-(O.X-r.X)*(M.Y-r.Y);if(U===0)return-1;U>0==O.Y>M.Y&&(f=1-f)}}M=O}return f},n.Clipper.prototype.PointInPolygon=function(r,l){var f=0,v=l,M=r.X,R=r.Y,O=l.Pt.X,U=l.Pt.Y;do{l=l.Next;var k=l.Pt.X,V=l.Pt.Y;if(V===R&&(k===M||U===R&&k>M==O<M))return-1;if(U<R!=V<R){if(O>=M)if(k>M)f=1-f;else{var W=(O-M)*(V-R)-(k-M)*(U-R);if(W===0)return-1;W>0==V>U&&(f=1-f)}else if(k>M){var W=(O-M)*(V-R)-(k-M)*(U-R);if(W===0)return-1;W>0==V>U&&(f=1-f)}}O=k,U=V}while(v!==l);return f},n.Clipper.prototype.Poly2ContainsPoly1=function(r,l){var f=r;do{var v=this.PointInPolygon(f.Pt,l);if(v>=0)return v>0;f=f.Next}while(f!==r);return!0},n.Clipper.prototype.FixupFirstLefts1=function(r,l){for(var f,v,M=0,R=this.m_PolyOuts.length;M<R;M++)f=this.m_PolyOuts[M],v=n.Clipper.ParseFirstLeft(f.FirstLeft),f.Pts!==null&&v===r&&this.Poly2ContainsPoly1(f.Pts,l.Pts)&&(f.FirstLeft=l)},n.Clipper.prototype.FixupFirstLefts2=function(r,l){for(var f=l.FirstLeft,v,M,R=0,O=this.m_PolyOuts.length;R<O;R++)v=this.m_PolyOuts[R],!(v.Pts===null||v===l||v===r)&&(M=n.Clipper.ParseFirstLeft(v.FirstLeft),!(M!==f&&M!==r&&M!==l)&&(this.Poly2ContainsPoly1(v.Pts,r.Pts)?v.FirstLeft=r:this.Poly2ContainsPoly1(v.Pts,l.Pts)?v.FirstLeft=l:(v.FirstLeft===r||v.FirstLeft===l)&&(v.FirstLeft=f)))},n.Clipper.prototype.FixupFirstLefts3=function(r,l){for(var f,v,M=0,R=this.m_PolyOuts.length;M<R;M++)f=this.m_PolyOuts[M],v=n.Clipper.ParseFirstLeft(f.FirstLeft),f.Pts!==null&&v===r&&(f.FirstLeft=l)},n.Clipper.ParseFirstLeft=function(r){for(;r!==null&&r.Pts===null;)r=r.FirstLeft;return r},n.Clipper.prototype.JoinCommonEdges=function(){for(var r=0,l=this.m_Joins.length;r<l;r++){var f=this.m_Joins[r],v=this.GetOutRec(f.OutPt1.Idx),M=this.GetOutRec(f.OutPt2.Idx);if(!(v.Pts===null||M.Pts===null)&&!(v.IsOpen||M.IsOpen)){var R;v===M?R=v:this.OutRec1RightOfOutRec2(v,M)?R=M:this.OutRec1RightOfOutRec2(M,v)?R=v:R=this.GetLowermostRec(v,M),this.JoinPoints(f,v,M)&&(v===M?(v.Pts=f.OutPt1,v.BottomPt=null,M=this.CreateOutRec(),M.Pts=f.OutPt2,this.UpdateOutPtIdxs(M),this.Poly2ContainsPoly1(M.Pts,v.Pts)?(M.IsHole=!v.IsHole,M.FirstLeft=v,this.m_UsingPolyTree&&this.FixupFirstLefts2(M,v),(M.IsHole^this.ReverseSolution)==this.Area$1(M)>0&&this.ReversePolyPtLinks(M.Pts)):this.Poly2ContainsPoly1(v.Pts,M.Pts)?(M.IsHole=v.IsHole,v.IsHole=!M.IsHole,M.FirstLeft=v.FirstLeft,v.FirstLeft=M,this.m_UsingPolyTree&&this.FixupFirstLefts2(v,M),(v.IsHole^this.ReverseSolution)==this.Area$1(v)>0&&this.ReversePolyPtLinks(v.Pts)):(M.IsHole=v.IsHole,M.FirstLeft=v.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(v,M))):(M.Pts=null,M.BottomPt=null,M.Idx=v.Idx,v.IsHole=R.IsHole,R===M&&(v.FirstLeft=M.FirstLeft),M.FirstLeft=v,this.m_UsingPolyTree&&this.FixupFirstLefts3(M,v)))}}},n.Clipper.prototype.UpdateOutPtIdxs=function(r){var l=r.Pts;do l.Idx=r.Idx,l=l.Prev;while(l!==r.Pts)},n.Clipper.prototype.DoSimplePolygons=function(){for(var r=0;r<this.m_PolyOuts.length;){var l=this.m_PolyOuts[r++],f=l.Pts;if(!(f===null||l.IsOpen))do{for(var v=f.Next;v!==l.Pts;){if(n.IntPoint.op_Equality(f.Pt,v.Pt)&&v.Next!==f&&v.Prev!==f){var M=f.Prev,R=v.Prev;f.Prev=R,R.Next=f,v.Prev=M,M.Next=v,l.Pts=f;var O=this.CreateOutRec();O.Pts=v,this.UpdateOutPtIdxs(O),this.Poly2ContainsPoly1(O.Pts,l.Pts)?(O.IsHole=!l.IsHole,O.FirstLeft=l,this.m_UsingPolyTree&&this.FixupFirstLefts2(O,l)):this.Poly2ContainsPoly1(l.Pts,O.Pts)?(O.IsHole=l.IsHole,l.IsHole=!O.IsHole,O.FirstLeft=l.FirstLeft,l.FirstLeft=O,this.m_UsingPolyTree&&this.FixupFirstLefts2(l,O)):(O.IsHole=l.IsHole,O.FirstLeft=l.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(l,O)),v=f}v=v.Next}f=f.Next}while(f!==l.Pts)}},n.Clipper.Area=function(r){if(!Array.isArray(r))return 0;var l=r.length;if(l<3)return 0;for(var f=0,v=0,M=l-1;v<l;++v)f+=(r[M].X+r[v].X)*(r[M].Y-r[v].Y),M=v;return-f*.5},n.Clipper.prototype.Area=function(r){var l=r;if(r===null)return 0;var f=0;do f=f+(r.Prev.Pt.X+r.Pt.X)*(r.Prev.Pt.Y-r.Pt.Y),r=r.Next;while(r!==l);return f*.5},n.Clipper.prototype.Area$1=function(r){return this.Area(r.Pts)},n.Clipper.SimplifyPolygon=function(r,l){var f=new Array,v=new n.Clipper(0);return v.StrictlySimple=!0,v.AddPath(r,n.PolyType.ptSubject,!0),v.Execute(n.ClipType.ctUnion,f,l,l),f},n.Clipper.SimplifyPolygons=function(r,l){typeof l>"u"&&(l=n.PolyFillType.pftEvenOdd);var f=new Array,v=new n.Clipper(0);return v.StrictlySimple=!0,v.AddPaths(r,n.PolyType.ptSubject,!0),v.Execute(n.ClipType.ctUnion,f,l,l),f},n.Clipper.DistanceSqrd=function(r,l){var f=r.X-l.X,v=r.Y-l.Y;return f*f+v*v},n.Clipper.DistanceFromLineSqrd=function(r,l,f){var v=l.Y-f.Y,M=f.X-l.X,R=v*l.X+M*l.Y;return R=v*r.X+M*r.Y-R,R*R/(v*v+M*M)},n.Clipper.SlopesNearCollinear=function(r,l,f,v){return Math.abs(r.X-l.X)>Math.abs(r.Y-l.Y)?r.X>l.X==r.X<f.X?n.Clipper.DistanceFromLineSqrd(r,l,f)<v:l.X>r.X==l.X<f.X?n.Clipper.DistanceFromLineSqrd(l,r,f)<v:n.Clipper.DistanceFromLineSqrd(f,r,l)<v:r.Y>l.Y==r.Y<f.Y?n.Clipper.DistanceFromLineSqrd(r,l,f)<v:l.Y>r.Y==l.Y<f.Y?n.Clipper.DistanceFromLineSqrd(l,r,f)<v:n.Clipper.DistanceFromLineSqrd(f,r,l)<v},n.Clipper.PointsAreClose=function(r,l,f){var v=r.X-l.X,M=r.Y-l.Y;return v*v+M*M<=f},n.Clipper.ExcludeOp=function(r){var l=r.Prev;return l.Next=r.Next,r.Next.Prev=l,l.Idx=0,l},n.Clipper.CleanPolygon=function(r,l){typeof l>"u"&&(l=1.415);var f=r.length;if(f===0)return new Array;for(var v=new Array(f),M=0;M<f;++M)v[M]=new n.OutPt;for(var M=0;M<f;++M)v[M].Pt=r[M],v[M].Next=v[(M+1)%f],v[M].Next.Prev=v[M],v[M].Idx=0;for(var R=l*l,O=v[0];O.Idx===0&&O.Next!==O.Prev;)n.Clipper.PointsAreClose(O.Pt,O.Prev.Pt,R)?(O=n.Clipper.ExcludeOp(O),f--):n.Clipper.PointsAreClose(O.Prev.Pt,O.Next.Pt,R)?(n.Clipper.ExcludeOp(O.Next),O=n.Clipper.ExcludeOp(O),f-=2):n.Clipper.SlopesNearCollinear(O.Prev.Pt,O.Pt,O.Next.Pt,R)?(O=n.Clipper.ExcludeOp(O),f--):(O.Idx=1,O=O.Next);f<3&&(f=0);for(var U=new Array(f),M=0;M<f;++M)U[M]=new n.IntPoint1(O.Pt),O=O.Next;return v=null,U},n.Clipper.CleanPolygons=function(r,l){for(var f=new Array(r.length),v=0,M=r.length;v<M;v++)f[v]=n.Clipper.CleanPolygon(r[v],l);return f},n.Clipper.Minkowski=function(r,l,f,v){var M=v?1:0,R=r.length,O=l.length,U=new Array;if(f)for(var k=0;k<O;k++){for(var V=new Array(R),W=0,G=r.length,Z=r[W];W<G;W++,Z=r[W])V[W]=new n.IntPoint2(l[k].X+Z.X,l[k].Y+Z.Y);U.push(V)}else for(var k=0;k<O;k++){for(var V=new Array(R),W=0,G=r.length,Z=r[W];W<G;W++,Z=r[W])V[W]=new n.IntPoint2(l[k].X-Z.X,l[k].Y-Z.Y);U.push(V)}for(var it=new Array,k=0;k<O-1+M;k++)for(var W=0;W<R;W++){var pt=new Array;pt.push(U[k%O][W%R]),pt.push(U[(k+1)%O][W%R]),pt.push(U[(k+1)%O][(W+1)%R]),pt.push(U[k%O][(W+1)%R]),n.Clipper.Orientation(pt)||pt.reverse(),it.push(pt)}return it},n.Clipper.MinkowskiSum=function(r,l,f){if(l[0]instanceof Array){for(var M=l,O=new n.Paths,R=new n.Clipper,U=0;U<M.length;++U){var k=n.Clipper.Minkowski(r,M[U],!0,f);if(R.AddPaths(k,n.PolyType.ptSubject,!0),f){var v=n.Clipper.TranslatePath(M[U],r[0]);R.AddPath(v,n.PolyType.ptClip,!0)}}return R.Execute(n.ClipType.ctUnion,O,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),O}else{var v=l,M=n.Clipper.Minkowski(r,v,!0,f),R=new n.Clipper;return R.AddPaths(M,n.PolyType.ptSubject,!0),R.Execute(n.ClipType.ctUnion,M,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),M}},n.Clipper.TranslatePath=function(r,l){for(var f=new n.Path,v=0;v<r.length;v++)f.push(new n.IntPoint2(r[v].X+l.X,r[v].Y+l.Y));return f},n.Clipper.MinkowskiDiff=function(r,l){var f=n.Clipper.Minkowski(r,l,!1,!0),v=new n.Clipper;return v.AddPaths(f,n.PolyType.ptSubject,!0),v.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),f},n.Clipper.PolyTreeToPaths=function(r){var l=new Array;return n.Clipper.AddPolyNodeToPaths(r,n.Clipper.NodeType.ntAny,l),l},n.Clipper.AddPolyNodeToPaths=function(r,l,f){var v=!0;switch(l){case n.Clipper.NodeType.ntOpen:return;case n.Clipper.NodeType.ntClosed:v=!r.IsOpen;break;default:break}r.m_polygon.length>0&&v&&f.push(r.m_polygon);for(var M=0,R=r.Childs(),O=R.length,U=R[M];M<O;M++,U=R[M])n.Clipper.AddPolyNodeToPaths(U,l,f)},n.Clipper.OpenPathsFromPolyTree=function(r){for(var l=new n.Paths,f=0,v=r.ChildCount();f<v;f++)r.Childs()[f].IsOpen&&l.push(r.Childs()[f].m_polygon);return l},n.Clipper.ClosedPathsFromPolyTree=function(r){var l=new n.Paths;return n.Clipper.AddPolyNodeToPaths(r,n.Clipper.NodeType.ntClosed,l),l},hc(n.Clipper,n.ClipperBase),n.Clipper.NodeType={ntAny:0,ntOpen:1,ntClosed:2},n.ClipperOffset=function(r,l){typeof r>"u"&&(r=2),typeof l>"u"&&(l=n.ClipperOffset.def_arc_tolerance),this.m_destPolys=new n.Paths,this.m_srcPoly=new n.Path,this.m_destPoly=new n.Path,this.m_normals=new Array,this.m_delta=0,this.m_sinA=0,this.m_sin=0,this.m_cos=0,this.m_miterLim=0,this.m_StepsPerRad=0,this.m_lowest=new n.IntPoint0,this.m_polyNodes=new n.PolyNode,this.MiterLimit=r,this.ArcTolerance=l,this.m_lowest.X=-1},n.ClipperOffset.two_pi=6.28318530717959,n.ClipperOffset.def_arc_tolerance=.25,n.ClipperOffset.prototype.Clear=function(){n.Clear(this.m_polyNodes.Childs()),this.m_lowest.X=-1},n.ClipperOffset.Round=n.Clipper.Round,n.ClipperOffset.prototype.AddPath=function(r,l,f){var v=r.length-1;if(!(v<0)){var M=new n.PolyNode;if(M.m_jointype=l,M.m_endtype=f,f===n.EndType.etClosedLine||f===n.EndType.etClosedPolygon)for(;v>0&&n.IntPoint.op_Equality(r[0],r[v]);)v--;M.m_polygon.push(r[0]);for(var R=0,O=0,U=1;U<=v;U++)n.IntPoint.op_Inequality(M.m_polygon[R],r[U])&&(R++,M.m_polygon.push(r[U]),(r[U].Y>M.m_polygon[O].Y||r[U].Y===M.m_polygon[O].Y&&r[U].X<M.m_polygon[O].X)&&(O=R));if(!(f===n.EndType.etClosedPolygon&&R<2)&&(this.m_polyNodes.AddChild(M),f===n.EndType.etClosedPolygon))if(this.m_lowest.X<0)this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,O);else{var k=this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];(M.m_polygon[O].Y>k.Y||M.m_polygon[O].Y===k.Y&&M.m_polygon[O].X<k.X)&&(this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,O))}}},n.ClipperOffset.prototype.AddPaths=function(r,l,f){for(var v=0,M=r.length;v<M;v++)this.AddPath(r[v],l,f)},n.ClipperOffset.prototype.FixOrientations=function(){if(this.m_lowest.X>=0&&!n.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon))for(var r=0;r<this.m_polyNodes.ChildCount();r++){var l=this.m_polyNodes.Childs()[r];(l.m_endtype===n.EndType.etClosedPolygon||l.m_endtype===n.EndType.etClosedLine&&n.Clipper.Orientation(l.m_polygon))&&l.m_polygon.reverse()}else for(var r=0;r<this.m_polyNodes.ChildCount();r++){var l=this.m_polyNodes.Childs()[r];l.m_endtype===n.EndType.etClosedLine&&!n.Clipper.Orientation(l.m_polygon)&&l.m_polygon.reverse()}},n.ClipperOffset.GetUnitNormal=function(r,l){var f=l.X-r.X,v=l.Y-r.Y;if(f===0&&v===0)return new n.DoublePoint2(0,0);var M=1/Math.sqrt(f*f+v*v);return f*=M,v*=M,new n.DoublePoint2(v,-f)},n.ClipperOffset.prototype.DoOffset=function(r){if(this.m_destPolys=new Array,this.m_delta=r,n.ClipperBase.near_zero(r)){for(var l=0;l<this.m_polyNodes.ChildCount();l++){var f=this.m_polyNodes.Childs()[l];f.m_endtype===n.EndType.etClosedPolygon&&this.m_destPolys.push(f.m_polygon)}return}this.MiterLimit>2?this.m_miterLim=2/(this.MiterLimit*this.MiterLimit):this.m_miterLim=.5;var v;this.ArcTolerance<=0?v=n.ClipperOffset.def_arc_tolerance:this.ArcTolerance>Math.abs(r)*n.ClipperOffset.def_arc_tolerance?v=Math.abs(r)*n.ClipperOffset.def_arc_tolerance:v=this.ArcTolerance;var M=3.14159265358979/Math.acos(1-v/Math.abs(r));this.m_sin=Math.sin(n.ClipperOffset.two_pi/M),this.m_cos=Math.cos(n.ClipperOffset.two_pi/M),this.m_StepsPerRad=M/n.ClipperOffset.two_pi,r<0&&(this.m_sin=-this.m_sin);for(var l=0;l<this.m_polyNodes.ChildCount();l++){var f=this.m_polyNodes.Childs()[l];this.m_srcPoly=f.m_polygon;var R=this.m_srcPoly.length;if(!(R===0||r<=0&&(R<3||f.m_endtype!==n.EndType.etClosedPolygon))){if(this.m_destPoly=new Array,R===1){if(f.m_jointype===n.JoinType.jtRound)for(var O=1,U=0,k=1;k<=M;k++){this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+O*r),n.ClipperOffset.Round(this.m_srcPoly[0].Y+U*r)));var V=O;O=O*this.m_cos-this.m_sin*U,U=V*this.m_sin+U*this.m_cos}else for(var O=-1,U=-1,k=0;k<4;++k)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+O*r),n.ClipperOffset.Round(this.m_srcPoly[0].Y+U*r))),O<0?O=1:U<0?U=1:O=-1;this.m_destPolys.push(this.m_destPoly);continue}this.m_normals.length=0;for(var k=0;k<R-1;k++)this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[k],this.m_srcPoly[k+1]));if(f.m_endtype===n.EndType.etClosedLine||f.m_endtype===n.EndType.etClosedPolygon?this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[R-1],this.m_srcPoly[0])):this.m_normals.push(new n.DoublePoint1(this.m_normals[R-2])),f.m_endtype===n.EndType.etClosedPolygon){for(var W=R-1,k=0;k<R;k++)W=this.OffsetPoint(k,W,f.m_jointype);this.m_destPolys.push(this.m_destPoly)}else if(f.m_endtype===n.EndType.etClosedLine){for(var W=R-1,k=0;k<R;k++)W=this.OffsetPoint(k,W,f.m_jointype);this.m_destPolys.push(this.m_destPoly),this.m_destPoly=new Array;for(var G=this.m_normals[R-1],k=R-1;k>0;k--)this.m_normals[k]=new n.DoublePoint2(-this.m_normals[k-1].X,-this.m_normals[k-1].Y);this.m_normals[0]=new n.DoublePoint2(-G.X,-G.Y),W=0;for(var k=R-1;k>=0;k--)W=this.OffsetPoint(k,W,f.m_jointype);this.m_destPolys.push(this.m_destPoly)}else{for(var W=0,k=1;k<R-1;++k)W=this.OffsetPoint(k,W,f.m_jointype);var Z;if(f.m_endtype===n.EndType.etOpenButt){var k=R-1;Z=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[k].X+this.m_normals[k].X*r),n.ClipperOffset.Round(this.m_srcPoly[k].Y+this.m_normals[k].Y*r)),this.m_destPoly.push(Z),Z=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[k].X-this.m_normals[k].X*r),n.ClipperOffset.Round(this.m_srcPoly[k].Y-this.m_normals[k].Y*r)),this.m_destPoly.push(Z)}else{var k=R-1;W=R-2,this.m_sinA=0,this.m_normals[k]=new n.DoublePoint2(-this.m_normals[k].X,-this.m_normals[k].Y),f.m_endtype===n.EndType.etOpenSquare?this.DoSquare(k,W):this.DoRound(k,W)}for(var k=R-1;k>0;k--)this.m_normals[k]=new n.DoublePoint2(-this.m_normals[k-1].X,-this.m_normals[k-1].Y);this.m_normals[0]=new n.DoublePoint2(-this.m_normals[1].X,-this.m_normals[1].Y),W=R-1;for(var k=W-1;k>0;--k)W=this.OffsetPoint(k,W,f.m_jointype);f.m_endtype===n.EndType.etOpenButt?(Z=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X-this.m_normals[0].X*r),n.ClipperOffset.Round(this.m_srcPoly[0].Y-this.m_normals[0].Y*r)),this.m_destPoly.push(Z),Z=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+this.m_normals[0].X*r),n.ClipperOffset.Round(this.m_srcPoly[0].Y+this.m_normals[0].Y*r)),this.m_destPoly.push(Z)):(W=1,this.m_sinA=0,f.m_endtype===n.EndType.etOpenSquare?this.DoSquare(0,1):this.DoRound(0,1)),this.m_destPolys.push(this.m_destPoly)}}}},n.ClipperOffset.prototype.Execute=function(){var r=arguments,l=r[0]instanceof n.PolyTree;if(l){var f=r[0],v=r[1];f.Clear(),this.FixOrientations(),this.DoOffset(v);var M=new n.Clipper(0);if(M.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),v>0)M.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var R=n.Clipper.GetBounds(this.m_destPolys),O=new n.Path;if(O.push(new n.IntPoint2(R.left-10,R.bottom+10)),O.push(new n.IntPoint2(R.right+10,R.bottom+10)),O.push(new n.IntPoint2(R.right+10,R.top-10)),O.push(new n.IntPoint2(R.left-10,R.top-10)),M.AddPath(O,n.PolyType.ptSubject,!0),M.ReverseSolution=!0,M.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),f.ChildCount()===1&&f.Childs()[0].ChildCount()>0){var U=f.Childs()[0];f.Childs()[0]=U.Childs()[0],f.Childs()[0].m_Parent=f;for(var k=1;k<U.ChildCount();k++)f.AddChild(U.Childs()[k])}else f.Clear()}}else{var f=r[0],v=r[1];n.Clear(f),this.FixOrientations(),this.DoOffset(v);var M=new n.Clipper(0);if(M.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),v>0)M.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var R=n.Clipper.GetBounds(this.m_destPolys),O=new n.Path;O.push(new n.IntPoint2(R.left-10,R.bottom+10)),O.push(new n.IntPoint2(R.right+10,R.bottom+10)),O.push(new n.IntPoint2(R.right+10,R.top-10)),O.push(new n.IntPoint2(R.left-10,R.top-10)),M.AddPath(O,n.PolyType.ptSubject,!0),M.ReverseSolution=!0,M.Execute(n.ClipType.ctUnion,f,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),f.length>0&&f.splice(0,1)}}},n.ClipperOffset.prototype.OffsetPoint=function(r,l,f){if(this.m_sinA=this.m_normals[l].X*this.m_normals[r].Y-this.m_normals[r].X*this.m_normals[l].Y,Math.abs(this.m_sinA*this.m_delta)<1){var v=this.m_normals[l].X*this.m_normals[r].X+this.m_normals[r].Y*this.m_normals[l].Y;if(v>0)return this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_normals[l].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_normals[l].Y*this.m_delta))),l}else this.m_sinA>1?this.m_sinA=1:this.m_sinA<-1&&(this.m_sinA=-1);if(this.m_sinA*this.m_delta<0)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_normals[l].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_normals[l].Y*this.m_delta))),this.m_destPoly.push(new n.IntPoint1(this.m_srcPoly[r])),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_normals[r].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_normals[r].Y*this.m_delta)));else switch(f){case n.JoinType.jtMiter:{var M=1+(this.m_normals[r].X*this.m_normals[l].X+this.m_normals[r].Y*this.m_normals[l].Y);M>=this.m_miterLim?this.DoMiter(r,l,M):this.DoSquare(r,l);break}case n.JoinType.jtSquare:this.DoSquare(r,l);break;case n.JoinType.jtRound:this.DoRound(r,l);break}return l=r,l},n.ClipperOffset.prototype.DoSquare=function(r,l){var f=Math.tan(Math.atan2(this.m_sinA,this.m_normals[l].X*this.m_normals[r].X+this.m_normals[l].Y*this.m_normals[r].Y)/4);this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_delta*(this.m_normals[l].X-this.m_normals[l].Y*f)),n.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_delta*(this.m_normals[l].Y+this.m_normals[l].X*f)))),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_delta*(this.m_normals[r].X+this.m_normals[r].Y*f)),n.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_delta*(this.m_normals[r].Y-this.m_normals[r].X*f))))},n.ClipperOffset.prototype.DoMiter=function(r,l,f){var v=this.m_delta/f;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[r].X+(this.m_normals[l].X+this.m_normals[r].X)*v),n.ClipperOffset.Round(this.m_srcPoly[r].Y+(this.m_normals[l].Y+this.m_normals[r].Y)*v)))},n.ClipperOffset.prototype.DoRound=function(r,l){for(var f=Math.atan2(this.m_sinA,this.m_normals[l].X*this.m_normals[r].X+this.m_normals[l].Y*this.m_normals[r].Y),v=Math.max(n.Cast_Int32(n.ClipperOffset.Round(this.m_StepsPerRad*Math.abs(f))),1),M=this.m_normals[l].X,R=this.m_normals[l].Y,O,U=0;U<v;++U)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[r].X+M*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[r].Y+R*this.m_delta))),O=M,M=M*this.m_cos-this.m_sin*R,R=O*this.m_sin+R*this.m_cos;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[r].X+this.m_normals[r].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[r].Y+this.m_normals[r].Y*this.m_delta)))},n.Error=function(r){try{throw new Error(r)}catch(l){alert(l.message)}},n.JS={},n.JS.AreaOfPolygon=function(r,l){return l||(l=1),n.Clipper.Area(r)/(l*l)},n.JS.AreaOfPolygons=function(r,l){l||(l=1);for(var f=0,v=0;v<r.length;v++)f+=n.Clipper.Area(r[v]);return f/(l*l)},n.JS.BoundsOfPath=function(r,l){return n.JS.BoundsOfPaths([r],l)},n.JS.BoundsOfPaths=function(r,l){l||(l=1);var f=n.Clipper.GetBounds(r);return f.left/=l,f.bottom/=l,f.right/=l,f.top/=l,f},n.JS.Clean=function(v,l){if(!(v instanceof Array))return[];var f=v[0]instanceof Array,v=n.JS.Clone(v);if(typeof l!="number"||l===null)return n.Error("Delta is not a number in Clean()."),v;if(v.length===0||v.length===1&&v[0].length===0||l<0)return v;f||(v=[v]);for(var M=v.length,R,O,U,k,V,W,G,Z=[],it=0;it<M;it++)if(O=v[it],R=O.length,R!==0){if(R<3){U=O,Z.push(U);continue}for(U=O,k=l*l,V=O[0],W=1,G=1;G<R;G++)(O[G].X-V.X)*(O[G].X-V.X)+(O[G].Y-V.Y)*(O[G].Y-V.Y)<=k||(U[W]=O[G],V=O[G],W++);V=O[W-1],(O[0].X-V.X)*(O[0].X-V.X)+(O[0].Y-V.Y)*(O[0].Y-V.Y)<=k&&W--,W<R&&U.splice(W,R-W),U.length&&Z.push(U)}return!f&&Z.length?Z=Z[0]:!f&&Z.length===0?Z=[]:f&&Z.length===0&&(Z=[[]]),Z},n.JS.Clone=function(r){if(!(r instanceof Array))return[];if(r.length===0)return[];if(r.length===1&&r[0].length===0)return[[]];var l=r[0]instanceof Array;l||(r=[r]);var f=r.length,v,M,R,O,U=new Array(f);for(M=0;M<f;M++){for(v=r[M].length,O=new Array(v),R=0;R<v;R++)O[R]={X:r[M][R].X,Y:r[M][R].Y};U[M]=O}return l||(U=U[0]),U},n.JS.Lighten=function(r,l){if(!(r instanceof Array))return[];if(typeof l!="number"||l===null)return n.Error("Tolerance is not a number in Lighten()."),n.JS.Clone(r);if(r.length===0||r.length===1&&r[0].length===0||l<0)return n.JS.Clone(r);var f=r[0]instanceof Array;f||(r=[r]);var v,M,R,O,U,k,V,W,G,Z,it,pt,mt,Dt,de,He,Qn,Hd=r.length,Gd=l*l,ti=[];for(v=0;v<Hd;v++)if(R=r[v],k=R.length,k!==0){for(O=0;O<1e6;O++){for(U=[],k=R.length,R[k-1].X!==R[0].X||R[k-1].Y!==R[0].Y?(pt=1,R.push({X:R[0].X,Y:R[0].Y}),k=R.length):pt=0,it=[],M=0;M<k-2;M++)V=R[M],G=R[M+1],W=R[M+2],He=V.X,Qn=V.Y,mt=W.X-He,Dt=W.Y-Qn,(mt!==0||Dt!==0)&&(de=((G.X-He)*mt+(G.Y-Qn)*Dt)/(mt*mt+Dt*Dt),de>1?(He=W.X,Qn=W.Y):de>0&&(He+=mt*de,Qn+=Dt*de)),mt=G.X-He,Dt=G.Y-Qn,Z=mt*mt+Dt*Dt,Z<=Gd&&(it[M+1]=1,M++);for(U.push({X:R[0].X,Y:R[0].Y}),M=1;M<k-1;M++)it[M]||U.push({X:R[M].X,Y:R[M].Y});if(U.push({X:R[k-1].X,Y:R[k-1].Y}),pt&&R.pop(),it.length)R=U;else break}k=U.length,U[k-1].X===U[0].X&&U[k-1].Y===U[0].Y&&U.pop(),U.length>2&&ti.push(U)}return f||(ti=ti[0]),typeof ti>"u"&&(ti=[]),ti},n.JS.PerimeterOfPath=function(r,l,f){if(typeof r>"u")return 0;var v=Math.sqrt,M=0,R,O,U=0,k=0,V=0,W=0,G=r.length;if(G<2)return 0;for(l&&(r[G]=r[0],G++);--G;)R=r[G],U=R.X,k=R.Y,O=r[G-1],V=O.X,W=O.Y,M+=v((U-V)*(U-V)+(k-W)*(k-W));return l&&r.pop(),M/f},n.JS.PerimeterOfPaths=function(r,l,f){f||(f=1);for(var v=0,M=0;M<r.length;M++)v+=n.JS.PerimeterOfPath(r[M],l,f);return v},n.JS.ScaleDownPath=function(r,l){var f,v;for(l||(l=1),f=r.length;f--;)v=r[f],v.X=v.X/l,v.Y=v.Y/l},n.JS.ScaleDownPaths=function(r,l){var f,v,M;for(l||(l=1),f=r.length;f--;)for(v=r[f].length;v--;)M=r[f][v],M.X=M.X/l,M.Y=M.Y/l},n.JS.ScaleUpPath=function(r,l){var f,v,M=Math.round;for(l||(l=1),f=r.length;f--;)v=r[f],v.X=M(v.X*l),v.Y=M(v.Y*l)},n.JS.ScaleUpPaths=function(r,l){var f,v,M,R=Math.round;for(l||(l=1),f=r.length;f--;)for(v=r[f].length;v--;)M=r[f][v],M.X=R(M.X*l),M.Y=R(M.Y*l)},n.ExPolygons=function(){return[]},n.ExPolygon=function(){this.outer=null,this.holes=null},n.JS.AddOuterPolyNodeToExPolygons=function(r,l){var f=new n.ExPolygon;f.outer=r.Contour();var v=r.Childs(),M=v.length;f.holes=new Array(M);var R,O,U,k,V,W;for(U=0;U<M;U++)for(R=v[U],f.holes[U]=R.Contour(),k=0,V=R.Childs(),W=V.length;k<W;k++)O=V[k],n.JS.AddOuterPolyNodeToExPolygons(O,l);l.push(f)},n.JS.ExPolygonsToPaths=function(r){var l,f,v,M,R=new n.Paths;for(l=0,v=r.length;l<v;l++)for(R.push(r[l].outer),f=0,M=r[l].holes.length;f<M;f++)R.push(r[l].holes[f]);return R},n.JS.PolyTreeToExPolygons=function(r){var l=new n.ExPolygons,f,v,M,R;for(v=0,M=r.Childs(),R=M.length;v<R;v++)f=M[v],n.JS.AddOuterPolyNodeToExPolygons(f,l);return l}})()});var dc="599211390570c1bf8a38f8be30b263cc07ca6c9cc556479207638a5b5a7500dc";function pc(n){let t=n.surfaceProjection;if(n.kind!=="cadop"||n.spec||n.outputs?.length!==0||n.remove?.length!==0||!Array.isArray(t?.paths)||!t.paths.length||t.paths.length>1e4||typeof t.partial!="boolean"||t.hidden!==void 0&&typeof t.hidden!="boolean")throw Error("\u66F2\u9762\u6295\u5F71\u306E\u5C65\u6B74\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(t.bodyId!==void 0&&typeof t.bodyId!="string"||t.directions!==void 0&&(!Array.isArray(t.directions)||t.directions.length!==t.paths.length||t.directions.some(i=>!Array.isArray(i)||i.length!==3||i.some(s=>!Number.isFinite(s))||Math.abs(Math.hypot(...i)-1)>1e-5)))throw Error("\u66F2\u9762\u6295\u5F71\u306E\u65B9\u5411\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=0;for(let i of t.paths)if(!Array.isArray(i)||!i.length||(e+=i.length)>6e4||i.some(s=>!Array.isArray(s)||s.length!==3||s.some(o=>!Number.isFinite(o)||Math.abs(o)>1e5)))throw Error("\u66F2\u9762\u6295\u5F71\u306E\u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059\u3002")}function Kd(n){let t=n.region;return n.mode==="thin"&&["new","join"].includes(n.operation)&&(["rect","circle","ellipse"].includes(n.profile)||n.profile==="region"&&!!t&&!t.cadFace&&!t.bodyId&&!t.rimWidth&&!t.overlapSource)}function mc(n){let t=n?.thinFloor;if(t===void 0)return;if(n.kind==="sketch"||!Kd(n))throw Error("\u5E95\u3092\u4ED8\u3051\u308B\u306B\u306F\u9589\u3058\u305F\u30B9\u30B1\u30C3\u30C1\u3092\u9078\u3073\u3001\u8584\u3044\u62BC\u3057\u51FA\u3057\u3067\u65B0\u898F\u307E\u305F\u306F\u7D50\u5408\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(!Number.isFinite(t)||t<.1)throw Error("\u5E95\u306E\u539A\u3055\u306F0.1 mm\u4EE5\u4E0A\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let e=Math.abs(n.depth)*(n.symmetric?2:1);if(t>=e)throw Error("\u5E95\u306E\u539A\u3055\u306F\u62BC\u3057\u51FA\u3057\u306E\u5168\u9577\uFF08"+Number(e.toFixed(6))+" mm\uFF09\u3088\u308A\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}var Vc=1;var Hc=3,Mi=0,Is=1,gr=2;var Gc=1;var Xc=100;var Wc=204,Yc=205;var ca=0,ua=1,ha=2,as=3,fa=4,da=5,pa=6,ma=7,Ra=0,qc=1,Zc=2;var La=1,Na=2,Da=3,Oa=4,Fa=5,Ba=6,Ua=7;var ka=300,Jc=301,za=302;var $c=306,ga=1e3,tr=1001,ya=1002;var Kc=1006;var jc=1008;var Qc=1009;var tu=1015;var eu=1023;var sr=2300,ls=2301,rs=2302,xa=2303,_a=2400,va=2401,Sa=2402;var Va="",Pe="srgb",Ma="srgb-linear",ba="linear",ss="srgb";var os=7680;var nu=519;var iu=35044;var er=2e3,wa=2001;function jd(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Qd(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Ea(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}var gc={},cs=null;function ru(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Qt(...n){n=ru(n);let t="THREE."+n.shift();if(cs)cs("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function Zt(...n){n=ru(n);let t="THREE."+n.shift();if(cs)cs("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function pi(...n){let t=n.join(" ");t in gc||(gc[t]=!0,Qt(...n))}var tp={[ca]:ua,[ha]:pa,[fa]:ma,[as]:da,[ua]:ca,[pa]:ha,[ma]:fa,[da]:as},yn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let o=s.indexOf(e);o!==-1&&s.splice(o,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let o=0,a=s.length;o<a;o++)s[o].call(this,t);t.target=null}}},se=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Ux=Math.PI/180,ep=180/Math.PI;function bi(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(se[n&255]+se[n>>8&255]+se[n>>16&255]+se[n>>24&255]+"-"+se[t&255]+se[t>>8&255]+"-"+se[t>>16&15|64]+se[t>>24&255]+"-"+se[e&63|128]+se[e>>8&255]+"-"+se[e>>16&255]+se[e>>24&255]+se[i&255]+se[i>>8&255]+se[i>>16&255]+se[i>>24&255]).toLowerCase()}function ut(n,t,e){return Math.max(t,Math.min(e,n))}function np(n,t){return(n%t+t)%t}function Uo(n,t,e){return(1-e)*n+e*t}function Ji(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:case Uint8ClampedArray:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function pe(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var K=class n{static{n.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ut(this.x,t.x,e.x),this.y=ut(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ut(this.x,t,e),this.y=ut(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ut(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),o=this.x-t.x,a=this.y-t.y;return this.x=o*i-a*s+t.x,this.y=o*s+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},nn=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,o,a,u){let c=i[s+0],p=i[s+1],h=i[s+2],d=i[s+3],y=o[a+0],_=o[a+1],S=o[a+2],w=o[a+3];if(d!==w||c!==y||p!==_||h!==S){let E=c*y+p*_+h*S+d*w;E<0&&(y=-y,_=-_,S=-S,w=-w,E=-E);let C=1-u;if(E<.9995){let A=Math.acos(E),x=Math.sin(A);C=Math.sin(C*A)/x,u=Math.sin(u*A)/x,c=c*C+y*u,p=p*C+_*u,h=h*C+S*u,d=d*C+w*u}else{c=c*C+y*u,p=p*C+_*u,h=h*C+S*u,d=d*C+w*u;let A=1/Math.sqrt(c*c+p*p+h*h+d*d);c*=A,p*=A,h*=A,d*=A}}t[e]=c,t[e+1]=p,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,s,o,a){let u=i[s],c=i[s+1],p=i[s+2],h=i[s+3],d=o[a],y=o[a+1],_=o[a+2],S=o[a+3];return t[e]=u*S+h*d+c*_-p*y,t[e+1]=c*S+h*y+p*d-u*_,t[e+2]=p*S+h*_+u*y-c*d,t[e+3]=h*S-u*d-c*y-p*_,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,o=t._z,a=t._order,u=Math.cos,c=Math.sin,p=u(i/2),h=u(s/2),d=u(o/2),y=c(i/2),_=c(s/2),S=c(o/2);switch(a){case"XYZ":this._x=y*h*d+p*_*S,this._y=p*_*d-y*h*S,this._z=p*h*S+y*_*d,this._w=p*h*d-y*_*S;break;case"YXZ":this._x=y*h*d+p*_*S,this._y=p*_*d-y*h*S,this._z=p*h*S-y*_*d,this._w=p*h*d+y*_*S;break;case"ZXY":this._x=y*h*d-p*_*S,this._y=p*_*d+y*h*S,this._z=p*h*S+y*_*d,this._w=p*h*d-y*_*S;break;case"ZYX":this._x=y*h*d-p*_*S,this._y=p*_*d+y*h*S,this._z=p*h*S-y*_*d,this._w=p*h*d+y*_*S;break;case"YZX":this._x=y*h*d+p*_*S,this._y=p*_*d+y*h*S,this._z=p*h*S-y*_*d,this._w=p*h*d-y*_*S;break;case"XZY":this._x=y*h*d-p*_*S,this._y=p*_*d-y*h*S,this._z=p*h*S+y*_*d,this._w=p*h*d+y*_*S;break;default:Qt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],o=e[8],a=e[1],u=e[5],c=e[9],p=e[2],h=e[6],d=e[10],y=i+u+d;if(y>0){let _=.5/Math.sqrt(y+1);this._w=.25/_,this._x=(h-c)*_,this._y=(o-p)*_,this._z=(a-s)*_}else if(i>u&&i>d){let _=2*Math.sqrt(1+i-u-d);this._w=(h-c)/_,this._x=.25*_,this._y=(s+a)/_,this._z=(o+p)/_}else if(u>d){let _=2*Math.sqrt(1+u-i-d);this._w=(o-p)/_,this._x=(s+a)/_,this._y=.25*_,this._z=(c+h)/_}else{let _=2*Math.sqrt(1+d-i-u);this._w=(a-s)/_,this._x=(o+p)/_,this._y=(c+h)/_,this._z=.25*_}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ut(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,o=t._z,a=t._w,u=e._x,c=e._y,p=e._z,h=e._w;return this._x=i*h+a*u+s*p-o*c,this._y=s*h+a*c+o*u-i*p,this._z=o*h+a*p+i*c-s*u,this._w=a*h-i*u-s*c-o*p,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,o=t._z,a=t._w,u=this.dot(t);u<0&&(i=-i,s=-s,o=-o,a=-a,u=-u);let c=1-e;if(u<.9995){let p=Math.acos(u),h=Math.sin(p);c=Math.sin(c*p)/h,e=Math.sin(e*p)/h,this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+o*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+i*e,this._y=this._y*c+s*e,this._z=this._z*c+o*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),o=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},B=class n{static{n.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(yc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(yc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[3]*i+o[6]*s,this.y=o[1]*e+o[4]*i+o[7]*s,this.z=o[2]*e+o[5]*i+o[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,o=t.elements,a=1/(o[3]*e+o[7]*i+o[11]*s+o[15]);return this.x=(o[0]*e+o[4]*i+o[8]*s+o[12])*a,this.y=(o[1]*e+o[5]*i+o[9]*s+o[13])*a,this.z=(o[2]*e+o[6]*i+o[10]*s+o[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,o=t.x,a=t.y,u=t.z,c=t.w,p=2*(a*s-u*i),h=2*(u*e-o*s),d=2*(o*i-a*e);return this.x=e+c*p+a*d-u*h,this.y=i+c*h+u*p-o*d,this.z=s+c*d+o*h-a*p,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s,this.y=o[1]*e+o[5]*i+o[9]*s,this.z=o[2]*e+o[6]*i+o[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ut(this.x,t.x,e.x),this.y=ut(this.y,t.y,e.y),this.z=ut(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ut(this.x,t,e),this.y=ut(this.y,t,e),this.z=ut(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,o=t.z,a=e.x,u=e.y,c=e.z;return this.x=s*c-o*u,this.y=o*a-i*c,this.z=i*u-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return ko.copy(this).projectOnVector(t),this.sub(ko)}reflect(t){return this.sub(ko.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(ut(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ko=new B,yc=new nn,at=class n{static{n.prototype.isMatrix3=!0}constructor(t,e,i,s,o,a,u,c,p){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,o,a,u,c,p)}set(t,e,i,s,o,a,u,c,p){let h=this.elements;return h[0]=t,h[1]=s,h[2]=u,h[3]=e,h[4]=o,h[5]=c,h[6]=i,h[7]=a,h[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,o=this.elements,a=i[0],u=i[3],c=i[6],p=i[1],h=i[4],d=i[7],y=i[2],_=i[5],S=i[8],w=s[0],E=s[3],C=s[6],A=s[1],x=s[4],g=s[7],b=s[2],m=s[5],F=s[8];return o[0]=a*w+u*A+c*b,o[3]=a*E+u*x+c*m,o[6]=a*C+u*g+c*F,o[1]=p*w+h*A+d*b,o[4]=p*E+h*x+d*m,o[7]=p*C+h*g+d*F,o[2]=y*w+_*A+S*b,o[5]=y*E+_*x+S*m,o[8]=y*C+_*g+S*F,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],o=t[3],a=t[4],u=t[5],c=t[6],p=t[7],h=t[8];return e*a*h-e*u*p-i*o*h+i*u*c+s*o*p-s*a*c}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],o=t[3],a=t[4],u=t[5],c=t[6],p=t[7],h=t[8],d=h*a-u*p,y=u*c-h*o,_=p*o-a*c,S=e*d+i*y+s*_;if(S===0)return this.set(0,0,0,0,0,0,0,0,0);let w=1/S;return t[0]=d*w,t[1]=(s*p-h*i)*w,t[2]=(u*i-s*a)*w,t[3]=y*w,t[4]=(h*e-s*c)*w,t[5]=(s*o-u*e)*w,t[6]=_*w,t[7]=(i*c-p*e)*w,t[8]=(a*e-i*o)*w,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,o,a,u){let c=Math.cos(o),p=Math.sin(o);return this.set(i*c,i*p,-i*(c*a+p*u)+a+t,-s*p,s*c,-s*(-p*a+c*u)+u+e,0,0,1),this}scale(t,e){return pi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(zo.makeScale(t,e)),this}rotate(t){return pi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(zo.makeRotation(-t)),this}translate(t,e){return pi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(zo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},zo=new at,xc=new at().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_c=new at().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ip(){let n={enabled:!0,workingColorSpace:Ma,spaces:{},convert:function(s,o,a){return this.enabled===!1||o===a||!o||!a||(this.spaces[o].transfer===ss&&(s.r=en(s.r),s.g=en(s.g),s.b=en(s.b)),this.spaces[o].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[o].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ss&&(s.r=mi(s.r),s.g=mi(s.g),s.b=mi(s.b))),s},workingToColorSpace:function(s,o){return this.convert(s,this.workingColorSpace,o)},colorSpaceToWorking:function(s,o){return this.convert(s,o,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Va?ba:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,o=this.workingColorSpace){return s.fromArray(this.spaces[o].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,o,a){return s.copy(this.spaces[o].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,o){return pi("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,o)},toWorkingColorSpace:function(s,o){return pi("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,o)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Ma]:{primaries:t,whitePoint:i,transfer:ba,toXYZ:xc,fromXYZ:_c,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Pe},outputColorSpaceConfig:{drawingBufferColorSpace:Pe}},[Pe]:{primaries:t,whitePoint:i,transfer:ss,toXYZ:xc,fromXYZ:_c,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Pe}}}),n}var Ae=ip();function en(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function mi(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ei,us=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{ei===void 0&&(ei=Ea("canvas")),ei.width=t.width,ei.height=t.height;let s=ei.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=ei}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ea("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),o=s.data;for(let a=0;a<o.length;a++)o[a]=en(o[a]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(en(e[i]/255)*255):e[i]=en(e[i]);return{data:e,width:t.width,height:t.height}}else return Qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},rp=0,hs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:rp++}),this.uuid=bi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let a=0,u=s.length;a<u;a++)s[a].isDataTexture?o.push(Vo(s[a].image)):o.push(Vo(s[a]))}else o=Vo(s);i.url=o}return e||(t.images[this.uuid]=i),i}};function Vo(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?us.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Qt("Texture: Unable to serialize Texture."),{})}var sp=0,Ho=new B,gi=class n extends yn{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=tr,s=tr,o=Kc,a=jc,u=eu,c=Qc,p=n.DEFAULT_ANISOTROPY,h=Va){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:sp++}),this.uuid=bi(),this.name="",this.source=new hs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=o,this.minFilter=a,this.anisotropy=p,this.format=u,this.internalFormat=null,this.type=c,this.offset=new K(0,0),this.repeat=new K(1,1),this.center=new K(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new at,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Ho).x}get height(){return this.source.getSize(Ho).y}get depth(){return this.source.getSize(Ho).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Qt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Qt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ka)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ga:t.x=t.x-Math.floor(t.x);break;case tr:t.x=t.x<0?0:1;break;case ya:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ga:t.y=t.y-Math.floor(t.y);break;case tr:t.y=t.y<0?0:1;break;case ya:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};gi.DEFAULT_IMAGE=null;gi.DEFAULT_MAPPING=ka;gi.DEFAULT_ANISOTROPY=1;var ve=class n{static{n.prototype.isVector4=!0}constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,o=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*s+a[12]*o,this.y=a[1]*e+a[5]*i+a[9]*s+a[13]*o,this.z=a[2]*e+a[6]*i+a[10]*s+a[14]*o,this.w=a[3]*e+a[7]*i+a[11]*s+a[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,o,c=t.elements,p=c[0],h=c[4],d=c[8],y=c[1],_=c[5],S=c[9],w=c[2],E=c[6],C=c[10];if(Math.abs(h-y)<.01&&Math.abs(d-w)<.01&&Math.abs(S-E)<.01){if(Math.abs(h+y)<.1&&Math.abs(d+w)<.1&&Math.abs(S+E)<.1&&Math.abs(p+_+C-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(p+1)/2,g=(_+1)/2,b=(C+1)/2,m=(h+y)/4,F=(d+w)/4,I=(S+E)/4;return x>g&&x>b?x<.01?(i=0,s=.707106781,o=.707106781):(i=Math.sqrt(x),s=m/i,o=F/i):g>b?g<.01?(i=.707106781,s=0,o=.707106781):(s=Math.sqrt(g),i=m/s,o=I/s):b<.01?(i=.707106781,s=.707106781,o=0):(o=Math.sqrt(b),i=F/o,s=I/o),this.set(i,s,o,e),this}let A=Math.sqrt((E-S)*(E-S)+(d-w)*(d-w)+(y-h)*(y-h));return Math.abs(A)<.001&&(A=1),this.x=(E-S)/A,this.y=(d-w)/A,this.z=(y-h)/A,this.w=Math.acos((p+_+C-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ut(this.x,t.x,e.x),this.y=ut(this.y,t.y,e.y),this.z=ut(this.z,t.z,e.z),this.w=ut(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ut(this.x,t,e),this.y=ut(this.y,t,e),this.z=ut(this.z,t,e),this.w=ut(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ut(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var ft=class n{static{n.prototype.isMatrix4=!0}constructor(t,e,i,s,o,a,u,c,p,h,d,y,_,S,w,E){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,o,a,u,c,p,h,d,y,_,S,w,E)}set(t,e,i,s,o,a,u,c,p,h,d,y,_,S,w,E){let C=this.elements;return C[0]=t,C[4]=e,C[8]=i,C[12]=s,C[1]=o,C[5]=a,C[9]=u,C[13]=c,C[2]=p,C[6]=h,C[10]=d,C[14]=y,C[3]=_,C[7]=S,C[11]=w,C[15]=E,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/ni.setFromMatrixColumn(t,0).length(),o=1/ni.setFromMatrixColumn(t,1).length(),a=1/ni.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*o,e[5]=i[5]*o,e[6]=i[6]*o,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,o=t.z,a=Math.cos(i),u=Math.sin(i),c=Math.cos(s),p=Math.sin(s),h=Math.cos(o),d=Math.sin(o);if(t.order==="XYZ"){let y=a*h,_=a*d,S=u*h,w=u*d;e[0]=c*h,e[4]=-c*d,e[8]=p,e[1]=_+S*p,e[5]=y-w*p,e[9]=-u*c,e[2]=w-y*p,e[6]=S+_*p,e[10]=a*c}else if(t.order==="YXZ"){let y=c*h,_=c*d,S=p*h,w=p*d;e[0]=y+w*u,e[4]=S*u-_,e[8]=a*p,e[1]=a*d,e[5]=a*h,e[9]=-u,e[2]=_*u-S,e[6]=w+y*u,e[10]=a*c}else if(t.order==="ZXY"){let y=c*h,_=c*d,S=p*h,w=p*d;e[0]=y-w*u,e[4]=-a*d,e[8]=S+_*u,e[1]=_+S*u,e[5]=a*h,e[9]=w-y*u,e[2]=-a*p,e[6]=u,e[10]=a*c}else if(t.order==="ZYX"){let y=a*h,_=a*d,S=u*h,w=u*d;e[0]=c*h,e[4]=S*p-_,e[8]=y*p+w,e[1]=c*d,e[5]=w*p+y,e[9]=_*p-S,e[2]=-p,e[6]=u*c,e[10]=a*c}else if(t.order==="YZX"){let y=a*c,_=a*p,S=u*c,w=u*p;e[0]=c*h,e[4]=w-y*d,e[8]=S*d+_,e[1]=d,e[5]=a*h,e[9]=-u*h,e[2]=-p*h,e[6]=_*d+S,e[10]=y-w*d}else if(t.order==="XZY"){let y=a*c,_=a*p,S=u*c,w=u*p;e[0]=c*h,e[4]=-d,e[8]=p*h,e[1]=y*d+w,e[5]=a*h,e[9]=_*d-S,e[2]=S*d-_,e[6]=u*h,e[10]=w*d+y}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(op,t,ap)}lookAt(t,e,i){let s=this.elements;return xe.subVectors(t,e),xe.lengthSq()===0&&(xe.z=1),xe.normalize(),dn.crossVectors(i,xe),dn.lengthSq()===0&&(Math.abs(i.z)===1?xe.x+=1e-4:xe.z+=1e-4,xe.normalize(),dn.crossVectors(i,xe)),dn.normalize(),kr.crossVectors(xe,dn),s[0]=dn.x,s[4]=kr.x,s[8]=xe.x,s[1]=dn.y,s[5]=kr.y,s[9]=xe.y,s[2]=dn.z,s[6]=kr.z,s[10]=xe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,o=this.elements,a=i[0],u=i[4],c=i[8],p=i[12],h=i[1],d=i[5],y=i[9],_=i[13],S=i[2],w=i[6],E=i[10],C=i[14],A=i[3],x=i[7],g=i[11],b=i[15],m=s[0],F=s[4],I=s[8],T=s[12],P=s[1],N=s[5],L=s[9],D=s[13],z=s[2],H=s[6],X=s[10],Y=s[14],q=s[3],J=s[7],lt=s[11],j=s[15];return o[0]=a*m+u*P+c*z+p*q,o[4]=a*F+u*N+c*H+p*J,o[8]=a*I+u*L+c*X+p*lt,o[12]=a*T+u*D+c*Y+p*j,o[1]=h*m+d*P+y*z+_*q,o[5]=h*F+d*N+y*H+_*J,o[9]=h*I+d*L+y*X+_*lt,o[13]=h*T+d*D+y*Y+_*j,o[2]=S*m+w*P+E*z+C*q,o[6]=S*F+w*N+E*H+C*J,o[10]=S*I+w*L+E*X+C*lt,o[14]=S*T+w*D+E*Y+C*j,o[3]=A*m+x*P+g*z+b*q,o[7]=A*F+x*N+g*H+b*J,o[11]=A*I+x*L+g*X+b*lt,o[15]=A*T+x*D+g*Y+b*j,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],o=t[12],a=t[1],u=t[5],c=t[9],p=t[13],h=t[2],d=t[6],y=t[10],_=t[14],S=t[3],w=t[7],E=t[11],C=t[15],A=c*_-p*y,x=u*_-p*d,g=u*y-c*d,b=a*_-p*h,m=a*y-c*h,F=a*d-u*h;return e*(w*A-E*x+C*g)-i*(S*A-E*b+C*m)+s*(S*x-w*b+C*F)-o*(S*g-w*m+E*F)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],o=t[1],a=t[5],u=t[9],c=t[2],p=t[6],h=t[10];return e*(a*h-u*p)-i*(o*h-u*c)+s*(o*p-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],o=t[3],a=t[4],u=t[5],c=t[6],p=t[7],h=t[8],d=t[9],y=t[10],_=t[11],S=t[12],w=t[13],E=t[14],C=t[15],A=e*u-i*a,x=e*c-s*a,g=e*p-o*a,b=i*c-s*u,m=i*p-o*u,F=s*p-o*c,I=h*w-d*S,T=h*E-y*S,P=h*C-_*S,N=d*E-y*w,L=d*C-_*w,D=y*C-_*E,z=A*D-x*L+g*N+b*P-m*T+F*I;if(z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/z;return t[0]=(u*D-c*L+p*N)*H,t[1]=(s*L-i*D-o*N)*H,t[2]=(w*F-E*m+C*b)*H,t[3]=(y*m-d*F-_*b)*H,t[4]=(c*P-a*D-p*T)*H,t[5]=(e*D-s*P+o*T)*H,t[6]=(E*g-S*F-C*x)*H,t[7]=(h*F-y*g+_*x)*H,t[8]=(a*L-u*P+p*I)*H,t[9]=(i*P-e*L-o*I)*H,t[10]=(S*m-w*g+C*A)*H,t[11]=(d*g-h*m-_*A)*H,t[12]=(u*T-a*N-c*I)*H,t[13]=(e*N-i*T+s*I)*H,t[14]=(w*x-S*b-E*A)*H,t[15]=(h*b-d*x+y*A)*H,this}scale(t){let e=this.elements,i=t.x,s=t.y,o=t.z;return e[0]*=i,e[4]*=s,e[8]*=o,e[1]*=i,e[5]*=s,e[9]*=o,e[2]*=i,e[6]*=s,e[10]*=o,e[3]*=i,e[7]*=s,e[11]*=o,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),o=1-i,a=t.x,u=t.y,c=t.z,p=o*a,h=o*u;return this.set(p*a+i,p*u-s*c,p*c+s*u,0,p*u+s*c,h*u+i,h*c-s*a,0,p*c-s*u,h*c+s*a,o*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,o,a){return this.set(1,i,o,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,o=e._x,a=e._y,u=e._z,c=e._w,p=o+o,h=a+a,d=u+u,y=o*p,_=o*h,S=o*d,w=a*h,E=a*d,C=u*d,A=c*p,x=c*h,g=c*d,b=i.x,m=i.y,F=i.z;return s[0]=(1-(w+C))*b,s[1]=(_+g)*b,s[2]=(S-x)*b,s[3]=0,s[4]=(_-g)*m,s[5]=(1-(y+C))*m,s[6]=(E+A)*m,s[7]=0,s[8]=(S+x)*F,s[9]=(E-A)*F,s[10]=(1-(y+w))*F,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let o=this.determinantAffine();if(o===0)return i.set(1,1,1),e.identity(),this;let a=ni.set(s[0],s[1],s[2]).length(),u=ni.set(s[4],s[5],s[6]).length(),c=ni.set(s[8],s[9],s[10]).length();o<0&&(a=-a),De.copy(this);let p=1/a,h=1/u,d=1/c;return De.elements[0]*=p,De.elements[1]*=p,De.elements[2]*=p,De.elements[4]*=h,De.elements[5]*=h,De.elements[6]*=h,De.elements[8]*=d,De.elements[9]*=d,De.elements[10]*=d,e.setFromRotationMatrix(De),i.x=a,i.y=u,i.z=c,this}makePerspective(t,e,i,s,o,a,u=er,c=!1){let p=this.elements,h=2*o/(e-t),d=2*o/(i-s),y=(e+t)/(e-t),_=(i+s)/(i-s),S,w;if(c)S=o/(a-o),w=a*o/(a-o);else if(u===er)S=-(a+o)/(a-o),w=-2*a*o/(a-o);else if(u===wa)S=-a/(a-o),w=-a*o/(a-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+u);return p[0]=h,p[4]=0,p[8]=y,p[12]=0,p[1]=0,p[5]=d,p[9]=_,p[13]=0,p[2]=0,p[6]=0,p[10]=S,p[14]=w,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(t,e,i,s,o,a,u=er,c=!1){let p=this.elements,h=2/(e-t),d=2/(i-s),y=-(e+t)/(e-t),_=-(i+s)/(i-s),S,w;if(c)S=1/(a-o),w=a/(a-o);else if(u===er)S=-2/(a-o),w=-(a+o)/(a-o);else if(u===wa)S=-1/(a-o),w=-o/(a-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+u);return p[0]=h,p[4]=0,p[8]=0,p[12]=y,p[1]=0,p[5]=d,p[9]=0,p[13]=_,p[2]=0,p[6]=0,p[10]=S,p[14]=w,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},ni=new B,De=new ft,op=new B(0,0,0),ap=new B(1,1,1),dn=new B,kr=new B,xe=new B,vc=new ft,Sc=new nn,yi=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,o=s[0],a=s[4],u=s[8],c=s[1],p=s[5],h=s[9],d=s[2],y=s[6],_=s[10];switch(e){case"XYZ":this._y=Math.asin(ut(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(-h,_),this._z=Math.atan2(-a,o)):(this._x=Math.atan2(y,p),this._z=0);break;case"YXZ":this._x=Math.asin(-ut(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(u,_),this._z=Math.atan2(c,p)):(this._y=Math.atan2(-d,o),this._z=0);break;case"ZXY":this._x=Math.asin(ut(y,-1,1)),Math.abs(y)<.9999999?(this._y=Math.atan2(-d,_),this._z=Math.atan2(-a,p)):(this._y=0,this._z=Math.atan2(c,o));break;case"ZYX":this._y=Math.asin(-ut(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(y,_),this._z=Math.atan2(c,o)):(this._x=0,this._z=Math.atan2(-a,p));break;case"YZX":this._z=Math.asin(ut(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,p),this._y=Math.atan2(-d,o)):(this._x=0,this._y=Math.atan2(u,_));break;case"XZY":this._z=Math.asin(-ut(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(y,p),this._y=Math.atan2(u,o)):(this._x=Math.atan2(-h,_),this._y=0);break;default:Qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return vc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(vc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Sc.setFromEuler(this),this.setFromQuaternion(Sc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yi.DEFAULT_ORDER="XYZ";var fs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},lp=0,Mc=new B,ii=new nn,$e=new ft,zr=new B,$i=new B,cp=new B,up=new nn,bc=new B(1,0,0),wc=new B(0,1,0),Ec=new B(0,0,1),Tc={type:"added"},hp={type:"removed"},ri={type:"childadded",child:null},Go={type:"childremoved",child:null},xn=class n extends yn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lp++}),this.uuid=bi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new B,e=new yi,i=new nn,s=new B(1,1,1);function o(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(o),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new at}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ii.setFromAxisAngle(t,e),this.quaternion.multiply(ii),this}rotateOnWorldAxis(t,e){return ii.setFromAxisAngle(t,e),this.quaternion.premultiply(ii),this}rotateX(t){return this.rotateOnAxis(bc,t)}rotateY(t){return this.rotateOnAxis(wc,t)}rotateZ(t){return this.rotateOnAxis(Ec,t)}translateOnAxis(t,e){return Mc.copy(t).applyQuaternion(this.quaternion),this.position.add(Mc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(bc,t)}translateY(t){return this.translateOnAxis(wc,t)}translateZ(t){return this.translateOnAxis(Ec,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4($e.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?zr.copy(t):zr.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),$i.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?$e.lookAt($i,zr,this.up):$e.lookAt(zr,$i,this.up),this.quaternion.setFromRotationMatrix($e),s&&($e.extractRotation(s.matrixWorld),ii.setFromRotationMatrix($e),this.quaternion.premultiply(ii.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Zt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Tc),ri.child=t,this.dispatchEvent(ri),ri.child=null):Zt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(hp),Go.child=t,this.dispatchEvent(Go),Go.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),$e.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),$e.multiply(t.parent.matrixWorld)),t.applyMatrix4($e),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Tc),ri.child=t,this.dispatchEvent(ri),ri.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let o=0,a=s.length;o<a;o++)s[o].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($i,t,cp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($i,up,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,o=this.matrix.elements;o[12]+=e-o[0]*e-o[4]*i-o[8]*s,o[13]+=i-o[1]*e-o[5]*i-o[9]*s,o[14]+=s-o[2]*e-o[6]*i-o[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let o=this.children;for(let a=0,u=o.length;a<u;a++)o[a].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(u=>({...u,boundingBox:u.boundingBox?u.boundingBox.toJSON():void 0,boundingSphere:u.boundingSphere?u.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(u=>({...u})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function o(u,c){return u[c.uuid]===void 0&&(u[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(t.geometries,this.geometry);let u=this.geometry.parameters;if(u!==void 0&&u.shapes!==void 0){let c=u.shapes;if(Array.isArray(c))for(let p=0,h=c.length;p<h;p++){let d=c[p];o(t.shapes,d)}else o(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let u=[];for(let c=0,p=this.material.length;c<p;c++)u.push(o(t.materials,this.material[c]));s.material=u}else s.material=o(t.materials,this.material);if(this.children.length>0){s.children=[];for(let u=0;u<this.children.length;u++)s.children.push(this.children[u].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let u=0;u<this.animations.length;u++){let c=this.animations[u];s.animations.push(o(t.animations,c))}}if(e){let u=a(t.geometries),c=a(t.materials),p=a(t.textures),h=a(t.images),d=a(t.shapes),y=a(t.skeletons),_=a(t.animations),S=a(t.nodes);u.length>0&&(i.geometries=u),c.length>0&&(i.materials=c),p.length>0&&(i.textures=p),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),y.length>0&&(i.skeletons=y),_.length>0&&(i.animations=_),S.length>0&&(i.nodes=S)}return i.object=s,i;function a(u){let c=[];for(let p in u){let h=u[p];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};xn.DEFAULT_UP=new B(0,1,0);xn.DEFAULT_MATRIX_AUTO_UPDATE=!0;xn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var su={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pn={h:0,s:0,l:0},Vr={h:0,s:0,l:0};function Xo(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var te=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Pe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ae.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=Ae.workingColorSpace){return this.r=t,this.g=e,this.b=i,Ae.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=Ae.workingColorSpace){if(t=np(t,1),e=ut(e,0,1),i=ut(i,0,1),e===0)this.r=this.g=this.b=i;else{let o=i<=.5?i*(1+e):i+e-i*e,a=2*i-o;this.r=Xo(a,o,t+1/3),this.g=Xo(a,o,t),this.b=Xo(a,o,t-1/3)}return Ae.colorSpaceToWorking(this,s),this}setStyle(t,e=Pe){function i(o){o!==void 0&&parseFloat(o)<1&&Qt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let o,a=s[1],u=s[2];switch(a){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(u))return i(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(u))return i(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,e);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(u))return i(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:Qt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let o=s[1],a=o.length;if(a===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(o,16),e);Qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Pe){let i=su[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=en(t.r),this.g=en(t.g),this.b=en(t.b),this}copyLinearToSRGB(t){return this.r=mi(t.r),this.g=mi(t.g),this.b=mi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Pe){return Ae.workingToColorSpace(oe.copy(this),t),Math.round(ut(oe.r*255,0,255))*65536+Math.round(ut(oe.g*255,0,255))*256+Math.round(ut(oe.b*255,0,255))}getHexString(t=Pe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Ae.workingColorSpace){Ae.workingToColorSpace(oe.copy(this),e);let i=oe.r,s=oe.g,o=oe.b,a=Math.max(i,s,o),u=Math.min(i,s,o),c,p,h=(u+a)/2;if(u===a)c=0,p=0;else{let d=a-u;switch(p=h<=.5?d/(a+u):d/(2-a-u),a){case i:c=(s-o)/d+(s<o?6:0);break;case s:c=(o-i)/d+2;break;case o:c=(i-s)/d+4;break}c/=6}return t.h=c,t.s=p,t.l=h,t}getRGB(t,e=Ae.workingColorSpace){return Ae.workingToColorSpace(oe.copy(this),e),t.r=oe.r,t.g=oe.g,t.b=oe.b,t}getStyle(t=Pe){Ae.workingToColorSpace(oe.copy(this),t);let e=oe.r,i=oe.g,s=oe.b;return t!==Pe?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(pn),this.setHSL(pn.h+t,pn.s+e,pn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(pn),t.getHSL(Vr);let i=Uo(pn.h,Vr.h,e),s=Uo(pn.s,Vr.s,e),o=Uo(pn.l,Vr.l,e);return this.setHSL(i,s,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,o=t.elements;return this.r=o[0]*e+o[3]*i+o[6]*s,this.g=o[1]*e+o[4]*i+o[7]*s,this.b=o[2]*e+o[5]*i+o[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},oe=new te;te.NAMES=su;var Oe=new B,Ke=new B,Wo=new B,je=new B,si=new B,oi=new B,Ac=new B,Yo=new B,qo=new B,Zo=new B,Jo=new ve,$o=new ve,Ko=new ve,Ot=class n{constructor(t=new B,e=new B,i=new B){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Oe.subVectors(t,e),s.cross(Oe);let o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(t,e,i,s,o){Oe.subVectors(s,e),Ke.subVectors(i,e),Wo.subVectors(t,e);let a=Oe.dot(Oe),u=Oe.dot(Ke),c=Oe.dot(Wo),p=Ke.dot(Ke),h=Ke.dot(Wo),d=a*p-u*u;if(d===0)return o.set(0,0,0),null;let y=1/d,_=(p*c-u*h)*y,S=(a*h-u*c)*y;return o.set(1-_-S,S,_)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,je)===null?!1:je.x>=0&&je.y>=0&&je.x+je.y<=1}static getInterpolation(t,e,i,s,o,a,u,c){return this.getBarycoord(t,e,i,s,je)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(o,je.x),c.addScaledVector(a,je.y),c.addScaledVector(u,je.z),c)}static getInterpolatedAttribute(t,e,i,s,o,a){return Jo.setScalar(0),$o.setScalar(0),Ko.setScalar(0),Jo.fromBufferAttribute(t,e),$o.fromBufferAttribute(t,i),Ko.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Jo,o.x),a.addScaledVector($o,o.y),a.addScaledVector(Ko,o.z),a}static isFrontFacing(t,e,i,s){return Oe.subVectors(i,e),Ke.subVectors(t,e),Oe.cross(Ke).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Oe.subVectors(this.c,this.b),Ke.subVectors(this.a,this.b),Oe.cross(Ke).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return n.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return n.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,o){return n.getInterpolation(t,this.a,this.b,this.c,e,i,s,o)}containsPoint(t){return n.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return n.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,o=this.c,a,u;si.subVectors(s,i),oi.subVectors(o,i),Yo.subVectors(t,i);let c=si.dot(Yo),p=oi.dot(Yo);if(c<=0&&p<=0)return e.copy(i);qo.subVectors(t,s);let h=si.dot(qo),d=oi.dot(qo);if(h>=0&&d<=h)return e.copy(s);let y=c*d-h*p;if(y<=0&&c>=0&&h<=0)return a=c/(c-h),e.copy(i).addScaledVector(si,a);Zo.subVectors(t,o);let _=si.dot(Zo),S=oi.dot(Zo);if(S>=0&&_<=S)return e.copy(o);let w=_*p-c*S;if(w<=0&&p>=0&&S<=0)return u=p/(p-S),e.copy(i).addScaledVector(oi,u);let E=h*S-_*d;if(E<=0&&d-h>=0&&_-S>=0)return Ac.subVectors(o,s),u=(d-h)/(d-h+(_-S)),e.copy(s).addScaledVector(Ac,u);let C=1/(E+w+y);return a=w*C,u=y*C,e.copy(i).addScaledVector(si,a).addScaledVector(oi,u)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},qt=class{constructor(t=new B(1/0,1/0,1/0),e=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Fe.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Fe.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Fe.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let o=i.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0)for(let a=0,u=o.count;a<u;a++)t.isMesh===!0?t.getVertexPosition(a,Fe):Fe.fromBufferAttribute(o,a),Fe.applyMatrix4(t.matrixWorld),this.expandByPoint(Fe);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Hr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Hr.copy(i.boundingBox)),Hr.applyMatrix4(t.matrixWorld),this.union(Hr)}let s=t.children;for(let o=0,a=s.length;o<a;o++)this.expandByObject(s[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Fe),Fe.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ki),Gr.subVectors(this.max,Ki),ai.subVectors(t.a,Ki),li.subVectors(t.b,Ki),ci.subVectors(t.c,Ki),mn.subVectors(li,ai),gn.subVectors(ci,li),Nn.subVectors(ai,ci);let e=[0,-mn.z,mn.y,0,-gn.z,gn.y,0,-Nn.z,Nn.y,mn.z,0,-mn.x,gn.z,0,-gn.x,Nn.z,0,-Nn.x,-mn.y,mn.x,0,-gn.y,gn.x,0,-Nn.y,Nn.x,0];return!jo(e,ai,li,ci,Gr)||(e=[1,0,0,0,1,0,0,0,1],!jo(e,ai,li,ci,Gr))?!1:(Xr.crossVectors(mn,gn),e=[Xr.x,Xr.y,Xr.z],jo(e,ai,li,ci,Gr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Fe).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Fe).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Qe[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Qe[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Qe[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Qe[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Qe[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Qe[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Qe[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Qe[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Qe),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Qe=[new B,new B,new B,new B,new B,new B,new B,new B],Fe=new B,Hr=new qt,ai=new B,li=new B,ci=new B,mn=new B,gn=new B,Nn=new B,Ki=new B,Gr=new B,Xr=new B,Dn=new B;function jo(n,t,e,i,s){for(let o=0,a=n.length-3;o<=a;o+=3){Dn.fromArray(n,o);let u=s.x*Math.abs(Dn.x)+s.y*Math.abs(Dn.y)+s.z*Math.abs(Dn.z),c=t.dot(Dn),p=e.dot(Dn),h=i.dot(Dn);if(Math.max(-Math.max(c,p,h),Math.min(c,p,h))>u)return!1}return!0}var ne=new B,Wr=new K,fp=0,Pt=class extends yn{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:fp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=iu,this.updateRanges=[],this.gpuType=tu,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Wr.fromBufferAttribute(this,e),Wr.applyMatrix3(t),this.setXY(e,Wr.x,Wr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ne.fromBufferAttribute(this,e),ne.applyMatrix3(t),this.setXYZ(e,ne.x,ne.y,ne.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ne.fromBufferAttribute(this,e),ne.applyMatrix4(t),this.setXYZ(e,ne.x,ne.y,ne.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ne.fromBufferAttribute(this,e),ne.applyNormalMatrix(t),this.setXYZ(e,ne.x,ne.y,ne.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ne.fromBufferAttribute(this,e),ne.transformDirection(t),this.setXYZ(e,ne.x,ne.y,ne.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Ji(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=pe(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ji(e,this.array)),e}setX(t,e){return this.normalized&&(e=pe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ji(e,this.array)),e}setY(t,e){return this.normalized&&(e=pe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ji(e,this.array)),e}setZ(t,e){return this.normalized&&(e=pe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ji(e,this.array)),e}setW(t,e){return this.normalized&&(e=pe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=pe(e,this.array),i=pe(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=pe(e,this.array),i=pe(i,this.array),s=pe(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,o){return t*=this.itemSize,this.normalized&&(e=pe(e,this.array),i=pe(i,this.array),s=pe(s,this.array),o=pe(o,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var xi=class extends Pt{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Fn=class extends Pt{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Ce=class extends Pt{constructor(t,e,i){super(new Float32Array(t),e,i)}},dp=new qt,ji=new B,Qo=new B,or=class{constructor(t=new B,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):dp.setFromPoints(t).getCenter(i);let s=0;for(let o=0,a=t.length;o<a;o++)s=Math.max(s,i.distanceToSquared(t[o]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ji.subVectors(t,this.center);let e=ji.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(ji,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Qo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ji.copy(t.center).add(Qo)),this.expandByPoint(ji.copy(t.center).sub(Qo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},pp=0,Te=new ft,ta=new xn,ui=new B,_e=new qt,Qi=new qt,re=new B,ce=class n extends yn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pp++}),this.uuid=bi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(jd(t)?Fn:xi)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let o=new at().getNormalMatrix(t);i.applyNormalMatrix(o),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Te.makeRotationFromQuaternion(t),this.applyMatrix4(Te),this}rotateX(t){return Te.makeRotationX(t),this.applyMatrix4(Te),this}rotateY(t){return Te.makeRotationY(t),this.applyMatrix4(Te),this}rotateZ(t){return Te.makeRotationZ(t),this.applyMatrix4(Te),this}translate(t,e,i){return Te.makeTranslation(t,e,i),this.applyMatrix4(Te),this}scale(t,e,i){return Te.makeScale(t,e,i),this.applyMatrix4(Te),this}lookAt(t){return ta.lookAt(t),ta.updateMatrix(),this.applyMatrix4(ta.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ui).negate(),this.translate(ui.x,ui.y,ui.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,o=t.length;s<o;s++){let a=t[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ce(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let o=t[s];e.setXYZ(s,o.x,o.y,o.z||0)}t.length>e.count&&Qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new qt);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let o=e[i];_e.setFromBufferAttribute(o),this.morphTargetsRelative?(re.addVectors(this.boundingBox.min,_e.min),this.boundingBox.expandByPoint(re),re.addVectors(this.boundingBox.max,_e.max),this.boundingBox.expandByPoint(re)):(this.boundingBox.expandByPoint(_e.min),this.boundingBox.expandByPoint(_e.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Zt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new or);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Zt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(t){let i=this.boundingSphere.center;if(_e.setFromBufferAttribute(t),e)for(let o=0,a=e.length;o<a;o++){let u=e[o];Qi.setFromBufferAttribute(u),this.morphTargetsRelative?(re.addVectors(_e.min,Qi.min),_e.expandByPoint(re),re.addVectors(_e.max,Qi.max),_e.expandByPoint(re)):(_e.expandByPoint(Qi.min),_e.expandByPoint(Qi.max))}_e.getCenter(i);let s=0;for(let o=0,a=t.count;o<a;o++)re.fromBufferAttribute(t,o),s=Math.max(s,i.distanceToSquared(re));if(e)for(let o=0,a=e.length;o<a;o++){let u=e[o],c=this.morphTargetsRelative;for(let p=0,h=u.count;p<h;p++)re.fromBufferAttribute(u,p),c&&(ui.fromBufferAttribute(t,p),re.add(ui)),s=Math.max(s,i.distanceToSquared(re))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Zt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Zt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,o=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Pt(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let u=[],c=[];for(let I=0;I<i.count;I++)u[I]=new B,c[I]=new B;let p=new B,h=new B,d=new B,y=new K,_=new K,S=new K,w=new B,E=new B;function C(I,T,P){p.fromBufferAttribute(i,I),h.fromBufferAttribute(i,T),d.fromBufferAttribute(i,P),y.fromBufferAttribute(o,I),_.fromBufferAttribute(o,T),S.fromBufferAttribute(o,P),h.sub(p),d.sub(p),_.sub(y),S.sub(y);let N=1/(_.x*S.y-S.x*_.y);isFinite(N)&&(w.copy(h).multiplyScalar(S.y).addScaledVector(d,-_.y).multiplyScalar(N),E.copy(d).multiplyScalar(_.x).addScaledVector(h,-S.x).multiplyScalar(N),u[I].add(w),u[T].add(w),u[P].add(w),c[I].add(E),c[T].add(E),c[P].add(E))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let I=0,T=A.length;I<T;++I){let P=A[I],N=P.start,L=P.count;for(let D=N,z=N+L;D<z;D+=3)C(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let x=new B,g=new B,b=new B,m=new B;function F(I){b.fromBufferAttribute(s,I),m.copy(b);let T=u[I];x.copy(T),x.sub(b.multiplyScalar(b.dot(T))).normalize(),g.crossVectors(m,T);let N=g.dot(c[I])<0?-1:1;a.setXYZW(I,x.x,x.y,x.z,N)}for(let I=0,T=A.length;I<T;++I){let P=A[I],N=P.start,L=P.count;for(let D=N,z=N+L;D<z;D+=3)F(t.getX(D+0)),F(t.getX(D+1)),F(t.getX(D+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Pt(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let y=0,_=i.count;y<_;y++)i.setXYZ(y,0,0,0);let s=new B,o=new B,a=new B,u=new B,c=new B,p=new B,h=new B,d=new B;if(t)for(let y=0,_=t.count;y<_;y+=3){let S=t.getX(y+0),w=t.getX(y+1),E=t.getX(y+2);s.fromBufferAttribute(e,S),o.fromBufferAttribute(e,w),a.fromBufferAttribute(e,E),h.subVectors(a,o),d.subVectors(s,o),h.cross(d),u.fromBufferAttribute(i,S),c.fromBufferAttribute(i,w),p.fromBufferAttribute(i,E),u.add(h),c.add(h),p.add(h),i.setXYZ(S,u.x,u.y,u.z),i.setXYZ(w,c.x,c.y,c.z),i.setXYZ(E,p.x,p.y,p.z)}else for(let y=0,_=e.count;y<_;y+=3)s.fromBufferAttribute(e,y+0),o.fromBufferAttribute(e,y+1),a.fromBufferAttribute(e,y+2),h.subVectors(a,o),d.subVectors(s,o),h.cross(d),i.setXYZ(y+0,h.x,h.y,h.z),i.setXYZ(y+1,h.x,h.y,h.z),i.setXYZ(y+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)re.fromBufferAttribute(t,e),re.normalize(),t.setXYZ(e,re.x,re.y,re.z)}toNonIndexed(){function t(u,c){let p=u.array,h=u.itemSize,d=u.normalized,y=new p.constructor(c.length*h),_=0,S=0;for(let w=0,E=c.length;w<E;w++){u.isInterleavedBufferAttribute?_=c[w]*u.data.stride+u.offset:_=c[w]*h;for(let C=0;C<h;C++)y[S++]=p[_++]}return new Pt(y,h,d)}if(this.index===null)return Qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let u in s){let c=s[u],p=t(c,i);e.setAttribute(u,p)}let o=this.morphAttributes;for(let u in o){let c=[],p=o[u];for(let h=0,d=p.length;h<d;h++){let y=p[h],_=t(y,i);c.push(_)}e.morphAttributes[u]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let u=0,c=a.length;u<c;u++){let p=a[u];e.addGroup(p.start,p.count,p.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let p in c)c[p]!==void 0&&(t[p]=c[p]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let c in i){let p=i[c];t.data.attributes[c]=p.toJSON(t.data)}let s={},o=!1;for(let c in this.morphAttributes){let p=this.morphAttributes[c],h=[];for(let d=0,y=p.length;d<y;d++){let _=p[d];h.push(_.toJSON(t.data))}h.length>0&&(s[c]=h,o=!0)}o&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let u=this.boundingSphere;return u!==null&&(t.data.boundingSphere=u.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let p in s){let h=s[p];this.setAttribute(p,h.clone(e))}let o=t.morphAttributes;for(let p in o){let h=[],d=o[p];for(let y=0,_=d.length;y<_;y++)h.push(d[y].clone(e));this.morphAttributes[p]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let p=0,h=a.length;p<h;p++){let d=a[p];this.addGroup(d.start,d.count,d.materialIndex)}let u=t.boundingBox;u!==null&&(this.boundingBox=u.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var ea=new B,mp=new B,gp=new at,Ie=class{constructor(t=new B(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=ea.subVectors(i,e).cross(mp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(ea),o=this.normal.dot(s);if(o===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/o;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||gp.getNormalMatrix(t),s=this.coplanarPoint(ea).applyMatrix4(t),o=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},yp=0,ds=class extends yn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yp++}),this.uuid=bi(),this.name="",this.type="Material",this.blending=Gc,this.side=Mi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Wc,this.blendDst=Yc,this.blendEquation=Xc,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new te(0,0,0),this.blendAlpha=0,this.depthFunc=as,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=nu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=os,this.stencilZFail=os,this.stencilZPass=os,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Qt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Qt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(o=>o.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(o){let a=[];for(let u in o){let c=o[u];delete c.metadata,a.push(c)}return a}if(e){let o=s(t.textures),a=s(t.images);o.length>0&&(i.textures=o),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new te().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Ie().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new K().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new K().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let o=0;o!==s;++o)i[o]=e[o].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var tn=new B,na=new B,Yr=new B,qr=new B,Ge=class{constructor(t=new B,e=new B(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,tn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=tn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(tn.copy(this.origin).addScaledVector(this.direction,e),tn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){na.copy(t).add(e).multiplyScalar(.5),Yr.copy(e).sub(t).normalize(),qr.copy(this.origin).sub(na);let o=t.distanceTo(e)*.5,a=-this.direction.dot(Yr),u=qr.dot(this.direction),c=-qr.dot(Yr),p=qr.lengthSq(),h=Math.abs(1-a*a),d,y,_,S;if(h>0)if(d=a*c-u,y=a*u-c,S=o*h,d>=0)if(y>=-S)if(y<=S){let w=1/h;d*=w,y*=w,_=d*(d+a*y+2*u)+y*(a*d+y+2*c)+p}else y=o,d=Math.max(0,-(a*y+u)),_=-d*d+y*(y+2*c)+p;else y=-o,d=Math.max(0,-(a*y+u)),_=-d*d+y*(y+2*c)+p;else y<=-S?(d=Math.max(0,-(-a*o+u)),y=d>0?-o:Math.min(Math.max(-o,-c),o),_=-d*d+y*(y+2*c)+p):y<=S?(d=0,y=Math.min(Math.max(-o,-c),o),_=y*(y+2*c)+p):(d=Math.max(0,-(a*o+u)),y=d>0?o:Math.min(Math.max(-o,-c),o),_=-d*d+y*(y+2*c)+p);else y=a>0?-o:o,d=Math.max(0,-(a*y+u)),_=-d*d+y*(y+2*c)+p;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(na).addScaledVector(Yr,y),_}intersectSphere(t,e){if(t.radius<0)return null;tn.subVectors(t.center,this.origin);let i=tn.dot(this.direction),s=tn.dot(tn)-i*i,o=t.radius*t.radius;if(s>o)return null;let a=Math.sqrt(o-s),u=i-a,c=i+a;return c<0?null:u<0?this.at(c,e):this.at(u,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,o,a,u,c,p=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,y=this.origin;return p>=0?(i=(t.min.x-y.x)*p,s=(t.max.x-y.x)*p):(i=(t.max.x-y.x)*p,s=(t.min.x-y.x)*p),h>=0?(o=(t.min.y-y.y)*h,a=(t.max.y-y.y)*h):(o=(t.max.y-y.y)*h,a=(t.min.y-y.y)*h),i>a||o>s||((o>i||isNaN(i))&&(i=o),(a<s||isNaN(s))&&(s=a),d>=0?(u=(t.min.z-y.z)*d,c=(t.max.z-y.z)*d):(u=(t.max.z-y.z)*d,c=(t.min.z-y.z)*d),i>c||u>s)||((u>i||i!==i)&&(i=u),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,tn)!==null}intersectTriangle(t,e,i,s,o){let a=this.origin,u=this.direction,c=u.x,p=u.y,h=u.z,d=t.x-a.x,y=t.y-a.y,_=t.z-a.z,S=e.x-a.x,w=e.y-a.y,E=e.z-a.z,C=i.x-a.x,A=i.y-a.y,x=i.z-a.z,g=Math.abs(c),b=Math.abs(p),m=Math.abs(h),F,I,T,P,N,L,D,z,H,X,Y,q;if(g>=b&&g>=m?(T=c,L=d,H=S,q=C,c>=0?(F=p,I=h,P=y,N=_,D=w,z=E,X=A,Y=x):(F=h,I=p,P=_,N=y,D=E,z=w,X=x,Y=A)):b>=m?(T=p,L=y,H=w,q=A,p>=0?(F=h,I=c,P=_,N=d,D=E,z=S,X=x,Y=C):(F=c,I=h,P=d,N=_,D=S,z=E,X=C,Y=x)):(T=h,L=_,H=E,q=x,h>=0?(F=c,I=p,P=d,N=y,D=S,z=w,X=C,Y=A):(F=p,I=c,P=y,N=d,D=w,z=S,X=A,Y=C)),T===0)return null;let J=F/T,lt=I/T,j=1/T,tt=P-J*L,rt=N-lt*L,Q=D-J*H,et=z-lt*H,wt=X-J*q,ht=Y-lt*q,ct=wt*et-ht*Q,nt=tt*ht-rt*wt,ot=Q*rt-et*tt;if(s){if(ct<0||nt<0||ot<0)return null}else if((ct<0||nt<0||ot<0)&&(ct>0||nt>0||ot>0))return null;let st=ct+nt+ot;if(st===0)return null;let $t=j*(ct*L+nt*H+ot*q);return(st>0?$t<0:$t>0)?null:this.at($t/st,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ps=class extends ds{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.combine=Ra,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Pc=new ft,On=new Ge,Zr=new or,Cc=new B,Jr=new B,$r=new B,Kr=new B,ia=new B,jr=new B,Ic=new B,Qr=new B,ar=class extends xn{constructor(t=new ce,e=new ps){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,a=s.length;o<a;o++){let u=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[u]=o}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,o=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let u=this.morphTargetInfluences;if(o&&u){jr.set(0,0,0);for(let c=0,p=o.length;c<p;c++){let h=u[c],d=o[c];h!==0&&(ia.fromBufferAttribute(d,t),a?jr.addScaledVector(ia,h):jr.addScaledVector(ia.sub(e),h))}e.add(jr)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Zr.copy(i.boundingSphere),Zr.applyMatrix4(o),On.copy(t.ray).recast(t.near),!(Zr.containsPoint(On.origin)===!1&&(On.intersectSphere(Zr,Cc)===null||On.origin.distanceToSquared(Cc)>(t.far-t.near)**2))&&(Pc.copy(o).invert(),On.copy(t.ray).applyMatrix4(Pc),!(i.boundingBox!==null&&On.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,On)))}_computeIntersections(t,e,i){let s,o=this.geometry,a=this.material,u=o.index,c=o.attributes.position,p=o.attributes.uv,h=o.attributes.uv1,d=o.attributes.normal,y=o.groups,_=o.drawRange;if(u!==null)if(Array.isArray(a))for(let S=0,w=y.length;S<w;S++){let E=y[S],C=a[E.materialIndex],A=Math.max(E.start,_.start),x=Math.min(u.count,Math.min(E.start+E.count,_.start+_.count));for(let g=A,b=x;g<b;g+=3){let m=u.getX(g),F=u.getX(g+1),I=u.getX(g+2);s=ts(this,C,t,i,p,h,d,m,F,I),s&&(s.faceIndex=Math.floor(g/3),s.face.materialIndex=E.materialIndex,e.push(s))}}else{let S=Math.max(0,_.start),w=Math.min(u.count,_.start+_.count);for(let E=S,C=w;E<C;E+=3){let A=u.getX(E),x=u.getX(E+1),g=u.getX(E+2);s=ts(this,a,t,i,p,h,d,A,x,g),s&&(s.faceIndex=Math.floor(E/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let S=0,w=y.length;S<w;S++){let E=y[S],C=a[E.materialIndex],A=Math.max(E.start,_.start),x=Math.min(c.count,Math.min(E.start+E.count,_.start+_.count));for(let g=A,b=x;g<b;g+=3){let m=g,F=g+1,I=g+2;s=ts(this,C,t,i,p,h,d,m,F,I),s&&(s.faceIndex=Math.floor(g/3),s.face.materialIndex=E.materialIndex,e.push(s))}}else{let S=Math.max(0,_.start),w=Math.min(c.count,_.start+_.count);for(let E=S,C=w;E<C;E+=3){let A=E,x=E+1,g=E+2;s=ts(this,a,t,i,p,h,d,A,x,g),s&&(s.faceIndex=Math.floor(E/3),e.push(s))}}}};function xp(n,t,e,i,s,o,a,u){let c;if(t.side===Is?c=i.intersectTriangle(a,o,s,!0,u):c=i.intersectTriangle(s,o,a,t.side===Mi,u),c===null)return null;Qr.copy(u),Qr.applyMatrix4(n.matrixWorld);let p=e.ray.origin.distanceTo(Qr);return p<e.near||p>e.far?null:{distance:p,point:Qr.clone(),object:n}}function ts(n,t,e,i,s,o,a,u,c,p){n.getVertexPosition(u,Jr),n.getVertexPosition(c,$r),n.getVertexPosition(p,Kr);let h=xp(n,t,e,i,Jr,$r,Kr,Ic);if(h){let d=new B;Ot.getBarycoord(Ic,Jr,$r,Kr,d),s&&(h.uv=Ot.getInterpolatedAttribute(s,u,c,p,d,new K)),o&&(h.uv1=Ot.getInterpolatedAttribute(o,u,c,p,d,new K)),a&&(h.normal=Ot.getInterpolatedAttribute(a,u,c,p,d,new B),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let y={a:u,b:c,c:p,normal:new B,materialIndex:0};Ot.getNormal(Jr,$r,Kr,y.normal),h.face=y,h.barycoord=d}return h}var ue=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Qt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),o=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),o+=i.distanceTo(s),e.push(o),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),s=0,o=i.length,a;e?a=e:a=t*i[o-1];let u=0,c=o-1,p;for(;u<=c;)if(s=Math.floor(u+(c-u)/2),p=i[s]-a,p<0)u=s+1;else if(p>0)c=s-1;else{c=s;break}if(s=c,i[s]===a)return s/(o-1);let h=i[s],y=i[s+1]-h,_=(a-h)/y;return(s+_)/(o-1)}getTangent(t,e){let s=t-1e-4,o=t+1e-4;s<0&&(s=0),o>1&&(o=1);let a=this.getPoint(s),u=this.getPoint(o),c=e||(a.isVector2?new K:new B);return c.copy(u).sub(a).normalize(),c}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new B,s=[],o=[],a=[],u=new B,c=new ft;for(let _=0;_<=t;_++){let S=_/t;s[_]=this.getTangentAt(S,new B)}o[0]=new B,a[0]=new B;let p=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),y=Math.abs(s[0].z);h<=p&&(p=h,i.set(1,0,0)),d<=p&&(p=d,i.set(0,1,0)),y<=p&&i.set(0,0,1),u.crossVectors(s[0],i).normalize(),o[0].crossVectors(s[0],u),a[0].crossVectors(s[0],o[0]);for(let _=1;_<=t;_++){if(o[_]=o[_-1].clone(),a[_]=a[_-1].clone(),u.crossVectors(s[_-1],s[_]),u.length()>Number.EPSILON){u.normalize();let S=Math.acos(ut(s[_-1].dot(s[_]),-1,1));o[_].applyMatrix4(c.makeRotationAxis(u,S))}a[_].crossVectors(s[_],o[_])}if(e===!0){let _=Math.acos(ut(o[0].dot(o[t]),-1,1));_/=t,s[0].dot(u.crossVectors(o[0],o[t]))>0&&(_=-_);for(let S=1;S<=t;S++)o[S].applyMatrix4(c.makeRotationAxis(s[S],_*S)),a[S].crossVectors(s[S],o[S])}return{tangents:s,normals:o,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},_i=class extends ue{constructor(t=0,e=0,i=1,s=1,o=0,a=Math.PI*2,u=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=o,this.aEndAngle=a,this.aClockwise=u,this.aRotation=c}getPoint(t,e=new K){let i=e,s=Math.PI*2,o=this.aEndAngle-this.aStartAngle,a=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=s;for(;o>s;)o-=s;o<Number.EPSILON&&(a?o=0:o=s),this.aClockwise===!0&&!a&&(o===s?o=-s:o=o-s);let u=this.aStartAngle+t*o,c=this.aX+this.xRadius*Math.cos(u),p=this.aY+this.yRadius*Math.sin(u);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),y=c-this.aX,_=p-this.aY;c=y*h-_*d+this.aX,p=y*d+_*h+this.aY}return i.set(c,p)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ms=class extends _i{constructor(t,e,i,s,o,a){super(t,e,i,i,s,o,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Ha(){let n=0,t=0,e=0,i=0;function s(o,a,u,c){n=o,t=u,e=-3*o+3*a-2*u-c,i=2*o-2*a+u+c}return{initCatmullRom:function(o,a,u,c,p){s(a,u,p*(u-o),p*(c-a))},initNonuniformCatmullRom:function(o,a,u,c,p,h,d){let y=(a-o)/p-(u-o)/(p+h)+(u-a)/h,_=(u-a)/h-(c-a)/(h+d)+(c-u)/d;y*=h,_*=h,s(a,u,y,_)},calc:function(o){let a=o*o,u=a*o;return n+t*o+e*a+i*u}}}var Rc=new B,Lc=new B,ra=new Ha,sa=new Ha,oa=new Ha,vi=class extends ue{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new B){let i=e,s=this.points,o=s.length,a=(o-(this.closed?0:1))*t,u=Math.floor(a),c=a-u;this.closed?u+=u>0?0:(Math.floor(Math.abs(u)/o)+1)*o:c===0&&u===o-1&&(u=o-2,c=1);let p,h;this.closed||u>0?p=s[(u-1)%o]:(Lc.subVectors(s[0],s[1]).add(s[0]),p=Lc);let d=s[u%o],y=s[(u+1)%o];if(this.closed||u+2<o?h=s[(u+2)%o]:(Rc.subVectors(s[o-1],s[o-2]).add(s[o-1]),h=Rc),this.curveType==="centripetal"||this.curveType==="chordal"){let _=this.curveType==="chordal"?.5:.25,S=Math.pow(p.distanceToSquared(d),_),w=Math.pow(d.distanceToSquared(y),_),E=Math.pow(y.distanceToSquared(h),_);w<1e-4&&(w=1),S<1e-4&&(S=w),E<1e-4&&(E=w),ra.initNonuniformCatmullRom(p.x,d.x,y.x,h.x,S,w,E),sa.initNonuniformCatmullRom(p.y,d.y,y.y,h.y,S,w,E),oa.initNonuniformCatmullRom(p.z,d.z,y.z,h.z,S,w,E)}else this.curveType==="catmullrom"&&(ra.initCatmullRom(p.x,d.x,y.x,h.x,this.tension),sa.initCatmullRom(p.y,d.y,y.y,h.y,this.tension),oa.initCatmullRom(p.z,d.z,y.z,h.z,this.tension));return i.set(ra.calc(c),sa.calc(c),oa.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new B().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Nc(n,t,e,i,s){let o=(i-t)*.5,a=(s-e)*.5,u=n*n,c=n*u;return(2*e-2*i+o+a)*c+(-3*e+3*i-2*o-a)*u+o*n+e}function _p(n,t){let e=1-n;return e*e*t}function vp(n,t){return 2*(1-n)*n*t}function Sp(n,t){return n*n*t}function ir(n,t,e,i){return _p(n,t)+vp(n,e)+Sp(n,i)}function Mp(n,t){let e=1-n;return e*e*e*t}function bp(n,t){let e=1-n;return 3*e*e*n*t}function wp(n,t){return 3*(1-n)*n*n*t}function Ep(n,t){return n*n*n*t}function rr(n,t,e,i,s){return Mp(n,t)+bp(n,e)+wp(n,i)+Ep(n,s)}var lr=class extends ue{constructor(t=new K,e=new K,i=new K,s=new K){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new K){let i=e,s=this.v0,o=this.v1,a=this.v2,u=this.v3;return i.set(rr(t,s.x,o.x,a.x,u.x),rr(t,s.y,o.y,a.y,u.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},gs=class extends ue{constructor(t=new B,e=new B,i=new B,s=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new B){let i=e,s=this.v0,o=this.v1,a=this.v2,u=this.v3;return i.set(rr(t,s.x,o.x,a.x,u.x),rr(t,s.y,o.y,a.y,u.y),rr(t,s.z,o.z,a.z,u.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},cr=class extends ue{constructor(t=new K,e=new K){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new K){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new K){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ys=class extends ue{constructor(t=new B,e=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new B){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new B){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ur=class extends ue{constructor(t=new K,e=new K,i=new K){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new K){let i=e,s=this.v0,o=this.v1,a=this.v2;return i.set(ir(t,s.x,o.x,a.x),ir(t,s.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},xs=class extends ue{constructor(t=new B,e=new B,i=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new B){let i=e,s=this.v0,o=this.v1,a=this.v2;return i.set(ir(t,s.x,o.x,a.x),ir(t,s.y,o.y,a.y),ir(t,s.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},hr=class extends ue{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new K){let i=e,s=this.points,o=(s.length-1)*t,a=Math.floor(o),u=o-a,c=s[a===0?a:a-1],p=s[a],h=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return i.set(Nc(u,c.x,p.x,h.x,d.x),Nc(u,c.y,p.y,h.y,d.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new K().fromArray(s))}return this}},Dc=Object.freeze({__proto__:null,ArcCurve:ms,CatmullRomCurve3:vi,CubicBezierCurve:lr,CubicBezierCurve3:gs,EllipseCurve:_i,LineCurve:cr,LineCurve3:ys,QuadraticBezierCurve:ur,QuadraticBezierCurve3:xs,SplineCurve:hr}),_s=class extends ue{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Dc[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),s=this.getCurveLengths(),o=0;for(;o<s.length;){if(s[o]>=i){let a=s[o]-i,u=this.curves[o],c=u.getLength(),p=c===0?0:1-a/c;return u.getPointAt(p,e)}o++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let s=0,o=this.curves;s<o.length;s++){let a=o[s],u=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,c=a.getPoints(u);for(let p=0;p<c.length;p++){let h=c[p];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let s=t.curves[e];this.curves.push(new Dc[s.type]().fromJSON(s))}return this}},Xe=class extends _s{constructor(t){super(),this.type="Path",this.currentPoint=new K,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new cr(this.currentPoint.clone(),new K(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){let o=new ur(this.currentPoint.clone(),new K(t,e),new K(i,s));return this.curves.push(o),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,o,a){let u=new lr(this.currentPoint.clone(),new K(t,e),new K(i,s),new K(o,a));return this.curves.push(u),this.currentPoint.set(o,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new hr(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,o,a){let u=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+u,e+c,i,s,o,a),this}absarc(t,e,i,s,o,a){return this.absellipse(t,e,i,i,s,o,a),this}ellipse(t,e,i,s,o,a,u,c){let p=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+p,e+h,i,s,o,a,u,c),this}absellipse(t,e,i,s,o,a,u,c){let p=new _i(t,e,i,s,o,a,u,c);if(this.curves.length>0){let d=p.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(p);let h=p.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Bn=class extends Xe{constructor(t){super(t),this.uuid=bi(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let s=t.holes[e];this.holes.push(new Xe().fromJSON(s))}return this}};function Tp(n,t,e=2){let i=t&&t.length,s=i?t[0]*e:n.length,o=ou(n,0,s,e,!0),a=[];if(!o||o.next===o.prev)return a;let u,c,p;if(i&&(o=Rp(n,t,o,e)),n.length>80*e){u=n[0],c=n[1];let h=u,d=c;for(let y=e;y<s;y+=e){let _=n[y],S=n[y+1];_<u&&(u=_),S<c&&(c=S),_>h&&(h=_),S>d&&(d=S)}p=Math.max(h-u,d-c),p=p!==0?32767/p:0}return fr(o,a,e,u,c,p,0),a}function ou(n,t,e,i,s){let o;if(s===Hp(n,t,e,i)>0)for(let a=t;a<e;a+=i)o=Oc(a/i|0,n[a],n[a+1],o);else for(let a=e-i;a>=t;a-=i)o=Oc(a/i|0,n[a],n[a+1],o);return o&&Si(o,o.next)&&(pr(o),o=o.next),o}function Un(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Si(e,e.next)||Jt(e.prev,e,e.next)===0)){if(pr(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function fr(n,t,e,i,s,o,a){if(!n)return;!a&&o&&Fp(n,i,s,o);let u=n;for(;n.prev!==n.next;){let c=n.prev,p=n.next;if(o?Pp(n,i,s,o):Ap(n)){t.push(c.i,n.i,p.i),pr(n),n=p.next,u=p.next;continue}if(n=p,n===u){a?a===1?(n=Cp(Un(n),t),fr(n,t,e,i,s,o,2)):a===2&&Ip(n,t,e,i,s,o):fr(Un(n),t,e,i,s,o,1);break}}}function Ap(n){let t=n.prev,e=n,i=n.next;if(Jt(t,e,i)>=0)return!1;let s=t.x,o=e.x,a=i.x,u=t.y,c=e.y,p=i.y,h=Math.min(s,o,a),d=Math.min(u,c,p),y=Math.max(s,o,a),_=Math.max(u,c,p),S=i.next;for(;S!==t;){if(S.x>=h&&S.x<=y&&S.y>=d&&S.y<=_&&nr(s,u,o,c,a,p,S.x,S.y)&&Jt(S.prev,S,S.next)>=0)return!1;S=S.next}return!0}function Pp(n,t,e,i){let s=n.prev,o=n,a=n.next;if(Jt(s,o,a)>=0)return!1;let u=s.x,c=o.x,p=a.x,h=s.y,d=o.y,y=a.y,_=Math.min(u,c,p),S=Math.min(h,d,y),w=Math.max(u,c,p),E=Math.max(h,d,y),C=Ta(_,S,t,e,i),A=Ta(w,E,t,e,i),x=n.prevZ,g=n.nextZ;for(;x&&x.z>=C&&g&&g.z<=A;){if(x.x>=_&&x.x<=w&&x.y>=S&&x.y<=E&&x!==s&&x!==a&&nr(u,h,c,d,p,y,x.x,x.y)&&Jt(x.prev,x,x.next)>=0||(x=x.prevZ,g.x>=_&&g.x<=w&&g.y>=S&&g.y<=E&&g!==s&&g!==a&&nr(u,h,c,d,p,y,g.x,g.y)&&Jt(g.prev,g,g.next)>=0))return!1;g=g.nextZ}for(;x&&x.z>=C;){if(x.x>=_&&x.x<=w&&x.y>=S&&x.y<=E&&x!==s&&x!==a&&nr(u,h,c,d,p,y,x.x,x.y)&&Jt(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;g&&g.z<=A;){if(g.x>=_&&g.x<=w&&g.y>=S&&g.y<=E&&g!==s&&g!==a&&nr(u,h,c,d,p,y,g.x,g.y)&&Jt(g.prev,g,g.next)>=0)return!1;g=g.nextZ}return!0}function Cp(n,t){let e=n;do{let i=e.prev,s=e.next.next;!Si(i,s)&&lu(i,e,e.next,s)&&dr(i,s)&&dr(s,i)&&(t.push(i.i,e.i,s.i),pr(e),pr(e.next),e=n=s),e=e.next}while(e!==n);return Un(e)}function Ip(n,t,e,i,s,o){let a=n;do{let u=a.next.next;for(;u!==a.prev;){if(a.i!==u.i&&kp(a,u)){let c=cu(a,u);a=Un(a,a.next),c=Un(c,c.next),fr(a,t,e,i,s,o,0),fr(c,t,e,i,s,o,0);return}u=u.next}a=a.next}while(a!==n)}function Rp(n,t,e,i){let s=[];for(let o=0,a=t.length;o<a;o++){let u=t[o]*i,c=o<a-1?t[o+1]*i:n.length,p=ou(n,u,c,i,!1);p===p.next&&(p.steiner=!0),s.push(Up(p))}s.sort(Lp);for(let o=0;o<s.length;o++)e=Np(s[o],e);return e}function Lp(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function Np(n,t){let e=Dp(n,t);if(!e)return t;let i=cu(e,n);return Un(i,i.next),Un(e,e.next)}function Dp(n,t){let e=t,i=n.x,s=n.y,o=-1/0,a;if(Si(n,e))return e;do{if(Si(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let d=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=i&&d>o&&(o=d,a=e.x<e.next.x?e:e.next,d===i))return a}e=e.next}while(e!==t);if(!a)return null;let u=a,c=a.x,p=a.y,h=1/0;e=a;do{if(i>=e.x&&e.x>=c&&i!==e.x&&au(s<p?i:o,s,c,p,s<p?o:i,s,e.x,e.y)){let d=Math.abs(s-e.y)/(i-e.x);dr(e,n)&&(d<h||d===h&&(e.x>a.x||e.x===a.x&&Op(a,e)))&&(a=e,h=d)}e=e.next}while(e!==u);return a}function Op(n,t){return Jt(n.prev,n,t.prev)<0&&Jt(t.next,n,n.next)<0}function Fp(n,t,e,i){let s=n;do s.z===0&&(s.z=Ta(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Bp(s)}function Bp(n){let t,e=1;do{let i=n,s;n=null;let o=null;for(t=0;i;){t++;let a=i,u=0;for(let p=0;p<e&&(u++,a=a.nextZ,!!a);p++);let c=e;for(;u>0||c>0&&a;)u!==0&&(c===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,u--):(s=a,a=a.nextZ,c--),o?o.nextZ=s:n=s,s.prevZ=o,o=s;i=a}o.nextZ=null,e*=2}while(t>1);return n}function Ta(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function Up(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function au(n,t,e,i,s,o,a,u){return(s-a)*(t-u)>=(n-a)*(o-u)&&(n-a)*(i-u)>=(e-a)*(t-u)&&(e-a)*(o-u)>=(s-a)*(i-u)}function nr(n,t,e,i,s,o,a,u){return!(n===a&&t===u)&&au(n,t,e,i,s,o,a,u)}function kp(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!zp(n,t)&&(dr(n,t)&&dr(t,n)&&Vp(n,t)&&(Jt(n.prev,n,t.prev)||Jt(n,t.prev,t))||Si(n,t)&&Jt(n.prev,n,n.next)>0&&Jt(t.prev,t,t.next)>0)}function Jt(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Si(n,t){return n.x===t.x&&n.y===t.y}function lu(n,t,e,i){let s=ns(Jt(n,t,e)),o=ns(Jt(n,t,i)),a=ns(Jt(e,i,n)),u=ns(Jt(e,i,t));return!!(s!==o&&a!==u||s===0&&es(n,e,t)||o===0&&es(n,i,t)||a===0&&es(e,n,i)||u===0&&es(e,t,i))}function es(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function ns(n){return n>0?1:n<0?-1:0}function zp(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&lu(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function dr(n,t){return Jt(n.prev,n,n.next)<0?Jt(n,t,n.next)>=0&&Jt(n,n.prev,t)>=0:Jt(n,t,n.prev)<0||Jt(n,n.next,t)<0}function Vp(n,t){let e=n,i=!1,s=(n.x+t.x)/2,o=(n.y+t.y)/2;do e.y>o!=e.next.y>o&&e.next.y!==e.y&&s<(e.next.x-e.x)*(o-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function cu(n,t){let e=Aa(n.i,n.x,n.y),i=Aa(t.i,t.x,t.y),s=n.next,o=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,o.next=i,i.prev=o,i}function Oc(n,t,e,i){let s=Aa(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function pr(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Aa(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Hp(n,t,e,i){let s=0;for(let o=t,a=e-i;o<e;o+=i)s+=(n[a]-n[o])*(n[o+1]+n[a+1]),a=o;return s}var Pa=class{static triangulate(t,e,i=2){return Tp(t,e,i)}},We=class n{static area(t){let e=t.length,i=0;for(let s=e-1,o=0;o<e;s=o++)i+=t[s].x*t[o].y-t[o].x*t[s].y;return i*.5}static isClockWise(t){return n.area(t)<0}static triangulateShape(t,e){let i=[],s=[],o=[];Fc(t),Bc(i,t);let a=t.length;e.forEach(Fc);for(let c=0;c<e.length;c++)s.push(a),a+=e[c].length,Bc(i,e[c]);let u=Pa.triangulate(i,s);for(let c=0;c<u.length;c+=3)o.push(u.slice(c,c+3));return o}};function Fc(n){let t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function Bc(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}function uu(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(Uc(s))s.isRenderTargetTexture?(Qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(Uc(s[0])){let o=[];for(let a=0,u=s.length;a<u;a++)o[a]=s[a].clone();t[e][i]=o}else t[e][i]=s.slice();else t[e][i]=s}}return t}function he(n){let t={};for(let e=0;e<n.length;e++){let i=uu(n[e]);for(let s in i)t[s]=i[s]}return t}function Uc(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function hi(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function aa(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var _n=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],o=e[i-1];n:{t:{let a;e:{i:if(!(t<s)){for(let u=i+2;;){if(s===void 0){if(t<o)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===u)break;if(o=s,s=e[++i],t<s)break t}a=e.length;break e}if(!(t>=o)){let u=e[1];t<u&&(i=2,o=u);for(let c=i-2;;){if(o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=o,o=e[--i-1],t>=o)break t}a=i,i=0;break e}break n}for(;i<a;){let u=i+a>>>1;t<e[u]?a=u:i=u+1}if(s=e[i],o=e[i-1],o===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,o,s)}return this.interpolate_(i,o,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,o=t*s;for(let a=0;a!==s;++a)e[a]=i[o+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},vs=class extends _n{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:_a,endingEnd:_a}}intervalChanged_(t,e,i){let s=this.parameterPositions,o=t-2,a=t+1,u=s[o],c=s[a];if(u===void 0)switch(this.getSettings_().endingStart){case va:o=t,u=2*e-i;break;case Sa:o=s.length-2,u=e+s[o]-s[o+1];break;default:o=t,u=i}if(c===void 0)switch(this.getSettings_().endingEnd){case va:a=t,c=2*i-e;break;case Sa:a=1,c=i+s[1]-s[0];break;default:a=t-1,c=e}let p=(i-e)*.5,h=this.valueSize;this._weightPrev=p/(e-u),this._weightNext=p/(c-i),this._offsetPrev=o*h,this._offsetNext=a*h}interpolate_(t,e,i,s){let o=this.resultBuffer,a=this.sampleValues,u=this.valueSize,c=t*u,p=c-u,h=this._offsetPrev,d=this._offsetNext,y=this._weightPrev,_=this._weightNext,S=(i-e)/(s-e),w=S*S,E=w*S,C=-y*E+2*y*w-y*S,A=(1+y)*E+(-1.5-2*y)*w+(-.5+y)*S+1,x=(-1-_)*E+(1.5+_)*w+.5*S,g=_*E-_*w;for(let b=0;b!==u;++b)o[b]=C*a[h+b]+A*a[p+b]+x*a[c+b]+g*a[d+b];return o}},Ss=class extends _n{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let o=this.resultBuffer,a=this.sampleValues,u=this.valueSize,c=t*u,p=c-u,h=(i-e)/(s-e),d=1-h;for(let y=0;y!==u;++y)o[y]=a[p+y]*d+a[c+y]*h;return o}},Ms=class extends _n{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},bs=class extends _n{interpolate_(t,e,i,s){let o=this.resultBuffer,a=this.sampleValues,u=this.valueSize,c=t*u,p=c-u,h=this.inTangents,d=this.outTangents;if(!h||!d){let S=(i-e)/(s-e),w=1-S;for(let E=0;E!==u;++E)o[E]=a[p+E]*w+a[c+E]*S;return o}let y=u*2,_=t-1;for(let S=0;S!==u;++S){let w=a[p+S],E=a[c+S],C=_*y+S*2,A=d[C],x=d[C+1],g=t*y+S*2,b=h[g],m=h[g+1],F=Xp(i,e,A,b,s);o[S]=hu(F,w,x,m,E)}return o}};function hu(n,t,e,i,s){let o=1-n;return o*o*o*t+3*o*o*n*e+3*o*n*n*i+n*n*n*s}function Gp(n,t,e,i,s){let o=1-n;return 3*o*o*(e-t)+6*o*n*(i-e)+3*n*n*(s-i)}function Xp(n,t,e,i,s){let o=(n-t)/(s-t);for(let a=0;a<8;a++){let u=hu(o,t,e,i,s)-n;if(Math.abs(u)<1e-10)break;let c=Gp(o,t,e,i,s);if(Math.abs(c)<1e-10)break;o=Math.max(0,Math.min(1,o-u/c))}return o}var Se=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=hi(e,this.TimeBufferType),this.values=hi(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:hi(t.times,Array),values:hi(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),aa(t.settings)&&(i.settings={inTangents:hi(t.settings.inTangents,Array),outTangents:hi(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ms(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ss(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new vs(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new bs(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case sr:e=this.InterpolantFactoryMethodDiscrete;break;case ls:e=this.InterpolantFactoryMethodLinear;break;case rs:e=this.InterpolantFactoryMethodSmooth;break;case xa:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Qt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return sr;case this.InterpolantFactoryMethodLinear:return ls;case this.InterpolantFactoryMethodSmooth:return rs;case this.InterpolantFactoryMethodBezier:return xa}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;aa(this.settings)&&(kc(this.settings.inTangents,t),kc(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,o=0,a=s-1;for(;o!==s&&i[o]<t;)++o;for(;a!==-1&&i[a]>e;)--a;if(++a,o!==0||a!==s){o>=a&&(a=Math.max(a,1),o=a-1);let u=this.getValueSize();this.times=i.slice(o,a),this.values=this.values.slice(o*u,a*u)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Zt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,o=i.length;o===0&&(Zt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let u=0;u!==o;u++){let c=i[u];if(typeof c=="number"&&isNaN(c)){Zt("KeyframeTrack: Time is not a valid number.",this,u,c),t=!1;break}if(a!==null&&a>c){Zt("KeyframeTrack: Out of order keys.",this,u,c,a),t=!1;break}a=c}if(s!==void 0&&Qd(s))for(let u=0,c=s.length;u!==c;++u){let p=s[u];if(isNaN(p)){Zt("KeyframeTrack: Value is not a valid number.",this,u,p),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===rs,o=t.length-1,a=1;for(let u=1;u<o;++u){let c=!1,p=t[u],h=t[u+1];if(p!==h&&(u!==1||p!==t[0]))if(s)c=!0;else{let d=u*i,y=d-i,_=d+i;for(let S=0;S!==i;++S){let w=e[d+S];if(w!==e[y+S]||w!==e[_+S]){c=!0;break}}}if(c){if(u!==a){t[a]=t[u];let d=u*i,y=a*i;for(let _=0;_!==i;++_)e[y+_]=e[d+_]}++a}}if(o>0){t[a]=t[o];for(let u=o*i,c=a*i,p=0;p!==i;++p)e[c+p]=e[u+p];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,aa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function kc(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}Se.prototype.ValueTypeName="";Se.prototype.TimeBufferType=Float32Array;Se.prototype.ValueBufferType=Float32Array;Se.prototype.DefaultInterpolation=ls;var vn=class extends Se{constructor(t,e,i){super(t,e,i)}};vn.prototype.ValueTypeName="bool";vn.prototype.ValueBufferType=Array;vn.prototype.DefaultInterpolation=sr;vn.prototype.InterpolantFactoryMethodLinear=void 0;vn.prototype.InterpolantFactoryMethodSmooth=void 0;var ws=class extends Se{constructor(t,e,i,s){super(t,e,i,s)}};ws.prototype.ValueTypeName="color";var Es=class extends Se{constructor(t,e,i,s){super(t,e,i,s)}};Es.prototype.ValueTypeName="number";var Ts=class extends _n{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let o=this.resultBuffer,a=this.sampleValues,u=this.valueSize,c=(i-e)/(s-e),p=t*u;for(let h=p+u;p!==h;p+=4)nn.slerpFlat(o,0,a,p-u,a,p,c);return o}},mr=class extends Se{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new Ts(this.times,this.values,this.getValueSize(),t)}};mr.prototype.ValueTypeName="quaternion";mr.prototype.InterpolantFactoryMethodSmooth=void 0;var Sn=class extends Se{constructor(t,e,i){super(t,e,i)}};Sn.prototype.ValueTypeName="string";Sn.prototype.ValueBufferType=Array;Sn.prototype.DefaultInterpolation=sr;Sn.prototype.InterpolantFactoryMethodLinear=void 0;Sn.prototype.InterpolantFactoryMethodSmooth=void 0;var As=class extends Se{constructor(t,e,i,s){super(t,e,i,s)}};As.prototype.ValueTypeName="vector";var Ps=class{constructor(t,e,i){let s=this,o=!1,a=0,u=0,c,p=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){u++,o===!1&&s.onStart!==void 0&&s.onStart(h,a,u),o=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,u),a===u&&(o=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return p.push(h,d),this},this.removeHandler=function(h){let d=p.indexOf(h);return d!==-1&&p.splice(d,2),this},this.getHandler=function(h){for(let d=0,y=p.length;d<y;d+=2){let _=p[d],S=p[d+1];if(_.global&&(_.lastIndex=0),_.test(h))return S}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},fu=new Ps,Cs=class{constructor(t){this.manager=t!==void 0?t:fu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,o){i.load(t,s,e,o)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Cs.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ga="\\[\\]\\.:\\/",Wp=new RegExp("["+Ga+"]","g"),Xa="[^"+Ga+"]",Yp="[^"+Ga.replace("\\.","")+"]",qp=/((?:WC+[\/:])*)/.source.replace("WC",Xa),Zp=/(WCOD+)?/.source.replace("WCOD",Yp),Jp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Xa),$p=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Xa),Kp=new RegExp("^"+qp+Zp+Jp+$p+"$"),jp=["material","materials","bones","map"],Ca=class{constructor(t,e,i){let s=i||Yt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,o=i.length;s!==o;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Yt=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Wp,"")}static parseTrackName(t){let e=Kp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let o=i.nodeName.substring(s+1);jp.indexOf(o)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=o)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(o){for(let a=0;a<o.length;a++){let u=o[a];if(u.name===e||u.uuid===e)return u;let c=i(u.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,o=i.length;s!==o;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,o=i.length;s!==o;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,o=i.length;s!==o;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,o=i.length;s!==o;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,o=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Qt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let p=e.objectIndex;switch(i){case"materials":if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Zt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Zt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===p){p=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Zt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Zt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Zt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(p!==void 0){if(t[p]===void 0){Zt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[p]}}let a=t[s];if(a===void 0){let p=e.nodeName;Zt("PropertyBinding: Trying to update property for track: "+p+"."+s+" but it wasn't found.",t);return}let u=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?u=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(u=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(o!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Zt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[o]!==void 0&&(o=t.morphTargetDictionary[o])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=o}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][u]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Yt.Composite=Ca;Yt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Yt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Yt.prototype.GetterByBindingType=[Yt.prototype._getValue_direct,Yt.prototype._getValue_array,Yt.prototype._getValue_arrayElement,Yt.prototype._getValue_toArray];Yt.prototype.SetterByBindingTypeAndVersioning=[[Yt.prototype._setValue_direct,Yt.prototype._setValue_direct_setNeedsUpdate,Yt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_array,Yt.prototype._setValue_array_setNeedsUpdate,Yt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_arrayElement,Yt.prototype._setValue_arrayElement_setNeedsUpdate,Yt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Yt.prototype._setValue_fromArray,Yt.prototype._setValue_fromArray_setNeedsUpdate,Yt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var kx=new Float32Array(1);var Ia=class n{static{n.prototype.isMatrix2=!0}constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let o=this.elements;return o[0]=t,o[2]=e,o[1]=i,o[3]=s,this}};var zc=new B,is=new B,fi=new B,di=new B,la=new B,Qp=new B,tm=new B,Lt=class{constructor(t=new B,e=new B){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){zc.subVectors(t,this.start),is.subVectors(this.end,this.start);let i=is.dot(is);if(i===0)return 0;let o=is.dot(zc)/i;return e&&(o=ut(o,0,1)),o}closestPointToPoint(t,e,i){let s=this.closestPointToPointParameter(t,e);return this.delta(i).multiplyScalar(s).add(this.start)}distanceSqToLine3(t,e=Qp,i=tm){let s=10000000000000001e-32,o,a,u=this.start,c=t.start,p=this.end,h=t.end;fi.subVectors(p,u),di.subVectors(h,c),la.subVectors(u,c);let d=fi.dot(fi),y=di.dot(di),_=di.dot(la);if(d<=s&&y<=s)return e.copy(u),i.copy(c),e.sub(i),e.dot(e);if(d<=s)o=0,a=_/y,a=ut(a,0,1);else{let S=fi.dot(la);if(y<=s)a=0,o=ut(-S/d,0,1);else{let w=fi.dot(di),E=d*y-w*w;E!==0?o=ut((w*_-S*y)/E,0,1):o=0,a=(w*o+_)/y,a<0?(a=0,o=ut(-S/d,0,1)):a>1&&(a=1,o=ut((w-S)/d,0,1))}}return e.copy(u).addScaledVector(fi,o),i.copy(c).addScaledVector(di,a),e.distanceToSquared(i)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");var lm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,cm=`#ifdef USE_ALPHAHASH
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
#endif`,um=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,hm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,fm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,dm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,pm=`#ifdef USE_AOMAP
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
#endif`,mm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,gm=`#ifdef USE_BATCHING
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
#endif`,ym=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,xm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,_m=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,vm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Sm=`#ifdef USE_IRIDESCENCE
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
#endif`,Mm=`#ifdef USE_BUMPMAP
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
#endif`,bm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,wm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Em=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Tm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Am=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Pm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Cm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Im=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Rm=`#define PI 3.141592653589793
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
} // validated`,Lm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Nm=`vec3 transformedNormal = objectNormal;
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
#endif`,Dm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Om=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Fm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Bm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Um="gl_FragColor = linearToOutputTexel( gl_FragColor );",km=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,zm=`#ifdef USE_ENVMAP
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
#endif`,Vm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Hm=`#ifdef USE_ENVMAP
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
#endif`,Gm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Xm=`#ifdef USE_ENVMAP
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
#endif`,Wm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ym=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,qm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Zm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Jm=`#ifdef USE_GRADIENTMAP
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
}`,$m=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Km=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,jm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Qm=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,tg=`#ifdef USE_ENVMAP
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
#endif`,eg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ng=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ig=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,rg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,sg=`PhysicalMaterial material;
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
#endif`,og=`uniform sampler2D dfgLUT;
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
}`,ag=`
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
#endif`,lg=`#if defined( RE_IndirectDiffuse )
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
#endif`,cg=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ug=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,hg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,fg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,dg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,mg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,yg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,xg=`#if defined( USE_POINTS_UV )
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
#endif`,_g=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Sg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Mg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,bg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wg=`#ifdef USE_MORPHTARGETS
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
#endif`,Eg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ag=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Pg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ig=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Rg=`#ifdef USE_NORMALMAP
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
#endif`,Lg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ng=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Og=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Fg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Bg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Ug=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,kg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,zg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Vg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Hg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Xg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Wg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Yg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,qg=`float getShadowMask() {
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
}`,Zg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Jg=`#ifdef USE_SKINNING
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
#endif`,$g=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Kg=`#ifdef USE_SKINNING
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
#endif`,jg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Qg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,t0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,e0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,n0=`#ifdef USE_TRANSMISSION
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
#endif`,i0=`#ifdef USE_TRANSMISSION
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
#endif`,r0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,s0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,o0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,a0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,l0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,c0=`uniform sampler2D t2D;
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
}`,u0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,h0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,f0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,d0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,p0=`#include <common>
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
}`,m0=`#if DEPTH_PACKING == 3200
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
}`,g0=`#define DISTANCE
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
}`,y0=`#define DISTANCE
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
}`,x0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,_0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,v0=`uniform float scale;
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
}`,S0=`uniform vec3 diffuse;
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
}`,M0=`#include <common>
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
}`,b0=`uniform vec3 diffuse;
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
}`,w0=`#define LAMBERT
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
}`,E0=`#define LAMBERT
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
}`,T0=`#define MATCAP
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
}`,A0=`#define MATCAP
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
}`,P0=`#define NORMAL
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
}`,C0=`#define NORMAL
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
}`,I0=`#define PHONG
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
}`,R0=`#define PHONG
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
}`,L0=`#define STANDARD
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
}`,N0=`#define STANDARD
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
}`,D0=`#define TOON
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
}`,O0=`#define TOON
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
}`,F0=`uniform float size;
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
}`,B0=`uniform vec3 diffuse;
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
}`,U0=`#include <common>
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
}`,k0=`uniform vec3 color;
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
}`,z0=`uniform float rotation;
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
}`,V0=`uniform vec3 diffuse;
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
}`,gt={alphahash_fragment:lm,alphahash_pars_fragment:cm,alphamap_fragment:um,alphamap_pars_fragment:hm,alphatest_fragment:fm,alphatest_pars_fragment:dm,aomap_fragment:pm,aomap_pars_fragment:mm,batching_pars_vertex:gm,batching_vertex:ym,begin_vertex:xm,beginnormal_vertex:_m,bsdfs:vm,iridescence_fragment:Sm,bumpmap_pars_fragment:Mm,clipping_planes_fragment:bm,clipping_planes_pars_fragment:wm,clipping_planes_pars_vertex:Em,clipping_planes_vertex:Tm,color_fragment:Am,color_pars_fragment:Pm,color_pars_vertex:Cm,color_vertex:Im,common:Rm,cube_uv_reflection_fragment:Lm,defaultnormal_vertex:Nm,displacementmap_pars_vertex:Dm,displacementmap_vertex:Om,emissivemap_fragment:Fm,emissivemap_pars_fragment:Bm,colorspace_fragment:Um,colorspace_pars_fragment:km,envmap_fragment:zm,envmap_common_pars_fragment:Vm,envmap_pars_fragment:Hm,envmap_pars_vertex:Gm,envmap_physical_pars_fragment:tg,envmap_vertex:Xm,fog_vertex:Wm,fog_pars_vertex:Ym,fog_fragment:qm,fog_pars_fragment:Zm,gradientmap_pars_fragment:Jm,lightmap_pars_fragment:$m,lights_lambert_fragment:Km,lights_lambert_pars_fragment:jm,lights_pars_begin:Qm,lights_toon_fragment:eg,lights_toon_pars_fragment:ng,lights_phong_fragment:ig,lights_phong_pars_fragment:rg,lights_physical_fragment:sg,lights_physical_pars_fragment:og,lights_fragment_begin:ag,lights_fragment_maps:lg,lights_fragment_end:cg,lightprobes_pars_fragment:ug,logdepthbuf_fragment:hg,logdepthbuf_pars_fragment:fg,logdepthbuf_pars_vertex:dg,logdepthbuf_vertex:pg,map_fragment:mg,map_pars_fragment:gg,map_particle_fragment:yg,map_particle_pars_fragment:xg,metalnessmap_fragment:_g,metalnessmap_pars_fragment:vg,morphinstance_vertex:Sg,morphcolor_vertex:Mg,morphnormal_vertex:bg,morphtarget_pars_vertex:wg,morphtarget_vertex:Eg,normal_fragment_begin:Tg,normal_fragment_maps:Ag,normal_pars_fragment:Pg,normal_pars_vertex:Cg,normal_vertex:Ig,normalmap_pars_fragment:Rg,clearcoat_normal_fragment_begin:Lg,clearcoat_normal_fragment_maps:Ng,clearcoat_pars_fragment:Dg,iridescence_pars_fragment:Og,opaque_fragment:Fg,packing:Bg,premultiplied_alpha_fragment:Ug,project_vertex:kg,dithering_fragment:zg,dithering_pars_fragment:Vg,roughnessmap_fragment:Hg,roughnessmap_pars_fragment:Gg,shadowmap_pars_fragment:Xg,shadowmap_pars_vertex:Wg,shadowmap_vertex:Yg,shadowmask_pars_fragment:qg,skinbase_vertex:Zg,skinning_pars_vertex:Jg,skinning_vertex:$g,skinnormal_vertex:Kg,specularmap_fragment:jg,specularmap_pars_fragment:Qg,tonemapping_fragment:t0,tonemapping_pars_fragment:e0,transmission_fragment:n0,transmission_pars_fragment:i0,uv_pars_fragment:r0,uv_pars_vertex:s0,uv_vertex:o0,worldpos_vertex:a0,background_vert:l0,background_frag:c0,backgroundCube_vert:u0,backgroundCube_frag:h0,cube_vert:f0,cube_frag:d0,depth_vert:p0,depth_frag:m0,distance_vert:g0,distance_frag:y0,equirect_vert:x0,equirect_frag:_0,linedashed_vert:v0,linedashed_frag:S0,meshbasic_vert:M0,meshbasic_frag:b0,meshlambert_vert:w0,meshlambert_frag:E0,meshmatcap_vert:T0,meshmatcap_frag:A0,meshnormal_vert:P0,meshnormal_frag:C0,meshphong_vert:I0,meshphong_frag:R0,meshphysical_vert:L0,meshphysical_frag:N0,meshtoon_vert:D0,meshtoon_frag:O0,points_vert:F0,points_frag:B0,shadow_vert:U0,shadow_frag:k0,sprite_vert:z0,sprite_frag:V0},$={common:{diffuse:{value:new te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new at},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new at}},envmap:{envMap:{value:null},envMapRotation:{value:new at},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new at}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new at}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new at},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new at},normalScale:{value:new K(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new at},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new at}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new at}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new at}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new te(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new B},probesMax:{value:new B},probesResolution:{value:new B}},points:{diffuse:{value:new te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0},uvTransform:{value:new at}},sprite:{diffuse:{value:new te(16777215)},opacity:{value:1},center:{value:new K(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new at},alphaMap:{value:null},alphaMapTransform:{value:new at},alphaTest:{value:0}}},du={basic:{uniforms:he([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.fog]),vertexShader:gt.meshbasic_vert,fragmentShader:gt.meshbasic_frag},lambert:{uniforms:he([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new te(0)},envMapIntensity:{value:1}}]),vertexShader:gt.meshlambert_vert,fragmentShader:gt.meshlambert_frag},phong:{uniforms:he([$.common,$.specularmap,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.fog,$.lights,{emissive:{value:new te(0)},specular:{value:new te(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:gt.meshphong_vert,fragmentShader:gt.meshphong_frag},standard:{uniforms:he([$.common,$.envmap,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.roughnessmap,$.metalnessmap,$.fog,$.lights,{emissive:{value:new te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:gt.meshphysical_vert,fragmentShader:gt.meshphysical_frag},toon:{uniforms:he([$.common,$.aomap,$.lightmap,$.emissivemap,$.bumpmap,$.normalmap,$.displacementmap,$.gradientmap,$.fog,$.lights,{emissive:{value:new te(0)}}]),vertexShader:gt.meshtoon_vert,fragmentShader:gt.meshtoon_frag},matcap:{uniforms:he([$.common,$.bumpmap,$.normalmap,$.displacementmap,$.fog,{matcap:{value:null}}]),vertexShader:gt.meshmatcap_vert,fragmentShader:gt.meshmatcap_frag},points:{uniforms:he([$.points,$.fog]),vertexShader:gt.points_vert,fragmentShader:gt.points_frag},dashed:{uniforms:he([$.common,$.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:gt.linedashed_vert,fragmentShader:gt.linedashed_frag},depth:{uniforms:he([$.common,$.displacementmap]),vertexShader:gt.depth_vert,fragmentShader:gt.depth_frag},normal:{uniforms:he([$.common,$.bumpmap,$.normalmap,$.displacementmap,{opacity:{value:1}}]),vertexShader:gt.meshnormal_vert,fragmentShader:gt.meshnormal_frag},sprite:{uniforms:he([$.sprite,$.fog]),vertexShader:gt.sprite_vert,fragmentShader:gt.sprite_frag},background:{uniforms:{uvTransform:{value:new at},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:gt.background_vert,fragmentShader:gt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new at}},vertexShader:gt.backgroundCube_vert,fragmentShader:gt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:gt.cube_vert,fragmentShader:gt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:gt.equirect_vert,fragmentShader:gt.equirect_frag},distance:{uniforms:he([$.common,$.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:gt.distance_vert,fragmentShader:gt.distance_frag},shadow:{uniforms:he([$.lights,$.fog,{color:{value:new te(0)},opacity:{value:1}}]),vertexShader:gt.shadow_vert,fragmentShader:gt.shadow_frag}};du.physical={uniforms:he([du.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new at},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new at},clearcoatNormalScale:{value:new K(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new at},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new at},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new at},sheen:{value:0},sheenColor:{value:new te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new at},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new at},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new at},transmissionSamplerSize:{value:new K},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new at},attenuationDistance:{value:0},attenuationColor:{value:new te(0)},specularColor:{value:new te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new at},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new at},anisotropyVector:{value:new K},anisotropyMap:{value:null},anisotropyMapTransform:{value:new at}}]),vertexShader:gt.meshphysical_vert,fragmentShader:gt.meshphysical_frag};var H0=new at;H0.set(-1,0,0,0,1,0,0,0,1);var C1={[La]:"LINEAR_TONE_MAPPING",[Na]:"REINHARD_TONE_MAPPING",[Da]:"CINEON_TONE_MAPPING",[Oa]:"ACES_FILMIC_TONE_MAPPING",[Ba]:"AGX_TONE_MAPPING",[Ua]:"NEUTRAL_TONE_MAPPING",[Fa]:"CUSTOM_TONE_MAPPING"};var I1=new Float32Array(16),R1=new Float32Array(9),L1=new Float32Array(4);var N1={[La]:"Linear",[Na]:"Reinhard",[Da]:"Cineon",[Oa]:"ACESFilmic",[Ba]:"AgX",[Ua]:"Neutral",[Fa]:"Custom"};var D1={[Vc]:"SHADOWMAP_TYPE_PCF",[Hc]:"SHADOWMAP_TYPE_VSM"};var O1={[Jc]:"ENVMAP_TYPE_CUBE",[za]:"ENVMAP_TYPE_CUBE",[$c]:"ENVMAP_TYPE_CUBE_UV"};var F1={[za]:"ENVMAP_MODE_REFRACTION"};var B1={[Ra]:"ENVMAP_BLENDING_MULTIPLY",[qc]:"ENVMAP_BLENDING_MIX",[Zc]:"ENVMAP_BLENDING_ADD"};var G0=new at;G0.set(-1,0,0,0,1,0,0,0,1);var U1=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);var Ya=(n,t)=>Array.isArray(n)&&n.length===3&&n.every(e=>typeof e=="number"&&Number.isFinite(e)&&Math.abs(e)<=t);function pu(n){if(n?.type!=="linkedCopy"||typeof n.id!="string"||!n.id||n.id.length>100||typeof n.target!="string"||!n.target||n.target.length>160||n.id===n.target)throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5143\u90E8\u54C1\u3068\u8B58\u5225\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059\u3002");let t=n.translation??[0,0,0],e=n.rotation??[0,0,0],i=n.pivot??[0,0,0];if(!Ya(t,1e4)||!Ya(e,36e4)||!Ya(i,1e6))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u914D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return{type:"linkedCopy",id:n.id,target:n.target,translation:[...t],rotation:[...e],pivot:[...i]}}function mu(n){let{translation:t,rotation:e,pivot:i}=pu(n),s=new ft().makeTranslation(-i[0],-i[1],-i[2]);for(let o=0;o<3;o++)s.premultiply(new ft().makeRotationAxis(new B().setComponent(o,1),e[o]*Math.PI/180));return s.premultiply(new ft().makeTranslation(i[0]+t[0],i[1]+t[1],i[2]+t[2]))}function qa(n){let t=new Set,e=new Map;for(let i of n){if(["sketch","plane","referenceImage"].includes(i.kind))continue;let s=i.cadResult||(i.kind==="cadop"?i:null);if(i.spec?.type==="linkedCopy"){let a=pu(i.spec);if(i.kind!=="cadop"||i.cadResult)throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5DE5\u7A0B\u7A2E\u5225\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(!t.has(a.target))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5143\u90E8\u54C1\u304C\u524D\u306E\u5DE5\u7A0B\u306B\u3042\u308A\u307E\u305B\u3093\u3002");if(t.has(a.id)||i.outputs?.length!==1||i.outputs[0].id!==a.id||i.remove?.length)throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u51FA\u529B\u304C\u4E0D\u6B63\u3067\u3059\u3002");t.add(a.id),e.set(a.id,{...a,featureId:i.id});continue}let o=s?.outputs?.map(a=>a.id)||[i.operation==="new"?i.id:i.target];for(let a of o)if(e.has(a))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306F\u76F4\u63A5\u52A0\u5DE5\u3067\u304D\u307E\u305B\u3093\u3002\u300C\u9023\u52D5\u30B3\u30D4\u30FC\u300D\u3067\u914D\u7F6E\u3092\u5909\u3048\u308B\u304B\u3001\u9023\u52D5\u3092\u89E3\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002");for(let a of s?.remove||[])t.delete(a),e.delete(a);for(let a of o)a&&t.add(a)}for(let i of e.values())if(!t.has(i.target))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5143\u90E8\u54C1\u3092\u524A\u9664\u3067\u304D\u307E\u305B\u3093\u3002\u5148\u306B\u30B3\u30D4\u30FC\u306E\u9023\u52D5\u3092\u89E3\u9664\u3059\u308B\u304B\u3001\u30B3\u30D4\u30FC\u3082\u524A\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return e}function gu(n,t,e){let i=new Set,s=new Set,o=a=>{if(s.has(a))return;if(i.has(a))throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u304C\u5FAA\u74B0\u3057\u3066\u3044\u307E\u3059\u3002");let u=n.get(a);if(!u)return;i.add(a),o(u.target);let c=t(u.target);if(!c)throw Error("\u9023\u52D5\u30B3\u30D4\u30FC\u306E\u5143\u90E8\u54C1\u304C\u3042\u308A\u307E\u305B\u3093\u3002");e(a,c,u),i.delete(a),s.add(a)};for(let a of n.keys())o(a)}function rn(n){return(n.countersinkDiameter-n.diameter)/(2*Math.tan(n.countersinkAngle*Math.PI/360))}function Rs(n){if(n.countersink===void 0||n.countersink===!1)return;if(n.countersink!==!0||!n.hole||n.operation!=="cut"||n.profile!=="circle"||n.mode!=="solid"||n.region)throw Error("\u76BF\u306D\u3058\u7A74\u306F\u5186\u5F62\u306E\u7A74\u3042\u3051\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");if(n.counterbore)throw Error("\u76BF\u306D\u3058\u7A74\u3068\u5EA7\u3050\u308A\u306F\u3069\u3061\u3089\u304B\u4E00\u65B9\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");if(n.taperAngle||n.symmetric)throw Error("\u76BF\u306D\u3058\u7A74\u306F\u7247\u5074\u3001\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA60\xB0\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(n.diameter)||n.diameter<.1||n.diameter>1e4)throw Error("\u7A74\u5F84\u306F0.1\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(n.countersinkDiameter)||n.countersinkDiameter<=n.diameter||n.countersinkDiameter>1e4)throw Error("\u76BF\u5F84\u306F\u7A74\u5F84\u3088\u308A\u5927\u304D\u304F\u300110000 mm\u4EE5\u4E0B\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(n.countersinkAngle)||n.countersinkAngle<1||n.countersinkAngle>179)throw Error("\u76BF\u89D2\u5EA6\u306F1\u301C179\xB0\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");let t=rn(n);if(t<.001||n.countersinkDiameter-n.diameter<=1e-6)throw Error("\u76BF\u304C\u6D45\u3059\u304E\u307E\u3059\u3002\u76BF\u5F84\u3092\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(n.depth)||t>=Math.abs(n.depth)-1e-6)throw Error("\u76BF\u306E\u6DF1\u3055\uFF08"+Number(t.toFixed(3))+" mm\uFF09\u3088\u308A\u6DF1\u3044\u7A74\u3092\u6307\u5B9A\u3059\u308B\u304B\u3001\u76BF\u5F84\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044")}function yu(n,t=0){let e=rn(n),i=n.diameter/2,s=n.countersinkDiameter/2;return[[s+t*(s-i)/e,-t],[i,e],[i,Math.abs(n.depth)]]}var X0=Bo(Ns(),1);var Za=new WeakMap;function xu(n,t){return t instanceof Float64Array?(Za.set(n,new Pt(t,3)),n):wi(n,t)}function sn(n){return n?Za.get(n)||n.attributes.position:void 0}function wi(n,t){let e;if(Array.isArray(t)&&t.length>=512){e=new Float64Array(t.length);for(let i=0;i<t.length;i++)e[i]=t[i]}else e=new Float64Array(t);return Za.set(n,new Pt(e,3)),n}function _u(n){let t=n.clone(),e=sn(n);return t.setAttribute("position",e.clone()),t}function bt(n){return n.frame?Object.fromEntries(["u","v","n"].map(t=>[t,new B(...n.frame[t])])):n.plane==="XZ"?{u:new B(1,0,0),v:new B(0,0,-1),n:new B(0,1,0)}:n.plane==="YZ"?{u:new B(0,0,-1),v:new B(0,1,0),n:new B(1,0,0)}:{u:new B(1,0,0),v:new B(0,1,0),n:new B(0,0,1)}}function Mn(n){if(!n||["u","v","n"].some(s=>!Array.isArray(n[s])||n[s].length!==3||n[s].some(o=>!Number.isFinite(o))))throw Error("\u4F5C\u56F3\u5E73\u9762\u304C\u4E0D\u6B63\u3067\u3059");let{u:t,v:e,n:i}=bt({frame:n});if([t,e,i].some(s=>Math.abs(s.length()-1)>1e-5)||t.clone().cross(e).distanceTo(i)>1e-5)throw Error("\u4F5C\u56F3\u5E73\u9762\u306E\u8EF8\u304C\u4E0D\u6B63\u3067\u3059")}function kn(n){let t=bt(n);return new ft().makeBasis(t.u,t.v,t.n)}function zn(n,t){let e=bt(n);return e.u.multiplyScalar(t[0]).addScaledVector(e.v,t[1]).addScaledVector(e.n,n.offset)}var Ja={Z:[0,0,1],"-Z":[0,0,-1],X:[1,0,0],"-X":[-1,0,0],Y:[0,1,0],"-Y":[0,-1,0]},Ei=n=>!!(n.holeSlot||n.holePrint||n.holeChamfer||n.holeNut);function vu(n){if(!(!Ei(n)&&!n.holeInsert&&!n.holeAllowance&&n.holeFloor===void 0)){if(n.holeFloor!==void 0&&(!Number.isFinite(n.holeFloor)||n.holeFloor<.1||n.holeFloor>1e4||n.throughAll||n.holeInsert))throw Error("\u5E95\u539A\u306F\u6B62\u307E\u308A\u7A74\u30670.1 mm\u4EE5\u4E0A\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!n.hole||n.operation!=="cut"||n.profile!=="circle"||n.mode!=="solid"||n.kind!=="extrusion"||n.region)throw Error("\u7A74\u3042\u3051\u7528\u306E\u52A0\u5DE5\u5F62\u72B6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044");if(n.taperAngle||n.symmetric)throw Error("\u7A74\u3042\u3051\u306F\u7247\u5074\u30FB\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA60\xB0\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(n.diameter)||n.diameter<.1||n.diameter>1e4||!Number.isFinite(n.depth)||Math.abs(n.depth)<.1)throw Error("\u7A74\u5F84\u3068\u6DF1\u3055\u30920.1 mm\u4EE5\u4E0A\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(n.holeAllowance){let{shaft:t,seat:e}=n.holeAllowance;if(![t,e].every(i=>Number.isFinite(i)&&Math.abs(i)<=5))throw Error("\u5370\u5237\u88DC\u6B63\u306F\u76F4\u5F84\u3067\xB15 mm\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044")}if(n.holeInsert){let{outer:t,length:e,fit:i,extra:s}=n.holeInsert;if(n.holeSlot||n.holePrint||n.counterbore||n.countersink||n.throughAll)throw Error("\u30A4\u30F3\u30B5\u30FC\u30C8\u306F\u5358\u72EC\u306E\u6B62\u307E\u308A\u7A74\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(![t,e,i,s].every(Number.isFinite)||t<.1||t>1e4||e<.1||e>1e4||s<0||s>1e4||Math.abs(i)>t||t-i<.1)throw Error("\u30A4\u30F3\u30B5\u30FC\u30C8\u306E\u5916\u5F84\u30FB\u9577\u3055\u30FB\u4E0B\u7A74\u5F84\u30FB\u5E95\u306E\u4F59\u88D5\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044")}if(Ei(n)){if(n.countersink&&(n.holeSlot||n.holePrint))throw Error("\u9577\u7A74\u30FB\u30B5\u30DD\u30FC\u30C8\u8EFD\u6E1B\u306B\u306F\u4E38\u7A74\u304B\u5E73\u5E95\u306E\u5EA7\u3050\u308A\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");if(n.holeNut){let{across:t,depth:e,angle:i}=n.holeNut;if(n.holeSlot||n.holePrint||n.counterbore||n.countersink||n.holeChamfer||n.holeInsert||![t,e,i].every(Number.isFinite)||t<=n.diameter+.01||t>1e4||e<.1||e>=Math.abs(n.depth)-.01||Math.abs(i)>360)throw Error("\u516D\u89D2\u30CA\u30C3\u30C8\u306E\u4E8C\u9762\u5E45\u3068\u6DF1\u3055\u30FB\u5411\u304D\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044")}if(n.holeChamfer){let{entry:t,exit:e,at:i}=n.holeChamfer;if(![t,e].every(o=>Number.isFinite(o)&&o>=0&&o<=1e3&&(!o||o>=.01))||!t&&!e)throw Error("\u9762\u53D6\u308A\u5E45\u30920.01 mm\u4EE5\u4E0A\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(n.holePrint?.type==="tear")throw Error("\u6D99\u6EF4\u5F62\u3067\u306F\u9762\u53D6\u308A\u3092\u30AA\u30D5\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(n.countersink&&t)throw Error("\u76BF\u306D\u3058\u7A74\u306E\u5165\u53E3\u306F\u3059\u3067\u306B\u659C\u3081\u3067\u3059\u3002\u51FA\u53E3\u3060\u3051\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");if(e&&(!n.throughAll||!Number.isFinite(i)||i<=0||i>Math.abs(n.depth)+.001))throw Error("\u51FA\u53E3\u306E\u9762\u53D6\u308A\u306F\u5E73\u3089\u306A\u88CF\u9762\u304C\u3042\u308B\u8CAB\u901A\u7A74\u306B\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");let s=n.counterbore?n.counterboreDepth+(n.holePrint?.type==="bridge"?2*n.holePrint.layer:0):n.countersink?rn(n):t;if(n.counterbore&&t>=n.counterboreDepth-.001||s+e>=(e?i:Math.abs(n.depth))-.001)throw Error("\u9762\u53D6\u308A\u5E45\u3092\u5C0F\u3055\u304F\u3057\u3066\u76F4\u7DDA\u90E8\u5206\u3092\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044")}if(n.holeSlot){let{travel:t,angle:e}=n.holeSlot;if(!Number.isFinite(t)||t<.1||t+n.diameter>1e4||!Number.isFinite(e)||Math.abs(e)>360)throw Error("\u9577\u7A74\u306E\u4E2D\u5FC3\u9593\u8DDD\u96E2\u306F0.1 mm\u4EE5\u4E0A\u3001\u89D2\u5EA6\u306F\xB1360\xB0\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(n.holePrint)throw Error("\u9577\u7A74\u3068\u30B5\u30DD\u30FC\u30C8\u8EFD\u6E1B\u306F\u5225\u3005\u306B\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044")}if(n.holePrint){let{type:t,up:e,layer:i}=n.holePrint;if(!Object.hasOwn(Ja,e))throw Error("\u5370\u5237\u6642\u306E\u4E0A\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");let s=bt(n).n.dot(new B(...Ja[e]));if(t==="tear"){if(Math.abs(s)>1e-4)throw Error("\u6D99\u6EF4\u5F62\u306F\u6A2A\u7A74\u5C02\u7528\u3067\u3059\u3002\u7A74\u306E\u8EF8\u3068\u76F4\u89D2\u306B\u306A\u308B\u5370\u5237\u6642\u306E\u4E0A\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044")}else if(t==="bridge"){if(s*Math.sign(n.depth)<.999999)throw Error("\u5EA7\u3050\u308A\u306E\u5165\u53E3\u3092\u4E0B\u306B\u3057\u3066\u5370\u5237\u3057\u307E\u3059\u3002\u7A74\u306E\u5965\u304C\u4E0A\u306B\u306A\u308B\u65B9\u5411\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044");if(!n.counterbore)throw Error("\u6A4B\u6E21\u3057\u306B\u306F\u300C\u30AD\u30E3\u30C3\u30D7\u30DC\u30EB\u30C8\u7A74\u300D\u304B\u300C\u5EA7\u3050\u308A\u3092\u4ED8\u3051\u308B\u300D\u304C\u5FC5\u8981\u3067\u3059");if(!Number.isFinite(i)||i<.05||i>1)throw Error("\u7A4D\u5C64\u9AD8\u3055\u306F0.05\u301C1 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(n.counterboreDepth+2*i>=Math.abs(n.depth)-.001)throw Error("\u5EA7\u3050\u308A\u306E\u5965\u306B\u6A4B\u6E21\u3057\u7528\u306E2\u5C64\u3092\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044");if(n.counterboreDiameter<=n.diameter*Math.SQRT2+.01)throw Error("\u6A4B\u6E21\u3057\u306B\u306F\u5EA7\u3050\u308A\u5F84\u3092\u7A74\u5F84\u306E\u7D041.42\u500D\u4EE5\u4E0A\u306B\u5E83\u3052\u3066\u304F\u3060\u3055\u3044")}else throw Error("\u30B5\u30DD\u30FC\u30C8\u8EFD\u6E1B\u306E\u5F62\u72B6\u3092\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044")}}}}function W0(n){let t=n.diameter/2,e=n.counterboreDiameter/2,i=n.counterboreDepth,s=Math.abs(n.depth),o=[],a=(y,_,S,w,E={})=>o.push({shape:y,r:_,start:S,end:w,...E}),u=(y,_,S,w)=>{let E=w===void 0?{}:{endR:w};n.holeSlot?a("slot",y,_,S,{half:n.holeSlot.travel/2,...E}):n.holePrint?.type==="tear"?a("tear",y,_,S):a("circle",y,_,S,E)},{entry:c=0,exit:p=0,at:h}=n.holeChamfer||{},d=c;if(n.holeNut&&(d=n.holeNut.depth,a("hex",n.holeNut.across/2,0,d)),c){let y=n.counterbore?e:t;u(y+c,0,c,y)}if(n.countersink&&(d=rn(n),u(n.countersinkDiameter/2,0,d,t)),n.counterbore&&(u(e,c,i),d=i),n.holePrint?.type==="bridge"){let y=n.holePrint.layer,_=Math.min(.03,(e/Math.SQRT2-t)/4);a("window",e-_,i,i+y,{w:t+2*_}),a("square",t+_,i+y,i+2*y),d=i+2*y}if(p){u(t,d,h-p);let y=Math.min(.01,Math.max(0,s-h));u(t,h-p,h+y,t+p+y)}else u(t,d,s);return o}function Y0(n){if(n.holeNut)return n.holeNut.angle*Math.PI/180;if(n.holeSlot)return n.holeSlot.angle*Math.PI/180;if(n.holePrint?.type!=="tear")return 0;let t=new B(...Ja[n.holePrint.up]),{u:e,v:i}=bt(n);return Math.atan2(-t.dot(e),t.dot(i))}function q0(n,t){let{r:e,half:i,w:s,shape:o}=n,a=Math.abs(Math.cos(t)),u=Math.sin(t),c=Math.abs(u);switch(o){case"slot":return e*a<=i*c?e/c:i*a+Math.sqrt(Math.max(0,e*e-i*i*c*c));case"tear":return u>a?Math.SQRT2*e/(a+u):e;case"window":return Math.min(e,s/c);case"square":return e/Math.max(a,c);case"hex":return e/Math.max(c,(Math.sqrt(3)*a+c)/2);default:return e}}function Z0(n){let t=Math.PI*2,e=Array.from({length:96},(i,s)=>t*s/96);for(let{shape:i,r:s,half:o,w:a}of n){if(i==="slot")for(let u=-24;u<=24;u++){let c=u*Math.PI/48,p=Math.atan2(s*Math.sin(c),o+s*Math.cos(c));e.push((p+t)%t,Math.PI-p)}if(i==="window"){let u=Math.asin(a/s);e.push(u,Math.PI-u,Math.PI+u,t-u)}}return e.sort((i,s)=>i-s).filter((i,s,o)=>(!s||i-o[s-1]>1e-9)&&i<t-1e-9)}function Su(n){let t=W0(n),e=Z0(t),i=Math.sign(n.depth),s=[],o=[];for(let h of t)for(let[d,y]of[[h.start,h.r],[h.end,h.endR??h.r]]){let _={...h,r:y},S=e.map(E=>{let C=q0(_,E);return[C*Math.cos(E),C*Math.sin(E),i*d]}),w=o.at(-1);(!w||!S.every((E,C)=>E.every((A,x)=>Math.abs(A-w[C][x])<1e-9)))&&o.push(S)}i<0&&o.reverse();let a=o[0],u=o.at(-1),c=(h,d)=>Math.abs(h[0]-d[0])<1e-9&&Math.abs(h[1]-d[1])<1e-9&&h[2]===d[2];for(let h=0;h<e.length;h++){let d=(h+1)%e.length;s.push(0,0,a[h][2],...a[d],...a[h],0,0,u[h][2],...u[h],...u[d]);for(let y=1;y<o.length;y++){let _=o[y-1],S=o[y];c(_[d],S[d])||s.push(..._[h],..._[d],...S[d]),c(_[h],S[h])||s.push(..._[h],...S[d],...S[h])}}let p=new ce;return p.setAttribute("position",new Pt(new Float64Array(s),3)),p.computeVertexNormals(),p.rotateZ(Y0(n)).applyMatrix4(kn(n)).translate(n.x,n.y,n.z)}function Ds(n){if(n.capBolt&&(n.capBolt!==!0||!n.counterbore||n.symmetric||n.region))throw Error("\u30AD\u30E3\u30C3\u30D7\u30DC\u30EB\u30C8\u7A74\u306F\u5186\u5F62\u306E\u7A74\u306B\u7247\u5074\u304B\u3089\u5EA7\u3050\u308A\u3092\u4ED8\u3051\u3066\u304F\u3060\u3055\u3044");if(!(n.counterbore===void 0||n.counterbore===!1)){if(n.counterbore!==!0||!n.hole||n.operation!=="cut"||n.profile!=="circle"||n.mode!=="solid")throw Error("\u5EA7\u3050\u308A\u306F\u5186\u5F62\u306E\u7A74\u3042\u3051\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");if(n.taperAngle)throw Error("\u5EA7\u3050\u308A\u7A74\u306F\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA6\u30920\xB0\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(n.diameter)||n.diameter<.1||n.diameter>1e4)throw Error("\u7A74\u5F84\u306F0.1\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(n.counterboreDiameter)||n.counterboreDiameter<=n.diameter||n.counterboreDiameter>1e4)throw Error("\u5EA7\u3050\u308A\u5F84\u306F\u7A74\u306E\u76F4\u5F84\u3088\u308A\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(n.depth)||!Number.isFinite(n.counterboreDepth)||n.counterboreDepth<.1||n.counterboreDepth>=Math.abs(n.depth)-1e-6)throw Error("\u5EA7\u3050\u308A\u6DF1\u3055\u306F0.1 mm\u4EE5\u4E0A\u3001\u7A74\u306E\u6DF1\u3055\u672A\u6E80\u306B\u3057\u3066\u304F\u3060\u3055\u3044")}}function J0(n,t){let e=n.points,i=t==="start"?0:e.length-1,s=e[i],o=e[t==="start"?1:i-1],a=t==="start"?o[0]-s[0]:s[0]-o[0],u=t==="start"?o[1]-s[1]:s[1]-o[1],c=Math.hypot(a,u);return{point:s,angle:n.tangents?.[t]??Math.atan2(u,a)*180/Math.PI,length:c,handleLength:n.tangentLengths?.[t]??c/3}}function $a(n){let t=new vi(n.points.map(o=>new B(...o,0)),!!n.closed,"centripetal");if(n.closed||!["start","end"].some(o=>Number.isFinite(n.tangents?.[o])||Number.isFinite(n.tangentLengths?.[o])))return t;let e=n.points.length-1,i={};for(let o of["start","end"])if(Number.isFinite(n.tangents?.[o])||Number.isFinite(n.tangentLengths?.[o])){let{angle:a,handleLength:u}=J0(n,o),c=a*Math.PI/180,p=n.points,h=o==="start"?new B(p[1][0]-p[0][0],p[1][1]-p[0][1],0):new B(p.at(-1)[0]-p.at(-2)[0],p.at(-1)[1]-p.at(-2)[1],0);i[o]=new B(Math.cos(c)*u*3,Math.sin(c)*u*3,0).sub(h)}let s=new ue;return s.getPoint=(o,a=new B)=>{t.getPoint(o,a);let u=o*e;if(i.start&&u<=1&&a.addScaledVector(i.start,u*(1-u)*(1-u)),i.end&&u>=e-1){let c=u-(e-1);a.addScaledVector(i.end,c*c*(c-1))}return a},s}function Ka(n){return n.points.length<2?n.points.map(t=>[...t]):$a(n).getPoints(Math.max(32,n.points.length*16)).map(t=>[t.x,t.y])}function Mu(n){return 4*Math.ceil(Math.max(128,Math.PI/Math.acos(1-Math.min(.005/n,1)))/4)}function bu(n){return n&&Array.isArray(n.center)&&n.center.length===2&&n.center.every(t=>Number.isFinite(t)&&Math.abs(t)<=25e3)&&Number.isFinite(n.major)&&Number.isFinite(n.minor)&&n.major>=n.minor&&n.minor>0&&n.major<=25e3&&Number.isFinite(n.angle)}var Os=Object.freeze({version:1,zero:1e-9,topology:1e-7,contact:1e-6,angular:1e-6,relativeVolume:1e-8,minVolume:1e-8,microMax:.01,microMin:1e-5}),lw=Object.freeze([0,Os.contact]);function Fs(n,t){if(t.bevelEnabled!==!1||(t.steps??1)!==1)throw Error("\u7CBE\u5BC6\u62BC\u3057\u51FA\u3057\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");let e=Array.isArray(n)?n:[n],i=[],s=t.depth,o=(y,_,S,w,E,C)=>i.push(y.x,y.y,_,S.x,S.y,w,E.x,E.y,C),a=(y,_)=>{let S=y.filter((w,E)=>!E||w.distanceToSquared(y[E-1])>Os.zero**2);return S.length>1&&S[0].distanceToSquared(S.at(-1))<=Os.zero**2&&S.pop(),We.area(S)>0!==_&&S.reverse(),S},u=(y,_,S,w)=>{let E=[y,..._].flat(),C=We.triangulateShape(y,_);for(let A of C){let[x,g,b]=A.map(m=>E[m]);(g.x-x.x)*(b.y-x.y)-(g.y-x.y)*(b.x-x.x)<0&&([g,b]=[b,g]),S!=null&&o(x,S,b,S,g,S),w!=null&&o(x,w,g,w,b,w)}},c=(y,_,S)=>{for(let w=0;w<y.length;w++){let E=y[w],C=y[(w+1)%y.length];o(E,_,C,_,C,S),o(E,_,C,S,E,S)}},p=e.map(y=>{let _=y.extractPoints(t.curveSegments??12);return{contour:a(_.shape,!0),holes:_.holes.map(S=>a(S,!1))}}),h=t.floorDepth;if(h){let y=h<0,_=y?s+h:h,S=p.reduce((E,C)=>Math.abs(We.area(E.contour))>=Math.abs(We.area(C.contour))?E:C),w=p.filter(E=>E!==S).map(E=>E.contour);u(S.contour,[],y?null:0,y?s:null);for(let{contour:E,holes:C}of p){u(E,C,y?0:null,y?null:s);for(let A of[E,...C]){let x=A===S.contour;c(A,x||y?0:_,x||!y?s:_)}for(let A of C){let x=E===S.contour?w.filter(g=>$0(g[0],A)):[];u(A,x,y?_:null,y?null:_)}}}else for(let{contour:y,holes:_}of p){u(y,_,0,s);for(let S of[y,..._])c(S,0,s)}let d=new ce;return d.setAttribute("position",new Pt(new Float64Array(i),3)),d.computeVertexNormals(),d}function $0(n,t){let e=!1;for(let i=0,s=t.length-1;i<t.length;s=i++){let o=t[i],a=t[s];o.y>n.y!=a.y>n.y&&n.x<(a.x-o.x)*(n.y-o.y)/(a.y-o.y)+o.x&&(e=!e)}return e}function Bs(n){let t=n.attributes.position;return t.array instanceof Float64Array&&(wi(n,t.array),n.setAttribute("position",new Ce(t.array,3)),n.userData.cadCoordinatePrecision=!0),n}var yr=(n,t)=>n[0]*t[1]-n[1]*t[0],Us=(n,t)=>[n[0]-t[0],n[1]-t[1]],ja=(n,t)=>n[0]*t[0]+n[1]*t[1];function wu(n,t=!1){let e=n.reduce((s,o,a)=>s+yr(o,n[(a+1)%n.length]),0)/2,i=(e>0?1:-1)*(t?-1:1);return n.map((s,o)=>{let a=n[(o+1)%n.length],u=Us(a,s),c=Math.hypot(...u);if(c<1e-8)throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u8F2A\u90ED\u306B\u77ED\u3059\u304E\u308B\u8FBA\u304C\u3042\u308A\u307E\u3059");return{a:s,b:a,n:[i*u[1]/c,-i*u[0]/c],d:u.map(p=>p/c),length:c}})}function K0(n){let t=wu(n),e=Math.max(...n.flat().map(Math.abs),1),i=e*1e-8,s=t.map(a=>n.some(u=>ja(Us(u,a.a),a.n)>i)),o=t.map(()=>!1);if(!s.some(Boolean))throw Error("\u5185\u5074\u3092\u5224\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002\u30B3\u306E\u5B57\u306A\u3069\u306E\u51F9\u3093\u3060\u8F2A\u90ED\u3001\u307E\u305F\u306F\u7A74\u306E\u3042\u308B\u8F2A\u90ED\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");for(let a=0;a<t.length;a++)if(s[a]){let u=t[a],c=u.a.map((y,_)=>(y+u.b[_])/2),p=u.n.map(y=>-y),h=-1,d=1/0;for(let y=0;y<t.length;y++){if(a===y||s[y])continue;let _=t[y],S=Us(_.b,_.a),w=yr(p,S);if(Math.abs(w)<1e-10)continue;let E=Us(_.a,c),C=yr(E,S)/w,A=yr(E,p)/w;C>i&&A>=-1e-7&&A<=1+1e-7&&C<d&&ja(u.n,_.n)<-.5&&(d=C,h=y)}if(h<0)throw Error("\u5185\u5074\u3068\u5916\u5074\u306E\u5BFE\u5FDC\u3092\u5224\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002\u8F2A\u90ED\u3092\u5206\u3051\u3066\u62BC\u3057\u51FA\u3057\u3066\u304F\u3060\u3055\u3044");o[h]=!0}return{inner:s,outer:o}}function Eu(n,t){let e=n.length>1,i=e?null:K0(n[0]);return n.map((s,o)=>{let a=wu(s,o>0),u=e?a.map(()=>t==="inner"?o>0:o===0):i[t];return{ring:s,edges:a,selected:u}})}function Tu(n){return n.flatMap(({ring:t,edges:e,selected:i})=>t.map((s,o)=>{let a=(o+t.length-1)%t.length,u=e[a].n,c=e[o].n,p=i[a]?1:0,h=i[o]?1:0,d=yr(u,c),y;if(Math.abs(d)<1e-9){if(ja(u,c)<0||p!==h)throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u8F2A\u90ED\u306E\u63A5\u7D9A\u3092\u5224\u5B9A\u3067\u304D\u307E\u305B\u3093");y=u.map(_=>_*p)}else y=[(p*c[1]-u[1]*h)/d,(u[0]*h-p*c[0])/d];return{x:s[0],y:s[1],dx:y[0],dy:y[1]}}))}var j0=80;function Au(n){if(Pu(n?.taperAngle??0),n?.taperMode!==void 0&&!["all","oneSide","inner","outer"].includes(n.taperMode))throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u65B9\u5F0F\u304C\u4E0D\u6B63\u3067\u3059");if(n?.taperSide!==void 0&&!["u+","u-","v+","v-"].includes(n.taperSide))throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u65B9\u5411\u304C\u4E0D\u6B63\u3067\u3059");if(n?.taperReference!==void 0&&!["normal","base"].includes(n.taperReference))throw Error("\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA6\u306E\u57FA\u6E96\u304C\u4E0D\u6B63\u3067\u3059")}function Pu(n=0){if(typeof n!="number"||!Number.isFinite(n)||Math.abs(n)>j0)throw Error("\u30C6\u30FC\u30D1\u30FC\u89D2\u5EA6\u306F\u221280\xB0\u301C80\xB0\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044");return n}function ks(n,t,e,i=0,s={}){if(Pu(i),!i)return n;if(s.taperMode==="oneSide"){let c=s.taperSide??"u+",p=c[0]==="u"?0:1,h=c[1]==="+"?1:-1,d=n.attributes.position,y=Array.from({length:d.count},(A,x)=>p?d.getY(x):d.getX(x)),_=y.reduce((A,x)=>Math.min(A,x),1/0),S=y.reduce((A,x)=>Math.max(A,x),-1/0),w=S-_,E=h>0?_:S,C=Math.abs(e)*Math.tan(i*Math.PI/180);if(w<1e-8||w+C<.001)throw Error("\u3053\u306E\u89D2\u5EA6\u3067\u306F\u7247\u5074\u30C6\u30FC\u30D1\u30FC\u304C\u6F70\u308C\u307E\u3059\u3002\u89D2\u5EA6\u3084\u8DDD\u96E2\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044");for(let A=0;A<d.count;A++){let x=e<0?Math.abs(e)-d.getZ(A):d.getZ(A),g=x*Math.tan(i*Math.PI/180),b=y[A]+(y[A]-E)*g/w;p?d.setY(A,b):d.setX(A,b)}return d.needsUpdate=!0,n.computeVertexNormals(),n}let o=[];for(let c of t){let p=c.extractPoints(64);for(let[h,d]of[p.shape,...p.holes].entries()){let y=d.filter((w,E)=>!E||w.distanceTo(d[E-1])>1e-8);y.length>1&&y[0].distanceTo(y.at(-1))<1e-8&&y.pop();let _=y.reduce((w,E,C)=>w+E.x*y[(C+1)%y.length].y-E.y*y[(C+1)%y.length].x,0),S=(_>0?1:-1)*(h?-1:1);for(let w=0;w<y.length;w++){let E=y[w],C=y[(w+y.length-1)%y.length],A=y[(w+1)%y.length],x=E.distanceTo(C),g=A.distanceTo(E),b=S*(E.y-C.y)/x,m=-S*(E.x-C.x)/x,F=S*(A.y-E.y)/g,I=-S*(A.x-E.x)/g,T=1+b*F+m*I;if(T<1e-8)throw Error("\u3053\u306E\u8F2A\u90ED\u3067\u306F\u30C6\u30FC\u30D1\u30FC\u3092\u4F5C\u308C\u307E\u305B\u3093\u3002\u92ED\u3044\u89D2\u3092\u8ABF\u6574\u3057\u3066\u304F\u3060\u3055\u3044");o.push({x:E.x,y:E.y,dx:(b+F)/T,dy:(m+I)/T})}}}if(["inner","outer"].includes(s.taperMode)){o=[];for(let c of t){let p=c.extractPoints(64),h=[p.shape,...p.holes].map(d=>{let y=d.filter((_,S)=>!S||_.distanceTo(d[S-1])>1e-8);return y.length>1&&y[0].distanceTo(y.at(-1))<1e-8&&y.pop(),y.map(_=>[_.x,_.y])});o.push(...Tu(Eu(h,s.taperMode)))}}let a=n.attributes.position,u=Math.tan(i*Math.PI/180);for(let c=0;c<a.count;c++){let p=e<0?Math.abs(e)-a.getZ(c):a.getZ(c);if(p<1e-8)continue;let h=a.getX(c),d=a.getY(c),y,_=1/0;for(let w of o){let E=(w.x-h)**2+(w.y-d)**2;E<_&&(_=E,y=w)}if(!y||_>1e-5)throw Error("\u30C6\u30FC\u30D1\u30FC\u306E\u8F2A\u90ED\u3092\u53D6\u5F97\u3067\u304D\u307E\u305B\u3093");let S=p*u;a.setXY(c,h+y.dx*S,d+y.dy*S)}return a.needsUpdate=!0,n.computeVertexNormals(),n}var Re=Bo(Ns(),1);var Vn=1e5;function qe(n){if(n.frame){let t=bt(n),e=new B(n.x,n.y,n.z);return{u:e.dot(t.u),v:e.dot(t.v),offset:e.dot(t.n)}}return n.plane==="XY"?{u:n.x,v:n.y,offset:n.z}:n.plane==="XZ"?{u:n.x,v:-n.z,offset:n.y}:{u:-n.z,v:n.y,offset:n.x}}function Hn(n){if(n.profile==="point"){let a=qe(n);return[[a.u,a.v]]}let t=[];if(n.profile==="polyline"){let a=n.points.map(u=>[...u]);return n.closed&&a.push([...a[0]]),a}if(n.profile==="spline")return Ka(n);if(n.profile==="line")t.push([-n.width/2,0],[n.width/2,0]);else if(n.profile==="rect")t.push([-n.width/2,-n.height/2],[n.width/2,-n.height/2],[n.width/2,n.height/2],[-n.width/2,n.height/2],[-n.width/2,-n.height/2]);else if(n.profile==="ellipse"){let a=Mu(n.width/2);for(let u=0;u<a;u++){let c=2*Math.PI*u/a;t.push([Math.cos(c)*n.width/2,Math.sin(c)*n.height/2])}t.push(t[0])}else if(n.profile==="circle")for(let a=0;a<=128;a++)t.push([Math.cos(a*Math.PI/64)*n.diameter/2,Math.sin(a*Math.PI/64)*n.diameter/2]);let e=n.angle*Math.PI/180,i=Math.cos(e),s=Math.sin(e),o=qe(n);return t.map(([a,u])=>[o.u+a*i-u*s,o.v+a*s+u*i])}function on(n){if(!n||!["XY","XZ","YZ","CUSTOM"].includes(n.plane)||!Number.isFinite(n.offset)||Math.abs(n.offset)>1e4||!Array.isArray(n.outer)||!Array.isArray(n.holes)||n.holes.length>150)throw Error("\u9818\u57DF\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.ellipses!==void 0&&(!Array.isArray(n.ellipses)||n.ellipses.length>151||!n.ellipses.every(bu)))throw Error("\u6955\u5186\u306E\u8F2A\u90ED\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");n.plane==="CUSTOM"&&Mn(n.frame);let t=0;for(let e of[n.outer,...n.holes])if(!Array.isArray(e)||e.length<3||(t+=e.length)>2e4||e.some(i=>!Array.isArray(i)||i.length!==2||i.some(s=>!Number.isFinite(s)||Math.abs(s)>25e3)))throw Error("\u8F2A\u90ED\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");return n}function Cu(n){let t=new Bn(n.outer.map(e=>new K(...e)));for(let e of n.holes)t.holes.push(new Xe(e.map(i=>new K(...i))));return t}function Q0(n,t){if(t.frame){let e=bt(t);return n.applyMatrix4(kn(t)),n.translate(...e.n.multiplyScalar(t.offset).toArray()),n}return t.plane==="XZ"&&n.rotateX(-Math.PI/2),t.plane==="YZ"&&n.rotateY(Math.PI/2),t.plane==="XY"?n.translate(0,0,t.offset):t.plane==="XZ"?n.translate(0,t.offset,0):n.translate(t.offset,0,0),n}function ty(n){let e=[];for(let i of n){let s=e.at(-1);(!s||Math.hypot(i[0]-s[0],i[1]-s[1])>=.001)&&e.push(i)}for(;e.length>3&&Math.hypot(e[0][0]-e.at(-1)[0],e[0][1]-e.at(-1)[1])<.001;)e.pop();return e.length>=3?e:n}function ey(n,t,e,i=!1){let s=[n.outer,...i?[]:n.holes].map((_,S)=>{let w=ty(_).map(([E,C])=>({X:Math.round(E*Vn),Y:Math.round(C*Vn)}));return Re.default.Clipper.Orientation(w)!==(S===0)&&w.reverse(),w}),o=_=>{if(_===0)return s;let S=new Re.default.ClipperOffset(4);S.AddPaths(s,Re.default.JoinType.jtMiter,Re.default.EndType.etClosedPolygon);let w=[];return S.Execute(w,_*Vn),w},a=e==="outside"?t:e==="center"?t/2:0,u=e==="inside"?t:e==="center"?t/2:0,c=o(a),p=o(-u);if(!p.length)throw Error("\u58C1\u539A\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002\u5185\u5074\u306E\u7A7A\u9593\u3092\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let h=new Re.default.Clipper;h.AddPaths(c,Re.default.PolyType.ptSubject,!0),h.AddPaths(p,Re.default.PolyType.ptClip,!0);let d=new Re.default.PolyTree;h.Execute(Re.default.ClipType.ctDifference,d,Re.default.PolyFillType.pftNonZero,Re.default.PolyFillType.pftNonZero);let y=[];for(let _=d.GetFirst();_;_=_.GetNext())_.IsHole()||y.push(Cu({outer:_.Contour().map(S=>[S.X/Vn,S.Y/Vn]),holes:_.Childs().filter(S=>S.IsHole()).map(S=>S.Contour().map(w=>[w.X/Vn,w.Y/Vn]))}));if(!y.length)throw Error("\u8584\u3044\u62BC\u3057\u51FA\u3057\u306E\u9818\u57DF\u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093\u3002");return y}function Iu(n,t,e="solid",i=2,s="inside",o=!1,a=0,u={}){on(n);let c=e==="thin"?ey(n,i,s,o):[Cu(n)],p=e==="thin"?Math.sign(t)*(u.thinFloor??0):0,h=Fs(c,{depth:Math.abs(t),bevelEnabled:!1,steps:1,floorDepth:p});return ks(h,c,t,a,u),t<0&&h.translate(0,0,t),Bs(Q0(h,n))}var sy=8;var fE=Array.from({length:sy},(n,t)=>t);function Qa(n){return n?.kind==="extrusion"&&n.hole===!0&&n.operation==="cut"||n?.kind==="cadop"&&n.spec?.type==="shell"}function tl(n){return n?.machiningSuppressed===!0&&Qa(n)}var el=n=>typeof n=="string"&&n.length>0&&n.length<=100,Lu=n=>Array.isArray(n)&&n.length===3&&n.every(t=>Number.isFinite(t)&&Math.abs(t)<1e5);function Nu(n){let t=n?.solidBoundaryLink;if(t!==void 0&&(n.kind!=="sketch"||!t||t.version!==1||t.ownerId!==n.id||!el(t.bundleId)||typeof t.enabled!="boolean"||!el(t.bodyId)||!Array.isArray(t.sourceIds)||!t.sourceIds.length||t.sourceIds.length>150||t.sourceIds.some(e=>!el(e))||new Set(t.sourceIds).size!==t.sourceIds.length||!Number.isInteger(t.index)||!Number.isInteger(t.count)||t.count<1||t.count>150||t.index<0||t.index>=t.count||!Array.isArray(t.bounds)||t.bounds.length!==2||!t.bounds.every(Lu)||t.bounds[0].some((e,i)=>e>t.bounds[1][i])||!Lu(t.seed)||typeof t.topology!="string"||t.topology.length>1e5))throw Error("\u30BD\u30EA\u30C3\u30C9\u5883\u754C\u306E\u8FFD\u5F93\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059")}function Du(n){let t=n?.sketchMirrorLink;if(t!==void 0){if(n.kind!=="sketch"||!t||t.version!==1||t.ownerId!==n.id||typeof t.enabled!="boolean")throw Error("\u30DF\u30E9\u30FC\u8FFD\u5F93\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");for(let[e,i]of[["source",t.source],["axis",t.axis]])if(!i||typeof i.featureId!="string"||!i.featureId||i.featureId.length>100||!Number.isInteger(i.index)||i.index<0||i.index>19999||e==="source"&&typeof i.whole!="boolean"||e==="axis"&&i.whole!==void 0)throw Error("\u30DF\u30E9\u30FC\u8FFD\u5F93\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059")}}var zE=Math.PI*2;var ly={coincident:"\u7AEF\u70B9\u4E00\u81F4",horizontal:"\u6C34\u5E73",vertical:"\u5782\u76F4",equal:"\u540C\u3058\u9577\u3055",parallel:"\u5E73\u884C",perpendicular:"\u76F4\u89D2",contact:"\u63A5\u89E6",midpoint:"\u4E2D\u70B9",center:"\u4E2D\u592E\u914D\u7F6E",pointOnEdge:"\u7DDA\u3078\u63A5\u7D9A",symmetric:"\u5DE6\u53F3\u5BFE\u79F0",slider:"\u30B9\u30E9\u30A4\u30C0\u30FC",length:"\u9577\u3055\u56FA\u5B9A",fixed:"\u4F4D\u7F6E\u56FA\u5B9A"};function cy(n){let t=["contactKind","lineParameter","contactAngle","contactDirection","firstParameter","secondParameter","firstCurve","secondCurve"];if(n.type!=="contact"){if(t.some(e=>n[e]!==void 0))throw Error("\u63A5\u89E6\u4F4D\u7F6E\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");return}if(n.contactKind==="curves"){if(["firstCurve","secondCurve"].some(e=>!n[e]||!Number.isInteger(n[e].path)||n[e].path<0||n[e].path>255||!Number.isFinite(n[e].parameter)||n[e].parameter<0||n[e].parameter>1)||["lineParameter","contactAngle","contactDirection","firstParameter","secondParameter"].some(e=>n[e]!==void 0))throw Error("\u56F3\u5F62\u306E\u63A5\u89E6\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");return}if(n.firstCurve!==void 0||n.secondCurve!==void 0)throw Error("\u56F3\u5F62\u306E\u63A5\u89E6\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");if(n.contactKind===void 0){if(["firstParameter","secondParameter"].some(e=>!Number.isFinite(n[e])||n[e]<0||n[e]>1)||t.slice(1,4).some(e=>n[e]!==void 0))throw Error("\u63A5\u89E6\u4F4D\u7F6E\u306F\u4E21\u65B9\u306E\u7DDA\u5206\u306E\u7BC4\u56F2\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");return}if(n.firstParameter!==void 0||n.secondParameter!==void 0)throw Error("\u5186\u306E\u63A5\u89E6\u4F4D\u7F6E\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");if(n.contactKind==="circle-line"){if(!Number.isFinite(n.lineParameter)||n.lineParameter<0||n.lineParameter>1||!Number.isFinite(n.contactAngle)||Math.abs(n.contactAngle)>Math.PI+1e-12||n.contactDirection!==void 0)throw Error("\u5186\u3068\u7DDA\u5206\u306E\u63A5\u89E6\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059")}else if(n.contactKind==="circle-circle"){if(!Array.isArray(n.contactDirection)||n.contactDirection.length!==2||n.contactDirection.some(e=>!Number.isFinite(e))||Math.abs(Math.hypot(...n.contactDirection)-1)>1e-8||n.lineParameter!==void 0||n.contactAngle!==void 0)throw Error("\u5186\u540C\u58EB\u306E\u63A5\u89E6\u65B9\u5411\u304C\u4E0D\u6B63\u3067\u3059")}else throw Error("\u63A5\u89E6\u306E\u7A2E\u985E\u304C\u4E0D\u6B63\u3067\u3059")}function Ou(n){if(n?.sketchConstraintsEnabled!==void 0&&(n.kind!=="sketch"||typeof n.sketchConstraintsEnabled!="boolean"))throw Error("\u62D8\u675F\u6A5F\u80FD\u306EON/OFF\u304C\u4E0D\u6B63\u3067\u3059");if(!(!n||n.sketchConstraints===void 0)){if(n.kind!=="sketch"||!Array.isArray(n.sketchConstraints)||n.sketchConstraints.length>200)throw Error("\u30B9\u30B1\u30C3\u30C1\u62D8\u675F\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");for(let t of n.sketchConstraints){if(!t||typeof t.id!="string"||!t.id||t.id.length>100||!Object.hasOwn(ly,t.type))throw Error("\u30B9\u30B1\u30C3\u30C1\u62D8\u675F\u306E\u7A2E\u985E\u304C\u4E0D\u6B63\u3067\u3059");let e=[t.first,...["equal","coincident","parallel","perpendicular","pointOnEdge","contact","midpoint","center","symmetric","slider"].includes(t.type)?[t.second]:[],...t.type==="symmetric"?[t.axis]:[]];if(e.some(i=>!i||typeof i.featureId!="string"||!i.featureId||i.featureId.length>100||!Number.isInteger(i.index)||i.index<0||i.index>255||i.whole!==void 0&&typeof i.whole!="boolean")||t.first.featureId!==n.id||e.length===1&&t.second!==void 0)throw Error("\u30B9\u30B1\u30C3\u30C1\u62D8\u675F\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059");if(t.type!=="symmetric"&&t.axis!==void 0)throw Error("\u5BFE\u79F0\u8EF8\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059");if(t.enabled!==void 0&&typeof t.enabled!="boolean")throw Error("\u62D8\u675F\u306EON/OFF\u306F\u771F\u507D\u5024\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(t.type==="pointOnEdge"&&(!Number.isFinite(t.parameter)||t.parameter<0||t.parameter>1)||t.type!=="pointOnEdge"&&t.parameter!==void 0)throw Error("\u63A5\u7D9A\u4F4D\u7F6E\u306F\u57FA\u6E96\u7DDA\u306E\u7BC4\u56F2\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(cy(t),t.type==="length"&&(!Number.isFinite(t.value)||t.value<.1||t.value>1e4)||t.type!=="length"&&t.value!==void 0)throw Error("\u56FA\u5B9A\u3059\u308B\u9577\u3055\u306F0.1\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(t.type==="fixed"&&(!Array.isArray(t.position)||t.position.length!==3||t.position.some(i=>!Number.isFinite(i)||Math.abs(i)>1e5))||t.type!=="fixed"&&t.position!==void 0)throw Error("\u56FA\u5B9A\u4F4D\u7F6E\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059")}}}function nl(n){if(n.unextrudedTargetMode!==void 0&&!["all","selected"].includes(n.unextrudedTargetMode))throw Error("\u672A\u62BC\u3057\u51FA\u3057\u90E8\u5206\u306E\u5224\u5B9A\u5BFE\u8C61\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.unextrudedOnly!==void 0&&typeof n.unextrudedOnly!="boolean")throw Error("\u672A\u62BC\u3057\u51FA\u3057\u90E8\u5206\u3060\u3051\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.unextrudedOnly&&(!n.overlapOnly||!["new","join"].includes(n.operation)||n.region?.overlapSource))throw Error("\u672A\u62BC\u3057\u51FA\u3057\u90E8\u5206\u3060\u3051\u306E\u8A2D\u5B9A\u306F\u30B9\u30B1\u30C3\u30C1\u5168\u4F53\u306E\u65B0\u898F\u30FB\u7D50\u5408\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");if(n.overlapOnly!==void 0&&typeof n.overlapOnly!="boolean")throw Error("\u91CD\u306A\u308B\u90E8\u5206\u3060\u3051\u306E\u62BC\u3057\u51FA\u3057\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.overlapOnly){if(n.region?.overlapSource&&(on(n.region.overlapSource),n.region.overlapSource.overlapSource))throw Error("\u91CD\u306A\u308A\u306E\u5143\u9818\u57DF\u304C\u4E0D\u6B63\u3067\u3059");if(n.region?.partitionSide!==void 0&&!["inside","outside"].includes(n.region.partitionSide))throw Error("\u533A\u5207\u3089\u308C\u305F\u9818\u57DF\u306E\u5185\u5916\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.region?.overlapPoint&&(!Array.isArray(n.region.overlapPoint)||n.region.overlapPoint.length!==3||n.region.overlapPoint.some(t=>!Number.isFinite(t)||Math.abs(t)>25e3)))throw Error("\u91CD\u306A\u308B\u9818\u57DF\u306E\u9078\u629E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");if(n.mode!=="solid"||n.holesOnly)throw Error("\u91CD\u306A\u308B\u90E8\u5206\u3060\u3051\u306E\u62BC\u3057\u51FA\u3057\u306F\u901A\u5E38\u306E\u62BC\u3057\u51FA\u3057\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044");if(!Array.isArray(n.overlapTargets)||!n.overlapTargets.length||n.overlapTargets.length>100||new Set(n.overlapTargets).size!==n.overlapTargets.length||n.overlapTargets.some(t=>typeof t!="string"||!t||t.length>100))throw Error("\u91CD\u306A\u308A\u3092\u5224\u5B9A\u3059\u308B\u5BFE\u8C61\u30DC\u30C7\u30A3\u30921\u3064\u4EE5\u4E0A\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044")}}var bn=Bo(Ns(),1);function Fu(n){if(n.profileOffset!==void 0){if(!Number.isFinite(n.profileOffset)||Math.abs(n.profileOffset)>1e4)throw Error("OS\u8DDD\u96E2\u306F\u221210000\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(n.kind!=="extrusion"||n.profile!=="region"||n.mode!=="solid"||n.holesOnly)throw Error("OS\u62BC\u51FA\u306F\u9589\u3058\u305F\u30B9\u30B1\u30C3\u30C1\u9818\u57DF\u307E\u305F\u306F\u30BD\u30EA\u30C3\u30C9\u306E\u5E73\u9762\u3067\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044")}}function Bu(n,t){if(!Number.isFinite(t)||Math.abs(t)>1e4)throw Error("OS\u8DDD\u96E2\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044");if(!t)return[structuredClone(n)];let e=1e5,i=(u,c)=>{let p=u.map(([h,d])=>({X:Math.round(h*e),Y:Math.round(d*e)}));return bn.default.Clipper.Orientation(p)!==c&&p.reverse(),p},s=new bn.default.ClipperOffset(4,.002*e),o=new bn.default.PolyTree;s.AddPaths([i(n.outer,!0),...n.holes.map(u=>i(u,!1))],bn.default.JoinType.jtMiter,bn.default.EndType.etClosedPolygon),s.Execute(o,t*e);let a=[];for(let u=o.GetFirst();u;u=u.GetNext()){if(u.IsHole())continue;let c=u.Contour().map(d=>[d.X/e,d.Y/e]),p=u.Childs().filter(d=>d.IsHole()).map(d=>d.Contour().map(y=>[y.X/e,y.Y/e])),h=(Math.abs(bn.default.Clipper.Area(u.Contour()))-u.Childs().filter(d=>d.IsHole()).reduce((d,y)=>d+Math.abs(bn.default.Clipper.Area(y.Contour())),0))/e**2;h>1e-7&&a.push({...n,id:n.id+":os:"+a.length,outer:c,holes:p,area:h})}if(!a.length)throw Error("\u3053\u306EOS\u8DDD\u96E2\u3067\u306F\u62BC\u3057\u51FA\u3059\u9818\u57DF\u304C\u306A\u304F\u306A\u308A\u307E\u3059\u3002\u8DDD\u96E2\u3092\u5C0F\u3055\u304F\u3057\u3066\u304F\u3060\u3055\u3044");return a}function Uu(n,t){if(!t||!Array.isArray(t.normal)||t.normal.length!==3||t.normal.some(a=>!Number.isFinite(a))||Math.abs(Math.hypot(...t.normal)-1)>1e-5||!Number.isFinite(t.offset)||Math.abs(t.offset)>1e5)throw Error("\u5230\u9054\u5148\u306E\u9762\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");let e=bt(n.region||n).n,i=e.toArray().reduce((a,u,c)=>a+u*t.normal[c],0);if(Math.abs(i)<1-1e-6)throw Error("\u62BC\u3057\u51FA\u3057\u958B\u59CB\u9762\u3068\u5E73\u884C\u306A\u5E73\u9762\u3092\u5230\u9054\u5148\u306B\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");let s=n.region?n.region.offset:e.x*n.x+e.y*n.y+e.z*n.z,o=t.offset/i-s;if(!Number.isFinite(o)||Math.abs(o)<.1)throw Error("\u958B\u59CB\u9762\u3068\u540C\u3058\u4F4D\u7F6E\u3067\u3059\u30020.1 mm\u4EE5\u4E0A\u96E2\u308C\u305F\u9762\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");if(Math.abs(o)>1e4)throw Error("\u5230\u9054\u5148\u307E\u3067\u306E\u8DDD\u96E2\u306F10000 mm\u4EE5\u4E0B\u306B\u3057\u3066\u304F\u3060\u3055\u3044");return n.symmetric?Math.abs(o):o}var ST=Object.freeze({purpose:"thread-display",version:1,tolerance:.1,angularTolerance:.35}),MT=Object.freeze({tolerance:.02,angularTolerance:.12});var uy="transparent";var wT=uy+":";function ku(n){if(n.barrier!==void 0&&typeof n.barrier!="boolean")throw Error("\u30D0\u30EA\u30A2\u62BC\u3057\u51FA\u3057\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.barrierGap!==void 0&&(!Number.isFinite(n.barrierGap)||n.barrierGap<0||n.barrierGap>1e3))throw Error("\u30D0\u30EA\u30A2\u306E\u3059\u304D\u9593\u306F0\u301C1000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(n.barrierBodies!==void 0&&(!Array.isArray(n.barrierBodies)||n.barrierBodies.length>100||new Set(n.barrierBodies).size!==n.barrierBodies.length||n.barrierBodies.some(t=>typeof t!="string"||!t||t.length>100)))throw Error("\u907F\u3051\u308B\u30DC\u30C7\u30A3\u306E\u6307\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.barrierSide!==void 0&&!["both","inside","outside"].includes(n.barrierSide))throw Error("\u30D0\u30EA\u30A2\u306E\u5185\u5074\u30FB\u5916\u5074\u306E\u6307\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.barrierFragments!==void 0&&(!n.barrierFragments||typeof n.barrierFragments!="object"||Array.isArray(n.barrierFragments)||Object.entries(n.barrierFragments).length>100||Object.entries(n.barrierFragments).some(([t,e])=>!t||t.length>1e3||!Array.isArray(e)||!e.length||e.length>100||new Set(e).size!==e.length||e.some(i=>typeof i!="string"||!i||i.length>1e3))))throw Error("\u5404\u9818\u57DF\u306E\u6B8B\u3059\u584A\u30921\u500B\u4EE5\u4E0A\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");if(n.barrier&&(n.kind!=="extrusion"||n.operation==="cut"||n.holesOnly||n.untilSolid))throw Error("\u30D0\u30EA\u30A2\u62BC\u3057\u51FA\u3057\u306F\u65B0\u898F\u30DC\u30C7\u30A3\u30FB\u7D50\u5408\u3067\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002\u300C\u30BD\u30EA\u30C3\u30C9\u306E\u8868\u9762\u307E\u3067\u300D\u3068\u306F\u540C\u6642\u306B\u4F7F\u3048\u307E\u305B\u3093")}function zu(n,{nonUniform:t=!1}={}){let e=n.length>2&&Math.hypot(n[0][0]-n.at(-1)[0],n[0][1]-n.at(-1)[1])<1e-7?n.slice(0,-1):n;if(e.length<32)return null;let i;if(t){let[u,c]=e[0],p=e[Math.floor(e.length/3)],h=e[Math.floor(e.length*2/3)],d=p[0]-u,y=p[1]-c,_=h[0]-u,S=h[1]-c,w=2*(d*S-y*_),E=d*d+y*y,C=_*_+S*S;if(Math.abs(w)<1e-12)return null;i=[u+(S*E-y*C)/w,c+(d*C-_*E)/w]}else i=e.reduce((u,c)=>[u[0]+c[0]/e.length,u[1]+c[1]/e.length],[0,0]);let s=Math.hypot(e[0][0]-i[0],e[0][1]-i[1]);if(s<.001||!e.every(u=>Math.abs(Math.hypot(u[0]-i[0],u[1]-i[1])-s)<1e-4))return null;let o=0,a=0;for(let u=0;u<e.length;u++){let c=e[u],p=e[(u+1)%e.length],h=c[0]-i[0],d=c[1]-i[1],y=p[0]-i[0],_=p[1]-i[1],S=Math.atan2(h*_-d*y,h*y+d*_);if(t&&Math.abs(S)<1e-5){o+=S;continue}if(Math.abs(S)<1e-8||Math.abs(S)>Math.PI/8||a&&Math.sign(S)!==a)return null;a=Math.sign(S),o+=S}return Math.abs(Math.abs(o)-Math.PI*2)<1e-6?{center:i,radius:s,sign:a}:null}function Vu(n){if(n.holeSlot||n.holePrint?.type==="tear")return[];if(n.kind==="sketch"||n.kind==="cadop"||n.kind==="plane"||n.kind==="referenceImage"||n.taperAngle||n.holesOnly)return[];let{entry:t=0,exit:e=0,at:i}=n.holeChamfer||{},s=e?Math.sign(n.depth)*(i-e):n.depth,o=n.region||n,a=bt(o).n,u=Math.sign(n.depth)*(n.countersink?rn(n):n.counterbore?n.counterboreDepth+(n.holePrint?.type==="bridge"?2*n.holePrint.layer:0):n.holeNut?.depth??t),c=Math.min(u,s),p=Math.max(u,s),h=[];if(n.profile==="circle"?h=[{origin:new B(n.x,n.y,n.z),radius:n.diameter/2,hole:!1}]:n.profile==="region"&&(h=[n.region.outer,...n.mode==="solid"&&n.capHoles||n.mode==="thin"&&n.skipHoleWalls?[]:n.region.holes].flatMap((d,y)=>{let _=zu(d);return _?[{origin:zn(o,_.center),radius:_.radius,hole:y>0}]:[]})),n.counterbore&&n.profile==="circle"){let d=n.counterboreDiameter/2;return[{...h[0],axis:a,min:c,max:p,tolerance:Math.max(.002,h[0].radius*.003)},{...h[0],axis:a,radius:d,min:Math.min(Math.sign(u)*t,Math.sign(u)*n.counterboreDepth),max:Math.max(Math.sign(u)*t,Math.sign(u)*n.counterboreDepth),tolerance:Math.max(.002,d*.003)}]}return h.flatMap(d=>{let y=n.side==="outside"?n.wall:n.side==="center"?n.wall/2:0,_=n.side==="inside"?n.wall:n.side==="center"?n.wall/2:0;return(n.mode==="thin"?d.hole?[d.radius+_,d.radius-y]:[d.radius+y,d.radius-_]:[d.radius]).flatMap((w,E)=>{if(w<=0)return[];let C={...d,axis:a,min:c,max:p,radius:w,tolerance:Math.max(.002,w*.003)};if(!n.thinFloor)return[C];let A=d.hole||E?n.thinFloor:0;if(n.symmetric){let x=Math.abs(n.depth);return A?[{...C,min:-x,max:-A/2},{...C,min:A/2,max:x}]:[{...C,min:-x,max:x}]}return[{...C,...s>0?{min:A}:{max:-A}}]})})}function xr(n,t=!1){let e=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),o={},a={},u=n[0].morphTargetsRelative,c=new ce,p=0;for(let h=0;h<n.length;++h){let d=n[h],y=0;if(e!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let _ in d.attributes){if(!i.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+_+'" attribute exists among all geometries, or in none of them.'),null;o[_]===void 0&&(o[_]=[]),o[_].push(d.attributes[_]),y++}if(y!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(u!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let _ in d.morphAttributes){if(!s.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[_]===void 0&&(a[_]=[]),a[_].push(d.morphAttributes[_])}if(t){let _;if(e)_=d.index.count;else if(d.attributes.position!==void 0)_=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(p,_,h),p+=_}}if(e){let h=0,d=[];for(let y=0;y<n.length;++y){let _=n[y].index;for(let S=0;S<_.count;++S)d.push(_.getX(S)+h);h+=n[y].attributes.position.count}c.setIndex(d)}for(let h in o){let d=Hu(o[h]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,d)}for(let h in a){let d=a[h][0].length;if(d!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let y=0;y<d;++y){let _=[];for(let w=0;w<a[h].length;++w)_.push(a[h][w][y]);let S=Hu(_);if(!S)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(S)}}}return c}function Hu(n){let t,e,i,s=-1,o=0;for(let p=0;p<n.length;++p){let h=n[p];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;o+=h.count*e}let a=new t(o),u=new Pt(a,e,i),c=0;for(let p=0;p<n.length;++p){let h=n[p];if(h.isInterleavedBufferAttribute){let d=c/e;for(let y=0,_=h.count;y<_;y++)for(let S=0;S<e;S++){let w=h.getComponent(y,S);u.setComponent(y+d,S,w)}}else a.set(h.array,c);c+=h.count*e}return s!==void 0&&(u.gpuType=s),u}function Gu(n){if(n.symmetric!==void 0&&typeof n.symmetric!="boolean")throw Error("\u62BC\u3057\u51FA\u3057\u65B9\u5411\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.symmetric&&(n.untilSolid||n.gridExtentPlane))throw Error("\u5BFE\u79F0\u62BC\u3057\u51FA\u3057\u3067\u306F\u7247\u5074\u306E\u5230\u9054\u9762\u3092\u6307\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002\u7247\u5074\u306B\u5207\u308A\u66FF\u3048\u3066\u304F\u3060\u3055\u3044")}function Xu(n,t){let e=bt(t.region||t).n,i=t.region?.offset??e.dot(new B(t.x,t.y,t.z)),s=Math.max(1e-5,Math.abs(i)*2e-7),o=[];try{for(let a of n){let u=a.index?a.toNonIndexed():a,c=u.attributes.position,p=[],h=new B,d=Math.abs(i);for(let S of c.array)d=Math.max(d,Math.abs(S));let y=Math.max(s,d*2e-7);for(let S=0;S<c.count;S+=3)[0,1,2].every(w=>Math.abs(h.fromBufferAttribute(c,S+w).dot(e)-i)<y)||p.push(S,S+1,S+2);let _=new ce;for(let[S,w]of Object.entries(u.attributes)){let E=[];for(let C of p)for(let A=0;A<w.itemSize;A++)E.push(w.array[C*w.itemSize+A]);_.setAttribute(S,new Pt(new w.array.constructor(E),w.itemSize,w.normalized))}o.push(_),u!==a&&u.dispose()}return xr(o)}finally{for(let a of o)a.dispose()}}function Wu(n){if(!n||![n.x,n.y,n.width,n.height].every(Number.isFinite)||n.x<0||n.y<0||n.width<=0||n.height<=0||n.x+n.width>1.00000001||n.y+n.height>1.00000001)throw Error("\u30C8\u30EA\u30DF\u30F3\u30B0\u7BC4\u56F2\u3092\u5199\u771F\u306E\u5185\u5074\u306B\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");return n}function Yu(n){if(n.crop!==void 0&&Wu(n.crop),n.surface!==void 0){let t=n.surface,e=i=>Array.isArray(i)&&i.length>=3&&i.length<=2e4&&i.every(s=>Array.isArray(s)&&s.length===2&&s.every(o=>Number.isFinite(o)&&Math.abs(o)<=1e5));if(!t||typeof t.bodyId!="string"||!t.bodyId||t.bodyId.length>100||!e(t.outer)||!Array.isArray(t.holes)||t.holes.length>100||t.holes.some(i=>!e(i))||t.fittedAngle!==void 0&&(!Number.isFinite(t.fittedAngle)||Math.abs(t.fittedAngle)>36e3))throw Error("\u5199\u771F\u3092\u8CBC\u308B\u9762\u306E\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059")}if(Mn(n.frame),typeof n.data!="string"||n.data.length>12e6||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(n.data))throw Error("\u4E0B\u7D75\u306E\u753B\u50CF\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");if(![n.width,n.height,n.offset,n.angle,n.opacity,...n.center||[]].every(Number.isFinite)||n.center?.length!==2||n.width<.01||n.height<.01||n.width>1e4||n.height>1e4||Math.abs(n.offset)>1e4||n.center.some(t=>Math.abs(t)>1e4)||Math.abs(n.angle)>36e3||n.opacity<0||n.opacity>1)throw Error("\u4E0B\u7D75\u306E\u4F4D\u7F6E\u30FB\u5927\u304D\u3055\u304C\u4E0D\u6B63\u3067\u3059");return n}var qu=new WeakMap,hy=new WeakSet;function il(n){let t=qu.get(n);if(!t)return;qu.delete(n);let e=t.deref();if(!(!e||e.length!==n.length)){for(let i=0;i<e.length;i++)if(!Object.is(n[i],e[i]))return;return hy.has(e)?e.slice():e}}var fy=1e-4;function Zu(n){let t=n.gapFill?.sources;if(!Array.isArray(t)||t.length!==2||![n.gapFill.width,n.gapFill.span].every(e=>Number.isFinite(e)&&e>fy)||t.some(e=>!e||e.gapFill||e.overlapSource||!Array.isArray(e.sourceIds??[])||e.holes?.length))throw Error("\u9699\u9593\u3092\u57CB\u3081\u308B\u5143\u306E\u9577\u65B9\u5F62\u30922\u3064\u9078\u3073\u76F4\u3057\u3066\u304F\u3060\u3055\u3044");return t.forEach(on),t}var zs=(n,t,e,i)=>[[n,t],[e,t],[e,i],[n,i]],jT=[zs(0,0,38,8),zs(0,0,8,38),zs(19.7,8,34.3,13.6),zs(8,19.7,13.6,34.3),[[8,8],[34.5,8],[8,34.5]]];var Ti=Math.pow(2,-24),_r=Symbol("SKIP_GENERATION"),Vs={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[_r]:!1};function Ft(n,t,e){return e.min.x=t[n],e.min.y=t[n+1],e.min.z=t[n+2],e.max.x=t[n+3],e.max.y=t[n+4],e.max.z=t[n+5],e}function vr(n){let t=-1,e=-1/0;for(let i=0;i<3;i++){let s=n[i+3]-n[i];s>e&&(e=s,t=i)}return t}function rl(n,t){t.set(n)}function sl(n,t,e){let i,s;for(let o=0;o<3;o++){let a=o+3;i=n[o],s=t[o],e[o]=i<s?i:s,i=n[a],s=t[a],e[a]=i>s?i:s}}function Sr(n,t,e){for(let i=0;i<3;i++){let s=t[n+2*i],o=t[n+2*i+1],a=s-o,u=s+o;a<e[i]&&(e[i]=a),u>e[i+3]&&(e[i+3]=u)}}function Ai(n){let t=n[3]-n[0],e=n[4]-n[1],i=n[5]-n[2];return 2*(t*e+e*i+i*t)}function yt(n,t){return t[n+15]===65535}function Ct(n,t){return t[n+6]}function Nt(n,t){return t[n+14]}function Tt(n){return n+8}function At(n,t){let e=t[n+6];return n+e*8}function Pi(n,t){return t[n+7]}function Hs(n,t,e,i,s){let o=1/0,a=1/0,u=1/0,c=-1/0,p=-1/0,h=-1/0,d=1/0,y=1/0,_=1/0,S=-1/0,w=-1/0,E=-1/0,C=n.offset||0;for(let A=(t-C)*6,x=(t+e-C)*6;A<x;A+=6){let g=n[A+0],b=n[A+1],m=g-b,F=g+b;m<o&&(o=m),F>c&&(c=F),g<d&&(d=g),g>S&&(S=g);let I=n[A+2],T=n[A+3],P=I-T,N=I+T;P<a&&(a=P),N>p&&(p=N),I<y&&(y=I),I>w&&(w=I);let L=n[A+4],D=n[A+5],z=L-D,H=L+D;z<u&&(u=z),H>h&&(h=H),L<_&&(_=L),L>E&&(E=L)}i[0]=o,i[1]=a,i[2]=u,i[3]=c,i[4]=p,i[5]=h,s[0]=d,s[1]=y,s[2]=_,s[3]=S,s[4]=w,s[5]=E}var an=32,my=(n,t)=>n.candidate-t.candidate,wn=new Array(an).fill().map(()=>({count:0,bounds:new Float32Array(6),rightCacheBounds:new Float32Array(6),leftCacheBounds:new Float32Array(6),candidate:0})),Gs=new Float32Array(6);function $u(n,t,e,i,s,o){let a=-1,u=0;if(o===0)a=vr(t),a!==-1&&(u=(t[a]+t[a+3])/2);else if(o===1)a=vr(n),a!==-1&&(u=gy(e,i,s,a));else if(o===2){let c=Ai(n),p=1.25*s,h=e.offset||0,d=(i-h)*6,y=(i+s-h)*6;for(let _=0;_<3;_++){let S=t[_],C=(t[_+3]-S)/an;if(s<an/4){let A=[...wn];A.length=s;let x=0;for(let b=d;b<y;b+=6,x++){let m=A[x];m.candidate=e[b+2*_],m.count=0;let{bounds:F,leftCacheBounds:I,rightCacheBounds:T}=m;for(let P=0;P<3;P++)T[P]=1/0,T[P+3]=-1/0,I[P]=1/0,I[P+3]=-1/0,F[P]=1/0,F[P+3]=-1/0;Sr(b,e,F)}A.sort(my);let g=s;for(let b=0;b<g;b++){let m=A[b];for(;b+1<g&&A[b+1].candidate===m.candidate;)A.splice(b+1,1),g--}for(let b=d;b<y;b+=6){let m=e[b+2*_];for(let F=0;F<g;F++){let I=A[F];m>=I.candidate?Sr(b,e,I.rightCacheBounds):(Sr(b,e,I.leftCacheBounds),I.count++)}}for(let b=0;b<g;b++){let m=A[b],F=m.count,I=s-m.count,T=m.leftCacheBounds,P=m.rightCacheBounds,N=0;F!==0&&(N=Ai(T)/c);let L=0;I!==0&&(L=Ai(P)/c);let D=1+1.25*(N*F+L*I);D<p&&(a=_,p=D,u=m.candidate)}}else{for(let g=0;g<an;g++){let b=wn[g];b.count=0,b.candidate=S+C+g*C;let m=b.bounds;for(let F=0;F<3;F++)m[F]=1/0,m[F+3]=-1/0}for(let g=d;g<y;g+=6){let F=~~((e[g+2*_]-S)/C);F>=an&&(F=an-1);let I=wn[F];I.count++,Sr(g,e,I.bounds)}let A=wn[an-1];rl(A.bounds,A.rightCacheBounds);for(let g=an-2;g>=0;g--){let b=wn[g],m=wn[g+1];sl(b.bounds,m.rightCacheBounds,b.rightCacheBounds)}let x=0;for(let g=0;g<an-1;g++){let b=wn[g],m=b.count,F=b.bounds,T=wn[g+1].rightCacheBounds;m!==0&&(x===0?rl(F,Gs):sl(F,Gs,Gs)),x+=m;let P=0,N=0;x!==0&&(P=Ai(Gs)/c);let L=s-x;L!==0&&(N=Ai(T)/c);let D=1+1.25*(P*x+N*L);D<p&&(a=_,p=D,u=b.candidate)}}}}else console.warn(`BVH: Invalid build strategy value ${o} used.`);return{axis:a,pos:u}}function gy(n,t,e,i){let s=0,o=n.offset;for(let a=t,u=t+e;a<u;a++)s+=n[(a-o)*6+i*2];return s/e}var Ci=class{constructor(){this.boundingData=new Float32Array(6)}};function Ku(n,t,e,i,s,o){let a=i,u=i+s-1,c=o.pos,p=o.axis*2,h=e.offset||0;for(;;){for(;a<=u&&e[(a-h)*6+p]<c;)a++;for(;a<=u&&e[(u-h)*6+p]>=c;)u--;if(a<u){for(let d=0;d<t;d++){let y=n[a*t+d];n[a*t+d]=n[u*t+d],n[u*t+d]=y}for(let d=0;d<6;d++){let y=a-h,_=u-h,S=e[y*6+d];e[y*6+d]=e[_*6+d],e[_*6+d]=S}a++,u--}else return a}}var ju,Xs,ol,Qu,yy=Math.pow(2,32);function Ws(n){return"count"in n?1:1+Ws(n.left)+Ws(n.right)}function th(n,t,e){return ju=new Float32Array(e),Xs=new Uint32Array(e),ol=new Uint16Array(e),Qu=new Uint8Array(e),al(n,t)}function al(n,t){let e=n/4,i=n/2,s="count"in t,o=t.boundingData;for(let a=0;a<6;a++)ju[e+a]=o[a];if(s)return t.buffer?(Qu.set(new Uint8Array(t.buffer),n),n+t.buffer.byteLength):(Xs[e+6]=t.offset,ol[i+14]=t.count,ol[i+15]=65535,n+32);{let{left:a,right:u,splitAxis:c}=t,p=n+32,h=al(p,a),d=n/32,_=h/32-d;if(_>yy)throw new Error("MeshBVH: Cannot store relative child node offset greater than 32 bits.");return Xs[e+6]=_,Xs[e+7]=c,al(h,u)}}function xy(n,t,e,i,s,o){let{maxDepth:a,verbose:u,targetLeafSize:c,_strictLeafSize:p=1/0,strategy:h,onProgress:d}=s,y=n.primitiveBuffer,_=n.primitiveBufferStride,S=new Float32Array(6),w=!1,E=new Ci;return Hs(t,e,i,E.boundingData,S),A(E,e,i,S),E;function C(x){d&&d((x-o.offset)/o.count)}function A(x,g,b,m=null,F=0){!w&&F>=a&&(w=!0,u&&console.warn(`BVH: Max depth of ${a} reached when generating BVH. Consider increasing maxDepth.`));let I=b>p;if(b<=c&&!I||F>=a)return C(g+b),x.offset=g,x.count=b,x;let T=$u(x.boundingData,m,t,g,b,h),P=T.axis===-1?-1:Ku(y,_,t,g,b,T);if(T.axis===-1||P===g||P===g+b){if(!I)return C(g+b),x.offset=g,x.count=b,x;T.axis=Math.max(0,vr(x.boundingData)),P=g+Math.max(1,Math.floor(b/2))}x.splitAxis=T.axis;let N=new Ci,L=g,D=P-g;x.left=N,Hs(t,L,D,N.boundingData,S),A(N,L,D,S,F+1);let z=new Ci,H=P,X=b-D;return x.right=z,Hs(t,H,X,z.boundingData,S),A(z,H,X,S,F+1),x}}function eh(n,t){let e=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=n.getRootRanges(t.range),s=i[0],o=i[i.length-1],a={offset:s.offset,count:o.offset+o.count-s.offset},u=new Float32Array(6*a.count);u.offset=a.offset,n.computePrimitiveBounds(a.offset,a.count,u),n._roots=i.map(c=>{let p=xy(n,u,c.offset,c.count,t,a),h=Ws(p),d=new e(32*h);return th(0,p,d),d})}var En=class{constructor(t){this._getNewPrimitive=t,this._primitives=[]}getPrimitive(){let t=this._primitives;return t.length===0?this._getNewPrimitive():t.pop()}releasePrimitive(t){this._primitives.push(t)}};var ll=class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let t=[],e=null;this.setBuffer=i=>{e&&t.push(e),e=i,this.float32Array=new Float32Array(i),this.uint16Array=new Uint16Array(i),this.uint32Array=new Uint32Array(i)},this.clearBuffer=()=>{e=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,t.length!==0&&this.setBuffer(t.pop())}}},Mt=new ll;var Tn,Ri,Ii=[],Ys=new En(()=>new qt);function nh(n,t,e,i,s,o){Tn=Ys.getPrimitive(),Ri=Ys.getPrimitive(),Ii.push(Tn,Ri),Mt.setBuffer(n._roots[t]);let a=cl(0,n.geometry,e,i,s,o);Mt.clearBuffer(),Ys.releasePrimitive(Tn),Ys.releasePrimitive(Ri),Ii.pop(),Ii.pop();let u=Ii.length;return u>0&&(Ri=Ii[u-1],Tn=Ii[u-2]),a}function cl(n,t,e,i,s=null,o=0,a=0){let{float32Array:u,uint16Array:c,uint32Array:p}=Mt,h=n*2;if(yt(h,c)){let y=Ct(n,p),_=Nt(h,c);return Ft(n,u,Tn),i(y,_,!1,a,o+n/8,Tn)}else{let P=function(L){let{uint16Array:D,uint32Array:z}=Mt,H=L*2;for(;!yt(H,D);)L=Tt(L),H=L*2;return Ct(L,z)},N=function(L){let{uint16Array:D,uint32Array:z}=Mt,H=L*2;for(;!yt(H,D);)L=At(L,z),H=L*2;return Ct(L,z)+Nt(H,D)},y=Tt(n),_=At(n,p),S=y,w=_,E,C,A,x;if(s&&(A=Tn,x=Ri,Ft(S,u,A),Ft(w,u,x),E=s(A),C=s(x),C<E)){S=_,w=y;let L=E;E=C,C=L,A=x}A||(A=Tn,Ft(S,u,A));let g=yt(S*2,c),b=e(A,g,E,a+1,o+S/8),m;if(b===2){let L=P(S),z=N(S)-L;m=i(L,z,!0,a+1,o+S/8,A)}else m=b&&cl(S,t,e,i,s,o,a+1);if(m)return!0;x=Ri,Ft(w,u,x);let F=yt(w*2,c),I=e(x,F,C,a+1,o+w/8),T;if(I===2){let L=P(w),z=N(w)-L;T=i(L,z,!0,a+1,o+w/8,x)}else T=I&&cl(w,t,e,i,s,o,a+1);return!!T}}var Mr=new Mt.constructor,qs=new Mt.constructor,An=new En(()=>new qt),Li=new qt,Ni=new qt,hl=new qt,fl=new qt,dl=!1;function ih(n,t,e,i){if(dl)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");dl=!0;let s=n._roots,o=t._roots,a,u=0,c=0,p=new ft().copy(e).invert();for(let h=0,d=s.length;h<d;h++){Mr.setBuffer(s[h]),c=0;let y=An.getPrimitive();Ft(0,Mr.float32Array,y),y.applyMatrix4(p);for(let _=0,S=o.length;_<S&&(qs.setBuffer(o[_]),a=Be(0,0,e,p,i,u,c,0,0,y),qs.clearBuffer(),c+=o[_].byteLength/32,!a);_++);if(An.releasePrimitive(y),Mr.clearBuffer(),u+=s[h].byteLength/32,a)break}return dl=!1,a}function Be(n,t,e,i,s,o=0,a=0,u=0,c=0,p=null,h=!1){let d,y;h?(d=qs,y=Mr):(d=Mr,y=qs);let _=d.float32Array,S=d.uint32Array,w=d.uint16Array,E=y.float32Array,C=y.uint32Array,A=y.uint16Array,x=n*2,g=t*2,b=yt(x,w),m=yt(g,A),F=!1;if(m&&b)h?F=s(Ct(t,C),Nt(t*2,A),Ct(n,S),Nt(n*2,w),c,a+t/8,u,o+n/8):F=s(Ct(n,S),Nt(n*2,w),Ct(t,C),Nt(t*2,A),u,o+n/8,c,a+t/8);else if(m){let I=An.getPrimitive();Ft(t,E,I),I.applyMatrix4(e);let T=Tt(n),P=At(n,S);Ft(T,_,Li),Ft(P,_,Ni);let N=I.intersectsBox(Li),L=I.intersectsBox(Ni);F=N&&Be(t,T,i,e,s,a,o,c,u+1,I,!h)||L&&Be(t,P,i,e,s,a,o,c,u+1,I,!h),An.releasePrimitive(I)}else{let I=Tt(t),T=At(t,C);Ft(I,E,hl),Ft(T,E,fl);let P=p.intersectsBox(hl),N=p.intersectsBox(fl);if(P&&N)F=Be(n,I,e,i,s,o,a,u,c+1,p,h)||Be(n,T,e,i,s,o,a,u,c+1,p,h);else if(P)if(b)F=Be(n,I,e,i,s,o,a,u,c+1,p,h);else{let L=An.getPrimitive();L.copy(hl).applyMatrix4(e);let D=Tt(n),z=At(n,S);Ft(D,_,Li),Ft(z,_,Ni);let H=L.intersectsBox(Li),X=L.intersectsBox(Ni);F=H&&Be(I,D,i,e,s,a,o,c,u+1,L,!h)||X&&Be(I,z,i,e,s,a,o,c,u+1,L,!h),An.releasePrimitive(L)}else if(N)if(b)F=Be(n,T,e,i,s,o,a,u,c+1,p,h);else{let L=An.getPrimitive();L.copy(fl).applyMatrix4(e);let D=Tt(n),z=At(n,S);Ft(D,_,Li),Ft(z,_,Ni);let H=L.intersectsBox(Li),X=L.intersectsBox(Ni);F=H&&Be(T,D,i,e,s,a,o,c,u+1,L,!h)||X&&Be(T,z,i,e,s,a,o,c,u+1,L,!h),An.releasePrimitive(L)}}return F}var Zs=new class{constructor(){let n=null,t=null,e=null,i=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(o,a)=>{if(i)throw new Error("BVHTraversalHelper: cannot call setBVH during an active traversal.");this.root=a,this.buffer=n=o._roots[a],this.uint16Array=e=new Uint16Array(n),this.uint32Array=t=new Uint32Array(n)},this.reset=()=>{this.root=null,this.buffer=n=null,this.uint16Array=e=null,this.uint32Array=t=null},this.getRangeStart=o=>{let a=o*2;for(;!yt(a,e);)o=Tt(o),a=o*2;return Ct(o,t)},this.getRangeEnd=o=>{let a=o*2;for(;!yt(a,e);)o=At(o,t),a=o*2;return Ct(o,t)+Nt(a,e)};let s=(o,a,u)=>{let c=a*2,p=yt(c,e);if(!o(u,p,a)&&!p){let d=Tt(a),y=At(a,t);s(o,d,u+1),s(o,y,u+1)}};this.traverseBuffer=o=>{if(i)throw new Error("BVHTraversalHelper: cannot start a traversal during an active traversal.");i=!0;try{s(o,0,0)}finally{i=!1}},this.traverse=o=>{this.traverseBuffer((a,u,c)=>{if(u){let p=c*2,h=t[c+6],d=e[p+14];return o(a,u,new Float32Array(n,c*4,6),h,d)}else{let p=Pi(c,t);return o(a,u,new Float32Array(n,c*4,6),p)}})}}};var rh=new qt,Di=new Float32Array(6),Js=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(t){t={...Vs,...t},"maxLeafSize"in t&&(console.warn('BVH: "maxLeafSize" option has been deprecated. Use "targetLeafSize", instead.'),t={...t,targetLeafSize:t.maxLeafSize}),eh(this,t)}getRootRanges(){throw new Error("BVH: getRootRanges() not implemented")}writePrimitiveBounds(){throw new Error("BVH: writePrimitiveBounds() not implemented")}writePrimitiveRangeBounds(t,e,i,s){let o=1/0,a=1/0,u=1/0,c=-1/0,p=-1/0,h=-1/0;for(let d=t,y=t+e;d<y;d++){this.writePrimitiveBounds(d,Di,0);let[_,S,w,E,C,A]=Di;_<o&&(o=_),E>c&&(c=E),S<a&&(a=S),C>p&&(p=C),w<u&&(u=w),A>h&&(h=A)}return i[s+0]=o,i[s+1]=a,i[s+2]=u,i[s+3]=c,i[s+4]=p,i[s+5]=h,i}computePrimitiveBounds(t,e,i){let s=i.offset||0;for(let o=t,a=t+e;o<a;o++){this.writePrimitiveBounds(o,Di,0);let[u,c,p,h,d,y]=Di,_=(u+h)/2,S=(c+d)/2,w=(p+y)/2,E=(h-u)/2,C=(d-c)/2,A=(y-p)/2,x=(o-s)*6;i[x+0]=_,i[x+1]=E+(Math.abs(_)+E)*Ti,i[x+2]=S,i[x+3]=C+(Math.abs(S)+C)*Ti,i[x+4]=w,i[x+5]=A+(Math.abs(w)+A)*Ti}return i}shiftPrimitiveOffsets(t){let e=this._indirectBuffer;if(e)for(let i=0,s=e.length;i<s;i++)e[i]+=t;else{let i=this._roots;for(let s=0;s<i.length;s++){let o=i[s],a=new Uint32Array(o),u=new Uint16Array(o),c=o.byteLength/32;for(let p=0;p<c;p++){let h=8*p,d=2*h;yt(d,u)&&(a[h+6]+=t)}}}}traverse(t,e=0){Zs.setBVH(this,e),Zs.traverse(t),Zs.reset()}refit(){let t=this._roots;for(let e=0,i=t.length;e<i;e++){let s=t[e],o=new Uint32Array(s),a=new Uint16Array(s),u=new Float32Array(s),c=s.byteLength/32;for(let p=c-1;p>=0;p--){let h=p*8,d=h*2;if(yt(d,a)){let _=Ct(h,o),S=Nt(d,a);this.writePrimitiveRangeBounds(_,S,Di,0),u.set(Di,h)}else{let _=Tt(h),S=At(h,o);for(let w=0;w<3;w++){let E=u[_+w],C=u[_+w+3],A=u[S+w],x=u[S+w+3];u[h+w]=E<A?E:A,u[h+w+3]=C>x?C:x}}}}}getBoundingBox(t){return t.makeEmpty(),this._roots.forEach(i=>{Ft(0,new Float32Array(i),rh),t.union(rh)}),t}shapecast(t){let{boundsTraverseOrder:e,intersectsBounds:i,intersectsRange:s,intersectsPrimitive:o,scratchPrimitive:a,iterate:u}=t;if(s&&o){let d=s;s=(y,_,S,w,E)=>d(y,_,S,w,E)?!0:u(y,_,this,o,S,w,a)}else s||(o?s=(d,y,_,S)=>u(d,y,this,o,_,S,a):s=(d,y,_)=>_);let c=!1,p=0,h=this._roots;for(let d=0,y=h.length;d<y;d++){let _=h[d];if(c=nh(this,d,i,s,e,p),c)break;p+=_.byteLength/32}return c}bvhcast(t,e,i){let{intersectsRanges:s}=i;return ih(this,t,e,s)}};function sh(){return typeof SharedArrayBuffer<"u"}function pl(n){return n.index?n.index.count:n.attributes.position.count}function Pn(n){return pl(n)/3}function vy(n,t=ArrayBuffer){return n>65535?new Uint32Array(new t(4*n)):new Uint16Array(new t(2*n))}function oh(n,t){if(!n.index){let e=n.attributes.position.count,i=t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,s=vy(e,i);n.setIndex(new Pt(s,1));for(let o=0;o<e;o++)s[o]=o}}function Sy(n,t,e){let i=pl(n)/e,s=t||n.drawRange,o=s.start/e,a=(s.start+s.count)/e,u=Math.max(0,o),c=Math.min(i,a)-u;return{offset:Math.floor(u),count:Math.floor(c)}}function My(n,t){return n.groups.map(e=>({offset:e.start/t,count:e.count/t}))}function ml(n,t,e){let i=Sy(n,t,e),s=My(n,e);if(!s.length)return[i];let o=[],a=i.offset,u=i.offset+i.count,c=pl(n)/e,p=[];for(let y of s){let{offset:_,count:S}=y,w=_,E=isFinite(S)?S:c-_,C=_+E;w<u&&C>a&&(p.push({pos:Math.max(a,w),isStart:!0}),p.push({pos:Math.min(u,C),isStart:!1}))}p.sort((y,_)=>y.pos!==_.pos?y.pos-_.pos:y.type==="end"?-1:1);let h=0,d=null;for(let y of p){let _=y.pos;h!==0&&_!==d&&o.push({offset:d,count:_-d}),h+=y.isStart?1:-1,d=_}return o}function by(n,t){let e=n[n.length-1],i=e.offset+e.count>2**16,s=n.reduce((p,h)=>p+h.count,0),o=i?4:2,a=t?new SharedArrayBuffer(s*o):new ArrayBuffer(s*o),u=i?new Uint32Array(a):new Uint16Array(a),c=0;for(let p=0;p<n.length;p++){let{offset:h,count:d}=n[p];for(let y=0;y<d;y++)u[c+y]=h+y;c+=d}return u}var $s=class extends Js{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(t){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(t){}constructor(t,e={}){if(t.isBufferGeometry){if(t.index&&t.index.isInterleavedBufferAttribute)throw new Error("BVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("BVH: Only BufferGeometries are supported.");if(e.useSharedArrayBuffer&&!sh())throw new Error("BVH: SharedArrayBuffer is not available.");super(),this.geometry=t,this.resolvePrimitiveIndex=e.indirect?i=>this._indirectBuffer[i]:i=>i,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,e={...Vs,...e},e[_r]||this.init(e)}init(t){let{geometry:e,primitiveStride:i}=this;if(t.indirect){let s=ml(e,t.range,i),o=by(s,t.useSharedArrayBuffer);this._indirectBuffer=o}else oh(e,t);super.init(t),!e.boundingBox&&t.setBoundingBox&&(e.boundingBox=this.getBoundingBox(new qt))}getRootRanges(t){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:ml(this.geometry,t,this.primitiveStride)}raycastObject3D(){throw new Error("BVH: raycastObject3D() not implemented")}};var Me=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(t,e){let i=1/0,s=-1/0;for(let o=0,a=t.length;o<a;o++){let c=t[o][e];i=c<i?c:i,s=c>s?c:s}this.min=i,this.max=s}setFromPoints(t,e){let i=1/0,s=-1/0;for(let o=0,a=e.length;o<a;o++){let u=e[o],c=t.dot(u);i=c<i?c:i,s=c>s?c:s}this.min=i,this.max=s}isSeparated(t){return this.min>t.max||t.min>this.max}};Me.prototype.setFromBox=(function(){let n=new B;return function(e,i){let s=i.min,o=i.max,a=1/0,u=-1/0;for(let c=0;c<=1;c++)for(let p=0;p<=1;p++)for(let h=0;h<=1;h++){n.x=s.x*c+o.x*(1-c),n.y=s.y*p+o.y*(1-p),n.z=s.z*h+o.z*(1-h);let d=e.dot(n);a=Math.min(d,a),u=Math.max(d,u)}this.min=a,this.max=u}})();var wy=(function(){let n=new B,t=new B,e=new B;return function(s,o,a){let u=s.start,c=n,p=o.start,h=t;e.subVectors(u,p),n.subVectors(s.end,s.start),t.subVectors(o.end,o.start);let d=e.dot(h),y=h.dot(c),_=h.dot(h),S=e.dot(c),E=c.dot(c)*_-y*y,C,A;E!==0?C=(d*y-S*_)/E:C=0,A=(d+C*y)/_,a.x=C,a.y=A}})(),br=(function(){let n=new K,t=new B,e=new B;return function(s,o,a,u){wy(s,o,n);let c=n.x,p=n.y;if(c>=0&&c<=1&&p>=0&&p<=1){s.at(c,a),o.at(p,u);return}else if(c>=0&&c<=1){p<0?o.at(0,u):o.at(1,u),s.closestPointToPoint(u,!0,a);return}else if(p>=0&&p<=1){c<0?s.at(0,a):s.at(1,a),o.closestPointToPoint(a,!0,u);return}else{let h;c<0?h=s.start:h=s.end;let d;p<0?d=o.start:d=o.end;let y=t,_=e;if(s.closestPointToPoint(d,!0,t),o.closestPointToPoint(h,!0,e),y.distanceToSquared(d)<=_.distanceToSquared(h)){a.copy(y),u.copy(d);return}else{a.copy(h),u.copy(_);return}}}})(),ah=(function(){let n=new B,t=new B,e=new Ie,i=new Lt;return function(o,a){let{radius:u,center:c}=o,{a:p,b:h,c:d}=a;if(i.start=p,i.end=h,i.closestPointToPoint(c,!0,n).distanceTo(c)<=u||(i.start=p,i.end=d,i.closestPointToPoint(c,!0,n).distanceTo(c)<=u)||(i.start=h,i.end=d,i.closestPointToPoint(c,!0,n).distanceTo(c)<=u))return!0;let w=a.getPlane(e);if(Math.abs(w.distanceToPoint(c))<=u){let C=w.projectPoint(c,t);if(a.containsPoint(C))return!0}return!1}})();var Ey=["x","y","z"],ln=1e-15,lh=ln*ln;function Le(n){return Math.abs(n)<ln}var Kt=class extends Ot{constructor(...t){super(...t),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new B),this.satBounds=new Array(4).fill().map(()=>new Me),this.points=[this.a,this.b,this.c],this.plane=new Ie,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new Lt,this.needsUpdate=!0}intersectsSphere(t){return ah(t,this)}update(){let t=this.a,e=this.b,i=this.c,s=this.points,o=this.satAxes,a=this.satBounds,u=o[0],c=a[0];this.getNormal(u),c.setFromPoints(u,s);let p=o[1],h=a[1];p.subVectors(t,e),h.setFromPoints(p,s);let d=o[2],y=a[2];d.subVectors(e,i),y.setFromPoints(d,s);let _=o[3],S=a[3];_.subVectors(i,t),S.setFromPoints(_,s);let w=p.length(),E=d.length(),C=_.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,w<ln?E<ln||C<ln?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(i)):E<ln?C<ln?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(t)):C<ln&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(i),this.degenerateSegment.end.copy(e)),this.plane.setFromNormalAndCoplanarPoint(u,t),this.needsUpdate=!1}};Kt.prototype.closestPointToSegment=(function(){let n=new B,t=new B,e=new Lt;return function(s,o=null,a=null){let{start:u,end:c}=s,p=this.points,h,d=1/0;for(let y=0;y<3;y++){let _=(y+1)%3;e.start.copy(p[y]),e.end.copy(p[_]),br(e,s,n,t),h=n.distanceToSquared(t),h<d&&(d=h,o&&o.copy(n),a&&a.copy(t))}return this.closestPointToPoint(u,n),h=u.distanceToSquared(n),h<d&&(d=h,o&&o.copy(n),a&&a.copy(u)),this.closestPointToPoint(c,n),h=c.distanceToSquared(n),h<d&&(d=h,o&&o.copy(n),a&&a.copy(c)),Math.sqrt(d)}})();Kt.prototype.intersectsTriangle=(function(){let n=new Kt,t=new Me,e=new Me,i=new B,s=new B,o=new B,a=new B,u=new Lt,c=new Lt,p=new B,h=new K,d=new K;function y(x,g,b,m){let F=i;!x.isDegenerateIntoPoint&&!x.isDegenerateIntoSegment?F.copy(x.plane.normal):F.copy(g.plane.normal);let I=x.satBounds,T=x.satAxes;for(let L=1;L<4;L++){let D=I[L],z=T[L];if(t.setFromPoints(z,g.points),D.isSeparated(t)||(a.copy(F).cross(z),t.setFromPoints(a,x.points),e.setFromPoints(a,g.points),t.isSeparated(e)))return!1}let P=g.satBounds,N=g.satAxes;for(let L=1;L<4;L++){let D=P[L],z=N[L];if(t.setFromPoints(z,x.points),D.isSeparated(t)||(a.crossVectors(F,z),t.setFromPoints(a,x.points),e.setFromPoints(a,g.points),t.isSeparated(e)))return!1}return b&&(m||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),b.start.set(0,0,0),b.end.set(0,0,0)),!0}function _(x,g,b,m,F,I,T,P,N,L,D){let z=T/(T-P);L.x=m+(F-m)*z,D.start.subVectors(g,x).multiplyScalar(z).add(x),z=T/(T-N),L.y=m+(I-m)*z,D.end.subVectors(b,x).multiplyScalar(z).add(x)}function S(x,g,b,m,F,I,T,P,N,L,D){if(F>0)_(x.c,x.a,x.b,m,g,b,N,T,P,L,D);else if(I>0)_(x.b,x.a,x.c,b,g,m,P,T,N,L,D);else if(P*N>0||T!=0)_(x.a,x.b,x.c,g,b,m,T,P,N,L,D);else if(P!=0)_(x.b,x.a,x.c,b,g,m,P,T,N,L,D);else if(N!=0)_(x.c,x.a,x.b,m,g,b,N,T,P,L,D);else return!0;return!1}function w(x,g,b,m){let F=g.degenerateSegment,I=x.plane.distanceToPoint(F.start),T=x.plane.distanceToPoint(F.end);return Le(I)?Le(T)?y(x,g,b,m):(b&&(b.start.copy(F.start),b.end.copy(F.start)),x.containsPoint(F.start)):Le(T)?(b&&(b.start.copy(F.end),b.end.copy(F.end)),x.containsPoint(F.end)):x.plane.intersectLine(F,i)!=null?(b&&(b.start.copy(i),b.end.copy(i)),x.containsPoint(i)):!1}function E(x,g,b){let m=g.a;return Le(x.plane.distanceToPoint(m))&&x.containsPoint(m)?(b&&(b.start.copy(m),b.end.copy(m)),!0):!1}function C(x,g,b){let m=x.degenerateSegment,F=g.a;return m.closestPointToPoint(F,!0,i),F.distanceToSquared(i)<lh?(b&&(b.start.copy(F),b.end.copy(F)),!0):!1}function A(x,g,b,m){if(x.isDegenerateIntoSegment)if(g.isDegenerateIntoSegment){let F=x.degenerateSegment,I=g.degenerateSegment,T=s,P=o;F.delta(T),I.delta(P);let N=i.subVectors(I.start,F.start),L=T.x*P.y-T.y*P.x;if(Le(L))return!1;let D=(N.x*P.y-N.y*P.x)/L,z=-(T.x*N.y-T.y*N.x)/L;if(D<0||D>1||z<0||z>1)return!1;let H=F.start.z+T.z*D,X=I.start.z+P.z*z;return Le(H-X)?(b&&(b.start.copy(F.start).addScaledVector(T,D),b.end.copy(F.start).addScaledVector(T,D)),!0):!1}else return g.isDegenerateIntoPoint?C(x,g,b):w(g,x,b,m);else{if(x.isDegenerateIntoPoint)return g.isDegenerateIntoPoint?g.a.distanceToSquared(x.a)<lh?(b&&(b.start.copy(x.a),b.end.copy(x.a)),!0):!1:g.isDegenerateIntoSegment?C(g,x,b):E(g,x,b);if(g.isDegenerateIntoPoint)return E(x,g,b);if(g.isDegenerateIntoSegment)return w(x,g,b,m)}}return function(g,b=null,m=!1){this.needsUpdate&&this.update(),g.isExtendedTriangle?g.needsUpdate&&g.update():(n.copy(g),n.update(),g=n);let F=A(this,g,b,m);if(F!==void 0)return F;let I=this.plane,T=g.plane,P=T.distanceToPoint(this.a),N=T.distanceToPoint(this.b),L=T.distanceToPoint(this.c);Le(P)&&(P=0),Le(N)&&(N=0),Le(L)&&(L=0);let D=P*N,z=P*L;if(D>0&&z>0)return!1;let H=I.distanceToPoint(g.a),X=I.distanceToPoint(g.b),Y=I.distanceToPoint(g.c);Le(H)&&(H=0),Le(X)&&(X=0),Le(Y)&&(Y=0);let q=H*X,J=H*Y;if(q>0&&J>0)return!1;s.copy(I.normal),o.copy(T.normal);let lt=s.cross(o),j=0,tt=Math.abs(lt.x),rt=Math.abs(lt.y);rt>tt&&(tt=rt,j=1),Math.abs(lt.z)>tt&&(j=2);let et=Ey[j],wt=this.a[et],ht=this.b[et],ct=this.c[et],nt=g.a[et],ot=g.b[et],st=g.c[et];if(S(this,wt,ht,ct,D,z,P,N,L,h,u))return y(this,g,b,m);if(S(g,nt,ot,st,q,J,H,X,Y,d,c))return y(this,g,b,m);if(h.y<h.x){let $t=h.y;h.y=h.x,h.x=$t,p.copy(u.start),u.start.copy(u.end),u.end.copy(p)}if(d.y<d.x){let $t=d.y;d.y=d.x,d.x=$t,p.copy(c.start),c.start.copy(c.end),c.end.copy(p)}return h.y<d.x||d.y<h.x?!1:(b&&(d.x>h.x?b.start.copy(c.start):b.start.copy(u.start),d.y<h.y?b.end.copy(c.end):b.end.copy(u.end)),!0)}})();Kt.prototype.distanceToPoint=(function(){let n=new B;return function(e){return this.closestPointToPoint(e,n),e.distanceTo(n)}})();Kt.prototype.distanceToTriangle=(function(){let n=new B,t=new B,e=["a","b","c"],i=new Lt,s=new Lt;return function(a,u=null,c=null){let p=u||c?i:null;if(this.intersectsTriangle(a,p,!0))return(u||c)&&(u&&p.getCenter(u),c&&p.getCenter(c)),0;let h=1/0;for(let d=0;d<3;d++){let y,_=e[d],S=a[_];this.closestPointToPoint(S,n),y=S.distanceToSquared(n),y<h&&(h=y,u&&u.copy(n),c&&c.copy(S));let w=this[_];a.closestPointToPoint(w,n),y=w.distanceToSquared(n),y<h&&(h=y,u&&u.copy(w),c&&c.copy(n))}for(let d=0;d<3;d++){let y=e[d],_=e[(d+1)%3];i.set(this[y],this[_]);for(let S=0;S<3;S++){let w=e[S],E=e[(S+1)%3];s.set(a[w],a[E]),br(i,s,n,t);let C=n.distanceToSquared(t);C<h&&(h=C,u&&u.copy(n),c&&c.copy(t))}}return Math.sqrt(h)}})();var jt=class{constructor(t,e,i){this.isOrientedBox=!0,this.min=new B,this.max=new B,this.matrix=new ft,this.invMatrix=new ft,this.points=new Array(8).fill().map(()=>new B),this.satAxes=new Array(3).fill().map(()=>new B),this.satBounds=new Array(3).fill().map(()=>new Me),this.alignedSatBounds=new Array(3).fill().map(()=>new Me),this.needsUpdate=!1,t&&this.min.copy(t),e&&this.max.copy(e),i&&this.matrix.copy(i)}set(t,e,i){this.min.copy(t),this.max.copy(e),this.matrix.copy(i),this.needsUpdate=!0}copy(t){this.min.copy(t.min),this.max.copy(t.max),this.matrix.copy(t.matrix),this.needsUpdate=!0}};jt.prototype.update=(function(){return function(){let t=this.matrix,e=this.min,i=this.max,s=this.points;for(let p=0;p<=1;p++)for(let h=0;h<=1;h++)for(let d=0;d<=1;d++){let y=1*p|2*h|4*d,_=s[y];_.x=p?i.x:e.x,_.y=h?i.y:e.y,_.z=d?i.z:e.z,_.applyMatrix4(t)}let o=this.satBounds,a=this.satAxes,u=s[0];for(let p=0;p<3;p++){let h=a[p],d=o[p],y=1<<p,_=s[y];h.subVectors(u,_),d.setFromPoints(h,s)}let c=this.alignedSatBounds;c[0].setFromPointsField(s,"x"),c[1].setFromPointsField(s,"y"),c[2].setFromPointsField(s,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})();jt.prototype.intersectsBox=(function(){let n=new Me;return function(e){this.needsUpdate&&this.update();let i=e.min,s=e.max,o=this.satBounds,a=this.satAxes,u=this.alignedSatBounds;if(n.min=i.x,n.max=s.x,u[0].isSeparated(n)||(n.min=i.y,n.max=s.y,u[1].isSeparated(n))||(n.min=i.z,n.max=s.z,u[2].isSeparated(n)))return!1;for(let c=0;c<3;c++){let p=a[c],h=o[c];if(n.setFromBox(p,e),h.isSeparated(n))return!1}return!0}})();jt.prototype.intersectsTriangle=(function(){let n=new Kt,t=new Array(3),e=new Me,i=new Me,s=new B;return function(a){this.needsUpdate&&this.update(),a.isExtendedTriangle?a.needsUpdate&&a.update():(n.copy(a),n.update(),a=n);let u=this.satBounds,c=this.satAxes;t[0]=a.a,t[1]=a.b,t[2]=a.c;for(let y=0;y<3;y++){let _=u[y],S=c[y];if(e.setFromPoints(S,t),_.isSeparated(e))return!1}let p=a.satBounds,h=a.satAxes,d=this.points;for(let y=0;y<3;y++){let _=p[y],S=h[y];if(e.setFromPoints(S,d),_.isSeparated(e))return!1}for(let y=0;y<3;y++){let _=c[y];for(let S=0;S<4;S++){let w=h[S];if(s.crossVectors(_,w),e.setFromPoints(s,t),i.setFromPoints(s,d),e.isSeparated(i))return!1}}return!0}})();jt.prototype.closestPointToPoint=(function(){return function(t,e){return this.needsUpdate&&this.update(),e.copy(t).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),e}})();jt.prototype.distanceToPoint=(function(){let n=new B;return function(e){return this.closestPointToPoint(e,n),e.distanceTo(n)}})();jt.prototype.distanceToBox=(function(){let n=["x","y","z"],t=new Array(12).fill().map(()=>new Lt),e=new Array(12).fill().map(()=>new Lt),i=new B,s=new B;return function(a,u=0,c=null,p=null){if(this.needsUpdate&&this.update(),this.intersectsBox(a))return(c||p)&&(a.getCenter(s),this.closestPointToPoint(s,i),a.closestPointToPoint(i,s),c&&c.copy(i),p&&p.copy(s)),0;let h=u*u,d=a.min,y=a.max,_=this.points,S=1/0;for(let E=0;E<8;E++){let C=_[E];s.copy(C).clamp(d,y);let A=C.distanceToSquared(s);if(A<S&&(S=A,c&&c.copy(C),p&&p.copy(s),A<h))return Math.sqrt(A)}let w=0;for(let E=0;E<3;E++)for(let C=0;C<=1;C++)for(let A=0;A<=1;A++){let x=(E+1)%3,g=(E+2)%3,b=C<<x|A<<g,m=1<<E|C<<x|A<<g,F=_[b],I=_[m];t[w].set(F,I);let P=n[E],N=n[x],L=n[g],D=e[w],z=D.start,H=D.end;z[P]=d[P],z[N]=C?d[N]:y[N],z[L]=A?d[L]:y[N],H[P]=y[P],H[N]=C?d[N]:y[N],H[L]=A?d[L]:y[N],w++}for(let E=0;E<=1;E++)for(let C=0;C<=1;C++)for(let A=0;A<=1;A++){s.x=E?y.x:d.x,s.y=C?y.y:d.y,s.z=A?y.z:d.z,this.closestPointToPoint(s,i);let x=s.distanceToSquared(i);if(x<S&&(S=x,c&&c.copy(i),p&&p.copy(s),x<h))return Math.sqrt(x)}for(let E=0;E<12;E++){let C=t[E];for(let A=0;A<12;A++){let x=e[A];br(C,x,i,s);let g=i.distanceToSquared(s);if(g<S&&(S=g,c&&c.copy(i),p&&p.copy(s),g<h))return Math.sqrt(g)}}return Math.sqrt(S)}})();var gl=class extends En{constructor(){super(()=>new Kt)}},fe=new gl;var wr=new B,yl=new B;function ch(n,t,e={},i=0,s=1/0){let o=i*i,a=s*s,u=1/0,c=null;if(n.shapecast({boundsTraverseOrder:h=>(wr.copy(t).clamp(h.min,h.max),wr.distanceToSquared(t)),intersectsBounds:(h,d,y)=>y<u&&y<a,intersectsTriangle:(h,d)=>{h.closestPointToPoint(t,wr);let y=t.distanceToSquared(wr);return y<u&&(yl.copy(wr),u=y,c=d),y<o}}),u===1/0)return null;let p=Math.sqrt(u);return e.point?e.point.copy(yl):e.point=yl.clone(),e.distance=p,e.faceIndex=c,e}var Ks=parseInt("186")>=169,Ty=parseInt("186")<=161,Gn=new B,Xn=new B,Wn=new B,js=new K,Qs=new K,to=new K,uh=new B,hh=new B,fh=new B,Er=new B;function Ay(n,t,e,i,s,o,a,u){let c;if(o===Is?c=n.intersectTriangle(i,e,t,!0,s):c=n.intersectTriangle(t,e,i,o!==gr,s),c===null)return null;let p=n.origin.distanceTo(s);return p<a||p>u?null:{distance:p,point:s.clone()}}function dh(n,t,e,i,s,o,a,u,c,p,h){Gn.fromBufferAttribute(t,o),Xn.fromBufferAttribute(t,a),Wn.fromBufferAttribute(t,u);let d=Ay(n,Gn,Xn,Wn,Er,c,p,h);if(d){if(i){js.fromBufferAttribute(i,o),Qs.fromBufferAttribute(i,a),to.fromBufferAttribute(i,u),d.uv=new K;let _=Ot.getInterpolation(Er,Gn,Xn,Wn,js,Qs,to,d.uv);Ks||(d.uv=_)}if(s){js.fromBufferAttribute(s,o),Qs.fromBufferAttribute(s,a),to.fromBufferAttribute(s,u),d.uv1=new K;let _=Ot.getInterpolation(Er,Gn,Xn,Wn,js,Qs,to,d.uv1);Ks||(d.uv1=_),Ty&&(d.uv2=d.uv1)}if(e){uh.fromBufferAttribute(e,o),hh.fromBufferAttribute(e,a),fh.fromBufferAttribute(e,u),d.normal=new B;let _=Ot.getInterpolation(Er,Gn,Xn,Wn,uh,hh,fh,d.normal);d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1),Ks||(d.normal=_)}let y={a:o,b:a,c:u,normal:new B,materialIndex:0};if(Ot.getNormal(Gn,Xn,Wn,y.normal),d.face=y,d.faceIndex=o,Ks){let _=new B;Ot.getBarycoord(Er,Gn,Xn,Wn,_),d.barycoord=_}}return d}function ph(n){return n&&n.isMaterial?n.side:n}function Oi(n,t,e,i,s,o,a){let u=i*3,c=u+0,p=u+1,h=u+2,{index:d,groups:y}=n;n.index&&(c=d.getX(c),p=d.getX(p),h=d.getX(h));let{position:_,normal:S,uv:w,uv1:E}=n.attributes;if(Array.isArray(t)){let C=i*3;for(let A=0,x=y.length;A<x;A++){let{start:g,count:b,materialIndex:m}=y[A];if(C>=g&&C<g+b){let F=ph(t[m]),I=dh(e,_,S,w,E,c,p,h,F,o,a);if(I)if(I.faceIndex=i,I.face.materialIndex=m,s)s.push(I);else return I}}}else{let C=ph(t),A=dh(e,_,S,w,E,c,p,h,C,o,a);if(A)if(A.faceIndex=i,A.face.materialIndex=0,s)s.push(A);else return A}return null}function Bt(n,t,e,i){let s=n.a,o=n.b,a=n.c,u=t,c=t+1,p=t+2;e&&(u=e.getX(u),c=e.getX(c),p=e.getX(p)),s.x=i.getX(u),s.y=i.getY(u),s.z=i.getZ(u),o.x=i.getX(c),o.y=i.getY(c),o.z=i.getZ(c),a.x=i.getX(p),a.y=i.getY(p),a.z=i.getZ(p)}function mh(n,t,e,i,s,o,a,u){let{geometry:c,_indirectBuffer:p}=n;for(let h=i,d=i+s;h<d;h++)Oi(c,t,e,h,o,a,u)}function gh(n,t,e,i,s,o,a){let{geometry:u,_indirectBuffer:c}=n,p=1/0,h=null;for(let d=i,y=i+s;d<y;d++){let _;_=Oi(u,t,e,d,null,o,a),_&&_.distance<p&&(h=_,p=_.distance)}return h}function yh(n,t,e,i,s,o,a){let{geometry:u}=e,{index:c}=u,p=u.attributes.position;for(let h=n,d=t+n;h<d;h++){let y;if(y=h,Bt(a,y*3,c,p),a.needsUpdate=!0,i(a,y,s,o))return!0}return!1}function xh(n,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=n.geometry,i=e.index?e.index.array:null,s=e.attributes.position,o,a,u,c,p=0,h=n._roots;for(let y=0,_=h.length;y<_;y++)o=h[y],a=new Uint32Array(o),u=new Uint16Array(o),c=new Float32Array(o),d(0,p),p+=o.byteLength;function d(y,_,S=!1){let w=y*2;if(yt(w,u)){let E=Ct(y,a),C=Nt(w,u),A=1/0,x=1/0,g=1/0,b=-1/0,m=-1/0,F=-1/0;for(let I=3*E,T=3*(E+C);I<T;I++){let P=i[I],N=s.getX(P),L=s.getY(P),D=s.getZ(P);N<A&&(A=N),N>b&&(b=N),L<x&&(x=L),L>m&&(m=L),D<g&&(g=D),D>F&&(F=D)}return c[y+0]!==A||c[y+1]!==x||c[y+2]!==g||c[y+3]!==b||c[y+4]!==m||c[y+5]!==F?(c[y+0]=A,c[y+1]=x,c[y+2]=g,c[y+3]=b,c[y+4]=m,c[y+5]=F,!0):!1}else{let E=Tt(y),C=At(y,a),A=S,x=!1,g=!1;if(t){if(!A){let P=E/8+_/32,N=C/8+_/32;x=t.has(P),g=t.has(N),A=!x&&!g}}else x=!0,g=!0;let b=A||x,m=A||g,F=!1;b&&(F=d(E,_,A));let I=!1;m&&(I=d(C,_,A));let T=F||I;if(T)for(let P=0;P<3;P++){let N=E+P,L=C+P,D=c[N],z=c[N+3],H=c[L],X=c[L+3];c[y+P]=D<H?D:H,c[y+P+3]=z>X?z:X}return T}}}function Ne(n,t,e,i,s){let o,a,u,c,p,h,d=1/e.direction.x,y=1/e.direction.y,_=1/e.direction.z,S=e.origin.x,w=e.origin.y,E=e.origin.z,C=t[n],A=t[n+3],x=t[n+1],g=t[n+3+1],b=t[n+2],m=t[n+3+2];return d>=0?(o=(C-S)*d,a=(A-S)*d):(o=(A-S)*d,a=(C-S)*d),y>=0?(u=(x-w)*y,c=(g-w)*y):(u=(g-w)*y,c=(x-w)*y),o>c||u>a||((u>o||isNaN(o))&&(o=u),(c<a||isNaN(a))&&(a=c),_>=0?(p=(b-E)*_,h=(m-E)*_):(p=(m-E)*_,h=(b-E)*_),o>h||p>a)?!1:((p>o||o!==o)&&(o=p),(h<a||a!==a)&&(a=h),o<=s&&a>=i)}function _h(n,t,e,i,s,o,a,u){let{geometry:c,_indirectBuffer:p}=n;for(let h=i,d=i+s;h<d;h++){let y=p?p[h]:h;Oi(c,t,e,y,o,a,u)}}function vh(n,t,e,i,s,o,a){let{geometry:u,_indirectBuffer:c}=n,p=1/0,h=null;for(let d=i,y=i+s;d<y;d++){let _;_=Oi(u,t,e,c?c[d]:d,null,o,a),_&&_.distance<p&&(h=_,p=_.distance)}return h}function Sh(n,t,e,i,s,o,a){let{geometry:u}=e,{index:c}=u,p=u.attributes.position;for(let h=n,d=t+n;h<d;h++){let y;if(y=e.resolveTriangleIndex(h),Bt(a,y*3,c,p),a.needsUpdate=!0,i(a,y,s,o))return!0}return!1}function Mh(n,t,e,i,s,o,a){Mt.setBuffer(n._roots[t]),xl(0,n,e,i,s,o,a),Mt.clearBuffer()}function xl(n,t,e,i,s,o,a){let{float32Array:u,uint16Array:c,uint32Array:p}=Mt,h=n*2;if(yt(h,c)){let y=Ct(n,p),_=Nt(h,c);mh(t,e,i,y,_,s,o,a)}else{let y=Tt(n);Ne(y,u,i,o,a)&&xl(y,t,e,i,s,o,a);let _=At(n,p);Ne(_,u,i,o,a)&&xl(_,t,e,i,s,o,a)}}var Py=["x","y","z"];function bh(n,t,e,i,s,o){Mt.setBuffer(n._roots[t]);let a=_l(0,n,e,i,s,o);return Mt.clearBuffer(),a}function _l(n,t,e,i,s,o){let{float32Array:a,uint16Array:u,uint32Array:c}=Mt,p=n*2;if(yt(p,u)){let d=Ct(n,c),y=Nt(p,u);return gh(t,e,i,d,y,s,o)}else{let d=Pi(n,c),y=Py[d],S=i.direction[y]>=0,w,E;S?(w=Tt(n),E=At(n,c)):(w=At(n,c),E=Tt(n));let A=Ne(w,a,i,s,o)?_l(w,t,e,i,s,o):null;if(A){let b=A.point[y];if(S?b<=a[E+d]:b>=a[E+d+3])return A}let g=Ne(E,a,i,s,o)?_l(E,t,e,i,s,o):null;return A&&g?A.distance<=g.distance?A:g:A||g||null}}var eo=new qt,Fi=new Kt,Bi=new Kt,Tr=new ft,wh=new jt,no=new jt;function Eh(n,t,e,i){Mt.setBuffer(n._roots[t]);let s=vl(0,n,e,i);return Mt.clearBuffer(),s}function vl(n,t,e,i,s=null){let{float32Array:o,uint16Array:a,uint32Array:u}=Mt,c=n*2;if(s===null&&(e.boundingBox||e.computeBoundingBox(),wh.set(e.boundingBox.min,e.boundingBox.max,i),s=wh),yt(c,a)){let h=t.geometry,d=h.index,y=h.attributes.position,_=e.index,S=e.attributes.position,w=Ct(n,u),E=Nt(c,a);if(Tr.copy(i).invert(),e.boundsTree)return Ft(n,o,no),no.matrix.copy(Tr),no.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:A=>no.intersectsBox(A),intersectsTriangle:A=>{A.a.applyMatrix4(i),A.b.applyMatrix4(i),A.c.applyMatrix4(i),A.needsUpdate=!0;for(let x=w*3,g=(E+w)*3;x<g;x+=3)if(Bt(Bi,x,d,y),Bi.needsUpdate=!0,A.intersectsTriangle(Bi))return!0;return!1}});{let C=Pn(e);for(let A=w*3,x=(E+w)*3;A<x;A+=3){Bt(Fi,A,d,y),Fi.a.applyMatrix4(Tr),Fi.b.applyMatrix4(Tr),Fi.c.applyMatrix4(Tr),Fi.needsUpdate=!0;for(let g=0,b=C*3;g<b;g+=3)if(Bt(Bi,g,_,S),Bi.needsUpdate=!0,Fi.intersectsTriangle(Bi))return!0}}}else{let h=Tt(n),d=At(n,u);return Ft(h,o,eo),!!(s.intersectsBox(eo)&&vl(h,t,e,i,s)||(Ft(d,o,eo),s.intersectsBox(eo)&&vl(d,t,e,i,s)))}}var io=new ft,Sl=new jt,Ar=new jt,Cy=new B,Iy=new B,Ry=new B,Ly=new B;function Th(n,t,e,i={},s={},o=0,a=1/0){t.boundingBox||t.computeBoundingBox(),Sl.set(t.boundingBox.min,t.boundingBox.max,e),Sl.needsUpdate=!0;let u=n.geometry,c=u.attributes.position,p=u.index,h=t.attributes.position,d=t.index,y=fe.getPrimitive(),_=fe.getPrimitive(),S=Cy,w=Iy,E=null,C=null;s&&(E=Ry,C=Ly);let A=1/0,x=null,g=null;return io.copy(e).invert(),Ar.matrix.copy(io),n.shapecast({boundsTraverseOrder:b=>Sl.distanceToBox(b),intersectsBounds:(b,m,F)=>F<A&&F<a?(m&&(Ar.min.copy(b.min),Ar.max.copy(b.max),Ar.needsUpdate=!0),!0):!1,intersectsRange:(b,m)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:I=>Ar.distanceToBox(I),intersectsBounds:(I,T,P)=>P<A&&P<a,intersectsRange:(I,T)=>{for(let P=I,N=I+T;P<N;P++){Bt(_,3*P,d,h),_.a.applyMatrix4(e),_.b.applyMatrix4(e),_.c.applyMatrix4(e),_.needsUpdate=!0;for(let L=b,D=b+m;L<D;L++){Bt(y,3*L,p,c),y.needsUpdate=!0;let z=y.distanceToTriangle(_,S,E);if(z<A&&(w.copy(S),C&&C.copy(E),A=z,x=L,g=P),z<o)return!0}}}});{let F=Pn(t);for(let I=0,T=F;I<T;I++){Bt(_,3*I,d,h),_.a.applyMatrix4(e),_.b.applyMatrix4(e),_.c.applyMatrix4(e),_.needsUpdate=!0;for(let P=b,N=b+m;P<N;P++){Bt(y,3*P,p,c),y.needsUpdate=!0;let L=y.distanceToTriangle(_,S,E);if(L<A&&(w.copy(S),C&&C.copy(E),A=L,x=P,g=I),L<o)return!0}}}}}),fe.releasePrimitive(y),fe.releasePrimitive(_),A===1/0?null:(i.point?i.point.copy(w):i.point=w.clone(),i.distance=A,i.faceIndex=x,s&&(s.point?s.point.copy(C):s.point=C.clone(),s.point.applyMatrix4(io),w.applyMatrix4(io),s.distance=w.sub(s.point).length(),s.faceIndex=g),i)}function Ah(n,t=null){t&&Array.isArray(t)&&(t=new Set(t));let e=n.geometry,i=e.index?e.index.array:null,s=e.attributes.position,o,a,u,c,p=0,h=n._roots;for(let y=0,_=h.length;y<_;y++)o=h[y],a=new Uint32Array(o),u=new Uint16Array(o),c=new Float32Array(o),d(0,p),p+=o.byteLength;function d(y,_,S=!1){let w=y*2;if(yt(w,u)){let E=Ct(y,a),C=Nt(w,u),A=1/0,x=1/0,g=1/0,b=-1/0,m=-1/0,F=-1/0;for(let I=E,T=E+C;I<T;I++){let P=3*n.resolveTriangleIndex(I);for(let N=0;N<3;N++){let L=P+N;L=i?i[L]:L;let D=s.getX(L),z=s.getY(L),H=s.getZ(L);D<A&&(A=D),D>b&&(b=D),z<x&&(x=z),z>m&&(m=z),H<g&&(g=H),H>F&&(F=H)}}return c[y+0]!==A||c[y+1]!==x||c[y+2]!==g||c[y+3]!==b||c[y+4]!==m||c[y+5]!==F?(c[y+0]=A,c[y+1]=x,c[y+2]=g,c[y+3]=b,c[y+4]=m,c[y+5]=F,!0):!1}else{let E=Tt(y),C=At(y,a),A=S,x=!1,g=!1;if(t){if(!A){let P=E/8+_/32,N=C/8+_/32;x=t.has(P),g=t.has(N),A=!x&&!g}}else x=!0,g=!0;let b=A||x,m=A||g,F=!1;b&&(F=d(E,_,A));let I=!1;m&&(I=d(C,_,A));let T=F||I;if(T)for(let P=0;P<3;P++){let N=E+P,L=C+P,D=c[N],z=c[N+3],H=c[L],X=c[L+3];c[y+P]=D<H?D:H,c[y+P+3]=z>X?z:X}return T}}}function Ph(n,t,e,i,s,o,a){Mt.setBuffer(n._roots[t]),Ml(0,n,e,i,s,o,a),Mt.clearBuffer()}function Ml(n,t,e,i,s,o,a){let{float32Array:u,uint16Array:c,uint32Array:p}=Mt,h=n*2;if(yt(h,c)){let y=Ct(n,p),_=Nt(h,c);_h(t,e,i,y,_,s,o,a)}else{let y=Tt(n);Ne(y,u,i,o,a)&&Ml(y,t,e,i,s,o,a);let _=At(n,p);Ne(_,u,i,o,a)&&Ml(_,t,e,i,s,o,a)}}var Ny=["x","y","z"];function Ch(n,t,e,i,s,o){Mt.setBuffer(n._roots[t]);let a=bl(0,n,e,i,s,o);return Mt.clearBuffer(),a}function bl(n,t,e,i,s,o){let{float32Array:a,uint16Array:u,uint32Array:c}=Mt,p=n*2;if(yt(p,u)){let d=Ct(n,c),y=Nt(p,u);return vh(t,e,i,d,y,s,o)}else{let d=Pi(n,c),y=Ny[d],S=i.direction[y]>=0,w,E;S?(w=Tt(n),E=At(n,c)):(w=At(n,c),E=Tt(n));let A=Ne(w,a,i,s,o)?bl(w,t,e,i,s,o):null;if(A){let b=A.point[y];if(S?b<=a[E+d]:b>=a[E+d+3])return A}let g=Ne(E,a,i,s,o)?bl(E,t,e,i,s,o):null;return A&&g?A.distance<=g.distance?A:g:A||g||null}}var ro=new qt,Ui=new Kt,ki=new Kt,Pr=new ft,Ih=new jt,so=new jt;function Rh(n,t,e,i){Mt.setBuffer(n._roots[t]);let s=wl(0,n,e,i);return Mt.clearBuffer(),s}function wl(n,t,e,i,s=null){let{float32Array:o,uint16Array:a,uint32Array:u}=Mt,c=n*2;if(s===null&&(e.boundingBox||e.computeBoundingBox(),Ih.set(e.boundingBox.min,e.boundingBox.max,i),s=Ih),yt(c,a)){let h=t.geometry,d=h.index,y=h.attributes.position,_=e.index,S=e.attributes.position,w=Ct(n,u),E=Nt(c,a);if(Pr.copy(i).invert(),e.boundsTree)return Ft(n,o,so),so.matrix.copy(Pr),so.needsUpdate=!0,e.boundsTree.shapecast({intersectsBounds:A=>so.intersectsBox(A),intersectsTriangle:A=>{A.a.applyMatrix4(i),A.b.applyMatrix4(i),A.c.applyMatrix4(i),A.needsUpdate=!0;for(let x=w,g=E+w;x<g;x++)if(Bt(ki,3*t.resolveTriangleIndex(x),d,y),ki.needsUpdate=!0,A.intersectsTriangle(ki))return!0;return!1}});{let C=Pn(e);for(let A=w,x=E+w;A<x;A++){let g=t.resolveTriangleIndex(A);Bt(Ui,3*g,d,y),Ui.a.applyMatrix4(Pr),Ui.b.applyMatrix4(Pr),Ui.c.applyMatrix4(Pr),Ui.needsUpdate=!0;for(let b=0,m=C*3;b<m;b+=3)if(Bt(ki,b,_,S),ki.needsUpdate=!0,Ui.intersectsTriangle(ki))return!0}}}else{let h=Tt(n),d=At(n,u);return Ft(h,o,ro),!!(s.intersectsBox(ro)&&wl(h,t,e,i,s)||(Ft(d,o,ro),s.intersectsBox(ro)&&wl(d,t,e,i,s)))}}var oo=new ft,El=new jt,Cr=new jt,Dy=new B,Oy=new B,Fy=new B,By=new B;function Lh(n,t,e,i={},s={},o=0,a=1/0){t.boundingBox||t.computeBoundingBox(),El.set(t.boundingBox.min,t.boundingBox.max,e),El.needsUpdate=!0;let u=n.geometry,c=u.attributes.position,p=u.index,h=t.attributes.position,d=t.index,y=fe.getPrimitive(),_=fe.getPrimitive(),S=Dy,w=Oy,E=null,C=null;s&&(E=Fy,C=By);let A=1/0,x=null,g=null;return oo.copy(e).invert(),Cr.matrix.copy(oo),n.shapecast({boundsTraverseOrder:b=>El.distanceToBox(b),intersectsBounds:(b,m,F)=>F<A&&F<a?(m&&(Cr.min.copy(b.min),Cr.max.copy(b.max),Cr.needsUpdate=!0),!0):!1,intersectsRange:(b,m)=>{if(t.boundsTree){let F=t.boundsTree;return F.shapecast({boundsTraverseOrder:I=>Cr.distanceToBox(I),intersectsBounds:(I,T,P)=>P<A&&P<a,intersectsRange:(I,T)=>{for(let P=I,N=I+T;P<N;P++){let L=F.resolveTriangleIndex(P);Bt(_,3*L,d,h),_.a.applyMatrix4(e),_.b.applyMatrix4(e),_.c.applyMatrix4(e),_.needsUpdate=!0;for(let D=b,z=b+m;D<z;D++){let H=n.resolveTriangleIndex(D);Bt(y,3*H,p,c),y.needsUpdate=!0;let X=y.distanceToTriangle(_,S,E);if(X<A&&(w.copy(S),C&&C.copy(E),A=X,x=D,g=P),X<o)return!0}}}})}else{let F=Pn(t);for(let I=0,T=F;I<T;I++){Bt(_,3*I,d,h),_.a.applyMatrix4(e),_.b.applyMatrix4(e),_.c.applyMatrix4(e),_.needsUpdate=!0;for(let P=b,N=b+m;P<N;P++){let L=n.resolveTriangleIndex(P);Bt(y,3*L,p,c),y.needsUpdate=!0;let D=y.distanceToTriangle(_,S,E);if(D<A&&(w.copy(S),C&&C.copy(E),A=D,x=P,g=I),D<o)return!0}}}}}),fe.releasePrimitive(y),fe.releasePrimitive(_),A===1/0?null:(i.point?i.point.copy(w):i.point=w.clone(),i.distance=A,i.faceIndex=x,s&&(s.point?s.point.copy(C):s.point=C.clone(),s.point.applyMatrix4(oo),w.applyMatrix4(oo),s.distance=w.sub(s.point).length(),s.faceIndex=g),i)}function Tl(n,t,e){return n===null?null:(n.point.applyMatrix4(t.matrixWorld),n.distance=n.point.distanceTo(e.ray.origin),n.object=t,n)}var ao=new jt,lo=new Ge,Nh=new B,Dh=new ft,Oh=new B,Al=["getX","getY","getZ"],co=class n extends $s{static serialize(t,e={}){e={cloneBuffers:!0,...e};let i=t.geometry,s=t._roots,o=t._indirectBuffer,a=i.getIndex(),u={version:1,roots:null,index:null,indirectBuffer:null};return e.cloneBuffers?(u.roots=s.map(c=>c.slice()),u.index=a?a.array.slice():null,u.indirectBuffer=o?o.slice():null):(u.roots=s,u.index=a?a.array:null,u.indirectBuffer=o),u}static deserialize(t,e,i={}){i={setIndex:!0,indirect:!!t.indirectBuffer,...i};let{index:s,roots:o,indirectBuffer:a}=t;t.version||(console.warn("MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data."),c(o));let u=new n(e,{...i,[_r]:!0});if(u._roots=o,u._indirectBuffer=a||null,i.setIndex){let p=e.getIndex();if(p===null){let h=new Pt(t.index,1,!1);e.setIndex(h)}else p.array!==s&&(p.array.set(s),p.needsUpdate=!0)}return u;function c(p){for(let h=0;h<p.length;h++){let d=p[h],y=new Uint32Array(d),_=new Uint16Array(d);for(let S=0,w=d.byteLength/32;S<w;S++){let E=8*S,C=2*E;yt(C,_)||(y[E+6]=y[E+6]/8-S)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}constructor(t,e={}){e.maxLeafTris&&(console.warn('MeshBVH: "maxLeafTris" option has been deprecated. Use "targetLeafSize", instead.'),e={...e,targetLeafSize:e.maxLeafTris}),super(t,e)}shiftTriangleOffsets(t){return super.shiftPrimitiveOffsets(t)}writePrimitiveBounds(t,e,i){let s=this.geometry,o=this._indirectBuffer,a=s.attributes.position,u=s.index?s.index.array:null,p=(o?o[t]:t)*3,h=p+0,d=p+1,y=p+2;u&&(h=u[h],d=u[d],y=u[y]);for(let _=0;_<3;_++){let S=a[Al[_]](h),w=a[Al[_]](d),E=a[Al[_]](y),C=S;w<C&&(C=w),E<C&&(C=E);let A=S;w>A&&(A=w),E>A&&(A=E),e[i+_]=C,e[i+_+3]=A}return e}computePrimitiveBounds(t,e,i){let s=this.geometry,o=this._indirectBuffer,a=s.attributes.position,u=s.index?s.index.array:null,c=a.normalized;if(t<0||e+t-i.offset>i.length/6)throw new Error("MeshBVH: compute triangle bounds range is invalid.");let p=a.array,h=a.offset||0,d=3;a.isInterleavedBufferAttribute&&(d=a.data.stride);let y=["getX","getY","getZ"],_=i.offset;for(let S=t,w=t+e;S<w;S++){let C=(o?o[S]:S)*3,A=(S-_)*6,x=C+0,g=C+1,b=C+2;u&&(x=u[x],g=u[g],b=u[b]),c||(x=x*d+h,g=g*d+h,b=b*d+h);for(let m=0;m<3;m++){let F,I,T;c?(F=a[y[m]](x),I=a[y[m]](g),T=a[y[m]](b)):(F=p[x+m],I=p[g+m],T=p[b+m]);let P=F;I<P&&(P=I),T<P&&(P=T);let N=F;I>N&&(N=I),T>N&&(N=T);let L=(N-P)/2,D=m*2;i[A+D+0]=P+L,i[A+D+1]=L+(Math.abs(P)+L)*Ti}}return i}raycastObject3D(t,e,i=[]){let{material:s}=t;if(s===void 0)return;Dh.copy(t.matrixWorld).invert(),lo.copy(e.ray).applyMatrix4(Dh),Oh.setFromMatrixScale(t.matrixWorld),Nh.copy(lo.direction).multiply(Oh);let o=Nh.length(),a=e.near/o,u=e.far/o;if(e.firstHitOnly===!0){let c=this.raycastFirst(lo,s,a,u);c=Tl(c,t,e),c&&i.push(c)}else{let c=this.raycast(lo,s,a,u);for(let p=0,h=c.length;p<h;p++){let d=Tl(c[p],t,e);d&&i.push(d)}}return i}refit(t=null){return(this.indirect?Ah:xh)(this,t)}raycast(t,e=Mi,i=0,s=1/0){let o=this._roots,a=[],u=this.indirect?Ph:Mh;for(let c=0,p=o.length;c<p;c++)u(this,c,e,t,a,i,s);return a}raycastFirst(t,e=Mi,i=0,s=1/0){let o=this._roots,a=null,u=this.indirect?Ch:bh;for(let c=0,p=o.length;c<p;c++){let h=u(this,c,e,t,i,s);h!=null&&(a==null||h.distance<a.distance)&&(a=h)}return a}intersectsGeometry(t,e){let i=!1,s=this._roots,o=this.indirect?Rh:Eh;for(let a=0,u=s.length;a<u&&(i=o(this,a,t,e),!i);a++);return i}shapecast(t){let e=fe.getPrimitive(),i=super.shapecast({...t,intersectsPrimitive:t.intersectsTriangle,scratchPrimitive:e,iterate:this.indirect?Sh:yh});return fe.releasePrimitive(e),i}bvhcast(t,e,i){let{intersectsRanges:s,intersectsTriangles:o}=i,a=fe.getPrimitive(),u=this.geometry.index,c=this.geometry.attributes.position,p=this.indirect?S=>{let w=this.resolveTriangleIndex(S);Bt(a,w*3,u,c)}:S=>{Bt(a,S*3,u,c)},h=fe.getPrimitive(),d=t.geometry.index,y=t.geometry.attributes.position,_=t.indirect?S=>{let w=t.resolveTriangleIndex(S);Bt(h,w*3,d,y)}:S=>{Bt(h,S*3,d,y)};if(o){if(!(t instanceof n))throw new Error('MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.');let S=(w,E,C,A,x,g,b,m)=>{for(let F=C,I=C+A;F<I;F++){_(F),h.a.applyMatrix4(e),h.b.applyMatrix4(e),h.c.applyMatrix4(e),h.needsUpdate=!0;for(let T=w,P=w+E;T<P;T++)if(p(T),a.needsUpdate=!0,o(a,h,T,F,x,g,b,m))return!0}return!1};if(s){let w=s;s=function(E,C,A,x,g,b,m,F){return w(E,C,A,x,g,b,m,F)?!0:S(E,C,A,x,g,b,m,F)}}else s=S}return super.bvhcast(t,e,{intersectsRanges:s})}intersectsBox(t,e){return ao.set(t.min,t.max,e),ao.needsUpdate=!0,this.shapecast({intersectsBounds:i=>ao.intersectsBox(i),intersectsTriangle:i=>ao.intersectsTriangle(i)})}intersectsSphere(t){return this.shapecast({intersectsBounds:e=>t.intersectsBox(e),intersectsTriangle:e=>e.intersectsSphere(t)})}closestPointToGeometry(t,e,i={},s={},o=0,a=1/0){return(this.indirect?Lh:Th)(this,t,e,i,s,o,a)}closestPointToPoint(t,e={},i=0,s=1/0){return ch(this,t,e,i,s)}};var Fh=Math.pow(10,-Math.log10(1e-6)),Uy=5e-7*Fh;function Ue(n){return~~(n*Fh+Uy)}function Bh(n){return`${Ue(n.x)},${Ue(n.y)}`}function Pl(n){return`${Ue(n.x)},${Ue(n.y)},${Ue(n.z)}`}function Uh(n){return`${Ue(n.x)},${Ue(n.y)},${Ue(n.z)},${Ue(n.w)}`}function kh(n,t,e){e.direction.subVectors(t,n).normalize();let i=n.dot(e.direction);return e.origin.copy(n).addScaledVector(e.direction,-i),e}function uo(){return typeof SharedArrayBuffer<"u"}function zh(n){if(n.buffer instanceof SharedArrayBuffer)return n;let t=n.constructor,e=n.buffer,i=new SharedArrayBuffer(e.byteLength),s=new Uint8Array(e);return new Uint8Array(i).set(s,0),new t(i)}function ky(n){return n.index?n.index.count:n.attributes.position.count}function zi(n){return ky(n)/3}var zy=1e-8,Vy=new B;function Hh(n){return~~(n/3)}function Gh(n){return n%3}function Vh(n,t){return n.start-t.start}function Cl(n,t){return Vy.subVectors(t,n.origin).dot(n.direction)}function Xh(n,t,e,i=zy){n.sort(Vh),t.sort(Vh);for(let u=0;u<n.length;u++){let c=n[u];for(let p=0;p<t.length;p++){let h=t[p];if(!(h.start>c.end)){if(c.end<h.start||h.end<c.start)continue;if(c.start<=h.start&&c.end>=h.end)o(h.end,c.end)||n.splice(u+1,0,{start:h.end,end:c.end,index:c.index}),c.end=h.start,h.start=0,h.end=0;else if(c.start>=h.start&&c.end<=h.end)o(c.end,h.end)||t.splice(p+1,0,{start:c.end,end:h.end,index:h.index}),h.end=c.start,c.start=0,c.end=0;else if(c.start<=h.start&&c.end<=h.end){let d=c.end;c.end=h.start,h.start=d}else if(c.start>=h.start&&c.end>=h.end){let d=h.end;h.end=c.start,c.start=d}else throw new Error}if(e.has(c.index)||e.set(c.index,[]),e.has(h.index)||e.set(h.index,[]),e.get(c.index).push(h.index),e.get(h.index).push(c.index),a(h)&&(t.splice(p,1),p--),a(c)){n.splice(u,1),u--;break}}}s(n),s(t);function s(u){for(let c=0;c<u.length;c++)a(u[c])&&(u.splice(c,1),c--)}function o(u,c){return Math.abs(c-u)<i}function a(u){return Math.abs(u.end-u.start)<i}}var ho=class{constructor(){this._rays=[]}addRay(t){this._rays.push(t)}findClosestRay(t){let e=this._rays,i=t.clone();i.direction.multiplyScalar(-1);let s=1/0,o=null;for(let c=0,p=e.length;c<p;c++){let h=e[c];if(a(h,t)&&a(h,i))continue;let d=u(h,t),y=u(h,i),_=Math.min(d,y);_<s&&(s=_,o=h)}return o;function a(c,p){let h=c.origin.distanceTo(p.origin)>1e-5;return c.direction.angleTo(p.direction)>1e-4||h}function u(c,p){let h=c.origin.distanceTo(p.origin),d=c.direction.angleTo(p.direction);return h/1e-5+d/1e-4}}};var Il=new B,Rl=new B,fo=new Ge;function Wh(n,t,e){let i=n.attributes,s=n.index,o=i.position,a=new Map,u=new Map,c=Array.from(t),p=new ho;for(let h=0,d=c.length;h<d;h++){let y=c[h],_=Hh(y),S=Gh(y),w=3*_+S,E=3*_+(S+1)%3;s&&(w=s.getX(w),E=s.getX(E)),Il.fromBufferAttribute(o,w),Rl.fromBufferAttribute(o,E),kh(Il,Rl,fo);let C,A=p.findClosestRay(fo);A===null&&(A=fo.clone(),p.addRay(A)),u.has(A)||u.set(A,{forward:[],reverse:[],ray:A}),C=u.get(A);let x=Cl(A,Il),g=Cl(A,Rl);x>g&&([x,g]=[g,x]),fo.direction.dot(A.direction)<0?C.reverse.push({start:x,end:g,index:y}):C.forward.push({start:x,end:g,index:y})}return u.forEach(({forward:h,reverse:d},y)=>{Xh(h,d,a,e),h.length===0&&d.length===0&&u.delete(y)}),{disjointConnectivityMap:a,fragmentMap:u}}var Hy=new K,Ll=new B,Gy=new ve,Nl=["","",""],po=class{constructor(){this.data=null,this.disjointConnections=null,this.unmatchedDisjointEdges=null,this.unmatchedEdges=-1,this.matchedEdges=-1,this.useDrawRange=!0,this.useAllAttributes=!1,this.matchDisjointEdges=!1,this.degenerateEpsilon=1e-8}getSiblingTriangleIndex(t,e){let i=this.data[t*3+e];return i===-1?-1:~~(i/3)}getSiblingEdgeIndex(t,e){let i=this.data[t*3+e];return i===-1?-1:i%3}getDisjointSiblingTriangleIndices(t,e){let i=t*3+e,s=this.disjointConnections.get(i);return s?s.map(o=>~~(o/3)):[]}getDisjointSiblingEdgeIndices(t,e){let i=t*3+e,s=this.disjointConnections.get(i);return s?s.map(o=>o%3):[]}isFullyConnected(){return this.unmatchedEdges===0}updateFrom(t){let{useAllAttributes:e,useDrawRange:i,matchDisjointEdges:s,degenerateEpsilon:o}=this,a=e?x:A,u=new Map,{attributes:c}=t,p=e?Object.keys(c):null,h=t.index,d=c.position,y=zi(t),_=y,S=0;i&&(S=t.drawRange.start,t.drawRange.count!==1/0&&(y=~~(t.drawRange.count/3)));let w=this.data;(!w||w.length<3*_)&&(w=new Int32Array(3*_)),w.fill(-1);let E=0,C=new Set;for(let g=S,b=y*3+S;g<b;g+=3){let m=g;for(let F=0;F<3;F++){let I=m+F;h&&(I=h.getX(I)),Nl[F]=a(I)}for(let F=0;F<3;F++){let I=(F+1)%3,T=Nl[F],P=Nl[I],N=`${P}_${T}`;if(u.has(N)){let L=m+F,D=u.get(N);w[L]=D,w[D]=L,u.delete(N),E+=2,C.delete(D)}else{let L=`${T}_${P}`,D=m+F;u.set(L,D),C.add(D)}}}if(s){let{fragmentMap:g,disjointConnectivityMap:b}=Wh(t,C,o);C.clear(),g.forEach(({forward:m,reverse:F})=>{m.forEach(({index:I})=>C.add(I)),F.forEach(({index:I})=>C.add(I))}),this.unmatchedDisjointEdges=g,this.disjointConnections=b,E=y*3-C.size}this.matchedEdges=E,this.unmatchedEdges=C.size,this.data=w;function A(g){return Ll.fromBufferAttribute(d,g),Pl(Ll)}function x(g){let b="";for(let m=0,F=p.length;m<F;m++){let I=c[p[m]],T;switch(I.itemSize){case 1:T=Ue(I.getX(g));break;case 2:T=Bh(Hy.fromBufferAttribute(I,g));break;case 3:T=Pl(Ll.fromBufferAttribute(I,g));break;case 4:T=Uh(Gy.fromBufferAttribute(I,g));break}b!==""&&(b+="|"),b+=T}return b}}};var cn=class extends ar{constructor(...t){super(...t),this.isBrush=!0,this._previousMatrix=new ft,this._previousMatrix.elements.fill(0),this._halfEdges=null,this._boundsTree=null,this._groupIndices=null,this._hash=null}markUpdated(){this._previousMatrix.copy(this.matrix)}isDirty(){let{matrix:t,_previousMatrix:e}=this,i=t.elements,s=e.elements;for(let o=0;o<16;o++)if(i[o]!==s[o])return!0;return!1}prepareGeometry(){let t=this.geometry,e=t.attributes,i=uo(),s=t.index,o=t.attributes.position,a=s?`${s.uuid}_${s.count}_${s.version}`:"-1_-1_-1",u=`${o.uuid}_${o.count}_${o.version}`,c=`${t.uuid}_${a}_${u}`;if(this._hash===c)return;if(this._hash=c,i)for(let y in e){let _=e[y];if(_.isInterleavedBufferAttribute)throw new Error("Brush: InterleavedBufferAttributes are not supported.");_.array=zh(_.array)}t.boundsTree=new co(t,{maxLeafSize:3,indirect:!0,useSharedArrayBuffer:i}),t.halfEdges||(t.halfEdges=new po),t.halfEdges.updateFrom(t);let p=zi(t);(!t.groupIndices||t.groupIndices.length!==p)&&(t.groupIndices=new Uint16Array(p));let h=t.groupIndices,d=t.groups;for(let y=0,_=d.length;y<_;y++){let{start:S,count:w}=d[y];for(let E=S/3,C=(S+w)/3;E<C;E++)h[E]=y}}disposeCacheData(){let{geometry:t}=this;t.halfEdges=null,t.boundsTree=null,t.groupIndices=null}};var Xy=Object.getOwnPropertyNames,be=(n,t)=>function(){return t||(0,n[Xy(n)[0]])((t={exports:{}}).exports,t),t.exports},mo=be({"node_modules/binary-search-bounds/search-bounds.js"(n,t){"use strict";function e(c,p,h,d,y){for(var _=y+1;d<=y;){var S=d+y>>>1,w=c[S],E=h!==void 0?h(w,p):w-p;E>=0?(_=S,y=S-1):d=S+1}return _}function i(c,p,h,d,y){for(var _=y+1;d<=y;){var S=d+y>>>1,w=c[S],E=h!==void 0?h(w,p):w-p;E>0?(_=S,y=S-1):d=S+1}return _}function s(c,p,h,d,y){for(var _=d-1;d<=y;){var S=d+y>>>1,w=c[S],E=h!==void 0?h(w,p):w-p;E<0?(_=S,d=S+1):y=S-1}return _}function o(c,p,h,d,y){for(var _=d-1;d<=y;){var S=d+y>>>1,w=c[S],E=h!==void 0?h(w,p):w-p;E<=0?(_=S,d=S+1):y=S-1}return _}function a(c,p,h,d,y){for(;d<=y;){var _=d+y>>>1,S=c[_],w=h!==void 0?h(S,p):S-p;if(w===0)return _;w<=0?d=_+1:y=_-1}return-1}function u(c,p,h,d,y,_){return typeof h=="function"?_(c,p,h,d===void 0?0:d|0,y===void 0?c.length-1:y|0):_(c,p,void 0,h===void 0?0:h|0,d===void 0?c.length-1:d|0)}t.exports={ge:function(c,p,h,d,y){return u(c,p,h,d,y,e)},gt:function(c,p,h,d,y){return u(c,p,h,d,y,i)},lt:function(c,p,h,d,y){return u(c,p,h,d,y,s)},le:function(c,p,h,d,y){return u(c,p,h,d,y,o)},eq:function(c,p,h,d,y){return u(c,p,h,d,y,a)}}}}),Dl=be({"node_modules/two-product/two-product.js"(n,t){"use strict";t.exports=i;var e=+(Math.pow(2,27)+1);function i(s,o,a){var u=s*o,c=e*s,p=c-s,h=c-p,d=s-h,y=e*o,_=y-o,S=y-_,w=o-S,E=u-h*S,C=E-d*S,A=C-h*w,x=d*w-A;return a?(a[0]=x,a[1]=u,a):[x,u]}}}),Yh=be({"node_modules/robust-sum/robust-sum.js"(n,t){"use strict";t.exports=i;function e(s,o){var a=s+o,u=a-s,c=a-u,p=o-u,h=s-c,d=h+p;return d?[d,a]:[a]}function i(s,o){var a=s.length|0,u=o.length|0;if(a===1&&u===1)return e(s[0],o[0]);var c=a+u,p=new Array(c),h=0,d=0,y=0,_=Math.abs,S=s[d],w=_(S),E=o[y],C=_(E),A,x;w<C?(x=S,d+=1,d<a&&(S=s[d],w=_(S))):(x=E,y+=1,y<u&&(E=o[y],C=_(E))),d<a&&w<C||y>=u?(A=S,d+=1,d<a&&(S=s[d],w=_(S))):(A=E,y+=1,y<u&&(E=o[y],C=_(E)));for(var g=A+x,b=g-A,m=x-b,F=m,I=g,T,P,N,L,D;d<a&&y<u;)w<C?(A=S,d+=1,d<a&&(S=s[d],w=_(S))):(A=E,y+=1,y<u&&(E=o[y],C=_(E))),x=F,g=A+x,b=g-A,m=x-b,m&&(p[h++]=m),T=I+g,P=T-I,N=T-P,L=g-P,D=I-N,F=D+L,I=T;for(;d<a;)A=S,x=F,g=A+x,b=g-A,m=x-b,m&&(p[h++]=m),T=I+g,P=T-I,N=T-P,L=g-P,D=I-N,F=D+L,I=T,d+=1,d<a&&(S=s[d]);for(;y<u;)A=E,x=F,g=A+x,b=g-A,m=x-b,m&&(p[h++]=m),T=I+g,P=T-I,N=T-P,L=g-P,D=I-N,F=D+L,I=T,y+=1,y<u&&(E=o[y]);return F&&(p[h++]=F),I&&(p[h++]=I),h||(p[h++]=0),p.length=h,p}}}),Wy=be({"node_modules/two-sum/two-sum.js"(n,t){"use strict";t.exports=e;function e(i,s,o){var a=i+s,u=a-i,c=a-u,p=s-u,h=i-c;return o?(o[0]=h+p,o[1]=a,o):[h+p,a]}}}),qh=be({"node_modules/robust-scale/robust-scale.js"(n,t){"use strict";var e=Dl(),i=Wy();t.exports=s;function s(o,a){var u=o.length;if(u===1){var c=e(o[0],a);return c[0]?c:[c[1]]}var p=new Array(2*u),h=[.1,.1],d=[.1,.1],y=0;e(o[0],a,h),h[0]&&(p[y++]=h[0]);for(var _=1;_<u;++_){e(o[_],a,d);var S=h[1];i(S,d[0],h),h[0]&&(p[y++]=h[0]);var w=d[1],E=h[1],C=w+E,A=C-w,x=E-A;h[1]=C,x&&(p[y++]=x)}return h[1]&&(p[y++]=h[1]),y===0&&(p[y++]=0),p.length=y,p}}}),Zh=be({"node_modules/robust-subtract/robust-diff.js"(n,t){"use strict";t.exports=i;function e(s,o){var a=s+o,u=a-s,c=a-u,p=o-u,h=s-c,d=h+p;return d?[d,a]:[a]}function i(s,o){var a=s.length|0,u=o.length|0;if(a===1&&u===1)return e(s[0],-o[0]);var c=a+u,p=new Array(c),h=0,d=0,y=0,_=Math.abs,S=s[d],w=_(S),E=-o[y],C=_(E),A,x;w<C?(x=S,d+=1,d<a&&(S=s[d],w=_(S))):(x=E,y+=1,y<u&&(E=-o[y],C=_(E))),d<a&&w<C||y>=u?(A=S,d+=1,d<a&&(S=s[d],w=_(S))):(A=E,y+=1,y<u&&(E=-o[y],C=_(E)));for(var g=A+x,b=g-A,m=x-b,F=m,I=g,T,P,N,L,D;d<a&&y<u;)w<C?(A=S,d+=1,d<a&&(S=s[d],w=_(S))):(A=E,y+=1,y<u&&(E=-o[y],C=_(E))),x=F,g=A+x,b=g-A,m=x-b,m&&(p[h++]=m),T=I+g,P=T-I,N=T-P,L=g-P,D=I-N,F=D+L,I=T;for(;d<a;)A=S,x=F,g=A+x,b=g-A,m=x-b,m&&(p[h++]=m),T=I+g,P=T-I,N=T-P,L=g-P,D=I-N,F=D+L,I=T,d+=1,d<a&&(S=s[d]);for(;y<u;)A=E,x=F,g=A+x,b=g-A,m=x-b,m&&(p[h++]=m),T=I+g,P=T-I,N=T-P,L=g-P,D=I-N,F=D+L,I=T,y+=1,y<u&&(E=-o[y]);return F&&(p[h++]=F),I&&(p[h++]=I),h||(p[h++]=0),p.length=h,p}}}),Yy=be({"node_modules/robust-orientation/orientation.js"(n,t){"use strict";var e=Dl(),i=Yh(),s=qh(),o=Zh(),a=5,u=11102230246251565e-32,c=(3+16*u)*u,p=(7+56*u)*u;function h(g,b,m,F){return function(T,P,N){var L=g(g(b(P[1],N[0]),b(-N[1],P[0])),g(b(T[1],P[0]),b(-P[1],T[0]))),D=g(b(T[1],N[0]),b(-N[1],T[0])),z=F(L,D);return z[z.length-1]}}function d(g,b,m,F){return function(T,P,N,L){var D=g(g(m(g(b(N[1],L[0]),b(-L[1],N[0])),P[2]),g(m(g(b(P[1],L[0]),b(-L[1],P[0])),-N[2]),m(g(b(P[1],N[0]),b(-N[1],P[0])),L[2]))),g(m(g(b(P[1],L[0]),b(-L[1],P[0])),T[2]),g(m(g(b(T[1],L[0]),b(-L[1],T[0])),-P[2]),m(g(b(T[1],P[0]),b(-P[1],T[0])),L[2])))),z=g(g(m(g(b(N[1],L[0]),b(-L[1],N[0])),T[2]),g(m(g(b(T[1],L[0]),b(-L[1],T[0])),-N[2]),m(g(b(T[1],N[0]),b(-N[1],T[0])),L[2]))),g(m(g(b(P[1],N[0]),b(-N[1],P[0])),T[2]),g(m(g(b(T[1],N[0]),b(-N[1],T[0])),-P[2]),m(g(b(T[1],P[0]),b(-P[1],T[0])),N[2])))),H=F(D,z);return H[H.length-1]}}function y(g,b,m,F){return function(T,P,N,L,D){var z=g(g(g(m(g(m(g(b(L[1],D[0]),b(-D[1],L[0])),N[2]),g(m(g(b(N[1],D[0]),b(-D[1],N[0])),-L[2]),m(g(b(N[1],L[0]),b(-L[1],N[0])),D[2]))),P[3]),g(m(g(m(g(b(L[1],D[0]),b(-D[1],L[0])),P[2]),g(m(g(b(P[1],D[0]),b(-D[1],P[0])),-L[2]),m(g(b(P[1],L[0]),b(-L[1],P[0])),D[2]))),-N[3]),m(g(m(g(b(N[1],D[0]),b(-D[1],N[0])),P[2]),g(m(g(b(P[1],D[0]),b(-D[1],P[0])),-N[2]),m(g(b(P[1],N[0]),b(-N[1],P[0])),D[2]))),L[3]))),g(m(g(m(g(b(N[1],L[0]),b(-L[1],N[0])),P[2]),g(m(g(b(P[1],L[0]),b(-L[1],P[0])),-N[2]),m(g(b(P[1],N[0]),b(-N[1],P[0])),L[2]))),-D[3]),g(m(g(m(g(b(L[1],D[0]),b(-D[1],L[0])),P[2]),g(m(g(b(P[1],D[0]),b(-D[1],P[0])),-L[2]),m(g(b(P[1],L[0]),b(-L[1],P[0])),D[2]))),T[3]),m(g(m(g(b(L[1],D[0]),b(-D[1],L[0])),T[2]),g(m(g(b(T[1],D[0]),b(-D[1],T[0])),-L[2]),m(g(b(T[1],L[0]),b(-L[1],T[0])),D[2]))),-P[3])))),g(g(m(g(m(g(b(P[1],D[0]),b(-D[1],P[0])),T[2]),g(m(g(b(T[1],D[0]),b(-D[1],T[0])),-P[2]),m(g(b(T[1],P[0]),b(-P[1],T[0])),D[2]))),L[3]),g(m(g(m(g(b(P[1],L[0]),b(-L[1],P[0])),T[2]),g(m(g(b(T[1],L[0]),b(-L[1],T[0])),-P[2]),m(g(b(T[1],P[0]),b(-P[1],T[0])),L[2]))),-D[3]),m(g(m(g(b(N[1],L[0]),b(-L[1],N[0])),P[2]),g(m(g(b(P[1],L[0]),b(-L[1],P[0])),-N[2]),m(g(b(P[1],N[0]),b(-N[1],P[0])),L[2]))),T[3]))),g(m(g(m(g(b(N[1],L[0]),b(-L[1],N[0])),T[2]),g(m(g(b(T[1],L[0]),b(-L[1],T[0])),-N[2]),m(g(b(T[1],N[0]),b(-N[1],T[0])),L[2]))),-P[3]),g(m(g(m(g(b(P[1],L[0]),b(-L[1],P[0])),T[2]),g(m(g(b(T[1],L[0]),b(-L[1],T[0])),-P[2]),m(g(b(T[1],P[0]),b(-P[1],T[0])),L[2]))),N[3]),m(g(m(g(b(P[1],N[0]),b(-N[1],P[0])),T[2]),g(m(g(b(T[1],N[0]),b(-N[1],T[0])),-P[2]),m(g(b(T[1],P[0]),b(-P[1],T[0])),N[2]))),-L[3]))))),H=g(g(g(m(g(m(g(b(L[1],D[0]),b(-D[1],L[0])),N[2]),g(m(g(b(N[1],D[0]),b(-D[1],N[0])),-L[2]),m(g(b(N[1],L[0]),b(-L[1],N[0])),D[2]))),T[3]),m(g(m(g(b(L[1],D[0]),b(-D[1],L[0])),T[2]),g(m(g(b(T[1],D[0]),b(-D[1],T[0])),-L[2]),m(g(b(T[1],L[0]),b(-L[1],T[0])),D[2]))),-N[3])),g(m(g(m(g(b(N[1],D[0]),b(-D[1],N[0])),T[2]),g(m(g(b(T[1],D[0]),b(-D[1],T[0])),-N[2]),m(g(b(T[1],N[0]),b(-N[1],T[0])),D[2]))),L[3]),m(g(m(g(b(N[1],L[0]),b(-L[1],N[0])),T[2]),g(m(g(b(T[1],L[0]),b(-L[1],T[0])),-N[2]),m(g(b(T[1],N[0]),b(-N[1],T[0])),L[2]))),-D[3]))),g(g(m(g(m(g(b(N[1],D[0]),b(-D[1],N[0])),P[2]),g(m(g(b(P[1],D[0]),b(-D[1],P[0])),-N[2]),m(g(b(P[1],N[0]),b(-N[1],P[0])),D[2]))),T[3]),m(g(m(g(b(N[1],D[0]),b(-D[1],N[0])),T[2]),g(m(g(b(T[1],D[0]),b(-D[1],T[0])),-N[2]),m(g(b(T[1],N[0]),b(-N[1],T[0])),D[2]))),-P[3])),g(m(g(m(g(b(P[1],D[0]),b(-D[1],P[0])),T[2]),g(m(g(b(T[1],D[0]),b(-D[1],T[0])),-P[2]),m(g(b(T[1],P[0]),b(-P[1],T[0])),D[2]))),N[3]),m(g(m(g(b(P[1],N[0]),b(-N[1],P[0])),T[2]),g(m(g(b(T[1],N[0]),b(-N[1],T[0])),-P[2]),m(g(b(T[1],P[0]),b(-P[1],T[0])),N[2]))),-D[3])))),X=F(z,H);return X[X.length-1]}}function _(g){var b=g===3?h:g===4?d:y;return b(i,e,s,o)}var S=_(3),w=_(4),E=[function(){return 0},function(){return 0},function(b,m){return m[0]-b[0]},function(b,m,F){var I=(b[1]-F[1])*(m[0]-F[0]),T=(b[0]-F[0])*(m[1]-F[1]),P=I-T,N;if(I>0){if(T<=0)return P;N=I+T}else if(I<0){if(T>=0)return P;N=-(I+T)}else return P;var L=c*N;return P>=L||P<=-L?P:S(b,m,F)},function(b,m,F,I){var T=b[0]-I[0],P=m[0]-I[0],N=F[0]-I[0],L=b[1]-I[1],D=m[1]-I[1],z=F[1]-I[1],H=b[2]-I[2],X=m[2]-I[2],Y=F[2]-I[2],q=P*z,J=N*D,lt=N*L,j=T*z,tt=T*D,rt=P*L,Q=H*(q-J)+X*(lt-j)+Y*(tt-rt),et=(Math.abs(q)+Math.abs(J))*Math.abs(H)+(Math.abs(lt)+Math.abs(j))*Math.abs(X)+(Math.abs(tt)+Math.abs(rt))*Math.abs(Y),wt=p*et;return Q>wt||-Q>wt?Q:w(b,m,F,I)}];function C(g){var b=E[g.length];return b||(b=E[g.length]=_(g.length)),b.apply(void 0,g)}function A(g,b,m,F,I,T,P){return function(L,D,z,H,X){switch(arguments.length){case 0:case 1:return 0;case 2:return F(L,D);case 3:return I(L,D,z);case 4:return T(L,D,z,H);case 5:return P(L,D,z,H,X)}for(var Y=new Array(arguments.length),q=0;q<arguments.length;++q)Y[q]=arguments[q];return g(Y)}}function x(){for(;E.length<=a;)E.push(_(E.length));t.exports=A.apply(void 0,[C].concat(E));for(var g=0;g<=a;++g)t.exports[g]=E[g]}x()}}),qy=be({"node_modules/cdt2d/lib/monotone.js"(n,t){"use strict";var e=mo(),i=Yy()[3],s=0,o=1,a=2;t.exports=w;function u(E,C,A,x,g){this.a=E,this.b=C,this.idx=A,this.lowerIds=x,this.upperIds=g}function c(E,C,A,x){this.a=E,this.b=C,this.type=A,this.idx=x}function p(E,C){var A=E.a[0]-C.a[0]||E.a[1]-C.a[1]||E.type-C.type;return A||E.type!==s&&(A=i(E.a,E.b,C.b),A)?A:E.idx-C.idx}function h(E,C){return i(E.a,E.b,C)}function d(E,C,A,x,g){for(var b=e.lt(C,x,h),m=e.gt(C,x,h),F=b;F<m;++F){for(var I=C[F],T=I.lowerIds,N=T.length;N>1&&i(A[T[N-2]],A[T[N-1]],x)>0;)E.push([T[N-1],T[N-2],g]),N-=1;T.length=N,T.push(g);for(var P=I.upperIds,N=P.length;N>1&&i(A[P[N-2]],A[P[N-1]],x)<0;)E.push([P[N-2],P[N-1],g]),N-=1;P.length=N,P.push(g)}}function y(E,C){var A;return E.a[0]<C.a[0]?A=i(E.a,E.b,C.a):A=i(C.b,C.a,E.a),A||(C.b[0]<E.b[0]?A=i(E.a,E.b,C.b):A=i(C.b,C.a,E.b),A||E.idx-C.idx)}function _(E,C,A){var x=e.le(E,A,y),g=E[x],b=g.upperIds,m=b[b.length-1];g.upperIds=[m],E.splice(x+1,0,new u(A.a,A.b,A.idx,[m],b))}function S(E,C,A){var x=A.a;A.a=A.b,A.b=x;var g=e.eq(E,A,y),b=E[g],m=E[g-1];m.upperIds=b.upperIds,E.splice(g,1)}function w(E,C){for(var A=E.length,x=C.length,g=[],b=0;b<A;++b)g.push(new c(E[b],null,s,b));for(var b=0;b<x;++b){var m=C[b],F=E[m[0]],I=E[m[1]];F[0]<I[0]?g.push(new c(F,I,a,b),new c(I,F,o,b)):F[0]>I[0]&&g.push(new c(I,F,a,b),new c(F,I,o,b))}g.sort(p);for(var T=g[0].a[0]-(1+Math.abs(g[0].a[0]))*Math.pow(2,-52),P=[new u([T,1],[T,0],-1,[],[],[],[])],N=[],b=0,L=g.length;b<L;++b){var D=g[b],z=D.type;z===s?d(N,P,E,D.a,D.idx):z===a?_(P,E,D):S(P,E,D)}return N}}}),Zy=be({"node_modules/cdt2d/lib/triangulation.js"(n,t){"use strict";var e=mo();t.exports=a;function i(u,c){this.stars=u,this.edges=c}var s=i.prototype;function o(u,c,p){for(var h=1,d=u.length;h<d;h+=2)if(u[h-1]===c&&u[h]===p){u[h-1]=u[d-2],u[h]=u[d-1],u.length=d-2;return}}s.isConstraint=(function(){var u=[0,0];function c(p,h){return p[0]-h[0]||p[1]-h[1]}return function(p,h){return u[0]=Math.min(p,h),u[1]=Math.max(p,h),e.eq(this.edges,u,c)>=0}})(),s.removeTriangle=function(u,c,p){var h=this.stars;o(h[u],c,p),o(h[c],p,u),o(h[p],u,c)},s.addTriangle=function(u,c,p){var h=this.stars;h[u].push(c,p),h[c].push(p,u),h[p].push(u,c)},s.opposite=function(u,c){for(var p=this.stars[c],h=1,d=p.length;h<d;h+=2)if(p[h]===u)return p[h-1];return-1},s.flip=function(u,c){var p=this.opposite(u,c),h=this.opposite(c,u);this.removeTriangle(u,c,p),this.removeTriangle(c,u,h),this.addTriangle(u,h,p),this.addTriangle(c,p,h)},s.edges=function(){for(var u=this.stars,c=[],p=0,h=u.length;p<h;++p)for(var d=u[p],y=0,_=d.length;y<_;y+=2)c.push([d[y],d[y+1]]);return c},s.cells=function(){for(var u=this.stars,c=[],p=0,h=u.length;p<h;++p)for(var d=u[p],y=0,_=d.length;y<_;y+=2){var S=d[y],w=d[y+1];p<Math.min(S,w)&&c.push([p,S,w])}return c};function a(u,c){for(var p=new Array(u),h=0;h<u;++h)p[h]=[];return new i(p,c)}}}),Jy=be({"node_modules/robust-in-sphere/in-sphere.js"(n,t){"use strict";var e=Dl(),i=Yh(),s=Zh(),o=qh(),a=6;function u(x){var g=x===3?d:x===4?y:x===5?_:S;return g(i,s,e,o)}function c(){return 0}function p(){return 0}function h(){return 0}function d(x,g,b,m){function F(I,T,P){var N=b(I[0],I[0]),L=m(N,T[0]),D=m(N,P[0]),z=b(T[0],T[0]),H=m(z,I[0]),X=m(z,P[0]),Y=b(P[0],P[0]),q=m(Y,I[0]),J=m(Y,T[0]),lt=x(g(J,X),g(H,L)),j=g(q,D),tt=g(lt,j);return tt[tt.length-1]}return F}function y(x,g,b,m){function F(I,T,P,N){var L=x(b(I[0],I[0]),b(I[1],I[1])),D=m(L,T[0]),z=m(L,P[0]),H=m(L,N[0]),X=x(b(T[0],T[0]),b(T[1],T[1])),Y=m(X,I[0]),q=m(X,P[0]),J=m(X,N[0]),lt=x(b(P[0],P[0]),b(P[1],P[1])),j=m(lt,I[0]),tt=m(lt,T[0]),rt=m(lt,N[0]),Q=x(b(N[0],N[0]),b(N[1],N[1])),et=m(Q,I[0]),wt=m(Q,T[0]),ht=m(Q,P[0]),ct=x(x(m(g(ht,rt),T[1]),x(m(g(wt,J),-P[1]),m(g(tt,q),N[1]))),x(m(g(wt,J),I[1]),x(m(g(et,H),-T[1]),m(g(Y,D),N[1])))),nt=x(x(m(g(ht,rt),I[1]),x(m(g(et,H),-P[1]),m(g(j,z),N[1]))),x(m(g(tt,q),I[1]),x(m(g(j,z),-T[1]),m(g(Y,D),P[1])))),ot=g(ct,nt);return ot[ot.length-1]}return F}function _(x,g,b,m){function F(I,T,P,N,L){var D=x(b(I[0],I[0]),x(b(I[1],I[1]),b(I[2],I[2]))),z=m(D,T[0]),H=m(D,P[0]),X=m(D,N[0]),Y=m(D,L[0]),q=x(b(T[0],T[0]),x(b(T[1],T[1]),b(T[2],T[2]))),J=m(q,I[0]),lt=m(q,P[0]),j=m(q,N[0]),tt=m(q,L[0]),rt=x(b(P[0],P[0]),x(b(P[1],P[1]),b(P[2],P[2]))),Q=m(rt,I[0]),et=m(rt,T[0]),wt=m(rt,N[0]),ht=m(rt,L[0]),ct=x(b(N[0],N[0]),x(b(N[1],N[1]),b(N[2],N[2]))),nt=m(ct,I[0]),ot=m(ct,T[0]),st=m(ct,P[0]),$t=m(ct,L[0]),Et=x(b(L[0],L[0]),x(b(L[1],L[1]),b(L[2],L[2]))),xt=m(Et,I[0]),_t=m(Et,T[0]),vt=m(Et,P[0]),St=m(Et,N[0]),Je=x(x(x(m(x(m(g(St,$t),P[1]),x(m(g(vt,ht),-N[1]),m(g(st,wt),L[1]))),T[2]),x(m(x(m(g(St,$t),T[1]),x(m(g(_t,tt),-N[1]),m(g(ot,j),L[1]))),-P[2]),m(x(m(g(vt,ht),T[1]),x(m(g(_t,tt),-P[1]),m(g(et,lt),L[1]))),N[2]))),x(m(x(m(g(st,wt),T[1]),x(m(g(ot,j),-P[1]),m(g(et,lt),N[1]))),-L[2]),x(m(x(m(g(St,$t),T[1]),x(m(g(_t,tt),-N[1]),m(g(ot,j),L[1]))),I[2]),m(x(m(g(St,$t),I[1]),x(m(g(xt,Y),-N[1]),m(g(nt,X),L[1]))),-T[2])))),x(x(m(x(m(g(_t,tt),I[1]),x(m(g(xt,Y),-T[1]),m(g(J,z),L[1]))),N[2]),x(m(x(m(g(ot,j),I[1]),x(m(g(nt,X),-T[1]),m(g(J,z),N[1]))),-L[2]),m(x(m(g(st,wt),T[1]),x(m(g(ot,j),-P[1]),m(g(et,lt),N[1]))),I[2]))),x(m(x(m(g(st,wt),I[1]),x(m(g(nt,X),-P[1]),m(g(Q,H),N[1]))),-T[2]),x(m(x(m(g(ot,j),I[1]),x(m(g(nt,X),-T[1]),m(g(J,z),N[1]))),P[2]),m(x(m(g(et,lt),I[1]),x(m(g(Q,H),-T[1]),m(g(J,z),P[1]))),-N[2]))))),Rt=x(x(x(m(x(m(g(St,$t),P[1]),x(m(g(vt,ht),-N[1]),m(g(st,wt),L[1]))),I[2]),m(x(m(g(St,$t),I[1]),x(m(g(xt,Y),-N[1]),m(g(nt,X),L[1]))),-P[2])),x(m(x(m(g(vt,ht),I[1]),x(m(g(xt,Y),-P[1]),m(g(Q,H),L[1]))),N[2]),m(x(m(g(st,wt),I[1]),x(m(g(nt,X),-P[1]),m(g(Q,H),N[1]))),-L[2]))),x(x(m(x(m(g(vt,ht),T[1]),x(m(g(_t,tt),-P[1]),m(g(et,lt),L[1]))),I[2]),m(x(m(g(vt,ht),I[1]),x(m(g(xt,Y),-P[1]),m(g(Q,H),L[1]))),-T[2])),x(m(x(m(g(_t,tt),I[1]),x(m(g(xt,Y),-T[1]),m(g(J,z),L[1]))),P[2]),m(x(m(g(et,lt),I[1]),x(m(g(Q,H),-T[1]),m(g(J,z),P[1]))),-L[2])))),It=g(Je,Rt);return It[It.length-1]}return F}function S(x,g,b,m){function F(I,T,P,N,L,D){var z=x(x(b(I[0],I[0]),b(I[1],I[1])),x(b(I[2],I[2]),b(I[3],I[3]))),H=m(z,T[0]),X=m(z,P[0]),Y=m(z,N[0]),q=m(z,L[0]),J=m(z,D[0]),lt=x(x(b(T[0],T[0]),b(T[1],T[1])),x(b(T[2],T[2]),b(T[3],T[3]))),j=m(lt,I[0]),tt=m(lt,P[0]),rt=m(lt,N[0]),Q=m(lt,L[0]),et=m(lt,D[0]),wt=x(x(b(P[0],P[0]),b(P[1],P[1])),x(b(P[2],P[2]),b(P[3],P[3]))),ht=m(wt,I[0]),ct=m(wt,T[0]),nt=m(wt,N[0]),ot=m(wt,L[0]),st=m(wt,D[0]),$t=x(x(b(N[0],N[0]),b(N[1],N[1])),x(b(N[2],N[2]),b(N[3],N[3]))),Et=m($t,I[0]),xt=m($t,T[0]),_t=m($t,P[0]),vt=m($t,L[0]),St=m($t,D[0]),Je=x(x(b(L[0],L[0]),b(L[1],L[1])),x(b(L[2],L[2]),b(L[3],L[3]))),Rt=m(Je,I[0]),It=m(Je,T[0]),Ut=m(Je,P[0]),kt=m(Je,N[0]),zt=m(Je,D[0]),Ln=x(x(b(D[0],D[0]),b(D[1],D[1])),x(b(D[2],D[2]),b(D[3],D[3]))),Vt=m(Ln,I[0]),Ht=m(Ln,T[0]),Gt=m(Ln,P[0]),Xt=m(Ln,N[0]),Wt=m(Ln,L[0]),Do=x(x(x(m(x(x(m(x(m(g(Wt,zt),N[1]),x(m(g(Xt,St),-L[1]),m(g(kt,vt),D[1]))),P[2]),m(x(m(g(Wt,zt),P[1]),x(m(g(Gt,st),-L[1]),m(g(Ut,ot),D[1]))),-N[2])),x(m(x(m(g(Xt,St),P[1]),x(m(g(Gt,st),-N[1]),m(g(_t,nt),D[1]))),L[2]),m(x(m(g(kt,vt),P[1]),x(m(g(Ut,ot),-N[1]),m(g(_t,nt),L[1]))),-D[2]))),T[3]),x(m(x(x(m(x(m(g(Wt,zt),N[1]),x(m(g(Xt,St),-L[1]),m(g(kt,vt),D[1]))),T[2]),m(x(m(g(Wt,zt),T[1]),x(m(g(Ht,et),-L[1]),m(g(It,Q),D[1]))),-N[2])),x(m(x(m(g(Xt,St),T[1]),x(m(g(Ht,et),-N[1]),m(g(xt,rt),D[1]))),L[2]),m(x(m(g(kt,vt),T[1]),x(m(g(It,Q),-N[1]),m(g(xt,rt),L[1]))),-D[2]))),-P[3]),m(x(x(m(x(m(g(Wt,zt),P[1]),x(m(g(Gt,st),-L[1]),m(g(Ut,ot),D[1]))),T[2]),m(x(m(g(Wt,zt),T[1]),x(m(g(Ht,et),-L[1]),m(g(It,Q),D[1]))),-P[2])),x(m(x(m(g(Gt,st),T[1]),x(m(g(Ht,et),-P[1]),m(g(ct,tt),D[1]))),L[2]),m(x(m(g(Ut,ot),T[1]),x(m(g(It,Q),-P[1]),m(g(ct,tt),L[1]))),-D[2]))),N[3]))),x(x(m(x(x(m(x(m(g(Xt,St),P[1]),x(m(g(Gt,st),-N[1]),m(g(_t,nt),D[1]))),T[2]),m(x(m(g(Xt,St),T[1]),x(m(g(Ht,et),-N[1]),m(g(xt,rt),D[1]))),-P[2])),x(m(x(m(g(Gt,st),T[1]),x(m(g(Ht,et),-P[1]),m(g(ct,tt),D[1]))),N[2]),m(x(m(g(_t,nt),T[1]),x(m(g(xt,rt),-P[1]),m(g(ct,tt),N[1]))),-D[2]))),-L[3]),m(x(x(m(x(m(g(kt,vt),P[1]),x(m(g(Ut,ot),-N[1]),m(g(_t,nt),L[1]))),T[2]),m(x(m(g(kt,vt),T[1]),x(m(g(It,Q),-N[1]),m(g(xt,rt),L[1]))),-P[2])),x(m(x(m(g(Ut,ot),T[1]),x(m(g(It,Q),-P[1]),m(g(ct,tt),L[1]))),N[2]),m(x(m(g(_t,nt),T[1]),x(m(g(xt,rt),-P[1]),m(g(ct,tt),N[1]))),-L[2]))),D[3])),x(m(x(x(m(x(m(g(Wt,zt),N[1]),x(m(g(Xt,St),-L[1]),m(g(kt,vt),D[1]))),T[2]),m(x(m(g(Wt,zt),T[1]),x(m(g(Ht,et),-L[1]),m(g(It,Q),D[1]))),-N[2])),x(m(x(m(g(Xt,St),T[1]),x(m(g(Ht,et),-N[1]),m(g(xt,rt),D[1]))),L[2]),m(x(m(g(kt,vt),T[1]),x(m(g(It,Q),-N[1]),m(g(xt,rt),L[1]))),-D[2]))),I[3]),m(x(x(m(x(m(g(Wt,zt),N[1]),x(m(g(Xt,St),-L[1]),m(g(kt,vt),D[1]))),I[2]),m(x(m(g(Wt,zt),I[1]),x(m(g(Vt,J),-L[1]),m(g(Rt,q),D[1]))),-N[2])),x(m(x(m(g(Xt,St),I[1]),x(m(g(Vt,J),-N[1]),m(g(Et,Y),D[1]))),L[2]),m(x(m(g(kt,vt),I[1]),x(m(g(Rt,q),-N[1]),m(g(Et,Y),L[1]))),-D[2]))),-T[3])))),x(x(x(m(x(x(m(x(m(g(Wt,zt),T[1]),x(m(g(Ht,et),-L[1]),m(g(It,Q),D[1]))),I[2]),m(x(m(g(Wt,zt),I[1]),x(m(g(Vt,J),-L[1]),m(g(Rt,q),D[1]))),-T[2])),x(m(x(m(g(Ht,et),I[1]),x(m(g(Vt,J),-T[1]),m(g(j,H),D[1]))),L[2]),m(x(m(g(It,Q),I[1]),x(m(g(Rt,q),-T[1]),m(g(j,H),L[1]))),-D[2]))),N[3]),m(x(x(m(x(m(g(Xt,St),T[1]),x(m(g(Ht,et),-N[1]),m(g(xt,rt),D[1]))),I[2]),m(x(m(g(Xt,St),I[1]),x(m(g(Vt,J),-N[1]),m(g(Et,Y),D[1]))),-T[2])),x(m(x(m(g(Ht,et),I[1]),x(m(g(Vt,J),-T[1]),m(g(j,H),D[1]))),N[2]),m(x(m(g(xt,rt),I[1]),x(m(g(Et,Y),-T[1]),m(g(j,H),N[1]))),-D[2]))),-L[3])),x(m(x(x(m(x(m(g(kt,vt),T[1]),x(m(g(It,Q),-N[1]),m(g(xt,rt),L[1]))),I[2]),m(x(m(g(kt,vt),I[1]),x(m(g(Rt,q),-N[1]),m(g(Et,Y),L[1]))),-T[2])),x(m(x(m(g(It,Q),I[1]),x(m(g(Rt,q),-T[1]),m(g(j,H),L[1]))),N[2]),m(x(m(g(xt,rt),I[1]),x(m(g(Et,Y),-T[1]),m(g(j,H),N[1]))),-L[2]))),D[3]),m(x(x(m(x(m(g(Xt,St),P[1]),x(m(g(Gt,st),-N[1]),m(g(_t,nt),D[1]))),T[2]),m(x(m(g(Xt,St),T[1]),x(m(g(Ht,et),-N[1]),m(g(xt,rt),D[1]))),-P[2])),x(m(x(m(g(Gt,st),T[1]),x(m(g(Ht,et),-P[1]),m(g(ct,tt),D[1]))),N[2]),m(x(m(g(_t,nt),T[1]),x(m(g(xt,rt),-P[1]),m(g(ct,tt),N[1]))),-D[2]))),I[3]))),x(x(m(x(x(m(x(m(g(Xt,St),P[1]),x(m(g(Gt,st),-N[1]),m(g(_t,nt),D[1]))),I[2]),m(x(m(g(Xt,St),I[1]),x(m(g(Vt,J),-N[1]),m(g(Et,Y),D[1]))),-P[2])),x(m(x(m(g(Gt,st),I[1]),x(m(g(Vt,J),-P[1]),m(g(ht,X),D[1]))),N[2]),m(x(m(g(_t,nt),I[1]),x(m(g(Et,Y),-P[1]),m(g(ht,X),N[1]))),-D[2]))),-T[3]),m(x(x(m(x(m(g(Xt,St),T[1]),x(m(g(Ht,et),-N[1]),m(g(xt,rt),D[1]))),I[2]),m(x(m(g(Xt,St),I[1]),x(m(g(Vt,J),-N[1]),m(g(Et,Y),D[1]))),-T[2])),x(m(x(m(g(Ht,et),I[1]),x(m(g(Vt,J),-T[1]),m(g(j,H),D[1]))),N[2]),m(x(m(g(xt,rt),I[1]),x(m(g(Et,Y),-T[1]),m(g(j,H),N[1]))),-D[2]))),P[3])),x(m(x(x(m(x(m(g(Gt,st),T[1]),x(m(g(Ht,et),-P[1]),m(g(ct,tt),D[1]))),I[2]),m(x(m(g(Gt,st),I[1]),x(m(g(Vt,J),-P[1]),m(g(ht,X),D[1]))),-T[2])),x(m(x(m(g(Ht,et),I[1]),x(m(g(Vt,J),-T[1]),m(g(j,H),D[1]))),P[2]),m(x(m(g(ct,tt),I[1]),x(m(g(ht,X),-T[1]),m(g(j,H),P[1]))),-D[2]))),-N[3]),m(x(x(m(x(m(g(_t,nt),T[1]),x(m(g(xt,rt),-P[1]),m(g(ct,tt),N[1]))),I[2]),m(x(m(g(_t,nt),I[1]),x(m(g(Et,Y),-P[1]),m(g(ht,X),N[1]))),-T[2])),x(m(x(m(g(xt,rt),I[1]),x(m(g(Et,Y),-T[1]),m(g(j,H),N[1]))),P[2]),m(x(m(g(ct,tt),I[1]),x(m(g(ht,X),-T[1]),m(g(j,H),P[1]))),-N[2]))),D[3]))))),Oo=x(x(x(m(x(x(m(x(m(g(Wt,zt),N[1]),x(m(g(Xt,St),-L[1]),m(g(kt,vt),D[1]))),P[2]),m(x(m(g(Wt,zt),P[1]),x(m(g(Gt,st),-L[1]),m(g(Ut,ot),D[1]))),-N[2])),x(m(x(m(g(Xt,St),P[1]),x(m(g(Gt,st),-N[1]),m(g(_t,nt),D[1]))),L[2]),m(x(m(g(kt,vt),P[1]),x(m(g(Ut,ot),-N[1]),m(g(_t,nt),L[1]))),-D[2]))),I[3]),x(m(x(x(m(x(m(g(Wt,zt),N[1]),x(m(g(Xt,St),-L[1]),m(g(kt,vt),D[1]))),I[2]),m(x(m(g(Wt,zt),I[1]),x(m(g(Vt,J),-L[1]),m(g(Rt,q),D[1]))),-N[2])),x(m(x(m(g(Xt,St),I[1]),x(m(g(Vt,J),-N[1]),m(g(Et,Y),D[1]))),L[2]),m(x(m(g(kt,vt),I[1]),x(m(g(Rt,q),-N[1]),m(g(Et,Y),L[1]))),-D[2]))),-P[3]),m(x(x(m(x(m(g(Wt,zt),P[1]),x(m(g(Gt,st),-L[1]),m(g(Ut,ot),D[1]))),I[2]),m(x(m(g(Wt,zt),I[1]),x(m(g(Vt,J),-L[1]),m(g(Rt,q),D[1]))),-P[2])),x(m(x(m(g(Gt,st),I[1]),x(m(g(Vt,J),-P[1]),m(g(ht,X),D[1]))),L[2]),m(x(m(g(Ut,ot),I[1]),x(m(g(Rt,q),-P[1]),m(g(ht,X),L[1]))),-D[2]))),N[3]))),x(x(m(x(x(m(x(m(g(Xt,St),P[1]),x(m(g(Gt,st),-N[1]),m(g(_t,nt),D[1]))),I[2]),m(x(m(g(Xt,St),I[1]),x(m(g(Vt,J),-N[1]),m(g(Et,Y),D[1]))),-P[2])),x(m(x(m(g(Gt,st),I[1]),x(m(g(Vt,J),-P[1]),m(g(ht,X),D[1]))),N[2]),m(x(m(g(_t,nt),I[1]),x(m(g(Et,Y),-P[1]),m(g(ht,X),N[1]))),-D[2]))),-L[3]),m(x(x(m(x(m(g(kt,vt),P[1]),x(m(g(Ut,ot),-N[1]),m(g(_t,nt),L[1]))),I[2]),m(x(m(g(kt,vt),I[1]),x(m(g(Rt,q),-N[1]),m(g(Et,Y),L[1]))),-P[2])),x(m(x(m(g(Ut,ot),I[1]),x(m(g(Rt,q),-P[1]),m(g(ht,X),L[1]))),N[2]),m(x(m(g(_t,nt),I[1]),x(m(g(Et,Y),-P[1]),m(g(ht,X),N[1]))),-L[2]))),D[3])),x(m(x(x(m(x(m(g(Wt,zt),P[1]),x(m(g(Gt,st),-L[1]),m(g(Ut,ot),D[1]))),T[2]),m(x(m(g(Wt,zt),T[1]),x(m(g(Ht,et),-L[1]),m(g(It,Q),D[1]))),-P[2])),x(m(x(m(g(Gt,st),T[1]),x(m(g(Ht,et),-P[1]),m(g(ct,tt),D[1]))),L[2]),m(x(m(g(Ut,ot),T[1]),x(m(g(It,Q),-P[1]),m(g(ct,tt),L[1]))),-D[2]))),I[3]),m(x(x(m(x(m(g(Wt,zt),P[1]),x(m(g(Gt,st),-L[1]),m(g(Ut,ot),D[1]))),I[2]),m(x(m(g(Wt,zt),I[1]),x(m(g(Vt,J),-L[1]),m(g(Rt,q),D[1]))),-P[2])),x(m(x(m(g(Gt,st),I[1]),x(m(g(Vt,J),-P[1]),m(g(ht,X),D[1]))),L[2]),m(x(m(g(Ut,ot),I[1]),x(m(g(Rt,q),-P[1]),m(g(ht,X),L[1]))),-D[2]))),-T[3])))),x(x(x(m(x(x(m(x(m(g(Wt,zt),T[1]),x(m(g(Ht,et),-L[1]),m(g(It,Q),D[1]))),I[2]),m(x(m(g(Wt,zt),I[1]),x(m(g(Vt,J),-L[1]),m(g(Rt,q),D[1]))),-T[2])),x(m(x(m(g(Ht,et),I[1]),x(m(g(Vt,J),-T[1]),m(g(j,H),D[1]))),L[2]),m(x(m(g(It,Q),I[1]),x(m(g(Rt,q),-T[1]),m(g(j,H),L[1]))),-D[2]))),P[3]),m(x(x(m(x(m(g(Gt,st),T[1]),x(m(g(Ht,et),-P[1]),m(g(ct,tt),D[1]))),I[2]),m(x(m(g(Gt,st),I[1]),x(m(g(Vt,J),-P[1]),m(g(ht,X),D[1]))),-T[2])),x(m(x(m(g(Ht,et),I[1]),x(m(g(Vt,J),-T[1]),m(g(j,H),D[1]))),P[2]),m(x(m(g(ct,tt),I[1]),x(m(g(ht,X),-T[1]),m(g(j,H),P[1]))),-D[2]))),-L[3])),x(m(x(x(m(x(m(g(Ut,ot),T[1]),x(m(g(It,Q),-P[1]),m(g(ct,tt),L[1]))),I[2]),m(x(m(g(Ut,ot),I[1]),x(m(g(Rt,q),-P[1]),m(g(ht,X),L[1]))),-T[2])),x(m(x(m(g(It,Q),I[1]),x(m(g(Rt,q),-T[1]),m(g(j,H),L[1]))),P[2]),m(x(m(g(ct,tt),I[1]),x(m(g(ht,X),-T[1]),m(g(j,H),P[1]))),-L[2]))),D[3]),m(x(x(m(x(m(g(kt,vt),P[1]),x(m(g(Ut,ot),-N[1]),m(g(_t,nt),L[1]))),T[2]),m(x(m(g(kt,vt),T[1]),x(m(g(It,Q),-N[1]),m(g(xt,rt),L[1]))),-P[2])),x(m(x(m(g(Ut,ot),T[1]),x(m(g(It,Q),-P[1]),m(g(ct,tt),L[1]))),N[2]),m(x(m(g(_t,nt),T[1]),x(m(g(xt,rt),-P[1]),m(g(ct,tt),N[1]))),-L[2]))),I[3]))),x(x(m(x(x(m(x(m(g(kt,vt),P[1]),x(m(g(Ut,ot),-N[1]),m(g(_t,nt),L[1]))),I[2]),m(x(m(g(kt,vt),I[1]),x(m(g(Rt,q),-N[1]),m(g(Et,Y),L[1]))),-P[2])),x(m(x(m(g(Ut,ot),I[1]),x(m(g(Rt,q),-P[1]),m(g(ht,X),L[1]))),N[2]),m(x(m(g(_t,nt),I[1]),x(m(g(Et,Y),-P[1]),m(g(ht,X),N[1]))),-L[2]))),-T[3]),m(x(x(m(x(m(g(kt,vt),T[1]),x(m(g(It,Q),-N[1]),m(g(xt,rt),L[1]))),I[2]),m(x(m(g(kt,vt),I[1]),x(m(g(Rt,q),-N[1]),m(g(Et,Y),L[1]))),-T[2])),x(m(x(m(g(It,Q),I[1]),x(m(g(Rt,q),-T[1]),m(g(j,H),L[1]))),N[2]),m(x(m(g(xt,rt),I[1]),x(m(g(Et,Y),-T[1]),m(g(j,H),N[1]))),-L[2]))),P[3])),x(m(x(x(m(x(m(g(Ut,ot),T[1]),x(m(g(It,Q),-P[1]),m(g(ct,tt),L[1]))),I[2]),m(x(m(g(Ut,ot),I[1]),x(m(g(Rt,q),-P[1]),m(g(ht,X),L[1]))),-T[2])),x(m(x(m(g(It,Q),I[1]),x(m(g(Rt,q),-T[1]),m(g(j,H),L[1]))),P[2]),m(x(m(g(ct,tt),I[1]),x(m(g(ht,X),-T[1]),m(g(j,H),P[1]))),-L[2]))),-N[3]),m(x(x(m(x(m(g(_t,nt),T[1]),x(m(g(xt,rt),-P[1]),m(g(ct,tt),N[1]))),I[2]),m(x(m(g(_t,nt),I[1]),x(m(g(Et,Y),-P[1]),m(g(ht,X),N[1]))),-T[2])),x(m(x(m(g(xt,rt),I[1]),x(m(g(Et,Y),-T[1]),m(g(j,H),N[1]))),P[2]),m(x(m(g(ct,tt),I[1]),x(m(g(ht,X),-T[1]),m(g(j,H),P[1]))),-N[2]))),L[3]))))),Ur=g(Do,Oo);return Ur[Ur.length-1]}return F}var w=[c,p,h];function E(x){var g=w[x.length];return g||(g=w[x.length]=u(x.length)),g.apply(void 0,x)}function C(x,g,b,m,F,I,T,P){function N(L,D,z,H,X,Y){switch(arguments.length){case 0:case 1:return 0;case 2:return m(L,D);case 3:return F(L,D,z);case 4:return I(L,D,z,H);case 5:return T(L,D,z,H,X);case 6:return P(L,D,z,H,X,Y)}for(var q=new Array(arguments.length),J=0;J<arguments.length;++J)q[J]=arguments[J];return x(q)}return N}function A(){for(;w.length<=a;)w.push(u(w.length));t.exports=C.apply(void 0,[E].concat(w));for(var x=0;x<=a;++x)t.exports[x]=w[x]}A()}}),$y=be({"node_modules/cdt2d/lib/delaunay.js"(n,t){"use strict";var e=Jy()[4],i=mo();t.exports=o;function s(a,u,c,p,h,d){var y=u.opposite(p,h);if(!(y<0)){if(h<p){var _=p;p=h,h=_,_=d,d=y,y=_}u.isConstraint(p,h)||e(a[p],a[h],a[d],a[y])<0&&c.push(p,h)}}function o(a,u){for(var c=[],p=a.length,h=u.stars,d=0;d<p;++d)for(var y=h[d],_=1;_<y.length;_+=2){var S=y[_];if(!(S<d)&&!u.isConstraint(d,S)){for(var w=y[_-1],E=-1,C=1;C<y.length;C+=2)if(y[C-1]===S){E=y[C];break}E<0||e(a[d],a[S],a[w],a[E])<0&&c.push(d,S)}}for(;c.length>0;){for(var S=c.pop(),d=c.pop(),w=-1,E=-1,y=h[d],A=1;A<y.length;A+=2){var x=y[A-1],g=y[A];x===S?E=g:g===S&&(w=x)}w<0||E<0||e(a[d],a[S],a[w],a[E])>=0||(u.flip(d,S),s(a,u,c,w,d,E),s(a,u,c,d,E,w),s(a,u,c,E,S,w),s(a,u,c,S,w,E))}}}}),Ky=be({"node_modules/cdt2d/lib/filter.js"(n,t){"use strict";var e=mo();t.exports=c;function i(p,h,d,y,_,S,w){this.cells=p,this.neighbor=h,this.flags=y,this.constraint=d,this.active=_,this.next=S,this.boundary=w}var s=i.prototype;function o(p,h){return p[0]-h[0]||p[1]-h[1]||p[2]-h[2]}s.locate=(function(){var p=[0,0,0];return function(h,d,y){var _=h,S=d,w=y;return d<y?d<h&&(_=d,S=y,w=h):y<h&&(_=y,S=h,w=d),_<0?-1:(p[0]=_,p[1]=S,p[2]=w,e.eq(this.cells,p,o))}})();function a(p,h){for(var d=p.cells(),y=d.length,_=0;_<y;++_){var S=d[_],w=S[0],E=S[1],C=S[2];E<C?E<w&&(S[0]=E,S[1]=C,S[2]=w):C<w&&(S[0]=C,S[1]=w,S[2]=E)}d.sort(o);for(var A=new Array(y),_=0;_<A.length;++_)A[_]=0;var x=[],g=[],b=new Array(3*y),m=new Array(3*y),F=null;h&&(F=[]);for(var I=new i(d,b,m,A,x,g,F),_=0;_<y;++_)for(var S=d[_],T=0;T<3;++T){var w=S[T],E=S[(T+1)%3],P=b[3*_+T]=I.locate(E,w,p.opposite(E,w)),N=m[3*_+T]=p.isConstraint(w,E);P<0&&(N?g.push(_):(x.push(_),A[_]=1),h&&F.push([E,w,-1]))}return I}function u(p,h,d){for(var y=0,_=0;_<p.length;++_)h[_]===d&&(p[y++]=p[_]);return p.length=y,p}function c(p,h,d){var y=a(p,d);if(h===0)return d?y.cells.concat(y.boundary):y.cells;for(var _=1,S=y.active,w=y.next,E=y.flags,C=y.cells,A=y.constraint,x=y.neighbor;S.length>0||w.length>0;){for(;S.length>0;){var g=S.pop();if(E[g]!==-_){E[g]=_;for(var b=C[g],m=0;m<3;++m){var F=x[3*g+m];F>=0&&E[F]===0&&(A[3*g+m]?w.push(F):(S.push(F),E[F]=_))}}}var I=w;w=S,S=I,w.length=0,_=-_}var T=u(C,E,h);return d?T.concat(y.boundary):T}}}),jy=be({"node_modules/cdt2d/cdt2d.js"(n,t){var e=qy(),i=Zy(),s=$y(),o=Ky();t.exports=h;function a(d){return[Math.min(d[0],d[1]),Math.max(d[0],d[1])]}function u(d,y){return d[0]-y[0]||d[1]-y[1]}function c(d){return d.map(a).sort(u)}function p(d,y,_){return y in d?d[y]:_}function h(d,y,_){Array.isArray(y)?(_=_||{},y=y||[]):(_=y||{},y=[]);var S=!!p(_,"delaunay",!0),w=!!p(_,"interior",!0),E=!!p(_,"exterior",!0),C=!!p(_,"infinity",!1);if(!w&&!E||d.length===0)return[];var A=e(d,y);if(S||w!==E||C){for(var x=i(d.length,c(y)),g=0;g<A.length;++g){var b=A[g];x.addTriangle(b[0],b[1],b[2])}return S&&s(d,x),E?w?C?o(x,0,C):x.cells():o(x,1,C):o(x,-1)}else return A}}}),Jh=jy();var we=class{constructor(t){this.createFn=t,this._pool=[],this._index=0}getInstance(){return this._index>=this._pool.length&&this._pool.push(this.createFn()),this._pool[this._index++]}clear(){this._index=0}reset(){this._pool.length=0,this._index=0}};var $h=1e-16,Qy=1e-16,Yn=new B,Kh=new B,jh=new we(()=>({param:0,index:0})),tx=new we(()=>new B);function ex(n,t,e,i){jh.clear(),t.length=0,e.length=0;for(let p=0,h=n.length;p<h;p++){let d=n[p];c(d.start),c(d.end)}for(let p=0,h=n.length;p<h;p++){let d=n[p];for(let y=p+1;y<h;y++){let _=n[y];d.distanceSqToLine3(_,Yn,Kh)<$h*i&&c(Kh)}}let s=[];for(let p=0,h=n.length;p<h;p++){s.length=0;let d=n[p];for(let y=0,_=t.length;y<_;y++){let S=t[y],w=d.closestPointToPointParameter(S,!0);if(d.at(w,Yn),S.distanceToSquared(Yn)<$h*i){let E=jh.getInstance();E.param=w,E.index=y,s.push(E)}}s.sort(u);for(let y=0,_=s.length-1;y<_;y++){let S=s[y].index,w=s[y+1].index;S!==w&&e.push([S,w])}}let o=new Set,a=0;for(let p=0,h=e.length;p<h;p++){let d=e[p],y=Math.min(d[0],d[1]),_=Math.max(d[0],d[1]),S=y+","+_;o.has(S)||(o.add(S),e[a++]=d)}e.length=a;function u(p,h){return p.param-h.param}function c(p){for(let h=0;h<t.length;h++){let d=t[h];if(p===d||p.distanceToSquared(d)<Qy*i)return h}return t.push(tx.getInstance().copy(p)),t.length-1}}var Ir=class{constructor(){this.trianglePool=new we(()=>new Kt),this.linePool=new we(()=>new Lt),this.triangles=[],this.triangleIndices=[],this.constrainedEdges=[],this.triangleConnectivity=[],this.normal=new B,this.projOrigin=new B,this.projU=new B,this.projV=new B,this.baseTri=new Kt,this.baseIndices=new Array(3)}initialize(t,e=null,i=null,s=null){this.reset();let{normal:o,baseTri:a,projU:u,projV:c,projOrigin:p,constrainedEdges:h,linePool:d,baseIndices:y}=this;t.getNormal(o),a.copy(t),a.update(),y[0]=e,y[1]=i,y[2]=s,h.length=0;let _=d.getInstance();_.start.copy(a.a),_.end.copy(a.b);let S=d.getInstance();S.start.copy(a.b),S.end.copy(a.c);let w=d.getInstance();w.start.copy(a.c),w.end.copy(a.a),h.push(_,S,w),p.copy(a.a),u.subVectors(a.b,a.a).normalize(),c.crossVectors(o,u).normalize()}addConstraintEdge(t){let{constrainedEdges:e,linePool:i}=this,s=i.getInstance().copy(t);e.push(s)}_to2D(t,e){let{projOrigin:i,projU:s,projV:o}=this;return Yn.subVectors(t,i),e.set(Yn.dot(s),Yn.dot(o),0)}_from2D(t,e,i){let{projOrigin:s,projU:o,projV:a}=this;return i.copy(s).addScaledVector(o,t).addScaledVector(a,e),i}triangulate(){let{triangles:t,trianglePool:e,triangleConnectivity:i,triangleIndices:s,linePool:o,baseTri:a,constrainedEdges:u,baseIndices:c}=this;t.length=0,e.clear();let p=[];for(let C=0,A=u.length;C<A;C++){let x=u[C],g=o.getInstance();this._to2D(x.start,g.start),this._to2D(x.end,g.end),p.push(g)}let h=0;for(let C=0;C<3;C++){let A=this._to2D(a.points[C],Yn);h=Math.max(h,Math.abs(A.x),Math.abs(A.y))}let d=[],y=[];ex(p,d,y,h);let _=[];for(let C=0,A=d.length;C<A;C++){let x=d[C];_.push([x.x,x.y])}let S=Jh(_,y,{exterior:!1}),w=new Map;for(let C=0,A=y.length;C<A;C++){let x=y[C];w.set(`${x[0]}_${x[1]}`,-1),w.set(`${x[1]}_${x[0]}`,-1)}let E=`${c[0]}_${c[1]}_${c[2]}_`;for(let C=0,A=S.length;C<A;C++){let x=S[C],[g,b,m]=x,F=e.getInstance();this._from2D(_[g][0],_[g][1],F.a),this._from2D(_[b][0],_[b][1],F.b),this._from2D(_[m][0],_[m][1],F.c),t.push(F);let I=[];i.push(I);let T=[];s.push(T);for(let P=0;P<3;P++){let N=x[P];T.push(N<3?c[N]:E+N);let L=x[(P+1)%3],D=`${N}_${L}`;if(w.has(D)){let z=w.get(D);z!==-1&&(I.push(z),i[z].push(C))}else{let z=`${L}_${N}`;w.set(z,C)}}}}reset(){this.trianglePool.clear(),this.linePool.clear(),this.triangles.length=0,this.triangleIndices.length=0,this.triangleConnectivity.length=0,this.constrainedEdges.length=0}};var nx=1e-14,Ol=new B,Qh=new B,tf=new B;function ke(n,t=nx){Ol.subVectors(n.b,n.a),Qh.subVectors(n.c,n.a),tf.subVectors(n.b,n.c);let e=Ol.angleTo(Qh),i=Ol.angleTo(tf),s=Math.PI-e-i;return Math.abs(e)<t||Math.abs(i)<t||Math.abs(s)<t||n.a.distanceToSquared(n.b)<t||n.a.distanceToSquared(n.c)<t||n.b.distanceToSquared(n.c)<t}var Fl=1e-10,Rr=1e-10,un=new Lt,ee=new Lt,hn=new B,ef=new B,nf=new B,go=new Ie,Bl=new Kt,Lr=class{constructor(){this.trianglePool=new we(()=>new Ot),this.triangles=[],this.normal=new B}initialize(t){this.reset();let{triangles:e,trianglePool:i,normal:s}=this;if(Array.isArray(t))for(let o=0,a=t.length;o<a;o++){let u=t[o];if(o===0)u.getNormal(s);else if(Math.abs(1-u.getNormal(hn).dot(s))>Fl)throw new Error("Triangle Splitter: Cannot initialize with triangles that have different normals.");let c=i.getInstance();c.copy(u),e.push(c)}else{t.getNormal(s);let o=i.getInstance();o.copy(t),e.push(o)}}splitByTriangle(t,e){let{triangles:i}=this;if(e){for(let o=0,a=i.length;o<a;o++){let u=i[o];u.coplanarCount=0}let s=[t.a,t.b,t.c];for(let o=0;o<3;o++){let a=(o+1)%3,u=s[o],c=s[a];t.getNormal(ef).normalize(),hn.subVectors(c,u).normalize(),nf.crossVectors(ef,hn),go.setFromNormalAndCoplanarPoint(nf,u),this.splitByPlane(go,t)}}else t.getPlane(go),this.splitByPlane(go,t)}splitByPlane(t,e){let{triangles:i,trianglePool:s}=this;Bl.copy(e),Bl.needsUpdate=!0;for(let o=0,a=i.length;o<a;o++){let u=i[o];if(!Bl.intersectsTriangle(u,un,!0))continue;let{a:c,b:p,c:h}=u,d=0,y=-1,_=!1,S=[],w=[],E=[c,p,h];for(let C=0;C<3;C++){let A=(C+1)%3;un.start.copy(E[C]),un.end.copy(E[A]);let x=t.distanceToPoint(un.start),g=t.distanceToPoint(un.end);if(Math.abs(x)<Rr&&Math.abs(g)<Rr){_=!0;break}if(x>0?S.push(C):w.push(C),Math.abs(x)<Rr)continue;let b=!!t.intersectLine(un,hn);!b&&Math.abs(g)<Rr&&(hn.copy(un.end),b=!0),b&&!(hn.distanceTo(un.start)<Fl)&&(hn.distanceTo(un.end)<Fl&&(y=C),d===0?ee.start.copy(hn):ee.end.copy(hn),d++)}if(!_&&d===2&&ee.distance()>Rr)if(y!==-1){y=(y+1)%3;let C=0;C===y&&(C=(C+1)%3);let A=C+1;A===y&&(A=(A+1)%3);let x=s.getInstance();x.a.copy(E[A]),x.b.copy(ee.end),x.c.copy(ee.start),ke(x)||i.push(x),u.a.copy(E[C]),u.b.copy(ee.start),u.c.copy(ee.end),ke(u)&&(i.splice(o,1),o--,a--)}else{let C=S.length>=2?w[0]:S[0];if(C===0){let m=ee.start;ee.start=ee.end,ee.end=m}let A=(C+1)%3,x=(C+2)%3,g=s.getInstance(),b=s.getInstance();E[A].distanceToSquared(ee.start)<E[x].distanceToSquared(ee.end)?(g.a.copy(E[A]),g.b.copy(ee.start),g.c.copy(ee.end),b.a.copy(E[A]),b.b.copy(E[x]),b.c.copy(ee.start)):(g.a.copy(E[x]),g.b.copy(ee.start),g.c.copy(ee.end),b.a.copy(E[A]),b.b.copy(E[x]),b.c.copy(ee.end)),u.a.copy(E[C]),u.b.copy(ee.end),u.c.copy(ee.start),ke(g)||i.push(g),ke(b)||i.push(b),ke(u)&&(i.splice(o,1),o--,a--)}else d===3&&console.warn("TriangleClipper: Coplanar clip not handled")}}reset(){this.triangles.length=0,this.trianglePool.clear()}};var Nr=class{constructor(){this.coplanarSet=new Map,this.intersectionSet=new Map,this.edgeSet=new Map,this.ids=[]}add(t,e,i=!1){let{intersectionSet:s,coplanarSet:o,ids:a}=this;s.has(t)||(s.set(t,[]),a.push(t)),s.get(t).push(e),i&&(o.has(t)||o.set(t,new Set),o.get(t).add(e))}addIntersectionEdge(t,e){let{edgeSet:i}=this;i.has(t)||i.set(t,new Set),i.get(t).add(e)}getIntersectionEdges(t){return this.edgeSet.get(t)||null}};var Ul=1e-10,ix=1e-15,rx=1e-10,sx=1e-10,rf=new Lt,Vi=new Lt,sf=new B,of=new B,af=new B,kl=new Ie,Hi=new B,yo=new B;function cf(n,t){n.getNormal(Hi),t.getNormal(yo);let e=Hi.dot(yo);if(Math.abs(1-Math.abs(e))>=rx)return!1;let i=Hi.dot(n.a),s=Hi.dot(t.a);return Math.abs(i-s)<sx}function lf(n,t,e,i){let s=0,o=1;n.delta(sf);let a=[t.a,t.b,t.c];for(let u=0;u<3;u++){let c=a[u],p=a[(u+1)%3];of.subVectors(p,c),af.crossVectors(e,of),kl.setFromNormalAndCoplanarPoint(af,c);let h=kl.distanceToPoint(n.start),d=kl.normal.dot(sf);if(Math.abs(d)<ix){if(h<-Ul)return null;continue}let y=-h/d;if(d>0?s=Math.max(s,y):o=Math.min(o,y),s>o+Ul)return null}return o-s<Ul?null:(n.at(s,i.start),n.at(o,i.end),i)}function zl(n,t,e){let i=0;n.getNormal(Hi),t.getNormal(yo);let s=[t.a,t.b,t.c];for(let a=0;a<3;a++){Vi.start.copy(s[a]),Vi.end.copy(s[(a+1)%3]);let u=lf(Vi,n,Hi,rf);u!==null&&(i>=e.length&&e.push(new Lt),e[i].copy(u),i++)}let o=[n.a,n.b,n.c];for(let a=0;a<3;a++){Vi.start.copy(o[a]),Vi.end.copy(o[(a+1)%3]);let u=lf(Vi,t,yo,rf);u!==null&&(i>=e.length&&e.push(new Lt),e[i].copy(u),i++)}return i}var Gi=new Ge,uf=new ft,xo=new Lt,Vl=[],_o=new we(()=>new Lt),Xi=-1,Wi=1,Dr=-2,Or=2,Yi=0,qn=1,So=2,vo=null;function Hl(n){vo=n}function Gl(n,t,e=null){n.getMidpoint(Gi.origin),n.getNormal(Gi.direction),e&&(Gi.origin.applyMatrix4(e),Gi.direction.transformDirection(e));let i=t.raycastFirst(Gi,gr);return!!(i&&Gi.direction.dot(i.face.normal)>0)?Xi:Wi}function df(n,t){let e=new Nr,i=new Nr;return _o.clear(),uf.copy(n.matrixWorld).invert().multiply(t.matrixWorld),n.geometry.boundsTree.bvhcast(t.geometry.boundsTree,uf,{intersectsTriangles(s,o,a,u){if(!ke(s)&&!ke(o)){let p=(cf(s,o)?zl(s,o,Vl):0)>2;if(p||s.intersectsTriangle(o,xo,!0)){let d=n.geometry.boundsTree.resolveTriangleIndex(a),y=t.geometry.boundsTree.resolveTriangleIndex(u);if(e.add(d,y,p),i.add(y,d,p),p){let _=zl(s,o,Vl);for(let S=0;S<_;S++){let w=_o.getInstance().copy(Vl[S]);e.addIntersectionEdge(d,w),i.addIntersectionEdge(y,w)}}else{let _=_o.getInstance().copy(xo),S=_o.getInstance().copy(xo);e.addIntersectionEdge(d,_),i.addIntersectionEdge(y,S)}vo&&(vo.addEdge(xo),vo.addIntersectingTriangles(a,s,u,o))}}return!1}}),{aIntersections:e,bIntersections:i}}function Xl(n,t,e=!1){switch(n){case 0:if(t===Wi||t===Or&&!e)return qn;break;case 1:if(e){if(t===Xi)return Yi}else if(t===Wi||t===Dr)return qn;break;case 2:if(e){if(t===Wi||t===Dr)return qn}else if(t===Xi)return Yi;break;case 4:if(t===Xi)return Yi;if(t===Wi)return qn;break;case 3:if(t===Xi||t===Or&&!e)return qn;break;case 5:if(!e&&(t===Wi||t===Dr))return qn;break;case 6:if(!e&&(t===Xi||t===Or))return qn;break;default:throw new Error(`Unrecognized CSG operation enum "${n}".`)}return So}var Wl=class{constructor(t){this.triangle=new Ot().copy(t),this.intersects={}}addTriangle(t,e){this.intersects[t]=new Ot().copy(e)}getIntersectArray(){let t=[],{intersects:e}=this;for(let i in e)t.push(e[i]);return t}},Mo=class{constructor(){this.data={}}addTriangleIntersection(t,e,i,s){let{data:o}=this;o[t]||(o[t]=new Wl(e)),o[t].addTriangle(i,s)}getTrianglesAsArray(t=null){let{data:e}=this,i=[];if(t!==null)t in e&&i.push(e[t].triangle);else for(let s in e)i.push(e[s].triangle);return i}getTriangleIndices(){return Object.keys(this.data).map(t=>parseInt(t))}getIntersectionIndices(t){let{data:e}=this;return e[t]?Object.keys(e[t].intersects).map(i=>parseInt(i)):[]}getIntersectionsAsArray(t=null,e=null){let{data:i}=this,s=new Set,o=[],a=u=>{if(i[u])if(e!==null)i[u].intersects[e]&&o.push(i[u].intersects[e]);else{let c=i[u].intersects;for(let p in c)s.has(p)||(s.add(p),o.push(c[p]))}};if(t!==null)a(t);else for(let u in i)a(u);return o}reset(){this.data={}}},bo=class{constructor(){this.enabled=!1,this.triangleIntersectsA=new Mo,this.triangleIntersectsB=new Mo,this.intersectionEdges=[]}addIntersectingTriangles(t,e,i,s){let{triangleIntersectsA:o,triangleIntersectsB:a}=this;o.addTriangleIntersection(t,e,i,s),a.addTriangleIntersection(i,s,t,e)}addEdge(t){this.intersectionEdges.push(t.clone())}reset(){this.triangleIntersectsA.reset(),this.triangleIntersectsB.reset(),this.intersectionEdges=[]}init(){this.enabled&&(this.reset(),Hl(this))}complete(){this.enabled&&Hl(null)}};var Ee=new ft,Zn=new ft,me=new ft,In=new at,ze=new Ot,Jn=new Ot,Ve=new Ot,Cn=new Ot,$n=[],Ze=[],wo=new Set,pf=new B,mf=new B,gf=new we(()=>new Ot),yf=new B,Eo=[];function vf(n,t,e,i,s,o={}){let{useGroups:a=!0}=o,{aIntersections:u,bIntersections:c}=df(n,t),p=[],h=null,d;return d=a?0:-1,_f(n,t,u,e,!1,s,d),xf(n,t,u,e,!1,i,s,d),e.findIndex(_=>_!==6&&_!==5)!==-1&&(s.forEach(_=>_.clearIndexMap()),d=a?n.geometry.groups.length||1:-1,_f(t,n,c,e,!0,s,d),xf(t,n,c,e,!0,i,s,d)),s.forEach(_=>_.clearIndexMap()),$n.length=0,{groups:p,materials:h}}function xf(n,t,e,i,s,o,a,u=0){Ee.copy(t.matrixWorld).invert().multiply(n.matrixWorld),Zn.copy(Ee).invert(),s?me.copy(Ee):me.identity();let c=me.determinant()<0;In.getNormalMatrix(me).multiplyScalar(c?-1:1);let p=n.geometry.groupIndices,h=n.geometry.index,d=n.geometry.attributes.position,y=t.geometry.boundsTree,_=t.geometry.index,S=t.geometry.attributes.position,w=e.ids;for(let E=0,C=w.length;E<C;E++){let A=w[E],x=u===-1?0:p[A]+u,g=3*A,b=g+0,m=g+1,F=g+2;h&&(b=h.getX(b),m=h.getX(m),F=h.getX(F)),ze.a.fromBufferAttribute(d,b),ze.b.fromBufferAttribute(d,m),ze.c.fromBufferAttribute(d,F),s&&(ze.a.applyMatrix4(Ee),ze.b.applyMatrix4(Ee),ze.c.applyMatrix4(Ee)),o.reset(),o.initialize(ze,b,m,F),Eo.length=0,gf.clear(),ze.getNormal(mf);let I=e.coplanarSet.get(A);if(I)for(let L of I){let D=3*L,z=D+0,H=D+1,X=D+2;_&&(z=_.getX(z),H=_.getX(H),X=_.getX(X));let Y=gf.getInstance();Y.a.fromBufferAttribute(S,z),Y.b.fromBufferAttribute(S,H),Y.c.fromBufferAttribute(S,X),s||(Y.a.applyMatrix4(Zn),Y.b.applyMatrix4(Zn),Y.c.applyMatrix4(Zn)),Eo.push(Y)}if(o.addConstraintEdge){let L=e.getIntersectionEdges(A);if(L)for(let D of L)o.addConstraintEdge(D);o.triangulate()}else{let D=e.intersectionSet.get(A);for(let z=0,H=D.length;z<H;z++){let X=D[z],Y=I&&I.has(X),q=3*X,J=q+0,lt=q+1,j=q+2;_&&(J=_.getX(J),lt=_.getX(lt),j=_.getX(j)),Jn.a.fromBufferAttribute(S,J),Jn.b.fromBufferAttribute(S,lt),Jn.c.fromBufferAttribute(S,j),s||(Jn.a.applyMatrix4(Zn),Jn.b.applyMatrix4(Zn),Jn.c.applyMatrix4(Zn)),o.splitByTriangle(Jn,Y)}}let{triangles:T,triangleIndices:P=[],triangleConnectivity:N=[]}=o;for(let L=0,D=a.length;L<D;L++)a[L].initInterpolatedAttributeData(n.geometry,me,In,b,m,F);wo.clear();for(let L=0,D=T.length;L<D;L++){if(wo.has(L))continue;let z=T[L],H=s?null:Ee,X=null;z.getMidpoint(pf);for(let Y=0,q=Eo.length;Y<q;Y++){let J=Eo[Y];if(J.containsPoint(pf)){J.getNormal(yf),X=mf.dot(yf)>0?Or:Dr;break}}X===null&&(X=Gl(z,y,H)),$n.length=0,Ze.length=0;for(let Y=0,q=i.length;Y<q;Y++){let J=Xl(i[Y],X,s);J!==So&&($n.push(J),Ze.push(a[Y]))}if(Ze.length!==0){let Y=[L];for(;Y.length>0;){let q=Y.pop();if(wo.has(q))continue;wo.add(q);let J=P[q],lt=null,j=null,tt=null;J&&(lt=J[0],j=J[1],tt=J[2]);let rt=T[q];ze.getBarycoord(rt.a,Cn.a),ze.getBarycoord(rt.b,Cn.b),ze.getBarycoord(rt.c,Cn.c);for(let Q=0,et=Ze.length;Q<et;Q++){let wt=Ze[Q],ct=$n[Q]===Yi,nt=c!==ct;wt.appendInterpolatedAttributeData(x,Cn.a,lt,nt),nt?(wt.appendInterpolatedAttributeData(x,Cn.c,tt,nt),wt.appendInterpolatedAttributeData(x,Cn.b,j,nt)):(wt.appendInterpolatedAttributeData(x,Cn.b,j,nt),wt.appendInterpolatedAttributeData(x,Cn.c,tt,nt))}}}}}return w.length}function _f(n,t,e,i,s,o,a=0){Ee.copy(t.matrixWorld).invert().multiply(n.matrixWorld),s?me.copy(Ee):me.identity();let u=me.determinant()<0;In.getNormalMatrix(me).multiplyScalar(u?-1:1);let c=t.geometry.boundsTree,p=n.geometry.groupIndices,h=n.geometry.index,y=n.geometry.attributes.position,_=[],S=n.geometry.halfEdges,w=new Set(e.ids),E=zi(n.geometry);for(let C=0;C<E&&w.size!==E;C++){if(w.has(C))continue;w.add(C),_.push(C);let A=3*C,x=A+0,g=A+1,b=A+2;h&&(x=h.getX(x),g=h.getX(g),b=h.getX(b)),Ve.a.fromBufferAttribute(y,x),Ve.b.fromBufferAttribute(y,g),Ve.c.fromBufferAttribute(y,b),s&&(Ve.a.applyMatrix4(Ee),Ve.b.applyMatrix4(Ee),Ve.c.applyMatrix4(Ee));let m=Gl(Ve,c,s?null:Ee);$n.length=0,Ze.length=0;for(let F=0,I=i.length;F<I;F++){let T=Xl(i[F],m,s);T!==So&&($n.push(T),Ze.push(o[F]))}for(;_.length>0;){let F=_.pop();for(let I=0;I<3;I++){let T=S.getSiblingTriangleIndex(F,I);T!==-1&&!w.has(T)&&(_.push(T),w.add(T))}if(Ze.length!==0){let I=3*F,T=I+0,P=I+1,N=I+2;h&&(T=h.getX(T),P=h.getX(P),N=h.getX(N));let L=a===-1?0:p[F]+a;if(Ve.a.fromBufferAttribute(y,T),Ve.b.fromBufferAttribute(y,P),Ve.c.fromBufferAttribute(y,N),!ke(Ve))for(let D=0,z=Ze.length;D<z;D++){let H=Ze[D],q=$n[D]===Yi!==u;H.appendIndexFromGeometry(n.geometry,me,In,L,T,q),q?(H.appendIndexFromGeometry(n.geometry,me,In,L,N,q),H.appendIndexFromGeometry(n.geometry,me,In,L,P,q)):(H.appendIndexFromGeometry(n.geometry,me,In,L,P,q),H.appendIndexFromGeometry(n.geometry,me,In,L,N,q))}}}}}function lx(n){return n=~~n,n+4-n%4}var To=class{constructor(t,e=500){this.expansionFactor=1.5,this.type=t,this.length=0,this.array=null,this.setSize(e)}setType(t){if(t===this.type)return;if(this.length!==0)throw new Error("TypeBackedArray: Cannot change the type while there is used data in the buffer.");let e=this.array.buffer;this.array=new t(e),this.type=t}setSize(t){if(this.array&&t===this.array.length)return;let e=this.type,i=uo()?SharedArrayBuffer:ArrayBuffer,s=new e(new i(lx(t*e.BYTES_PER_ELEMENT)));this.array&&s.set(this.array,0),this.array=s}expand(){let{array:t,expansionFactor:e}=this;this.setSize(t.length*e)}push(...t){let{array:e,length:i}=this;i+t.length>e.length&&(this.expand(),e=this.array);for(let s=0,o=t.length;s<o;s++)e[i+s]=t[s];this.length+=t.length}clear(){this.length=0}};var ge=new B,Yl=new B,ql=new B,Zl=new B,Ao=new ve,cx=new ve,ux=new ve,hx=new ve;function fx(n,t,e,i,s,o=!1,a=!1){return s.set(0,0,0,0).addScaledVector(n,i.x).addScaledVector(t,i.y).addScaledVector(e,i.z),o&&s.normalize(),a&&s.multiplyScalar(-1),s}function Sf(n,t,e){switch(t){case 1:e.push(n.x);break;case 2:e.push(n.x,n.y);break;case 3:e.push(n.x,n.y,n.z);break;case 4:e.push(n.x,n.y,n.z,n.w);break}}var Fr=class extends To{get count(){return this.length/this.itemSize}constructor(...t){super(...t),this.itemSize=1,this.normalized=!1}},Po=class{constructor(){this.attributeData={},this.groupIndices=[],this.forwardIndexMap=new Map,this.invertedIndexMap=new Map,this.interpolatedFields={}}initFromGeometry(t,e){this.clear();let{attributeData:i}=this,s=t.attributes;for(let o=0,a=e.length;o<a;o++){let u=e[o],c=s[u],p=c.array.constructor;i[u]||(i[u]=new Fr(p)),i[u].setType(p),i[u].itemSize=c.itemSize,i[u].normalized=c.normalized}for(let o in i.attributes)e.includes(o)||i.delete(o)}initInterpolatedAttributeData(t,e,i,s,o,a){let{attributeData:u,interpolatedFields:c}=this,{attributes:p}=t;for(let h in u){let d=p[h];if(!d)throw new Error(`CSG Operations: Attribute ${h} not available on geometry.`);let y,_,S;if(h==="position"?(y=Yl.fromBufferAttribute(d,s).applyMatrix4(e),_=ql.fromBufferAttribute(d,o).applyMatrix4(e),S=Zl.fromBufferAttribute(d,a).applyMatrix4(e)):h==="normal"?(y=Yl.fromBufferAttribute(d,s).applyNormalMatrix(i),_=ql.fromBufferAttribute(d,o).applyNormalMatrix(i),S=Zl.fromBufferAttribute(d,a).applyNormalMatrix(i)):h==="tangent"?(y=Yl.fromBufferAttribute(d,s).transformDirection(e),_=ql.fromBufferAttribute(d,o).transformDirection(e),S=Zl.fromBufferAttribute(d,a).transformDirection(e)):(y=cx.fromBufferAttribute(d,s),_=ux.fromBufferAttribute(d,o),S=hx.fromBufferAttribute(d,a)),!c[h])c[h]=[y.clone(),_.clone(),S.clone()];else{let w=c[h];w[0].copy(y),w[1].copy(_),w[2].copy(S)}}}appendInterpolatedAttributeData(t,e,i=null,s=!1){let{groupIndices:o,attributeData:a,interpolatedFields:u,forwardIndexMap:c,invertedIndexMap:p}=this;for(;o.length<=t;)o.push(new Fr(Uint32Array));let h=s?p:c,d=o[t];if(i!==null&&h.has(i))d.push(h.get(i));else{h.set(i,a.position.count),d.push(a.position.count);for(let y in u){let _=a[y],S=y==="normal"||y==="tangent",w=s&&S,E=_.itemSize,[C,A,x]=u[y];fx(C,A,x,e,Ao,S,w),Sf(Ao,E,_)}}}appendIndexFromGeometry(t,e,i,s,o,a=!1){let{groupIndices:u,attributeData:c,forwardIndexMap:p,invertedIndexMap:h}=this;for(;u.length<=s;)u.push(new Fr(Uint32Array));let d=a?h:p,y=u[s];if(o!==null&&d.has(o))y.push(d.get(o));else{d.set(o,c.position.count),y.push(c.position.count);let{attributes:_}=t;for(let S in c){let w=c[S],E=_[S];if(!E)throw new Error(`CSG Operations: Attribute ${S} not available on geometry.`);let C=E.itemSize;S==="position"?(ge.fromBufferAttribute(E,o).applyMatrix4(e),w.push(ge.x,ge.y,ge.z)):S==="normal"?(ge.fromBufferAttribute(E,o).applyNormalMatrix(i),a&&ge.multiplyScalar(-1),w.push(ge.x,ge.y,ge.z)):S==="tangent"?(ge.fromBufferAttribute(E,o).transformDirection(e),a&&ge.multiplyScalar(-1),w.push(ge.x,ge.y,ge.z)):(Ao.fromBufferAttribute(E,o),Sf(Ao,C,w))}}}buildGeometry(t,e){let i=!1,{groupIndices:s,attributeData:o}=this,{attributes:a,index:u}=t;for(let h in o){let d=o[h],{type:y,itemSize:_,normalized:S,length:w,count:E}=d,C=d.array.buffer,A=a[h];(!A||A.count<E||A.array.type!==y)&&(A=new Pt(new y(w),_,S),t.setAttribute(h,A),i=!0),A.array.set(new y(C,0,w),0),A.needsUpdate=!0}let c=s.reduce((h,d)=>d.count+h,0);(!t.index||u.count<c||u.array.type!==Uint32Array)&&(t.setIndex(new Pt(new Uint32Array(c),1)),i=!0),t.clearGroups();let p=0;for(let h=0,d=Math.min(e.length,s.length);h<d;h++){let{index:y,materialIndex:_}=e[h],{count:S}=s[y],w=s[y].array.buffer;S!==0&&(t.index.array.set(new Uint32Array(w,0,S),p),t.addGroup(p,S,_),p+=S)}t.setDrawRange(0,p),t.boundsTree=null,t.boundingBox=null,t.boundingSphere=null,i&&t.dispose()}clearIndexMap(){this.forwardIndexMap.clear(),this.invertedIndexMap.clear()}clear(){let{groupIndices:t,attributeData:e}=this;this.interpolatedFields={};for(let i in e)e[i].clear();t.forEach(i=>{i.clear()}),this.clearIndexMap()}};function Mf(n,t){for(let e in n.attributes)t.includes(e)||(n.deleteAttribute(e),n.dispose());return n}function bf(n,t){let e=[];for(let i=0,s=n.length;i<s;i++){let o=n[i],a=t[o.materialIndex];e.push({...o,materialIndex:t.indexOf(a)})}return e}function wf(n,t){let e=[],i=new Map;for(let s=0,o=n.length;s<o;s++){let a=n[s];i.has(a.materialIndex)||(i.set(a.materialIndex,e.length),e.push(t[a.materialIndex])),a.materialIndex=i.get(a.materialIndex)}return e}function Ef(n){for(let t=0;t<n.length-1;t++){let e=n[t],i=n[t+1];if(e.materialIndex===i.materialIndex){let s=e.start,o=i.start+i.count;i.start=s,i.count=o-s,n.splice(t,1),t--}}}function Jl(n,t){let e=t;return Array.isArray(t)||(e=[],n.forEach(i=>{e[i.materialIndex]=t})),e}var Co=class{get useCDTClipping(){return this.triangleSplitter instanceof Ir}set useCDTClipping(t){t!==this.useCDTClipping&&(this.triangleSplitter=t?new Ir:new Lr)}constructor(){this.triangleSplitter=new Lr,this.geometryBuilders=[],this.attributes=["position","uv","normal"],this.useGroups=!0,this.consolidateGroups=!0,this.removeUnusedMaterials=!0,this.debug=new bo}getGroupRanges(t){return!this.useGroups||t.groups.length===0?[{start:0,count:1/0,materialIndex:0}]:t.groups.map(i=>({...i}))}evaluate(t,e,i,s=new cn){let o=!0;if(Array.isArray(i)||(i=[i]),Array.isArray(s)||(s=[s],o=!1),s.length!==i.length)throw new Error("Evaluator: operations and target array passed as different sizes.");t.prepareGeometry(),e.prepareGeometry();let{triangleSplitter:a,geometryBuilders:u,attributes:c,useGroups:p,consolidateGroups:h,removeUnusedMaterials:d,debug:y}=this;for(;u.length<s.length;)u.push(new Po);s.forEach((x,g)=>{u[g].initFromGeometry(t.geometry,c),Mf(x.geometry,c)}),y.init(),vf(t,e,i,a,u,{useGroups:p}),y.complete();let _=this.getGroupRanges(t.geometry),S=Jl(_,t.material),w=this.getGroupRanges(e.geometry),E=Jl(w,e.material);w.forEach(x=>x.materialIndex+=S.length);let C=[...S,...E],A=[..._,...w].map((x,g)=>({...x,index:g}));return p?p&&h&&(A=bf(A,C),A.sort((x,g)=>x.materialIndex-g.materialIndex)):A=[{start:0,count:1/0,index:0,materialIndex:0}],s.forEach((x,g)=>{let b=x.geometry;u[g].buildGeometry(b,A),t.matrixWorld.decompose(x.position,x.quaternion,x.scale),x.updateMatrix(),x.matrixWorld.copy(t.matrixWorld),p?(x.material=C,h&&Ef(b.groups),d&&(x.material=wf(b.groups,C))):x.material=C[0]}),o?s:s[0]}evaluateHierarchy(t,e=new cn){t.updateMatrixWorld(!0);let i=(o,a)=>{let u=o.children;for(let c=0,p=u.length;c<p;c++){let h=u[c];h.isOperationGroup?i(h,a):a(h)}},s=o=>{let a=o.children,u=!1;for(let p=0,h=a.length;p<h;p++){let d=a[p];u=s(d)||u}let c=o.isDirty();if(c&&o.markUpdated(),u&&!o.isOperationGroup){let p;return i(o,h=>{p?p=this.evaluate(p,h,h.operation):p=this.evaluate(o,h,h.operation)}),o._cachedGeometry=p.geometry,o._cachedMaterials=p.material,!0}else return u||c};return s(t),e.geometry=t._cachedGeometry,e.material=t._cachedMaterials,e}reset(){this.triangleSplitter.reset()}};var tc=new Co;tc.useGroups=!1;tc.attributes=["position","normal"];var px={profile:["point","rect","circle","ellipse","line","region","spline","polyline"],mode:["solid","thin"],side:["inside","outside","center"],plane:["XY","XZ","YZ","CUSTOM"],operation:["new","join","cut"]};function Tf(n,t=1/0){for(let e=0;e<n.length;e++)if(!Number.isFinite(n[e])||Math.abs(n[e])>t)return!1;return!0}function Ql({id:n,vertices:t,triangles:e},i){if(typeof n!="string"||!Array.isArray(t)||t.length>3e6||t.length%3||!Array.isArray(e)||e.length>3e6||e.length%3)throw Error("\u7ACB\u4F53\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");let s=i&&sn(i)?.array,o=i?.index?.array,a=t.length/3;if(s?.length===t.length&&o?.length===e.length){let u=!0;for(let c=0;c<t.length;c++){let p=t[c];if(!Number.isFinite(p)||Math.abs(p)>1e5)throw Error("\u7ACB\u4F53\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");Object.is(p,s[c])||(u=!1)}for(let c=0;c<e.length;c++){let p=e[c];if(!Number.isInteger(p)||p<0||p>=a)throw Error("\u7ACB\u4F53\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");Object.is(p,o[c])||(u=!1)}return u}if(!Tf(t,1e5))throw Error("\u7ACB\u4F53\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");for(let u=0;u<e.length;u++){let c=e[u];if(!Number.isInteger(c)||c<0||c>=a)throw Error("\u7ACB\u4F53\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059")}}var Af=Symbol("validate each CAD output immediately before staging");function qi(n,t){if(n?.surfaceProjection!==void 0&&pc(n),Ou(n),Du(n),Rs(n),Ds(n),vu(n),Nu(n),Au(n),!n||typeof n!="object")throw Error("\u5F62\u72B6\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.machiningSuppressed!==void 0){let e=n.cadResult??n;if(typeof n.machiningSuppressed!="boolean"||!Qa(n)||n.machiningSuppressed&&(e.outputs?.length!==0||e.remove?.length!==0))throw Error("\u52A0\u5DE5\u5DE5\u7A0B\u306E\u4E00\u6642\u89E3\u9664\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059")}if(n.openingSketch!==void 0){let e=n.openingSketch;if(n.kind!=="sketch"||!e||typeof e.sketchId!="string"||!e.sketchId||e.sketchId.length>100||!Number.isInteger(e.index)||e.index<0||!Number.isFinite(e.clearance)||e.clearance<0||e.clearance>1e4||e.clearance>0&&e.clearance<.001||!Array.isArray(e.outline)||e.outline.length<3||e.outline.length>2e4||e.outline.some(i=>!Array.isArray(i)||i.length!==2||i.some(s=>!Number.isFinite(s)||Math.abs(s)>25e3)))throw Error("\u958B\u53E3\u30B9\u30B1\u30C3\u30C1\u306E\u5143\u306E\u8F2A\u90ED\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059")}if(n.sketchSection!==void 0&&(typeof n.sketchSection!="boolean"||n.kind!=="sketch"))throw Error("\u30B9\u30B1\u30C3\u30C1\u306E\u65AD\u9762\u8868\u793A\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.construction!==void 0&&(typeof n.construction!="boolean"||n.kind!=="sketch"))throw Error("\u88DC\u52A9\u7DDA\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(Gu(n),nl(n),Fu(n),ku(n),n.endPlane!==void 0){if(n.kind!=="extrusion"||n.gridExtentPlane||n.throughAll||n.untilSolid)throw Error("\u5230\u9054\u5148\u306E\u9762\u3068\u30B0\u30EA\u30C3\u30C9\u30FB\u8CAB\u901A\u30FB\u30BD\u30EA\u30C3\u30C9\u63A5\u89E6\u306F\u540C\u6642\u306B\u4F7F\u3048\u307E\u305B\u3093");Uu(n,n.endPlane)}if(n.offsetLink!==void 0){let e=n.offsetLink;if(n.kind!=="sketch"||!e||typeof e!="object"||!Number.isFinite(e.distance)||Math.abs(e.distance)<.001||Math.abs(e.distance)>1e4||typeof e.allAround!="boolean"||!Number.isInteger(e.index)||!Number.isInteger(e.count)||e.count<1||e.count>150||e.index<0||e.index>=e.count)throw Error("\u30AA\u30D5\u30BB\u30C3\u30C8\u306E\u8FFD\u5F93\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059");if(on(e.region),!e.region.overlapSource)throw Error("\u30AA\u30D5\u30BB\u30C3\u30C8\u5143\u306E\u533A\u5207\u3089\u308C\u305F\u9818\u57DF\u304C\u3042\u308A\u307E\u305B\u3093");nl({overlapOnly:!0,mode:"solid",region:e.region,overlapTargets:e.region.overlapTargets})}if(n.sourceSketchIds!==void 0&&(!Array.isArray(n.sourceSketchIds)||n.sourceSketchIds.length>150||n.sourceSketchIds.some(e=>typeof e!="string"||!e||e.length>100)))throw Error("\u62BC\u3057\u51FA\u3057\u5143\u306E\u30B9\u30B1\u30C3\u30C1\u60C5\u5831\u304C\u4E0D\u6B63\u3067\u3059");if(n.kind==="referenceImage")return Yu(n);if(n.cadResult&&qi({kind:"cadop",...n.cadResult}),n.kind==="plane"){if(Mn(n.frame),n.workOrigin!==void 0&&(n.workOrigin!==!0||n.anchor===void 0))throw Error("\u4F5C\u696D\u539F\u70B9\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044");if(n.anchor!==void 0&&(!Array.isArray(n.anchor)||n.anchor.length!==3||n.anchor.some(e=>!Number.isFinite(e)||Math.abs(e)>1e5)||Math.abs(new B(...n.anchor).dot(bt(n).n)-n.offset)>1e-4))throw Error("\u5E73\u9762\u306E\u4E2D\u5FC3\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");if(!Number.isFinite(n.offset)||Math.abs(n.offset)>1e4)throw Error("\u5E73\u9762\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059");return n}if(n.kind==="cadop"){if(!Array.isArray(n.outputs)||n.outputs.length>100||!Array.isArray(n.remove))throw Error("CAD\u5DE5\u7A0B\u304C\u4E0D\u6B63\u3067\u3059");if(t!==Af)for(let e of n.outputs)Ql(e);return n}if(n.contactOnly!==void 0&&typeof n.contactOnly!="boolean")throw Error("\u63A5\u89E6\u90E8\u5206\u3060\u3051\u306E\u62BC\u3057\u51FA\u3057\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.untilSolid!==void 0&&typeof n.untilSolid!="boolean")throw Error("\u30BD\u30EA\u30C3\u30C9\u63A5\u89E6\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.untilSolid&&(n.gridExtentPlane||n.throughAll||n.cutAllBodies))throw Error("\u30BD\u30EA\u30C3\u30C9\u63A5\u89E6\u3068\u30B0\u30EA\u30C3\u30C9\u30FB\u8CAB\u901A\u306F\u540C\u6642\u306B\u4F7F\u3048\u307E\u305B\u3093");if(n.targetBodies&&(n.targetAllBodies===!0||n.cutAllBodies===!0))throw Error("\u5BFE\u8C61\u30DC\u30C7\u30A3\u306E\u6307\u5B9A\u65B9\u6CD5\u304C\u4E0D\u6B63\u3067\u3059");if(n.targetBodies!==void 0&&(!Array.isArray(n.targetBodies)||!n.targetBodies.length||n.targetBodies.length>100||new Set(n.targetBodies).size!==n.targetBodies.length||n.targetBodies.some(e=>typeof e!="string"||!e||e.length>100)))throw Error("\u52A0\u5DE5\u3059\u308B\u5BFE\u8C61\u30DC\u30C7\u30A3\u30921\u500B\u4EE5\u4E0A\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");if(n.targetAllBodies!==void 0&&typeof n.targetAllBodies!="boolean")throw Error("\u5168\u3066\u306E\u5BFE\u8C61\u30DC\u30C7\u30A3\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.cutAllBodies!==void 0&&typeof n.cutAllBodies!="boolean")throw Error("\u5168\u30DC\u30C7\u30A3\u5207\u308A\u53D6\u308A\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.thinSourceFill!==void 0&&typeof n.thinSourceFill!="boolean")throw Error("\u8584\u3044\u62BC\u3057\u51FA\u3057\u306E\u6839\u5143\u88DC\u5B8C\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.skipHoleWalls!==void 0&&typeof n.skipHoleWalls!="boolean")throw Error("\u7A74\u5074\u306E\u8584\u3044\u62BC\u3057\u51FA\u3057\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.gridExtentPlane!==void 0&&!["XY","XZ","YZ"].includes(n.gridExtentPlane))throw Error("\u30B0\u30EA\u30C3\u30C9\u5E73\u9762\u306E\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059");if(n.plane==="CUSTOM"&&Mn(n.frame),["spline","polyline"].includes(n.profile)&&(!Array.isArray(n.points)||n.points.length<2||n.points.length>(n.profile==="polyline"?2e4:200)||n.points.some(e=>!Array.isArray(e)||e.length!==2||e.some(i=>!Number.isFinite(i)||Math.abs(i)>25e3))))throw Error("\u30B9\u30D7\u30E9\u30A4\u30F3\u306E\u70B9\u304C\u4E0D\u6B63\u3067\u3059");if(n.profile==="spline"&&n.tangents!==void 0&&(!n.tangents||typeof n.tangents!="object"||Array.isArray(n.tangents)||Object.entries(n.tangents).some(([e,i])=>!["start","end"].includes(e)||i!==null&&(!Number.isFinite(i)||Math.abs(i)>360))))throw Error("\u63A5\u7DDA\u306E\u89D2\u5EA6\u306F\u2212360\u301C360\xB0\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");if(n.profile==="spline"&&n.tangentLengths!==void 0&&(!n.tangentLengths||typeof n.tangentLengths!="object"||Array.isArray(n.tangentLengths)||Object.entries(n.tangentLengths).some(([e,i])=>!["start","end"].includes(e)||!Number.isFinite(i)||i<.01||i>1e4)))throw Error("\u63A5\u7DDA\u30CF\u30F3\u30C9\u30EB\u306E\u9577\u3055\u306F0.01\u301C10000 mm\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");for(let[e,i]of Object.entries(px))if(!i.includes(n[e]))throw Error("\u8A2D\u5B9A\u304C\u4E0D\u6B63\u3067\u3059: "+e);for(let e of["width","height","diameter","depth","wall","x","y","z","angle"])if(typeof n[e]!="number"||!Number.isFinite(n[e])||Math.abs(n[e])>1e4)throw Error("\u5BF8\u6CD5\u306F\u6709\u9650\u306E\u6570\u5024\uFF08\xB110000mm\u4EE5\u5185\uFF09\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(n.profile==="ellipse"&&(!(n.width>=n.height)||n.height<=0))throw Error("\u6955\u5186\u306E\u9577\u5F84\u306F\u77ED\u5F84\u4EE5\u4E0A\u3001\u77ED\u5F84\u306F0\u3088\u308A\u5927\u304D\u304F\u3057\u3066\u304F\u3060\u3055\u3044\u3002");for(let e of n.profile==="ellipse"?["diameter","wall"]:["width","height","diameter","wall"])if(n[e]<.1)throw Error("\u5BF8\u6CD5\u30FB\u58C1\u539A\u306F0.1mm\u4EE5\u4E0A\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(Math.abs(n.depth)<.1)throw Error("\u62BC\u3057\u51FA\u3057\u8DDD\u96E2\u306F\u7D76\u5BFE\u50240.1mm\u4EE5\u4E0A\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(mc(n),n.holesOnly&&(n.operation!=="new"||n.mode!=="solid"||n.profile!=="region"||!n.region?.holes?.length))throw Error("\u65B0\u898F\uFF08\u7A74\u3060\u3051\uFF09\u306F\u7A74\u306E\u3042\u308B\u5E73\u9762\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044");if(n.profile==="line"&&n.mode!=="thin")throw Error("\u76F4\u7DDA\u306B\u306F\u8584\u3044\u62BC\u3057\u51FA\u3057\u3092\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(n.profile==="point"&&n.kind!=="sketch")throw Error("\u70B9\u306F\u62BC\u3057\u51FA\u305B\u307E\u305B\u3093");if(n.kind==="sketch"&&n.profile==="region")throw Error("\u9818\u57DF\u306F\u62BC\u3057\u51FA\u3057\u5DE5\u7A0B\u306B\u306E\u307F\u4F7F\u7528\u3067\u304D\u307E\u3059");if(n.profile==="region"&&(on(n.region),n.region.gapFill&&Zu(n.region),n.region.plane!==n.plane))throw Error("\u9818\u57DF\u306E\u5E73\u9762\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093");if(n.mode==="thin"&&n.profile!=="line"&&n.profile!=="region"){let e=n.side==="inside"?n.wall:n.side==="center"?n.wall/2:0;if((n.profile==="circle"?n.diameter:Math.min(n.width,n.height))-2*e<.1)throw Error("\u58C1\u539A\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002\u5185\u5074\u306B0.1mm\u4EE5\u4E0A\u306E\u7A7A\u9593\u3092\u6B8B\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}return n}function $l(n,t,e){return n.moveTo(-t/2,-e/2),n.lineTo(t/2,-e/2),n.lineTo(t/2,e/2),n.lineTo(-t/2,e/2),n.closePath(),n}function mx(n){return Bs(gx(n))}function gx(n){let t=qi(n);if(!t.symmetric)return Io(t);let e=Math.abs(t.depth),i=bt(t.region||t).n;if(!t.taperAngle&&!t.thinFloor)return Io({...t,symmetric:!1,depth:e*2}).translate(...i.multiplyScalar(-e).toArray());let s=[];try{for(let o of[1,-1])s.push(Io({...t,symmetric:!1,depth:o*e,thinFloor:t.thinFloor&&t.thinFloor/2}));return Xu(s,t)}finally{for(let o of s)o.dispose()}}function Kl(...n){let t=Iu(...n);try{return _u(t)}finally{t.dispose()}}function yx(n){let t=[],i=Math.sign(n.depth),s=n.diameter/2,o=n.counterboreDiameter/2,a=n.counterboreDepth,u=n.countersink?yu(n):[[o,0],[o,a],[s,a],[s,Math.abs(n.depth)]];i<0&&u.reverse();let c=([_,S])=>Array.from({length:128},(w,E)=>{let C=2*Math.PI*E/128;return[_*Math.cos(C),_*Math.sin(C),i*S]}),p=u.map(c),h=p[0],d=p.at(-1);for(let _=0;_<128;_++){let S=(_+1)%128;t.push(0,0,h[_][2],...h[S],...h[_],0,0,d[_][2],...d[_],...d[S]);for(let w=1;w<p.length;w++){let E=p[w-1],C=p[w];t.push(...E[_],...E[S],...C[S],...E[_],...C[S],...C[_])}}let y=new ce;return y.setAttribute("position",new Pt(new Float64Array(t),3)),y.computeVertexNormals(),y.applyMatrix4(kn(n)).translate(n.x,n.y,n.z)}function Io(n){if(Ei(n))return Su(n);if(n.countersink||n.counterbore)return yx(n);let t=n;if(t.profileOffset){let a=Bu(t.capHoles?{...t.region,holes:[]}:t.region,t.profileOffset),u=a.map(c=>Io({...t,profileOffset:0,region:c}));if(u.length===1)return u[0];try{return xr(u)}finally{u.forEach(c=>c.dispose())}}if(t.holesOnly){let a=t.region.holes.map(c=>Kl({...t.region,outer:c,holes:[]},t.depth,"solid",2,"inside",!1,t.taperAngle??0,t)),u=xr(a);for(let c of a)c.dispose();return u}if(t.capHoles&&t.mode==="solid"&&t.region&&(t={...t,region:{...t.region,holes:[]}}),t.profile==="region")return Kl(t.region,t.depth,t.mode,t.wall,t.side,t.skipHoleWalls===!0,t.taperAngle??0,t);let e=new Bn,i=t.mode==="thin"?t.side==="outside"?t.wall:t.side==="center"?t.wall/2:0:0,s=t.side==="inside"?t.wall:t.side==="center"?t.wall/2:0;if(t.profile==="ellipse"){if(t.mode==="thin"){let a={...t,offset:qe(t).offset,outer:Hn(t).slice(0,-1),holes:[]};return Kl(a,t.depth,t.mode,t.wall,t.side,!1,t.taperAngle??0,t)}e.absellipse(0,0,t.width/2,t.height/2,0,2*Math.PI,!1)}else if(t.profile==="rect")$l(e,t.width+2*i,t.height+2*i),t.mode==="thin"&&e.holes.push($l(new Xe,t.width-2*s,t.height-2*s));else if(t.profile==="circle"){if(e.absarc(0,0,t.diameter/2+i,0,Math.PI*2,!1),t.mode==="thin"){let a=new Xe;a.absarc(0,0,t.diameter/2-s,0,Math.PI*2,!0),e.holes.push(a)}}else{$l(e,t.width,t.wall);let a=t.side==="inside"?t.wall/2:t.side==="outside"?-t.wall/2:0;e.getPoints(),e.userData={shift:a}}let o=Fs(e,{depth:Math.abs(t.depth),bevelEnabled:!1,curveSegments:64,steps:1,floorDepth:Math.sign(t.depth)*(t.thinFloor??0)});return ks(o,[e],t.depth,t.taperAngle??0,t),t.profile==="line"&&o.translate(0,e.userData.shift,0),t.depth<0&&o.translate(0,0,t.depth),o.rotateZ(t.angle*Math.PI/180),t.frame?o.applyMatrix4(kn(t)):t.plane==="XZ"&&o.rotateX(-Math.PI/2),!t.frame&&t.plane==="YZ"&&o.rotateY(Math.PI/2),o.translate(t.x,t.y,t.z),o}function jl(n,t,e,i=il(n)){if(i)return n=i,t===Ce&&n instanceof Float32Array||t===Fn&&n instanceof Uint32Array?new Pt(n,e):new t(n,e);let s=new t(n.length,e),o=s.array;for(let a=0;a<n.length;a++)o[a]=n[a];return s}function xx(n){let t=new ce,e=il(n.vertices);t.setAttribute("position",jl(n.vertices,Ce,3,e||null)),e?xu(t,e):wi(t,n.vertices);let i=n.vertices.length/3>65535&&n.triangles.some(s=>s>=65535);return t.setIndex(jl(n.triangles,i?Fn:xi,1)),Array.isArray(n.normals)&&n.normals.length===n.vertices.length&&Tf(n.normals)?t.setAttribute("normal",jl(n.normals,Ce,3)):(t.computeVertexNormals(),t.userData.derivedCadNormals=!0),t.userData.cadCoordinatePrecision=n.cadCoordinatePrecision===!0,t.userData.faceGroups=n.faceGroups,t.userData.planarFaces=n.planarFaces,t}function Pf(n,t){return _x(n,t).next().value}function*_x(n,{onLegacyStep:t,retain:e,retainLink:i,onExtrusion:s}={},o=!1){let a=new Map,u=new Map,c=new Map;n.forEach((h,d)=>{for(let y of h.cadResult?.outputs||(h.kind==="cadop"?h.outputs:[]))u.set(y.id,d);e&&!h.cadResult&&(!h.kind||h.kind==="extrusion")&&h.operation!=="new"&&c.set(h.target,d)});let p=i?qa(n):null;try{for(let h=0;h<n.length;h++){let d=n[h];if(d.cadResult&&(d={kind:"cadop",...d.cadResult}),d.kind==="sketch"||d.kind==="plane"||d.kind==="referenceImage")continue;if(d.kind==="cadop"){d={...d,outputs:d.outputs.filter(w=>u.get(w.id)===h)},qi(d,o||e?Af:void 0);for(let w of d.remove)a.get(w)?.geometry?.dispose(),a.delete(w);for(let w of d.outputs){let E=!1,C=b=>(E=!0,Ql(w,b)),A=p?.has(w.id),x=!A&&(c.get(w.id)??-1)<h&&e?.(w.id,d,w,C);if(!E&&(o||e)&&Ql(w),a.get(w.id)?.geometry?.dispose(),A){a.set(w.id,{pendingLink:!0});continue}if(x){a.set(w.id,{retained:!0,reference:x,walls:[]});continue}let g=new cn(xx(w));g.updateMatrixWorld(!0),a.set(w.id,g),o&&(g.geometry.computeBoundingBox(),g.geometry.computeBoundingSphere(),yield)}continue}if((u.get(d.operation==="new"?d.id:d.target)??-1)>h)continue;let y=d.operation==="new"&&(c.get(d.id)??-1)<h&&e?.(d.id,d);if(y){qi(d),a.set(d.id,{retained:!0,reference:y,walls:[],primitive:d});continue}let _=s?performance.now():0,S=new cn(mx(d));if(S.updateMatrixWorld(!0),e&&d.operation==="new"&&(S.primitive=d),d.operation==="new")a.set(d.id,S);else{let w=a.get(d.target);if(!w)throw S.geometry.dispose(),Error("\u7DE8\u96C6\u5BFE\u8C61\u306E\u30DC\u30C7\u30A3\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u5148\u306B\u65B0\u898F\u30DC\u30C7\u30A3\u3092\u4F5C\u6210\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let E;try{E=tc.evaluate(w,S,d.operation==="cut"?1:0),E.updateMatrixWorld(!0)}finally{S.geometry.dispose()}w.geometry.dispose(),a.set(d.target,E),t?.(h,d.target,E)}s?.(d,performance.now()-_)}for(let h of a.values())h.geometry&&(h.geometry.userData.circularWalls=[]);for(let h of n){let d=a.get(h.operation==="new"?h.id:h.target);if(d&&!d.pendingLink&&!tl(h))for(let y of Vu(h))(d.retained?d.walls:d.geometry.userData.circularWalls).push(y)}return gu(p||qa(n),h=>a.get(h),(h,d,y)=>{let _=d.retained&&i?.(h,y);if(_){a.set(h,{retained:!0,reference:_,link:y,walls:[]});return}let S=d.reference||d.geometry,w=S.clone(),E=sn(S),C=mu(y);d.retained||C.multiply(d.matrixWorld);let A=new B,x=new Array(E.count*3);for(let b=0;b<E.count;b++)A.fromBufferAttribute(E,b).applyMatrix4(C).toArray(x,b*3);w.setAttribute("position",new Ce(x,3)),wi(w,x),w.computeVertexNormals(),w.boundingBox=null,w.boundingSphere=null,w.userData={cadCoordinatePrecision:!0,linkedSource:y.target};let g=new cn(w);g.link=y,g.updateMatrixWorld(!0),a.get(h)?.geometry?.dispose(),a.set(h,g)}),a}catch(h){for(let d of a.values())d.geometry?.dispose();throw h}}var vx=new Set(["name","historyGroup","groupId","groupNumber","groupHidden","textOutline","solidBoundaryLink","offsetLink","bodyColors","automaticBodyColors"]),Cf=n=>Object.fromEntries(Object.entries(n).filter(([t])=>!vx.has(t)));function Rn(n){let t=new Map;for(let e of n){let i=e.cadResult||(e.kind==="cadop"?e:null);if(i){for(let s of i.remove||[])t.delete(s);for(let s of i.outputs||[])t.set(s.id,{legacy:!1,steps:[{kind:"cadop",id:e.id,outputs:[s],remove:[]}]});continue}if(!["sketch","plane","referenceImage"].includes(e.kind))if(e.operation==="new")t.set(e.id,{legacy:!1,steps:[Cf(e)]});else{let s=t.get(e.target);s&&(s.steps.push(Cf(e)),s.legacy=!0)}}for(let[e,i]of t)i.legacy&&(i.key=JSON.stringify([e,i.steps]));return t}function Br(n,t,{packed:e=!1}={}){let i=t.geometry,s=sn(i),o=i.attributes.normal,a=c=>e?c.slice():Array.from(c),u=i.index?a(i.index.array):(e?Uint32Array:Array).from({length:s.count},(c,p)=>p);return{id:n,vertices:a(s.array),triangles:u,...o?{normals:a(o.array)}:{},...i.userData.faceGroups?{faceGroups:structuredClone(i.userData.faceGroups)}:{},...i.userData.planarFaces?{planarFaces:[...i.userData.planarFaces]}:{},cadCoordinatePrecision:i.userData.cadCoordinatePrecision===!0}}function If(n){return ArrayBuffer.isView(n.vertices)?{...n,vertices:Array.from(n.vertices),triangles:Array.from(n.triangles),...n.normals?{normals:Array.from(n.normals)}:{}}:n}function Sx(n,t){if(!t?.length)return n;let e=new Map(t.map(i=>[i.id,{...i}]));return n.map(i=>{let s=i.operation==="new"?i.id:i.target,o=e.get(s);return!o||--o.length!==0?i:{kind:"cadop",id:i.id,remove:[],outputs:[If(o.output)]}})}function Rf({features:n,seeds:t},e,i){let s=new Map,o=Rn(n),a,u=0,c=new Map;i&&n.forEach((h,d)=>{(h.operation==="cut"||h.operation==="join")&&c.set(h.target,d)});function p(h,d,y){let _=Br(h,y,{packed:!0}),S=d.key,w=(_.vertices.length+_.triangles.length+(_.normals?.length||0))*8+S.length*2,E=s.get(S);for(E&&(u-=E.size),s.delete(S),s.set(S,{key:S,output:_,stepCount:d.steps.length,size:w}),u+=w;u>96*1024*1024&&s.size>1;){let C=s.keys().next().value;u-=s.get(C).size,s.delete(C)}}try{a=Pf(Sx(n,t),{onLegacyStep:(h,d,y)=>{if(e?.(h,d),i){c.get(d)>h&&i(h,d,y);return}let _=Rn(n.slice(0,h+1)).get(d);_?.legacy&&o.get(d)?.key!==_.key&&p(d,_,y)}});for(let[h,d]of o)if(d.legacy){let y=a.get(h),_=Br(h,y,{packed:!0});s.delete(d.key),s.set(d.key,{key:d.key,output:_,stepCount:d.steps.length})}return[...s.values()].map(({key:h,output:d,stepCount:y})=>({key:h,output:d,stepCount:y}))}finally{for(let h of a?.values()||[])h.geometry.dispose()}}function ec(n){return n.flatMap(({output:t})=>[t.vertices.buffer,t.triangles.buffer,...t.normals?[t.normals.buffer]:[]])}function Lf(n,t){let e=n.attributes.position,i=n.index,s=new Uint32Array(e.array.buffer,e.array.byteOffset,e.array.length),o=2166136261;for(let a of t){let{start:u,count:c}=a??{};if(!Number.isInteger(u)||!Number.isInteger(c)||u<0||c<=0||u%3||c%3||u+c>(i?.count??e.count))return null;for(let p=u;p<u+c;p++){let h=i?i.getX(p):p;for(let d=0;d<3;d++)o=Math.imul(o^s[h*3+d],16777619)}}return(o>>>0).toString(16)}var Ro=128,fn=1e-7,Nf=n=>new B(n.x,n.y,n.z);function Df(n){let{u:t,v:e,n:i}=bt(n);if(!([t,e,i].some(s=>Math.abs(s.lengthSq()-1)>1e-10)||t.clone().cross(e).distanceTo(i)>1e-10))return t.applyAxisAngle(i,n.angle*Math.PI/180),e.applyAxisAngle(i,n.angle*Math.PI/180),{u:t,v:e,n:i}}function Of(n){return(!n.kind||n.kind==="extrusion")&&n.mode==="solid"&&!n.cadResult&&!n.symmetric&&!n.taperAngle&&!Ei(n)&&!n.holeInsert&&!n.thinFloor&&!n.profileOffset&&!n.region&&!n.holesOnly&&!n.targetAllBodies&&!n.cutAllBodies&&!n.targetBodies?.length&&!n.machiningSuppressed&&!n.barrier&&!n.overlapOnly&&!n.contactOnly&&!n.untilSolid&&!n.linkedCopy&&!n.surfaceProjection}function Uf(n){let[t,...e]=n;if(!e.length||e.length>256||t.operation!=="new"||t.profile!=="rect"||t.counterbore||t.countersink||!Of(t))return;let i=Df(t);if(!i)return;let{u:s,v:o,n:a}=i,u=Nf(t),c=t.width/2,p=t.height/2,h=Math.min(t.depth,0),d=Math.max(t.depth,0),y=[];for(let _ of e){if(_.operation!=="cut"||_.target!==t.id||_.profile!=="circle"||!Of(_))return;let S=Df(_);if(!S||S.n.clone().cross(a).length()>1e-10)return;let w=Nf(_).sub(u),E=w.dot(s),C=w.dot(o),A=_.diameter/2,x=_.counterbore||_.countersink;if(x||_.capBolt)try{Rs(_),Ds(_)}catch{return}let g=_.counterbore?_.counterboreDiameter/2:_.countersink?_.countersinkDiameter/2:A;if(Math.abs(E)+g>=c-fn||Math.abs(C)+g>=p-fn||y.some(z=>Math.hypot(z.x-E,z.y-C)<=z.radius+g+fn))return;let b=w.dot(a),m=b+_.depth*S.n.dot(a),F=Math.min(b,m),I=Math.max(b,m),T=I>=d-fn,P=F<=h+fn;if(!T&&!P||I<=h+fn||F>=d-fn)return;let N;if(x){let z=m<b,H=z?d:h,X=_.counterbore?_.counterboreDepth:rn(_);if(Math.abs(b-H)>fn||X>=d-h-fn)return;N={fromTop:z,shoulder:H+(z?-X:X),flat:!!_.counterbore}}let L=N?bt(_).u:S.u,D=Math.atan2(L.dot(o),L.dot(s));y.push({x:E,y:C,r:A,radius:g,seat:N,top:T,bottom:P,z0:P?h:F,z1:T?d:I,phase:D})}return{id:t.id,center:u,u:s,v:o,n:a,w:c,h:p,low:h,high:d,holes:y}}function Ff({x:n,y:t,r:e,phase:i}){return Array.from({length:Ro},(s,o)=>{let a=i+2*Math.PI*o/Ro;return new K(n+e*Math.cos(a),t+e*Math.sin(a))})}function Bf(n,t,e){let{w:i,h:s,center:o,u:a,v:u,n:c,high:p,low:h}=n,d=[],y=[],_=[];function S(b,m,F){let I=d.length/3;return d.push(o.x+b*a.x+m*u.x+F*c.x,o.y+b*a.y+m*u.y+F*c.y,o.z+b*a.z+m*u.z+F*c.z),I}let w=(b,m)=>b.map(F=>S(F.x,F.y,m)),E=[[-i,-s],[i,-s],[i,s],[-i,s]].map(([b,m])=>new K(b,m)),C=w(E,p),A=w(E,h);function x(b,m,F){for(let I=0;I<b.length;I++){let T=(I+1)%b.length;F?y.push(b[I],b[T],m[T],b[I],m[T],m[I]):y.push(b[I],m[I],m[T],b[I],m[T],b[T])}}x(C,A,!1);for(let b=0;b<t;b++){let m=n.holes[b],F=Ff(m),{seat:I}=m,T=I?Ff({...m,r:m.radius}):F,P=I?.fromTop?T:F,N=I&&!I.fromTop?T:F,L=w(P,m.z1),D=w(N,m.z0);_.push({hole:m,topRing:P,bottomRing:N,above:L,below:D});let z=[L];I&&(I.flat&&I.fromTop&&z.push(w(T,I.shoulder)),z.push(w(F,I.shoulder)),I.flat&&!I.fromTop&&z.push(w(T,I.shoulder))),z.push(D);for(let X=1;X<z.length;X++)x(z[X-1],z[X],!0);if(m.top&&m.bottom)continue;let H=S(m.x,m.y,m.top?m.z0:m.z1);for(let X=0;X<Ro;X++){let Y=(X+1)%Ro;m.top?y.push(H,D[X],D[Y]):y.push(H,L[Y],L[X])}}let g=b=>e?b.map(m=>m.clone().rotateAround(new K,e)):b.slice();for(let b of[!0,!1]){let m=_.filter(({hole:T})=>b?T.top:T.bottom),F=[...b?C:A,...m.flatMap(T=>b?T.above:T.below)],I=We.triangulateShape(g(E),m.map(T=>g(b?T.topRing:T.bottomRing)));if(I.length!==F.length+2*m.length-2)return;for(let[T,P,N]of I)y.push(F[T],F[b?P:N],F[b?N:P])}return Mx(n.id,d,y)}function Mx(n,t,e){let i=t.length/3,s=new Set;for(let d=0;d<e.length;d+=3)for(let y=0;y<3;y++){let _=e[d+y],S=e[d+(y+1)%3],w=_*i+S;if(_===S||s.has(w))return;s.add(w)}for(let d of s)if(!s.has(d%i*i+Math.floor(d/i)))return;let o=new Float64Array(e.length*3),a=new Uint32Array(e.length),u=new Float32Array(o.length),c=new B,p=new B,h=new B;for(let d=0;d<e.length;d+=3){if(c.fromArray(t,e[d]*3),p.fromArray(t,e[d+1]*3),h.fromArray(t,e[d+2]*3),c.toArray(o,d*3),p.toArray(o,d*3+3),h.toArray(o,d*3+6),p.sub(c).cross(h.sub(c)),!(p.lengthSq()>1e-26))return;p.normalize();for(let y=d;y<d+3;y++)a[y]=y,p.toArray(u,y*3)}return{id:n,vertices:o,triangles:a,normals:u,cadCoordinatePrecision:!0,roundPlate:!0}}function nc(n,t=n.holes.length){if(!(t<1||t>n.holes.length))return Bf(n,t,0)??Bf(n,t,.317)}var bx=32*1024*1024,ic=(n,t,e)=>({key:JSON.stringify([n,t]),stepCount:t.length,output:e});function wx(n,t,e,i){for(let s of new Set([1,i.holes.length-1,i.holes.length-2,2,3,4,5,6]))s<1||s>=i.holes.length||n(i.holes.slice(0,s).reduce((o,a)=>o+Ex*(a.seat?.flat?2:a.seat?1.5:1),0),()=>{let o=nc(i,s);if(o)return ic(t,e.slice(0,s+1),o)})}var Ex=540*3*40;function Tx(n,t,e){let i;for(let s of t){let o=s.bodyFaceColors?.[e];if(o?.length){for(let a of o)if(!a?.fingerprint||a.unresolved||a.brushSubdivision||!Array.isArray(a.ranges)||!a.ranges.length||(i??={array:new Float32Array(n.vertices),count:n.vertices.length/3},Lf({attributes:{position:i}},a.ranges)!==a.fingerprint))return!1}}return!0}function kf(n,t){let{features:e}=n,i=new Set,s=[],o=[],a=bx;function u(h,d){h>a||o.length>=48||(a-=h,o.push(d))}if(e.every(h=>!h.cadResult&&(!h.kind||h.kind==="extrusion")))for(let[h,d]of Rn(e)){if(!d.legacy)continue;let{steps:y}=d;if(y.some(S=>S.volumeParts||S.qrColors||S.faceFilamentSlots))continue;let _=Uf(y);if(_){if(t){if(!t.some(S=>S.key===d.key&&S.output.roundPlate))continue}else{for(let w of y)qi(w);let S=nc(_);if(!S||!Tx(S,y,h))continue;s.push(ic(h,y,S))}i.add(h),y.some(S=>S.bodyFaceColors?.[h]?.length)||wx(u,h,y,_)}}if(t)return{current:t,queue:o};let p=i.size?e.filter(h=>!i.has(h.operation==="new"?h.id:h.target)):e;if(p.length){let h=(d,y,_)=>{let S=_.geometry,w=S.attributes.position.count*36+(S.index?.count??S.attributes.position.count)*4;u(w,()=>{let E=Rn(p.slice(0,d+1)).get(y);if(E?.legacy)return ic(y,E.steps,Br(y,_,{packed:!0}))})};s.push(...Rf({...n,features:p},void 0,h))}return{current:s,queue:o}}var Vf={bytes:67108864,entries:48};function Ax(n,t){let{usage:e,quota:i}=n||{};if(!Number.isFinite(e)||!Number.isFinite(i)||e<0||i<0)return Vf;let s=Math.max(0,i-e),o=t<=2?64:t<=4?128:256,a=[256,192,128,96,64,32,16,8].find(u=>u<=o&&u*1048576*16<=s)||0;return{bytes:a*1048576,entries:Math.min(320,Math.ceil(a/16)*24)}}var rc,zf=0;async function oc(n=!1){let t=Date.now();return(n||!rc||t>=zf)&&(zf=t+3e4,rc=Kn(()=>globalThis.navigator?.storage?.estimate?.(),150).then(e=>Ax(e,globalThis.navigator?.deviceMemory))),rc}var sc;function Px(){if(!globalThis.indexedDB)throw Error("\u3053\u306E\u74B0\u5883\u3067\u306F\u30D6\u30E9\u30A6\u30B6\u30FC\u306B\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093");return sc??=new Promise((n,t)=>{let e=globalThis.indexedDB.open("forma-display-results",1);e.onupgradeneeded=()=>{for(let i of["rows","usage","options"])e.result.createObjectStore(i)},e.onsuccess=()=>{let i=e.result;i.onversionchange=()=>{i.close(),sc=null},n(i)},e.onerror=()=>t(e.error),e.onblocked=()=>t(Error("\u4FDD\u5B58\u9818\u57DF\u306F\u307B\u304B\u306E\u753B\u9762\u304C\u4F7F\u7528\u4E2D\u3067\u3059"))}).catch(n=>{throw sc=null,n})}async function ye(n,t){let e=await Px();return new Promise((i,s)=>{let o=e.transaction(["rows","usage","options"],n),a=o.objectStore("rows"),u=o.objectStore("usage"),c=o.objectStore("options"),p,h=c.get("settings");h.onsuccess=()=>{let d=h.result||{enabled:!0,revision:0};t({rows:a,usage:u,options:c,settings:d,done:y=>{p=y}})},o.oncomplete=()=>i(p),o.onabort=()=>s(o.error||Error("\u4FDD\u5B58\u9818\u57DF\u306B\u30A2\u30AF\u30BB\u30B9\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F"))})}var Hf=36e5,Lo=(n,t)=>Math.max(0,Math.min(8,n.hits||0)-Math.floor(Math.max(0,t-n.time)/Hf));function Gf(n,t,e,i,s=Vf){let o=s.bytes-e,a=c=>c.time+Hf*Lo(c,i),u=new Set;for(let c of n.filter(p=>p.id!==t).sort((p,h)=>a(h)-a(p)||h.time-p.time))c.bytes<=o&&u.size<s.entries-1&&(o-=c.bytes,u.add(c.id));return u}function Cx(n,t){Kn(()=>ye("readwrite",({usage:e,settings:i})=>{if(!i.enabled||t!==i.revision)return;let s=e.get(n);s.onsuccess=()=>{let o=s.result;if(!o)return;let a=Date.now();e.put({...o,time:a,hits:Math.min(8,Lo(o,a)+1)},n)}}))}function Ix(n,t){let e=new Set(n);return ye("readonly",({rows:i,usage:s,settings:o,done:a})=>{if(!o.enabled||o.revision!==t)return;let u=new Map,c=s.getAll();c.onsuccess=()=>{for(let{clean:p}of c.result)if(Array.isArray(p))for(let h of p)Array.isArray(h)&&e.has(h[0])&&u.set(h[0],{mesh:null,check:h[1]});for(let{id:p}of c.result)if(e.has(p)){let h=i.get(p);h.onsuccess=()=>{h.result&&u.set(p,h.result)}}a(u)}})}async function Rx(n,t,e){let i=await oc(),s=new Map(n.map(a=>[a.key,a])),o=[...s.values()].reduce((a,u)=>a+u.bytes,0);return!(o>0&&o<=i.bytes/2)||s.size>i.entries?!1:ye("readwrite",({rows:a,usage:u,settings:c,done:p})=>{if(!c.enabled||c.revision!==t||e&&!e())return;let h=u.getAll();h.onsuccess=()=>{if(e&&!e())return;let d=Date.now(),y=new Map(h.result.map(w=>[w.id,w])),_=h.result.filter(w=>!s.has(w.id)),S=Gf(_,null,o,d,{...i,entries:i.entries-s.size+1});for(let w of _)S.has(w.id)||(u.delete(w.id),a.delete(w.id));for(let{key:w,data:E,bytes:C,reused:A,clean:x}of s.values()){let g=y.get(w),b=A&&g&&E.check===g.check;u.put({id:w,bytes:C,time:d,check:E.check,clean:x,hits:b?Math.min(8,Lo(g,d)+1):0},w),b||a.put(E,w)}p(!0)}})}function Lx(n,t){Kn(()=>ye("readwrite",({usage:e,settings:i})=>{if(!i.enabled||t!==i.revision)return;let s=Date.now(),o=new Set(n),a=e.getAll();a.onsuccess=()=>{for(let u of a.result)o.has(u.id)&&e.put({...u,time:s,hits:Math.min(8,Lo(u,s)+1)},u.id)}}))}var Xf={readMany:Ix,writeMany:Rx,promoteMany:Lx,revision:()=>ye("readonly",({settings:n,done:t})=>t(n.enabled?n.revision:null)),readCosts:n=>ye("readonly",({options:t,settings:e,done:i})=>{if(!e.enabled||e.revision!==n)return;let s=t.get("display-costs");s.onsuccess=()=>i(s.result)}),updateCosts:(n,t)=>ye("readwrite",({options:e,settings:i})=>{if(!i.enabled||i.revision!==n)return;let s=e.get("display-costs");s.onsuccess=()=>{let o=Array.isArray(s.result)?s.result.filter(u=>Array.isArray(u)&&u.length===2):[],a=new Map(o);for(let[u,c]of t){if(!Number.isFinite(c)||c<=0||typeof u!="string"||u.length!==64)continue;let p=a.get(u);a.delete(u),a.set(u,p>0&&Number.isFinite(p)?p*.35+c*.65:c)}e.put([...a].slice(-512),"display-costs")}}),readViewportMany:n=>ye("readonly",({rows:t,settings:e,done:i})=>{if(!e.enabled)return;let s=new Map;for(let o of new Set(n)){let a=t.get(o);a.onsuccess=()=>{a.result&&s.set(o,a.result)}}i({contents:s,revision:e.revision})}),partHints:n=>ye("readonly",({usage:t,settings:e,done:i})=>{if(!e.enabled||e.revision!==n)return;let s=t.getAll();s.onsuccess=()=>{let o=new Set;for(let{id:a,clean:u}of s.result)if(typeof a=="string"&&a.startsWith("part:")&&o.add(a),Array.isArray(u))for(let c of u)Array.isArray(c)&&typeof c[0]=="string"&&o.add(c[0]);i(o)}}),viewportHints:()=>ye("readonly",({usage:n,settings:t,done:e})=>{if(!t.enabled)return;let i=n.getAllKeys(IDBKeyRange.bound("viewport:","viewport;"));i.onsuccess=()=>e(new Set(i.result.map(s=>s.slice(s.lastIndexOf(":")+1))))}),status:async()=>{let n=await oc(!0);return ye("readonly",({usage:t,settings:e,done:i})=>{let s=t.getAll();s.onsuccess=()=>i({...e,limits:n,bytes:s.result.reduce((o,a)=>o+a.bytes,0),count:s.result.length})})},change:({enabled:n,clear:t=!1})=>ye("readwrite",({rows:e,usage:i,options:s,settings:o,done:a})=>{t&&(e.clear(),i.clear(),s.delete("display-costs"));let u={revision:o.revision+1,enabled:n??o.enabled};s.put(u,"settings"),a(u)}),read:n=>ye("readonly",({rows:t,settings:e,done:i})=>{if(!e.enabled)return;let s=t.get(n);s.onsuccess=()=>i({revision:e.revision,data:s.result,reused:()=>Cx(n,e.revision)})}),write:async(n,t,e,i,s)=>{let o=await oc();if(i>0&&i<=o.bytes/2)return ye("readwrite",({rows:a,usage:u,settings:c,done:p})=>{if(!c.enabled||c.revision!==t||s&&!s())return;let h=u.getAll();h.onsuccess=()=>{if(s&&!s())return;let d=Date.now(),y=Gf(h.result,n,i,d,o);for(let _ of h.result)_.id!==n&&!y.has(_.id)&&(u.delete(_.id),a.delete(_.id));u.put({id:n,bytes:i,time:d,hits:0},n),a.put(e,n),p(!0)}})}};async function Kn(n,t=300){let e,i=!0;try{return await Promise.race([n(()=>i),new Promise(s=>{e=setTimeout(s,t)})])}catch{return}finally{i=!1,clearTimeout(e)}}async function No(n){let t=typeof n=="string"?new TextEncoder().encode(n):n,e=await globalThis.crypto.subtle.digest("SHA-256",t);return Array.from(new Uint8Array(e),i=>i.toString(16).padStart(2,"0")).join("")}async function Wf(n,t,e=Xf){if(!n.length||n.some(h=>h.cadResult||h.kind&&h.kind!=="extrusion"))return;let i=[...Rn(n).entries()].filter(([,h])=>h.legacy);if(!i.length)return;let s="body:"+await No(JSON.stringify([2,t,i.map(([,h])=>h.key)])),o=await e.read(s);if(!o)return;let a=(h,d)=>{let[y,_]=i[h];return d===_.steps.length?_.key:JSON.stringify([y,_.steps.slice(0,d)])};async function u(h){let d=[];for(let{slot:y,length:_,vertices:S,triangles:w,normals:E,precise:C,roundPlate:A}of h){if(!Number.isInteger(y)||!i[y]||!Number.isInteger(_)||_<2||_>i[y][1].steps.length||!(S instanceof Float32Array||S instanceof Float64Array)||S.length%3||!(w instanceof Uint16Array||w instanceof Uint32Array)||w.length%3||E&&(!(E instanceof Float32Array||E instanceof Float64Array)||E.length!==S.length))throw Error("Invalid display record");let x=[y,_,C,!!A];for(let g of[S,w,E])g&&x.push(g.constructor.name,await No(g));d.push(x)}return No(JSON.stringify([s,d]))}async function c(){let h=o.data;if(!h?.items?.length||h.items.length>n.length||await u(h.items)!==h.check)return;let d=new Set(i.map(([,_])=>_.key)),y=h.items.map(({slot:_,length:S,vertices:w,triangles:E,normals:C,precise:A,roundPlate:x})=>{let[g]=i[_],b=a(_,S);return d.delete(b),{key:b,stepCount:S,output:{id:g,vertices:w,triangles:E,...C?{normals:C}:{},...x?{roundPlate:!0}:{},cadCoordinatePrecision:A}}});if(!d.size)return o.reused?.(),y}async function p(h,d){let y=[],_=0,S=new Set(i.map(([,E])=>E.key));for(let E of[...h].reverse()){let{output:C,stepCount:A}=E,{id:x,vertices:g,triangles:b,normals:m}=C,F=g.byteLength+b.byteLength+(m?.byteLength||0)+256,I=i.findIndex(([T])=>T===x);I<0||!Number.isFinite(F)||_+F>67108864/2||C.faceGroups||C.planarFaces||a(I,A)!==E.key||(y.unshift({slot:I,length:A,vertices:g,triangles:b,normals:m,precise:!!C.cadCoordinatePrecision,roundPlate:!!C.roundPlate}),S.delete(E.key),_+=F)}if(S.size||!y.length)return;let w=await u(y);if(!d||d())return e.write(s,o.revision,{items:y,check:w},_,d)}return{restore:c,save:p}}var ac;function Yf(n,t){n!==ac||!t.length||setTimeout(()=>{if(n===ac){try{let e=t.shift()();e&&self.postMessage({id:n,checkpoint:e},ec([e]))}catch{}Yf(n,t)}},0)}self.onmessage=async({data:{id:n,spec:t}})=>{ac=n;try{let e=t.persist?await Kn(()=>Wf(t.features,dc)):null,i=e&&await Kn(e.restore),{current:s,queue:o}=kf(t,i),a=i?"reused":e&&await Kn(u=>e.save(s,u))?"stored":null;self.postMessage({id:n,result:{records:s,reuse:a}},ec(s)),Yf(n,o)}catch(e){self.postMessage({id:n,error:e.message||String(e)})}};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
