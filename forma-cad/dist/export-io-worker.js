var dl=Object.create;var br=Object.defineProperty;var pl=Object.getOwnPropertyDescriptor;var ml=Object.getOwnPropertyNames;var _l=Object.getPrototypeOf,gl=Object.prototype.hasOwnProperty;var le=(n,e)=>()=>{try{return e||n((e={exports:{}}).exports,e),e.exports}catch(i){throw e=0,i}};var yl=(n,e,i,s)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of ml(e))!gl.call(n,a)&&a!==i&&br(n,a,{get:()=>e[a],enumerable:!(s=pl(e,a))||s.enumerable});return n};var wr=(n,e,i)=>(i=n!=null?dl(_l(n)):{},yl(e||!n||!n.__esModule?br(i,"default",{value:n,enumerable:!0}):i,n));var Ns=le((kg,Sn)=>{(function(){"use strict";var n={};n.version="6.4.2.2",n.use_lines=!0,n.use_xyz=!1;var e=!1;typeof Sn<"u"&&Sn.exports?(Sn.exports=n,e=!0):(typeof define=="function"&&define.amd&&define(n),typeof document<"u"?window.ClipperLib=n:self.ClipperLib=n);var i;if(e){var s="chrome";i="Netscape"}else{var s=navigator.userAgent.toString().toLowerCase();i=navigator.appName}var a={};s.indexOf("chrome")!=-1&&s.indexOf("chromium")==-1?a.chrome=1:a.chrome=0,s.indexOf("chromium")!=-1?a.chromium=1:a.chromium=0,s.indexOf("safari")!=-1&&s.indexOf("chrome")==-1&&s.indexOf("chromium")==-1?a.safari=1:a.safari=0,s.indexOf("firefox")!=-1?a.firefox=1:a.firefox=0,s.indexOf("firefox/17")!=-1?a.firefox17=1:a.firefox17=0,s.indexOf("firefox/15")!=-1?a.firefox15=1:a.firefox15=0,s.indexOf("firefox/3")!=-1?a.firefox3=1:a.firefox3=0,s.indexOf("opera")!=-1?a.opera=1:a.opera=0,s.indexOf("msie 10")!=-1?a.msie10=1:a.msie10=0,s.indexOf("msie 9")!=-1?a.msie9=1:a.msie9=0,s.indexOf("msie 8")!=-1?a.msie8=1:a.msie8=0,s.indexOf("msie 7")!=-1?a.msie7=1:a.msie7=0,s.indexOf("msie ")!=-1?a.msie=1:a.msie=0,n.biginteger_used=null;var c,h=0xdeadbeefcafe,d=(h&16777215)==15715070;function f(t,r,o){n.biginteger_used=1,t!=null&&(typeof t=="number"&&typeof r>"u"?this.fromInt(t):typeof t=="number"?this.fromNumber(t,r,o):r==null&&typeof t!="string"?this.fromString(t,256):this.fromString(t,r))}function p(){return new f(null,void 0,void 0)}function _(t,r,o,l,u,m){for(;--m>=0;){var g=r*this[t++]+o[l]+u;u=Math.floor(g/67108864),o[l++]=g&67108863}return u}function y(t,r,o,l,u,m){for(var g=r&32767,M=r>>15;--m>=0;){var S=this[t]&32767,E=this[t++]>>15,C=M*S+E*g;S=g*S+((C&32767)<<15)+o[l]+(u&1073741823),u=(S>>>30)+(C>>>15)+M*E+(u>>>30),o[l++]=S&1073741823}return u}function x(t,r,o,l,u,m){for(var g=r&16383,M=r>>14;--m>=0;){var S=this[t]&16383,E=this[t++]>>14,C=M*S+E*g;S=g*S+((C&16383)<<14)+o[l]+u,u=(S>>28)+(C>>14)+M*E,o[l++]=S&268435455}return u}d&&i=="Microsoft Internet Explorer"?(f.prototype.am=y,c=30):d&&i!="Netscape"?(f.prototype.am=_,c=26):(f.prototype.am=x,c=28),f.prototype.DB=c,f.prototype.DM=(1<<c)-1,f.prototype.DV=1<<c;var v=52;f.prototype.FV=Math.pow(2,v),f.prototype.F1=v-c,f.prototype.F2=2*c-v;var b="0123456789abcdefghijklmnopqrstuvwxyz",w=new Array,A,T;for(A=48,T=0;T<=9;++T)w[A++]=T;for(A=97,T=10;T<36;++T)w[A++]=T;for(A=65,T=10;T<36;++T)w[A++]=T;function F(t){return b.charAt(t)}function L(t,r){var o=w[t.charCodeAt(r)];return o??-1}function z(t){for(var r=this.t-1;r>=0;--r)t[r]=this[r];t.t=this.t,t.s=this.s}function D(t){this.t=1,this.s=t<0?-1:0,t>0?this[0]=t:t<-1?this[0]=t+this.DV:this.t=0}function I(t){var r=p();return r.fromInt(t),r}function U(t,r){var o;if(r==16)o=4;else if(r==8)o=3;else if(r==256)o=8;else if(r==2)o=1;else if(r==32)o=5;else if(r==4)o=2;else{this.fromRadix(t,r);return}this.t=0,this.s=0;for(var l=t.length,u=!1,m=0;--l>=0;){var g=o==8?t[l]&255:L(t,l);if(g<0){t.charAt(l)=="-"&&(u=!0);continue}u=!1,m==0?this[this.t++]=g:m+o>this.DB?(this[this.t-1]|=(g&(1<<this.DB-m)-1)<<m,this[this.t++]=g>>this.DB-m):this[this.t-1]|=g<<m,m+=o,m>=this.DB&&(m-=this.DB)}o==8&&(t[0]&128)!=0&&(this.s=-1,m>0&&(this[this.t-1]|=(1<<this.DB-m)-1<<m)),this.clamp(),u&&f.ZERO.subTo(this,this)}function B(){for(var t=this.s&this.DM;this.t>0&&this[this.t-1]==t;)--this.t}function k(t){if(this.s<0)return"-"+this.negate().toString(t);var r;if(t==16)r=4;else if(t==8)r=3;else if(t==2)r=1;else if(t==32)r=5;else if(t==4)r=2;else return this.toRadix(t);var o=(1<<r)-1,l,u=!1,m="",g=this.t,M=this.DB-g*this.DB%r;if(g-- >0)for(M<this.DB&&(l=this[g]>>M)>0&&(u=!0,m=F(l));g>=0;)M<r?(l=(this[g]&(1<<M)-1)<<r-M,l|=this[--g]>>(M+=this.DB-r)):(l=this[g]>>(M-=r)&o,M<=0&&(M+=this.DB,--g)),l>0&&(u=!0),u&&(m+=F(l));return u?m:"0"}function Q(){var t=p();return f.ZERO.subTo(this,t),t}function te(){return this.s<0?this.negate():this}function O(t){var r=this.s-t.s;if(r!=0)return r;var o=this.t;if(r=o-t.t,r!=0)return this.s<0?-r:r;for(;--o>=0;)if((r=this[o]-t[o])!=0)return r;return 0}function R(t){var r=1,o;return(o=t>>>16)!=0&&(t=o,r+=16),(o=t>>8)!=0&&(t=o,r+=8),(o=t>>4)!=0&&(t=o,r+=4),(o=t>>2)!=0&&(t=o,r+=2),(o=t>>1)!=0&&(t=o,r+=1),r}function V(){return this.t<=0?0:this.DB*(this.t-1)+R(this[this.t-1]^this.s&this.DM)}function Y(t,r){var o;for(o=this.t-1;o>=0;--o)r[o+t]=this[o];for(o=t-1;o>=0;--o)r[o]=0;r.t=this.t+t,r.s=this.s}function ue(t,r){for(var o=t;o<this.t;++o)r[o-t]=this[o];r.t=Math.max(this.t-t,0),r.s=this.s}function W(t,r){var o=t%this.DB,l=this.DB-o,u=(1<<l)-1,m=Math.floor(t/this.DB),g=this.s<<o&this.DM,M;for(M=this.t-1;M>=0;--M)r[M+m+1]=this[M]>>l|g,g=(this[M]&u)<<o;for(M=m-1;M>=0;--M)r[M]=0;r[m]=g,r.t=this.t+m+1,r.s=this.s,r.clamp()}function se(t,r){r.s=this.s;var o=Math.floor(t/this.DB);if(o>=this.t){r.t=0;return}var l=t%this.DB,u=this.DB-l,m=(1<<l)-1;r[0]=this[o]>>l;for(var g=o+1;g<this.t;++g)r[g-o-1]|=(this[g]&m)<<u,r[g-o]=this[g]>>l;l>0&&(r[this.t-o-1]|=(this.s&m)<<u),r.t=this.t-o,r.clamp()}function ae(t,r){for(var o=0,l=0,u=Math.min(t.t,this.t);o<u;)l+=this[o]-t[o],r[o++]=l&this.DM,l>>=this.DB;if(t.t<this.t){for(l-=t.s;o<this.t;)l+=this[o],r[o++]=l&this.DM,l>>=this.DB;l+=this.s}else{for(l+=this.s;o<t.t;)l-=t[o],r[o++]=l&this.DM,l>>=this.DB;l-=t.s}r.s=l<0?-1:0,l<-1?r[o++]=this.DV+l:l>0&&(r[o++]=l),r.t=o,r.clamp()}function ie(t,r){var o=this.abs(),l=t.abs(),u=o.t;for(r.t=u+l.t;--u>=0;)r[u]=0;for(u=0;u<l.t;++u)r[u+o.t]=o.am(0,l[u],r,u,0,o.t);r.s=0,r.clamp(),this.s!=t.s&&f.ZERO.subTo(r,r)}function he(t){for(var r=this.abs(),o=t.t=2*r.t;--o>=0;)t[o]=0;for(o=0;o<r.t-1;++o){var l=r.am(o,r[o],t,2*o,0,1);(t[o+r.t]+=r.am(o+1,2*r[o],t,2*o+1,l,r.t-o-1))>=r.DV&&(t[o+r.t]-=r.DV,t[o+r.t+1]=1)}t.t>0&&(t[t.t-1]+=r.am(o,r[o],t,2*o,0,1)),t.s=0,t.clamp()}function Qe(t,r,o){var l=t.abs();if(!(l.t<=0)){var u=this.abs();if(u.t<l.t){r?.fromInt(0),o!=null&&this.copyTo(o);return}o==null&&(o=p());var m=p(),g=this.s,M=t.s,S=this.DB-R(l[l.t-1]);S>0?(l.lShiftTo(S,m),u.lShiftTo(S,o)):(l.copyTo(m),u.copyTo(o));var E=m.t,C=m[E-1];if(C!=0){var P=C*(1<<this.F1)+(E>1?m[E-2]>>this.F2:0),N=this.FV/P,X=(1<<this.F1)/P,J=1<<this.F2,j=o.t,re=j-E,Ee=r??p();for(m.dlShiftTo(re,Ee),o.compareTo(Ee)>=0&&(o[o.t++]=1,o.subTo(Ee,o)),f.ONE.dlShiftTo(E,Ee),Ee.subTo(m,m);m.t<E;)m[m.t++]=0;for(;--re>=0;){var Ge=o[--j]==C?this.DM:Math.floor(o[j]*N+(o[j-1]+J)*X);if((o[j]+=m.am(0,Ge,o,re,0,E))<Ge)for(m.dlShiftTo(re,Ee),o.subTo(Ee,o);o[j]<--Ge;)o.subTo(Ee,o)}r!=null&&(o.drShiftTo(E,r),g!=M&&f.ZERO.subTo(r,r)),o.t=E,o.clamp(),S>0&&o.rShiftTo(S,o),g<0&&f.ZERO.subTo(o,o)}}}function Xe(t){var r=p();return this.abs().divRemTo(t,null,r),this.s<0&&r.compareTo(f.ZERO)>0&&t.subTo(r,r),r}function _e(t){this.m=t}function ge(t){return t.s<0||t.compareTo(this.m)>=0?t.mod(this.m):t}function Ve(t){return t}function nn(t){t.divRemTo(this.m,null,t)}function Ft(t,r,o){t.multiplyTo(r,o),this.reduce(o)}function kn(t,r){t.squareTo(r),this.reduce(r)}_e.prototype.convert=ge,_e.prototype.revert=Ve,_e.prototype.reduce=nn,_e.prototype.mulTo=Ft,_e.prototype.sqrTo=kn;function rn(){if(this.t<1)return 0;var t=this[0];if((t&1)==0)return 0;var r=t&3;return r=r*(2-(t&15)*r)&15,r=r*(2-(t&255)*r)&255,r=r*(2-((t&65535)*r&65535))&65535,r=r*(2-t*r%this.DV)%this.DV,r>0?this.DV-r:-r}function De(t){this.m=t,this.mp=t.invDigit(),this.mpl=this.mp&32767,this.mph=this.mp>>15,this.um=(1<<t.DB-15)-1,this.mt2=2*t.t}function sn(t){var r=p();return t.abs().dlShiftTo(this.m.t,r),r.divRemTo(this.m,null,r),t.s<0&&r.compareTo(f.ZERO)>0&&this.m.subTo(r,r),r}function It(t){var r=p();return t.copyTo(r),this.reduce(r),r}function Rt(t){for(;t.t<=this.mt2;)t[t.t++]=0;for(var r=0;r<this.m.t;++r){var o=t[r]&32767,l=o*this.mpl+((o*this.mph+(t[r]>>15)*this.mpl&this.um)<<15)&t.DM;for(o=r+this.m.t,t[o]+=this.m.am(0,l,t,r,0,this.m.t);t[o]>=t.DV;)t[o]-=t.DV,t[++o]++}t.clamp(),t.drShiftTo(this.m.t,t),t.compareTo(this.m)>=0&&t.subTo(this.m,t)}function $o(t,r){t.squareTo(r),this.reduce(r)}function Qo(t,r,o){t.multiplyTo(r,o),this.reduce(o)}De.prototype.convert=sn,De.prototype.revert=It,De.prototype.reduce=Rt,De.prototype.mulTo=Qo,De.prototype.sqrTo=$o;function ea(){return(this.t>0?this[0]&1:this.s)==0}function ta(t,r){if(t>4294967295||t<1)return f.ONE;var o=p(),l=p(),u=r.convert(this),m=R(t)-1;for(u.copyTo(o);--m>=0;)if(r.sqrTo(o,l),(t&1<<m)>0)r.mulTo(l,u,o);else{var g=o;o=l,l=g}return r.revert(o)}function na(t,r){var o;return t<256||r.isEven()?o=new _e(r):o=new De(r),this.exp(t,o)}f.prototype.copyTo=z,f.prototype.fromInt=D,f.prototype.fromString=U,f.prototype.clamp=B,f.prototype.dlShiftTo=Y,f.prototype.drShiftTo=ue,f.prototype.lShiftTo=W,f.prototype.rShiftTo=se,f.prototype.subTo=ae,f.prototype.multiplyTo=ie,f.prototype.squareTo=he,f.prototype.divRemTo=Qe,f.prototype.invDigit=rn,f.prototype.isEven=ea,f.prototype.exp=ta,f.prototype.toString=k,f.prototype.negate=Q,f.prototype.abs=te,f.prototype.compareTo=O,f.prototype.bitLength=V,f.prototype.mod=Xe,f.prototype.modPowInt=na,f.ZERO=I(0),f.ONE=I(1);function ia(){var t=p();return this.copyTo(t),t}function ra(){if(this.s<0){if(this.t==1)return this[0]-this.DV;if(this.t==0)return-1}else{if(this.t==1)return this[0];if(this.t==0)return 0}return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function sa(){return this.t==0?this.s:this[0]<<24>>24}function oa(){return this.t==0?this.s:this[0]<<16>>16}function aa(t){return Math.floor(Math.LN2*this.DB/Math.log(t))}function la(){return this.s<0?-1:this.t<=0||this.t==1&&this[0]<=0?0:1}function ca(t){if(t==null&&(t=10),this.signum()==0||t<2||t>36)return"0";var r=this.chunkSize(t),o=Math.pow(t,r),l=I(o),u=p(),m=p(),g="";for(this.divRemTo(l,u,m);u.signum()>0;)g=(o+m.intValue()).toString(t).substr(1)+g,u.divRemTo(l,u,m);return m.intValue().toString(t)+g}function ua(t,r){this.fromInt(0),r==null&&(r=10);for(var o=this.chunkSize(r),l=Math.pow(r,o),u=!1,m=0,g=0,M=0;M<t.length;++M){var S=L(t,M);if(S<0){t.charAt(M)=="-"&&this.signum()==0&&(u=!0);continue}g=r*g+S,++m>=o&&(this.dMultiply(l),this.dAddOffset(g,0),m=0,g=0)}m>0&&(this.dMultiply(Math.pow(r,m)),this.dAddOffset(g,0)),u&&f.ZERO.subTo(this,this)}function ha(t,r,o){if(typeof r=="number")if(t<2)this.fromInt(1);else for(this.fromNumber(t,o),this.testBit(t-1)||this.bitwiseTo(f.ONE.shiftLeft(t-1),Xn,this),this.isEven()&&this.dAddOffset(1,0);!this.isProbablePrime(r);)this.dAddOffset(2,0),this.bitLength()>t&&this.subTo(f.ONE.shiftLeft(t-1),this);else{var l=new Array,u=t&7;l.length=(t>>3)+1,r.nextBytes(l),u>0?l[0]&=(1<<u)-1:l[0]=0,this.fromString(l,256)}}function fa(){var t=this.t,r=new Array;r[0]=this.s;var o=this.DB-t*this.DB%8,l,u=0;if(t-- >0)for(o<this.DB&&(l=this[t]>>o)!=(this.s&this.DM)>>o&&(r[u++]=l|this.s<<this.DB-o);t>=0;)o<8?(l=(this[t]&(1<<o)-1)<<8-o,l|=this[--t]>>(o+=this.DB-8)):(l=this[t]>>(o-=8)&255,o<=0&&(o+=this.DB,--t)),(l&128)!=0&&(l|=-256),u==0&&(this.s&128)!=(l&128)&&++u,(u>0||l!=this.s)&&(r[u++]=l);return r}function da(t){return this.compareTo(t)==0}function pa(t){return this.compareTo(t)<0?this:t}function ma(t){return this.compareTo(t)>0?this:t}function _a(t,r,o){var l,u,m=Math.min(t.t,this.t);for(l=0;l<m;++l)o[l]=r(this[l],t[l]);if(t.t<this.t){for(u=t.s&this.DM,l=m;l<this.t;++l)o[l]=r(this[l],u);o.t=this.t}else{for(u=this.s&this.DM,l=m;l<t.t;++l)o[l]=r(u,t[l]);o.t=t.t}o.s=r(this.s,t.s),o.clamp()}function ga(t,r){return t&r}function ya(t){var r=p();return this.bitwiseTo(t,ga,r),r}function Xn(t,r){return t|r}function xa(t){var r=p();return this.bitwiseTo(t,Xn,r),r}function xr(t,r){return t^r}function va(t){var r=p();return this.bitwiseTo(t,xr,r),r}function vr(t,r){return t&~r}function Ma(t){var r=p();return this.bitwiseTo(t,vr,r),r}function Sa(){for(var t=p(),r=0;r<this.t;++r)t[r]=this.DM&~this[r];return t.t=this.t,t.s=~this.s,t}function ba(t){var r=p();return t<0?this.rShiftTo(-t,r):this.lShiftTo(t,r),r}function wa(t){var r=p();return t<0?this.lShiftTo(-t,r):this.rShiftTo(t,r),r}function Ea(t){if(t==0)return-1;var r=0;return(t&65535)==0&&(t>>=16,r+=16),(t&255)==0&&(t>>=8,r+=8),(t&15)==0&&(t>>=4,r+=4),(t&3)==0&&(t>>=2,r+=2),(t&1)==0&&++r,r}function Aa(){for(var t=0;t<this.t;++t)if(this[t]!=0)return t*this.DB+Ea(this[t]);return this.s<0?this.t*this.DB:-1}function Ta(t){for(var r=0;t!=0;)t&=t-1,++r;return r}function Pa(){for(var t=0,r=this.s&this.DM,o=0;o<this.t;++o)t+=Ta(this[o]^r);return t}function Ca(t){var r=Math.floor(t/this.DB);return r>=this.t?this.s!=0:(this[r]&1<<t%this.DB)!=0}function Fa(t,r){var o=f.ONE.shiftLeft(t);return this.bitwiseTo(o,r,o),o}function Ia(t){return this.changeBit(t,Xn)}function Ra(t){return this.changeBit(t,vr)}function La(t){return this.changeBit(t,xr)}function Na(t,r){for(var o=0,l=0,u=Math.min(t.t,this.t);o<u;)l+=this[o]+t[o],r[o++]=l&this.DM,l>>=this.DB;if(t.t<this.t){for(l+=t.s;o<this.t;)l+=this[o],r[o++]=l&this.DM,l>>=this.DB;l+=this.s}else{for(l+=this.s;o<t.t;)l+=t[o],r[o++]=l&this.DM,l>>=this.DB;l+=t.s}r.s=l<0?-1:0,l>0?r[o++]=l:l<-1&&(r[o++]=this.DV+l),r.t=o,r.clamp()}function Da(t){var r=p();return this.addTo(t,r),r}function Ga(t){var r=p();return this.subTo(t,r),r}function Oa(t){var r=p();return this.multiplyTo(t,r),r}function Ba(){var t=p();return this.squareTo(t),t}function Ua(t){var r=p();return this.divRemTo(t,r,null),r}function za(t){var r=p();return this.divRemTo(t,null,r),r}function ka(t){var r=p(),o=p();return this.divRemTo(t,r,o),new Array(r,o)}function Xa(t){this[this.t]=this.am(0,t-1,this,0,0,this.t),++this.t,this.clamp()}function Va(t,r){if(t!=0){for(;this.t<=r;)this[this.t++]=0;for(this[r]+=t;this[r]>=this.DV;)this[r]-=this.DV,++r>=this.t&&(this[this.t++]=0),++this[r]}}function Lt(){}function Mr(t){return t}function Ha(t,r,o){t.multiplyTo(r,o)}function Wa(t,r){t.squareTo(r)}Lt.prototype.convert=Mr,Lt.prototype.revert=Mr,Lt.prototype.mulTo=Ha,Lt.prototype.sqrTo=Wa;function Ya(t){return this.exp(t,new Lt)}function Za(t,r,o){var l=Math.min(this.t+t.t,r);for(o.s=0,o.t=l;l>0;)o[--l]=0;var u;for(u=o.t-this.t;l<u;++l)o[l+this.t]=this.am(0,t[l],o,l,0,this.t);for(u=Math.min(t.t,r);l<u;++l)this.am(0,t[l],o,l,0,r-l);o.clamp()}function qa(t,r,o){--r;var l=o.t=this.t+t.t-r;for(o.s=0;--l>=0;)o[l]=0;for(l=Math.max(r-this.t,0);l<t.t;++l)o[this.t+l-r]=this.am(r-l,t[l],o,0,0,this.t+l-r);o.clamp(),o.drShiftTo(1,o)}function ct(t){this.r2=p(),this.q3=p(),f.ONE.dlShiftTo(2*t.t,this.r2),this.mu=this.r2.divide(t),this.m=t}function Ja(t){if(t.s<0||t.t>2*this.m.t)return t.mod(this.m);if(t.compareTo(this.m)<0)return t;var r=p();return t.copyTo(r),this.reduce(r),r}function ja(t){return t}function Ka(t){for(t.drShiftTo(this.m.t-1,this.r2),t.t>this.m.t+1&&(t.t=this.m.t+1,t.clamp()),this.mu.multiplyUpperTo(this.r2,this.m.t+1,this.q3),this.m.multiplyLowerTo(this.q3,this.m.t+1,this.r2);t.compareTo(this.r2)<0;)t.dAddOffset(1,this.m.t+1);for(t.subTo(this.r2,t);t.compareTo(this.m)>=0;)t.subTo(this.m,t)}function $a(t,r){t.squareTo(r),this.reduce(r)}function Qa(t,r,o){t.multiplyTo(r,o),this.reduce(o)}ct.prototype.convert=Ja,ct.prototype.revert=ja,ct.prototype.reduce=Ka,ct.prototype.mulTo=Qa,ct.prototype.sqrTo=$a;function el(t,r){var o=t.bitLength(),l,u=I(1),m;if(o<=0)return u;o<18?l=1:o<48?l=3:o<144?l=4:o<768?l=5:l=6,o<8?m=new _e(r):r.isEven()?m=new ct(r):m=new De(r);var g=new Array,M=3,S=l-1,E=(1<<l)-1;if(g[1]=m.convert(this),l>1){var C=p();for(m.sqrTo(g[1],C);M<=E;)g[M]=p(),m.mulTo(C,g[M-2],g[M]),M+=2}var P=t.t-1,N,X=!0,J=p(),j;for(o=R(t[P])-1;P>=0;){for(o>=S?N=t[P]>>o-S&E:(N=(t[P]&(1<<o+1)-1)<<S-o,P>0&&(N|=t[P-1]>>this.DB+o-S)),M=l;(N&1)==0;)N>>=1,--M;if((o-=M)<0&&(o+=this.DB,--P),X)g[N].copyTo(u),X=!1;else{for(;M>1;)m.sqrTo(u,J),m.sqrTo(J,u),M-=2;M>0?m.sqrTo(u,J):(j=u,u=J,J=j),m.mulTo(J,g[N],u)}for(;P>=0&&(t[P]&1<<o)==0;)m.sqrTo(u,J),j=u,u=J,J=j,--o<0&&(o=this.DB-1,--P)}return m.revert(u)}function tl(t){var r=this.s<0?this.negate():this.clone(),o=t.s<0?t.negate():t.clone();if(r.compareTo(o)<0){var l=r;r=o,o=l}var u=r.getLowestSetBit(),m=o.getLowestSetBit();if(m<0)return r;for(u<m&&(m=u),m>0&&(r.rShiftTo(m,r),o.rShiftTo(m,o));r.signum()>0;)(u=r.getLowestSetBit())>0&&r.rShiftTo(u,r),(u=o.getLowestSetBit())>0&&o.rShiftTo(u,o),r.compareTo(o)>=0?(r.subTo(o,r),r.rShiftTo(1,r)):(o.subTo(r,o),o.rShiftTo(1,o));return m>0&&o.lShiftTo(m,o),o}function nl(t){if(t<=0)return 0;var r=this.DV%t,o=this.s<0?t-1:0;if(this.t>0)if(r==0)o=this[0]%t;else for(var l=this.t-1;l>=0;--l)o=(r*o+this[l])%t;return o}function il(t){var r=t.isEven();if(this.isEven()&&r||t.signum()==0)return f.ZERO;for(var o=t.clone(),l=this.clone(),u=I(1),m=I(0),g=I(0),M=I(1);o.signum()!=0;){for(;o.isEven();)o.rShiftTo(1,o),r?((!u.isEven()||!m.isEven())&&(u.addTo(this,u),m.subTo(t,m)),u.rShiftTo(1,u)):m.isEven()||m.subTo(t,m),m.rShiftTo(1,m);for(;l.isEven();)l.rShiftTo(1,l),r?((!g.isEven()||!M.isEven())&&(g.addTo(this,g),M.subTo(t,M)),g.rShiftTo(1,g)):M.isEven()||M.subTo(t,M),M.rShiftTo(1,M);o.compareTo(l)>=0?(o.subTo(l,o),r&&u.subTo(g,u),m.subTo(M,m)):(l.subTo(o,l),r&&g.subTo(u,g),M.subTo(m,M))}if(l.compareTo(f.ONE)!=0)return f.ZERO;if(M.compareTo(t)>=0)return M.subtract(t);if(M.signum()<0)M.addTo(t,M);else return M;return M.signum()<0?M.add(t):M}var be=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,317,331,337,347,349,353,359,367,373,379,383,389,397,401,409,419,421,431,433,439,443,449,457,461,463,467,479,487,491,499,503,509,521,523,541,547,557,563,569,571,577,587,593,599,601,607,613,617,619,631,641,643,647,653,659,661,673,677,683,691,701,709,719,727,733,739,743,751,757,761,769,773,787,797,809,811,821,823,827,829,839,853,857,859,863,877,881,883,887,907,911,919,929,937,941,947,953,967,971,977,983,991,997],rl=(1<<26)/be[be.length-1];function sl(t){var r,o=this.abs();if(o.t==1&&o[0]<=be[be.length-1]){for(r=0;r<be.length;++r)if(o[0]==be[r])return!0;return!1}if(o.isEven())return!1;for(r=1;r<be.length;){for(var l=be[r],u=r+1;u<be.length&&l<rl;)l*=be[u++];for(l=o.modInt(l);r<u;)if(l%be[r++]==0)return!1}return o.millerRabin(t)}function ol(t){var r=this.subtract(f.ONE),o=r.getLowestSetBit();if(o<=0)return!1;var l=r.shiftRight(o);t=t+1>>1,t>be.length&&(t=be.length);for(var u=p(),m=0;m<t;++m){u.fromInt(be[Math.floor(Math.random()*be.length)]);var g=u.modPow(l,this);if(g.compareTo(f.ONE)!=0&&g.compareTo(r)!=0){for(var M=1;M++<o&&g.compareTo(r)!=0;)if(g=g.modPowInt(2,this),g.compareTo(f.ONE)==0)return!1;if(g.compareTo(r)!=0)return!1}}return!0}f.prototype.chunkSize=aa,f.prototype.toRadix=ca,f.prototype.fromRadix=ua,f.prototype.fromNumber=ha,f.prototype.bitwiseTo=_a,f.prototype.changeBit=Fa,f.prototype.addTo=Na,f.prototype.dMultiply=Xa,f.prototype.dAddOffset=Va,f.prototype.multiplyLowerTo=Za,f.prototype.multiplyUpperTo=qa,f.prototype.modInt=nl,f.prototype.millerRabin=ol,f.prototype.clone=ia,f.prototype.intValue=ra,f.prototype.byteValue=sa,f.prototype.shortValue=oa,f.prototype.signum=la,f.prototype.toByteArray=fa,f.prototype.equals=da,f.prototype.min=pa,f.prototype.max=ma,f.prototype.and=ya,f.prototype.or=xa,f.prototype.xor=va,f.prototype.andNot=Ma,f.prototype.not=Sa,f.prototype.shiftLeft=ba,f.prototype.shiftRight=wa,f.prototype.getLowestSetBit=Aa,f.prototype.bitCount=Pa,f.prototype.testBit=Ca,f.prototype.setBit=Ia,f.prototype.clearBit=Ra,f.prototype.flipBit=La,f.prototype.add=Da,f.prototype.subtract=Ga,f.prototype.multiply=Oa,f.prototype.divide=Ua,f.prototype.remainder=za,f.prototype.divideAndRemainder=ka,f.prototype.modPow=el,f.prototype.modInverse=il,f.prototype.pow=Ya,f.prototype.gcd=tl,f.prototype.isProbablePrime=sl,f.prototype.square=Ba;var q=f;q.prototype.IsNegative=function(){return this.compareTo(q.ZERO)==-1},q.op_Equality=function(t,r){return t.compareTo(r)==0},q.op_Inequality=function(t,r){return t.compareTo(r)!=0},q.op_GreaterThan=function(t,r){return t.compareTo(r)>0},q.op_LessThan=function(t,r){return t.compareTo(r)<0},q.op_Addition=function(t,r){return new q(t,void 0,void 0).add(new q(r,void 0,void 0))},q.op_Subtraction=function(t,r){return new q(t,void 0,void 0).subtract(new q(r,void 0,void 0))},q.Int128Mul=function(t,r){return new q(t,void 0,void 0).multiply(new q(r,void 0,void 0))},q.op_Division=function(t,r){return t.divide(r)},q.prototype.ToDouble=function(){return parseFloat(this.toString())};var Sr=function(t,r){var o;if(typeof Object.getOwnPropertyNames>"u"){for(o in r.prototype)(typeof t.prototype[o]>"u"||t.prototype[o]===Object.prototype[o])&&(t.prototype[o]=r.prototype[o]);for(o in r)typeof t[o]>"u"&&(t[o]=r[o]);t.$baseCtor=r}else{for(var l=Object.getOwnPropertyNames(r.prototype),u=0;u<l.length;u++)typeof Object.getOwnPropertyDescriptor(t.prototype,l[u])>"u"&&Object.defineProperty(t.prototype,l[u],Object.getOwnPropertyDescriptor(r.prototype,l[u]));for(o in r)typeof t[o]>"u"&&(t[o]=r[o]);t.$baseCtor=r}};n.Path=function(){return[]},n.Path.prototype.push=Array.prototype.push,n.Paths=function(){return[]},n.Paths.prototype.push=Array.prototype.push,n.DoublePoint=function(){var t=arguments;this.X=0,this.Y=0,t.length===1?(this.X=t[0].X,this.Y=t[0].Y):t.length===2&&(this.X=t[0],this.Y=t[1])},n.DoublePoint0=function(){this.X=0,this.Y=0},n.DoublePoint0.prototype=n.DoublePoint.prototype,n.DoublePoint1=function(t){this.X=t.X,this.Y=t.Y},n.DoublePoint1.prototype=n.DoublePoint.prototype,n.DoublePoint2=function(t,r){this.X=t,this.Y=r},n.DoublePoint2.prototype=n.DoublePoint.prototype,n.PolyNode=function(){this.m_Parent=null,this.m_polygon=new n.Path,this.m_Index=0,this.m_jointype=0,this.m_endtype=0,this.m_Childs=[],this.IsOpen=!1},n.PolyNode.prototype.IsHoleNode=function(){for(var t=!0,r=this.m_Parent;r!==null;)t=!t,r=r.m_Parent;return t},n.PolyNode.prototype.ChildCount=function(){return this.m_Childs.length},n.PolyNode.prototype.Contour=function(){return this.m_polygon},n.PolyNode.prototype.AddChild=function(t){var r=this.m_Childs.length;this.m_Childs.push(t),t.m_Parent=this,t.m_Index=r},n.PolyNode.prototype.GetNext=function(){return this.m_Childs.length>0?this.m_Childs[0]:this.GetNextSiblingUp()},n.PolyNode.prototype.GetNextSiblingUp=function(){return this.m_Parent===null?null:this.m_Index===this.m_Parent.m_Childs.length-1?this.m_Parent.GetNextSiblingUp():this.m_Parent.m_Childs[this.m_Index+1]},n.PolyNode.prototype.Childs=function(){return this.m_Childs},n.PolyNode.prototype.Parent=function(){return this.m_Parent},n.PolyNode.prototype.IsHole=function(){return this.IsHoleNode()},n.PolyTree=function(){this.m_AllPolys=[],n.PolyNode.call(this)},n.PolyTree.prototype.Clear=function(){for(var t=0,r=this.m_AllPolys.length;t<r;t++)this.m_AllPolys[t]=null;this.m_AllPolys.length=0,this.m_Childs.length=0},n.PolyTree.prototype.GetFirst=function(){return this.m_Childs.length>0?this.m_Childs[0]:null},n.PolyTree.prototype.Total=function(){var t=this.m_AllPolys.length;return t>0&&this.m_Childs[0]!==this.m_AllPolys[0]&&t--,t},Sr(n.PolyTree,n.PolyNode),n.Math_Abs_Int64=n.Math_Abs_Int32=n.Math_Abs_Double=function(t){return Math.abs(t)},n.Math_Max_Int32_Int32=function(t,r){return Math.max(t,r)},a.msie||a.opera||a.safari?n.Cast_Int32=function(t){return t|0}:n.Cast_Int32=function(t){return~~t},typeof Number.toInteger>"u"&&(Number.toInteger=null),a.chrome?n.Cast_Int64=function(t){return t<-2147483648||t>2147483647?t<0?Math.ceil(t):Math.floor(t):~~t}:a.firefox&&typeof Number.toInteger=="function"?n.Cast_Int64=function(t){return Number.toInteger(t)}:a.msie7||a.msie8?n.Cast_Int64=function(t){return parseInt(t,10)}:a.msie?n.Cast_Int64=function(t){return t<-2147483648||t>2147483647?t<0?Math.ceil(t):Math.floor(t):t|0}:n.Cast_Int64=function(t){return t<0?Math.ceil(t):Math.floor(t)},n.Clear=function(t){t.length=0},n.PI=3.141592653589793,n.PI2=2*3.141592653589793,n.IntPoint=function(){var t=arguments,r=t.length;if(this.X=0,this.Y=0,n.use_xyz)if(this.Z=0,r===3)this.X=t[0],this.Y=t[1],this.Z=t[2];else if(r===2)this.X=t[0],this.Y=t[1],this.Z=0;else if(r===1)if(t[0]instanceof n.DoublePoint){var o=t[0];this.X=n.Clipper.Round(o.X),this.Y=n.Clipper.Round(o.Y),this.Z=0}else{var l=t[0];typeof l.Z>"u"&&(l.Z=0),this.X=l.X,this.Y=l.Y,this.Z=l.Z}else this.X=0,this.Y=0,this.Z=0;else if(r===2)this.X=t[0],this.Y=t[1];else if(r===1)if(t[0]instanceof n.DoublePoint){var o=t[0];this.X=n.Clipper.Round(o.X),this.Y=n.Clipper.Round(o.Y)}else{var l=t[0];this.X=l.X,this.Y=l.Y}else this.X=0,this.Y=0},n.IntPoint.op_Equality=function(t,r){return t.X===r.X&&t.Y===r.Y},n.IntPoint.op_Inequality=function(t,r){return t.X!==r.X||t.Y!==r.Y},n.IntPoint0=function(){this.X=0,this.Y=0,n.use_xyz&&(this.Z=0)},n.IntPoint0.prototype=n.IntPoint.prototype,n.IntPoint1=function(t){this.X=t.X,this.Y=t.Y,n.use_xyz&&(typeof t.Z>"u"?this.Z=0:this.Z=t.Z)},n.IntPoint1.prototype=n.IntPoint.prototype,n.IntPoint1dp=function(t){this.X=n.Clipper.Round(t.X),this.Y=n.Clipper.Round(t.Y),n.use_xyz&&(this.Z=0)},n.IntPoint1dp.prototype=n.IntPoint.prototype,n.IntPoint2=function(t,r,o){this.X=t,this.Y=r,n.use_xyz&&(typeof o>"u"?this.Z=0:this.Z=o)},n.IntPoint2.prototype=n.IntPoint.prototype,n.IntRect=function(){var t=arguments,r=t.length;if(r===4)this.left=t[0],this.top=t[1],this.right=t[2],this.bottom=t[3];else if(r===1){var o=t[0];this.left=o.left,this.top=o.top,this.right=o.right,this.bottom=o.bottom}else this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0=function(){this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0.prototype=n.IntRect.prototype,n.IntRect1=function(t){this.left=t.left,this.top=t.top,this.right=t.right,this.bottom=t.bottom},n.IntRect1.prototype=n.IntRect.prototype,n.IntRect4=function(t,r,o,l){this.left=t,this.top=r,this.right=o,this.bottom=l},n.IntRect4.prototype=n.IntRect.prototype,n.ClipType={ctIntersection:0,ctUnion:1,ctDifference:2,ctXor:3},n.PolyType={ptSubject:0,ptClip:1},n.PolyFillType={pftEvenOdd:0,pftNonZero:1,pftPositive:2,pftNegative:3},n.JoinType={jtSquare:0,jtRound:1,jtMiter:2},n.EndType={etOpenSquare:0,etOpenRound:1,etOpenButt:2,etClosedLine:3,etClosedPolygon:4},n.EdgeSide={esLeft:0,esRight:1},n.Direction={dRightToLeft:0,dLeftToRight:1},n.TEdge=function(){this.Bot=new n.IntPoint0,this.Curr=new n.IntPoint0,this.Top=new n.IntPoint0,this.Delta=new n.IntPoint0,this.Dx=0,this.PolyTyp=n.PolyType.ptSubject,this.Side=n.EdgeSide.esLeft,this.WindDelta=0,this.WindCnt=0,this.WindCnt2=0,this.OutIdx=0,this.Next=null,this.Prev=null,this.NextInLML=null,this.NextInAEL=null,this.PrevInAEL=null,this.NextInSEL=null,this.PrevInSEL=null},n.IntersectNode=function(){this.Edge1=null,this.Edge2=null,this.Pt=new n.IntPoint0},n.MyIntersectNodeSort=function(){},n.MyIntersectNodeSort.Compare=function(t,r){var o=r.Pt.Y-t.Pt.Y;return o>0?1:o<0?-1:0},n.LocalMinima=function(){this.Y=0,this.LeftBound=null,this.RightBound=null,this.Next=null},n.Scanbeam=function(){this.Y=0,this.Next=null},n.Maxima=function(){this.X=0,this.Next=null,this.Prev=null},n.OutRec=function(){this.Idx=0,this.IsHole=!1,this.IsOpen=!1,this.FirstLeft=null,this.Pts=null,this.BottomPt=null,this.PolyNode=null},n.OutPt=function(){this.Idx=0,this.Pt=new n.IntPoint0,this.Next=null,this.Prev=null},n.Join=function(){this.OutPt1=null,this.OutPt2=null,this.OffPt=new n.IntPoint0},n.ClipperBase=function(){this.m_MinimaList=null,this.m_CurrentLM=null,this.m_edges=new Array,this.m_UseFullRange=!1,this.m_HasOpenPaths=!1,this.PreserveCollinear=!1,this.m_Scanbeam=null,this.m_PolyOuts=null,this.m_ActiveEdges=null},n.ClipperBase.horizontal=-9007199254740992,n.ClipperBase.Skip=-2,n.ClipperBase.Unassigned=-1,n.ClipperBase.tolerance=1e-20,n.ClipperBase.loRange=47453132,n.ClipperBase.hiRange=0xfffffffffffff,n.ClipperBase.near_zero=function(t){return t>-n.ClipperBase.tolerance&&t<n.ClipperBase.tolerance},n.ClipperBase.IsHorizontal=function(t){return t.Delta.Y===0},n.ClipperBase.prototype.PointIsVertex=function(t,r){var o=r;do{if(n.IntPoint.op_Equality(o.Pt,t))return!0;o=o.Next}while(o!==r);return!1},n.ClipperBase.prototype.PointOnLineSegment=function(t,r,o,l){return l?t.X===r.X&&t.Y===r.Y||t.X===o.X&&t.Y===o.Y||t.X>r.X==t.X<o.X&&t.Y>r.Y==t.Y<o.Y&&q.op_Equality(q.Int128Mul(t.X-r.X,o.Y-r.Y),q.Int128Mul(o.X-r.X,t.Y-r.Y)):t.X===r.X&&t.Y===r.Y||t.X===o.X&&t.Y===o.Y||t.X>r.X==t.X<o.X&&t.Y>r.Y==t.Y<o.Y&&(t.X-r.X)*(o.Y-r.Y)===(o.X-r.X)*(t.Y-r.Y)},n.ClipperBase.prototype.PointOnPolygon=function(t,r,o){for(var l=r;;){if(this.PointOnLineSegment(t,l.Pt,l.Next.Pt,o))return!0;if(l=l.Next,l===r)break}return!1},n.ClipperBase.prototype.SlopesEqual=n.ClipperBase.SlopesEqual=function(){var t=arguments,r=t.length,o,l,u,m,g,M,S;return r===3?(o=t[0],l=t[1],S=t[2],S?q.op_Equality(q.Int128Mul(o.Delta.Y,l.Delta.X),q.Int128Mul(o.Delta.X,l.Delta.Y)):n.Cast_Int64(o.Delta.Y*l.Delta.X)===n.Cast_Int64(o.Delta.X*l.Delta.Y)):r===4?(u=t[0],m=t[1],g=t[2],S=t[3],S?q.op_Equality(q.Int128Mul(u.Y-m.Y,m.X-g.X),q.Int128Mul(u.X-m.X,m.Y-g.Y)):n.Cast_Int64((u.Y-m.Y)*(m.X-g.X))-n.Cast_Int64((u.X-m.X)*(m.Y-g.Y))===0):(u=t[0],m=t[1],g=t[2],M=t[3],S=t[4],S?q.op_Equality(q.Int128Mul(u.Y-m.Y,g.X-M.X),q.Int128Mul(u.X-m.X,g.Y-M.Y)):n.Cast_Int64((u.Y-m.Y)*(g.X-M.X))-n.Cast_Int64((u.X-m.X)*(g.Y-M.Y))===0)},n.ClipperBase.SlopesEqual3=function(t,r,o){return o?q.op_Equality(q.Int128Mul(t.Delta.Y,r.Delta.X),q.Int128Mul(t.Delta.X,r.Delta.Y)):n.Cast_Int64(t.Delta.Y*r.Delta.X)===n.Cast_Int64(t.Delta.X*r.Delta.Y)},n.ClipperBase.SlopesEqual4=function(t,r,o,l){return l?q.op_Equality(q.Int128Mul(t.Y-r.Y,r.X-o.X),q.Int128Mul(t.X-r.X,r.Y-o.Y)):n.Cast_Int64((t.Y-r.Y)*(r.X-o.X))-n.Cast_Int64((t.X-r.X)*(r.Y-o.Y))===0},n.ClipperBase.SlopesEqual5=function(t,r,o,l,u){return u?q.op_Equality(q.Int128Mul(t.Y-r.Y,o.X-l.X),q.Int128Mul(t.X-r.X,o.Y-l.Y)):n.Cast_Int64((t.Y-r.Y)*(o.X-l.X))-n.Cast_Int64((t.X-r.X)*(o.Y-l.Y))===0},n.ClipperBase.prototype.Clear=function(){this.DisposeLocalMinimaList();for(var t=0,r=this.m_edges.length;t<r;++t){for(var o=0,l=this.m_edges[t].length;o<l;++o)this.m_edges[t][o]=null;n.Clear(this.m_edges[t])}n.Clear(this.m_edges),this.m_UseFullRange=!1,this.m_HasOpenPaths=!1},n.ClipperBase.prototype.DisposeLocalMinimaList=function(){for(;this.m_MinimaList!==null;){var t=this.m_MinimaList.Next;this.m_MinimaList=null,this.m_MinimaList=t}this.m_CurrentLM=null},n.ClipperBase.prototype.RangeTest=function(t,r){r.Value?(t.X>n.ClipperBase.hiRange||t.Y>n.ClipperBase.hiRange||-t.X>n.ClipperBase.hiRange||-t.Y>n.ClipperBase.hiRange)&&n.Error("Coordinate outside allowed range in RangeTest()."):(t.X>n.ClipperBase.loRange||t.Y>n.ClipperBase.loRange||-t.X>n.ClipperBase.loRange||-t.Y>n.ClipperBase.loRange)&&(r.Value=!0,this.RangeTest(t,r))},n.ClipperBase.prototype.InitEdge=function(t,r,o,l){t.Next=r,t.Prev=o,t.Curr.X=l.X,t.Curr.Y=l.Y,n.use_xyz&&(t.Curr.Z=l.Z),t.OutIdx=-1},n.ClipperBase.prototype.InitEdge2=function(t,r){t.Curr.Y>=t.Next.Curr.Y?(t.Bot.X=t.Curr.X,t.Bot.Y=t.Curr.Y,n.use_xyz&&(t.Bot.Z=t.Curr.Z),t.Top.X=t.Next.Curr.X,t.Top.Y=t.Next.Curr.Y,n.use_xyz&&(t.Top.Z=t.Next.Curr.Z)):(t.Top.X=t.Curr.X,t.Top.Y=t.Curr.Y,n.use_xyz&&(t.Top.Z=t.Curr.Z),t.Bot.X=t.Next.Curr.X,t.Bot.Y=t.Next.Curr.Y,n.use_xyz&&(t.Bot.Z=t.Next.Curr.Z)),this.SetDx(t),t.PolyTyp=r},n.ClipperBase.prototype.FindNextLocMin=function(t){for(var r;;){for(;n.IntPoint.op_Inequality(t.Bot,t.Prev.Bot)||n.IntPoint.op_Equality(t.Curr,t.Top);)t=t.Next;if(t.Dx!==n.ClipperBase.horizontal&&t.Prev.Dx!==n.ClipperBase.horizontal)break;for(;t.Prev.Dx===n.ClipperBase.horizontal;)t=t.Prev;for(r=t;t.Dx===n.ClipperBase.horizontal;)t=t.Next;if(t.Top.Y!==t.Prev.Bot.Y){r.Prev.Bot.X<t.Bot.X&&(t=r);break}}return t},n.ClipperBase.prototype.ProcessBound=function(t,r){var o,l=t,u;if(l.OutIdx===n.ClipperBase.Skip){if(t=l,r){for(;t.Top.Y===t.Next.Bot.Y;)t=t.Next;for(;t!==l&&t.Dx===n.ClipperBase.horizontal;)t=t.Prev}else{for(;t.Top.Y===t.Prev.Bot.Y;)t=t.Prev;for(;t!==l&&t.Dx===n.ClipperBase.horizontal;)t=t.Next}if(t===l)r?l=t.Next:l=t.Prev;else{r?t=l.Next:t=l.Prev;var m=new n.LocalMinima;m.Next=null,m.Y=t.Bot.Y,m.LeftBound=null,m.RightBound=t,t.WindDelta=0,l=this.ProcessBound(t,r),this.InsertLocalMinima(m)}return l}if(t.Dx===n.ClipperBase.horizontal&&(r?o=t.Prev:o=t.Next,o.Dx===n.ClipperBase.horizontal?o.Bot.X!==t.Bot.X&&o.Top.X!==t.Bot.X&&this.ReverseHorizontal(t):o.Bot.X!==t.Bot.X&&this.ReverseHorizontal(t)),o=t,r){for(;l.Top.Y===l.Next.Bot.Y&&l.Next.OutIdx!==n.ClipperBase.Skip;)l=l.Next;if(l.Dx===n.ClipperBase.horizontal&&l.Next.OutIdx!==n.ClipperBase.Skip){for(u=l;u.Prev.Dx===n.ClipperBase.horizontal;)u=u.Prev;u.Prev.Top.X>l.Next.Top.X&&(l=u.Prev)}for(;t!==l;)t.NextInLML=t.Next,t.Dx===n.ClipperBase.horizontal&&t!==o&&t.Bot.X!==t.Prev.Top.X&&this.ReverseHorizontal(t),t=t.Next;t.Dx===n.ClipperBase.horizontal&&t!==o&&t.Bot.X!==t.Prev.Top.X&&this.ReverseHorizontal(t),l=l.Next}else{for(;l.Top.Y===l.Prev.Bot.Y&&l.Prev.OutIdx!==n.ClipperBase.Skip;)l=l.Prev;if(l.Dx===n.ClipperBase.horizontal&&l.Prev.OutIdx!==n.ClipperBase.Skip){for(u=l;u.Next.Dx===n.ClipperBase.horizontal;)u=u.Next;(u.Next.Top.X===l.Prev.Top.X||u.Next.Top.X>l.Prev.Top.X)&&(l=u.Next)}for(;t!==l;)t.NextInLML=t.Prev,t.Dx===n.ClipperBase.horizontal&&t!==o&&t.Bot.X!==t.Next.Top.X&&this.ReverseHorizontal(t),t=t.Prev;t.Dx===n.ClipperBase.horizontal&&t!==o&&t.Bot.X!==t.Next.Top.X&&this.ReverseHorizontal(t),l=l.Prev}return l},n.ClipperBase.prototype.AddPath=function(t,r,o){n.use_lines?!o&&r===n.PolyType.ptClip&&n.Error("AddPath: Open paths must be subject."):o||n.Error("AddPath: Open paths have been disabled.");var l=t.length-1;if(o)for(;l>0&&n.IntPoint.op_Equality(t[l],t[0]);)--l;for(;l>0&&n.IntPoint.op_Equality(t[l],t[l-1]);)--l;if(o&&l<2||!o&&l<1)return!1;for(var u=new Array,m=0;m<=l;m++)u.push(new n.TEdge);var g=!0;u[1].Curr.X=t[1].X,u[1].Curr.Y=t[1].Y,n.use_xyz&&(u[1].Curr.Z=t[1].Z);var M={Value:this.m_UseFullRange};this.RangeTest(t[0],M),this.m_UseFullRange=M.Value,M.Value=this.m_UseFullRange,this.RangeTest(t[l],M),this.m_UseFullRange=M.Value,this.InitEdge(u[0],u[1],u[l],t[0]),this.InitEdge(u[l],u[0],u[l-1],t[l]);for(var m=l-1;m>=1;--m)M.Value=this.m_UseFullRange,this.RangeTest(t[m],M),this.m_UseFullRange=M.Value,this.InitEdge(u[m],u[m+1],u[m-1],t[m]);for(var S=u[0],E=S,C=S;;){if(E.Curr===E.Next.Curr&&(o||E.Next!==S)){if(E===E.Next)break;E===S&&(S=E.Next),E=this.RemoveEdge(E),C=E;continue}if(E.Prev===E.Next)break;if(o&&n.ClipperBase.SlopesEqual4(E.Prev.Curr,E.Curr,E.Next.Curr,this.m_UseFullRange)&&(!this.PreserveCollinear||!this.Pt2IsBetweenPt1AndPt3(E.Prev.Curr,E.Curr,E.Next.Curr))){E===S&&(S=E.Next),E=this.RemoveEdge(E),E=E.Prev,C=E;continue}if(E=E.Next,E===C||!o&&E.Next===S)break}if(!o&&E===E.Next||o&&E.Prev===E.Next)return!1;o||(this.m_HasOpenPaths=!0,S.Prev.OutIdx=n.ClipperBase.Skip),E=S;do this.InitEdge2(E,r),E=E.Next,g&&E.Curr.Y!==S.Curr.Y&&(g=!1);while(E!==S);if(g){if(o)return!1;E.Prev.OutIdx=n.ClipperBase.Skip;var P=new n.LocalMinima;for(P.Next=null,P.Y=E.Bot.Y,P.LeftBound=null,P.RightBound=E,P.RightBound.Side=n.EdgeSide.esRight,P.RightBound.WindDelta=0;E.Bot.X!==E.Prev.Top.X&&this.ReverseHorizontal(E),E.Next.OutIdx!==n.ClipperBase.Skip;)E.NextInLML=E.Next,E=E.Next;return this.InsertLocalMinima(P),this.m_edges.push(u),!0}this.m_edges.push(u);var N,X=null;for(n.IntPoint.op_Equality(E.Prev.Bot,E.Prev.Top)&&(E=E.Next);E=this.FindNextLocMin(E),E!==X;){X===null&&(X=E);var P=new n.LocalMinima;P.Next=null,P.Y=E.Bot.Y,E.Dx<E.Prev.Dx?(P.LeftBound=E.Prev,P.RightBound=E,N=!1):(P.LeftBound=E,P.RightBound=E.Prev,N=!0),P.LeftBound.Side=n.EdgeSide.esLeft,P.RightBound.Side=n.EdgeSide.esRight,o?P.LeftBound.Next===P.RightBound?P.LeftBound.WindDelta=-1:P.LeftBound.WindDelta=1:P.LeftBound.WindDelta=0,P.RightBound.WindDelta=-P.LeftBound.WindDelta,E=this.ProcessBound(P.LeftBound,N),E.OutIdx===n.ClipperBase.Skip&&(E=this.ProcessBound(E,N));var J=this.ProcessBound(P.RightBound,!N);J.OutIdx===n.ClipperBase.Skip&&(J=this.ProcessBound(J,!N)),P.LeftBound.OutIdx===n.ClipperBase.Skip?P.LeftBound=null:P.RightBound.OutIdx===n.ClipperBase.Skip&&(P.RightBound=null),this.InsertLocalMinima(P),N||(E=J)}return!0},n.ClipperBase.prototype.AddPaths=function(t,r,o){for(var l=!1,u=0,m=t.length;u<m;++u)this.AddPath(t[u],r,o)&&(l=!0);return l},n.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3=function(t,r,o){return n.IntPoint.op_Equality(t,o)||n.IntPoint.op_Equality(t,r)||n.IntPoint.op_Equality(o,r)?!1:t.X!==o.X?r.X>t.X==r.X<o.X:r.Y>t.Y==r.Y<o.Y},n.ClipperBase.prototype.RemoveEdge=function(t){t.Prev.Next=t.Next,t.Next.Prev=t.Prev;var r=t.Next;return t.Prev=null,r},n.ClipperBase.prototype.SetDx=function(t){t.Delta.X=t.Top.X-t.Bot.X,t.Delta.Y=t.Top.Y-t.Bot.Y,t.Delta.Y===0?t.Dx=n.ClipperBase.horizontal:t.Dx=t.Delta.X/t.Delta.Y},n.ClipperBase.prototype.InsertLocalMinima=function(t){if(this.m_MinimaList===null)this.m_MinimaList=t;else if(t.Y>=this.m_MinimaList.Y)t.Next=this.m_MinimaList,this.m_MinimaList=t;else{for(var r=this.m_MinimaList;r.Next!==null&&t.Y<r.Next.Y;)r=r.Next;t.Next=r.Next,r.Next=t}},n.ClipperBase.prototype.PopLocalMinima=function(t,r){return r.v=this.m_CurrentLM,this.m_CurrentLM!==null&&this.m_CurrentLM.Y===t?(this.m_CurrentLM=this.m_CurrentLM.Next,!0):!1},n.ClipperBase.prototype.ReverseHorizontal=function(t){var r=t.Top.X;t.Top.X=t.Bot.X,t.Bot.X=r,n.use_xyz&&(r=t.Top.Z,t.Top.Z=t.Bot.Z,t.Bot.Z=r)},n.ClipperBase.prototype.Reset=function(){if(this.m_CurrentLM=this.m_MinimaList,this.m_CurrentLM!==null){this.m_Scanbeam=null;for(var t=this.m_MinimaList;t!==null;){this.InsertScanbeam(t.Y);var r=t.LeftBound;r!==null&&(r.Curr.X=r.Bot.X,r.Curr.Y=r.Bot.Y,n.use_xyz&&(r.Curr.Z=r.Bot.Z),r.OutIdx=n.ClipperBase.Unassigned),r=t.RightBound,r!==null&&(r.Curr.X=r.Bot.X,r.Curr.Y=r.Bot.Y,n.use_xyz&&(r.Curr.Z=r.Bot.Z),r.OutIdx=n.ClipperBase.Unassigned),t=t.Next}this.m_ActiveEdges=null}},n.ClipperBase.prototype.InsertScanbeam=function(t){if(this.m_Scanbeam===null)this.m_Scanbeam=new n.Scanbeam,this.m_Scanbeam.Next=null,this.m_Scanbeam.Y=t;else if(t>this.m_Scanbeam.Y){var r=new n.Scanbeam;r.Y=t,r.Next=this.m_Scanbeam,this.m_Scanbeam=r}else{for(var o=this.m_Scanbeam;o.Next!==null&&t<=o.Next.Y;)o=o.Next;if(t===o.Y)return;var l=new n.Scanbeam;l.Y=t,l.Next=o.Next,o.Next=l}},n.ClipperBase.prototype.PopScanbeam=function(t){return this.m_Scanbeam===null?(t.v=0,!1):(t.v=this.m_Scanbeam.Y,this.m_Scanbeam=this.m_Scanbeam.Next,!0)},n.ClipperBase.prototype.LocalMinimaPending=function(){return this.m_CurrentLM!==null},n.ClipperBase.prototype.CreateOutRec=function(){var t=new n.OutRec;return t.Idx=n.ClipperBase.Unassigned,t.IsHole=!1,t.IsOpen=!1,t.FirstLeft=null,t.Pts=null,t.BottomPt=null,t.PolyNode=null,this.m_PolyOuts.push(t),t.Idx=this.m_PolyOuts.length-1,t},n.ClipperBase.prototype.DisposeOutRec=function(t){var r=this.m_PolyOuts[t];r.Pts=null,r=null,this.m_PolyOuts[t]=null},n.ClipperBase.prototype.UpdateEdgeIntoAEL=function(t){t.NextInLML===null&&n.Error("UpdateEdgeIntoAEL: invalid call");var r=t.PrevInAEL,o=t.NextInAEL;return t.NextInLML.OutIdx=t.OutIdx,r!==null?r.NextInAEL=t.NextInLML:this.m_ActiveEdges=t.NextInLML,o!==null&&(o.PrevInAEL=t.NextInLML),t.NextInLML.Side=t.Side,t.NextInLML.WindDelta=t.WindDelta,t.NextInLML.WindCnt=t.WindCnt,t.NextInLML.WindCnt2=t.WindCnt2,t=t.NextInLML,t.Curr.X=t.Bot.X,t.Curr.Y=t.Bot.Y,t.PrevInAEL=r,t.NextInAEL=o,n.ClipperBase.IsHorizontal(t)||this.InsertScanbeam(t.Top.Y),t},n.ClipperBase.prototype.SwapPositionsInAEL=function(t,r){if(!(t.NextInAEL===t.PrevInAEL||r.NextInAEL===r.PrevInAEL)){if(t.NextInAEL===r){var o=r.NextInAEL;o!==null&&(o.PrevInAEL=t);var l=t.PrevInAEL;l!==null&&(l.NextInAEL=r),r.PrevInAEL=l,r.NextInAEL=t,t.PrevInAEL=r,t.NextInAEL=o}else if(r.NextInAEL===t){var u=t.NextInAEL;u!==null&&(u.PrevInAEL=r);var m=r.PrevInAEL;m!==null&&(m.NextInAEL=t),t.PrevInAEL=m,t.NextInAEL=r,r.PrevInAEL=t,r.NextInAEL=u}else{var g=t.NextInAEL,M=t.PrevInAEL;t.NextInAEL=r.NextInAEL,t.NextInAEL!==null&&(t.NextInAEL.PrevInAEL=t),t.PrevInAEL=r.PrevInAEL,t.PrevInAEL!==null&&(t.PrevInAEL.NextInAEL=t),r.NextInAEL=g,r.NextInAEL!==null&&(r.NextInAEL.PrevInAEL=r),r.PrevInAEL=M,r.PrevInAEL!==null&&(r.PrevInAEL.NextInAEL=r)}t.PrevInAEL===null?this.m_ActiveEdges=t:r.PrevInAEL===null&&(this.m_ActiveEdges=r)}},n.ClipperBase.prototype.DeleteFromAEL=function(t){var r=t.PrevInAEL,o=t.NextInAEL;r===null&&o===null&&t!==this.m_ActiveEdges||(r!==null?r.NextInAEL=o:this.m_ActiveEdges=o,o!==null&&(o.PrevInAEL=r),t.NextInAEL=null,t.PrevInAEL=null)},n.Clipper=function(t){typeof t>"u"&&(t=0),this.m_PolyOuts=null,this.m_ClipType=n.ClipType.ctIntersection,this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=null,this.m_IntersectNodeComparer=null,this.m_ExecuteLocked=!1,this.m_ClipFillType=n.PolyFillType.pftEvenOdd,this.m_SubjFillType=n.PolyFillType.pftEvenOdd,this.m_Joins=null,this.m_GhostJoins=null,this.m_UsingPolyTree=!1,this.ReverseSolution=!1,this.StrictlySimple=!1,n.ClipperBase.call(this),this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=new Array,this.m_IntersectNodeComparer=n.MyIntersectNodeSort.Compare,this.m_ExecuteLocked=!1,this.m_UsingPolyTree=!1,this.m_PolyOuts=new Array,this.m_Joins=new Array,this.m_GhostJoins=new Array,this.ReverseSolution=(1&t)!==0,this.StrictlySimple=(2&t)!==0,this.PreserveCollinear=(4&t)!==0,n.use_xyz&&(this.ZFillFunction=null)},n.Clipper.ioReverseSolution=1,n.Clipper.ioStrictlySimple=2,n.Clipper.ioPreserveCollinear=4,n.Clipper.prototype.Clear=function(){this.m_edges.length!==0&&(this.DisposeAllPolyPts(),n.ClipperBase.prototype.Clear.call(this))},n.Clipper.prototype.InsertMaxima=function(t){var r=new n.Maxima;if(r.X=t,this.m_Maxima===null)this.m_Maxima=r,this.m_Maxima.Next=null,this.m_Maxima.Prev=null;else if(t<this.m_Maxima.X)r.Next=this.m_Maxima,r.Prev=null,this.m_Maxima=r;else{for(var o=this.m_Maxima;o.Next!==null&&t>=o.Next.X;)o=o.Next;if(t===o.X)return;r.Next=o.Next,r.Prev=o,o.Next!==null&&(o.Next.Prev=r),o.Next=r}},n.Clipper.prototype.Execute=function(){var t=arguments,r=t.length,o=t[1]instanceof n.PolyTree;if(r===4&&!o){var l=t[0],u=t[1],m=t[2],g=t[3];if(this.m_ExecuteLocked)return!1;this.m_HasOpenPaths&&n.Error("Error: PolyTree struct is needed for open path clipping."),this.m_ExecuteLocked=!0,n.Clear(u),this.m_SubjFillType=m,this.m_ClipFillType=g,this.m_ClipType=l,this.m_UsingPolyTree=!1;try{var M=this.ExecuteInternal();M&&this.BuildResult(u)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return M}else if(r===4&&o){var l=t[0],S=t[1],m=t[2],g=t[3];if(this.m_ExecuteLocked)return!1;this.m_ExecuteLocked=!0,this.m_SubjFillType=m,this.m_ClipFillType=g,this.m_ClipType=l,this.m_UsingPolyTree=!0;try{var M=this.ExecuteInternal();M&&this.BuildResult2(S)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return M}else if(r===2&&!o){var l=t[0],u=t[1];return this.Execute(l,u,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}else if(r===2&&o){var l=t[0],S=t[1];return this.Execute(l,S,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}},n.Clipper.prototype.FixHoleLinkage=function(t){if(!(t.FirstLeft===null||t.IsHole!==t.FirstLeft.IsHole&&t.FirstLeft.Pts!==null)){for(var r=t.FirstLeft;r!==null&&(r.IsHole===t.IsHole||r.Pts===null);)r=r.FirstLeft;t.FirstLeft=r}},n.Clipper.prototype.ExecuteInternal=function(){try{this.Reset(),this.m_SortedEdges=null,this.m_Maxima=null;var t={},r={};if(!this.PopScanbeam(t))return!1;for(this.InsertLocalMinimaIntoAEL(t.v);this.PopScanbeam(r)||this.LocalMinimaPending();){if(this.ProcessHorizontals(),this.m_GhostJoins.length=0,!this.ProcessIntersections(r.v))return!1;this.ProcessEdgesAtTopOfScanbeam(r.v),t.v=r.v,this.InsertLocalMinimaIntoAEL(t.v)}var o,l,u;for(l=0,u=this.m_PolyOuts.length;l<u;l++)o=this.m_PolyOuts[l],!(o.Pts===null||o.IsOpen)&&(o.IsHole^this.ReverseSolution)==this.Area$1(o)>0&&this.ReversePolyPtLinks(o.Pts);for(this.JoinCommonEdges(),l=0,u=this.m_PolyOuts.length;l<u;l++)o=this.m_PolyOuts[l],o.Pts!==null&&(o.IsOpen?this.FixupOutPolyline(o):this.FixupOutPolygon(o));return this.StrictlySimple&&this.DoSimplePolygons(),!0}finally{this.m_Joins.length=0,this.m_GhostJoins.length=0}},n.Clipper.prototype.DisposeAllPolyPts=function(){for(var t=0,r=this.m_PolyOuts.length;t<r;++t)this.DisposeOutRec(t);n.Clear(this.m_PolyOuts)},n.Clipper.prototype.AddJoin=function(t,r,o){var l=new n.Join;l.OutPt1=t,l.OutPt2=r,l.OffPt.X=o.X,l.OffPt.Y=o.Y,n.use_xyz&&(l.OffPt.Z=o.Z),this.m_Joins.push(l)},n.Clipper.prototype.AddGhostJoin=function(t,r){var o=new n.Join;o.OutPt1=t,o.OffPt.X=r.X,o.OffPt.Y=r.Y,n.use_xyz&&(o.OffPt.Z=r.Z),this.m_GhostJoins.push(o)},n.Clipper.prototype.SetZ=function(t,r,o){if(this.ZFillFunction!==null){if(t.Z!==0||this.ZFillFunction===null)return;n.IntPoint.op_Equality(t,r.Bot)?t.Z=r.Bot.Z:n.IntPoint.op_Equality(t,r.Top)?t.Z=r.Top.Z:n.IntPoint.op_Equality(t,o.Bot)?t.Z=o.Bot.Z:n.IntPoint.op_Equality(t,o.Top)?t.Z=o.Top.Z:this.ZFillFunction(r.Bot,r.Top,o.Bot,o.Top,t)}},n.Clipper.prototype.InsertLocalMinimaIntoAEL=function(t){for(var r={},o,l;this.PopLocalMinima(t,r);){o=r.v.LeftBound,l=r.v.RightBound;var u=null;if(o===null?(this.InsertEdgeIntoAEL(l,null),this.SetWindingCount(l),this.IsContributing(l)&&(u=this.AddOutPt(l,l.Bot))):l===null?(this.InsertEdgeIntoAEL(o,null),this.SetWindingCount(o),this.IsContributing(o)&&(u=this.AddOutPt(o,o.Bot)),this.InsertScanbeam(o.Top.Y)):(this.InsertEdgeIntoAEL(o,null),this.InsertEdgeIntoAEL(l,o),this.SetWindingCount(o),l.WindCnt=o.WindCnt,l.WindCnt2=o.WindCnt2,this.IsContributing(o)&&(u=this.AddLocalMinPoly(o,l,o.Bot)),this.InsertScanbeam(o.Top.Y)),l!==null&&(n.ClipperBase.IsHorizontal(l)?(l.NextInLML!==null&&this.InsertScanbeam(l.NextInLML.Top.Y),this.AddEdgeToSEL(l)):this.InsertScanbeam(l.Top.Y)),!(o===null||l===null)){if(u!==null&&n.ClipperBase.IsHorizontal(l)&&this.m_GhostJoins.length>0&&l.WindDelta!==0)for(var m=0,g=this.m_GhostJoins.length;m<g;m++){var M=this.m_GhostJoins[m];this.HorzSegmentsOverlap(M.OutPt1.Pt.X,M.OffPt.X,l.Bot.X,l.Top.X)&&this.AddJoin(M.OutPt1,u,M.OffPt)}if(o.OutIdx>=0&&o.PrevInAEL!==null&&o.PrevInAEL.Curr.X===o.Bot.X&&o.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(o.PrevInAEL.Curr,o.PrevInAEL.Top,o.Curr,o.Top,this.m_UseFullRange)&&o.WindDelta!==0&&o.PrevInAEL.WindDelta!==0){var S=this.AddOutPt(o.PrevInAEL,o.Bot);this.AddJoin(u,S,o.Top)}if(o.NextInAEL!==l){if(l.OutIdx>=0&&l.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(l.PrevInAEL.Curr,l.PrevInAEL.Top,l.Curr,l.Top,this.m_UseFullRange)&&l.WindDelta!==0&&l.PrevInAEL.WindDelta!==0){var S=this.AddOutPt(l.PrevInAEL,l.Bot);this.AddJoin(u,S,l.Top)}var E=o.NextInAEL;if(E!==null)for(;E!==l;)this.IntersectEdges(l,E,o.Curr),E=E.NextInAEL}}}},n.Clipper.prototype.InsertEdgeIntoAEL=function(t,r){if(this.m_ActiveEdges===null)t.PrevInAEL=null,t.NextInAEL=null,this.m_ActiveEdges=t;else if(r===null&&this.E2InsertsBeforeE1(this.m_ActiveEdges,t))t.PrevInAEL=null,t.NextInAEL=this.m_ActiveEdges,this.m_ActiveEdges.PrevInAEL=t,this.m_ActiveEdges=t;else{for(r===null&&(r=this.m_ActiveEdges);r.NextInAEL!==null&&!this.E2InsertsBeforeE1(r.NextInAEL,t);)r=r.NextInAEL;t.NextInAEL=r.NextInAEL,r.NextInAEL!==null&&(r.NextInAEL.PrevInAEL=t),t.PrevInAEL=r,r.NextInAEL=t}},n.Clipper.prototype.E2InsertsBeforeE1=function(t,r){return r.Curr.X===t.Curr.X?r.Top.Y>t.Top.Y?r.Top.X<n.Clipper.TopX(t,r.Top.Y):t.Top.X>n.Clipper.TopX(r,t.Top.Y):r.Curr.X<t.Curr.X},n.Clipper.prototype.IsEvenOddFillType=function(t){return t.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType===n.PolyFillType.pftEvenOdd:this.m_ClipFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsEvenOddAltFillType=function(t){return t.PolyTyp===n.PolyType.ptSubject?this.m_ClipFillType===n.PolyFillType.pftEvenOdd:this.m_SubjFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsContributing=function(t){var r,o;switch(t.PolyTyp===n.PolyType.ptSubject?(r=this.m_SubjFillType,o=this.m_ClipFillType):(r=this.m_ClipFillType,o=this.m_SubjFillType),r){case n.PolyFillType.pftEvenOdd:if(t.WindDelta===0&&t.WindCnt!==1)return!1;break;case n.PolyFillType.pftNonZero:if(Math.abs(t.WindCnt)!==1)return!1;break;case n.PolyFillType.pftPositive:if(t.WindCnt!==1)return!1;break;default:if(t.WindCnt!==-1)return!1;break}switch(this.m_ClipType){case n.ClipType.ctIntersection:switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2!==0;case n.PolyFillType.pftPositive:return t.WindCnt2>0;default:return t.WindCnt2<0}case n.ClipType.ctUnion:switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2===0;case n.PolyFillType.pftPositive:return t.WindCnt2<=0;default:return t.WindCnt2>=0}case n.ClipType.ctDifference:if(t.PolyTyp===n.PolyType.ptSubject)switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2===0;case n.PolyFillType.pftPositive:return t.WindCnt2<=0;default:return t.WindCnt2>=0}else switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2!==0;case n.PolyFillType.pftPositive:return t.WindCnt2>0;default:return t.WindCnt2<0}case n.ClipType.ctXor:if(t.WindDelta===0)switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2===0;case n.PolyFillType.pftPositive:return t.WindCnt2<=0;default:return t.WindCnt2>=0}else return!0}return!0},n.Clipper.prototype.SetWindingCount=function(t){for(var r=t.PrevInAEL;r!==null&&(r.PolyTyp!==t.PolyTyp||r.WindDelta===0);)r=r.PrevInAEL;if(r===null){var o=t.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType:this.m_ClipFillType;t.WindDelta===0?t.WindCnt=o===n.PolyFillType.pftNegative?-1:1:t.WindCnt=t.WindDelta,t.WindCnt2=0,r=this.m_ActiveEdges}else if(t.WindDelta===0&&this.m_ClipType!==n.ClipType.ctUnion)t.WindCnt=1,t.WindCnt2=r.WindCnt2,r=r.NextInAEL;else if(this.IsEvenOddFillType(t)){if(t.WindDelta===0){for(var l=!0,u=r.PrevInAEL;u!==null;)u.PolyTyp===r.PolyTyp&&u.WindDelta!==0&&(l=!l),u=u.PrevInAEL;t.WindCnt=l?0:1}else t.WindCnt=t.WindDelta;t.WindCnt2=r.WindCnt2,r=r.NextInAEL}else r.WindCnt*r.WindDelta<0?Math.abs(r.WindCnt)>1?r.WindDelta*t.WindDelta<0?t.WindCnt=r.WindCnt:t.WindCnt=r.WindCnt+t.WindDelta:t.WindCnt=t.WindDelta===0?1:t.WindDelta:t.WindDelta===0?t.WindCnt=r.WindCnt<0?r.WindCnt-1:r.WindCnt+1:r.WindDelta*t.WindDelta<0?t.WindCnt=r.WindCnt:t.WindCnt=r.WindCnt+t.WindDelta,t.WindCnt2=r.WindCnt2,r=r.NextInAEL;if(this.IsEvenOddAltFillType(t))for(;r!==t;)r.WindDelta!==0&&(t.WindCnt2=t.WindCnt2===0?1:0),r=r.NextInAEL;else for(;r!==t;)t.WindCnt2+=r.WindDelta,r=r.NextInAEL},n.Clipper.prototype.AddEdgeToSEL=function(t){this.m_SortedEdges===null?(this.m_SortedEdges=t,t.PrevInSEL=null,t.NextInSEL=null):(t.NextInSEL=this.m_SortedEdges,t.PrevInSEL=null,this.m_SortedEdges.PrevInSEL=t,this.m_SortedEdges=t)},n.Clipper.prototype.PopEdgeFromSEL=function(t){if(t.v=this.m_SortedEdges,t.v===null)return!1;var r=t.v;return this.m_SortedEdges=t.v.NextInSEL,this.m_SortedEdges!==null&&(this.m_SortedEdges.PrevInSEL=null),r.NextInSEL=null,r.PrevInSEL=null,!0},n.Clipper.prototype.CopyAELToSEL=function(){var t=this.m_ActiveEdges;for(this.m_SortedEdges=t;t!==null;)t.PrevInSEL=t.PrevInAEL,t.NextInSEL=t.NextInAEL,t=t.NextInAEL},n.Clipper.prototype.SwapPositionsInSEL=function(t,r){if(!(t.NextInSEL===null&&t.PrevInSEL===null)&&!(r.NextInSEL===null&&r.PrevInSEL===null)){if(t.NextInSEL===r){var o=r.NextInSEL;o!==null&&(o.PrevInSEL=t);var l=t.PrevInSEL;l!==null&&(l.NextInSEL=r),r.PrevInSEL=l,r.NextInSEL=t,t.PrevInSEL=r,t.NextInSEL=o}else if(r.NextInSEL===t){var o=t.NextInSEL;o!==null&&(o.PrevInSEL=r);var l=r.PrevInSEL;l!==null&&(l.NextInSEL=t),t.PrevInSEL=l,t.NextInSEL=r,r.PrevInSEL=t,r.NextInSEL=o}else{var o=t.NextInSEL,l=t.PrevInSEL;t.NextInSEL=r.NextInSEL,t.NextInSEL!==null&&(t.NextInSEL.PrevInSEL=t),t.PrevInSEL=r.PrevInSEL,t.PrevInSEL!==null&&(t.PrevInSEL.NextInSEL=t),r.NextInSEL=o,r.NextInSEL!==null&&(r.NextInSEL.PrevInSEL=r),r.PrevInSEL=l,r.PrevInSEL!==null&&(r.PrevInSEL.NextInSEL=r)}t.PrevInSEL===null?this.m_SortedEdges=t:r.PrevInSEL===null&&(this.m_SortedEdges=r)}},n.Clipper.prototype.AddLocalMaxPoly=function(t,r,o){this.AddOutPt(t,o),r.WindDelta===0&&this.AddOutPt(r,o),t.OutIdx===r.OutIdx?(t.OutIdx=-1,r.OutIdx=-1):t.OutIdx<r.OutIdx?this.AppendPolygon(t,r):this.AppendPolygon(r,t)},n.Clipper.prototype.AddLocalMinPoly=function(t,r,o){var l,u,m;if(n.ClipperBase.IsHorizontal(r)||t.Dx>r.Dx?(l=this.AddOutPt(t,o),r.OutIdx=t.OutIdx,t.Side=n.EdgeSide.esLeft,r.Side=n.EdgeSide.esRight,u=t,u.PrevInAEL===r?m=r.PrevInAEL:m=u.PrevInAEL):(l=this.AddOutPt(r,o),t.OutIdx=r.OutIdx,t.Side=n.EdgeSide.esRight,r.Side=n.EdgeSide.esLeft,u=r,u.PrevInAEL===t?m=t.PrevInAEL:m=u.PrevInAEL),m!==null&&m.OutIdx>=0&&m.Top.Y<o.Y&&u.Top.Y<o.Y){var g=n.Clipper.TopX(m,o.Y),M=n.Clipper.TopX(u,o.Y);if(g===M&&u.WindDelta!==0&&m.WindDelta!==0&&n.ClipperBase.SlopesEqual5(new n.IntPoint2(g,o.Y),m.Top,new n.IntPoint2(M,o.Y),u.Top,this.m_UseFullRange)){var S=this.AddOutPt(m,o);this.AddJoin(l,S,u.Top)}}return l},n.Clipper.prototype.AddOutPt=function(t,r){if(t.OutIdx<0){var o=this.CreateOutRec();o.IsOpen=t.WindDelta===0;var l=new n.OutPt;return o.Pts=l,l.Idx=o.Idx,l.Pt.X=r.X,l.Pt.Y=r.Y,n.use_xyz&&(l.Pt.Z=r.Z),l.Next=l,l.Prev=l,o.IsOpen||this.SetHoleState(t,o),t.OutIdx=o.Idx,l}else{var o=this.m_PolyOuts[t.OutIdx],u=o.Pts,m=t.Side===n.EdgeSide.esLeft;if(m&&n.IntPoint.op_Equality(r,u.Pt))return u;if(!m&&n.IntPoint.op_Equality(r,u.Prev.Pt))return u.Prev;var l=new n.OutPt;return l.Idx=o.Idx,l.Pt.X=r.X,l.Pt.Y=r.Y,n.use_xyz&&(l.Pt.Z=r.Z),l.Next=u,l.Prev=u.Prev,l.Prev.Next=l,u.Prev=l,m&&(o.Pts=l),l}},n.Clipper.prototype.GetLastOutPt=function(t){var r=this.m_PolyOuts[t.OutIdx];return t.Side===n.EdgeSide.esLeft?r.Pts:r.Pts.Prev},n.Clipper.prototype.SwapPoints=function(t,r){var o=new n.IntPoint1(t.Value);t.Value.X=r.Value.X,t.Value.Y=r.Value.Y,n.use_xyz&&(t.Value.Z=r.Value.Z),r.Value.X=o.X,r.Value.Y=o.Y,n.use_xyz&&(r.Value.Z=o.Z)},n.Clipper.prototype.HorzSegmentsOverlap=function(t,r,o,l){var u;return t>r&&(u=t,t=r,r=u),o>l&&(u=o,o=l,l=u),t<l&&o<r},n.Clipper.prototype.SetHoleState=function(t,r){for(var o=t.PrevInAEL,l=null;o!==null;)o.OutIdx>=0&&o.WindDelta!==0&&(l===null?l=o:l.OutIdx===o.OutIdx&&(l=null)),o=o.PrevInAEL;l===null?(r.FirstLeft=null,r.IsHole=!1):(r.FirstLeft=this.m_PolyOuts[l.OutIdx],r.IsHole=!r.FirstLeft.IsHole)},n.Clipper.prototype.GetDx=function(t,r){return t.Y===r.Y?n.ClipperBase.horizontal:(r.X-t.X)/(r.Y-t.Y)},n.Clipper.prototype.FirstIsBottomPt=function(t,r){for(var o=t.Prev;n.IntPoint.op_Equality(o.Pt,t.Pt)&&o!==t;)o=o.Prev;var l=Math.abs(this.GetDx(t.Pt,o.Pt));for(o=t.Next;n.IntPoint.op_Equality(o.Pt,t.Pt)&&o!==t;)o=o.Next;var u=Math.abs(this.GetDx(t.Pt,o.Pt));for(o=r.Prev;n.IntPoint.op_Equality(o.Pt,r.Pt)&&o!==r;)o=o.Prev;var m=Math.abs(this.GetDx(r.Pt,o.Pt));for(o=r.Next;n.IntPoint.op_Equality(o.Pt,r.Pt)&&o!==r;)o=o.Next;var g=Math.abs(this.GetDx(r.Pt,o.Pt));return Math.max(l,u)===Math.max(m,g)&&Math.min(l,u)===Math.min(m,g)?this.Area(t)>0:l>=m&&l>=g||u>=m&&u>=g},n.Clipper.prototype.GetBottomPt=function(t){for(var r=null,o=t.Next;o!==t;)o.Pt.Y>t.Pt.Y?(t=o,r=null):o.Pt.Y===t.Pt.Y&&o.Pt.X<=t.Pt.X&&(o.Pt.X<t.Pt.X?(r=null,t=o):o.Next!==t&&o.Prev!==t&&(r=o)),o=o.Next;if(r!==null)for(;r!==o;)for(this.FirstIsBottomPt(o,r)||(t=r),r=r.Next;n.IntPoint.op_Inequality(r.Pt,t.Pt);)r=r.Next;return t},n.Clipper.prototype.GetLowermostRec=function(t,r){t.BottomPt===null&&(t.BottomPt=this.GetBottomPt(t.Pts)),r.BottomPt===null&&(r.BottomPt=this.GetBottomPt(r.Pts));var o=t.BottomPt,l=r.BottomPt;return o.Pt.Y>l.Pt.Y?t:o.Pt.Y<l.Pt.Y?r:o.Pt.X<l.Pt.X?t:o.Pt.X>l.Pt.X||o.Next===o?r:l.Next===l||this.FirstIsBottomPt(o,l)?t:r},n.Clipper.prototype.OutRec1RightOfOutRec2=function(t,r){do if(t=t.FirstLeft,t===r)return!0;while(t!==null);return!1},n.Clipper.prototype.GetOutRec=function(t){for(var r=this.m_PolyOuts[t];r!==this.m_PolyOuts[r.Idx];)r=this.m_PolyOuts[r.Idx];return r},n.Clipper.prototype.AppendPolygon=function(t,r){var o=this.m_PolyOuts[t.OutIdx],l=this.m_PolyOuts[r.OutIdx],u;this.OutRec1RightOfOutRec2(o,l)?u=l:this.OutRec1RightOfOutRec2(l,o)?u=o:u=this.GetLowermostRec(o,l);var m=o.Pts,g=m.Prev,M=l.Pts,S=M.Prev;t.Side===n.EdgeSide.esLeft?r.Side===n.EdgeSide.esLeft?(this.ReversePolyPtLinks(M),M.Next=m,m.Prev=M,g.Next=S,S.Prev=g,o.Pts=S):(S.Next=m,m.Prev=S,M.Prev=g,g.Next=M,o.Pts=M):r.Side===n.EdgeSide.esRight?(this.ReversePolyPtLinks(M),g.Next=S,S.Prev=g,M.Next=m,m.Prev=M):(g.Next=M,M.Prev=g,m.Prev=S,S.Next=m),o.BottomPt=null,u===l&&(l.FirstLeft!==o&&(o.FirstLeft=l.FirstLeft),o.IsHole=l.IsHole),l.Pts=null,l.BottomPt=null,l.FirstLeft=o;var E=t.OutIdx,C=r.OutIdx;t.OutIdx=-1,r.OutIdx=-1;for(var P=this.m_ActiveEdges;P!==null;){if(P.OutIdx===C){P.OutIdx=E,P.Side=t.Side;break}P=P.NextInAEL}l.Idx=o.Idx},n.Clipper.prototype.ReversePolyPtLinks=function(t){if(t!==null){var r,o;r=t;do o=r.Next,r.Next=r.Prev,r.Prev=o,r=o;while(r!==t)}},n.Clipper.SwapSides=function(t,r){var o=t.Side;t.Side=r.Side,r.Side=o},n.Clipper.SwapPolyIndexes=function(t,r){var o=t.OutIdx;t.OutIdx=r.OutIdx,r.OutIdx=o},n.Clipper.prototype.IntersectEdges=function(t,r,o){var l=t.OutIdx>=0,u=r.OutIdx>=0;if(n.use_xyz&&this.SetZ(o,t,r),n.use_lines&&(t.WindDelta===0||r.WindDelta===0)){if(t.WindDelta===0&&r.WindDelta===0)return;t.PolyTyp===r.PolyTyp&&t.WindDelta!==r.WindDelta&&this.m_ClipType===n.ClipType.ctUnion?t.WindDelta===0?u&&(this.AddOutPt(t,o),l&&(t.OutIdx=-1)):l&&(this.AddOutPt(r,o),u&&(r.OutIdx=-1)):t.PolyTyp!==r.PolyTyp&&(t.WindDelta===0&&Math.abs(r.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||r.WindCnt2===0)?(this.AddOutPt(t,o),l&&(t.OutIdx=-1)):r.WindDelta===0&&Math.abs(t.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||t.WindCnt2===0)&&(this.AddOutPt(r,o),u&&(r.OutIdx=-1)));return}if(t.PolyTyp===r.PolyTyp)if(this.IsEvenOddFillType(t)){var m=t.WindCnt;t.WindCnt=r.WindCnt,r.WindCnt=m}else t.WindCnt+r.WindDelta===0?t.WindCnt=-t.WindCnt:t.WindCnt+=r.WindDelta,r.WindCnt-t.WindDelta===0?r.WindCnt=-r.WindCnt:r.WindCnt-=t.WindDelta;else this.IsEvenOddFillType(r)?t.WindCnt2=t.WindCnt2===0?1:0:t.WindCnt2+=r.WindDelta,this.IsEvenOddFillType(t)?r.WindCnt2=r.WindCnt2===0?1:0:r.WindCnt2-=t.WindDelta;var g,M,S,E;t.PolyTyp===n.PolyType.ptSubject?(g=this.m_SubjFillType,S=this.m_ClipFillType):(g=this.m_ClipFillType,S=this.m_SubjFillType),r.PolyTyp===n.PolyType.ptSubject?(M=this.m_SubjFillType,E=this.m_ClipFillType):(M=this.m_ClipFillType,E=this.m_SubjFillType);var C,P;switch(g){case n.PolyFillType.pftPositive:C=t.WindCnt;break;case n.PolyFillType.pftNegative:C=-t.WindCnt;break;default:C=Math.abs(t.WindCnt);break}switch(M){case n.PolyFillType.pftPositive:P=r.WindCnt;break;case n.PolyFillType.pftNegative:P=-r.WindCnt;break;default:P=Math.abs(r.WindCnt);break}if(l&&u)C!==0&&C!==1||P!==0&&P!==1||t.PolyTyp!==r.PolyTyp&&this.m_ClipType!==n.ClipType.ctXor?this.AddLocalMaxPoly(t,r,o):(this.AddOutPt(t,o),this.AddOutPt(r,o),n.Clipper.SwapSides(t,r),n.Clipper.SwapPolyIndexes(t,r));else if(l)(P===0||P===1)&&(this.AddOutPt(t,o),n.Clipper.SwapSides(t,r),n.Clipper.SwapPolyIndexes(t,r));else if(u)(C===0||C===1)&&(this.AddOutPt(r,o),n.Clipper.SwapSides(t,r),n.Clipper.SwapPolyIndexes(t,r));else if((C===0||C===1)&&(P===0||P===1)){var N,X;switch(S){case n.PolyFillType.pftPositive:N=t.WindCnt2;break;case n.PolyFillType.pftNegative:N=-t.WindCnt2;break;default:N=Math.abs(t.WindCnt2);break}switch(E){case n.PolyFillType.pftPositive:X=r.WindCnt2;break;case n.PolyFillType.pftNegative:X=-r.WindCnt2;break;default:X=Math.abs(r.WindCnt2);break}if(t.PolyTyp!==r.PolyTyp)this.AddLocalMinPoly(t,r,o);else if(C===1&&P===1)switch(this.m_ClipType){case n.ClipType.ctIntersection:N>0&&X>0&&this.AddLocalMinPoly(t,r,o);break;case n.ClipType.ctUnion:N<=0&&X<=0&&this.AddLocalMinPoly(t,r,o);break;case n.ClipType.ctDifference:(t.PolyTyp===n.PolyType.ptClip&&N>0&&X>0||t.PolyTyp===n.PolyType.ptSubject&&N<=0&&X<=0)&&this.AddLocalMinPoly(t,r,o);break;case n.ClipType.ctXor:this.AddLocalMinPoly(t,r,o);break}else n.Clipper.SwapSides(t,r)}},n.Clipper.prototype.DeleteFromSEL=function(t){var r=t.PrevInSEL,o=t.NextInSEL;r===null&&o===null&&t!==this.m_SortedEdges||(r!==null?r.NextInSEL=o:this.m_SortedEdges=o,o!==null&&(o.PrevInSEL=r),t.NextInSEL=null,t.PrevInSEL=null)},n.Clipper.prototype.ProcessHorizontals=function(){for(var t={};this.PopEdgeFromSEL(t);)this.ProcessHorizontal(t.v)},n.Clipper.prototype.GetHorzDirection=function(t,r){t.Bot.X<t.Top.X?(r.Left=t.Bot.X,r.Right=t.Top.X,r.Dir=n.Direction.dLeftToRight):(r.Left=t.Top.X,r.Right=t.Bot.X,r.Dir=n.Direction.dRightToLeft)},n.Clipper.prototype.ProcessHorizontal=function(t){var r={Dir:null,Left:null,Right:null};this.GetHorzDirection(t,r);for(var o=r.Dir,l=r.Left,u=r.Right,m=t.WindDelta===0,g=t,M=null;g.NextInLML!==null&&n.ClipperBase.IsHorizontal(g.NextInLML);)g=g.NextInLML;g.NextInLML===null&&(M=this.GetMaximaPair(g));var S=this.m_Maxima;if(S!==null)if(o===n.Direction.dLeftToRight){for(;S!==null&&S.X<=t.Bot.X;)S=S.Next;S!==null&&S.X>=g.Top.X&&(S=null)}else{for(;S.Next!==null&&S.Next.X<t.Bot.X;)S=S.Next;S.X<=g.Top.X&&(S=null)}for(var E=null;;){for(var C=t===g,P=this.GetNextInAEL(t,o);P!==null;){if(S!==null)if(o===n.Direction.dLeftToRight)for(;S!==null&&S.X<P.Curr.X;)t.OutIdx>=0&&!m&&this.AddOutPt(t,new n.IntPoint2(S.X,t.Bot.Y)),S=S.Next;else for(;S!==null&&S.X>P.Curr.X;)t.OutIdx>=0&&!m&&this.AddOutPt(t,new n.IntPoint2(S.X,t.Bot.Y)),S=S.Prev;if(o===n.Direction.dLeftToRight&&P.Curr.X>u||o===n.Direction.dRightToLeft&&P.Curr.X<l||P.Curr.X===t.Top.X&&t.NextInLML!==null&&P.Dx<t.NextInLML.Dx)break;if(t.OutIdx>=0&&!m){n.use_xyz&&(o===n.Direction.dLeftToRight?this.SetZ(P.Curr,t,P):this.SetZ(P.Curr,P,t)),E=this.AddOutPt(t,P.Curr);for(var N=this.m_SortedEdges;N!==null;){if(N.OutIdx>=0&&this.HorzSegmentsOverlap(t.Bot.X,t.Top.X,N.Bot.X,N.Top.X)){var X=this.GetLastOutPt(N);this.AddJoin(X,E,N.Top)}N=N.NextInSEL}this.AddGhostJoin(E,t.Bot)}if(P===M&&C){t.OutIdx>=0&&this.AddLocalMaxPoly(t,M,t.Top),this.DeleteFromAEL(t),this.DeleteFromAEL(M);return}if(o===n.Direction.dLeftToRight){var J=new n.IntPoint2(P.Curr.X,t.Curr.Y);this.IntersectEdges(t,P,J)}else{var J=new n.IntPoint2(P.Curr.X,t.Curr.Y);this.IntersectEdges(P,t,J)}var j=this.GetNextInAEL(P,o);this.SwapPositionsInAEL(t,P),P=j}if(t.NextInLML===null||!n.ClipperBase.IsHorizontal(t.NextInLML))break;t=this.UpdateEdgeIntoAEL(t),t.OutIdx>=0&&this.AddOutPt(t,t.Bot),r={Dir:o,Left:l,Right:u},this.GetHorzDirection(t,r),o=r.Dir,l=r.Left,u=r.Right}if(t.OutIdx>=0&&E===null){E=this.GetLastOutPt(t);for(var N=this.m_SortedEdges;N!==null;){if(N.OutIdx>=0&&this.HorzSegmentsOverlap(t.Bot.X,t.Top.X,N.Bot.X,N.Top.X)){var X=this.GetLastOutPt(N);this.AddJoin(X,E,N.Top)}N=N.NextInSEL}this.AddGhostJoin(E,t.Top)}if(t.NextInLML!==null)if(t.OutIdx>=0){if(E=this.AddOutPt(t,t.Top),t=this.UpdateEdgeIntoAEL(t),t.WindDelta===0)return;var re=t.PrevInAEL,j=t.NextInAEL;if(re!==null&&re.Curr.X===t.Bot.X&&re.Curr.Y===t.Bot.Y&&re.WindDelta===0&&re.OutIdx>=0&&re.Curr.Y>re.Top.Y&&n.ClipperBase.SlopesEqual3(t,re,this.m_UseFullRange)){var X=this.AddOutPt(re,t.Bot);this.AddJoin(E,X,t.Top)}else if(j!==null&&j.Curr.X===t.Bot.X&&j.Curr.Y===t.Bot.Y&&j.WindDelta!==0&&j.OutIdx>=0&&j.Curr.Y>j.Top.Y&&n.ClipperBase.SlopesEqual3(t,j,this.m_UseFullRange)){var X=this.AddOutPt(j,t.Bot);this.AddJoin(E,X,t.Top)}}else t=this.UpdateEdgeIntoAEL(t);else t.OutIdx>=0&&this.AddOutPt(t,t.Top),this.DeleteFromAEL(t)},n.Clipper.prototype.GetNextInAEL=function(t,r){return r===n.Direction.dLeftToRight?t.NextInAEL:t.PrevInAEL},n.Clipper.prototype.IsMinima=function(t){return t!==null&&t.Prev.NextInLML!==t&&t.Next.NextInLML!==t},n.Clipper.prototype.IsMaxima=function(t,r){return t!==null&&t.Top.Y===r&&t.NextInLML===null},n.Clipper.prototype.IsIntermediate=function(t,r){return t.Top.Y===r&&t.NextInLML!==null},n.Clipper.prototype.GetMaximaPair=function(t){return n.IntPoint.op_Equality(t.Next.Top,t.Top)&&t.Next.NextInLML===null?t.Next:n.IntPoint.op_Equality(t.Prev.Top,t.Top)&&t.Prev.NextInLML===null?t.Prev:null},n.Clipper.prototype.GetMaximaPairEx=function(t){var r=this.GetMaximaPair(t);return r===null||r.OutIdx===n.ClipperBase.Skip||r.NextInAEL===r.PrevInAEL&&!n.ClipperBase.IsHorizontal(r)?null:r},n.Clipper.prototype.ProcessIntersections=function(t){if(this.m_ActiveEdges===null)return!0;try{if(this.BuildIntersectList(t),this.m_IntersectList.length===0)return!0;if(this.m_IntersectList.length===1||this.FixupIntersectionOrder())this.ProcessIntersectList();else return!1}catch{this.m_SortedEdges=null,this.m_IntersectList.length=0,n.Error("ProcessIntersections error")}return this.m_SortedEdges=null,!0},n.Clipper.prototype.BuildIntersectList=function(t){if(this.m_ActiveEdges!==null){var r=this.m_ActiveEdges;for(this.m_SortedEdges=r;r!==null;)r.PrevInSEL=r.PrevInAEL,r.NextInSEL=r.NextInAEL,r.Curr.X=n.Clipper.TopX(r,t),r=r.NextInAEL;for(var o=!0;o&&this.m_SortedEdges!==null;){for(o=!1,r=this.m_SortedEdges;r.NextInSEL!==null;){var l=r.NextInSEL,u=new n.IntPoint0;if(r.Curr.X>l.Curr.X){this.IntersectPoint(r,l,u),u.Y<t&&(u=new n.IntPoint2(n.Clipper.TopX(r,t),t));var m=new n.IntersectNode;m.Edge1=r,m.Edge2=l,m.Pt.X=u.X,m.Pt.Y=u.Y,n.use_xyz&&(m.Pt.Z=u.Z),this.m_IntersectList.push(m),this.SwapPositionsInSEL(r,l),o=!0}else r=l}if(r.PrevInSEL!==null)r.PrevInSEL.NextInSEL=null;else break}this.m_SortedEdges=null}},n.Clipper.prototype.EdgesAdjacent=function(t){return t.Edge1.NextInSEL===t.Edge2||t.Edge1.PrevInSEL===t.Edge2},n.Clipper.IntersectNodeSort=function(t,r){return r.Pt.Y-t.Pt.Y},n.Clipper.prototype.FixupIntersectionOrder=function(){this.m_IntersectList.sort(this.m_IntersectNodeComparer),this.CopyAELToSEL();for(var t=this.m_IntersectList.length,r=0;r<t;r++){if(!this.EdgesAdjacent(this.m_IntersectList[r])){for(var o=r+1;o<t&&!this.EdgesAdjacent(this.m_IntersectList[o]);)o++;if(o===t)return!1;var l=this.m_IntersectList[r];this.m_IntersectList[r]=this.m_IntersectList[o],this.m_IntersectList[o]=l}this.SwapPositionsInSEL(this.m_IntersectList[r].Edge1,this.m_IntersectList[r].Edge2)}return!0},n.Clipper.prototype.ProcessIntersectList=function(){for(var t=0,r=this.m_IntersectList.length;t<r;t++){var o=this.m_IntersectList[t];this.IntersectEdges(o.Edge1,o.Edge2,o.Pt),this.SwapPositionsInAEL(o.Edge1,o.Edge2)}this.m_IntersectList.length=0};var al=function(t){return t<0?Math.ceil(t-.5):Math.round(t)},ll=function(t){return t<0?Math.ceil(t-.5):Math.floor(t+.5)},cl=function(t){return t<0?-Math.round(Math.abs(t)):Math.round(t)},ul=function(t){return t<0?(t-=.5,t<-2147483648?Math.ceil(t):t|0):(t+=.5,t>2147483647?Math.floor(t):t|0)};a.msie?n.Clipper.Round=al:a.chromium?n.Clipper.Round=cl:a.safari?n.Clipper.Round=ul:n.Clipper.Round=ll,n.Clipper.TopX=function(t,r){return r===t.Top.Y?t.Top.X:t.Bot.X+n.Clipper.Round(t.Dx*(r-t.Bot.Y))},n.Clipper.prototype.IntersectPoint=function(t,r,o){o.X=0,o.Y=0;var l,u;if(t.Dx===r.Dx){o.Y=t.Curr.Y,o.X=n.Clipper.TopX(t,o.Y);return}if(t.Delta.X===0)o.X=t.Bot.X,n.ClipperBase.IsHorizontal(r)?o.Y=r.Bot.Y:(u=r.Bot.Y-r.Bot.X/r.Dx,o.Y=n.Clipper.Round(o.X/r.Dx+u));else if(r.Delta.X===0)o.X=r.Bot.X,n.ClipperBase.IsHorizontal(t)?o.Y=t.Bot.Y:(l=t.Bot.Y-t.Bot.X/t.Dx,o.Y=n.Clipper.Round(o.X/t.Dx+l));else{l=t.Bot.X-t.Bot.Y*t.Dx,u=r.Bot.X-r.Bot.Y*r.Dx;var m=(u-l)/(t.Dx-r.Dx);o.Y=n.Clipper.Round(m),Math.abs(t.Dx)<Math.abs(r.Dx)?o.X=n.Clipper.Round(t.Dx*m+l):o.X=n.Clipper.Round(r.Dx*m+u)}if(o.Y<t.Top.Y||o.Y<r.Top.Y){if(t.Top.Y>r.Top.Y)return o.Y=t.Top.Y,o.X=n.Clipper.TopX(r,t.Top.Y),o.X<t.Top.X;o.Y=r.Top.Y,Math.abs(t.Dx)<Math.abs(r.Dx)?o.X=n.Clipper.TopX(t,o.Y):o.X=n.Clipper.TopX(r,o.Y)}o.Y>t.Curr.Y&&(o.Y=t.Curr.Y,Math.abs(t.Dx)>Math.abs(r.Dx)?o.X=n.Clipper.TopX(r,o.Y):o.X=n.Clipper.TopX(t,o.Y))},n.Clipper.prototype.ProcessEdgesAtTopOfScanbeam=function(t){for(var r=this.m_ActiveEdges;r!==null;){var o=this.IsMaxima(r,t);if(o){var l=this.GetMaximaPairEx(r);o=l===null||!n.ClipperBase.IsHorizontal(l)}if(o){this.StrictlySimple&&this.InsertMaxima(r.Top.X);var u=r.PrevInAEL;this.DoMaxima(r),u===null?r=this.m_ActiveEdges:r=u.NextInAEL}else{if(this.IsIntermediate(r,t)&&n.ClipperBase.IsHorizontal(r.NextInLML)?(r=this.UpdateEdgeIntoAEL(r),r.OutIdx>=0&&this.AddOutPt(r,r.Bot),this.AddEdgeToSEL(r)):(r.Curr.X=n.Clipper.TopX(r,t),r.Curr.Y=t),n.use_xyz&&(r.Top.Y===t?r.Curr.Z=r.Top.Z:r.Bot.Y===t?r.Curr.Z=r.Bot.Z:r.Curr.Z=0),this.StrictlySimple){var u=r.PrevInAEL;if(r.OutIdx>=0&&r.WindDelta!==0&&u!==null&&u.OutIdx>=0&&u.Curr.X===r.Curr.X&&u.WindDelta!==0){var m=new n.IntPoint1(r.Curr);n.use_xyz&&this.SetZ(m,u,r);var g=this.AddOutPt(u,m),M=this.AddOutPt(r,m);this.AddJoin(g,M,m)}}r=r.NextInAEL}}for(this.ProcessHorizontals(),this.m_Maxima=null,r=this.m_ActiveEdges;r!==null;){if(this.IsIntermediate(r,t)){var g=null;r.OutIdx>=0&&(g=this.AddOutPt(r,r.Top)),r=this.UpdateEdgeIntoAEL(r);var u=r.PrevInAEL,S=r.NextInAEL;if(u!==null&&u.Curr.X===r.Bot.X&&u.Curr.Y===r.Bot.Y&&g!==null&&u.OutIdx>=0&&u.Curr.Y===u.Top.Y&&n.ClipperBase.SlopesEqual5(r.Curr,r.Top,u.Curr,u.Top,this.m_UseFullRange)&&r.WindDelta!==0&&u.WindDelta!==0){var M=this.AddOutPt(ePrev2,r.Bot);this.AddJoin(g,M,r.Top)}else if(S!==null&&S.Curr.X===r.Bot.X&&S.Curr.Y===r.Bot.Y&&g!==null&&S.OutIdx>=0&&S.Curr.Y===S.Top.Y&&n.ClipperBase.SlopesEqual5(r.Curr,r.Top,S.Curr,S.Top,this.m_UseFullRange)&&r.WindDelta!==0&&S.WindDelta!==0){var M=this.AddOutPt(S,r.Bot);this.AddJoin(g,M,r.Top)}}r=r.NextInAEL}},n.Clipper.prototype.DoMaxima=function(t){var r=this.GetMaximaPairEx(t);if(r===null){t.OutIdx>=0&&this.AddOutPt(t,t.Top),this.DeleteFromAEL(t);return}for(var o=t.NextInAEL;o!==null&&o!==r;)this.IntersectEdges(t,o,t.Top),this.SwapPositionsInAEL(t,o),o=t.NextInAEL;t.OutIdx===-1&&r.OutIdx===-1?(this.DeleteFromAEL(t),this.DeleteFromAEL(r)):t.OutIdx>=0&&r.OutIdx>=0?(t.OutIdx>=0&&this.AddLocalMaxPoly(t,r,t.Top),this.DeleteFromAEL(t),this.DeleteFromAEL(r)):n.use_lines&&t.WindDelta===0?(t.OutIdx>=0&&(this.AddOutPt(t,t.Top),t.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(t),r.OutIdx>=0&&(this.AddOutPt(r,t.Top),r.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(r)):n.Error("DoMaxima error")},n.Clipper.ReversePaths=function(t){for(var r=0,o=t.length;r<o;r++)t[r].reverse()},n.Clipper.Orientation=function(t){return n.Clipper.Area(t)>=0},n.Clipper.prototype.PointCount=function(t){if(t===null)return 0;var r=0,o=t;do r++,o=o.Next;while(o!==t);return r},n.Clipper.prototype.BuildResult=function(t){n.Clear(t);for(var r=0,o=this.m_PolyOuts.length;r<o;r++){var l=this.m_PolyOuts[r];if(l.Pts!==null){var u=l.Pts.Prev,m=this.PointCount(u);if(!(m<2)){for(var g=new Array(m),M=0;M<m;M++)g[M]=u.Pt,u=u.Prev;t.push(g)}}}},n.Clipper.prototype.BuildResult2=function(t){t.Clear();for(var r=0,o=this.m_PolyOuts.length;r<o;r++){var l=this.m_PolyOuts[r],u=this.PointCount(l.Pts);if(!(l.IsOpen&&u<2||!l.IsOpen&&u<3)){this.FixHoleLinkage(l);var m=new n.PolyNode;t.m_AllPolys.push(m),l.PolyNode=m,m.m_polygon.length=u;for(var g=l.Pts.Prev,M=0;M<u;M++)m.m_polygon[M]=g.Pt,g=g.Prev}}for(var r=0,o=this.m_PolyOuts.length;r<o;r++){var l=this.m_PolyOuts[r];l.PolyNode!==null&&(l.IsOpen?(l.PolyNode.IsOpen=!0,t.AddChild(l.PolyNode)):l.FirstLeft!==null&&l.FirstLeft.PolyNode!==null?l.FirstLeft.PolyNode.AddChild(l.PolyNode):t.AddChild(l.PolyNode))}},n.Clipper.prototype.FixupOutPolyline=function(t){for(var r=t.Pts,o=r.Prev;r!==o;)if(r=r.Next,n.IntPoint.op_Equality(r.Pt,r.Prev.Pt)){r===o&&(o=r.Prev);var l=r.Prev;l.Next=r.Next,r.Next.Prev=l,r=l}r===r.Prev&&(t.Pts=null)},n.Clipper.prototype.FixupOutPolygon=function(t){var r=null;t.BottomPt=null;for(var o=t.Pts,l=this.PreserveCollinear||this.StrictlySimple;;){if(o.Prev===o||o.Prev===o.Next){t.Pts=null;return}if(n.IntPoint.op_Equality(o.Pt,o.Next.Pt)||n.IntPoint.op_Equality(o.Pt,o.Prev.Pt)||n.ClipperBase.SlopesEqual4(o.Prev.Pt,o.Pt,o.Next.Pt,this.m_UseFullRange)&&(!l||!this.Pt2IsBetweenPt1AndPt3(o.Prev.Pt,o.Pt,o.Next.Pt)))r=null,o.Prev.Next=o.Next,o.Next.Prev=o.Prev,o=o.Prev;else{if(o===r)break;r===null&&(r=o),o=o.Next}}t.Pts=o},n.Clipper.prototype.DupOutPt=function(t,r){var o=new n.OutPt;return o.Pt.X=t.Pt.X,o.Pt.Y=t.Pt.Y,n.use_xyz&&(o.Pt.Z=t.Pt.Z),o.Idx=t.Idx,r?(o.Next=t.Next,o.Prev=t,t.Next.Prev=o,t.Next=o):(o.Prev=t.Prev,o.Next=t,t.Prev.Next=o,t.Prev=o),o},n.Clipper.prototype.GetOverlap=function(t,r,o,l,u){return t<r?o<l?(u.Left=Math.max(t,o),u.Right=Math.min(r,l)):(u.Left=Math.max(t,l),u.Right=Math.min(r,o)):o<l?(u.Left=Math.max(r,o),u.Right=Math.min(t,l)):(u.Left=Math.max(r,l),u.Right=Math.min(t,o)),u.Left<u.Right},n.Clipper.prototype.JoinHorz=function(t,r,o,l,u,m){var g=t.Pt.X>r.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight,M=o.Pt.X>l.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight;if(g===M)return!1;if(g===n.Direction.dLeftToRight){for(;t.Next.Pt.X<=u.X&&t.Next.Pt.X>=t.Pt.X&&t.Next.Pt.Y===u.Y;)t=t.Next;m&&t.Pt.X!==u.X&&(t=t.Next),r=this.DupOutPt(t,!m),n.IntPoint.op_Inequality(r.Pt,u)&&(t=r,t.Pt.X=u.X,t.Pt.Y=u.Y,n.use_xyz&&(t.Pt.Z=u.Z),r=this.DupOutPt(t,!m))}else{for(;t.Next.Pt.X>=u.X&&t.Next.Pt.X<=t.Pt.X&&t.Next.Pt.Y===u.Y;)t=t.Next;!m&&t.Pt.X!==u.X&&(t=t.Next),r=this.DupOutPt(t,m),n.IntPoint.op_Inequality(r.Pt,u)&&(t=r,t.Pt.X=u.X,t.Pt.Y=u.Y,n.use_xyz&&(t.Pt.Z=u.Z),r=this.DupOutPt(t,m))}if(M===n.Direction.dLeftToRight){for(;o.Next.Pt.X<=u.X&&o.Next.Pt.X>=o.Pt.X&&o.Next.Pt.Y===u.Y;)o=o.Next;m&&o.Pt.X!==u.X&&(o=o.Next),l=this.DupOutPt(o,!m),n.IntPoint.op_Inequality(l.Pt,u)&&(o=l,o.Pt.X=u.X,o.Pt.Y=u.Y,n.use_xyz&&(o.Pt.Z=u.Z),l=this.DupOutPt(o,!m))}else{for(;o.Next.Pt.X>=u.X&&o.Next.Pt.X<=o.Pt.X&&o.Next.Pt.Y===u.Y;)o=o.Next;!m&&o.Pt.X!==u.X&&(o=o.Next),l=this.DupOutPt(o,m),n.IntPoint.op_Inequality(l.Pt,u)&&(o=l,o.Pt.X=u.X,o.Pt.Y=u.Y,n.use_xyz&&(o.Pt.Z=u.Z),l=this.DupOutPt(o,m))}return g===n.Direction.dLeftToRight===m?(t.Prev=o,o.Next=t,r.Next=l,l.Prev=r):(t.Next=o,o.Prev=t,r.Prev=l,l.Next=r),!0},n.Clipper.prototype.JoinPoints=function(t,r,o){var l=t.OutPt1,u=new n.OutPt,m=t.OutPt2,g=new n.OutPt,M=t.OutPt1.Pt.Y===t.OffPt.Y;if(M&&n.IntPoint.op_Equality(t.OffPt,t.OutPt1.Pt)&&n.IntPoint.op_Equality(t.OffPt,t.OutPt2.Pt)){if(r!==o)return!1;for(u=t.OutPt1.Next;u!==l&&n.IntPoint.op_Equality(u.Pt,t.OffPt);)u=u.Next;var S=u.Pt.Y>t.OffPt.Y;for(g=t.OutPt2.Next;g!==m&&n.IntPoint.op_Equality(g.Pt,t.OffPt);)g=g.Next;var E=g.Pt.Y>t.OffPt.Y;return S===E?!1:S?(u=this.DupOutPt(l,!1),g=this.DupOutPt(m,!0),l.Prev=m,m.Next=l,u.Next=g,g.Prev=u,t.OutPt1=l,t.OutPt2=u,!0):(u=this.DupOutPt(l,!0),g=this.DupOutPt(m,!1),l.Next=m,m.Prev=l,u.Prev=g,g.Next=u,t.OutPt1=l,t.OutPt2=u,!0)}else if(M){for(u=l;l.Prev.Pt.Y===l.Pt.Y&&l.Prev!==u&&l.Prev!==m;)l=l.Prev;for(;u.Next.Pt.Y===u.Pt.Y&&u.Next!==l&&u.Next!==m;)u=u.Next;if(u.Next===l||u.Next===m)return!1;for(g=m;m.Prev.Pt.Y===m.Pt.Y&&m.Prev!==g&&m.Prev!==u;)m=m.Prev;for(;g.Next.Pt.Y===g.Pt.Y&&g.Next!==m&&g.Next!==l;)g=g.Next;if(g.Next===m||g.Next===l)return!1;var C={Left:null,Right:null};if(!this.GetOverlap(l.Pt.X,u.Pt.X,m.Pt.X,g.Pt.X,C))return!1;var P=C.Left,N=C.Right,X=new n.IntPoint0,J;return l.Pt.X>=P&&l.Pt.X<=N?(X.X=l.Pt.X,X.Y=l.Pt.Y,n.use_xyz&&(X.Z=l.Pt.Z),J=l.Pt.X>u.Pt.X):m.Pt.X>=P&&m.Pt.X<=N?(X.X=m.Pt.X,X.Y=m.Pt.Y,n.use_xyz&&(X.Z=m.Pt.Z),J=m.Pt.X>g.Pt.X):u.Pt.X>=P&&u.Pt.X<=N?(X.X=u.Pt.X,X.Y=u.Pt.Y,n.use_xyz&&(X.Z=u.Pt.Z),J=u.Pt.X>l.Pt.X):(X.X=g.Pt.X,X.Y=g.Pt.Y,n.use_xyz&&(X.Z=g.Pt.Z),J=g.Pt.X>m.Pt.X),t.OutPt1=l,t.OutPt2=m,this.JoinHorz(l,u,m,g,X,J)}else{for(u=l.Next;n.IntPoint.op_Equality(u.Pt,l.Pt)&&u!==l;)u=u.Next;var j=u.Pt.Y>l.Pt.Y||!n.ClipperBase.SlopesEqual4(l.Pt,u.Pt,t.OffPt,this.m_UseFullRange);if(j){for(u=l.Prev;n.IntPoint.op_Equality(u.Pt,l.Pt)&&u!==l;)u=u.Prev;if(u.Pt.Y>l.Pt.Y||!n.ClipperBase.SlopesEqual4(l.Pt,u.Pt,t.OffPt,this.m_UseFullRange))return!1}for(g=m.Next;n.IntPoint.op_Equality(g.Pt,m.Pt)&&g!==m;)g=g.Next;var re=g.Pt.Y>m.Pt.Y||!n.ClipperBase.SlopesEqual4(m.Pt,g.Pt,t.OffPt,this.m_UseFullRange);if(re){for(g=m.Prev;n.IntPoint.op_Equality(g.Pt,m.Pt)&&g!==m;)g=g.Prev;if(g.Pt.Y>m.Pt.Y||!n.ClipperBase.SlopesEqual4(m.Pt,g.Pt,t.OffPt,this.m_UseFullRange))return!1}return u===l||g===m||u===g||r===o&&j===re?!1:j?(u=this.DupOutPt(l,!1),g=this.DupOutPt(m,!0),l.Prev=m,m.Next=l,u.Next=g,g.Prev=u,t.OutPt1=l,t.OutPt2=u,!0):(u=this.DupOutPt(l,!0),g=this.DupOutPt(m,!1),l.Next=m,m.Prev=l,u.Prev=g,g.Next=u,t.OutPt1=l,t.OutPt2=u,!0)}},n.Clipper.GetBounds=function(t){for(var r=0,o=t.length;r<o&&t[r].length===0;)r++;if(r===o)return new n.IntRect(0,0,0,0);var l=new n.IntRect;for(l.left=t[r][0].X,l.right=l.left,l.top=t[r][0].Y,l.bottom=l.top;r<o;r++)for(var u=0,m=t[r].length;u<m;u++)t[r][u].X<l.left?l.left=t[r][u].X:t[r][u].X>l.right&&(l.right=t[r][u].X),t[r][u].Y<l.top?l.top=t[r][u].Y:t[r][u].Y>l.bottom&&(l.bottom=t[r][u].Y);return l},n.Clipper.prototype.GetBounds2=function(t){var r=t,o=new n.IntRect;for(o.left=t.Pt.X,o.right=t.Pt.X,o.top=t.Pt.Y,o.bottom=t.Pt.Y,t=t.Next;t!==r;)t.Pt.X<o.left&&(o.left=t.Pt.X),t.Pt.X>o.right&&(o.right=t.Pt.X),t.Pt.Y<o.top&&(o.top=t.Pt.Y),t.Pt.Y>o.bottom&&(o.bottom=t.Pt.Y),t=t.Next;return o},n.Clipper.PointInPolygon=function(t,r){var o=0,l=r.length;if(l<3)return 0;for(var u=r[0],m=1;m<=l;++m){var g=m===l?r[0]:r[m];if(g.Y===t.Y&&(g.X===t.X||u.Y===t.Y&&g.X>t.X==u.X<t.X))return-1;if(u.Y<t.Y!=g.Y<t.Y){if(u.X>=t.X)if(g.X>t.X)o=1-o;else{var M=(u.X-t.X)*(g.Y-t.Y)-(g.X-t.X)*(u.Y-t.Y);if(M===0)return-1;M>0==g.Y>u.Y&&(o=1-o)}else if(g.X>t.X){var M=(u.X-t.X)*(g.Y-t.Y)-(g.X-t.X)*(u.Y-t.Y);if(M===0)return-1;M>0==g.Y>u.Y&&(o=1-o)}}u=g}return o},n.Clipper.prototype.PointInPolygon=function(t,r){var o=0,l=r,u=t.X,m=t.Y,g=r.Pt.X,M=r.Pt.Y;do{r=r.Next;var S=r.Pt.X,E=r.Pt.Y;if(E===m&&(S===u||M===m&&S>u==g<u))return-1;if(M<m!=E<m){if(g>=u)if(S>u)o=1-o;else{var C=(g-u)*(E-m)-(S-u)*(M-m);if(C===0)return-1;C>0==E>M&&(o=1-o)}else if(S>u){var C=(g-u)*(E-m)-(S-u)*(M-m);if(C===0)return-1;C>0==E>M&&(o=1-o)}}g=S,M=E}while(l!==r);return o},n.Clipper.prototype.Poly2ContainsPoly1=function(t,r){var o=t;do{var l=this.PointInPolygon(o.Pt,r);if(l>=0)return l>0;o=o.Next}while(o!==t);return!0},n.Clipper.prototype.FixupFirstLefts1=function(t,r){for(var o,l,u=0,m=this.m_PolyOuts.length;u<m;u++)o=this.m_PolyOuts[u],l=n.Clipper.ParseFirstLeft(o.FirstLeft),o.Pts!==null&&l===t&&this.Poly2ContainsPoly1(o.Pts,r.Pts)&&(o.FirstLeft=r)},n.Clipper.prototype.FixupFirstLefts2=function(t,r){for(var o=r.FirstLeft,l,u,m=0,g=this.m_PolyOuts.length;m<g;m++)l=this.m_PolyOuts[m],!(l.Pts===null||l===r||l===t)&&(u=n.Clipper.ParseFirstLeft(l.FirstLeft),!(u!==o&&u!==t&&u!==r)&&(this.Poly2ContainsPoly1(l.Pts,t.Pts)?l.FirstLeft=t:this.Poly2ContainsPoly1(l.Pts,r.Pts)?l.FirstLeft=r:(l.FirstLeft===t||l.FirstLeft===r)&&(l.FirstLeft=o)))},n.Clipper.prototype.FixupFirstLefts3=function(t,r){for(var o,l,u=0,m=this.m_PolyOuts.length;u<m;u++)o=this.m_PolyOuts[u],l=n.Clipper.ParseFirstLeft(o.FirstLeft),o.Pts!==null&&l===t&&(o.FirstLeft=r)},n.Clipper.ParseFirstLeft=function(t){for(;t!==null&&t.Pts===null;)t=t.FirstLeft;return t},n.Clipper.prototype.JoinCommonEdges=function(){for(var t=0,r=this.m_Joins.length;t<r;t++){var o=this.m_Joins[t],l=this.GetOutRec(o.OutPt1.Idx),u=this.GetOutRec(o.OutPt2.Idx);if(!(l.Pts===null||u.Pts===null)&&!(l.IsOpen||u.IsOpen)){var m;l===u?m=l:this.OutRec1RightOfOutRec2(l,u)?m=u:this.OutRec1RightOfOutRec2(u,l)?m=l:m=this.GetLowermostRec(l,u),this.JoinPoints(o,l,u)&&(l===u?(l.Pts=o.OutPt1,l.BottomPt=null,u=this.CreateOutRec(),u.Pts=o.OutPt2,this.UpdateOutPtIdxs(u),this.Poly2ContainsPoly1(u.Pts,l.Pts)?(u.IsHole=!l.IsHole,u.FirstLeft=l,this.m_UsingPolyTree&&this.FixupFirstLefts2(u,l),(u.IsHole^this.ReverseSolution)==this.Area$1(u)>0&&this.ReversePolyPtLinks(u.Pts)):this.Poly2ContainsPoly1(l.Pts,u.Pts)?(u.IsHole=l.IsHole,l.IsHole=!u.IsHole,u.FirstLeft=l.FirstLeft,l.FirstLeft=u,this.m_UsingPolyTree&&this.FixupFirstLefts2(l,u),(l.IsHole^this.ReverseSolution)==this.Area$1(l)>0&&this.ReversePolyPtLinks(l.Pts)):(u.IsHole=l.IsHole,u.FirstLeft=l.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(l,u))):(u.Pts=null,u.BottomPt=null,u.Idx=l.Idx,l.IsHole=m.IsHole,m===u&&(l.FirstLeft=u.FirstLeft),u.FirstLeft=l,this.m_UsingPolyTree&&this.FixupFirstLefts3(u,l)))}}},n.Clipper.prototype.UpdateOutPtIdxs=function(t){var r=t.Pts;do r.Idx=t.Idx,r=r.Prev;while(r!==t.Pts)},n.Clipper.prototype.DoSimplePolygons=function(){for(var t=0;t<this.m_PolyOuts.length;){var r=this.m_PolyOuts[t++],o=r.Pts;if(!(o===null||r.IsOpen))do{for(var l=o.Next;l!==r.Pts;){if(n.IntPoint.op_Equality(o.Pt,l.Pt)&&l.Next!==o&&l.Prev!==o){var u=o.Prev,m=l.Prev;o.Prev=m,m.Next=o,l.Prev=u,u.Next=l,r.Pts=o;var g=this.CreateOutRec();g.Pts=l,this.UpdateOutPtIdxs(g),this.Poly2ContainsPoly1(g.Pts,r.Pts)?(g.IsHole=!r.IsHole,g.FirstLeft=r,this.m_UsingPolyTree&&this.FixupFirstLefts2(g,r)):this.Poly2ContainsPoly1(r.Pts,g.Pts)?(g.IsHole=r.IsHole,r.IsHole=!g.IsHole,g.FirstLeft=r.FirstLeft,r.FirstLeft=g,this.m_UsingPolyTree&&this.FixupFirstLefts2(r,g)):(g.IsHole=r.IsHole,g.FirstLeft=r.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(r,g)),l=o}l=l.Next}o=o.Next}while(o!==r.Pts)}},n.Clipper.Area=function(t){if(!Array.isArray(t))return 0;var r=t.length;if(r<3)return 0;for(var o=0,l=0,u=r-1;l<r;++l)o+=(t[u].X+t[l].X)*(t[u].Y-t[l].Y),u=l;return-o*.5},n.Clipper.prototype.Area=function(t){var r=t;if(t===null)return 0;var o=0;do o=o+(t.Prev.Pt.X+t.Pt.X)*(t.Prev.Pt.Y-t.Pt.Y),t=t.Next;while(t!==r);return o*.5},n.Clipper.prototype.Area$1=function(t){return this.Area(t.Pts)},n.Clipper.SimplifyPolygon=function(t,r){var o=new Array,l=new n.Clipper(0);return l.StrictlySimple=!0,l.AddPath(t,n.PolyType.ptSubject,!0),l.Execute(n.ClipType.ctUnion,o,r,r),o},n.Clipper.SimplifyPolygons=function(t,r){typeof r>"u"&&(r=n.PolyFillType.pftEvenOdd);var o=new Array,l=new n.Clipper(0);return l.StrictlySimple=!0,l.AddPaths(t,n.PolyType.ptSubject,!0),l.Execute(n.ClipType.ctUnion,o,r,r),o},n.Clipper.DistanceSqrd=function(t,r){var o=t.X-r.X,l=t.Y-r.Y;return o*o+l*l},n.Clipper.DistanceFromLineSqrd=function(t,r,o){var l=r.Y-o.Y,u=o.X-r.X,m=l*r.X+u*r.Y;return m=l*t.X+u*t.Y-m,m*m/(l*l+u*u)},n.Clipper.SlopesNearCollinear=function(t,r,o,l){return Math.abs(t.X-r.X)>Math.abs(t.Y-r.Y)?t.X>r.X==t.X<o.X?n.Clipper.DistanceFromLineSqrd(t,r,o)<l:r.X>t.X==r.X<o.X?n.Clipper.DistanceFromLineSqrd(r,t,o)<l:n.Clipper.DistanceFromLineSqrd(o,t,r)<l:t.Y>r.Y==t.Y<o.Y?n.Clipper.DistanceFromLineSqrd(t,r,o)<l:r.Y>t.Y==r.Y<o.Y?n.Clipper.DistanceFromLineSqrd(r,t,o)<l:n.Clipper.DistanceFromLineSqrd(o,t,r)<l},n.Clipper.PointsAreClose=function(t,r,o){var l=t.X-r.X,u=t.Y-r.Y;return l*l+u*u<=o},n.Clipper.ExcludeOp=function(t){var r=t.Prev;return r.Next=t.Next,t.Next.Prev=r,r.Idx=0,r},n.Clipper.CleanPolygon=function(t,r){typeof r>"u"&&(r=1.415);var o=t.length;if(o===0)return new Array;for(var l=new Array(o),u=0;u<o;++u)l[u]=new n.OutPt;for(var u=0;u<o;++u)l[u].Pt=t[u],l[u].Next=l[(u+1)%o],l[u].Next.Prev=l[u],l[u].Idx=0;for(var m=r*r,g=l[0];g.Idx===0&&g.Next!==g.Prev;)n.Clipper.PointsAreClose(g.Pt,g.Prev.Pt,m)?(g=n.Clipper.ExcludeOp(g),o--):n.Clipper.PointsAreClose(g.Prev.Pt,g.Next.Pt,m)?(n.Clipper.ExcludeOp(g.Next),g=n.Clipper.ExcludeOp(g),o-=2):n.Clipper.SlopesNearCollinear(g.Prev.Pt,g.Pt,g.Next.Pt,m)?(g=n.Clipper.ExcludeOp(g),o--):(g.Idx=1,g=g.Next);o<3&&(o=0);for(var M=new Array(o),u=0;u<o;++u)M[u]=new n.IntPoint1(g.Pt),g=g.Next;return l=null,M},n.Clipper.CleanPolygons=function(t,r){for(var o=new Array(t.length),l=0,u=t.length;l<u;l++)o[l]=n.Clipper.CleanPolygon(t[l],r);return o},n.Clipper.Minkowski=function(t,r,o,l){var u=l?1:0,m=t.length,g=r.length,M=new Array;if(o)for(var S=0;S<g;S++){for(var E=new Array(m),C=0,P=t.length,N=t[C];C<P;C++,N=t[C])E[C]=new n.IntPoint2(r[S].X+N.X,r[S].Y+N.Y);M.push(E)}else for(var S=0;S<g;S++){for(var E=new Array(m),C=0,P=t.length,N=t[C];C<P;C++,N=t[C])E[C]=new n.IntPoint2(r[S].X-N.X,r[S].Y-N.Y);M.push(E)}for(var X=new Array,S=0;S<g-1+u;S++)for(var C=0;C<m;C++){var J=new Array;J.push(M[S%g][C%m]),J.push(M[(S+1)%g][C%m]),J.push(M[(S+1)%g][(C+1)%m]),J.push(M[S%g][(C+1)%m]),n.Clipper.Orientation(J)||J.reverse(),X.push(J)}return X},n.Clipper.MinkowskiSum=function(t,r,o){if(r[0]instanceof Array){for(var u=r,g=new n.Paths,m=new n.Clipper,M=0;M<u.length;++M){var S=n.Clipper.Minkowski(t,u[M],!0,o);if(m.AddPaths(S,n.PolyType.ptSubject,!0),o){var l=n.Clipper.TranslatePath(u[M],t[0]);m.AddPath(l,n.PolyType.ptClip,!0)}}return m.Execute(n.ClipType.ctUnion,g,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),g}else{var l=r,u=n.Clipper.Minkowski(t,l,!0,o),m=new n.Clipper;return m.AddPaths(u,n.PolyType.ptSubject,!0),m.Execute(n.ClipType.ctUnion,u,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),u}},n.Clipper.TranslatePath=function(t,r){for(var o=new n.Path,l=0;l<t.length;l++)o.push(new n.IntPoint2(t[l].X+r.X,t[l].Y+r.Y));return o},n.Clipper.MinkowskiDiff=function(t,r){var o=n.Clipper.Minkowski(t,r,!1,!0),l=new n.Clipper;return l.AddPaths(o,n.PolyType.ptSubject,!0),l.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),o},n.Clipper.PolyTreeToPaths=function(t){var r=new Array;return n.Clipper.AddPolyNodeToPaths(t,n.Clipper.NodeType.ntAny,r),r},n.Clipper.AddPolyNodeToPaths=function(t,r,o){var l=!0;switch(r){case n.Clipper.NodeType.ntOpen:return;case n.Clipper.NodeType.ntClosed:l=!t.IsOpen;break;default:break}t.m_polygon.length>0&&l&&o.push(t.m_polygon);for(var u=0,m=t.Childs(),g=m.length,M=m[u];u<g;u++,M=m[u])n.Clipper.AddPolyNodeToPaths(M,r,o)},n.Clipper.OpenPathsFromPolyTree=function(t){for(var r=new n.Paths,o=0,l=t.ChildCount();o<l;o++)t.Childs()[o].IsOpen&&r.push(t.Childs()[o].m_polygon);return r},n.Clipper.ClosedPathsFromPolyTree=function(t){var r=new n.Paths;return n.Clipper.AddPolyNodeToPaths(t,n.Clipper.NodeType.ntClosed,r),r},Sr(n.Clipper,n.ClipperBase),n.Clipper.NodeType={ntAny:0,ntOpen:1,ntClosed:2},n.ClipperOffset=function(t,r){typeof t>"u"&&(t=2),typeof r>"u"&&(r=n.ClipperOffset.def_arc_tolerance),this.m_destPolys=new n.Paths,this.m_srcPoly=new n.Path,this.m_destPoly=new n.Path,this.m_normals=new Array,this.m_delta=0,this.m_sinA=0,this.m_sin=0,this.m_cos=0,this.m_miterLim=0,this.m_StepsPerRad=0,this.m_lowest=new n.IntPoint0,this.m_polyNodes=new n.PolyNode,this.MiterLimit=t,this.ArcTolerance=r,this.m_lowest.X=-1},n.ClipperOffset.two_pi=6.28318530717959,n.ClipperOffset.def_arc_tolerance=.25,n.ClipperOffset.prototype.Clear=function(){n.Clear(this.m_polyNodes.Childs()),this.m_lowest.X=-1},n.ClipperOffset.Round=n.Clipper.Round,n.ClipperOffset.prototype.AddPath=function(t,r,o){var l=t.length-1;if(!(l<0)){var u=new n.PolyNode;if(u.m_jointype=r,u.m_endtype=o,o===n.EndType.etClosedLine||o===n.EndType.etClosedPolygon)for(;l>0&&n.IntPoint.op_Equality(t[0],t[l]);)l--;u.m_polygon.push(t[0]);for(var m=0,g=0,M=1;M<=l;M++)n.IntPoint.op_Inequality(u.m_polygon[m],t[M])&&(m++,u.m_polygon.push(t[M]),(t[M].Y>u.m_polygon[g].Y||t[M].Y===u.m_polygon[g].Y&&t[M].X<u.m_polygon[g].X)&&(g=m));if(!(o===n.EndType.etClosedPolygon&&m<2)&&(this.m_polyNodes.AddChild(u),o===n.EndType.etClosedPolygon))if(this.m_lowest.X<0)this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,g);else{var S=this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];(u.m_polygon[g].Y>S.Y||u.m_polygon[g].Y===S.Y&&u.m_polygon[g].X<S.X)&&(this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,g))}}},n.ClipperOffset.prototype.AddPaths=function(t,r,o){for(var l=0,u=t.length;l<u;l++)this.AddPath(t[l],r,o)},n.ClipperOffset.prototype.FixOrientations=function(){if(this.m_lowest.X>=0&&!n.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon))for(var t=0;t<this.m_polyNodes.ChildCount();t++){var r=this.m_polyNodes.Childs()[t];(r.m_endtype===n.EndType.etClosedPolygon||r.m_endtype===n.EndType.etClosedLine&&n.Clipper.Orientation(r.m_polygon))&&r.m_polygon.reverse()}else for(var t=0;t<this.m_polyNodes.ChildCount();t++){var r=this.m_polyNodes.Childs()[t];r.m_endtype===n.EndType.etClosedLine&&!n.Clipper.Orientation(r.m_polygon)&&r.m_polygon.reverse()}},n.ClipperOffset.GetUnitNormal=function(t,r){var o=r.X-t.X,l=r.Y-t.Y;if(o===0&&l===0)return new n.DoublePoint2(0,0);var u=1/Math.sqrt(o*o+l*l);return o*=u,l*=u,new n.DoublePoint2(l,-o)},n.ClipperOffset.prototype.DoOffset=function(t){if(this.m_destPolys=new Array,this.m_delta=t,n.ClipperBase.near_zero(t)){for(var r=0;r<this.m_polyNodes.ChildCount();r++){var o=this.m_polyNodes.Childs()[r];o.m_endtype===n.EndType.etClosedPolygon&&this.m_destPolys.push(o.m_polygon)}return}this.MiterLimit>2?this.m_miterLim=2/(this.MiterLimit*this.MiterLimit):this.m_miterLim=.5;var l;this.ArcTolerance<=0?l=n.ClipperOffset.def_arc_tolerance:this.ArcTolerance>Math.abs(t)*n.ClipperOffset.def_arc_tolerance?l=Math.abs(t)*n.ClipperOffset.def_arc_tolerance:l=this.ArcTolerance;var u=3.14159265358979/Math.acos(1-l/Math.abs(t));this.m_sin=Math.sin(n.ClipperOffset.two_pi/u),this.m_cos=Math.cos(n.ClipperOffset.two_pi/u),this.m_StepsPerRad=u/n.ClipperOffset.two_pi,t<0&&(this.m_sin=-this.m_sin);for(var r=0;r<this.m_polyNodes.ChildCount();r++){var o=this.m_polyNodes.Childs()[r];this.m_srcPoly=o.m_polygon;var m=this.m_srcPoly.length;if(!(m===0||t<=0&&(m<3||o.m_endtype!==n.EndType.etClosedPolygon))){if(this.m_destPoly=new Array,m===1){if(o.m_jointype===n.JoinType.jtRound)for(var g=1,M=0,S=1;S<=u;S++){this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+g*t),n.ClipperOffset.Round(this.m_srcPoly[0].Y+M*t)));var E=g;g=g*this.m_cos-this.m_sin*M,M=E*this.m_sin+M*this.m_cos}else for(var g=-1,M=-1,S=0;S<4;++S)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+g*t),n.ClipperOffset.Round(this.m_srcPoly[0].Y+M*t))),g<0?g=1:M<0?M=1:g=-1;this.m_destPolys.push(this.m_destPoly);continue}this.m_normals.length=0;for(var S=0;S<m-1;S++)this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[S],this.m_srcPoly[S+1]));if(o.m_endtype===n.EndType.etClosedLine||o.m_endtype===n.EndType.etClosedPolygon?this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[m-1],this.m_srcPoly[0])):this.m_normals.push(new n.DoublePoint1(this.m_normals[m-2])),o.m_endtype===n.EndType.etClosedPolygon){for(var C=m-1,S=0;S<m;S++)C=this.OffsetPoint(S,C,o.m_jointype);this.m_destPolys.push(this.m_destPoly)}else if(o.m_endtype===n.EndType.etClosedLine){for(var C=m-1,S=0;S<m;S++)C=this.OffsetPoint(S,C,o.m_jointype);this.m_destPolys.push(this.m_destPoly),this.m_destPoly=new Array;for(var P=this.m_normals[m-1],S=m-1;S>0;S--)this.m_normals[S]=new n.DoublePoint2(-this.m_normals[S-1].X,-this.m_normals[S-1].Y);this.m_normals[0]=new n.DoublePoint2(-P.X,-P.Y),C=0;for(var S=m-1;S>=0;S--)C=this.OffsetPoint(S,C,o.m_jointype);this.m_destPolys.push(this.m_destPoly)}else{for(var C=0,S=1;S<m-1;++S)C=this.OffsetPoint(S,C,o.m_jointype);var N;if(o.m_endtype===n.EndType.etOpenButt){var S=m-1;N=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[S].X+this.m_normals[S].X*t),n.ClipperOffset.Round(this.m_srcPoly[S].Y+this.m_normals[S].Y*t)),this.m_destPoly.push(N),N=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[S].X-this.m_normals[S].X*t),n.ClipperOffset.Round(this.m_srcPoly[S].Y-this.m_normals[S].Y*t)),this.m_destPoly.push(N)}else{var S=m-1;C=m-2,this.m_sinA=0,this.m_normals[S]=new n.DoublePoint2(-this.m_normals[S].X,-this.m_normals[S].Y),o.m_endtype===n.EndType.etOpenSquare?this.DoSquare(S,C):this.DoRound(S,C)}for(var S=m-1;S>0;S--)this.m_normals[S]=new n.DoublePoint2(-this.m_normals[S-1].X,-this.m_normals[S-1].Y);this.m_normals[0]=new n.DoublePoint2(-this.m_normals[1].X,-this.m_normals[1].Y),C=m-1;for(var S=C-1;S>0;--S)C=this.OffsetPoint(S,C,o.m_jointype);o.m_endtype===n.EndType.etOpenButt?(N=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X-this.m_normals[0].X*t),n.ClipperOffset.Round(this.m_srcPoly[0].Y-this.m_normals[0].Y*t)),this.m_destPoly.push(N),N=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+this.m_normals[0].X*t),n.ClipperOffset.Round(this.m_srcPoly[0].Y+this.m_normals[0].Y*t)),this.m_destPoly.push(N)):(C=1,this.m_sinA=0,o.m_endtype===n.EndType.etOpenSquare?this.DoSquare(0,1):this.DoRound(0,1)),this.m_destPolys.push(this.m_destPoly)}}}},n.ClipperOffset.prototype.Execute=function(){var t=arguments,r=t[0]instanceof n.PolyTree;if(r){var o=t[0],l=t[1];o.Clear(),this.FixOrientations(),this.DoOffset(l);var u=new n.Clipper(0);if(u.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),l>0)u.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var m=n.Clipper.GetBounds(this.m_destPolys),g=new n.Path;if(g.push(new n.IntPoint2(m.left-10,m.bottom+10)),g.push(new n.IntPoint2(m.right+10,m.bottom+10)),g.push(new n.IntPoint2(m.right+10,m.top-10)),g.push(new n.IntPoint2(m.left-10,m.top-10)),u.AddPath(g,n.PolyType.ptSubject,!0),u.ReverseSolution=!0,u.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),o.ChildCount()===1&&o.Childs()[0].ChildCount()>0){var M=o.Childs()[0];o.Childs()[0]=M.Childs()[0],o.Childs()[0].m_Parent=o;for(var S=1;S<M.ChildCount();S++)o.AddChild(M.Childs()[S])}else o.Clear()}}else{var o=t[0],l=t[1];n.Clear(o),this.FixOrientations(),this.DoOffset(l);var u=new n.Clipper(0);if(u.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),l>0)u.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var m=n.Clipper.GetBounds(this.m_destPolys),g=new n.Path;g.push(new n.IntPoint2(m.left-10,m.bottom+10)),g.push(new n.IntPoint2(m.right+10,m.bottom+10)),g.push(new n.IntPoint2(m.right+10,m.top-10)),g.push(new n.IntPoint2(m.left-10,m.top-10)),u.AddPath(g,n.PolyType.ptSubject,!0),u.ReverseSolution=!0,u.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),o.length>0&&o.splice(0,1)}}},n.ClipperOffset.prototype.OffsetPoint=function(t,r,o){if(this.m_sinA=this.m_normals[r].X*this.m_normals[t].Y-this.m_normals[t].X*this.m_normals[r].Y,Math.abs(this.m_sinA*this.m_delta)<1){var l=this.m_normals[r].X*this.m_normals[t].X+this.m_normals[t].Y*this.m_normals[r].Y;if(l>0)return this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_normals[r].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_normals[r].Y*this.m_delta))),r}else this.m_sinA>1?this.m_sinA=1:this.m_sinA<-1&&(this.m_sinA=-1);if(this.m_sinA*this.m_delta<0)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_normals[r].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_normals[r].Y*this.m_delta))),this.m_destPoly.push(new n.IntPoint1(this.m_srcPoly[t])),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_normals[t].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_normals[t].Y*this.m_delta)));else switch(o){case n.JoinType.jtMiter:{var u=1+(this.m_normals[t].X*this.m_normals[r].X+this.m_normals[t].Y*this.m_normals[r].Y);u>=this.m_miterLim?this.DoMiter(t,r,u):this.DoSquare(t,r);break}case n.JoinType.jtSquare:this.DoSquare(t,r);break;case n.JoinType.jtRound:this.DoRound(t,r);break}return r=t,r},n.ClipperOffset.prototype.DoSquare=function(t,r){var o=Math.tan(Math.atan2(this.m_sinA,this.m_normals[r].X*this.m_normals[t].X+this.m_normals[r].Y*this.m_normals[t].Y)/4);this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_delta*(this.m_normals[r].X-this.m_normals[r].Y*o)),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_delta*(this.m_normals[r].Y+this.m_normals[r].X*o)))),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_delta*(this.m_normals[t].X+this.m_normals[t].Y*o)),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_delta*(this.m_normals[t].Y-this.m_normals[t].X*o))))},n.ClipperOffset.prototype.DoMiter=function(t,r,o){var l=this.m_delta/o;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+(this.m_normals[r].X+this.m_normals[t].X)*l),n.ClipperOffset.Round(this.m_srcPoly[t].Y+(this.m_normals[r].Y+this.m_normals[t].Y)*l)))},n.ClipperOffset.prototype.DoRound=function(t,r){for(var o=Math.atan2(this.m_sinA,this.m_normals[r].X*this.m_normals[t].X+this.m_normals[r].Y*this.m_normals[t].Y),l=Math.max(n.Cast_Int32(n.ClipperOffset.Round(this.m_StepsPerRad*Math.abs(o))),1),u=this.m_normals[r].X,m=this.m_normals[r].Y,g,M=0;M<l;++M)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+u*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+m*this.m_delta))),g=u,u=u*this.m_cos-this.m_sin*m,m=g*this.m_sin+m*this.m_cos;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_normals[t].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_normals[t].Y*this.m_delta)))},n.Error=function(t){try{throw new Error(t)}catch(r){alert(r.message)}},n.JS={},n.JS.AreaOfPolygon=function(t,r){return r||(r=1),n.Clipper.Area(t)/(r*r)},n.JS.AreaOfPolygons=function(t,r){r||(r=1);for(var o=0,l=0;l<t.length;l++)o+=n.Clipper.Area(t[l]);return o/(r*r)},n.JS.BoundsOfPath=function(t,r){return n.JS.BoundsOfPaths([t],r)},n.JS.BoundsOfPaths=function(t,r){r||(r=1);var o=n.Clipper.GetBounds(t);return o.left/=r,o.bottom/=r,o.right/=r,o.top/=r,o},n.JS.Clean=function(l,r){if(!(l instanceof Array))return[];var o=l[0]instanceof Array,l=n.JS.Clone(l);if(typeof r!="number"||r===null)return n.Error("Delta is not a number in Clean()."),l;if(l.length===0||l.length===1&&l[0].length===0||r<0)return l;o||(l=[l]);for(var u=l.length,m,g,M,S,E,C,P,N=[],X=0;X<u;X++)if(g=l[X],m=g.length,m!==0){if(m<3){M=g,N.push(M);continue}for(M=g,S=r*r,E=g[0],C=1,P=1;P<m;P++)(g[P].X-E.X)*(g[P].X-E.X)+(g[P].Y-E.Y)*(g[P].Y-E.Y)<=S||(M[C]=g[P],E=g[P],C++);E=g[C-1],(g[0].X-E.X)*(g[0].X-E.X)+(g[0].Y-E.Y)*(g[0].Y-E.Y)<=S&&C--,C<m&&M.splice(C,m-C),M.length&&N.push(M)}return!o&&N.length?N=N[0]:!o&&N.length===0?N=[]:o&&N.length===0&&(N=[[]]),N},n.JS.Clone=function(t){if(!(t instanceof Array))return[];if(t.length===0)return[];if(t.length===1&&t[0].length===0)return[[]];var r=t[0]instanceof Array;r||(t=[t]);var o=t.length,l,u,m,g,M=new Array(o);for(u=0;u<o;u++){for(l=t[u].length,g=new Array(l),m=0;m<l;m++)g[m]={X:t[u][m].X,Y:t[u][m].Y};M[u]=g}return r||(M=M[0]),M},n.JS.Lighten=function(t,r){if(!(t instanceof Array))return[];if(typeof r!="number"||r===null)return n.Error("Tolerance is not a number in Lighten()."),n.JS.Clone(t);if(t.length===0||t.length===1&&t[0].length===0||r<0)return n.JS.Clone(t);var o=t[0]instanceof Array;o||(t=[t]);var l,u,m,g,M,S,E,C,P,N,X,J,j,re,Ee,Ge,ut,hl=t.length,fl=r*r,ht=[];for(l=0;l<hl;l++)if(m=t[l],S=m.length,S!==0){for(g=0;g<1e6;g++){for(M=[],S=m.length,m[S-1].X!==m[0].X||m[S-1].Y!==m[0].Y?(J=1,m.push({X:m[0].X,Y:m[0].Y}),S=m.length):J=0,X=[],u=0;u<S-2;u++)E=m[u],P=m[u+1],C=m[u+2],Ge=E.X,ut=E.Y,j=C.X-Ge,re=C.Y-ut,(j!==0||re!==0)&&(Ee=((P.X-Ge)*j+(P.Y-ut)*re)/(j*j+re*re),Ee>1?(Ge=C.X,ut=C.Y):Ee>0&&(Ge+=j*Ee,ut+=re*Ee)),j=P.X-Ge,re=P.Y-ut,N=j*j+re*re,N<=fl&&(X[u+1]=1,u++);for(M.push({X:m[0].X,Y:m[0].Y}),u=1;u<S-1;u++)X[u]||M.push({X:m[u].X,Y:m[u].Y});if(M.push({X:m[S-1].X,Y:m[S-1].Y}),J&&m.pop(),X.length)m=M;else break}S=M.length,M[S-1].X===M[0].X&&M[S-1].Y===M[0].Y&&M.pop(),M.length>2&&ht.push(M)}return o||(ht=ht[0]),typeof ht>"u"&&(ht=[]),ht},n.JS.PerimeterOfPath=function(t,r,o){if(typeof t>"u")return 0;var l=Math.sqrt,u=0,m,g,M=0,S=0,E=0,C=0,P=t.length;if(P<2)return 0;for(r&&(t[P]=t[0],P++);--P;)m=t[P],M=m.X,S=m.Y,g=t[P-1],E=g.X,C=g.Y,u+=l((M-E)*(M-E)+(S-C)*(S-C));return r&&t.pop(),u/o},n.JS.PerimeterOfPaths=function(t,r,o){o||(o=1);for(var l=0,u=0;u<t.length;u++)l+=n.JS.PerimeterOfPath(t[u],r,o);return l},n.JS.ScaleDownPath=function(t,r){var o,l;for(r||(r=1),o=t.length;o--;)l=t[o],l.X=l.X/r,l.Y=l.Y/r},n.JS.ScaleDownPaths=function(t,r){var o,l,u;for(r||(r=1),o=t.length;o--;)for(l=t[o].length;l--;)u=t[o][l],u.X=u.X/r,u.Y=u.Y/r},n.JS.ScaleUpPath=function(t,r){var o,l,u=Math.round;for(r||(r=1),o=t.length;o--;)l=t[o],l.X=u(l.X*r),l.Y=u(l.Y*r)},n.JS.ScaleUpPaths=function(t,r){var o,l,u,m=Math.round;for(r||(r=1),o=t.length;o--;)for(l=t[o].length;l--;)u=t[o][l],u.X=m(u.X*r),u.Y=m(u.Y*r)},n.ExPolygons=function(){return[]},n.ExPolygon=function(){this.outer=null,this.holes=null},n.JS.AddOuterPolyNodeToExPolygons=function(t,r){var o=new n.ExPolygon;o.outer=t.Contour();var l=t.Childs(),u=l.length;o.holes=new Array(u);var m,g,M,S,E,C;for(M=0;M<u;M++)for(m=l[M],o.holes[M]=m.Contour(),S=0,E=m.Childs(),C=E.length;S<C;S++)g=E[S],n.JS.AddOuterPolyNodeToExPolygons(g,r);r.push(o)},n.JS.ExPolygonsToPaths=function(t){var r,o,l,u,m=new n.Paths;for(r=0,l=t.length;r<l;r++)for(m.push(t[r].outer),o=0,u=t[r].holes.length;o<u;o++)m.push(t[r].holes[o]);return m},n.JS.PolyTreeToExPolygons=function(t){var r=new n.ExPolygons,o,l,u,m;for(l=0,u=t.Childs(),m=u.length;l<m;l++)o=u[l],n.JS.AddOuterPolyNodeToExPolygons(o,r);return r}})()});var qe=le(rt=>{var qi,lf=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];rt.getSymbolSize=function(e){if(!e)throw new Error('"version" cannot be null or undefined');if(e<1||e>40)throw new Error('"version" should be in range from 1 to 40');return e*4+17};rt.getSymbolTotalCodewords=function(e){return lf[e]};rt.getBCHDigit=function(n){let e=0;for(;n!==0;)e++,n>>>=1;return e};rt.setToSJISFunction=function(e){if(typeof e!="function")throw new Error('"toSJISFunc" is not a valid function.');qi=e};rt.isKanjiModeEnabled=function(){return typeof qi<"u"};rt.toSJIS=function(e){return qi(e)}});var wn=le(Re=>{Re.L={bit:1};Re.M={bit:0};Re.Q={bit:3};Re.H={bit:2};function cf(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"l":case"low":return Re.L;case"m":case"medium":return Re.M;case"q":case"quartile":return Re.Q;case"h":case"high":return Re.H;default:throw new Error("Unknown EC Level: "+n)}}Re.isValid=function(e){return e&&typeof e.bit<"u"&&e.bit>=0&&e.bit<4};Re.from=function(e,i){if(Re.isValid(e))return e;try{return cf(e)}catch{return i}}});var Bs=le((G1,Os)=>{function Gs(){this.buffer=[],this.length=0}Gs.prototype={get:function(n){let e=Math.floor(n/8);return(this.buffer[e]>>>7-n%8&1)===1},put:function(n,e){for(let i=0;i<e;i++)this.putBit((n>>>e-i-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(n){let e=Math.floor(this.length/8);this.buffer.length<=e&&this.buffer.push(0),n&&(this.buffer[e]|=128>>>this.length%8),this.length++}};Os.exports=Gs});var zs=le((O1,Us)=>{function Vt(n){if(!n||n<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=n,this.data=new Uint8Array(n*n),this.reservedBit=new Uint8Array(n*n)}Vt.prototype.set=function(n,e,i,s){let a=n*this.size+e;this.data[a]=i,s&&(this.reservedBit[a]=!0)};Vt.prototype.get=function(n,e){return this.data[n*this.size+e]};Vt.prototype.xor=function(n,e,i){this.data[n*this.size+e]^=i};Vt.prototype.isReserved=function(n,e){return this.reservedBit[n*this.size+e]};Us.exports=Vt});var ks=le(En=>{var uf=qe().getSymbolSize;En.getRowColCoords=function(e){if(e===1)return[];let i=Math.floor(e/7)+2,s=uf(e),a=s===145?26:Math.ceil((s-13)/(2*i-2))*2,c=[s-7];for(let h=1;h<i-1;h++)c[h]=c[h-1]-a;return c.push(6),c.reverse()};En.getPositions=function(e){let i=[],s=En.getRowColCoords(e),a=s.length;for(let c=0;c<a;c++)for(let h=0;h<a;h++)c===0&&h===0||c===0&&h===a-1||c===a-1&&h===0||i.push([s[c],s[h]]);return i}});var Hs=le(Vs=>{var hf=qe().getSymbolSize,Xs=7;Vs.getPositions=function(e){let i=hf(e);return[[0,0],[i-Xs,0],[0,i-Xs]]}});var Ws=le(oe=>{oe.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var st={N1:3,N2:3,N3:40,N4:10};oe.isValid=function(e){return e!=null&&e!==""&&!isNaN(e)&&e>=0&&e<=7};oe.from=function(e){return oe.isValid(e)?parseInt(e,10):void 0};oe.getPenaltyN1=function(e){let i=e.size,s=0,a=0,c=0,h=null,d=null;for(let f=0;f<i;f++){a=c=0,h=d=null;for(let p=0;p<i;p++){let _=e.get(f,p);_===h?a++:(a>=5&&(s+=st.N1+(a-5)),h=_,a=1),_=e.get(p,f),_===d?c++:(c>=5&&(s+=st.N1+(c-5)),d=_,c=1)}a>=5&&(s+=st.N1+(a-5)),c>=5&&(s+=st.N1+(c-5))}return s};oe.getPenaltyN2=function(e){let i=e.size,s=0;for(let a=0;a<i-1;a++)for(let c=0;c<i-1;c++){let h=e.get(a,c)+e.get(a,c+1)+e.get(a+1,c)+e.get(a+1,c+1);(h===4||h===0)&&s++}return s*st.N2};oe.getPenaltyN3=function(e){let i=e.size,s=0,a=0,c=0;for(let h=0;h<i;h++){a=c=0;for(let d=0;d<i;d++)a=a<<1&2047|e.get(h,d),d>=10&&(a===1488||a===93)&&s++,c=c<<1&2047|e.get(d,h),d>=10&&(c===1488||c===93)&&s++}return s*st.N3};oe.getPenaltyN4=function(e){let i=0,s=e.data.length;for(let c=0;c<s;c++)i+=e.data[c];return Math.abs(Math.ceil(i*100/s/5)-10)*st.N4};function ff(n,e,i){switch(n){case oe.Patterns.PATTERN000:return(e+i)%2===0;case oe.Patterns.PATTERN001:return e%2===0;case oe.Patterns.PATTERN010:return i%3===0;case oe.Patterns.PATTERN011:return(e+i)%3===0;case oe.Patterns.PATTERN100:return(Math.floor(e/2)+Math.floor(i/3))%2===0;case oe.Patterns.PATTERN101:return e*i%2+e*i%3===0;case oe.Patterns.PATTERN110:return(e*i%2+e*i%3)%2===0;case oe.Patterns.PATTERN111:return(e*i%3+(e+i)%2)%2===0;default:throw new Error("bad maskPattern:"+n)}}oe.applyMask=function(e,i){let s=i.size;for(let a=0;a<s;a++)for(let c=0;c<s;c++)i.isReserved(c,a)||i.xor(c,a,ff(e,c,a))};oe.getBestMask=function(e,i){let s=Object.keys(oe.Patterns).length,a=0,c=1/0;for(let h=0;h<s;h++){i(h),oe.applyMask(h,e);let d=oe.getPenaltyN1(e)+oe.getPenaltyN2(e)+oe.getPenaltyN3(e)+oe.getPenaltyN4(e);oe.applyMask(h,e),d<c&&(c=d,a=h)}return a}});var ji=le(Ji=>{var Je=wn(),An=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],Tn=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];Ji.getBlocksCount=function(e,i){switch(i){case Je.L:return An[(e-1)*4+0];case Je.M:return An[(e-1)*4+1];case Je.Q:return An[(e-1)*4+2];case Je.H:return An[(e-1)*4+3];default:return}};Ji.getTotalCodewordsCount=function(e,i){switch(i){case Je.L:return Tn[(e-1)*4+0];case Je.M:return Tn[(e-1)*4+1];case Je.Q:return Tn[(e-1)*4+2];case Je.H:return Tn[(e-1)*4+3];default:return}}});var Ys=le(Cn=>{var Ht=new Uint8Array(512),Pn=new Uint8Array(256);(function(){let e=1;for(let i=0;i<255;i++)Ht[i]=e,Pn[e]=i,e<<=1,e&256&&(e^=285);for(let i=255;i<512;i++)Ht[i]=Ht[i-255]})();Cn.log=function(e){if(e<1)throw new Error("log("+e+")");return Pn[e]};Cn.exp=function(e){return Ht[e]};Cn.mul=function(e,i){return e===0||i===0?0:Ht[Pn[e]+Pn[i]]}});var Zs=le(Wt=>{var Ki=Ys();Wt.mul=function(e,i){let s=new Uint8Array(e.length+i.length-1);for(let a=0;a<e.length;a++)for(let c=0;c<i.length;c++)s[a+c]^=Ki.mul(e[a],i[c]);return s};Wt.mod=function(e,i){let s=new Uint8Array(e);for(;s.length-i.length>=0;){let a=s[0];for(let h=0;h<i.length;h++)s[h]^=Ki.mul(i[h],a);let c=0;for(;c<s.length&&s[c]===0;)c++;s=s.slice(c)}return s};Wt.generateECPolynomial=function(e){let i=new Uint8Array([1]);for(let s=0;s<e;s++)i=Wt.mul(i,new Uint8Array([1,Ki.exp(s)]));return i}});var js=le((H1,Js)=>{var qs=Zs();function $i(n){this.genPoly=void 0,this.degree=n,this.degree&&this.initialize(this.degree)}$i.prototype.initialize=function(e){this.degree=e,this.genPoly=qs.generateECPolynomial(this.degree)};$i.prototype.encode=function(e){if(!this.genPoly)throw new Error("Encoder not initialized");let i=new Uint8Array(e.length+this.degree);i.set(e);let s=qs.mod(i,this.genPoly),a=this.degree-s.length;if(a>0){let c=new Uint8Array(this.degree);return c.set(s,a),c}return s};Js.exports=$i});var Qi=le(Ks=>{Ks.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}});var er=le(ke=>{var $s="[0-9]+",df="[A-Z $%*+\\-./:]+",Yt="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";Yt=Yt.replace(/u/g,"\\u");var pf="(?:(?![A-Z0-9 $%*+\\-./:]|"+Yt+`)(?:.|[\r
]))+`;ke.KANJI=new RegExp(Yt,"g");ke.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");ke.BYTE=new RegExp(pf,"g");ke.NUMERIC=new RegExp($s,"g");ke.ALPHANUMERIC=new RegExp(df,"g");var mf=new RegExp("^"+Yt+"$"),_f=new RegExp("^"+$s+"$"),gf=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");ke.testKanji=function(e){return mf.test(e)};ke.testNumeric=function(e){return _f.test(e)};ke.testAlphanumeric=function(e){return gf.test(e)}});var je=le(de=>{var yf=Qi(),tr=er();de.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};de.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};de.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};de.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};de.MIXED={bit:-1};de.getCharCountIndicator=function(e,i){if(!e.ccBits)throw new Error("Invalid mode: "+e);if(!yf.isValid(i))throw new Error("Invalid version: "+i);return i>=1&&i<10?e.ccBits[0]:i<27?e.ccBits[1]:e.ccBits[2]};de.getBestModeForData=function(e){return tr.testNumeric(e)?de.NUMERIC:tr.testAlphanumeric(e)?de.ALPHANUMERIC:tr.testKanji(e)?de.KANJI:de.BYTE};de.toString=function(e){if(e&&e.id)return e.id;throw new Error("Invalid mode")};de.isValid=function(e){return e&&e.bit&&e.ccBits};function xf(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"numeric":return de.NUMERIC;case"alphanumeric":return de.ALPHANUMERIC;case"kanji":return de.KANJI;case"byte":return de.BYTE;default:throw new Error("Unknown mode: "+n)}}de.from=function(e,i){if(de.isValid(e))return e;try{return xf(e)}catch{return i}}});var io=le(ot=>{var Fn=qe(),vf=ji(),Qs=wn(),Ke=je(),nr=Qi(),to=7973,eo=Fn.getBCHDigit(to);function Mf(n,e,i){for(let s=1;s<=40;s++)if(e<=ot.getCapacity(s,i,n))return s}function no(n,e){return Ke.getCharCountIndicator(n,e)+4}function Sf(n,e){let i=0;return n.forEach(function(s){let a=no(s.mode,e);i+=a+s.getBitsLength()}),i}function bf(n,e){for(let i=1;i<=40;i++)if(Sf(n,i)<=ot.getCapacity(i,e,Ke.MIXED))return i}ot.from=function(e,i){return nr.isValid(e)?parseInt(e,10):i};ot.getCapacity=function(e,i,s){if(!nr.isValid(e))throw new Error("Invalid QR Code version");typeof s>"u"&&(s=Ke.BYTE);let a=Fn.getSymbolTotalCodewords(e),c=vf.getTotalCodewordsCount(e,i),h=(a-c)*8;if(s===Ke.MIXED)return h;let d=h-no(s,e);switch(s){case Ke.NUMERIC:return Math.floor(d/10*3);case Ke.ALPHANUMERIC:return Math.floor(d/11*2);case Ke.KANJI:return Math.floor(d/13);case Ke.BYTE:default:return Math.floor(d/8)}};ot.getBestVersionForData=function(e,i){let s,a=Qs.from(i,Qs.M);if(Array.isArray(e)){if(e.length>1)return bf(e,a);if(e.length===0)return 1;s=e[0]}else s=e;return Mf(s.mode,s.getLength(),a)};ot.getEncodedBits=function(e){if(!nr.isValid(e)||e<7)throw new Error("Invalid QR Code version");let i=e<<12;for(;Fn.getBCHDigit(i)-eo>=0;)i^=to<<Fn.getBCHDigit(i)-eo;return e<<12|i}});var ao=le(oo=>{var ir=qe(),so=1335,wf=21522,ro=ir.getBCHDigit(so);oo.getEncodedBits=function(e,i){let s=e.bit<<3|i,a=s<<10;for(;ir.getBCHDigit(a)-ro>=0;)a^=so<<ir.getBCHDigit(a)-ro;return(s<<10|a)^wf}});var co=le((j1,lo)=>{var Ef=je();function Mt(n){this.mode=Ef.NUMERIC,this.data=n.toString()}Mt.getBitsLength=function(e){return 10*Math.floor(e/3)+(e%3?e%3*3+1:0)};Mt.prototype.getLength=function(){return this.data.length};Mt.prototype.getBitsLength=function(){return Mt.getBitsLength(this.data.length)};Mt.prototype.write=function(e){let i,s,a;for(i=0;i+3<=this.data.length;i+=3)s=this.data.substr(i,3),a=parseInt(s,10),e.put(a,10);let c=this.data.length-i;c>0&&(s=this.data.substr(i),a=parseInt(s,10),e.put(a,c*3+1))};lo.exports=Mt});var ho=le((K1,uo)=>{var Af=je(),rr=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function St(n){this.mode=Af.ALPHANUMERIC,this.data=n}St.getBitsLength=function(e){return 11*Math.floor(e/2)+6*(e%2)};St.prototype.getLength=function(){return this.data.length};St.prototype.getBitsLength=function(){return St.getBitsLength(this.data.length)};St.prototype.write=function(e){let i;for(i=0;i+2<=this.data.length;i+=2){let s=rr.indexOf(this.data[i])*45;s+=rr.indexOf(this.data[i+1]),e.put(s,11)}this.data.length%2&&e.put(rr.indexOf(this.data[i]),6)};uo.exports=St});var po=le(($1,fo)=>{var Tf=je();function bt(n){this.mode=Tf.BYTE,typeof n=="string"?this.data=new TextEncoder().encode(n):this.data=new Uint8Array(n)}bt.getBitsLength=function(e){return e*8};bt.prototype.getLength=function(){return this.data.length};bt.prototype.getBitsLength=function(){return bt.getBitsLength(this.data.length)};bt.prototype.write=function(n){for(let e=0,i=this.data.length;e<i;e++)n.put(this.data[e],8)};fo.exports=bt});var _o=le((Q1,mo)=>{var Pf=je(),Cf=qe();function wt(n){this.mode=Pf.KANJI,this.data=n}wt.getBitsLength=function(e){return e*13};wt.prototype.getLength=function(){return this.data.length};wt.prototype.getBitsLength=function(){return wt.getBitsLength(this.data.length)};wt.prototype.write=function(n){let e;for(e=0;e<this.data.length;e++){let i=Cf.toSJIS(this.data[e]);if(i>=33088&&i<=40956)i-=33088;else if(i>=57408&&i<=60351)i-=49472;else throw new Error("Invalid SJIS character: "+this.data[e]+`
Make sure your charset is UTF-8`);i=(i>>>8&255)*192+(i&255),n.put(i,13)}};mo.exports=wt});var go=le((ey,sr)=>{"use strict";var Zt={single_source_shortest_paths:function(n,e,i){var s={},a={};a[e]=0;var c=Zt.PriorityQueue.make();c.push(e,0);for(var h,d,f,p,_,y,x,v,b;!c.empty();){h=c.pop(),d=h.value,p=h.cost,_=n[d]||{};for(f in _)_.hasOwnProperty(f)&&(y=_[f],x=p+y,v=a[f],b=typeof a[f]>"u",(b||v>x)&&(a[f]=x,c.push(f,x),s[f]=d))}if(typeof i<"u"&&typeof a[i]>"u"){var w=["Could not find a path from ",e," to ",i,"."].join("");throw new Error(w)}return s},extract_shortest_path_from_predecessor_list:function(n,e){for(var i=[],s=e,a;s;)i.push(s),a=n[s],s=n[s];return i.reverse(),i},find_path:function(n,e,i){var s=Zt.single_source_shortest_paths(n,e,i);return Zt.extract_shortest_path_from_predecessor_list(s,i)},PriorityQueue:{make:function(n){var e=Zt.PriorityQueue,i={},s;n=n||{};for(s in e)e.hasOwnProperty(s)&&(i[s]=e[s]);return i.queue=[],i.sorter=n.sorter||e.default_sorter,i},default_sorter:function(n,e){return n.cost-e.cost},push:function(n,e){var i={value:n,cost:e};this.queue.push(i),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof sr<"u"&&(sr.exports=Zt)});var Eo=le(Et=>{var ne=je(),vo=co(),Mo=ho(),So=po(),bo=_o(),qt=er(),In=qe(),Ff=go();function yo(n){return unescape(encodeURIComponent(n)).length}function Jt(n,e,i){let s=[],a;for(;(a=n.exec(i))!==null;)s.push({data:a[0],index:a.index,mode:e,length:a[0].length});return s}function wo(n){let e=Jt(qt.NUMERIC,ne.NUMERIC,n),i=Jt(qt.ALPHANUMERIC,ne.ALPHANUMERIC,n),s,a;return In.isKanjiModeEnabled()?(s=Jt(qt.BYTE,ne.BYTE,n),a=Jt(qt.KANJI,ne.KANJI,n)):(s=Jt(qt.BYTE_KANJI,ne.BYTE,n),a=[]),e.concat(i,s,a).sort(function(h,d){return h.index-d.index}).map(function(h){return{data:h.data,mode:h.mode,length:h.length}})}function or(n,e){switch(e){case ne.NUMERIC:return vo.getBitsLength(n);case ne.ALPHANUMERIC:return Mo.getBitsLength(n);case ne.KANJI:return bo.getBitsLength(n);case ne.BYTE:return So.getBitsLength(n)}}function If(n){return n.reduce(function(e,i){let s=e.length-1>=0?e[e.length-1]:null;return s&&s.mode===i.mode?(e[e.length-1].data+=i.data,e):(e.push(i),e)},[])}function Rf(n){let e=[];for(let i=0;i<n.length;i++){let s=n[i];switch(s.mode){case ne.NUMERIC:e.push([s,{data:s.data,mode:ne.ALPHANUMERIC,length:s.length},{data:s.data,mode:ne.BYTE,length:s.length}]);break;case ne.ALPHANUMERIC:e.push([s,{data:s.data,mode:ne.BYTE,length:s.length}]);break;case ne.KANJI:e.push([s,{data:s.data,mode:ne.BYTE,length:yo(s.data)}]);break;case ne.BYTE:e.push([{data:s.data,mode:ne.BYTE,length:yo(s.data)}])}}return e}function Lf(n,e){let i={},s={start:{}},a=["start"];for(let c=0;c<n.length;c++){let h=n[c],d=[];for(let f=0;f<h.length;f++){let p=h[f],_=""+c+f;d.push(_),i[_]={node:p,lastCount:0},s[_]={};for(let y=0;y<a.length;y++){let x=a[y];i[x]&&i[x].node.mode===p.mode?(s[x][_]=or(i[x].lastCount+p.length,p.mode)-or(i[x].lastCount,p.mode),i[x].lastCount+=p.length):(i[x]&&(i[x].lastCount=p.length),s[x][_]=or(p.length,p.mode)+4+ne.getCharCountIndicator(p.mode,e))}}a=d}for(let c=0;c<a.length;c++)s[a[c]].end=0;return{map:s,table:i}}function xo(n,e){let i,s=ne.getBestModeForData(n);if(i=ne.from(e,s),i!==ne.BYTE&&i.bit<s.bit)throw new Error('"'+n+'" cannot be encoded with mode '+ne.toString(i)+`.
 Suggested mode is: `+ne.toString(s));switch(i===ne.KANJI&&!In.isKanjiModeEnabled()&&(i=ne.BYTE),i){case ne.NUMERIC:return new vo(n);case ne.ALPHANUMERIC:return new Mo(n);case ne.KANJI:return new bo(n);case ne.BYTE:return new So(n)}}Et.fromArray=function(e){return e.reduce(function(i,s){return typeof s=="string"?i.push(xo(s,null)):s.data&&i.push(xo(s.data,s.mode)),i},[])};Et.fromString=function(e,i){let s=wo(e,In.isKanjiModeEnabled()),a=Rf(s),c=Lf(a,i),h=Ff.find_path(c.map,"start","end"),d=[];for(let f=1;f<h.length-1;f++)d.push(c.table[h[f]].node);return Et.fromArray(If(d))};Et.rawSplit=function(e){return Et.fromArray(wo(e,In.isKanjiModeEnabled()))}});var To=le(Ao=>{var Ln=qe(),ar=wn(),Nf=Bs(),Df=zs(),Gf=ks(),Of=Hs(),ur=Ws(),hr=ji(),Bf=js(),Rn=io(),Uf=ao(),zf=je(),lr=Eo();function kf(n,e){let i=n.size,s=Of.getPositions(e);for(let a=0;a<s.length;a++){let c=s[a][0],h=s[a][1];for(let d=-1;d<=7;d++)if(!(c+d<=-1||i<=c+d))for(let f=-1;f<=7;f++)h+f<=-1||i<=h+f||(d>=0&&d<=6&&(f===0||f===6)||f>=0&&f<=6&&(d===0||d===6)||d>=2&&d<=4&&f>=2&&f<=4?n.set(c+d,h+f,!0,!0):n.set(c+d,h+f,!1,!0))}}function Xf(n){let e=n.size;for(let i=8;i<e-8;i++){let s=i%2===0;n.set(i,6,s,!0),n.set(6,i,s,!0)}}function Vf(n,e){let i=Gf.getPositions(e);for(let s=0;s<i.length;s++){let a=i[s][0],c=i[s][1];for(let h=-2;h<=2;h++)for(let d=-2;d<=2;d++)h===-2||h===2||d===-2||d===2||h===0&&d===0?n.set(a+h,c+d,!0,!0):n.set(a+h,c+d,!1,!0)}}function Hf(n,e){let i=n.size,s=Rn.getEncodedBits(e),a,c,h;for(let d=0;d<18;d++)a=Math.floor(d/3),c=d%3+i-8-3,h=(s>>d&1)===1,n.set(a,c,h,!0),n.set(c,a,h,!0)}function cr(n,e,i){let s=n.size,a=Uf.getEncodedBits(e,i),c,h;for(c=0;c<15;c++)h=(a>>c&1)===1,c<6?n.set(c,8,h,!0):c<8?n.set(c+1,8,h,!0):n.set(s-15+c,8,h,!0),c<8?n.set(8,s-c-1,h,!0):c<9?n.set(8,15-c-1+1,h,!0):n.set(8,15-c-1,h,!0);n.set(s-8,8,1,!0)}function Wf(n,e){let i=n.size,s=-1,a=i-1,c=7,h=0;for(let d=i-1;d>0;d-=2)for(d===6&&d--;;){for(let f=0;f<2;f++)if(!n.isReserved(a,d-f)){let p=!1;h<e.length&&(p=(e[h]>>>c&1)===1),n.set(a,d-f,p),c--,c===-1&&(h++,c=7)}if(a+=s,a<0||i<=a){a-=s,s=-s;break}}}function Yf(n,e,i){let s=new Nf;i.forEach(function(f){s.put(f.mode.bit,4),s.put(f.getLength(),zf.getCharCountIndicator(f.mode,n)),f.write(s)});let a=Ln.getSymbolTotalCodewords(n),c=hr.getTotalCodewordsCount(n,e),h=(a-c)*8;for(s.getLengthInBits()+4<=h&&s.put(0,4);s.getLengthInBits()%8!==0;)s.putBit(0);let d=(h-s.getLengthInBits())/8;for(let f=0;f<d;f++)s.put(f%2?17:236,8);return Zf(s,n,e)}function Zf(n,e,i){let s=Ln.getSymbolTotalCodewords(e),a=hr.getTotalCodewordsCount(e,i),c=s-a,h=hr.getBlocksCount(e,i),d=s%h,f=h-d,p=Math.floor(s/h),_=Math.floor(c/h),y=_+1,x=p-_,v=new Bf(x),b=0,w=new Array(h),A=new Array(h),T=0,F=new Uint8Array(n.buffer);for(let U=0;U<h;U++){let B=U<f?_:y;w[U]=F.slice(b,b+B),A[U]=v.encode(w[U]),b+=B,T=Math.max(T,B)}let L=new Uint8Array(s),z=0,D,I;for(D=0;D<T;D++)for(I=0;I<h;I++)D<w[I].length&&(L[z++]=w[I][D]);for(D=0;D<x;D++)for(I=0;I<h;I++)L[z++]=A[I][D];return L}function qf(n,e,i,s){let a;if(Array.isArray(n))a=lr.fromArray(n);else if(typeof n=="string"){let p=e;if(!p){let _=lr.rawSplit(n);p=Rn.getBestVersionForData(_,i)}a=lr.fromString(n,p||40)}else throw new Error("Invalid data");let c=Rn.getBestVersionForData(a,i);if(!c)throw new Error("The amount of data is too big to be stored in a QR Code");if(!e)e=c;else if(e<c)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+c+`.
`);let h=Yf(e,i,a),d=Ln.getSymbolSize(e),f=new Df(d);return kf(f,e),Xf(f),Vf(f,e),cr(f,i,0),e>=7&&Hf(f,e),Wf(f,h),isNaN(s)&&(s=ur.getBestMask(f,cr.bind(null,f,i))),ur.applyMask(s,f),cr(f,i,s),{modules:f,version:e,errorCorrectionLevel:i,maskPattern:s,segments:a}}Ao.create=function(e,i){if(typeof e>"u"||e==="")throw new Error("No input text");let s=ar.M,a,c;return typeof i<"u"&&(s=ar.from(i.errorCorrectionLevel,ar.M),a=Rn.from(i.version),c=ur.from(i.maskPattern),i.toSJISFunc&&Ln.setToSJISFunction(i.toSJISFunc)),qf(e,a,s,c)}});var pe=Uint8Array,Ae=Uint16Array,Zn=Int32Array,qn=new pe([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Jn=new pe([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),Er=new pe([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Ir=function(n,e){for(var i=new Ae(31),s=0;s<31;++s)i[s]=e+=1<<n[s-1];for(var a=new Zn(i[30]),s=1;s<30;++s)for(var c=i[s];c<i[s+1];++c)a[c]=c-i[s]<<5|s;return{b:i,r:a}},Rr=Ir(qn,2),xl=Rr.b,Hn=Rr.r;xl[28]=258,Hn[258]=28;var Lr=Ir(Jn,0),Ad=Lr.b,Ar=Lr.r,Wn=new Ae(32768);for(ee=0;ee<32768;++ee)Oe=(ee&43690)>>1|(ee&21845)<<1,Oe=(Oe&52428)>>2|(Oe&13107)<<2,Oe=(Oe&61680)>>4|(Oe&3855)<<4,Wn[ee]=((Oe&65280)>>8|(Oe&255)<<8)>>1;var Oe,ee,Gt=(function(n,e,i){for(var s=n.length,a=0,c=new Ae(e);a<s;++a)n[a]&&++c[n[a]-1];var h=new Ae(e);for(a=1;a<e;++a)h[a]=h[a-1]+c[a-1]<<1;var d;if(i){d=new Ae(1<<e);var f=15-e;for(a=0;a<s;++a)if(n[a])for(var p=a<<4|n[a],_=e-n[a],y=h[n[a]-1]++<<_,x=y|(1<<_)-1;y<=x;++y)d[Wn[y]>>f]=p}else for(d=new Ae(s),a=0;a<s;++a)n[a]&&(d[a]=Wn[h[n[a]-1]++]>>15-n[a]);return d}),et=new pe(288);for(ee=0;ee<144;++ee)et[ee]=8;var ee;for(ee=144;ee<256;++ee)et[ee]=9;var ee;for(ee=256;ee<280;++ee)et[ee]=7;var ee;for(ee=280;ee<288;++ee)et[ee]=8;var ee,an=new pe(32);for(ee=0;ee<32;++ee)an[ee]=5;var ee,vl=Gt(et,9,0);var Ml=Gt(an,5,0);var Nr=function(n){return(n+7)/8|0},Dr=function(n,e,i){return(e==null||e<0)&&(e=0),(i==null||i>n.length)&&(i=n.length),new pe(n.subarray(e,i))};var Sl=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Pe=function(n,e,i){var s=new Error(e||Sl[n]);if(s.code=n,Error.captureStackTrace&&Error.captureStackTrace(s,Pe),!i)throw s;return s};var Be=function(n,e,i){i<<=e&7;var s=e/8|0;n[s]|=i,n[s+1]|=i>>8},Nt=function(n,e,i){i<<=e&7;var s=e/8|0;n[s]|=i,n[s+1]|=i>>8,n[s+2]|=i>>16},Vn=function(n,e){for(var i=[],s=0;s<n.length;++s)n[s]&&i.push({s,f:n[s]});var a=i.length,c=i.slice();if(!a)return{t:Or,l:0};if(a==1){var h=new pe(i[0].s+1);return h[i[0].s]=1,{t:h,l:1}}i.sort(function(D,I){return D.f-I.f}),i.push({s:-1,f:25001});var d=i[0],f=i[1],p=0,_=1,y=2;for(i[0]={s:-1,f:d.f+f.f,l:d,r:f};_!=a-1;)d=i[i[p].f<i[y].f?p++:y++],f=i[p!=_&&i[p].f<i[y].f?p++:y++],i[_++]={s:-1,f:d.f+f.f,l:d,r:f};for(var x=c[0].s,s=1;s<a;++s)c[s].s>x&&(x=c[s].s);var v=new Ae(x+1),b=Yn(i[_-1],v,0);if(b>e){var s=0,w=0,A=b-e,T=1<<A;for(c.sort(function(I,U){return v[U.s]-v[I.s]||I.f-U.f});s<a;++s){var F=c[s].s;if(v[F]>e)w+=T-(1<<b-v[F]),v[F]=e;else break}for(w>>=A;w>0;){var L=c[s].s;v[L]<e?w-=1<<e-v[L]++-1:++s}for(;s>=0&&w;--s){var z=c[s].s;v[z]==e&&(--v[z],++w)}b=e}return{t:new pe(v),l:b}},Yn=function(n,e,i){return n.s==-1?Math.max(Yn(n.l,e,i+1),Yn(n.r,e,i+1)):e[n.s]=i},Tr=function(n){for(var e=n.length;e&&!n[--e];);for(var i=new Ae(++e),s=0,a=n[0],c=1,h=function(f){i[s++]=f},d=1;d<=e;++d)if(n[d]==a&&d!=e)++c;else{if(!a&&c>2){for(;c>138;c-=138)h(32754);c>2&&(h(c>10?c-11<<5|28690:c-3<<5|12305),c=0)}else if(c>3){for(h(a),--c;c>6;c-=6)h(8304);c>2&&(h(c-3<<5|8208),c=0)}for(;c--;)h(a);c=1,a=n[d]}return{c:i.subarray(0,s),n:e}},Dt=function(n,e){for(var i=0,s=0;s<e.length;++s)i+=n[s]*e[s];return i},Gr=function(n,e,i){var s=i.length,a=Nr(e+2);n[a]=s&255,n[a+1]=s>>8,n[a+2]=n[a]^255,n[a+3]=n[a+1]^255;for(var c=0;c<s;++c)n[a+c+4]=i[c];return(a+4+s)*8},Pr=function(n,e,i,s,a,c,h,d,f,p,_){Be(e,_++,i),++a[256];for(var y=Vn(a,15),x=y.t,v=y.l,b=Vn(c,15),w=b.t,A=b.l,T=Tr(x),F=T.c,L=T.n,z=Tr(w),D=z.c,I=z.n,U=new Ae(19),B=0;B<F.length;++B)++U[F[B]&31];for(var B=0;B<D.length;++B)++U[D[B]&31];for(var k=Vn(U,7),Q=k.t,te=k.l,O=19;O>4&&!Q[Er[O-1]];--O);var R=p+5<<3,V=Dt(a,et)+Dt(c,an)+h,Y=Dt(a,x)+Dt(c,w)+h+14+3*O+Dt(U,Q)+2*U[16]+3*U[17]+7*U[18];if(f>=0&&R<=V&&R<=Y)return Gr(e,_,n.subarray(f,f+p));var ue,W,se,ae;if(Be(e,_,1+(Y<V)),_+=2,Y<V){ue=Gt(x,v,0),W=x,se=Gt(w,A,0),ae=w;var ie=Gt(Q,te,0);Be(e,_,L-257),Be(e,_+5,I-1),Be(e,_+10,O-4),_+=14;for(var B=0;B<O;++B)Be(e,_+3*B,Q[Er[B]]);_+=3*O;for(var he=[F,D],Qe=0;Qe<2;++Qe)for(var Xe=he[Qe],B=0;B<Xe.length;++B){var _e=Xe[B]&31;Be(e,_,ie[_e]),_+=Q[_e],_e>15&&(Be(e,_,Xe[B]>>5&127),_+=Xe[B]>>12)}}else ue=vl,W=et,se=Ml,ae=an;for(var B=0;B<d;++B){var ge=s[B];if(ge>255){var _e=ge>>18&31;Nt(e,_,ue[_e+257]),_+=W[_e+257],_e>7&&(Be(e,_,ge>>23&31),_+=qn[_e]);var Ve=ge&31;Nt(e,_,se[Ve]),_+=ae[Ve],Ve>3&&(Nt(e,_,ge>>5&8191),_+=Jn[Ve])}else Nt(e,_,ue[ge]),_+=W[ge]}return Nt(e,_,ue[256]),_+W[256]},bl=new Zn([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),Or=new pe(0),wl=function(n,e,i,s,a,c){var h=c.z||n.length,d=new pe(s+h+5*(1+Math.ceil(h/7e3))+a),f=d.subarray(s,d.length-a),p=c.l,_=(c.r||0)&7;if(e){_&&(f[0]=c.r>>3);for(var y=bl[e-1],x=y>>13,v=y&8191,b=(1<<i)-1,w=c.p||new Ae(32768),A=c.h||new Ae(b+1),T=Math.ceil(i/3),F=2*T,L=function(Rt){return(n[Rt]^n[Rt+1]<<T^n[Rt+2]<<F)&b},z=new Zn(25e3),D=new Ae(288),I=new Ae(32),U=0,B=0,k=c.i||0,Q=0,te=c.w||0,O=0;k+2<h;++k){var R=L(k),V=k&32767,Y=A[R];if(w[V]=Y,A[R]=V,te<=k){var ue=h-k;if((U>7e3||Q>24576)&&(ue>423||!p)){_=Pr(n,f,0,z,D,I,B,Q,O,k-O,_),Q=U=B=0,O=k;for(var W=0;W<286;++W)D[W]=0;for(var W=0;W<30;++W)I[W]=0}var se=2,ae=0,ie=v,he=V-Y&32767;if(ue>2&&R==L(k-he))for(var Qe=Math.min(x,ue)-1,Xe=Math.min(32767,k),_e=Math.min(258,ue);he<=Xe&&--ie&&V!=Y;){if(n[k+se]==n[k+se-he]){for(var ge=0;ge<_e&&n[k+ge]==n[k+ge-he];++ge);if(ge>se){if(se=ge,ae=he,ge>Qe)break;for(var Ve=Math.min(he,ge-2),nn=0,W=0;W<Ve;++W){var Ft=k-he+W&32767,kn=w[Ft],rn=Ft-kn&32767;rn>nn&&(nn=rn,Y=Ft)}}}V=Y,Y=w[V],he+=V-Y&32767}if(ae){z[Q++]=268435456|Hn[se]<<18|Ar[ae];var De=Hn[se]&31,sn=Ar[ae]&31;B+=qn[De]+Jn[sn],++D[257+De],++I[sn],te=k+se,++U}else z[Q++]=n[k],++D[n[k]]}}for(k=Math.max(k,te);k<h;++k)z[Q++]=n[k],++D[n[k]];_=Pr(n,f,p,z,D,I,B,Q,O,k-O,_),p||(c.r=_&7|f[_/8|0]<<3,_-=7,c.h=A,c.p=w,c.i=k,c.w=te)}else{for(var k=c.w||0;k<h+p;k+=65535){var It=k+65535;It>=h&&(f[_/8|0]=p,It=h),_=Gr(f,_+1,n.subarray(k,It))}c.i=h}return Dr(d,0,s+Nr(_)+a)},El=(function(){for(var n=new Int32Array(256),e=0;e<256;++e){for(var i=e,s=9;--s;)i=(i&1&&-306674912)^i>>>1;n[e]=i}return n})(),Al=function(){var n=-1;return{p:function(e){for(var i=n,s=0;s<e.length;++s)i=El[i&255^e[s]]^i>>>8;n=i},d:function(){return~n}}};var Tl=function(n,e,i,s,a){if(!a&&(a={l:1},e.dictionary)){var c=e.dictionary.subarray(-32768),h=new pe(c.length+n.length);h.set(c),h.set(n,c.length),n=h,a.w=c.length}return wl(n,e.level==null?6:e.level,e.mem==null?a.l?Math.ceil(Math.max(8,Math.min(13,Math.log(n.length)))*1.5):20:12+e.mem,i,s,a)},Pl=function(n,e){var i={};for(var s in n)i[s]=n[s];for(var s in e)i[s]=e[s];return i};var fe=function(n,e,i){for(;i;++e)n[e]=i,i>>>=8};var Cl=(function(){function n(e,i){if(typeof e=="function"&&(i=e,e={}),this.ondata=i,this.o=e||{},this.s={l:0,i:32768,w:32768,z:32768},this.b=new pe(98304),this.o.dictionary){var s=this.o.dictionary.subarray(-32768);this.b.set(s,32768-s.length),this.s.i=32768-s.length}}return n.prototype.p=function(e,i){this.ondata(Tl(e,this.o,0,0,this.s),i)},n.prototype.push=function(e,i){this.ondata||Pe(5),this.s.l&&Pe(4);var s=e.length+this.s.z;if(s>this.b.length){if(s>2*this.b.length-32768){var a=new pe(s&-32768);a.set(this.b.subarray(0,this.s.z)),this.b=a}var c=this.b.length-this.s.z;this.b.set(e.subarray(0,c),this.s.z),this.s.z=this.b.length,this.p(this.b,!1),this.b.set(this.b.subarray(-32768)),this.b.set(e.subarray(c),32768),this.s.z=e.length-c+32768,this.s.i=32766,this.s.w=32768}else this.b.set(e,this.s.z),this.s.z+=e.length;this.s.l=i&1,(this.s.z>this.s.w+8191||i)&&(this.p(this.b,i||!1),this.s.w=this.s.i,this.s.i-=2)},n.prototype.flush=function(){this.ondata||Pe(5),this.s.l&&Pe(4),this.p(this.b,!1),this.s.w=this.s.i,this.s.i-=2},n})();var Cr=typeof TextEncoder<"u"&&new TextEncoder,Fl=typeof TextDecoder<"u"&&new TextDecoder,Il=0;try{Fl.decode(Or,{stream:!0}),Il=1}catch{}function ln(n,e){if(e){for(var i=new pe(n.length),s=0;s<n.length;++s)i[s]=n.charCodeAt(s);return i}if(Cr)return Cr.encode(n);for(var a=n.length,c=new pe(n.length+(n.length>>1)),h=0,d=function(_){c[h++]=_},s=0;s<a;++s){if(h+5>c.length){var f=new pe(h+8+(a-s<<1));f.set(c),c=f}var p=n.charCodeAt(s);p<128||e?d(p):p<2048?(d(192|p>>6),d(128|p&63)):p>55295&&p<57344?(p=65536+(p&1047552)|n.charCodeAt(++s)&1023,d(240|p>>18),d(128|p>>12&63),d(128|p>>6&63),d(128|p&63)):(d(224|p>>12),d(128|p>>6&63),d(128|p&63))}return Dr(c,0,h)}var Rl=function(n){return n==1?3:n<6?2:n==9?1:0};var on=function(n){var e=0;if(n)for(var i in n){var s=n[i].length;s>65535&&Pe(9),e+=s+4}return e},Fr=function(n,e,i,s,a,c,h,d){var f=s.length,p=i.extra,_=d&&d.length,y=on(p);fe(n,e,h!=null?33639248:67324752),e+=4,h!=null&&(n[e++]=20,n[e++]=i.os),n[e]=20,e+=2,n[e++]=i.flag<<1|(c<0&&8),n[e++]=a&&8,n[e++]=i.compression&255,n[e++]=i.compression>>8;var x=new Date(i.mtime==null?Date.now():i.mtime),v=x.getFullYear()-1980;if((v<0||v>119)&&Pe(10),fe(n,e,v<<25|x.getMonth()+1<<21|x.getDate()<<16|x.getHours()<<11|x.getMinutes()<<5|x.getSeconds()>>1),e+=4,c!=-1&&(fe(n,e,i.crc),fe(n,e+4,c<0?-c-2:c),fe(n,e+8,i.size)),fe(n,e+12,f),fe(n,e+14,y),e+=16,h!=null&&(fe(n,e,_),fe(n,e+6,i.attrs),fe(n,e+10,h),e+=14),n.set(s,e),e+=f,y)for(var b in p){var w=p[b],A=w.length;fe(n,e,+b),fe(n,e+2,A),n.set(w,e+4),e+=4+A}return _&&(n.set(d,e),e+=_),e},Ll=function(n,e,i,s,a){fe(n,e,101010256),fe(n,e+8,i),fe(n,e+10,i),fe(n,e+12,s),fe(n,e+16,a)},ft=(function(){function n(e){this.filename=e,this.c=Al(),this.size=0,this.compression=0}return n.prototype.process=function(e,i){this.ondata(null,e,i)},n.prototype.push=function(e,i){this.ondata||Pe(5),this.c.p(e),this.size+=e.length,i&&(this.crc=this.c.d()),this.process(e,i||!1)},n})();var jn=(function(){function n(e,i){var s=this;i||(i={}),ft.call(this,e),this.d=new Cl(i,function(a,c){s.ondata(null,a,c)}),this.compression=8,this.flag=Rl(i.level)}return n.prototype.process=function(e,i){try{this.d.push(e,i)}catch(s){this.ondata(s,null,i)}},n.prototype.push=function(e,i){ft.prototype.push.call(this,e,i)},n})();var cn=(function(){function n(e){this.ondata=e,this.u=[],this.d=1}return n.prototype.add=function(e){var i=this;if(this.ondata||Pe(5),this.d&2)this.ondata(Pe(4+(this.d&1)*8,0,1),null,!1);else{var s=ln(e.filename),a=s.length,c=e.comment,h=c&&ln(c),d=a!=e.filename.length||h&&c.length!=h.length,f=a+on(e.extra)+30;a>65535&&this.ondata(Pe(11,0,1),null,!1);var p=new pe(f);Fr(p,0,e,s,d,-1);var _=[p],y=function(){for(var A=0,T=_;A<T.length;A++){var F=T[A];i.ondata(null,F,!1)}_=[]},x=this.d;this.d=0;var v=this.u.length,b=Pl(e,{f:s,u:d,o:h,t:function(){e.terminate&&e.terminate()},r:function(){if(y(),x){var A=i.u[v+1];A?A.r():i.d=1}x=1}}),w=0;e.ondata=function(A,T,F){if(A)i.ondata(A,T,F),i.terminate();else if(w+=T.length,_.push(T),F){var L=new pe(16);fe(L,0,134695760),fe(L,4,e.crc),fe(L,8,w),fe(L,12,e.size),_.push(L),b.c=w,b.b=f+w+16,b.crc=e.crc,b.size=e.size,x&&b.r(),x=1}else x&&y()},this.u.push(b)}},n.prototype.end=function(){var e=this;if(this.d&2){this.ondata(Pe(4+(this.d&1)*8,0,1),null,!0);return}this.d?this.e():this.u.push({r:function(){e.d&1&&(e.u.splice(-1,1),e.e())},t:function(){}}),this.d=3},n.prototype.e=function(){for(var e=0,i=0,s=0,a=0,c=this.u;a<c.length;a++){var h=c[a];s+=46+h.f.length+on(h.extra)+(h.o?h.o.length:0)}for(var d=new pe(s+22),f=0,p=this.u;f<p.length;f++){var h=p[f];Fr(d,e,h,h.f,h.u,-h.c-2,i,h.o),e+=46+h.f.length+on(h.extra)+(h.o?h.o.length:0),i+=h.b}Ll(d,e,this.u.length,s,i),this.ondata(null,d,!0),this.d=2},n.prototype.terminate=function(){for(var e=0,i=this.u;e<i.length;e++){var s=i[e];s.t()}this.d=2},n})();function Nl(n=import.meta.url,e=globalThis.document){let i=new URL(n);if(i.search)return i.search;let s=e?.querySelector?.('script[src^="app.js?"],script[src*="/app.js?"]');return s?.src?new URL(s.src,n).search:""}function Br(n,e=import.meta.url){let i=new URL(n,e);return i.search=Nl(e),i}function Ur(n,{timeout:e=6e4,idle:i=3e4}={}){let s,a,c,h,d=0,f=[];function p(){clearTimeout(c),a?.terminate(),a=null}function _(b,w,A){s===b&&(clearTimeout(h),s=null,b.signal?.removeEventListener("abort",b.abort),w?b.reject(w):b.resolve(A),x())}function y(b,w){s===b&&(p(),_(b,w))}function x(){if(s)return;if(clearTimeout(c),!f.length){a&&(c=setTimeout(p,i));return}let b=s=f.shift();try{if(!a){let A=a=n();A.onmessage=({data:T})=>{A!==a||!s||T.id!==s.id||(T.error?_(s,Object.assign(Error(T.error),{code:T.code,workerResponse:!0})):_(s,null,T.result))},A.onerror=T=>{A===a&&s&&(T.preventDefault?.(),y(s,Error(T.message||"\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u51E6\u7406\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F")))},A.onmessageerror=()=>{A===a&&s&&y(s,Error("\u51E6\u7406\u7D50\u679C\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F"))}}h=setTimeout(()=>y(b,Error("\u51E6\u7406\u6642\u9593\u306E\u4E0A\u9650\u3092\u8D85\u3048\u307E\u3057\u305F")),e);let w=b.prepare();a.postMessage({id:b.id,payload:w.payload},w.transfer||[])}catch(w){y(b,w)}}function v(b,{signal:w,priority:A=!1}={}){return new Promise((T,F)=>{let L={id:++d,prepare:b,signal:w,resolve:T,reject:F};if(L.abort=()=>{let z=w.reason||new DOMException("\u30AD\u30E3\u30F3\u30BB\u30EB","AbortError");if(s===L)y(L,z);else{let D=f.indexOf(L);D>=0&&f.splice(D,1),F(z)}},w?.aborted){L.abort();return}w?.addEventListener("abort",L.abort,{once:!0}),A?f.unshift(L):f.push(L),x()})}return{run:v}}function zr(n,e=import.meta.url){let i=Br(n,e);return new Worker(i,{type:"module"})}var Dl=()=>globalThis.performance?.now()??Date.now();function Gl({now:n=Dl,limit:e=120,threshold:i=200}={}){let s=!0,a=0,c=0,h=[],d=new Set,f=()=>{for(let x of d)x()};function p(){a++,h.length=0,f()}function _(x,v,b="done"){!s||!Number.isFinite(v)||v<0||v<8&&b==="done"||(h.push({id:++c,label:x,ms:v,slow:v>=i,state:b}),h.length>e&&h.shift(),f())}function y(x){if(!s)return()=>{};let v=n(),b=a,w=!1;return(A="done",T=x)=>{w||!s||a!==b||(w=!0,_(T,Math.max(0,n()-v),A))}}return{begin:y,record:_,clear:p,threshold:i,get enabled(){return s},setEnabled(x){s=!!x,a++,f()},list:()=>h.map(x=>({...x})).reverse(),subscribe(x){return d.add(x),()=>d.delete(x)}}}var Ol=Gl(),Bl=n=>Ol.begin(n);function Xr(n,e){let i=Bl(n);try{let s=e();return s?.then?s.then(a=>(i(),a),a=>{throw i(kr(a)),a}):(i(),s)}catch(s){throw i(kr(s)),s}}function kr(n){return n?.name==="AbortError"||n?.code==="cancelled"?"cancelled":"error"}var Ul=Ur(()=>zr("export-io-worker.js"),{timeout:24e4,idle:9e4});function un(n,e=!1){return typeof window<"u"&&typeof Worker=="function"&&(e||n.length>=12||n.reduce((i,s)=>i+(s.triangles?.length||0)+(s.brep?.length||0)/10,0)>=6e3)}function hn(n,e,i,s,a=()=>!0,c=!1){return Xr(n,async()=>{if(!un(i.parts,c))return s();let h=new AbortController,d=()=>{if(!a())throw Object.assign(Error("\u30E2\u30C7\u30EB\u304C\u5909\u66F4\u3055\u308C\u305F\u305F\u3081\u51FA\u529B\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002"),{code:"cancelled"})};d();let f=setInterval(()=>{a()||h.abort()},100);try{let p=await Ul.run(()=>({payload:{action:e,...i}}),{signal:h.signal});return d(),p}catch(p){if(d(),p.workerResponse||p.code==="cancelled")throw p;return s()}finally{clearInterval(f)}})}async function Vr(n,e=()=>!0){let i=[],s=!1,a=new cn((h,d,f)=>{if(h)throw h;i.push(d),s=f}),c=()=>{if(!e())throw Error("\u30E2\u30C7\u30EB\u304C\u5909\u66F4\u3055\u308C\u305F\u305F\u3081\u4E00\u62EC\u51FA\u529B\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002")};c();try{for(let{name:h,data:d}of n){c();let f=new ft(h);a.add(f);for(let p=0;p<d.size;p+=512*1024){let _=await d.slice(p,p+524288).arrayBuffer();c(),f.push(new Uint8Array(_),!1)}f.push(new Uint8Array(0),!0)}if(a.end(),!s)throw Error("\u30D7\u30EC\u30FC\u30C8\u306EZIP\u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002");return new Blob(i,{type:"application/zip"})}catch(h){throw a.terminate(),h}}var cs=1;var us=3;var oi=0,ai=1,li=2,ci=3,ui=4,hi=5,fi=6,di=7,hs=0,fs=1,ds=2;var Ni=1,Di=2,Gi=3,Oi=4,Bi=5,Ui=6,zi=7;var ps=300,ms=301,ki=302;var _s=306,pi=1e3,Bt=1001,mi=1002;var gs=1006;var ys=1008;var xs=1009;var vs=1023;var _n=2300,_i=2301,Kn=2302,Hr=2303,Wr=2400,Yr=2401,Zr=2402;var Xi="",Fe="srgb",gi="srgb-linear",yi="linear",mn="srgb";var Ut=2e3,qr=2001;function zl(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function xi(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}var Jr={},gn=null;function Ms(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let i=n[1];i&&i.isStackTrace?n[0]+=" "+i.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Se(...n){n=Ms(n);let e="THREE."+n.shift();if(gn)gn("warn",e,...n);else{let i=n[0];i&&i.isStackTrace?console.warn(i.getError(e)):console.warn(e,...n)}}function ye(...n){n=Ms(n);let e="THREE."+n.shift();if(gn)gn("error",e,...n);else{let i=n[0];i&&i.isStackTrace?console.error(i.getError(e)):console.error(e,...n)}}function yt(...n){let e=n.join(" ");e in Jr||(Jr[e]=!0,Se(...n))}var kl={[oi]:ai,[li]:fi,[ui]:di,[ci]:hi,[ai]:oi,[fi]:li,[di]:ui,[hi]:ci},zt=class{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});let s=this._listeners;s[e]===void 0&&(s[e]=[]),s[e].indexOf(i)===-1&&s[e].push(i)}hasEventListener(e,i){let s=this._listeners;return s===void 0?!1:s[e]!==void 0&&s[e].indexOf(i)!==-1}removeEventListener(e,i){let s=this._listeners;if(s===void 0)return;let a=s[e];if(a!==void 0){let c=a.indexOf(i);c!==-1&&a.splice(c,1)}}dispatchEvent(e){let i=this._listeners;if(i===void 0)return;let s=i[e.type];if(s!==void 0){e.target=this;let a=s.slice(0);for(let c=0,h=a.length;c<h;c++)a[c].call(this,e);e.target=null}}},ve=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Bd=Math.PI/180,Xl=180/Math.PI;function Vi(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(ve[n&255]+ve[n>>8&255]+ve[n>>16&255]+ve[n>>24&255]+"-"+ve[e&255]+ve[e>>8&255]+"-"+ve[e>>16&15|64]+ve[e>>24&255]+"-"+ve[i&63|128]+ve[i>>8&255]+"-"+ve[i>>16&255]+ve[i>>24&255]+ve[s&255]+ve[s>>8&255]+ve[s>>16&255]+ve[s>>24&255]).toLowerCase()}function $(n,e,i){return Math.max(e,Math.min(i,n))}function Vl(n,e){return(n%e+e)%e}function $n(n,e,i){return(1-i)*n+i*e}var Ne=class n{static{n.prototype.isVector2=!0}constructor(e=0,i=0){this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let i=this.x,s=this.y,a=e.elements;return this.x=a[0]*i+a[3]*s+a[6],this.y=a[1]*i+a[4]*s+a[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=$(this.x,e.x,i.x),this.y=$(this.y,e.y,i.y),this}clampScalar(e,i){return this.x=$(this.x,e,i),this.y=$(this.y,e,i),this}clampLength(e,i){let s=this.length();return this.divideScalar(s||1).multiplyScalar($(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;let s=this.dot(e)/i;return Math.acos($(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let i=this.x-e.x,s=this.y-e.y;return i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){let s=Math.cos(i),a=Math.sin(i),c=this.x-e.x,h=this.y-e.y;return this.x=c*s-h*a+e.x,this.y=c*a+h*s+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ye=class{constructor(e=0,i=0,s=0,a=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=s,this._w=a}static slerpFlat(e,i,s,a,c,h,d){let f=s[a+0],p=s[a+1],_=s[a+2],y=s[a+3],x=c[h+0],v=c[h+1],b=c[h+2],w=c[h+3];if(y!==w||f!==x||p!==v||_!==b){let A=f*x+p*v+_*b+y*w;A<0&&(x=-x,v=-v,b=-b,w=-w,A=-A);let T=1-d;if(A<.9995){let F=Math.acos(A),L=Math.sin(F);T=Math.sin(T*F)/L,d=Math.sin(d*F)/L,f=f*T+x*d,p=p*T+v*d,_=_*T+b*d,y=y*T+w*d}else{f=f*T+x*d,p=p*T+v*d,_=_*T+b*d,y=y*T+w*d;let F=1/Math.sqrt(f*f+p*p+_*_+y*y);f*=F,p*=F,_*=F,y*=F}}e[i]=f,e[i+1]=p,e[i+2]=_,e[i+3]=y}static multiplyQuaternionsFlat(e,i,s,a,c,h){let d=s[a],f=s[a+1],p=s[a+2],_=s[a+3],y=c[h],x=c[h+1],v=c[h+2],b=c[h+3];return e[i]=d*b+_*y+f*v-p*x,e[i+1]=f*b+_*x+p*y-d*v,e[i+2]=p*b+_*v+d*x-f*y,e[i+3]=_*b-d*y-f*x-p*v,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,s,a){return this._x=e,this._y=i,this._z=s,this._w=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){let s=e._x,a=e._y,c=e._z,h=e._order,d=Math.cos,f=Math.sin,p=d(s/2),_=d(a/2),y=d(c/2),x=f(s/2),v=f(a/2),b=f(c/2);switch(h){case"XYZ":this._x=x*_*y+p*v*b,this._y=p*v*y-x*_*b,this._z=p*_*b+x*v*y,this._w=p*_*y-x*v*b;break;case"YXZ":this._x=x*_*y+p*v*b,this._y=p*v*y-x*_*b,this._z=p*_*b-x*v*y,this._w=p*_*y+x*v*b;break;case"ZXY":this._x=x*_*y-p*v*b,this._y=p*v*y+x*_*b,this._z=p*_*b+x*v*y,this._w=p*_*y-x*v*b;break;case"ZYX":this._x=x*_*y-p*v*b,this._y=p*v*y+x*_*b,this._z=p*_*b-x*v*y,this._w=p*_*y+x*v*b;break;case"YZX":this._x=x*_*y+p*v*b,this._y=p*v*y+x*_*b,this._z=p*_*b-x*v*y,this._w=p*_*y-x*v*b;break;case"XZY":this._x=x*_*y-p*v*b,this._y=p*v*y-x*_*b,this._z=p*_*b+x*v*y,this._w=p*_*y+x*v*b;break;default:Se("Quaternion: .setFromEuler() encountered an unknown order: "+h)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){let s=i/2,a=Math.sin(s);return this._x=e.x*a,this._y=e.y*a,this._z=e.z*a,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(e){let i=e.elements,s=i[0],a=i[4],c=i[8],h=i[1],d=i[5],f=i[9],p=i[2],_=i[6],y=i[10],x=s+d+y;if(x>0){let v=.5/Math.sqrt(x+1);this._w=.25/v,this._x=(_-f)*v,this._y=(c-p)*v,this._z=(h-a)*v}else if(s>d&&s>y){let v=2*Math.sqrt(1+s-d-y);this._w=(_-f)/v,this._x=.25*v,this._y=(a+h)/v,this._z=(c+p)/v}else if(d>y){let v=2*Math.sqrt(1+d-s-y);this._w=(c-p)/v,this._x=(a+h)/v,this._y=.25*v,this._z=(f+_)/v}else{let v=2*Math.sqrt(1+y-s-d);this._w=(h-a)/v,this._x=(c+p)/v,this._y=(f+_)/v,this._z=.25*v}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let s=e.dot(i)+1;return s<1e-8?(s=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=s):(this._x=0,this._y=-e.z,this._z=e.y,this._w=s)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=s),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($(this.dot(e),-1,1)))}rotateTowards(e,i){let s=this.angleTo(e);if(s===0)return this;let a=Math.min(1,i/s);return this.slerp(e,a),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){let s=e._x,a=e._y,c=e._z,h=e._w,d=i._x,f=i._y,p=i._z,_=i._w;return this._x=s*_+h*d+a*p-c*f,this._y=a*_+h*f+c*d-s*p,this._z=c*_+h*p+s*f-a*d,this._w=h*_-s*d-a*f-c*p,this._onChangeCallback(),this}slerp(e,i){let s=e._x,a=e._y,c=e._z,h=e._w,d=this.dot(e);d<0&&(s=-s,a=-a,c=-c,h=-h,d=-d);let f=1-i;if(d<.9995){let p=Math.acos(d),_=Math.sin(p);f=Math.sin(f*p)/_,i=Math.sin(i*p)/_,this._x=this._x*f+s*i,this._y=this._y*f+a*i,this._z=this._z*f+c*i,this._w=this._w*f+h*i,this._onChangeCallback()}else this._x=this._x*f+s*i,this._y=this._y*f+a*i,this._z=this._z*f+c*i,this._w=this._w*f+h*i,this.normalize();return this}slerpQuaternions(e,i,s){return this.copy(e).slerp(i,s)}random(){let e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),s=Math.random(),a=Math.sqrt(1-s),c=Math.sqrt(s);return this.set(a*Math.sin(e),a*Math.cos(e),c*Math.sin(i),c*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class n{static{n.prototype.isVector3=!0}constructor(e=0,i=0,s=0){this.x=e,this.y=i,this.z=s}set(e,i,s){return s===void 0&&(s=this.z),this.x=e,this.y=i,this.z=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(jr.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(jr.setFromAxisAngle(e,i))}applyMatrix3(e){let i=this.x,s=this.y,a=this.z,c=e.elements;return this.x=c[0]*i+c[3]*s+c[6]*a,this.y=c[1]*i+c[4]*s+c[7]*a,this.z=c[2]*i+c[5]*s+c[8]*a,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let i=this.x,s=this.y,a=this.z,c=e.elements,h=1/(c[3]*i+c[7]*s+c[11]*a+c[15]);return this.x=(c[0]*i+c[4]*s+c[8]*a+c[12])*h,this.y=(c[1]*i+c[5]*s+c[9]*a+c[13])*h,this.z=(c[2]*i+c[6]*s+c[10]*a+c[14])*h,this}applyQuaternion(e){let i=this.x,s=this.y,a=this.z,c=e.x,h=e.y,d=e.z,f=e.w,p=2*(h*a-d*s),_=2*(d*i-c*a),y=2*(c*s-h*i);return this.x=i+f*p+h*y-d*_,this.y=s+f*_+d*p-c*y,this.z=a+f*y+c*_-h*p,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let i=this.x,s=this.y,a=this.z,c=e.elements;return this.x=c[0]*i+c[4]*s+c[8]*a,this.y=c[1]*i+c[5]*s+c[9]*a,this.z=c[2]*i+c[6]*s+c[10]*a,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=$(this.x,e.x,i.x),this.y=$(this.y,e.y,i.y),this.z=$(this.z,e.z,i.z),this}clampScalar(e,i){return this.x=$(this.x,e,i),this.y=$(this.y,e,i),this.z=$(this.z,e,i),this}clampLength(e,i){let s=this.length();return this.divideScalar(s||1).multiplyScalar($(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){let s=e.x,a=e.y,c=e.z,h=i.x,d=i.y,f=i.z;return this.x=a*f-c*d,this.y=c*h-s*f,this.z=s*d-a*h,this}projectOnVector(e){let i=e.lengthSq();if(i===0)return this.set(0,0,0);let s=e.dot(this)/i;return this.copy(e).multiplyScalar(s)}projectOnPlane(e){return Qn.copy(this).projectOnVector(e),this.sub(Qn)}reflect(e){return this.sub(Qn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;let s=this.dot(e)/i;return Math.acos($(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let i=this.x-e.x,s=this.y-e.y,a=this.z-e.z;return i*i+s*s+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,s){let a=Math.sin(i)*e;return this.x=a*Math.sin(s),this.y=Math.cos(i)*e,this.z=a*Math.cos(s),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,s){return this.x=e*Math.sin(i),this.y=s,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){let i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){let i=this.setFromMatrixColumn(e,0).length(),s=this.setFromMatrixColumn(e,1).length(),a=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=s,this.z=a,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,i=Math.random()*2-1,s=Math.sqrt(1-i*i);return this.x=s*Math.cos(e),this.y=i,this.z=s*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Qn=new H,jr=new Ye,Z=class n{static{n.prototype.isMatrix3=!0}constructor(e,i,s,a,c,h,d,f,p){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,s,a,c,h,d,f,p)}set(e,i,s,a,c,h,d,f,p){let _=this.elements;return _[0]=e,_[1]=a,_[2]=d,_[3]=i,_[4]=c,_[5]=f,_[6]=s,_[7]=h,_[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],this}extractBasis(e,i,s){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){let s=e.elements,a=i.elements,c=this.elements,h=s[0],d=s[3],f=s[6],p=s[1],_=s[4],y=s[7],x=s[2],v=s[5],b=s[8],w=a[0],A=a[3],T=a[6],F=a[1],L=a[4],z=a[7],D=a[2],I=a[5],U=a[8];return c[0]=h*w+d*F+f*D,c[3]=h*A+d*L+f*I,c[6]=h*T+d*z+f*U,c[1]=p*w+_*F+y*D,c[4]=p*A+_*L+y*I,c[7]=p*T+_*z+y*U,c[2]=x*w+v*F+b*D,c[5]=x*A+v*L+b*I,c[8]=x*T+v*z+b*U,this}multiplyScalar(e){let i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){let e=this.elements,i=e[0],s=e[1],a=e[2],c=e[3],h=e[4],d=e[5],f=e[6],p=e[7],_=e[8];return i*h*_-i*d*p-s*c*_+s*d*f+a*c*p-a*h*f}invert(){let e=this.elements,i=e[0],s=e[1],a=e[2],c=e[3],h=e[4],d=e[5],f=e[6],p=e[7],_=e[8],y=_*h-d*p,x=d*f-_*c,v=p*c-h*f,b=i*y+s*x+a*v;if(b===0)return this.set(0,0,0,0,0,0,0,0,0);let w=1/b;return e[0]=y*w,e[1]=(a*p-_*s)*w,e[2]=(d*s-a*h)*w,e[3]=x*w,e[4]=(_*i-a*f)*w,e[5]=(a*c-d*i)*w,e[6]=v*w,e[7]=(s*f-p*i)*w,e[8]=(h*i-s*c)*w,this}transpose(){let e,i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,s,a,c,h,d){let f=Math.cos(c),p=Math.sin(c);return this.set(s*f,s*p,-s*(f*h+p*d)+h+e,-a*p,a*f,-a*(-p*h+f*d)+d+i,0,0,1),this}scale(e,i){return yt("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ei.makeScale(e,i)),this}rotate(e){return yt("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ei.makeRotation(-e)),this}translate(e,i){return yt("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ei.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){let i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,s,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){let i=this.elements,s=e.elements;for(let a=0;a<9;a++)if(i[a]!==s[a])return!1;return!0}fromArray(e,i=0){for(let s=0;s<9;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){let s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ei=new Z,Kr=new Z().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$r=new Z().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Hl(){let n={enabled:!0,workingColorSpace:gi,spaces:{},convert:function(a,c,h){return this.enabled===!1||c===h||!c||!h||(this.spaces[c].transfer===mn&&(a.r=ze(a.r),a.g=ze(a.g),a.b=ze(a.b)),this.spaces[c].primaries!==this.spaces[h].primaries&&(a.applyMatrix3(this.spaces[c].toXYZ),a.applyMatrix3(this.spaces[h].fromXYZ)),this.spaces[h].transfer===mn&&(a.r=xt(a.r),a.g=xt(a.g),a.b=xt(a.b))),a},workingToColorSpace:function(a,c){return this.convert(a,this.workingColorSpace,c)},colorSpaceToWorking:function(a,c){return this.convert(a,c,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===Xi?yi:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,c=this.workingColorSpace){return a.fromArray(this.spaces[c].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,c,h){return a.copy(this.spaces[c].toXYZ).multiply(this.spaces[h].fromXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(a,c){return yt("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(a,c)},toWorkingColorSpace:function(a,c){return yt("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(a,c)}},e=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],s=[.3127,.329];return n.define({[gi]:{primaries:e,whitePoint:s,transfer:yi,toXYZ:Kr,fromXYZ:$r,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:Fe},outputColorSpaceConfig:{drawingBufferColorSpace:Fe}},[Fe]:{primaries:e,whitePoint:s,transfer:mn,toXYZ:Kr,fromXYZ:$r,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:Fe}}}),n}var Ce=Hl();function ze(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function xt(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var dt,vi=class{static getDataURL(e,i="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let s;if(e instanceof HTMLCanvasElement)s=e;else{dt===void 0&&(dt=xi("canvas")),dt.width=e.width,dt.height=e.height;let a=dt.getContext("2d");e instanceof ImageData?a.putImageData(e,0,0):a.drawImage(e,0,0,e.width,e.height),s=dt}return s.toDataURL(i)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let i=xi("canvas");i.width=e.width,i.height=e.height;let s=i.getContext("2d");s.drawImage(e,0,0,e.width,e.height);let a=s.getImageData(0,0,e.width,e.height),c=a.data;for(let h=0;h<c.length;h++)c[h]=ze(c[h]/255)*255;return s.putImageData(a,0,0),i}else if(e.data){let i=e.data.slice(0);for(let s=0;s<i.length;s++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[s]=Math.floor(ze(i[s]/255)*255):i[s]=ze(i[s]);return{data:i,width:e.width,height:e.height}}else return Se("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Wl=0,Mi=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Wl++}),this.uuid=Vi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let i=this.data;return typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement?e.set(i.videoWidth,i.videoHeight,0):typeof VideoFrame<"u"&&i instanceof VideoFrame?e.set(i.displayWidth,i.displayHeight,0):i!==null?e.set(i.width,i.height,i.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let s={uuid:this.uuid,url:""},a=this.data;if(a!==null){let c;if(Array.isArray(a)){c=[];for(let h=0,d=a.length;h<d;h++)a[h].isDataTexture?c.push(ti(a[h].image)):c.push(ti(a[h]))}else c=ti(a);s.url=c}return i||(e.images[this.uuid]=s),s}};function ti(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?vi.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Se("Texture: Unable to serialize Texture."),{})}var Yl=0,ni=new H,vt=class n extends zt{constructor(e=n.DEFAULT_IMAGE,i=n.DEFAULT_MAPPING,s=Bt,a=Bt,c=gs,h=ys,d=vs,f=xs,p=n.DEFAULT_ANISOTROPY,_=Xi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Yl++}),this.uuid=Vi(),this.name="",this.source=new Mi(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=s,this.wrapT=a,this.magFilter=c,this.minFilter=h,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new Ne(0,0),this.repeat=new Ne(1,1),this.center=new Ne(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Z,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=_,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(ni).x}get height(){return this.source.getSize(ni).y}get depth(){return this.source.getSize(ni).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let i in e){let s=e[i];if(s===void 0){Se(`Texture.setValues(): parameter '${i}' has value of undefined.`);continue}let a=this[i];if(a===void 0){Se(`Texture.setValues(): property '${i}' does not exist.`);continue}a&&s&&a.isVector2&&s.isVector2||a&&s&&a.isVector3&&s.isVector3||a&&s&&a.isMatrix3&&s.isMatrix3?a.copy(s):this[i]=s}}toJSON(e){let i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),i||(e.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ps)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case pi:e.x=e.x-Math.floor(e.x);break;case Bt:e.x=e.x<0?0:1;break;case mi:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case pi:e.y=e.y-Math.floor(e.y);break;case Bt:e.y=e.y<0?0:1;break;case mi:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};vt.DEFAULT_IMAGE=null;vt.DEFAULT_MAPPING=ps;vt.DEFAULT_ANISOTROPY=1;var Si=class n{static{n.prototype.isVector4=!0}constructor(e=0,i=0,s=0,a=1){this.x=e,this.y=i,this.z=s,this.w=a}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,s,a){return this.x=e,this.y=i,this.z=s,this.w=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let i=this.x,s=this.y,a=this.z,c=this.w,h=e.elements;return this.x=h[0]*i+h[4]*s+h[8]*a+h[12]*c,this.y=h[1]*i+h[5]*s+h[9]*a+h[13]*c,this.z=h[2]*i+h[6]*s+h[10]*a+h[14]*c,this.w=h[3]*i+h[7]*s+h[11]*a+h[15]*c,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,s,a,c,f=e.elements,p=f[0],_=f[4],y=f[8],x=f[1],v=f[5],b=f[9],w=f[2],A=f[6],T=f[10];if(Math.abs(_-x)<.01&&Math.abs(y-w)<.01&&Math.abs(b-A)<.01){if(Math.abs(_+x)<.1&&Math.abs(y+w)<.1&&Math.abs(b+A)<.1&&Math.abs(p+v+T-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;let L=(p+1)/2,z=(v+1)/2,D=(T+1)/2,I=(_+x)/4,U=(y+w)/4,B=(b+A)/4;return L>z&&L>D?L<.01?(s=0,a=.707106781,c=.707106781):(s=Math.sqrt(L),a=I/s,c=U/s):z>D?z<.01?(s=.707106781,a=0,c=.707106781):(a=Math.sqrt(z),s=I/a,c=B/a):D<.01?(s=.707106781,a=.707106781,c=0):(c=Math.sqrt(D),s=U/c,a=B/c),this.set(s,a,c,i),this}let F=Math.sqrt((A-b)*(A-b)+(y-w)*(y-w)+(x-_)*(x-_));return Math.abs(F)<.001&&(F=1),this.x=(A-b)/F,this.y=(y-w)/F,this.z=(x-_)/F,this.w=Math.acos((p+v+T-1)/2),this}setFromMatrixPosition(e){let i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=$(this.x,e.x,i.x),this.y=$(this.y,e.y,i.y),this.z=$(this.z,e.z,i.z),this.w=$(this.w,e.w,i.w),this}clampScalar(e,i){return this.x=$(this.x,e,i),this.y=$(this.y,e,i),this.z=$(this.z,e,i),this.w=$(this.w,e,i),this}clampLength(e,i){let s=this.length();return this.divideScalar(s||1).multiplyScalar($(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this.w=e.w+(i.w-e.w)*s,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var me=class n{static{n.prototype.isMatrix4=!0}constructor(e,i,s,a,c,h,d,f,p,_,y,x,v,b,w,A){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,s,a,c,h,d,f,p,_,y,x,v,b,w,A)}set(e,i,s,a,c,h,d,f,p,_,y,x,v,b,w,A){let T=this.elements;return T[0]=e,T[4]=i,T[8]=s,T[12]=a,T[1]=c,T[5]=h,T[9]=d,T[13]=f,T[2]=p,T[6]=_,T[10]=y,T[14]=x,T[3]=v,T[7]=b,T[11]=w,T[15]=A,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],i[9]=s[9],i[10]=s[10],i[11]=s[11],i[12]=s[12],i[13]=s[13],i[14]=s[14],i[15]=s[15],this}copyPosition(e){let i=this.elements,s=e.elements;return i[12]=s[12],i[13]=s[13],i[14]=s[14],this}setFromMatrix3(e){let i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,s){return this.determinantAffine()===0?(e.set(1,0,0),i.set(0,1,0),s.set(0,0,1),this):(e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this)}makeBasis(e,i,s){return this.set(e.x,i.x,s.x,0,e.y,i.y,s.y,0,e.z,i.z,s.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let i=this.elements,s=e.elements,a=1/pt.setFromMatrixColumn(e,0).length(),c=1/pt.setFromMatrixColumn(e,1).length(),h=1/pt.setFromMatrixColumn(e,2).length();return i[0]=s[0]*a,i[1]=s[1]*a,i[2]=s[2]*a,i[3]=0,i[4]=s[4]*c,i[5]=s[5]*c,i[6]=s[6]*c,i[7]=0,i[8]=s[8]*h,i[9]=s[9]*h,i[10]=s[10]*h,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){let i=this.elements,s=e.x,a=e.y,c=e.z,h=Math.cos(s),d=Math.sin(s),f=Math.cos(a),p=Math.sin(a),_=Math.cos(c),y=Math.sin(c);if(e.order==="XYZ"){let x=h*_,v=h*y,b=d*_,w=d*y;i[0]=f*_,i[4]=-f*y,i[8]=p,i[1]=v+b*p,i[5]=x-w*p,i[9]=-d*f,i[2]=w-x*p,i[6]=b+v*p,i[10]=h*f}else if(e.order==="YXZ"){let x=f*_,v=f*y,b=p*_,w=p*y;i[0]=x+w*d,i[4]=b*d-v,i[8]=h*p,i[1]=h*y,i[5]=h*_,i[9]=-d,i[2]=v*d-b,i[6]=w+x*d,i[10]=h*f}else if(e.order==="ZXY"){let x=f*_,v=f*y,b=p*_,w=p*y;i[0]=x-w*d,i[4]=-h*y,i[8]=b+v*d,i[1]=v+b*d,i[5]=h*_,i[9]=w-x*d,i[2]=-h*p,i[6]=d,i[10]=h*f}else if(e.order==="ZYX"){let x=h*_,v=h*y,b=d*_,w=d*y;i[0]=f*_,i[4]=b*p-v,i[8]=x*p+w,i[1]=f*y,i[5]=w*p+x,i[9]=v*p-b,i[2]=-p,i[6]=d*f,i[10]=h*f}else if(e.order==="YZX"){let x=h*f,v=h*p,b=d*f,w=d*p;i[0]=f*_,i[4]=w-x*y,i[8]=b*y+v,i[1]=y,i[5]=h*_,i[9]=-d*_,i[2]=-p*_,i[6]=v*y+b,i[10]=x-w*y}else if(e.order==="XZY"){let x=h*f,v=h*p,b=d*f,w=d*p;i[0]=f*_,i[4]=-y,i[8]=p*_,i[1]=x*y+w,i[5]=h*_,i[9]=v*y-b,i[2]=b*y-v,i[6]=d*_,i[10]=w*y+x}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Zl,e,ql)}lookAt(e,i,s){let a=this.elements;return Te.subVectors(e,i),Te.lengthSq()===0&&(Te.z=1),Te.normalize(),He.crossVectors(s,Te),He.lengthSq()===0&&(Math.abs(s.z)===1?Te.x+=1e-4:Te.z+=1e-4,Te.normalize(),He.crossVectors(s,Te)),He.normalize(),fn.crossVectors(Te,He),a[0]=He.x,a[4]=fn.x,a[8]=Te.x,a[1]=He.y,a[5]=fn.y,a[9]=Te.y,a[2]=He.z,a[6]=fn.z,a[10]=Te.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){let s=e.elements,a=i.elements,c=this.elements,h=s[0],d=s[4],f=s[8],p=s[12],_=s[1],y=s[5],x=s[9],v=s[13],b=s[2],w=s[6],A=s[10],T=s[14],F=s[3],L=s[7],z=s[11],D=s[15],I=a[0],U=a[4],B=a[8],k=a[12],Q=a[1],te=a[5],O=a[9],R=a[13],V=a[2],Y=a[6],ue=a[10],W=a[14],se=a[3],ae=a[7],ie=a[11],he=a[15];return c[0]=h*I+d*Q+f*V+p*se,c[4]=h*U+d*te+f*Y+p*ae,c[8]=h*B+d*O+f*ue+p*ie,c[12]=h*k+d*R+f*W+p*he,c[1]=_*I+y*Q+x*V+v*se,c[5]=_*U+y*te+x*Y+v*ae,c[9]=_*B+y*O+x*ue+v*ie,c[13]=_*k+y*R+x*W+v*he,c[2]=b*I+w*Q+A*V+T*se,c[6]=b*U+w*te+A*Y+T*ae,c[10]=b*B+w*O+A*ue+T*ie,c[14]=b*k+w*R+A*W+T*he,c[3]=F*I+L*Q+z*V+D*se,c[7]=F*U+L*te+z*Y+D*ae,c[11]=F*B+L*O+z*ue+D*ie,c[15]=F*k+L*R+z*W+D*he,this}multiplyScalar(e){let i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){let e=this.elements,i=e[0],s=e[4],a=e[8],c=e[12],h=e[1],d=e[5],f=e[9],p=e[13],_=e[2],y=e[6],x=e[10],v=e[14],b=e[3],w=e[7],A=e[11],T=e[15],F=f*v-p*x,L=d*v-p*y,z=d*x-f*y,D=h*v-p*_,I=h*x-f*_,U=h*y-d*_;return i*(w*F-A*L+T*z)-s*(b*F-A*D+T*I)+a*(b*L-w*D+T*U)-c*(b*z-w*I+A*U)}determinantAffine(){let e=this.elements,i=e[0],s=e[4],a=e[8],c=e[1],h=e[5],d=e[9],f=e[2],p=e[6],_=e[10];return i*(h*_-d*p)-s*(c*_-d*f)+a*(c*p-h*f)}transpose(){let e=this.elements,i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,s){let a=this.elements;return e.isVector3?(a[12]=e.x,a[13]=e.y,a[14]=e.z):(a[12]=e,a[13]=i,a[14]=s),this}invert(){let e=this.elements,i=e[0],s=e[1],a=e[2],c=e[3],h=e[4],d=e[5],f=e[6],p=e[7],_=e[8],y=e[9],x=e[10],v=e[11],b=e[12],w=e[13],A=e[14],T=e[15],F=i*d-s*h,L=i*f-a*h,z=i*p-c*h,D=s*f-a*d,I=s*p-c*d,U=a*p-c*f,B=_*w-y*b,k=_*A-x*b,Q=_*T-v*b,te=y*A-x*w,O=y*T-v*w,R=x*T-v*A,V=F*R-L*O+z*te+D*Q-I*k+U*B;if(V===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let Y=1/V;return e[0]=(d*R-f*O+p*te)*Y,e[1]=(a*O-s*R-c*te)*Y,e[2]=(w*U-A*I+T*D)*Y,e[3]=(x*I-y*U-v*D)*Y,e[4]=(f*Q-h*R-p*k)*Y,e[5]=(i*R-a*Q+c*k)*Y,e[6]=(A*z-b*U-T*L)*Y,e[7]=(_*U-x*z+v*L)*Y,e[8]=(h*O-d*Q+p*B)*Y,e[9]=(s*Q-i*O-c*B)*Y,e[10]=(b*I-w*z+T*F)*Y,e[11]=(y*z-_*I-v*F)*Y,e[12]=(d*k-h*te-f*B)*Y,e[13]=(i*te-s*k+a*B)*Y,e[14]=(w*L-b*D-A*F)*Y,e[15]=(_*D-y*L+x*F)*Y,this}scale(e){let i=this.elements,s=e.x,a=e.y,c=e.z;return i[0]*=s,i[4]*=a,i[8]*=c,i[1]*=s,i[5]*=a,i[9]*=c,i[2]*=s,i[6]*=a,i[10]*=c,i[3]*=s,i[7]*=a,i[11]*=c,this}getMaxScaleOnAxis(){let e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],s=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],a=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,s,a))}makeTranslation(e,i,s){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,s,0,0,0,1),this}makeRotationX(e){let i=Math.cos(e),s=Math.sin(e);return this.set(1,0,0,0,0,i,-s,0,0,s,i,0,0,0,0,1),this}makeRotationY(e){let i=Math.cos(e),s=Math.sin(e);return this.set(i,0,s,0,0,1,0,0,-s,0,i,0,0,0,0,1),this}makeRotationZ(e){let i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,0,s,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){let s=Math.cos(i),a=Math.sin(i),c=1-s,h=e.x,d=e.y,f=e.z,p=c*h,_=c*d;return this.set(p*h+s,p*d-a*f,p*f+a*d,0,p*d+a*f,_*d+s,_*f-a*h,0,p*f-a*d,_*f+a*h,c*f*f+s,0,0,0,0,1),this}makeScale(e,i,s){return this.set(e,0,0,0,0,i,0,0,0,0,s,0,0,0,0,1),this}makeShear(e,i,s,a,c,h){return this.set(1,s,c,0,e,1,h,0,i,a,1,0,0,0,0,1),this}compose(e,i,s){let a=this.elements,c=i._x,h=i._y,d=i._z,f=i._w,p=c+c,_=h+h,y=d+d,x=c*p,v=c*_,b=c*y,w=h*_,A=h*y,T=d*y,F=f*p,L=f*_,z=f*y,D=s.x,I=s.y,U=s.z;return a[0]=(1-(w+T))*D,a[1]=(v+z)*D,a[2]=(b-L)*D,a[3]=0,a[4]=(v-z)*I,a[5]=(1-(x+T))*I,a[6]=(A+F)*I,a[7]=0,a[8]=(b+L)*U,a[9]=(A-F)*U,a[10]=(1-(x+w))*U,a[11]=0,a[12]=e.x,a[13]=e.y,a[14]=e.z,a[15]=1,this}decompose(e,i,s){let a=this.elements;e.x=a[12],e.y=a[13],e.z=a[14];let c=this.determinantAffine();if(c===0)return s.set(1,1,1),i.identity(),this;let h=pt.set(a[0],a[1],a[2]).length(),d=pt.set(a[4],a[5],a[6]).length(),f=pt.set(a[8],a[9],a[10]).length();c<0&&(h=-h),Le.copy(this);let p=1/h,_=1/d,y=1/f;return Le.elements[0]*=p,Le.elements[1]*=p,Le.elements[2]*=p,Le.elements[4]*=_,Le.elements[5]*=_,Le.elements[6]*=_,Le.elements[8]*=y,Le.elements[9]*=y,Le.elements[10]*=y,i.setFromRotationMatrix(Le),s.x=h,s.y=d,s.z=f,this}makePerspective(e,i,s,a,c,h,d=Ut,f=!1){let p=this.elements,_=2*c/(i-e),y=2*c/(s-a),x=(i+e)/(i-e),v=(s+a)/(s-a),b,w;if(f)b=c/(h-c),w=h*c/(h-c);else if(d===Ut)b=-(h+c)/(h-c),w=-2*h*c/(h-c);else if(d===qr)b=-h/(h-c),w=-h*c/(h-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=_,p[4]=0,p[8]=x,p[12]=0,p[1]=0,p[5]=y,p[9]=v,p[13]=0,p[2]=0,p[6]=0,p[10]=b,p[14]=w,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,s,a,c,h,d=Ut,f=!1){let p=this.elements,_=2/(i-e),y=2/(s-a),x=-(i+e)/(i-e),v=-(s+a)/(s-a),b,w;if(f)b=1/(h-c),w=h/(h-c);else if(d===Ut)b=-2/(h-c),w=-(h+c)/(h-c);else if(d===qr)b=-1/(h-c),w=-c/(h-c);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=_,p[4]=0,p[8]=0,p[12]=x,p[1]=0,p[5]=y,p[9]=0,p[13]=v,p[2]=0,p[6]=0,p[10]=b,p[14]=w,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){let i=this.elements,s=e.elements;for(let a=0;a<16;a++)if(i[a]!==s[a])return!1;return!0}fromArray(e,i=0){for(let s=0;s<16;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){let s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e[i+9]=s[9],e[i+10]=s[10],e[i+11]=s[11],e[i+12]=s[12],e[i+13]=s[13],e[i+14]=s[14],e[i+15]=s[15],e}},pt=new H,Le=new me,Zl=new H(0,0,0),ql=new H(1,1,1),He=new H,fn=new H,Te=new H,Qr=new me,es=new Ye,yn=class n{constructor(e=0,i=0,s=0,a=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=s,this._order=a}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,s,a=this._order){return this._x=e,this._y=i,this._z=s,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,s=!0){let a=e.elements,c=a[0],h=a[4],d=a[8],f=a[1],p=a[5],_=a[9],y=a[2],x=a[6],v=a[10];switch(i){case"XYZ":this._y=Math.asin($(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-_,v),this._z=Math.atan2(-h,c)):(this._x=Math.atan2(x,p),this._z=0);break;case"YXZ":this._x=Math.asin(-$(_,-1,1)),Math.abs(_)<.9999999?(this._y=Math.atan2(d,v),this._z=Math.atan2(f,p)):(this._y=Math.atan2(-y,c),this._z=0);break;case"ZXY":this._x=Math.asin($(x,-1,1)),Math.abs(x)<.9999999?(this._y=Math.atan2(-y,v),this._z=Math.atan2(-h,p)):(this._y=0,this._z=Math.atan2(f,c));break;case"ZYX":this._y=Math.asin(-$(y,-1,1)),Math.abs(y)<.9999999?(this._x=Math.atan2(x,v),this._z=Math.atan2(f,c)):(this._x=0,this._z=Math.atan2(-h,p));break;case"YZX":this._z=Math.asin($(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(-_,p),this._y=Math.atan2(-y,c)):(this._x=0,this._y=Math.atan2(d,v));break;case"XZY":this._z=Math.asin(-$(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(x,p),this._y=Math.atan2(d,c)):(this._x=Math.atan2(-_,v),this._y=0);break;default:Se("Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,s===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,s){return Qr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Qr,i,s)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return es.setFromEuler(this),this.setFromQuaternion(es,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yn.DEFAULT_ORDER="XYZ";var xn=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Jl=0,ts=new H,mt=new Ye,Ue=new me,dn=new H,Ot=new H,jl=new H,Kl=new Ye,ns=new H(1,0,0),is=new H(0,1,0),rs=new H(0,0,1),ss={type:"added"},$l={type:"removed"},_t={type:"childadded",child:null},ii={type:"childremoved",child:null},kt=class n extends zt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Jl++}),this.uuid=Vi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new H,i=new yn,s=new Ye,a=new H(1,1,1);function c(){s.setFromEuler(i,!1)}function h(){i.setFromQuaternion(s,void 0,!1)}i._onChange(c),s._onChange(h),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new me},normalMatrix:{value:new Z}}),this.matrix=new me,this.matrixWorld=new me,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return mt.setFromAxisAngle(e,i),this.quaternion.multiply(mt),this}rotateOnWorldAxis(e,i){return mt.setFromAxisAngle(e,i),this.quaternion.premultiply(mt),this}rotateX(e){return this.rotateOnAxis(ns,e)}rotateY(e){return this.rotateOnAxis(is,e)}rotateZ(e){return this.rotateOnAxis(rs,e)}translateOnAxis(e,i){return ts.copy(e).applyQuaternion(this.quaternion),this.position.add(ts.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(ns,e)}translateY(e){return this.translateOnAxis(is,e)}translateZ(e){return this.translateOnAxis(rs,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ue.copy(this.matrixWorld).invert())}lookAt(e,i,s){e.isVector3?dn.copy(e):dn.set(e,i,s);let a=this.parent;this.updateWorldMatrix(!0,!1),Ot.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ue.lookAt(Ot,dn,this.up):Ue.lookAt(dn,Ot,this.up),this.quaternion.setFromRotationMatrix(Ue),a&&(Ue.extractRotation(a.matrixWorld),mt.setFromRotationMatrix(Ue),this.quaternion.premultiply(mt.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(ye("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ss),_t.child=e,this.dispatchEvent(_t),_t.child=null):ye("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}let i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent($l),ii.child=e,this.dispatchEvent(ii),ii.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ue.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ue.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ue),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ss),_t.child=e,this.dispatchEvent(_t),_t.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let s=0,a=this.children.length;s<a;s++){let h=this.children[s].getObjectByProperty(e,i);if(h!==void 0)return h}}getObjectsByProperty(e,i,s=[]){this[e]===i&&s.push(this);let a=this.children;for(let c=0,h=a.length;c<h;c++)a[c].getObjectsByProperty(e,i,s);return s}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ot,e,jl),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ot,Kl,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].traverseVisible(e)}traverseAncestors(e){let i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let i=e.x,s=e.y,a=e.z,c=this.matrix.elements;c[12]+=i-c[0]*i-c[4]*s-c[8]*a,c[13]+=s-c[1]*i-c[5]*s-c[9]*a,c[14]+=a-c[2]*i-c[6]*s-c[10]*a}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].updateMatrixWorld(e)}updateWorldMatrix(e,i,s=!1){let a=this.parent;if(e===!0&&a!==null&&a.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||s)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,s=!0),i===!0){let c=this.children;for(let h=0,d=c.length;h<d;h++)c[h].updateWorldMatrix(!1,!0,s)}}toJSON(e){let i=e===void 0||typeof e=="string",s={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let a={};a.uuid=this.uuid,a.type=this.type,a.name=this.name,a.castShadow=this.castShadow,a.receiveShadow=this.receiveShadow,a.visible=this.visible,a.frustumCulled=this.frustumCulled,a.renderOrder=this.renderOrder,a.static=this.static,a.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.pivot!==null&&(a.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(d=>({...d})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(e),a.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function c(d,f){return d[f.uuid]===void 0&&(d[f.uuid]=f.toJSON(e)),f.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=c(e.geometries,this.geometry);let d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){let f=d.shapes;if(Array.isArray(f))for(let p=0,_=f.length;p<_;p++){let y=f[p];c(e.shapes,y)}else c(e.shapes,f)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(e.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let d=[];for(let f=0,p=this.material.length;f<p;f++)d.push(c(e.materials,this.material[f]));a.material=d}else a.material=c(e.materials,this.material);if(this.children.length>0){a.children=[];for(let d=0;d<this.children.length;d++)a.children.push(this.children[d].toJSON(e).object)}if(this.animations.length>0){a.animations=[];for(let d=0;d<this.animations.length;d++){let f=this.animations[d];a.animations.push(c(e.animations,f))}}if(i){let d=h(e.geometries),f=h(e.materials),p=h(e.textures),_=h(e.images),y=h(e.shapes),x=h(e.skeletons),v=h(e.animations),b=h(e.nodes);d.length>0&&(s.geometries=d),f.length>0&&(s.materials=f),p.length>0&&(s.textures=p),_.length>0&&(s.images=_),y.length>0&&(s.shapes=y),x.length>0&&(s.skeletons=x),v.length>0&&(s.animations=v),b.length>0&&(s.nodes=b)}return s.object=a,s;function h(d){let f=[];for(let p in d){let _=d[p];delete _.metadata,f.push(_)}return f}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let s=0;s<e.children.length;s++){let a=e.children[s];this.add(a.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};kt.DEFAULT_UP=new H(0,1,0);kt.DEFAULT_MATRIX_AUTO_UPDATE=!0;kt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ss={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},We={h:0,s:0,l:0},pn={h:0,s:0,l:0};function ri(n,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?n+(e-n)*6*i:i<1/2?e:i<2/3?n+(e-n)*6*(2/3-i):n}var xe=class{constructor(e,i,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,s)}set(e,i,s){if(i===void 0&&s===void 0){let a=e;a&&a.isColor?this.copy(a):typeof a=="number"?this.setHex(a):typeof a=="string"&&this.setStyle(a)}else this.setRGB(e,i,s);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=Fe){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ce.colorSpaceToWorking(this,i),this}setRGB(e,i,s,a=Ce.workingColorSpace){return this.r=e,this.g=i,this.b=s,Ce.colorSpaceToWorking(this,a),this}setHSL(e,i,s,a=Ce.workingColorSpace){if(e=Vl(e,1),i=$(i,0,1),s=$(s,0,1),i===0)this.r=this.g=this.b=s;else{let c=s<=.5?s*(1+i):s+i-s*i,h=2*s-c;this.r=ri(h,c,e+1/3),this.g=ri(h,c,e),this.b=ri(h,c,e-1/3)}return Ce.colorSpaceToWorking(this,a),this}setStyle(e,i=Fe){function s(c){c!==void 0&&parseFloat(c)<1&&Se("Color: Alpha component of "+e+" will be ignored.")}let a;if(a=/^(\w+)\(([^\)]*)\)/.exec(e)){let c,h=a[1],d=a[2];switch(h){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(c[4]),this.setRGB(Math.min(100,parseInt(c[1],10))/100,Math.min(100,parseInt(c[2],10))/100,Math.min(100,parseInt(c[3],10))/100,i);break;case"hsl":case"hsla":if(c=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:Se("Color: Unknown color model "+e)}}else if(a=/^\#([A-Fa-f\d]+)$/.exec(e)){let c=a[1],h=c.length;if(h===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(h===6)return this.setHex(parseInt(c,16),i);Se("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=Fe){let s=Ss[e.toLowerCase()];return s!==void 0?this.setHex(s,i):Se("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ze(e.r),this.g=ze(e.g),this.b=ze(e.b),this}copyLinearToSRGB(e){return this.r=xt(e.r),this.g=xt(e.g),this.b=xt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Fe){return Ce.workingToColorSpace(Me.copy(this),e),Math.round($(Me.r*255,0,255))*65536+Math.round($(Me.g*255,0,255))*256+Math.round($(Me.b*255,0,255))}getHexString(e=Fe){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=Ce.workingColorSpace){Ce.workingToColorSpace(Me.copy(this),i);let s=Me.r,a=Me.g,c=Me.b,h=Math.max(s,a,c),d=Math.min(s,a,c),f,p,_=(d+h)/2;if(d===h)f=0,p=0;else{let y=h-d;switch(p=_<=.5?y/(h+d):y/(2-h-d),h){case s:f=(a-c)/y+(a<c?6:0);break;case a:f=(c-s)/y+2;break;case c:f=(s-a)/y+4;break}f/=6}return e.h=f,e.s=p,e.l=_,e}getRGB(e,i=Ce.workingColorSpace){return Ce.workingToColorSpace(Me.copy(this),i),e.r=Me.r,e.g=Me.g,e.b=Me.b,e}getStyle(e=Fe){Ce.workingToColorSpace(Me.copy(this),e);let i=Me.r,s=Me.g,a=Me.b;return e!==Fe?`color(${e} ${i.toFixed(3)} ${s.toFixed(3)} ${a.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(s*255)},${Math.round(a*255)})`}offsetHSL(e,i,s){return this.getHSL(We),this.setHSL(We.h+e,We.s+i,We.l+s)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,s){return this.r=e.r+(i.r-e.r)*s,this.g=e.g+(i.g-e.g)*s,this.b=e.b+(i.b-e.b)*s,this}lerpHSL(e,i){this.getHSL(We),e.getHSL(pn);let s=$n(We.h,pn.h,i),a=$n(We.s,pn.s,i),c=$n(We.l,pn.l,i);return this.setHSL(s,a,c),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let i=this.r,s=this.g,a=this.b,c=e.elements;return this.r=c[0]*i+c[3]*s+c[6]*a,this.g=c[1]*i+c[4]*s+c[7]*a,this.b=c[2]*i+c[5]*s+c[8]*a,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Me=new xe;xe.NAMES=Ss;function bs(n){let e={};for(let i in n){e[i]={};for(let s in n[i]){let a=n[i][s];if(os(a))a.isRenderTargetTexture?(Se("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][s]=null):e[i][s]=a.clone();else if(Array.isArray(a))if(os(a[0])){let c=[];for(let h=0,d=a.length;h<d;h++)c[h]=a[h].clone();e[i][s]=c}else e[i][s]=a.slice();else e[i][s]=a}}return e}function we(n){let e={};for(let i=0;i<n.length;i++){let s=bs(n[i]);for(let a in s)e[a]=s[a]}return e}function os(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function gt(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function si(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var tt=class{constructor(e,i,s,a){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=a!==void 0?a:new i.constructor(s),this.sampleValues=i,this.valueSize=s,this.settings=null,this.DefaultSettings_={}}evaluate(e){let i=this.parameterPositions,s=this._cachedIndex,a=i[s],c=i[s-1];n:{e:{let h;t:{i:if(!(e<a)){for(let d=s+2;;){if(a===void 0){if(e<c)break i;return s=i.length,this._cachedIndex=s,this.copySampleValue_(s-1)}if(s===d)break;if(c=a,a=i[++s],e<a)break e}h=i.length;break t}if(!(e>=c)){let d=i[1];e<d&&(s=2,c=d);for(let f=s-2;;){if(c===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===f)break;if(a=c,c=i[--s-1],e>=c)break e}h=s,s=0;break t}break n}for(;s<h;){let d=s+h>>>1;e<i[d]?h=d:s=d+1}if(a=i[s],c=i[s-1],c===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(a===void 0)return s=i.length,this._cachedIndex=s,this.copySampleValue_(s-1)}this._cachedIndex=s,this.intervalChanged_(s,c,a)}return this.interpolate_(s,c,e,a)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let i=this.resultBuffer,s=this.sampleValues,a=this.valueSize,c=e*a;for(let h=0;h!==a;++h)i[h]=s[c+h];return i}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},bi=class extends tt{constructor(e,i,s,a){super(e,i,s,a),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Wr,endingEnd:Wr}}intervalChanged_(e,i,s){let a=this.parameterPositions,c=e-2,h=e+1,d=a[c],f=a[h];if(d===void 0)switch(this.getSettings_().endingStart){case Yr:c=e,d=2*i-s;break;case Zr:c=a.length-2,d=i+a[c]-a[c+1];break;default:c=e,d=s}if(f===void 0)switch(this.getSettings_().endingEnd){case Yr:h=e,f=2*s-i;break;case Zr:h=1,f=s+a[1]-a[0];break;default:h=e-1,f=i}let p=(s-i)*.5,_=this.valueSize;this._weightPrev=p/(i-d),this._weightNext=p/(f-s),this._offsetPrev=c*_,this._offsetNext=h*_}interpolate_(e,i,s,a){let c=this.resultBuffer,h=this.sampleValues,d=this.valueSize,f=e*d,p=f-d,_=this._offsetPrev,y=this._offsetNext,x=this._weightPrev,v=this._weightNext,b=(s-i)/(a-i),w=b*b,A=w*b,T=-x*A+2*x*w-x*b,F=(1+x)*A+(-1.5-2*x)*w+(-.5+x)*b+1,L=(-1-v)*A+(1.5+v)*w+.5*b,z=v*A-v*w;for(let D=0;D!==d;++D)c[D]=T*h[_+D]+F*h[p+D]+L*h[f+D]+z*h[y+D];return c}},wi=class extends tt{constructor(e,i,s,a){super(e,i,s,a)}interpolate_(e,i,s,a){let c=this.resultBuffer,h=this.sampleValues,d=this.valueSize,f=e*d,p=f-d,_=(s-i)/(a-i),y=1-_;for(let x=0;x!==d;++x)c[x]=h[p+x]*y+h[f+x]*_;return c}},Ei=class extends tt{constructor(e,i,s,a){super(e,i,s,a)}interpolate_(e){return this.copySampleValue_(e-1)}},Ai=class extends tt{interpolate_(e,i,s,a){let c=this.resultBuffer,h=this.sampleValues,d=this.valueSize,f=e*d,p=f-d,_=this.inTangents,y=this.outTangents;if(!_||!y){let b=(s-i)/(a-i),w=1-b;for(let A=0;A!==d;++A)c[A]=h[p+A]*w+h[f+A]*b;return c}let x=d*2,v=e-1;for(let b=0;b!==d;++b){let w=h[p+b],A=h[f+b],T=v*x+b*2,F=y[T],L=y[T+1],z=e*x+b*2,D=_[z],I=_[z+1],U=ec(s,i,F,D,a);c[b]=ws(U,w,L,I,A)}return c}};function ws(n,e,i,s,a){let c=1-n;return c*c*c*e+3*c*c*n*i+3*c*n*n*s+n*n*n*a}function Ql(n,e,i,s,a){let c=1-n;return 3*c*c*(i-e)+6*c*n*(s-i)+3*n*n*(a-s)}function ec(n,e,i,s,a){let c=(n-e)/(a-e);for(let h=0;h<8;h++){let d=ws(c,e,i,s,a)-n;if(Math.abs(d)<1e-10)break;let f=Ql(c,e,i,s,a);if(Math.abs(f)<1e-10)break;c=Math.max(0,Math.min(1,c-d/f))}return c}var Ie=class{constructor(e,i,s,a){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(i===void 0||i.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=gt(i,this.TimeBufferType),this.values=gt(s,this.ValueBufferType),this.setInterpolation(a||this.DefaultInterpolation)}static toJSON(e){let i=e.constructor,s;if(i.toJSON!==this.toJSON)s=i.toJSON(e);else{s={name:e.name,times:gt(e.times,Array),values:gt(e.values,Array)};let a=e.getInterpolation();a!==e.DefaultInterpolation&&(s.interpolation=a),si(e.settings)&&(s.settings={inTangents:gt(e.settings.inTangents,Array),outTangents:gt(e.settings.outTangents,Array)})}return s.type=e.ValueTypeName,s}InterpolantFactoryMethodDiscrete(e){return new Ei(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new wi(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new bi(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let i=new Ai(this.times,this.values,this.getValueSize(),e);return this.settings&&(i.inTangents=this.settings.inTangents,i.outTangents=this.settings.outTangents),i}setInterpolation(e){let i;switch(e){case _n:i=this.InterpolantFactoryMethodDiscrete;break;case _i:i=this.InterpolantFactoryMethodLinear;break;case Kn:i=this.InterpolantFactoryMethodSmooth;break;case Hr:i=this.InterpolantFactoryMethodBezier;break}if(i===void 0){let s="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(s);return Se("KeyframeTrack:",s),this}return this.createInterpolant=i,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return _n;case this.InterpolantFactoryMethodLinear:return _i;case this.InterpolantFactoryMethodSmooth:return Kn;case this.InterpolantFactoryMethodBezier:return Hr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let i=this.times;for(let s=0,a=i.length;s!==a;++s)i[s]+=e}return this}scale(e){if(e!==1){let i=this.times;for(let s=0,a=i.length;s!==a;++s)i[s]*=e;si(this.settings)&&(as(this.settings.inTangents,e),as(this.settings.outTangents,e))}return this}trim(e,i){let s=this.times,a=s.length,c=0,h=a-1;for(;c!==a&&s[c]<e;)++c;for(;h!==-1&&s[h]>i;)--h;if(++h,c!==0||h!==a){c>=h&&(h=Math.max(h,1),c=h-1);let d=this.getValueSize();this.times=s.slice(c,h),this.values=this.values.slice(c*d,h*d)}return this}validate(){let e=!0,i=this.getValueSize();i-Math.floor(i)!==0&&(ye("KeyframeTrack: Invalid value size in track.",this),e=!1);let s=this.times,a=this.values,c=s.length;c===0&&(ye("KeyframeTrack: Track is empty.",this),e=!1);let h=null;for(let d=0;d!==c;d++){let f=s[d];if(typeof f=="number"&&isNaN(f)){ye("KeyframeTrack: Time is not a valid number.",this,d,f),e=!1;break}if(h!==null&&h>f){ye("KeyframeTrack: Out of order keys.",this,d,f,h),e=!1;break}h=f}if(a!==void 0&&zl(a))for(let d=0,f=a.length;d!==f;++d){let p=a[d];if(isNaN(p)){ye("KeyframeTrack: Value is not a valid number.",this,d,p),e=!1;break}}return e}optimize(){let e=this.times.slice(),i=this.values.slice(),s=this.getValueSize(),a=this.getInterpolation()===Kn,c=e.length-1,h=1;for(let d=1;d<c;++d){let f=!1,p=e[d],_=e[d+1];if(p!==_&&(d!==1||p!==e[0]))if(a)f=!0;else{let y=d*s,x=y-s,v=y+s;for(let b=0;b!==s;++b){let w=i[y+b];if(w!==i[x+b]||w!==i[v+b]){f=!0;break}}}if(f){if(d!==h){e[h]=e[d];let y=d*s,x=h*s;for(let v=0;v!==s;++v)i[x+v]=i[y+v]}++h}}if(c>0){e[h]=e[c];for(let d=c*s,f=h*s,p=0;p!==s;++p)i[f+p]=i[d+p];++h}return h!==e.length?(this.times=e.slice(0,h),this.values=i.slice(0,h*s)):(this.times=e,this.values=i),this}clone(){let e=this.times.slice(),i=this.values.slice(),s=this.constructor,a=new s(this.name,e,i);return a.createInterpolant=this.createInterpolant,si(this.settings)&&(a.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),a}};function as(n,e){for(let i=0,s=n.length;i!==s;i+=2)n[i]*=e}Ie.prototype.ValueTypeName="";Ie.prototype.TimeBufferType=Float32Array;Ie.prototype.ValueBufferType=Float32Array;Ie.prototype.DefaultInterpolation=_i;var nt=class extends Ie{constructor(e,i,s){super(e,i,s)}};nt.prototype.ValueTypeName="bool";nt.prototype.ValueBufferType=Array;nt.prototype.DefaultInterpolation=_n;nt.prototype.InterpolantFactoryMethodLinear=void 0;nt.prototype.InterpolantFactoryMethodSmooth=void 0;var Ti=class extends Ie{constructor(e,i,s,a){super(e,i,s,a)}};Ti.prototype.ValueTypeName="color";var Pi=class extends Ie{constructor(e,i,s,a){super(e,i,s,a)}};Pi.prototype.ValueTypeName="number";var Ci=class extends tt{constructor(e,i,s,a){super(e,i,s,a)}interpolate_(e,i,s,a){let c=this.resultBuffer,h=this.sampleValues,d=this.valueSize,f=(s-i)/(a-i),p=e*d;for(let _=p+d;p!==_;p+=4)Ye.slerpFlat(c,0,h,p-d,h,p,f);return c}},vn=class extends Ie{constructor(e,i,s,a){super(e,i,s,a)}InterpolantFactoryMethodLinear(e){return new Ci(this.times,this.values,this.getValueSize(),e)}};vn.prototype.ValueTypeName="quaternion";vn.prototype.InterpolantFactoryMethodSmooth=void 0;var it=class extends Ie{constructor(e,i,s){super(e,i,s)}};it.prototype.ValueTypeName="string";it.prototype.ValueBufferType=Array;it.prototype.DefaultInterpolation=_n;it.prototype.InterpolantFactoryMethodLinear=void 0;it.prototype.InterpolantFactoryMethodSmooth=void 0;var Fi=class extends Ie{constructor(e,i,s,a){super(e,i,s,a)}};Fi.prototype.ValueTypeName="vector";var Ii=class{constructor(e,i,s){let a=this,c=!1,h=0,d=0,f,p=[];this.onStart=void 0,this.onLoad=e,this.onProgress=i,this.onError=s,this._abortController=null,this.itemStart=function(_){d++,c===!1&&a.onStart!==void 0&&a.onStart(_,h,d),c=!0},this.itemEnd=function(_){h++,a.onProgress!==void 0&&a.onProgress(_,h,d),h===d&&(c=!1,a.onLoad!==void 0&&a.onLoad())},this.itemError=function(_){a.onError!==void 0&&a.onError(_)},this.resolveURL=function(_){return _=_.normalize("NFC"),f?f(_):_},this.setURLModifier=function(_){return f=_,this},this.addHandler=function(_,y){return p.push(_,y),this},this.removeHandler=function(_){let y=p.indexOf(_);return y!==-1&&p.splice(y,2),this},this.getHandler=function(_){for(let y=0,x=p.length;y<x;y+=2){let v=p[y],b=p[y+1];if(v.global&&(v.lastIndex=0),v.test(_))return b}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},tc=new Ii,Ri=class{constructor(e){this.manager=e!==void 0?e:tc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,i){let s=this;return new Promise(function(a,c){s.load(e,a,i,c)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Ri.DEFAULT_MATERIAL_NAME="__DEFAULT";var Hi="\\[\\]\\.:\\/",nc=new RegExp("["+Hi+"]","g"),Wi="[^"+Hi+"]",ic="[^"+Hi.replace("\\.","")+"]",rc=/((?:WC+[\/:])*)/.source.replace("WC",Wi),sc=/(WCOD+)?/.source.replace("WCOD",ic),oc=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Wi),ac=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Wi),lc=new RegExp("^"+rc+sc+oc+ac+"$"),cc=["material","materials","bones","map"],Li=class{constructor(e,i,s){let a=s||ce.parseTrackName(i);this._targetGroup=e,this._bindings=e.subscribe_(i,a)}getValue(e,i){this.bind();let s=this._targetGroup.nCachedObjects_,a=this._bindings[s];a!==void 0&&a.getValue(e,i)}setValue(e,i){let s=this._bindings;for(let a=this._targetGroup.nCachedObjects_,c=s.length;a!==c;++a)s[a].setValue(e,i)}bind(){let e=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=e.length;i!==s;++i)e[i].bind()}unbind(){let e=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=e.length;i!==s;++i)e[i].unbind()}},ce=class n{constructor(e,i,s){this.path=i,this.parsedPath=s||n.parseTrackName(i),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,i,s){return e&&e.isAnimationObjectGroup?new n.Composite(e,i,s):new n(e,i,s)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(nc,"")}static parseTrackName(e){let i=lc.exec(e);if(i===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let s={nodeName:i[2],objectName:i[3],objectIndex:i[4],propertyName:i[5],propertyIndex:i[6]},a=s.nodeName&&s.nodeName.lastIndexOf(".");if(a!==void 0&&a!==-1){let c=s.nodeName.substring(a+1);cc.indexOf(c)!==-1&&(s.nodeName=s.nodeName.substring(0,a),s.objectName=c)}if(s.propertyName===null||s.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return s}static findNode(e,i){if(i===void 0||i===""||i==="."||i===-1||i===e.name||i===e.uuid)return e;if(e.skeleton){let s=e.skeleton.getBoneByName(i);if(s!==void 0)return s}if(e.children){let s=function(c){for(let h=0;h<c.length;h++){let d=c[h];if(d.name===i||d.uuid===i)return d;let f=s(d.children);if(f)return f}return null},a=s(e.children);if(a)return a}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,i){e[i]=this.targetObject[this.propertyName]}_getValue_array(e,i){let s=this.resolvedProperty;for(let a=0,c=s.length;a!==c;++a)e[i++]=s[a]}_getValue_arrayElement(e,i){e[i]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,i){this.resolvedProperty.toArray(e,i)}_setValue_direct(e,i){this.targetObject[this.propertyName]=e[i]}_setValue_direct_setNeedsUpdate(e,i){this.targetObject[this.propertyName]=e[i],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,i){this.targetObject[this.propertyName]=e[i],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,i){let s=this.resolvedProperty;for(let a=0,c=s.length;a!==c;++a)s[a]=e[i++]}_setValue_array_setNeedsUpdate(e,i){let s=this.resolvedProperty;for(let a=0,c=s.length;a!==c;++a)s[a]=e[i++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,i){let s=this.resolvedProperty;for(let a=0,c=s.length;a!==c;++a)s[a]=e[i++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,i){this.resolvedProperty[this.propertyIndex]=e[i]}_setValue_arrayElement_setNeedsUpdate(e,i){this.resolvedProperty[this.propertyIndex]=e[i],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,i){this.resolvedProperty[this.propertyIndex]=e[i],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,i){this.resolvedProperty.fromArray(e,i)}_setValue_fromArray_setNeedsUpdate(e,i){this.resolvedProperty.fromArray(e,i),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,i){this.resolvedProperty.fromArray(e,i),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,i){this.bind(),this.getValue(e,i)}_setValue_unbound(e,i){this.bind(),this.setValue(e,i)}bind(){let e=this.node,i=this.parsedPath,s=i.objectName,a=i.propertyName,c=i.propertyIndex;if(e||(e=n.findNode(this.rootNode,i.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Se("PropertyBinding: No target node found for track: "+this.path+".");return}if(s){let p=i.objectIndex;switch(s){case"materials":if(!e.material){ye("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ye("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ye("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let _=0;_<e.length;_++)if(e[_].name===p){p=_;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ye("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ye("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[s]===void 0){ye("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[s]}if(p!==void 0){if(e[p]===void 0){ye("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[p]}}let h=e[a];if(h===void 0){let p=i.nodeName;ye("PropertyBinding: Trying to update property for track: "+p+"."+a+" but it wasn't found.",e);return}let d=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?d=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(d=this.Versioning.MatrixWorldNeedsUpdate);let f=this.BindingType.Direct;if(c!==void 0){if(a==="morphTargetInfluences"){if(!e.geometry){ye("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ye("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[c]!==void 0&&(c=e.morphTargetDictionary[c])}f=this.BindingType.ArrayElement,this.resolvedProperty=h,this.propertyIndex=c}else h.fromArray!==void 0&&h.toArray!==void 0?(f=this.BindingType.HasFromToArray,this.resolvedProperty=h):Array.isArray(h)?(f=this.BindingType.EntireArray,this.resolvedProperty=h):this.propertyName=a;this.getValue=this.GetterByBindingType[f],this.setValue=this.SetterByBindingTypeAndVersioning[f][d]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ce.Composite=Li;ce.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ce.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ce.prototype.GetterByBindingType=[ce.prototype._getValue_direct,ce.prototype._getValue_array,ce.prototype._getValue_arrayElement,ce.prototype._getValue_toArray];ce.prototype.SetterByBindingTypeAndVersioning=[[ce.prototype._setValue_direct,ce.prototype._setValue_direct_setNeedsUpdate,ce.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_array,ce.prototype._setValue_array_setNeedsUpdate,ce.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_arrayElement,ce.prototype._setValue_arrayElement_setNeedsUpdate,ce.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_fromArray,ce.prototype._setValue_fromArray_setNeedsUpdate,ce.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ud=new Float32Array(1);var ls=class n{static{n.prototype.isMatrix2=!0}constructor(e,i,s,a){this.elements=[1,0,0,1],e!==void 0&&this.set(e,i,s,a)}identity(){return this.set(1,0,0,1),this}fromArray(e,i=0){for(let s=0;s<4;s++)this.elements[s]=e[s+i];return this}set(e,i,s,a){let c=this.elements;return c[0]=e,c[2]=i,c[1]=s,c[3]=a,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?Se("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");var uc=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,hc=`#ifdef USE_ALPHAHASH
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
#endif`,fc=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,dc=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pc=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,mc=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_c=`#ifdef USE_AOMAP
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
#endif`,gc=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,yc=`#ifdef USE_BATCHING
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
#endif`,xc=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,vc=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Mc=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Sc=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,bc=`#ifdef USE_IRIDESCENCE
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
#endif`,wc=`#ifdef USE_BUMPMAP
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
#endif`,Ec=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ac=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Tc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Pc=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Cc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Fc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ic=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Rc=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Lc=`#define PI 3.141592653589793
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
} // validated`,Nc=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Dc=`vec3 transformedNormal = objectNormal;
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
#endif`,Gc=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Oc=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Bc=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Uc=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,zc="gl_FragColor = linearToOutputTexel( gl_FragColor );",kc=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xc=`#ifdef USE_ENVMAP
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
#endif`,Vc=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Hc=`#ifdef USE_ENVMAP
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
#endif`,Wc=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yc=`#ifdef USE_ENVMAP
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
#endif`,Zc=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qc=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jc=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,jc=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Kc=`#ifdef USE_GRADIENTMAP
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
}`,$c=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Qc=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,eu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,tu=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,nu=`#ifdef USE_ENVMAP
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
#endif`,iu=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ru=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,su=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ou=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,au=`PhysicalMaterial material;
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
#endif`,lu=`uniform sampler2D dfgLUT;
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
}`,cu=`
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
#endif`,uu=`#if defined( RE_IndirectDiffuse )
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
#endif`,hu=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,fu=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,du=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,pu=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,mu=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_u=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,gu=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,yu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xu=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,vu=`#if defined( USE_POINTS_UV )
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
#endif`,Mu=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Su=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,bu=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wu=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Eu=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Au=`#ifdef USE_MORPHTARGETS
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
#endif`,Tu=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pu=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Cu=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Fu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Iu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ru=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Lu=`#ifdef USE_NORMALMAP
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
#endif`,Nu=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Du=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Gu=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ou=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Bu=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Uu=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,zu=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ku=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xu=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Vu=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Hu=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Wu=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yu=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Zu=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,qu=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Ju=`float getShadowMask() {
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
}`,ju=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ku=`#ifdef USE_SKINNING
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
#endif`,$u=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Qu=`#ifdef USE_SKINNING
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
#endif`,eh=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,th=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,nh=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ih=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,rh=`#ifdef USE_TRANSMISSION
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
#endif`,sh=`#ifdef USE_TRANSMISSION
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
#endif`,oh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ah=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,lh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ch=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,uh=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,hh=`uniform sampler2D t2D;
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
}`,fh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dh=`#ifdef ENVMAP_TYPE_CUBE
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
}`,ph=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mh=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_h=`#include <common>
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
}`,gh=`#if DEPTH_PACKING == 3200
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
}`,yh=`#define DISTANCE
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
}`,xh=`#define DISTANCE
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
}`,vh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Mh=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sh=`uniform float scale;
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
}`,bh=`uniform vec3 diffuse;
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
}`,wh=`#include <common>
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
}`,Eh=`uniform vec3 diffuse;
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
}`,Ah=`#define LAMBERT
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
}`,Th=`#define LAMBERT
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
}`,Ph=`#define MATCAP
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
}`,Ch=`#define MATCAP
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
}`,Fh=`#define NORMAL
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
}`,Ih=`#define NORMAL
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
}`,Rh=`#define PHONG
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
}`,Lh=`#define PHONG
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
}`,Nh=`#define STANDARD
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
}`,Dh=`#define STANDARD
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
}`,Gh=`#define TOON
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
}`,Oh=`#define TOON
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
}`,Bh=`uniform float size;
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
}`,Uh=`uniform vec3 diffuse;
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
}`,zh=`#include <common>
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
}`,kh=`uniform vec3 color;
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
}`,Xh=`uniform float rotation;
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
}`,Vh=`uniform vec3 diffuse;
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
}`,K={alphahash_fragment:uc,alphahash_pars_fragment:hc,alphamap_fragment:fc,alphamap_pars_fragment:dc,alphatest_fragment:pc,alphatest_pars_fragment:mc,aomap_fragment:_c,aomap_pars_fragment:gc,batching_pars_vertex:yc,batching_vertex:xc,begin_vertex:vc,beginnormal_vertex:Mc,bsdfs:Sc,iridescence_fragment:bc,bumpmap_pars_fragment:wc,clipping_planes_fragment:Ec,clipping_planes_pars_fragment:Ac,clipping_planes_pars_vertex:Tc,clipping_planes_vertex:Pc,color_fragment:Cc,color_pars_fragment:Fc,color_pars_vertex:Ic,color_vertex:Rc,common:Lc,cube_uv_reflection_fragment:Nc,defaultnormal_vertex:Dc,displacementmap_pars_vertex:Gc,displacementmap_vertex:Oc,emissivemap_fragment:Bc,emissivemap_pars_fragment:Uc,colorspace_fragment:zc,colorspace_pars_fragment:kc,envmap_fragment:Xc,envmap_common_pars_fragment:Vc,envmap_pars_fragment:Hc,envmap_pars_vertex:Wc,envmap_physical_pars_fragment:nu,envmap_vertex:Yc,fog_vertex:Zc,fog_pars_vertex:qc,fog_fragment:Jc,fog_pars_fragment:jc,gradientmap_pars_fragment:Kc,lightmap_pars_fragment:$c,lights_lambert_fragment:Qc,lights_lambert_pars_fragment:eu,lights_pars_begin:tu,lights_toon_fragment:iu,lights_toon_pars_fragment:ru,lights_phong_fragment:su,lights_phong_pars_fragment:ou,lights_physical_fragment:au,lights_physical_pars_fragment:lu,lights_fragment_begin:cu,lights_fragment_maps:uu,lights_fragment_end:hu,lightprobes_pars_fragment:fu,logdepthbuf_fragment:du,logdepthbuf_pars_fragment:pu,logdepthbuf_pars_vertex:mu,logdepthbuf_vertex:_u,map_fragment:gu,map_pars_fragment:yu,map_particle_fragment:xu,map_particle_pars_fragment:vu,metalnessmap_fragment:Mu,metalnessmap_pars_fragment:Su,morphinstance_vertex:bu,morphcolor_vertex:wu,morphnormal_vertex:Eu,morphtarget_pars_vertex:Au,morphtarget_vertex:Tu,normal_fragment_begin:Pu,normal_fragment_maps:Cu,normal_pars_fragment:Fu,normal_pars_vertex:Iu,normal_vertex:Ru,normalmap_pars_fragment:Lu,clearcoat_normal_fragment_begin:Nu,clearcoat_normal_fragment_maps:Du,clearcoat_pars_fragment:Gu,iridescence_pars_fragment:Ou,opaque_fragment:Bu,packing:Uu,premultiplied_alpha_fragment:zu,project_vertex:ku,dithering_fragment:Xu,dithering_pars_fragment:Vu,roughnessmap_fragment:Hu,roughnessmap_pars_fragment:Wu,shadowmap_pars_fragment:Yu,shadowmap_pars_vertex:Zu,shadowmap_vertex:qu,shadowmask_pars_fragment:Ju,skinbase_vertex:ju,skinning_pars_vertex:Ku,skinning_vertex:$u,skinnormal_vertex:Qu,specularmap_fragment:eh,specularmap_pars_fragment:th,tonemapping_fragment:nh,tonemapping_pars_fragment:ih,transmission_fragment:rh,transmission_pars_fragment:sh,uv_pars_fragment:oh,uv_pars_vertex:ah,uv_vertex:lh,worldpos_vertex:ch,background_vert:uh,background_frag:hh,backgroundCube_vert:fh,backgroundCube_frag:dh,cube_vert:ph,cube_frag:mh,depth_vert:_h,depth_frag:gh,distance_vert:yh,distance_frag:xh,equirect_vert:vh,equirect_frag:Mh,linedashed_vert:Sh,linedashed_frag:bh,meshbasic_vert:wh,meshbasic_frag:Eh,meshlambert_vert:Ah,meshlambert_frag:Th,meshmatcap_vert:Ph,meshmatcap_frag:Ch,meshnormal_vert:Fh,meshnormal_frag:Ih,meshphong_vert:Rh,meshphong_frag:Lh,meshphysical_vert:Nh,meshphysical_frag:Dh,meshtoon_vert:Gh,meshtoon_frag:Oh,points_vert:Bh,points_frag:Uh,shadow_vert:zh,shadow_frag:kh,sprite_vert:Xh,sprite_frag:Vh},G={common:{diffuse:{value:new xe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Z},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Z}},envmap:{envMap:{value:null},envMapRotation:{value:new Z},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Z}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Z}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Z},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Z},normalScale:{value:new Ne(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Z},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Z}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Z}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Z}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new xe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new H},probesMax:{value:new H},probesResolution:{value:new H}},points:{diffuse:{value:new xe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0},uvTransform:{value:new Z}},sprite:{diffuse:{value:new xe(16777215)},opacity:{value:1},center:{value:new Ne(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Z},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0}}},Es={basic:{uniforms:we([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:K.meshbasic_vert,fragmentShader:K.meshbasic_frag},lambert:{uniforms:we([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new xe(0)},envMapIntensity:{value:1}}]),vertexShader:K.meshlambert_vert,fragmentShader:K.meshlambert_frag},phong:{uniforms:we([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new xe(0)},specular:{value:new xe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:K.meshphong_vert,fragmentShader:K.meshphong_frag},standard:{uniforms:we([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new xe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:K.meshphysical_vert,fragmentShader:K.meshphysical_frag},toon:{uniforms:we([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new xe(0)}}]),vertexShader:K.meshtoon_vert,fragmentShader:K.meshtoon_frag},matcap:{uniforms:we([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:K.meshmatcap_vert,fragmentShader:K.meshmatcap_frag},points:{uniforms:we([G.points,G.fog]),vertexShader:K.points_vert,fragmentShader:K.points_frag},dashed:{uniforms:we([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:K.linedashed_vert,fragmentShader:K.linedashed_frag},depth:{uniforms:we([G.common,G.displacementmap]),vertexShader:K.depth_vert,fragmentShader:K.depth_frag},normal:{uniforms:we([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:K.meshnormal_vert,fragmentShader:K.meshnormal_frag},sprite:{uniforms:we([G.sprite,G.fog]),vertexShader:K.sprite_vert,fragmentShader:K.sprite_frag},background:{uniforms:{uvTransform:{value:new Z},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:K.background_vert,fragmentShader:K.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Z}},vertexShader:K.backgroundCube_vert,fragmentShader:K.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:K.cube_vert,fragmentShader:K.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:K.equirect_vert,fragmentShader:K.equirect_frag},distance:{uniforms:we([G.common,G.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:K.distance_vert,fragmentShader:K.distance_frag},shadow:{uniforms:we([G.lights,G.fog,{color:{value:new xe(0)},opacity:{value:1}}]),vertexShader:K.shadow_vert,fragmentShader:K.shadow_frag}};Es.physical={uniforms:we([Es.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Z},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Z},clearcoatNormalScale:{value:new Ne(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Z},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Z},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Z},sheen:{value:0},sheenColor:{value:new xe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Z},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Z},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Z},transmissionSamplerSize:{value:new Ne},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Z},attenuationDistance:{value:0},attenuationColor:{value:new xe(0)},specularColor:{value:new xe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Z},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Z},anisotropyVector:{value:new Ne},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Z}}]),vertexShader:K.meshphysical_vert,fragmentShader:K.meshphysical_frag};var Hh=new Z;Hh.set(-1,0,0,0,1,0,0,0,1);var bm={[Ni]:"LINEAR_TONE_MAPPING",[Di]:"REINHARD_TONE_MAPPING",[Gi]:"CINEON_TONE_MAPPING",[Oi]:"ACES_FILMIC_TONE_MAPPING",[Ui]:"AGX_TONE_MAPPING",[zi]:"NEUTRAL_TONE_MAPPING",[Bi]:"CUSTOM_TONE_MAPPING"};var wm=new Float32Array(16),Em=new Float32Array(9),Am=new Float32Array(4);var Tm={[Ni]:"Linear",[Di]:"Reinhard",[Gi]:"Cineon",[Oi]:"ACESFilmic",[Ui]:"AgX",[zi]:"Neutral",[Bi]:"Custom"};var Pm={[cs]:"SHADOWMAP_TYPE_PCF",[us]:"SHADOWMAP_TYPE_VSM"};var Cm={[ms]:"ENVMAP_TYPE_CUBE",[ki]:"ENVMAP_TYPE_CUBE",[_s]:"ENVMAP_TYPE_CUBE_UV"};var Fm={[ki]:"ENVMAP_MODE_REFRACTION"};var Im={[hs]:"ENVMAP_BLENDING_MULTIPLY",[fs]:"ENVMAP_BLENDING_MIX",[ds]:"ENVMAP_BLENDING_ADD"};var Wh=new Z;Wh.set(-1,0,0,0,1,0,0,0,1);var Rm=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);function As(n){let e=n.reduce((y,x)=>y+x.triangles.length/3,0),i=new DataView(new ArrayBuffer(84+e*50));i.setUint32(80,e,!0);let s=new H,a=new H,c=new H,h=new H,d=new H,f=84;function p(y){i.setFloat32(f,y.x,!0),i.setFloat32(f+4,y.y,!0),i.setFloat32(f+8,y.z,!0),f+=12}function _(y,x,v){let b=v*3;return y.set(Math.fround(x[b])+0,Math.fround(x[b+1])+0,Math.fround(x[b+2])+0)}for(let{vertices:y,triangles:x}of n)for(let v=0;v<x.length;v+=3)_(s,y,x[v]),_(a,y,x[v+1]),_(c,y,x[v+2]),h.subVectors(c,a).cross(d.subVectors(s,a)).normalize().normalize(),p(h),p(s),p(a),p(c),f+=2;return i}var Ts=()=>({side:"right",heights:!1,target:null}),Dm={version:1,layout:Ts(),individual:Ts()};var Ps={supportMode:"linked",sideLevels:{},protectedRegions:[],segmented:!1,segmentHeight:30,segmentWebLines:2,observations:[]};var Cs={rootMinThickness:1.2,minBedArea:25,contactOverrides:[],manualContacts:null,columnOrigins:[],heightLocks:[]};var i_=Object.freeze({...Cs,...Ps,followSource:!0,supportLayout:"individual",branchDiameter:3,branchRootDiameter:4,direction:0,gap:6.1,pitch:19,tabWidth:.86,tabHeight:.64,disableAutoSupport:!0,sizing:"manual",material:"PETG",nozzleDiameter:.6,lineWidth:.66,layerHeight:.24,lines:2,layers:3,removal:"plain",toolClearance:3,wallStyle:"solid",bed:[180,180,180],bedOrigin:"center",protectedFaces:[],supportSizing:"manual",wallThickness:1.8,wallLines:3,footThickness:.84,footLayers:4,footWidth:3.55,braceThickness:2.8,braceLines:4,rootExtra:0,sides:2,heightMode:"uniform",toolCheck:!1,toolJawWidth:.8,toolJawThickness:1.2,toolOpening:2,toolReach:20,preferredContacts:[],wallMode:"straight",contourStep:6,cutOffset:.6,stageGapLimit:30});var qh={"z+":new me,"z-":new me().makeRotationX(Math.PI),"x+":new me().makeRotationY(-Math.PI/2),"x-":new me().makeRotationY(Math.PI/2),"y+":new me().makeRotationX(Math.PI/2),"y-":new me().makeRotationX(-Math.PI/2)};for(let n of Object.values(qh))n.elements=n.elements.map(Math.round);var M_=new me().set(0,-1,0,0,1,0,0,0,0,0,1,0,0,0,0,1),S_=new me;var fg=64*1024*1024;var bg=8*1024*1024;function Yi(n){return String(n).replace(/[０-９．＋－＊／（）]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/[×✕]/g,"*").replace(/÷/g,"/").replace(/[−–]/g,"-")}var Kh=/^[\p{L}_][\p{L}\p{N}_]{0,31}$/u;function Mn(n){if(n!=null&&(typeof n!="object"||Array.isArray(n)))throw Error("\u540D\u524D\u4ED8\u304D\u5BF8\u6CD5\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");let e=Object.entries(n||{});if(e.length>64)throw Error("\u540D\u524D\u4ED8\u304D\u5BF8\u6CD5\u306F64\u500B\u307E\u3067\u767B\u9332\u3067\u304D\u307E\u3059");let i=Object.create(null);for(let[s,a]of e){if(!Kh.test(s))throw Error("\u5BF8\u6CD5\u540D\u306F\u6587\u5B57\u307E\u305F\u306F _ \u3067\u59CB\u3081\u300132\u6587\u5B57\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(a)||Math.abs(a)>1e4)throw Error("\u5BF8\u6CD5\u300C"+s+"\u300D\u306F -10000\u301C10000 mm \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");i[s]=a}return i}function Ls(n={}){if(!n||typeof n!="object"||Array.isArray(n)||Object.keys(n).length>64)throw Error("\u5BF8\u6CD5\u306E\u5F0F\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=Object.create(null);for(let[i,s]of Object.entries(n)){if(Mn({[i]:0}),typeof s!="string"||!s.trim()||s.length>256)throw Error("\u5BF8\u6CD5\u300C"+i+"\u300D\u306E\u5F0F\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");e[i]=Yi(s).trim().replace(/^=/,"").trim()}return e}var Qh=wr(Ns(),1);function Zi(n){return n.frame?Object.fromEntries(["u","v","n"].map(e=>[e,new H(...n.frame[e])])):n.plane==="XZ"?{u:new H(1,0,0),v:new H(0,0,-1),n:new H(0,1,0)}:n.plane==="YZ"?{u:new H(0,0,-1),v:new H(0,1,0),n:new H(1,0,0)}:{u:new H(1,0,0),v:new H(0,1,0),n:new H(0,0,1)}}function bn(n){if(!n||["u","v","n"].some(a=>!Array.isArray(n[a])||n[a].length!==3||n[a].some(c=>!Number.isFinite(c))))throw Error("\u4F5C\u56F3\u5E73\u9762\u304C\u4E0D\u6B63\u3067\u3059");let{u:e,v:i,n:s}=Zi({frame:n});if([e,i,s].some(a=>Math.abs(a.length()-1)>1e-5)||e.clone().cross(i).distanceTo(s)>1e-5)throw Error("\u4F5C\u56F3\u5E73\u9762\u306E\u8EF8\u304C\u4E0D\u6B63\u3067\u3059")}var Xt=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&Math.abs(e)<=1e6);function ef(n){if(!n||!Xt(n.origin))throw Error("\u57FA\u6E96\u9762\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return bn(n),{origin:[...n.origin],...Object.fromEntries(["u","v","n"].map(e=>[e,[...n[e]]]))}}function tf(n){if(n.kind==="extrusion"&&["cut","join"].includes(n.operation)&&["circle","rect"].includes(n.profile)&&["XY","XZ","YZ","CUSTOM"].includes(n.plane)&&!n.region&&!n.barrier&&!n.untilSolid&&!n.faceBatch&&!n.throughAll&&!n.endPlane&&!n.gridExtentPlane&&!n.targetBodies?.length&&!n.targetAllBodies&&!n.cutAllBodies&&!n.machiningSuppressed){if(!Xt([n.x,n.y,n.z])||!Number.isFinite(n.depth)||!n.target)throw Error("\u62BC\u3057\u51FA\u3057\u306E\u4F4D\u7F6E\u30FB\u8DDD\u96E2\u30FB\u5BFE\u8C61\u304C\u4E0D\u6B63\u3067\u3059\u3002");n.frame&&bn(n.frame);let i=structuredClone(n);for(let s of["cadResult","dimensionLinks","sourceSketchIds","sketchConstraints","bodyNames","bodyColors","bodyAppearance","bodyFaceColors"])delete i[s];return{kind:"extrusion",feature:i}}let e=n.kind==="cadop"&&n.spec;if(e&&["fillet","chamfer","shell"].includes(e.type)&&!e.face&&!e.targets?.length&&!e.partialMode&&!e.suppressed&&!n.machiningSuppressed){let i=structuredClone(e);if(i.edges?.some(s=>s.bodyId&&s.bodyId!==i.target)||i.faces?.some(s=>s.bodyId&&s.bodyId!==i.target))throw Error("\u8907\u6570\u90E8\u54C1\u306B\u307E\u305F\u304C\u308B\u5DE5\u7A0B\u306F\u767B\u9332\u3067\u304D\u307E\u305B\u3093\u3002");for(let s of[...i.edges||[],...i.faces||[]]){if(!Xt(s.point))throw Error("\u52A0\u5DE5\u53C2\u7167\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(s.normal&&!Xt(s.normal))throw Error("\u52A0\u5DE5\u53C2\u7167\u306E\u5411\u304D\u304C\u4E0D\u6B63\u3067\u3059\u3002")}return{kind:"cadop",spec:i}}throw Error("\u3053\u306E\u5DE5\u7A0B\u306F\u624B\u9806\u767B\u9332\u306E\u5BFE\u8C61\u5916\u3067\u3059\u3002\u56FA\u5B9A\u8DDD\u96E2\u306E\u5186\u30FB\u9577\u65B9\u5F62\u306E\u5207\u308A\u53D6\u308A\u30FB\u7D50\u5408\uFF08\u7A74\u30FB\u5EA7\u3050\u308A\u3092\u542B\u3080\uFF09\u3001\u8FBA\u6307\u5B9A\u307E\u305F\u306F\u5168\u8FBA\u306E\u9762\u53D6\u308A\u30FB\u30D5\u30A3\u30EC\u30C3\u30C8\u3001\u30B7\u30A7\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}function Ds(n){if(!n||typeof n.id!="string"||!n.id||n.id.length>100||typeof n.name!="string"||!n.name.trim()||n.name.length>60||!Xt(n.origin)||!Array.isArray(n.steps)||!n.steps.length||n.steps.length>12)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.steps.map(i=>tf(i.kind==="extrusion"?i.feature:{kind:"cadop",spec:i.spec}));if(JSON.stringify(e).length>1e5)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u30C7\u30FC\u30BF\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002");return{id:n.id,name:n.name.trim(),origin:[...n.origin],...n.frame?{frame:ef(n.frame)}:{},steps:e}}function nf(n={}){if(n??={},typeof n!="object"||Array.isArray(n))throw Error("\u8A2D\u8A08\u8A2D\u5B9A\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.recipes??[];if(!Array.isArray(e)||e.length>30)throw Error("\u52A0\u5DE5\u624B\u9806\u306F30\u4EF6\u307E\u3067\u3067\u3059\u3002");let i={version:1,dimensionRules:Ls(n.dimensionRules??{}),recipes:e.map(Ds)};if(new Set(i.recipes.map(s=>s.id)).size!==e.length)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u8B58\u5225\u5B50\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059\u3002");return i}var $g=nf();var Jf=wr(To(),1);var fr="transparent",Qf="#f0f4f8";var Po=fr+":";var At=n=>typeof n=="string"&&(n===fr||n.startsWith(Po)),Tt=n=>n===fr?Qf:At(n)?n.slice(Po.length):n;var Nn=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&Math.abs(e)<=1e9);function Co(n){if(n!=null){if(!["face","edge"].includes(n.kind)||!Nn(n.relative)||!Nn(n.point)||!Array.isArray(n.frame)||n.frame.length!==16||!n.frame.every(Number.isFinite))throw Error("\u30E1\u30E2\u306E\u9762\u30FB\u8FBA\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.kind==="face"&&(!n.face?.ranges?.length||n.face.ranges.length>1e4||n.face.ranges.some(e=>!Number.isInteger(e.start)||!Number.isInteger(e.count)||e.start<0||e.start%3||e.count<=0||e.count%3)||typeof n.face.fingerprint!="string"))throw Error("\u30E1\u30E2\u306E\u9762\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.kind==="edge"&&(!Nn(n.start)||!Nn(n.end)||!Number.isFinite(n.fraction)||n.fraction<0||n.fraction>1))throw Error("\u30E1\u30E2\u306E\u8FBA\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(JSON.stringify(n).length>3e5)throw Error("\u30E1\u30E2\u306E\u53C2\u7167\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002");return structuredClone(n)}}var jt=(n,e,i)=>{if(typeof n!="string"||!n.trim()||n.length>e)throw Error(i+"\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return n.trim()},rd=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&e>=0&&e<=1);function sd(n={}){if(n??={},typeof n!="object"||Array.isArray(n))throw Error("\u5BF8\u6CD5\u30BB\u30C3\u30C8\u30FB\u30E1\u30E2\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.dimensionSets||[],i=n.notes||[];if(!Array.isArray(e)||e.length>40||!Array.isArray(i)||i.length>100)throw Error("\u5BF8\u6CD5\u30BB\u30C3\u30C8\u306F40\u4EF6\u3001\u4FEE\u6B63\u30E1\u30E2\u306F100\u4EF6\u307E\u3067\u3067\u3059\u3002");let s={version:1,dimensionSets:e.map(a=>({id:jt(a.id,100,"\u8B58\u5225\u5B50"),name:jt(a.name,60,"\u30BB\u30C3\u30C8\u540D"),values:Mn(a.values)})),notes:i.map(a=>{if(!rd(a.anchor))throw Error("\u30E1\u30E2\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return{id:jt(a.id,100,"\u8B58\u5225\u5B50"),bodyId:jt(a.bodyId,160,"\u90E8\u54C1"),text:jt(a.text,500,"\u30E1\u30E2"),anchor:[...a.anchor],...a.attachment?{attachment:Co(a.attachment)}:{},done:a.done===!0,includeAI:a.includeAI!==!1}})};for(let a of[s.dimensionSets,s.notes])if(new Set(a.map(c=>c.id)).size!==a.length)throw Error("\u8B58\u5225\u5B50\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059\u3002");return s}var Uy=sd();var dr=(n,e,i=15e3)=>[...new Set(Array.isArray(n)?n.filter(s=>typeof s=="string"&&e(s)):[])].slice(0,i),Fo=n=>n.length>0&&n.length<=160,Io=n=>/^(body|sketch):.{1,160}$/u.test(n);function Ro(n={},e=[]){let i=new Set,s=new Set,a=[];for(let c of(Array.isArray(n?.folders)?n.folders:[]).slice(0,100)){if(!c||typeof c.id!="string"||!Fo(c.id)||s.has(c.id)||typeof c.name!="string"||!c.name.trim()||c.name.length>60)continue;s.add(c.id);let h=dr(c.entries,Io).filter(d=>i.has(d)?!1:(i.add(d),!0));a.push({id:c.id,name:c.name.trim(),entries:h})}return{version:1,excludedExportBodies:dr(n?.excludedExportBodies??e,Fo),locked:dr(n?.locked,Io),folders:a}}var Yy={version:1,views:[],hiddenBodies:[],parts:Ro(),requirements:{bodyCount:null,minSize:[null,null,null],maxSize:[null,null,null],preserveExisting:!1,autoRepair:!0,maxRepairs:2}};var Dn=n=>new Uint32Array(2**Math.ceil(Math.log2(Math.max(4,n*1.5))));function Gn(n,e,i=0){let s=Math.imul(n,73856093)^Math.imul(e,19349663)^Math.imul(i,83492791);return s^s>>>16}function Kt(n,e=!1){let i=n.length/3,s=Dn(i),a=new Uint32Array(i),c=e?new Float32Array(n.length):[],h=new Float64Array(3),d=new Uint32Array(h.buffer),f=0;for(let p=0;p<n.length;p+=3){let _=n[p],y=n[p+1],x=n[p+2];if(e&&(_=Math.fround(_),y=Math.fround(y),x=Math.fround(x)),!Number.isFinite(_)||!Number.isFinite(y)||!Number.isFinite(x)||!e&&(!Number.isFinite(Math.fround(_))||!Number.isFinite(Math.fround(y))||!Number.isFinite(Math.fround(x))))return null;h[0]=_||0,h[1]=y||0,h[2]=x||0;let v=Gn(d[0]^d[1],d[2]^d[3],d[4]^d[5])&s.length-1;for(;s[v];){let b=(s[v]-1)*3;if(c[b]===_&&c[b+1]===y&&c[b+2]===x)break;v=v+1&s.length-1}if(!s[v]){let b=f*3;c[b]=_,c[b+1]=y,c[b+2]=x,s[v]=++f}a[p/3]=s[v]-1}return{points:c,map:a}}function $e(n,e){return Number.isInteger(n)&&n>=0&&n<e}function $t(n,e,i,s){e*=3,i*=3,s*=3;let a=n[i]-n[e],c=n[i+1]-n[e+1],h=n[i+2]-n[e+2],d=n[s]-n[e],f=n[s+1]-n[e+1],p=n[s+2]-n[e+2];return c*p-h*f===0&&h*d-a*p===0&&a*f-c*d===0}var Pt=n=>n%3===2?n-2:n+1;function No(n){let e=n.length/2;if(!Number.isInteger(e)||!e)return!1;let i=new Int32Array(Dn(e).buffer),s=i.length-1,a=0;for(let c=0;c<n.length;c++){let h=n[c],d=n[Pt(c)],f=Gn(Math.min(h,d),Math.max(h,d))&s;for(;i[f];){let p=Math.abs(i[f])-1,_=n[p],y=n[Pt(p)];if(h===_&&d===y)return!1;if(h===y&&d===_){if(i[f]<0||n[Pt(Pt(c))]===n[Pt(Pt(p))])return!1;i[f]=-i[f];break}f=f+1&s}if(!i[f]){if(++a>e)return!1;i[f]=c+1}}return a===e}var at=class{constructor(e,i=!1){this.size=0,this.slots=Dn(e),this.a=new Uint32Array(e),this.b=new Uint32Array(e),this.count=new Uint32Array(e),this.sign=new Int32Array(e),i&&(this.first=new Uint32Array(e),this.second=new Uint32Array(e))}reset(){return this.slots.fill(0),this.count.fill(0,0,this.size),this.sign.fill(0,0,this.size),this.size=0,this}add(e,i,s){let a=Math.min(e,i),c=Math.max(e,i),h=this.slots,d=Gn(a,c)&h.length-1;for(;h[d];){let p=h[d]-1;if(this.a[p]===a&&this.b[p]===c)break;d=d+1&h.length-1}h[d]||(this.a[this.size]=a,this.b[this.size]=c,h[d]=++this.size);let f=h[d]-1;this.first&&(this.count[f]===0?this.first[f]=s:this.count[f]===1&&(this.second[f]=s)),this.count[f]++,this.sign[f]+=e<i?1:-1}};function Do(n,e){let i=Dn(n.length/3);return(s,a,c,h)=>{let d=Math.min(a,c,h),f=Math.max(a,c,h),p=a+c+h-d-f,_=Gn(d,p,f)&i.length-1;for(;i[_];){let y=i[_]-1,x=e[n[y]],v=e[n[y+1]],b=e[n[y+2]];if(Math.min(x,v,b)===d&&Math.max(x,v,b)===f&&x+v+b===a+c+h)return!0;_=_+1&i.length-1}return i[_]=s+1,!1}}function lt(n,e){let i=3*e;return[n[i],n[i+1],n[i+2]]}function Go(n,e,i,s){e*=3,i*=3,s*=3;let a=n[e]-n[0],c=n[e+1]-n[1],h=n[e+2]-n[2],d=n[i]-n[0],f=n[i+1]-n[1],p=n[i+2]-n[2],_=n[s]-n[0],y=n[s+1]-n[1],x=n[s+2]-n[2];return(a*(f*x-p*y)+c*(p*_-d*x)+h*(d*y-f*_))/6}function Oo(n,e){let i=Kt(n,!0);if(!i||i.map.some((a,c)=>a!==c)||!No(e))return!1;let s=0;for(let a=0;a<e.length;a+=3){let c=e[a],h=e[a+1],d=e[a+2];if($t(i.points,c,h,d))return!1;s+=Go(i.points,c,h,d)}return s>0}function ld(n,e,i,s,a){function c(d){for(;a[d]!==d;)a[d]=a[a[d]],d=a[d];return d}for(let d=0;d<s.size;d++){if(s.count[d]!==2)continue;let f=c(s.first[d]),p=c(s.second[d]);f!==p&&(a[p]=f)}let h=new Map;for(let d=0;d<i.length;d+=3){let f=c(d/3),p=lt(n,e[i[d]]),_=lt(n,e[i[d+1]]),y=lt(n,e[i[d+2]]),x=h.get(f);x||(x={origin:p,bounds:[p.slice(),p.slice()],volume:0,triangles:0},h.set(f,x));let{origin:v,bounds:b}=x,w=p.map((F,L)=>F-v[L]),A=_.map((F,L)=>F-v[L]),T=y.map((F,L)=>F-v[L]);x.volume+=(w[0]*(A[1]*T[2]-A[2]*T[1])+w[1]*(A[2]*T[0]-A[0]*T[2])+w[2]*(A[0]*T[1]-A[1]*T[0]))/6;for(let F=0;F<3;F++)b[0][F]=Math.min(b[0][F],p[F],_[F],y[F]),b[1][F]=Math.max(b[1][F],p[F],_[F],y[F]);x.triangles++}return[...h.values()].filter(d=>d.volume>0).sort((d,f)=>f.volume-d.volume).map(({origin:d,...f})=>f)}var Bo=4e5;function Qt(n,{maxTriangles:e=Bo,maxSegments:i=300,includeComponents:s=!1,includeIssueSegments:a=!1,edgeBuffer:c=null}={}){let h=n.vertices,d=n.triangles,f=[],p=[],_={boundary:0,nonmanifold:0,orientation:0,duplicate:0},y=I=>({ok:!1,complete:!0,triangles:0,removedDegenerate:0,counts:_,issues:[{code:I}],segments:p,volume:0});if(!Array.isArray(h)||!Array.isArray(d)||!h.length||h.length%3||!d.length||d.length%3)return y("invalid-mesh");if(d.length/3>e)return{...y("inspection-limit"),complete:!1,triangles:d.length/3};let x=Kt(h,!0);if(!x)return y("invalid-coordinate");let{points:v,map:b}=x,w=Do(d,b),A=!s&&c instanceof at&&c.a.length>=d.length?c.reset():new at(d.length,s),T=s?new Int32Array(d.length/3):null,F=null,L=0,z=0;for(let I=0;I<d.length;I+=3){let U=d[I],B=d[I+1],k=d[I+2];if(!$e(U,b.length)||!$e(B,b.length)||!$e(k,b.length))return y("invalid-index");let Q=b[U],te=b[B],O=b[k];if($t(v,Q,te,O)){F??=d.slice(0,I),L++;continue}let R=I/3-L;T&&(T[R]=R),F?.push(U,B,k),w(I,Q,te,O)&&_.duplicate++,z+=Go(v,Q,te,O),A.add(Q,te,R),A.add(te,O,R),A.add(O,Q,R)}F??=d;let D=a?{boundary:[],nonmanifold:[],orientation:[]}:null;for(let I=0;I<A.size;I++){let U=A.count[I]===1?"boundary":A.count[I]>2?"nonmanifold":A.sign[I]!==0?"orientation":null;U&&(_[U]++,p.length<i*6&&p.push(...lt(v,A.a[I]),...lt(v,A.b[I])),D&&D[U].length<i*6&&D[U].push(...lt(v,A.a[I]),...lt(v,A.b[I])))}for(let I of Object.keys(_))_[I]&&f.push({code:I,count:_[I]});return F.length?!f.length&&!(z>0)&&f.push({code:z<0?"inverted":"zero-volume"}):f.push({code:"empty-mesh"}),{ok:!f.length,complete:!0,triangles:F.length/3,removedDegenerate:L,counts:_,issues:f,segments:p,segmentsTruncated:Object.values(_).reduce((I,U)=>I+U,0)>i,volume:z,...D?{issueSegments:D}:{},...L?{cleanTriangles:F}:{},...T&&!f.length?{components:ld(v,b,F,A,T)}:{}}}var pr=()=>({version:1,printer:"A1 mini",material:"PETG",nozzleDiameter:.6,layerHeight:.24,minWall:1.2,clearance:.3,bed:[180,180,180]});function Bn(n){let e={...pr(),...n};for(let[i,s,a]of[["nozzleDiameter",.1,3],["layerHeight",.02,2],["minWall",.1,20],["clearance",0,5]])if(e[i]==null&&(e[i]=i==="layerHeight"?Math.min(.24,e.nozzleDiameter):pr()[i]),!Number.isFinite(e[i])||e[i]<s||e[i]>a)throw Error("\u5370\u5237\u6761\u4EF6\u306E\u6570\u5024\u304C\u7BC4\u56F2\u5916\u3067\u3059\uFF1A"+i);if(e.layerHeight>e.nozzleDiameter||!Array.isArray(e.bed)||e.bed.length!==3||e.bed.some(i=>!Number.isFinite(i)||i<20||i>2e3)||typeof e.printer!="string"||e.printer.length>80||typeof e.material!="string"||!e.material.trim()||e.material.length>40)throw Error("\u5370\u5237\u6761\u4EF6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return{version:1,printer:e.printer,material:e.material,nozzleDiameter:e.nozzleDiameter,layerHeight:e.layerHeight,minWall:e.minWall,clearance:e.clearance,bed:[...e.bed]}}var hd=pr();var mr=(n=!1)=>{typeof window<"u"&&window.dispatchEvent(new CustomEvent("forma-project-settings",{detail:{profile:Lo(),restoring:n}}))},Lo=()=>structuredClone(hd);var fd=!1;for(let n of["forma-rib-calibration","forma-rib-presets","forma-rib-trials"])globalThis.addEventListener?.(n,()=>{fd||mr(!1)});globalThis.addEventListener?.("forma-rib-search-changed",()=>mr(!1));globalThis.addEventListener?.("forma-rib-view-changed",()=>mr(!1));var dd='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>',pd='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',Ho="3D/3dmodel.model",Wo=new Uint8Array(0);function*md(n){let e=new TextEncoder,i=new Uint8Array(256*1024),s=0,a="";for(let c of n){if(c instanceof Uint8Array){s&&(yield i.subarray(0,s),s=0),a&&(yield e.encode(a),a=""),yield c;continue}if(a+=c,!(a.length<32768))for(;a.length;){let{read:h,written:d}=e.encodeInto(a,i.subarray(s));s+=d,a=a.slice(h),(a.length||s===i.length)&&(yield i.subarray(0,s),s=0)}}s&&(yield i.subarray(0,s)),a&&(yield e.encode(a))}function _d(n){let e=[],i=0,s=new cn((c,h)=>{if(c)throw c;e.push(h),i+=h.length});function a(c,h){let d=new jn(c,{level:6});s.add(d),d.push(h instanceof Uint8Array?h:ln(h),!0)}return a("[Content_Types].xml",dd),a("_rels/.rels",pd),s.add(n),(c,h=!1)=>{for(let[p,_]of Object.entries(c))a(p,_);if(s.end(),h)return new Blob(e,{type:"model/3mf"});let d=new Uint8Array(i),f=0;for(let p of e)d.set(p,f),f+=p.length;return d}}async function Yo(n,e={},i=()=>!0,s=!1){let a=()=>{if(!i())throw Error("\u30E2\u30C7\u30EB\u304C\u5909\u66F4\u3055\u308C\u305F\u305F\u30813MF\u51FA\u529B\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002")};a();let c;try{c=new CompressionStream("deflate-raw")}catch{}let h=c?new ft(Ho):new jn(Ho,{level:6}),d=c?.writable.getWriter(),f;d&&(h.compression=8,h.process=(x,v)=>{f=v?d.close():d.write(x)});let p=_d(h);async function _(){let x=performance.now();try{for(let v of md(n()))typeof window<"u"&&performance.now()-x>=32&&(await new Promise(b=>setTimeout(b,0)),x=performance.now()),a(),h.push(v,!1),d&&await f;h.push(Wo,!0),d&&await f}catch(v){throw d&&await d.abort(v).catch(()=>{}),v}}let y=c?.readable.pipeTo(new WritableStream({write(x){h.ondata(null,x,!1)},close(){h.ondata(null,Wo,!0)}}));return await Promise.all([_(),y]),a(),p(e,s)}var en=n=>String(n).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[e]);var Zo={source:"Bambu Studio installed factory profiles; A1 mini, Generic PLA/PETG",variants:{"PLA-0.4":{project:{name:"0.20mm Standard @BBL A1M",from:"system",nozzle_diameter:["0.4"],printer_variant:"0.4",auxiliary_fan:"0",apply_top_surface_compensation:"0",fan_direction:"undefine",best_object_pos:"0.7x0.5",default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_print_profile:"0.20mm Standard @BBL A1M",deretraction_speed:["30"],extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_clearance_dist_to_rod:"56.5",extruder_colour:["#018001"],enable_long_retraction_when_cut:"2",enable_pre_heating:"0",extruder_offset:["0x0"],gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",extruder_max_nozzle_count:["1"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],long_retractions_when_cut:["0"],machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_x:["20000","20000"],machine_max_acceleration_y:["20000","20000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_prepare_compensation_time:"260",machine_switch_extruder_time:"0",machine_unload_filament_time:"34",machine_hotend_change_time:"0",master_extruder_id:"1",max_layer_height:["0.28"],min_layer_height:["0.08"],nozzle_height:"4.76",nozzle_flush_dataset:["0"],printable_height:"180",printer_settings_id:"Bambu Lab A1 mini 0.4 nozzle",printer_structure:"i3",printer_technology:"FFF",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["0.8"],retraction_minimum_travel:["1"],retraction_speed:["30"],scan_first_layer:"0",silent_mode:"0",single_extruder_multi_material:"1",support_air_filtration:"0",support_cooling_filter:"0",cooling_filter_enabled:"0",auto_disable_filter_on_overheat:"0",support_chamber_temp_control:"0",support_object_skip_flush:"0",wipe:["1"],wrapping_exclude_area:[],z_hop:["0.4"],upward_compatible_machine:["Bambu Lab P1S 0.4 nozzle","Bambu Lab P1P 0.4 nozzle","Bambu Lab X1 0.4 nozzle","Bambu Lab X1 Carbon 0.4 nozzle","Bambu Lab X1E 0.4 nozzle","Bambu Lab A1 0.4 nozzle","Bambu Lab H2D 0.4 nozzle","Bambu Lab H2D Pro 0.4 nozzle","Bambu Lab H2S 0.4 nozzle","Bambu Lab P2S 0.4 nozzle","Bambu Lab H2C 0.4 nozzle"],machine_start_gcode:`;===== machine: A1 mini =========================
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
{endif}`,filament_type:"PETG",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"70",hot_plate_temp_initial_layer:"70",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"255",nozzle_temperature_initial_layer:"255",nozzle_temperature_range_high:"270",nozzle_temperature_range_low:"220",overhang_fan_speed:"90",overhang_fan_threshold:"10%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"12",slow_down_min_speed:"20",supertack_plate_temp:"70",supertack_plate_temp_initial_layer:"70",temperature_vitrification:"70",textured_plate_temp:"70",textured_plate_temp_initial_layer:"70",volumetric_speed_coefficients:"0 0 0 0 0 0"}}}};var Ct={project:{accel_to_decel_enable:"0",accel_to_decel_factor:"50%",apply_scarf_seam_on_circles:"1",apply_top_surface_compensation:"0",auto_disable_filter_on_overheat:"0",auxiliary_fan:"0",avoid_crossing_wall_includes_support:"0",bed_custom_model:"",bed_custom_texture:"",bed_exclude_area:[],bed_temperature_formula:"by_first_filament",before_layer_change_gcode:"",best_object_pos:"0.7,0.5",bottom_color_penetration_layers:"4",bottom_shell_layers:"4",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_angle:"0",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["50"],brim_object_gap:"0.1",brim_type:"auto_brim",brim_width:"5",change_filament_gcode:`;===== A1mini 20251031 =====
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
{endif}`,filament_type:"PLA",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"60",hot_plate_temp_initial_layer:"60",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"220",nozzle_temperature_initial_layer:"220",nozzle_temperature_range_high:"240",nozzle_temperature_range_low:"190",overhang_fan_speed:"100",overhang_fan_threshold:"50%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"8",slow_down_min_speed:"20",supertack_plate_temp:"45",supertack_plate_temp_initial_layer:"45",temperature_vitrification:"45",textured_plate_temp:"65",textured_plate_temp_initial_layer:"65",volumetric_speed_coefficients:"0 0 0 0 0 0"}};function qo(n,e){let i=n.length;if(i>32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let s=e?Bn(e):null,a=s?Zo.variants[s.material+"-"+s.nozzleDiameter]:null;if(s&&(!a||!/^(Bambu Lab )?A1 mini$/i.test(s.printer)||s.bed.some(p=>p!==180)))throw Error("Bambu\u5C02\u75283MF\u306FA1 mini\u30FBPLA/PETG\u30FB0.4/0.6 mm\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002\u4ED6\u306E\u6761\u4EF6\u306F\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u51FA\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let c={...Ct.project,...a?.project};i>1&&(c.wipe_tower_x=["10"],c.wipe_tower_y=["8"]),a&&(c.print_compatible_printers=[a.project.printer_settings_id]);for(let[p,_]of Object.entries({...Ct.filament,...a?.filament}))c[p]=Array(i).fill(_);if(s?.material==="PETG"&&c.curr_bed_type==="Cool Plate"&&Number(c.cool_plate_temp[0])===0){c.curr_bed_type="Textured PEI Plate";for(let p of["textured_plate_temp","textured_plate_temp_initial_layer"])c[p]=c[p].map(_=>String(Math.min(Number(_),65)))}for(let p of["inherits_group","different_settings_to_system"]){let[_,y,x]=Ct.project[p];c[p]=[_,...Array(i).fill(y),x]}c.filament_colour=n,c.default_filament_colour=n,c.filament_self_index=n.map((p,_)=>String(_+1));let[h,d]=Ct.project.flush_volumes_vector;c.flush_volumes_vector=n.flatMap(()=>[h,d]);let f=Ct.project.flush_volumes_matrix[1];if(c.flush_volumes_matrix=n.flatMap((p,_)=>n.map((y,x)=>_===x?"0":f)),s){let p=Number(c.min_layer_height?.[0]||.02),_=Number(c.max_layer_height?.[0]||s.nozzleDiameter);if(s.layerHeight<p||s.layerHeight>_)throw Error("\u3053\u306E\u30CE\u30BA\u30EB\u306E\u7A4D\u5C64\u30D4\u30C3\u30C1\u306F "+p+"\u301C"+_+" mm\u3067\u3059\u3002\u5370\u5237\u6761\u4EF6\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");c.layer_height=String(s.layerHeight),c.wall_loops=String(Math.max(2,Math.ceil(s.minWall/s.nozzleDiameter))),c.print_settings_id="FORMA CAD "+s.material+" "+s.nozzleDiameter+" / "+s.layerHeight,c.inherits_group=[a.project.print_settings_id,...Array(i).fill(a.filament.filament_settings_id),a.project.printer_settings_id]}return c}var XM=Object.freeze({purpose:"thread-display",version:1,tolerance:.1,angularTolerance:.35}),VM=Object.freeze({tolerance:.02,angularTolerance:.12});function _r(n){let e=n?.vertices,i=n?.triangles,s=Array.isArray(e)||e instanceof Float64Array||e instanceof Float32Array,a=Array.isArray(i)||i instanceof Uint32Array||i instanceof Uint16Array||i instanceof Uint8Array;if(!s||!a||!e.length||e.length%3||!i.length||i.length%3)throw Error("3MF\u306E\u5F62\u72B6\u30C7\u30FC\u30BF\u304C\u4E0D\u5B8C\u5168\u3067\u3059");if(i.length/3>4e5)throw Error("3MF\u306E\u4E09\u89D2\u5F62\u6570\u304C\u691C\u67FB\u306E\u4E0A\u9650\u3092\u8D85\u3048\u3066\u3044\u307E\u3059");let c=Kt(e);if(!c)throw Error("3MF\u306E\u9802\u70B9\u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059");let{points:h,map:d}=c,f=new Array(i.length),p=n.colors?[]:null,_=0;for(let A=0;A<i.length;A+=3){let T=i[A],F=i[A+1],L=i[A+2];if(!$e(T,d.length)||!$e(F,d.length)||!$e(L,d.length))throw Error("3MF\u306E\u4E09\u89D2\u5F62\u306E\u53C2\u7167\u5148\u304C\u4E0D\u6B63\u3067\u3059");let z=d[T],D=d[F],I=d[L];$t(h,z,D,I)||(f[_++]=z,f[_++]=D,f[_++]=I,p?.push(n.colors[A/3]))}f.length=_;let y={vertices:h,triangles:f,...p?{colors:p}:{}};if(Oo(h,f))return{mesh:y};let x=new at(f.length);for(let A=0;A<f.length;A+=3){let T=f[A],F=f[A+1],L=f[A+2];x.add(T,F),x.add(F,L),x.add(L,T)}let v=!1,b=!0;for(let A=0;A<x.size;A++)x.count[A]===2&&x.sign[A]===0||(v=!0,(x.count[A]<=2||x.sign[A]!==0)&&(b=!1));if(!f.length||v){let A=Error("3MF\u306E\u9762\u306E\u63A5\u7D9A\u306B\u554F\u984C\u304C\u3042\u308B\u305F\u3081\u51FA\u529B\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002\u5F62\u72B6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044");return v&&b&&(A.code="coincident-support-edges"),{mesh:y,error:A}}let w=Qt({vertices:h,triangles:f},{edgeBuffer:x});return!w.ok||w.removedDegenerate?{mesh:y,audit:w,error:Error("3MF\u306E\u5F62\u72B6\u3092\u30B9\u30E9\u30A4\u30B5\u30FC\u306E\u7CBE\u5EA6\u3067\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3002\u5F62\u72B6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044")}:{mesh:y}}async function Un(n){let e=typeof n=="string"?new TextEncoder().encode(n):n,i=await globalThis.crypto.subtle.digest("SHA-256",e);return Array.from(new Uint8Array(i),s=>s.toString(16).padStart(2,"0")).join("")}async function Jo(n){if(!n)return null;if(Array.isArray(n)){if(n.length<256||!n.every(Number.isFinite))return["array",n];n=Float64Array.from(n)}return ArrayBuffer.isView(n)?[n.constructor.name,n.byteLength,await Un(n)]:["other",n]}async function zn(n,e={}){let i=await Jo(n.vertices),s=await Jo(n.triangles),a=n.brep?await Un(n.brep):null;return Un(JSON.stringify({engine:3,...e,id:n.id,brep:a,vertices:i,triangles:s,colors:n.colors,color:n.color}))}function xd(n,e){let i=new Set,s=0;function a(c){if(typeof c=="string"){s+=16+c.length*2;return}if(!(c===null||typeof c!="object")&&!i.has(c)){if(i.add(c),s+=64,ArrayBuffer.isView(c)){a(c.buffer);return}if(c instanceof ArrayBuffer){s+=c.byteLength;return}if(Array.isArray(c)){s+=c.length*8;for(let h=0;h<c.length&&s<=e;h++)typeof c[h]!="number"&&a(c[h])}else for(let h of Object.keys(c)){if(s+=16+h.length*2,s>e)return;a(c[h])}}}return a(n),s}var tn=class{constructor(e=64*1024*1024){this.maxBytes=e,this.entries=new Map,this.bytes=0}get(e){let i=this.entries.get(e);return i?(this.entries.delete(e),this.entries.set(e,i),structuredClone(i.value)):null}set(e,i){let s=xd(i,this.maxBytes);if(!(s>this.maxBytes)){for(this.delete(e);this.bytes+s>this.maxBytes||this.entries.size>=96;)this.delete(this.entries.keys().next().value);this.entries.set(e,{value:structuredClone(i),bytes:s}),this.bytes+=s}}delete(e){let i=this.entries.get(e);i&&(this.bytes-=i.bytes,this.entries.delete(e))}clear(){this.entries.clear(),this.bytes=0}},lS=new tn;var jo=new tn(16*1024*1024);async function gr(n,e){let i=0,s=[];for(let a of n)try{let{vertices:c,triangles:h,colors:d}=a,f=e&&globalThis.crypto?.subtle?await zn({vertices:c,triangles:h,colors:d},{format:"indexed-3mf"}):null,p=f&&jo.get(f);if(p){i++,s.push(p);continue}let _=_r(a);_.error?_.error={message:_.error.message,code:_.error.code}:f&&jo.set(f,_),s.push(_)}catch(c){s.push({error:{message:c.message,code:c.code}})}return{results:s,reused:i}}function Md(n){if(n<3)return String(n*4);let e=n-3;return(e%15).toString(16).toUpperCase()+"F".repeat(Math.floor(e/15))+"C"}function yr(n,e,i){if(!Number.isSafeInteger(i)||i<0)throw Error("3MF\u306E\u4E09\u89D2\u5F62\u306E\u53C2\u7167\u5148\u304C\u4E0D\u6B63\u3067\u3059");let s=e;do n[e++]=48+i%10,i=Math.floor(i/10);while(i);for(let a=e-1;s<a;s++,a--){let c=n[s];n[s]=n[a],n[a]=c}return e}function*Sd(n,e,{defaultIndex:i,faces:s}){let a=new TextEncoder,c=[],h=a.encode('<triangle v1="'),d=a.encode('" v2="'),f=a.encode('" v3="'),p=0;for(let _=0;_<e.length;_+=3){let y=s?s[_/3]:i;if(!c[y]){let v=s?' paint_color="'+Md(y+1)+'"':"";c[y]=a.encode('" pid="1" p1="'+y+'" p2="'+y+'" p3="'+y+'"'+v+"/>")}let x=c[y];p+h.length+d.length+f.length+48+x.length>n.length&&(yield n.subarray(0,p),p=0),n.set(h,p),p=yr(n,p+h.length,e[_]),n.set(d,p),p=yr(n,p+d.length,e[_+1]),n.set(f,p),p=yr(n,p+f.length,e[_+2]),n.set(x,p),p+=x.length}p&&(yield n.subarray(0,p))}function bd(n,{assemblyName:e,bambuA1Mini:i=!1,placement:s,printProfile:a,candidateMetadata:c,filamentOrder:h}={}){let d=[],f=new Map,p=[],_=new Map,y=new Set,x=i&&h?.length>0,v=x?h.map(O=>O.toLowerCase()):[];v.forEach((O,R)=>{f.has(O)||f.set(O,R)});function b(O,R){let V=x?O.toLowerCase():O;if(x){if(y.add(V),Number.isInteger(R)&&v[R]===V)return R;if(!f.has(V))throw Error("\u51FA\u529B\u3059\u308B\u9762\u306E\u8272\u304C\u30D5\u30A3\u30E9\u30E1\u30F3\u30C8\u306E\u4E26\u3073\u306B\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002")}if(!f.has(V)){if(i&&v.length===32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");f.set(V,v.length),v.push(V)}return f.get(V)}let w=e&&n.length>1?{id:Symbol(),name:e}:null;for(let[O,R]of n.entries()){let V=b(R.colors?.[0]??R.color,R.filamentSlot),Y=!!R.colors||x&&!!R.faceFilamentSlots,ue=i?Uint8Array:Uint32Array,W=Y?new ue(R.triangles.length/3):null;if(W)for(let ie=0;ie<W.length;ie++)W[ie]=b(R.colors?.[ie]??R.color,R.faceFilamentSlots?.[ie]??R.filamentSlot);if(d.push({defaultIndex:V,faces:W}),R.brimWidth!==void 0&&(!Number.isFinite(R.brimWidth)||R.brimWidth<0||R.brimWidth>20))throw Error("3MF\u306E\u30D6\u30EA\u30E0\u5E45\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let se={id:O+2,name:R.name,filament:V+1,brimWidth:R.brimWidth,disableAutoSupport:R.disableAutoSupport===!0},ae=R.disableAutoSupport===!0||R.brimWidth!==void 0?R.group||{id:Symbol(),name:R.name}:w||R.group;if(ae){let ie=_.get(ae.id);if(ie||(ie={id:n.length+2+_.size,name:ae.name,filament:se.filament,disableAutoSupport:R.disableAutoSupport===!0,brimWidth:R.brimWidth,parts:[]},_.set(ae.id,ie),p.push(ie)),ie.brimWidth!==R.brimWidth||ie.disableAutoSupport!==(R.disableAutoSupport===!0))throw Error("\u540C\u3058\u5370\u5237\u30DC\u30C7\u30A3\u5185\u3067\u30D6\u30EA\u30E0\u30FB\u30B5\u30DD\u30FC\u30C8\u8A2D\u5B9A\u304C\u7570\u306A\u308A\u307E\u3059\u3002");ie.parts.push(se)}else p.push(se)}let A=new Set(v.map(Tt)),T=new Set(v.filter(O=>!At(O))),F=v.map(O=>{let R=Tt(O);if(!x&&At(O)&&T.has(R)){let V=parseInt(R.slice(1),16);do V=(V-1+16777216)%16777216,R="#"+V.toString(16).padStart(6,"0");while(A.has(R));A.add(R)}return T.add(R),R.toUpperCase()}),L=F.map(O=>'<m:color color="'+O+'FF"/>').join(""),z=s?' transform="'+[s.scale,0,0,0,s.scale,0,0,0,s.scale,...s.offset].join(" ")+'"':"",D=p.map(({id:O})=>'<item objectid="'+O+'"'+z+"/>").join(""),I=i?'<metadata name="Application">BambuStudio-02.04.00.70</metadata><metadata name="Designer">FORMA CAD</metadata><metadata name="BambuStudio:3mfVersion">1</metadata>':'<metadata name="Application">FormaCAD</metadata>'+(_.size?'<metadata name="BambuStudio:3mfVersion">1</metadata>':"");function*U(){let O=i?new Uint8Array(131072):null;yield'<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="ja" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:forma="urn:forma-cad:metadata" requiredextensions="m">'+I+(c?'<metadata name="forma:Candidate" preserve="1">'+en(JSON.stringify(c))+"</metadata>":"")+'<resources><m:colorgroup id="1">'+L+"</m:colorgroup>";for(let[R,V]of n.entries()){let{defaultIndex:Y,faces:ue}=d[R];yield'<object id="'+(R+2)+'" type="model" name="'+en(V.name)+'" pid="1" pindex="'+Y+'"><mesh><vertices>';for(let W=0;W<V.vertices.length;W+=3){let se=V.vertices[W],ae=V.vertices[W+1],ie=V.vertices[W+2];yield'<vertex x="'+se+'" y="'+ae+'" z="'+ie+'"/>'}if(yield"</vertices><triangles>",i)yield*Sd(O,V.triangles,d[R]);else for(let W=0;W<V.triangles.length;W+=3){let se=V.triangles[W],ae=V.triangles[W+1],ie=V.triangles[W+2],he=ue?ue[W/3]:Y;yield'<triangle v1="'+se+'" v2="'+ae+'" v3="'+ie+'" pid="1" p1="'+he+'" p2="'+he+'" p3="'+he+'"/>'}yield"</triangles></mesh></object>"}for(let R of _.values())yield'<object id="'+R.id+'" type="model" name="'+en(R.name)+'"><components>'+R.parts.map(V=>'<component objectid="'+V.id+'"/>').join("")+"</components></object>";yield"</resources><build>"+D+"</build></model>"}let B=(O,R)=>'<metadata key="'+O+'" value="'+en(String(R))+'"/>',k=p.map(O=>'<object id="'+O.id+'">'+B("name",O.name)+B("extruder",O.filament??1)+(O.disableAutoSupport?B("enable_support","0"):"")+(O.brimWidth!==void 0||O.disableAutoSupport?B("brim_type",(O.brimWidth??2.5)>0?"outer_only":"no_brim")+B("brim_width",O.brimWidth??2.5):"")+(O.parts||[]).map(R=>'<part id="'+R.id+'" subtype="normal_part">'+B("name",R.name)+B("extruder",R.filament)+B("matrix","1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1")+"</part>").join("")+"</object>").join(""),Q="<plate>"+B("plater_id",1)+p.map((O,R)=>"<model_instance>"+B("object_id",O.id)+B("instance_id",0)+B("identify_id",R+1)+"</model_instance>").join("")+"</plate>",te={};return a&&(te["Metadata/forma_print_profile.json"]=JSON.stringify(Bn(a))),(i||_.size)&&(te["Metadata/model_settings.config"]='<?xml version="1.0" encoding="UTF-8"?><config>'+k+Q+"</config>"),i&&(te["Metadata/project_settings.config"]=JSON.stringify(qo(F,a))),{model:U,config:te,colorCount:x?y.size:f.size}}async function Ko(n,e={}){let{isCurrent:i,background:s,...a}=e,c=async()=>{let{model:d,config:f,colorCount:p}=bd(n,e);return{data:await Yo(d,f,i,e.asBlob),colorCount:p}};if(!un(n,s))return c();let h=n.map(({exportRepair:d,brep:f,sourceRanges:p,brushBaseColors:_,...y})=>y);return hn("\u8272\u4ED8\u304D3MF\u306E\u5909\u63DB\u3068\u5727\u7E2E","3mf",{parts:h,options:a},c,i,s)}async function wd({action:n,parts:e,options:i,reuse:s}){switch(n){case"index":return gr(e,s);case"keys":{let a=[];for(let c of e)a.push(await zn(c,i));return a}case"stl":return As(e);case"3mf":return Ko(e,i);case"plate-zip":return Vr(e);default:throw Error("\u51FA\u529B\u5F62\u5F0F\u304C\u4E0D\u6B63\u3067\u3059")}}self.onmessage=async({data:{id:n,payload:e}})=>{try{let i=await wd(e),s=i?.data??i;self.postMessage({id:n,result:i},ArrayBuffer.isView(s)?[s.buffer]:[])}catch(i){self.postMessage({id:n,error:i.message||String(i),code:i.code})}};
/*! Bundled license information:

three/examples/jsm/libs/fflate.module.js:
  (*!
  fflate - fast JavaScript compression/decompression
  <https://101arrowz.github.io/fflate>
  Licensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE
  version 0.8.2
  *)

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
