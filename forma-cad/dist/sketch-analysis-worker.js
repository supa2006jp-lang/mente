var Tc=Object.create;var Xs=Object.defineProperty;var wc=Object.getOwnPropertyDescriptor;var Ac=Object.getOwnPropertyNames;var Cc=Object.getPrototypeOf,Pc=Object.prototype.hasOwnProperty;var st=(i,t)=>()=>{try{return t||i((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}};var Ic=(i,t,e,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Ac(t))!Pc.call(i,o)&&o!==e&&Xs(i,o,{get:()=>t[o],enumerable:!(r=wc(t,o))||r.enumerable});return i};var Kn=(i,t,e)=>(e=i!=null?Tc(Cc(i)):{},Ic(t||!i||!i.__esModule?Xs(e,"default",{value:i,enumerable:!0}):e,i));var Wi=st((ev,Xi)=>{(function(){"use strict";var i={};i.version="6.4.2.2",i.use_lines=!0,i.use_xyz=!1;var t=!1;typeof Xi<"u"&&Xi.exports?(Xi.exports=i,t=!0):(typeof define=="function"&&define.amd&&define(i),typeof document<"u"?window.ClipperLib=i:self.ClipperLib=i);var e;if(t){var r="chrome";e="Netscape"}else{var r=navigator.userAgent.toString().toLowerCase();e=navigator.appName}var o={};r.indexOf("chrome")!=-1&&r.indexOf("chromium")==-1?o.chrome=1:o.chrome=0,r.indexOf("chromium")!=-1?o.chromium=1:o.chromium=0,r.indexOf("safari")!=-1&&r.indexOf("chrome")==-1&&r.indexOf("chromium")==-1?o.safari=1:o.safari=0,r.indexOf("firefox")!=-1?o.firefox=1:o.firefox=0,r.indexOf("firefox/17")!=-1?o.firefox17=1:o.firefox17=0,r.indexOf("firefox/15")!=-1?o.firefox15=1:o.firefox15=0,r.indexOf("firefox/3")!=-1?o.firefox3=1:o.firefox3=0,r.indexOf("opera")!=-1?o.opera=1:o.opera=0,r.indexOf("msie 10")!=-1?o.msie10=1:o.msie10=0,r.indexOf("msie 9")!=-1?o.msie9=1:o.msie9=0,r.indexOf("msie 8")!=-1?o.msie8=1:o.msie8=0,r.indexOf("msie 7")!=-1?o.msie7=1:o.msie7=0,r.indexOf("msie ")!=-1?o.msie=1:o.msie=0,i.biginteger_used=null;var l,c=0xdeadbeefcafe,f=(c&16777215)==15715070;function h(n,s,a){i.biginteger_used=1,n!=null&&(typeof n=="number"&&typeof s>"u"?this.fromInt(n):typeof n=="number"?this.fromNumber(n,s,a):s==null&&typeof n!="string"?this.fromString(n,256):this.fromString(n,s))}function p(){return new h(null,void 0,void 0)}function m(n,s,a,u,d,g){for(;--g>=0;){var _=s*this[n++]+a[u]+d;d=Math.floor(_/67108864),a[u++]=_&67108863}return d}function y(n,s,a,u,d,g){for(var _=s&32767,S=s>>15;--g>=0;){var b=this[n]&32767,A=this[n++]>>15,L=S*b+A*_;b=_*b+((L&32767)<<15)+a[u]+(d&1073741823),d=(b>>>30)+(L>>>15)+S*A+(d>>>30),a[u++]=b&1073741823}return d}function x(n,s,a,u,d,g){for(var _=s&16383,S=s>>14;--g>=0;){var b=this[n]&16383,A=this[n++]>>14,L=S*b+A*_;b=_*b+((L&16383)<<14)+a[u]+d,d=(b>>28)+(L>>14)+S*A,a[u++]=b&268435455}return d}f&&e=="Microsoft Internet Explorer"?(h.prototype.am=y,l=30):f&&e!="Netscape"?(h.prototype.am=m,l=26):(h.prototype.am=x,l=28),h.prototype.DB=l,h.prototype.DM=(1<<l)-1,h.prototype.DV=1<<l;var v=52;h.prototype.FV=Math.pow(2,v),h.prototype.F1=v-l,h.prototype.F2=2*l-v;var M="0123456789abcdefghijklmnopqrstuvwxyz",E=new Array,T,I;for(T=48,I=0;I<=9;++I)E[T++]=I;for(T=97,I=10;I<36;++I)E[T++]=I;for(T=65,I=10;I<36;++I)E[T++]=I;function N(n){return M.charAt(n)}function C(n,s){var a=E[n.charCodeAt(s)];return a??-1}function P(n){for(var s=this.t-1;s>=0;--s)n[s]=this[s];n.t=this.t,n.s=this.s}function O(n){this.t=1,this.s=n<0?-1:0,n>0?this[0]=n:n<-1?this[0]=n+this.DV:this.t=0}function U(n){var s=p();return s.fromInt(n),s}function F(n,s){var a;if(s==16)a=4;else if(s==8)a=3;else if(s==256)a=8;else if(s==2)a=1;else if(s==32)a=5;else if(s==4)a=2;else{this.fromRadix(n,s);return}this.t=0,this.s=0;for(var u=n.length,d=!1,g=0;--u>=0;){var _=a==8?n[u]&255:C(n,u);if(_<0){n.charAt(u)=="-"&&(d=!0);continue}d=!1,g==0?this[this.t++]=_:g+a>this.DB?(this[this.t-1]|=(_&(1<<this.DB-g)-1)<<g,this[this.t++]=_>>this.DB-g):this[this.t-1]|=_<<g,g+=a,g>=this.DB&&(g-=this.DB)}a==8&&(n[0]&128)!=0&&(this.s=-1,g>0&&(this[this.t-1]|=(1<<this.DB-g)-1<<g)),this.clamp(),d&&h.ZERO.subTo(this,this)}function D(){for(var n=this.s&this.DM;this.t>0&&this[this.t-1]==n;)--this.t}function V(n){if(this.s<0)return"-"+this.negate().toString(n);var s;if(n==16)s=4;else if(n==8)s=3;else if(n==2)s=1;else if(n==32)s=5;else if(n==4)s=2;else return this.toRadix(n);var a=(1<<s)-1,u,d=!1,g="",_=this.t,S=this.DB-_*this.DB%s;if(_-- >0)for(S<this.DB&&(u=this[_]>>S)>0&&(d=!0,g=N(u));_>=0;)S<s?(u=(this[_]&(1<<S)-1)<<s-S,u|=this[--_]>>(S+=this.DB-s)):(u=this[_]>>(S-=s)&a,S<=0&&(S+=this.DB,--_)),u>0&&(d=!0),d&&(g+=N(u));return d?g:"0"}function J(){var n=p();return h.ZERO.subTo(this,n),n}function Y(){return this.s<0?this.negate():this}function tt(n){var s=this.s-n.s;if(s!=0)return s;var a=this.t;if(s=a-n.t,s!=0)return this.s<0?-s:s;for(;--a>=0;)if((s=this[a]-n[a])!=0)return s;return 0}function G(n){var s=1,a;return(a=n>>>16)!=0&&(n=a,s+=16),(a=n>>8)!=0&&(n=a,s+=8),(a=n>>4)!=0&&(n=a,s+=4),(a=n>>2)!=0&&(n=a,s+=2),(a=n>>1)!=0&&(n=a,s+=1),s}function Q(){return this.t<=0?0:this.DB*(this.t-1)+G(this[this.t-1]^this.s&this.DM)}function X(n,s){var a;for(a=this.t-1;a>=0;--a)s[a+n]=this[a];for(a=n-1;a>=0;--a)s[a]=0;s.t=this.t+n,s.s=this.s}function pt(n,s){for(var a=n;a<this.t;++a)s[a-n]=this[a];s.t=Math.max(this.t-n,0),s.s=this.s}function xt(n,s){var a=n%this.DB,u=this.DB-a,d=(1<<u)-1,g=Math.floor(n/this.DB),_=this.s<<a&this.DM,S;for(S=this.t-1;S>=0;--S)s[S+g+1]=this[S]>>u|_,_=(this[S]&d)<<a;for(S=g-1;S>=0;--S)s[S]=0;s[g]=_,s.t=this.t+g+1,s.s=this.s,s.clamp()}function At(n,s){s.s=this.s;var a=Math.floor(n/this.DB);if(a>=this.t){s.t=0;return}var u=n%this.DB,d=this.DB-u,g=(1<<u)-1;s[0]=this[a]>>u;for(var _=a+1;_<this.t;++_)s[_-a-1]|=(this[_]&g)<<d,s[_-a]=this[_]>>u;u>0&&(s[this.t-a-1]|=(this.s&g)<<d),s.t=this.t-a,s.clamp()}function Ht(n,s){for(var a=0,u=0,d=Math.min(n.t,this.t);a<d;)u+=this[a]-n[a],s[a++]=u&this.DM,u>>=this.DB;if(n.t<this.t){for(u-=n.s;a<this.t;)u+=this[a],s[a++]=u&this.DM,u>>=this.DB;u+=this.s}else{for(u+=this.s;a<n.t;)u-=n[a],s[a++]=u&this.DM,u>>=this.DB;u-=n.s}s.s=u<0?-1:0,u<-1?s[a++]=this.DV+u:u>0&&(s[a++]=u),s.t=a,s.clamp()}function Gt(n,s){var a=this.abs(),u=n.abs(),d=a.t;for(s.t=d+u.t;--d>=0;)s[d]=0;for(d=0;d<u.t;++d)s[d+a.t]=a.am(0,u[d],s,d,0,a.t);s.s=0,s.clamp(),this.s!=n.s&&h.ZERO.subTo(s,s)}function re(n){for(var s=this.abs(),a=n.t=2*s.t;--a>=0;)n[a]=0;for(a=0;a<s.t-1;++a){var u=s.am(a,s[a],n,2*a,0,1);(n[a+s.t]+=s.am(a+1,2*s[a],n,2*a+1,u,s.t-a-1))>=s.DV&&(n[a+s.t]-=s.DV,n[a+s.t+1]=1)}n.t>0&&(n[n.t-1]+=s.am(a,s[a],n,2*a,0,1)),n.s=0,n.clamp()}function Wn(n,s,a){var u=n.abs();if(!(u.t<=0)){var d=this.abs();if(d.t<u.t){s?.fromInt(0),a!=null&&this.copyTo(a);return}a==null&&(a=p());var g=p(),_=this.s,S=n.s,b=this.DB-G(u[u.t-1]);b>0?(u.lShiftTo(b,g),d.lShiftTo(b,a)):(u.copyTo(g),d.copyTo(a));var A=g.t,L=g[A-1];if(L!=0){var R=L*(1<<this.F1)+(A>1?g[A-2]>>this.F2:0),B=this.FV/R,H=(1<<this.F1)/R,Z=1<<this.F2,K=a.t,nt=K-A,Et=s??p();for(g.dlShiftTo(nt,Et),a.compareTo(Et)>=0&&(a[a.t++]=1,a.subTo(Et,a)),h.ONE.dlShiftTo(A,Et),Et.subTo(g,g);g.t<A;)g[g.t++]=0;for(;--nt>=0;){var Wt=a[--K]==L?this.DM:Math.floor(a[K]*B+(a[K-1]+Z)*H);if((a[K]+=g.am(0,Wt,a,nt,0,A))<Wt)for(g.dlShiftTo(nt,Et),a.subTo(Et,a);a[K]<--Wt;)a.subTo(Et,a)}s!=null&&(a.drShiftTo(A,s),_!=S&&h.ZERO.subTo(s,s)),a.t=A,a.clamp(),b>0&&a.rShiftTo(b,a),_<0&&h.ZERO.subTo(a,a)}}}function Yn(n){var s=p();return this.abs().divRemTo(n,null,s),this.s<0&&s.compareTo(h.ZERO)>0&&n.subTo(s,s),s}function Xt(n){this.m=n}function qn(n){return n.s<0||n.compareTo(this.m)>=0?n.mod(this.m):n}function Zn(n){return n}function Jn(n){n.divRemTo(this.m,null,n)}function ve(n,s,a){n.multiplyTo(s,a),this.reduce(a)}function Me(n,s){n.squareTo(s),this.reduce(s)}Xt.prototype.convert=qn,Xt.prototype.revert=Zn,Xt.prototype.reduce=Jn,Xt.prototype.mulTo=ve,Xt.prototype.sqrTo=Me;function Se(){if(this.t<1)return 0;var n=this[0];if((n&1)==0)return 0;var s=n&3;return s=s*(2-(n&15)*s)&15,s=s*(2-(n&255)*s)&255,s=s*(2-((n&65535)*s&65535))&65535,s=s*(2-n*s%this.DV)%this.DV,s>0?this.DV-s:-s}function Bt(n){this.m=n,this.mp=n.invDigit(),this.mpl=this.mp&32767,this.mph=this.mp>>15,this.um=(1<<n.DB-15)-1,this.mt2=2*n.t}function fn(n){var s=p();return n.abs().dlShiftTo(this.m.t,s),s.divRemTo(this.m,null,s),n.s<0&&s.compareTo(h.ZERO)>0&&this.m.subTo(s,s),s}function ll(n){var s=p();return n.copyTo(s),this.reduce(s),s}function cl(n){for(;n.t<=this.mt2;)n[n.t++]=0;for(var s=0;s<this.m.t;++s){var a=n[s]&32767,u=a*this.mpl+((a*this.mph+(n[s]>>15)*this.mpl&this.um)<<15)&n.DM;for(a=s+this.m.t,n[a]+=this.m.am(0,u,n,s,0,this.m.t);n[a]>=n.DV;)n[a]-=n.DV,n[++a]++}n.clamp(),n.drShiftTo(this.m.t,n),n.compareTo(this.m)>=0&&n.subTo(this.m,n)}function ul(n,s){n.squareTo(s),this.reduce(s)}function hl(n,s,a){n.multiplyTo(s,a),this.reduce(a)}Bt.prototype.convert=fn,Bt.prototype.revert=ll,Bt.prototype.reduce=cl,Bt.prototype.mulTo=hl,Bt.prototype.sqrTo=ul;function fl(){return(this.t>0?this[0]&1:this.s)==0}function dl(n,s){if(n>4294967295||n<1)return h.ONE;var a=p(),u=p(),d=s.convert(this),g=G(n)-1;for(d.copyTo(a);--g>=0;)if(s.sqrTo(a,u),(n&1<<g)>0)s.mulTo(u,d,a);else{var _=a;a=u,u=_}return s.revert(a)}function pl(n,s){var a;return n<256||s.isEven()?a=new Xt(s):a=new Bt(s),this.exp(n,a)}h.prototype.copyTo=P,h.prototype.fromInt=O,h.prototype.fromString=F,h.prototype.clamp=D,h.prototype.dlShiftTo=X,h.prototype.drShiftTo=pt,h.prototype.lShiftTo=xt,h.prototype.rShiftTo=At,h.prototype.subTo=Ht,h.prototype.multiplyTo=Gt,h.prototype.squareTo=re,h.prototype.divRemTo=Wn,h.prototype.invDigit=Se,h.prototype.isEven=fl,h.prototype.exp=dl,h.prototype.toString=V,h.prototype.negate=J,h.prototype.abs=Y,h.prototype.compareTo=tt,h.prototype.bitLength=Q,h.prototype.mod=Yn,h.prototype.modPowInt=pl,h.ZERO=U(0),h.ONE=U(1);function ml(){var n=p();return this.copyTo(n),n}function gl(){if(this.s<0){if(this.t==1)return this[0]-this.DV;if(this.t==0)return-1}else{if(this.t==1)return this[0];if(this.t==0)return 0}return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function yl(){return this.t==0?this.s:this[0]<<24>>24}function xl(){return this.t==0?this.s:this[0]<<16>>16}function _l(n){return Math.floor(Math.LN2*this.DB/Math.log(n))}function vl(){return this.s<0?-1:this.t<=0||this.t==1&&this[0]<=0?0:1}function Ml(n){if(n==null&&(n=10),this.signum()==0||n<2||n>36)return"0";var s=this.chunkSize(n),a=Math.pow(n,s),u=U(a),d=p(),g=p(),_="";for(this.divRemTo(u,d,g);d.signum()>0;)_=(a+g.intValue()).toString(n).substr(1)+_,d.divRemTo(u,d,g);return g.intValue().toString(n)+_}function Sl(n,s){this.fromInt(0),s==null&&(s=10);for(var a=this.chunkSize(s),u=Math.pow(s,a),d=!1,g=0,_=0,S=0;S<n.length;++S){var b=C(n,S);if(b<0){n.charAt(S)=="-"&&this.signum()==0&&(d=!0);continue}_=s*_+b,++g>=a&&(this.dMultiply(u),this.dAddOffset(_,0),g=0,_=0)}g>0&&(this.dMultiply(Math.pow(s,g)),this.dAddOffset(_,0)),d&&h.ZERO.subTo(this,this)}function bl(n,s,a){if(typeof s=="number")if(n<2)this.fromInt(1);else for(this.fromNumber(n,a),this.testBit(n-1)||this.bitwiseTo(h.ONE.shiftLeft(n-1),or,this),this.isEven()&&this.dAddOffset(1,0);!this.isProbablePrime(s);)this.dAddOffset(2,0),this.bitLength()>n&&this.subTo(h.ONE.shiftLeft(n-1),this);else{var u=new Array,d=n&7;u.length=(n>>3)+1,s.nextBytes(u),d>0?u[0]&=(1<<d)-1:u[0]=0,this.fromString(u,256)}}function El(){var n=this.t,s=new Array;s[0]=this.s;var a=this.DB-n*this.DB%8,u,d=0;if(n-- >0)for(a<this.DB&&(u=this[n]>>a)!=(this.s&this.DM)>>a&&(s[d++]=u|this.s<<this.DB-a);n>=0;)a<8?(u=(this[n]&(1<<a)-1)<<8-a,u|=this[--n]>>(a+=this.DB-8)):(u=this[n]>>(a-=8)&255,a<=0&&(a+=this.DB,--n)),(u&128)!=0&&(u|=-256),d==0&&(this.s&128)!=(u&128)&&++d,(d>0||u!=this.s)&&(s[d++]=u);return s}function Tl(n){return this.compareTo(n)==0}function wl(n){return this.compareTo(n)<0?this:n}function Al(n){return this.compareTo(n)>0?this:n}function Cl(n,s,a){var u,d,g=Math.min(n.t,this.t);for(u=0;u<g;++u)a[u]=s(this[u],n[u]);if(n.t<this.t){for(d=n.s&this.DM,u=g;u<this.t;++u)a[u]=s(this[u],d);a.t=this.t}else{for(d=this.s&this.DM,u=g;u<n.t;++u)a[u]=s(d,n[u]);a.t=n.t}a.s=s(this.s,n.s),a.clamp()}function Pl(n,s){return n&s}function Il(n){var s=p();return this.bitwiseTo(n,Pl,s),s}function or(n,s){return n|s}function Rl(n){var s=p();return this.bitwiseTo(n,or,s),s}function zs(n,s){return n^s}function Ll(n){var s=p();return this.bitwiseTo(n,zs,s),s}function Vs(n,s){return n&~s}function Nl(n){var s=p();return this.bitwiseTo(n,Vs,s),s}function Dl(){for(var n=p(),s=0;s<this.t;++s)n[s]=this.DM&~this[s];return n.t=this.t,n.s=~this.s,n}function Ol(n){var s=p();return n<0?this.rShiftTo(-n,s):this.lShiftTo(n,s),s}function Fl(n){var s=p();return n<0?this.lShiftTo(-n,s):this.rShiftTo(n,s),s}function Bl(n){if(n==0)return-1;var s=0;return(n&65535)==0&&(n>>=16,s+=16),(n&255)==0&&(n>>=8,s+=8),(n&15)==0&&(n>>=4,s+=4),(n&3)==0&&(n>>=2,s+=2),(n&1)==0&&++s,s}function Ul(){for(var n=0;n<this.t;++n)if(this[n]!=0)return n*this.DB+Bl(this[n]);return this.s<0?this.t*this.DB:-1}function kl(n){for(var s=0;n!=0;)n&=n-1,++s;return s}function zl(){for(var n=0,s=this.s&this.DM,a=0;a<this.t;++a)n+=kl(this[a]^s);return n}function Vl(n){var s=Math.floor(n/this.DB);return s>=this.t?this.s!=0:(this[s]&1<<n%this.DB)!=0}function Hl(n,s){var a=h.ONE.shiftLeft(n);return this.bitwiseTo(a,s,a),a}function Gl(n){return this.changeBit(n,or)}function Xl(n){return this.changeBit(n,Vs)}function Wl(n){return this.changeBit(n,zs)}function Yl(n,s){for(var a=0,u=0,d=Math.min(n.t,this.t);a<d;)u+=this[a]+n[a],s[a++]=u&this.DM,u>>=this.DB;if(n.t<this.t){for(u+=n.s;a<this.t;)u+=this[a],s[a++]=u&this.DM,u>>=this.DB;u+=this.s}else{for(u+=this.s;a<n.t;)u+=n[a],s[a++]=u&this.DM,u>>=this.DB;u+=n.s}s.s=u<0?-1:0,u>0?s[a++]=u:u<-1&&(s[a++]=this.DV+u),s.t=a,s.clamp()}function ql(n){var s=p();return this.addTo(n,s),s}function Zl(n){var s=p();return this.subTo(n,s),s}function Jl(n){var s=p();return this.multiplyTo(n,s),s}function Kl(){var n=p();return this.squareTo(n),n}function $l(n){var s=p();return this.divRemTo(n,s,null),s}function jl(n){var s=p();return this.divRemTo(n,null,s),s}function Ql(n){var s=p(),a=p();return this.divRemTo(n,s,a),new Array(s,a)}function tc(n){this[this.t]=this.am(0,n-1,this,0,0,this.t),++this.t,this.clamp()}function ec(n,s){if(n!=0){for(;this.t<=s;)this[this.t++]=0;for(this[s]+=n;this[s]>=this.DV;)this[s]-=this.DV,++s>=this.t&&(this[this.t++]=0),++this[s]}}function dn(){}function Hs(n){return n}function nc(n,s,a){n.multiplyTo(s,a)}function ic(n,s){n.squareTo(s)}dn.prototype.convert=Hs,dn.prototype.revert=Hs,dn.prototype.mulTo=nc,dn.prototype.sqrTo=ic;function rc(n){return this.exp(n,new dn)}function sc(n,s,a){var u=Math.min(this.t+n.t,s);for(a.s=0,a.t=u;u>0;)a[--u]=0;var d;for(d=a.t-this.t;u<d;++u)a[u+this.t]=this.am(0,n[u],a,u,0,this.t);for(d=Math.min(n.t,s);u<d;++u)this.am(0,n[u],a,u,0,s-u);a.clamp()}function oc(n,s,a){--s;var u=a.t=this.t+n.t-s;for(a.s=0;--u>=0;)a[u]=0;for(u=Math.max(s-this.t,0);u<n.t;++u)a[this.t+u-s]=this.am(s-u,n[u],a,0,0,this.t+u-s);a.clamp(),a.drShiftTo(1,a)}function De(n){this.r2=p(),this.q3=p(),h.ONE.dlShiftTo(2*n.t,this.r2),this.mu=this.r2.divide(n),this.m=n}function ac(n){if(n.s<0||n.t>2*this.m.t)return n.mod(this.m);if(n.compareTo(this.m)<0)return n;var s=p();return n.copyTo(s),this.reduce(s),s}function lc(n){return n}function cc(n){for(n.drShiftTo(this.m.t-1,this.r2),n.t>this.m.t+1&&(n.t=this.m.t+1,n.clamp()),this.mu.multiplyUpperTo(this.r2,this.m.t+1,this.q3),this.m.multiplyLowerTo(this.q3,this.m.t+1,this.r2);n.compareTo(this.r2)<0;)n.dAddOffset(1,this.m.t+1);for(n.subTo(this.r2,n);n.compareTo(this.m)>=0;)n.subTo(this.m,n)}function uc(n,s){n.squareTo(s),this.reduce(s)}function hc(n,s,a){n.multiplyTo(s,a),this.reduce(a)}De.prototype.convert=ac,De.prototype.revert=lc,De.prototype.reduce=cc,De.prototype.mulTo=hc,De.prototype.sqrTo=uc;function fc(n,s){var a=n.bitLength(),u,d=U(1),g;if(a<=0)return d;a<18?u=1:a<48?u=3:a<144?u=4:a<768?u=5:u=6,a<8?g=new Xt(s):s.isEven()?g=new De(s):g=new Bt(s);var _=new Array,S=3,b=u-1,A=(1<<u)-1;if(_[1]=g.convert(this),u>1){var L=p();for(g.sqrTo(_[1],L);S<=A;)_[S]=p(),g.mulTo(L,_[S-2],_[S]),S+=2}var R=n.t-1,B,H=!0,Z=p(),K;for(a=G(n[R])-1;R>=0;){for(a>=b?B=n[R]>>a-b&A:(B=(n[R]&(1<<a+1)-1)<<b-a,R>0&&(B|=n[R-1]>>this.DB+a-b)),S=u;(B&1)==0;)B>>=1,--S;if((a-=S)<0&&(a+=this.DB,--R),H)_[B].copyTo(d),H=!1;else{for(;S>1;)g.sqrTo(d,Z),g.sqrTo(Z,d),S-=2;S>0?g.sqrTo(d,Z):(K=d,d=Z,Z=K),g.mulTo(Z,_[B],d)}for(;R>=0&&(n[R]&1<<a)==0;)g.sqrTo(d,Z),K=d,d=Z,Z=K,--a<0&&(a=this.DB-1,--R)}return g.revert(d)}function dc(n){var s=this.s<0?this.negate():this.clone(),a=n.s<0?n.negate():n.clone();if(s.compareTo(a)<0){var u=s;s=a,a=u}var d=s.getLowestSetBit(),g=a.getLowestSetBit();if(g<0)return s;for(d<g&&(g=d),g>0&&(s.rShiftTo(g,s),a.rShiftTo(g,a));s.signum()>0;)(d=s.getLowestSetBit())>0&&s.rShiftTo(d,s),(d=a.getLowestSetBit())>0&&a.rShiftTo(d,a),s.compareTo(a)>=0?(s.subTo(a,s),s.rShiftTo(1,s)):(a.subTo(s,a),a.rShiftTo(1,a));return g>0&&a.lShiftTo(g,a),a}function pc(n){if(n<=0)return 0;var s=this.DV%n,a=this.s<0?n-1:0;if(this.t>0)if(s==0)a=this[0]%n;else for(var u=this.t-1;u>=0;--u)a=(s*a+this[u])%n;return a}function mc(n){var s=n.isEven();if(this.isEven()&&s||n.signum()==0)return h.ZERO;for(var a=n.clone(),u=this.clone(),d=U(1),g=U(0),_=U(0),S=U(1);a.signum()!=0;){for(;a.isEven();)a.rShiftTo(1,a),s?((!d.isEven()||!g.isEven())&&(d.addTo(this,d),g.subTo(n,g)),d.rShiftTo(1,d)):g.isEven()||g.subTo(n,g),g.rShiftTo(1,g);for(;u.isEven();)u.rShiftTo(1,u),s?((!_.isEven()||!S.isEven())&&(_.addTo(this,_),S.subTo(n,S)),_.rShiftTo(1,_)):S.isEven()||S.subTo(n,S),S.rShiftTo(1,S);a.compareTo(u)>=0?(a.subTo(u,a),s&&d.subTo(_,d),g.subTo(S,g)):(u.subTo(a,u),s&&_.subTo(d,_),S.subTo(g,S))}if(u.compareTo(h.ONE)!=0)return h.ZERO;if(S.compareTo(n)>=0)return S.subtract(n);if(S.signum()<0)S.addTo(n,S);else return S;return S.signum()<0?S.add(n):S}var Mt=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,317,331,337,347,349,353,359,367,373,379,383,389,397,401,409,419,421,431,433,439,443,449,457,461,463,467,479,487,491,499,503,509,521,523,541,547,557,563,569,571,577,587,593,599,601,607,613,617,619,631,641,643,647,653,659,661,673,677,683,691,701,709,719,727,733,739,743,751,757,761,769,773,787,797,809,811,821,823,827,829,839,853,857,859,863,877,881,883,887,907,911,919,929,937,941,947,953,967,971,977,983,991,997],gc=(1<<26)/Mt[Mt.length-1];function yc(n){var s,a=this.abs();if(a.t==1&&a[0]<=Mt[Mt.length-1]){for(s=0;s<Mt.length;++s)if(a[0]==Mt[s])return!0;return!1}if(a.isEven())return!1;for(s=1;s<Mt.length;){for(var u=Mt[s],d=s+1;d<Mt.length&&u<gc;)u*=Mt[d++];for(u=a.modInt(u);s<d;)if(u%Mt[s++]==0)return!1}return a.millerRabin(n)}function xc(n){var s=this.subtract(h.ONE),a=s.getLowestSetBit();if(a<=0)return!1;var u=s.shiftRight(a);n=n+1>>1,n>Mt.length&&(n=Mt.length);for(var d=p(),g=0;g<n;++g){d.fromInt(Mt[Math.floor(Math.random()*Mt.length)]);var _=d.modPow(u,this);if(_.compareTo(h.ONE)!=0&&_.compareTo(s)!=0){for(var S=1;S++<a&&_.compareTo(s)!=0;)if(_=_.modPowInt(2,this),_.compareTo(h.ONE)==0)return!1;if(_.compareTo(s)!=0)return!1}}return!0}h.prototype.chunkSize=_l,h.prototype.toRadix=Ml,h.prototype.fromRadix=Sl,h.prototype.fromNumber=bl,h.prototype.bitwiseTo=Cl,h.prototype.changeBit=Hl,h.prototype.addTo=Yl,h.prototype.dMultiply=tc,h.prototype.dAddOffset=ec,h.prototype.multiplyLowerTo=sc,h.prototype.multiplyUpperTo=oc,h.prototype.modInt=pc,h.prototype.millerRabin=xc,h.prototype.clone=ml,h.prototype.intValue=gl,h.prototype.byteValue=yl,h.prototype.shortValue=xl,h.prototype.signum=vl,h.prototype.toByteArray=El,h.prototype.equals=Tl,h.prototype.min=wl,h.prototype.max=Al,h.prototype.and=Il,h.prototype.or=Rl,h.prototype.xor=Ll,h.prototype.andNot=Nl,h.prototype.not=Dl,h.prototype.shiftLeft=Ol,h.prototype.shiftRight=Fl,h.prototype.getLowestSetBit=Ul,h.prototype.bitCount=zl,h.prototype.testBit=Vl,h.prototype.setBit=Gl,h.prototype.clearBit=Xl,h.prototype.flipBit=Wl,h.prototype.add=ql,h.prototype.subtract=Zl,h.prototype.multiply=Jl,h.prototype.divide=$l,h.prototype.remainder=jl,h.prototype.divideAndRemainder=Ql,h.prototype.modPow=fc,h.prototype.modInverse=mc,h.prototype.pow=rc,h.prototype.gcd=dc,h.prototype.isProbablePrime=yc,h.prototype.square=Kl;var q=h;q.prototype.IsNegative=function(){return this.compareTo(q.ZERO)==-1},q.op_Equality=function(n,s){return n.compareTo(s)==0},q.op_Inequality=function(n,s){return n.compareTo(s)!=0},q.op_GreaterThan=function(n,s){return n.compareTo(s)>0},q.op_LessThan=function(n,s){return n.compareTo(s)<0},q.op_Addition=function(n,s){return new q(n,void 0,void 0).add(new q(s,void 0,void 0))},q.op_Subtraction=function(n,s){return new q(n,void 0,void 0).subtract(new q(s,void 0,void 0))},q.Int128Mul=function(n,s){return new q(n,void 0,void 0).multiply(new q(s,void 0,void 0))},q.op_Division=function(n,s){return n.divide(s)},q.prototype.ToDouble=function(){return parseFloat(this.toString())};var Gs=function(n,s){var a;if(typeof Object.getOwnPropertyNames>"u"){for(a in s.prototype)(typeof n.prototype[a]>"u"||n.prototype[a]===Object.prototype[a])&&(n.prototype[a]=s.prototype[a]);for(a in s)typeof n[a]>"u"&&(n[a]=s[a]);n.$baseCtor=s}else{for(var u=Object.getOwnPropertyNames(s.prototype),d=0;d<u.length;d++)typeof Object.getOwnPropertyDescriptor(n.prototype,u[d])>"u"&&Object.defineProperty(n.prototype,u[d],Object.getOwnPropertyDescriptor(s.prototype,u[d]));for(a in s)typeof n[a]>"u"&&(n[a]=s[a]);n.$baseCtor=s}};i.Path=function(){return[]},i.Path.prototype.push=Array.prototype.push,i.Paths=function(){return[]},i.Paths.prototype.push=Array.prototype.push,i.DoublePoint=function(){var n=arguments;this.X=0,this.Y=0,n.length===1?(this.X=n[0].X,this.Y=n[0].Y):n.length===2&&(this.X=n[0],this.Y=n[1])},i.DoublePoint0=function(){this.X=0,this.Y=0},i.DoublePoint0.prototype=i.DoublePoint.prototype,i.DoublePoint1=function(n){this.X=n.X,this.Y=n.Y},i.DoublePoint1.prototype=i.DoublePoint.prototype,i.DoublePoint2=function(n,s){this.X=n,this.Y=s},i.DoublePoint2.prototype=i.DoublePoint.prototype,i.PolyNode=function(){this.m_Parent=null,this.m_polygon=new i.Path,this.m_Index=0,this.m_jointype=0,this.m_endtype=0,this.m_Childs=[],this.IsOpen=!1},i.PolyNode.prototype.IsHoleNode=function(){for(var n=!0,s=this.m_Parent;s!==null;)n=!n,s=s.m_Parent;return n},i.PolyNode.prototype.ChildCount=function(){return this.m_Childs.length},i.PolyNode.prototype.Contour=function(){return this.m_polygon},i.PolyNode.prototype.AddChild=function(n){var s=this.m_Childs.length;this.m_Childs.push(n),n.m_Parent=this,n.m_Index=s},i.PolyNode.prototype.GetNext=function(){return this.m_Childs.length>0?this.m_Childs[0]:this.GetNextSiblingUp()},i.PolyNode.prototype.GetNextSiblingUp=function(){return this.m_Parent===null?null:this.m_Index===this.m_Parent.m_Childs.length-1?this.m_Parent.GetNextSiblingUp():this.m_Parent.m_Childs[this.m_Index+1]},i.PolyNode.prototype.Childs=function(){return this.m_Childs},i.PolyNode.prototype.Parent=function(){return this.m_Parent},i.PolyNode.prototype.IsHole=function(){return this.IsHoleNode()},i.PolyTree=function(){this.m_AllPolys=[],i.PolyNode.call(this)},i.PolyTree.prototype.Clear=function(){for(var n=0,s=this.m_AllPolys.length;n<s;n++)this.m_AllPolys[n]=null;this.m_AllPolys.length=0,this.m_Childs.length=0},i.PolyTree.prototype.GetFirst=function(){return this.m_Childs.length>0?this.m_Childs[0]:null},i.PolyTree.prototype.Total=function(){var n=this.m_AllPolys.length;return n>0&&this.m_Childs[0]!==this.m_AllPolys[0]&&n--,n},Gs(i.PolyTree,i.PolyNode),i.Math_Abs_Int64=i.Math_Abs_Int32=i.Math_Abs_Double=function(n){return Math.abs(n)},i.Math_Max_Int32_Int32=function(n,s){return Math.max(n,s)},o.msie||o.opera||o.safari?i.Cast_Int32=function(n){return n|0}:i.Cast_Int32=function(n){return~~n},typeof Number.toInteger>"u"&&(Number.toInteger=null),o.chrome?i.Cast_Int64=function(n){return n<-2147483648||n>2147483647?n<0?Math.ceil(n):Math.floor(n):~~n}:o.firefox&&typeof Number.toInteger=="function"?i.Cast_Int64=function(n){return Number.toInteger(n)}:o.msie7||o.msie8?i.Cast_Int64=function(n){return parseInt(n,10)}:o.msie?i.Cast_Int64=function(n){return n<-2147483648||n>2147483647?n<0?Math.ceil(n):Math.floor(n):n|0}:i.Cast_Int64=function(n){return n<0?Math.ceil(n):Math.floor(n)},i.Clear=function(n){n.length=0},i.PI=3.141592653589793,i.PI2=2*3.141592653589793,i.IntPoint=function(){var n=arguments,s=n.length;if(this.X=0,this.Y=0,i.use_xyz)if(this.Z=0,s===3)this.X=n[0],this.Y=n[1],this.Z=n[2];else if(s===2)this.X=n[0],this.Y=n[1],this.Z=0;else if(s===1)if(n[0]instanceof i.DoublePoint){var a=n[0];this.X=i.Clipper.Round(a.X),this.Y=i.Clipper.Round(a.Y),this.Z=0}else{var u=n[0];typeof u.Z>"u"&&(u.Z=0),this.X=u.X,this.Y=u.Y,this.Z=u.Z}else this.X=0,this.Y=0,this.Z=0;else if(s===2)this.X=n[0],this.Y=n[1];else if(s===1)if(n[0]instanceof i.DoublePoint){var a=n[0];this.X=i.Clipper.Round(a.X),this.Y=i.Clipper.Round(a.Y)}else{var u=n[0];this.X=u.X,this.Y=u.Y}else this.X=0,this.Y=0},i.IntPoint.op_Equality=function(n,s){return n.X===s.X&&n.Y===s.Y},i.IntPoint.op_Inequality=function(n,s){return n.X!==s.X||n.Y!==s.Y},i.IntPoint0=function(){this.X=0,this.Y=0,i.use_xyz&&(this.Z=0)},i.IntPoint0.prototype=i.IntPoint.prototype,i.IntPoint1=function(n){this.X=n.X,this.Y=n.Y,i.use_xyz&&(typeof n.Z>"u"?this.Z=0:this.Z=n.Z)},i.IntPoint1.prototype=i.IntPoint.prototype,i.IntPoint1dp=function(n){this.X=i.Clipper.Round(n.X),this.Y=i.Clipper.Round(n.Y),i.use_xyz&&(this.Z=0)},i.IntPoint1dp.prototype=i.IntPoint.prototype,i.IntPoint2=function(n,s,a){this.X=n,this.Y=s,i.use_xyz&&(typeof a>"u"?this.Z=0:this.Z=a)},i.IntPoint2.prototype=i.IntPoint.prototype,i.IntRect=function(){var n=arguments,s=n.length;if(s===4)this.left=n[0],this.top=n[1],this.right=n[2],this.bottom=n[3];else if(s===1){var a=n[0];this.left=a.left,this.top=a.top,this.right=a.right,this.bottom=a.bottom}else this.left=0,this.top=0,this.right=0,this.bottom=0},i.IntRect0=function(){this.left=0,this.top=0,this.right=0,this.bottom=0},i.IntRect0.prototype=i.IntRect.prototype,i.IntRect1=function(n){this.left=n.left,this.top=n.top,this.right=n.right,this.bottom=n.bottom},i.IntRect1.prototype=i.IntRect.prototype,i.IntRect4=function(n,s,a,u){this.left=n,this.top=s,this.right=a,this.bottom=u},i.IntRect4.prototype=i.IntRect.prototype,i.ClipType={ctIntersection:0,ctUnion:1,ctDifference:2,ctXor:3},i.PolyType={ptSubject:0,ptClip:1},i.PolyFillType={pftEvenOdd:0,pftNonZero:1,pftPositive:2,pftNegative:3},i.JoinType={jtSquare:0,jtRound:1,jtMiter:2},i.EndType={etOpenSquare:0,etOpenRound:1,etOpenButt:2,etClosedLine:3,etClosedPolygon:4},i.EdgeSide={esLeft:0,esRight:1},i.Direction={dRightToLeft:0,dLeftToRight:1},i.TEdge=function(){this.Bot=new i.IntPoint0,this.Curr=new i.IntPoint0,this.Top=new i.IntPoint0,this.Delta=new i.IntPoint0,this.Dx=0,this.PolyTyp=i.PolyType.ptSubject,this.Side=i.EdgeSide.esLeft,this.WindDelta=0,this.WindCnt=0,this.WindCnt2=0,this.OutIdx=0,this.Next=null,this.Prev=null,this.NextInLML=null,this.NextInAEL=null,this.PrevInAEL=null,this.NextInSEL=null,this.PrevInSEL=null},i.IntersectNode=function(){this.Edge1=null,this.Edge2=null,this.Pt=new i.IntPoint0},i.MyIntersectNodeSort=function(){},i.MyIntersectNodeSort.Compare=function(n,s){var a=s.Pt.Y-n.Pt.Y;return a>0?1:a<0?-1:0},i.LocalMinima=function(){this.Y=0,this.LeftBound=null,this.RightBound=null,this.Next=null},i.Scanbeam=function(){this.Y=0,this.Next=null},i.Maxima=function(){this.X=0,this.Next=null,this.Prev=null},i.OutRec=function(){this.Idx=0,this.IsHole=!1,this.IsOpen=!1,this.FirstLeft=null,this.Pts=null,this.BottomPt=null,this.PolyNode=null},i.OutPt=function(){this.Idx=0,this.Pt=new i.IntPoint0,this.Next=null,this.Prev=null},i.Join=function(){this.OutPt1=null,this.OutPt2=null,this.OffPt=new i.IntPoint0},i.ClipperBase=function(){this.m_MinimaList=null,this.m_CurrentLM=null,this.m_edges=new Array,this.m_UseFullRange=!1,this.m_HasOpenPaths=!1,this.PreserveCollinear=!1,this.m_Scanbeam=null,this.m_PolyOuts=null,this.m_ActiveEdges=null},i.ClipperBase.horizontal=-9007199254740992,i.ClipperBase.Skip=-2,i.ClipperBase.Unassigned=-1,i.ClipperBase.tolerance=1e-20,i.ClipperBase.loRange=47453132,i.ClipperBase.hiRange=0xfffffffffffff,i.ClipperBase.near_zero=function(n){return n>-i.ClipperBase.tolerance&&n<i.ClipperBase.tolerance},i.ClipperBase.IsHorizontal=function(n){return n.Delta.Y===0},i.ClipperBase.prototype.PointIsVertex=function(n,s){var a=s;do{if(i.IntPoint.op_Equality(a.Pt,n))return!0;a=a.Next}while(a!==s);return!1},i.ClipperBase.prototype.PointOnLineSegment=function(n,s,a,u){return u?n.X===s.X&&n.Y===s.Y||n.X===a.X&&n.Y===a.Y||n.X>s.X==n.X<a.X&&n.Y>s.Y==n.Y<a.Y&&q.op_Equality(q.Int128Mul(n.X-s.X,a.Y-s.Y),q.Int128Mul(a.X-s.X,n.Y-s.Y)):n.X===s.X&&n.Y===s.Y||n.X===a.X&&n.Y===a.Y||n.X>s.X==n.X<a.X&&n.Y>s.Y==n.Y<a.Y&&(n.X-s.X)*(a.Y-s.Y)===(a.X-s.X)*(n.Y-s.Y)},i.ClipperBase.prototype.PointOnPolygon=function(n,s,a){for(var u=s;;){if(this.PointOnLineSegment(n,u.Pt,u.Next.Pt,a))return!0;if(u=u.Next,u===s)break}return!1},i.ClipperBase.prototype.SlopesEqual=i.ClipperBase.SlopesEqual=function(){var n=arguments,s=n.length,a,u,d,g,_,S,b;return s===3?(a=n[0],u=n[1],b=n[2],b?q.op_Equality(q.Int128Mul(a.Delta.Y,u.Delta.X),q.Int128Mul(a.Delta.X,u.Delta.Y)):i.Cast_Int64(a.Delta.Y*u.Delta.X)===i.Cast_Int64(a.Delta.X*u.Delta.Y)):s===4?(d=n[0],g=n[1],_=n[2],b=n[3],b?q.op_Equality(q.Int128Mul(d.Y-g.Y,g.X-_.X),q.Int128Mul(d.X-g.X,g.Y-_.Y)):i.Cast_Int64((d.Y-g.Y)*(g.X-_.X))-i.Cast_Int64((d.X-g.X)*(g.Y-_.Y))===0):(d=n[0],g=n[1],_=n[2],S=n[3],b=n[4],b?q.op_Equality(q.Int128Mul(d.Y-g.Y,_.X-S.X),q.Int128Mul(d.X-g.X,_.Y-S.Y)):i.Cast_Int64((d.Y-g.Y)*(_.X-S.X))-i.Cast_Int64((d.X-g.X)*(_.Y-S.Y))===0)},i.ClipperBase.SlopesEqual3=function(n,s,a){return a?q.op_Equality(q.Int128Mul(n.Delta.Y,s.Delta.X),q.Int128Mul(n.Delta.X,s.Delta.Y)):i.Cast_Int64(n.Delta.Y*s.Delta.X)===i.Cast_Int64(n.Delta.X*s.Delta.Y)},i.ClipperBase.SlopesEqual4=function(n,s,a,u){return u?q.op_Equality(q.Int128Mul(n.Y-s.Y,s.X-a.X),q.Int128Mul(n.X-s.X,s.Y-a.Y)):i.Cast_Int64((n.Y-s.Y)*(s.X-a.X))-i.Cast_Int64((n.X-s.X)*(s.Y-a.Y))===0},i.ClipperBase.SlopesEqual5=function(n,s,a,u,d){return d?q.op_Equality(q.Int128Mul(n.Y-s.Y,a.X-u.X),q.Int128Mul(n.X-s.X,a.Y-u.Y)):i.Cast_Int64((n.Y-s.Y)*(a.X-u.X))-i.Cast_Int64((n.X-s.X)*(a.Y-u.Y))===0},i.ClipperBase.prototype.Clear=function(){this.DisposeLocalMinimaList();for(var n=0,s=this.m_edges.length;n<s;++n){for(var a=0,u=this.m_edges[n].length;a<u;++a)this.m_edges[n][a]=null;i.Clear(this.m_edges[n])}i.Clear(this.m_edges),this.m_UseFullRange=!1,this.m_HasOpenPaths=!1},i.ClipperBase.prototype.DisposeLocalMinimaList=function(){for(;this.m_MinimaList!==null;){var n=this.m_MinimaList.Next;this.m_MinimaList=null,this.m_MinimaList=n}this.m_CurrentLM=null},i.ClipperBase.prototype.RangeTest=function(n,s){s.Value?(n.X>i.ClipperBase.hiRange||n.Y>i.ClipperBase.hiRange||-n.X>i.ClipperBase.hiRange||-n.Y>i.ClipperBase.hiRange)&&i.Error("Coordinate outside allowed range in RangeTest()."):(n.X>i.ClipperBase.loRange||n.Y>i.ClipperBase.loRange||-n.X>i.ClipperBase.loRange||-n.Y>i.ClipperBase.loRange)&&(s.Value=!0,this.RangeTest(n,s))},i.ClipperBase.prototype.InitEdge=function(n,s,a,u){n.Next=s,n.Prev=a,n.Curr.X=u.X,n.Curr.Y=u.Y,i.use_xyz&&(n.Curr.Z=u.Z),n.OutIdx=-1},i.ClipperBase.prototype.InitEdge2=function(n,s){n.Curr.Y>=n.Next.Curr.Y?(n.Bot.X=n.Curr.X,n.Bot.Y=n.Curr.Y,i.use_xyz&&(n.Bot.Z=n.Curr.Z),n.Top.X=n.Next.Curr.X,n.Top.Y=n.Next.Curr.Y,i.use_xyz&&(n.Top.Z=n.Next.Curr.Z)):(n.Top.X=n.Curr.X,n.Top.Y=n.Curr.Y,i.use_xyz&&(n.Top.Z=n.Curr.Z),n.Bot.X=n.Next.Curr.X,n.Bot.Y=n.Next.Curr.Y,i.use_xyz&&(n.Bot.Z=n.Next.Curr.Z)),this.SetDx(n),n.PolyTyp=s},i.ClipperBase.prototype.FindNextLocMin=function(n){for(var s;;){for(;i.IntPoint.op_Inequality(n.Bot,n.Prev.Bot)||i.IntPoint.op_Equality(n.Curr,n.Top);)n=n.Next;if(n.Dx!==i.ClipperBase.horizontal&&n.Prev.Dx!==i.ClipperBase.horizontal)break;for(;n.Prev.Dx===i.ClipperBase.horizontal;)n=n.Prev;for(s=n;n.Dx===i.ClipperBase.horizontal;)n=n.Next;if(n.Top.Y!==n.Prev.Bot.Y){s.Prev.Bot.X<n.Bot.X&&(n=s);break}}return n},i.ClipperBase.prototype.ProcessBound=function(n,s){var a,u=n,d;if(u.OutIdx===i.ClipperBase.Skip){if(n=u,s){for(;n.Top.Y===n.Next.Bot.Y;)n=n.Next;for(;n!==u&&n.Dx===i.ClipperBase.horizontal;)n=n.Prev}else{for(;n.Top.Y===n.Prev.Bot.Y;)n=n.Prev;for(;n!==u&&n.Dx===i.ClipperBase.horizontal;)n=n.Next}if(n===u)s?u=n.Next:u=n.Prev;else{s?n=u.Next:n=u.Prev;var g=new i.LocalMinima;g.Next=null,g.Y=n.Bot.Y,g.LeftBound=null,g.RightBound=n,n.WindDelta=0,u=this.ProcessBound(n,s),this.InsertLocalMinima(g)}return u}if(n.Dx===i.ClipperBase.horizontal&&(s?a=n.Prev:a=n.Next,a.Dx===i.ClipperBase.horizontal?a.Bot.X!==n.Bot.X&&a.Top.X!==n.Bot.X&&this.ReverseHorizontal(n):a.Bot.X!==n.Bot.X&&this.ReverseHorizontal(n)),a=n,s){for(;u.Top.Y===u.Next.Bot.Y&&u.Next.OutIdx!==i.ClipperBase.Skip;)u=u.Next;if(u.Dx===i.ClipperBase.horizontal&&u.Next.OutIdx!==i.ClipperBase.Skip){for(d=u;d.Prev.Dx===i.ClipperBase.horizontal;)d=d.Prev;d.Prev.Top.X>u.Next.Top.X&&(u=d.Prev)}for(;n!==u;)n.NextInLML=n.Next,n.Dx===i.ClipperBase.horizontal&&n!==a&&n.Bot.X!==n.Prev.Top.X&&this.ReverseHorizontal(n),n=n.Next;n.Dx===i.ClipperBase.horizontal&&n!==a&&n.Bot.X!==n.Prev.Top.X&&this.ReverseHorizontal(n),u=u.Next}else{for(;u.Top.Y===u.Prev.Bot.Y&&u.Prev.OutIdx!==i.ClipperBase.Skip;)u=u.Prev;if(u.Dx===i.ClipperBase.horizontal&&u.Prev.OutIdx!==i.ClipperBase.Skip){for(d=u;d.Next.Dx===i.ClipperBase.horizontal;)d=d.Next;(d.Next.Top.X===u.Prev.Top.X||d.Next.Top.X>u.Prev.Top.X)&&(u=d.Next)}for(;n!==u;)n.NextInLML=n.Prev,n.Dx===i.ClipperBase.horizontal&&n!==a&&n.Bot.X!==n.Next.Top.X&&this.ReverseHorizontal(n),n=n.Prev;n.Dx===i.ClipperBase.horizontal&&n!==a&&n.Bot.X!==n.Next.Top.X&&this.ReverseHorizontal(n),u=u.Prev}return u},i.ClipperBase.prototype.AddPath=function(n,s,a){i.use_lines?!a&&s===i.PolyType.ptClip&&i.Error("AddPath: Open paths must be subject."):a||i.Error("AddPath: Open paths have been disabled.");var u=n.length-1;if(a)for(;u>0&&i.IntPoint.op_Equality(n[u],n[0]);)--u;for(;u>0&&i.IntPoint.op_Equality(n[u],n[u-1]);)--u;if(a&&u<2||!a&&u<1)return!1;for(var d=new Array,g=0;g<=u;g++)d.push(new i.TEdge);var _=!0;d[1].Curr.X=n[1].X,d[1].Curr.Y=n[1].Y,i.use_xyz&&(d[1].Curr.Z=n[1].Z);var S={Value:this.m_UseFullRange};this.RangeTest(n[0],S),this.m_UseFullRange=S.Value,S.Value=this.m_UseFullRange,this.RangeTest(n[u],S),this.m_UseFullRange=S.Value,this.InitEdge(d[0],d[1],d[u],n[0]),this.InitEdge(d[u],d[0],d[u-1],n[u]);for(var g=u-1;g>=1;--g)S.Value=this.m_UseFullRange,this.RangeTest(n[g],S),this.m_UseFullRange=S.Value,this.InitEdge(d[g],d[g+1],d[g-1],n[g]);for(var b=d[0],A=b,L=b;;){if(A.Curr===A.Next.Curr&&(a||A.Next!==b)){if(A===A.Next)break;A===b&&(b=A.Next),A=this.RemoveEdge(A),L=A;continue}if(A.Prev===A.Next)break;if(a&&i.ClipperBase.SlopesEqual4(A.Prev.Curr,A.Curr,A.Next.Curr,this.m_UseFullRange)&&(!this.PreserveCollinear||!this.Pt2IsBetweenPt1AndPt3(A.Prev.Curr,A.Curr,A.Next.Curr))){A===b&&(b=A.Next),A=this.RemoveEdge(A),A=A.Prev,L=A;continue}if(A=A.Next,A===L||!a&&A.Next===b)break}if(!a&&A===A.Next||a&&A.Prev===A.Next)return!1;a||(this.m_HasOpenPaths=!0,b.Prev.OutIdx=i.ClipperBase.Skip),A=b;do this.InitEdge2(A,s),A=A.Next,_&&A.Curr.Y!==b.Curr.Y&&(_=!1);while(A!==b);if(_){if(a)return!1;A.Prev.OutIdx=i.ClipperBase.Skip;var R=new i.LocalMinima;for(R.Next=null,R.Y=A.Bot.Y,R.LeftBound=null,R.RightBound=A,R.RightBound.Side=i.EdgeSide.esRight,R.RightBound.WindDelta=0;A.Bot.X!==A.Prev.Top.X&&this.ReverseHorizontal(A),A.Next.OutIdx!==i.ClipperBase.Skip;)A.NextInLML=A.Next,A=A.Next;return this.InsertLocalMinima(R),this.m_edges.push(d),!0}this.m_edges.push(d);var B,H=null;for(i.IntPoint.op_Equality(A.Prev.Bot,A.Prev.Top)&&(A=A.Next);A=this.FindNextLocMin(A),A!==H;){H===null&&(H=A);var R=new i.LocalMinima;R.Next=null,R.Y=A.Bot.Y,A.Dx<A.Prev.Dx?(R.LeftBound=A.Prev,R.RightBound=A,B=!1):(R.LeftBound=A,R.RightBound=A.Prev,B=!0),R.LeftBound.Side=i.EdgeSide.esLeft,R.RightBound.Side=i.EdgeSide.esRight,a?R.LeftBound.Next===R.RightBound?R.LeftBound.WindDelta=-1:R.LeftBound.WindDelta=1:R.LeftBound.WindDelta=0,R.RightBound.WindDelta=-R.LeftBound.WindDelta,A=this.ProcessBound(R.LeftBound,B),A.OutIdx===i.ClipperBase.Skip&&(A=this.ProcessBound(A,B));var Z=this.ProcessBound(R.RightBound,!B);Z.OutIdx===i.ClipperBase.Skip&&(Z=this.ProcessBound(Z,!B)),R.LeftBound.OutIdx===i.ClipperBase.Skip?R.LeftBound=null:R.RightBound.OutIdx===i.ClipperBase.Skip&&(R.RightBound=null),this.InsertLocalMinima(R),B||(A=Z)}return!0},i.ClipperBase.prototype.AddPaths=function(n,s,a){for(var u=!1,d=0,g=n.length;d<g;++d)this.AddPath(n[d],s,a)&&(u=!0);return u},i.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3=function(n,s,a){return i.IntPoint.op_Equality(n,a)||i.IntPoint.op_Equality(n,s)||i.IntPoint.op_Equality(a,s)?!1:n.X!==a.X?s.X>n.X==s.X<a.X:s.Y>n.Y==s.Y<a.Y},i.ClipperBase.prototype.RemoveEdge=function(n){n.Prev.Next=n.Next,n.Next.Prev=n.Prev;var s=n.Next;return n.Prev=null,s},i.ClipperBase.prototype.SetDx=function(n){n.Delta.X=n.Top.X-n.Bot.X,n.Delta.Y=n.Top.Y-n.Bot.Y,n.Delta.Y===0?n.Dx=i.ClipperBase.horizontal:n.Dx=n.Delta.X/n.Delta.Y},i.ClipperBase.prototype.InsertLocalMinima=function(n){if(this.m_MinimaList===null)this.m_MinimaList=n;else if(n.Y>=this.m_MinimaList.Y)n.Next=this.m_MinimaList,this.m_MinimaList=n;else{for(var s=this.m_MinimaList;s.Next!==null&&n.Y<s.Next.Y;)s=s.Next;n.Next=s.Next,s.Next=n}},i.ClipperBase.prototype.PopLocalMinima=function(n,s){return s.v=this.m_CurrentLM,this.m_CurrentLM!==null&&this.m_CurrentLM.Y===n?(this.m_CurrentLM=this.m_CurrentLM.Next,!0):!1},i.ClipperBase.prototype.ReverseHorizontal=function(n){var s=n.Top.X;n.Top.X=n.Bot.X,n.Bot.X=s,i.use_xyz&&(s=n.Top.Z,n.Top.Z=n.Bot.Z,n.Bot.Z=s)},i.ClipperBase.prototype.Reset=function(){if(this.m_CurrentLM=this.m_MinimaList,this.m_CurrentLM!==null){this.m_Scanbeam=null;for(var n=this.m_MinimaList;n!==null;){this.InsertScanbeam(n.Y);var s=n.LeftBound;s!==null&&(s.Curr.X=s.Bot.X,s.Curr.Y=s.Bot.Y,i.use_xyz&&(s.Curr.Z=s.Bot.Z),s.OutIdx=i.ClipperBase.Unassigned),s=n.RightBound,s!==null&&(s.Curr.X=s.Bot.X,s.Curr.Y=s.Bot.Y,i.use_xyz&&(s.Curr.Z=s.Bot.Z),s.OutIdx=i.ClipperBase.Unassigned),n=n.Next}this.m_ActiveEdges=null}},i.ClipperBase.prototype.InsertScanbeam=function(n){if(this.m_Scanbeam===null)this.m_Scanbeam=new i.Scanbeam,this.m_Scanbeam.Next=null,this.m_Scanbeam.Y=n;else if(n>this.m_Scanbeam.Y){var s=new i.Scanbeam;s.Y=n,s.Next=this.m_Scanbeam,this.m_Scanbeam=s}else{for(var a=this.m_Scanbeam;a.Next!==null&&n<=a.Next.Y;)a=a.Next;if(n===a.Y)return;var u=new i.Scanbeam;u.Y=n,u.Next=a.Next,a.Next=u}},i.ClipperBase.prototype.PopScanbeam=function(n){return this.m_Scanbeam===null?(n.v=0,!1):(n.v=this.m_Scanbeam.Y,this.m_Scanbeam=this.m_Scanbeam.Next,!0)},i.ClipperBase.prototype.LocalMinimaPending=function(){return this.m_CurrentLM!==null},i.ClipperBase.prototype.CreateOutRec=function(){var n=new i.OutRec;return n.Idx=i.ClipperBase.Unassigned,n.IsHole=!1,n.IsOpen=!1,n.FirstLeft=null,n.Pts=null,n.BottomPt=null,n.PolyNode=null,this.m_PolyOuts.push(n),n.Idx=this.m_PolyOuts.length-1,n},i.ClipperBase.prototype.DisposeOutRec=function(n){var s=this.m_PolyOuts[n];s.Pts=null,s=null,this.m_PolyOuts[n]=null},i.ClipperBase.prototype.UpdateEdgeIntoAEL=function(n){n.NextInLML===null&&i.Error("UpdateEdgeIntoAEL: invalid call");var s=n.PrevInAEL,a=n.NextInAEL;return n.NextInLML.OutIdx=n.OutIdx,s!==null?s.NextInAEL=n.NextInLML:this.m_ActiveEdges=n.NextInLML,a!==null&&(a.PrevInAEL=n.NextInLML),n.NextInLML.Side=n.Side,n.NextInLML.WindDelta=n.WindDelta,n.NextInLML.WindCnt=n.WindCnt,n.NextInLML.WindCnt2=n.WindCnt2,n=n.NextInLML,n.Curr.X=n.Bot.X,n.Curr.Y=n.Bot.Y,n.PrevInAEL=s,n.NextInAEL=a,i.ClipperBase.IsHorizontal(n)||this.InsertScanbeam(n.Top.Y),n},i.ClipperBase.prototype.SwapPositionsInAEL=function(n,s){if(!(n.NextInAEL===n.PrevInAEL||s.NextInAEL===s.PrevInAEL)){if(n.NextInAEL===s){var a=s.NextInAEL;a!==null&&(a.PrevInAEL=n);var u=n.PrevInAEL;u!==null&&(u.NextInAEL=s),s.PrevInAEL=u,s.NextInAEL=n,n.PrevInAEL=s,n.NextInAEL=a}else if(s.NextInAEL===n){var d=n.NextInAEL;d!==null&&(d.PrevInAEL=s);var g=s.PrevInAEL;g!==null&&(g.NextInAEL=n),n.PrevInAEL=g,n.NextInAEL=s,s.PrevInAEL=n,s.NextInAEL=d}else{var _=n.NextInAEL,S=n.PrevInAEL;n.NextInAEL=s.NextInAEL,n.NextInAEL!==null&&(n.NextInAEL.PrevInAEL=n),n.PrevInAEL=s.PrevInAEL,n.PrevInAEL!==null&&(n.PrevInAEL.NextInAEL=n),s.NextInAEL=_,s.NextInAEL!==null&&(s.NextInAEL.PrevInAEL=s),s.PrevInAEL=S,s.PrevInAEL!==null&&(s.PrevInAEL.NextInAEL=s)}n.PrevInAEL===null?this.m_ActiveEdges=n:s.PrevInAEL===null&&(this.m_ActiveEdges=s)}},i.ClipperBase.prototype.DeleteFromAEL=function(n){var s=n.PrevInAEL,a=n.NextInAEL;s===null&&a===null&&n!==this.m_ActiveEdges||(s!==null?s.NextInAEL=a:this.m_ActiveEdges=a,a!==null&&(a.PrevInAEL=s),n.NextInAEL=null,n.PrevInAEL=null)},i.Clipper=function(n){typeof n>"u"&&(n=0),this.m_PolyOuts=null,this.m_ClipType=i.ClipType.ctIntersection,this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=null,this.m_IntersectNodeComparer=null,this.m_ExecuteLocked=!1,this.m_ClipFillType=i.PolyFillType.pftEvenOdd,this.m_SubjFillType=i.PolyFillType.pftEvenOdd,this.m_Joins=null,this.m_GhostJoins=null,this.m_UsingPolyTree=!1,this.ReverseSolution=!1,this.StrictlySimple=!1,i.ClipperBase.call(this),this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=new Array,this.m_IntersectNodeComparer=i.MyIntersectNodeSort.Compare,this.m_ExecuteLocked=!1,this.m_UsingPolyTree=!1,this.m_PolyOuts=new Array,this.m_Joins=new Array,this.m_GhostJoins=new Array,this.ReverseSolution=(1&n)!==0,this.StrictlySimple=(2&n)!==0,this.PreserveCollinear=(4&n)!==0,i.use_xyz&&(this.ZFillFunction=null)},i.Clipper.ioReverseSolution=1,i.Clipper.ioStrictlySimple=2,i.Clipper.ioPreserveCollinear=4,i.Clipper.prototype.Clear=function(){this.m_edges.length!==0&&(this.DisposeAllPolyPts(),i.ClipperBase.prototype.Clear.call(this))},i.Clipper.prototype.InsertMaxima=function(n){var s=new i.Maxima;if(s.X=n,this.m_Maxima===null)this.m_Maxima=s,this.m_Maxima.Next=null,this.m_Maxima.Prev=null;else if(n<this.m_Maxima.X)s.Next=this.m_Maxima,s.Prev=null,this.m_Maxima=s;else{for(var a=this.m_Maxima;a.Next!==null&&n>=a.Next.X;)a=a.Next;if(n===a.X)return;s.Next=a.Next,s.Prev=a,a.Next!==null&&(a.Next.Prev=s),a.Next=s}},i.Clipper.prototype.Execute=function(){var n=arguments,s=n.length,a=n[1]instanceof i.PolyTree;if(s===4&&!a){var u=n[0],d=n[1],g=n[2],_=n[3];if(this.m_ExecuteLocked)return!1;this.m_HasOpenPaths&&i.Error("Error: PolyTree struct is needed for open path clipping."),this.m_ExecuteLocked=!0,i.Clear(d),this.m_SubjFillType=g,this.m_ClipFillType=_,this.m_ClipType=u,this.m_UsingPolyTree=!1;try{var S=this.ExecuteInternal();S&&this.BuildResult(d)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return S}else if(s===4&&a){var u=n[0],b=n[1],g=n[2],_=n[3];if(this.m_ExecuteLocked)return!1;this.m_ExecuteLocked=!0,this.m_SubjFillType=g,this.m_ClipFillType=_,this.m_ClipType=u,this.m_UsingPolyTree=!0;try{var S=this.ExecuteInternal();S&&this.BuildResult2(b)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return S}else if(s===2&&!a){var u=n[0],d=n[1];return this.Execute(u,d,i.PolyFillType.pftEvenOdd,i.PolyFillType.pftEvenOdd)}else if(s===2&&a){var u=n[0],b=n[1];return this.Execute(u,b,i.PolyFillType.pftEvenOdd,i.PolyFillType.pftEvenOdd)}},i.Clipper.prototype.FixHoleLinkage=function(n){if(!(n.FirstLeft===null||n.IsHole!==n.FirstLeft.IsHole&&n.FirstLeft.Pts!==null)){for(var s=n.FirstLeft;s!==null&&(s.IsHole===n.IsHole||s.Pts===null);)s=s.FirstLeft;n.FirstLeft=s}},i.Clipper.prototype.ExecuteInternal=function(){try{this.Reset(),this.m_SortedEdges=null,this.m_Maxima=null;var n={},s={};if(!this.PopScanbeam(n))return!1;for(this.InsertLocalMinimaIntoAEL(n.v);this.PopScanbeam(s)||this.LocalMinimaPending();){if(this.ProcessHorizontals(),this.m_GhostJoins.length=0,!this.ProcessIntersections(s.v))return!1;this.ProcessEdgesAtTopOfScanbeam(s.v),n.v=s.v,this.InsertLocalMinimaIntoAEL(n.v)}var a,u,d;for(u=0,d=this.m_PolyOuts.length;u<d;u++)a=this.m_PolyOuts[u],!(a.Pts===null||a.IsOpen)&&(a.IsHole^this.ReverseSolution)==this.Area$1(a)>0&&this.ReversePolyPtLinks(a.Pts);for(this.JoinCommonEdges(),u=0,d=this.m_PolyOuts.length;u<d;u++)a=this.m_PolyOuts[u],a.Pts!==null&&(a.IsOpen?this.FixupOutPolyline(a):this.FixupOutPolygon(a));return this.StrictlySimple&&this.DoSimplePolygons(),!0}finally{this.m_Joins.length=0,this.m_GhostJoins.length=0}},i.Clipper.prototype.DisposeAllPolyPts=function(){for(var n=0,s=this.m_PolyOuts.length;n<s;++n)this.DisposeOutRec(n);i.Clear(this.m_PolyOuts)},i.Clipper.prototype.AddJoin=function(n,s,a){var u=new i.Join;u.OutPt1=n,u.OutPt2=s,u.OffPt.X=a.X,u.OffPt.Y=a.Y,i.use_xyz&&(u.OffPt.Z=a.Z),this.m_Joins.push(u)},i.Clipper.prototype.AddGhostJoin=function(n,s){var a=new i.Join;a.OutPt1=n,a.OffPt.X=s.X,a.OffPt.Y=s.Y,i.use_xyz&&(a.OffPt.Z=s.Z),this.m_GhostJoins.push(a)},i.Clipper.prototype.SetZ=function(n,s,a){if(this.ZFillFunction!==null){if(n.Z!==0||this.ZFillFunction===null)return;i.IntPoint.op_Equality(n,s.Bot)?n.Z=s.Bot.Z:i.IntPoint.op_Equality(n,s.Top)?n.Z=s.Top.Z:i.IntPoint.op_Equality(n,a.Bot)?n.Z=a.Bot.Z:i.IntPoint.op_Equality(n,a.Top)?n.Z=a.Top.Z:this.ZFillFunction(s.Bot,s.Top,a.Bot,a.Top,n)}},i.Clipper.prototype.InsertLocalMinimaIntoAEL=function(n){for(var s={},a,u;this.PopLocalMinima(n,s);){a=s.v.LeftBound,u=s.v.RightBound;var d=null;if(a===null?(this.InsertEdgeIntoAEL(u,null),this.SetWindingCount(u),this.IsContributing(u)&&(d=this.AddOutPt(u,u.Bot))):u===null?(this.InsertEdgeIntoAEL(a,null),this.SetWindingCount(a),this.IsContributing(a)&&(d=this.AddOutPt(a,a.Bot)),this.InsertScanbeam(a.Top.Y)):(this.InsertEdgeIntoAEL(a,null),this.InsertEdgeIntoAEL(u,a),this.SetWindingCount(a),u.WindCnt=a.WindCnt,u.WindCnt2=a.WindCnt2,this.IsContributing(a)&&(d=this.AddLocalMinPoly(a,u,a.Bot)),this.InsertScanbeam(a.Top.Y)),u!==null&&(i.ClipperBase.IsHorizontal(u)?(u.NextInLML!==null&&this.InsertScanbeam(u.NextInLML.Top.Y),this.AddEdgeToSEL(u)):this.InsertScanbeam(u.Top.Y)),!(a===null||u===null)){if(d!==null&&i.ClipperBase.IsHorizontal(u)&&this.m_GhostJoins.length>0&&u.WindDelta!==0)for(var g=0,_=this.m_GhostJoins.length;g<_;g++){var S=this.m_GhostJoins[g];this.HorzSegmentsOverlap(S.OutPt1.Pt.X,S.OffPt.X,u.Bot.X,u.Top.X)&&this.AddJoin(S.OutPt1,d,S.OffPt)}if(a.OutIdx>=0&&a.PrevInAEL!==null&&a.PrevInAEL.Curr.X===a.Bot.X&&a.PrevInAEL.OutIdx>=0&&i.ClipperBase.SlopesEqual5(a.PrevInAEL.Curr,a.PrevInAEL.Top,a.Curr,a.Top,this.m_UseFullRange)&&a.WindDelta!==0&&a.PrevInAEL.WindDelta!==0){var b=this.AddOutPt(a.PrevInAEL,a.Bot);this.AddJoin(d,b,a.Top)}if(a.NextInAEL!==u){if(u.OutIdx>=0&&u.PrevInAEL.OutIdx>=0&&i.ClipperBase.SlopesEqual5(u.PrevInAEL.Curr,u.PrevInAEL.Top,u.Curr,u.Top,this.m_UseFullRange)&&u.WindDelta!==0&&u.PrevInAEL.WindDelta!==0){var b=this.AddOutPt(u.PrevInAEL,u.Bot);this.AddJoin(d,b,u.Top)}var A=a.NextInAEL;if(A!==null)for(;A!==u;)this.IntersectEdges(u,A,a.Curr),A=A.NextInAEL}}}},i.Clipper.prototype.InsertEdgeIntoAEL=function(n,s){if(this.m_ActiveEdges===null)n.PrevInAEL=null,n.NextInAEL=null,this.m_ActiveEdges=n;else if(s===null&&this.E2InsertsBeforeE1(this.m_ActiveEdges,n))n.PrevInAEL=null,n.NextInAEL=this.m_ActiveEdges,this.m_ActiveEdges.PrevInAEL=n,this.m_ActiveEdges=n;else{for(s===null&&(s=this.m_ActiveEdges);s.NextInAEL!==null&&!this.E2InsertsBeforeE1(s.NextInAEL,n);)s=s.NextInAEL;n.NextInAEL=s.NextInAEL,s.NextInAEL!==null&&(s.NextInAEL.PrevInAEL=n),n.PrevInAEL=s,s.NextInAEL=n}},i.Clipper.prototype.E2InsertsBeforeE1=function(n,s){return s.Curr.X===n.Curr.X?s.Top.Y>n.Top.Y?s.Top.X<i.Clipper.TopX(n,s.Top.Y):n.Top.X>i.Clipper.TopX(s,n.Top.Y):s.Curr.X<n.Curr.X},i.Clipper.prototype.IsEvenOddFillType=function(n){return n.PolyTyp===i.PolyType.ptSubject?this.m_SubjFillType===i.PolyFillType.pftEvenOdd:this.m_ClipFillType===i.PolyFillType.pftEvenOdd},i.Clipper.prototype.IsEvenOddAltFillType=function(n){return n.PolyTyp===i.PolyType.ptSubject?this.m_ClipFillType===i.PolyFillType.pftEvenOdd:this.m_SubjFillType===i.PolyFillType.pftEvenOdd},i.Clipper.prototype.IsContributing=function(n){var s,a;switch(n.PolyTyp===i.PolyType.ptSubject?(s=this.m_SubjFillType,a=this.m_ClipFillType):(s=this.m_ClipFillType,a=this.m_SubjFillType),s){case i.PolyFillType.pftEvenOdd:if(n.WindDelta===0&&n.WindCnt!==1)return!1;break;case i.PolyFillType.pftNonZero:if(Math.abs(n.WindCnt)!==1)return!1;break;case i.PolyFillType.pftPositive:if(n.WindCnt!==1)return!1;break;default:if(n.WindCnt!==-1)return!1;break}switch(this.m_ClipType){case i.ClipType.ctIntersection:switch(a){case i.PolyFillType.pftEvenOdd:case i.PolyFillType.pftNonZero:return n.WindCnt2!==0;case i.PolyFillType.pftPositive:return n.WindCnt2>0;default:return n.WindCnt2<0}case i.ClipType.ctUnion:switch(a){case i.PolyFillType.pftEvenOdd:case i.PolyFillType.pftNonZero:return n.WindCnt2===0;case i.PolyFillType.pftPositive:return n.WindCnt2<=0;default:return n.WindCnt2>=0}case i.ClipType.ctDifference:if(n.PolyTyp===i.PolyType.ptSubject)switch(a){case i.PolyFillType.pftEvenOdd:case i.PolyFillType.pftNonZero:return n.WindCnt2===0;case i.PolyFillType.pftPositive:return n.WindCnt2<=0;default:return n.WindCnt2>=0}else switch(a){case i.PolyFillType.pftEvenOdd:case i.PolyFillType.pftNonZero:return n.WindCnt2!==0;case i.PolyFillType.pftPositive:return n.WindCnt2>0;default:return n.WindCnt2<0}case i.ClipType.ctXor:if(n.WindDelta===0)switch(a){case i.PolyFillType.pftEvenOdd:case i.PolyFillType.pftNonZero:return n.WindCnt2===0;case i.PolyFillType.pftPositive:return n.WindCnt2<=0;default:return n.WindCnt2>=0}else return!0}return!0},i.Clipper.prototype.SetWindingCount=function(n){for(var s=n.PrevInAEL;s!==null&&(s.PolyTyp!==n.PolyTyp||s.WindDelta===0);)s=s.PrevInAEL;if(s===null){var a=n.PolyTyp===i.PolyType.ptSubject?this.m_SubjFillType:this.m_ClipFillType;n.WindDelta===0?n.WindCnt=a===i.PolyFillType.pftNegative?-1:1:n.WindCnt=n.WindDelta,n.WindCnt2=0,s=this.m_ActiveEdges}else if(n.WindDelta===0&&this.m_ClipType!==i.ClipType.ctUnion)n.WindCnt=1,n.WindCnt2=s.WindCnt2,s=s.NextInAEL;else if(this.IsEvenOddFillType(n)){if(n.WindDelta===0){for(var u=!0,d=s.PrevInAEL;d!==null;)d.PolyTyp===s.PolyTyp&&d.WindDelta!==0&&(u=!u),d=d.PrevInAEL;n.WindCnt=u?0:1}else n.WindCnt=n.WindDelta;n.WindCnt2=s.WindCnt2,s=s.NextInAEL}else s.WindCnt*s.WindDelta<0?Math.abs(s.WindCnt)>1?s.WindDelta*n.WindDelta<0?n.WindCnt=s.WindCnt:n.WindCnt=s.WindCnt+n.WindDelta:n.WindCnt=n.WindDelta===0?1:n.WindDelta:n.WindDelta===0?n.WindCnt=s.WindCnt<0?s.WindCnt-1:s.WindCnt+1:s.WindDelta*n.WindDelta<0?n.WindCnt=s.WindCnt:n.WindCnt=s.WindCnt+n.WindDelta,n.WindCnt2=s.WindCnt2,s=s.NextInAEL;if(this.IsEvenOddAltFillType(n))for(;s!==n;)s.WindDelta!==0&&(n.WindCnt2=n.WindCnt2===0?1:0),s=s.NextInAEL;else for(;s!==n;)n.WindCnt2+=s.WindDelta,s=s.NextInAEL},i.Clipper.prototype.AddEdgeToSEL=function(n){this.m_SortedEdges===null?(this.m_SortedEdges=n,n.PrevInSEL=null,n.NextInSEL=null):(n.NextInSEL=this.m_SortedEdges,n.PrevInSEL=null,this.m_SortedEdges.PrevInSEL=n,this.m_SortedEdges=n)},i.Clipper.prototype.PopEdgeFromSEL=function(n){if(n.v=this.m_SortedEdges,n.v===null)return!1;var s=n.v;return this.m_SortedEdges=n.v.NextInSEL,this.m_SortedEdges!==null&&(this.m_SortedEdges.PrevInSEL=null),s.NextInSEL=null,s.PrevInSEL=null,!0},i.Clipper.prototype.CopyAELToSEL=function(){var n=this.m_ActiveEdges;for(this.m_SortedEdges=n;n!==null;)n.PrevInSEL=n.PrevInAEL,n.NextInSEL=n.NextInAEL,n=n.NextInAEL},i.Clipper.prototype.SwapPositionsInSEL=function(n,s){if(!(n.NextInSEL===null&&n.PrevInSEL===null)&&!(s.NextInSEL===null&&s.PrevInSEL===null)){if(n.NextInSEL===s){var a=s.NextInSEL;a!==null&&(a.PrevInSEL=n);var u=n.PrevInSEL;u!==null&&(u.NextInSEL=s),s.PrevInSEL=u,s.NextInSEL=n,n.PrevInSEL=s,n.NextInSEL=a}else if(s.NextInSEL===n){var a=n.NextInSEL;a!==null&&(a.PrevInSEL=s);var u=s.PrevInSEL;u!==null&&(u.NextInSEL=n),n.PrevInSEL=u,n.NextInSEL=s,s.PrevInSEL=n,s.NextInSEL=a}else{var a=n.NextInSEL,u=n.PrevInSEL;n.NextInSEL=s.NextInSEL,n.NextInSEL!==null&&(n.NextInSEL.PrevInSEL=n),n.PrevInSEL=s.PrevInSEL,n.PrevInSEL!==null&&(n.PrevInSEL.NextInSEL=n),s.NextInSEL=a,s.NextInSEL!==null&&(s.NextInSEL.PrevInSEL=s),s.PrevInSEL=u,s.PrevInSEL!==null&&(s.PrevInSEL.NextInSEL=s)}n.PrevInSEL===null?this.m_SortedEdges=n:s.PrevInSEL===null&&(this.m_SortedEdges=s)}},i.Clipper.prototype.AddLocalMaxPoly=function(n,s,a){this.AddOutPt(n,a),s.WindDelta===0&&this.AddOutPt(s,a),n.OutIdx===s.OutIdx?(n.OutIdx=-1,s.OutIdx=-1):n.OutIdx<s.OutIdx?this.AppendPolygon(n,s):this.AppendPolygon(s,n)},i.Clipper.prototype.AddLocalMinPoly=function(n,s,a){var u,d,g;if(i.ClipperBase.IsHorizontal(s)||n.Dx>s.Dx?(u=this.AddOutPt(n,a),s.OutIdx=n.OutIdx,n.Side=i.EdgeSide.esLeft,s.Side=i.EdgeSide.esRight,d=n,d.PrevInAEL===s?g=s.PrevInAEL:g=d.PrevInAEL):(u=this.AddOutPt(s,a),n.OutIdx=s.OutIdx,n.Side=i.EdgeSide.esRight,s.Side=i.EdgeSide.esLeft,d=s,d.PrevInAEL===n?g=n.PrevInAEL:g=d.PrevInAEL),g!==null&&g.OutIdx>=0&&g.Top.Y<a.Y&&d.Top.Y<a.Y){var _=i.Clipper.TopX(g,a.Y),S=i.Clipper.TopX(d,a.Y);if(_===S&&d.WindDelta!==0&&g.WindDelta!==0&&i.ClipperBase.SlopesEqual5(new i.IntPoint2(_,a.Y),g.Top,new i.IntPoint2(S,a.Y),d.Top,this.m_UseFullRange)){var b=this.AddOutPt(g,a);this.AddJoin(u,b,d.Top)}}return u},i.Clipper.prototype.AddOutPt=function(n,s){if(n.OutIdx<0){var a=this.CreateOutRec();a.IsOpen=n.WindDelta===0;var u=new i.OutPt;return a.Pts=u,u.Idx=a.Idx,u.Pt.X=s.X,u.Pt.Y=s.Y,i.use_xyz&&(u.Pt.Z=s.Z),u.Next=u,u.Prev=u,a.IsOpen||this.SetHoleState(n,a),n.OutIdx=a.Idx,u}else{var a=this.m_PolyOuts[n.OutIdx],d=a.Pts,g=n.Side===i.EdgeSide.esLeft;if(g&&i.IntPoint.op_Equality(s,d.Pt))return d;if(!g&&i.IntPoint.op_Equality(s,d.Prev.Pt))return d.Prev;var u=new i.OutPt;return u.Idx=a.Idx,u.Pt.X=s.X,u.Pt.Y=s.Y,i.use_xyz&&(u.Pt.Z=s.Z),u.Next=d,u.Prev=d.Prev,u.Prev.Next=u,d.Prev=u,g&&(a.Pts=u),u}},i.Clipper.prototype.GetLastOutPt=function(n){var s=this.m_PolyOuts[n.OutIdx];return n.Side===i.EdgeSide.esLeft?s.Pts:s.Pts.Prev},i.Clipper.prototype.SwapPoints=function(n,s){var a=new i.IntPoint1(n.Value);n.Value.X=s.Value.X,n.Value.Y=s.Value.Y,i.use_xyz&&(n.Value.Z=s.Value.Z),s.Value.X=a.X,s.Value.Y=a.Y,i.use_xyz&&(s.Value.Z=a.Z)},i.Clipper.prototype.HorzSegmentsOverlap=function(n,s,a,u){var d;return n>s&&(d=n,n=s,s=d),a>u&&(d=a,a=u,u=d),n<u&&a<s},i.Clipper.prototype.SetHoleState=function(n,s){for(var a=n.PrevInAEL,u=null;a!==null;)a.OutIdx>=0&&a.WindDelta!==0&&(u===null?u=a:u.OutIdx===a.OutIdx&&(u=null)),a=a.PrevInAEL;u===null?(s.FirstLeft=null,s.IsHole=!1):(s.FirstLeft=this.m_PolyOuts[u.OutIdx],s.IsHole=!s.FirstLeft.IsHole)},i.Clipper.prototype.GetDx=function(n,s){return n.Y===s.Y?i.ClipperBase.horizontal:(s.X-n.X)/(s.Y-n.Y)},i.Clipper.prototype.FirstIsBottomPt=function(n,s){for(var a=n.Prev;i.IntPoint.op_Equality(a.Pt,n.Pt)&&a!==n;)a=a.Prev;var u=Math.abs(this.GetDx(n.Pt,a.Pt));for(a=n.Next;i.IntPoint.op_Equality(a.Pt,n.Pt)&&a!==n;)a=a.Next;var d=Math.abs(this.GetDx(n.Pt,a.Pt));for(a=s.Prev;i.IntPoint.op_Equality(a.Pt,s.Pt)&&a!==s;)a=a.Prev;var g=Math.abs(this.GetDx(s.Pt,a.Pt));for(a=s.Next;i.IntPoint.op_Equality(a.Pt,s.Pt)&&a!==s;)a=a.Next;var _=Math.abs(this.GetDx(s.Pt,a.Pt));return Math.max(u,d)===Math.max(g,_)&&Math.min(u,d)===Math.min(g,_)?this.Area(n)>0:u>=g&&u>=_||d>=g&&d>=_},i.Clipper.prototype.GetBottomPt=function(n){for(var s=null,a=n.Next;a!==n;)a.Pt.Y>n.Pt.Y?(n=a,s=null):a.Pt.Y===n.Pt.Y&&a.Pt.X<=n.Pt.X&&(a.Pt.X<n.Pt.X?(s=null,n=a):a.Next!==n&&a.Prev!==n&&(s=a)),a=a.Next;if(s!==null)for(;s!==a;)for(this.FirstIsBottomPt(a,s)||(n=s),s=s.Next;i.IntPoint.op_Inequality(s.Pt,n.Pt);)s=s.Next;return n},i.Clipper.prototype.GetLowermostRec=function(n,s){n.BottomPt===null&&(n.BottomPt=this.GetBottomPt(n.Pts)),s.BottomPt===null&&(s.BottomPt=this.GetBottomPt(s.Pts));var a=n.BottomPt,u=s.BottomPt;return a.Pt.Y>u.Pt.Y?n:a.Pt.Y<u.Pt.Y?s:a.Pt.X<u.Pt.X?n:a.Pt.X>u.Pt.X||a.Next===a?s:u.Next===u||this.FirstIsBottomPt(a,u)?n:s},i.Clipper.prototype.OutRec1RightOfOutRec2=function(n,s){do if(n=n.FirstLeft,n===s)return!0;while(n!==null);return!1},i.Clipper.prototype.GetOutRec=function(n){for(var s=this.m_PolyOuts[n];s!==this.m_PolyOuts[s.Idx];)s=this.m_PolyOuts[s.Idx];return s},i.Clipper.prototype.AppendPolygon=function(n,s){var a=this.m_PolyOuts[n.OutIdx],u=this.m_PolyOuts[s.OutIdx],d;this.OutRec1RightOfOutRec2(a,u)?d=u:this.OutRec1RightOfOutRec2(u,a)?d=a:d=this.GetLowermostRec(a,u);var g=a.Pts,_=g.Prev,S=u.Pts,b=S.Prev;n.Side===i.EdgeSide.esLeft?s.Side===i.EdgeSide.esLeft?(this.ReversePolyPtLinks(S),S.Next=g,g.Prev=S,_.Next=b,b.Prev=_,a.Pts=b):(b.Next=g,g.Prev=b,S.Prev=_,_.Next=S,a.Pts=S):s.Side===i.EdgeSide.esRight?(this.ReversePolyPtLinks(S),_.Next=b,b.Prev=_,S.Next=g,g.Prev=S):(_.Next=S,S.Prev=_,g.Prev=b,b.Next=g),a.BottomPt=null,d===u&&(u.FirstLeft!==a&&(a.FirstLeft=u.FirstLeft),a.IsHole=u.IsHole),u.Pts=null,u.BottomPt=null,u.FirstLeft=a;var A=n.OutIdx,L=s.OutIdx;n.OutIdx=-1,s.OutIdx=-1;for(var R=this.m_ActiveEdges;R!==null;){if(R.OutIdx===L){R.OutIdx=A,R.Side=n.Side;break}R=R.NextInAEL}u.Idx=a.Idx},i.Clipper.prototype.ReversePolyPtLinks=function(n){if(n!==null){var s,a;s=n;do a=s.Next,s.Next=s.Prev,s.Prev=a,s=a;while(s!==n)}},i.Clipper.SwapSides=function(n,s){var a=n.Side;n.Side=s.Side,s.Side=a},i.Clipper.SwapPolyIndexes=function(n,s){var a=n.OutIdx;n.OutIdx=s.OutIdx,s.OutIdx=a},i.Clipper.prototype.IntersectEdges=function(n,s,a){var u=n.OutIdx>=0,d=s.OutIdx>=0;if(i.use_xyz&&this.SetZ(a,n,s),i.use_lines&&(n.WindDelta===0||s.WindDelta===0)){if(n.WindDelta===0&&s.WindDelta===0)return;n.PolyTyp===s.PolyTyp&&n.WindDelta!==s.WindDelta&&this.m_ClipType===i.ClipType.ctUnion?n.WindDelta===0?d&&(this.AddOutPt(n,a),u&&(n.OutIdx=-1)):u&&(this.AddOutPt(s,a),d&&(s.OutIdx=-1)):n.PolyTyp!==s.PolyTyp&&(n.WindDelta===0&&Math.abs(s.WindCnt)===1&&(this.m_ClipType!==i.ClipType.ctUnion||s.WindCnt2===0)?(this.AddOutPt(n,a),u&&(n.OutIdx=-1)):s.WindDelta===0&&Math.abs(n.WindCnt)===1&&(this.m_ClipType!==i.ClipType.ctUnion||n.WindCnt2===0)&&(this.AddOutPt(s,a),d&&(s.OutIdx=-1)));return}if(n.PolyTyp===s.PolyTyp)if(this.IsEvenOddFillType(n)){var g=n.WindCnt;n.WindCnt=s.WindCnt,s.WindCnt=g}else n.WindCnt+s.WindDelta===0?n.WindCnt=-n.WindCnt:n.WindCnt+=s.WindDelta,s.WindCnt-n.WindDelta===0?s.WindCnt=-s.WindCnt:s.WindCnt-=n.WindDelta;else this.IsEvenOddFillType(s)?n.WindCnt2=n.WindCnt2===0?1:0:n.WindCnt2+=s.WindDelta,this.IsEvenOddFillType(n)?s.WindCnt2=s.WindCnt2===0?1:0:s.WindCnt2-=n.WindDelta;var _,S,b,A;n.PolyTyp===i.PolyType.ptSubject?(_=this.m_SubjFillType,b=this.m_ClipFillType):(_=this.m_ClipFillType,b=this.m_SubjFillType),s.PolyTyp===i.PolyType.ptSubject?(S=this.m_SubjFillType,A=this.m_ClipFillType):(S=this.m_ClipFillType,A=this.m_SubjFillType);var L,R;switch(_){case i.PolyFillType.pftPositive:L=n.WindCnt;break;case i.PolyFillType.pftNegative:L=-n.WindCnt;break;default:L=Math.abs(n.WindCnt);break}switch(S){case i.PolyFillType.pftPositive:R=s.WindCnt;break;case i.PolyFillType.pftNegative:R=-s.WindCnt;break;default:R=Math.abs(s.WindCnt);break}if(u&&d)L!==0&&L!==1||R!==0&&R!==1||n.PolyTyp!==s.PolyTyp&&this.m_ClipType!==i.ClipType.ctXor?this.AddLocalMaxPoly(n,s,a):(this.AddOutPt(n,a),this.AddOutPt(s,a),i.Clipper.SwapSides(n,s),i.Clipper.SwapPolyIndexes(n,s));else if(u)(R===0||R===1)&&(this.AddOutPt(n,a),i.Clipper.SwapSides(n,s),i.Clipper.SwapPolyIndexes(n,s));else if(d)(L===0||L===1)&&(this.AddOutPt(s,a),i.Clipper.SwapSides(n,s),i.Clipper.SwapPolyIndexes(n,s));else if((L===0||L===1)&&(R===0||R===1)){var B,H;switch(b){case i.PolyFillType.pftPositive:B=n.WindCnt2;break;case i.PolyFillType.pftNegative:B=-n.WindCnt2;break;default:B=Math.abs(n.WindCnt2);break}switch(A){case i.PolyFillType.pftPositive:H=s.WindCnt2;break;case i.PolyFillType.pftNegative:H=-s.WindCnt2;break;default:H=Math.abs(s.WindCnt2);break}if(n.PolyTyp!==s.PolyTyp)this.AddLocalMinPoly(n,s,a);else if(L===1&&R===1)switch(this.m_ClipType){case i.ClipType.ctIntersection:B>0&&H>0&&this.AddLocalMinPoly(n,s,a);break;case i.ClipType.ctUnion:B<=0&&H<=0&&this.AddLocalMinPoly(n,s,a);break;case i.ClipType.ctDifference:(n.PolyTyp===i.PolyType.ptClip&&B>0&&H>0||n.PolyTyp===i.PolyType.ptSubject&&B<=0&&H<=0)&&this.AddLocalMinPoly(n,s,a);break;case i.ClipType.ctXor:this.AddLocalMinPoly(n,s,a);break}else i.Clipper.SwapSides(n,s)}},i.Clipper.prototype.DeleteFromSEL=function(n){var s=n.PrevInSEL,a=n.NextInSEL;s===null&&a===null&&n!==this.m_SortedEdges||(s!==null?s.NextInSEL=a:this.m_SortedEdges=a,a!==null&&(a.PrevInSEL=s),n.NextInSEL=null,n.PrevInSEL=null)},i.Clipper.prototype.ProcessHorizontals=function(){for(var n={};this.PopEdgeFromSEL(n);)this.ProcessHorizontal(n.v)},i.Clipper.prototype.GetHorzDirection=function(n,s){n.Bot.X<n.Top.X?(s.Left=n.Bot.X,s.Right=n.Top.X,s.Dir=i.Direction.dLeftToRight):(s.Left=n.Top.X,s.Right=n.Bot.X,s.Dir=i.Direction.dRightToLeft)},i.Clipper.prototype.ProcessHorizontal=function(n){var s={Dir:null,Left:null,Right:null};this.GetHorzDirection(n,s);for(var a=s.Dir,u=s.Left,d=s.Right,g=n.WindDelta===0,_=n,S=null;_.NextInLML!==null&&i.ClipperBase.IsHorizontal(_.NextInLML);)_=_.NextInLML;_.NextInLML===null&&(S=this.GetMaximaPair(_));var b=this.m_Maxima;if(b!==null)if(a===i.Direction.dLeftToRight){for(;b!==null&&b.X<=n.Bot.X;)b=b.Next;b!==null&&b.X>=_.Top.X&&(b=null)}else{for(;b.Next!==null&&b.Next.X<n.Bot.X;)b=b.Next;b.X<=_.Top.X&&(b=null)}for(var A=null;;){for(var L=n===_,R=this.GetNextInAEL(n,a);R!==null;){if(b!==null)if(a===i.Direction.dLeftToRight)for(;b!==null&&b.X<R.Curr.X;)n.OutIdx>=0&&!g&&this.AddOutPt(n,new i.IntPoint2(b.X,n.Bot.Y)),b=b.Next;else for(;b!==null&&b.X>R.Curr.X;)n.OutIdx>=0&&!g&&this.AddOutPt(n,new i.IntPoint2(b.X,n.Bot.Y)),b=b.Prev;if(a===i.Direction.dLeftToRight&&R.Curr.X>d||a===i.Direction.dRightToLeft&&R.Curr.X<u||R.Curr.X===n.Top.X&&n.NextInLML!==null&&R.Dx<n.NextInLML.Dx)break;if(n.OutIdx>=0&&!g){i.use_xyz&&(a===i.Direction.dLeftToRight?this.SetZ(R.Curr,n,R):this.SetZ(R.Curr,R,n)),A=this.AddOutPt(n,R.Curr);for(var B=this.m_SortedEdges;B!==null;){if(B.OutIdx>=0&&this.HorzSegmentsOverlap(n.Bot.X,n.Top.X,B.Bot.X,B.Top.X)){var H=this.GetLastOutPt(B);this.AddJoin(H,A,B.Top)}B=B.NextInSEL}this.AddGhostJoin(A,n.Bot)}if(R===S&&L){n.OutIdx>=0&&this.AddLocalMaxPoly(n,S,n.Top),this.DeleteFromAEL(n),this.DeleteFromAEL(S);return}if(a===i.Direction.dLeftToRight){var Z=new i.IntPoint2(R.Curr.X,n.Curr.Y);this.IntersectEdges(n,R,Z)}else{var Z=new i.IntPoint2(R.Curr.X,n.Curr.Y);this.IntersectEdges(R,n,Z)}var K=this.GetNextInAEL(R,a);this.SwapPositionsInAEL(n,R),R=K}if(n.NextInLML===null||!i.ClipperBase.IsHorizontal(n.NextInLML))break;n=this.UpdateEdgeIntoAEL(n),n.OutIdx>=0&&this.AddOutPt(n,n.Bot),s={Dir:a,Left:u,Right:d},this.GetHorzDirection(n,s),a=s.Dir,u=s.Left,d=s.Right}if(n.OutIdx>=0&&A===null){A=this.GetLastOutPt(n);for(var B=this.m_SortedEdges;B!==null;){if(B.OutIdx>=0&&this.HorzSegmentsOverlap(n.Bot.X,n.Top.X,B.Bot.X,B.Top.X)){var H=this.GetLastOutPt(B);this.AddJoin(H,A,B.Top)}B=B.NextInSEL}this.AddGhostJoin(A,n.Top)}if(n.NextInLML!==null)if(n.OutIdx>=0){if(A=this.AddOutPt(n,n.Top),n=this.UpdateEdgeIntoAEL(n),n.WindDelta===0)return;var nt=n.PrevInAEL,K=n.NextInAEL;if(nt!==null&&nt.Curr.X===n.Bot.X&&nt.Curr.Y===n.Bot.Y&&nt.WindDelta===0&&nt.OutIdx>=0&&nt.Curr.Y>nt.Top.Y&&i.ClipperBase.SlopesEqual3(n,nt,this.m_UseFullRange)){var H=this.AddOutPt(nt,n.Bot);this.AddJoin(A,H,n.Top)}else if(K!==null&&K.Curr.X===n.Bot.X&&K.Curr.Y===n.Bot.Y&&K.WindDelta!==0&&K.OutIdx>=0&&K.Curr.Y>K.Top.Y&&i.ClipperBase.SlopesEqual3(n,K,this.m_UseFullRange)){var H=this.AddOutPt(K,n.Bot);this.AddJoin(A,H,n.Top)}}else n=this.UpdateEdgeIntoAEL(n);else n.OutIdx>=0&&this.AddOutPt(n,n.Top),this.DeleteFromAEL(n)},i.Clipper.prototype.GetNextInAEL=function(n,s){return s===i.Direction.dLeftToRight?n.NextInAEL:n.PrevInAEL},i.Clipper.prototype.IsMinima=function(n){return n!==null&&n.Prev.NextInLML!==n&&n.Next.NextInLML!==n},i.Clipper.prototype.IsMaxima=function(n,s){return n!==null&&n.Top.Y===s&&n.NextInLML===null},i.Clipper.prototype.IsIntermediate=function(n,s){return n.Top.Y===s&&n.NextInLML!==null},i.Clipper.prototype.GetMaximaPair=function(n){return i.IntPoint.op_Equality(n.Next.Top,n.Top)&&n.Next.NextInLML===null?n.Next:i.IntPoint.op_Equality(n.Prev.Top,n.Top)&&n.Prev.NextInLML===null?n.Prev:null},i.Clipper.prototype.GetMaximaPairEx=function(n){var s=this.GetMaximaPair(n);return s===null||s.OutIdx===i.ClipperBase.Skip||s.NextInAEL===s.PrevInAEL&&!i.ClipperBase.IsHorizontal(s)?null:s},i.Clipper.prototype.ProcessIntersections=function(n){if(this.m_ActiveEdges===null)return!0;try{if(this.BuildIntersectList(n),this.m_IntersectList.length===0)return!0;if(this.m_IntersectList.length===1||this.FixupIntersectionOrder())this.ProcessIntersectList();else return!1}catch{this.m_SortedEdges=null,this.m_IntersectList.length=0,i.Error("ProcessIntersections error")}return this.m_SortedEdges=null,!0},i.Clipper.prototype.BuildIntersectList=function(n){if(this.m_ActiveEdges!==null){var s=this.m_ActiveEdges;for(this.m_SortedEdges=s;s!==null;)s.PrevInSEL=s.PrevInAEL,s.NextInSEL=s.NextInAEL,s.Curr.X=i.Clipper.TopX(s,n),s=s.NextInAEL;for(var a=!0;a&&this.m_SortedEdges!==null;){for(a=!1,s=this.m_SortedEdges;s.NextInSEL!==null;){var u=s.NextInSEL,d=new i.IntPoint0;if(s.Curr.X>u.Curr.X){this.IntersectPoint(s,u,d),d.Y<n&&(d=new i.IntPoint2(i.Clipper.TopX(s,n),n));var g=new i.IntersectNode;g.Edge1=s,g.Edge2=u,g.Pt.X=d.X,g.Pt.Y=d.Y,i.use_xyz&&(g.Pt.Z=d.Z),this.m_IntersectList.push(g),this.SwapPositionsInSEL(s,u),a=!0}else s=u}if(s.PrevInSEL!==null)s.PrevInSEL.NextInSEL=null;else break}this.m_SortedEdges=null}},i.Clipper.prototype.EdgesAdjacent=function(n){return n.Edge1.NextInSEL===n.Edge2||n.Edge1.PrevInSEL===n.Edge2},i.Clipper.IntersectNodeSort=function(n,s){return s.Pt.Y-n.Pt.Y},i.Clipper.prototype.FixupIntersectionOrder=function(){this.m_IntersectList.sort(this.m_IntersectNodeComparer),this.CopyAELToSEL();for(var n=this.m_IntersectList.length,s=0;s<n;s++){if(!this.EdgesAdjacent(this.m_IntersectList[s])){for(var a=s+1;a<n&&!this.EdgesAdjacent(this.m_IntersectList[a]);)a++;if(a===n)return!1;var u=this.m_IntersectList[s];this.m_IntersectList[s]=this.m_IntersectList[a],this.m_IntersectList[a]=u}this.SwapPositionsInSEL(this.m_IntersectList[s].Edge1,this.m_IntersectList[s].Edge2)}return!0},i.Clipper.prototype.ProcessIntersectList=function(){for(var n=0,s=this.m_IntersectList.length;n<s;n++){var a=this.m_IntersectList[n];this.IntersectEdges(a.Edge1,a.Edge2,a.Pt),this.SwapPositionsInAEL(a.Edge1,a.Edge2)}this.m_IntersectList.length=0};var _c=function(n){return n<0?Math.ceil(n-.5):Math.round(n)},vc=function(n){return n<0?Math.ceil(n-.5):Math.floor(n+.5)},Mc=function(n){return n<0?-Math.round(Math.abs(n)):Math.round(n)},Sc=function(n){return n<0?(n-=.5,n<-2147483648?Math.ceil(n):n|0):(n+=.5,n>2147483647?Math.floor(n):n|0)};o.msie?i.Clipper.Round=_c:o.chromium?i.Clipper.Round=Mc:o.safari?i.Clipper.Round=Sc:i.Clipper.Round=vc,i.Clipper.TopX=function(n,s){return s===n.Top.Y?n.Top.X:n.Bot.X+i.Clipper.Round(n.Dx*(s-n.Bot.Y))},i.Clipper.prototype.IntersectPoint=function(n,s,a){a.X=0,a.Y=0;var u,d;if(n.Dx===s.Dx){a.Y=n.Curr.Y,a.X=i.Clipper.TopX(n,a.Y);return}if(n.Delta.X===0)a.X=n.Bot.X,i.ClipperBase.IsHorizontal(s)?a.Y=s.Bot.Y:(d=s.Bot.Y-s.Bot.X/s.Dx,a.Y=i.Clipper.Round(a.X/s.Dx+d));else if(s.Delta.X===0)a.X=s.Bot.X,i.ClipperBase.IsHorizontal(n)?a.Y=n.Bot.Y:(u=n.Bot.Y-n.Bot.X/n.Dx,a.Y=i.Clipper.Round(a.X/n.Dx+u));else{u=n.Bot.X-n.Bot.Y*n.Dx,d=s.Bot.X-s.Bot.Y*s.Dx;var g=(d-u)/(n.Dx-s.Dx);a.Y=i.Clipper.Round(g),Math.abs(n.Dx)<Math.abs(s.Dx)?a.X=i.Clipper.Round(n.Dx*g+u):a.X=i.Clipper.Round(s.Dx*g+d)}if(a.Y<n.Top.Y||a.Y<s.Top.Y){if(n.Top.Y>s.Top.Y)return a.Y=n.Top.Y,a.X=i.Clipper.TopX(s,n.Top.Y),a.X<n.Top.X;a.Y=s.Top.Y,Math.abs(n.Dx)<Math.abs(s.Dx)?a.X=i.Clipper.TopX(n,a.Y):a.X=i.Clipper.TopX(s,a.Y)}a.Y>n.Curr.Y&&(a.Y=n.Curr.Y,Math.abs(n.Dx)>Math.abs(s.Dx)?a.X=i.Clipper.TopX(s,a.Y):a.X=i.Clipper.TopX(n,a.Y))},i.Clipper.prototype.ProcessEdgesAtTopOfScanbeam=function(n){for(var s=this.m_ActiveEdges;s!==null;){var a=this.IsMaxima(s,n);if(a){var u=this.GetMaximaPairEx(s);a=u===null||!i.ClipperBase.IsHorizontal(u)}if(a){this.StrictlySimple&&this.InsertMaxima(s.Top.X);var d=s.PrevInAEL;this.DoMaxima(s),d===null?s=this.m_ActiveEdges:s=d.NextInAEL}else{if(this.IsIntermediate(s,n)&&i.ClipperBase.IsHorizontal(s.NextInLML)?(s=this.UpdateEdgeIntoAEL(s),s.OutIdx>=0&&this.AddOutPt(s,s.Bot),this.AddEdgeToSEL(s)):(s.Curr.X=i.Clipper.TopX(s,n),s.Curr.Y=n),i.use_xyz&&(s.Top.Y===n?s.Curr.Z=s.Top.Z:s.Bot.Y===n?s.Curr.Z=s.Bot.Z:s.Curr.Z=0),this.StrictlySimple){var d=s.PrevInAEL;if(s.OutIdx>=0&&s.WindDelta!==0&&d!==null&&d.OutIdx>=0&&d.Curr.X===s.Curr.X&&d.WindDelta!==0){var g=new i.IntPoint1(s.Curr);i.use_xyz&&this.SetZ(g,d,s);var _=this.AddOutPt(d,g),S=this.AddOutPt(s,g);this.AddJoin(_,S,g)}}s=s.NextInAEL}}for(this.ProcessHorizontals(),this.m_Maxima=null,s=this.m_ActiveEdges;s!==null;){if(this.IsIntermediate(s,n)){var _=null;s.OutIdx>=0&&(_=this.AddOutPt(s,s.Top)),s=this.UpdateEdgeIntoAEL(s);var d=s.PrevInAEL,b=s.NextInAEL;if(d!==null&&d.Curr.X===s.Bot.X&&d.Curr.Y===s.Bot.Y&&_!==null&&d.OutIdx>=0&&d.Curr.Y===d.Top.Y&&i.ClipperBase.SlopesEqual5(s.Curr,s.Top,d.Curr,d.Top,this.m_UseFullRange)&&s.WindDelta!==0&&d.WindDelta!==0){var S=this.AddOutPt(ePrev2,s.Bot);this.AddJoin(_,S,s.Top)}else if(b!==null&&b.Curr.X===s.Bot.X&&b.Curr.Y===s.Bot.Y&&_!==null&&b.OutIdx>=0&&b.Curr.Y===b.Top.Y&&i.ClipperBase.SlopesEqual5(s.Curr,s.Top,b.Curr,b.Top,this.m_UseFullRange)&&s.WindDelta!==0&&b.WindDelta!==0){var S=this.AddOutPt(b,s.Bot);this.AddJoin(_,S,s.Top)}}s=s.NextInAEL}},i.Clipper.prototype.DoMaxima=function(n){var s=this.GetMaximaPairEx(n);if(s===null){n.OutIdx>=0&&this.AddOutPt(n,n.Top),this.DeleteFromAEL(n);return}for(var a=n.NextInAEL;a!==null&&a!==s;)this.IntersectEdges(n,a,n.Top),this.SwapPositionsInAEL(n,a),a=n.NextInAEL;n.OutIdx===-1&&s.OutIdx===-1?(this.DeleteFromAEL(n),this.DeleteFromAEL(s)):n.OutIdx>=0&&s.OutIdx>=0?(n.OutIdx>=0&&this.AddLocalMaxPoly(n,s,n.Top),this.DeleteFromAEL(n),this.DeleteFromAEL(s)):i.use_lines&&n.WindDelta===0?(n.OutIdx>=0&&(this.AddOutPt(n,n.Top),n.OutIdx=i.ClipperBase.Unassigned),this.DeleteFromAEL(n),s.OutIdx>=0&&(this.AddOutPt(s,n.Top),s.OutIdx=i.ClipperBase.Unassigned),this.DeleteFromAEL(s)):i.Error("DoMaxima error")},i.Clipper.ReversePaths=function(n){for(var s=0,a=n.length;s<a;s++)n[s].reverse()},i.Clipper.Orientation=function(n){return i.Clipper.Area(n)>=0},i.Clipper.prototype.PointCount=function(n){if(n===null)return 0;var s=0,a=n;do s++,a=a.Next;while(a!==n);return s},i.Clipper.prototype.BuildResult=function(n){i.Clear(n);for(var s=0,a=this.m_PolyOuts.length;s<a;s++){var u=this.m_PolyOuts[s];if(u.Pts!==null){var d=u.Pts.Prev,g=this.PointCount(d);if(!(g<2)){for(var _=new Array(g),S=0;S<g;S++)_[S]=d.Pt,d=d.Prev;n.push(_)}}}},i.Clipper.prototype.BuildResult2=function(n){n.Clear();for(var s=0,a=this.m_PolyOuts.length;s<a;s++){var u=this.m_PolyOuts[s],d=this.PointCount(u.Pts);if(!(u.IsOpen&&d<2||!u.IsOpen&&d<3)){this.FixHoleLinkage(u);var g=new i.PolyNode;n.m_AllPolys.push(g),u.PolyNode=g,g.m_polygon.length=d;for(var _=u.Pts.Prev,S=0;S<d;S++)g.m_polygon[S]=_.Pt,_=_.Prev}}for(var s=0,a=this.m_PolyOuts.length;s<a;s++){var u=this.m_PolyOuts[s];u.PolyNode!==null&&(u.IsOpen?(u.PolyNode.IsOpen=!0,n.AddChild(u.PolyNode)):u.FirstLeft!==null&&u.FirstLeft.PolyNode!==null?u.FirstLeft.PolyNode.AddChild(u.PolyNode):n.AddChild(u.PolyNode))}},i.Clipper.prototype.FixupOutPolyline=function(n){for(var s=n.Pts,a=s.Prev;s!==a;)if(s=s.Next,i.IntPoint.op_Equality(s.Pt,s.Prev.Pt)){s===a&&(a=s.Prev);var u=s.Prev;u.Next=s.Next,s.Next.Prev=u,s=u}s===s.Prev&&(n.Pts=null)},i.Clipper.prototype.FixupOutPolygon=function(n){var s=null;n.BottomPt=null;for(var a=n.Pts,u=this.PreserveCollinear||this.StrictlySimple;;){if(a.Prev===a||a.Prev===a.Next){n.Pts=null;return}if(i.IntPoint.op_Equality(a.Pt,a.Next.Pt)||i.IntPoint.op_Equality(a.Pt,a.Prev.Pt)||i.ClipperBase.SlopesEqual4(a.Prev.Pt,a.Pt,a.Next.Pt,this.m_UseFullRange)&&(!u||!this.Pt2IsBetweenPt1AndPt3(a.Prev.Pt,a.Pt,a.Next.Pt)))s=null,a.Prev.Next=a.Next,a.Next.Prev=a.Prev,a=a.Prev;else{if(a===s)break;s===null&&(s=a),a=a.Next}}n.Pts=a},i.Clipper.prototype.DupOutPt=function(n,s){var a=new i.OutPt;return a.Pt.X=n.Pt.X,a.Pt.Y=n.Pt.Y,i.use_xyz&&(a.Pt.Z=n.Pt.Z),a.Idx=n.Idx,s?(a.Next=n.Next,a.Prev=n,n.Next.Prev=a,n.Next=a):(a.Prev=n.Prev,a.Next=n,n.Prev.Next=a,n.Prev=a),a},i.Clipper.prototype.GetOverlap=function(n,s,a,u,d){return n<s?a<u?(d.Left=Math.max(n,a),d.Right=Math.min(s,u)):(d.Left=Math.max(n,u),d.Right=Math.min(s,a)):a<u?(d.Left=Math.max(s,a),d.Right=Math.min(n,u)):(d.Left=Math.max(s,u),d.Right=Math.min(n,a)),d.Left<d.Right},i.Clipper.prototype.JoinHorz=function(n,s,a,u,d,g){var _=n.Pt.X>s.Pt.X?i.Direction.dRightToLeft:i.Direction.dLeftToRight,S=a.Pt.X>u.Pt.X?i.Direction.dRightToLeft:i.Direction.dLeftToRight;if(_===S)return!1;if(_===i.Direction.dLeftToRight){for(;n.Next.Pt.X<=d.X&&n.Next.Pt.X>=n.Pt.X&&n.Next.Pt.Y===d.Y;)n=n.Next;g&&n.Pt.X!==d.X&&(n=n.Next),s=this.DupOutPt(n,!g),i.IntPoint.op_Inequality(s.Pt,d)&&(n=s,n.Pt.X=d.X,n.Pt.Y=d.Y,i.use_xyz&&(n.Pt.Z=d.Z),s=this.DupOutPt(n,!g))}else{for(;n.Next.Pt.X>=d.X&&n.Next.Pt.X<=n.Pt.X&&n.Next.Pt.Y===d.Y;)n=n.Next;!g&&n.Pt.X!==d.X&&(n=n.Next),s=this.DupOutPt(n,g),i.IntPoint.op_Inequality(s.Pt,d)&&(n=s,n.Pt.X=d.X,n.Pt.Y=d.Y,i.use_xyz&&(n.Pt.Z=d.Z),s=this.DupOutPt(n,g))}if(S===i.Direction.dLeftToRight){for(;a.Next.Pt.X<=d.X&&a.Next.Pt.X>=a.Pt.X&&a.Next.Pt.Y===d.Y;)a=a.Next;g&&a.Pt.X!==d.X&&(a=a.Next),u=this.DupOutPt(a,!g),i.IntPoint.op_Inequality(u.Pt,d)&&(a=u,a.Pt.X=d.X,a.Pt.Y=d.Y,i.use_xyz&&(a.Pt.Z=d.Z),u=this.DupOutPt(a,!g))}else{for(;a.Next.Pt.X>=d.X&&a.Next.Pt.X<=a.Pt.X&&a.Next.Pt.Y===d.Y;)a=a.Next;!g&&a.Pt.X!==d.X&&(a=a.Next),u=this.DupOutPt(a,g),i.IntPoint.op_Inequality(u.Pt,d)&&(a=u,a.Pt.X=d.X,a.Pt.Y=d.Y,i.use_xyz&&(a.Pt.Z=d.Z),u=this.DupOutPt(a,g))}return _===i.Direction.dLeftToRight===g?(n.Prev=a,a.Next=n,s.Next=u,u.Prev=s):(n.Next=a,a.Prev=n,s.Prev=u,u.Next=s),!0},i.Clipper.prototype.JoinPoints=function(n,s,a){var u=n.OutPt1,d=new i.OutPt,g=n.OutPt2,_=new i.OutPt,S=n.OutPt1.Pt.Y===n.OffPt.Y;if(S&&i.IntPoint.op_Equality(n.OffPt,n.OutPt1.Pt)&&i.IntPoint.op_Equality(n.OffPt,n.OutPt2.Pt)){if(s!==a)return!1;for(d=n.OutPt1.Next;d!==u&&i.IntPoint.op_Equality(d.Pt,n.OffPt);)d=d.Next;var b=d.Pt.Y>n.OffPt.Y;for(_=n.OutPt2.Next;_!==g&&i.IntPoint.op_Equality(_.Pt,n.OffPt);)_=_.Next;var A=_.Pt.Y>n.OffPt.Y;return b===A?!1:b?(d=this.DupOutPt(u,!1),_=this.DupOutPt(g,!0),u.Prev=g,g.Next=u,d.Next=_,_.Prev=d,n.OutPt1=u,n.OutPt2=d,!0):(d=this.DupOutPt(u,!0),_=this.DupOutPt(g,!1),u.Next=g,g.Prev=u,d.Prev=_,_.Next=d,n.OutPt1=u,n.OutPt2=d,!0)}else if(S){for(d=u;u.Prev.Pt.Y===u.Pt.Y&&u.Prev!==d&&u.Prev!==g;)u=u.Prev;for(;d.Next.Pt.Y===d.Pt.Y&&d.Next!==u&&d.Next!==g;)d=d.Next;if(d.Next===u||d.Next===g)return!1;for(_=g;g.Prev.Pt.Y===g.Pt.Y&&g.Prev!==_&&g.Prev!==d;)g=g.Prev;for(;_.Next.Pt.Y===_.Pt.Y&&_.Next!==g&&_.Next!==u;)_=_.Next;if(_.Next===g||_.Next===u)return!1;var L={Left:null,Right:null};if(!this.GetOverlap(u.Pt.X,d.Pt.X,g.Pt.X,_.Pt.X,L))return!1;var R=L.Left,B=L.Right,H=new i.IntPoint0,Z;return u.Pt.X>=R&&u.Pt.X<=B?(H.X=u.Pt.X,H.Y=u.Pt.Y,i.use_xyz&&(H.Z=u.Pt.Z),Z=u.Pt.X>d.Pt.X):g.Pt.X>=R&&g.Pt.X<=B?(H.X=g.Pt.X,H.Y=g.Pt.Y,i.use_xyz&&(H.Z=g.Pt.Z),Z=g.Pt.X>_.Pt.X):d.Pt.X>=R&&d.Pt.X<=B?(H.X=d.Pt.X,H.Y=d.Pt.Y,i.use_xyz&&(H.Z=d.Pt.Z),Z=d.Pt.X>u.Pt.X):(H.X=_.Pt.X,H.Y=_.Pt.Y,i.use_xyz&&(H.Z=_.Pt.Z),Z=_.Pt.X>g.Pt.X),n.OutPt1=u,n.OutPt2=g,this.JoinHorz(u,d,g,_,H,Z)}else{for(d=u.Next;i.IntPoint.op_Equality(d.Pt,u.Pt)&&d!==u;)d=d.Next;var K=d.Pt.Y>u.Pt.Y||!i.ClipperBase.SlopesEqual4(u.Pt,d.Pt,n.OffPt,this.m_UseFullRange);if(K){for(d=u.Prev;i.IntPoint.op_Equality(d.Pt,u.Pt)&&d!==u;)d=d.Prev;if(d.Pt.Y>u.Pt.Y||!i.ClipperBase.SlopesEqual4(u.Pt,d.Pt,n.OffPt,this.m_UseFullRange))return!1}for(_=g.Next;i.IntPoint.op_Equality(_.Pt,g.Pt)&&_!==g;)_=_.Next;var nt=_.Pt.Y>g.Pt.Y||!i.ClipperBase.SlopesEqual4(g.Pt,_.Pt,n.OffPt,this.m_UseFullRange);if(nt){for(_=g.Prev;i.IntPoint.op_Equality(_.Pt,g.Pt)&&_!==g;)_=_.Prev;if(_.Pt.Y>g.Pt.Y||!i.ClipperBase.SlopesEqual4(g.Pt,_.Pt,n.OffPt,this.m_UseFullRange))return!1}return d===u||_===g||d===_||s===a&&K===nt?!1:K?(d=this.DupOutPt(u,!1),_=this.DupOutPt(g,!0),u.Prev=g,g.Next=u,d.Next=_,_.Prev=d,n.OutPt1=u,n.OutPt2=d,!0):(d=this.DupOutPt(u,!0),_=this.DupOutPt(g,!1),u.Next=g,g.Prev=u,d.Prev=_,_.Next=d,n.OutPt1=u,n.OutPt2=d,!0)}},i.Clipper.GetBounds=function(n){for(var s=0,a=n.length;s<a&&n[s].length===0;)s++;if(s===a)return new i.IntRect(0,0,0,0);var u=new i.IntRect;for(u.left=n[s][0].X,u.right=u.left,u.top=n[s][0].Y,u.bottom=u.top;s<a;s++)for(var d=0,g=n[s].length;d<g;d++)n[s][d].X<u.left?u.left=n[s][d].X:n[s][d].X>u.right&&(u.right=n[s][d].X),n[s][d].Y<u.top?u.top=n[s][d].Y:n[s][d].Y>u.bottom&&(u.bottom=n[s][d].Y);return u},i.Clipper.prototype.GetBounds2=function(n){var s=n,a=new i.IntRect;for(a.left=n.Pt.X,a.right=n.Pt.X,a.top=n.Pt.Y,a.bottom=n.Pt.Y,n=n.Next;n!==s;)n.Pt.X<a.left&&(a.left=n.Pt.X),n.Pt.X>a.right&&(a.right=n.Pt.X),n.Pt.Y<a.top&&(a.top=n.Pt.Y),n.Pt.Y>a.bottom&&(a.bottom=n.Pt.Y),n=n.Next;return a},i.Clipper.PointInPolygon=function(n,s){var a=0,u=s.length;if(u<3)return 0;for(var d=s[0],g=1;g<=u;++g){var _=g===u?s[0]:s[g];if(_.Y===n.Y&&(_.X===n.X||d.Y===n.Y&&_.X>n.X==d.X<n.X))return-1;if(d.Y<n.Y!=_.Y<n.Y){if(d.X>=n.X)if(_.X>n.X)a=1-a;else{var S=(d.X-n.X)*(_.Y-n.Y)-(_.X-n.X)*(d.Y-n.Y);if(S===0)return-1;S>0==_.Y>d.Y&&(a=1-a)}else if(_.X>n.X){var S=(d.X-n.X)*(_.Y-n.Y)-(_.X-n.X)*(d.Y-n.Y);if(S===0)return-1;S>0==_.Y>d.Y&&(a=1-a)}}d=_}return a},i.Clipper.prototype.PointInPolygon=function(n,s){var a=0,u=s,d=n.X,g=n.Y,_=s.Pt.X,S=s.Pt.Y;do{s=s.Next;var b=s.Pt.X,A=s.Pt.Y;if(A===g&&(b===d||S===g&&b>d==_<d))return-1;if(S<g!=A<g){if(_>=d)if(b>d)a=1-a;else{var L=(_-d)*(A-g)-(b-d)*(S-g);if(L===0)return-1;L>0==A>S&&(a=1-a)}else if(b>d){var L=(_-d)*(A-g)-(b-d)*(S-g);if(L===0)return-1;L>0==A>S&&(a=1-a)}}_=b,S=A}while(u!==s);return a},i.Clipper.prototype.Poly2ContainsPoly1=function(n,s){var a=n;do{var u=this.PointInPolygon(a.Pt,s);if(u>=0)return u>0;a=a.Next}while(a!==n);return!0},i.Clipper.prototype.FixupFirstLefts1=function(n,s){for(var a,u,d=0,g=this.m_PolyOuts.length;d<g;d++)a=this.m_PolyOuts[d],u=i.Clipper.ParseFirstLeft(a.FirstLeft),a.Pts!==null&&u===n&&this.Poly2ContainsPoly1(a.Pts,s.Pts)&&(a.FirstLeft=s)},i.Clipper.prototype.FixupFirstLefts2=function(n,s){for(var a=s.FirstLeft,u,d,g=0,_=this.m_PolyOuts.length;g<_;g++)u=this.m_PolyOuts[g],!(u.Pts===null||u===s||u===n)&&(d=i.Clipper.ParseFirstLeft(u.FirstLeft),!(d!==a&&d!==n&&d!==s)&&(this.Poly2ContainsPoly1(u.Pts,n.Pts)?u.FirstLeft=n:this.Poly2ContainsPoly1(u.Pts,s.Pts)?u.FirstLeft=s:(u.FirstLeft===n||u.FirstLeft===s)&&(u.FirstLeft=a)))},i.Clipper.prototype.FixupFirstLefts3=function(n,s){for(var a,u,d=0,g=this.m_PolyOuts.length;d<g;d++)a=this.m_PolyOuts[d],u=i.Clipper.ParseFirstLeft(a.FirstLeft),a.Pts!==null&&u===n&&(a.FirstLeft=s)},i.Clipper.ParseFirstLeft=function(n){for(;n!==null&&n.Pts===null;)n=n.FirstLeft;return n},i.Clipper.prototype.JoinCommonEdges=function(){for(var n=0,s=this.m_Joins.length;n<s;n++){var a=this.m_Joins[n],u=this.GetOutRec(a.OutPt1.Idx),d=this.GetOutRec(a.OutPt2.Idx);if(!(u.Pts===null||d.Pts===null)&&!(u.IsOpen||d.IsOpen)){var g;u===d?g=u:this.OutRec1RightOfOutRec2(u,d)?g=d:this.OutRec1RightOfOutRec2(d,u)?g=u:g=this.GetLowermostRec(u,d),this.JoinPoints(a,u,d)&&(u===d?(u.Pts=a.OutPt1,u.BottomPt=null,d=this.CreateOutRec(),d.Pts=a.OutPt2,this.UpdateOutPtIdxs(d),this.Poly2ContainsPoly1(d.Pts,u.Pts)?(d.IsHole=!u.IsHole,d.FirstLeft=u,this.m_UsingPolyTree&&this.FixupFirstLefts2(d,u),(d.IsHole^this.ReverseSolution)==this.Area$1(d)>0&&this.ReversePolyPtLinks(d.Pts)):this.Poly2ContainsPoly1(u.Pts,d.Pts)?(d.IsHole=u.IsHole,u.IsHole=!d.IsHole,d.FirstLeft=u.FirstLeft,u.FirstLeft=d,this.m_UsingPolyTree&&this.FixupFirstLefts2(u,d),(u.IsHole^this.ReverseSolution)==this.Area$1(u)>0&&this.ReversePolyPtLinks(u.Pts)):(d.IsHole=u.IsHole,d.FirstLeft=u.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(u,d))):(d.Pts=null,d.BottomPt=null,d.Idx=u.Idx,u.IsHole=g.IsHole,g===d&&(u.FirstLeft=d.FirstLeft),d.FirstLeft=u,this.m_UsingPolyTree&&this.FixupFirstLefts3(d,u)))}}},i.Clipper.prototype.UpdateOutPtIdxs=function(n){var s=n.Pts;do s.Idx=n.Idx,s=s.Prev;while(s!==n.Pts)},i.Clipper.prototype.DoSimplePolygons=function(){for(var n=0;n<this.m_PolyOuts.length;){var s=this.m_PolyOuts[n++],a=s.Pts;if(!(a===null||s.IsOpen))do{for(var u=a.Next;u!==s.Pts;){if(i.IntPoint.op_Equality(a.Pt,u.Pt)&&u.Next!==a&&u.Prev!==a){var d=a.Prev,g=u.Prev;a.Prev=g,g.Next=a,u.Prev=d,d.Next=u,s.Pts=a;var _=this.CreateOutRec();_.Pts=u,this.UpdateOutPtIdxs(_),this.Poly2ContainsPoly1(_.Pts,s.Pts)?(_.IsHole=!s.IsHole,_.FirstLeft=s,this.m_UsingPolyTree&&this.FixupFirstLefts2(_,s)):this.Poly2ContainsPoly1(s.Pts,_.Pts)?(_.IsHole=s.IsHole,s.IsHole=!_.IsHole,_.FirstLeft=s.FirstLeft,s.FirstLeft=_,this.m_UsingPolyTree&&this.FixupFirstLefts2(s,_)):(_.IsHole=s.IsHole,_.FirstLeft=s.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(s,_)),u=a}u=u.Next}a=a.Next}while(a!==s.Pts)}},i.Clipper.Area=function(n){if(!Array.isArray(n))return 0;var s=n.length;if(s<3)return 0;for(var a=0,u=0,d=s-1;u<s;++u)a+=(n[d].X+n[u].X)*(n[d].Y-n[u].Y),d=u;return-a*.5},i.Clipper.prototype.Area=function(n){var s=n;if(n===null)return 0;var a=0;do a=a+(n.Prev.Pt.X+n.Pt.X)*(n.Prev.Pt.Y-n.Pt.Y),n=n.Next;while(n!==s);return a*.5},i.Clipper.prototype.Area$1=function(n){return this.Area(n.Pts)},i.Clipper.SimplifyPolygon=function(n,s){var a=new Array,u=new i.Clipper(0);return u.StrictlySimple=!0,u.AddPath(n,i.PolyType.ptSubject,!0),u.Execute(i.ClipType.ctUnion,a,s,s),a},i.Clipper.SimplifyPolygons=function(n,s){typeof s>"u"&&(s=i.PolyFillType.pftEvenOdd);var a=new Array,u=new i.Clipper(0);return u.StrictlySimple=!0,u.AddPaths(n,i.PolyType.ptSubject,!0),u.Execute(i.ClipType.ctUnion,a,s,s),a},i.Clipper.DistanceSqrd=function(n,s){var a=n.X-s.X,u=n.Y-s.Y;return a*a+u*u},i.Clipper.DistanceFromLineSqrd=function(n,s,a){var u=s.Y-a.Y,d=a.X-s.X,g=u*s.X+d*s.Y;return g=u*n.X+d*n.Y-g,g*g/(u*u+d*d)},i.Clipper.SlopesNearCollinear=function(n,s,a,u){return Math.abs(n.X-s.X)>Math.abs(n.Y-s.Y)?n.X>s.X==n.X<a.X?i.Clipper.DistanceFromLineSqrd(n,s,a)<u:s.X>n.X==s.X<a.X?i.Clipper.DistanceFromLineSqrd(s,n,a)<u:i.Clipper.DistanceFromLineSqrd(a,n,s)<u:n.Y>s.Y==n.Y<a.Y?i.Clipper.DistanceFromLineSqrd(n,s,a)<u:s.Y>n.Y==s.Y<a.Y?i.Clipper.DistanceFromLineSqrd(s,n,a)<u:i.Clipper.DistanceFromLineSqrd(a,n,s)<u},i.Clipper.PointsAreClose=function(n,s,a){var u=n.X-s.X,d=n.Y-s.Y;return u*u+d*d<=a},i.Clipper.ExcludeOp=function(n){var s=n.Prev;return s.Next=n.Next,n.Next.Prev=s,s.Idx=0,s},i.Clipper.CleanPolygon=function(n,s){typeof s>"u"&&(s=1.415);var a=n.length;if(a===0)return new Array;for(var u=new Array(a),d=0;d<a;++d)u[d]=new i.OutPt;for(var d=0;d<a;++d)u[d].Pt=n[d],u[d].Next=u[(d+1)%a],u[d].Next.Prev=u[d],u[d].Idx=0;for(var g=s*s,_=u[0];_.Idx===0&&_.Next!==_.Prev;)i.Clipper.PointsAreClose(_.Pt,_.Prev.Pt,g)?(_=i.Clipper.ExcludeOp(_),a--):i.Clipper.PointsAreClose(_.Prev.Pt,_.Next.Pt,g)?(i.Clipper.ExcludeOp(_.Next),_=i.Clipper.ExcludeOp(_),a-=2):i.Clipper.SlopesNearCollinear(_.Prev.Pt,_.Pt,_.Next.Pt,g)?(_=i.Clipper.ExcludeOp(_),a--):(_.Idx=1,_=_.Next);a<3&&(a=0);for(var S=new Array(a),d=0;d<a;++d)S[d]=new i.IntPoint1(_.Pt),_=_.Next;return u=null,S},i.Clipper.CleanPolygons=function(n,s){for(var a=new Array(n.length),u=0,d=n.length;u<d;u++)a[u]=i.Clipper.CleanPolygon(n[u],s);return a},i.Clipper.Minkowski=function(n,s,a,u){var d=u?1:0,g=n.length,_=s.length,S=new Array;if(a)for(var b=0;b<_;b++){for(var A=new Array(g),L=0,R=n.length,B=n[L];L<R;L++,B=n[L])A[L]=new i.IntPoint2(s[b].X+B.X,s[b].Y+B.Y);S.push(A)}else for(var b=0;b<_;b++){for(var A=new Array(g),L=0,R=n.length,B=n[L];L<R;L++,B=n[L])A[L]=new i.IntPoint2(s[b].X-B.X,s[b].Y-B.Y);S.push(A)}for(var H=new Array,b=0;b<_-1+d;b++)for(var L=0;L<g;L++){var Z=new Array;Z.push(S[b%_][L%g]),Z.push(S[(b+1)%_][L%g]),Z.push(S[(b+1)%_][(L+1)%g]),Z.push(S[b%_][(L+1)%g]),i.Clipper.Orientation(Z)||Z.reverse(),H.push(Z)}return H},i.Clipper.MinkowskiSum=function(n,s,a){if(s[0]instanceof Array){for(var d=s,_=new i.Paths,g=new i.Clipper,S=0;S<d.length;++S){var b=i.Clipper.Minkowski(n,d[S],!0,a);if(g.AddPaths(b,i.PolyType.ptSubject,!0),a){var u=i.Clipper.TranslatePath(d[S],n[0]);g.AddPath(u,i.PolyType.ptClip,!0)}}return g.Execute(i.ClipType.ctUnion,_,i.PolyFillType.pftNonZero,i.PolyFillType.pftNonZero),_}else{var u=s,d=i.Clipper.Minkowski(n,u,!0,a),g=new i.Clipper;return g.AddPaths(d,i.PolyType.ptSubject,!0),g.Execute(i.ClipType.ctUnion,d,i.PolyFillType.pftNonZero,i.PolyFillType.pftNonZero),d}},i.Clipper.TranslatePath=function(n,s){for(var a=new i.Path,u=0;u<n.length;u++)a.push(new i.IntPoint2(n[u].X+s.X,n[u].Y+s.Y));return a},i.Clipper.MinkowskiDiff=function(n,s){var a=i.Clipper.Minkowski(n,s,!1,!0),u=new i.Clipper;return u.AddPaths(a,i.PolyType.ptSubject,!0),u.Execute(i.ClipType.ctUnion,a,i.PolyFillType.pftNonZero,i.PolyFillType.pftNonZero),a},i.Clipper.PolyTreeToPaths=function(n){var s=new Array;return i.Clipper.AddPolyNodeToPaths(n,i.Clipper.NodeType.ntAny,s),s},i.Clipper.AddPolyNodeToPaths=function(n,s,a){var u=!0;switch(s){case i.Clipper.NodeType.ntOpen:return;case i.Clipper.NodeType.ntClosed:u=!n.IsOpen;break;default:break}n.m_polygon.length>0&&u&&a.push(n.m_polygon);for(var d=0,g=n.Childs(),_=g.length,S=g[d];d<_;d++,S=g[d])i.Clipper.AddPolyNodeToPaths(S,s,a)},i.Clipper.OpenPathsFromPolyTree=function(n){for(var s=new i.Paths,a=0,u=n.ChildCount();a<u;a++)n.Childs()[a].IsOpen&&s.push(n.Childs()[a].m_polygon);return s},i.Clipper.ClosedPathsFromPolyTree=function(n){var s=new i.Paths;return i.Clipper.AddPolyNodeToPaths(n,i.Clipper.NodeType.ntClosed,s),s},Gs(i.Clipper,i.ClipperBase),i.Clipper.NodeType={ntAny:0,ntOpen:1,ntClosed:2},i.ClipperOffset=function(n,s){typeof n>"u"&&(n=2),typeof s>"u"&&(s=i.ClipperOffset.def_arc_tolerance),this.m_destPolys=new i.Paths,this.m_srcPoly=new i.Path,this.m_destPoly=new i.Path,this.m_normals=new Array,this.m_delta=0,this.m_sinA=0,this.m_sin=0,this.m_cos=0,this.m_miterLim=0,this.m_StepsPerRad=0,this.m_lowest=new i.IntPoint0,this.m_polyNodes=new i.PolyNode,this.MiterLimit=n,this.ArcTolerance=s,this.m_lowest.X=-1},i.ClipperOffset.two_pi=6.28318530717959,i.ClipperOffset.def_arc_tolerance=.25,i.ClipperOffset.prototype.Clear=function(){i.Clear(this.m_polyNodes.Childs()),this.m_lowest.X=-1},i.ClipperOffset.Round=i.Clipper.Round,i.ClipperOffset.prototype.AddPath=function(n,s,a){var u=n.length-1;if(!(u<0)){var d=new i.PolyNode;if(d.m_jointype=s,d.m_endtype=a,a===i.EndType.etClosedLine||a===i.EndType.etClosedPolygon)for(;u>0&&i.IntPoint.op_Equality(n[0],n[u]);)u--;d.m_polygon.push(n[0]);for(var g=0,_=0,S=1;S<=u;S++)i.IntPoint.op_Inequality(d.m_polygon[g],n[S])&&(g++,d.m_polygon.push(n[S]),(n[S].Y>d.m_polygon[_].Y||n[S].Y===d.m_polygon[_].Y&&n[S].X<d.m_polygon[_].X)&&(_=g));if(!(a===i.EndType.etClosedPolygon&&g<2)&&(this.m_polyNodes.AddChild(d),a===i.EndType.etClosedPolygon))if(this.m_lowest.X<0)this.m_lowest=new i.IntPoint2(this.m_polyNodes.ChildCount()-1,_);else{var b=this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];(d.m_polygon[_].Y>b.Y||d.m_polygon[_].Y===b.Y&&d.m_polygon[_].X<b.X)&&(this.m_lowest=new i.IntPoint2(this.m_polyNodes.ChildCount()-1,_))}}},i.ClipperOffset.prototype.AddPaths=function(n,s,a){for(var u=0,d=n.length;u<d;u++)this.AddPath(n[u],s,a)},i.ClipperOffset.prototype.FixOrientations=function(){if(this.m_lowest.X>=0&&!i.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon))for(var n=0;n<this.m_polyNodes.ChildCount();n++){var s=this.m_polyNodes.Childs()[n];(s.m_endtype===i.EndType.etClosedPolygon||s.m_endtype===i.EndType.etClosedLine&&i.Clipper.Orientation(s.m_polygon))&&s.m_polygon.reverse()}else for(var n=0;n<this.m_polyNodes.ChildCount();n++){var s=this.m_polyNodes.Childs()[n];s.m_endtype===i.EndType.etClosedLine&&!i.Clipper.Orientation(s.m_polygon)&&s.m_polygon.reverse()}},i.ClipperOffset.GetUnitNormal=function(n,s){var a=s.X-n.X,u=s.Y-n.Y;if(a===0&&u===0)return new i.DoublePoint2(0,0);var d=1/Math.sqrt(a*a+u*u);return a*=d,u*=d,new i.DoublePoint2(u,-a)},i.ClipperOffset.prototype.DoOffset=function(n){if(this.m_destPolys=new Array,this.m_delta=n,i.ClipperBase.near_zero(n)){for(var s=0;s<this.m_polyNodes.ChildCount();s++){var a=this.m_polyNodes.Childs()[s];a.m_endtype===i.EndType.etClosedPolygon&&this.m_destPolys.push(a.m_polygon)}return}this.MiterLimit>2?this.m_miterLim=2/(this.MiterLimit*this.MiterLimit):this.m_miterLim=.5;var u;this.ArcTolerance<=0?u=i.ClipperOffset.def_arc_tolerance:this.ArcTolerance>Math.abs(n)*i.ClipperOffset.def_arc_tolerance?u=Math.abs(n)*i.ClipperOffset.def_arc_tolerance:u=this.ArcTolerance;var d=3.14159265358979/Math.acos(1-u/Math.abs(n));this.m_sin=Math.sin(i.ClipperOffset.two_pi/d),this.m_cos=Math.cos(i.ClipperOffset.two_pi/d),this.m_StepsPerRad=d/i.ClipperOffset.two_pi,n<0&&(this.m_sin=-this.m_sin);for(var s=0;s<this.m_polyNodes.ChildCount();s++){var a=this.m_polyNodes.Childs()[s];this.m_srcPoly=a.m_polygon;var g=this.m_srcPoly.length;if(!(g===0||n<=0&&(g<3||a.m_endtype!==i.EndType.etClosedPolygon))){if(this.m_destPoly=new Array,g===1){if(a.m_jointype===i.JoinType.jtRound)for(var _=1,S=0,b=1;b<=d;b++){this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[0].X+_*n),i.ClipperOffset.Round(this.m_srcPoly[0].Y+S*n)));var A=_;_=_*this.m_cos-this.m_sin*S,S=A*this.m_sin+S*this.m_cos}else for(var _=-1,S=-1,b=0;b<4;++b)this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[0].X+_*n),i.ClipperOffset.Round(this.m_srcPoly[0].Y+S*n))),_<0?_=1:S<0?S=1:_=-1;this.m_destPolys.push(this.m_destPoly);continue}this.m_normals.length=0;for(var b=0;b<g-1;b++)this.m_normals.push(i.ClipperOffset.GetUnitNormal(this.m_srcPoly[b],this.m_srcPoly[b+1]));if(a.m_endtype===i.EndType.etClosedLine||a.m_endtype===i.EndType.etClosedPolygon?this.m_normals.push(i.ClipperOffset.GetUnitNormal(this.m_srcPoly[g-1],this.m_srcPoly[0])):this.m_normals.push(new i.DoublePoint1(this.m_normals[g-2])),a.m_endtype===i.EndType.etClosedPolygon){for(var L=g-1,b=0;b<g;b++)L=this.OffsetPoint(b,L,a.m_jointype);this.m_destPolys.push(this.m_destPoly)}else if(a.m_endtype===i.EndType.etClosedLine){for(var L=g-1,b=0;b<g;b++)L=this.OffsetPoint(b,L,a.m_jointype);this.m_destPolys.push(this.m_destPoly),this.m_destPoly=new Array;for(var R=this.m_normals[g-1],b=g-1;b>0;b--)this.m_normals[b]=new i.DoublePoint2(-this.m_normals[b-1].X,-this.m_normals[b-1].Y);this.m_normals[0]=new i.DoublePoint2(-R.X,-R.Y),L=0;for(var b=g-1;b>=0;b--)L=this.OffsetPoint(b,L,a.m_jointype);this.m_destPolys.push(this.m_destPoly)}else{for(var L=0,b=1;b<g-1;++b)L=this.OffsetPoint(b,L,a.m_jointype);var B;if(a.m_endtype===i.EndType.etOpenButt){var b=g-1;B=new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[b].X+this.m_normals[b].X*n),i.ClipperOffset.Round(this.m_srcPoly[b].Y+this.m_normals[b].Y*n)),this.m_destPoly.push(B),B=new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[b].X-this.m_normals[b].X*n),i.ClipperOffset.Round(this.m_srcPoly[b].Y-this.m_normals[b].Y*n)),this.m_destPoly.push(B)}else{var b=g-1;L=g-2,this.m_sinA=0,this.m_normals[b]=new i.DoublePoint2(-this.m_normals[b].X,-this.m_normals[b].Y),a.m_endtype===i.EndType.etOpenSquare?this.DoSquare(b,L):this.DoRound(b,L)}for(var b=g-1;b>0;b--)this.m_normals[b]=new i.DoublePoint2(-this.m_normals[b-1].X,-this.m_normals[b-1].Y);this.m_normals[0]=new i.DoublePoint2(-this.m_normals[1].X,-this.m_normals[1].Y),L=g-1;for(var b=L-1;b>0;--b)L=this.OffsetPoint(b,L,a.m_jointype);a.m_endtype===i.EndType.etOpenButt?(B=new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[0].X-this.m_normals[0].X*n),i.ClipperOffset.Round(this.m_srcPoly[0].Y-this.m_normals[0].Y*n)),this.m_destPoly.push(B),B=new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[0].X+this.m_normals[0].X*n),i.ClipperOffset.Round(this.m_srcPoly[0].Y+this.m_normals[0].Y*n)),this.m_destPoly.push(B)):(L=1,this.m_sinA=0,a.m_endtype===i.EndType.etOpenSquare?this.DoSquare(0,1):this.DoRound(0,1)),this.m_destPolys.push(this.m_destPoly)}}}},i.ClipperOffset.prototype.Execute=function(){var n=arguments,s=n[0]instanceof i.PolyTree;if(s){var a=n[0],u=n[1];a.Clear(),this.FixOrientations(),this.DoOffset(u);var d=new i.Clipper(0);if(d.AddPaths(this.m_destPolys,i.PolyType.ptSubject,!0),u>0)d.Execute(i.ClipType.ctUnion,a,i.PolyFillType.pftPositive,i.PolyFillType.pftPositive);else{var g=i.Clipper.GetBounds(this.m_destPolys),_=new i.Path;if(_.push(new i.IntPoint2(g.left-10,g.bottom+10)),_.push(new i.IntPoint2(g.right+10,g.bottom+10)),_.push(new i.IntPoint2(g.right+10,g.top-10)),_.push(new i.IntPoint2(g.left-10,g.top-10)),d.AddPath(_,i.PolyType.ptSubject,!0),d.ReverseSolution=!0,d.Execute(i.ClipType.ctUnion,a,i.PolyFillType.pftNegative,i.PolyFillType.pftNegative),a.ChildCount()===1&&a.Childs()[0].ChildCount()>0){var S=a.Childs()[0];a.Childs()[0]=S.Childs()[0],a.Childs()[0].m_Parent=a;for(var b=1;b<S.ChildCount();b++)a.AddChild(S.Childs()[b])}else a.Clear()}}else{var a=n[0],u=n[1];i.Clear(a),this.FixOrientations(),this.DoOffset(u);var d=new i.Clipper(0);if(d.AddPaths(this.m_destPolys,i.PolyType.ptSubject,!0),u>0)d.Execute(i.ClipType.ctUnion,a,i.PolyFillType.pftPositive,i.PolyFillType.pftPositive);else{var g=i.Clipper.GetBounds(this.m_destPolys),_=new i.Path;_.push(new i.IntPoint2(g.left-10,g.bottom+10)),_.push(new i.IntPoint2(g.right+10,g.bottom+10)),_.push(new i.IntPoint2(g.right+10,g.top-10)),_.push(new i.IntPoint2(g.left-10,g.top-10)),d.AddPath(_,i.PolyType.ptSubject,!0),d.ReverseSolution=!0,d.Execute(i.ClipType.ctUnion,a,i.PolyFillType.pftNegative,i.PolyFillType.pftNegative),a.length>0&&a.splice(0,1)}}},i.ClipperOffset.prototype.OffsetPoint=function(n,s,a){if(this.m_sinA=this.m_normals[s].X*this.m_normals[n].Y-this.m_normals[n].X*this.m_normals[s].Y,Math.abs(this.m_sinA*this.m_delta)<1){var u=this.m_normals[s].X*this.m_normals[n].X+this.m_normals[n].Y*this.m_normals[s].Y;if(u>0)return this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[n].X+this.m_normals[s].X*this.m_delta),i.ClipperOffset.Round(this.m_srcPoly[n].Y+this.m_normals[s].Y*this.m_delta))),s}else this.m_sinA>1?this.m_sinA=1:this.m_sinA<-1&&(this.m_sinA=-1);if(this.m_sinA*this.m_delta<0)this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[n].X+this.m_normals[s].X*this.m_delta),i.ClipperOffset.Round(this.m_srcPoly[n].Y+this.m_normals[s].Y*this.m_delta))),this.m_destPoly.push(new i.IntPoint1(this.m_srcPoly[n])),this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[n].X+this.m_normals[n].X*this.m_delta),i.ClipperOffset.Round(this.m_srcPoly[n].Y+this.m_normals[n].Y*this.m_delta)));else switch(a){case i.JoinType.jtMiter:{var d=1+(this.m_normals[n].X*this.m_normals[s].X+this.m_normals[n].Y*this.m_normals[s].Y);d>=this.m_miterLim?this.DoMiter(n,s,d):this.DoSquare(n,s);break}case i.JoinType.jtSquare:this.DoSquare(n,s);break;case i.JoinType.jtRound:this.DoRound(n,s);break}return s=n,s},i.ClipperOffset.prototype.DoSquare=function(n,s){var a=Math.tan(Math.atan2(this.m_sinA,this.m_normals[s].X*this.m_normals[n].X+this.m_normals[s].Y*this.m_normals[n].Y)/4);this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[n].X+this.m_delta*(this.m_normals[s].X-this.m_normals[s].Y*a)),i.ClipperOffset.Round(this.m_srcPoly[n].Y+this.m_delta*(this.m_normals[s].Y+this.m_normals[s].X*a)))),this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[n].X+this.m_delta*(this.m_normals[n].X+this.m_normals[n].Y*a)),i.ClipperOffset.Round(this.m_srcPoly[n].Y+this.m_delta*(this.m_normals[n].Y-this.m_normals[n].X*a))))},i.ClipperOffset.prototype.DoMiter=function(n,s,a){var u=this.m_delta/a;this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[n].X+(this.m_normals[s].X+this.m_normals[n].X)*u),i.ClipperOffset.Round(this.m_srcPoly[n].Y+(this.m_normals[s].Y+this.m_normals[n].Y)*u)))},i.ClipperOffset.prototype.DoRound=function(n,s){for(var a=Math.atan2(this.m_sinA,this.m_normals[s].X*this.m_normals[n].X+this.m_normals[s].Y*this.m_normals[n].Y),u=Math.max(i.Cast_Int32(i.ClipperOffset.Round(this.m_StepsPerRad*Math.abs(a))),1),d=this.m_normals[s].X,g=this.m_normals[s].Y,_,S=0;S<u;++S)this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[n].X+d*this.m_delta),i.ClipperOffset.Round(this.m_srcPoly[n].Y+g*this.m_delta))),_=d,d=d*this.m_cos-this.m_sin*g,g=_*this.m_sin+g*this.m_cos;this.m_destPoly.push(new i.IntPoint2(i.ClipperOffset.Round(this.m_srcPoly[n].X+this.m_normals[n].X*this.m_delta),i.ClipperOffset.Round(this.m_srcPoly[n].Y+this.m_normals[n].Y*this.m_delta)))},i.Error=function(n){try{throw new Error(n)}catch(s){alert(s.message)}},i.JS={},i.JS.AreaOfPolygon=function(n,s){return s||(s=1),i.Clipper.Area(n)/(s*s)},i.JS.AreaOfPolygons=function(n,s){s||(s=1);for(var a=0,u=0;u<n.length;u++)a+=i.Clipper.Area(n[u]);return a/(s*s)},i.JS.BoundsOfPath=function(n,s){return i.JS.BoundsOfPaths([n],s)},i.JS.BoundsOfPaths=function(n,s){s||(s=1);var a=i.Clipper.GetBounds(n);return a.left/=s,a.bottom/=s,a.right/=s,a.top/=s,a},i.JS.Clean=function(u,s){if(!(u instanceof Array))return[];var a=u[0]instanceof Array,u=i.JS.Clone(u);if(typeof s!="number"||s===null)return i.Error("Delta is not a number in Clean()."),u;if(u.length===0||u.length===1&&u[0].length===0||s<0)return u;a||(u=[u]);for(var d=u.length,g,_,S,b,A,L,R,B=[],H=0;H<d;H++)if(_=u[H],g=_.length,g!==0){if(g<3){S=_,B.push(S);continue}for(S=_,b=s*s,A=_[0],L=1,R=1;R<g;R++)(_[R].X-A.X)*(_[R].X-A.X)+(_[R].Y-A.Y)*(_[R].Y-A.Y)<=b||(S[L]=_[R],A=_[R],L++);A=_[L-1],(_[0].X-A.X)*(_[0].X-A.X)+(_[0].Y-A.Y)*(_[0].Y-A.Y)<=b&&L--,L<g&&S.splice(L,g-L),S.length&&B.push(S)}return!a&&B.length?B=B[0]:!a&&B.length===0?B=[]:a&&B.length===0&&(B=[[]]),B},i.JS.Clone=function(n){if(!(n instanceof Array))return[];if(n.length===0)return[];if(n.length===1&&n[0].length===0)return[[]];var s=n[0]instanceof Array;s||(n=[n]);var a=n.length,u,d,g,_,S=new Array(a);for(d=0;d<a;d++){for(u=n[d].length,_=new Array(u),g=0;g<u;g++)_[g]={X:n[d][g].X,Y:n[d][g].Y};S[d]=_}return s||(S=S[0]),S},i.JS.Lighten=function(n,s){if(!(n instanceof Array))return[];if(typeof s!="number"||s===null)return i.Error("Tolerance is not a number in Lighten()."),i.JS.Clone(n);if(n.length===0||n.length===1&&n[0].length===0||s<0)return i.JS.Clone(n);var a=n[0]instanceof Array;a||(n=[n]);var u,d,g,_,S,b,A,L,R,B,H,Z,K,nt,Et,Wt,Oe,bc=n.length,Ec=s*s,Fe=[];for(u=0;u<bc;u++)if(g=n[u],b=g.length,b!==0){for(_=0;_<1e6;_++){for(S=[],b=g.length,g[b-1].X!==g[0].X||g[b-1].Y!==g[0].Y?(Z=1,g.push({X:g[0].X,Y:g[0].Y}),b=g.length):Z=0,H=[],d=0;d<b-2;d++)A=g[d],R=g[d+1],L=g[d+2],Wt=A.X,Oe=A.Y,K=L.X-Wt,nt=L.Y-Oe,(K!==0||nt!==0)&&(Et=((R.X-Wt)*K+(R.Y-Oe)*nt)/(K*K+nt*nt),Et>1?(Wt=L.X,Oe=L.Y):Et>0&&(Wt+=K*Et,Oe+=nt*Et)),K=R.X-Wt,nt=R.Y-Oe,B=K*K+nt*nt,B<=Ec&&(H[d+1]=1,d++);for(S.push({X:g[0].X,Y:g[0].Y}),d=1;d<b-1;d++)H[d]||S.push({X:g[d].X,Y:g[d].Y});if(S.push({X:g[b-1].X,Y:g[b-1].Y}),Z&&g.pop(),H.length)g=S;else break}b=S.length,S[b-1].X===S[0].X&&S[b-1].Y===S[0].Y&&S.pop(),S.length>2&&Fe.push(S)}return a||(Fe=Fe[0]),typeof Fe>"u"&&(Fe=[]),Fe},i.JS.PerimeterOfPath=function(n,s,a){if(typeof n>"u")return 0;var u=Math.sqrt,d=0,g,_,S=0,b=0,A=0,L=0,R=n.length;if(R<2)return 0;for(s&&(n[R]=n[0],R++);--R;)g=n[R],S=g.X,b=g.Y,_=n[R-1],A=_.X,L=_.Y,d+=u((S-A)*(S-A)+(b-L)*(b-L));return s&&n.pop(),d/a},i.JS.PerimeterOfPaths=function(n,s,a){a||(a=1);for(var u=0,d=0;d<n.length;d++)u+=i.JS.PerimeterOfPath(n[d],s,a);return u},i.JS.ScaleDownPath=function(n,s){var a,u;for(s||(s=1),a=n.length;a--;)u=n[a],u.X=u.X/s,u.Y=u.Y/s},i.JS.ScaleDownPaths=function(n,s){var a,u,d;for(s||(s=1),a=n.length;a--;)for(u=n[a].length;u--;)d=n[a][u],d.X=d.X/s,d.Y=d.Y/s},i.JS.ScaleUpPath=function(n,s){var a,u,d=Math.round;for(s||(s=1),a=n.length;a--;)u=n[a],u.X=d(u.X*s),u.Y=d(u.Y*s)},i.JS.ScaleUpPaths=function(n,s){var a,u,d,g=Math.round;for(s||(s=1),a=n.length;a--;)for(u=n[a].length;u--;)d=n[a][u],d.X=g(d.X*s),d.Y=g(d.Y*s)},i.ExPolygons=function(){return[]},i.ExPolygon=function(){this.outer=null,this.holes=null},i.JS.AddOuterPolyNodeToExPolygons=function(n,s){var a=new i.ExPolygon;a.outer=n.Contour();var u=n.Childs(),d=u.length;a.holes=new Array(d);var g,_,S,b,A,L;for(S=0;S<d;S++)for(g=u[S],a.holes[S]=g.Contour(),b=0,A=g.Childs(),L=A.length;b<L;b++)_=A[b],i.JS.AddOuterPolyNodeToExPolygons(_,s);s.push(a)},i.JS.ExPolygonsToPaths=function(n){var s,a,u,d,g=new i.Paths;for(s=0,u=n.length;s<u;s++)for(g.push(n[s].outer),a=0,d=n[s].holes.length;a<d;a++)g.push(n[s].holes[a]);return g},i.JS.PolyTreeToExPolygons=function(n){var s=new i.ExPolygons,a,u,d,g;for(u=0,d=n.Childs(),g=d.length;u<g;u++)a=d[u],i.JS.AddOuterPolyNodeToExPolygons(a,s);return s}})()});var ge=st(Ie=>{var Ms,zd=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];Ie.getSymbolSize=function(t){if(!t)throw new Error('"version" cannot be null or undefined');if(t<1||t>40)throw new Error('"version" should be in range from 1 to 40');return t*4+17};Ie.getSymbolTotalCodewords=function(t){return zd[t]};Ie.getBCHDigit=function(i){let t=0;for(;i!==0;)t++,i>>>=1;return t};Ie.setToSJISFunction=function(t){if(typeof t!="function")throw new Error('"toSJISFunc" is not a valid function.');Ms=t};Ie.isKanjiModeEnabled=function(){return typeof Ms<"u"};Ie.toSJIS=function(t){return Ms(t)}});var Ki=st(Ft=>{Ft.L={bit:1};Ft.M={bit:0};Ft.Q={bit:3};Ft.H={bit:2};function Vd(i){if(typeof i!="string")throw new Error("Param is not a string");switch(i.toLowerCase()){case"l":case"low":return Ft.L;case"m":case"medium":return Ft.M;case"q":case"quartile":return Ft.Q;case"h":case"high":return Ft.H;default:throw new Error("Unknown EC Level: "+i)}}Ft.isValid=function(t){return t&&typeof t.bit<"u"&&t.bit>=0&&t.bit<4};Ft.from=function(t,e){if(Ft.isValid(t))return t;try{return Vd(t)}catch{return e}}});var fa=st((_M,ha)=>{function ua(){this.buffer=[],this.length=0}ua.prototype={get:function(i){let t=Math.floor(i/8);return(this.buffer[t]>>>7-i%8&1)===1},put:function(i,t){for(let e=0;e<t;e++)this.putBit((i>>>t-e-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(i){let t=Math.floor(this.length/8);this.buffer.length<=t&&this.buffer.push(0),i&&(this.buffer[t]|=128>>>this.length%8),this.length++}};ha.exports=ua});var pa=st((vM,da)=>{function Bn(i){if(!i||i<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=i,this.data=new Uint8Array(i*i),this.reservedBit=new Uint8Array(i*i)}Bn.prototype.set=function(i,t,e,r){let o=i*this.size+t;this.data[o]=e,r&&(this.reservedBit[o]=!0)};Bn.prototype.get=function(i,t){return this.data[i*this.size+t]};Bn.prototype.xor=function(i,t,e){this.data[i*this.size+t]^=e};Bn.prototype.isReserved=function(i,t){return this.reservedBit[i*this.size+t]};da.exports=Bn});var ma=st($i=>{var Hd=ge().getSymbolSize;$i.getRowColCoords=function(t){if(t===1)return[];let e=Math.floor(t/7)+2,r=Hd(t),o=r===145?26:Math.ceil((r-13)/(2*e-2))*2,l=[r-7];for(let c=1;c<e-1;c++)l[c]=l[c-1]-o;return l.push(6),l.reverse()};$i.getPositions=function(t){let e=[],r=$i.getRowColCoords(t),o=r.length;for(let l=0;l<o;l++)for(let c=0;c<o;c++)l===0&&c===0||l===0&&c===o-1||l===o-1&&c===0||e.push([r[l],r[c]]);return e}});var xa=st(ya=>{var Gd=ge().getSymbolSize,ga=7;ya.getPositions=function(t){let e=Gd(t);return[[0,0],[e-ga,0],[0,e-ga]]}});var _a=st(it=>{it.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var Re={N1:3,N2:3,N3:40,N4:10};it.isValid=function(t){return t!=null&&t!==""&&!isNaN(t)&&t>=0&&t<=7};it.from=function(t){return it.isValid(t)?parseInt(t,10):void 0};it.getPenaltyN1=function(t){let e=t.size,r=0,o=0,l=0,c=null,f=null;for(let h=0;h<e;h++){o=l=0,c=f=null;for(let p=0;p<e;p++){let m=t.get(h,p);m===c?o++:(o>=5&&(r+=Re.N1+(o-5)),c=m,o=1),m=t.get(p,h),m===f?l++:(l>=5&&(r+=Re.N1+(l-5)),f=m,l=1)}o>=5&&(r+=Re.N1+(o-5)),l>=5&&(r+=Re.N1+(l-5))}return r};it.getPenaltyN2=function(t){let e=t.size,r=0;for(let o=0;o<e-1;o++)for(let l=0;l<e-1;l++){let c=t.get(o,l)+t.get(o,l+1)+t.get(o+1,l)+t.get(o+1,l+1);(c===4||c===0)&&r++}return r*Re.N2};it.getPenaltyN3=function(t){let e=t.size,r=0,o=0,l=0;for(let c=0;c<e;c++){o=l=0;for(let f=0;f<e;f++)o=o<<1&2047|t.get(c,f),f>=10&&(o===1488||o===93)&&r++,l=l<<1&2047|t.get(f,c),f>=10&&(l===1488||l===93)&&r++}return r*Re.N3};it.getPenaltyN4=function(t){let e=0,r=t.data.length;for(let l=0;l<r;l++)e+=t.data[l];return Math.abs(Math.ceil(e*100/r/5)-10)*Re.N4};function Xd(i,t,e){switch(i){case it.Patterns.PATTERN000:return(t+e)%2===0;case it.Patterns.PATTERN001:return t%2===0;case it.Patterns.PATTERN010:return e%3===0;case it.Patterns.PATTERN011:return(t+e)%3===0;case it.Patterns.PATTERN100:return(Math.floor(t/2)+Math.floor(e/3))%2===0;case it.Patterns.PATTERN101:return t*e%2+t*e%3===0;case it.Patterns.PATTERN110:return(t*e%2+t*e%3)%2===0;case it.Patterns.PATTERN111:return(t*e%3+(t+e)%2)%2===0;default:throw new Error("bad maskPattern:"+i)}}it.applyMask=function(t,e){let r=e.size;for(let o=0;o<r;o++)for(let l=0;l<r;l++)e.isReserved(l,o)||e.xor(l,o,Xd(t,l,o))};it.getBestMask=function(t,e){let r=Object.keys(it.Patterns).length,o=0,l=1/0;for(let c=0;c<r;c++){e(c),it.applyMask(c,t);let f=it.getPenaltyN1(t)+it.getPenaltyN2(t)+it.getPenaltyN3(t)+it.getPenaltyN4(t);it.applyMask(c,t),f<l&&(l=f,o=c)}return o}});var bs=st(Ss=>{var ye=Ki(),ji=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],Qi=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];Ss.getBlocksCount=function(t,e){switch(e){case ye.L:return ji[(t-1)*4+0];case ye.M:return ji[(t-1)*4+1];case ye.Q:return ji[(t-1)*4+2];case ye.H:return ji[(t-1)*4+3];default:return}};Ss.getTotalCodewordsCount=function(t,e){switch(e){case ye.L:return Qi[(t-1)*4+0];case ye.M:return Qi[(t-1)*4+1];case ye.Q:return Qi[(t-1)*4+2];case ye.H:return Qi[(t-1)*4+3];default:return}}});var va=st(er=>{var Un=new Uint8Array(512),tr=new Uint8Array(256);(function(){let t=1;for(let e=0;e<255;e++)Un[e]=t,tr[t]=e,t<<=1,t&256&&(t^=285);for(let e=255;e<512;e++)Un[e]=Un[e-255]})();er.log=function(t){if(t<1)throw new Error("log("+t+")");return tr[t]};er.exp=function(t){return Un[t]};er.mul=function(t,e){return t===0||e===0?0:Un[tr[t]+tr[e]]}});var Ma=st(kn=>{var Es=va();kn.mul=function(t,e){let r=new Uint8Array(t.length+e.length-1);for(let o=0;o<t.length;o++)for(let l=0;l<e.length;l++)r[o+l]^=Es.mul(t[o],e[l]);return r};kn.mod=function(t,e){let r=new Uint8Array(t);for(;r.length-e.length>=0;){let o=r[0];for(let c=0;c<e.length;c++)r[c]^=Es.mul(e[c],o);let l=0;for(;l<r.length&&r[l]===0;)l++;r=r.slice(l)}return r};kn.generateECPolynomial=function(t){let e=new Uint8Array([1]);for(let r=0;r<t;r++)e=kn.mul(e,new Uint8Array([1,Es.exp(r)]));return e}});var Ea=st((AM,ba)=>{var Sa=Ma();function Ts(i){this.genPoly=void 0,this.degree=i,this.degree&&this.initialize(this.degree)}Ts.prototype.initialize=function(t){this.degree=t,this.genPoly=Sa.generateECPolynomial(this.degree)};Ts.prototype.encode=function(t){if(!this.genPoly)throw new Error("Encoder not initialized");let e=new Uint8Array(t.length+this.degree);e.set(t);let r=Sa.mod(e,this.genPoly),o=this.degree-r.length;if(o>0){let l=new Uint8Array(this.degree);return l.set(r,o),l}return r};ba.exports=Ts});var ws=st(Ta=>{Ta.isValid=function(t){return!isNaN(t)&&t>=1&&t<=40}});var As=st(ie=>{var wa="[0-9]+",Wd="[A-Z $%*+\\-./:]+",zn="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";zn=zn.replace(/u/g,"\\u");var Yd="(?:(?![A-Z0-9 $%*+\\-./:]|"+zn+`)(?:.|[\r
]))+`;ie.KANJI=new RegExp(zn,"g");ie.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");ie.BYTE=new RegExp(Yd,"g");ie.NUMERIC=new RegExp(wa,"g");ie.ALPHANUMERIC=new RegExp(Wd,"g");var qd=new RegExp("^"+zn+"$"),Zd=new RegExp("^"+wa+"$"),Jd=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");ie.testKanji=function(t){return qd.test(t)};ie.testNumeric=function(t){return Zd.test(t)};ie.testAlphanumeric=function(t){return Jd.test(t)}});var xe=st(dt=>{var Kd=ws(),Cs=As();dt.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};dt.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};dt.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};dt.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};dt.MIXED={bit:-1};dt.getCharCountIndicator=function(t,e){if(!t.ccBits)throw new Error("Invalid mode: "+t);if(!Kd.isValid(e))throw new Error("Invalid version: "+e);return e>=1&&e<10?t.ccBits[0]:e<27?t.ccBits[1]:t.ccBits[2]};dt.getBestModeForData=function(t){return Cs.testNumeric(t)?dt.NUMERIC:Cs.testAlphanumeric(t)?dt.ALPHANUMERIC:Cs.testKanji(t)?dt.KANJI:dt.BYTE};dt.toString=function(t){if(t&&t.id)return t.id;throw new Error("Invalid mode")};dt.isValid=function(t){return t&&t.bit&&t.ccBits};function $d(i){if(typeof i!="string")throw new Error("Param is not a string");switch(i.toLowerCase()){case"numeric":return dt.NUMERIC;case"alphanumeric":return dt.ALPHANUMERIC;case"kanji":return dt.KANJI;case"byte":return dt.BYTE;default:throw new Error("Unknown mode: "+i)}}dt.from=function(t,e){if(dt.isValid(t))return t;try{return $d(t)}catch{return e}}});var Ra=st(Le=>{var nr=ge(),jd=bs(),Aa=Ki(),_e=xe(),Ps=ws(),Pa=7973,Ca=nr.getBCHDigit(Pa);function Qd(i,t,e){for(let r=1;r<=40;r++)if(t<=Le.getCapacity(r,e,i))return r}function Ia(i,t){return _e.getCharCountIndicator(i,t)+4}function tp(i,t){let e=0;return i.forEach(function(r){let o=Ia(r.mode,t);e+=o+r.getBitsLength()}),e}function ep(i,t){for(let e=1;e<=40;e++)if(tp(i,e)<=Le.getCapacity(e,t,_e.MIXED))return e}Le.from=function(t,e){return Ps.isValid(t)?parseInt(t,10):e};Le.getCapacity=function(t,e,r){if(!Ps.isValid(t))throw new Error("Invalid QR Code version");typeof r>"u"&&(r=_e.BYTE);let o=nr.getSymbolTotalCodewords(t),l=jd.getTotalCodewordsCount(t,e),c=(o-l)*8;if(r===_e.MIXED)return c;let f=c-Ia(r,t);switch(r){case _e.NUMERIC:return Math.floor(f/10*3);case _e.ALPHANUMERIC:return Math.floor(f/11*2);case _e.KANJI:return Math.floor(f/13);case _e.BYTE:default:return Math.floor(f/8)}};Le.getBestVersionForData=function(t,e){let r,o=Aa.from(e,Aa.M);if(Array.isArray(t)){if(t.length>1)return ep(t,o);if(t.length===0)return 1;r=t[0]}else r=t;return Qd(r.mode,r.getLength(),o)};Le.getEncodedBits=function(t){if(!Ps.isValid(t)||t<7)throw new Error("Invalid QR Code version");let e=t<<12;for(;nr.getBCHDigit(e)-Ca>=0;)e^=Pa<<nr.getBCHDigit(e)-Ca;return t<<12|e}});var Oa=st(Da=>{var Is=ge(),Na=1335,np=21522,La=Is.getBCHDigit(Na);Da.getEncodedBits=function(t,e){let r=t.bit<<3|e,o=r<<10;for(;Is.getBCHDigit(o)-La>=0;)o^=Na<<Is.getBCHDigit(o)-La;return(r<<10|o)^np}});var Ba=st((NM,Fa)=>{var ip=xe();function an(i){this.mode=ip.NUMERIC,this.data=i.toString()}an.getBitsLength=function(t){return 10*Math.floor(t/3)+(t%3?t%3*3+1:0)};an.prototype.getLength=function(){return this.data.length};an.prototype.getBitsLength=function(){return an.getBitsLength(this.data.length)};an.prototype.write=function(t){let e,r,o;for(e=0;e+3<=this.data.length;e+=3)r=this.data.substr(e,3),o=parseInt(r,10),t.put(o,10);let l=this.data.length-e;l>0&&(r=this.data.substr(e),o=parseInt(r,10),t.put(o,l*3+1))};Fa.exports=an});var ka=st((DM,Ua)=>{var rp=xe(),Rs=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function ln(i){this.mode=rp.ALPHANUMERIC,this.data=i}ln.getBitsLength=function(t){return 11*Math.floor(t/2)+6*(t%2)};ln.prototype.getLength=function(){return this.data.length};ln.prototype.getBitsLength=function(){return ln.getBitsLength(this.data.length)};ln.prototype.write=function(t){let e;for(e=0;e+2<=this.data.length;e+=2){let r=Rs.indexOf(this.data[e])*45;r+=Rs.indexOf(this.data[e+1]),t.put(r,11)}this.data.length%2&&t.put(Rs.indexOf(this.data[e]),6)};Ua.exports=ln});var Va=st((OM,za)=>{var sp=xe();function cn(i){this.mode=sp.BYTE,typeof i=="string"?this.data=new TextEncoder().encode(i):this.data=new Uint8Array(i)}cn.getBitsLength=function(t){return t*8};cn.prototype.getLength=function(){return this.data.length};cn.prototype.getBitsLength=function(){return cn.getBitsLength(this.data.length)};cn.prototype.write=function(i){for(let t=0,e=this.data.length;t<e;t++)i.put(this.data[t],8)};za.exports=cn});var Ga=st((FM,Ha)=>{var op=xe(),ap=ge();function un(i){this.mode=op.KANJI,this.data=i}un.getBitsLength=function(t){return t*13};un.prototype.getLength=function(){return this.data.length};un.prototype.getBitsLength=function(){return un.getBitsLength(this.data.length)};un.prototype.write=function(i){let t;for(t=0;t<this.data.length;t++){let e=ap.toSJIS(this.data[t]);if(e>=33088&&e<=40956)e-=33088;else if(e>=57408&&e<=60351)e-=49472;else throw new Error("Invalid SJIS character: "+this.data[t]+`
Make sure your charset is UTF-8`);e=(e>>>8&255)*192+(e&255),i.put(e,13)}};Ha.exports=un});var Xa=st((BM,Ls)=>{"use strict";var Vn={single_source_shortest_paths:function(i,t,e){var r={},o={};o[t]=0;var l=Vn.PriorityQueue.make();l.push(t,0);for(var c,f,h,p,m,y,x,v,M;!l.empty();){c=l.pop(),f=c.value,p=c.cost,m=i[f]||{};for(h in m)m.hasOwnProperty(h)&&(y=m[h],x=p+y,v=o[h],M=typeof o[h]>"u",(M||v>x)&&(o[h]=x,l.push(h,x),r[h]=f))}if(typeof e<"u"&&typeof o[e]>"u"){var E=["Could not find a path from ",t," to ",e,"."].join("");throw new Error(E)}return r},extract_shortest_path_from_predecessor_list:function(i,t){for(var e=[],r=t,o;r;)e.push(r),o=i[r],r=i[r];return e.reverse(),e},find_path:function(i,t,e){var r=Vn.single_source_shortest_paths(i,t,e);return Vn.extract_shortest_path_from_predecessor_list(r,e)},PriorityQueue:{make:function(i){var t=Vn.PriorityQueue,e={},r;i=i||{};for(r in t)t.hasOwnProperty(r)&&(e[r]=t[r]);return e.queue=[],e.sorter=i.sorter||t.default_sorter,e},default_sorter:function(i,t){return i.cost-t.cost},push:function(i,t){var e={value:i,cost:t};this.queue.push(e),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof Ls<"u"&&(Ls.exports=Vn)});var ja=st(hn=>{var et=xe(),qa=Ba(),Za=ka(),Ja=Va(),Ka=Ga(),Hn=As(),ir=ge(),lp=Xa();function Wa(i){return unescape(encodeURIComponent(i)).length}function Gn(i,t,e){let r=[],o;for(;(o=i.exec(e))!==null;)r.push({data:o[0],index:o.index,mode:t,length:o[0].length});return r}function $a(i){let t=Gn(Hn.NUMERIC,et.NUMERIC,i),e=Gn(Hn.ALPHANUMERIC,et.ALPHANUMERIC,i),r,o;return ir.isKanjiModeEnabled()?(r=Gn(Hn.BYTE,et.BYTE,i),o=Gn(Hn.KANJI,et.KANJI,i)):(r=Gn(Hn.BYTE_KANJI,et.BYTE,i),o=[]),t.concat(e,r,o).sort(function(c,f){return c.index-f.index}).map(function(c){return{data:c.data,mode:c.mode,length:c.length}})}function Ns(i,t){switch(t){case et.NUMERIC:return qa.getBitsLength(i);case et.ALPHANUMERIC:return Za.getBitsLength(i);case et.KANJI:return Ka.getBitsLength(i);case et.BYTE:return Ja.getBitsLength(i)}}function cp(i){return i.reduce(function(t,e){let r=t.length-1>=0?t[t.length-1]:null;return r&&r.mode===e.mode?(t[t.length-1].data+=e.data,t):(t.push(e),t)},[])}function up(i){let t=[];for(let e=0;e<i.length;e++){let r=i[e];switch(r.mode){case et.NUMERIC:t.push([r,{data:r.data,mode:et.ALPHANUMERIC,length:r.length},{data:r.data,mode:et.BYTE,length:r.length}]);break;case et.ALPHANUMERIC:t.push([r,{data:r.data,mode:et.BYTE,length:r.length}]);break;case et.KANJI:t.push([r,{data:r.data,mode:et.BYTE,length:Wa(r.data)}]);break;case et.BYTE:t.push([{data:r.data,mode:et.BYTE,length:Wa(r.data)}])}}return t}function hp(i,t){let e={},r={start:{}},o=["start"];for(let l=0;l<i.length;l++){let c=i[l],f=[];for(let h=0;h<c.length;h++){let p=c[h],m=""+l+h;f.push(m),e[m]={node:p,lastCount:0},r[m]={};for(let y=0;y<o.length;y++){let x=o[y];e[x]&&e[x].node.mode===p.mode?(r[x][m]=Ns(e[x].lastCount+p.length,p.mode)-Ns(e[x].lastCount,p.mode),e[x].lastCount+=p.length):(e[x]&&(e[x].lastCount=p.length),r[x][m]=Ns(p.length,p.mode)+4+et.getCharCountIndicator(p.mode,t))}}o=f}for(let l=0;l<o.length;l++)r[o[l]].end=0;return{map:r,table:e}}function Ya(i,t){let e,r=et.getBestModeForData(i);if(e=et.from(t,r),e!==et.BYTE&&e.bit<r.bit)throw new Error('"'+i+'" cannot be encoded with mode '+et.toString(e)+`.
 Suggested mode is: `+et.toString(r));switch(e===et.KANJI&&!ir.isKanjiModeEnabled()&&(e=et.BYTE),e){case et.NUMERIC:return new qa(i);case et.ALPHANUMERIC:return new Za(i);case et.KANJI:return new Ka(i);case et.BYTE:return new Ja(i)}}hn.fromArray=function(t){return t.reduce(function(e,r){return typeof r=="string"?e.push(Ya(r,null)):r.data&&e.push(Ya(r.data,r.mode)),e},[])};hn.fromString=function(t,e){let r=$a(t,ir.isKanjiModeEnabled()),o=up(r),l=hp(o,e),c=lp.find_path(l.map,"start","end"),f=[];for(let h=1;h<c.length-1;h++)f.push(l.table[c[h]].node);return hn.fromArray(cp(f))};hn.rawSplit=function(t){return hn.fromArray($a(t,ir.isKanjiModeEnabled()))}});var tl=st(Qa=>{var sr=ge(),Ds=Ki(),fp=fa(),dp=pa(),pp=ma(),mp=xa(),Bs=_a(),Us=bs(),gp=Ea(),rr=Ra(),yp=Oa(),xp=xe(),Os=ja();function _p(i,t){let e=i.size,r=mp.getPositions(t);for(let o=0;o<r.length;o++){let l=r[o][0],c=r[o][1];for(let f=-1;f<=7;f++)if(!(l+f<=-1||e<=l+f))for(let h=-1;h<=7;h++)c+h<=-1||e<=c+h||(f>=0&&f<=6&&(h===0||h===6)||h>=0&&h<=6&&(f===0||f===6)||f>=2&&f<=4&&h>=2&&h<=4?i.set(l+f,c+h,!0,!0):i.set(l+f,c+h,!1,!0))}}function vp(i){let t=i.size;for(let e=8;e<t-8;e++){let r=e%2===0;i.set(e,6,r,!0),i.set(6,e,r,!0)}}function Mp(i,t){let e=pp.getPositions(t);for(let r=0;r<e.length;r++){let o=e[r][0],l=e[r][1];for(let c=-2;c<=2;c++)for(let f=-2;f<=2;f++)c===-2||c===2||f===-2||f===2||c===0&&f===0?i.set(o+c,l+f,!0,!0):i.set(o+c,l+f,!1,!0)}}function Sp(i,t){let e=i.size,r=rr.getEncodedBits(t),o,l,c;for(let f=0;f<18;f++)o=Math.floor(f/3),l=f%3+e-8-3,c=(r>>f&1)===1,i.set(o,l,c,!0),i.set(l,o,c,!0)}function Fs(i,t,e){let r=i.size,o=yp.getEncodedBits(t,e),l,c;for(l=0;l<15;l++)c=(o>>l&1)===1,l<6?i.set(l,8,c,!0):l<8?i.set(l+1,8,c,!0):i.set(r-15+l,8,c,!0),l<8?i.set(8,r-l-1,c,!0):l<9?i.set(8,15-l-1+1,c,!0):i.set(8,15-l-1,c,!0);i.set(r-8,8,1,!0)}function bp(i,t){let e=i.size,r=-1,o=e-1,l=7,c=0;for(let f=e-1;f>0;f-=2)for(f===6&&f--;;){for(let h=0;h<2;h++)if(!i.isReserved(o,f-h)){let p=!1;c<t.length&&(p=(t[c]>>>l&1)===1),i.set(o,f-h,p),l--,l===-1&&(c++,l=7)}if(o+=r,o<0||e<=o){o-=r,r=-r;break}}}function Ep(i,t,e){let r=new fp;e.forEach(function(h){r.put(h.mode.bit,4),r.put(h.getLength(),xp.getCharCountIndicator(h.mode,i)),h.write(r)});let o=sr.getSymbolTotalCodewords(i),l=Us.getTotalCodewordsCount(i,t),c=(o-l)*8;for(r.getLengthInBits()+4<=c&&r.put(0,4);r.getLengthInBits()%8!==0;)r.putBit(0);let f=(c-r.getLengthInBits())/8;for(let h=0;h<f;h++)r.put(h%2?17:236,8);return Tp(r,i,t)}function Tp(i,t,e){let r=sr.getSymbolTotalCodewords(t),o=Us.getTotalCodewordsCount(t,e),l=r-o,c=Us.getBlocksCount(t,e),f=r%c,h=c-f,p=Math.floor(r/c),m=Math.floor(l/c),y=m+1,x=p-m,v=new gp(x),M=0,E=new Array(c),T=new Array(c),I=0,N=new Uint8Array(i.buffer);for(let F=0;F<c;F++){let D=F<h?m:y;E[F]=N.slice(M,M+D),T[F]=v.encode(E[F]),M+=D,I=Math.max(I,D)}let C=new Uint8Array(r),P=0,O,U;for(O=0;O<I;O++)for(U=0;U<c;U++)O<E[U].length&&(C[P++]=E[U][O]);for(O=0;O<x;O++)for(U=0;U<c;U++)C[P++]=T[U][O];return C}function wp(i,t,e,r){let o;if(Array.isArray(i))o=Os.fromArray(i);else if(typeof i=="string"){let p=t;if(!p){let m=Os.rawSplit(i);p=rr.getBestVersionForData(m,e)}o=Os.fromString(i,p||40)}else throw new Error("Invalid data");let l=rr.getBestVersionForData(o,e);if(!l)throw new Error("The amount of data is too big to be stored in a QR Code");if(!t)t=l;else if(t<l)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+l+`.
`);let c=Ep(t,e,o),f=sr.getSymbolSize(t),h=new dp(f);return _p(h,t),vp(h),Mp(h,t),Fs(h,e,0),t>=7&&Sp(h,t),bp(h,c),isNaN(r)&&(r=Bs.getBestMask(h,Fs.bind(null,h,e))),Bs.applyMask(r,h),Fs(h,e,r),{modules:h,version:t,errorCorrectionLevel:e,maskPattern:r,segments:o}}Qa.create=function(t,e){if(typeof t>"u"||t==="")throw new Error("No input text");let r=Ds.M,o,l;return typeof e<"u"&&(r=Ds.from(e.errorCorrectionLevel,Ds.M),o=rr.from(e.version),l=Bs.from(e.maskPattern),e.toSJISFunc&&sr.setToSJISFunction(e.toSJISFunc)),wp(t,o,r,l)}});var go=1;var yo=3,Gi=0,xo=1;var _o=1;var vo=100;var Mo=204,So=205;var Rr=0,Lr=1,Nr=2,xi=3,Dr=4,Or=5,Fr=6,Br=7,Qr=0,bo=1,Eo=2;var ts=1,es=2,ns=3,is=4,rs=5,ss=6,os=7;var as=300,To=301,ls=302;var wo=306,Ur=1e3,_n=1001,kr=1002;var Ao=1006;var Co=1008;var Po=1009;var Io=1015;var Ro=1023;var En=2300,_i=2301,mi=2302,zr=2303,Vr=2400,Hr=2401,Gr=2402;var cs="",Nt="srgb",Xr="srgb-linear",Wr="linear",gi="srgb";var yi=7680;var Lo=519;var No=35044;var vn=2e3,Yr=2001;function Rc(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Lc(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function qr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}var Ws={},vi=null;function Do(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ht(...i){i=Do(i);let t="THREE."+i.shift();if(vi)vi("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function ot(...i){i=Do(i);let t="THREE."+i.shift();if(vi)vi("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Ze(...i){let t=i.join(" ");t in Ws||(Ws[t]=!0,ht(...i))}var Nc={[Rr]:Lr,[Nr]:Fr,[Dr]:Br,[xi]:Or,[Lr]:Rr,[Fr]:Nr,[Br]:Dr,[Or]:xi},ue=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let r=this._listeners;r[t]===void 0&&(r[t]=[]),r[t].indexOf(e)===-1&&r[t].push(e)}hasEventListener(t,e){let r=this._listeners;return r===void 0?!1:r[t]!==void 0&&r[t].indexOf(e)!==-1}removeEventListener(t,e){let r=this._listeners;if(r===void 0)return;let o=r[t];if(o!==void 0){let l=o.indexOf(e);l!==-1&&o.splice(l,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let r=e[t.type];if(r!==void 0){t.target=this;let o=r.slice(0);for(let l=0,c=o.length;l<c;l++)o[l].call(this,t);t.target=null}}},_t=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Xp=Math.PI/180,Dc=180/Math.PI;function sn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(_t[i&255]+_t[i>>8&255]+_t[i>>16&255]+_t[i>>24&255]+"-"+_t[t&255]+_t[t>>8&255]+"-"+_t[t>>16&15|64]+_t[t>>24&255]+"-"+_t[e&63|128]+_t[e>>8&255]+"-"+_t[e>>16&255]+_t[e>>24&255]+_t[r&255]+_t[r>>8&255]+_t[r>>16&255]+_t[r>>24&255]).toLowerCase()}function $(i,t,e){return Math.max(t,Math.min(e,i))}function Oc(i,t){return(i%t+t)%t}function ar(i,t,e){return(1-e)*i+e*t}function pn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:case Uint8ClampedArray:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Tt(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var z=class i{static{i.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,r=this.y,o=t.elements;return this.x=o[0]*e+o[3]*r+o[6],this.y=o[1]*e+o[4]*r+o[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=$(this.x,t.x,e.x),this.y=$(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=$(this.x,t,e),this.y=$(this.y,t,e),this}clampLength(t,e){let r=this.length();return this.divideScalar(r||1).multiplyScalar($(r,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let r=this.dot(t)/e;return Math.acos($(r,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,r=this.y-t.y;return e*e+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,r){return this.x=t.x+(e.x-t.x)*r,this.y=t.y+(e.y-t.y)*r,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let r=Math.cos(e),o=Math.sin(e),l=this.x-t.x,c=this.y-t.y;return this.x=l*r-c*o+t.x,this.y=l*o+c*r+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},te=class{constructor(t=0,e=0,r=0,o=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=r,this._w=o}static slerpFlat(t,e,r,o,l,c,f){let h=r[o+0],p=r[o+1],m=r[o+2],y=r[o+3],x=l[c+0],v=l[c+1],M=l[c+2],E=l[c+3];if(y!==E||h!==x||p!==v||m!==M){let T=h*x+p*v+m*M+y*E;T<0&&(x=-x,v=-v,M=-M,E=-E,T=-T);let I=1-f;if(T<.9995){let N=Math.acos(T),C=Math.sin(N);I=Math.sin(I*N)/C,f=Math.sin(f*N)/C,h=h*I+x*f,p=p*I+v*f,m=m*I+M*f,y=y*I+E*f}else{h=h*I+x*f,p=p*I+v*f,m=m*I+M*f,y=y*I+E*f;let N=1/Math.sqrt(h*h+p*p+m*m+y*y);h*=N,p*=N,m*=N,y*=N}}t[e]=h,t[e+1]=p,t[e+2]=m,t[e+3]=y}static multiplyQuaternionsFlat(t,e,r,o,l,c){let f=r[o],h=r[o+1],p=r[o+2],m=r[o+3],y=l[c],x=l[c+1],v=l[c+2],M=l[c+3];return t[e]=f*M+m*y+h*v-p*x,t[e+1]=h*M+m*x+p*y-f*v,t[e+2]=p*M+m*v+f*x-h*y,t[e+3]=m*M-f*y-h*x-p*v,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,r,o){return this._x=t,this._y=e,this._z=r,this._w=o,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let r=t._x,o=t._y,l=t._z,c=t._order,f=Math.cos,h=Math.sin,p=f(r/2),m=f(o/2),y=f(l/2),x=h(r/2),v=h(o/2),M=h(l/2);switch(c){case"XYZ":this._x=x*m*y+p*v*M,this._y=p*v*y-x*m*M,this._z=p*m*M+x*v*y,this._w=p*m*y-x*v*M;break;case"YXZ":this._x=x*m*y+p*v*M,this._y=p*v*y-x*m*M,this._z=p*m*M-x*v*y,this._w=p*m*y+x*v*M;break;case"ZXY":this._x=x*m*y-p*v*M,this._y=p*v*y+x*m*M,this._z=p*m*M+x*v*y,this._w=p*m*y-x*v*M;break;case"ZYX":this._x=x*m*y-p*v*M,this._y=p*v*y+x*m*M,this._z=p*m*M-x*v*y,this._w=p*m*y+x*v*M;break;case"YZX":this._x=x*m*y+p*v*M,this._y=p*v*y+x*m*M,this._z=p*m*M-x*v*y,this._w=p*m*y-x*v*M;break;case"XZY":this._x=x*m*y-p*v*M,this._y=p*v*y-x*m*M,this._z=p*m*M+x*v*y,this._w=p*m*y+x*v*M;break;default:ht("Quaternion: .setFromEuler() encountered an unknown order: "+c)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let r=e/2,o=Math.sin(r);return this._x=t.x*o,this._y=t.y*o,this._z=t.z*o,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,r=e[0],o=e[4],l=e[8],c=e[1],f=e[5],h=e[9],p=e[2],m=e[6],y=e[10],x=r+f+y;if(x>0){let v=.5/Math.sqrt(x+1);this._w=.25/v,this._x=(m-h)*v,this._y=(l-p)*v,this._z=(c-o)*v}else if(r>f&&r>y){let v=2*Math.sqrt(1+r-f-y);this._w=(m-h)/v,this._x=.25*v,this._y=(o+c)/v,this._z=(l+p)/v}else if(f>y){let v=2*Math.sqrt(1+f-r-y);this._w=(l-p)/v,this._x=(o+c)/v,this._y=.25*v,this._z=(h+m)/v}else{let v=2*Math.sqrt(1+y-r-f);this._w=(c-o)/v,this._x=(l+p)/v,this._y=(h+m)/v,this._z=.25*v}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let r=t.dot(e)+1;return r<1e-8?(r=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=r):(this._x=0,this._y=-t.z,this._z=t.y,this._w=r)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=r),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs($(this.dot(t),-1,1)))}rotateTowards(t,e){let r=this.angleTo(t);if(r===0)return this;let o=Math.min(1,e/r);return this.slerp(t,o),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let r=t._x,o=t._y,l=t._z,c=t._w,f=e._x,h=e._y,p=e._z,m=e._w;return this._x=r*m+c*f+o*p-l*h,this._y=o*m+c*h+l*f-r*p,this._z=l*m+c*p+r*h-o*f,this._w=c*m-r*f-o*h-l*p,this._onChangeCallback(),this}slerp(t,e){let r=t._x,o=t._y,l=t._z,c=t._w,f=this.dot(t);f<0&&(r=-r,o=-o,l=-l,c=-c,f=-f);let h=1-e;if(f<.9995){let p=Math.acos(f),m=Math.sin(p);h=Math.sin(h*p)/m,e=Math.sin(e*p)/m,this._x=this._x*h+r*e,this._y=this._y*h+o*e,this._z=this._z*h+l*e,this._w=this._w*h+c*e,this._onChangeCallback()}else this._x=this._x*h+r*e,this._y=this._y*h+o*e,this._z=this._z*h+l*e,this._w=this._w*h+c*e,this.normalize();return this}slerpQuaternions(t,e,r){return this.copy(t).slerp(e,r)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),r=Math.random(),o=Math.sqrt(1-r),l=Math.sqrt(r);return this.set(o*Math.sin(t),o*Math.cos(t),l*Math.sin(e),l*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},w=class i{static{i.prototype.isVector3=!0}constructor(t=0,e=0,r=0){this.x=t,this.y=e,this.z=r}set(t,e,r){return r===void 0&&(r=this.z),this.x=t,this.y=e,this.z=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ys.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ys.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,r=this.y,o=this.z,l=t.elements;return this.x=l[0]*e+l[3]*r+l[6]*o,this.y=l[1]*e+l[4]*r+l[7]*o,this.z=l[2]*e+l[5]*r+l[8]*o,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,r=this.y,o=this.z,l=t.elements,c=1/(l[3]*e+l[7]*r+l[11]*o+l[15]);return this.x=(l[0]*e+l[4]*r+l[8]*o+l[12])*c,this.y=(l[1]*e+l[5]*r+l[9]*o+l[13])*c,this.z=(l[2]*e+l[6]*r+l[10]*o+l[14])*c,this}applyQuaternion(t){let e=this.x,r=this.y,o=this.z,l=t.x,c=t.y,f=t.z,h=t.w,p=2*(c*o-f*r),m=2*(f*e-l*o),y=2*(l*r-c*e);return this.x=e+h*p+c*y-f*m,this.y=r+h*m+f*p-l*y,this.z=o+h*y+l*m-c*p,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,r=this.y,o=this.z,l=t.elements;return this.x=l[0]*e+l[4]*r+l[8]*o,this.y=l[1]*e+l[5]*r+l[9]*o,this.z=l[2]*e+l[6]*r+l[10]*o,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=$(this.x,t.x,e.x),this.y=$(this.y,t.y,e.y),this.z=$(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=$(this.x,t,e),this.y=$(this.y,t,e),this.z=$(this.z,t,e),this}clampLength(t,e){let r=this.length();return this.divideScalar(r||1).multiplyScalar($(r,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,r){return this.x=t.x+(e.x-t.x)*r,this.y=t.y+(e.y-t.y)*r,this.z=t.z+(e.z-t.z)*r,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let r=t.x,o=t.y,l=t.z,c=e.x,f=e.y,h=e.z;return this.x=o*h-l*f,this.y=l*c-r*h,this.z=r*f-o*c,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let r=t.dot(this)/e;return this.copy(t).multiplyScalar(r)}projectOnPlane(t){return lr.copy(this).projectOnVector(t),this.sub(lr)}reflect(t){return this.sub(lr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let r=this.dot(t)/e;return Math.acos($(r,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,r=this.y-t.y,o=this.z-t.z;return e*e+r*r+o*o}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,r){let o=Math.sin(e)*t;return this.x=o*Math.sin(r),this.y=Math.cos(e)*t,this.z=o*Math.cos(r),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,r){return this.x=t*Math.sin(e),this.y=r,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),r=this.setFromMatrixColumn(t,1).length(),o=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=r,this.z=o,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,r=Math.sqrt(1-e*e);return this.x=r*Math.cos(t),this.y=e,this.z=r*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},lr=new w,Ys=new te,W=class i{static{i.prototype.isMatrix3=!0}constructor(t,e,r,o,l,c,f,h,p){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,r,o,l,c,f,h,p)}set(t,e,r,o,l,c,f,h,p){let m=this.elements;return m[0]=t,m[1]=o,m[2]=f,m[3]=e,m[4]=l,m[5]=h,m[6]=r,m[7]=c,m[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,r=t.elements;return e[0]=r[0],e[1]=r[1],e[2]=r[2],e[3]=r[3],e[4]=r[4],e[5]=r[5],e[6]=r[6],e[7]=r[7],e[8]=r[8],this}extractBasis(t,e,r){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),r.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let r=t.elements,o=e.elements,l=this.elements,c=r[0],f=r[3],h=r[6],p=r[1],m=r[4],y=r[7],x=r[2],v=r[5],M=r[8],E=o[0],T=o[3],I=o[6],N=o[1],C=o[4],P=o[7],O=o[2],U=o[5],F=o[8];return l[0]=c*E+f*N+h*O,l[3]=c*T+f*C+h*U,l[6]=c*I+f*P+h*F,l[1]=p*E+m*N+y*O,l[4]=p*T+m*C+y*U,l[7]=p*I+m*P+y*F,l[2]=x*E+v*N+M*O,l[5]=x*T+v*C+M*U,l[8]=x*I+v*P+M*F,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],r=t[1],o=t[2],l=t[3],c=t[4],f=t[5],h=t[6],p=t[7],m=t[8];return e*c*m-e*f*p-r*l*m+r*f*h+o*l*p-o*c*h}invert(){let t=this.elements,e=t[0],r=t[1],o=t[2],l=t[3],c=t[4],f=t[5],h=t[6],p=t[7],m=t[8],y=m*c-f*p,x=f*h-m*l,v=p*l-c*h,M=e*y+r*x+o*v;if(M===0)return this.set(0,0,0,0,0,0,0,0,0);let E=1/M;return t[0]=y*E,t[1]=(o*p-m*r)*E,t[2]=(f*r-o*c)*E,t[3]=x*E,t[4]=(m*e-o*h)*E,t[5]=(o*l-f*e)*E,t[6]=v*E,t[7]=(r*h-p*e)*E,t[8]=(c*e-r*l)*E,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,r,o,l,c,f){let h=Math.cos(l),p=Math.sin(l);return this.set(r*h,r*p,-r*(h*c+p*f)+c+t,-o*p,o*h,-o*(-p*c+h*f)+f+e,0,0,1),this}scale(t,e){return Ze("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(cr.makeScale(t,e)),this}rotate(t){return Ze("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(cr.makeRotation(-t)),this}translate(t,e){return Ze("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(cr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),r=Math.sin(t);return this.set(e,-r,0,r,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,r=t.elements;for(let o=0;o<9;o++)if(e[o]!==r[o])return!1;return!0}fromArray(t,e=0){for(let r=0;r<9;r++)this.elements[r]=t[r+e];return this}toArray(t=[],e=0){let r=this.elements;return t[e]=r[0],t[e+1]=r[1],t[e+2]=r[2],t[e+3]=r[3],t[e+4]=r[4],t[e+5]=r[5],t[e+6]=r[6],t[e+7]=r[7],t[e+8]=r[8],t}clone(){return new this.constructor().fromArray(this.elements)}},cr=new W,qs=new W().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Zs=new W().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Fc(){let i={enabled:!0,workingColorSpace:Xr,spaces:{},convert:function(o,l,c){return this.enabled===!1||l===c||!l||!c||(this.spaces[l].transfer===gi&&(o.r=Qt(o.r),o.g=Qt(o.g),o.b=Qt(o.b)),this.spaces[l].primaries!==this.spaces[c].primaries&&(o.applyMatrix3(this.spaces[l].toXYZ),o.applyMatrix3(this.spaces[c].fromXYZ)),this.spaces[c].transfer===gi&&(o.r=Je(o.r),o.g=Je(o.g),o.b=Je(o.b))),o},workingToColorSpace:function(o,l){return this.convert(o,this.workingColorSpace,l)},colorSpaceToWorking:function(o,l){return this.convert(o,l,this.workingColorSpace)},getPrimaries:function(o){return this.spaces[o].primaries},getTransfer:function(o){return o===cs?Wr:this.spaces[o].transfer},getToneMappingMode:function(o){return this.spaces[o].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(o,l=this.workingColorSpace){return o.fromArray(this.spaces[l].luminanceCoefficients)},define:function(o){Object.assign(this.spaces,o)},_getMatrix:function(o,l,c){return o.copy(this.spaces[l].toXYZ).multiply(this.spaces[c].fromXYZ)},_getDrawingBufferColorSpace:function(o){return this.spaces[o].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(o=this.workingColorSpace){return this.spaces[o].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(o,l){return Ze("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(o,l)},toWorkingColorSpace:function(o,l){return Ze("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(o,l)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],r=[.3127,.329];return i.define({[Xr]:{primaries:t,whitePoint:r,transfer:Wr,toXYZ:qs,fromXYZ:Zs,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Nt},outputColorSpaceConfig:{drawingBufferColorSpace:Nt}},[Nt]:{primaries:t,whitePoint:r,transfer:gi,toXYZ:qs,fromXYZ:Zs,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Nt}}}),i}var Lt=Fc();function Qt(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Je(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Be,Mi=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let r;if(t instanceof HTMLCanvasElement)r=t;else{Be===void 0&&(Be=qr("canvas")),Be.width=t.width,Be.height=t.height;let o=Be.getContext("2d");t instanceof ImageData?o.putImageData(t,0,0):o.drawImage(t,0,0,t.width,t.height),r=Be}return r.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=qr("canvas");e.width=t.width,e.height=t.height;let r=e.getContext("2d");r.drawImage(t,0,0,t.width,t.height);let o=r.getImageData(0,0,t.width,t.height),l=o.data;for(let c=0;c<l.length;c++)l[c]=Qt(l[c]/255)*255;return r.putImageData(o,0,0),e}else if(t.data){let e=t.data.slice(0);for(let r=0;r<e.length;r++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[r]=Math.floor(Qt(e[r]/255)*255):e[r]=Qt(e[r]);return{data:e,width:t.width,height:t.height}}else return ht("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Bc=0,Si=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Bc++}),this.uuid=sn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let r={uuid:this.uuid,url:""},o=this.data;if(o!==null){let l;if(Array.isArray(o)){l=[];for(let c=0,f=o.length;c<f;c++)o[c].isDataTexture?l.push(ur(o[c].image)):l.push(ur(o[c]))}else l=ur(o);r.url=l}return e||(t.images[this.uuid]=r),r}};function ur(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Mi.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ht("Texture: Unable to serialize Texture."),{})}var Uc=0,hr=new w,Ke=class i extends ue{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,r=_n,o=_n,l=Ao,c=Co,f=Ro,h=Po,p=i.DEFAULT_ANISOTROPY,m=cs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Uc++}),this.uuid=sn(),this.name="",this.source=new Si(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=r,this.wrapT=o,this.magFilter=l,this.minFilter=c,this.anisotropy=p,this.format=f,this.internalFormat=null,this.type=h,this.offset=new z(0,0),this.repeat=new z(1,1),this.center=new z(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new W,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(hr).x}get height(){return this.source.getSize(hr).y}get depth(){return this.source.getSize(hr).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let r=t[e];if(r===void 0){ht(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let o=this[e];if(o===void 0){ht(`Texture.setValues(): property '${e}' does not exist.`);continue}o&&r&&o.isVector2&&r.isVector2||o&&r&&o.isVector3&&r.isVector3||o&&r&&o.isMatrix3&&r.isMatrix3?o.copy(r):this[e]=r}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let r={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(r.userData=this.userData),e||(t.textures[this.uuid]=r),r}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==as)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ur:t.x=t.x-Math.floor(t.x);break;case _n:t.x=t.x<0?0:1;break;case kr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ur:t.y=t.y-Math.floor(t.y);break;case _n:t.y=t.y<0?0:1;break;case kr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ke.DEFAULT_IMAGE=null;Ke.DEFAULT_MAPPING=as;Ke.DEFAULT_ANISOTROPY=1;var $e=class i{static{i.prototype.isVector4=!0}constructor(t=0,e=0,r=0,o=1){this.x=t,this.y=e,this.z=r,this.w=o}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,r,o){return this.x=t,this.y=e,this.z=r,this.w=o,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,r=this.y,o=this.z,l=this.w,c=t.elements;return this.x=c[0]*e+c[4]*r+c[8]*o+c[12]*l,this.y=c[1]*e+c[5]*r+c[9]*o+c[13]*l,this.z=c[2]*e+c[6]*r+c[10]*o+c[14]*l,this.w=c[3]*e+c[7]*r+c[11]*o+c[15]*l,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,r,o,l,h=t.elements,p=h[0],m=h[4],y=h[8],x=h[1],v=h[5],M=h[9],E=h[2],T=h[6],I=h[10];if(Math.abs(m-x)<.01&&Math.abs(y-E)<.01&&Math.abs(M-T)<.01){if(Math.abs(m+x)<.1&&Math.abs(y+E)<.1&&Math.abs(M+T)<.1&&Math.abs(p+v+I-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let C=(p+1)/2,P=(v+1)/2,O=(I+1)/2,U=(m+x)/4,F=(y+E)/4,D=(M+T)/4;return C>P&&C>O?C<.01?(r=0,o=.707106781,l=.707106781):(r=Math.sqrt(C),o=U/r,l=F/r):P>O?P<.01?(r=.707106781,o=0,l=.707106781):(o=Math.sqrt(P),r=U/o,l=D/o):O<.01?(r=.707106781,o=.707106781,l=0):(l=Math.sqrt(O),r=F/l,o=D/l),this.set(r,o,l,e),this}let N=Math.sqrt((T-M)*(T-M)+(y-E)*(y-E)+(x-m)*(x-m));return Math.abs(N)<.001&&(N=1),this.x=(T-M)/N,this.y=(y-E)/N,this.z=(x-m)/N,this.w=Math.acos((p+v+I-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=$(this.x,t.x,e.x),this.y=$(this.y,t.y,e.y),this.z=$(this.z,t.z,e.z),this.w=$(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=$(this.x,t,e),this.y=$(this.y,t,e),this.z=$(this.z,t,e),this.w=$(this.w,t,e),this}clampLength(t,e){let r=this.length();return this.divideScalar(r||1).multiplyScalar($(r,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,r){return this.x=t.x+(e.x-t.x)*r,this.y=t.y+(e.y-t.y)*r,this.z=t.z+(e.z-t.z)*r,this.w=t.w+(e.w-t.w)*r,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var lt=class i{static{i.prototype.isMatrix4=!0}constructor(t,e,r,o,l,c,f,h,p,m,y,x,v,M,E,T){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,r,o,l,c,f,h,p,m,y,x,v,M,E,T)}set(t,e,r,o,l,c,f,h,p,m,y,x,v,M,E,T){let I=this.elements;return I[0]=t,I[4]=e,I[8]=r,I[12]=o,I[1]=l,I[5]=c,I[9]=f,I[13]=h,I[2]=p,I[6]=m,I[10]=y,I[14]=x,I[3]=v,I[7]=M,I[11]=E,I[15]=T,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,r=t.elements;return e[0]=r[0],e[1]=r[1],e[2]=r[2],e[3]=r[3],e[4]=r[4],e[5]=r[5],e[6]=r[6],e[7]=r[7],e[8]=r[8],e[9]=r[9],e[10]=r[10],e[11]=r[11],e[12]=r[12],e[13]=r[13],e[14]=r[14],e[15]=r[15],this}copyPosition(t){let e=this.elements,r=t.elements;return e[12]=r[12],e[13]=r[13],e[14]=r[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,r){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),r.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),r.setFromMatrixColumn(this,2),this)}makeBasis(t,e,r){return this.set(t.x,e.x,r.x,0,t.y,e.y,r.y,0,t.z,e.z,r.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,r=t.elements,o=1/Ue.setFromMatrixColumn(t,0).length(),l=1/Ue.setFromMatrixColumn(t,1).length(),c=1/Ue.setFromMatrixColumn(t,2).length();return e[0]=r[0]*o,e[1]=r[1]*o,e[2]=r[2]*o,e[3]=0,e[4]=r[4]*l,e[5]=r[5]*l,e[6]=r[6]*l,e[7]=0,e[8]=r[8]*c,e[9]=r[9]*c,e[10]=r[10]*c,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,r=t.x,o=t.y,l=t.z,c=Math.cos(r),f=Math.sin(r),h=Math.cos(o),p=Math.sin(o),m=Math.cos(l),y=Math.sin(l);if(t.order==="XYZ"){let x=c*m,v=c*y,M=f*m,E=f*y;e[0]=h*m,e[4]=-h*y,e[8]=p,e[1]=v+M*p,e[5]=x-E*p,e[9]=-f*h,e[2]=E-x*p,e[6]=M+v*p,e[10]=c*h}else if(t.order==="YXZ"){let x=h*m,v=h*y,M=p*m,E=p*y;e[0]=x+E*f,e[4]=M*f-v,e[8]=c*p,e[1]=c*y,e[5]=c*m,e[9]=-f,e[2]=v*f-M,e[6]=E+x*f,e[10]=c*h}else if(t.order==="ZXY"){let x=h*m,v=h*y,M=p*m,E=p*y;e[0]=x-E*f,e[4]=-c*y,e[8]=M+v*f,e[1]=v+M*f,e[5]=c*m,e[9]=E-x*f,e[2]=-c*p,e[6]=f,e[10]=c*h}else if(t.order==="ZYX"){let x=c*m,v=c*y,M=f*m,E=f*y;e[0]=h*m,e[4]=M*p-v,e[8]=x*p+E,e[1]=h*y,e[5]=E*p+x,e[9]=v*p-M,e[2]=-p,e[6]=f*h,e[10]=c*h}else if(t.order==="YZX"){let x=c*h,v=c*p,M=f*h,E=f*p;e[0]=h*m,e[4]=E-x*y,e[8]=M*y+v,e[1]=y,e[5]=c*m,e[9]=-f*m,e[2]=-p*m,e[6]=v*y+M,e[10]=x-E*y}else if(t.order==="XZY"){let x=c*h,v=c*p,M=f*h,E=f*p;e[0]=h*m,e[4]=-y,e[8]=p*m,e[1]=x*y+E,e[5]=c*m,e[9]=v*y-M,e[2]=M*y-v,e[6]=f*m,e[10]=E*y+x}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(kc,t,zc)}lookAt(t,e,r){let o=this.elements;return Ct.subVectors(t,e),Ct.lengthSq()===0&&(Ct.z=1),Ct.normalize(),se.crossVectors(r,Ct),se.lengthSq()===0&&(Math.abs(r.z)===1?Ct.x+=1e-4:Ct.z+=1e-4,Ct.normalize(),se.crossVectors(r,Ct)),se.normalize(),$n.crossVectors(Ct,se),o[0]=se.x,o[4]=$n.x,o[8]=Ct.x,o[1]=se.y,o[5]=$n.y,o[9]=Ct.y,o[2]=se.z,o[6]=$n.z,o[10]=Ct.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let r=t.elements,o=e.elements,l=this.elements,c=r[0],f=r[4],h=r[8],p=r[12],m=r[1],y=r[5],x=r[9],v=r[13],M=r[2],E=r[6],T=r[10],I=r[14],N=r[3],C=r[7],P=r[11],O=r[15],U=o[0],F=o[4],D=o[8],V=o[12],J=o[1],Y=o[5],tt=o[9],G=o[13],Q=o[2],X=o[6],pt=o[10],xt=o[14],At=o[3],Ht=o[7],Gt=o[11],re=o[15];return l[0]=c*U+f*J+h*Q+p*At,l[4]=c*F+f*Y+h*X+p*Ht,l[8]=c*D+f*tt+h*pt+p*Gt,l[12]=c*V+f*G+h*xt+p*re,l[1]=m*U+y*J+x*Q+v*At,l[5]=m*F+y*Y+x*X+v*Ht,l[9]=m*D+y*tt+x*pt+v*Gt,l[13]=m*V+y*G+x*xt+v*re,l[2]=M*U+E*J+T*Q+I*At,l[6]=M*F+E*Y+T*X+I*Ht,l[10]=M*D+E*tt+T*pt+I*Gt,l[14]=M*V+E*G+T*xt+I*re,l[3]=N*U+C*J+P*Q+O*At,l[7]=N*F+C*Y+P*X+O*Ht,l[11]=N*D+C*tt+P*pt+O*Gt,l[15]=N*V+C*G+P*xt+O*re,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],r=t[4],o=t[8],l=t[12],c=t[1],f=t[5],h=t[9],p=t[13],m=t[2],y=t[6],x=t[10],v=t[14],M=t[3],E=t[7],T=t[11],I=t[15],N=h*v-p*x,C=f*v-p*y,P=f*x-h*y,O=c*v-p*m,U=c*x-h*m,F=c*y-f*m;return e*(E*N-T*C+I*P)-r*(M*N-T*O+I*U)+o*(M*C-E*O+I*F)-l*(M*P-E*U+T*F)}determinantAffine(){let t=this.elements,e=t[0],r=t[4],o=t[8],l=t[1],c=t[5],f=t[9],h=t[2],p=t[6],m=t[10];return e*(c*m-f*p)-r*(l*m-f*h)+o*(l*p-c*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,r){let o=this.elements;return t.isVector3?(o[12]=t.x,o[13]=t.y,o[14]=t.z):(o[12]=t,o[13]=e,o[14]=r),this}invert(){let t=this.elements,e=t[0],r=t[1],o=t[2],l=t[3],c=t[4],f=t[5],h=t[6],p=t[7],m=t[8],y=t[9],x=t[10],v=t[11],M=t[12],E=t[13],T=t[14],I=t[15],N=e*f-r*c,C=e*h-o*c,P=e*p-l*c,O=r*h-o*f,U=r*p-l*f,F=o*p-l*h,D=m*E-y*M,V=m*T-x*M,J=m*I-v*M,Y=y*T-x*E,tt=y*I-v*E,G=x*I-v*T,Q=N*G-C*tt+P*Y+O*J-U*V+F*D;if(Q===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let X=1/Q;return t[0]=(f*G-h*tt+p*Y)*X,t[1]=(o*tt-r*G-l*Y)*X,t[2]=(E*F-T*U+I*O)*X,t[3]=(x*U-y*F-v*O)*X,t[4]=(h*J-c*G-p*V)*X,t[5]=(e*G-o*J+l*V)*X,t[6]=(T*P-M*F-I*C)*X,t[7]=(m*F-x*P+v*C)*X,t[8]=(c*tt-f*J+p*D)*X,t[9]=(r*J-e*tt-l*D)*X,t[10]=(M*U-E*P+I*N)*X,t[11]=(y*P-m*U-v*N)*X,t[12]=(f*V-c*Y-h*D)*X,t[13]=(e*Y-r*V+o*D)*X,t[14]=(E*C-M*O-T*N)*X,t[15]=(m*O-y*C+x*N)*X,this}scale(t){let e=this.elements,r=t.x,o=t.y,l=t.z;return e[0]*=r,e[4]*=o,e[8]*=l,e[1]*=r,e[5]*=o,e[9]*=l,e[2]*=r,e[6]*=o,e[10]*=l,e[3]*=r,e[7]*=o,e[11]*=l,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],r=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],o=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,r,o))}makeTranslation(t,e,r){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,r,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),r=Math.sin(t);return this.set(1,0,0,0,0,e,-r,0,0,r,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),r=Math.sin(t);return this.set(e,0,r,0,0,1,0,0,-r,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),r=Math.sin(t);return this.set(e,-r,0,0,r,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let r=Math.cos(e),o=Math.sin(e),l=1-r,c=t.x,f=t.y,h=t.z,p=l*c,m=l*f;return this.set(p*c+r,p*f-o*h,p*h+o*f,0,p*f+o*h,m*f+r,m*h-o*c,0,p*h-o*f,m*h+o*c,l*h*h+r,0,0,0,0,1),this}makeScale(t,e,r){return this.set(t,0,0,0,0,e,0,0,0,0,r,0,0,0,0,1),this}makeShear(t,e,r,o,l,c){return this.set(1,r,l,0,t,1,c,0,e,o,1,0,0,0,0,1),this}compose(t,e,r){let o=this.elements,l=e._x,c=e._y,f=e._z,h=e._w,p=l+l,m=c+c,y=f+f,x=l*p,v=l*m,M=l*y,E=c*m,T=c*y,I=f*y,N=h*p,C=h*m,P=h*y,O=r.x,U=r.y,F=r.z;return o[0]=(1-(E+I))*O,o[1]=(v+P)*O,o[2]=(M-C)*O,o[3]=0,o[4]=(v-P)*U,o[5]=(1-(x+I))*U,o[6]=(T+N)*U,o[7]=0,o[8]=(M+C)*F,o[9]=(T-N)*F,o[10]=(1-(x+E))*F,o[11]=0,o[12]=t.x,o[13]=t.y,o[14]=t.z,o[15]=1,this}decompose(t,e,r){let o=this.elements;t.x=o[12],t.y=o[13],t.z=o[14];let l=this.determinantAffine();if(l===0)return r.set(1,1,1),e.identity(),this;let c=Ue.set(o[0],o[1],o[2]).length(),f=Ue.set(o[4],o[5],o[6]).length(),h=Ue.set(o[8],o[9],o[10]).length();l<0&&(c=-c),Ut.copy(this);let p=1/c,m=1/f,y=1/h;return Ut.elements[0]*=p,Ut.elements[1]*=p,Ut.elements[2]*=p,Ut.elements[4]*=m,Ut.elements[5]*=m,Ut.elements[6]*=m,Ut.elements[8]*=y,Ut.elements[9]*=y,Ut.elements[10]*=y,e.setFromRotationMatrix(Ut),r.x=c,r.y=f,r.z=h,this}makePerspective(t,e,r,o,l,c,f=vn,h=!1){let p=this.elements,m=2*l/(e-t),y=2*l/(r-o),x=(e+t)/(e-t),v=(r+o)/(r-o),M,E;if(h)M=l/(c-l),E=c*l/(c-l);else if(f===vn)M=-(c+l)/(c-l),E=-2*c*l/(c-l);else if(f===Yr)M=-c/(c-l),E=-c*l/(c-l);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+f);return p[0]=m,p[4]=0,p[8]=x,p[12]=0,p[1]=0,p[5]=y,p[9]=v,p[13]=0,p[2]=0,p[6]=0,p[10]=M,p[14]=E,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(t,e,r,o,l,c,f=vn,h=!1){let p=this.elements,m=2/(e-t),y=2/(r-o),x=-(e+t)/(e-t),v=-(r+o)/(r-o),M,E;if(h)M=1/(c-l),E=c/(c-l);else if(f===vn)M=-2/(c-l),E=-(c+l)/(c-l);else if(f===Yr)M=-1/(c-l),E=-l/(c-l);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+f);return p[0]=m,p[4]=0,p[8]=0,p[12]=x,p[1]=0,p[5]=y,p[9]=0,p[13]=v,p[2]=0,p[6]=0,p[10]=M,p[14]=E,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(t){let e=this.elements,r=t.elements;for(let o=0;o<16;o++)if(e[o]!==r[o])return!1;return!0}fromArray(t,e=0){for(let r=0;r<16;r++)this.elements[r]=t[r+e];return this}toArray(t=[],e=0){let r=this.elements;return t[e]=r[0],t[e+1]=r[1],t[e+2]=r[2],t[e+3]=r[3],t[e+4]=r[4],t[e+5]=r[5],t[e+6]=r[6],t[e+7]=r[7],t[e+8]=r[8],t[e+9]=r[9],t[e+10]=r[10],t[e+11]=r[11],t[e+12]=r[12],t[e+13]=r[13],t[e+14]=r[14],t[e+15]=r[15],t}},Ue=new w,Ut=new lt,kc=new w(0,0,0),zc=new w(1,1,1),se=new w,$n=new w,Ct=new w,Js=new lt,Ks=new te,je=class i{constructor(t=0,e=0,r=0,o=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=r,this._order=o}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,r,o=this._order){return this._x=t,this._y=e,this._z=r,this._order=o,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,r=!0){let o=t.elements,l=o[0],c=o[4],f=o[8],h=o[1],p=o[5],m=o[9],y=o[2],x=o[6],v=o[10];switch(e){case"XYZ":this._y=Math.asin($(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(-m,v),this._z=Math.atan2(-c,l)):(this._x=Math.atan2(x,p),this._z=0);break;case"YXZ":this._x=Math.asin(-$(m,-1,1)),Math.abs(m)<.9999999?(this._y=Math.atan2(f,v),this._z=Math.atan2(h,p)):(this._y=Math.atan2(-y,l),this._z=0);break;case"ZXY":this._x=Math.asin($(x,-1,1)),Math.abs(x)<.9999999?(this._y=Math.atan2(-y,v),this._z=Math.atan2(-c,p)):(this._y=0,this._z=Math.atan2(h,l));break;case"ZYX":this._y=Math.asin(-$(y,-1,1)),Math.abs(y)<.9999999?(this._x=Math.atan2(x,v),this._z=Math.atan2(h,l)):(this._x=0,this._z=Math.atan2(-c,p));break;case"YZX":this._z=Math.asin($(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-m,p),this._y=Math.atan2(-y,l)):(this._x=0,this._y=Math.atan2(f,v));break;case"XZY":this._z=Math.asin(-$(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(x,p),this._y=Math.atan2(f,l)):(this._x=Math.atan2(-m,v),this._y=0);break;default:ht("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,r===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,r){return Js.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Js,e,r)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ks.setFromEuler(this),this.setFromQuaternion(Ks,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};je.DEFAULT_ORDER="XYZ";var bi=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Vc=0,$s=new w,ke=new te,Zt=new lt,jn=new w,mn=new w,Hc=new w,Gc=new te,js=new w(1,0,0),Qs=new w(0,1,0),to=new w(0,0,1),eo={type:"added"},Xc={type:"removed"},ze={type:"childadded",child:null},fr={type:"childremoved",child:null},he=class i extends ue{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Vc++}),this.uuid=sn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new w,e=new je,r=new te,o=new w(1,1,1);function l(){r.setFromEuler(e,!1)}function c(){e.setFromQuaternion(r,void 0,!1)}e._onChange(l),r._onChange(c),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:o},modelViewMatrix:{value:new lt},normalMatrix:{value:new W}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ke.setFromAxisAngle(t,e),this.quaternion.multiply(ke),this}rotateOnWorldAxis(t,e){return ke.setFromAxisAngle(t,e),this.quaternion.premultiply(ke),this}rotateX(t){return this.rotateOnAxis(js,t)}rotateY(t){return this.rotateOnAxis(Qs,t)}rotateZ(t){return this.rotateOnAxis(to,t)}translateOnAxis(t,e){return $s.copy(t).applyQuaternion(this.quaternion),this.position.add($s.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(js,t)}translateY(t){return this.translateOnAxis(Qs,t)}translateZ(t){return this.translateOnAxis(to,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Zt.copy(this.matrixWorld).invert())}lookAt(t,e,r){t.isVector3?jn.copy(t):jn.set(t,e,r);let o=this.parent;this.updateWorldMatrix(!0,!1),mn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Zt.lookAt(mn,jn,this.up):Zt.lookAt(jn,mn,this.up),this.quaternion.setFromRotationMatrix(Zt),o&&(Zt.extractRotation(o.matrixWorld),ke.setFromRotationMatrix(Zt),this.quaternion.premultiply(ke.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ot("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(eo),ze.child=t,this.dispatchEvent(ze),ze.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.remove(arguments[r]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Xc),fr.child=t,this.dispatchEvent(fr),fr.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Zt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Zt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Zt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(eo),ze.child=t,this.dispatchEvent(ze),ze.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let r=0,o=this.children.length;r<o;r++){let c=this.children[r].getObjectByProperty(t,e);if(c!==void 0)return c}}getObjectsByProperty(t,e,r=[]){this[t]===e&&r.push(this);let o=this.children;for(let l=0,c=o.length;l<c;l++)o[l].getObjectsByProperty(t,e,r);return r}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mn,t,Hc),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mn,Gc,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let e=this.children;for(let r=0,o=e.length;r<o;r++)e[r].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let r=0,o=e.length;r<o;r++)e[r].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,r=t.y,o=t.z,l=this.matrix.elements;l[12]+=e-l[0]*e-l[4]*r-l[8]*o,l[13]+=r-l[1]*e-l[5]*r-l[9]*o,l[14]+=o-l[2]*e-l[6]*r-l[10]*o}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let r=0,o=e.length;r<o;r++)e[r].updateMatrixWorld(t)}updateWorldMatrix(t,e,r=!1){let o=this.parent;if(t===!0&&o!==null&&o.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||r)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,r=!0),e===!0){let l=this.children;for(let c=0,f=l.length;c<f;c++)l[c].updateWorldMatrix(!1,!0,r)}}toJSON(t){let e=t===void 0||typeof t=="string",r={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},r.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let o={};o.uuid=this.uuid,o.type=this.type,o.name=this.name,o.castShadow=this.castShadow,o.receiveShadow=this.receiveShadow,o.visible=this.visible,o.frustumCulled=this.frustumCulled,o.renderOrder=this.renderOrder,o.static=this.static,o.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(o.userData=this.userData),o.layers=this.layers.mask,o.matrix=this.matrix.toArray(),o.up=this.up.toArray(),this.pivot!==null&&(o.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(o.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(o.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(o.type="InstancedMesh",o.count=this.count,o.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(o.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(o.type="BatchedMesh",o.perObjectFrustumCulled=this.perObjectFrustumCulled,o.sortObjects=this.sortObjects,o.drawRanges=this._drawRanges,o.reservedRanges=this._reservedRanges,o.geometryInfo=this._geometryInfo.map(f=>({...f,boundingBox:f.boundingBox?f.boundingBox.toJSON():void 0,boundingSphere:f.boundingSphere?f.boundingSphere.toJSON():void 0})),o.instanceInfo=this._instanceInfo.map(f=>({...f})),o.availableInstanceIds=this._availableInstanceIds.slice(),o.availableGeometryIds=this._availableGeometryIds.slice(),o.nextIndexStart=this._nextIndexStart,o.nextVertexStart=this._nextVertexStart,o.geometryCount=this._geometryCount,o.maxInstanceCount=this._maxInstanceCount,o.maxVertexCount=this._maxVertexCount,o.maxIndexCount=this._maxIndexCount,o.geometryInitialized=this._geometryInitialized,o.matricesTexture=this._matricesTexture.toJSON(t),o.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(o.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(o.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(o.boundingBox=this.boundingBox.toJSON()));function l(f,h){return f[h.uuid]===void 0&&(f[h.uuid]=h.toJSON(t)),h.uuid}if(this.isScene)this.background&&(this.background.isColor?o.background=this.background.toJSON():this.background.isTexture&&(o.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(o.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){o.geometry=l(t.geometries,this.geometry);let f=this.geometry.parameters;if(f!==void 0&&f.shapes!==void 0){let h=f.shapes;if(Array.isArray(h))for(let p=0,m=h.length;p<m;p++){let y=h[p];l(t.shapes,y)}else l(t.shapes,h)}}if(this.isSkinnedMesh&&(o.bindMode=this.bindMode,o.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(l(t.skeletons,this.skeleton),o.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let f=[];for(let h=0,p=this.material.length;h<p;h++)f.push(l(t.materials,this.material[h]));o.material=f}else o.material=l(t.materials,this.material);if(this.children.length>0){o.children=[];for(let f=0;f<this.children.length;f++)o.children.push(this.children[f].toJSON(t).object)}if(this.animations.length>0){o.animations=[];for(let f=0;f<this.animations.length;f++){let h=this.animations[f];o.animations.push(l(t.animations,h))}}if(e){let f=c(t.geometries),h=c(t.materials),p=c(t.textures),m=c(t.images),y=c(t.shapes),x=c(t.skeletons),v=c(t.animations),M=c(t.nodes);f.length>0&&(r.geometries=f),h.length>0&&(r.materials=h),p.length>0&&(r.textures=p),m.length>0&&(r.images=m),y.length>0&&(r.shapes=y),x.length>0&&(r.skeletons=x),v.length>0&&(r.animations=v),M.length>0&&(r.nodes=M)}return r.object=o,r;function c(f){let h=[];for(let p in f){let m=f[p];delete m.metadata,h.push(m)}return h}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let r=0;r<t.children.length;r++){let o=t.children[r];this.add(o.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};he.DEFAULT_UP=new w(0,1,0);he.DEFAULT_MATRIX_AUTO_UPDATE=!0;he.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Oo={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},oe={h:0,s:0,l:0},Qn={h:0,s:0,l:0};function dr(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var ut=class{constructor(t,e,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,r)}set(t,e,r){if(e===void 0&&r===void 0){let o=t;o&&o.isColor?this.copy(o):typeof o=="number"?this.setHex(o):typeof o=="string"&&this.setStyle(o)}else this.setRGB(t,e,r);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Nt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Lt.colorSpaceToWorking(this,e),this}setRGB(t,e,r,o=Lt.workingColorSpace){return this.r=t,this.g=e,this.b=r,Lt.colorSpaceToWorking(this,o),this}setHSL(t,e,r,o=Lt.workingColorSpace){if(t=Oc(t,1),e=$(e,0,1),r=$(r,0,1),e===0)this.r=this.g=this.b=r;else{let l=r<=.5?r*(1+e):r+e-r*e,c=2*r-l;this.r=dr(c,l,t+1/3),this.g=dr(c,l,t),this.b=dr(c,l,t-1/3)}return Lt.colorSpaceToWorking(this,o),this}setStyle(t,e=Nt){function r(l){l!==void 0&&parseFloat(l)<1&&ht("Color: Alpha component of "+t+" will be ignored.")}let o;if(o=/^(\w+)\(([^\)]*)\)/.exec(t)){let l,c=o[1],f=o[2];switch(c){case"rgb":case"rgba":if(l=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(f))return r(l[4]),this.setRGB(Math.min(255,parseInt(l[1],10))/255,Math.min(255,parseInt(l[2],10))/255,Math.min(255,parseInt(l[3],10))/255,e);if(l=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(f))return r(l[4]),this.setRGB(Math.min(100,parseInt(l[1],10))/100,Math.min(100,parseInt(l[2],10))/100,Math.min(100,parseInt(l[3],10))/100,e);break;case"hsl":case"hsla":if(l=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(f))return r(l[4]),this.setHSL(parseFloat(l[1])/360,parseFloat(l[2])/100,parseFloat(l[3])/100,e);break;default:ht("Color: Unknown color model "+t)}}else if(o=/^\#([A-Fa-f\d]+)$/.exec(t)){let l=o[1],c=l.length;if(c===3)return this.setRGB(parseInt(l.charAt(0),16)/15,parseInt(l.charAt(1),16)/15,parseInt(l.charAt(2),16)/15,e);if(c===6)return this.setHex(parseInt(l,16),e);ht("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Nt){let r=Oo[t.toLowerCase()];return r!==void 0?this.setHex(r,e):ht("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Qt(t.r),this.g=Qt(t.g),this.b=Qt(t.b),this}copyLinearToSRGB(t){return this.r=Je(t.r),this.g=Je(t.g),this.b=Je(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Nt){return Lt.workingToColorSpace(vt.copy(this),t),Math.round($(vt.r*255,0,255))*65536+Math.round($(vt.g*255,0,255))*256+Math.round($(vt.b*255,0,255))}getHexString(t=Nt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Lt.workingColorSpace){Lt.workingToColorSpace(vt.copy(this),e);let r=vt.r,o=vt.g,l=vt.b,c=Math.max(r,o,l),f=Math.min(r,o,l),h,p,m=(f+c)/2;if(f===c)h=0,p=0;else{let y=c-f;switch(p=m<=.5?y/(c+f):y/(2-c-f),c){case r:h=(o-l)/y+(o<l?6:0);break;case o:h=(l-r)/y+2;break;case l:h=(r-o)/y+4;break}h/=6}return t.h=h,t.s=p,t.l=m,t}getRGB(t,e=Lt.workingColorSpace){return Lt.workingToColorSpace(vt.copy(this),e),t.r=vt.r,t.g=vt.g,t.b=vt.b,t}getStyle(t=Nt){Lt.workingToColorSpace(vt.copy(this),t);let e=vt.r,r=vt.g,o=vt.b;return t!==Nt?`color(${t} ${e.toFixed(3)} ${r.toFixed(3)} ${o.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(r*255)},${Math.round(o*255)})`}offsetHSL(t,e,r){return this.getHSL(oe),this.setHSL(oe.h+t,oe.s+e,oe.l+r)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,r){return this.r=t.r+(e.r-t.r)*r,this.g=t.g+(e.g-t.g)*r,this.b=t.b+(e.b-t.b)*r,this}lerpHSL(t,e){this.getHSL(oe),t.getHSL(Qn);let r=ar(oe.h,Qn.h,e),o=ar(oe.s,Qn.s,e),l=ar(oe.l,Qn.l,e);return this.setHSL(r,o,l),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,r=this.g,o=this.b,l=t.elements;return this.r=l[0]*e+l[3]*r+l[6]*o,this.g=l[1]*e+l[4]*r+l[7]*o,this.b=l[2]*e+l[5]*r+l[8]*o,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},vt=new ut;ut.NAMES=Oo;var kt=new w,Jt=new w,pr=new w,Kt=new w,Ve=new w,He=new w,no=new w,mr=new w,gr=new w,yr=new w,xr=new $e,_r=new $e,vr=new $e,ce=class i{constructor(t=new w,e=new w,r=new w){this.a=t,this.b=e,this.c=r}static getNormal(t,e,r,o){o.subVectors(r,e),kt.subVectors(t,e),o.cross(kt);let l=o.lengthSq();return l>0?o.multiplyScalar(1/Math.sqrt(l)):o.set(0,0,0)}static getBarycoord(t,e,r,o,l){kt.subVectors(o,e),Jt.subVectors(r,e),pr.subVectors(t,e);let c=kt.dot(kt),f=kt.dot(Jt),h=kt.dot(pr),p=Jt.dot(Jt),m=Jt.dot(pr),y=c*p-f*f;if(y===0)return l.set(0,0,0),null;let x=1/y,v=(p*h-f*m)*x,M=(c*m-f*h)*x;return l.set(1-v-M,M,v)}static containsPoint(t,e,r,o){return this.getBarycoord(t,e,r,o,Kt)===null?!1:Kt.x>=0&&Kt.y>=0&&Kt.x+Kt.y<=1}static getInterpolation(t,e,r,o,l,c,f,h){return this.getBarycoord(t,e,r,o,Kt)===null?(h.x=0,h.y=0,"z"in h&&(h.z=0),"w"in h&&(h.w=0),null):(h.setScalar(0),h.addScaledVector(l,Kt.x),h.addScaledVector(c,Kt.y),h.addScaledVector(f,Kt.z),h)}static getInterpolatedAttribute(t,e,r,o,l,c){return xr.setScalar(0),_r.setScalar(0),vr.setScalar(0),xr.fromBufferAttribute(t,e),_r.fromBufferAttribute(t,r),vr.fromBufferAttribute(t,o),c.setScalar(0),c.addScaledVector(xr,l.x),c.addScaledVector(_r,l.y),c.addScaledVector(vr,l.z),c}static isFrontFacing(t,e,r,o){return kt.subVectors(r,e),Jt.subVectors(t,e),kt.cross(Jt).dot(o)<0}set(t,e,r){return this.a.copy(t),this.b.copy(e),this.c.copy(r),this}setFromPointsAndIndices(t,e,r,o){return this.a.copy(t[e]),this.b.copy(t[r]),this.c.copy(t[o]),this}setFromAttributeAndIndices(t,e,r,o){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,r),this.c.fromBufferAttribute(t,o),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return kt.subVectors(this.c,this.b),Jt.subVectors(this.a,this.b),kt.cross(Jt).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,r,o,l){return i.getInterpolation(t,this.a,this.b,this.c,e,r,o,l)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let r=this.a,o=this.b,l=this.c,c,f;Ve.subVectors(o,r),He.subVectors(l,r),mr.subVectors(t,r);let h=Ve.dot(mr),p=He.dot(mr);if(h<=0&&p<=0)return e.copy(r);gr.subVectors(t,o);let m=Ve.dot(gr),y=He.dot(gr);if(m>=0&&y<=m)return e.copy(o);let x=h*y-m*p;if(x<=0&&h>=0&&m<=0)return c=h/(h-m),e.copy(r).addScaledVector(Ve,c);yr.subVectors(t,l);let v=Ve.dot(yr),M=He.dot(yr);if(M>=0&&v<=M)return e.copy(l);let E=v*p-h*M;if(E<=0&&p>=0&&M<=0)return f=p/(p-M),e.copy(r).addScaledVector(He,f);let T=m*M-v*y;if(T<=0&&y-m>=0&&v-M>=0)return no.subVectors(l,o),f=(y-m)/(y-m+(v-M)),e.copy(o).addScaledVector(no,f);let I=1/(T+E+x);return c=E*I,f=x*I,e.copy(r).addScaledVector(Ve,c).addScaledVector(He,f)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Vt=class{constructor(t=new w(1/0,1/0,1/0),e=new w(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,r=t.length;e<r;e+=3)this.expandByPoint(zt.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,r=t.count;e<r;e++)this.expandByPoint(zt.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,r=t.length;e<r;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let r=zt.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(r),this.max.copy(t).add(r),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let r=t.geometry;if(r!==void 0){let l=r.getAttribute("position");if(e===!0&&l!==void 0&&t.isInstancedMesh!==!0)for(let c=0,f=l.count;c<f;c++)t.isMesh===!0?t.getVertexPosition(c,zt):zt.fromBufferAttribute(l,c),zt.applyMatrix4(t.matrixWorld),this.expandByPoint(zt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ti.copy(t.boundingBox)):(r.boundingBox===null&&r.computeBoundingBox(),ti.copy(r.boundingBox)),ti.applyMatrix4(t.matrixWorld),this.union(ti)}let o=t.children;for(let l=0,c=o.length;l<c;l++)this.expandByObject(o[l],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,zt),zt.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,r;return t.normal.x>0?(e=t.normal.x*this.min.x,r=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,r=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,r+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,r+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,r+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,r+=t.normal.z*this.min.z),e<=-t.constant&&r>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(gn),ei.subVectors(this.max,gn),Ge.subVectors(t.a,gn),Xe.subVectors(t.b,gn),We.subVectors(t.c,gn),ae.subVectors(Xe,Ge),le.subVectors(We,Xe),be.subVectors(Ge,We);let e=[0,-ae.z,ae.y,0,-le.z,le.y,0,-be.z,be.y,ae.z,0,-ae.x,le.z,0,-le.x,be.z,0,-be.x,-ae.y,ae.x,0,-le.y,le.x,0,-be.y,be.x,0];return!Mr(e,Ge,Xe,We,ei)||(e=[1,0,0,0,1,0,0,0,1],!Mr(e,Ge,Xe,We,ei))?!1:(ni.crossVectors(ae,le),e=[ni.x,ni.y,ni.z],Mr(e,Ge,Xe,We,ei))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,zt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(zt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:($t[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),$t[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),$t[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),$t[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),$t[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),$t[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),$t[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),$t[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints($t),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},$t=[new w,new w,new w,new w,new w,new w,new w,new w],zt=new w,ti=new Vt,Ge=new w,Xe=new w,We=new w,ae=new w,le=new w,be=new w,gn=new w,ei=new w,ni=new w,Ee=new w;function Mr(i,t,e,r,o){for(let l=0,c=i.length-3;l<=c;l+=3){Ee.fromArray(i,l);let f=o.x*Math.abs(Ee.x)+o.y*Math.abs(Ee.y)+o.z*Math.abs(Ee.z),h=t.dot(Ee),p=e.dot(Ee),m=r.dot(Ee);if(Math.max(-Math.max(h,p,m),Math.min(h,p,m))>f)return!1}return!0}var ft=new w,ii=new z,Wc=0,wt=class extends ue{constructor(t,e,r=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Wc++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=r,this.usage=No,this.updateRanges=[],this.gpuType=Io,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,r){t*=this.itemSize,r*=e.itemSize;for(let o=0,l=this.itemSize;o<l;o++)this.array[t+o]=e.array[r+o];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,r=this.count;e<r;e++)ii.fromBufferAttribute(this,e),ii.applyMatrix3(t),this.setXY(e,ii.x,ii.y);else if(this.itemSize===3)for(let e=0,r=this.count;e<r;e++)ft.fromBufferAttribute(this,e),ft.applyMatrix3(t),this.setXYZ(e,ft.x,ft.y,ft.z);return this}applyMatrix4(t){for(let e=0,r=this.count;e<r;e++)ft.fromBufferAttribute(this,e),ft.applyMatrix4(t),this.setXYZ(e,ft.x,ft.y,ft.z);return this}applyNormalMatrix(t){for(let e=0,r=this.count;e<r;e++)ft.fromBufferAttribute(this,e),ft.applyNormalMatrix(t),this.setXYZ(e,ft.x,ft.y,ft.z);return this}transformDirection(t){for(let e=0,r=this.count;e<r;e++)ft.fromBufferAttribute(this,e),ft.transformDirection(t),this.setXYZ(e,ft.x,ft.y,ft.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let r=this.array[t*this.itemSize+e];return this.normalized&&(r=pn(r,this.array)),r}setComponent(t,e,r){return this.normalized&&(r=Tt(r,this.array)),this.array[t*this.itemSize+e]=r,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=pn(e,this.array)),e}setX(t,e){return this.normalized&&(e=Tt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=pn(e,this.array)),e}setY(t,e){return this.normalized&&(e=Tt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=pn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Tt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=pn(e,this.array)),e}setW(t,e){return this.normalized&&(e=Tt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,r){return t*=this.itemSize,this.normalized&&(e=Tt(e,this.array),r=Tt(r,this.array)),this.array[t+0]=e,this.array[t+1]=r,this}setXYZ(t,e,r,o){return t*=this.itemSize,this.normalized&&(e=Tt(e,this.array),r=Tt(r,this.array),o=Tt(o,this.array)),this.array[t+0]=e,this.array[t+1]=r,this.array[t+2]=o,this}setXYZW(t,e,r,o,l){return t*=this.itemSize,this.normalized&&(e=Tt(e,this.array),r=Tt(r,this.array),o=Tt(o,this.array),l=Tt(l,this.array)),this.array[t+0]=e,this.array[t+1]=r,this.array[t+2]=o,this.array[t+3]=l,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var Ei=class extends wt{constructor(t,e,r){super(new Uint16Array(t),e,r)}};var Ti=class extends wt{constructor(t,e,r){super(new Uint32Array(t),e,r)}};var Yt=class extends wt{constructor(t,e,r){super(new Float32Array(t),e,r)}},Yc=new Vt,yn=new w,Sr=new w,Tn=class{constructor(t=new w,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let r=this.center;e!==void 0?r.copy(e):Yc.setFromPoints(t).getCenter(r);let o=0;for(let l=0,c=t.length;l<c;l++)o=Math.max(o,r.distanceToSquared(t[l]));return this.radius=Math.sqrt(o),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let r=this.center.distanceToSquared(t);return e.copy(t),r>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;yn.subVectors(t,this.center);let e=yn.lengthSq();if(e>this.radius*this.radius){let r=Math.sqrt(e),o=(r-this.radius)*.5;this.center.addScaledVector(yn,o/r),this.radius+=o}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Sr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(yn.copy(t.center).add(Sr)),this.expandByPoint(yn.copy(t.center).sub(Sr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},qc=0,Rt=new lt,br=new he,Ye=new w,Pt=new Vt,xn=new Vt,gt=new w,qt=class i extends ue{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:qc++}),this.uuid=sn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Rc(t)?Ti:Ei)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,r=0){this.groups.push({start:t,count:e,materialIndex:r})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let r=this.attributes.normal;if(r!==void 0){let l=new W().getNormalMatrix(t);r.applyNormalMatrix(l),r.needsUpdate=!0}let o=this.attributes.tangent;return o!==void 0&&(o.transformDirection(t),o.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Rt.makeRotationFromQuaternion(t),this.applyMatrix4(Rt),this}rotateX(t){return Rt.makeRotationX(t),this.applyMatrix4(Rt),this}rotateY(t){return Rt.makeRotationY(t),this.applyMatrix4(Rt),this}rotateZ(t){return Rt.makeRotationZ(t),this.applyMatrix4(Rt),this}translate(t,e,r){return Rt.makeTranslation(t,e,r),this.applyMatrix4(Rt),this}scale(t,e,r){return Rt.makeScale(t,e,r),this.applyMatrix4(Rt),this}lookAt(t){return br.lookAt(t),br.updateMatrix(),this.applyMatrix4(br.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ye).negate(),this.translate(Ye.x,Ye.y,Ye.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];r.push(c.x,c.y,c.z||0)}this.setAttribute("position",new Yt(r,3))}else{let r=Math.min(t.length,e.count);for(let o=0;o<r;o++){let l=t[o];e.setXYZ(o,l.x,l.y,l.z||0)}t.length>e.count&&ht("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Vt);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new w(-1/0,-1/0,-1/0),new w(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let l=e[r];Pt.setFromBufferAttribute(l),this.morphTargetsRelative?(gt.addVectors(this.boundingBox.min,Pt.min),this.boundingBox.expandByPoint(gt),gt.addVectors(this.boundingBox.max,Pt.max),this.boundingBox.expandByPoint(gt)):(this.boundingBox.expandByPoint(Pt.min),this.boundingBox.expandByPoint(Pt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Tn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new w,1/0);return}if(t){let r=this.boundingSphere.center;if(Pt.setFromBufferAttribute(t),e)for(let l=0,c=e.length;l<c;l++){let f=e[l];xn.setFromBufferAttribute(f),this.morphTargetsRelative?(gt.addVectors(Pt.min,xn.min),Pt.expandByPoint(gt),gt.addVectors(Pt.max,xn.max),Pt.expandByPoint(gt)):(Pt.expandByPoint(xn.min),Pt.expandByPoint(xn.max))}Pt.getCenter(r);let o=0;for(let l=0,c=t.count;l<c;l++)gt.fromBufferAttribute(t,l),o=Math.max(o,r.distanceToSquared(gt));if(e)for(let l=0,c=e.length;l<c;l++){let f=e[l],h=this.morphTargetsRelative;for(let p=0,m=f.count;p<m;p++)gt.fromBufferAttribute(f,p),h&&(Ye.fromBufferAttribute(t,p),gt.add(Ye)),o=Math.max(o,r.distanceToSquared(gt))}this.boundingSphere.radius=Math.sqrt(o),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let r=e.position,o=e.normal,l=e.uv,c=this.getAttribute("tangent");(c===void 0||c.count!==r.count)&&(c=new wt(new Float32Array(4*r.count),4),this.setAttribute("tangent",c));let f=[],h=[];for(let D=0;D<r.count;D++)f[D]=new w,h[D]=new w;let p=new w,m=new w,y=new w,x=new z,v=new z,M=new z,E=new w,T=new w;function I(D,V,J){p.fromBufferAttribute(r,D),m.fromBufferAttribute(r,V),y.fromBufferAttribute(r,J),x.fromBufferAttribute(l,D),v.fromBufferAttribute(l,V),M.fromBufferAttribute(l,J),m.sub(p),y.sub(p),v.sub(x),M.sub(x);let Y=1/(v.x*M.y-M.x*v.y);isFinite(Y)&&(E.copy(m).multiplyScalar(M.y).addScaledVector(y,-v.y).multiplyScalar(Y),T.copy(y).multiplyScalar(v.x).addScaledVector(m,-M.x).multiplyScalar(Y),f[D].add(E),f[V].add(E),f[J].add(E),h[D].add(T),h[V].add(T),h[J].add(T))}let N=this.groups;N.length===0&&(N=[{start:0,count:t.count}]);for(let D=0,V=N.length;D<V;++D){let J=N[D],Y=J.start,tt=J.count;for(let G=Y,Q=Y+tt;G<Q;G+=3)I(t.getX(G+0),t.getX(G+1),t.getX(G+2))}let C=new w,P=new w,O=new w,U=new w;function F(D){O.fromBufferAttribute(o,D),U.copy(O);let V=f[D];C.copy(V),C.sub(O.multiplyScalar(O.dot(V))).normalize(),P.crossVectors(U,V);let Y=P.dot(h[D])<0?-1:1;c.setXYZW(D,C.x,C.y,C.z,Y)}for(let D=0,V=N.length;D<V;++D){let J=N[D],Y=J.start,tt=J.count;for(let G=Y,Q=Y+tt;G<Q;G+=3)F(t.getX(G+0)),F(t.getX(G+1)),F(t.getX(G+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let r=this.getAttribute("normal");if(r===void 0||r.count!==e.count)r=new wt(new Float32Array(e.count*3),3),this.setAttribute("normal",r);else for(let x=0,v=r.count;x<v;x++)r.setXYZ(x,0,0,0);let o=new w,l=new w,c=new w,f=new w,h=new w,p=new w,m=new w,y=new w;if(t)for(let x=0,v=t.count;x<v;x+=3){let M=t.getX(x+0),E=t.getX(x+1),T=t.getX(x+2);o.fromBufferAttribute(e,M),l.fromBufferAttribute(e,E),c.fromBufferAttribute(e,T),m.subVectors(c,l),y.subVectors(o,l),m.cross(y),f.fromBufferAttribute(r,M),h.fromBufferAttribute(r,E),p.fromBufferAttribute(r,T),f.add(m),h.add(m),p.add(m),r.setXYZ(M,f.x,f.y,f.z),r.setXYZ(E,h.x,h.y,h.z),r.setXYZ(T,p.x,p.y,p.z)}else for(let x=0,v=e.count;x<v;x+=3)o.fromBufferAttribute(e,x+0),l.fromBufferAttribute(e,x+1),c.fromBufferAttribute(e,x+2),m.subVectors(c,l),y.subVectors(o,l),m.cross(y),r.setXYZ(x+0,m.x,m.y,m.z),r.setXYZ(x+1,m.x,m.y,m.z),r.setXYZ(x+2,m.x,m.y,m.z);this.normalizeNormals(),r.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,r=t.count;e<r;e++)gt.fromBufferAttribute(t,e),gt.normalize(),t.setXYZ(e,gt.x,gt.y,gt.z)}toNonIndexed(){function t(f,h){let p=f.array,m=f.itemSize,y=f.normalized,x=new p.constructor(h.length*m),v=0,M=0;for(let E=0,T=h.length;E<T;E++){f.isInterleavedBufferAttribute?v=h[E]*f.data.stride+f.offset:v=h[E]*m;for(let I=0;I<m;I++)x[M++]=p[v++]}return new wt(x,m,y)}if(this.index===null)return ht("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,r=this.index.array,o=this.attributes;for(let f in o){let h=o[f],p=t(h,r);e.setAttribute(f,p)}let l=this.morphAttributes;for(let f in l){let h=[],p=l[f];for(let m=0,y=p.length;m<y;m++){let x=p[m],v=t(x,r);h.push(v)}e.morphAttributes[f]=h}e.morphTargetsRelative=this.morphTargetsRelative;let c=this.groups;for(let f=0,h=c.length;f<h;f++){let p=c[f];e.addGroup(p.start,p.count,p.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let h=this.parameters;for(let p in h)h[p]!==void 0&&(t[p]=h[p]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let r=this.attributes;for(let h in r){let p=r[h];t.data.attributes[h]=p.toJSON(t.data)}let o={},l=!1;for(let h in this.morphAttributes){let p=this.morphAttributes[h],m=[];for(let y=0,x=p.length;y<x;y++){let v=p[y];m.push(v.toJSON(t.data))}m.length>0&&(o[h]=m,l=!0)}l&&(t.data.morphAttributes=o,t.data.morphTargetsRelative=this.morphTargetsRelative);let c=this.groups;c.length>0&&(t.data.groups=JSON.parse(JSON.stringify(c)));let f=this.boundingSphere;return f!==null&&(t.data.boundingSphere=f.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let r=t.index;r!==null&&this.setIndex(r.clone());let o=t.attributes;for(let p in o){let m=o[p];this.setAttribute(p,m.clone(e))}let l=t.morphAttributes;for(let p in l){let m=[],y=l[p];for(let x=0,v=y.length;x<v;x++)m.push(y[x].clone(e));this.morphAttributes[p]=m}this.morphTargetsRelative=t.morphTargetsRelative;let c=t.groups;for(let p=0,m=c.length;p<m;p++){let y=c[p];this.addGroup(y.start,y.count,y.materialIndex)}let f=t.boundingBox;f!==null&&(this.boundingBox=f.clone());let h=t.boundingSphere;return h!==null&&(this.boundingSphere=h.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Er=new w,Zc=new w,Jc=new W,we=class{constructor(t=new w(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,r,o){return this.normal.set(t,e,r),this.constant=o,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,r){let o=Er.subVectors(r,e).cross(Zc.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(o,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,r=!0){let o=t.delta(Er),l=this.normal.dot(o);if(l===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let c=-(t.start.dot(this.normal)+this.constant)/l;return r===!0&&(c<0||c>1)?null:e.copy(t.start).addScaledVector(o,c)}intersectsLine(t){let e=this.distanceToPoint(t.start),r=this.distanceToPoint(t.end);return e<0&&r>0||r<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let r=e||Jc.getNormalMatrix(t),o=this.coplanarPoint(Er).applyMatrix4(t),l=this.normal.applyMatrix3(r).normalize();return this.constant=-o.dot(l),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Kc=0,wi=class extends ue{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kc++}),this.uuid=sn(),this.name="",this.type="Material",this.blending=_o,this.side=Gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Mo,this.blendDst=So,this.blendEquation=vo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ut(0,0,0),this.blendAlpha=0,this.depthFunc=xi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Lo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=yi,this.stencilZFail=yi,this.stencilZPass=yi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let r=t[e];if(r===void 0){ht(`Material: parameter '${e}' has value of undefined.`);continue}let o=this[e];if(o===void 0){ht(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}o&&o.isColor?o.set(r):o&&o.isVector2&&r&&r.isVector2||o&&o.isEuler&&r&&r.isEuler||o&&o.isVector3&&r&&r.isVector3?o.copy(r):this[e]=r}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let r={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,r.blending=this.blending,r.side=this.side,r.shadowSide=this.shadowSide,r.vertexColors=this.vertexColors,r.opacity=this.opacity,r.transparent=this.transparent,r.blendSrc=this.blendSrc,r.blendDst=this.blendDst,r.blendEquation=this.blendEquation,r.blendSrcAlpha=this.blendSrcAlpha,r.blendDstAlpha=this.blendDstAlpha,r.blendEquationAlpha=this.blendEquationAlpha,r.blendColor=this.blendColor.getHex(),r.blendAlpha=this.blendAlpha,r.depthFunc=this.depthFunc,r.depthTest=this.depthTest,r.depthWrite=this.depthWrite,r.colorWrite=this.colorWrite,r.clipIntersection=this.clipIntersection,r.clipShadows=this.clipShadows,r.stencilWriteMask=this.stencilWriteMask,r.stencilFunc=this.stencilFunc,r.stencilRef=this.stencilRef,r.stencilFuncMask=this.stencilFuncMask,r.stencilFail=this.stencilFail,r.stencilZFail=this.stencilZFail,r.stencilZPass=this.stencilZPass,r.stencilWrite=this.stencilWrite,r.polygonOffset=this.polygonOffset,r.polygonOffsetFactor=this.polygonOffsetFactor,r.polygonOffsetUnits=this.polygonOffsetUnits,r.dithering=this.dithering,r.alphaTest=this.alphaTest,r.alphaHash=this.alphaHash,r.alphaToCoverage=this.alphaToCoverage,r.premultipliedAlpha=this.premultipliedAlpha,r.forceSinglePass=this.forceSinglePass,r.allowOverride=this.allowOverride,r.visible=this.visible,r.toneMapped=this.toneMapped,r.name=this.name,this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(r.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(r.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(r.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(r.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(r.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(t).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(t).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(t).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(t).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(t).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapRotation!==void 0&&(r.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(r.clippingPlanes=this.clippingPlanes.map(l=>l.toJSON())),this.rotation!==void 0&&(r.rotation=this.rotation),this.depthPacking!==void 0&&(r.depthPacking=this.depthPacking),this.linewidth!==void 0&&(r.linewidth=this.linewidth),this.linecap!==void 0&&(r.linecap=this.linecap),this.linejoin!==void 0&&(r.linejoin=this.linejoin),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.wireframe!==void 0&&(r.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(r.flatShading=this.flatShading),this.fog!==void 0&&(r.fog=this.fog),Object.keys(this.userData).length>0&&(r.userData=this.userData);function o(l){let c=[];for(let f in l){let h=l[f];delete h.metadata,c.push(h)}return c}if(e){let l=o(t.textures),c=o(t.images);l.length>0&&(r.textures=l),c.length>0&&(r.images=c)}return r}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ut().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(r=>new we().fromJSON(r))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let r=t.normalScale;Array.isArray(r)===!1&&(r=[r,r]),this.normalScale=new z().fromArray(r)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new z().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,r=null;if(e!==null){let o=e.length;r=new Array(o);for(let l=0;l!==o;++l)r[l]=e[l].clone()}return this.clippingPlanes=r,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var jt=new w,Tr=new w,ri=new w,si=new w,Ai=class{constructor(t=new w,e=new w(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,jt)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let r=e.dot(this.direction);return r<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,r)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=jt.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(jt.copy(this.origin).addScaledVector(this.direction,e),jt.distanceToSquared(t))}distanceSqToSegment(t,e,r,o){Tr.copy(t).add(e).multiplyScalar(.5),ri.copy(e).sub(t).normalize(),si.copy(this.origin).sub(Tr);let l=t.distanceTo(e)*.5,c=-this.direction.dot(ri),f=si.dot(this.direction),h=-si.dot(ri),p=si.lengthSq(),m=Math.abs(1-c*c),y,x,v,M;if(m>0)if(y=c*h-f,x=c*f-h,M=l*m,y>=0)if(x>=-M)if(x<=M){let E=1/m;y*=E,x*=E,v=y*(y+c*x+2*f)+x*(c*y+x+2*h)+p}else x=l,y=Math.max(0,-(c*x+f)),v=-y*y+x*(x+2*h)+p;else x=-l,y=Math.max(0,-(c*x+f)),v=-y*y+x*(x+2*h)+p;else x<=-M?(y=Math.max(0,-(-c*l+f)),x=y>0?-l:Math.min(Math.max(-l,-h),l),v=-y*y+x*(x+2*h)+p):x<=M?(y=0,x=Math.min(Math.max(-l,-h),l),v=x*(x+2*h)+p):(y=Math.max(0,-(c*l+f)),x=y>0?l:Math.min(Math.max(-l,-h),l),v=-y*y+x*(x+2*h)+p);else x=c>0?-l:l,y=Math.max(0,-(c*x+f)),v=-y*y+x*(x+2*h)+p;return r&&r.copy(this.origin).addScaledVector(this.direction,y),o&&o.copy(Tr).addScaledVector(ri,x),v}intersectSphere(t,e){if(t.radius<0)return null;jt.subVectors(t.center,this.origin);let r=jt.dot(this.direction),o=jt.dot(jt)-r*r,l=t.radius*t.radius;if(o>l)return null;let c=Math.sqrt(l-o),f=r-c,h=r+c;return h<0?null:f<0?this.at(h,e):this.at(f,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let r=-(this.origin.dot(t.normal)+t.constant)/e;return r>=0?r:null}intersectPlane(t,e){let r=this.distanceToPlane(t);return r===null?null:this.at(r,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let r,o,l,c,f,h,p=1/this.direction.x,m=1/this.direction.y,y=1/this.direction.z,x=this.origin;return p>=0?(r=(t.min.x-x.x)*p,o=(t.max.x-x.x)*p):(r=(t.max.x-x.x)*p,o=(t.min.x-x.x)*p),m>=0?(l=(t.min.y-x.y)*m,c=(t.max.y-x.y)*m):(l=(t.max.y-x.y)*m,c=(t.min.y-x.y)*m),r>c||l>o||((l>r||isNaN(r))&&(r=l),(c<o||isNaN(o))&&(o=c),y>=0?(f=(t.min.z-x.z)*y,h=(t.max.z-x.z)*y):(f=(t.max.z-x.z)*y,h=(t.min.z-x.z)*y),r>h||f>o)||((f>r||r!==r)&&(r=f),(h<o||o!==o)&&(o=h),o<0)?null:this.at(r>=0?r:o,e)}intersectsBox(t){return this.intersectBox(t,jt)!==null}intersectTriangle(t,e,r,o,l){let c=this.origin,f=this.direction,h=f.x,p=f.y,m=f.z,y=t.x-c.x,x=t.y-c.y,v=t.z-c.z,M=e.x-c.x,E=e.y-c.y,T=e.z-c.z,I=r.x-c.x,N=r.y-c.y,C=r.z-c.z,P=Math.abs(h),O=Math.abs(p),U=Math.abs(m),F,D,V,J,Y,tt,G,Q,X,pt,xt,At;if(P>=O&&P>=U?(V=h,tt=y,X=M,At=I,h>=0?(F=p,D=m,J=x,Y=v,G=E,Q=T,pt=N,xt=C):(F=m,D=p,J=v,Y=x,G=T,Q=E,pt=C,xt=N)):O>=U?(V=p,tt=x,X=E,At=N,p>=0?(F=m,D=h,J=v,Y=y,G=T,Q=M,pt=C,xt=I):(F=h,D=m,J=y,Y=v,G=M,Q=T,pt=I,xt=C)):(V=m,tt=v,X=T,At=C,m>=0?(F=h,D=p,J=y,Y=x,G=M,Q=E,pt=I,xt=N):(F=p,D=h,J=x,Y=y,G=E,Q=M,pt=N,xt=I)),V===0)return null;let Ht=F/V,Gt=D/V,re=1/V,Wn=J-Ht*tt,Yn=Y-Gt*tt,Xt=G-Ht*X,qn=Q-Gt*X,Zn=pt-Ht*At,Jn=xt-Gt*At,ve=Zn*qn-Jn*Xt,Me=Wn*Jn-Yn*Zn,Se=Xt*Yn-qn*Wn;if(o){if(ve<0||Me<0||Se<0)return null}else if((ve<0||Me<0||Se<0)&&(ve>0||Me>0||Se>0))return null;let Bt=ve+Me+Se;if(Bt===0)return null;let fn=re*(ve*tt+Me*X+Se*At);return(Bt>0?fn<0:fn>0)?null:this.at(fn/Bt,l)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},wn=class extends wi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new je,this.combine=Qr,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},io=new lt,Te=new Ai,oi=new Tn,ro=new w,ai=new w,li=new w,ci=new w,wr=new w,ui=new w,so=new w,hi=new w,Qe=class extends he{constructor(t=new qt,e=new wn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,r=Object.keys(e);if(r.length>0){let o=e[r[0]];if(o!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let l=0,c=o.length;l<c;l++){let f=o[l].name||String(l);this.morphTargetInfluences.push(0),this.morphTargetDictionary[f]=l}}}}getVertexPosition(t,e){let r=this.geometry,o=r.attributes.position,l=r.morphAttributes.position,c=r.morphTargetsRelative;e.fromBufferAttribute(o,t);let f=this.morphTargetInfluences;if(l&&f){ui.set(0,0,0);for(let h=0,p=l.length;h<p;h++){let m=f[h],y=l[h];m!==0&&(wr.fromBufferAttribute(y,t),c?ui.addScaledVector(wr,m):ui.addScaledVector(wr.sub(e),m))}e.add(ui)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let r=this.geometry,o=this.material,l=this.matrixWorld;o!==void 0&&(r.boundingSphere===null&&r.computeBoundingSphere(),oi.copy(r.boundingSphere),oi.applyMatrix4(l),Te.copy(t.ray).recast(t.near),!(oi.containsPoint(Te.origin)===!1&&(Te.intersectSphere(oi,ro)===null||Te.origin.distanceToSquared(ro)>(t.far-t.near)**2))&&(io.copy(l).invert(),Te.copy(t.ray).applyMatrix4(io),!(r.boundingBox!==null&&Te.intersectsBox(r.boundingBox)===!1)&&this._computeIntersections(t,e,Te)))}_computeIntersections(t,e,r){let o,l=this.geometry,c=this.material,f=l.index,h=l.attributes.position,p=l.attributes.uv,m=l.attributes.uv1,y=l.attributes.normal,x=l.groups,v=l.drawRange;if(f!==null)if(Array.isArray(c))for(let M=0,E=x.length;M<E;M++){let T=x[M],I=c[T.materialIndex],N=Math.max(T.start,v.start),C=Math.min(f.count,Math.min(T.start+T.count,v.start+v.count));for(let P=N,O=C;P<O;P+=3){let U=f.getX(P),F=f.getX(P+1),D=f.getX(P+2);o=fi(this,I,t,r,p,m,y,U,F,D),o&&(o.faceIndex=Math.floor(P/3),o.face.materialIndex=T.materialIndex,e.push(o))}}else{let M=Math.max(0,v.start),E=Math.min(f.count,v.start+v.count);for(let T=M,I=E;T<I;T+=3){let N=f.getX(T),C=f.getX(T+1),P=f.getX(T+2);o=fi(this,c,t,r,p,m,y,N,C,P),o&&(o.faceIndex=Math.floor(T/3),e.push(o))}}else if(h!==void 0)if(Array.isArray(c))for(let M=0,E=x.length;M<E;M++){let T=x[M],I=c[T.materialIndex],N=Math.max(T.start,v.start),C=Math.min(h.count,Math.min(T.start+T.count,v.start+v.count));for(let P=N,O=C;P<O;P+=3){let U=P,F=P+1,D=P+2;o=fi(this,I,t,r,p,m,y,U,F,D),o&&(o.faceIndex=Math.floor(P/3),o.face.materialIndex=T.materialIndex,e.push(o))}}else{let M=Math.max(0,v.start),E=Math.min(h.count,v.start+v.count);for(let T=M,I=E;T<I;T+=3){let N=T,C=T+1,P=T+2;o=fi(this,c,t,r,p,m,y,N,C,P),o&&(o.faceIndex=Math.floor(T/3),e.push(o))}}}};function $c(i,t,e,r,o,l,c,f){let h;if(t.side===xo?h=r.intersectTriangle(c,l,o,!0,f):h=r.intersectTriangle(o,l,c,t.side===Gi,f),h===null)return null;hi.copy(f),hi.applyMatrix4(i.matrixWorld);let p=e.ray.origin.distanceTo(hi);return p<e.near||p>e.far?null:{distance:p,point:hi.clone(),object:i}}function fi(i,t,e,r,o,l,c,f,h,p){i.getVertexPosition(f,ai),i.getVertexPosition(h,li),i.getVertexPosition(p,ci);let m=$c(i,t,e,r,ai,li,ci,so);if(m){let y=new w;ce.getBarycoord(so,ai,li,ci,y),o&&(m.uv=ce.getInterpolatedAttribute(o,f,h,p,y,new z)),l&&(m.uv1=ce.getInterpolatedAttribute(l,f,h,p,y,new z)),c&&(m.normal=ce.getInterpolatedAttribute(c,f,h,p,y,new w),m.normal.dot(r.direction)>0&&m.normal.multiplyScalar(-1));let x={a:f,b:h,c:p,normal:new w,materialIndex:0};ce.getNormal(ai,li,ci,x.normal),m.face=x,m.barycoord=y}return m}var St=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ht("Curve: .getPoint() not implemented.")}getPointAt(t,e){let r=this.getUtoTmapping(t);return this.getPoint(r,e)}getPoints(t=5){let e=[];for(let r=0;r<=t;r++)e.push(this.getPoint(r/t));return e}getSpacedPoints(t=5){let e=[];for(let r=0;r<=t;r++)e.push(this.getPointAt(r/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],r,o=this.getPoint(0),l=0;e.push(0);for(let c=1;c<=t;c++)r=this.getPoint(c/t),l+=r.distanceTo(o),e.push(l),o=r;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let r=this.getLengths(),o=0,l=r.length,c;e?c=e:c=t*r[l-1];let f=0,h=l-1,p;for(;f<=h;)if(o=Math.floor(f+(h-f)/2),p=r[o]-c,p<0)f=o+1;else if(p>0)h=o-1;else{h=o;break}if(o=h,r[o]===c)return o/(l-1);let m=r[o],x=r[o+1]-m,v=(c-m)/x;return(o+v)/(l-1)}getTangent(t,e){let o=t-1e-4,l=t+1e-4;o<0&&(o=0),l>1&&(l=1);let c=this.getPoint(o),f=this.getPoint(l),h=e||(c.isVector2?new z:new w);return h.copy(f).sub(c).normalize(),h}getTangentAt(t,e){let r=this.getUtoTmapping(t);return this.getTangent(r,e)}computeFrenetFrames(t,e=!1){let r=new w,o=[],l=[],c=[],f=new w,h=new lt;for(let v=0;v<=t;v++){let M=v/t;o[v]=this.getTangentAt(M,new w)}l[0]=new w,c[0]=new w;let p=Number.MAX_VALUE,m=Math.abs(o[0].x),y=Math.abs(o[0].y),x=Math.abs(o[0].z);m<=p&&(p=m,r.set(1,0,0)),y<=p&&(p=y,r.set(0,1,0)),x<=p&&r.set(0,0,1),f.crossVectors(o[0],r).normalize(),l[0].crossVectors(o[0],f),c[0].crossVectors(o[0],l[0]);for(let v=1;v<=t;v++){if(l[v]=l[v-1].clone(),c[v]=c[v-1].clone(),f.crossVectors(o[v-1],o[v]),f.length()>Number.EPSILON){f.normalize();let M=Math.acos($(o[v-1].dot(o[v]),-1,1));l[v].applyMatrix4(h.makeRotationAxis(f,M))}c[v].crossVectors(o[v],l[v])}if(e===!0){let v=Math.acos($(l[0].dot(l[t]),-1,1));v/=t,o[0].dot(f.crossVectors(l[0],l[t]))>0&&(v=-v);for(let M=1;M<=t;M++)l[M].applyMatrix4(h.makeRotationAxis(o[M],v*M)),c[M].crossVectors(o[M],l[M])}return{tangents:o,normals:l,binormals:c}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},tn=class extends St{constructor(t=0,e=0,r=1,o=1,l=0,c=Math.PI*2,f=!1,h=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=r,this.yRadius=o,this.aStartAngle=l,this.aEndAngle=c,this.aClockwise=f,this.aRotation=h}getPoint(t,e=new z){let r=e,o=Math.PI*2,l=this.aEndAngle-this.aStartAngle,c=Math.abs(l)<Number.EPSILON;for(;l<0;)l+=o;for(;l>o;)l-=o;l<Number.EPSILON&&(c?l=0:l=o),this.aClockwise===!0&&!c&&(l===o?l=-o:l=l-o);let f=this.aStartAngle+t*l,h=this.aX+this.xRadius*Math.cos(f),p=this.aY+this.yRadius*Math.sin(f);if(this.aRotation!==0){let m=Math.cos(this.aRotation),y=Math.sin(this.aRotation),x=h-this.aX,v=p-this.aY;h=x*m-v*y+this.aX,p=x*y+v*m+this.aY}return r.set(h,p)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ci=class extends tn{constructor(t,e,r,o,l,c){super(t,e,r,r,o,l,c),this.isArcCurve=!0,this.type="ArcCurve"}};function us(){let i=0,t=0,e=0,r=0;function o(l,c,f,h){i=l,t=f,e=-3*l+3*c-2*f-h,r=2*l-2*c+f+h}return{initCatmullRom:function(l,c,f,h,p){o(c,f,p*(f-l),p*(h-c))},initNonuniformCatmullRom:function(l,c,f,h,p,m,y){let x=(c-l)/p-(f-l)/(p+m)+(f-c)/m,v=(f-c)/m-(h-c)/(m+y)+(h-f)/y;x*=m,v*=m,o(c,f,x,v)},calc:function(l){let c=l*l,f=c*l;return i+t*l+e*c+r*f}}}var oo=new w,ao=new w,Ar=new us,Cr=new us,Pr=new us,en=class extends St{constructor(t=[],e=!1,r="centripetal",o=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=r,this.tension=o}getPoint(t,e=new w){let r=e,o=this.points,l=o.length,c=(l-(this.closed?0:1))*t,f=Math.floor(c),h=c-f;this.closed?f+=f>0?0:(Math.floor(Math.abs(f)/l)+1)*l:h===0&&f===l-1&&(f=l-2,h=1);let p,m;this.closed||f>0?p=o[(f-1)%l]:(ao.subVectors(o[0],o[1]).add(o[0]),p=ao);let y=o[f%l],x=o[(f+1)%l];if(this.closed||f+2<l?m=o[(f+2)%l]:(oo.subVectors(o[l-1],o[l-2]).add(o[l-1]),m=oo),this.curveType==="centripetal"||this.curveType==="chordal"){let v=this.curveType==="chordal"?.5:.25,M=Math.pow(p.distanceToSquared(y),v),E=Math.pow(y.distanceToSquared(x),v),T=Math.pow(x.distanceToSquared(m),v);E<1e-4&&(E=1),M<1e-4&&(M=E),T<1e-4&&(T=E),Ar.initNonuniformCatmullRom(p.x,y.x,x.x,m.x,M,E,T),Cr.initNonuniformCatmullRom(p.y,y.y,x.y,m.y,M,E,T),Pr.initNonuniformCatmullRom(p.z,y.z,x.z,m.z,M,E,T)}else this.curveType==="catmullrom"&&(Ar.initCatmullRom(p.x,y.x,x.x,m.x,this.tension),Cr.initCatmullRom(p.y,y.y,x.y,m.y,this.tension),Pr.initCatmullRom(p.z,y.z,x.z,m.z,this.tension));return r.set(Ar.calc(h),Cr.calc(h),Pr.calc(h)),r}copy(t){super.copy(t),this.points=[];for(let e=0,r=t.points.length;e<r;e++){let o=t.points[e];this.points.push(o.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,r=this.points.length;e<r;e++){let o=this.points[e];t.points.push(o.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,r=t.points.length;e<r;e++){let o=t.points[e];this.points.push(new w().fromArray(o))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function lo(i,t,e,r,o){let l=(r-t)*.5,c=(o-e)*.5,f=i*i,h=i*f;return(2*e-2*r+l+c)*h+(-3*e+3*r-2*l-c)*f+l*i+e}function jc(i,t){let e=1-i;return e*e*t}function Qc(i,t){return 2*(1-i)*i*t}function tu(i,t){return i*i*t}function Sn(i,t,e,r){return jc(i,t)+Qc(i,e)+tu(i,r)}function eu(i,t){let e=1-i;return e*e*e*t}function nu(i,t){let e=1-i;return 3*e*e*i*t}function iu(i,t){return 3*(1-i)*i*i*t}function ru(i,t){return i*i*i*t}function bn(i,t,e,r,o){return eu(i,t)+nu(i,e)+iu(i,r)+ru(i,o)}var An=class extends St{constructor(t=new z,e=new z,r=new z,o=new z){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=r,this.v3=o}getPoint(t,e=new z){let r=e,o=this.v0,l=this.v1,c=this.v2,f=this.v3;return r.set(bn(t,o.x,l.x,c.x,f.x),bn(t,o.y,l.y,c.y,f.y)),r}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Pi=class extends St{constructor(t=new w,e=new w,r=new w,o=new w){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=r,this.v3=o}getPoint(t,e=new w){let r=e,o=this.v0,l=this.v1,c=this.v2,f=this.v3;return r.set(bn(t,o.x,l.x,c.x,f.x),bn(t,o.y,l.y,c.y,f.y),bn(t,o.z,l.z,c.z,f.z)),r}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Cn=class extends St{constructor(t=new z,e=new z){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new z){let r=e;return t===1?r.copy(this.v2):(r.copy(this.v2).sub(this.v1),r.multiplyScalar(t).add(this.v1)),r}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new z){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ii=class extends St{constructor(t=new w,e=new w){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new w){let r=e;return t===1?r.copy(this.v2):(r.copy(this.v2).sub(this.v1),r.multiplyScalar(t).add(this.v1)),r}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new w){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Pn=class extends St{constructor(t=new z,e=new z,r=new z){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=r}getPoint(t,e=new z){let r=e,o=this.v0,l=this.v1,c=this.v2;return r.set(Sn(t,o.x,l.x,c.x),Sn(t,o.y,l.y,c.y)),r}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ri=class extends St{constructor(t=new w,e=new w,r=new w){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=r}getPoint(t,e=new w){let r=e,o=this.v0,l=this.v1,c=this.v2;return r.set(Sn(t,o.x,l.x,c.x),Sn(t,o.y,l.y,c.y),Sn(t,o.z,l.z,c.z)),r}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},In=class extends St{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new z){let r=e,o=this.points,l=(o.length-1)*t,c=Math.floor(l),f=l-c,h=o[c===0?c:c-1],p=o[c],m=o[c>o.length-2?o.length-1:c+1],y=o[c>o.length-3?o.length-1:c+2];return r.set(lo(f,h.x,p.x,m.x,y.x),lo(f,h.y,p.y,m.y,y.y)),r}copy(t){super.copy(t),this.points=[];for(let e=0,r=t.points.length;e<r;e++){let o=t.points[e];this.points.push(o.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,r=this.points.length;e<r;e++){let o=this.points[e];t.points.push(o.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,r=t.points.length;e<r;e++){let o=t.points[e];this.points.push(new z().fromArray(o))}return this}},co=Object.freeze({__proto__:null,ArcCurve:Ci,CatmullRomCurve3:en,CubicBezierCurve:An,CubicBezierCurve3:Pi,EllipseCurve:tn,LineCurve:Cn,LineCurve3:Ii,QuadraticBezierCurve:Pn,QuadraticBezierCurve3:Ri,SplineCurve:In}),Li=class extends St{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let r=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new co[r](e,t))}return this}getPoint(t,e){let r=t*this.getLength(),o=this.getCurveLengths(),l=0;for(;l<o.length;){if(o[l]>=r){let c=o[l]-r,f=this.curves[l],h=f.getLength(),p=h===0?0:1-c/h;return f.getPointAt(p,e)}l++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let r=0,o=this.curves.length;r<o;r++)e+=this.curves[r].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let r=0;r<=t;r++)e.push(this.getPoint(r/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],r;for(let o=0,l=this.curves;o<l.length;o++){let c=l[o],f=c.isEllipseCurve?t*2:c.isLineCurve||c.isLineCurve3?1:c.isSplineCurve?t*c.points.length:t,h=c.getPoints(f);for(let p=0;p<h.length;p++){let m=h[p];r&&r.equals(m)||(e.push(m),r=m)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,r=t.curves.length;e<r;e++){let o=t.curves[e];this.curves.push(o.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,r=this.curves.length;e<r;e++){let o=this.curves[e];t.curves.push(o.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,r=t.curves.length;e<r;e++){let o=t.curves[e];this.curves.push(new co[o.type]().fromJSON(o))}return this}},Ae=class extends Li{constructor(t){super(),this.type="Path",this.currentPoint=new z,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,r=t.length;e<r;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let r=new Cn(this.currentPoint.clone(),new z(t,e));return this.curves.push(r),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,r,o){let l=new Pn(this.currentPoint.clone(),new z(t,e),new z(r,o));return this.curves.push(l),this.currentPoint.set(r,o),this}bezierCurveTo(t,e,r,o,l,c){let f=new An(this.currentPoint.clone(),new z(t,e),new z(r,o),new z(l,c));return this.curves.push(f),this.currentPoint.set(l,c),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),r=new In(e);return this.curves.push(r),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,r,o,l,c){let f=this.currentPoint.x,h=this.currentPoint.y;return this.absarc(t+f,e+h,r,o,l,c),this}absarc(t,e,r,o,l,c){return this.absellipse(t,e,r,r,o,l,c),this}ellipse(t,e,r,o,l,c,f,h){let p=this.currentPoint.x,m=this.currentPoint.y;return this.absellipse(t+p,e+m,r,o,l,c,f,h),this}absellipse(t,e,r,o,l,c,f,h){let p=new tn(t,e,r,o,l,c,f,h);if(this.curves.length>0){let y=p.getPoint(0);y.equals(this.currentPoint)||this.lineTo(y.x,y.y)}this.curves.push(p);let m=p.getPoint(1);return this.currentPoint.copy(m),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},nn=class extends Ae{constructor(t){super(t),this.uuid=sn(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let r=0,o=this.holes.length;r<o;r++)e[r]=this.holes[r].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,r=t.holes.length;e<r;e++){let o=t.holes[e];this.holes.push(o.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,r=this.holes.length;e<r;e++){let o=this.holes[e];t.holes.push(o.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,r=t.holes.length;e<r;e++){let o=t.holes[e];this.holes.push(new Ae().fromJSON(o))}return this}};function su(i,t,e=2){let r=t&&t.length,o=r?t[0]*e:i.length,l=Fo(i,0,o,e,!0),c=[];if(!l||l.next===l.prev)return c;let f,h,p;if(r&&(l=uu(i,t,l,e)),i.length>80*e){f=i[0],h=i[1];let m=f,y=h;for(let x=e;x<o;x+=e){let v=i[x],M=i[x+1];v<f&&(f=v),M<h&&(h=M),v>m&&(m=v),M>y&&(y=M)}p=Math.max(m-f,y-h),p=p!==0?32767/p:0}return Rn(l,c,e,f,h,p,0),c}function Fo(i,t,e,r,o){let l;if(o===Mu(i,t,e,r)>0)for(let c=t;c<e;c+=r)l=uo(c/r|0,i[c],i[c+1],l);else for(let c=e-r;c>=t;c-=r)l=uo(c/r|0,i[c],i[c+1],l);return l&&rn(l,l.next)&&(Nn(l),l=l.next),l}function Ce(i,t){if(!i)return i;t||(t=i);let e=i,r;do if(r=!1,!e.steiner&&(rn(e,e.next)||at(e.prev,e,e.next)===0)){if(Nn(e),e=t=e.prev,e===e.next)break;r=!0}else e=e.next;while(r||e!==t);return t}function Rn(i,t,e,r,o,l,c){if(!i)return;!c&&l&&mu(i,r,o,l);let f=i;for(;i.prev!==i.next;){let h=i.prev,p=i.next;if(l?au(i,r,o,l):ou(i)){t.push(h.i,i.i,p.i),Nn(i),i=p.next,f=p.next;continue}if(i=p,i===f){c?c===1?(i=lu(Ce(i),t),Rn(i,t,e,r,o,l,2)):c===2&&cu(i,t,e,r,o,l):Rn(Ce(i),t,e,r,o,l,1);break}}}function ou(i){let t=i.prev,e=i,r=i.next;if(at(t,e,r)>=0)return!1;let o=t.x,l=e.x,c=r.x,f=t.y,h=e.y,p=r.y,m=Math.min(o,l,c),y=Math.min(f,h,p),x=Math.max(o,l,c),v=Math.max(f,h,p),M=r.next;for(;M!==t;){if(M.x>=m&&M.x<=x&&M.y>=y&&M.y<=v&&Mn(o,f,l,h,c,p,M.x,M.y)&&at(M.prev,M,M.next)>=0)return!1;M=M.next}return!0}function au(i,t,e,r){let o=i.prev,l=i,c=i.next;if(at(o,l,c)>=0)return!1;let f=o.x,h=l.x,p=c.x,m=o.y,y=l.y,x=c.y,v=Math.min(f,h,p),M=Math.min(m,y,x),E=Math.max(f,h,p),T=Math.max(m,y,x),I=Zr(v,M,t,e,r),N=Zr(E,T,t,e,r),C=i.prevZ,P=i.nextZ;for(;C&&C.z>=I&&P&&P.z<=N;){if(C.x>=v&&C.x<=E&&C.y>=M&&C.y<=T&&C!==o&&C!==c&&Mn(f,m,h,y,p,x,C.x,C.y)&&at(C.prev,C,C.next)>=0||(C=C.prevZ,P.x>=v&&P.x<=E&&P.y>=M&&P.y<=T&&P!==o&&P!==c&&Mn(f,m,h,y,p,x,P.x,P.y)&&at(P.prev,P,P.next)>=0))return!1;P=P.nextZ}for(;C&&C.z>=I;){if(C.x>=v&&C.x<=E&&C.y>=M&&C.y<=T&&C!==o&&C!==c&&Mn(f,m,h,y,p,x,C.x,C.y)&&at(C.prev,C,C.next)>=0)return!1;C=C.prevZ}for(;P&&P.z<=N;){if(P.x>=v&&P.x<=E&&P.y>=M&&P.y<=T&&P!==o&&P!==c&&Mn(f,m,h,y,p,x,P.x,P.y)&&at(P.prev,P,P.next)>=0)return!1;P=P.nextZ}return!0}function lu(i,t){let e=i;do{let r=e.prev,o=e.next.next;!rn(r,o)&&Uo(r,e,e.next,o)&&Ln(r,o)&&Ln(o,r)&&(t.push(r.i,e.i,o.i),Nn(e),Nn(e.next),e=i=o),e=e.next}while(e!==i);return Ce(e)}function cu(i,t,e,r,o,l){let c=i;do{let f=c.next.next;for(;f!==c.prev;){if(c.i!==f.i&&xu(c,f)){let h=ko(c,f);c=Ce(c,c.next),h=Ce(h,h.next),Rn(c,t,e,r,o,l,0),Rn(h,t,e,r,o,l,0);return}f=f.next}c=c.next}while(c!==i)}function uu(i,t,e,r){let o=[];for(let l=0,c=t.length;l<c;l++){let f=t[l]*r,h=l<c-1?t[l+1]*r:i.length,p=Fo(i,f,h,r,!1);p===p.next&&(p.steiner=!0),o.push(yu(p))}o.sort(hu);for(let l=0;l<o.length;l++)e=fu(o[l],e);return e}function hu(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let r=(i.next.y-i.y)/(i.next.x-i.x),o=(t.next.y-t.y)/(t.next.x-t.x);e=r-o}return e}function fu(i,t){let e=du(i,t);if(!e)return t;let r=ko(e,i);return Ce(r,r.next),Ce(e,e.next)}function du(i,t){let e=t,r=i.x,o=i.y,l=-1/0,c;if(rn(i,e))return e;do{if(rn(i,e.next))return e.next;if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){let y=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(y<=r&&y>l&&(l=y,c=e.x<e.next.x?e:e.next,y===r))return c}e=e.next}while(e!==t);if(!c)return null;let f=c,h=c.x,p=c.y,m=1/0;e=c;do{if(r>=e.x&&e.x>=h&&r!==e.x&&Bo(o<p?r:l,o,h,p,o<p?l:r,o,e.x,e.y)){let y=Math.abs(o-e.y)/(r-e.x);Ln(e,i)&&(y<m||y===m&&(e.x>c.x||e.x===c.x&&pu(c,e)))&&(c=e,m=y)}e=e.next}while(e!==f);return c}function pu(i,t){return at(i.prev,i,t.prev)<0&&at(t.next,i,i.next)<0}function mu(i,t,e,r){let o=i;do o.z===0&&(o.z=Zr(o.x,o.y,t,e,r)),o.prevZ=o.prev,o.nextZ=o.next,o=o.next;while(o!==i);o.prevZ.nextZ=null,o.prevZ=null,gu(o)}function gu(i){let t,e=1;do{let r=i,o;i=null;let l=null;for(t=0;r;){t++;let c=r,f=0;for(let p=0;p<e&&(f++,c=c.nextZ,!!c);p++);let h=e;for(;f>0||h>0&&c;)f!==0&&(h===0||!c||r.z<=c.z)?(o=r,r=r.nextZ,f--):(o=c,c=c.nextZ,h--),l?l.nextZ=o:i=o,o.prevZ=l,l=o;r=c}l.nextZ=null,e*=2}while(t>1);return i}function Zr(i,t,e,r,o){return i=(i-e)*o|0,t=(t-r)*o|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function yu(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Bo(i,t,e,r,o,l,c,f){return(o-c)*(t-f)>=(i-c)*(l-f)&&(i-c)*(r-f)>=(e-c)*(t-f)&&(e-c)*(l-f)>=(o-c)*(r-f)}function Mn(i,t,e,r,o,l,c,f){return!(i===c&&t===f)&&Bo(i,t,e,r,o,l,c,f)}function xu(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!_u(i,t)&&(Ln(i,t)&&Ln(t,i)&&vu(i,t)&&(at(i.prev,i,t.prev)||at(i,t.prev,t))||rn(i,t)&&at(i.prev,i,i.next)>0&&at(t.prev,t,t.next)>0)}function at(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function rn(i,t){return i.x===t.x&&i.y===t.y}function Uo(i,t,e,r){let o=pi(at(i,t,e)),l=pi(at(i,t,r)),c=pi(at(e,r,i)),f=pi(at(e,r,t));return!!(o!==l&&c!==f||o===0&&di(i,e,t)||l===0&&di(i,r,t)||c===0&&di(e,i,r)||f===0&&di(e,t,r))}function di(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function pi(i){return i>0?1:i<0?-1:0}function _u(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Uo(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Ln(i,t){return at(i.prev,i,i.next)<0?at(i,t,i.next)>=0&&at(i,i.prev,t)>=0:at(i,t,i.prev)<0||at(i,i.next,t)<0}function vu(i,t){let e=i,r=!1,o=(i.x+t.x)/2,l=(i.y+t.y)/2;do e.y>l!=e.next.y>l&&e.next.y!==e.y&&o<(e.next.x-e.x)*(l-e.y)/(e.next.y-e.y)+e.x&&(r=!r),e=e.next;while(e!==i);return r}function ko(i,t){let e=Jr(i.i,i.x,i.y),r=Jr(t.i,t.x,t.y),o=i.next,l=t.prev;return i.next=t,t.prev=i,e.next=o,o.prev=e,r.next=e,e.prev=r,l.next=r,r.prev=l,r}function uo(i,t,e,r){let o=Jr(i,t,e);return r?(o.next=r.next,o.prev=r,r.next.prev=o,r.next=o):(o.prev=o,o.next=o),o}function Nn(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Jr(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Mu(i,t,e,r){let o=0;for(let l=t,c=e-r;l<e;l+=r)o+=(i[c]-i[l])*(i[l+1]+i[c+1]),c=l;return o}var Kr=class{static triangulate(t,e,r=2){return su(t,e,r)}},Dt=class i{static area(t){let e=t.length,r=0;for(let o=e-1,l=0;l<e;o=l++)r+=t[o].x*t[l].y-t[l].x*t[o].y;return r*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let r=[],o=[],l=[];ho(t),fo(r,t);let c=t.length;e.forEach(ho);for(let h=0;h<e.length;h++)o.push(c),c+=e[h].length,fo(r,e[h]);let f=Kr.triangulate(r,o);for(let h=0;h<f.length;h+=3)l.push(f.slice(h,h+3));return l}};function ho(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function fo(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Dn=class i extends qt{constructor(t=new nn([new z(0,.5),new z(-.5,-.5),new z(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let r=[],o=[],l=[],c=[],f=0,h=0;if(Array.isArray(t)===!1)p(t);else for(let m=0;m<t.length;m++)p(t[m]),this.addGroup(f,h,m),f+=h,h=0;this.setIndex(r),this.setAttribute("position",new Yt(o,3)),this.setAttribute("normal",new Yt(l,3)),this.setAttribute("uv",new Yt(c,2));function p(m){let y=o.length/3,x=m.extractPoints(e),v=x.shape,M=x.holes;Dt.isClockWise(v)===!1&&(v=v.reverse());for(let T=0,I=M.length;T<I;T++){let N=M[T];Dt.isClockWise(N)===!0&&(M[T]=N.reverse())}let E=Dt.triangulateShape(v,M);for(let T=0,I=M.length;T<I;T++){let N=M[T];v=v.concat(N)}for(let T=0,I=v.length;T<I;T++){let N=v[T];o.push(N.x,N.y,0),l.push(0,0,1),c.push(N.x,N.y)}for(let T=0,I=E.length;T<I;T++){let N=E[T],C=N[0]+y,P=N[1]+y,O=N[2]+y;r.push(C,P,O),h+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return Su(e,t)}static fromJSON(t,e){let r=[];for(let o=0,l=t.shapes.length;o<l;o++){let c=e[t.shapes[o]];r.push(c)}return new i(r,t.curveSegments)}};function Su(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,r=i.length;e<r;e++){let o=i[e];t.shapes.push(o.uuid)}else t.shapes.push(i.uuid);return t}function zo(i){let t={};for(let e in i){t[e]={};for(let r in i[e]){let o=i[e][r];if(po(o))o.isRenderTargetTexture?(ht("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][r]=null):t[e][r]=o.clone();else if(Array.isArray(o))if(po(o[0])){let l=[];for(let c=0,f=o.length;c<f;c++)l[c]=o[c].clone();t[e][r]=l}else t[e][r]=o.slice();else t[e][r]=o}}return t}function bt(i){let t={};for(let e=0;e<i.length;e++){let r=zo(i[e]);for(let o in r)t[o]=r[o]}return t}function po(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function qe(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Ir(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var fe=class{constructor(t,e,r,o){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=o!==void 0?o:new e.constructor(r),this.sampleValues=e,this.valueSize=r,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,r=this._cachedIndex,o=e[r],l=e[r-1];n:{t:{let c;e:{i:if(!(t<o)){for(let f=r+2;;){if(o===void 0){if(t<l)break i;return r=e.length,this._cachedIndex=r,this.copySampleValue_(r-1)}if(r===f)break;if(l=o,o=e[++r],t<o)break t}c=e.length;break e}if(!(t>=l)){let f=e[1];t<f&&(r=2,l=f);for(let h=r-2;;){if(l===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===h)break;if(o=l,l=e[--r-1],t>=l)break t}c=r,r=0;break e}break n}for(;r<c;){let f=r+c>>>1;t<e[f]?c=f:r=f+1}if(o=e[r],l=e[r-1],l===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(o===void 0)return r=e.length,this._cachedIndex=r,this.copySampleValue_(r-1)}this._cachedIndex=r,this.intervalChanged_(r,l,o)}return this.interpolate_(r,l,t,o)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=t*o;for(let c=0;c!==o;++c)e[c]=r[l+c];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ni=class extends fe{constructor(t,e,r,o){super(t,e,r,o),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Vr,endingEnd:Vr}}intervalChanged_(t,e,r){let o=this.parameterPositions,l=t-2,c=t+1,f=o[l],h=o[c];if(f===void 0)switch(this.getSettings_().endingStart){case Hr:l=t,f=2*e-r;break;case Gr:l=o.length-2,f=e+o[l]-o[l+1];break;default:l=t,f=r}if(h===void 0)switch(this.getSettings_().endingEnd){case Hr:c=t,h=2*r-e;break;case Gr:c=1,h=r+o[1]-o[0];break;default:c=t-1,h=e}let p=(r-e)*.5,m=this.valueSize;this._weightPrev=p/(e-f),this._weightNext=p/(h-r),this._offsetPrev=l*m,this._offsetNext=c*m}interpolate_(t,e,r,o){let l=this.resultBuffer,c=this.sampleValues,f=this.valueSize,h=t*f,p=h-f,m=this._offsetPrev,y=this._offsetNext,x=this._weightPrev,v=this._weightNext,M=(r-e)/(o-e),E=M*M,T=E*M,I=-x*T+2*x*E-x*M,N=(1+x)*T+(-1.5-2*x)*E+(-.5+x)*M+1,C=(-1-v)*T+(1.5+v)*E+.5*M,P=v*T-v*E;for(let O=0;O!==f;++O)l[O]=I*c[m+O]+N*c[p+O]+C*c[h+O]+P*c[y+O];return l}},Di=class extends fe{constructor(t,e,r,o){super(t,e,r,o)}interpolate_(t,e,r,o){let l=this.resultBuffer,c=this.sampleValues,f=this.valueSize,h=t*f,p=h-f,m=(r-e)/(o-e),y=1-m;for(let x=0;x!==f;++x)l[x]=c[p+x]*y+c[h+x]*m;return l}},Oi=class extends fe{constructor(t,e,r,o){super(t,e,r,o)}interpolate_(t){return this.copySampleValue_(t-1)}},Fi=class extends fe{interpolate_(t,e,r,o){let l=this.resultBuffer,c=this.sampleValues,f=this.valueSize,h=t*f,p=h-f,m=this.inTangents,y=this.outTangents;if(!m||!y){let M=(r-e)/(o-e),E=1-M;for(let T=0;T!==f;++T)l[T]=c[p+T]*E+c[h+T]*M;return l}let x=f*2,v=t-1;for(let M=0;M!==f;++M){let E=c[p+M],T=c[h+M],I=v*x+M*2,N=y[I],C=y[I+1],P=t*x+M*2,O=m[P],U=m[P+1],F=Eu(r,e,N,O,o);l[M]=Vo(F,E,C,U,T)}return l}};function Vo(i,t,e,r,o){let l=1-i;return l*l*l*t+3*l*l*i*e+3*l*i*i*r+i*i*i*o}function bu(i,t,e,r,o){let l=1-i;return 3*l*l*(e-t)+6*l*i*(r-e)+3*i*i*(o-r)}function Eu(i,t,e,r,o){let l=(i-t)/(o-t);for(let c=0;c<8;c++){let f=Vo(l,t,e,r,o)-i;if(Math.abs(f)<1e-10)break;let h=bu(l,t,e,r,o);if(Math.abs(h)<1e-10)break;l=Math.max(0,Math.min(1,l-f/h))}return l}var It=class{constructor(t,e,r,o){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=qe(e,this.TimeBufferType),this.values=qe(r,this.ValueBufferType),this.setInterpolation(o||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,r;if(e.toJSON!==this.toJSON)r=e.toJSON(t);else{r={name:t.name,times:qe(t.times,Array),values:qe(t.values,Array)};let o=t.getInterpolation();o!==t.DefaultInterpolation&&(r.interpolation=o),Ir(t.settings)&&(r.settings={inTangents:qe(t.settings.inTangents,Array),outTangents:qe(t.settings.outTangents,Array)})}return r.type=t.ValueTypeName,r}InterpolantFactoryMethodDiscrete(t){return new Oi(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Di(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ni(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Fi(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case En:e=this.InterpolantFactoryMethodDiscrete;break;case _i:e=this.InterpolantFactoryMethodLinear;break;case mi:e=this.InterpolantFactoryMethodSmooth;break;case zr:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let r="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(r);return ht("KeyframeTrack:",r),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return En;case this.InterpolantFactoryMethodLinear:return _i;case this.InterpolantFactoryMethodSmooth:return mi;case this.InterpolantFactoryMethodBezier:return zr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let r=0,o=e.length;r!==o;++r)e[r]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let r=0,o=e.length;r!==o;++r)e[r]*=t;Ir(this.settings)&&(mo(this.settings.inTangents,t),mo(this.settings.outTangents,t))}return this}trim(t,e){let r=this.times,o=r.length,l=0,c=o-1;for(;l!==o&&r[l]<t;)++l;for(;c!==-1&&r[c]>e;)--c;if(++c,l!==0||c!==o){l>=c&&(c=Math.max(c,1),l=c-1);let f=this.getValueSize();this.times=r.slice(l,c),this.values=this.values.slice(l*f,c*f)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(ot("KeyframeTrack: Invalid value size in track.",this),t=!1);let r=this.times,o=this.values,l=r.length;l===0&&(ot("KeyframeTrack: Track is empty.",this),t=!1);let c=null;for(let f=0;f!==l;f++){let h=r[f];if(typeof h=="number"&&isNaN(h)){ot("KeyframeTrack: Time is not a valid number.",this,f,h),t=!1;break}if(c!==null&&c>h){ot("KeyframeTrack: Out of order keys.",this,f,h,c),t=!1;break}c=h}if(o!==void 0&&Lc(o))for(let f=0,h=o.length;f!==h;++f){let p=o[f];if(isNaN(p)){ot("KeyframeTrack: Value is not a valid number.",this,f,p),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),r=this.getValueSize(),o=this.getInterpolation()===mi,l=t.length-1,c=1;for(let f=1;f<l;++f){let h=!1,p=t[f],m=t[f+1];if(p!==m&&(f!==1||p!==t[0]))if(o)h=!0;else{let y=f*r,x=y-r,v=y+r;for(let M=0;M!==r;++M){let E=e[y+M];if(E!==e[x+M]||E!==e[v+M]){h=!0;break}}}if(h){if(f!==c){t[c]=t[f];let y=f*r,x=c*r;for(let v=0;v!==r;++v)e[x+v]=e[y+v]}++c}}if(l>0){t[c]=t[l];for(let f=l*r,h=c*r,p=0;p!==r;++p)e[h+p]=e[f+p];++c}return c!==t.length?(this.times=t.slice(0,c),this.values=e.slice(0,c*r)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),r=this.constructor,o=new r(this.name,t,e);return o.createInterpolant=this.createInterpolant,Ir(this.settings)&&(o.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),o}};function mo(i,t){for(let e=0,r=i.length;e!==r;e+=2)i[e]*=t}It.prototype.ValueTypeName="";It.prototype.TimeBufferType=Float32Array;It.prototype.ValueBufferType=Float32Array;It.prototype.DefaultInterpolation=_i;var de=class extends It{constructor(t,e,r){super(t,e,r)}};de.prototype.ValueTypeName="bool";de.prototype.ValueBufferType=Array;de.prototype.DefaultInterpolation=En;de.prototype.InterpolantFactoryMethodLinear=void 0;de.prototype.InterpolantFactoryMethodSmooth=void 0;var Bi=class extends It{constructor(t,e,r,o){super(t,e,r,o)}};Bi.prototype.ValueTypeName="color";var Ui=class extends It{constructor(t,e,r,o){super(t,e,r,o)}};Ui.prototype.ValueTypeName="number";var ki=class extends fe{constructor(t,e,r,o){super(t,e,r,o)}interpolate_(t,e,r,o){let l=this.resultBuffer,c=this.sampleValues,f=this.valueSize,h=(r-e)/(o-e),p=t*f;for(let m=p+f;p!==m;p+=4)te.slerpFlat(l,0,c,p-f,c,p,h);return l}},On=class extends It{constructor(t,e,r,o){super(t,e,r,o)}InterpolantFactoryMethodLinear(t){return new ki(this.times,this.values,this.getValueSize(),t)}};On.prototype.ValueTypeName="quaternion";On.prototype.InterpolantFactoryMethodSmooth=void 0;var pe=class extends It{constructor(t,e,r){super(t,e,r)}};pe.prototype.ValueTypeName="string";pe.prototype.ValueBufferType=Array;pe.prototype.DefaultInterpolation=En;pe.prototype.InterpolantFactoryMethodLinear=void 0;pe.prototype.InterpolantFactoryMethodSmooth=void 0;var zi=class extends It{constructor(t,e,r,o){super(t,e,r,o)}};zi.prototype.ValueTypeName="vector";var Vi=class{constructor(t,e,r){let o=this,l=!1,c=0,f=0,h,p=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=r,this._abortController=null,this.itemStart=function(m){f++,l===!1&&o.onStart!==void 0&&o.onStart(m,c,f),l=!0},this.itemEnd=function(m){c++,o.onProgress!==void 0&&o.onProgress(m,c,f),c===f&&(l=!1,o.onLoad!==void 0&&o.onLoad())},this.itemError=function(m){o.onError!==void 0&&o.onError(m)},this.resolveURL=function(m){return m=m.normalize("NFC"),h?h(m):m},this.setURLModifier=function(m){return h=m,this},this.addHandler=function(m,y){return p.push(m,y),this},this.removeHandler=function(m){let y=p.indexOf(m);return y!==-1&&p.splice(y,2),this},this.getHandler=function(m){for(let y=0,x=p.length;y<x;y+=2){let v=p[y],M=p[y+1];if(v.global&&(v.lastIndex=0),v.test(m))return M}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ho=new Vi,Hi=class{constructor(t){this.manager=t!==void 0?t:Ho,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let r=this;return new Promise(function(o,l){r.load(t,o,e,l)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Hi.DEFAULT_MATERIAL_NAME="__DEFAULT";var hs="\\[\\]\\.:\\/",Tu=new RegExp("["+hs+"]","g"),fs="[^"+hs+"]",wu="[^"+hs.replace("\\.","")+"]",Au=/((?:WC+[\/:])*)/.source.replace("WC",fs),Cu=/(WCOD+)?/.source.replace("WCOD",wu),Pu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fs),Iu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fs),Ru=new RegExp("^"+Au+Cu+Pu+Iu+"$"),Lu=["material","materials","bones","map"],$r=class{constructor(t,e,r){let o=r||rt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,o)}getValue(t,e){this.bind();let r=this._targetGroup.nCachedObjects_,o=this._bindings[r];o!==void 0&&o.getValue(t,e)}setValue(t,e){let r=this._bindings;for(let o=this._targetGroup.nCachedObjects_,l=r.length;o!==l;++o)r[o].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,r=t.length;e!==r;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,r=t.length;e!==r;++e)t[e].unbind()}},rt=class i{constructor(t,e,r){this.path=e,this.parsedPath=r||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,r){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,r):new i(t,e,r)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Tu,"")}static parseTrackName(t){let e=Ru.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let r={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},o=r.nodeName&&r.nodeName.lastIndexOf(".");if(o!==void 0&&o!==-1){let l=r.nodeName.substring(o+1);Lu.indexOf(l)!==-1&&(r.nodeName=r.nodeName.substring(0,o),r.objectName=l)}if(r.propertyName===null||r.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return r}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let r=t.skeleton.getBoneByName(e);if(r!==void 0)return r}if(t.children){let r=function(l){for(let c=0;c<l.length;c++){let f=l[c];if(f.name===e||f.uuid===e)return f;let h=r(f.children);if(h)return h}return null},o=r(t.children);if(o)return o}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let r=this.resolvedProperty;for(let o=0,l=r.length;o!==l;++o)t[e++]=r[o]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let r=this.resolvedProperty;for(let o=0,l=r.length;o!==l;++o)r[o]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let r=this.resolvedProperty;for(let o=0,l=r.length;o!==l;++o)r[o]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let r=this.resolvedProperty;for(let o=0,l=r.length;o!==l;++o)r[o]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,r=e.objectName,o=e.propertyName,l=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){ht("PropertyBinding: No target node found for track: "+this.path+".");return}if(r){let p=e.objectIndex;switch(r){case"materials":if(!t.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let m=0;m<t.length;m++)if(t[m].name===p){p=m;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[r]===void 0){ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[r]}if(p!==void 0){if(t[p]===void 0){ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[p]}}let c=t[o];if(c===void 0){let p=e.nodeName;ot("PropertyBinding: Trying to update property for track: "+p+"."+o+" but it wasn't found.",t);return}let f=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?f=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(f=this.Versioning.MatrixWorldNeedsUpdate);let h=this.BindingType.Direct;if(l!==void 0){if(o==="morphTargetInfluences"){if(!t.geometry){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[l]!==void 0&&(l=t.morphTargetDictionary[l])}h=this.BindingType.ArrayElement,this.resolvedProperty=c,this.propertyIndex=l}else c.fromArray!==void 0&&c.toArray!==void 0?(h=this.BindingType.HasFromToArray,this.resolvedProperty=c):Array.isArray(c)?(h=this.BindingType.EntireArray,this.resolvedProperty=c):this.propertyName=o;this.getValue=this.GetterByBindingType[h],this.setValue=this.SetterByBindingTypeAndVersioning[h][f]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};rt.Composite=$r;rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};rt.prototype.GetterByBindingType=[rt.prototype._getValue_direct,rt.prototype._getValue_array,rt.prototype._getValue_arrayElement,rt.prototype._getValue_toArray];rt.prototype.SetterByBindingTypeAndVersioning=[[rt.prototype._setValue_direct,rt.prototype._setValue_direct_setNeedsUpdate,rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_array,rt.prototype._setValue_array_setNeedsUpdate,rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_arrayElement,rt.prototype._setValue_arrayElement_setNeedsUpdate,rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_fromArray,rt.prototype._setValue_fromArray_setNeedsUpdate,rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Wp=new Float32Array(1);var jr=class i{static{i.prototype.isMatrix2=!0}constructor(t,e,r,o){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,r,o)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let r=0;r<4;r++)this.elements[r]=t[r+e];return this}set(t,e,r,o){let l=this.elements;return l[0]=t,l[2]=e,l[1]=r,l[3]=o,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?ht("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");var ku=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,zu=`#ifdef USE_ALPHAHASH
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
#endif`,Vu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Hu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Xu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Wu=`#ifdef USE_AOMAP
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
#endif`,Yu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,qu=`#ifdef USE_BATCHING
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
#endif`,Zu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ju=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ku=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$u=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ju=`#ifdef USE_IRIDESCENCE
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
#endif`,Qu=`#ifdef USE_BUMPMAP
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
#endif`,th=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,eh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,nh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ih=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rh=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,sh=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,oh=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,ah=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,lh=`#define PI 3.141592653589793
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
} // validated`,ch=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,uh=`vec3 transformedNormal = objectNormal;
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
#endif`,hh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,fh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,dh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ph=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,mh="gl_FragColor = linearToOutputTexel( gl_FragColor );",gh=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,yh=`#ifdef USE_ENVMAP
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
#endif`,xh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,_h=`#ifdef USE_ENVMAP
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
#endif`,vh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Mh=`#ifdef USE_ENVMAP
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
#endif`,Sh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,bh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Eh=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Th=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,wh=`#ifdef USE_GRADIENTMAP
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
}`,Ah=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ch=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ph=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ih=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Rh=`#ifdef USE_ENVMAP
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
#endif`,Lh=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Nh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dh=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Oh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fh=`PhysicalMaterial material;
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
#endif`,Bh=`uniform sampler2D dfgLUT;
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
}`,Uh=`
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
#endif`,kh=`#if defined( RE_IndirectDiffuse )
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
#endif`,zh=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Vh=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,Hh=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Gh=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xh=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wh=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Yh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,qh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Zh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Jh=`#if defined( USE_POINTS_UV )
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
#endif`,Kh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,$h=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,jh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Qh=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,tf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ef=`#ifdef USE_MORPHTARGETS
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
#endif`,nf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,sf=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,of=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,af=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,cf=`#ifdef USE_NORMALMAP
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
#endif`,uf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,hf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ff=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,df=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,pf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,mf=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,gf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,yf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,xf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_f=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,vf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Mf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Sf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,bf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ef=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Tf=`float getShadowMask() {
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
}`,wf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Af=`#ifdef USE_SKINNING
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
#endif`,Cf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Pf=`#ifdef USE_SKINNING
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
#endif`,If=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Rf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Lf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Nf=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Df=`#ifdef USE_TRANSMISSION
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
#endif`,Of=`#ifdef USE_TRANSMISSION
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
#endif`,Ff=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Bf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Uf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,kf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,zf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Vf=`uniform sampler2D t2D;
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
}`,Hf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gf=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Xf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Wf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yf=`#include <common>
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
}`,qf=`#if DEPTH_PACKING == 3200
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
}`,Zf=`#define DISTANCE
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
}`,Jf=`#define DISTANCE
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
}`,Kf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,$f=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jf=`uniform float scale;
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
}`,Qf=`uniform vec3 diffuse;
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
}`,td=`#include <common>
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
}`,ed=`uniform vec3 diffuse;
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
}`,nd=`#define LAMBERT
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
}`,id=`#define LAMBERT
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
}`,rd=`#define MATCAP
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
}`,sd=`#define MATCAP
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
}`,od=`#define NORMAL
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
}`,ad=`#define NORMAL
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
}`,ld=`#define PHONG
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
}`,cd=`#define PHONG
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
}`,ud=`#define STANDARD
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
}`,hd=`#define STANDARD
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
}`,fd=`#define TOON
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
}`,dd=`#define TOON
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
}`,pd=`uniform float size;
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
}`,md=`uniform vec3 diffuse;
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
}`,gd=`#include <common>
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
}`,yd=`uniform vec3 color;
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
}`,xd=`uniform float rotation;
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
}`,_d=`uniform vec3 diffuse;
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
}`,j={alphahash_fragment:ku,alphahash_pars_fragment:zu,alphamap_fragment:Vu,alphamap_pars_fragment:Hu,alphatest_fragment:Gu,alphatest_pars_fragment:Xu,aomap_fragment:Wu,aomap_pars_fragment:Yu,batching_pars_vertex:qu,batching_vertex:Zu,begin_vertex:Ju,beginnormal_vertex:Ku,bsdfs:$u,iridescence_fragment:ju,bumpmap_pars_fragment:Qu,clipping_planes_fragment:th,clipping_planes_pars_fragment:eh,clipping_planes_pars_vertex:nh,clipping_planes_vertex:ih,color_fragment:rh,color_pars_fragment:sh,color_pars_vertex:oh,color_vertex:ah,common:lh,cube_uv_reflection_fragment:ch,defaultnormal_vertex:uh,displacementmap_pars_vertex:hh,displacementmap_vertex:fh,emissivemap_fragment:dh,emissivemap_pars_fragment:ph,colorspace_fragment:mh,colorspace_pars_fragment:gh,envmap_fragment:yh,envmap_common_pars_fragment:xh,envmap_pars_fragment:_h,envmap_pars_vertex:vh,envmap_physical_pars_fragment:Rh,envmap_vertex:Mh,fog_vertex:Sh,fog_pars_vertex:bh,fog_fragment:Eh,fog_pars_fragment:Th,gradientmap_pars_fragment:wh,lightmap_pars_fragment:Ah,lights_lambert_fragment:Ch,lights_lambert_pars_fragment:Ph,lights_pars_begin:Ih,lights_toon_fragment:Lh,lights_toon_pars_fragment:Nh,lights_phong_fragment:Dh,lights_phong_pars_fragment:Oh,lights_physical_fragment:Fh,lights_physical_pars_fragment:Bh,lights_fragment_begin:Uh,lights_fragment_maps:kh,lights_fragment_end:zh,lightprobes_pars_fragment:Vh,logdepthbuf_fragment:Hh,logdepthbuf_pars_fragment:Gh,logdepthbuf_pars_vertex:Xh,logdepthbuf_vertex:Wh,map_fragment:Yh,map_pars_fragment:qh,map_particle_fragment:Zh,map_particle_pars_fragment:Jh,metalnessmap_fragment:Kh,metalnessmap_pars_fragment:$h,morphinstance_vertex:jh,morphcolor_vertex:Qh,morphnormal_vertex:tf,morphtarget_pars_vertex:ef,morphtarget_vertex:nf,normal_fragment_begin:rf,normal_fragment_maps:sf,normal_pars_fragment:of,normal_pars_vertex:af,normal_vertex:lf,normalmap_pars_fragment:cf,clearcoat_normal_fragment_begin:uf,clearcoat_normal_fragment_maps:hf,clearcoat_pars_fragment:ff,iridescence_pars_fragment:df,opaque_fragment:pf,packing:mf,premultiplied_alpha_fragment:gf,project_vertex:yf,dithering_fragment:xf,dithering_pars_fragment:_f,roughnessmap_fragment:vf,roughnessmap_pars_fragment:Mf,shadowmap_pars_fragment:Sf,shadowmap_pars_vertex:bf,shadowmap_vertex:Ef,shadowmask_pars_fragment:Tf,skinbase_vertex:wf,skinning_pars_vertex:Af,skinning_vertex:Cf,skinnormal_vertex:Pf,specularmap_fragment:If,specularmap_pars_fragment:Rf,tonemapping_fragment:Lf,tonemapping_pars_fragment:Nf,transmission_fragment:Df,transmission_pars_fragment:Of,uv_pars_fragment:Ff,uv_pars_vertex:Bf,uv_vertex:Uf,worldpos_vertex:kf,background_vert:zf,background_frag:Vf,backgroundCube_vert:Hf,backgroundCube_frag:Gf,cube_vert:Xf,cube_frag:Wf,depth_vert:Yf,depth_frag:qf,distance_vert:Zf,distance_frag:Jf,equirect_vert:Kf,equirect_frag:$f,linedashed_vert:jf,linedashed_frag:Qf,meshbasic_vert:td,meshbasic_frag:ed,meshlambert_vert:nd,meshlambert_frag:id,meshmatcap_vert:rd,meshmatcap_frag:sd,meshnormal_vert:od,meshnormal_frag:ad,meshphong_vert:ld,meshphong_frag:cd,meshphysical_vert:ud,meshphysical_frag:hd,meshtoon_vert:fd,meshtoon_frag:dd,points_vert:pd,points_frag:md,shadow_vert:gd,shadow_frag:yd,sprite_vert:xd,sprite_frag:_d},k={common:{diffuse:{value:new ut(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new W}},envmap:{envMap:{value:null},envMapRotation:{value:new W},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new W}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new W}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new W},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new W},normalScale:{value:new z(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new W},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new W}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new W}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new W}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ut(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new w},probesMax:{value:new w},probesResolution:{value:new w}},points:{diffuse:{value:new ut(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0},uvTransform:{value:new W}},sprite:{diffuse:{value:new ut(16777215)},opacity:{value:1},center:{value:new z(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}}},Go={basic:{uniforms:bt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.fog]),vertexShader:j.meshbasic_vert,fragmentShader:j.meshbasic_frag},lambert:{uniforms:bt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.fog,k.lights,{emissive:{value:new ut(0)},envMapIntensity:{value:1}}]),vertexShader:j.meshlambert_vert,fragmentShader:j.meshlambert_frag},phong:{uniforms:bt([k.common,k.specularmap,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.fog,k.lights,{emissive:{value:new ut(0)},specular:{value:new ut(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:j.meshphong_vert,fragmentShader:j.meshphong_frag},standard:{uniforms:bt([k.common,k.envmap,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.roughnessmap,k.metalnessmap,k.fog,k.lights,{emissive:{value:new ut(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:j.meshphysical_vert,fragmentShader:j.meshphysical_frag},toon:{uniforms:bt([k.common,k.aomap,k.lightmap,k.emissivemap,k.bumpmap,k.normalmap,k.displacementmap,k.gradientmap,k.fog,k.lights,{emissive:{value:new ut(0)}}]),vertexShader:j.meshtoon_vert,fragmentShader:j.meshtoon_frag},matcap:{uniforms:bt([k.common,k.bumpmap,k.normalmap,k.displacementmap,k.fog,{matcap:{value:null}}]),vertexShader:j.meshmatcap_vert,fragmentShader:j.meshmatcap_frag},points:{uniforms:bt([k.points,k.fog]),vertexShader:j.points_vert,fragmentShader:j.points_frag},dashed:{uniforms:bt([k.common,k.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:j.linedashed_vert,fragmentShader:j.linedashed_frag},depth:{uniforms:bt([k.common,k.displacementmap]),vertexShader:j.depth_vert,fragmentShader:j.depth_frag},normal:{uniforms:bt([k.common,k.bumpmap,k.normalmap,k.displacementmap,{opacity:{value:1}}]),vertexShader:j.meshnormal_vert,fragmentShader:j.meshnormal_frag},sprite:{uniforms:bt([k.sprite,k.fog]),vertexShader:j.sprite_vert,fragmentShader:j.sprite_frag},background:{uniforms:{uvTransform:{value:new W},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:j.background_vert,fragmentShader:j.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new W}},vertexShader:j.backgroundCube_vert,fragmentShader:j.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:j.cube_vert,fragmentShader:j.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:j.equirect_vert,fragmentShader:j.equirect_frag},distance:{uniforms:bt([k.common,k.displacementmap,{referencePosition:{value:new w},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:j.distance_vert,fragmentShader:j.distance_frag},shadow:{uniforms:bt([k.lights,k.fog,{color:{value:new ut(0)},opacity:{value:1}}]),vertexShader:j.shadow_vert,fragmentShader:j.shadow_frag}};Go.physical={uniforms:bt([Go.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new W},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new W},clearcoatNormalScale:{value:new z(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new W},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new W},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new W},sheen:{value:0},sheenColor:{value:new ut(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new W},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new W},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new W},transmissionSamplerSize:{value:new z},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new W},attenuationDistance:{value:0},attenuationColor:{value:new ut(0)},specularColor:{value:new ut(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new W},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new W},anisotropyVector:{value:new z},anisotropyMap:{value:null},anisotropyMapTransform:{value:new W}}]),vertexShader:j.meshphysical_vert,fragmentShader:j.meshphysical_frag};var vd=new W;vd.set(-1,0,0,0,1,0,0,0,1);var U_={[ts]:"LINEAR_TONE_MAPPING",[es]:"REINHARD_TONE_MAPPING",[ns]:"CINEON_TONE_MAPPING",[is]:"ACES_FILMIC_TONE_MAPPING",[ss]:"AGX_TONE_MAPPING",[os]:"NEUTRAL_TONE_MAPPING",[rs]:"CUSTOM_TONE_MAPPING"};var k_=new Float32Array(16),z_=new Float32Array(9),V_=new Float32Array(4);var H_={[ts]:"Linear",[es]:"Reinhard",[ns]:"Cineon",[is]:"ACESFilmic",[ss]:"AgX",[os]:"Neutral",[rs]:"Custom"};var G_={[go]:"SHADOWMAP_TYPE_PCF",[yo]:"SHADOWMAP_TYPE_VSM"};var X_={[To]:"ENVMAP_TYPE_CUBE",[ls]:"ENVMAP_TYPE_CUBE",[wo]:"ENVMAP_TYPE_CUBE_UV"};var W_={[ls]:"ENVMAP_MODE_REFRACTION"};var Y_={[Qr]:"ENVMAP_BLENDING_MULTIPLY",[bo]:"ENVMAP_BLENDING_MIX",[Eo]:"ENVMAP_BLENDING_ADD"};var Md=new W;Md.set(-1,0,0,0,1,0,0,0,1);var q_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);var Sd=new WeakMap;function Ot(i){return i?Sd.get(i)||i.attributes.position:void 0}function Xo(i){let t=i.clone(),e=Ot(i);return t.setAttribute("position",e.clone()),t}var ds=new WeakMap,bd=0;function ps(i){return i?(ds.has(i)||ds.set(i,++bd),ds.get(i)):null}function Wo(i){return i&&[ps(i),ps(i.array),i.count,i.version??i.data?.version]}function Yo(i,t=i.userData.bodyId){let e=i.geometry;return JSON.stringify([t,ps(e),Wo(Ot(e)),Wo(e.index),i.matrixWorld.elements])}function qo({budget:i=16*1024*1024,limit:t=384,isolated:e=!1}={}){let r=new Map,o={},l={},c=0;function f(h,p,m,y,x=!1){let v=h+"|"+p,M=r.get(v);if(M)o[h]=(o[h]||0)+1,r.delete(v),r.set(v,M);else{l[h]=(l[h]||0)+1;let E=m(),T=256+2*v.length+y(E);if(T>i||!Number.isFinite(T)||!t)return E;for(M={value:E,size:T},r.set(v,M),c+=T;c>i||r.size>t;){let I=r.keys().next().value;c-=r.get(I).size,r.delete(I)}}return x&&!e?structuredClone(M.value):M.value}return{memo:f,stats:()=>({hits:{...o},misses:{...l},bytes:c,count:r.size}),clear(){r.clear(),c=0}}}function Zo(i,t){let e=new Map,r=2e-4;for(let{a:c,b:f,sourceId:h}of i){let p=e.get(h)||{min:1/0,max:-1/0};p.min=Math.min(p.min,c[0],f[0]),p.max=Math.max(p.max,c[0],f[0]),r=Math.max(r,t*(Math.abs(c[0]-f[0])+2)),e.set(h,p)}let o=[],l=-1/0;for(let c of[...e.values()].sort((f,h)=>f.min-h.min))c.min>l+r&&o.push([]),l=Math.max(l,c.max),c.band=o.at(-1);for(let c of i)e.get(c.sourceId).band.push(c);return o}var Td=Kn(Wi(),1);function yt(i){return i.frame?Object.fromEntries(["u","v","n"].map(t=>[t,new w(...i.frame[t])])):i.plane==="XZ"?{u:new w(1,0,0),v:new w(0,0,-1),n:new w(0,1,0)}:i.plane==="YZ"?{u:new w(0,0,-1),v:new w(0,1,0),n:new w(1,0,0)}:{u:new w(1,0,0),v:new w(0,1,0),n:new w(0,0,1)}}function Fn(i){if(!i||["u","v","n"].some(o=>!Array.isArray(i[o])||i[o].length!==3||i[o].some(l=>!Number.isFinite(l))))throw Error("\u4F5C\u56F3\u5E73\u9762\u304C\u4E0D\u6B63\u3067\u3059");let{u:t,v:e,n:r}=yt({frame:i});if([t,e,r].some(o=>Math.abs(o.length()-1)>1e-5)||t.clone().cross(e).distanceTo(r)>1e-5)throw Error("\u4F5C\u56F3\u5E73\u9762\u306E\u8EF8\u304C\u4E0D\u6B63\u3067\u3059")}function Jo(i){let t=yt(i);return new lt().makeBasis(t.u,t.v,t.n)}function Ko(i){if(i.length>128){let t=e=>Math.max(e[0].Y,e[1].Y,e[2].Y);i.sort((e,r)=>t(e)-t(r))}return i}function $o(i,t=i){let e=yt(i),r=yt(t),o=i.angle*Math.PI/180,l=new w(i.x,i.y,i.z),c=e.u.multiplyScalar(Math.cos(o)).addScaledVector(e.v,Math.sin(o));return{center:[l.dot(r.u),l.dot(r.v)],major:i.width/2,minor:i.height/2,angle:Math.atan2(c.dot(r.v),c.dot(r.u))}}function Yi(i){return 4*Math.ceil(Math.max(128,Math.PI/Math.acos(1-Math.min(.005/i,1)))/4)}function ms(i){return i&&Array.isArray(i.center)&&i.center.length===2&&i.center.every(t=>Number.isFinite(t)&&Math.abs(t)<=25e3)&&Number.isFinite(i.major)&&Number.isFinite(i.minor)&&i.major>=i.minor&&i.minor>0&&i.major<=25e3&&Number.isFinite(i.angle)}function jo(i,t){if(!i?.length||t.length<3)return null;for(let e of i){if(!ms(e)||t.length!==Yi(e.major))continue;let r=Math.cos(e.angle),o=Math.sin(e.angle),l=2*Math.PI/t.length,c=t[0][0]-e.center[0],f=t[0][1]-e.center[1],h=Math.round(Math.atan2((f*r-c*o)/e.minor,(c*r+f*o)/e.major)/l);for(let p of[1,-1])if(t.every(([m,y],x)=>{let v=(h+p*x)*l,M=e.major*Math.cos(v),E=e.minor*Math.sin(v);return Math.hypot(m-e.center[0]-M*r+E*o,y-e.center[1]-M*o-E*r)<1e-8}))return{...e,sign:p}}return null}var Qo=new WeakMap;function gs(i){i.updateWorldMatrix(!0,!1);let t=Ot(i.geometry);if(!t?.count)return null;let e=Qo.get(t);return(!e||e.version!==t.version||e.array!==t.array)&&(e={version:t.version,array:t.array,box:new Vt().setFromBufferAttribute(t)},Qo.set(t,e)),e.box.clone().applyMatrix4(i.matrixWorld)}function ys(i,t,e){if(!i||i.isEmpty())return!0;let{min:r,max:o}=i,l=t.x*(t.x>=0?r.x:o.x)+t.y*(t.y>=0?r.y:o.y)+t.z*(t.z>=0?r.z:o.z),c=t.x*(t.x>=0?o.x:r.x)+t.y*(t.y>=0?o.y:r.y)+t.z*(t.z>=0?o.z:r.z),f=1e-4+3e-7*Math.max(1,Math.abs(r.x),Math.abs(r.y),Math.abs(r.z),Math.abs(o.x),Math.abs(o.y),Math.abs(o.z));return!(l>e+f||c<e-f)}var ta=Object.freeze({version:1,zero:1e-9,topology:1e-7,contact:1e-6,angular:1e-6,relativeVolume:1e-8,minVolume:1e-8,microMax:.01,microMin:1e-5}),lv=Object.freeze([0,ta.contact]);function wd(i,t){let e=i.points,r=t==="start"?0:e.length-1,o=e[r],l=e[t==="start"?1:r-1],c=t==="start"?l[0]-o[0]:o[0]-l[0],f=t==="start"?l[1]-o[1]:o[1]-l[1],h=Math.hypot(c,f);return{point:o,angle:i.tangents?.[t]??Math.atan2(f,c)*180/Math.PI,length:h,handleLength:i.tangentLengths?.[t]??h/3}}function Ad(i){let t=new en(i.points.map(l=>new w(...l,0)),!!i.closed,"centripetal");if(i.closed||!["start","end"].some(l=>Number.isFinite(i.tangents?.[l])||Number.isFinite(i.tangentLengths?.[l])))return t;let e=i.points.length-1,r={};for(let l of["start","end"])if(Number.isFinite(i.tangents?.[l])||Number.isFinite(i.tangentLengths?.[l])){let{angle:c,handleLength:f}=wd(i,l),h=c*Math.PI/180,p=i.points,m=l==="start"?new w(p[1][0]-p[0][0],p[1][1]-p[0][1],0):new w(p.at(-1)[0]-p.at(-2)[0],p.at(-1)[1]-p.at(-2)[1],0);r[l]=new w(Math.cos(h)*f*3,Math.sin(h)*f*3,0).sub(m)}let o=new St;return o.getPoint=(l,c=new w)=>{t.getPoint(l,c);let f=l*e;if(r.start&&f<=1&&c.addScaledVector(r.start,f*(1-f)*(1-f)),r.end&&f>=e-1){let h=f-(e-1);c.addScaledVector(r.end,h*h*(h-1))}return c},o}function na(i){return i.points.length<2?i.points.map(t=>[...t]):Ad(i).getPoints(Math.max(32,i.points.length*16)).map(t=>[t.x,t.y])}var me=Kn(Wi(),1),mt=1e-6,qi=1e5,on=(i,t)=>i[0]*t[1]-i[1]*t[0],ne=(i,t)=>[i[0]-t[0],i[1]-t[1]],Pe=(i,t)=>i[0]*t[0]+i[1]*t[1],xs=i=>i.reduce((t,e,r)=>t+on(e,i[(r+1)%i.length]),0)/2;function Cd(i,t){let e=!1;for(let r=0,o=t.length-1;r<t.length;o=r++){let l=t[r],c=t[o];l[1]>i[1]!=c[1]>i[1]&&i[0]<(c[0]-l[0])*(i[1]-l[1])/(c[1]-l[1])+l[0]&&(e=!e)}return e}function _s(i){if(i.frame){let t=yt(i),e=new w(i.x,i.y,i.z);return{u:e.dot(t.u),v:e.dot(t.v),offset:e.dot(t.n)}}return i.plane==="XY"?{u:i.x,v:i.y,offset:i.z}:i.plane==="XZ"?{u:i.x,v:-i.z,offset:i.y}:{u:-i.z,v:i.y,offset:i.x}}function Pd(i){if(i.profile==="point"){let c=_s(i);return[[c.u,c.v]]}let t=[];if(i.profile==="polyline"){let c=i.points.map(f=>[...f]);return i.closed&&c.push([...c[0]]),c}if(i.profile==="spline")return na(i);if(i.profile==="line")t.push([-i.width/2,0],[i.width/2,0]);else if(i.profile==="rect")t.push([-i.width/2,-i.height/2],[i.width/2,-i.height/2],[i.width/2,i.height/2],[-i.width/2,i.height/2],[-i.width/2,-i.height/2]);else if(i.profile==="ellipse"){let c=Yi(i.width/2);for(let f=0;f<c;f++){let h=2*Math.PI*f/c;t.push([Math.cos(h)*i.width/2,Math.sin(h)*i.height/2])}t.push(t[0])}else if(i.profile==="circle")for(let c=0;c<=128;c++)t.push([Math.cos(c*Math.PI/64)*i.diameter/2,Math.sin(c*Math.PI/64)*i.diameter/2]);let e=i.angle*Math.PI/180,r=Math.cos(e),o=Math.sin(e),l=_s(i);return t.map(([c,f])=>[l.u+c*r-f*o,l.v+c*o+f*r])}var vs=i=>Math.round(i[0]/mt)+","+Math.round(i[1]/mt),ia=(i,t)=>[i.a[0]+(i.b[0]-i.a[0])*t,i.a[1]+(i.b[1]-i.a[1])*t];function Id(i,t){let e=ne(i.b,i.a),r=ne(t.b,t.a),o=ne(t.a,i.a),l=on(e,r);if(Math.abs(l)>1e-10){let c=on(o,r)/l,f=on(o,e)/l;c>=-mt&&c<=1+mt&&f>=-mt&&f<=1+mt&&(i.ts.push(Math.max(0,Math.min(1,c))),t.ts.push(Math.max(0,Math.min(1,f))))}else if(Math.abs(on(o,e))<mt*Math.sqrt(Pe(e,e))){for(let c of[t.a,t.b]){let f=Pe(ne(c,i.a),e)/Pe(e,e);f>0&&f<1&&i.ts.push(f)}for(let c of[i.a,i.b]){let f=Pe(ne(c,t.a),r)/Pe(r,r);f>0&&f<1&&t.ts.push(f)}}}function Rd(i){let t=i.map(m=>({...m,ts:[0,1],minX:Math.min(m.a[0],m.b[0]),maxX:Math.max(m.a[0],m.b[0]),minY:Math.min(m.a[1],m.b[1]),maxY:Math.max(m.a[1],m.b[1])})).sort((m,y)=>m.minX-y.minX),e=[];for(let m of t){e=e.filter(y=>y.maxX>=m.minX-mt);for(let y of e)y.maxY>=m.minY-mt&&y.minY<=m.maxY+mt&&Id(y,m);e.push(m)}let r=new Map,o=new Map,l=m=>{let y=vs(m);return r.has(y)||r.set(y,{key:y,p:m,neighbors:new Set}),r.get(y)};for(let m of t){m.ts.sort((y,x)=>y-x);for(let y=1;y<m.ts.length;y++){let x=l(ia(m,m.ts[y-1])),v=l(ia(m,m.ts[y]));if(x.key===v.key)continue;let M=[x.key,v.key].sort().join("|");o.has(M)||(o.set(M,[x,v]),x.neighbors.add(v),v.neighbors.add(x))}}let c=0,f=[];for(let m of r.values()){if(m.disc)continue;m.disc=m.low=++c;let y=[{n:m,parent:null,next:[...m.neighbors],i:0}];for(;y.length;){let x=y.at(-1);if(x.i<x.next.length){let v=x.next[x.i++];if(v===x.parent)continue;v.disc?x.n.low=Math.min(x.n.low,v.disc):(v.disc=v.low=++c,y.push({n:v,parent:x.n,next:[...v.neighbors],i:0}))}else y.pop(),x.parent&&(x.parent.low=Math.min(x.parent.low,x.n.low),x.n.low>x.parent.disc&&f.push([x.n,x.parent]))}}for(let[m,y]of f)m.neighbors.delete(y),y.neighbors.delete(m);for(let m of r.values())m.order=[...m.neighbors].sort((y,x)=>Math.atan2(y.p[1]-m.p[1],y.p[0]-m.p[0])-Math.atan2(x.p[1]-m.p[1],x.p[0]-m.p[0]));let h=new Set,p=[];for(let m of r.values())for(let y of m.order){let x=m,v=y,M=[],E=m.key+">"+y.key;if(!h.has(E)){for(let T=0;T<o.size*2+2;T++){let I=x.key+">"+v.key;if(h.has(I))break;h.add(I),M.push(x.p);let N=v.order,C=N.indexOf(x),P=N[(C-1+N.length)%N.length];if(x=v,v=P,x===m&&v===y)break}x===m&&v===y&&M.length>=3&&xs(M)>1e-7&&p.push(M)}}return p}function Ld(i){let t=i[0],e=i[1],r=ne(e,t),o=Math.hypot(...r),l=Math.min(o*1e-5,1e-4);return[(t[0]+e[0])/2-r[1]/o*l,(t[1]+e[1])/2+r[0]/o*l]}function Nd(i){let t=2166136261;for(let e=0;e<i.length;e++)t=Math.imul(t^i.charCodeAt(e),16777619);return(t>>>0).toString(36)}function ra(i){let t=i.map(vs),e=t.reduce((r,o,l)=>o<t[r]?l:r,0);return[...t.slice(e),...t.slice(0,e)].join(";")}function Dd(i){let t=new Set,e=!1;for(let h of i)for(let p of h){let m=vs(p);t.has(m)&&(e=!0),t.add(m)}if(!e)return i;let r=new Map,o=i.map(h=>{let p=h.map(m=>{let y=Math.round(m[0]*qi),x=Math.round(m[1]*qi);return r.set(y+","+x,m),{X:y,Y:x}});return me.default.Clipper.Orientation(p)||p.reverse(),p}),l=new me.default.Clipper;l.StrictlySimple=!0,l.PreserveCollinear=!0,l.AddPaths(o,me.default.PolyType.ptSubject,!0);let c=new me.default.PolyTree;l.Execute(me.default.ClipType.ctUnion,c,me.default.PolyFillType.pftNonZero,me.default.PolyFillType.pftNonZero);let f=[];for(let h=c.GetFirst();h;h=h.GetNext())h.IsHole()||f.push(h.Contour().map(({X:p,Y:m})=>r.get(p+","+m)||[p/qi,m/qi]));return f}function aa(i,t=!1){let e=new Map;for(let r of i){if(r.kind!=="sketch"||r.construction)continue;let o=yt(r),l=_s(r),c=o.n.clone(),f=c.toArray(),h=f.reduce((M,E,T)=>Math.abs(E)>Math.abs(f[M])?T:M,0);f[h]<0&&c.negate();let p=l.offset*o.n.dot(c),m=c.toArray().map(M=>Math.round(M/mt)).join(",")+":"+Math.round(p/mt);if(!e.has(m)){let M="CUSTOM",E;for(let T of["XY","XZ","YZ"])yt({plane:T}).n.distanceTo(c)<mt&&(M=T);if(M==="CUSTOM"){let T=Math.abs(c.z)<.9?new w(0,0,1):new w(0,1,0),I=T.cross(c).normalize(),N=c.clone().cross(I);E={u:I.toArray(),v:N.toArray(),n:c.toArray()}}e.set(m,{plane:M,frame:E,offset:p,segments:[],sourceIds:[]})}if(!t)continue;let y=e.get(m),x=yt(y),v=Pd(r).map(([M,E])=>{let T=o.u.clone().multiplyScalar(M).addScaledVector(o.v,E).addScaledVector(o.n,l.offset);return[T.dot(x.u),T.dot(x.v)]});r.profile==="ellipse"&&(y.ellipses??=[]).push($o(r,y)),y.sourceIds.push(r.id);for(let M=1;M<v.length;M++)Math.hypot(...ne(v[M],v[M-1]))>mt&&y.segments.push({a:v[M-1],b:v[M],sourceId:r.id})}return e}function la(i,t){let e=new Set(i.filter(o=>o.textOutline?.hole===!0&&typeof o.textOutline.id=="string").map(o=>o.id)),r=[];for(let[o,l]of aa(i,!0)){if(l.segments.length>2e4)throw Error("\u30B9\u30B1\u30C3\u30C1\u304C\u8907\u96D1\u3059\u304E\u307E\u3059\u3002\u7DDA\u306E\u6570\u3092\u6E1B\u3089\u3057\u3066\u304F\u3060\u3055\u3044\u3002");if(!t){r.push(...sa(o,l,e));continue}for(let c of Zo(l.segments,mt)){let f=JSON.stringify([o,l.plane,l.frame,l.offset,l.ellipses,c,[...e]]),h=t.memo("band",f,()=>sa(o,{...l,segments:c},e),p=>p.reduce((m,y)=>m+Zi(y),0),!0);r.push(...h)}}return r}function Zi(i){return 512+96*(i.outer.length+i.holes.reduce((t,e)=>t+e.length,0))+32*(i.sourceIds?.length||0)+32*(i.overlapTargets?.length||0)+(i.overlapSource?Zi(i.overlapSource):0)}function sa(i,t,e){let r=[],l=Rd(t.segments).map(c=>({outer:c,holes:[],area:xs(c),parent:null}));for(let c of l){let f=Ld(c.outer),h=l.filter(p=>p.area>c.area+mt&&Cd(f,p.outer));h.length&&(c.parent=h.sort((p,m)=>p.area-m.area)[0],c.parent.holes.push(c.outer))}for(let c of l){c.holes=Dd(c.holes);let f=[],h=(m,y)=>{let x=jo(t.ellipses,m);if(!x)return y;let{center:v,major:M,minor:E,angle:T}=x;return f.push({center:v,major:M,minor:E,angle:T}),Math.PI*M*E},p=h(c.outer,c.area)-c.holes.reduce((m,y)=>m+h(y,Math.abs(xs(y))),0);if(!(p<1e-6)){if(e.size){let m=oa({outer:c.outer,holes:[]},t.segments);if(m.length&&m.every(y=>e.has(y)))continue}r.push({id:i+":"+Nd(ra(c.outer)+c.holes.map(ra).sort().join("/")),plane:t.plane,frame:t.frame,offset:t.offset,outer:c.outer,holes:c.holes,area:p,...f.length?{ellipses:f}:{},sourceIds:oa(c,t.segments)})}}return r}function Od(i){if(!i||!["XY","XZ","YZ","CUSTOM"].includes(i.plane)||!Number.isFinite(i.offset)||Math.abs(i.offset)>1e4||!Array.isArray(i.outer)||!Array.isArray(i.holes)||i.holes.length>150)throw Error("\u9818\u57DF\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(i.ellipses!==void 0&&(!Array.isArray(i.ellipses)||i.ellipses.length>151||!i.ellipses.every(ms)))throw Error("\u6955\u5186\u306E\u8F2A\u90ED\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");i.plane==="CUSTOM"&&Fn(i.frame);let t=0;for(let e of[i.outer,...i.holes])if(!Array.isArray(e)||e.length<3||(t+=e.length)>2e4||e.some(r=>!Array.isArray(r)||r.length!==2||r.some(o=>!Number.isFinite(o)||Math.abs(o)>25e3)))throw Error("\u8F2A\u90ED\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");return i}function Fd(i){let t=new nn(i.outer.map(e=>new z(...e)));for(let e of i.holes)t.holes.push(new Ae(e.map(r=>new z(...r))));return t}function Bd(i,t){if(t.frame){let e=yt(t);return i.applyMatrix4(Jo(t)),i.translate(...e.n.multiplyScalar(t.offset).toArray()),i}return t.plane==="XZ"&&i.rotateX(-Math.PI/2),t.plane==="YZ"&&i.rotateY(Math.PI/2),t.plane==="XY"?i.translate(0,0,t.offset):t.plane==="XZ"?i.translate(0,t.offset,0):i.translate(t.offset,0,0),i}function ca(i){return Od(i),Bd(new Dn(Fd(i)),i)}function oa(i,t){let e=new Set;for(let r of[i.outer,...i.holes])for(let o=0;o<r.length;o++){let l=r[o],c=r[(o+1)%r.length],f=[(l[0]+c[0])/2,(l[1]+c[1])/2];for(let h of t){let p=ne(h.b,h.a),m=ne(f,h.a),y=Pe(p,p),x=Pe(m,p)/y;x>=-mt&&x<=1+mt&&Math.abs(on(m,p))<=mt*Math.sqrt(y)&&e.add(h.sourceId)}}return[...e].sort()}var ct=Kn(Wi(),1);function Ji(i,t,{precision:e=!1}={}){let r=t.normal,o=new w(Math.abs(r.x)<.9?1:0,Math.abs(r.x)<.9?0:1,0);o.addScaledVector(r,-o.dot(r)).normalize();let l=r.clone().cross(o),c=[],f=new Map,h=new Set,p=1e-5;function m(C){let P=new w(...C),O=new z(P.dot(o),P.dot(l)),U=Math.floor(O.x/p),F=Math.floor(O.y/p),D=-1,V=p*p;for(let tt=-1;tt<=1;tt++)for(let G=-1;G<=1;G++)for(let Q of f.get(U+tt+","+(F+G))||[]){let X=c[Q].p.distanceToSquared(O);X<=V&&(D=Q,V=X)}if(D>=0)return D;let J=c.length,Y=U+","+F;return c.push({p:O,links:new Set}),f.has(Y)||f.set(Y,[]),f.get(Y).push(J),J}for(let C=0;C<i.length;C+=6){let P=m(i.slice(C,C+3)),O=m(i.slice(C+3,C+6)),U=Math.min(P,O)+","+Math.max(P,O);P===O||h.has(U)||(h.add(U),c[P].links.add(O),c[O].links.add(P))}let y=c.flatMap((C,P)=>C.links.size<2?[P]:[]);for(;y.length;){let C=y.pop(),P=c[C];if(!(P.links.size>1)){for(let O of P.links)c[O].links.delete(C),c[O].links.size===1&&y.push(O);P.links.clear()}}let x=c.map(C=>[...C.links].sort((P,O)=>Math.atan2(c[P].p.y-C.p.y,c[P].p.x-C.p.x)-Math.atan2(c[O].p.y-C.p.y,c[O].p.x-C.p.x))),v=new Set,M=[];for(let C=0;C<c.length;C++)for(let P of x[C]){if(v.has(C+","+P))continue;let O=C,U=P,F=!1,D=[];for(let G=0;G<=h.size*2;G++){let Q=O+","+U;if(v.has(Q)){F=O===C&&U===P;break}v.add(Q),D.push(c[O].p);let X=x[U],pt=X.indexOf(O),xt=X[(pt+X.length-1)%X.length];O=U,U=xt}let V=Dt.area(D);if(!F||D.length<3||V<=1e-12)continue;let J=Dt.triangulateShape(D,[]),Y=null,tt=0;for(let[G,Q,X]of J){let pt=Math.abs((D[Q].x-D[G].x)*(D[X].y-D[G].y)-(D[Q].y-D[G].y)*(D[X].x-D[G].x));pt>tt&&(tt=pt,Y=D[G].clone().add(D[Q]).add(D[X]).multiplyScalar(1/3))}Y&&M.push({points:D,area:V,sample:Y})}let E=(C,P)=>{let O=!1;for(let U=0,F=P.length-1;U<P.length;F=U++){let D=P[U],V=P[F];D.y>C.y!=V.y>C.y&&C.x<(V.x-D.x)*(C.y-D.y)/(V.y-D.y)+D.x&&(O=!O)}return O},T=M.map(C=>M.filter(P=>P.area>C.area&&E(C.sample,P.points)).length),I=[];for(let C=0;C<M.length;C++){if(T[C]%2)continue;let P=M[C].points,O=M.filter((F,D)=>T[D]===T[C]+1&&E(F.sample,P)).map(F=>F.points),U=[P,...O].flat();for(let F of Dt.triangulateShape(P,O))for(let D of F){let V=U[D];I.push(...o.clone().multiplyScalar(V.x).addScaledVector(l,V.y).addScaledVector(r,-t.constant).toArray())}}let N=new qt;return N.setAttribute("position",e?new wt(new Float64Array(I),3):new Yt(I,3)),N.computeVertexNormals(),N}var dM=Object.freeze({purpose:"thread-display",version:1,tolerance:.1,angularTolerance:.35}),pM=Object.freeze({tolerance:.02,angularTolerance:.12});var Ap=Kn(tl(),1);var Cp={"z+":new lt,"z-":new lt().makeRotationX(Math.PI),"x+":new lt().makeRotationY(-Math.PI/2),"x-":new lt().makeRotationY(Math.PI/2),"y+":new lt().makeRotationX(Math.PI/2),"y-":new lt().makeRotationX(-Math.PI/2)};for(let i of Object.values(Cp))i.elements=i.elements.map(Math.round);var GM=new lt().set(0,-1,0,0,1,0,0,0,0,0,1,0,0,0,0,1),XM=new lt;var Lp="transparent";var iS=Lp+":";var ks={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]},mS={XY:ks.Z,XZ:ks.Y,YZ:ks.X};function il(i,t){let e=Ot(i),r=i.index,o=[],l=r?r.count:e.count;for(let c=0;c<l;c+=3){let f=[0,1,2].map(y=>new w().fromBufferAttribute(e,r?r.getX(c+y):c+y)),h=f.map(y=>{let x=t.distanceToPoint(y);return Math.abs(x)<1e-7?0:x}),p=[];if(h.every(y=>y===0))continue;for(let y=0;y<3;y++){let x=(y+1)%3;h[y]===0?p.push(f[y]):h[y]*h[x]<0&&p.push(f[y].clone().lerp(f[x],h[y]/(h[y]-h[x])))}let m=p.filter((y,x)=>!p.slice(0,x).some(v=>v.distanceToSquared(y)<1e-12));m.length===2&&o.push(...m[0].toArray(),...m[1].toArray())}return o}var Ne=1e5;function Xn(i,t=!0){let e=i.map(([r,o])=>({X:Math.round(r*Ne),Y:Math.round(o*Ne)}));return ct.default.Clipper.Orientation(e)!==t&&e.reverse(),e}function Bp(i,t,e,{nativeSegments:r=null,heal:o=!0,targets:l,reuse:c,sectionKeys:f}={}){let h=[],p=f||[],m=[];for(let y of i){if(!y.visible||!ys(gs(y),t.n,e))continue;if(l?.add(y.userData.bodyId),!c||r){sl(y,t,e,r,h);continue}let x=JSON.stringify([Yo(y),t.n.toArray(),t.u.toArray(),t.v.toArray(),e]);p.push(x),m.push({mesh:y,key:x})}return!c||r?rl(h,o):c.memo("union",JSON.stringify([p,o]),()=>{for(let{mesh:y,key:x}of m){let v=c.memo("section",x,()=>{let M=[];return sl(y,t,e,null,M),M},M=>M.length*320);for(let M of v)h.push(M)}return rl(h,o)},y=>y.reduce((x,v)=>x+128+v.length*80,0))}function rl(i,t){let e=new ct.default.Clipper;e.AddPaths(Ko(i),ct.default.PolyType.ptSubject,!0);let r=[];if(e.Execute(ct.default.ClipType.ctUnion,r,ct.default.PolyFillType.pftNonZero,ct.default.PolyFillType.pftNonZero),t)for(let o of[20,-20]){let l=new ct.default.ClipperOffset(2),c=[];l.AddPaths(r,ct.default.JoinType.jtMiter,ct.default.EndType.etClosedPolygon),l.Execute(c,o),r=c}return r}function sl(i,t,e,r,o){let l=Xo(i.geometry).applyMatrix4(i.matrixWorld),c=new we(t.n,-e),f=il(l,c),h=Ji(f,c,{precision:l.attributes.position.array instanceof Float64Array});if(r)for(let p=0;p<f.length;p+=6){let m=new w(...f.slice(p,p+3)),y=new w(...f.slice(p+3,p+6));r.push([[m.dot(t.u),m.dot(t.v)],[y.dot(t.u),y.dot(t.v)]])}try{for(let p of[l,h]){let m=p.attributes.position,y=p.index;for(let x=0;x<(y?.count??m.count);x+=3){let v=[0,1,2].map(E=>new w().fromBufferAttribute(m,y?y.getX(x+E):x+E));if(v.some(E=>Math.abs(c.distanceToPoint(E))>1e-4))continue;let M=Xn(v.map(E=>[E.dot(t.u),E.dot(t.v)]));Math.abs(ct.default.Clipper.Area(M))>1&&o.push(M)}}}finally{h.dispose(),l.dispose()}}function ol(i,t,{includeOutside:e=!1,includeUnsplit:r=!1,reuse:o}={}){let l=[],c=new Map;for(let f of i){let h=yt(f),p=[...h.n.toArray(),f.offset,...h.u.toArray(),...h.v.toArray()].join(",");if(!c.has(p)){let E=new Set,T=[],I=Bp(t,h,f.offset,{targets:E,reuse:o,sectionKeys:T});c.set(p,{coverage:I,targets:E,sectionKeys:T})}let{coverage:m,targets:y,sectionKeys:x}=c.get(p);if(!m.length&&!r)continue;let v=()=>Up(f,h,m,y,e,r),M=o?o.memo("partition",JSON.stringify([f,x,e,r]),v,E=>E.reduce((T,I)=>T+Zi(I),0),!0):v();l.push(...M)}return l}function Up(i,t,e,r,o,l){let c=[],f=["inside",...o?["outside"]:[]].map(p=>{let m=new ct.default.Clipper,y=new ct.default.PolyTree;return m.AddPaths([Xn(i.outer),...i.holes.map(x=>Xn(x,!1))],ct.default.PolyType.ptSubject,!0),m.AddPaths(e,ct.default.PolyType.ptClip,!0),m.Execute(p==="outside"?ct.default.ClipType.ctDifference:ct.default.ClipType.ctIntersection,y,ct.default.PolyFillType.pftNonZero,ct.default.PolyFillType.pftNonZero),{tree:y,side:p}}),h=[];for(let{tree:p,side:m}of f){let y=0;for(let x=p.GetFirst();x;x=x.GetNext()){if(x.IsHole())continue;let v=x.Contour().map(F=>[F.X/Ne,F.Y/Ne]),M=x.Childs().filter(F=>F.IsHole()).map(F=>F.Contour().map(D=>[D.X/Ne,D.Y/Ne])),E=(Math.abs(ct.default.Clipper.Area(x.Contour()))-x.Childs().filter(F=>F.IsHole()).reduce((F,D)=>F+Math.abs(ct.default.Clipper.Area(D.Contour())),0))/Ne**2;if(E<1e-5||!l&&Math.abs(E-i.area)<Math.max(1e-4,i.area*1e-6))continue;let T=v.map(F=>new z(...F)),I=M.map(F=>F.map(D=>new z(...D))),N=[...v,...M.flat()],P=Dt.triangulateShape(T,I).sort((F,D)=>Math.abs(ct.default.Clipper.Area(Xn(D.map(V=>N[V]))))-Math.abs(ct.default.Clipper.Area(Xn(F.map(V=>N[V])))))[0];if(!P)continue;let O=P.reduce((F,D)=>[F[0]+N[D][0]/3,F[1]+N[D][1]/3],[0,0]),U=t.u.clone().multiplyScalar(O[0]).addScaledVector(t.v,O[1]).addScaledVector(t.n,i.offset).toArray();h.push({...i,id:i.id+(m==="outside"?":outside:":":overlap:")+y++,outer:v,holes:M,area:E,partitionSide:m,overlapSource:structuredClone(i),overlapPoint:U,overlapTargets:[...r]})}}for(let p of h)c.push({...p,partitionCount:h.filter(m=>m.partitionSide===p.partitionSide).length});return c}function kp(i){let t=new qt().setAttribute("position",new wt(i.positions instanceof Float64Array?i.positions:new Float64Array(i.positions),3));i.indices&&t.setIndex(Array.isArray(i.indices)?i.indices:new wt(i.indices,1));let e=new Qe(t);return e.userData.bodyId=i.id,e.matrixAutoUpdate=!1,e.matrix.fromArray(i.matrix),e.updateMatrixWorld(!0),e}function zp(i){i.geometry.dispose(),i.material.dispose()}function Vp(i,t,e){let r=la(i,e),o=ol(r,t,{includeOutside:!0,reuse:e}),l=[...r,...o].map(c=>{let f=()=>{let h=ca(c);try{return{id:c.id,positions:h.attributes.position.array.slice(),indices:h.index?.array.slice()||null}}finally{h.dispose()}};return e?e.memo("face",JSON.stringify([c.id,c.plane,c.frame,c.offset,c.outer,c.holes]),f,h=>h.positions.byteLength+(h.indices?.byteLength||0),!0):f()});return{regions:r,overlap:o,faces:l}}function al({capacity:i=48*1024*1024}={}){let t=qo({isolated:!0}),e=new Map;return function({features:o,bodies:l=[]}){if(l.some(m=>m.reference&&!e.has(m.key)))return{needBodies:!0};let c=[],f=new Map,h=[],p=0;try{for(let y of l){let x=y.reference?e.get(y.key):kp(y);y.reference||h.push(x),c.push(x);let v=x.geometry,M=v.attributes.position.array.byteLength+(v.index?.array.byteLength||0);y.key&&M+p<=i&&(f.set(y.key,x),p+=M)}return{...Vp(o,c,t),storedBodies:[...f.keys()],reuse:t.stats()}}finally{let m=new Set(f.values());for(let y of[...e.values(),...h])m.has(y)||zp(y);e=f}}}var Hp=al();self.onmessage=({data:i})=>{try{self.postMessage({id:i.id,result:Hp(i.spec)})}catch(t){self.postMessage({id:i.id,error:t.message||String(t)})}};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
