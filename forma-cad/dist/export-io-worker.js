var Rl=Object.create;var Cr=Object.defineProperty;var Ll=Object.getOwnPropertyDescriptor;var Nl=Object.getOwnPropertyNames;var Dl=Object.getPrototypeOf,Gl=Object.prototype.hasOwnProperty;var he=(n,e)=>()=>{try{return e||n((e={exports:{}}).exports,e),e.exports}catch(i){throw e=0,i}};var Ol=(n,e,i,s)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of Nl(e))!Gl.call(n,a)&&a!==i&&Cr(n,a,{get:()=>e[a],enumerable:!(s=Ll(e,a))||s.enumerable});return n};var Fr=(n,e,i)=>(i=n!=null?Rl(Dl(n)):{},Ol(e||!n||!n.__esModule?Cr(i,"default",{value:n,enumerable:!0}):i,n));var eo=he((ly,An)=>{(function(){"use strict";var n={};n.version="6.4.2.2",n.use_lines=!0,n.use_xyz=!1;var e=!1;typeof An<"u"&&An.exports?(An.exports=n,e=!0):(typeof define=="function"&&define.amd&&define(n),typeof document<"u"?window.ClipperLib=n:self.ClipperLib=n);var i;if(e){var s="chrome";i="Netscape"}else{var s=navigator.userAgent.toString().toLowerCase();i=navigator.appName}var a={};s.indexOf("chrome")!=-1&&s.indexOf("chromium")==-1?a.chrome=1:a.chrome=0,s.indexOf("chromium")!=-1?a.chromium=1:a.chromium=0,s.indexOf("safari")!=-1&&s.indexOf("chrome")==-1&&s.indexOf("chromium")==-1?a.safari=1:a.safari=0,s.indexOf("firefox")!=-1?a.firefox=1:a.firefox=0,s.indexOf("firefox/17")!=-1?a.firefox17=1:a.firefox17=0,s.indexOf("firefox/15")!=-1?a.firefox15=1:a.firefox15=0,s.indexOf("firefox/3")!=-1?a.firefox3=1:a.firefox3=0,s.indexOf("opera")!=-1?a.opera=1:a.opera=0,s.indexOf("msie 10")!=-1?a.msie10=1:a.msie10=0,s.indexOf("msie 9")!=-1?a.msie9=1:a.msie9=0,s.indexOf("msie 8")!=-1?a.msie8=1:a.msie8=0,s.indexOf("msie 7")!=-1?a.msie7=1:a.msie7=0,s.indexOf("msie ")!=-1?a.msie=1:a.msie=0,n.biginteger_used=null;var l,u=0xdeadbeefcafe,d=(u&16777215)==15715070;function f(t,r,o){n.biginteger_used=1,t!=null&&(typeof t=="number"&&typeof r>"u"?this.fromInt(t):typeof t=="number"?this.fromNumber(t,r,o):r==null&&typeof t!="string"?this.fromString(t,256):this.fromString(t,r))}function p(){return new f(null,void 0,void 0)}function _(t,r,o,c,h,m){for(;--m>=0;){var g=r*this[t++]+o[c]+h;h=Math.floor(g/67108864),o[c++]=g&67108863}return h}function y(t,r,o,c,h,m){for(var g=r&32767,S=r>>15;--m>=0;){var b=this[t]&32767,A=this[t++]>>15,R=S*b+A*g;b=g*b+((R&32767)<<15)+o[c]+(h&1073741823),h=(b>>>30)+(R>>>15)+S*A+(h>>>30),o[c++]=b&1073741823}return h}function x(t,r,o,c,h,m){for(var g=r&16383,S=r>>14;--m>=0;){var b=this[t]&16383,A=this[t++]>>14,R=S*b+A*g;b=g*b+((R&16383)<<14)+o[c]+h,h=(b>>28)+(R>>14)+S*A,o[c++]=b&268435455}return h}d&&i=="Microsoft Internet Explorer"?(f.prototype.am=y,l=30):d&&i!="Netscape"?(f.prototype.am=_,l=26):(f.prototype.am=x,l=28),f.prototype.DB=l,f.prototype.DM=(1<<l)-1,f.prototype.DV=1<<l;var M=52;f.prototype.FV=Math.pow(2,M),f.prototype.F1=M-l,f.prototype.F2=2*l-M;var v="0123456789abcdefghijklmnopqrstuvwxyz",w=new Array,E,T;for(E=48,T=0;T<=9;++T)w[E++]=T;for(E=97,T=10;T<36;++T)w[E++]=T;for(E=65,T=10;T<36;++T)w[E++]=T;function P(t){return v.charAt(t)}function F(t,r){var o=w[t.charCodeAt(r)];return o??-1}function L(t){for(var r=this.t-1;r>=0;--r)t[r]=this[r];t.t=this.t,t.s=this.s}function N(t){this.t=1,this.s=t<0?-1:0,t>0?this[0]=t:t<-1?this[0]=t+this.DV:this.t=0}function I(t){var r=p();return r.fromInt(t),r}function G(t,r){var o;if(r==16)o=4;else if(r==8)o=3;else if(r==256)o=8;else if(r==2)o=1;else if(r==32)o=5;else if(r==4)o=2;else{this.fromRadix(t,r);return}this.t=0,this.s=0;for(var c=t.length,h=!1,m=0;--c>=0;){var g=o==8?t[c]&255:F(t,c);if(g<0){t.charAt(c)=="-"&&(h=!0);continue}h=!1,m==0?this[this.t++]=g:m+o>this.DB?(this[this.t-1]|=(g&(1<<this.DB-m)-1)<<m,this[this.t++]=g>>this.DB-m):this[this.t-1]|=g<<m,m+=o,m>=this.DB&&(m-=this.DB)}o==8&&(t[0]&128)!=0&&(this.s=-1,m>0&&(this[this.t-1]|=(1<<this.DB-m)-1<<m)),this.clamp(),h&&f.ZERO.subTo(this,this)}function z(){for(var t=this.s&this.DM;this.t>0&&this[this.t-1]==t;)--this.t}function k(t){if(this.s<0)return"-"+this.negate().toString(t);var r;if(t==16)r=4;else if(t==8)r=3;else if(t==2)r=1;else if(t==32)r=5;else if(t==4)r=2;else return this.toRadix(t);var o=(1<<r)-1,c,h=!1,m="",g=this.t,S=this.DB-g*this.DB%r;if(g-- >0)for(S<this.DB&&(c=this[g]>>S)>0&&(h=!0,m=P(c));g>=0;)S<r?(c=(this[g]&(1<<S)-1)<<r-S,c|=this[--g]>>(S+=this.DB-r)):(c=this[g]>>(S-=r)&o,S<=0&&(S+=this.DB,--g)),c>0&&(h=!0),h&&(m+=P(c));return h?m:"0"}function W(){var t=p();return f.ZERO.subTo(this,t),t}function Z(){return this.s<0?this.negate():this}function Q(t){var r=this.s-t.s;if(r!=0)return r;var o=this.t;if(r=o-t.t,r!=0)return this.s<0?-r:r;for(;--o>=0;)if((r=this[o]-t[o])!=0)return r;return 0}function ne(t){var r=1,o;return(o=t>>>16)!=0&&(t=o,r+=16),(o=t>>8)!=0&&(t=o,r+=8),(o=t>>4)!=0&&(t=o,r+=4),(o=t>>2)!=0&&(t=o,r+=2),(o=t>>1)!=0&&(t=o,r+=1),r}function oe(){return this.t<=0?0:this.DB*(this.t-1)+ne(this[this.t-1]^this.s&this.DM)}function D(t,r){var o;for(o=this.t-1;o>=0;--o)r[o+t]=this[o];for(o=t-1;o>=0;--o)r[o]=0;r.t=this.t+t,r.s=this.s}function B(t,r){for(var o=t;o<this.t;++o)r[o-t]=this[o];r.t=Math.max(this.t-t,0),r.s=this.s}function V(t,r){var o=t%this.DB,c=this.DB-o,h=(1<<c)-1,m=Math.floor(t/this.DB),g=this.s<<o&this.DM,S;for(S=this.t-1;S>=0;--S)r[S+m+1]=this[S]>>c|g,g=(this[S]&h)<<o;for(S=m-1;S>=0;--S)r[S]=0;r[m]=g,r.t=this.t+m+1,r.s=this.s,r.clamp()}function ee(t,r){r.s=this.s;var o=Math.floor(t/this.DB);if(o>=this.t){r.t=0;return}var c=t%this.DB,h=this.DB-c,m=(1<<c)-1;r[0]=this[o]>>c;for(var g=o+1;g<this.t;++g)r[g-o-1]|=(this[g]&m)<<h,r[g-o]=this[g]>>c;c>0&&(r[this.t-o-1]|=(this.s&m)<<h),r.t=this.t-o,r.clamp()}function re(t,r){for(var o=0,c=0,h=Math.min(t.t,this.t);o<h;)c+=this[o]-t[o],r[o++]=c&this.DM,c>>=this.DB;if(t.t<this.t){for(c-=t.s;o<this.t;)c+=this[o],r[o++]=c&this.DM,c>>=this.DB;c+=this.s}else{for(c+=this.s;o<t.t;)c-=t[o],r[o++]=c&this.DM,c>>=this.DB;c-=t.s}r.s=c<0?-1:0,c<-1?r[o++]=this.DV+c:c>0&&(r[o++]=c),r.t=o,r.clamp()}function le(t,r){var o=this.abs(),c=t.abs(),h=o.t;for(r.t=h+c.t;--h>=0;)r[h]=0;for(h=0;h<c.t;++h)r[h+o.t]=o.am(0,c[h],r,h,0,o.t);r.s=0,r.clamp(),this.s!=t.s&&f.ZERO.subTo(r,r)}function ce(t){for(var r=this.abs(),o=t.t=2*r.t;--o>=0;)t[o]=0;for(o=0;o<r.t-1;++o){var c=r.am(o,r[o],t,2*o,0,1);(t[o+r.t]+=r.am(o+1,2*r[o],t,2*o+1,c,r.t-o-1))>=r.DV&&(t[o+r.t]-=r.DV,t[o+r.t+1]=1)}t.t>0&&(t[t.t-1]+=r.am(o,r[o],t,2*o,0,1)),t.s=0,t.clamp()}function me(t,r,o){var c=t.abs();if(!(c.t<=0)){var h=this.abs();if(h.t<c.t){r?.fromInt(0),o!=null&&this.copyTo(o);return}o==null&&(o=p());var m=p(),g=this.s,S=t.s,b=this.DB-ne(c[c.t-1]);b>0?(c.lShiftTo(b,m),h.lShiftTo(b,o)):(c.copyTo(m),h.copyTo(o));var A=m.t,R=m[A-1];if(R!=0){var C=R*(1<<this.F1)+(A>1?m[A-2]>>this.F2:0),O=this.FV/C,X=(1<<this.F1)/C,J=1<<this.F2,j=o.t,se=j-A,Te=r??p();for(m.dlShiftTo(se,Te),o.compareTo(Te)>=0&&(o[o.t++]=1,o.subTo(Te,o)),f.ONE.dlShiftTo(A,Te),Te.subTo(m,m);m.t<A;)m[m.t++]=0;for(;--se>=0;){var Ue=o[--j]==R?this.DM:Math.floor(o[j]*O+(o[j-1]+J)*X);if((o[j]+=m.am(0,Ue,o,se,0,A))<Ue)for(m.dlShiftTo(se,Te),o.subTo(Te,o);o[j]<--Ue;)o.subTo(Te,o)}r!=null&&(o.drShiftTo(A,r),g!=S&&f.ZERO.subTo(r,r)),o.t=A,o.clamp(),b>0&&o.rShiftTo(b,o),g<0&&f.ZERO.subTo(o,o)}}}function ue(t){var r=p();return this.abs().divRemTo(t,null,r),this.s<0&&r.compareTo(f.ZERO)>0&&t.subTo(r,r),r}function de(t){this.m=t}function xe(t){return t.s<0||t.compareTo(this.m)>=0?t.mod(this.m):t}function We(t){return t}function sn(t){t.divRemTo(this.m,null,t)}function Rt(t,r,o){t.multiplyTo(r,o),this.reduce(o)}function Xn(t,r){t.squareTo(r),this.reduce(r)}de.prototype.convert=xe,de.prototype.revert=We,de.prototype.reduce=sn,de.prototype.mulTo=Rt,de.prototype.sqrTo=Xn;function on(){if(this.t<1)return 0;var t=this[0];if((t&1)==0)return 0;var r=t&3;return r=r*(2-(t&15)*r)&15,r=r*(2-(t&255)*r)&255,r=r*(2-((t&65535)*r&65535))&65535,r=r*(2-t*r%this.DV)%this.DV,r>0?this.DV-r:-r}function Be(t){this.m=t,this.mp=t.invDigit(),this.mpl=this.mp&32767,this.mph=this.mp>>15,this.um=(1<<t.DB-15)-1,this.mt2=2*t.t}function an(t){var r=p();return t.abs().dlShiftTo(this.m.t,r),r.divRemTo(this.m,null,r),t.s<0&&r.compareTo(f.ZERO)>0&&this.m.subTo(r,r),r}function Lt(t){var r=p();return t.copyTo(r),this.reduce(r),r}function Nt(t){for(;t.t<=this.mt2;)t[t.t++]=0;for(var r=0;r<this.m.t;++r){var o=t[r]&32767,c=o*this.mpl+((o*this.mph+(t[r]>>15)*this.mpl&this.um)<<15)&t.DM;for(o=r+this.m.t,t[o]+=this.m.am(0,c,t,r,0,this.m.t);t[o]>=t.DV;)t[o]-=t.DV,t[++o]++}t.clamp(),t.drShiftTo(this.m.t,t),t.compareTo(this.m)>=0&&t.subTo(this.m,t)}function ga(t,r){t.squareTo(r),this.reduce(r)}function ya(t,r,o){t.multiplyTo(r,o),this.reduce(o)}Be.prototype.convert=an,Be.prototype.revert=Lt,Be.prototype.reduce=Nt,Be.prototype.mulTo=ya,Be.prototype.sqrTo=ga;function xa(){return(this.t>0?this[0]&1:this.s)==0}function Ma(t,r){if(t>4294967295||t<1)return f.ONE;var o=p(),c=p(),h=r.convert(this),m=ne(t)-1;for(h.copyTo(o);--m>=0;)if(r.sqrTo(o,c),(t&1<<m)>0)r.mulTo(c,h,o);else{var g=o;o=c,c=g}return r.revert(o)}function va(t,r){var o;return t<256||r.isEven()?o=new de(r):o=new Be(r),this.exp(t,o)}f.prototype.copyTo=L,f.prototype.fromInt=N,f.prototype.fromString=G,f.prototype.clamp=z,f.prototype.dlShiftTo=D,f.prototype.drShiftTo=B,f.prototype.lShiftTo=V,f.prototype.rShiftTo=ee,f.prototype.subTo=re,f.prototype.multiplyTo=le,f.prototype.squareTo=ce,f.prototype.divRemTo=me,f.prototype.invDigit=on,f.prototype.isEven=xa,f.prototype.exp=Ma,f.prototype.toString=k,f.prototype.negate=W,f.prototype.abs=Z,f.prototype.compareTo=Q,f.prototype.bitLength=oe,f.prototype.mod=ue,f.prototype.modPowInt=va,f.ZERO=I(0),f.ONE=I(1);function Sa(){var t=p();return this.copyTo(t),t}function ba(){if(this.s<0){if(this.t==1)return this[0]-this.DV;if(this.t==0)return-1}else{if(this.t==1)return this[0];if(this.t==0)return 0}return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function wa(){return this.t==0?this.s:this[0]<<24>>24}function Ea(){return this.t==0?this.s:this[0]<<16>>16}function Aa(t){return Math.floor(Math.LN2*this.DB/Math.log(t))}function Ta(){return this.s<0?-1:this.t<=0||this.t==1&&this[0]<=0?0:1}function Pa(t){if(t==null&&(t=10),this.signum()==0||t<2||t>36)return"0";var r=this.chunkSize(t),o=Math.pow(t,r),c=I(o),h=p(),m=p(),g="";for(this.divRemTo(c,h,m);h.signum()>0;)g=(o+m.intValue()).toString(t).substr(1)+g,h.divRemTo(c,h,m);return m.intValue().toString(t)+g}function Ca(t,r){this.fromInt(0),r==null&&(r=10);for(var o=this.chunkSize(r),c=Math.pow(r,o),h=!1,m=0,g=0,S=0;S<t.length;++S){var b=F(t,S);if(b<0){t.charAt(S)=="-"&&this.signum()==0&&(h=!0);continue}g=r*g+b,++m>=o&&(this.dMultiply(c),this.dAddOffset(g,0),m=0,g=0)}m>0&&(this.dMultiply(Math.pow(r,m)),this.dAddOffset(g,0)),h&&f.ZERO.subTo(this,this)}function Fa(t,r,o){if(typeof r=="number")if(t<2)this.fromInt(1);else for(this.fromNumber(t,o),this.testBit(t-1)||this.bitwiseTo(f.ONE.shiftLeft(t-1),Vn,this),this.isEven()&&this.dAddOffset(1,0);!this.isProbablePrime(r);)this.dAddOffset(2,0),this.bitLength()>t&&this.subTo(f.ONE.shiftLeft(t-1),this);else{var c=new Array,h=t&7;c.length=(t>>3)+1,r.nextBytes(c),h>0?c[0]&=(1<<h)-1:c[0]=0,this.fromString(c,256)}}function Ia(){var t=this.t,r=new Array;r[0]=this.s;var o=this.DB-t*this.DB%8,c,h=0;if(t-- >0)for(o<this.DB&&(c=this[t]>>o)!=(this.s&this.DM)>>o&&(r[h++]=c|this.s<<this.DB-o);t>=0;)o<8?(c=(this[t]&(1<<o)-1)<<8-o,c|=this[--t]>>(o+=this.DB-8)):(c=this[t]>>(o-=8)&255,o<=0&&(o+=this.DB,--t)),(c&128)!=0&&(c|=-256),h==0&&(this.s&128)!=(c&128)&&++h,(h>0||c!=this.s)&&(r[h++]=c);return r}function Ra(t){return this.compareTo(t)==0}function La(t){return this.compareTo(t)<0?this:t}function Na(t){return this.compareTo(t)>0?this:t}function Da(t,r,o){var c,h,m=Math.min(t.t,this.t);for(c=0;c<m;++c)o[c]=r(this[c],t[c]);if(t.t<this.t){for(h=t.s&this.DM,c=m;c<this.t;++c)o[c]=r(this[c],h);o.t=this.t}else{for(h=this.s&this.DM,c=m;c<t.t;++c)o[c]=r(h,t[c]);o.t=t.t}o.s=r(this.s,t.s),o.clamp()}function Ga(t,r){return t&r}function Oa(t){var r=p();return this.bitwiseTo(t,Ga,r),r}function Vn(t,r){return t|r}function Ba(t){var r=p();return this.bitwiseTo(t,Vn,r),r}function Er(t,r){return t^r}function Ua(t){var r=p();return this.bitwiseTo(t,Er,r),r}function Ar(t,r){return t&~r}function za(t){var r=p();return this.bitwiseTo(t,Ar,r),r}function ka(){for(var t=p(),r=0;r<this.t;++r)t[r]=this.DM&~this[r];return t.t=this.t,t.s=~this.s,t}function Xa(t){var r=p();return t<0?this.rShiftTo(-t,r):this.lShiftTo(t,r),r}function Va(t){var r=p();return t<0?this.lShiftTo(-t,r):this.rShiftTo(t,r),r}function Ha(t){if(t==0)return-1;var r=0;return(t&65535)==0&&(t>>=16,r+=16),(t&255)==0&&(t>>=8,r+=8),(t&15)==0&&(t>>=4,r+=4),(t&3)==0&&(t>>=2,r+=2),(t&1)==0&&++r,r}function Wa(){for(var t=0;t<this.t;++t)if(this[t]!=0)return t*this.DB+Ha(this[t]);return this.s<0?this.t*this.DB:-1}function Ya(t){for(var r=0;t!=0;)t&=t-1,++r;return r}function Za(){for(var t=0,r=this.s&this.DM,o=0;o<this.t;++o)t+=Ya(this[o]^r);return t}function qa(t){var r=Math.floor(t/this.DB);return r>=this.t?this.s!=0:(this[r]&1<<t%this.DB)!=0}function Ja(t,r){var o=f.ONE.shiftLeft(t);return this.bitwiseTo(o,r,o),o}function ja(t){return this.changeBit(t,Vn)}function Ka(t){return this.changeBit(t,Ar)}function $a(t){return this.changeBit(t,Er)}function Qa(t,r){for(var o=0,c=0,h=Math.min(t.t,this.t);o<h;)c+=this[o]+t[o],r[o++]=c&this.DM,c>>=this.DB;if(t.t<this.t){for(c+=t.s;o<this.t;)c+=this[o],r[o++]=c&this.DM,c>>=this.DB;c+=this.s}else{for(c+=this.s;o<t.t;)c+=t[o],r[o++]=c&this.DM,c>>=this.DB;c+=t.s}r.s=c<0?-1:0,c>0?r[o++]=c:c<-1&&(r[o++]=this.DV+c),r.t=o,r.clamp()}function el(t){var r=p();return this.addTo(t,r),r}function tl(t){var r=p();return this.subTo(t,r),r}function nl(t){var r=p();return this.multiplyTo(t,r),r}function il(){var t=p();return this.squareTo(t),t}function rl(t){var r=p();return this.divRemTo(t,r,null),r}function sl(t){var r=p();return this.divRemTo(t,null,r),r}function ol(t){var r=p(),o=p();return this.divRemTo(t,r,o),new Array(r,o)}function al(t){this[this.t]=this.am(0,t-1,this,0,0,this.t),++this.t,this.clamp()}function ll(t,r){if(t!=0){for(;this.t<=r;)this[this.t++]=0;for(this[r]+=t;this[r]>=this.DV;)this[r]-=this.DV,++r>=this.t&&(this[this.t++]=0),++this[r]}}function Dt(){}function Tr(t){return t}function cl(t,r,o){t.multiplyTo(r,o)}function ul(t,r){t.squareTo(r)}Dt.prototype.convert=Tr,Dt.prototype.revert=Tr,Dt.prototype.mulTo=cl,Dt.prototype.sqrTo=ul;function hl(t){return this.exp(t,new Dt)}function fl(t,r,o){var c=Math.min(this.t+t.t,r);for(o.s=0,o.t=c;c>0;)o[--c]=0;var h;for(h=o.t-this.t;c<h;++c)o[c+this.t]=this.am(0,t[c],o,c,0,this.t);for(h=Math.min(t.t,r);c<h;++c)this.am(0,t[c],o,c,0,r-c);o.clamp()}function dl(t,r,o){--r;var c=o.t=this.t+t.t-r;for(o.s=0;--c>=0;)o[c]=0;for(c=Math.max(r-this.t,0);c<t.t;++c)o[this.t+c-r]=this.am(r-c,t[c],o,0,0,this.t+c-r);o.clamp(),o.drShiftTo(1,o)}function ht(t){this.r2=p(),this.q3=p(),f.ONE.dlShiftTo(2*t.t,this.r2),this.mu=this.r2.divide(t),this.m=t}function pl(t){if(t.s<0||t.t>2*this.m.t)return t.mod(this.m);if(t.compareTo(this.m)<0)return t;var r=p();return t.copyTo(r),this.reduce(r),r}function ml(t){return t}function _l(t){for(t.drShiftTo(this.m.t-1,this.r2),t.t>this.m.t+1&&(t.t=this.m.t+1,t.clamp()),this.mu.multiplyUpperTo(this.r2,this.m.t+1,this.q3),this.m.multiplyLowerTo(this.q3,this.m.t+1,this.r2);t.compareTo(this.r2)<0;)t.dAddOffset(1,this.m.t+1);for(t.subTo(this.r2,t);t.compareTo(this.m)>=0;)t.subTo(this.m,t)}function gl(t,r){t.squareTo(r),this.reduce(r)}function yl(t,r,o){t.multiplyTo(r,o),this.reduce(o)}ht.prototype.convert=pl,ht.prototype.revert=ml,ht.prototype.reduce=_l,ht.prototype.mulTo=yl,ht.prototype.sqrTo=gl;function xl(t,r){var o=t.bitLength(),c,h=I(1),m;if(o<=0)return h;o<18?c=1:o<48?c=3:o<144?c=4:o<768?c=5:c=6,o<8?m=new de(r):r.isEven()?m=new ht(r):m=new Be(r);var g=new Array,S=3,b=c-1,A=(1<<c)-1;if(g[1]=m.convert(this),c>1){var R=p();for(m.sqrTo(g[1],R);S<=A;)g[S]=p(),m.mulTo(R,g[S-2],g[S]),S+=2}var C=t.t-1,O,X=!0,J=p(),j;for(o=ne(t[C])-1;C>=0;){for(o>=b?O=t[C]>>o-b&A:(O=(t[C]&(1<<o+1)-1)<<b-o,C>0&&(O|=t[C-1]>>this.DB+o-b)),S=c;(O&1)==0;)O>>=1,--S;if((o-=S)<0&&(o+=this.DB,--C),X)g[O].copyTo(h),X=!1;else{for(;S>1;)m.sqrTo(h,J),m.sqrTo(J,h),S-=2;S>0?m.sqrTo(h,J):(j=h,h=J,J=j),m.mulTo(J,g[O],h)}for(;C>=0&&(t[C]&1<<o)==0;)m.sqrTo(h,J),j=h,h=J,J=j,--o<0&&(o=this.DB-1,--C)}return m.revert(h)}function Ml(t){var r=this.s<0?this.negate():this.clone(),o=t.s<0?t.negate():t.clone();if(r.compareTo(o)<0){var c=r;r=o,o=c}var h=r.getLowestSetBit(),m=o.getLowestSetBit();if(m<0)return r;for(h<m&&(m=h),m>0&&(r.rShiftTo(m,r),o.rShiftTo(m,o));r.signum()>0;)(h=r.getLowestSetBit())>0&&r.rShiftTo(h,r),(h=o.getLowestSetBit())>0&&o.rShiftTo(h,o),r.compareTo(o)>=0?(r.subTo(o,r),r.rShiftTo(1,r)):(o.subTo(r,o),o.rShiftTo(1,o));return m>0&&o.lShiftTo(m,o),o}function vl(t){if(t<=0)return 0;var r=this.DV%t,o=this.s<0?t-1:0;if(this.t>0)if(r==0)o=this[0]%t;else for(var c=this.t-1;c>=0;--c)o=(r*o+this[c])%t;return o}function Sl(t){var r=t.isEven();if(this.isEven()&&r||t.signum()==0)return f.ZERO;for(var o=t.clone(),c=this.clone(),h=I(1),m=I(0),g=I(0),S=I(1);o.signum()!=0;){for(;o.isEven();)o.rShiftTo(1,o),r?((!h.isEven()||!m.isEven())&&(h.addTo(this,h),m.subTo(t,m)),h.rShiftTo(1,h)):m.isEven()||m.subTo(t,m),m.rShiftTo(1,m);for(;c.isEven();)c.rShiftTo(1,c),r?((!g.isEven()||!S.isEven())&&(g.addTo(this,g),S.subTo(t,S)),g.rShiftTo(1,g)):S.isEven()||S.subTo(t,S),S.rShiftTo(1,S);o.compareTo(c)>=0?(o.subTo(c,o),r&&h.subTo(g,h),m.subTo(S,m)):(c.subTo(o,c),r&&g.subTo(h,g),S.subTo(m,S))}if(c.compareTo(f.ONE)!=0)return f.ZERO;if(S.compareTo(t)>=0)return S.subtract(t);if(S.signum()<0)S.addTo(t,S);else return S;return S.signum()<0?S.add(t):S}var Ee=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,317,331,337,347,349,353,359,367,373,379,383,389,397,401,409,419,421,431,433,439,443,449,457,461,463,467,479,487,491,499,503,509,521,523,541,547,557,563,569,571,577,587,593,599,601,607,613,617,619,631,641,643,647,653,659,661,673,677,683,691,701,709,719,727,733,739,743,751,757,761,769,773,787,797,809,811,821,823,827,829,839,853,857,859,863,877,881,883,887,907,911,919,929,937,941,947,953,967,971,977,983,991,997],bl=(1<<26)/Ee[Ee.length-1];function wl(t){var r,o=this.abs();if(o.t==1&&o[0]<=Ee[Ee.length-1]){for(r=0;r<Ee.length;++r)if(o[0]==Ee[r])return!0;return!1}if(o.isEven())return!1;for(r=1;r<Ee.length;){for(var c=Ee[r],h=r+1;h<Ee.length&&c<bl;)c*=Ee[h++];for(c=o.modInt(c);r<h;)if(c%Ee[r++]==0)return!1}return o.millerRabin(t)}function El(t){var r=this.subtract(f.ONE),o=r.getLowestSetBit();if(o<=0)return!1;var c=r.shiftRight(o);t=t+1>>1,t>Ee.length&&(t=Ee.length);for(var h=p(),m=0;m<t;++m){h.fromInt(Ee[Math.floor(Math.random()*Ee.length)]);var g=h.modPow(c,this);if(g.compareTo(f.ONE)!=0&&g.compareTo(r)!=0){for(var S=1;S++<o&&g.compareTo(r)!=0;)if(g=g.modPowInt(2,this),g.compareTo(f.ONE)==0)return!1;if(g.compareTo(r)!=0)return!1}}return!0}f.prototype.chunkSize=Aa,f.prototype.toRadix=Pa,f.prototype.fromRadix=Ca,f.prototype.fromNumber=Fa,f.prototype.bitwiseTo=Da,f.prototype.changeBit=Ja,f.prototype.addTo=Qa,f.prototype.dMultiply=al,f.prototype.dAddOffset=ll,f.prototype.multiplyLowerTo=fl,f.prototype.multiplyUpperTo=dl,f.prototype.modInt=vl,f.prototype.millerRabin=El,f.prototype.clone=Sa,f.prototype.intValue=ba,f.prototype.byteValue=wa,f.prototype.shortValue=Ea,f.prototype.signum=Ta,f.prototype.toByteArray=Ia,f.prototype.equals=Ra,f.prototype.min=La,f.prototype.max=Na,f.prototype.and=Oa,f.prototype.or=Ba,f.prototype.xor=Ua,f.prototype.andNot=za,f.prototype.not=ka,f.prototype.shiftLeft=Xa,f.prototype.shiftRight=Va,f.prototype.getLowestSetBit=Wa,f.prototype.bitCount=Za,f.prototype.testBit=qa,f.prototype.setBit=ja,f.prototype.clearBit=Ka,f.prototype.flipBit=$a,f.prototype.add=el,f.prototype.subtract=tl,f.prototype.multiply=nl,f.prototype.divide=rl,f.prototype.remainder=sl,f.prototype.divideAndRemainder=ol,f.prototype.modPow=xl,f.prototype.modInverse=Sl,f.prototype.pow=hl,f.prototype.gcd=Ml,f.prototype.isProbablePrime=wl,f.prototype.square=il;var q=f;q.prototype.IsNegative=function(){return this.compareTo(q.ZERO)==-1},q.op_Equality=function(t,r){return t.compareTo(r)==0},q.op_Inequality=function(t,r){return t.compareTo(r)!=0},q.op_GreaterThan=function(t,r){return t.compareTo(r)>0},q.op_LessThan=function(t,r){return t.compareTo(r)<0},q.op_Addition=function(t,r){return new q(t,void 0,void 0).add(new q(r,void 0,void 0))},q.op_Subtraction=function(t,r){return new q(t,void 0,void 0).subtract(new q(r,void 0,void 0))},q.Int128Mul=function(t,r){return new q(t,void 0,void 0).multiply(new q(r,void 0,void 0))},q.op_Division=function(t,r){return t.divide(r)},q.prototype.ToDouble=function(){return parseFloat(this.toString())};var Pr=function(t,r){var o;if(typeof Object.getOwnPropertyNames>"u"){for(o in r.prototype)(typeof t.prototype[o]>"u"||t.prototype[o]===Object.prototype[o])&&(t.prototype[o]=r.prototype[o]);for(o in r)typeof t[o]>"u"&&(t[o]=r[o]);t.$baseCtor=r}else{for(var c=Object.getOwnPropertyNames(r.prototype),h=0;h<c.length;h++)typeof Object.getOwnPropertyDescriptor(t.prototype,c[h])>"u"&&Object.defineProperty(t.prototype,c[h],Object.getOwnPropertyDescriptor(r.prototype,c[h]));for(o in r)typeof t[o]>"u"&&(t[o]=r[o]);t.$baseCtor=r}};n.Path=function(){return[]},n.Path.prototype.push=Array.prototype.push,n.Paths=function(){return[]},n.Paths.prototype.push=Array.prototype.push,n.DoublePoint=function(){var t=arguments;this.X=0,this.Y=0,t.length===1?(this.X=t[0].X,this.Y=t[0].Y):t.length===2&&(this.X=t[0],this.Y=t[1])},n.DoublePoint0=function(){this.X=0,this.Y=0},n.DoublePoint0.prototype=n.DoublePoint.prototype,n.DoublePoint1=function(t){this.X=t.X,this.Y=t.Y},n.DoublePoint1.prototype=n.DoublePoint.prototype,n.DoublePoint2=function(t,r){this.X=t,this.Y=r},n.DoublePoint2.prototype=n.DoublePoint.prototype,n.PolyNode=function(){this.m_Parent=null,this.m_polygon=new n.Path,this.m_Index=0,this.m_jointype=0,this.m_endtype=0,this.m_Childs=[],this.IsOpen=!1},n.PolyNode.prototype.IsHoleNode=function(){for(var t=!0,r=this.m_Parent;r!==null;)t=!t,r=r.m_Parent;return t},n.PolyNode.prototype.ChildCount=function(){return this.m_Childs.length},n.PolyNode.prototype.Contour=function(){return this.m_polygon},n.PolyNode.prototype.AddChild=function(t){var r=this.m_Childs.length;this.m_Childs.push(t),t.m_Parent=this,t.m_Index=r},n.PolyNode.prototype.GetNext=function(){return this.m_Childs.length>0?this.m_Childs[0]:this.GetNextSiblingUp()},n.PolyNode.prototype.GetNextSiblingUp=function(){return this.m_Parent===null?null:this.m_Index===this.m_Parent.m_Childs.length-1?this.m_Parent.GetNextSiblingUp():this.m_Parent.m_Childs[this.m_Index+1]},n.PolyNode.prototype.Childs=function(){return this.m_Childs},n.PolyNode.prototype.Parent=function(){return this.m_Parent},n.PolyNode.prototype.IsHole=function(){return this.IsHoleNode()},n.PolyTree=function(){this.m_AllPolys=[],n.PolyNode.call(this)},n.PolyTree.prototype.Clear=function(){for(var t=0,r=this.m_AllPolys.length;t<r;t++)this.m_AllPolys[t]=null;this.m_AllPolys.length=0,this.m_Childs.length=0},n.PolyTree.prototype.GetFirst=function(){return this.m_Childs.length>0?this.m_Childs[0]:null},n.PolyTree.prototype.Total=function(){var t=this.m_AllPolys.length;return t>0&&this.m_Childs[0]!==this.m_AllPolys[0]&&t--,t},Pr(n.PolyTree,n.PolyNode),n.Math_Abs_Int64=n.Math_Abs_Int32=n.Math_Abs_Double=function(t){return Math.abs(t)},n.Math_Max_Int32_Int32=function(t,r){return Math.max(t,r)},a.msie||a.opera||a.safari?n.Cast_Int32=function(t){return t|0}:n.Cast_Int32=function(t){return~~t},typeof Number.toInteger>"u"&&(Number.toInteger=null),a.chrome?n.Cast_Int64=function(t){return t<-2147483648||t>2147483647?t<0?Math.ceil(t):Math.floor(t):~~t}:a.firefox&&typeof Number.toInteger=="function"?n.Cast_Int64=function(t){return Number.toInteger(t)}:a.msie7||a.msie8?n.Cast_Int64=function(t){return parseInt(t,10)}:a.msie?n.Cast_Int64=function(t){return t<-2147483648||t>2147483647?t<0?Math.ceil(t):Math.floor(t):t|0}:n.Cast_Int64=function(t){return t<0?Math.ceil(t):Math.floor(t)},n.Clear=function(t){t.length=0},n.PI=3.141592653589793,n.PI2=2*3.141592653589793,n.IntPoint=function(){var t=arguments,r=t.length;if(this.X=0,this.Y=0,n.use_xyz)if(this.Z=0,r===3)this.X=t[0],this.Y=t[1],this.Z=t[2];else if(r===2)this.X=t[0],this.Y=t[1],this.Z=0;else if(r===1)if(t[0]instanceof n.DoublePoint){var o=t[0];this.X=n.Clipper.Round(o.X),this.Y=n.Clipper.Round(o.Y),this.Z=0}else{var c=t[0];typeof c.Z>"u"&&(c.Z=0),this.X=c.X,this.Y=c.Y,this.Z=c.Z}else this.X=0,this.Y=0,this.Z=0;else if(r===2)this.X=t[0],this.Y=t[1];else if(r===1)if(t[0]instanceof n.DoublePoint){var o=t[0];this.X=n.Clipper.Round(o.X),this.Y=n.Clipper.Round(o.Y)}else{var c=t[0];this.X=c.X,this.Y=c.Y}else this.X=0,this.Y=0},n.IntPoint.op_Equality=function(t,r){return t.X===r.X&&t.Y===r.Y},n.IntPoint.op_Inequality=function(t,r){return t.X!==r.X||t.Y!==r.Y},n.IntPoint0=function(){this.X=0,this.Y=0,n.use_xyz&&(this.Z=0)},n.IntPoint0.prototype=n.IntPoint.prototype,n.IntPoint1=function(t){this.X=t.X,this.Y=t.Y,n.use_xyz&&(typeof t.Z>"u"?this.Z=0:this.Z=t.Z)},n.IntPoint1.prototype=n.IntPoint.prototype,n.IntPoint1dp=function(t){this.X=n.Clipper.Round(t.X),this.Y=n.Clipper.Round(t.Y),n.use_xyz&&(this.Z=0)},n.IntPoint1dp.prototype=n.IntPoint.prototype,n.IntPoint2=function(t,r,o){this.X=t,this.Y=r,n.use_xyz&&(typeof o>"u"?this.Z=0:this.Z=o)},n.IntPoint2.prototype=n.IntPoint.prototype,n.IntRect=function(){var t=arguments,r=t.length;if(r===4)this.left=t[0],this.top=t[1],this.right=t[2],this.bottom=t[3];else if(r===1){var o=t[0];this.left=o.left,this.top=o.top,this.right=o.right,this.bottom=o.bottom}else this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0=function(){this.left=0,this.top=0,this.right=0,this.bottom=0},n.IntRect0.prototype=n.IntRect.prototype,n.IntRect1=function(t){this.left=t.left,this.top=t.top,this.right=t.right,this.bottom=t.bottom},n.IntRect1.prototype=n.IntRect.prototype,n.IntRect4=function(t,r,o,c){this.left=t,this.top=r,this.right=o,this.bottom=c},n.IntRect4.prototype=n.IntRect.prototype,n.ClipType={ctIntersection:0,ctUnion:1,ctDifference:2,ctXor:3},n.PolyType={ptSubject:0,ptClip:1},n.PolyFillType={pftEvenOdd:0,pftNonZero:1,pftPositive:2,pftNegative:3},n.JoinType={jtSquare:0,jtRound:1,jtMiter:2},n.EndType={etOpenSquare:0,etOpenRound:1,etOpenButt:2,etClosedLine:3,etClosedPolygon:4},n.EdgeSide={esLeft:0,esRight:1},n.Direction={dRightToLeft:0,dLeftToRight:1},n.TEdge=function(){this.Bot=new n.IntPoint0,this.Curr=new n.IntPoint0,this.Top=new n.IntPoint0,this.Delta=new n.IntPoint0,this.Dx=0,this.PolyTyp=n.PolyType.ptSubject,this.Side=n.EdgeSide.esLeft,this.WindDelta=0,this.WindCnt=0,this.WindCnt2=0,this.OutIdx=0,this.Next=null,this.Prev=null,this.NextInLML=null,this.NextInAEL=null,this.PrevInAEL=null,this.NextInSEL=null,this.PrevInSEL=null},n.IntersectNode=function(){this.Edge1=null,this.Edge2=null,this.Pt=new n.IntPoint0},n.MyIntersectNodeSort=function(){},n.MyIntersectNodeSort.Compare=function(t,r){var o=r.Pt.Y-t.Pt.Y;return o>0?1:o<0?-1:0},n.LocalMinima=function(){this.Y=0,this.LeftBound=null,this.RightBound=null,this.Next=null},n.Scanbeam=function(){this.Y=0,this.Next=null},n.Maxima=function(){this.X=0,this.Next=null,this.Prev=null},n.OutRec=function(){this.Idx=0,this.IsHole=!1,this.IsOpen=!1,this.FirstLeft=null,this.Pts=null,this.BottomPt=null,this.PolyNode=null},n.OutPt=function(){this.Idx=0,this.Pt=new n.IntPoint0,this.Next=null,this.Prev=null},n.Join=function(){this.OutPt1=null,this.OutPt2=null,this.OffPt=new n.IntPoint0},n.ClipperBase=function(){this.m_MinimaList=null,this.m_CurrentLM=null,this.m_edges=new Array,this.m_UseFullRange=!1,this.m_HasOpenPaths=!1,this.PreserveCollinear=!1,this.m_Scanbeam=null,this.m_PolyOuts=null,this.m_ActiveEdges=null},n.ClipperBase.horizontal=-9007199254740992,n.ClipperBase.Skip=-2,n.ClipperBase.Unassigned=-1,n.ClipperBase.tolerance=1e-20,n.ClipperBase.loRange=47453132,n.ClipperBase.hiRange=0xfffffffffffff,n.ClipperBase.near_zero=function(t){return t>-n.ClipperBase.tolerance&&t<n.ClipperBase.tolerance},n.ClipperBase.IsHorizontal=function(t){return t.Delta.Y===0},n.ClipperBase.prototype.PointIsVertex=function(t,r){var o=r;do{if(n.IntPoint.op_Equality(o.Pt,t))return!0;o=o.Next}while(o!==r);return!1},n.ClipperBase.prototype.PointOnLineSegment=function(t,r,o,c){return c?t.X===r.X&&t.Y===r.Y||t.X===o.X&&t.Y===o.Y||t.X>r.X==t.X<o.X&&t.Y>r.Y==t.Y<o.Y&&q.op_Equality(q.Int128Mul(t.X-r.X,o.Y-r.Y),q.Int128Mul(o.X-r.X,t.Y-r.Y)):t.X===r.X&&t.Y===r.Y||t.X===o.X&&t.Y===o.Y||t.X>r.X==t.X<o.X&&t.Y>r.Y==t.Y<o.Y&&(t.X-r.X)*(o.Y-r.Y)===(o.X-r.X)*(t.Y-r.Y)},n.ClipperBase.prototype.PointOnPolygon=function(t,r,o){for(var c=r;;){if(this.PointOnLineSegment(t,c.Pt,c.Next.Pt,o))return!0;if(c=c.Next,c===r)break}return!1},n.ClipperBase.prototype.SlopesEqual=n.ClipperBase.SlopesEqual=function(){var t=arguments,r=t.length,o,c,h,m,g,S,b;return r===3?(o=t[0],c=t[1],b=t[2],b?q.op_Equality(q.Int128Mul(o.Delta.Y,c.Delta.X),q.Int128Mul(o.Delta.X,c.Delta.Y)):n.Cast_Int64(o.Delta.Y*c.Delta.X)===n.Cast_Int64(o.Delta.X*c.Delta.Y)):r===4?(h=t[0],m=t[1],g=t[2],b=t[3],b?q.op_Equality(q.Int128Mul(h.Y-m.Y,m.X-g.X),q.Int128Mul(h.X-m.X,m.Y-g.Y)):n.Cast_Int64((h.Y-m.Y)*(m.X-g.X))-n.Cast_Int64((h.X-m.X)*(m.Y-g.Y))===0):(h=t[0],m=t[1],g=t[2],S=t[3],b=t[4],b?q.op_Equality(q.Int128Mul(h.Y-m.Y,g.X-S.X),q.Int128Mul(h.X-m.X,g.Y-S.Y)):n.Cast_Int64((h.Y-m.Y)*(g.X-S.X))-n.Cast_Int64((h.X-m.X)*(g.Y-S.Y))===0)},n.ClipperBase.SlopesEqual3=function(t,r,o){return o?q.op_Equality(q.Int128Mul(t.Delta.Y,r.Delta.X),q.Int128Mul(t.Delta.X,r.Delta.Y)):n.Cast_Int64(t.Delta.Y*r.Delta.X)===n.Cast_Int64(t.Delta.X*r.Delta.Y)},n.ClipperBase.SlopesEqual4=function(t,r,o,c){return c?q.op_Equality(q.Int128Mul(t.Y-r.Y,r.X-o.X),q.Int128Mul(t.X-r.X,r.Y-o.Y)):n.Cast_Int64((t.Y-r.Y)*(r.X-o.X))-n.Cast_Int64((t.X-r.X)*(r.Y-o.Y))===0},n.ClipperBase.SlopesEqual5=function(t,r,o,c,h){return h?q.op_Equality(q.Int128Mul(t.Y-r.Y,o.X-c.X),q.Int128Mul(t.X-r.X,o.Y-c.Y)):n.Cast_Int64((t.Y-r.Y)*(o.X-c.X))-n.Cast_Int64((t.X-r.X)*(o.Y-c.Y))===0},n.ClipperBase.prototype.Clear=function(){this.DisposeLocalMinimaList();for(var t=0,r=this.m_edges.length;t<r;++t){for(var o=0,c=this.m_edges[t].length;o<c;++o)this.m_edges[t][o]=null;n.Clear(this.m_edges[t])}n.Clear(this.m_edges),this.m_UseFullRange=!1,this.m_HasOpenPaths=!1},n.ClipperBase.prototype.DisposeLocalMinimaList=function(){for(;this.m_MinimaList!==null;){var t=this.m_MinimaList.Next;this.m_MinimaList=null,this.m_MinimaList=t}this.m_CurrentLM=null},n.ClipperBase.prototype.RangeTest=function(t,r){r.Value?(t.X>n.ClipperBase.hiRange||t.Y>n.ClipperBase.hiRange||-t.X>n.ClipperBase.hiRange||-t.Y>n.ClipperBase.hiRange)&&n.Error("Coordinate outside allowed range in RangeTest()."):(t.X>n.ClipperBase.loRange||t.Y>n.ClipperBase.loRange||-t.X>n.ClipperBase.loRange||-t.Y>n.ClipperBase.loRange)&&(r.Value=!0,this.RangeTest(t,r))},n.ClipperBase.prototype.InitEdge=function(t,r,o,c){t.Next=r,t.Prev=o,t.Curr.X=c.X,t.Curr.Y=c.Y,n.use_xyz&&(t.Curr.Z=c.Z),t.OutIdx=-1},n.ClipperBase.prototype.InitEdge2=function(t,r){t.Curr.Y>=t.Next.Curr.Y?(t.Bot.X=t.Curr.X,t.Bot.Y=t.Curr.Y,n.use_xyz&&(t.Bot.Z=t.Curr.Z),t.Top.X=t.Next.Curr.X,t.Top.Y=t.Next.Curr.Y,n.use_xyz&&(t.Top.Z=t.Next.Curr.Z)):(t.Top.X=t.Curr.X,t.Top.Y=t.Curr.Y,n.use_xyz&&(t.Top.Z=t.Curr.Z),t.Bot.X=t.Next.Curr.X,t.Bot.Y=t.Next.Curr.Y,n.use_xyz&&(t.Bot.Z=t.Next.Curr.Z)),this.SetDx(t),t.PolyTyp=r},n.ClipperBase.prototype.FindNextLocMin=function(t){for(var r;;){for(;n.IntPoint.op_Inequality(t.Bot,t.Prev.Bot)||n.IntPoint.op_Equality(t.Curr,t.Top);)t=t.Next;if(t.Dx!==n.ClipperBase.horizontal&&t.Prev.Dx!==n.ClipperBase.horizontal)break;for(;t.Prev.Dx===n.ClipperBase.horizontal;)t=t.Prev;for(r=t;t.Dx===n.ClipperBase.horizontal;)t=t.Next;if(t.Top.Y!==t.Prev.Bot.Y){r.Prev.Bot.X<t.Bot.X&&(t=r);break}}return t},n.ClipperBase.prototype.ProcessBound=function(t,r){var o,c=t,h;if(c.OutIdx===n.ClipperBase.Skip){if(t=c,r){for(;t.Top.Y===t.Next.Bot.Y;)t=t.Next;for(;t!==c&&t.Dx===n.ClipperBase.horizontal;)t=t.Prev}else{for(;t.Top.Y===t.Prev.Bot.Y;)t=t.Prev;for(;t!==c&&t.Dx===n.ClipperBase.horizontal;)t=t.Next}if(t===c)r?c=t.Next:c=t.Prev;else{r?t=c.Next:t=c.Prev;var m=new n.LocalMinima;m.Next=null,m.Y=t.Bot.Y,m.LeftBound=null,m.RightBound=t,t.WindDelta=0,c=this.ProcessBound(t,r),this.InsertLocalMinima(m)}return c}if(t.Dx===n.ClipperBase.horizontal&&(r?o=t.Prev:o=t.Next,o.Dx===n.ClipperBase.horizontal?o.Bot.X!==t.Bot.X&&o.Top.X!==t.Bot.X&&this.ReverseHorizontal(t):o.Bot.X!==t.Bot.X&&this.ReverseHorizontal(t)),o=t,r){for(;c.Top.Y===c.Next.Bot.Y&&c.Next.OutIdx!==n.ClipperBase.Skip;)c=c.Next;if(c.Dx===n.ClipperBase.horizontal&&c.Next.OutIdx!==n.ClipperBase.Skip){for(h=c;h.Prev.Dx===n.ClipperBase.horizontal;)h=h.Prev;h.Prev.Top.X>c.Next.Top.X&&(c=h.Prev)}for(;t!==c;)t.NextInLML=t.Next,t.Dx===n.ClipperBase.horizontal&&t!==o&&t.Bot.X!==t.Prev.Top.X&&this.ReverseHorizontal(t),t=t.Next;t.Dx===n.ClipperBase.horizontal&&t!==o&&t.Bot.X!==t.Prev.Top.X&&this.ReverseHorizontal(t),c=c.Next}else{for(;c.Top.Y===c.Prev.Bot.Y&&c.Prev.OutIdx!==n.ClipperBase.Skip;)c=c.Prev;if(c.Dx===n.ClipperBase.horizontal&&c.Prev.OutIdx!==n.ClipperBase.Skip){for(h=c;h.Next.Dx===n.ClipperBase.horizontal;)h=h.Next;(h.Next.Top.X===c.Prev.Top.X||h.Next.Top.X>c.Prev.Top.X)&&(c=h.Next)}for(;t!==c;)t.NextInLML=t.Prev,t.Dx===n.ClipperBase.horizontal&&t!==o&&t.Bot.X!==t.Next.Top.X&&this.ReverseHorizontal(t),t=t.Prev;t.Dx===n.ClipperBase.horizontal&&t!==o&&t.Bot.X!==t.Next.Top.X&&this.ReverseHorizontal(t),c=c.Prev}return c},n.ClipperBase.prototype.AddPath=function(t,r,o){n.use_lines?!o&&r===n.PolyType.ptClip&&n.Error("AddPath: Open paths must be subject."):o||n.Error("AddPath: Open paths have been disabled.");var c=t.length-1;if(o)for(;c>0&&n.IntPoint.op_Equality(t[c],t[0]);)--c;for(;c>0&&n.IntPoint.op_Equality(t[c],t[c-1]);)--c;if(o&&c<2||!o&&c<1)return!1;for(var h=new Array,m=0;m<=c;m++)h.push(new n.TEdge);var g=!0;h[1].Curr.X=t[1].X,h[1].Curr.Y=t[1].Y,n.use_xyz&&(h[1].Curr.Z=t[1].Z);var S={Value:this.m_UseFullRange};this.RangeTest(t[0],S),this.m_UseFullRange=S.Value,S.Value=this.m_UseFullRange,this.RangeTest(t[c],S),this.m_UseFullRange=S.Value,this.InitEdge(h[0],h[1],h[c],t[0]),this.InitEdge(h[c],h[0],h[c-1],t[c]);for(var m=c-1;m>=1;--m)S.Value=this.m_UseFullRange,this.RangeTest(t[m],S),this.m_UseFullRange=S.Value,this.InitEdge(h[m],h[m+1],h[m-1],t[m]);for(var b=h[0],A=b,R=b;;){if(A.Curr===A.Next.Curr&&(o||A.Next!==b)){if(A===A.Next)break;A===b&&(b=A.Next),A=this.RemoveEdge(A),R=A;continue}if(A.Prev===A.Next)break;if(o&&n.ClipperBase.SlopesEqual4(A.Prev.Curr,A.Curr,A.Next.Curr,this.m_UseFullRange)&&(!this.PreserveCollinear||!this.Pt2IsBetweenPt1AndPt3(A.Prev.Curr,A.Curr,A.Next.Curr))){A===b&&(b=A.Next),A=this.RemoveEdge(A),A=A.Prev,R=A;continue}if(A=A.Next,A===R||!o&&A.Next===b)break}if(!o&&A===A.Next||o&&A.Prev===A.Next)return!1;o||(this.m_HasOpenPaths=!0,b.Prev.OutIdx=n.ClipperBase.Skip),A=b;do this.InitEdge2(A,r),A=A.Next,g&&A.Curr.Y!==b.Curr.Y&&(g=!1);while(A!==b);if(g){if(o)return!1;A.Prev.OutIdx=n.ClipperBase.Skip;var C=new n.LocalMinima;for(C.Next=null,C.Y=A.Bot.Y,C.LeftBound=null,C.RightBound=A,C.RightBound.Side=n.EdgeSide.esRight,C.RightBound.WindDelta=0;A.Bot.X!==A.Prev.Top.X&&this.ReverseHorizontal(A),A.Next.OutIdx!==n.ClipperBase.Skip;)A.NextInLML=A.Next,A=A.Next;return this.InsertLocalMinima(C),this.m_edges.push(h),!0}this.m_edges.push(h);var O,X=null;for(n.IntPoint.op_Equality(A.Prev.Bot,A.Prev.Top)&&(A=A.Next);A=this.FindNextLocMin(A),A!==X;){X===null&&(X=A);var C=new n.LocalMinima;C.Next=null,C.Y=A.Bot.Y,A.Dx<A.Prev.Dx?(C.LeftBound=A.Prev,C.RightBound=A,O=!1):(C.LeftBound=A,C.RightBound=A.Prev,O=!0),C.LeftBound.Side=n.EdgeSide.esLeft,C.RightBound.Side=n.EdgeSide.esRight,o?C.LeftBound.Next===C.RightBound?C.LeftBound.WindDelta=-1:C.LeftBound.WindDelta=1:C.LeftBound.WindDelta=0,C.RightBound.WindDelta=-C.LeftBound.WindDelta,A=this.ProcessBound(C.LeftBound,O),A.OutIdx===n.ClipperBase.Skip&&(A=this.ProcessBound(A,O));var J=this.ProcessBound(C.RightBound,!O);J.OutIdx===n.ClipperBase.Skip&&(J=this.ProcessBound(J,!O)),C.LeftBound.OutIdx===n.ClipperBase.Skip?C.LeftBound=null:C.RightBound.OutIdx===n.ClipperBase.Skip&&(C.RightBound=null),this.InsertLocalMinima(C),O||(A=J)}return!0},n.ClipperBase.prototype.AddPaths=function(t,r,o){for(var c=!1,h=0,m=t.length;h<m;++h)this.AddPath(t[h],r,o)&&(c=!0);return c},n.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3=function(t,r,o){return n.IntPoint.op_Equality(t,o)||n.IntPoint.op_Equality(t,r)||n.IntPoint.op_Equality(o,r)?!1:t.X!==o.X?r.X>t.X==r.X<o.X:r.Y>t.Y==r.Y<o.Y},n.ClipperBase.prototype.RemoveEdge=function(t){t.Prev.Next=t.Next,t.Next.Prev=t.Prev;var r=t.Next;return t.Prev=null,r},n.ClipperBase.prototype.SetDx=function(t){t.Delta.X=t.Top.X-t.Bot.X,t.Delta.Y=t.Top.Y-t.Bot.Y,t.Delta.Y===0?t.Dx=n.ClipperBase.horizontal:t.Dx=t.Delta.X/t.Delta.Y},n.ClipperBase.prototype.InsertLocalMinima=function(t){if(this.m_MinimaList===null)this.m_MinimaList=t;else if(t.Y>=this.m_MinimaList.Y)t.Next=this.m_MinimaList,this.m_MinimaList=t;else{for(var r=this.m_MinimaList;r.Next!==null&&t.Y<r.Next.Y;)r=r.Next;t.Next=r.Next,r.Next=t}},n.ClipperBase.prototype.PopLocalMinima=function(t,r){return r.v=this.m_CurrentLM,this.m_CurrentLM!==null&&this.m_CurrentLM.Y===t?(this.m_CurrentLM=this.m_CurrentLM.Next,!0):!1},n.ClipperBase.prototype.ReverseHorizontal=function(t){var r=t.Top.X;t.Top.X=t.Bot.X,t.Bot.X=r,n.use_xyz&&(r=t.Top.Z,t.Top.Z=t.Bot.Z,t.Bot.Z=r)},n.ClipperBase.prototype.Reset=function(){if(this.m_CurrentLM=this.m_MinimaList,this.m_CurrentLM!==null){this.m_Scanbeam=null;for(var t=this.m_MinimaList;t!==null;){this.InsertScanbeam(t.Y);var r=t.LeftBound;r!==null&&(r.Curr.X=r.Bot.X,r.Curr.Y=r.Bot.Y,n.use_xyz&&(r.Curr.Z=r.Bot.Z),r.OutIdx=n.ClipperBase.Unassigned),r=t.RightBound,r!==null&&(r.Curr.X=r.Bot.X,r.Curr.Y=r.Bot.Y,n.use_xyz&&(r.Curr.Z=r.Bot.Z),r.OutIdx=n.ClipperBase.Unassigned),t=t.Next}this.m_ActiveEdges=null}},n.ClipperBase.prototype.InsertScanbeam=function(t){if(this.m_Scanbeam===null)this.m_Scanbeam=new n.Scanbeam,this.m_Scanbeam.Next=null,this.m_Scanbeam.Y=t;else if(t>this.m_Scanbeam.Y){var r=new n.Scanbeam;r.Y=t,r.Next=this.m_Scanbeam,this.m_Scanbeam=r}else{for(var o=this.m_Scanbeam;o.Next!==null&&t<=o.Next.Y;)o=o.Next;if(t===o.Y)return;var c=new n.Scanbeam;c.Y=t,c.Next=o.Next,o.Next=c}},n.ClipperBase.prototype.PopScanbeam=function(t){return this.m_Scanbeam===null?(t.v=0,!1):(t.v=this.m_Scanbeam.Y,this.m_Scanbeam=this.m_Scanbeam.Next,!0)},n.ClipperBase.prototype.LocalMinimaPending=function(){return this.m_CurrentLM!==null},n.ClipperBase.prototype.CreateOutRec=function(){var t=new n.OutRec;return t.Idx=n.ClipperBase.Unassigned,t.IsHole=!1,t.IsOpen=!1,t.FirstLeft=null,t.Pts=null,t.BottomPt=null,t.PolyNode=null,this.m_PolyOuts.push(t),t.Idx=this.m_PolyOuts.length-1,t},n.ClipperBase.prototype.DisposeOutRec=function(t){var r=this.m_PolyOuts[t];r.Pts=null,r=null,this.m_PolyOuts[t]=null},n.ClipperBase.prototype.UpdateEdgeIntoAEL=function(t){t.NextInLML===null&&n.Error("UpdateEdgeIntoAEL: invalid call");var r=t.PrevInAEL,o=t.NextInAEL;return t.NextInLML.OutIdx=t.OutIdx,r!==null?r.NextInAEL=t.NextInLML:this.m_ActiveEdges=t.NextInLML,o!==null&&(o.PrevInAEL=t.NextInLML),t.NextInLML.Side=t.Side,t.NextInLML.WindDelta=t.WindDelta,t.NextInLML.WindCnt=t.WindCnt,t.NextInLML.WindCnt2=t.WindCnt2,t=t.NextInLML,t.Curr.X=t.Bot.X,t.Curr.Y=t.Bot.Y,t.PrevInAEL=r,t.NextInAEL=o,n.ClipperBase.IsHorizontal(t)||this.InsertScanbeam(t.Top.Y),t},n.ClipperBase.prototype.SwapPositionsInAEL=function(t,r){if(!(t.NextInAEL===t.PrevInAEL||r.NextInAEL===r.PrevInAEL)){if(t.NextInAEL===r){var o=r.NextInAEL;o!==null&&(o.PrevInAEL=t);var c=t.PrevInAEL;c!==null&&(c.NextInAEL=r),r.PrevInAEL=c,r.NextInAEL=t,t.PrevInAEL=r,t.NextInAEL=o}else if(r.NextInAEL===t){var h=t.NextInAEL;h!==null&&(h.PrevInAEL=r);var m=r.PrevInAEL;m!==null&&(m.NextInAEL=t),t.PrevInAEL=m,t.NextInAEL=r,r.PrevInAEL=t,r.NextInAEL=h}else{var g=t.NextInAEL,S=t.PrevInAEL;t.NextInAEL=r.NextInAEL,t.NextInAEL!==null&&(t.NextInAEL.PrevInAEL=t),t.PrevInAEL=r.PrevInAEL,t.PrevInAEL!==null&&(t.PrevInAEL.NextInAEL=t),r.NextInAEL=g,r.NextInAEL!==null&&(r.NextInAEL.PrevInAEL=r),r.PrevInAEL=S,r.PrevInAEL!==null&&(r.PrevInAEL.NextInAEL=r)}t.PrevInAEL===null?this.m_ActiveEdges=t:r.PrevInAEL===null&&(this.m_ActiveEdges=r)}},n.ClipperBase.prototype.DeleteFromAEL=function(t){var r=t.PrevInAEL,o=t.NextInAEL;r===null&&o===null&&t!==this.m_ActiveEdges||(r!==null?r.NextInAEL=o:this.m_ActiveEdges=o,o!==null&&(o.PrevInAEL=r),t.NextInAEL=null,t.PrevInAEL=null)},n.Clipper=function(t){typeof t>"u"&&(t=0),this.m_PolyOuts=null,this.m_ClipType=n.ClipType.ctIntersection,this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=null,this.m_IntersectNodeComparer=null,this.m_ExecuteLocked=!1,this.m_ClipFillType=n.PolyFillType.pftEvenOdd,this.m_SubjFillType=n.PolyFillType.pftEvenOdd,this.m_Joins=null,this.m_GhostJoins=null,this.m_UsingPolyTree=!1,this.ReverseSolution=!1,this.StrictlySimple=!1,n.ClipperBase.call(this),this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=new Array,this.m_IntersectNodeComparer=n.MyIntersectNodeSort.Compare,this.m_ExecuteLocked=!1,this.m_UsingPolyTree=!1,this.m_PolyOuts=new Array,this.m_Joins=new Array,this.m_GhostJoins=new Array,this.ReverseSolution=(1&t)!==0,this.StrictlySimple=(2&t)!==0,this.PreserveCollinear=(4&t)!==0,n.use_xyz&&(this.ZFillFunction=null)},n.Clipper.ioReverseSolution=1,n.Clipper.ioStrictlySimple=2,n.Clipper.ioPreserveCollinear=4,n.Clipper.prototype.Clear=function(){this.m_edges.length!==0&&(this.DisposeAllPolyPts(),n.ClipperBase.prototype.Clear.call(this))},n.Clipper.prototype.InsertMaxima=function(t){var r=new n.Maxima;if(r.X=t,this.m_Maxima===null)this.m_Maxima=r,this.m_Maxima.Next=null,this.m_Maxima.Prev=null;else if(t<this.m_Maxima.X)r.Next=this.m_Maxima,r.Prev=null,this.m_Maxima=r;else{for(var o=this.m_Maxima;o.Next!==null&&t>=o.Next.X;)o=o.Next;if(t===o.X)return;r.Next=o.Next,r.Prev=o,o.Next!==null&&(o.Next.Prev=r),o.Next=r}},n.Clipper.prototype.Execute=function(){var t=arguments,r=t.length,o=t[1]instanceof n.PolyTree;if(r===4&&!o){var c=t[0],h=t[1],m=t[2],g=t[3];if(this.m_ExecuteLocked)return!1;this.m_HasOpenPaths&&n.Error("Error: PolyTree struct is needed for open path clipping."),this.m_ExecuteLocked=!0,n.Clear(h),this.m_SubjFillType=m,this.m_ClipFillType=g,this.m_ClipType=c,this.m_UsingPolyTree=!1;try{var S=this.ExecuteInternal();S&&this.BuildResult(h)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return S}else if(r===4&&o){var c=t[0],b=t[1],m=t[2],g=t[3];if(this.m_ExecuteLocked)return!1;this.m_ExecuteLocked=!0,this.m_SubjFillType=m,this.m_ClipFillType=g,this.m_ClipType=c,this.m_UsingPolyTree=!0;try{var S=this.ExecuteInternal();S&&this.BuildResult2(b)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return S}else if(r===2&&!o){var c=t[0],h=t[1];return this.Execute(c,h,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}else if(r===2&&o){var c=t[0],b=t[1];return this.Execute(c,b,n.PolyFillType.pftEvenOdd,n.PolyFillType.pftEvenOdd)}},n.Clipper.prototype.FixHoleLinkage=function(t){if(!(t.FirstLeft===null||t.IsHole!==t.FirstLeft.IsHole&&t.FirstLeft.Pts!==null)){for(var r=t.FirstLeft;r!==null&&(r.IsHole===t.IsHole||r.Pts===null);)r=r.FirstLeft;t.FirstLeft=r}},n.Clipper.prototype.ExecuteInternal=function(){try{this.Reset(),this.m_SortedEdges=null,this.m_Maxima=null;var t={},r={};if(!this.PopScanbeam(t))return!1;for(this.InsertLocalMinimaIntoAEL(t.v);this.PopScanbeam(r)||this.LocalMinimaPending();){if(this.ProcessHorizontals(),this.m_GhostJoins.length=0,!this.ProcessIntersections(r.v))return!1;this.ProcessEdgesAtTopOfScanbeam(r.v),t.v=r.v,this.InsertLocalMinimaIntoAEL(t.v)}var o,c,h;for(c=0,h=this.m_PolyOuts.length;c<h;c++)o=this.m_PolyOuts[c],!(o.Pts===null||o.IsOpen)&&(o.IsHole^this.ReverseSolution)==this.Area$1(o)>0&&this.ReversePolyPtLinks(o.Pts);for(this.JoinCommonEdges(),c=0,h=this.m_PolyOuts.length;c<h;c++)o=this.m_PolyOuts[c],o.Pts!==null&&(o.IsOpen?this.FixupOutPolyline(o):this.FixupOutPolygon(o));return this.StrictlySimple&&this.DoSimplePolygons(),!0}finally{this.m_Joins.length=0,this.m_GhostJoins.length=0}},n.Clipper.prototype.DisposeAllPolyPts=function(){for(var t=0,r=this.m_PolyOuts.length;t<r;++t)this.DisposeOutRec(t);n.Clear(this.m_PolyOuts)},n.Clipper.prototype.AddJoin=function(t,r,o){var c=new n.Join;c.OutPt1=t,c.OutPt2=r,c.OffPt.X=o.X,c.OffPt.Y=o.Y,n.use_xyz&&(c.OffPt.Z=o.Z),this.m_Joins.push(c)},n.Clipper.prototype.AddGhostJoin=function(t,r){var o=new n.Join;o.OutPt1=t,o.OffPt.X=r.X,o.OffPt.Y=r.Y,n.use_xyz&&(o.OffPt.Z=r.Z),this.m_GhostJoins.push(o)},n.Clipper.prototype.SetZ=function(t,r,o){if(this.ZFillFunction!==null){if(t.Z!==0||this.ZFillFunction===null)return;n.IntPoint.op_Equality(t,r.Bot)?t.Z=r.Bot.Z:n.IntPoint.op_Equality(t,r.Top)?t.Z=r.Top.Z:n.IntPoint.op_Equality(t,o.Bot)?t.Z=o.Bot.Z:n.IntPoint.op_Equality(t,o.Top)?t.Z=o.Top.Z:this.ZFillFunction(r.Bot,r.Top,o.Bot,o.Top,t)}},n.Clipper.prototype.InsertLocalMinimaIntoAEL=function(t){for(var r={},o,c;this.PopLocalMinima(t,r);){o=r.v.LeftBound,c=r.v.RightBound;var h=null;if(o===null?(this.InsertEdgeIntoAEL(c,null),this.SetWindingCount(c),this.IsContributing(c)&&(h=this.AddOutPt(c,c.Bot))):c===null?(this.InsertEdgeIntoAEL(o,null),this.SetWindingCount(o),this.IsContributing(o)&&(h=this.AddOutPt(o,o.Bot)),this.InsertScanbeam(o.Top.Y)):(this.InsertEdgeIntoAEL(o,null),this.InsertEdgeIntoAEL(c,o),this.SetWindingCount(o),c.WindCnt=o.WindCnt,c.WindCnt2=o.WindCnt2,this.IsContributing(o)&&(h=this.AddLocalMinPoly(o,c,o.Bot)),this.InsertScanbeam(o.Top.Y)),c!==null&&(n.ClipperBase.IsHorizontal(c)?(c.NextInLML!==null&&this.InsertScanbeam(c.NextInLML.Top.Y),this.AddEdgeToSEL(c)):this.InsertScanbeam(c.Top.Y)),!(o===null||c===null)){if(h!==null&&n.ClipperBase.IsHorizontal(c)&&this.m_GhostJoins.length>0&&c.WindDelta!==0)for(var m=0,g=this.m_GhostJoins.length;m<g;m++){var S=this.m_GhostJoins[m];this.HorzSegmentsOverlap(S.OutPt1.Pt.X,S.OffPt.X,c.Bot.X,c.Top.X)&&this.AddJoin(S.OutPt1,h,S.OffPt)}if(o.OutIdx>=0&&o.PrevInAEL!==null&&o.PrevInAEL.Curr.X===o.Bot.X&&o.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(o.PrevInAEL.Curr,o.PrevInAEL.Top,o.Curr,o.Top,this.m_UseFullRange)&&o.WindDelta!==0&&o.PrevInAEL.WindDelta!==0){var b=this.AddOutPt(o.PrevInAEL,o.Bot);this.AddJoin(h,b,o.Top)}if(o.NextInAEL!==c){if(c.OutIdx>=0&&c.PrevInAEL.OutIdx>=0&&n.ClipperBase.SlopesEqual5(c.PrevInAEL.Curr,c.PrevInAEL.Top,c.Curr,c.Top,this.m_UseFullRange)&&c.WindDelta!==0&&c.PrevInAEL.WindDelta!==0){var b=this.AddOutPt(c.PrevInAEL,c.Bot);this.AddJoin(h,b,c.Top)}var A=o.NextInAEL;if(A!==null)for(;A!==c;)this.IntersectEdges(c,A,o.Curr),A=A.NextInAEL}}}},n.Clipper.prototype.InsertEdgeIntoAEL=function(t,r){if(this.m_ActiveEdges===null)t.PrevInAEL=null,t.NextInAEL=null,this.m_ActiveEdges=t;else if(r===null&&this.E2InsertsBeforeE1(this.m_ActiveEdges,t))t.PrevInAEL=null,t.NextInAEL=this.m_ActiveEdges,this.m_ActiveEdges.PrevInAEL=t,this.m_ActiveEdges=t;else{for(r===null&&(r=this.m_ActiveEdges);r.NextInAEL!==null&&!this.E2InsertsBeforeE1(r.NextInAEL,t);)r=r.NextInAEL;t.NextInAEL=r.NextInAEL,r.NextInAEL!==null&&(r.NextInAEL.PrevInAEL=t),t.PrevInAEL=r,r.NextInAEL=t}},n.Clipper.prototype.E2InsertsBeforeE1=function(t,r){return r.Curr.X===t.Curr.X?r.Top.Y>t.Top.Y?r.Top.X<n.Clipper.TopX(t,r.Top.Y):t.Top.X>n.Clipper.TopX(r,t.Top.Y):r.Curr.X<t.Curr.X},n.Clipper.prototype.IsEvenOddFillType=function(t){return t.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType===n.PolyFillType.pftEvenOdd:this.m_ClipFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsEvenOddAltFillType=function(t){return t.PolyTyp===n.PolyType.ptSubject?this.m_ClipFillType===n.PolyFillType.pftEvenOdd:this.m_SubjFillType===n.PolyFillType.pftEvenOdd},n.Clipper.prototype.IsContributing=function(t){var r,o;switch(t.PolyTyp===n.PolyType.ptSubject?(r=this.m_SubjFillType,o=this.m_ClipFillType):(r=this.m_ClipFillType,o=this.m_SubjFillType),r){case n.PolyFillType.pftEvenOdd:if(t.WindDelta===0&&t.WindCnt!==1)return!1;break;case n.PolyFillType.pftNonZero:if(Math.abs(t.WindCnt)!==1)return!1;break;case n.PolyFillType.pftPositive:if(t.WindCnt!==1)return!1;break;default:if(t.WindCnt!==-1)return!1;break}switch(this.m_ClipType){case n.ClipType.ctIntersection:switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2!==0;case n.PolyFillType.pftPositive:return t.WindCnt2>0;default:return t.WindCnt2<0}case n.ClipType.ctUnion:switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2===0;case n.PolyFillType.pftPositive:return t.WindCnt2<=0;default:return t.WindCnt2>=0}case n.ClipType.ctDifference:if(t.PolyTyp===n.PolyType.ptSubject)switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2===0;case n.PolyFillType.pftPositive:return t.WindCnt2<=0;default:return t.WindCnt2>=0}else switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2!==0;case n.PolyFillType.pftPositive:return t.WindCnt2>0;default:return t.WindCnt2<0}case n.ClipType.ctXor:if(t.WindDelta===0)switch(o){case n.PolyFillType.pftEvenOdd:case n.PolyFillType.pftNonZero:return t.WindCnt2===0;case n.PolyFillType.pftPositive:return t.WindCnt2<=0;default:return t.WindCnt2>=0}else return!0}return!0},n.Clipper.prototype.SetWindingCount=function(t){for(var r=t.PrevInAEL;r!==null&&(r.PolyTyp!==t.PolyTyp||r.WindDelta===0);)r=r.PrevInAEL;if(r===null){var o=t.PolyTyp===n.PolyType.ptSubject?this.m_SubjFillType:this.m_ClipFillType;t.WindDelta===0?t.WindCnt=o===n.PolyFillType.pftNegative?-1:1:t.WindCnt=t.WindDelta,t.WindCnt2=0,r=this.m_ActiveEdges}else if(t.WindDelta===0&&this.m_ClipType!==n.ClipType.ctUnion)t.WindCnt=1,t.WindCnt2=r.WindCnt2,r=r.NextInAEL;else if(this.IsEvenOddFillType(t)){if(t.WindDelta===0){for(var c=!0,h=r.PrevInAEL;h!==null;)h.PolyTyp===r.PolyTyp&&h.WindDelta!==0&&(c=!c),h=h.PrevInAEL;t.WindCnt=c?0:1}else t.WindCnt=t.WindDelta;t.WindCnt2=r.WindCnt2,r=r.NextInAEL}else r.WindCnt*r.WindDelta<0?Math.abs(r.WindCnt)>1?r.WindDelta*t.WindDelta<0?t.WindCnt=r.WindCnt:t.WindCnt=r.WindCnt+t.WindDelta:t.WindCnt=t.WindDelta===0?1:t.WindDelta:t.WindDelta===0?t.WindCnt=r.WindCnt<0?r.WindCnt-1:r.WindCnt+1:r.WindDelta*t.WindDelta<0?t.WindCnt=r.WindCnt:t.WindCnt=r.WindCnt+t.WindDelta,t.WindCnt2=r.WindCnt2,r=r.NextInAEL;if(this.IsEvenOddAltFillType(t))for(;r!==t;)r.WindDelta!==0&&(t.WindCnt2=t.WindCnt2===0?1:0),r=r.NextInAEL;else for(;r!==t;)t.WindCnt2+=r.WindDelta,r=r.NextInAEL},n.Clipper.prototype.AddEdgeToSEL=function(t){this.m_SortedEdges===null?(this.m_SortedEdges=t,t.PrevInSEL=null,t.NextInSEL=null):(t.NextInSEL=this.m_SortedEdges,t.PrevInSEL=null,this.m_SortedEdges.PrevInSEL=t,this.m_SortedEdges=t)},n.Clipper.prototype.PopEdgeFromSEL=function(t){if(t.v=this.m_SortedEdges,t.v===null)return!1;var r=t.v;return this.m_SortedEdges=t.v.NextInSEL,this.m_SortedEdges!==null&&(this.m_SortedEdges.PrevInSEL=null),r.NextInSEL=null,r.PrevInSEL=null,!0},n.Clipper.prototype.CopyAELToSEL=function(){var t=this.m_ActiveEdges;for(this.m_SortedEdges=t;t!==null;)t.PrevInSEL=t.PrevInAEL,t.NextInSEL=t.NextInAEL,t=t.NextInAEL},n.Clipper.prototype.SwapPositionsInSEL=function(t,r){if(!(t.NextInSEL===null&&t.PrevInSEL===null)&&!(r.NextInSEL===null&&r.PrevInSEL===null)){if(t.NextInSEL===r){var o=r.NextInSEL;o!==null&&(o.PrevInSEL=t);var c=t.PrevInSEL;c!==null&&(c.NextInSEL=r),r.PrevInSEL=c,r.NextInSEL=t,t.PrevInSEL=r,t.NextInSEL=o}else if(r.NextInSEL===t){var o=t.NextInSEL;o!==null&&(o.PrevInSEL=r);var c=r.PrevInSEL;c!==null&&(c.NextInSEL=t),t.PrevInSEL=c,t.NextInSEL=r,r.PrevInSEL=t,r.NextInSEL=o}else{var o=t.NextInSEL,c=t.PrevInSEL;t.NextInSEL=r.NextInSEL,t.NextInSEL!==null&&(t.NextInSEL.PrevInSEL=t),t.PrevInSEL=r.PrevInSEL,t.PrevInSEL!==null&&(t.PrevInSEL.NextInSEL=t),r.NextInSEL=o,r.NextInSEL!==null&&(r.NextInSEL.PrevInSEL=r),r.PrevInSEL=c,r.PrevInSEL!==null&&(r.PrevInSEL.NextInSEL=r)}t.PrevInSEL===null?this.m_SortedEdges=t:r.PrevInSEL===null&&(this.m_SortedEdges=r)}},n.Clipper.prototype.AddLocalMaxPoly=function(t,r,o){this.AddOutPt(t,o),r.WindDelta===0&&this.AddOutPt(r,o),t.OutIdx===r.OutIdx?(t.OutIdx=-1,r.OutIdx=-1):t.OutIdx<r.OutIdx?this.AppendPolygon(t,r):this.AppendPolygon(r,t)},n.Clipper.prototype.AddLocalMinPoly=function(t,r,o){var c,h,m;if(n.ClipperBase.IsHorizontal(r)||t.Dx>r.Dx?(c=this.AddOutPt(t,o),r.OutIdx=t.OutIdx,t.Side=n.EdgeSide.esLeft,r.Side=n.EdgeSide.esRight,h=t,h.PrevInAEL===r?m=r.PrevInAEL:m=h.PrevInAEL):(c=this.AddOutPt(r,o),t.OutIdx=r.OutIdx,t.Side=n.EdgeSide.esRight,r.Side=n.EdgeSide.esLeft,h=r,h.PrevInAEL===t?m=t.PrevInAEL:m=h.PrevInAEL),m!==null&&m.OutIdx>=0&&m.Top.Y<o.Y&&h.Top.Y<o.Y){var g=n.Clipper.TopX(m,o.Y),S=n.Clipper.TopX(h,o.Y);if(g===S&&h.WindDelta!==0&&m.WindDelta!==0&&n.ClipperBase.SlopesEqual5(new n.IntPoint2(g,o.Y),m.Top,new n.IntPoint2(S,o.Y),h.Top,this.m_UseFullRange)){var b=this.AddOutPt(m,o);this.AddJoin(c,b,h.Top)}}return c},n.Clipper.prototype.AddOutPt=function(t,r){if(t.OutIdx<0){var o=this.CreateOutRec();o.IsOpen=t.WindDelta===0;var c=new n.OutPt;return o.Pts=c,c.Idx=o.Idx,c.Pt.X=r.X,c.Pt.Y=r.Y,n.use_xyz&&(c.Pt.Z=r.Z),c.Next=c,c.Prev=c,o.IsOpen||this.SetHoleState(t,o),t.OutIdx=o.Idx,c}else{var o=this.m_PolyOuts[t.OutIdx],h=o.Pts,m=t.Side===n.EdgeSide.esLeft;if(m&&n.IntPoint.op_Equality(r,h.Pt))return h;if(!m&&n.IntPoint.op_Equality(r,h.Prev.Pt))return h.Prev;var c=new n.OutPt;return c.Idx=o.Idx,c.Pt.X=r.X,c.Pt.Y=r.Y,n.use_xyz&&(c.Pt.Z=r.Z),c.Next=h,c.Prev=h.Prev,c.Prev.Next=c,h.Prev=c,m&&(o.Pts=c),c}},n.Clipper.prototype.GetLastOutPt=function(t){var r=this.m_PolyOuts[t.OutIdx];return t.Side===n.EdgeSide.esLeft?r.Pts:r.Pts.Prev},n.Clipper.prototype.SwapPoints=function(t,r){var o=new n.IntPoint1(t.Value);t.Value.X=r.Value.X,t.Value.Y=r.Value.Y,n.use_xyz&&(t.Value.Z=r.Value.Z),r.Value.X=o.X,r.Value.Y=o.Y,n.use_xyz&&(r.Value.Z=o.Z)},n.Clipper.prototype.HorzSegmentsOverlap=function(t,r,o,c){var h;return t>r&&(h=t,t=r,r=h),o>c&&(h=o,o=c,c=h),t<c&&o<r},n.Clipper.prototype.SetHoleState=function(t,r){for(var o=t.PrevInAEL,c=null;o!==null;)o.OutIdx>=0&&o.WindDelta!==0&&(c===null?c=o:c.OutIdx===o.OutIdx&&(c=null)),o=o.PrevInAEL;c===null?(r.FirstLeft=null,r.IsHole=!1):(r.FirstLeft=this.m_PolyOuts[c.OutIdx],r.IsHole=!r.FirstLeft.IsHole)},n.Clipper.prototype.GetDx=function(t,r){return t.Y===r.Y?n.ClipperBase.horizontal:(r.X-t.X)/(r.Y-t.Y)},n.Clipper.prototype.FirstIsBottomPt=function(t,r){for(var o=t.Prev;n.IntPoint.op_Equality(o.Pt,t.Pt)&&o!==t;)o=o.Prev;var c=Math.abs(this.GetDx(t.Pt,o.Pt));for(o=t.Next;n.IntPoint.op_Equality(o.Pt,t.Pt)&&o!==t;)o=o.Next;var h=Math.abs(this.GetDx(t.Pt,o.Pt));for(o=r.Prev;n.IntPoint.op_Equality(o.Pt,r.Pt)&&o!==r;)o=o.Prev;var m=Math.abs(this.GetDx(r.Pt,o.Pt));for(o=r.Next;n.IntPoint.op_Equality(o.Pt,r.Pt)&&o!==r;)o=o.Next;var g=Math.abs(this.GetDx(r.Pt,o.Pt));return Math.max(c,h)===Math.max(m,g)&&Math.min(c,h)===Math.min(m,g)?this.Area(t)>0:c>=m&&c>=g||h>=m&&h>=g},n.Clipper.prototype.GetBottomPt=function(t){for(var r=null,o=t.Next;o!==t;)o.Pt.Y>t.Pt.Y?(t=o,r=null):o.Pt.Y===t.Pt.Y&&o.Pt.X<=t.Pt.X&&(o.Pt.X<t.Pt.X?(r=null,t=o):o.Next!==t&&o.Prev!==t&&(r=o)),o=o.Next;if(r!==null)for(;r!==o;)for(this.FirstIsBottomPt(o,r)||(t=r),r=r.Next;n.IntPoint.op_Inequality(r.Pt,t.Pt);)r=r.Next;return t},n.Clipper.prototype.GetLowermostRec=function(t,r){t.BottomPt===null&&(t.BottomPt=this.GetBottomPt(t.Pts)),r.BottomPt===null&&(r.BottomPt=this.GetBottomPt(r.Pts));var o=t.BottomPt,c=r.BottomPt;return o.Pt.Y>c.Pt.Y?t:o.Pt.Y<c.Pt.Y?r:o.Pt.X<c.Pt.X?t:o.Pt.X>c.Pt.X||o.Next===o?r:c.Next===c||this.FirstIsBottomPt(o,c)?t:r},n.Clipper.prototype.OutRec1RightOfOutRec2=function(t,r){do if(t=t.FirstLeft,t===r)return!0;while(t!==null);return!1},n.Clipper.prototype.GetOutRec=function(t){for(var r=this.m_PolyOuts[t];r!==this.m_PolyOuts[r.Idx];)r=this.m_PolyOuts[r.Idx];return r},n.Clipper.prototype.AppendPolygon=function(t,r){var o=this.m_PolyOuts[t.OutIdx],c=this.m_PolyOuts[r.OutIdx],h;this.OutRec1RightOfOutRec2(o,c)?h=c:this.OutRec1RightOfOutRec2(c,o)?h=o:h=this.GetLowermostRec(o,c);var m=o.Pts,g=m.Prev,S=c.Pts,b=S.Prev;t.Side===n.EdgeSide.esLeft?r.Side===n.EdgeSide.esLeft?(this.ReversePolyPtLinks(S),S.Next=m,m.Prev=S,g.Next=b,b.Prev=g,o.Pts=b):(b.Next=m,m.Prev=b,S.Prev=g,g.Next=S,o.Pts=S):r.Side===n.EdgeSide.esRight?(this.ReversePolyPtLinks(S),g.Next=b,b.Prev=g,S.Next=m,m.Prev=S):(g.Next=S,S.Prev=g,m.Prev=b,b.Next=m),o.BottomPt=null,h===c&&(c.FirstLeft!==o&&(o.FirstLeft=c.FirstLeft),o.IsHole=c.IsHole),c.Pts=null,c.BottomPt=null,c.FirstLeft=o;var A=t.OutIdx,R=r.OutIdx;t.OutIdx=-1,r.OutIdx=-1;for(var C=this.m_ActiveEdges;C!==null;){if(C.OutIdx===R){C.OutIdx=A,C.Side=t.Side;break}C=C.NextInAEL}c.Idx=o.Idx},n.Clipper.prototype.ReversePolyPtLinks=function(t){if(t!==null){var r,o;r=t;do o=r.Next,r.Next=r.Prev,r.Prev=o,r=o;while(r!==t)}},n.Clipper.SwapSides=function(t,r){var o=t.Side;t.Side=r.Side,r.Side=o},n.Clipper.SwapPolyIndexes=function(t,r){var o=t.OutIdx;t.OutIdx=r.OutIdx,r.OutIdx=o},n.Clipper.prototype.IntersectEdges=function(t,r,o){var c=t.OutIdx>=0,h=r.OutIdx>=0;if(n.use_xyz&&this.SetZ(o,t,r),n.use_lines&&(t.WindDelta===0||r.WindDelta===0)){if(t.WindDelta===0&&r.WindDelta===0)return;t.PolyTyp===r.PolyTyp&&t.WindDelta!==r.WindDelta&&this.m_ClipType===n.ClipType.ctUnion?t.WindDelta===0?h&&(this.AddOutPt(t,o),c&&(t.OutIdx=-1)):c&&(this.AddOutPt(r,o),h&&(r.OutIdx=-1)):t.PolyTyp!==r.PolyTyp&&(t.WindDelta===0&&Math.abs(r.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||r.WindCnt2===0)?(this.AddOutPt(t,o),c&&(t.OutIdx=-1)):r.WindDelta===0&&Math.abs(t.WindCnt)===1&&(this.m_ClipType!==n.ClipType.ctUnion||t.WindCnt2===0)&&(this.AddOutPt(r,o),h&&(r.OutIdx=-1)));return}if(t.PolyTyp===r.PolyTyp)if(this.IsEvenOddFillType(t)){var m=t.WindCnt;t.WindCnt=r.WindCnt,r.WindCnt=m}else t.WindCnt+r.WindDelta===0?t.WindCnt=-t.WindCnt:t.WindCnt+=r.WindDelta,r.WindCnt-t.WindDelta===0?r.WindCnt=-r.WindCnt:r.WindCnt-=t.WindDelta;else this.IsEvenOddFillType(r)?t.WindCnt2=t.WindCnt2===0?1:0:t.WindCnt2+=r.WindDelta,this.IsEvenOddFillType(t)?r.WindCnt2=r.WindCnt2===0?1:0:r.WindCnt2-=t.WindDelta;var g,S,b,A;t.PolyTyp===n.PolyType.ptSubject?(g=this.m_SubjFillType,b=this.m_ClipFillType):(g=this.m_ClipFillType,b=this.m_SubjFillType),r.PolyTyp===n.PolyType.ptSubject?(S=this.m_SubjFillType,A=this.m_ClipFillType):(S=this.m_ClipFillType,A=this.m_SubjFillType);var R,C;switch(g){case n.PolyFillType.pftPositive:R=t.WindCnt;break;case n.PolyFillType.pftNegative:R=-t.WindCnt;break;default:R=Math.abs(t.WindCnt);break}switch(S){case n.PolyFillType.pftPositive:C=r.WindCnt;break;case n.PolyFillType.pftNegative:C=-r.WindCnt;break;default:C=Math.abs(r.WindCnt);break}if(c&&h)R!==0&&R!==1||C!==0&&C!==1||t.PolyTyp!==r.PolyTyp&&this.m_ClipType!==n.ClipType.ctXor?this.AddLocalMaxPoly(t,r,o):(this.AddOutPt(t,o),this.AddOutPt(r,o),n.Clipper.SwapSides(t,r),n.Clipper.SwapPolyIndexes(t,r));else if(c)(C===0||C===1)&&(this.AddOutPt(t,o),n.Clipper.SwapSides(t,r),n.Clipper.SwapPolyIndexes(t,r));else if(h)(R===0||R===1)&&(this.AddOutPt(r,o),n.Clipper.SwapSides(t,r),n.Clipper.SwapPolyIndexes(t,r));else if((R===0||R===1)&&(C===0||C===1)){var O,X;switch(b){case n.PolyFillType.pftPositive:O=t.WindCnt2;break;case n.PolyFillType.pftNegative:O=-t.WindCnt2;break;default:O=Math.abs(t.WindCnt2);break}switch(A){case n.PolyFillType.pftPositive:X=r.WindCnt2;break;case n.PolyFillType.pftNegative:X=-r.WindCnt2;break;default:X=Math.abs(r.WindCnt2);break}if(t.PolyTyp!==r.PolyTyp)this.AddLocalMinPoly(t,r,o);else if(R===1&&C===1)switch(this.m_ClipType){case n.ClipType.ctIntersection:O>0&&X>0&&this.AddLocalMinPoly(t,r,o);break;case n.ClipType.ctUnion:O<=0&&X<=0&&this.AddLocalMinPoly(t,r,o);break;case n.ClipType.ctDifference:(t.PolyTyp===n.PolyType.ptClip&&O>0&&X>0||t.PolyTyp===n.PolyType.ptSubject&&O<=0&&X<=0)&&this.AddLocalMinPoly(t,r,o);break;case n.ClipType.ctXor:this.AddLocalMinPoly(t,r,o);break}else n.Clipper.SwapSides(t,r)}},n.Clipper.prototype.DeleteFromSEL=function(t){var r=t.PrevInSEL,o=t.NextInSEL;r===null&&o===null&&t!==this.m_SortedEdges||(r!==null?r.NextInSEL=o:this.m_SortedEdges=o,o!==null&&(o.PrevInSEL=r),t.NextInSEL=null,t.PrevInSEL=null)},n.Clipper.prototype.ProcessHorizontals=function(){for(var t={};this.PopEdgeFromSEL(t);)this.ProcessHorizontal(t.v)},n.Clipper.prototype.GetHorzDirection=function(t,r){t.Bot.X<t.Top.X?(r.Left=t.Bot.X,r.Right=t.Top.X,r.Dir=n.Direction.dLeftToRight):(r.Left=t.Top.X,r.Right=t.Bot.X,r.Dir=n.Direction.dRightToLeft)},n.Clipper.prototype.ProcessHorizontal=function(t){var r={Dir:null,Left:null,Right:null};this.GetHorzDirection(t,r);for(var o=r.Dir,c=r.Left,h=r.Right,m=t.WindDelta===0,g=t,S=null;g.NextInLML!==null&&n.ClipperBase.IsHorizontal(g.NextInLML);)g=g.NextInLML;g.NextInLML===null&&(S=this.GetMaximaPair(g));var b=this.m_Maxima;if(b!==null)if(o===n.Direction.dLeftToRight){for(;b!==null&&b.X<=t.Bot.X;)b=b.Next;b!==null&&b.X>=g.Top.X&&(b=null)}else{for(;b.Next!==null&&b.Next.X<t.Bot.X;)b=b.Next;b.X<=g.Top.X&&(b=null)}for(var A=null;;){for(var R=t===g,C=this.GetNextInAEL(t,o);C!==null;){if(b!==null)if(o===n.Direction.dLeftToRight)for(;b!==null&&b.X<C.Curr.X;)t.OutIdx>=0&&!m&&this.AddOutPt(t,new n.IntPoint2(b.X,t.Bot.Y)),b=b.Next;else for(;b!==null&&b.X>C.Curr.X;)t.OutIdx>=0&&!m&&this.AddOutPt(t,new n.IntPoint2(b.X,t.Bot.Y)),b=b.Prev;if(o===n.Direction.dLeftToRight&&C.Curr.X>h||o===n.Direction.dRightToLeft&&C.Curr.X<c||C.Curr.X===t.Top.X&&t.NextInLML!==null&&C.Dx<t.NextInLML.Dx)break;if(t.OutIdx>=0&&!m){n.use_xyz&&(o===n.Direction.dLeftToRight?this.SetZ(C.Curr,t,C):this.SetZ(C.Curr,C,t)),A=this.AddOutPt(t,C.Curr);for(var O=this.m_SortedEdges;O!==null;){if(O.OutIdx>=0&&this.HorzSegmentsOverlap(t.Bot.X,t.Top.X,O.Bot.X,O.Top.X)){var X=this.GetLastOutPt(O);this.AddJoin(X,A,O.Top)}O=O.NextInSEL}this.AddGhostJoin(A,t.Bot)}if(C===S&&R){t.OutIdx>=0&&this.AddLocalMaxPoly(t,S,t.Top),this.DeleteFromAEL(t),this.DeleteFromAEL(S);return}if(o===n.Direction.dLeftToRight){var J=new n.IntPoint2(C.Curr.X,t.Curr.Y);this.IntersectEdges(t,C,J)}else{var J=new n.IntPoint2(C.Curr.X,t.Curr.Y);this.IntersectEdges(C,t,J)}var j=this.GetNextInAEL(C,o);this.SwapPositionsInAEL(t,C),C=j}if(t.NextInLML===null||!n.ClipperBase.IsHorizontal(t.NextInLML))break;t=this.UpdateEdgeIntoAEL(t),t.OutIdx>=0&&this.AddOutPt(t,t.Bot),r={Dir:o,Left:c,Right:h},this.GetHorzDirection(t,r),o=r.Dir,c=r.Left,h=r.Right}if(t.OutIdx>=0&&A===null){A=this.GetLastOutPt(t);for(var O=this.m_SortedEdges;O!==null;){if(O.OutIdx>=0&&this.HorzSegmentsOverlap(t.Bot.X,t.Top.X,O.Bot.X,O.Top.X)){var X=this.GetLastOutPt(O);this.AddJoin(X,A,O.Top)}O=O.NextInSEL}this.AddGhostJoin(A,t.Top)}if(t.NextInLML!==null)if(t.OutIdx>=0){if(A=this.AddOutPt(t,t.Top),t=this.UpdateEdgeIntoAEL(t),t.WindDelta===0)return;var se=t.PrevInAEL,j=t.NextInAEL;if(se!==null&&se.Curr.X===t.Bot.X&&se.Curr.Y===t.Bot.Y&&se.WindDelta===0&&se.OutIdx>=0&&se.Curr.Y>se.Top.Y&&n.ClipperBase.SlopesEqual3(t,se,this.m_UseFullRange)){var X=this.AddOutPt(se,t.Bot);this.AddJoin(A,X,t.Top)}else if(j!==null&&j.Curr.X===t.Bot.X&&j.Curr.Y===t.Bot.Y&&j.WindDelta!==0&&j.OutIdx>=0&&j.Curr.Y>j.Top.Y&&n.ClipperBase.SlopesEqual3(t,j,this.m_UseFullRange)){var X=this.AddOutPt(j,t.Bot);this.AddJoin(A,X,t.Top)}}else t=this.UpdateEdgeIntoAEL(t);else t.OutIdx>=0&&this.AddOutPt(t,t.Top),this.DeleteFromAEL(t)},n.Clipper.prototype.GetNextInAEL=function(t,r){return r===n.Direction.dLeftToRight?t.NextInAEL:t.PrevInAEL},n.Clipper.prototype.IsMinima=function(t){return t!==null&&t.Prev.NextInLML!==t&&t.Next.NextInLML!==t},n.Clipper.prototype.IsMaxima=function(t,r){return t!==null&&t.Top.Y===r&&t.NextInLML===null},n.Clipper.prototype.IsIntermediate=function(t,r){return t.Top.Y===r&&t.NextInLML!==null},n.Clipper.prototype.GetMaximaPair=function(t){return n.IntPoint.op_Equality(t.Next.Top,t.Top)&&t.Next.NextInLML===null?t.Next:n.IntPoint.op_Equality(t.Prev.Top,t.Top)&&t.Prev.NextInLML===null?t.Prev:null},n.Clipper.prototype.GetMaximaPairEx=function(t){var r=this.GetMaximaPair(t);return r===null||r.OutIdx===n.ClipperBase.Skip||r.NextInAEL===r.PrevInAEL&&!n.ClipperBase.IsHorizontal(r)?null:r},n.Clipper.prototype.ProcessIntersections=function(t){if(this.m_ActiveEdges===null)return!0;try{if(this.BuildIntersectList(t),this.m_IntersectList.length===0)return!0;if(this.m_IntersectList.length===1||this.FixupIntersectionOrder())this.ProcessIntersectList();else return!1}catch{this.m_SortedEdges=null,this.m_IntersectList.length=0,n.Error("ProcessIntersections error")}return this.m_SortedEdges=null,!0},n.Clipper.prototype.BuildIntersectList=function(t){if(this.m_ActiveEdges!==null){var r=this.m_ActiveEdges;for(this.m_SortedEdges=r;r!==null;)r.PrevInSEL=r.PrevInAEL,r.NextInSEL=r.NextInAEL,r.Curr.X=n.Clipper.TopX(r,t),r=r.NextInAEL;for(var o=!0;o&&this.m_SortedEdges!==null;){for(o=!1,r=this.m_SortedEdges;r.NextInSEL!==null;){var c=r.NextInSEL,h=new n.IntPoint0;if(r.Curr.X>c.Curr.X){this.IntersectPoint(r,c,h),h.Y<t&&(h=new n.IntPoint2(n.Clipper.TopX(r,t),t));var m=new n.IntersectNode;m.Edge1=r,m.Edge2=c,m.Pt.X=h.X,m.Pt.Y=h.Y,n.use_xyz&&(m.Pt.Z=h.Z),this.m_IntersectList.push(m),this.SwapPositionsInSEL(r,c),o=!0}else r=c}if(r.PrevInSEL!==null)r.PrevInSEL.NextInSEL=null;else break}this.m_SortedEdges=null}},n.Clipper.prototype.EdgesAdjacent=function(t){return t.Edge1.NextInSEL===t.Edge2||t.Edge1.PrevInSEL===t.Edge2},n.Clipper.IntersectNodeSort=function(t,r){return r.Pt.Y-t.Pt.Y},n.Clipper.prototype.FixupIntersectionOrder=function(){this.m_IntersectList.sort(this.m_IntersectNodeComparer),this.CopyAELToSEL();for(var t=this.m_IntersectList.length,r=0;r<t;r++){if(!this.EdgesAdjacent(this.m_IntersectList[r])){for(var o=r+1;o<t&&!this.EdgesAdjacent(this.m_IntersectList[o]);)o++;if(o===t)return!1;var c=this.m_IntersectList[r];this.m_IntersectList[r]=this.m_IntersectList[o],this.m_IntersectList[o]=c}this.SwapPositionsInSEL(this.m_IntersectList[r].Edge1,this.m_IntersectList[r].Edge2)}return!0},n.Clipper.prototype.ProcessIntersectList=function(){for(var t=0,r=this.m_IntersectList.length;t<r;t++){var o=this.m_IntersectList[t];this.IntersectEdges(o.Edge1,o.Edge2,o.Pt),this.SwapPositionsInAEL(o.Edge1,o.Edge2)}this.m_IntersectList.length=0};var Al=function(t){return t<0?Math.ceil(t-.5):Math.round(t)},Tl=function(t){return t<0?Math.ceil(t-.5):Math.floor(t+.5)},Pl=function(t){return t<0?-Math.round(Math.abs(t)):Math.round(t)},Cl=function(t){return t<0?(t-=.5,t<-2147483648?Math.ceil(t):t|0):(t+=.5,t>2147483647?Math.floor(t):t|0)};a.msie?n.Clipper.Round=Al:a.chromium?n.Clipper.Round=Pl:a.safari?n.Clipper.Round=Cl:n.Clipper.Round=Tl,n.Clipper.TopX=function(t,r){return r===t.Top.Y?t.Top.X:t.Bot.X+n.Clipper.Round(t.Dx*(r-t.Bot.Y))},n.Clipper.prototype.IntersectPoint=function(t,r,o){o.X=0,o.Y=0;var c,h;if(t.Dx===r.Dx){o.Y=t.Curr.Y,o.X=n.Clipper.TopX(t,o.Y);return}if(t.Delta.X===0)o.X=t.Bot.X,n.ClipperBase.IsHorizontal(r)?o.Y=r.Bot.Y:(h=r.Bot.Y-r.Bot.X/r.Dx,o.Y=n.Clipper.Round(o.X/r.Dx+h));else if(r.Delta.X===0)o.X=r.Bot.X,n.ClipperBase.IsHorizontal(t)?o.Y=t.Bot.Y:(c=t.Bot.Y-t.Bot.X/t.Dx,o.Y=n.Clipper.Round(o.X/t.Dx+c));else{c=t.Bot.X-t.Bot.Y*t.Dx,h=r.Bot.X-r.Bot.Y*r.Dx;var m=(h-c)/(t.Dx-r.Dx);o.Y=n.Clipper.Round(m),Math.abs(t.Dx)<Math.abs(r.Dx)?o.X=n.Clipper.Round(t.Dx*m+c):o.X=n.Clipper.Round(r.Dx*m+h)}if(o.Y<t.Top.Y||o.Y<r.Top.Y){if(t.Top.Y>r.Top.Y)return o.Y=t.Top.Y,o.X=n.Clipper.TopX(r,t.Top.Y),o.X<t.Top.X;o.Y=r.Top.Y,Math.abs(t.Dx)<Math.abs(r.Dx)?o.X=n.Clipper.TopX(t,o.Y):o.X=n.Clipper.TopX(r,o.Y)}o.Y>t.Curr.Y&&(o.Y=t.Curr.Y,Math.abs(t.Dx)>Math.abs(r.Dx)?o.X=n.Clipper.TopX(r,o.Y):o.X=n.Clipper.TopX(t,o.Y))},n.Clipper.prototype.ProcessEdgesAtTopOfScanbeam=function(t){for(var r=this.m_ActiveEdges;r!==null;){var o=this.IsMaxima(r,t);if(o){var c=this.GetMaximaPairEx(r);o=c===null||!n.ClipperBase.IsHorizontal(c)}if(o){this.StrictlySimple&&this.InsertMaxima(r.Top.X);var h=r.PrevInAEL;this.DoMaxima(r),h===null?r=this.m_ActiveEdges:r=h.NextInAEL}else{if(this.IsIntermediate(r,t)&&n.ClipperBase.IsHorizontal(r.NextInLML)?(r=this.UpdateEdgeIntoAEL(r),r.OutIdx>=0&&this.AddOutPt(r,r.Bot),this.AddEdgeToSEL(r)):(r.Curr.X=n.Clipper.TopX(r,t),r.Curr.Y=t),n.use_xyz&&(r.Top.Y===t?r.Curr.Z=r.Top.Z:r.Bot.Y===t?r.Curr.Z=r.Bot.Z:r.Curr.Z=0),this.StrictlySimple){var h=r.PrevInAEL;if(r.OutIdx>=0&&r.WindDelta!==0&&h!==null&&h.OutIdx>=0&&h.Curr.X===r.Curr.X&&h.WindDelta!==0){var m=new n.IntPoint1(r.Curr);n.use_xyz&&this.SetZ(m,h,r);var g=this.AddOutPt(h,m),S=this.AddOutPt(r,m);this.AddJoin(g,S,m)}}r=r.NextInAEL}}for(this.ProcessHorizontals(),this.m_Maxima=null,r=this.m_ActiveEdges;r!==null;){if(this.IsIntermediate(r,t)){var g=null;r.OutIdx>=0&&(g=this.AddOutPt(r,r.Top)),r=this.UpdateEdgeIntoAEL(r);var h=r.PrevInAEL,b=r.NextInAEL;if(h!==null&&h.Curr.X===r.Bot.X&&h.Curr.Y===r.Bot.Y&&g!==null&&h.OutIdx>=0&&h.Curr.Y===h.Top.Y&&n.ClipperBase.SlopesEqual5(r.Curr,r.Top,h.Curr,h.Top,this.m_UseFullRange)&&r.WindDelta!==0&&h.WindDelta!==0){var S=this.AddOutPt(ePrev2,r.Bot);this.AddJoin(g,S,r.Top)}else if(b!==null&&b.Curr.X===r.Bot.X&&b.Curr.Y===r.Bot.Y&&g!==null&&b.OutIdx>=0&&b.Curr.Y===b.Top.Y&&n.ClipperBase.SlopesEqual5(r.Curr,r.Top,b.Curr,b.Top,this.m_UseFullRange)&&r.WindDelta!==0&&b.WindDelta!==0){var S=this.AddOutPt(b,r.Bot);this.AddJoin(g,S,r.Top)}}r=r.NextInAEL}},n.Clipper.prototype.DoMaxima=function(t){var r=this.GetMaximaPairEx(t);if(r===null){t.OutIdx>=0&&this.AddOutPt(t,t.Top),this.DeleteFromAEL(t);return}for(var o=t.NextInAEL;o!==null&&o!==r;)this.IntersectEdges(t,o,t.Top),this.SwapPositionsInAEL(t,o),o=t.NextInAEL;t.OutIdx===-1&&r.OutIdx===-1?(this.DeleteFromAEL(t),this.DeleteFromAEL(r)):t.OutIdx>=0&&r.OutIdx>=0?(t.OutIdx>=0&&this.AddLocalMaxPoly(t,r,t.Top),this.DeleteFromAEL(t),this.DeleteFromAEL(r)):n.use_lines&&t.WindDelta===0?(t.OutIdx>=0&&(this.AddOutPt(t,t.Top),t.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(t),r.OutIdx>=0&&(this.AddOutPt(r,t.Top),r.OutIdx=n.ClipperBase.Unassigned),this.DeleteFromAEL(r)):n.Error("DoMaxima error")},n.Clipper.ReversePaths=function(t){for(var r=0,o=t.length;r<o;r++)t[r].reverse()},n.Clipper.Orientation=function(t){return n.Clipper.Area(t)>=0},n.Clipper.prototype.PointCount=function(t){if(t===null)return 0;var r=0,o=t;do r++,o=o.Next;while(o!==t);return r},n.Clipper.prototype.BuildResult=function(t){n.Clear(t);for(var r=0,o=this.m_PolyOuts.length;r<o;r++){var c=this.m_PolyOuts[r];if(c.Pts!==null){var h=c.Pts.Prev,m=this.PointCount(h);if(!(m<2)){for(var g=new Array(m),S=0;S<m;S++)g[S]=h.Pt,h=h.Prev;t.push(g)}}}},n.Clipper.prototype.BuildResult2=function(t){t.Clear();for(var r=0,o=this.m_PolyOuts.length;r<o;r++){var c=this.m_PolyOuts[r],h=this.PointCount(c.Pts);if(!(c.IsOpen&&h<2||!c.IsOpen&&h<3)){this.FixHoleLinkage(c);var m=new n.PolyNode;t.m_AllPolys.push(m),c.PolyNode=m,m.m_polygon.length=h;for(var g=c.Pts.Prev,S=0;S<h;S++)m.m_polygon[S]=g.Pt,g=g.Prev}}for(var r=0,o=this.m_PolyOuts.length;r<o;r++){var c=this.m_PolyOuts[r];c.PolyNode!==null&&(c.IsOpen?(c.PolyNode.IsOpen=!0,t.AddChild(c.PolyNode)):c.FirstLeft!==null&&c.FirstLeft.PolyNode!==null?c.FirstLeft.PolyNode.AddChild(c.PolyNode):t.AddChild(c.PolyNode))}},n.Clipper.prototype.FixupOutPolyline=function(t){for(var r=t.Pts,o=r.Prev;r!==o;)if(r=r.Next,n.IntPoint.op_Equality(r.Pt,r.Prev.Pt)){r===o&&(o=r.Prev);var c=r.Prev;c.Next=r.Next,r.Next.Prev=c,r=c}r===r.Prev&&(t.Pts=null)},n.Clipper.prototype.FixupOutPolygon=function(t){var r=null;t.BottomPt=null;for(var o=t.Pts,c=this.PreserveCollinear||this.StrictlySimple;;){if(o.Prev===o||o.Prev===o.Next){t.Pts=null;return}if(n.IntPoint.op_Equality(o.Pt,o.Next.Pt)||n.IntPoint.op_Equality(o.Pt,o.Prev.Pt)||n.ClipperBase.SlopesEqual4(o.Prev.Pt,o.Pt,o.Next.Pt,this.m_UseFullRange)&&(!c||!this.Pt2IsBetweenPt1AndPt3(o.Prev.Pt,o.Pt,o.Next.Pt)))r=null,o.Prev.Next=o.Next,o.Next.Prev=o.Prev,o=o.Prev;else{if(o===r)break;r===null&&(r=o),o=o.Next}}t.Pts=o},n.Clipper.prototype.DupOutPt=function(t,r){var o=new n.OutPt;return o.Pt.X=t.Pt.X,o.Pt.Y=t.Pt.Y,n.use_xyz&&(o.Pt.Z=t.Pt.Z),o.Idx=t.Idx,r?(o.Next=t.Next,o.Prev=t,t.Next.Prev=o,t.Next=o):(o.Prev=t.Prev,o.Next=t,t.Prev.Next=o,t.Prev=o),o},n.Clipper.prototype.GetOverlap=function(t,r,o,c,h){return t<r?o<c?(h.Left=Math.max(t,o),h.Right=Math.min(r,c)):(h.Left=Math.max(t,c),h.Right=Math.min(r,o)):o<c?(h.Left=Math.max(r,o),h.Right=Math.min(t,c)):(h.Left=Math.max(r,c),h.Right=Math.min(t,o)),h.Left<h.Right},n.Clipper.prototype.JoinHorz=function(t,r,o,c,h,m){var g=t.Pt.X>r.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight,S=o.Pt.X>c.Pt.X?n.Direction.dRightToLeft:n.Direction.dLeftToRight;if(g===S)return!1;if(g===n.Direction.dLeftToRight){for(;t.Next.Pt.X<=h.X&&t.Next.Pt.X>=t.Pt.X&&t.Next.Pt.Y===h.Y;)t=t.Next;m&&t.Pt.X!==h.X&&(t=t.Next),r=this.DupOutPt(t,!m),n.IntPoint.op_Inequality(r.Pt,h)&&(t=r,t.Pt.X=h.X,t.Pt.Y=h.Y,n.use_xyz&&(t.Pt.Z=h.Z),r=this.DupOutPt(t,!m))}else{for(;t.Next.Pt.X>=h.X&&t.Next.Pt.X<=t.Pt.X&&t.Next.Pt.Y===h.Y;)t=t.Next;!m&&t.Pt.X!==h.X&&(t=t.Next),r=this.DupOutPt(t,m),n.IntPoint.op_Inequality(r.Pt,h)&&(t=r,t.Pt.X=h.X,t.Pt.Y=h.Y,n.use_xyz&&(t.Pt.Z=h.Z),r=this.DupOutPt(t,m))}if(S===n.Direction.dLeftToRight){for(;o.Next.Pt.X<=h.X&&o.Next.Pt.X>=o.Pt.X&&o.Next.Pt.Y===h.Y;)o=o.Next;m&&o.Pt.X!==h.X&&(o=o.Next),c=this.DupOutPt(o,!m),n.IntPoint.op_Inequality(c.Pt,h)&&(o=c,o.Pt.X=h.X,o.Pt.Y=h.Y,n.use_xyz&&(o.Pt.Z=h.Z),c=this.DupOutPt(o,!m))}else{for(;o.Next.Pt.X>=h.X&&o.Next.Pt.X<=o.Pt.X&&o.Next.Pt.Y===h.Y;)o=o.Next;!m&&o.Pt.X!==h.X&&(o=o.Next),c=this.DupOutPt(o,m),n.IntPoint.op_Inequality(c.Pt,h)&&(o=c,o.Pt.X=h.X,o.Pt.Y=h.Y,n.use_xyz&&(o.Pt.Z=h.Z),c=this.DupOutPt(o,m))}return g===n.Direction.dLeftToRight===m?(t.Prev=o,o.Next=t,r.Next=c,c.Prev=r):(t.Next=o,o.Prev=t,r.Prev=c,c.Next=r),!0},n.Clipper.prototype.JoinPoints=function(t,r,o){var c=t.OutPt1,h=new n.OutPt,m=t.OutPt2,g=new n.OutPt,S=t.OutPt1.Pt.Y===t.OffPt.Y;if(S&&n.IntPoint.op_Equality(t.OffPt,t.OutPt1.Pt)&&n.IntPoint.op_Equality(t.OffPt,t.OutPt2.Pt)){if(r!==o)return!1;for(h=t.OutPt1.Next;h!==c&&n.IntPoint.op_Equality(h.Pt,t.OffPt);)h=h.Next;var b=h.Pt.Y>t.OffPt.Y;for(g=t.OutPt2.Next;g!==m&&n.IntPoint.op_Equality(g.Pt,t.OffPt);)g=g.Next;var A=g.Pt.Y>t.OffPt.Y;return b===A?!1:b?(h=this.DupOutPt(c,!1),g=this.DupOutPt(m,!0),c.Prev=m,m.Next=c,h.Next=g,g.Prev=h,t.OutPt1=c,t.OutPt2=h,!0):(h=this.DupOutPt(c,!0),g=this.DupOutPt(m,!1),c.Next=m,m.Prev=c,h.Prev=g,g.Next=h,t.OutPt1=c,t.OutPt2=h,!0)}else if(S){for(h=c;c.Prev.Pt.Y===c.Pt.Y&&c.Prev!==h&&c.Prev!==m;)c=c.Prev;for(;h.Next.Pt.Y===h.Pt.Y&&h.Next!==c&&h.Next!==m;)h=h.Next;if(h.Next===c||h.Next===m)return!1;for(g=m;m.Prev.Pt.Y===m.Pt.Y&&m.Prev!==g&&m.Prev!==h;)m=m.Prev;for(;g.Next.Pt.Y===g.Pt.Y&&g.Next!==m&&g.Next!==c;)g=g.Next;if(g.Next===m||g.Next===c)return!1;var R={Left:null,Right:null};if(!this.GetOverlap(c.Pt.X,h.Pt.X,m.Pt.X,g.Pt.X,R))return!1;var C=R.Left,O=R.Right,X=new n.IntPoint0,J;return c.Pt.X>=C&&c.Pt.X<=O?(X.X=c.Pt.X,X.Y=c.Pt.Y,n.use_xyz&&(X.Z=c.Pt.Z),J=c.Pt.X>h.Pt.X):m.Pt.X>=C&&m.Pt.X<=O?(X.X=m.Pt.X,X.Y=m.Pt.Y,n.use_xyz&&(X.Z=m.Pt.Z),J=m.Pt.X>g.Pt.X):h.Pt.X>=C&&h.Pt.X<=O?(X.X=h.Pt.X,X.Y=h.Pt.Y,n.use_xyz&&(X.Z=h.Pt.Z),J=h.Pt.X>c.Pt.X):(X.X=g.Pt.X,X.Y=g.Pt.Y,n.use_xyz&&(X.Z=g.Pt.Z),J=g.Pt.X>m.Pt.X),t.OutPt1=c,t.OutPt2=m,this.JoinHorz(c,h,m,g,X,J)}else{for(h=c.Next;n.IntPoint.op_Equality(h.Pt,c.Pt)&&h!==c;)h=h.Next;var j=h.Pt.Y>c.Pt.Y||!n.ClipperBase.SlopesEqual4(c.Pt,h.Pt,t.OffPt,this.m_UseFullRange);if(j){for(h=c.Prev;n.IntPoint.op_Equality(h.Pt,c.Pt)&&h!==c;)h=h.Prev;if(h.Pt.Y>c.Pt.Y||!n.ClipperBase.SlopesEqual4(c.Pt,h.Pt,t.OffPt,this.m_UseFullRange))return!1}for(g=m.Next;n.IntPoint.op_Equality(g.Pt,m.Pt)&&g!==m;)g=g.Next;var se=g.Pt.Y>m.Pt.Y||!n.ClipperBase.SlopesEqual4(m.Pt,g.Pt,t.OffPt,this.m_UseFullRange);if(se){for(g=m.Prev;n.IntPoint.op_Equality(g.Pt,m.Pt)&&g!==m;)g=g.Prev;if(g.Pt.Y>m.Pt.Y||!n.ClipperBase.SlopesEqual4(m.Pt,g.Pt,t.OffPt,this.m_UseFullRange))return!1}return h===c||g===m||h===g||r===o&&j===se?!1:j?(h=this.DupOutPt(c,!1),g=this.DupOutPt(m,!0),c.Prev=m,m.Next=c,h.Next=g,g.Prev=h,t.OutPt1=c,t.OutPt2=h,!0):(h=this.DupOutPt(c,!0),g=this.DupOutPt(m,!1),c.Next=m,m.Prev=c,h.Prev=g,g.Next=h,t.OutPt1=c,t.OutPt2=h,!0)}},n.Clipper.GetBounds=function(t){for(var r=0,o=t.length;r<o&&t[r].length===0;)r++;if(r===o)return new n.IntRect(0,0,0,0);var c=new n.IntRect;for(c.left=t[r][0].X,c.right=c.left,c.top=t[r][0].Y,c.bottom=c.top;r<o;r++)for(var h=0,m=t[r].length;h<m;h++)t[r][h].X<c.left?c.left=t[r][h].X:t[r][h].X>c.right&&(c.right=t[r][h].X),t[r][h].Y<c.top?c.top=t[r][h].Y:t[r][h].Y>c.bottom&&(c.bottom=t[r][h].Y);return c},n.Clipper.prototype.GetBounds2=function(t){var r=t,o=new n.IntRect;for(o.left=t.Pt.X,o.right=t.Pt.X,o.top=t.Pt.Y,o.bottom=t.Pt.Y,t=t.Next;t!==r;)t.Pt.X<o.left&&(o.left=t.Pt.X),t.Pt.X>o.right&&(o.right=t.Pt.X),t.Pt.Y<o.top&&(o.top=t.Pt.Y),t.Pt.Y>o.bottom&&(o.bottom=t.Pt.Y),t=t.Next;return o},n.Clipper.PointInPolygon=function(t,r){var o=0,c=r.length;if(c<3)return 0;for(var h=r[0],m=1;m<=c;++m){var g=m===c?r[0]:r[m];if(g.Y===t.Y&&(g.X===t.X||h.Y===t.Y&&g.X>t.X==h.X<t.X))return-1;if(h.Y<t.Y!=g.Y<t.Y){if(h.X>=t.X)if(g.X>t.X)o=1-o;else{var S=(h.X-t.X)*(g.Y-t.Y)-(g.X-t.X)*(h.Y-t.Y);if(S===0)return-1;S>0==g.Y>h.Y&&(o=1-o)}else if(g.X>t.X){var S=(h.X-t.X)*(g.Y-t.Y)-(g.X-t.X)*(h.Y-t.Y);if(S===0)return-1;S>0==g.Y>h.Y&&(o=1-o)}}h=g}return o},n.Clipper.prototype.PointInPolygon=function(t,r){var o=0,c=r,h=t.X,m=t.Y,g=r.Pt.X,S=r.Pt.Y;do{r=r.Next;var b=r.Pt.X,A=r.Pt.Y;if(A===m&&(b===h||S===m&&b>h==g<h))return-1;if(S<m!=A<m){if(g>=h)if(b>h)o=1-o;else{var R=(g-h)*(A-m)-(b-h)*(S-m);if(R===0)return-1;R>0==A>S&&(o=1-o)}else if(b>h){var R=(g-h)*(A-m)-(b-h)*(S-m);if(R===0)return-1;R>0==A>S&&(o=1-o)}}g=b,S=A}while(c!==r);return o},n.Clipper.prototype.Poly2ContainsPoly1=function(t,r){var o=t;do{var c=this.PointInPolygon(o.Pt,r);if(c>=0)return c>0;o=o.Next}while(o!==t);return!0},n.Clipper.prototype.FixupFirstLefts1=function(t,r){for(var o,c,h=0,m=this.m_PolyOuts.length;h<m;h++)o=this.m_PolyOuts[h],c=n.Clipper.ParseFirstLeft(o.FirstLeft),o.Pts!==null&&c===t&&this.Poly2ContainsPoly1(o.Pts,r.Pts)&&(o.FirstLeft=r)},n.Clipper.prototype.FixupFirstLefts2=function(t,r){for(var o=r.FirstLeft,c,h,m=0,g=this.m_PolyOuts.length;m<g;m++)c=this.m_PolyOuts[m],!(c.Pts===null||c===r||c===t)&&(h=n.Clipper.ParseFirstLeft(c.FirstLeft),!(h!==o&&h!==t&&h!==r)&&(this.Poly2ContainsPoly1(c.Pts,t.Pts)?c.FirstLeft=t:this.Poly2ContainsPoly1(c.Pts,r.Pts)?c.FirstLeft=r:(c.FirstLeft===t||c.FirstLeft===r)&&(c.FirstLeft=o)))},n.Clipper.prototype.FixupFirstLefts3=function(t,r){for(var o,c,h=0,m=this.m_PolyOuts.length;h<m;h++)o=this.m_PolyOuts[h],c=n.Clipper.ParseFirstLeft(o.FirstLeft),o.Pts!==null&&c===t&&(o.FirstLeft=r)},n.Clipper.ParseFirstLeft=function(t){for(;t!==null&&t.Pts===null;)t=t.FirstLeft;return t},n.Clipper.prototype.JoinCommonEdges=function(){for(var t=0,r=this.m_Joins.length;t<r;t++){var o=this.m_Joins[t],c=this.GetOutRec(o.OutPt1.Idx),h=this.GetOutRec(o.OutPt2.Idx);if(!(c.Pts===null||h.Pts===null)&&!(c.IsOpen||h.IsOpen)){var m;c===h?m=c:this.OutRec1RightOfOutRec2(c,h)?m=h:this.OutRec1RightOfOutRec2(h,c)?m=c:m=this.GetLowermostRec(c,h),this.JoinPoints(o,c,h)&&(c===h?(c.Pts=o.OutPt1,c.BottomPt=null,h=this.CreateOutRec(),h.Pts=o.OutPt2,this.UpdateOutPtIdxs(h),this.Poly2ContainsPoly1(h.Pts,c.Pts)?(h.IsHole=!c.IsHole,h.FirstLeft=c,this.m_UsingPolyTree&&this.FixupFirstLefts2(h,c),(h.IsHole^this.ReverseSolution)==this.Area$1(h)>0&&this.ReversePolyPtLinks(h.Pts)):this.Poly2ContainsPoly1(c.Pts,h.Pts)?(h.IsHole=c.IsHole,c.IsHole=!h.IsHole,h.FirstLeft=c.FirstLeft,c.FirstLeft=h,this.m_UsingPolyTree&&this.FixupFirstLefts2(c,h),(c.IsHole^this.ReverseSolution)==this.Area$1(c)>0&&this.ReversePolyPtLinks(c.Pts)):(h.IsHole=c.IsHole,h.FirstLeft=c.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(c,h))):(h.Pts=null,h.BottomPt=null,h.Idx=c.Idx,c.IsHole=m.IsHole,m===h&&(c.FirstLeft=h.FirstLeft),h.FirstLeft=c,this.m_UsingPolyTree&&this.FixupFirstLefts3(h,c)))}}},n.Clipper.prototype.UpdateOutPtIdxs=function(t){var r=t.Pts;do r.Idx=t.Idx,r=r.Prev;while(r!==t.Pts)},n.Clipper.prototype.DoSimplePolygons=function(){for(var t=0;t<this.m_PolyOuts.length;){var r=this.m_PolyOuts[t++],o=r.Pts;if(!(o===null||r.IsOpen))do{for(var c=o.Next;c!==r.Pts;){if(n.IntPoint.op_Equality(o.Pt,c.Pt)&&c.Next!==o&&c.Prev!==o){var h=o.Prev,m=c.Prev;o.Prev=m,m.Next=o,c.Prev=h,h.Next=c,r.Pts=o;var g=this.CreateOutRec();g.Pts=c,this.UpdateOutPtIdxs(g),this.Poly2ContainsPoly1(g.Pts,r.Pts)?(g.IsHole=!r.IsHole,g.FirstLeft=r,this.m_UsingPolyTree&&this.FixupFirstLefts2(g,r)):this.Poly2ContainsPoly1(r.Pts,g.Pts)?(g.IsHole=r.IsHole,r.IsHole=!g.IsHole,g.FirstLeft=r.FirstLeft,r.FirstLeft=g,this.m_UsingPolyTree&&this.FixupFirstLefts2(r,g)):(g.IsHole=r.IsHole,g.FirstLeft=r.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(r,g)),c=o}c=c.Next}o=o.Next}while(o!==r.Pts)}},n.Clipper.Area=function(t){if(!Array.isArray(t))return 0;var r=t.length;if(r<3)return 0;for(var o=0,c=0,h=r-1;c<r;++c)o+=(t[h].X+t[c].X)*(t[h].Y-t[c].Y),h=c;return-o*.5},n.Clipper.prototype.Area=function(t){var r=t;if(t===null)return 0;var o=0;do o=o+(t.Prev.Pt.X+t.Pt.X)*(t.Prev.Pt.Y-t.Pt.Y),t=t.Next;while(t!==r);return o*.5},n.Clipper.prototype.Area$1=function(t){return this.Area(t.Pts)},n.Clipper.SimplifyPolygon=function(t,r){var o=new Array,c=new n.Clipper(0);return c.StrictlySimple=!0,c.AddPath(t,n.PolyType.ptSubject,!0),c.Execute(n.ClipType.ctUnion,o,r,r),o},n.Clipper.SimplifyPolygons=function(t,r){typeof r>"u"&&(r=n.PolyFillType.pftEvenOdd);var o=new Array,c=new n.Clipper(0);return c.StrictlySimple=!0,c.AddPaths(t,n.PolyType.ptSubject,!0),c.Execute(n.ClipType.ctUnion,o,r,r),o},n.Clipper.DistanceSqrd=function(t,r){var o=t.X-r.X,c=t.Y-r.Y;return o*o+c*c},n.Clipper.DistanceFromLineSqrd=function(t,r,o){var c=r.Y-o.Y,h=o.X-r.X,m=c*r.X+h*r.Y;return m=c*t.X+h*t.Y-m,m*m/(c*c+h*h)},n.Clipper.SlopesNearCollinear=function(t,r,o,c){return Math.abs(t.X-r.X)>Math.abs(t.Y-r.Y)?t.X>r.X==t.X<o.X?n.Clipper.DistanceFromLineSqrd(t,r,o)<c:r.X>t.X==r.X<o.X?n.Clipper.DistanceFromLineSqrd(r,t,o)<c:n.Clipper.DistanceFromLineSqrd(o,t,r)<c:t.Y>r.Y==t.Y<o.Y?n.Clipper.DistanceFromLineSqrd(t,r,o)<c:r.Y>t.Y==r.Y<o.Y?n.Clipper.DistanceFromLineSqrd(r,t,o)<c:n.Clipper.DistanceFromLineSqrd(o,t,r)<c},n.Clipper.PointsAreClose=function(t,r,o){var c=t.X-r.X,h=t.Y-r.Y;return c*c+h*h<=o},n.Clipper.ExcludeOp=function(t){var r=t.Prev;return r.Next=t.Next,t.Next.Prev=r,r.Idx=0,r},n.Clipper.CleanPolygon=function(t,r){typeof r>"u"&&(r=1.415);var o=t.length;if(o===0)return new Array;for(var c=new Array(o),h=0;h<o;++h)c[h]=new n.OutPt;for(var h=0;h<o;++h)c[h].Pt=t[h],c[h].Next=c[(h+1)%o],c[h].Next.Prev=c[h],c[h].Idx=0;for(var m=r*r,g=c[0];g.Idx===0&&g.Next!==g.Prev;)n.Clipper.PointsAreClose(g.Pt,g.Prev.Pt,m)?(g=n.Clipper.ExcludeOp(g),o--):n.Clipper.PointsAreClose(g.Prev.Pt,g.Next.Pt,m)?(n.Clipper.ExcludeOp(g.Next),g=n.Clipper.ExcludeOp(g),o-=2):n.Clipper.SlopesNearCollinear(g.Prev.Pt,g.Pt,g.Next.Pt,m)?(g=n.Clipper.ExcludeOp(g),o--):(g.Idx=1,g=g.Next);o<3&&(o=0);for(var S=new Array(o),h=0;h<o;++h)S[h]=new n.IntPoint1(g.Pt),g=g.Next;return c=null,S},n.Clipper.CleanPolygons=function(t,r){for(var o=new Array(t.length),c=0,h=t.length;c<h;c++)o[c]=n.Clipper.CleanPolygon(t[c],r);return o},n.Clipper.Minkowski=function(t,r,o,c){var h=c?1:0,m=t.length,g=r.length,S=new Array;if(o)for(var b=0;b<g;b++){for(var A=new Array(m),R=0,C=t.length,O=t[R];R<C;R++,O=t[R])A[R]=new n.IntPoint2(r[b].X+O.X,r[b].Y+O.Y);S.push(A)}else for(var b=0;b<g;b++){for(var A=new Array(m),R=0,C=t.length,O=t[R];R<C;R++,O=t[R])A[R]=new n.IntPoint2(r[b].X-O.X,r[b].Y-O.Y);S.push(A)}for(var X=new Array,b=0;b<g-1+h;b++)for(var R=0;R<m;R++){var J=new Array;J.push(S[b%g][R%m]),J.push(S[(b+1)%g][R%m]),J.push(S[(b+1)%g][(R+1)%m]),J.push(S[b%g][(R+1)%m]),n.Clipper.Orientation(J)||J.reverse(),X.push(J)}return X},n.Clipper.MinkowskiSum=function(t,r,o){if(r[0]instanceof Array){for(var h=r,g=new n.Paths,m=new n.Clipper,S=0;S<h.length;++S){var b=n.Clipper.Minkowski(t,h[S],!0,o);if(m.AddPaths(b,n.PolyType.ptSubject,!0),o){var c=n.Clipper.TranslatePath(h[S],t[0]);m.AddPath(c,n.PolyType.ptClip,!0)}}return m.Execute(n.ClipType.ctUnion,g,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),g}else{var c=r,h=n.Clipper.Minkowski(t,c,!0,o),m=new n.Clipper;return m.AddPaths(h,n.PolyType.ptSubject,!0),m.Execute(n.ClipType.ctUnion,h,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),h}},n.Clipper.TranslatePath=function(t,r){for(var o=new n.Path,c=0;c<t.length;c++)o.push(new n.IntPoint2(t[c].X+r.X,t[c].Y+r.Y));return o},n.Clipper.MinkowskiDiff=function(t,r){var o=n.Clipper.Minkowski(t,r,!1,!0),c=new n.Clipper;return c.AddPaths(o,n.PolyType.ptSubject,!0),c.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftNonZero,n.PolyFillType.pftNonZero),o},n.Clipper.PolyTreeToPaths=function(t){var r=new Array;return n.Clipper.AddPolyNodeToPaths(t,n.Clipper.NodeType.ntAny,r),r},n.Clipper.AddPolyNodeToPaths=function(t,r,o){var c=!0;switch(r){case n.Clipper.NodeType.ntOpen:return;case n.Clipper.NodeType.ntClosed:c=!t.IsOpen;break;default:break}t.m_polygon.length>0&&c&&o.push(t.m_polygon);for(var h=0,m=t.Childs(),g=m.length,S=m[h];h<g;h++,S=m[h])n.Clipper.AddPolyNodeToPaths(S,r,o)},n.Clipper.OpenPathsFromPolyTree=function(t){for(var r=new n.Paths,o=0,c=t.ChildCount();o<c;o++)t.Childs()[o].IsOpen&&r.push(t.Childs()[o].m_polygon);return r},n.Clipper.ClosedPathsFromPolyTree=function(t){var r=new n.Paths;return n.Clipper.AddPolyNodeToPaths(t,n.Clipper.NodeType.ntClosed,r),r},Pr(n.Clipper,n.ClipperBase),n.Clipper.NodeType={ntAny:0,ntOpen:1,ntClosed:2},n.ClipperOffset=function(t,r){typeof t>"u"&&(t=2),typeof r>"u"&&(r=n.ClipperOffset.def_arc_tolerance),this.m_destPolys=new n.Paths,this.m_srcPoly=new n.Path,this.m_destPoly=new n.Path,this.m_normals=new Array,this.m_delta=0,this.m_sinA=0,this.m_sin=0,this.m_cos=0,this.m_miterLim=0,this.m_StepsPerRad=0,this.m_lowest=new n.IntPoint0,this.m_polyNodes=new n.PolyNode,this.MiterLimit=t,this.ArcTolerance=r,this.m_lowest.X=-1},n.ClipperOffset.two_pi=6.28318530717959,n.ClipperOffset.def_arc_tolerance=.25,n.ClipperOffset.prototype.Clear=function(){n.Clear(this.m_polyNodes.Childs()),this.m_lowest.X=-1},n.ClipperOffset.Round=n.Clipper.Round,n.ClipperOffset.prototype.AddPath=function(t,r,o){var c=t.length-1;if(!(c<0)){var h=new n.PolyNode;if(h.m_jointype=r,h.m_endtype=o,o===n.EndType.etClosedLine||o===n.EndType.etClosedPolygon)for(;c>0&&n.IntPoint.op_Equality(t[0],t[c]);)c--;h.m_polygon.push(t[0]);for(var m=0,g=0,S=1;S<=c;S++)n.IntPoint.op_Inequality(h.m_polygon[m],t[S])&&(m++,h.m_polygon.push(t[S]),(t[S].Y>h.m_polygon[g].Y||t[S].Y===h.m_polygon[g].Y&&t[S].X<h.m_polygon[g].X)&&(g=m));if(!(o===n.EndType.etClosedPolygon&&m<2)&&(this.m_polyNodes.AddChild(h),o===n.EndType.etClosedPolygon))if(this.m_lowest.X<0)this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,g);else{var b=this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];(h.m_polygon[g].Y>b.Y||h.m_polygon[g].Y===b.Y&&h.m_polygon[g].X<b.X)&&(this.m_lowest=new n.IntPoint2(this.m_polyNodes.ChildCount()-1,g))}}},n.ClipperOffset.prototype.AddPaths=function(t,r,o){for(var c=0,h=t.length;c<h;c++)this.AddPath(t[c],r,o)},n.ClipperOffset.prototype.FixOrientations=function(){if(this.m_lowest.X>=0&&!n.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon))for(var t=0;t<this.m_polyNodes.ChildCount();t++){var r=this.m_polyNodes.Childs()[t];(r.m_endtype===n.EndType.etClosedPolygon||r.m_endtype===n.EndType.etClosedLine&&n.Clipper.Orientation(r.m_polygon))&&r.m_polygon.reverse()}else for(var t=0;t<this.m_polyNodes.ChildCount();t++){var r=this.m_polyNodes.Childs()[t];r.m_endtype===n.EndType.etClosedLine&&!n.Clipper.Orientation(r.m_polygon)&&r.m_polygon.reverse()}},n.ClipperOffset.GetUnitNormal=function(t,r){var o=r.X-t.X,c=r.Y-t.Y;if(o===0&&c===0)return new n.DoublePoint2(0,0);var h=1/Math.sqrt(o*o+c*c);return o*=h,c*=h,new n.DoublePoint2(c,-o)},n.ClipperOffset.prototype.DoOffset=function(t){if(this.m_destPolys=new Array,this.m_delta=t,n.ClipperBase.near_zero(t)){for(var r=0;r<this.m_polyNodes.ChildCount();r++){var o=this.m_polyNodes.Childs()[r];o.m_endtype===n.EndType.etClosedPolygon&&this.m_destPolys.push(o.m_polygon)}return}this.MiterLimit>2?this.m_miterLim=2/(this.MiterLimit*this.MiterLimit):this.m_miterLim=.5;var c;this.ArcTolerance<=0?c=n.ClipperOffset.def_arc_tolerance:this.ArcTolerance>Math.abs(t)*n.ClipperOffset.def_arc_tolerance?c=Math.abs(t)*n.ClipperOffset.def_arc_tolerance:c=this.ArcTolerance;var h=3.14159265358979/Math.acos(1-c/Math.abs(t));this.m_sin=Math.sin(n.ClipperOffset.two_pi/h),this.m_cos=Math.cos(n.ClipperOffset.two_pi/h),this.m_StepsPerRad=h/n.ClipperOffset.two_pi,t<0&&(this.m_sin=-this.m_sin);for(var r=0;r<this.m_polyNodes.ChildCount();r++){var o=this.m_polyNodes.Childs()[r];this.m_srcPoly=o.m_polygon;var m=this.m_srcPoly.length;if(!(m===0||t<=0&&(m<3||o.m_endtype!==n.EndType.etClosedPolygon))){if(this.m_destPoly=new Array,m===1){if(o.m_jointype===n.JoinType.jtRound)for(var g=1,S=0,b=1;b<=h;b++){this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+g*t),n.ClipperOffset.Round(this.m_srcPoly[0].Y+S*t)));var A=g;g=g*this.m_cos-this.m_sin*S,S=A*this.m_sin+S*this.m_cos}else for(var g=-1,S=-1,b=0;b<4;++b)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+g*t),n.ClipperOffset.Round(this.m_srcPoly[0].Y+S*t))),g<0?g=1:S<0?S=1:g=-1;this.m_destPolys.push(this.m_destPoly);continue}this.m_normals.length=0;for(var b=0;b<m-1;b++)this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[b],this.m_srcPoly[b+1]));if(o.m_endtype===n.EndType.etClosedLine||o.m_endtype===n.EndType.etClosedPolygon?this.m_normals.push(n.ClipperOffset.GetUnitNormal(this.m_srcPoly[m-1],this.m_srcPoly[0])):this.m_normals.push(new n.DoublePoint1(this.m_normals[m-2])),o.m_endtype===n.EndType.etClosedPolygon){for(var R=m-1,b=0;b<m;b++)R=this.OffsetPoint(b,R,o.m_jointype);this.m_destPolys.push(this.m_destPoly)}else if(o.m_endtype===n.EndType.etClosedLine){for(var R=m-1,b=0;b<m;b++)R=this.OffsetPoint(b,R,o.m_jointype);this.m_destPolys.push(this.m_destPoly),this.m_destPoly=new Array;for(var C=this.m_normals[m-1],b=m-1;b>0;b--)this.m_normals[b]=new n.DoublePoint2(-this.m_normals[b-1].X,-this.m_normals[b-1].Y);this.m_normals[0]=new n.DoublePoint2(-C.X,-C.Y),R=0;for(var b=m-1;b>=0;b--)R=this.OffsetPoint(b,R,o.m_jointype);this.m_destPolys.push(this.m_destPoly)}else{for(var R=0,b=1;b<m-1;++b)R=this.OffsetPoint(b,R,o.m_jointype);var O;if(o.m_endtype===n.EndType.etOpenButt){var b=m-1;O=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[b].X+this.m_normals[b].X*t),n.ClipperOffset.Round(this.m_srcPoly[b].Y+this.m_normals[b].Y*t)),this.m_destPoly.push(O),O=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[b].X-this.m_normals[b].X*t),n.ClipperOffset.Round(this.m_srcPoly[b].Y-this.m_normals[b].Y*t)),this.m_destPoly.push(O)}else{var b=m-1;R=m-2,this.m_sinA=0,this.m_normals[b]=new n.DoublePoint2(-this.m_normals[b].X,-this.m_normals[b].Y),o.m_endtype===n.EndType.etOpenSquare?this.DoSquare(b,R):this.DoRound(b,R)}for(var b=m-1;b>0;b--)this.m_normals[b]=new n.DoublePoint2(-this.m_normals[b-1].X,-this.m_normals[b-1].Y);this.m_normals[0]=new n.DoublePoint2(-this.m_normals[1].X,-this.m_normals[1].Y),R=m-1;for(var b=R-1;b>0;--b)R=this.OffsetPoint(b,R,o.m_jointype);o.m_endtype===n.EndType.etOpenButt?(O=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X-this.m_normals[0].X*t),n.ClipperOffset.Round(this.m_srcPoly[0].Y-this.m_normals[0].Y*t)),this.m_destPoly.push(O),O=new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[0].X+this.m_normals[0].X*t),n.ClipperOffset.Round(this.m_srcPoly[0].Y+this.m_normals[0].Y*t)),this.m_destPoly.push(O)):(R=1,this.m_sinA=0,o.m_endtype===n.EndType.etOpenSquare?this.DoSquare(0,1):this.DoRound(0,1)),this.m_destPolys.push(this.m_destPoly)}}}},n.ClipperOffset.prototype.Execute=function(){var t=arguments,r=t[0]instanceof n.PolyTree;if(r){var o=t[0],c=t[1];o.Clear(),this.FixOrientations(),this.DoOffset(c);var h=new n.Clipper(0);if(h.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),c>0)h.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var m=n.Clipper.GetBounds(this.m_destPolys),g=new n.Path;if(g.push(new n.IntPoint2(m.left-10,m.bottom+10)),g.push(new n.IntPoint2(m.right+10,m.bottom+10)),g.push(new n.IntPoint2(m.right+10,m.top-10)),g.push(new n.IntPoint2(m.left-10,m.top-10)),h.AddPath(g,n.PolyType.ptSubject,!0),h.ReverseSolution=!0,h.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),o.ChildCount()===1&&o.Childs()[0].ChildCount()>0){var S=o.Childs()[0];o.Childs()[0]=S.Childs()[0],o.Childs()[0].m_Parent=o;for(var b=1;b<S.ChildCount();b++)o.AddChild(S.Childs()[b])}else o.Clear()}}else{var o=t[0],c=t[1];n.Clear(o),this.FixOrientations(),this.DoOffset(c);var h=new n.Clipper(0);if(h.AddPaths(this.m_destPolys,n.PolyType.ptSubject,!0),c>0)h.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftPositive,n.PolyFillType.pftPositive);else{var m=n.Clipper.GetBounds(this.m_destPolys),g=new n.Path;g.push(new n.IntPoint2(m.left-10,m.bottom+10)),g.push(new n.IntPoint2(m.right+10,m.bottom+10)),g.push(new n.IntPoint2(m.right+10,m.top-10)),g.push(new n.IntPoint2(m.left-10,m.top-10)),h.AddPath(g,n.PolyType.ptSubject,!0),h.ReverseSolution=!0,h.Execute(n.ClipType.ctUnion,o,n.PolyFillType.pftNegative,n.PolyFillType.pftNegative),o.length>0&&o.splice(0,1)}}},n.ClipperOffset.prototype.OffsetPoint=function(t,r,o){if(this.m_sinA=this.m_normals[r].X*this.m_normals[t].Y-this.m_normals[t].X*this.m_normals[r].Y,Math.abs(this.m_sinA*this.m_delta)<1){var c=this.m_normals[r].X*this.m_normals[t].X+this.m_normals[t].Y*this.m_normals[r].Y;if(c>0)return this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_normals[r].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_normals[r].Y*this.m_delta))),r}else this.m_sinA>1?this.m_sinA=1:this.m_sinA<-1&&(this.m_sinA=-1);if(this.m_sinA*this.m_delta<0)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_normals[r].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_normals[r].Y*this.m_delta))),this.m_destPoly.push(new n.IntPoint1(this.m_srcPoly[t])),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_normals[t].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_normals[t].Y*this.m_delta)));else switch(o){case n.JoinType.jtMiter:{var h=1+(this.m_normals[t].X*this.m_normals[r].X+this.m_normals[t].Y*this.m_normals[r].Y);h>=this.m_miterLim?this.DoMiter(t,r,h):this.DoSquare(t,r);break}case n.JoinType.jtSquare:this.DoSquare(t,r);break;case n.JoinType.jtRound:this.DoRound(t,r);break}return r=t,r},n.ClipperOffset.prototype.DoSquare=function(t,r){var o=Math.tan(Math.atan2(this.m_sinA,this.m_normals[r].X*this.m_normals[t].X+this.m_normals[r].Y*this.m_normals[t].Y)/4);this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_delta*(this.m_normals[r].X-this.m_normals[r].Y*o)),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_delta*(this.m_normals[r].Y+this.m_normals[r].X*o)))),this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_delta*(this.m_normals[t].X+this.m_normals[t].Y*o)),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_delta*(this.m_normals[t].Y-this.m_normals[t].X*o))))},n.ClipperOffset.prototype.DoMiter=function(t,r,o){var c=this.m_delta/o;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+(this.m_normals[r].X+this.m_normals[t].X)*c),n.ClipperOffset.Round(this.m_srcPoly[t].Y+(this.m_normals[r].Y+this.m_normals[t].Y)*c)))},n.ClipperOffset.prototype.DoRound=function(t,r){for(var o=Math.atan2(this.m_sinA,this.m_normals[r].X*this.m_normals[t].X+this.m_normals[r].Y*this.m_normals[t].Y),c=Math.max(n.Cast_Int32(n.ClipperOffset.Round(this.m_StepsPerRad*Math.abs(o))),1),h=this.m_normals[r].X,m=this.m_normals[r].Y,g,S=0;S<c;++S)this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+h*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+m*this.m_delta))),g=h,h=h*this.m_cos-this.m_sin*m,m=g*this.m_sin+m*this.m_cos;this.m_destPoly.push(new n.IntPoint2(n.ClipperOffset.Round(this.m_srcPoly[t].X+this.m_normals[t].X*this.m_delta),n.ClipperOffset.Round(this.m_srcPoly[t].Y+this.m_normals[t].Y*this.m_delta)))},n.Error=function(t){try{throw new Error(t)}catch(r){alert(r.message)}},n.JS={},n.JS.AreaOfPolygon=function(t,r){return r||(r=1),n.Clipper.Area(t)/(r*r)},n.JS.AreaOfPolygons=function(t,r){r||(r=1);for(var o=0,c=0;c<t.length;c++)o+=n.Clipper.Area(t[c]);return o/(r*r)},n.JS.BoundsOfPath=function(t,r){return n.JS.BoundsOfPaths([t],r)},n.JS.BoundsOfPaths=function(t,r){r||(r=1);var o=n.Clipper.GetBounds(t);return o.left/=r,o.bottom/=r,o.right/=r,o.top/=r,o},n.JS.Clean=function(c,r){if(!(c instanceof Array))return[];var o=c[0]instanceof Array,c=n.JS.Clone(c);if(typeof r!="number"||r===null)return n.Error("Delta is not a number in Clean()."),c;if(c.length===0||c.length===1&&c[0].length===0||r<0)return c;o||(c=[c]);for(var h=c.length,m,g,S,b,A,R,C,O=[],X=0;X<h;X++)if(g=c[X],m=g.length,m!==0){if(m<3){S=g,O.push(S);continue}for(S=g,b=r*r,A=g[0],R=1,C=1;C<m;C++)(g[C].X-A.X)*(g[C].X-A.X)+(g[C].Y-A.Y)*(g[C].Y-A.Y)<=b||(S[R]=g[C],A=g[C],R++);A=g[R-1],(g[0].X-A.X)*(g[0].X-A.X)+(g[0].Y-A.Y)*(g[0].Y-A.Y)<=b&&R--,R<m&&S.splice(R,m-R),S.length&&O.push(S)}return!o&&O.length?O=O[0]:!o&&O.length===0?O=[]:o&&O.length===0&&(O=[[]]),O},n.JS.Clone=function(t){if(!(t instanceof Array))return[];if(t.length===0)return[];if(t.length===1&&t[0].length===0)return[[]];var r=t[0]instanceof Array;r||(t=[t]);var o=t.length,c,h,m,g,S=new Array(o);for(h=0;h<o;h++){for(c=t[h].length,g=new Array(c),m=0;m<c;m++)g[m]={X:t[h][m].X,Y:t[h][m].Y};S[h]=g}return r||(S=S[0]),S},n.JS.Lighten=function(t,r){if(!(t instanceof Array))return[];if(typeof r!="number"||r===null)return n.Error("Tolerance is not a number in Lighten()."),n.JS.Clone(t);if(t.length===0||t.length===1&&t[0].length===0||r<0)return n.JS.Clone(t);var o=t[0]instanceof Array;o||(t=[t]);var c,h,m,g,S,b,A,R,C,O,X,J,j,se,Te,Ue,ft,Fl=t.length,Il=r*r,dt=[];for(c=0;c<Fl;c++)if(m=t[c],b=m.length,b!==0){for(g=0;g<1e6;g++){for(S=[],b=m.length,m[b-1].X!==m[0].X||m[b-1].Y!==m[0].Y?(J=1,m.push({X:m[0].X,Y:m[0].Y}),b=m.length):J=0,X=[],h=0;h<b-2;h++)A=m[h],C=m[h+1],R=m[h+2],Ue=A.X,ft=A.Y,j=R.X-Ue,se=R.Y-ft,(j!==0||se!==0)&&(Te=((C.X-Ue)*j+(C.Y-ft)*se)/(j*j+se*se),Te>1?(Ue=R.X,ft=R.Y):Te>0&&(Ue+=j*Te,ft+=se*Te)),j=C.X-Ue,se=C.Y-ft,O=j*j+se*se,O<=Il&&(X[h+1]=1,h++);for(S.push({X:m[0].X,Y:m[0].Y}),h=1;h<b-1;h++)X[h]||S.push({X:m[h].X,Y:m[h].Y});if(S.push({X:m[b-1].X,Y:m[b-1].Y}),J&&m.pop(),X.length)m=S;else break}b=S.length,S[b-1].X===S[0].X&&S[b-1].Y===S[0].Y&&S.pop(),S.length>2&&dt.push(S)}return o||(dt=dt[0]),typeof dt>"u"&&(dt=[]),dt},n.JS.PerimeterOfPath=function(t,r,o){if(typeof t>"u")return 0;var c=Math.sqrt,h=0,m,g,S=0,b=0,A=0,R=0,C=t.length;if(C<2)return 0;for(r&&(t[C]=t[0],C++);--C;)m=t[C],S=m.X,b=m.Y,g=t[C-1],A=g.X,R=g.Y,h+=c((S-A)*(S-A)+(b-R)*(b-R));return r&&t.pop(),h/o},n.JS.PerimeterOfPaths=function(t,r,o){o||(o=1);for(var c=0,h=0;h<t.length;h++)c+=n.JS.PerimeterOfPath(t[h],r,o);return c},n.JS.ScaleDownPath=function(t,r){var o,c;for(r||(r=1),o=t.length;o--;)c=t[o],c.X=c.X/r,c.Y=c.Y/r},n.JS.ScaleDownPaths=function(t,r){var o,c,h;for(r||(r=1),o=t.length;o--;)for(c=t[o].length;c--;)h=t[o][c],h.X=h.X/r,h.Y=h.Y/r},n.JS.ScaleUpPath=function(t,r){var o,c,h=Math.round;for(r||(r=1),o=t.length;o--;)c=t[o],c.X=h(c.X*r),c.Y=h(c.Y*r)},n.JS.ScaleUpPaths=function(t,r){var o,c,h,m=Math.round;for(r||(r=1),o=t.length;o--;)for(c=t[o].length;c--;)h=t[o][c],h.X=m(h.X*r),h.Y=m(h.Y*r)},n.ExPolygons=function(){return[]},n.ExPolygon=function(){this.outer=null,this.holes=null},n.JS.AddOuterPolyNodeToExPolygons=function(t,r){var o=new n.ExPolygon;o.outer=t.Contour();var c=t.Childs(),h=c.length;o.holes=new Array(h);var m,g,S,b,A,R;for(S=0;S<h;S++)for(m=c[S],o.holes[S]=m.Contour(),b=0,A=m.Childs(),R=A.length;b<R;b++)g=A[b],n.JS.AddOuterPolyNodeToExPolygons(g,r);r.push(o)},n.JS.ExPolygonsToPaths=function(t){var r,o,c,h,m=new n.Paths;for(r=0,c=t.length;r<c;r++)for(m.push(t[r].outer),o=0,h=t[r].holes.length;o<h;o++)m.push(t[r].holes[o]);return m},n.JS.PolyTreeToExPolygons=function(t){var r=new n.ExPolygons,o,c,h,m;for(c=0,h=t.Childs(),m=h.length;c<m;c++)o=h[c],n.JS.AddOuterPolyNodeToExPolygons(o,r);return r}})()});var Ke=he(lt=>{var Ki,Df=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];lt.getSymbolSize=function(e){if(!e)throw new Error('"version" cannot be null or undefined');if(e<1||e>40)throw new Error('"version" should be in range from 1 to 40');return e*4+17};lt.getSymbolTotalCodewords=function(e){return Df[e]};lt.getBCHDigit=function(n){let e=0;for(;n!==0;)e++,n>>>=1;return e};lt.setToSJISFunction=function(e){if(typeof e!="function")throw new Error('"toSJISFunc" is not a valid function.');Ki=e};lt.isKanjiModeEnabled=function(){return typeof Ki<"u"};lt.toSJIS=function(e){return Ki(e)}});var Pn=he(Ne=>{Ne.L={bit:1};Ne.M={bit:0};Ne.Q={bit:3};Ne.H={bit:2};function Gf(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"l":case"low":return Ne.L;case"m":case"medium":return Ne.M;case"q":case"quartile":return Ne.Q;case"h":case"high":return Ne.H;default:throw new Error("Unknown EC Level: "+n)}}Ne.isValid=function(e){return e&&typeof e.bit<"u"&&e.bit>=0&&e.bit<4};Ne.from=function(e,i){if(Ne.isValid(e))return e;try{return Gf(e)}catch{return i}}});var ro=he((ox,io)=>{function no(){this.buffer=[],this.length=0}no.prototype={get:function(n){let e=Math.floor(n/8);return(this.buffer[e]>>>7-n%8&1)===1},put:function(n,e){for(let i=0;i<e;i++)this.putBit((n>>>e-i-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(n){let e=Math.floor(this.length/8);this.buffer.length<=e&&this.buffer.push(0),n&&(this.buffer[e]|=128>>>this.length%8),this.length++}};io.exports=no});var oo=he((ax,so)=>{function qt(n){if(!n||n<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=n,this.data=new Uint8Array(n*n),this.reservedBit=new Uint8Array(n*n)}qt.prototype.set=function(n,e,i,s){let a=n*this.size+e;this.data[a]=i,s&&(this.reservedBit[a]=!0)};qt.prototype.get=function(n,e){return this.data[n*this.size+e]};qt.prototype.xor=function(n,e,i){this.data[n*this.size+e]^=i};qt.prototype.isReserved=function(n,e){return this.reservedBit[n*this.size+e]};so.exports=qt});var ao=he(Cn=>{var Of=Ke().getSymbolSize;Cn.getRowColCoords=function(e){if(e===1)return[];let i=Math.floor(e/7)+2,s=Of(e),a=s===145?26:Math.ceil((s-13)/(2*i-2))*2,l=[s-7];for(let u=1;u<i-1;u++)l[u]=l[u-1]-a;return l.push(6),l.reverse()};Cn.getPositions=function(e){let i=[],s=Cn.getRowColCoords(e),a=s.length;for(let l=0;l<a;l++)for(let u=0;u<a;u++)l===0&&u===0||l===0&&u===a-1||l===a-1&&u===0||i.push([s[l],s[u]]);return i}});var uo=he(co=>{var Bf=Ke().getSymbolSize,lo=7;co.getPositions=function(e){let i=Bf(e);return[[0,0],[i-lo,0],[0,i-lo]]}});var ho=he(ae=>{ae.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var ct={N1:3,N2:3,N3:40,N4:10};ae.isValid=function(e){return e!=null&&e!==""&&!isNaN(e)&&e>=0&&e<=7};ae.from=function(e){return ae.isValid(e)?parseInt(e,10):void 0};ae.getPenaltyN1=function(e){let i=e.size,s=0,a=0,l=0,u=null,d=null;for(let f=0;f<i;f++){a=l=0,u=d=null;for(let p=0;p<i;p++){let _=e.get(f,p);_===u?a++:(a>=5&&(s+=ct.N1+(a-5)),u=_,a=1),_=e.get(p,f),_===d?l++:(l>=5&&(s+=ct.N1+(l-5)),d=_,l=1)}a>=5&&(s+=ct.N1+(a-5)),l>=5&&(s+=ct.N1+(l-5))}return s};ae.getPenaltyN2=function(e){let i=e.size,s=0;for(let a=0;a<i-1;a++)for(let l=0;l<i-1;l++){let u=e.get(a,l)+e.get(a,l+1)+e.get(a+1,l)+e.get(a+1,l+1);(u===4||u===0)&&s++}return s*ct.N2};ae.getPenaltyN3=function(e){let i=e.size,s=0,a=0,l=0;for(let u=0;u<i;u++){a=l=0;for(let d=0;d<i;d++)a=a<<1&2047|e.get(u,d),d>=10&&(a===1488||a===93)&&s++,l=l<<1&2047|e.get(d,u),d>=10&&(l===1488||l===93)&&s++}return s*ct.N3};ae.getPenaltyN4=function(e){let i=0,s=e.data.length;for(let l=0;l<s;l++)i+=e.data[l];return Math.abs(Math.ceil(i*100/s/5)-10)*ct.N4};function Uf(n,e,i){switch(n){case ae.Patterns.PATTERN000:return(e+i)%2===0;case ae.Patterns.PATTERN001:return e%2===0;case ae.Patterns.PATTERN010:return i%3===0;case ae.Patterns.PATTERN011:return(e+i)%3===0;case ae.Patterns.PATTERN100:return(Math.floor(e/2)+Math.floor(i/3))%2===0;case ae.Patterns.PATTERN101:return e*i%2+e*i%3===0;case ae.Patterns.PATTERN110:return(e*i%2+e*i%3)%2===0;case ae.Patterns.PATTERN111:return(e*i%3+(e+i)%2)%2===0;default:throw new Error("bad maskPattern:"+n)}}ae.applyMask=function(e,i){let s=i.size;for(let a=0;a<s;a++)for(let l=0;l<s;l++)i.isReserved(l,a)||i.xor(l,a,Uf(e,l,a))};ae.getBestMask=function(e,i){let s=Object.keys(ae.Patterns).length,a=0,l=1/0;for(let u=0;u<s;u++){i(u),ae.applyMask(u,e);let d=ae.getPenaltyN1(e)+ae.getPenaltyN2(e)+ae.getPenaltyN3(e)+ae.getPenaltyN4(e);ae.applyMask(u,e),d<l&&(l=d,a=u)}return a}});var Qi=he($i=>{var $e=Pn(),Fn=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],In=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];$i.getBlocksCount=function(e,i){switch(i){case $e.L:return Fn[(e-1)*4+0];case $e.M:return Fn[(e-1)*4+1];case $e.Q:return Fn[(e-1)*4+2];case $e.H:return Fn[(e-1)*4+3];default:return}};$i.getTotalCodewordsCount=function(e,i){switch(i){case $e.L:return In[(e-1)*4+0];case $e.M:return In[(e-1)*4+1];case $e.Q:return In[(e-1)*4+2];case $e.H:return In[(e-1)*4+3];default:return}}});var fo=he(Ln=>{var Jt=new Uint8Array(512),Rn=new Uint8Array(256);(function(){let e=1;for(let i=0;i<255;i++)Jt[i]=e,Rn[e]=i,e<<=1,e&256&&(e^=285);for(let i=255;i<512;i++)Jt[i]=Jt[i-255]})();Ln.log=function(e){if(e<1)throw new Error("log("+e+")");return Rn[e]};Ln.exp=function(e){return Jt[e]};Ln.mul=function(e,i){return e===0||i===0?0:Jt[Rn[e]+Rn[i]]}});var po=he(jt=>{var er=fo();jt.mul=function(e,i){let s=new Uint8Array(e.length+i.length-1);for(let a=0;a<e.length;a++)for(let l=0;l<i.length;l++)s[a+l]^=er.mul(e[a],i[l]);return s};jt.mod=function(e,i){let s=new Uint8Array(e);for(;s.length-i.length>=0;){let a=s[0];for(let u=0;u<i.length;u++)s[u]^=er.mul(i[u],a);let l=0;for(;l<s.length&&s[l]===0;)l++;s=s.slice(l)}return s};jt.generateECPolynomial=function(e){let i=new Uint8Array([1]);for(let s=0;s<e;s++)i=jt.mul(i,new Uint8Array([1,er.exp(s)]));return i}});var go=he((px,_o)=>{var mo=po();function tr(n){this.genPoly=void 0,this.degree=n,this.degree&&this.initialize(this.degree)}tr.prototype.initialize=function(e){this.degree=e,this.genPoly=mo.generateECPolynomial(this.degree)};tr.prototype.encode=function(e){if(!this.genPoly)throw new Error("Encoder not initialized");let i=new Uint8Array(e.length+this.degree);i.set(e);let s=mo.mod(i,this.genPoly),a=this.degree-s.length;if(a>0){let l=new Uint8Array(this.degree);return l.set(s,a),l}return s};_o.exports=tr});var nr=he(yo=>{yo.isValid=function(e){return!isNaN(e)&&e>=1&&e<=40}});var ir=he(He=>{var xo="[0-9]+",zf="[A-Z $%*+\\-./:]+",Kt="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";Kt=Kt.replace(/u/g,"\\u");var kf="(?:(?![A-Z0-9 $%*+\\-./:]|"+Kt+`)(?:.|[\r
]))+`;He.KANJI=new RegExp(Kt,"g");He.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");He.BYTE=new RegExp(kf,"g");He.NUMERIC=new RegExp(xo,"g");He.ALPHANUMERIC=new RegExp(zf,"g");var Xf=new RegExp("^"+Kt+"$"),Vf=new RegExp("^"+xo+"$"),Hf=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");He.testKanji=function(e){return Xf.test(e)};He.testNumeric=function(e){return Vf.test(e)};He.testAlphanumeric=function(e){return Hf.test(e)}});var Qe=he(_e=>{var Wf=nr(),rr=ir();_e.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};_e.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};_e.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};_e.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};_e.MIXED={bit:-1};_e.getCharCountIndicator=function(e,i){if(!e.ccBits)throw new Error("Invalid mode: "+e);if(!Wf.isValid(i))throw new Error("Invalid version: "+i);return i>=1&&i<10?e.ccBits[0]:i<27?e.ccBits[1]:e.ccBits[2]};_e.getBestModeForData=function(e){return rr.testNumeric(e)?_e.NUMERIC:rr.testAlphanumeric(e)?_e.ALPHANUMERIC:rr.testKanji(e)?_e.KANJI:_e.BYTE};_e.toString=function(e){if(e&&e.id)return e.id;throw new Error("Invalid mode")};_e.isValid=function(e){return e&&e.bit&&e.ccBits};function Yf(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"numeric":return _e.NUMERIC;case"alphanumeric":return _e.ALPHANUMERIC;case"kanji":return _e.KANJI;case"byte":return _e.BYTE;default:throw new Error("Unknown mode: "+n)}}_e.from=function(e,i){if(_e.isValid(e))return e;try{return Yf(e)}catch{return i}}});var wo=he(ut=>{var Nn=Ke(),Zf=Qi(),Mo=Pn(),et=Qe(),sr=nr(),So=7973,vo=Nn.getBCHDigit(So);function qf(n,e,i){for(let s=1;s<=40;s++)if(e<=ut.getCapacity(s,i,n))return s}function bo(n,e){return et.getCharCountIndicator(n,e)+4}function Jf(n,e){let i=0;return n.forEach(function(s){let a=bo(s.mode,e);i+=a+s.getBitsLength()}),i}function jf(n,e){for(let i=1;i<=40;i++)if(Jf(n,i)<=ut.getCapacity(i,e,et.MIXED))return i}ut.from=function(e,i){return sr.isValid(e)?parseInt(e,10):i};ut.getCapacity=function(e,i,s){if(!sr.isValid(e))throw new Error("Invalid QR Code version");typeof s>"u"&&(s=et.BYTE);let a=Nn.getSymbolTotalCodewords(e),l=Zf.getTotalCodewordsCount(e,i),u=(a-l)*8;if(s===et.MIXED)return u;let d=u-bo(s,e);switch(s){case et.NUMERIC:return Math.floor(d/10*3);case et.ALPHANUMERIC:return Math.floor(d/11*2);case et.KANJI:return Math.floor(d/13);case et.BYTE:default:return Math.floor(d/8)}};ut.getBestVersionForData=function(e,i){let s,a=Mo.from(i,Mo.M);if(Array.isArray(e)){if(e.length>1)return jf(e,a);if(e.length===0)return 1;s=e[0]}else s=e;return qf(s.mode,s.getLength(),a)};ut.getEncodedBits=function(e){if(!sr.isValid(e)||e<7)throw new Error("Invalid QR Code version");let i=e<<12;for(;Nn.getBCHDigit(i)-vo>=0;)i^=So<<Nn.getBCHDigit(i)-vo;return e<<12|i}});var Po=he(To=>{var or=Ke(),Ao=1335,Kf=21522,Eo=or.getBCHDigit(Ao);To.getEncodedBits=function(e,i){let s=e.bit<<3|i,a=s<<10;for(;or.getBCHDigit(a)-Eo>=0;)a^=Ao<<or.getBCHDigit(a)-Eo;return(s<<10|a)^Kf}});var Fo=he((Mx,Co)=>{var $f=Qe();function wt(n){this.mode=$f.NUMERIC,this.data=n.toString()}wt.getBitsLength=function(e){return 10*Math.floor(e/3)+(e%3?e%3*3+1:0)};wt.prototype.getLength=function(){return this.data.length};wt.prototype.getBitsLength=function(){return wt.getBitsLength(this.data.length)};wt.prototype.write=function(e){let i,s,a;for(i=0;i+3<=this.data.length;i+=3)s=this.data.substr(i,3),a=parseInt(s,10),e.put(a,10);let l=this.data.length-i;l>0&&(s=this.data.substr(i),a=parseInt(s,10),e.put(a,l*3+1))};Co.exports=wt});var Ro=he((vx,Io)=>{var Qf=Qe(),ar=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function Et(n){this.mode=Qf.ALPHANUMERIC,this.data=n}Et.getBitsLength=function(e){return 11*Math.floor(e/2)+6*(e%2)};Et.prototype.getLength=function(){return this.data.length};Et.prototype.getBitsLength=function(){return Et.getBitsLength(this.data.length)};Et.prototype.write=function(e){let i;for(i=0;i+2<=this.data.length;i+=2){let s=ar.indexOf(this.data[i])*45;s+=ar.indexOf(this.data[i+1]),e.put(s,11)}this.data.length%2&&e.put(ar.indexOf(this.data[i]),6)};Io.exports=Et});var No=he((Sx,Lo)=>{var ed=Qe();function At(n){this.mode=ed.BYTE,typeof n=="string"?this.data=new TextEncoder().encode(n):this.data=new Uint8Array(n)}At.getBitsLength=function(e){return e*8};At.prototype.getLength=function(){return this.data.length};At.prototype.getBitsLength=function(){return At.getBitsLength(this.data.length)};At.prototype.write=function(n){for(let e=0,i=this.data.length;e<i;e++)n.put(this.data[e],8)};Lo.exports=At});var Go=he((bx,Do)=>{var td=Qe(),nd=Ke();function Tt(n){this.mode=td.KANJI,this.data=n}Tt.getBitsLength=function(e){return e*13};Tt.prototype.getLength=function(){return this.data.length};Tt.prototype.getBitsLength=function(){return Tt.getBitsLength(this.data.length)};Tt.prototype.write=function(n){let e;for(e=0;e<this.data.length;e++){let i=nd.toSJIS(this.data[e]);if(i>=33088&&i<=40956)i-=33088;else if(i>=57408&&i<=60351)i-=49472;else throw new Error("Invalid SJIS character: "+this.data[e]+`
Make sure your charset is UTF-8`);i=(i>>>8&255)*192+(i&255),n.put(i,13)}};Do.exports=Tt});var Oo=he((wx,lr)=>{"use strict";var $t={single_source_shortest_paths:function(n,e,i){var s={},a={};a[e]=0;var l=$t.PriorityQueue.make();l.push(e,0);for(var u,d,f,p,_,y,x,M,v;!l.empty();){u=l.pop(),d=u.value,p=u.cost,_=n[d]||{};for(f in _)_.hasOwnProperty(f)&&(y=_[f],x=p+y,M=a[f],v=typeof a[f]>"u",(v||M>x)&&(a[f]=x,l.push(f,x),s[f]=d))}if(typeof i<"u"&&typeof a[i]>"u"){var w=["Could not find a path from ",e," to ",i,"."].join("");throw new Error(w)}return s},extract_shortest_path_from_predecessor_list:function(n,e){for(var i=[],s=e,a;s;)i.push(s),a=n[s],s=n[s];return i.reverse(),i},find_path:function(n,e,i){var s=$t.single_source_shortest_paths(n,e,i);return $t.extract_shortest_path_from_predecessor_list(s,i)},PriorityQueue:{make:function(n){var e=$t.PriorityQueue,i={},s;n=n||{};for(s in e)e.hasOwnProperty(s)&&(i[s]=e[s]);return i.queue=[],i.sorter=n.sorter||e.default_sorter,i},default_sorter:function(n,e){return n.cost-e.cost},push:function(n,e){var i={value:n,cost:e};this.queue.push(i),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof lr<"u"&&(lr.exports=$t)});var Wo=he(Pt=>{var ie=Qe(),zo=Fo(),ko=Ro(),Xo=No(),Vo=Go(),Qt=ir(),Dn=Ke(),id=Oo();function Bo(n){return unescape(encodeURIComponent(n)).length}function en(n,e,i){let s=[],a;for(;(a=n.exec(i))!==null;)s.push({data:a[0],index:a.index,mode:e,length:a[0].length});return s}function Ho(n){let e=en(Qt.NUMERIC,ie.NUMERIC,n),i=en(Qt.ALPHANUMERIC,ie.ALPHANUMERIC,n),s,a;return Dn.isKanjiModeEnabled()?(s=en(Qt.BYTE,ie.BYTE,n),a=en(Qt.KANJI,ie.KANJI,n)):(s=en(Qt.BYTE_KANJI,ie.BYTE,n),a=[]),e.concat(i,s,a).sort(function(u,d){return u.index-d.index}).map(function(u){return{data:u.data,mode:u.mode,length:u.length}})}function cr(n,e){switch(e){case ie.NUMERIC:return zo.getBitsLength(n);case ie.ALPHANUMERIC:return ko.getBitsLength(n);case ie.KANJI:return Vo.getBitsLength(n);case ie.BYTE:return Xo.getBitsLength(n)}}function rd(n){return n.reduce(function(e,i){let s=e.length-1>=0?e[e.length-1]:null;return s&&s.mode===i.mode?(e[e.length-1].data+=i.data,e):(e.push(i),e)},[])}function sd(n){let e=[];for(let i=0;i<n.length;i++){let s=n[i];switch(s.mode){case ie.NUMERIC:e.push([s,{data:s.data,mode:ie.ALPHANUMERIC,length:s.length},{data:s.data,mode:ie.BYTE,length:s.length}]);break;case ie.ALPHANUMERIC:e.push([s,{data:s.data,mode:ie.BYTE,length:s.length}]);break;case ie.KANJI:e.push([s,{data:s.data,mode:ie.BYTE,length:Bo(s.data)}]);break;case ie.BYTE:e.push([{data:s.data,mode:ie.BYTE,length:Bo(s.data)}])}}return e}function od(n,e){let i={},s={start:{}},a=["start"];for(let l=0;l<n.length;l++){let u=n[l],d=[];for(let f=0;f<u.length;f++){let p=u[f],_=""+l+f;d.push(_),i[_]={node:p,lastCount:0},s[_]={};for(let y=0;y<a.length;y++){let x=a[y];i[x]&&i[x].node.mode===p.mode?(s[x][_]=cr(i[x].lastCount+p.length,p.mode)-cr(i[x].lastCount,p.mode),i[x].lastCount+=p.length):(i[x]&&(i[x].lastCount=p.length),s[x][_]=cr(p.length,p.mode)+4+ie.getCharCountIndicator(p.mode,e))}}a=d}for(let l=0;l<a.length;l++)s[a[l]].end=0;return{map:s,table:i}}function Uo(n,e){let i,s=ie.getBestModeForData(n);if(i=ie.from(e,s),i!==ie.BYTE&&i.bit<s.bit)throw new Error('"'+n+'" cannot be encoded with mode '+ie.toString(i)+`.
 Suggested mode is: `+ie.toString(s));switch(i===ie.KANJI&&!Dn.isKanjiModeEnabled()&&(i=ie.BYTE),i){case ie.NUMERIC:return new zo(n);case ie.ALPHANUMERIC:return new ko(n);case ie.KANJI:return new Vo(n);case ie.BYTE:return new Xo(n)}}Pt.fromArray=function(e){return e.reduce(function(i,s){return typeof s=="string"?i.push(Uo(s,null)):s.data&&i.push(Uo(s.data,s.mode)),i},[])};Pt.fromString=function(e,i){let s=Ho(e,Dn.isKanjiModeEnabled()),a=sd(s),l=od(a,i),u=id.find_path(l.map,"start","end"),d=[];for(let f=1;f<u.length-1;f++)d.push(l.table[u[f]].node);return Pt.fromArray(rd(d))};Pt.rawSplit=function(e){return Pt.fromArray(Ho(e,Dn.isKanjiModeEnabled()))}});var Zo=he(Yo=>{var On=Ke(),ur=Pn(),ad=ro(),ld=oo(),cd=ao(),ud=uo(),dr=ho(),pr=Qi(),hd=go(),Gn=wo(),fd=Po(),dd=Qe(),hr=Wo();function pd(n,e){let i=n.size,s=ud.getPositions(e);for(let a=0;a<s.length;a++){let l=s[a][0],u=s[a][1];for(let d=-1;d<=7;d++)if(!(l+d<=-1||i<=l+d))for(let f=-1;f<=7;f++)u+f<=-1||i<=u+f||(d>=0&&d<=6&&(f===0||f===6)||f>=0&&f<=6&&(d===0||d===6)||d>=2&&d<=4&&f>=2&&f<=4?n.set(l+d,u+f,!0,!0):n.set(l+d,u+f,!1,!0))}}function md(n){let e=n.size;for(let i=8;i<e-8;i++){let s=i%2===0;n.set(i,6,s,!0),n.set(6,i,s,!0)}}function _d(n,e){let i=cd.getPositions(e);for(let s=0;s<i.length;s++){let a=i[s][0],l=i[s][1];for(let u=-2;u<=2;u++)for(let d=-2;d<=2;d++)u===-2||u===2||d===-2||d===2||u===0&&d===0?n.set(a+u,l+d,!0,!0):n.set(a+u,l+d,!1,!0)}}function gd(n,e){let i=n.size,s=Gn.getEncodedBits(e),a,l,u;for(let d=0;d<18;d++)a=Math.floor(d/3),l=d%3+i-8-3,u=(s>>d&1)===1,n.set(a,l,u,!0),n.set(l,a,u,!0)}function fr(n,e,i){let s=n.size,a=fd.getEncodedBits(e,i),l,u;for(l=0;l<15;l++)u=(a>>l&1)===1,l<6?n.set(l,8,u,!0):l<8?n.set(l+1,8,u,!0):n.set(s-15+l,8,u,!0),l<8?n.set(8,s-l-1,u,!0):l<9?n.set(8,15-l-1+1,u,!0):n.set(8,15-l-1,u,!0);n.set(s-8,8,1,!0)}function yd(n,e){let i=n.size,s=-1,a=i-1,l=7,u=0;for(let d=i-1;d>0;d-=2)for(d===6&&d--;;){for(let f=0;f<2;f++)if(!n.isReserved(a,d-f)){let p=!1;u<e.length&&(p=(e[u]>>>l&1)===1),n.set(a,d-f,p),l--,l===-1&&(u++,l=7)}if(a+=s,a<0||i<=a){a-=s,s=-s;break}}}function xd(n,e,i){let s=new ad;i.forEach(function(f){s.put(f.mode.bit,4),s.put(f.getLength(),dd.getCharCountIndicator(f.mode,n)),f.write(s)});let a=On.getSymbolTotalCodewords(n),l=pr.getTotalCodewordsCount(n,e),u=(a-l)*8;for(s.getLengthInBits()+4<=u&&s.put(0,4);s.getLengthInBits()%8!==0;)s.putBit(0);let d=(u-s.getLengthInBits())/8;for(let f=0;f<d;f++)s.put(f%2?17:236,8);return Md(s,n,e)}function Md(n,e,i){let s=On.getSymbolTotalCodewords(e),a=pr.getTotalCodewordsCount(e,i),l=s-a,u=pr.getBlocksCount(e,i),d=s%u,f=u-d,p=Math.floor(s/u),_=Math.floor(l/u),y=_+1,x=p-_,M=new hd(x),v=0,w=new Array(u),E=new Array(u),T=0,P=new Uint8Array(n.buffer);for(let G=0;G<u;G++){let z=G<f?_:y;w[G]=P.slice(v,v+z),E[G]=M.encode(w[G]),v+=z,T=Math.max(T,z)}let F=new Uint8Array(s),L=0,N,I;for(N=0;N<T;N++)for(I=0;I<u;I++)N<w[I].length&&(F[L++]=w[I][N]);for(N=0;N<x;N++)for(I=0;I<u;I++)F[L++]=E[I][N];return F}function vd(n,e,i,s){let a;if(Array.isArray(n))a=hr.fromArray(n);else if(typeof n=="string"){let p=e;if(!p){let _=hr.rawSplit(n);p=Gn.getBestVersionForData(_,i)}a=hr.fromString(n,p||40)}else throw new Error("Invalid data");let l=Gn.getBestVersionForData(a,i);if(!l)throw new Error("The amount of data is too big to be stored in a QR Code");if(!e)e=l;else if(e<l)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+l+`.
`);let u=xd(e,i,a),d=On.getSymbolSize(e),f=new ld(d);return pd(f,e),md(f),_d(f,e),fr(f,i,0),e>=7&&gd(f,e),yd(f,u),isNaN(s)&&(s=dr.getBestMask(f,fr.bind(null,f,i))),dr.applyMask(s,f),fr(f,i,s),{modules:f,version:e,errorCorrectionLevel:i,maskPattern:s,segments:a}}Yo.create=function(e,i){if(typeof e>"u"||e==="")throw new Error("No input text");let s=ur.M,a,l;return typeof i<"u"&&(s=ur.from(i.errorCorrectionLevel,ur.M),a=Gn.from(i.version),l=dr.from(i.maskPattern),i.toSJISFunc&&On.setToSJISFunction(i.toSJISFunc)),vd(e,a,s,l)}});function Rr(){let n=globalThis.navigator?.deviceMemory??4;return(n>=8?32:n>=4?16:4)*1024**2}var tt=n=>typeof n=="string"?n.length*2:n.byteLength,Hn=n=>typeof n=="string"?n:n.slice();function Ir(n,e){if(n==="brep")return typeof e=="string"&&e.length>=4096?"b:"+e.length+":"+e.slice(-24):null;if(!(e?.length>=512))return null;let i=Array.isArray(e)?n==="vertices"?"Float64Array":"Uint32Array":e.constructor?.name;if(!["Float64Array","Float32Array","Uint32Array","Uint16Array","Uint8Array"].includes(i))return null;let s=e[0],a=e[e.length>>1],l=e[e.length-1];return[s,a,l].every(Number.isFinite)?[n,i,e.length,s,a,l].join(":"):null}function Bl(n,e){if(typeof n=="string")return n===e;if(n.length!==e.length||!Array.isArray(n)&&n.constructor!==e.constructor)return!1;for(let i=0;i<e.length;i++)if(!Object.is(n[i],e[i]))return!1;return!0}function Lr({capacity:n=Rr(),limit:e=384,idle:i=9e4}={}){let s=0,a,l=new Map;function u(){clearTimeout(a),l.clear()}function d(){let f=new Map,p=new Map,_=new Set;for(let[P,F]of l)f.has(F.key)||f.set(F.key,[]),f.get(F.key).push([P,F.value]);let y=[],x=[],M=n,v=0;function w(P,F,L,N){let I=Ir(F,L);if(!I)return!1;let G=f.get(I);if(!G)return!1;for(let z=G.length-1;z>=Math.max(0,G.length-8);z--){let[k,W]=G[z];if(Bl(L,W))return delete P[F],y.push([P,F,k,N&&Array.isArray(L)]),v+=tt(W),!0}return!1}function E(P,F){if(!F||_.has(F)||p.size>=e||tt(F)>M)return;let L=Ir(P,F);if(!L)return;let N=++s;_.add(F),M-=tt(F),p.set(N,{key:L,value:Hn(F)}),x.push([N,F])}function T(P){if(!Array.isArray(P)){u();return}let F=new Map(l);u();let L=n;for(let N of P){let I=p.get(N)||F.get(N);!I||tt(I.value)>L||l.size>=e||(L-=tt(I.value),l.set(N,I))}l.size&&(a=setTimeout(u,i),a.unref?.())}return{lookup:w,remember:E,acknowledge:T,wire:{references:y,store:x},get savedBytes(){return v}}}return{begin:d,clear:u}}function Nr({capacity:n=Rr(),limit:e=384}={}){let i=new Map,s=0;function a({wire:l}){let{references:u,store:d}=l.geometry;for(let[f,p,_,y]of u){let x=i.get(_);if(x===void 0)return!1;i.delete(_),i.set(_,x),y?l.chunks.push([f,p,x]):f[p]=Hn(x)}for(let[f,p]of d){let _=tt(p);if(!(!_||_>n||e<1||i.has(f))){for(;i.size>=e||s+_>n;){let y=i.keys().next().value;s-=tt(i.get(y)),i.delete(y)}i.set(f,Hn(p)),s+=_}}return delete l.geometry,!0}return{restore:a,acknowledge:()=>[...i.keys()]}}var zl=new WeakMap;function Dr(n,e){typeof WeakRef=="function"&&n.length>=128&&e.byteLength===e.buffer.byteLength&&zl.set(n,new WeakRef(e))}function Gr(n,e){let i=e?new Uint32Array(n.length):new Float64Array(n.length);for(let s=0;s<n.length;s++){let a=n[s];if(typeof a!="number")return null;if(e&&!Object.is(a,a>>>0)){let l=new Float64Array(n.length);l.set(i.subarray(0,s)),i=l,e=!1}i[s]=a}return i}function kl(n,e,i,s){for(let a=i;a<s;a++)e[a]=n[a]}function Xl(n,e,i,s){for(let a=i;a<s;a++)e[a]=n[a]}function Vl(n,e,i,s){for(let a=i;a<s;a++)e[a]=n[a]}function*Hl(n,e){let i=new WeakMap;for(let s=0;s<n.length;s++){let[a,l,u]=n[s];e&&(n[s]=null);let d=i.get(u);if(!d){d=new Array(u.length);let f=u instanceof Uint32Array?Xl:u instanceof Float32Array?Vl:kl;for(let p=0;p<u.length;p+=262144){let _=Math.min(p+262144,u.length);f(u,d,p,_),e&&(yield)}i.set(u,d),e&&Dr(d,u)}a[l]=d}}function Or(n){Hl(n,!1).next()}function Wl(n){let e=[],i=[],s=new Map,a=new Map,l=[];function u(f,p){let _=p?a:s;if(_.has(f))return _.get(f);let y=Array.isArray(f)?Gr(f,p):f instanceof Float32Array||f instanceof Float64Array||f instanceof Uint32Array||f instanceof Uint16Array||f instanceof Uint8Array?new f.constructor(f):null;return y&&(_.set(f,y),e.push(y.buffer)),y}function d(f,p){if(!f)return f;let _={...f};n&&typeof f.brep=="string"&&!n.lookup(_,"brep",f.brep,!1)&&n.remember("brep",f.brep);for(let y of["vertices","triangles"]){let x=f[y];if(!(x?.length>=512)||n?.lookup(_,y,x,p))continue;let M=u(x,y==="triangles");M&&((!Array.isArray(x)||y!=="triangles"||M instanceof Uint32Array)&&n?.remember(y,M),Array.isArray(x)&&(p||y==="triangles"&&!(M instanceof Uint32Array))?(delete _[y],i.push([_,y,M])):_[y]=M)}if(Array.isArray(f.colors)&&f.colors.length>=512){let y=new Map,x=new Uint8Array(f.colors.length);for(let M=0;M<x.length;M++){let v=f.colors[M];if(typeof v!="string")return _;if(!y.has(v)){if(y.size>=256)return _;y.set(v,y.size)}x[M]=y.get(v)}delete _.colors,l.push([_,x,[...y.keys()]]),e.push(x.buffer)}return _}return{pack:d,transfer:e,chunks:i,colors:l}}function Yl(n){for(let[e,i,s]of n){let a=new Array(i.length);for(let l=0;l<a.length;l++)a[l]=s[i[l]];e.colors=a}}function Br(n,e){if(n.wire){if(n.wire.geometry&&!e?.restore(n))return null;Or(n.wire.chunks),Yl(n.wire.colors),delete n.wire}return n}function Ur(n){let{pack:e,transfer:i,chunks:s,colors:a}=Wl(),l=n.results.map(u=>u.mesh?{...u,mesh:e(u.mesh,!0)}:u);return i.length?{result:{...n,results:l,wire:{chunks:s,colors:a}},transfer:i}:{result:n,transfer:i}}var ge=Uint8Array,Pe=Uint16Array,Jn=Int32Array,jn=new ge([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Kn=new ge([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),zr=new ge([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Yr=function(n,e){for(var i=new Pe(31),s=0;s<31;++s)i[s]=e+=1<<n[s-1];for(var a=new Jn(i[30]),s=1;s<30;++s)for(var l=i[s];l<i[s+1];++l)a[l]=l-i[s]<<5|s;return{b:i,r:a}},Zr=Yr(jn,2),Zl=Zr.b,Yn=Zr.r;Zl[28]=258,Yn[258]=28;var qr=Yr(Kn,0),d0=qr.b,kr=qr.r,Zn=new Pe(32768);for(te=0;te<32768;++te)ze=(te&43690)>>1|(te&21845)<<1,ze=(ze&52428)>>2|(ze&13107)<<2,ze=(ze&61680)>>4|(ze&3855)<<4,Zn[te]=((ze&65280)>>8|(ze&255)<<8)>>1;var ze,te,Bt=(function(n,e,i){for(var s=n.length,a=0,l=new Pe(e);a<s;++a)n[a]&&++l[n[a]-1];var u=new Pe(e);for(a=1;a<e;++a)u[a]=u[a-1]+l[a-1]<<1;var d;if(i){d=new Pe(1<<e);var f=15-e;for(a=0;a<s;++a)if(n[a])for(var p=a<<4|n[a],_=e-n[a],y=u[n[a]-1]++<<_,x=y|(1<<_)-1;y<=x;++y)d[Zn[y]>>f]=p}else for(d=new Pe(s),a=0;a<s;++a)n[a]&&(d[a]=Zn[u[n[a]-1]++]>>15-n[a]);return d}),nt=new ge(288);for(te=0;te<144;++te)nt[te]=8;var te;for(te=144;te<256;++te)nt[te]=9;var te;for(te=256;te<280;++te)nt[te]=7;var te;for(te=280;te<288;++te)nt[te]=8;var te,cn=new ge(32);for(te=0;te<32;++te)cn[te]=5;var te,ql=Bt(nt,9,0);var Jl=Bt(cn,5,0);var Jr=function(n){return(n+7)/8|0},jr=function(n,e,i){return(e==null||e<0)&&(e=0),(i==null||i>n.length)&&(i=n.length),new ge(n.subarray(e,i))};var jl=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],Fe=function(n,e,i){var s=new Error(e||jl[n]);if(s.code=n,Error.captureStackTrace&&Error.captureStackTrace(s,Fe),!i)throw s;return s};var ke=function(n,e,i){i<<=e&7;var s=e/8|0;n[s]|=i,n[s+1]|=i>>8},Gt=function(n,e,i){i<<=e&7;var s=e/8|0;n[s]|=i,n[s+1]|=i>>8,n[s+2]|=i>>16},Wn=function(n,e){for(var i=[],s=0;s<n.length;++s)n[s]&&i.push({s,f:n[s]});var a=i.length,l=i.slice();if(!a)return{t:$r,l:0};if(a==1){var u=new ge(i[0].s+1);return u[i[0].s]=1,{t:u,l:1}}i.sort(function(N,I){return N.f-I.f}),i.push({s:-1,f:25001});var d=i[0],f=i[1],p=0,_=1,y=2;for(i[0]={s:-1,f:d.f+f.f,l:d,r:f};_!=a-1;)d=i[i[p].f<i[y].f?p++:y++],f=i[p!=_&&i[p].f<i[y].f?p++:y++],i[_++]={s:-1,f:d.f+f.f,l:d,r:f};for(var x=l[0].s,s=1;s<a;++s)l[s].s>x&&(x=l[s].s);var M=new Pe(x+1),v=qn(i[_-1],M,0);if(v>e){var s=0,w=0,E=v-e,T=1<<E;for(l.sort(function(I,G){return M[G.s]-M[I.s]||I.f-G.f});s<a;++s){var P=l[s].s;if(M[P]>e)w+=T-(1<<v-M[P]),M[P]=e;else break}for(w>>=E;w>0;){var F=l[s].s;M[F]<e?w-=1<<e-M[F]++-1:++s}for(;s>=0&&w;--s){var L=l[s].s;M[L]==e&&(--M[L],++w)}v=e}return{t:new ge(M),l:v}},qn=function(n,e,i){return n.s==-1?Math.max(qn(n.l,e,i+1),qn(n.r,e,i+1)):e[n.s]=i},Xr=function(n){for(var e=n.length;e&&!n[--e];);for(var i=new Pe(++e),s=0,a=n[0],l=1,u=function(f){i[s++]=f},d=1;d<=e;++d)if(n[d]==a&&d!=e)++l;else{if(!a&&l>2){for(;l>138;l-=138)u(32754);l>2&&(u(l>10?l-11<<5|28690:l-3<<5|12305),l=0)}else if(l>3){for(u(a),--l;l>6;l-=6)u(8304);l>2&&(u(l-3<<5|8208),l=0)}for(;l--;)u(a);l=1,a=n[d]}return{c:i.subarray(0,s),n:e}},Ot=function(n,e){for(var i=0,s=0;s<e.length;++s)i+=n[s]*e[s];return i},Kr=function(n,e,i){var s=i.length,a=Jr(e+2);n[a]=s&255,n[a+1]=s>>8,n[a+2]=n[a]^255,n[a+3]=n[a+1]^255;for(var l=0;l<s;++l)n[a+l+4]=i[l];return(a+4+s)*8},Vr=function(n,e,i,s,a,l,u,d,f,p,_){ke(e,_++,i),++a[256];for(var y=Wn(a,15),x=y.t,M=y.l,v=Wn(l,15),w=v.t,E=v.l,T=Xr(x),P=T.c,F=T.n,L=Xr(w),N=L.c,I=L.n,G=new Pe(19),z=0;z<P.length;++z)++G[P[z]&31];for(var z=0;z<N.length;++z)++G[N[z]&31];for(var k=Wn(G,7),W=k.t,Z=k.l,Q=19;Q>4&&!W[zr[Q-1]];--Q);var ne=p+5<<3,oe=Ot(a,nt)+Ot(l,cn)+u,D=Ot(a,x)+Ot(l,w)+u+14+3*Q+Ot(G,W)+2*G[16]+3*G[17]+7*G[18];if(f>=0&&ne<=oe&&ne<=D)return Kr(e,_,n.subarray(f,f+p));var B,V,ee,re;if(ke(e,_,1+(D<oe)),_+=2,D<oe){B=Bt(x,M,0),V=x,ee=Bt(w,E,0),re=w;var le=Bt(W,Z,0);ke(e,_,F-257),ke(e,_+5,I-1),ke(e,_+10,Q-4),_+=14;for(var z=0;z<Q;++z)ke(e,_+3*z,W[zr[z]]);_+=3*Q;for(var ce=[P,N],me=0;me<2;++me)for(var ue=ce[me],z=0;z<ue.length;++z){var de=ue[z]&31;ke(e,_,le[de]),_+=W[de],de>15&&(ke(e,_,ue[z]>>5&127),_+=ue[z]>>12)}}else B=ql,V=nt,ee=Jl,re=cn;for(var z=0;z<d;++z){var xe=s[z];if(xe>255){var de=xe>>18&31;Gt(e,_,B[de+257]),_+=V[de+257],de>7&&(ke(e,_,xe>>23&31),_+=jn[de]);var We=xe&31;Gt(e,_,ee[We]),_+=re[We],We>3&&(Gt(e,_,xe>>5&8191),_+=Kn[We])}else Gt(e,_,B[xe]),_+=V[xe]}return Gt(e,_,B[256]),_+V[256]},Kl=new Jn([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),$r=new ge(0),$l=function(n,e,i,s,a,l){var u=l.z||n.length,d=new ge(s+u+5*(1+Math.ceil(u/7e3))+a),f=d.subarray(s,d.length-a),p=l.l,_=(l.r||0)&7;if(e){_&&(f[0]=l.r>>3);for(var y=Kl[e-1],x=y>>13,M=y&8191,v=(1<<i)-1,w=l.p||new Pe(32768),E=l.h||new Pe(v+1),T=Math.ceil(i/3),P=2*T,F=function(Nt){return(n[Nt]^n[Nt+1]<<T^n[Nt+2]<<P)&v},L=new Jn(25e3),N=new Pe(288),I=new Pe(32),G=0,z=0,k=l.i||0,W=0,Z=l.w||0,Q=0;k+2<u;++k){var ne=F(k),oe=k&32767,D=E[ne];if(w[oe]=D,E[ne]=oe,Z<=k){var B=u-k;if((G>7e3||W>24576)&&(B>423||!p)){_=Vr(n,f,0,L,N,I,z,W,Q,k-Q,_),W=G=z=0,Q=k;for(var V=0;V<286;++V)N[V]=0;for(var V=0;V<30;++V)I[V]=0}var ee=2,re=0,le=M,ce=oe-D&32767;if(B>2&&ne==F(k-ce))for(var me=Math.min(x,B)-1,ue=Math.min(32767,k),de=Math.min(258,B);ce<=ue&&--le&&oe!=D;){if(n[k+ee]==n[k+ee-ce]){for(var xe=0;xe<de&&n[k+xe]==n[k+xe-ce];++xe);if(xe>ee){if(ee=xe,re=ce,xe>me)break;for(var We=Math.min(ce,xe-2),sn=0,V=0;V<We;++V){var Rt=k-ce+V&32767,Xn=w[Rt],on=Rt-Xn&32767;on>sn&&(sn=on,D=Rt)}}}oe=D,D=w[oe],ce+=oe-D&32767}if(re){L[W++]=268435456|Yn[ee]<<18|kr[re];var Be=Yn[ee]&31,an=kr[re]&31;z+=jn[Be]+Kn[an],++N[257+Be],++I[an],Z=k+ee,++G}else L[W++]=n[k],++N[n[k]]}}for(k=Math.max(k,Z);k<u;++k)L[W++]=n[k],++N[n[k]];_=Vr(n,f,p,L,N,I,z,W,Q,k-Q,_),p||(l.r=_&7|f[_/8|0]<<3,_-=7,l.h=E,l.p=w,l.i=k,l.w=Z)}else{for(var k=l.w||0;k<u+p;k+=65535){var Lt=k+65535;Lt>=u&&(f[_/8|0]=p,Lt=u),_=Kr(f,_+1,n.subarray(k,Lt))}l.i=u}return jr(d,0,s+Jr(_)+a)},Ql=(function(){for(var n=new Int32Array(256),e=0;e<256;++e){for(var i=e,s=9;--s;)i=(i&1&&-306674912)^i>>>1;n[e]=i}return n})(),ec=function(){var n=-1;return{p:function(e){for(var i=n,s=0;s<e.length;++s)i=Ql[i&255^e[s]]^i>>>8;n=i},d:function(){return~n}}};var tc=function(n,e,i,s,a){if(!a&&(a={l:1},e.dictionary)){var l=e.dictionary.subarray(-32768),u=new ge(l.length+n.length);u.set(l),u.set(n,l.length),n=u,a.w=l.length}return $l(n,e.level==null?6:e.level,e.mem==null?a.l?Math.ceil(Math.max(8,Math.min(13,Math.log(n.length)))*1.5):20:12+e.mem,i,s,a)},nc=function(n,e){var i={};for(var s in n)i[s]=n[s];for(var s in e)i[s]=e[s];return i};var pe=function(n,e,i){for(;i;++e)n[e]=i,i>>>=8};var ic=(function(){function n(e,i){if(typeof e=="function"&&(i=e,e={}),this.ondata=i,this.o=e||{},this.s={l:0,i:32768,w:32768,z:32768},this.b=new ge(98304),this.o.dictionary){var s=this.o.dictionary.subarray(-32768);this.b.set(s,32768-s.length),this.s.i=32768-s.length}}return n.prototype.p=function(e,i){this.ondata(tc(e,this.o,0,0,this.s),i)},n.prototype.push=function(e,i){this.ondata||Fe(5),this.s.l&&Fe(4);var s=e.length+this.s.z;if(s>this.b.length){if(s>2*this.b.length-32768){var a=new ge(s&-32768);a.set(this.b.subarray(0,this.s.z)),this.b=a}var l=this.b.length-this.s.z;this.b.set(e.subarray(0,l),this.s.z),this.s.z=this.b.length,this.p(this.b,!1),this.b.set(this.b.subarray(-32768)),this.b.set(e.subarray(l),32768),this.s.z=e.length-l+32768,this.s.i=32766,this.s.w=32768}else this.b.set(e,this.s.z),this.s.z+=e.length;this.s.l=i&1,(this.s.z>this.s.w+8191||i)&&(this.p(this.b,i||!1),this.s.w=this.s.i,this.s.i-=2)},n.prototype.flush=function(){this.ondata||Fe(5),this.s.l&&Fe(4),this.p(this.b,!1),this.s.w=this.s.i,this.s.i-=2},n})();var Hr=typeof TextEncoder<"u"&&new TextEncoder,rc=typeof TextDecoder<"u"&&new TextDecoder,sc=0;try{rc.decode($r,{stream:!0}),sc=1}catch{}function un(n,e){if(e){for(var i=new ge(n.length),s=0;s<n.length;++s)i[s]=n.charCodeAt(s);return i}if(Hr)return Hr.encode(n);for(var a=n.length,l=new ge(n.length+(n.length>>1)),u=0,d=function(_){l[u++]=_},s=0;s<a;++s){if(u+5>l.length){var f=new ge(u+8+(a-s<<1));f.set(l),l=f}var p=n.charCodeAt(s);p<128||e?d(p):p<2048?(d(192|p>>6),d(128|p&63)):p>55295&&p<57344?(p=65536+(p&1047552)|n.charCodeAt(++s)&1023,d(240|p>>18),d(128|p>>12&63),d(128|p>>6&63),d(128|p&63)):(d(224|p>>12),d(128|p>>6&63),d(128|p&63))}return jr(l,0,u)}var oc=function(n){return n==1?3:n<6?2:n==9?1:0};var ln=function(n){var e=0;if(n)for(var i in n){var s=n[i].length;s>65535&&Fe(9),e+=s+4}return e},Wr=function(n,e,i,s,a,l,u,d){var f=s.length,p=i.extra,_=d&&d.length,y=ln(p);pe(n,e,u!=null?33639248:67324752),e+=4,u!=null&&(n[e++]=20,n[e++]=i.os),n[e]=20,e+=2,n[e++]=i.flag<<1|(l<0&&8),n[e++]=a&&8,n[e++]=i.compression&255,n[e++]=i.compression>>8;var x=new Date(i.mtime==null?Date.now():i.mtime),M=x.getFullYear()-1980;if((M<0||M>119)&&Fe(10),pe(n,e,M<<25|x.getMonth()+1<<21|x.getDate()<<16|x.getHours()<<11|x.getMinutes()<<5|x.getSeconds()>>1),e+=4,l!=-1&&(pe(n,e,i.crc),pe(n,e+4,l<0?-l-2:l),pe(n,e+8,i.size)),pe(n,e+12,f),pe(n,e+14,y),e+=16,u!=null&&(pe(n,e,_),pe(n,e+6,i.attrs),pe(n,e+10,u),e+=14),n.set(s,e),e+=f,y)for(var v in p){var w=p[v],E=w.length;pe(n,e,+v),pe(n,e+2,E),n.set(w,e+4),e+=4+E}return _&&(n.set(d,e),e+=_),e},ac=function(n,e,i,s,a){pe(n,e,101010256),pe(n,e+8,i),pe(n,e+10,i),pe(n,e+12,s),pe(n,e+16,a)},pt=(function(){function n(e){this.filename=e,this.c=ec(),this.size=0,this.compression=0}return n.prototype.process=function(e,i){this.ondata(null,e,i)},n.prototype.push=function(e,i){this.ondata||Fe(5),this.c.p(e),this.size+=e.length,i&&(this.crc=this.c.d()),this.process(e,i||!1)},n})();var $n=(function(){function n(e,i){var s=this;i||(i={}),pt.call(this,e),this.d=new ic(i,function(a,l){s.ondata(null,a,l)}),this.compression=8,this.flag=oc(i.level)}return n.prototype.process=function(e,i){try{this.d.push(e,i)}catch(s){this.ondata(s,null,i)}},n.prototype.push=function(e,i){pt.prototype.push.call(this,e,i)},n})();var hn=(function(){function n(e){this.ondata=e,this.u=[],this.d=1}return n.prototype.add=function(e){var i=this;if(this.ondata||Fe(5),this.d&2)this.ondata(Fe(4+(this.d&1)*8,0,1),null,!1);else{var s=un(e.filename),a=s.length,l=e.comment,u=l&&un(l),d=a!=e.filename.length||u&&l.length!=u.length,f=a+ln(e.extra)+30;a>65535&&this.ondata(Fe(11,0,1),null,!1);var p=new ge(f);Wr(p,0,e,s,d,-1);var _=[p],y=function(){for(var E=0,T=_;E<T.length;E++){var P=T[E];i.ondata(null,P,!1)}_=[]},x=this.d;this.d=0;var M=this.u.length,v=nc(e,{f:s,u:d,o:u,t:function(){e.terminate&&e.terminate()},r:function(){if(y(),x){var E=i.u[M+1];E?E.r():i.d=1}x=1}}),w=0;e.ondata=function(E,T,P){if(E)i.ondata(E,T,P),i.terminate();else if(w+=T.length,_.push(T),P){var F=new ge(16);pe(F,0,134695760),pe(F,4,e.crc),pe(F,8,w),pe(F,12,e.size),_.push(F),v.c=w,v.b=f+w+16,v.crc=e.crc,v.size=e.size,x&&v.r(),x=1}else x&&y()},this.u.push(v)}},n.prototype.end=function(){var e=this;if(this.d&2){this.ondata(Fe(4+(this.d&1)*8,0,1),null,!0);return}this.d?this.e():this.u.push({r:function(){e.d&1&&(e.u.splice(-1,1),e.e())},t:function(){}}),this.d=3},n.prototype.e=function(){for(var e=0,i=0,s=0,a=0,l=this.u;a<l.length;a++){var u=l[a];s+=46+u.f.length+ln(u.extra)+(u.o?u.o.length:0)}for(var d=new ge(s+22),f=0,p=this.u;f<p.length;f++){var u=p[f];Wr(d,e,u,u.f,u.u,-u.c-2,i,u.o),e+=46+u.f.length+ln(u.extra)+(u.o?u.o.length:0),i+=u.b}ac(d,e,this.u.length,s,i),this.ondata(null,d,!0),this.d=2},n.prototype.terminate=function(){for(var e=0,i=this.u;e<i.length;e++){var s=i[e];s.t()}this.d=2},n})();function Qr(n=globalThis.performance?.memory){let e=n?.usedJSHeapSize,i=n?.jsHeapSizeLimit;return e>0&&i>0?e>=i*.82?2:e>=i*.68?1:0:0}function lc({now:n=()=>performance.now(),later:e=setTimeout,cancel:i=clearTimeout}={}){let s=new Set,a=0,l=0,u,d=0,f=0,p=()=>!globalThis.document?.hidden&&n()<a;function _(w){let E=n();if(w.type==="pointercancel"||w.type==="blur"){a=0;return}let T=w.type==="wheel"||w.buttons||w.type==="pointerdown";a=Math.max(a,E+(T?115:45));let P=E-w.timeStamp;P>48&&P<3e3&&(l=E+450)}function y(){return{busy:n()<l||s.size>=6?2:p()||s.size>=2?1:0,memory:Qr()}}function x(){if(u!==void 0||!s.size)return;let w=n(),E=p()?Math.min(a-w,Math.max(0,d+180-w)):12;u=e(M,Math.max(0,E))}function M(){u=void 0;let w=n(),E=p();if(!E||w-d>=180){let T=E?1:globalThis.document?.hidden?s.size:3;for(let P of s)if(P(),!--T)break;d=w}x()}function v(w,E=!1){if(!(E||w.aborted||!p()&&!s.size))return s.size||(d=n()),f++,new Promise(T=>{function P(){s.delete(P),w.removeEventListener("abort",P),!s.size&&u!==void 0&&(i(u),u=void 0),T()}s.add(P),w.addEventListener("abort",P,{once:!0}),x()})}return{input:_,pressure:y,wait:v,get delayed(){return f},get pending(){return s.size}}}var _0=lc();function cc(n=import.meta.url,e=globalThis.document){let i=new URL(n);if(i.search)return i.search;let s=e?.querySelector?.('script[src^="app.js?"],script[src*="/app.js?"]');return s?.src?new URL(s.src,n).search:""}function es(n,e=import.meta.url){let i=new URL(n,e);return i.search=cc(e),i}function ts(n,{timeout:e=6e4,idle:i=3e4}={}){let s,a,l,u,d=0,f=[];function p(){clearTimeout(l),a?.terminate(),a=null}function _(v,w,E){s===v&&(clearTimeout(u),s=null,v.signal?.removeEventListener("abort",v.abort),w?v.reject(w):v.resolve(E),x())}function y(v,w){s===v&&(p(),_(v,w))}function x(){if(s)return;if(clearTimeout(l),!f.length){a&&(l=setTimeout(p,i));return}let v=s=f.shift();try{if(!a){let E=a=n();E.onmessage=({data:T})=>{E!==a||!s||T.id!==s.id||(T.error?_(s,Object.assign(Error(T.error),{code:T.code,workerResponse:!0})):_(s,null,T.result))},E.onerror=T=>{E===a&&s&&(T.preventDefault?.(),y(s,Error(T.message||"\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u51E6\u7406\u3092\u958B\u59CB\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F")))},E.onmessageerror=()=>{E===a&&s&&y(s,Error("\u51E6\u7406\u7D50\u679C\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F"))}}u=setTimeout(()=>y(v,Error("\u51E6\u7406\u6642\u9593\u306E\u4E0A\u9650\u3092\u8D85\u3048\u307E\u3057\u305F")),e);let w=v.prepare();a.postMessage({id:v.id,payload:w.payload},w.transfer||[])}catch(w){y(v,w)}}function M(v,{signal:w,priority:E=!1}={}){return new Promise((T,P)=>{let F={id:++d,prepare:v,signal:w,resolve:T,reject:P};if(F.abort=()=>{let L=w.reason||new DOMException("\u30AD\u30E3\u30F3\u30BB\u30EB","AbortError");if(s===F)y(F,L);else{let N=f.indexOf(F);N>=0&&f.splice(N,1),P(L)}},w?.aborted){F.abort();return}w?.addEventListener("abort",F.abort,{once:!0}),E?f.unshift(F):f.push(F),x()})}return{run:M}}function ns(n,e=import.meta.url){let i=es(n,e);return new Worker(i,{type:"module"})}var uc=()=>globalThis.performance?.now()??Date.now();function hc({now:n=uc,limit:e=120,threshold:i=200}={}){let s=!0,a=0,l=0,u=[],d=new Set,f=()=>{for(let x of d)x()};function p(){a++,u.length=0,f()}function _(x,M,v="done"){!s||!Number.isFinite(M)||M<0||M<8&&v==="done"||(u.push({id:++l,label:x,ms:M,slow:M>=i,state:v}),u.length>e&&u.shift(),f())}function y(x){if(!s)return()=>{};let M=n(),v=a,w=!1;return(E="done",T=x)=>{w||!s||a!==v||(w=!0,_(T,Math.max(0,n()-M),E))}}return{begin:y,record:_,clear:p,threshold:i,get enabled(){return s},setEnabled(x){s=!!x,a++,f()},list:()=>u.map(x=>({...x})).reverse(),subscribe(x){return d.add(x),()=>d.delete(x)}}}var v0=hc();var R0=Lr(),L0=ts(()=>ns("export-io-worker.js"),{timeout:24e4,idle:9e4});async function ss(n,e=()=>!0){let i=[],s=!1,a=new hn((u,d,f)=>{if(u)throw u;i.push(d),s=f}),l=()=>{if(!e())throw Error("\u30E2\u30C7\u30EB\u304C\u5909\u66F4\u3055\u308C\u305F\u305F\u3081\u4E00\u62EC\u51FA\u529B\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002")};l();try{for(let{name:u,data:d}of n){l();let f=new pt(u);a.add(f);for(let p=0;p<d.size;p+=512*1024){let _=await d.slice(p,p+524288).arrayBuffer();l(),f.push(new Uint8Array(_),!1)}f.push(new Uint8Array(0),!0)}if(a.end(),!s)throw Error("\u30D7\u30EC\u30FC\u30C8\u306EZIP\u3092\u4F5C\u6210\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002");return new Blob(i,{type:"application/zip"})}catch(u){throw a.terminate(),u}}async function De(n){let e=typeof n=="string"?new TextEncoder().encode(n):n,i=await globalThis.crypto.subtle.digest("SHA-256",e);return Array.from(new Uint8Array(i),s=>s.toString(16).padStart(2,"0")).join("")}var fn=n=>new Uint32Array(2**Math.ceil(Math.log2(Math.max(4,n*1.5))));function dn(n,e,i=0){let s=Math.imul(n,73856093)^Math.imul(e,19349663)^Math.imul(i,83492791);return s^s>>>16}function Ut(n,e=!1){let i=n.length/3,s=fn(i),a=new Uint32Array(i),l=e?new Float32Array(n.length):[],u=new Float64Array(3),d=new Uint32Array(u.buffer),f=0;for(let p=0;p<n.length;p+=3){let _=n[p],y=n[p+1],x=n[p+2];if(e&&(_=Math.fround(_),y=Math.fround(y),x=Math.fround(x)),!Number.isFinite(_)||!Number.isFinite(y)||!Number.isFinite(x)||!e&&(!Number.isFinite(Math.fround(_))||!Number.isFinite(Math.fround(y))||!Number.isFinite(Math.fround(x))))return null;u[0]=_||0,u[1]=y||0,u[2]=x||0;let M=dn(d[0]^d[1],d[2]^d[3],d[4]^d[5])&s.length-1;for(;s[M];){let v=(s[M]-1)*3;if(l[v]===_&&l[v+1]===y&&l[v+2]===x)break;M=M+1&s.length-1}if(!s[M]){let v=f*3;l[v]=_,l[v+1]=y,l[v+2]=x,s[M]=++f}a[p/3]=s[M]-1}return{points:l,map:a}}function Ye(n,e){return Number.isInteger(n)&&n>=0&&n<e}function zt(n,e,i,s){e*=3,i*=3,s*=3;let a=n[i]-n[e],l=n[i+1]-n[e+1],u=n[i+2]-n[e+2],d=n[s]-n[e],f=n[s+1]-n[e+1],p=n[s+2]-n[e+2];return l*p-u*f===0&&u*d-a*p===0&&a*f-l*d===0}var mt=n=>n%3===2?n-2:n+1;function os(n){let e=n.length/2;if(!Number.isInteger(e)||!e)return!1;let i=new Int32Array(fn(e).buffer),s=i.length-1,a=0;for(let l=0;l<n.length;l++){let u=n[l],d=n[mt(l)],f=dn(Math.min(u,d),Math.max(u,d))&s;for(;i[f];){let p=Math.abs(i[f])-1,_=n[p],y=n[mt(p)];if(u===_&&d===y)return!1;if(u===y&&d===_){if(i[f]<0||n[mt(mt(l))]===n[mt(mt(p))])return!1;i[f]=-i[f];break}f=f+1&s}if(!i[f]){if(++a>e)return!1;i[f]=l+1}}return a===e}var it=class{constructor(e,i=!1){this.size=0,this.slots=fn(e),this.a=new Uint32Array(e),this.b=new Uint32Array(e),this.count=new Uint32Array(e),this.sign=new Int32Array(e),i&&(this.first=new Uint32Array(e),this.second=new Uint32Array(e))}reset(){return this.slots.fill(0),this.count.fill(0,0,this.size),this.sign.fill(0,0,this.size),this.size=0,this}add(e,i,s){let a=Math.min(e,i),l=Math.max(e,i),u=this.slots,d=dn(a,l)&u.length-1;for(;u[d];){let p=u[d]-1;if(this.a[p]===a&&this.b[p]===l)break;d=d+1&u.length-1}u[d]||(this.a[this.size]=a,this.b[this.size]=l,u[d]=++this.size);let f=u[d]-1;this.first&&(this.count[f]===0?this.first[f]=s:this.count[f]===1&&(this.second[f]=s)),this.count[f]++,this.sign[f]+=e<i?1:-1}};function as(n,e){let i=fn(n.length/3);return(s,a,l,u)=>{let d=Math.min(a,l,u),f=Math.max(a,l,u),p=a+l+u-d-f,_=dn(d,p,f)&i.length-1;for(;i[_];){let y=i[_]-1,x=e[n[y]],M=e[n[y+1]],v=e[n[y+2]];if(Math.min(x,M,v)===d&&Math.max(x,M,v)===f&&x+M+v===a+l+u)return!0;_=_+1&i.length-1}return i[_]=s+1,!1}}function rt(n,e){let i=3*e;return[n[i],n[i+1],n[i+2]]}function ls(n,e,i,s){e*=3,i*=3,s*=3;let a=n[e]-n[0],l=n[e+1]-n[1],u=n[e+2]-n[2],d=n[i]-n[0],f=n[i+1]-n[1],p=n[i+2]-n[2],_=n[s]-n[0],y=n[s+1]-n[1],x=n[s+2]-n[2];return(a*(f*x-p*y)+l*(p*_-d*x)+u*(d*y-f*_))/6}function cs(n,e,i,s){let a=Ut(n,!0);if(!a||a.map.some((u,d)=>u!==d))return!1;if(i>0)return s?.(i,!0),!0;if(!os(e))return!1;let l=0;for(let u=0;u<e.length;u+=3){let d=e[u],f=e[u+1],p=e[u+2];if(zt(a.points,d,f,p))return!1;l+=ls(a.points,d,f,p)}return l>0&&s?.(l,!1),l>0}function fc(n,e,i,s,a){function l(d){for(;a[d]!==d;)a[d]=a[a[d]],d=a[d];return d}for(let d=0;d<s.size;d++){if(s.count[d]!==2)continue;let f=l(s.first[d]),p=l(s.second[d]);f!==p&&(a[p]=f)}let u=new Map;for(let d=0;d<i.length;d+=3){let f=l(d/3),p=rt(n,e[i[d]]),_=rt(n,e[i[d+1]]),y=rt(n,e[i[d+2]]),x=u.get(f);x||(x={origin:p,bounds:[p.slice(),p.slice()],volume:0,triangles:0},u.set(f,x));let{origin:M,bounds:v}=x,w=p.map((P,F)=>P-M[F]),E=_.map((P,F)=>P-M[F]),T=y.map((P,F)=>P-M[F]);x.volume+=(w[0]*(E[1]*T[2]-E[2]*T[1])+w[1]*(E[2]*T[0]-E[0]*T[2])+w[2]*(E[0]*T[1]-E[1]*T[0]))/6;for(let P=0;P<3;P++)v[0][P]=Math.min(v[0][P],p[P],_[P],y[P]),v[1][P]=Math.max(v[1][P],p[P],_[P],y[P]);x.triangles++}return[...u.values()].filter(d=>d.volume>0).sort((d,f)=>f.volume-d.volume).map(({origin:d,...f})=>f)}var pn=4e5;function kt(n,{maxTriangles:e=pn,maxSegments:i=300,includeComponents:s=!1,includeIssueSegments:a=!1,edgeBuffer:l=null}={}){let u=n.vertices,d=n.triangles,f=[],p=[],_={boundary:0,nonmanifold:0,orientation:0,duplicate:0},y=I=>({ok:!1,complete:!0,triangles:0,removedDegenerate:0,counts:_,issues:[{code:I}],segments:p,volume:0});if(!Array.isArray(u)||!Array.isArray(d)||!u.length||u.length%3||!d.length||d.length%3)return y("invalid-mesh");if(d.length/3>e)return{...y("inspection-limit"),complete:!1,triangles:d.length/3};let x=Ut(u,!0);if(!x)return y("invalid-coordinate");let{points:M,map:v}=x,w=as(d,v),E=!s&&l instanceof it&&l.a.length>=d.length?l.reset():new it(d.length,s),T=s?new Int32Array(d.length/3):null,P=null,F=0,L=0;for(let I=0;I<d.length;I+=3){let G=d[I],z=d[I+1],k=d[I+2];if(!Ye(G,v.length)||!Ye(z,v.length)||!Ye(k,v.length))return y("invalid-index");let W=v[G],Z=v[z],Q=v[k];if(zt(M,W,Z,Q)){P??=d.slice(0,I),F++;continue}let ne=I/3-F;T&&(T[ne]=ne),P?.push(G,z,k),w(I,W,Z,Q)&&_.duplicate++,L+=ls(M,W,Z,Q),E.add(W,Z,ne),E.add(Z,Q,ne),E.add(Q,W,ne)}P??=d;let N=a?{boundary:[],nonmanifold:[],orientation:[]}:null;for(let I=0;I<E.size;I++){let G=E.count[I]===1?"boundary":E.count[I]>2?"nonmanifold":E.sign[I]!==0?"orientation":null;G&&(_[G]++,p.length<i*6&&p.push(...rt(M,E.a[I]),...rt(M,E.b[I])),N&&N[G].length<i*6&&N[G].push(...rt(M,E.a[I]),...rt(M,E.b[I])))}for(let I of Object.keys(_))_[I]&&f.push({code:I,count:_[I]});return P.length?!f.length&&!(L>0)&&f.push({code:L<0?"inverted":"zero-volume"}):f.push({code:"empty-mesh"}),{ok:!f.length,complete:!0,triangles:P.length/3,removedDegenerate:F,counts:_,issues:f,segments:p,segmentsTruncated:Object.values(_).reduce((I,G)=>I+G,0)>i,volume:L,...N?{issueSegments:N}:{},...F?{cleanTriangles:P}:{},...T&&!f.length?{components:fc(M,v,P,E,T)}:{}}}async function mn({vertices:n,triangles:e}){if(!globalThis.crypto?.subtle||!n?.length||!e?.length||n.length%3||e.length%3||e.length>pn*3||n.length>48e5||!(Array.isArray(n)||n instanceof Float32Array||n instanceof Float64Array)||!(Array.isArray(e)||e instanceof Uint32Array||e instanceof Uint16Array||e instanceof Uint8Array))return;for(let a=0;a<n.length;a++)if(!Number.isFinite(n[a]))return;for(let a=0;a<e.length;a++)if(!Number.isInteger(e[a])||e[a]<0||e[a]>=n.length/3)return;let[i,s]=await Promise.all([De(n instanceof Float64Array?n:new Float64Array(n)),De(e instanceof Uint32Array?e:new Uint32Array(e))]);return i+"."+s}var Cs=1;var Fs=3;var li=0,ci=1,ui=2,hi=3,fi=4,di=5,pi=6,mi=7,Is=0,Rs=1,Ls=2;var Gi=1,Oi=2,Bi=3,Ui=4,zi=5,ki=6,Xi=7;var Ns=300,Ds=301,Vi=302;var Gs=306,_i=1e3,Vt=1001,gi=1002;var Os=1006;var Bs=1008;var Us=1009;var zs=1023;var Mn=2300,yi=2301,Qn=2302,us=2303,hs=2400,fs=2401,ds=2402;var Hi="",Re="srgb",xi="srgb-linear",Mi="linear",xn="srgb";var Ht=2e3,ps=2001;function dc(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function vi(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}var ms={},vn=null;function ks(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let i=n[1];i&&i.isStackTrace?n[0]+=" "+i.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function we(...n){n=ks(n);let e="THREE."+n.shift();if(vn)vn("warn",e,...n);else{let i=n[0];i&&i.isStackTrace?console.warn(i.getError(e)):console.warn(e,...n)}}function Me(...n){n=ks(n);let e="THREE."+n.shift();if(vn)vn("error",e,...n);else{let i=n[0];i&&i.isStackTrace?console.error(i.getError(e)):console.error(e,...n)}}function vt(...n){let e=n.join(" ");e in ms||(ms[e]=!0,we(...n))}var pc={[li]:ci,[ui]:pi,[fi]:mi,[hi]:di,[ci]:li,[pi]:ui,[mi]:fi,[di]:hi},Wt=class{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});let s=this._listeners;s[e]===void 0&&(s[e]=[]),s[e].indexOf(i)===-1&&s[e].push(i)}hasEventListener(e,i){let s=this._listeners;return s===void 0?!1:s[e]!==void 0&&s[e].indexOf(i)!==-1}removeEventListener(e,i){let s=this._listeners;if(s===void 0)return;let a=s[e];if(a!==void 0){let l=a.indexOf(i);l!==-1&&a.splice(l,1)}}dispatchEvent(e){let i=this._listeners;if(i===void 0)return;let s=i[e.type];if(s!==void 0){e.target=this;let a=s.slice(0);for(let l=0,u=a.length;l<u;l++)a[l].call(this,e);e.target=null}}},Se=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Y0=Math.PI/180,mc=180/Math.PI;function Wi(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,s=Math.random()*4294967295|0;return(Se[n&255]+Se[n>>8&255]+Se[n>>16&255]+Se[n>>24&255]+"-"+Se[e&255]+Se[e>>8&255]+"-"+Se[e>>16&15|64]+Se[e>>24&255]+"-"+Se[i&63|128]+Se[i>>8&255]+"-"+Se[i>>16&255]+Se[i>>24&255]+Se[s&255]+Se[s>>8&255]+Se[s>>16&255]+Se[s>>24&255]).toLowerCase()}function $(n,e,i){return Math.max(e,Math.min(i,n))}function _c(n,e){return(n%e+e)%e}function ei(n,e,i){return(1-i)*n+i*e}var Oe=class n{static{n.prototype.isVector2=!0}constructor(e=0,i=0){this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let i=this.x,s=this.y,a=e.elements;return this.x=a[0]*i+a[3]*s+a[6],this.y=a[1]*i+a[4]*s+a[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=$(this.x,e.x,i.x),this.y=$(this.y,e.y,i.y),this}clampScalar(e,i){return this.x=$(this.x,e,i),this.y=$(this.y,e,i),this}clampLength(e,i){let s=this.length();return this.divideScalar(s||1).multiplyScalar($(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;let s=this.dot(e)/i;return Math.acos($(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let i=this.x-e.x,s=this.y-e.y;return i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){let s=Math.cos(i),a=Math.sin(i),l=this.x-e.x,u=this.y-e.y;return this.x=l*s-u*a+e.x,this.y=l*a+u*s+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Je=class{constructor(e=0,i=0,s=0,a=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=s,this._w=a}static slerpFlat(e,i,s,a,l,u,d){let f=s[a+0],p=s[a+1],_=s[a+2],y=s[a+3],x=l[u+0],M=l[u+1],v=l[u+2],w=l[u+3];if(y!==w||f!==x||p!==M||_!==v){let E=f*x+p*M+_*v+y*w;E<0&&(x=-x,M=-M,v=-v,w=-w,E=-E);let T=1-d;if(E<.9995){let P=Math.acos(E),F=Math.sin(P);T=Math.sin(T*P)/F,d=Math.sin(d*P)/F,f=f*T+x*d,p=p*T+M*d,_=_*T+v*d,y=y*T+w*d}else{f=f*T+x*d,p=p*T+M*d,_=_*T+v*d,y=y*T+w*d;let P=1/Math.sqrt(f*f+p*p+_*_+y*y);f*=P,p*=P,_*=P,y*=P}}e[i]=f,e[i+1]=p,e[i+2]=_,e[i+3]=y}static multiplyQuaternionsFlat(e,i,s,a,l,u){let d=s[a],f=s[a+1],p=s[a+2],_=s[a+3],y=l[u],x=l[u+1],M=l[u+2],v=l[u+3];return e[i]=d*v+_*y+f*M-p*x,e[i+1]=f*v+_*x+p*y-d*M,e[i+2]=p*v+_*M+d*x-f*y,e[i+3]=_*v-d*y-f*x-p*M,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,s,a){return this._x=e,this._y=i,this._z=s,this._w=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i=!0){let s=e._x,a=e._y,l=e._z,u=e._order,d=Math.cos,f=Math.sin,p=d(s/2),_=d(a/2),y=d(l/2),x=f(s/2),M=f(a/2),v=f(l/2);switch(u){case"XYZ":this._x=x*_*y+p*M*v,this._y=p*M*y-x*_*v,this._z=p*_*v+x*M*y,this._w=p*_*y-x*M*v;break;case"YXZ":this._x=x*_*y+p*M*v,this._y=p*M*y-x*_*v,this._z=p*_*v-x*M*y,this._w=p*_*y+x*M*v;break;case"ZXY":this._x=x*_*y-p*M*v,this._y=p*M*y+x*_*v,this._z=p*_*v+x*M*y,this._w=p*_*y-x*M*v;break;case"ZYX":this._x=x*_*y-p*M*v,this._y=p*M*y+x*_*v,this._z=p*_*v-x*M*y,this._w=p*_*y+x*M*v;break;case"YZX":this._x=x*_*y+p*M*v,this._y=p*M*y+x*_*v,this._z=p*_*v-x*M*y,this._w=p*_*y-x*M*v;break;case"XZY":this._x=x*_*y-p*M*v,this._y=p*M*y-x*_*v,this._z=p*_*v+x*M*y,this._w=p*_*y+x*M*v;break;default:we("Quaternion: .setFromEuler() encountered an unknown order: "+u)}return i===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,i){let s=i/2,a=Math.sin(s);return this._x=e.x*a,this._y=e.y*a,this._z=e.z*a,this._w=Math.cos(s),this._onChangeCallback(),this}setFromRotationMatrix(e){let i=e.elements,s=i[0],a=i[4],l=i[8],u=i[1],d=i[5],f=i[9],p=i[2],_=i[6],y=i[10],x=s+d+y;if(x>0){let M=.5/Math.sqrt(x+1);this._w=.25/M,this._x=(_-f)*M,this._y=(l-p)*M,this._z=(u-a)*M}else if(s>d&&s>y){let M=2*Math.sqrt(1+s-d-y);this._w=(_-f)/M,this._x=.25*M,this._y=(a+u)/M,this._z=(l+p)/M}else if(d>y){let M=2*Math.sqrt(1+d-s-y);this._w=(l-p)/M,this._x=(a+u)/M,this._y=.25*M,this._z=(f+_)/M}else{let M=2*Math.sqrt(1+y-s-d);this._w=(u-a)/M,this._x=(l+p)/M,this._y=(f+_)/M,this._z=.25*M}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let s=e.dot(i)+1;return s<1e-8?(s=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=s):(this._x=0,this._y=-e.z,this._z=e.y,this._w=s)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=s),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($(this.dot(e),-1,1)))}rotateTowards(e,i){let s=this.angleTo(e);if(s===0)return this;let a=Math.min(1,i/s);return this.slerp(e,a),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){let s=e._x,a=e._y,l=e._z,u=e._w,d=i._x,f=i._y,p=i._z,_=i._w;return this._x=s*_+u*d+a*p-l*f,this._y=a*_+u*f+l*d-s*p,this._z=l*_+u*p+s*f-a*d,this._w=u*_-s*d-a*f-l*p,this._onChangeCallback(),this}slerp(e,i){let s=e._x,a=e._y,l=e._z,u=e._w,d=this.dot(e);d<0&&(s=-s,a=-a,l=-l,u=-u,d=-d);let f=1-i;if(d<.9995){let p=Math.acos(d),_=Math.sin(p);f=Math.sin(f*p)/_,i=Math.sin(i*p)/_,this._x=this._x*f+s*i,this._y=this._y*f+a*i,this._z=this._z*f+l*i,this._w=this._w*f+u*i,this._onChangeCallback()}else this._x=this._x*f+s*i,this._y=this._y*f+a*i,this._z=this._z*f+l*i,this._w=this._w*f+u*i,this.normalize();return this}slerpQuaternions(e,i,s){return this.copy(e).slerp(i,s)}random(){let e=2*Math.PI*Math.random(),i=2*Math.PI*Math.random(),s=Math.random(),a=Math.sqrt(1-s),l=Math.sqrt(s);return this.set(a*Math.sin(e),a*Math.cos(e),l*Math.sin(i),l*Math.cos(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class n{static{n.prototype.isVector3=!0}constructor(e=0,i=0,s=0){this.x=e,this.y=i,this.z=s}set(e,i,s){return s===void 0&&(s=this.z),this.x=e,this.y=i,this.z=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(_s.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(_s.setFromAxisAngle(e,i))}applyMatrix3(e){let i=this.x,s=this.y,a=this.z,l=e.elements;return this.x=l[0]*i+l[3]*s+l[6]*a,this.y=l[1]*i+l[4]*s+l[7]*a,this.z=l[2]*i+l[5]*s+l[8]*a,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let i=this.x,s=this.y,a=this.z,l=e.elements,u=1/(l[3]*i+l[7]*s+l[11]*a+l[15]);return this.x=(l[0]*i+l[4]*s+l[8]*a+l[12])*u,this.y=(l[1]*i+l[5]*s+l[9]*a+l[13])*u,this.z=(l[2]*i+l[6]*s+l[10]*a+l[14])*u,this}applyQuaternion(e){let i=this.x,s=this.y,a=this.z,l=e.x,u=e.y,d=e.z,f=e.w,p=2*(u*a-d*s),_=2*(d*i-l*a),y=2*(l*s-u*i);return this.x=i+f*p+u*y-d*_,this.y=s+f*_+d*p-l*y,this.z=a+f*y+l*_-u*p,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let i=this.x,s=this.y,a=this.z,l=e.elements;return this.x=l[0]*i+l[4]*s+l[8]*a,this.y=l[1]*i+l[5]*s+l[9]*a,this.z=l[2]*i+l[6]*s+l[10]*a,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=$(this.x,e.x,i.x),this.y=$(this.y,e.y,i.y),this.z=$(this.z,e.z,i.z),this}clampScalar(e,i){return this.x=$(this.x,e,i),this.y=$(this.y,e,i),this.z=$(this.z,e,i),this}clampLength(e,i){let s=this.length();return this.divideScalar(s||1).multiplyScalar($(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){let s=e.x,a=e.y,l=e.z,u=i.x,d=i.y,f=i.z;return this.x=a*f-l*d,this.y=l*u-s*f,this.z=s*d-a*u,this}projectOnVector(e){let i=e.lengthSq();if(i===0)return this.set(0,0,0);let s=e.dot(this)/i;return this.copy(e).multiplyScalar(s)}projectOnPlane(e){return ti.copy(this).projectOnVector(e),this.sub(ti)}reflect(e){return this.sub(ti.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;let s=this.dot(e)/i;return Math.acos($(s,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let i=this.x-e.x,s=this.y-e.y,a=this.z-e.z;return i*i+s*s+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,s){let a=Math.sin(i)*e;return this.x=a*Math.sin(s),this.y=Math.cos(i)*e,this.z=a*Math.cos(s),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,s){return this.x=e*Math.sin(i),this.y=s,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){let i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){let i=this.setFromMatrixColumn(e,0).length(),s=this.setFromMatrixColumn(e,1).length(),a=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=s,this.z=a,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,i=Math.random()*2-1,s=Math.sqrt(1-i*i);return this.x=s*Math.cos(e),this.y=i,this.z=s*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ti=new H,_s=new Je,Y=class n{static{n.prototype.isMatrix3=!0}constructor(e,i,s,a,l,u,d,f,p){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,s,a,l,u,d,f,p)}set(e,i,s,a,l,u,d,f,p){let _=this.elements;return _[0]=e,_[1]=a,_[2]=d,_[3]=i,_[4]=l,_[5]=f,_[6]=s,_[7]=u,_[8]=p,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],this}extractBasis(e,i,s){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),s.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){let s=e.elements,a=i.elements,l=this.elements,u=s[0],d=s[3],f=s[6],p=s[1],_=s[4],y=s[7],x=s[2],M=s[5],v=s[8],w=a[0],E=a[3],T=a[6],P=a[1],F=a[4],L=a[7],N=a[2],I=a[5],G=a[8];return l[0]=u*w+d*P+f*N,l[3]=u*E+d*F+f*I,l[6]=u*T+d*L+f*G,l[1]=p*w+_*P+y*N,l[4]=p*E+_*F+y*I,l[7]=p*T+_*L+y*G,l[2]=x*w+M*P+v*N,l[5]=x*E+M*F+v*I,l[8]=x*T+M*L+v*G,this}multiplyScalar(e){let i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){let e=this.elements,i=e[0],s=e[1],a=e[2],l=e[3],u=e[4],d=e[5],f=e[6],p=e[7],_=e[8];return i*u*_-i*d*p-s*l*_+s*d*f+a*l*p-a*u*f}invert(){let e=this.elements,i=e[0],s=e[1],a=e[2],l=e[3],u=e[4],d=e[5],f=e[6],p=e[7],_=e[8],y=_*u-d*p,x=d*f-_*l,M=p*l-u*f,v=i*y+s*x+a*M;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let w=1/v;return e[0]=y*w,e[1]=(a*p-_*s)*w,e[2]=(d*s-a*u)*w,e[3]=x*w,e[4]=(_*i-a*f)*w,e[5]=(a*l-d*i)*w,e[6]=M*w,e[7]=(s*f-p*i)*w,e[8]=(u*i-s*l)*w,this}transpose(){let e,i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,s,a,l,u,d){let f=Math.cos(l),p=Math.sin(l);return this.set(s*f,s*p,-s*(f*u+p*d)+u+e,-a*p,a*f,-a*(-p*u+f*d)+d+i,0,0,1),this}scale(e,i){return vt("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(ni.makeScale(e,i)),this}rotate(e){return vt("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(ni.makeRotation(-e)),this}translate(e,i){return vt("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(ni.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){let i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,s,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){let i=this.elements,s=e.elements;for(let a=0;a<9;a++)if(i[a]!==s[a])return!1;return!0}fromArray(e,i=0){for(let s=0;s<9;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){let s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ni=new Y,gs=new Y().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ys=new Y().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function gc(){let n={enabled:!0,workingColorSpace:xi,spaces:{},convert:function(a,l,u){return this.enabled===!1||l===u||!l||!u||(this.spaces[l].transfer===xn&&(a.r=Ve(a.r),a.g=Ve(a.g),a.b=Ve(a.b)),this.spaces[l].primaries!==this.spaces[u].primaries&&(a.applyMatrix3(this.spaces[l].toXYZ),a.applyMatrix3(this.spaces[u].fromXYZ)),this.spaces[u].transfer===xn&&(a.r=St(a.r),a.g=St(a.g),a.b=St(a.b))),a},workingToColorSpace:function(a,l){return this.convert(a,this.workingColorSpace,l)},colorSpaceToWorking:function(a,l){return this.convert(a,l,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===Hi?Mi:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,l=this.workingColorSpace){return a.fromArray(this.spaces[l].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,l,u){return a.copy(this.spaces[l].toXYZ).multiply(this.spaces[u].fromXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(a,l){return vt("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(a,l)},toWorkingColorSpace:function(a,l){return vt("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(a,l)}},e=[.64,.33,.3,.6,.15,.06],i=[.2126,.7152,.0722],s=[.3127,.329];return n.define({[xi]:{primaries:e,whitePoint:s,transfer:Mi,toXYZ:gs,fromXYZ:ys,luminanceCoefficients:i,workingColorSpaceConfig:{unpackColorSpace:Re},outputColorSpaceConfig:{drawingBufferColorSpace:Re}},[Re]:{primaries:e,whitePoint:s,transfer:xn,toXYZ:gs,fromXYZ:ys,luminanceCoefficients:i,outputColorSpaceConfig:{drawingBufferColorSpace:Re}}}),n}var Ie=gc();function Ve(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function St(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var _t,Si=class{static getDataURL(e,i="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let s;if(e instanceof HTMLCanvasElement)s=e;else{_t===void 0&&(_t=vi("canvas")),_t.width=e.width,_t.height=e.height;let a=_t.getContext("2d");e instanceof ImageData?a.putImageData(e,0,0):a.drawImage(e,0,0,e.width,e.height),s=_t}return s.toDataURL(i)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let i=vi("canvas");i.width=e.width,i.height=e.height;let s=i.getContext("2d");s.drawImage(e,0,0,e.width,e.height);let a=s.getImageData(0,0,e.width,e.height),l=a.data;for(let u=0;u<l.length;u++)l[u]=Ve(l[u]/255)*255;return s.putImageData(a,0,0),i}else if(e.data){let i=e.data.slice(0);for(let s=0;s<i.length;s++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[s]=Math.floor(Ve(i[s]/255)*255):i[s]=Ve(i[s]);return{data:i,width:e.width,height:e.height}}else return we("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},yc=0,bi=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:yc++}),this.uuid=Wi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let i=this.data;return typeof HTMLVideoElement<"u"&&i instanceof HTMLVideoElement?e.set(i.videoWidth,i.videoHeight,0):typeof VideoFrame<"u"&&i instanceof VideoFrame?e.set(i.displayWidth,i.displayHeight,0):i!==null?e.set(i.width,i.height,i.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let s={uuid:this.uuid,url:""},a=this.data;if(a!==null){let l;if(Array.isArray(a)){l=[];for(let u=0,d=a.length;u<d;u++)a[u].isDataTexture?l.push(ii(a[u].image)):l.push(ii(a[u]))}else l=ii(a);s.url=l}return i||(e.images[this.uuid]=s),s}};function ii(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Si.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(we("Texture: Unable to serialize Texture."),{})}var xc=0,ri=new H,bt=class n extends Wt{constructor(e=n.DEFAULT_IMAGE,i=n.DEFAULT_MAPPING,s=Vt,a=Vt,l=Os,u=Bs,d=zs,f=Us,p=n.DEFAULT_ANISOTROPY,_=Hi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:xc++}),this.uuid=Wi(),this.name="",this.source=new bi(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=s,this.wrapT=a,this.magFilter=l,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new Oe(0,0),this.repeat=new Oe(1,1),this.center=new Oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Y,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=_,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(ri).x}get height(){return this.source.getSize(ri).y}get depth(){return this.source.getSize(ri).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,i){this.updateRanges.push({start:e,count:i})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let i in e){let s=e[i];if(s===void 0){we(`Texture.setValues(): parameter '${i}' has value of undefined.`);continue}let a=this[i];if(a===void 0){we(`Texture.setValues(): property '${i}' does not exist.`);continue}a&&s&&a.isVector2&&s.isVector2||a&&s&&a.isVector3&&s.isVector3||a&&s&&a.isMatrix3&&s.isMatrix3?a.copy(s):this[i]=s}}toJSON(e){let i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let s={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(s.userData=this.userData),i||(e.textures[this.uuid]=s),s}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ns)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _i:e.x=e.x-Math.floor(e.x);break;case Vt:e.x=e.x<0?0:1;break;case gi:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case _i:e.y=e.y-Math.floor(e.y);break;case Vt:e.y=e.y<0?0:1;break;case gi:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};bt.DEFAULT_IMAGE=null;bt.DEFAULT_MAPPING=Ns;bt.DEFAULT_ANISOTROPY=1;var wi=class n{static{n.prototype.isVector4=!0}constructor(e=0,i=0,s=0,a=1){this.x=e,this.y=i,this.z=s,this.w=a}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,s,a){return this.x=e,this.y=i,this.z=s,this.w=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let i=this.x,s=this.y,a=this.z,l=this.w,u=e.elements;return this.x=u[0]*i+u[4]*s+u[8]*a+u[12]*l,this.y=u[1]*i+u[5]*s+u[9]*a+u[13]*l,this.z=u[2]*i+u[6]*s+u[10]*a+u[14]*l,this.w=u[3]*i+u[7]*s+u[11]*a+u[15]*l,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,s,a,l,f=e.elements,p=f[0],_=f[4],y=f[8],x=f[1],M=f[5],v=f[9],w=f[2],E=f[6],T=f[10];if(Math.abs(_-x)<.01&&Math.abs(y-w)<.01&&Math.abs(v-E)<.01){if(Math.abs(_+x)<.1&&Math.abs(y+w)<.1&&Math.abs(v+E)<.1&&Math.abs(p+M+T-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;let F=(p+1)/2,L=(M+1)/2,N=(T+1)/2,I=(_+x)/4,G=(y+w)/4,z=(v+E)/4;return F>L&&F>N?F<.01?(s=0,a=.707106781,l=.707106781):(s=Math.sqrt(F),a=I/s,l=G/s):L>N?L<.01?(s=.707106781,a=0,l=.707106781):(a=Math.sqrt(L),s=I/a,l=z/a):N<.01?(s=.707106781,a=.707106781,l=0):(l=Math.sqrt(N),s=G/l,a=z/l),this.set(s,a,l,i),this}let P=Math.sqrt((E-v)*(E-v)+(y-w)*(y-w)+(x-_)*(x-_));return Math.abs(P)<.001&&(P=1),this.x=(E-v)/P,this.y=(y-w)/P,this.z=(x-_)/P,this.w=Math.acos((p+M+T-1)/2),this}setFromMatrixPosition(e){let i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this.w=i[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=$(this.x,e.x,i.x),this.y=$(this.y,e.y,i.y),this.z=$(this.z,e.z,i.z),this.w=$(this.w,e.w,i.w),this}clampScalar(e,i){return this.x=$(this.x,e,i),this.y=$(this.y,e,i),this.z=$(this.z,e,i),this.w=$(this.w,e,i),this}clampLength(e,i){let s=this.length();return this.divideScalar(s||1).multiplyScalar($(s,e,i))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,s){return this.x=e.x+(i.x-e.x)*s,this.y=e.y+(i.y-e.y)*s,this.z=e.z+(i.z-e.z)*s,this.w=e.w+(i.w-e.w)*s,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var ye=class n{static{n.prototype.isMatrix4=!0}constructor(e,i,s,a,l,u,d,f,p,_,y,x,M,v,w,E){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,s,a,l,u,d,f,p,_,y,x,M,v,w,E)}set(e,i,s,a,l,u,d,f,p,_,y,x,M,v,w,E){let T=this.elements;return T[0]=e,T[4]=i,T[8]=s,T[12]=a,T[1]=l,T[5]=u,T[9]=d,T[13]=f,T[2]=p,T[6]=_,T[10]=y,T[14]=x,T[3]=M,T[7]=v,T[11]=w,T[15]=E,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let i=this.elements,s=e.elements;return i[0]=s[0],i[1]=s[1],i[2]=s[2],i[3]=s[3],i[4]=s[4],i[5]=s[5],i[6]=s[6],i[7]=s[7],i[8]=s[8],i[9]=s[9],i[10]=s[10],i[11]=s[11],i[12]=s[12],i[13]=s[13],i[14]=s[14],i[15]=s[15],this}copyPosition(e){let i=this.elements,s=e.elements;return i[12]=s[12],i[13]=s[13],i[14]=s[14],this}setFromMatrix3(e){let i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,s){return this.determinantAffine()===0?(e.set(1,0,0),i.set(0,1,0),s.set(0,0,1),this):(e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),s.setFromMatrixColumn(this,2),this)}makeBasis(e,i,s){return this.set(e.x,i.x,s.x,0,e.y,i.y,s.y,0,e.z,i.z,s.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let i=this.elements,s=e.elements,a=1/gt.setFromMatrixColumn(e,0).length(),l=1/gt.setFromMatrixColumn(e,1).length(),u=1/gt.setFromMatrixColumn(e,2).length();return i[0]=s[0]*a,i[1]=s[1]*a,i[2]=s[2]*a,i[3]=0,i[4]=s[4]*l,i[5]=s[5]*l,i[6]=s[6]*l,i[7]=0,i[8]=s[8]*u,i[9]=s[9]*u,i[10]=s[10]*u,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){let i=this.elements,s=e.x,a=e.y,l=e.z,u=Math.cos(s),d=Math.sin(s),f=Math.cos(a),p=Math.sin(a),_=Math.cos(l),y=Math.sin(l);if(e.order==="XYZ"){let x=u*_,M=u*y,v=d*_,w=d*y;i[0]=f*_,i[4]=-f*y,i[8]=p,i[1]=M+v*p,i[5]=x-w*p,i[9]=-d*f,i[2]=w-x*p,i[6]=v+M*p,i[10]=u*f}else if(e.order==="YXZ"){let x=f*_,M=f*y,v=p*_,w=p*y;i[0]=x+w*d,i[4]=v*d-M,i[8]=u*p,i[1]=u*y,i[5]=u*_,i[9]=-d,i[2]=M*d-v,i[6]=w+x*d,i[10]=u*f}else if(e.order==="ZXY"){let x=f*_,M=f*y,v=p*_,w=p*y;i[0]=x-w*d,i[4]=-u*y,i[8]=v+M*d,i[1]=M+v*d,i[5]=u*_,i[9]=w-x*d,i[2]=-u*p,i[6]=d,i[10]=u*f}else if(e.order==="ZYX"){let x=u*_,M=u*y,v=d*_,w=d*y;i[0]=f*_,i[4]=v*p-M,i[8]=x*p+w,i[1]=f*y,i[5]=w*p+x,i[9]=M*p-v,i[2]=-p,i[6]=d*f,i[10]=u*f}else if(e.order==="YZX"){let x=u*f,M=u*p,v=d*f,w=d*p;i[0]=f*_,i[4]=w-x*y,i[8]=v*y+M,i[1]=y,i[5]=u*_,i[9]=-d*_,i[2]=-p*_,i[6]=M*y+v,i[10]=x-w*y}else if(e.order==="XZY"){let x=u*f,M=u*p,v=d*f,w=d*p;i[0]=f*_,i[4]=-y,i[8]=p*_,i[1]=x*y+w,i[5]=u*_,i[9]=M*y-v,i[2]=v*y-M,i[6]=d*_,i[10]=w*y+x}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Mc,e,vc)}lookAt(e,i,s){let a=this.elements;return Ce.subVectors(e,i),Ce.lengthSq()===0&&(Ce.z=1),Ce.normalize(),Ze.crossVectors(s,Ce),Ze.lengthSq()===0&&(Math.abs(s.z)===1?Ce.x+=1e-4:Ce.z+=1e-4,Ce.normalize(),Ze.crossVectors(s,Ce)),Ze.normalize(),_n.crossVectors(Ce,Ze),a[0]=Ze.x,a[4]=_n.x,a[8]=Ce.x,a[1]=Ze.y,a[5]=_n.y,a[9]=Ce.y,a[2]=Ze.z,a[6]=_n.z,a[10]=Ce.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){let s=e.elements,a=i.elements,l=this.elements,u=s[0],d=s[4],f=s[8],p=s[12],_=s[1],y=s[5],x=s[9],M=s[13],v=s[2],w=s[6],E=s[10],T=s[14],P=s[3],F=s[7],L=s[11],N=s[15],I=a[0],G=a[4],z=a[8],k=a[12],W=a[1],Z=a[5],Q=a[9],ne=a[13],oe=a[2],D=a[6],B=a[10],V=a[14],ee=a[3],re=a[7],le=a[11],ce=a[15];return l[0]=u*I+d*W+f*oe+p*ee,l[4]=u*G+d*Z+f*D+p*re,l[8]=u*z+d*Q+f*B+p*le,l[12]=u*k+d*ne+f*V+p*ce,l[1]=_*I+y*W+x*oe+M*ee,l[5]=_*G+y*Z+x*D+M*re,l[9]=_*z+y*Q+x*B+M*le,l[13]=_*k+y*ne+x*V+M*ce,l[2]=v*I+w*W+E*oe+T*ee,l[6]=v*G+w*Z+E*D+T*re,l[10]=v*z+w*Q+E*B+T*le,l[14]=v*k+w*ne+E*V+T*ce,l[3]=P*I+F*W+L*oe+N*ee,l[7]=P*G+F*Z+L*D+N*re,l[11]=P*z+F*Q+L*B+N*le,l[15]=P*k+F*ne+L*V+N*ce,this}multiplyScalar(e){let i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){let e=this.elements,i=e[0],s=e[4],a=e[8],l=e[12],u=e[1],d=e[5],f=e[9],p=e[13],_=e[2],y=e[6],x=e[10],M=e[14],v=e[3],w=e[7],E=e[11],T=e[15],P=f*M-p*x,F=d*M-p*y,L=d*x-f*y,N=u*M-p*_,I=u*x-f*_,G=u*y-d*_;return i*(w*P-E*F+T*L)-s*(v*P-E*N+T*I)+a*(v*F-w*N+T*G)-l*(v*L-w*I+E*G)}determinantAffine(){let e=this.elements,i=e[0],s=e[4],a=e[8],l=e[1],u=e[5],d=e[9],f=e[2],p=e[6],_=e[10];return i*(u*_-d*p)-s*(l*_-d*f)+a*(l*p-u*f)}transpose(){let e=this.elements,i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,s){let a=this.elements;return e.isVector3?(a[12]=e.x,a[13]=e.y,a[14]=e.z):(a[12]=e,a[13]=i,a[14]=s),this}invert(){let e=this.elements,i=e[0],s=e[1],a=e[2],l=e[3],u=e[4],d=e[5],f=e[6],p=e[7],_=e[8],y=e[9],x=e[10],M=e[11],v=e[12],w=e[13],E=e[14],T=e[15],P=i*d-s*u,F=i*f-a*u,L=i*p-l*u,N=s*f-a*d,I=s*p-l*d,G=a*p-l*f,z=_*w-y*v,k=_*E-x*v,W=_*T-M*v,Z=y*E-x*w,Q=y*T-M*w,ne=x*T-M*E,oe=P*ne-F*Q+L*Z+N*W-I*k+G*z;if(oe===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let D=1/oe;return e[0]=(d*ne-f*Q+p*Z)*D,e[1]=(a*Q-s*ne-l*Z)*D,e[2]=(w*G-E*I+T*N)*D,e[3]=(x*I-y*G-M*N)*D,e[4]=(f*W-u*ne-p*k)*D,e[5]=(i*ne-a*W+l*k)*D,e[6]=(E*L-v*G-T*F)*D,e[7]=(_*G-x*L+M*F)*D,e[8]=(u*Q-d*W+p*z)*D,e[9]=(s*W-i*Q-l*z)*D,e[10]=(v*I-w*L+T*P)*D,e[11]=(y*L-_*I-M*P)*D,e[12]=(d*k-u*Z-f*z)*D,e[13]=(i*Z-s*k+a*z)*D,e[14]=(w*F-v*N-E*P)*D,e[15]=(_*N-y*F+x*P)*D,this}scale(e){let i=this.elements,s=e.x,a=e.y,l=e.z;return i[0]*=s,i[4]*=a,i[8]*=l,i[1]*=s,i[5]*=a,i[9]*=l,i[2]*=s,i[6]*=a,i[10]*=l,i[3]*=s,i[7]*=a,i[11]*=l,this}getMaxScaleOnAxis(){let e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],s=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],a=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,s,a))}makeTranslation(e,i,s){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,s,0,0,0,1),this}makeRotationX(e){let i=Math.cos(e),s=Math.sin(e);return this.set(1,0,0,0,0,i,-s,0,0,s,i,0,0,0,0,1),this}makeRotationY(e){let i=Math.cos(e),s=Math.sin(e);return this.set(i,0,s,0,0,1,0,0,-s,0,i,0,0,0,0,1),this}makeRotationZ(e){let i=Math.cos(e),s=Math.sin(e);return this.set(i,-s,0,0,s,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){let s=Math.cos(i),a=Math.sin(i),l=1-s,u=e.x,d=e.y,f=e.z,p=l*u,_=l*d;return this.set(p*u+s,p*d-a*f,p*f+a*d,0,p*d+a*f,_*d+s,_*f-a*u,0,p*f-a*d,_*f+a*u,l*f*f+s,0,0,0,0,1),this}makeScale(e,i,s){return this.set(e,0,0,0,0,i,0,0,0,0,s,0,0,0,0,1),this}makeShear(e,i,s,a,l,u){return this.set(1,s,l,0,e,1,u,0,i,a,1,0,0,0,0,1),this}compose(e,i,s){let a=this.elements,l=i._x,u=i._y,d=i._z,f=i._w,p=l+l,_=u+u,y=d+d,x=l*p,M=l*_,v=l*y,w=u*_,E=u*y,T=d*y,P=f*p,F=f*_,L=f*y,N=s.x,I=s.y,G=s.z;return a[0]=(1-(w+T))*N,a[1]=(M+L)*N,a[2]=(v-F)*N,a[3]=0,a[4]=(M-L)*I,a[5]=(1-(x+T))*I,a[6]=(E+P)*I,a[7]=0,a[8]=(v+F)*G,a[9]=(E-P)*G,a[10]=(1-(x+w))*G,a[11]=0,a[12]=e.x,a[13]=e.y,a[14]=e.z,a[15]=1,this}decompose(e,i,s){let a=this.elements;e.x=a[12],e.y=a[13],e.z=a[14];let l=this.determinantAffine();if(l===0)return s.set(1,1,1),i.identity(),this;let u=gt.set(a[0],a[1],a[2]).length(),d=gt.set(a[4],a[5],a[6]).length(),f=gt.set(a[8],a[9],a[10]).length();l<0&&(u=-u),Ge.copy(this);let p=1/u,_=1/d,y=1/f;return Ge.elements[0]*=p,Ge.elements[1]*=p,Ge.elements[2]*=p,Ge.elements[4]*=_,Ge.elements[5]*=_,Ge.elements[6]*=_,Ge.elements[8]*=y,Ge.elements[9]*=y,Ge.elements[10]*=y,i.setFromRotationMatrix(Ge),s.x=u,s.y=d,s.z=f,this}makePerspective(e,i,s,a,l,u,d=Ht,f=!1){let p=this.elements,_=2*l/(i-e),y=2*l/(s-a),x=(i+e)/(i-e),M=(s+a)/(s-a),v,w;if(f)v=l/(u-l),w=u*l/(u-l);else if(d===Ht)v=-(u+l)/(u-l),w=-2*u*l/(u-l);else if(d===ps)v=-u/(u-l),w=-u*l/(u-l);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return p[0]=_,p[4]=0,p[8]=x,p[12]=0,p[1]=0,p[5]=y,p[9]=M,p[13]=0,p[2]=0,p[6]=0,p[10]=v,p[14]=w,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,s,a,l,u,d=Ht,f=!1){let p=this.elements,_=2/(i-e),y=2/(s-a),x=-(i+e)/(i-e),M=-(s+a)/(s-a),v,w;if(f)v=1/(u-l),w=u/(u-l);else if(d===Ht)v=-2/(u-l),w=-(u+l)/(u-l);else if(d===ps)v=-1/(u-l),w=-l/(u-l);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return p[0]=_,p[4]=0,p[8]=0,p[12]=x,p[1]=0,p[5]=y,p[9]=0,p[13]=M,p[2]=0,p[6]=0,p[10]=v,p[14]=w,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){let i=this.elements,s=e.elements;for(let a=0;a<16;a++)if(i[a]!==s[a])return!1;return!0}fromArray(e,i=0){for(let s=0;s<16;s++)this.elements[s]=e[s+i];return this}toArray(e=[],i=0){let s=this.elements;return e[i]=s[0],e[i+1]=s[1],e[i+2]=s[2],e[i+3]=s[3],e[i+4]=s[4],e[i+5]=s[5],e[i+6]=s[6],e[i+7]=s[7],e[i+8]=s[8],e[i+9]=s[9],e[i+10]=s[10],e[i+11]=s[11],e[i+12]=s[12],e[i+13]=s[13],e[i+14]=s[14],e[i+15]=s[15],e}},gt=new H,Ge=new ye,Mc=new H(0,0,0),vc=new H(1,1,1),Ze=new H,_n=new H,Ce=new H,xs=new ye,Ms=new Je,Sn=class n{constructor(e=0,i=0,s=0,a=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=s,this._order=a}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,s,a=this._order){return this._x=e,this._y=i,this._z=s,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,s=!0){let a=e.elements,l=a[0],u=a[4],d=a[8],f=a[1],p=a[5],_=a[9],y=a[2],x=a[6],M=a[10];switch(i){case"XYZ":this._y=Math.asin($(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-_,M),this._z=Math.atan2(-u,l)):(this._x=Math.atan2(x,p),this._z=0);break;case"YXZ":this._x=Math.asin(-$(_,-1,1)),Math.abs(_)<.9999999?(this._y=Math.atan2(d,M),this._z=Math.atan2(f,p)):(this._y=Math.atan2(-y,l),this._z=0);break;case"ZXY":this._x=Math.asin($(x,-1,1)),Math.abs(x)<.9999999?(this._y=Math.atan2(-y,M),this._z=Math.atan2(-u,p)):(this._y=0,this._z=Math.atan2(f,l));break;case"ZYX":this._y=Math.asin(-$(y,-1,1)),Math.abs(y)<.9999999?(this._x=Math.atan2(x,M),this._z=Math.atan2(f,l)):(this._x=0,this._z=Math.atan2(-u,p));break;case"YZX":this._z=Math.asin($(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(-_,p),this._y=Math.atan2(-y,l)):(this._x=0,this._y=Math.atan2(d,M));break;case"XZY":this._z=Math.asin(-$(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(x,p),this._y=Math.atan2(d,l)):(this._x=Math.atan2(-_,M),this._y=0);break;default:we("Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,s===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,s){return xs.makeRotationFromQuaternion(e),this.setFromRotationMatrix(xs,i,s)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return Ms.setFromEuler(this),this.setFromQuaternion(Ms,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Sn.DEFAULT_ORDER="XYZ";var bn=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Sc=0,vs=new H,yt=new Je,Xe=new ye,gn=new H,Xt=new H,bc=new H,wc=new Je,Ss=new H(1,0,0),bs=new H(0,1,0),ws=new H(0,0,1),Es={type:"added"},Ec={type:"removed"},xt={type:"childadded",child:null},si={type:"childremoved",child:null},Yt=class n extends Wt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Sc++}),this.uuid=Wi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new H,i=new Sn,s=new Je,a=new H(1,1,1);function l(){s.setFromEuler(i,!1)}function u(){i.setFromQuaternion(s,void 0,!1)}i._onChange(l),s._onChange(u),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:s},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new ye},normalMatrix:{value:new Y}}),this.matrix=new ye,this.matrixWorld=new ye,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return yt.setFromAxisAngle(e,i),this.quaternion.multiply(yt),this}rotateOnWorldAxis(e,i){return yt.setFromAxisAngle(e,i),this.quaternion.premultiply(yt),this}rotateX(e){return this.rotateOnAxis(Ss,e)}rotateY(e){return this.rotateOnAxis(bs,e)}rotateZ(e){return this.rotateOnAxis(ws,e)}translateOnAxis(e,i){return vs.copy(e).applyQuaternion(this.quaternion),this.position.add(vs.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(Ss,e)}translateY(e){return this.translateOnAxis(bs,e)}translateZ(e){return this.translateOnAxis(ws,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Xe.copy(this.matrixWorld).invert())}lookAt(e,i,s){e.isVector3?gn.copy(e):gn.set(e,i,s);let a=this.parent;this.updateWorldMatrix(!0,!1),Xt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xe.lookAt(Xt,gn,this.up):Xe.lookAt(gn,Xt,this.up),this.quaternion.setFromRotationMatrix(Xe),a&&(Xe.extractRotation(a.matrixWorld),yt.setFromRotationMatrix(Xe),this.quaternion.premultiply(yt.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(Me("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Es),xt.child=e,this.dispatchEvent(xt),xt.child=null):Me("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let s=0;s<arguments.length;s++)this.remove(arguments[s]);return this}let i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(Ec),si.child=e,this.dispatchEvent(si),si.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Xe.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Xe.multiply(e.parent.matrixWorld)),e.applyMatrix4(Xe),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Es),xt.child=e,this.dispatchEvent(xt),xt.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let s=0,a=this.children.length;s<a;s++){let u=this.children[s].getObjectByProperty(e,i);if(u!==void 0)return u}}getObjectsByProperty(e,i,s=[]){this[e]===i&&s.push(this);let a=this.children;for(let l=0,u=a.length;l<u;l++)a[l].getObjectsByProperty(e,i,s);return s}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xt,e,bc),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xt,wc,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].traverseVisible(e)}traverseAncestors(e){let i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let i=e.x,s=e.y,a=e.z,l=this.matrix.elements;l[12]+=i-l[0]*i-l[4]*s-l[8]*a,l[13]+=s-l[1]*i-l[5]*s-l[9]*a,l[14]+=a-l[2]*i-l[6]*s-l[10]*a}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].updateMatrixWorld(e)}updateWorldMatrix(e,i,s=!1){let a=this.parent;if(e===!0&&a!==null&&a.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||s)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,s=!0),i===!0){let l=this.children;for(let u=0,d=l.length;u<d;u++)l[u].updateWorldMatrix(!1,!0,s)}}toJSON(e){let i=e===void 0||typeof e=="string",s={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},s.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let a={};a.uuid=this.uuid,a.type=this.type,a.name=this.name,a.castShadow=this.castShadow,a.receiveShadow=this.receiveShadow,a.visible=this.visible,a.frustumCulled=this.frustumCulled,a.renderOrder=this.renderOrder,a.static=this.static,a.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.pivot!==null&&(a.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(d=>({...d})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(e),a.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function l(d,f){return d[f.uuid]===void 0&&(d[f.uuid]=f.toJSON(e)),f.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=l(e.geometries,this.geometry);let d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){let f=d.shapes;if(Array.isArray(f))for(let p=0,_=f.length;p<_;p++){let y=f[p];l(e.shapes,y)}else l(e.shapes,f)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(l(e.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let d=[];for(let f=0,p=this.material.length;f<p;f++)d.push(l(e.materials,this.material[f]));a.material=d}else a.material=l(e.materials,this.material);if(this.children.length>0){a.children=[];for(let d=0;d<this.children.length;d++)a.children.push(this.children[d].toJSON(e).object)}if(this.animations.length>0){a.animations=[];for(let d=0;d<this.animations.length;d++){let f=this.animations[d];a.animations.push(l(e.animations,f))}}if(i){let d=u(e.geometries),f=u(e.materials),p=u(e.textures),_=u(e.images),y=u(e.shapes),x=u(e.skeletons),M=u(e.animations),v=u(e.nodes);d.length>0&&(s.geometries=d),f.length>0&&(s.materials=f),p.length>0&&(s.textures=p),_.length>0&&(s.images=_),y.length>0&&(s.shapes=y),x.length>0&&(s.skeletons=x),M.length>0&&(s.animations=M),v.length>0&&(s.nodes=v)}return s.object=a,s;function u(d){let f=[];for(let p in d){let _=d[p];delete _.metadata,f.push(_)}return f}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let s=0;s<e.children.length;s++){let a=e.children[s];this.add(a.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Yt.DEFAULT_UP=new H(0,1,0);Yt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Yt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Xs={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qe={h:0,s:0,l:0},yn={h:0,s:0,l:0};function oi(n,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?n+(e-n)*6*i:i<1/2?e:i<2/3?n+(e-n)*6*(2/3-i):n}var ve=class{constructor(e,i,s){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,s)}set(e,i,s){if(i===void 0&&s===void 0){let a=e;a&&a.isColor?this.copy(a):typeof a=="number"?this.setHex(a):typeof a=="string"&&this.setStyle(a)}else this.setRGB(e,i,s);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=Re){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ie.colorSpaceToWorking(this,i),this}setRGB(e,i,s,a=Ie.workingColorSpace){return this.r=e,this.g=i,this.b=s,Ie.colorSpaceToWorking(this,a),this}setHSL(e,i,s,a=Ie.workingColorSpace){if(e=_c(e,1),i=$(i,0,1),s=$(s,0,1),i===0)this.r=this.g=this.b=s;else{let l=s<=.5?s*(1+i):s+i-s*i,u=2*s-l;this.r=oi(u,l,e+1/3),this.g=oi(u,l,e),this.b=oi(u,l,e-1/3)}return Ie.colorSpaceToWorking(this,a),this}setStyle(e,i=Re){function s(l){l!==void 0&&parseFloat(l)<1&&we("Color: Alpha component of "+e+" will be ignored.")}let a;if(a=/^(\w+)\(([^\)]*)\)/.exec(e)){let l,u=a[1],d=a[2];switch(u){case"rgb":case"rgba":if(l=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(l[4]),this.setRGB(Math.min(255,parseInt(l[1],10))/255,Math.min(255,parseInt(l[2],10))/255,Math.min(255,parseInt(l[3],10))/255,i);if(l=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(l[4]),this.setRGB(Math.min(100,parseInt(l[1],10))/100,Math.min(100,parseInt(l[2],10))/100,Math.min(100,parseInt(l[3],10))/100,i);break;case"hsl":case"hsla":if(l=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return s(l[4]),this.setHSL(parseFloat(l[1])/360,parseFloat(l[2])/100,parseFloat(l[3])/100,i);break;default:we("Color: Unknown color model "+e)}}else if(a=/^\#([A-Fa-f\d]+)$/.exec(e)){let l=a[1],u=l.length;if(u===3)return this.setRGB(parseInt(l.charAt(0),16)/15,parseInt(l.charAt(1),16)/15,parseInt(l.charAt(2),16)/15,i);if(u===6)return this.setHex(parseInt(l,16),i);we("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=Re){let s=Xs[e.toLowerCase()];return s!==void 0?this.setHex(s,i):we("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ve(e.r),this.g=Ve(e.g),this.b=Ve(e.b),this}copyLinearToSRGB(e){return this.r=St(e.r),this.g=St(e.g),this.b=St(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Re){return Ie.workingToColorSpace(be.copy(this),e),Math.round($(be.r*255,0,255))*65536+Math.round($(be.g*255,0,255))*256+Math.round($(be.b*255,0,255))}getHexString(e=Re){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=Ie.workingColorSpace){Ie.workingToColorSpace(be.copy(this),i);let s=be.r,a=be.g,l=be.b,u=Math.max(s,a,l),d=Math.min(s,a,l),f,p,_=(d+u)/2;if(d===u)f=0,p=0;else{let y=u-d;switch(p=_<=.5?y/(u+d):y/(2-u-d),u){case s:f=(a-l)/y+(a<l?6:0);break;case a:f=(l-s)/y+2;break;case l:f=(s-a)/y+4;break}f/=6}return e.h=f,e.s=p,e.l=_,e}getRGB(e,i=Ie.workingColorSpace){return Ie.workingToColorSpace(be.copy(this),i),e.r=be.r,e.g=be.g,e.b=be.b,e}getStyle(e=Re){Ie.workingToColorSpace(be.copy(this),e);let i=be.r,s=be.g,a=be.b;return e!==Re?`color(${e} ${i.toFixed(3)} ${s.toFixed(3)} ${a.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(s*255)},${Math.round(a*255)})`}offsetHSL(e,i,s){return this.getHSL(qe),this.setHSL(qe.h+e,qe.s+i,qe.l+s)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,s){return this.r=e.r+(i.r-e.r)*s,this.g=e.g+(i.g-e.g)*s,this.b=e.b+(i.b-e.b)*s,this}lerpHSL(e,i){this.getHSL(qe),e.getHSL(yn);let s=ei(qe.h,yn.h,i),a=ei(qe.s,yn.s,i),l=ei(qe.l,yn.l,i);return this.setHSL(s,a,l),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let i=this.r,s=this.g,a=this.b,l=e.elements;return this.r=l[0]*i+l[3]*s+l[6]*a,this.g=l[1]*i+l[4]*s+l[7]*a,this.b=l[2]*i+l[5]*s+l[8]*a,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},be=new ve;ve.NAMES=Xs;function Vs(n){let e={};for(let i in n){e[i]={};for(let s in n[i]){let a=n[i][s];if(As(a))a.isRenderTargetTexture?(we("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][s]=null):e[i][s]=a.clone();else if(Array.isArray(a))if(As(a[0])){let l=[];for(let u=0,d=a.length;u<d;u++)l[u]=a[u].clone();e[i][s]=l}else e[i][s]=a.slice();else e[i][s]=a}}return e}function Ae(n){let e={};for(let i=0;i<n.length;i++){let s=Vs(n[i]);for(let a in s)e[a]=s[a]}return e}function As(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Mt(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function ai(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var st=class{constructor(e,i,s,a){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=a!==void 0?a:new i.constructor(s),this.sampleValues=i,this.valueSize=s,this.settings=null,this.DefaultSettings_={}}evaluate(e){let i=this.parameterPositions,s=this._cachedIndex,a=i[s],l=i[s-1];n:{e:{let u;t:{i:if(!(e<a)){for(let d=s+2;;){if(a===void 0){if(e<l)break i;return s=i.length,this._cachedIndex=s,this.copySampleValue_(s-1)}if(s===d)break;if(l=a,a=i[++s],e<a)break e}u=i.length;break t}if(!(e>=l)){let d=i[1];e<d&&(s=2,l=d);for(let f=s-2;;){if(l===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===f)break;if(a=l,l=i[--s-1],e>=l)break e}u=s,s=0;break t}break n}for(;s<u;){let d=s+u>>>1;e<i[d]?u=d:s=d+1}if(a=i[s],l=i[s-1],l===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(a===void 0)return s=i.length,this._cachedIndex=s,this.copySampleValue_(s-1)}this._cachedIndex=s,this.intervalChanged_(s,l,a)}return this.interpolate_(s,l,e,a)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let i=this.resultBuffer,s=this.sampleValues,a=this.valueSize,l=e*a;for(let u=0;u!==a;++u)i[u]=s[l+u];return i}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ei=class extends st{constructor(e,i,s,a){super(e,i,s,a),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:hs,endingEnd:hs}}intervalChanged_(e,i,s){let a=this.parameterPositions,l=e-2,u=e+1,d=a[l],f=a[u];if(d===void 0)switch(this.getSettings_().endingStart){case fs:l=e,d=2*i-s;break;case ds:l=a.length-2,d=i+a[l]-a[l+1];break;default:l=e,d=s}if(f===void 0)switch(this.getSettings_().endingEnd){case fs:u=e,f=2*s-i;break;case ds:u=1,f=s+a[1]-a[0];break;default:u=e-1,f=i}let p=(s-i)*.5,_=this.valueSize;this._weightPrev=p/(i-d),this._weightNext=p/(f-s),this._offsetPrev=l*_,this._offsetNext=u*_}interpolate_(e,i,s,a){let l=this.resultBuffer,u=this.sampleValues,d=this.valueSize,f=e*d,p=f-d,_=this._offsetPrev,y=this._offsetNext,x=this._weightPrev,M=this._weightNext,v=(s-i)/(a-i),w=v*v,E=w*v,T=-x*E+2*x*w-x*v,P=(1+x)*E+(-1.5-2*x)*w+(-.5+x)*v+1,F=(-1-M)*E+(1.5+M)*w+.5*v,L=M*E-M*w;for(let N=0;N!==d;++N)l[N]=T*u[_+N]+P*u[p+N]+F*u[f+N]+L*u[y+N];return l}},Ai=class extends st{constructor(e,i,s,a){super(e,i,s,a)}interpolate_(e,i,s,a){let l=this.resultBuffer,u=this.sampleValues,d=this.valueSize,f=e*d,p=f-d,_=(s-i)/(a-i),y=1-_;for(let x=0;x!==d;++x)l[x]=u[p+x]*y+u[f+x]*_;return l}},Ti=class extends st{constructor(e,i,s,a){super(e,i,s,a)}interpolate_(e){return this.copySampleValue_(e-1)}},Pi=class extends st{interpolate_(e,i,s,a){let l=this.resultBuffer,u=this.sampleValues,d=this.valueSize,f=e*d,p=f-d,_=this.inTangents,y=this.outTangents;if(!_||!y){let v=(s-i)/(a-i),w=1-v;for(let E=0;E!==d;++E)l[E]=u[p+E]*w+u[f+E]*v;return l}let x=d*2,M=e-1;for(let v=0;v!==d;++v){let w=u[p+v],E=u[f+v],T=M*x+v*2,P=y[T],F=y[T+1],L=e*x+v*2,N=_[L],I=_[L+1],G=Tc(s,i,P,N,a);l[v]=Hs(G,w,F,I,E)}return l}};function Hs(n,e,i,s,a){let l=1-n;return l*l*l*e+3*l*l*n*i+3*l*n*n*s+n*n*n*a}function Ac(n,e,i,s,a){let l=1-n;return 3*l*l*(i-e)+6*l*n*(s-i)+3*n*n*(a-s)}function Tc(n,e,i,s,a){let l=(n-e)/(a-e);for(let u=0;u<8;u++){let d=Hs(l,e,i,s,a)-n;if(Math.abs(d)<1e-10)break;let f=Ac(l,e,i,s,a);if(Math.abs(f)<1e-10)break;l=Math.max(0,Math.min(1,l-d/f))}return l}var Le=class{constructor(e,i,s,a){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(i===void 0||i.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Mt(i,this.TimeBufferType),this.values=Mt(s,this.ValueBufferType),this.setInterpolation(a||this.DefaultInterpolation)}static toJSON(e){let i=e.constructor,s;if(i.toJSON!==this.toJSON)s=i.toJSON(e);else{s={name:e.name,times:Mt(e.times,Array),values:Mt(e.values,Array)};let a=e.getInterpolation();a!==e.DefaultInterpolation&&(s.interpolation=a),ai(e.settings)&&(s.settings={inTangents:Mt(e.settings.inTangents,Array),outTangents:Mt(e.settings.outTangents,Array)})}return s.type=e.ValueTypeName,s}InterpolantFactoryMethodDiscrete(e){return new Ti(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ai(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ei(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let i=new Pi(this.times,this.values,this.getValueSize(),e);return this.settings&&(i.inTangents=this.settings.inTangents,i.outTangents=this.settings.outTangents),i}setInterpolation(e){let i;switch(e){case Mn:i=this.InterpolantFactoryMethodDiscrete;break;case yi:i=this.InterpolantFactoryMethodLinear;break;case Qn:i=this.InterpolantFactoryMethodSmooth;break;case us:i=this.InterpolantFactoryMethodBezier;break}if(i===void 0){let s="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(s);return we("KeyframeTrack:",s),this}return this.createInterpolant=i,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Mn;case this.InterpolantFactoryMethodLinear:return yi;case this.InterpolantFactoryMethodSmooth:return Qn;case this.InterpolantFactoryMethodBezier:return us}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let i=this.times;for(let s=0,a=i.length;s!==a;++s)i[s]+=e}return this}scale(e){if(e!==1){let i=this.times;for(let s=0,a=i.length;s!==a;++s)i[s]*=e;ai(this.settings)&&(Ts(this.settings.inTangents,e),Ts(this.settings.outTangents,e))}return this}trim(e,i){let s=this.times,a=s.length,l=0,u=a-1;for(;l!==a&&s[l]<e;)++l;for(;u!==-1&&s[u]>i;)--u;if(++u,l!==0||u!==a){l>=u&&(u=Math.max(u,1),l=u-1);let d=this.getValueSize();this.times=s.slice(l,u),this.values=this.values.slice(l*d,u*d)}return this}validate(){let e=!0,i=this.getValueSize();i-Math.floor(i)!==0&&(Me("KeyframeTrack: Invalid value size in track.",this),e=!1);let s=this.times,a=this.values,l=s.length;l===0&&(Me("KeyframeTrack: Track is empty.",this),e=!1);let u=null;for(let d=0;d!==l;d++){let f=s[d];if(typeof f=="number"&&isNaN(f)){Me("KeyframeTrack: Time is not a valid number.",this,d,f),e=!1;break}if(u!==null&&u>f){Me("KeyframeTrack: Out of order keys.",this,d,f,u),e=!1;break}u=f}if(a!==void 0&&dc(a))for(let d=0,f=a.length;d!==f;++d){let p=a[d];if(isNaN(p)){Me("KeyframeTrack: Value is not a valid number.",this,d,p),e=!1;break}}return e}optimize(){let e=this.times.slice(),i=this.values.slice(),s=this.getValueSize(),a=this.getInterpolation()===Qn,l=e.length-1,u=1;for(let d=1;d<l;++d){let f=!1,p=e[d],_=e[d+1];if(p!==_&&(d!==1||p!==e[0]))if(a)f=!0;else{let y=d*s,x=y-s,M=y+s;for(let v=0;v!==s;++v){let w=i[y+v];if(w!==i[x+v]||w!==i[M+v]){f=!0;break}}}if(f){if(d!==u){e[u]=e[d];let y=d*s,x=u*s;for(let M=0;M!==s;++M)i[x+M]=i[y+M]}++u}}if(l>0){e[u]=e[l];for(let d=l*s,f=u*s,p=0;p!==s;++p)i[f+p]=i[d+p];++u}return u!==e.length?(this.times=e.slice(0,u),this.values=i.slice(0,u*s)):(this.times=e,this.values=i),this}clone(){let e=this.times.slice(),i=this.values.slice(),s=this.constructor,a=new s(this.name,e,i);return a.createInterpolant=this.createInterpolant,ai(this.settings)&&(a.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),a}};function Ts(n,e){for(let i=0,s=n.length;i!==s;i+=2)n[i]*=e}Le.prototype.ValueTypeName="";Le.prototype.TimeBufferType=Float32Array;Le.prototype.ValueBufferType=Float32Array;Le.prototype.DefaultInterpolation=yi;var ot=class extends Le{constructor(e,i,s){super(e,i,s)}};ot.prototype.ValueTypeName="bool";ot.prototype.ValueBufferType=Array;ot.prototype.DefaultInterpolation=Mn;ot.prototype.InterpolantFactoryMethodLinear=void 0;ot.prototype.InterpolantFactoryMethodSmooth=void 0;var Ci=class extends Le{constructor(e,i,s,a){super(e,i,s,a)}};Ci.prototype.ValueTypeName="color";var Fi=class extends Le{constructor(e,i,s,a){super(e,i,s,a)}};Fi.prototype.ValueTypeName="number";var Ii=class extends st{constructor(e,i,s,a){super(e,i,s,a)}interpolate_(e,i,s,a){let l=this.resultBuffer,u=this.sampleValues,d=this.valueSize,f=(s-i)/(a-i),p=e*d;for(let _=p+d;p!==_;p+=4)Je.slerpFlat(l,0,u,p-d,u,p,f);return l}},wn=class extends Le{constructor(e,i,s,a){super(e,i,s,a)}InterpolantFactoryMethodLinear(e){return new Ii(this.times,this.values,this.getValueSize(),e)}};wn.prototype.ValueTypeName="quaternion";wn.prototype.InterpolantFactoryMethodSmooth=void 0;var at=class extends Le{constructor(e,i,s){super(e,i,s)}};at.prototype.ValueTypeName="string";at.prototype.ValueBufferType=Array;at.prototype.DefaultInterpolation=Mn;at.prototype.InterpolantFactoryMethodLinear=void 0;at.prototype.InterpolantFactoryMethodSmooth=void 0;var Ri=class extends Le{constructor(e,i,s,a){super(e,i,s,a)}};Ri.prototype.ValueTypeName="vector";var Li=class{constructor(e,i,s){let a=this,l=!1,u=0,d=0,f,p=[];this.onStart=void 0,this.onLoad=e,this.onProgress=i,this.onError=s,this._abortController=null,this.itemStart=function(_){d++,l===!1&&a.onStart!==void 0&&a.onStart(_,u,d),l=!0},this.itemEnd=function(_){u++,a.onProgress!==void 0&&a.onProgress(_,u,d),u===d&&(l=!1,a.onLoad!==void 0&&a.onLoad())},this.itemError=function(_){a.onError!==void 0&&a.onError(_)},this.resolveURL=function(_){return _=_.normalize("NFC"),f?f(_):_},this.setURLModifier=function(_){return f=_,this},this.addHandler=function(_,y){return p.push(_,y),this},this.removeHandler=function(_){let y=p.indexOf(_);return y!==-1&&p.splice(y,2),this},this.getHandler=function(_){for(let y=0,x=p.length;y<x;y+=2){let M=p[y],v=p[y+1];if(M.global&&(M.lastIndex=0),M.test(_))return v}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Pc=new Li,Ni=class{constructor(e){this.manager=e!==void 0?e:Pc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,i){let s=this;return new Promise(function(a,l){s.load(e,a,i,l)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Ni.DEFAULT_MATERIAL_NAME="__DEFAULT";var Yi="\\[\\]\\.:\\/",Cc=new RegExp("["+Yi+"]","g"),Zi="[^"+Yi+"]",Fc="[^"+Yi.replace("\\.","")+"]",Ic=/((?:WC+[\/:])*)/.source.replace("WC",Zi),Rc=/(WCOD+)?/.source.replace("WCOD",Fc),Lc=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zi),Nc=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zi),Dc=new RegExp("^"+Ic+Rc+Lc+Nc+"$"),Gc=["material","materials","bones","map"],Di=class{constructor(e,i,s){let a=s||fe.parseTrackName(i);this._targetGroup=e,this._bindings=e.subscribe_(i,a)}getValue(e,i){this.bind();let s=this._targetGroup.nCachedObjects_,a=this._bindings[s];a!==void 0&&a.getValue(e,i)}setValue(e,i){let s=this._bindings;for(let a=this._targetGroup.nCachedObjects_,l=s.length;a!==l;++a)s[a].setValue(e,i)}bind(){let e=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=e.length;i!==s;++i)e[i].bind()}unbind(){let e=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=e.length;i!==s;++i)e[i].unbind()}},fe=class n{constructor(e,i,s){this.path=i,this.parsedPath=s||n.parseTrackName(i),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,i,s){return e&&e.isAnimationObjectGroup?new n.Composite(e,i,s):new n(e,i,s)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Cc,"")}static parseTrackName(e){let i=Dc.exec(e);if(i===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let s={nodeName:i[2],objectName:i[3],objectIndex:i[4],propertyName:i[5],propertyIndex:i[6]},a=s.nodeName&&s.nodeName.lastIndexOf(".");if(a!==void 0&&a!==-1){let l=s.nodeName.substring(a+1);Gc.indexOf(l)!==-1&&(s.nodeName=s.nodeName.substring(0,a),s.objectName=l)}if(s.propertyName===null||s.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return s}static findNode(e,i){if(i===void 0||i===""||i==="."||i===-1||i===e.name||i===e.uuid)return e;if(e.skeleton){let s=e.skeleton.getBoneByName(i);if(s!==void 0)return s}if(e.children){let s=function(l){for(let u=0;u<l.length;u++){let d=l[u];if(d.name===i||d.uuid===i)return d;let f=s(d.children);if(f)return f}return null},a=s(e.children);if(a)return a}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,i){e[i]=this.targetObject[this.propertyName]}_getValue_array(e,i){let s=this.resolvedProperty;for(let a=0,l=s.length;a!==l;++a)e[i++]=s[a]}_getValue_arrayElement(e,i){e[i]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,i){this.resolvedProperty.toArray(e,i)}_setValue_direct(e,i){this.targetObject[this.propertyName]=e[i]}_setValue_direct_setNeedsUpdate(e,i){this.targetObject[this.propertyName]=e[i],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,i){this.targetObject[this.propertyName]=e[i],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,i){let s=this.resolvedProperty;for(let a=0,l=s.length;a!==l;++a)s[a]=e[i++]}_setValue_array_setNeedsUpdate(e,i){let s=this.resolvedProperty;for(let a=0,l=s.length;a!==l;++a)s[a]=e[i++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,i){let s=this.resolvedProperty;for(let a=0,l=s.length;a!==l;++a)s[a]=e[i++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,i){this.resolvedProperty[this.propertyIndex]=e[i]}_setValue_arrayElement_setNeedsUpdate(e,i){this.resolvedProperty[this.propertyIndex]=e[i],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,i){this.resolvedProperty[this.propertyIndex]=e[i],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,i){this.resolvedProperty.fromArray(e,i)}_setValue_fromArray_setNeedsUpdate(e,i){this.resolvedProperty.fromArray(e,i),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,i){this.resolvedProperty.fromArray(e,i),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,i){this.bind(),this.getValue(e,i)}_setValue_unbound(e,i){this.bind(),this.setValue(e,i)}bind(){let e=this.node,i=this.parsedPath,s=i.objectName,a=i.propertyName,l=i.propertyIndex;if(e||(e=n.findNode(this.rootNode,i.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){we("PropertyBinding: No target node found for track: "+this.path+".");return}if(s){let p=i.objectIndex;switch(s){case"materials":if(!e.material){Me("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Me("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Me("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let _=0;_<e.length;_++)if(e[_].name===p){p=_;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Me("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Me("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[s]===void 0){Me("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[s]}if(p!==void 0){if(e[p]===void 0){Me("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[p]}}let u=e[a];if(u===void 0){let p=i.nodeName;Me("PropertyBinding: Trying to update property for track: "+p+"."+a+" but it wasn't found.",e);return}let d=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?d=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(d=this.Versioning.MatrixWorldNeedsUpdate);let f=this.BindingType.Direct;if(l!==void 0){if(a==="morphTargetInfluences"){if(!e.geometry){Me("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Me("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[l]!==void 0&&(l=e.morphTargetDictionary[l])}f=this.BindingType.ArrayElement,this.resolvedProperty=u,this.propertyIndex=l}else u.fromArray!==void 0&&u.toArray!==void 0?(f=this.BindingType.HasFromToArray,this.resolvedProperty=u):Array.isArray(u)?(f=this.BindingType.EntireArray,this.resolvedProperty=u):this.propertyName=a;this.getValue=this.GetterByBindingType[f],this.setValue=this.SetterByBindingTypeAndVersioning[f][d]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};fe.Composite=Di;fe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};fe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};fe.prototype.GetterByBindingType=[fe.prototype._getValue_direct,fe.prototype._getValue_array,fe.prototype._getValue_arrayElement,fe.prototype._getValue_toArray];fe.prototype.SetterByBindingTypeAndVersioning=[[fe.prototype._setValue_direct,fe.prototype._setValue_direct_setNeedsUpdate,fe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[fe.prototype._setValue_array,fe.prototype._setValue_array_setNeedsUpdate,fe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[fe.prototype._setValue_arrayElement,fe.prototype._setValue_arrayElement_setNeedsUpdate,fe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[fe.prototype._setValue_fromArray,fe.prototype._setValue_fromArray_setNeedsUpdate,fe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Z0=new Float32Array(1);var Ps=class n{static{n.prototype.isMatrix2=!0}constructor(e,i,s,a){this.elements=[1,0,0,1],e!==void 0&&this.set(e,i,s,a)}identity(){return this.set(1,0,0,1),this}fromArray(e,i=0){for(let s=0;s<4;s++)this.elements[s]=e[s+i];return this}set(e,i,s,a){let l=this.elements;return l[0]=e,l[2]=i,l[1]=s,l[3]=a,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?we("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");var Oc=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bc=`#ifdef USE_ALPHAHASH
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
#endif`,Uc=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zc=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,kc=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Xc=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Vc=`#ifdef USE_AOMAP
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
#endif`,Hc=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Wc=`#ifdef USE_BATCHING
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
#endif`,Yc=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Zc=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,qc=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Jc=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,jc=`#ifdef USE_IRIDESCENCE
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
#endif`,Kc=`#ifdef USE_BUMPMAP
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
#endif`,$c=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Qc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,eu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,tu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,nu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,iu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ru=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,su=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,ou=`#define PI 3.141592653589793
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
} // validated`,au=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,lu=`vec3 transformedNormal = objectNormal;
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
#endif`,cu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,uu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,fu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,du="gl_FragColor = linearToOutputTexel( gl_FragColor );",pu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,mu=`#ifdef USE_ENVMAP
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
#endif`,_u=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,gu=`#ifdef USE_ENVMAP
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
#endif`,yu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,xu=`#ifdef USE_ENVMAP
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
#endif`,Mu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,vu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Su=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,bu=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,wu=`#ifdef USE_GRADIENTMAP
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
}`,Eu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Au=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Tu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Pu=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Cu=`#ifdef USE_ENVMAP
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
#endif`,Fu=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Iu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ru=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Lu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Nu=`PhysicalMaterial material;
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
#endif`,Du=`uniform sampler2D dfgLUT;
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
}`,Gu=`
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
#endif`,Ou=`#if defined( RE_IndirectDiffuse )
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
#endif`,Bu=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Uu=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,zu=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ku=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xu=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vu=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Hu=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Wu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Yu=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Zu=`#if defined( USE_POINTS_UV )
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
#endif`,qu=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ju=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ju=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ku=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,$u=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qu=`#ifdef USE_MORPHTARGETS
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
#endif`,eh=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,th=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,nh=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ih=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,oh=`#ifdef USE_NORMALMAP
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
#endif`,ah=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,lh=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ch=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,uh=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,hh=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,fh=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,dh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ph=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,mh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_h=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,gh=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,yh=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,xh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Mh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,vh=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Sh=`float getShadowMask() {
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
}`,bh=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wh=`#ifdef USE_SKINNING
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
#endif`,Eh=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ah=`#ifdef USE_SKINNING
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
#endif`,Th=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ph=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ch=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Fh=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ih=`#ifdef USE_TRANSMISSION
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
#endif`,Rh=`#ifdef USE_TRANSMISSION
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
#endif`,Lh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Gh=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Oh=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Bh=`uniform sampler2D t2D;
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
}`,Uh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zh=`#ifdef ENVMAP_TYPE_CUBE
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
}`,kh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xh=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vh=`#include <common>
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
}`,Hh=`#if DEPTH_PACKING == 3200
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
}`,Wh=`#define DISTANCE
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
}`,Yh=`#define DISTANCE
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
}`,Zh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qh=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jh=`uniform float scale;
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
}`,jh=`uniform vec3 diffuse;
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
}`,Kh=`#include <common>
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
}`,$h=`uniform vec3 diffuse;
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
}`,Qh=`#define LAMBERT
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
}`,ef=`#define LAMBERT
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
}`,tf=`#define MATCAP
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
}`,nf=`#define MATCAP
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
}`,rf=`#define NORMAL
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
}`,sf=`#define NORMAL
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
}`,of=`#define PHONG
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
}`,af=`#define PHONG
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
}`,lf=`#define STANDARD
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
}`,cf=`#define STANDARD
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
}`,uf=`#define TOON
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
}`,hf=`#define TOON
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
}`,ff=`uniform float size;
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
}`,df=`uniform vec3 diffuse;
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
}`,pf=`#include <common>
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
}`,mf=`uniform vec3 color;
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
}`,_f=`uniform float rotation;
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
}`,gf=`uniform vec3 diffuse;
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
}`,K={alphahash_fragment:Oc,alphahash_pars_fragment:Bc,alphamap_fragment:Uc,alphamap_pars_fragment:zc,alphatest_fragment:kc,alphatest_pars_fragment:Xc,aomap_fragment:Vc,aomap_pars_fragment:Hc,batching_pars_vertex:Wc,batching_vertex:Yc,begin_vertex:Zc,beginnormal_vertex:qc,bsdfs:Jc,iridescence_fragment:jc,bumpmap_pars_fragment:Kc,clipping_planes_fragment:$c,clipping_planes_pars_fragment:Qc,clipping_planes_pars_vertex:eu,clipping_planes_vertex:tu,color_fragment:nu,color_pars_fragment:iu,color_pars_vertex:ru,color_vertex:su,common:ou,cube_uv_reflection_fragment:au,defaultnormal_vertex:lu,displacementmap_pars_vertex:cu,displacementmap_vertex:uu,emissivemap_fragment:hu,emissivemap_pars_fragment:fu,colorspace_fragment:du,colorspace_pars_fragment:pu,envmap_fragment:mu,envmap_common_pars_fragment:_u,envmap_pars_fragment:gu,envmap_pars_vertex:yu,envmap_physical_pars_fragment:Cu,envmap_vertex:xu,fog_vertex:Mu,fog_pars_vertex:vu,fog_fragment:Su,fog_pars_fragment:bu,gradientmap_pars_fragment:wu,lightmap_pars_fragment:Eu,lights_lambert_fragment:Au,lights_lambert_pars_fragment:Tu,lights_pars_begin:Pu,lights_toon_fragment:Fu,lights_toon_pars_fragment:Iu,lights_phong_fragment:Ru,lights_phong_pars_fragment:Lu,lights_physical_fragment:Nu,lights_physical_pars_fragment:Du,lights_fragment_begin:Gu,lights_fragment_maps:Ou,lights_fragment_end:Bu,lightprobes_pars_fragment:Uu,logdepthbuf_fragment:zu,logdepthbuf_pars_fragment:ku,logdepthbuf_pars_vertex:Xu,logdepthbuf_vertex:Vu,map_fragment:Hu,map_pars_fragment:Wu,map_particle_fragment:Yu,map_particle_pars_fragment:Zu,metalnessmap_fragment:qu,metalnessmap_pars_fragment:Ju,morphinstance_vertex:ju,morphcolor_vertex:Ku,morphnormal_vertex:$u,morphtarget_pars_vertex:Qu,morphtarget_vertex:eh,normal_fragment_begin:th,normal_fragment_maps:nh,normal_pars_fragment:ih,normal_pars_vertex:rh,normal_vertex:sh,normalmap_pars_fragment:oh,clearcoat_normal_fragment_begin:ah,clearcoat_normal_fragment_maps:lh,clearcoat_pars_fragment:ch,iridescence_pars_fragment:uh,opaque_fragment:hh,packing:fh,premultiplied_alpha_fragment:dh,project_vertex:ph,dithering_fragment:mh,dithering_pars_fragment:_h,roughnessmap_fragment:gh,roughnessmap_pars_fragment:yh,shadowmap_pars_fragment:xh,shadowmap_pars_vertex:Mh,shadowmap_vertex:vh,shadowmask_pars_fragment:Sh,skinbase_vertex:bh,skinning_pars_vertex:wh,skinning_vertex:Eh,skinnormal_vertex:Ah,specularmap_fragment:Th,specularmap_pars_fragment:Ph,tonemapping_fragment:Ch,tonemapping_pars_fragment:Fh,transmission_fragment:Ih,transmission_pars_fragment:Rh,uv_pars_fragment:Lh,uv_pars_vertex:Nh,uv_vertex:Dh,worldpos_vertex:Gh,background_vert:Oh,background_frag:Bh,backgroundCube_vert:Uh,backgroundCube_frag:zh,cube_vert:kh,cube_frag:Xh,depth_vert:Vh,depth_frag:Hh,distance_vert:Wh,distance_frag:Yh,equirect_vert:Zh,equirect_frag:qh,linedashed_vert:Jh,linedashed_frag:jh,meshbasic_vert:Kh,meshbasic_frag:$h,meshlambert_vert:Qh,meshlambert_frag:ef,meshmatcap_vert:tf,meshmatcap_frag:nf,meshnormal_vert:rf,meshnormal_frag:sf,meshphong_vert:of,meshphong_frag:af,meshphysical_vert:lf,meshphysical_frag:cf,meshtoon_vert:uf,meshtoon_frag:hf,points_vert:ff,points_frag:df,shadow_vert:pf,shadow_frag:mf,sprite_vert:_f,sprite_frag:gf},U={common:{diffuse:{value:new ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Y},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Y}},envmap:{envMap:{value:null},envMapRotation:{value:new Y},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Y}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Y}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Y},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Y},normalScale:{value:new Oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Y},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Y}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Y}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Y}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new H},probesMax:{value:new H},probesResolution:{value:new H}},points:{diffuse:{value:new ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0},uvTransform:{value:new Y}},sprite:{diffuse:{value:new ve(16777215)},opacity:{value:1},center:{value:new Oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Y},alphaMap:{value:null},alphaMapTransform:{value:new Y},alphaTest:{value:0}}},Ws={basic:{uniforms:Ae([U.common,U.specularmap,U.envmap,U.aomap,U.lightmap,U.fog]),vertexShader:K.meshbasic_vert,fragmentShader:K.meshbasic_frag},lambert:{uniforms:Ae([U.common,U.specularmap,U.envmap,U.aomap,U.lightmap,U.emissivemap,U.bumpmap,U.normalmap,U.displacementmap,U.fog,U.lights,{emissive:{value:new ve(0)},envMapIntensity:{value:1}}]),vertexShader:K.meshlambert_vert,fragmentShader:K.meshlambert_frag},phong:{uniforms:Ae([U.common,U.specularmap,U.envmap,U.aomap,U.lightmap,U.emissivemap,U.bumpmap,U.normalmap,U.displacementmap,U.fog,U.lights,{emissive:{value:new ve(0)},specular:{value:new ve(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:K.meshphong_vert,fragmentShader:K.meshphong_frag},standard:{uniforms:Ae([U.common,U.envmap,U.aomap,U.lightmap,U.emissivemap,U.bumpmap,U.normalmap,U.displacementmap,U.roughnessmap,U.metalnessmap,U.fog,U.lights,{emissive:{value:new ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:K.meshphysical_vert,fragmentShader:K.meshphysical_frag},toon:{uniforms:Ae([U.common,U.aomap,U.lightmap,U.emissivemap,U.bumpmap,U.normalmap,U.displacementmap,U.gradientmap,U.fog,U.lights,{emissive:{value:new ve(0)}}]),vertexShader:K.meshtoon_vert,fragmentShader:K.meshtoon_frag},matcap:{uniforms:Ae([U.common,U.bumpmap,U.normalmap,U.displacementmap,U.fog,{matcap:{value:null}}]),vertexShader:K.meshmatcap_vert,fragmentShader:K.meshmatcap_frag},points:{uniforms:Ae([U.points,U.fog]),vertexShader:K.points_vert,fragmentShader:K.points_frag},dashed:{uniforms:Ae([U.common,U.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:K.linedashed_vert,fragmentShader:K.linedashed_frag},depth:{uniforms:Ae([U.common,U.displacementmap]),vertexShader:K.depth_vert,fragmentShader:K.depth_frag},normal:{uniforms:Ae([U.common,U.bumpmap,U.normalmap,U.displacementmap,{opacity:{value:1}}]),vertexShader:K.meshnormal_vert,fragmentShader:K.meshnormal_frag},sprite:{uniforms:Ae([U.sprite,U.fog]),vertexShader:K.sprite_vert,fragmentShader:K.sprite_frag},background:{uniforms:{uvTransform:{value:new Y},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:K.background_vert,fragmentShader:K.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Y}},vertexShader:K.backgroundCube_vert,fragmentShader:K.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:K.cube_vert,fragmentShader:K.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:K.equirect_vert,fragmentShader:K.equirect_frag},distance:{uniforms:Ae([U.common,U.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:K.distance_vert,fragmentShader:K.distance_frag},shadow:{uniforms:Ae([U.lights,U.fog,{color:{value:new ve(0)},opacity:{value:1}}]),vertexShader:K.shadow_vert,fragmentShader:K.shadow_frag}};Ws.physical={uniforms:Ae([Ws.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Y},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Y},clearcoatNormalScale:{value:new Oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Y},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Y},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Y},sheen:{value:0},sheenColor:{value:new ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Y},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Y},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Y},transmissionSamplerSize:{value:new Oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Y},attenuationDistance:{value:0},attenuationColor:{value:new ve(0)},specularColor:{value:new ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Y},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Y},anisotropyVector:{value:new Oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Y}}]),vertexShader:K.meshphysical_vert,fragmentShader:K.meshphysical_frag};var yf=new Y;yf.set(-1,0,0,0,1,0,0,0,1);var I_={[Gi]:"LINEAR_TONE_MAPPING",[Oi]:"REINHARD_TONE_MAPPING",[Bi]:"CINEON_TONE_MAPPING",[Ui]:"ACES_FILMIC_TONE_MAPPING",[ki]:"AGX_TONE_MAPPING",[Xi]:"NEUTRAL_TONE_MAPPING",[zi]:"CUSTOM_TONE_MAPPING"};var R_=new Float32Array(16),L_=new Float32Array(9),N_=new Float32Array(4);var D_={[Gi]:"Linear",[Oi]:"Reinhard",[Bi]:"Cineon",[Ui]:"ACESFilmic",[ki]:"AgX",[Xi]:"Neutral",[zi]:"Custom"};var G_={[Cs]:"SHADOWMAP_TYPE_PCF",[Fs]:"SHADOWMAP_TYPE_VSM"};var O_={[Ds]:"ENVMAP_TYPE_CUBE",[Vi]:"ENVMAP_TYPE_CUBE",[Gs]:"ENVMAP_TYPE_CUBE_UV"};var B_={[Vi]:"ENVMAP_MODE_REFRACTION"};var U_={[Is]:"ENVMAP_BLENDING_MULTIPLY",[Rs]:"ENVMAP_BLENDING_MIX",[Ls]:"ENVMAP_BLENDING_ADD"};var xf=new Y;xf.set(-1,0,0,0,1,0,0,0,1);var z_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);function qi(n){let e=n.reduce((y,x)=>y+x.triangles.length/3,0),i=new DataView(new ArrayBuffer(84+e*50));i.setUint32(80,e,!0);let s=new H,a=new H,l=new H,u=new H,d=new H,f=84;function p(y){i.setFloat32(f,y.x,!0),i.setFloat32(f+4,y.y,!0),i.setFloat32(f+8,y.z,!0),f+=12}function _(y,x,M){let v=M*3;return y.set(Math.fround(x[v])+0,Math.fround(x[v+1])+0,Math.fround(x[v+2])+0)}for(let{vertices:y,triangles:x}of n)for(let M=0;M<x.length;M+=3)_(s,y,x[M]),_(a,y,x[M+1]),_(l,y,x[M+2]),u.subVectors(l,a).cross(d.subVectors(s,a)).normalize().normalize(),p(u),p(s),p(a),p(l),f+=2;return i}async function Ys(n,e){let i=[];for(let[s,a]of e){let l=await mn(n[s]);l&&i.push([l,a])}return{data:qi(n),proofs:i}}var vf=()=>({version:1,printed:[],numbers:[],guide:null}),Q_=vf();var Zs=()=>({side:"right",heights:!1,target:null}),ig={version:1,layout:Zs(),individual:Zs()};var qs={supportMode:"linked",sideLevels:{},protectedRegions:[],segmented:!1,segmentHeight:30,segmentWebLines:2,observations:[]};var Js={rootMinThickness:1.2,minBedArea:25,contactOverrides:[],manualContacts:null,columnOrigins:[],heightLocks:[]};var Eg=Object.freeze({...Js,...qs,followSource:!0,supportLayout:"individual",branchDiameter:3,branchRootDiameter:4,direction:0,gap:6.1,pitch:19,tabWidth:.86,tabHeight:.64,disableAutoSupport:!0,sizing:"manual",material:"PETG",nozzleDiameter:.6,lineWidth:.66,layerHeight:.24,lines:2,layers:3,removal:"plain",toolClearance:3,wallStyle:"solid",bed:[180,180,180],bedOrigin:"center",protectedFaces:[],supportSizing:"manual",wallThickness:1.8,wallLines:3,footThickness:.84,footLayers:4,footWidth:3.55,braceThickness:2.8,braceLines:4,rootExtra:0,sides:2,heightMode:"uniform",toolCheck:!1,toolJawWidth:.8,toolJawThickness:1.2,toolOpening:2,toolReach:20,preferredContacts:[],wallMode:"straight",contourStep:6,cutOffset:.6,stageGapLimit:30});var bf={"z+":new ye,"z-":new ye().makeRotationX(Math.PI),"x+":new ye().makeRotationY(-Math.PI/2),"x-":new ye().makeRotationY(Math.PI/2),"y+":new ye().makeRotationX(Math.PI/2),"y-":new ye().makeRotationX(-Math.PI/2)};for(let n of Object.values(bf))n.elements=n.elements.map(Math.round);var Vg=new ye().set(0,-1,0,0,1,0,0,0,0,0,1,0,0,0,0,1),Hg=new ye;var N1=64*1024*1024;var W1=8*1024*1024;function Ji(n){return String(n).replace(/[０-９．＋－＊／（）]/g,e=>String.fromCharCode(e.charCodeAt(0)-65248)).replace(/[×✕]/g,"*").replace(/÷/g,"/").replace(/[−–]/g,"-")}var Ef=/^[\p{L}_][\p{L}\p{N}_]{0,31}$/u;function En(n){if(n!=null&&(typeof n!="object"||Array.isArray(n)))throw Error("\u540D\u524D\u4ED8\u304D\u5BF8\u6CD5\u306E\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059");let e=Object.entries(n||{});if(e.length>64)throw Error("\u540D\u524D\u4ED8\u304D\u5BF8\u6CD5\u306F64\u500B\u307E\u3067\u767B\u9332\u3067\u304D\u307E\u3059");let i=Object.create(null);for(let[s,a]of e){if(!Ef.test(s))throw Error("\u5BF8\u6CD5\u540D\u306F\u6587\u5B57\u307E\u305F\u306F _ \u3067\u59CB\u3081\u300132\u6587\u5B57\u4EE5\u5185\u306B\u3057\u3066\u304F\u3060\u3055\u3044");if(!Number.isFinite(a)||Math.abs(a)>1e4)throw Error("\u5BF8\u6CD5\u300C"+s+"\u300D\u306F -10000\u301C10000 mm \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");i[s]=a}return i}function Qs(n={}){if(!n||typeof n!="object"||Array.isArray(n)||Object.keys(n).length>64)throw Error("\u5BF8\u6CD5\u306E\u5F0F\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=Object.create(null);for(let[i,s]of Object.entries(n)){if(En({[i]:0}),typeof s!="string"||!s.trim()||s.length>256)throw Error("\u5BF8\u6CD5\u300C"+i+"\u300D\u306E\u5F0F\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");e[i]=Ji(s).trim().replace(/^=/,"").trim()}return e}var Tf=Fr(eo(),1);function ji(n){return n.frame?Object.fromEntries(["u","v","n"].map(e=>[e,new H(...n.frame[e])])):n.plane==="XZ"?{u:new H(1,0,0),v:new H(0,0,-1),n:new H(0,1,0)}:n.plane==="YZ"?{u:new H(0,0,-1),v:new H(0,1,0),n:new H(1,0,0)}:{u:new H(1,0,0),v:new H(0,1,0),n:new H(0,0,1)}}function Tn(n){if(!n||["u","v","n"].some(a=>!Array.isArray(n[a])||n[a].length!==3||n[a].some(l=>!Number.isFinite(l))))throw Error("\u4F5C\u56F3\u5E73\u9762\u304C\u4E0D\u6B63\u3067\u3059");let{u:e,v:i,n:s}=ji({frame:n});if([e,i,s].some(a=>Math.abs(a.length()-1)>1e-5)||e.clone().cross(i).distanceTo(s)>1e-5)throw Error("\u4F5C\u56F3\u5E73\u9762\u306E\u8EF8\u304C\u4E0D\u6B63\u3067\u3059")}var Zt=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&Math.abs(e)<=1e6);function Pf(n){if(!n||!Zt(n.origin))throw Error("\u57FA\u6E96\u9762\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return Tn(n),{origin:[...n.origin],...Object.fromEntries(["u","v","n"].map(e=>[e,[...n[e]]]))}}function Cf(n){if(n.kind==="extrusion"&&["cut","join"].includes(n.operation)&&["circle","rect"].includes(n.profile)&&["XY","XZ","YZ","CUSTOM"].includes(n.plane)&&!n.region&&!n.barrier&&!n.untilSolid&&!n.faceBatch&&!n.throughAll&&!n.endPlane&&!n.gridExtentPlane&&!n.targetBodies?.length&&!n.targetAllBodies&&!n.cutAllBodies&&!n.machiningSuppressed){if(!Zt([n.x,n.y,n.z])||!Number.isFinite(n.depth)||!n.target)throw Error("\u62BC\u3057\u51FA\u3057\u306E\u4F4D\u7F6E\u30FB\u8DDD\u96E2\u30FB\u5BFE\u8C61\u304C\u4E0D\u6B63\u3067\u3059\u3002");n.frame&&Tn(n.frame);let i=structuredClone(n);for(let s of["cadResult","dimensionLinks","sourceSketchIds","sketchConstraints","bodyNames","bodyColors","bodyAppearance","bodyFaceColors"])delete i[s];return{kind:"extrusion",feature:i}}let e=n.kind==="cadop"&&n.spec;if(e&&["fillet","chamfer","shell"].includes(e.type)&&!e.face&&!e.targets?.length&&!e.partialMode&&!e.suppressed&&!n.machiningSuppressed){let i=structuredClone(e);if(i.edges?.some(s=>s.bodyId&&s.bodyId!==i.target)||i.faces?.some(s=>s.bodyId&&s.bodyId!==i.target))throw Error("\u8907\u6570\u90E8\u54C1\u306B\u307E\u305F\u304C\u308B\u5DE5\u7A0B\u306F\u767B\u9332\u3067\u304D\u307E\u305B\u3093\u3002");for(let s of[...i.edges||[],...i.faces||[]]){if(!Zt(s.point))throw Error("\u52A0\u5DE5\u53C2\u7167\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(s.normal&&!Zt(s.normal))throw Error("\u52A0\u5DE5\u53C2\u7167\u306E\u5411\u304D\u304C\u4E0D\u6B63\u3067\u3059\u3002")}return{kind:"cadop",spec:i}}throw Error("\u3053\u306E\u5DE5\u7A0B\u306F\u624B\u9806\u767B\u9332\u306E\u5BFE\u8C61\u5916\u3067\u3059\u3002\u56FA\u5B9A\u8DDD\u96E2\u306E\u5186\u30FB\u9577\u65B9\u5F62\u306E\u5207\u308A\u53D6\u308A\u30FB\u7D50\u5408\uFF08\u7A74\u30FB\u5EA7\u3050\u308A\u3092\u542B\u3080\uFF09\u3001\u8FBA\u6307\u5B9A\u307E\u305F\u306F\u5168\u8FBA\u306E\u9762\u53D6\u308A\u30FB\u30D5\u30A3\u30EC\u30C3\u30C8\u3001\u30B7\u30A7\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002")}function to(n){if(!n||typeof n.id!="string"||!n.id||n.id.length>100||typeof n.name!="string"||!n.name.trim()||n.name.length>60||!Zt(n.origin)||!Array.isArray(n.steps)||!n.steps.length||n.steps.length>12)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.steps.map(i=>Cf(i.kind==="extrusion"?i.feature:{kind:"cadop",spec:i.spec}));if(JSON.stringify(e).length>1e5)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u30C7\u30FC\u30BF\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002");return{id:n.id,name:n.name.trim(),origin:[...n.origin],...n.frame?{frame:Pf(n.frame)}:{},steps:e}}function Ff(n={}){if(n??={},typeof n!="object"||Array.isArray(n))throw Error("\u8A2D\u8A08\u8A2D\u5B9A\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.recipes??[];if(!Array.isArray(e)||e.length>30)throw Error("\u52A0\u5DE5\u624B\u9806\u306F30\u4EF6\u307E\u3067\u3067\u3059\u3002");let i={version:1,dimensionRules:Qs(n.dimensionRules??{}),recipes:e.map(to)};if(new Set(i.recipes.map(s=>s.id)).size!==e.length)throw Error("\u52A0\u5DE5\u624B\u9806\u306E\u8B58\u5225\u5B50\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059\u3002");return i}var xy=Ff();var Sd=Fr(Zo(),1);var mr="transparent",Ad="#f0f4f8";var qo=mr+":";var Ct=n=>typeof n=="string"&&(n===mr||n.startsWith(qo)),Ft=n=>n===mr?Ad:Ct(n)?n.slice(qo.length):n;var Bn=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&Math.abs(e)<=1e9);function Jo(n){if(n!=null){if(!["face","edge"].includes(n.kind)||!Bn(n.relative)||!Bn(n.point)||!Array.isArray(n.frame)||n.frame.length!==16||!n.frame.every(Number.isFinite))throw Error("\u30E1\u30E2\u306E\u9762\u30FB\u8FBA\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.kind==="face"&&(!n.face?.ranges?.length||n.face.ranges.length>1e4||n.face.ranges.some(e=>!Number.isInteger(e.start)||!Number.isInteger(e.count)||e.start<0||e.start%3||e.count<=0||e.count%3)||typeof n.face.fingerprint!="string"))throw Error("\u30E1\u30E2\u306E\u9762\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(n.kind==="edge"&&(!Bn(n.start)||!Bn(n.end)||!Number.isFinite(n.fraction)||n.fraction<0||n.fraction>1))throw Error("\u30E1\u30E2\u306E\u8FBA\u306E\u53C2\u7167\u304C\u4E0D\u6B63\u3067\u3059\u3002");if(JSON.stringify(n).length>3e5)throw Error("\u30E1\u30E2\u306E\u53C2\u7167\u304C\u5927\u304D\u3059\u304E\u307E\u3059\u3002");return structuredClone(n)}}var tn=(n,e,i)=>{if(typeof n!="string"||!n.trim()||n.length>e)throw Error(i+"\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return n.trim()},Id=n=>Array.isArray(n)&&n.length===3&&n.every(e=>Number.isFinite(e)&&e>=0&&e<=1);function Rd(n={}){if(n??={},typeof n!="object"||Array.isArray(n))throw Error("\u5BF8\u6CD5\u30BB\u30C3\u30C8\u30FB\u30E1\u30E2\u306E\u4FDD\u5B58\u30C7\u30FC\u30BF\u304C\u4E0D\u6B63\u3067\u3059\u3002");let e=n.dimensionSets||[],i=n.notes||[];if(!Array.isArray(e)||e.length>40||!Array.isArray(i)||i.length>100)throw Error("\u5BF8\u6CD5\u30BB\u30C3\u30C8\u306F40\u4EF6\u3001\u4FEE\u6B63\u30E1\u30E2\u306F100\u4EF6\u307E\u3067\u3067\u3059\u3002");let s={version:1,dimensionSets:e.map(a=>({id:tn(a.id,100,"\u8B58\u5225\u5B50"),name:tn(a.name,60,"\u30BB\u30C3\u30C8\u540D"),values:En(a.values)})),notes:i.map(a=>{if(!Id(a.anchor))throw Error("\u30E1\u30E2\u306E\u4F4D\u7F6E\u304C\u4E0D\u6B63\u3067\u3059\u3002");return{id:tn(a.id,100,"\u8B58\u5225\u5B50"),bodyId:tn(a.bodyId,160,"\u90E8\u54C1"),text:tn(a.text,500,"\u30E1\u30E2"),anchor:[...a.anchor],...a.attachment?{attachment:Jo(a.attachment)}:{},done:a.done===!0,includeAI:a.includeAI!==!1}})};for(let a of[s.dimensionSets,s.notes])if(new Set(a.map(l=>l.id)).size!==a.length)throw Error("\u8B58\u5225\u5B50\u304C\u91CD\u8907\u3057\u3066\u3044\u307E\u3059\u3002");return s}var cM=Rd();var _r=(n,e,i=15e3)=>[...new Set(Array.isArray(n)?n.filter(s=>typeof s=="string"&&e(s)):[])].slice(0,i),jo=n=>n.length>0&&n.length<=160,Ko=n=>/^(body|sketch):.{1,160}$/u.test(n);function $o(n={},e=[]){let i=new Set,s=new Set,a=[];for(let l of(Array.isArray(n?.folders)?n.folders:[]).slice(0,100)){if(!l||typeof l.id!="string"||!jo(l.id)||s.has(l.id)||typeof l.name!="string"||!l.name.trim()||l.name.length>60)continue;s.add(l.id);let u=_r(l.entries,Ko).filter(d=>i.has(d)?!1:(i.add(d),!0));a.push({id:l.id,name:l.name.trim(),entries:u})}return{version:1,excludedExportBodies:_r(n?.excludedExportBodies??e,jo),locked:_r(n?.locked,Ko),folders:a}}var mM={version:1,views:[],hiddenBodies:[],parts:$o(),requirements:{bodyCount:null,minSize:[null,null,null],maxSize:[null,null,null],preserveExisting:!1,autoRepair:!0,maxRepairs:2}};var gr={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]},vM={XY:gr.Z,XZ:gr.Y,YZ:gr.X};var yr=()=>({version:1,printer:"A1 mini",material:"PETG",nozzleDiameter:.6,layerHeight:.24,minWall:1.2,clearance:.3,bed:[180,180,180]});function zn(n){let e={...yr(),...n};for(let[i,s,a]of[["nozzleDiameter",.1,3],["layerHeight",.02,2],["minWall",.1,20],["clearance",0,5]])if(e[i]==null&&(e[i]=i==="layerHeight"?Math.min(.24,e.nozzleDiameter):yr()[i]),!Number.isFinite(e[i])||e[i]<s||e[i]>a)throw Error("\u5370\u5237\u6761\u4EF6\u306E\u6570\u5024\u304C\u7BC4\u56F2\u5916\u3067\u3059\uFF1A"+i);if(e.layerHeight>e.nozzleDiameter||!Array.isArray(e.bed)||e.bed.length!==3||e.bed.some(i=>!Number.isFinite(i)||i<20||i>2e3)||typeof e.printer!="string"||e.printer.length>80||typeof e.material!="string"||!e.material.trim()||e.material.length>40)throw Error("\u5370\u5237\u6761\u4EF6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");return{version:1,printer:e.printer,material:e.material,nozzleDiameter:e.nozzleDiameter,layerHeight:e.layerHeight,minWall:e.minWall,clearance:e.clearance,bed:[...e.bed]}}var Gd=yr();var xr=(n=!1)=>{typeof window<"u"&&window.dispatchEvent(new CustomEvent("forma-project-settings",{detail:{profile:Qo(),restoring:n}}))},Qo=()=>structuredClone(Gd);var Od=!1;for(let n of["forma-rib-calibration","forma-rib-presets","forma-rib-trials"])globalThis.addEventListener?.(n,()=>{Od||xr(!1)});globalThis.addEventListener?.("forma-rib-search-changed",()=>xr(!1));globalThis.addEventListener?.("forma-rib-view-changed",()=>xr(!1));var Bd='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>',Ud='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',sa="3D/3dmodel.model",oa=new Uint8Array(0);function*Mr(n){let e=new TextEncoder,i=new Uint8Array(256*1024),s=0,a="";for(let l of n){if(l instanceof Uint8Array){s&&(yield i.subarray(0,s),s=0),a&&(yield e.encode(a),a=""),yield l;continue}if(a+=l,!(a.length<32768))for(;a.length;){let{read:u,written:d}=e.encodeInto(a,i.subarray(s));s+=d,a=a.slice(u),(a.length||s===i.length)&&(yield i.subarray(0,s),s=0)}}s&&(yield i.subarray(0,s)),a&&(yield e.encode(a))}function zd(n){let e=[],i=0,s=new hn((l,u)=>{if(l)throw l;e.push(u),i+=u.length});function a(l,u){let d=new $n(l,{level:6});s.add(d),d.push(u instanceof Uint8Array?u:un(u),!0)}return a("[Content_Types].xml",Bd),a("_rels/.rels",Ud),s.add(n),(l,u=!1)=>{for(let[p,_]of Object.entries(l))a(p,_);if(s.end(),u)return new Blob(e,{type:"model/3mf"});let d=new Uint8Array(i),f=0;for(let p of e)d.set(p,f),f+=p.length;return d}}async function aa(n,e={},i=()=>!0,s=!1){let a=()=>{if(!i())throw Error("\u30E2\u30C7\u30EB\u304C\u5909\u66F4\u3055\u308C\u305F\u305F\u30813MF\u51FA\u529B\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002")};a();let l;try{l=new CompressionStream("deflate-raw")}catch{}let u=l?new pt(sa):new $n(sa,{level:6}),d=l?.writable.getWriter(),f;d&&(u.compression=8,u.process=(x,M)=>{f=M?d.close():d.write(x.slice())});let p=zd(u);async function _(){let x=performance.now();try{for(let M of Mr(n()))typeof window<"u"&&performance.now()-x>=32&&(await new Promise(v=>setTimeout(v,0)),x=performance.now()),a(),u.push(M,!1),d&&await f;u.push(oa,!0),d&&await f}catch(M){throw d&&await d.abort(M).catch(()=>{}),M}}let y=l?.readable.pipeTo(new WritableStream({write(x){u.ondata(null,x,!1)},close(){u.ondata(null,oa,!0)}}));return await Promise.all([_(),y]),a(),p(e,s)}var nn=n=>String(n).replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[e]);var la={source:"Bambu Studio installed factory profiles; A1 mini, Generic PLA/PETG",variants:{"PLA-0.4":{project:{name:"0.20mm Standard @BBL A1M",from:"system",nozzle_diameter:["0.4"],printer_variant:"0.4",auxiliary_fan:"0",apply_top_surface_compensation:"0",fan_direction:"undefine",best_object_pos:"0.7x0.5",default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_print_profile:"0.20mm Standard @BBL A1M",deretraction_speed:["30"],extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_clearance_dist_to_rod:"56.5",extruder_colour:["#018001"],enable_long_retraction_when_cut:"2",enable_pre_heating:"0",extruder_offset:["0x0"],gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",extruder_max_nozzle_count:["1"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],long_retractions_when_cut:["0"],machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_x:["20000","20000"],machine_max_acceleration_y:["20000","20000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_prepare_compensation_time:"260",machine_switch_extruder_time:"0",machine_unload_filament_time:"34",machine_hotend_change_time:"0",master_extruder_id:"1",max_layer_height:["0.28"],min_layer_height:["0.08"],nozzle_height:"4.76",nozzle_flush_dataset:["0"],printable_height:"180",printer_settings_id:"Bambu Lab A1 mini 0.4 nozzle",printer_structure:"i3",printer_technology:"FFF",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["0.8"],retraction_minimum_travel:["1"],retraction_speed:["30"],scan_first_layer:"0",silent_mode:"0",single_extruder_multi_material:"1",support_air_filtration:"0",support_cooling_filter:"0",cooling_filter_enabled:"0",auto_disable_filter_on_overheat:"0",support_chamber_temp_control:"0",support_object_skip_flush:"0",wipe:["1"],wrapping_exclude_area:[],z_hop:["0.4"],upward_compatible_machine:["Bambu Lab P1S 0.4 nozzle","Bambu Lab P1P 0.4 nozzle","Bambu Lab X1 0.4 nozzle","Bambu Lab X1 Carbon 0.4 nozzle","Bambu Lab X1E 0.4 nozzle","Bambu Lab A1 0.4 nozzle","Bambu Lab H2D 0.4 nozzle","Bambu Lab H2D Pro 0.4 nozzle","Bambu Lab H2S 0.4 nozzle","Bambu Lab P2S 0.4 nozzle","Bambu Lab H2C 0.4 nozzle"],machine_start_gcode:`;===== machine: A1 mini =========================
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
{endif}`,filament_type:"PETG",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"70",hot_plate_temp_initial_layer:"70",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"255",nozzle_temperature_initial_layer:"255",nozzle_temperature_range_high:"270",nozzle_temperature_range_low:"220",overhang_fan_speed:"90",overhang_fan_threshold:"10%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"12",slow_down_min_speed:"20",supertack_plate_temp:"70",supertack_plate_temp_initial_layer:"70",temperature_vitrification:"70",textured_plate_temp:"70",textured_plate_temp_initial_layer:"70",volumetric_speed_coefficients:"0 0 0 0 0 0"}}}};var It={project:{accel_to_decel_enable:"0",accel_to_decel_factor:"50%",apply_scarf_seam_on_circles:"1",apply_top_surface_compensation:"0",auto_disable_filter_on_overheat:"0",auxiliary_fan:"0",avoid_crossing_wall_includes_support:"0",bed_custom_model:"",bed_custom_texture:"",bed_exclude_area:[],bed_temperature_formula:"by_first_filament",before_layer_change_gcode:"",best_object_pos:"0.7,0.5",bottom_color_penetration_layers:"4",bottom_shell_layers:"4",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_angle:"0",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["50"],brim_object_gap:"0.1",brim_type:"auto_brim",brim_width:"5",change_filament_gcode:`;===== A1mini 20251031 =====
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
{endif}`,filament_type:"PLA",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"60",hot_plate_temp_initial_layer:"60",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"220",nozzle_temperature_initial_layer:"220",nozzle_temperature_range_high:"240",nozzle_temperature_range_low:"190",overhang_fan_speed:"100",overhang_fan_threshold:"50%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"8",slow_down_min_speed:"20",supertack_plate_temp:"45",supertack_plate_temp_initial_layer:"45",temperature_vitrification:"45",textured_plate_temp:"65",textured_plate_temp_initial_layer:"65",volumetric_speed_coefficients:"0 0 0 0 0 0"}};function ca(n,e,i){let s=n.length;if(s>32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let a=e?zn(e):null,l=a?la.variants[a.material+"-"+a.nozzleDiameter]:null;if(a&&(!l||!/^(Bambu Lab )?A1 mini$/i.test(a.printer)||a.bed.some(_=>_!==180)))throw Error("Bambu\u5C02\u75283MF\u306FA1 mini\u30FBPLA/PETG\u30FB0.4/0.6 mm\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002\u4ED6\u306E\u6761\u4EF6\u306F\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u51FA\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let u={...It.project,...l?.project};s>1&&(u.wipe_tower_x=["10"],u.wipe_tower_y=["8"]),l&&(u.print_compatible_printers=[l.project.printer_settings_id]);for(let[_,y]of Object.entries({...It.filament,...l?.filament}))u[_]=Array(s).fill(y);if(a?.material==="PETG"&&u.curr_bed_type==="Cool Plate"&&Number(u.cool_plate_temp[0])===0){u.curr_bed_type="Textured PEI Plate";for(let _ of["textured_plate_temp","textured_plate_temp_initial_layer"])u[_]=u[_].map(y=>String(Math.min(Number(y),65)))}for(let _ of["inherits_group","different_settings_to_system"]){let[y,x,M]=It.project[_];u[_]=[y,...Array(s).fill(x),M]}u.filament_colour=n,u.default_filament_colour=n,u.filament_self_index=n.map((_,y)=>String(y+1));let[d,f]=It.project.flush_volumes_vector;u.flush_volumes_vector=n.flatMap(()=>[d,f]);let p=It.project.flush_volumes_matrix[1];if(u.flush_volumes_matrix=n.flatMap((_,y)=>n.map((x,M)=>y===M?"0":p)),a){let _=Number(u.min_layer_height?.[0]||.02),y=Number(u.max_layer_height?.[0]||a.nozzleDiameter);if(a.layerHeight<_||a.layerHeight>y)throw Error("\u3053\u306E\u30CE\u30BA\u30EB\u306E\u7A4D\u5C64\u30D4\u30C3\u30C1\u306F "+_+"\u301C"+y+" mm\u3067\u3059\u3002\u5370\u5237\u6761\u4EF6\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let x={layer_height:String(a.layerHeight),wall_loops:String(Math.max(2,Math.ceil(a.minWall/a.nozzleDiameter)))};typeof i=="boolean"&&(x.enable_support=i?"1":"0",i&&Object.assign(x,{support_type:"normal(auto)",support_style:"snug",brim_type:"outer_only",brim_width:"3"}));let M=Object.keys(x).filter(E=>u[E]!==x[E]);Object.assign(u,x);let v=["textured_plate_temp","textured_plate_temp_initial_layer"].filter(E=>u[E]?.[0]!==void 0&&u[E][0]!==l.filament[E]).join(";"),w={"Generic PETG @BBL A1M":"GFG99","Generic PLA @BBL A1M":"GFL99"}[l.filament.filament_settings_id];w&&(u.filament_ids=Array(s).fill(w)),u.inherits_group=Array(s+2).fill(""),u.different_settings_to_system=[M.join(";"),...Array(s).fill(v),""]}return u}async function ua(n){if(!n)return null;if(Array.isArray(n)){if(n.length<256||!n.every(Number.isFinite))return["array",n];n=Float64Array.from(n)}return ArrayBuffer.isView(n)?[n.constructor.name,n.byteLength,await De(n)]:["other",n]}async function kn(n,e={}){let i=!n.brep&&(e.binaryStl||e.format==="indexed-3mf")?await mn(n):null;return{key:i?await De(JSON.stringify({engine:4,...e,id:n.id,shared:i,colors:n.colors,color:n.color})):await Vd(n,e),shared:i}}async function Vd(n,e={}){let i=await ua(n.vertices),s=await ua(n.triangles),a=n.brep?await De(n.brep):null;return De(JSON.stringify({engine:3,...e,id:n.id,brep:a,vertices:i,triangles:s,colors:n.colors,color:n.color}))}function Hd(n,e){let i=new Set,s=0;function a(l){if(typeof l=="string"){s+=16+l.length*2;return}if(!(l===null||typeof l!="object")&&!i.has(l)){if(i.add(l),s+=64,ArrayBuffer.isView(l)){a(l.buffer);return}if(l instanceof ArrayBuffer){s+=l.byteLength;return}if(Array.isArray(l)){s+=l.length*8;for(let u=0;u<l.length&&s<=e;u++)typeof l[u]!="number"&&a(l[u])}else for(let u of Object.keys(l)){if(s+=16+u.length*2,s>e)return;a(l[u])}}}return a(n),s}var rn=class{constructor(e=64*1024*1024,i=96){this.maxEntries=Math.max(1,i),this.maxBytes=e,this.entries=new Map,this.bytes=0,this.checks=e>=1024*1024?new Map:null}get(e){let i=this.entries.get(e);return i?(this.entries.delete(e),this.entries.set(e,i),structuredClone(i.value)):null}set(e,i){let s=Hd(i,this.maxBytes);if(!(s>this.maxBytes)){for(this.delete(e);this.bytes+s>this.maxBytes||this.entries.size>=this.maxEntries;)this.delete(this.entries.keys().next().value);this.entries.set(e,{value:structuredClone(i),bytes:s}),this.bytes+=s}}delete(e){let i=this.entries.get(e);i&&(this.bytes-=i.bytes,this.entries.delete(e))}clear(){this.entries.clear(),this.bytes=0,this.checks?.clear()}},Wd=new rn;var Pb=Object.freeze({purpose:"thread-display",version:1,tolerance:.1,angularTolerance:.35}),Cb=Object.freeze({tolerance:.02,angularTolerance:.12});function vr(n,{verifiedVolume:e,confirmed:i,removedFace:s}={}){let a=n?.vertices,l=n?.triangles,u=Array.isArray(a)||a instanceof Float64Array||a instanceof Float32Array,d=Array.isArray(l)||l instanceof Uint32Array||l instanceof Uint16Array||l instanceof Uint8Array;if(!u||!d||!a.length||a.length%3||!l.length||l.length%3)throw Error("3MF\u306E\u5F62\u72B6\u30C7\u30FC\u30BF\u304C\u4E0D\u5B8C\u5168\u3067\u3059");if(l.length/3>4e5)throw Error("3MF\u306E\u4E09\u89D2\u5F62\u6570\u304C\u691C\u67FB\u306E\u4E0A\u9650\u3092\u8D85\u3048\u3066\u3044\u307E\u3059");let f=Ut(a);if(!f)throw Error("3MF\u306E\u9802\u70B9\u5EA7\u6A19\u304C\u4E0D\u6B63\u3067\u3059");let{points:p,map:_}=f,y=new Array(l.length),x=n.colors?[]:null,M=0;for(let L=0;L<l.length;L+=3){let N=l[L],I=l[L+1],G=l[L+2];if(!Ye(N,_.length)||!Ye(I,_.length)||!Ye(G,_.length))throw Error("3MF\u306E\u4E09\u89D2\u5F62\u306E\u53C2\u7167\u5148\u304C\u4E0D\u6B63\u3067\u3059");let z=_[N],k=_[I],W=_[G];if(zt(p,z,k,W)){s?.(L/3);continue}y[M++]=z,y[M++]=k,y[M++]=W,x?.push(n.colors[L/3])}y.length=M;let v={vertices:p,triangles:y,...x?{colors:x}:{}},w=M===l.length;if(cs(p,y,w?e:null,w?i:null))return{mesh:v};let E=new it(y.length);for(let L=0;L<y.length;L+=3){let N=y[L],I=y[L+1],G=y[L+2];E.add(N,I),E.add(I,G),E.add(G,N)}let T=!1,P=!0;for(let L=0;L<E.size;L++)E.count[L]===2&&E.sign[L]===0||(T=!0,(E.count[L]<=2||E.sign[L]!==0)&&(P=!1));if(!y.length||T){let L=Error("3MF\u306E\u9762\u306E\u63A5\u7D9A\u306B\u554F\u984C\u304C\u3042\u308B\u305F\u3081\u51FA\u529B\u3092\u4E2D\u6B62\u3057\u307E\u3057\u305F\u3002\u5F62\u72B6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044");return T&&P&&(L.code="coincident-support-edges"),{mesh:v,error:L}}let F=kt({vertices:p,triangles:y},{edgeBuffer:E});return!F.ok||F.removedDegenerate?{mesh:v,audit:F,error:Error("3MF\u306E\u5F62\u72B6\u3092\u30B9\u30E9\u30A4\u30B5\u30FC\u306E\u7CBE\u5EA6\u3067\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3002\u5F62\u72B6\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044")}:{mesh:v}}var ha=globalThis.navigator?.deviceMemory??4,fa=new rn((ha>=8?64:ha>=4?32:8)*1024*1024,384);function da(n){let e=new Array(n.length);for(let i=0;i<e.length;i++)e[i]=n[i];return e}function Yd({vertices:n,triangles:e,removed:i},s){let a={vertices:da(n),triangles:da(e)};if(s){let l=a.colors=new Array(e.length/3);for(let u=0,d=0;u<l.length;u++){for(;d<i.length&&i[d]===u+d;)d++;l[u]=s[u+d]}}return{mesh:a}}async function Sr(n,e,i){let s=0,a=0,l=0,u=[],d=[];for(let f of n)try{let{vertices:p,triangles:_,colors:y}=f,{key:x,shared:M}=e&&globalThis.crypto?.subtle?await kn({vertices:p,triangles:_,colors:y},{format:"indexed-3mf"}):{},v=M&&fa.get(M);if(v){l++,v.paint===x?s++:v.volume&&i?.get(M)===v.volume&&a++,u.push(Yd(v,y)),v.volume&&d.push([M,v.volume]);continue}let w,E=[],T=vr(f,{verifiedVolume:M&&i?.get(M),removedFace:M?P=>E.push(P):void 0,confirmed(P,F){M&&(w=P,d.push([M,P]),F&&a++)}});if(T.error)T.error={message:T.error.message,code:T.error.code};else if(M){let{vertices:P,triangles:F}=T.mesh;fa.set(M,{vertices:new Float64Array(P),triangles:new Uint32Array(F),removed:new Uint32Array(E),volume:w,paint:x})}u.push(T)}catch(p){u.push({error:{message:p.message,code:p.code}})}return{results:u,reused:s,sharedBodies:a,geometryReused:l,proofs:d}}function Jd(n){if(n<3)return String(n*4);let e=n-3;return(e%15).toString(16).toUpperCase()+"F".repeat(Math.floor(e/15))+"C"}function br(n,e,i){if(!Number.isSafeInteger(i)||i<0)throw Error("3MF\u306E\u4E09\u89D2\u5F62\u306E\u53C2\u7167\u5148\u304C\u4E0D\u6B63\u3067\u3059");let s=e;do n[e++]=48+i%10,i=Math.floor(i/10);while(i);for(let a=e-1;s<a;s++,a--){let l=n[s];n[s]=n[a],n[a]=l}return e}function*jd(n,e,{defaultIndex:i,faces:s}){let a=new TextEncoder,l=[],u=a.encode('<triangle v1="'),d=a.encode('" v2="'),f=a.encode('" v3="'),p=0;for(let _=0;_<e.length;_+=3){let y=s?s[_/3]:i;if(!l[y]){let M=s?' paint_color="'+Jd(y+1)+'"':"";l[y]=a.encode('" pid="1" p1="'+y+'" p2="'+y+'" p3="'+y+'"'+M+"/>")}let x=l[y];p+u.length+d.length+f.length+48+x.length>n.length&&(yield n.subarray(0,p),p=0),n.set(u,p),p=br(n,p+u.length,e[_]),n.set(d,p),p=br(n,p+d.length,e[_+1]),n.set(f,p),p=br(n,p+f.length,e[_+2]),n.set(x,p),p+=x.length}p&&(yield n.subarray(0,p))}function Kd(n,{assemblyName:e,bambuA1Mini:i=!1,placement:s,printProfile:a,candidateMetadata:l,filamentOrder:u,figureSupports:d}={}){let f=[],p=new Map,_=[],y=new Map,x=new Set,M=i&&u?.length>0,v=M?u.map(D=>D.toLowerCase()):[];v.forEach((D,B)=>{p.has(D)||p.set(D,B)});function w(D,B){let V=M?D.toLowerCase():D;if(M){if(x.add(V),Number.isInteger(B)&&v[B]===V)return B;if(!p.has(V))throw Error("\u51FA\u529B\u3059\u308B\u9762\u306E\u8272\u304C\u30D5\u30A3\u30E9\u30E1\u30F3\u30C8\u306E\u4E26\u3073\u306B\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002")}if(!p.has(V)){if(i&&v.length===32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");p.set(V,v.length),v.push(V)}return p.get(V)}let E=e&&n.length>1?{id:Symbol(),name:e}:null;for(let[D,B]of n.entries()){let V=w(B.colors?.[0]??B.color,B.filamentSlot),ee=!!B.colors||M&&!!B.faceFilamentSlots,re=i?Uint8Array:Uint32Array,le=ee?new re(B.triangles.length/3):null;if(le)for(let ue=0;ue<le.length;ue++)le[ue]=w(B.colors?.[ue]??B.color,B.faceFilamentSlots?.[ue]??B.filamentSlot);if(f.push({defaultIndex:V,faces:le}),B.brimWidth!==void 0&&(!Number.isFinite(B.brimWidth)||B.brimWidth<0||B.brimWidth>20))throw Error("3MF\u306E\u30D6\u30EA\u30E0\u5E45\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let ce={id:D+2,name:B.name,filament:V+1,brimWidth:B.brimWidth,disableAutoSupport:B.disableAutoSupport===!0},me=B.disableAutoSupport===!0||B.brimWidth!==void 0?B.group||{id:Symbol(),name:B.name}:E||B.group;if(me){let ue=y.get(me.id);if(ue||(ue={id:n.length+2+y.size,name:me.name,filament:ce.filament,disableAutoSupport:B.disableAutoSupport===!0,brimWidth:B.brimWidth,parts:[]},y.set(me.id,ue),_.push(ue)),ue.brimWidth!==B.brimWidth||ue.disableAutoSupport!==(B.disableAutoSupport===!0))throw Error("\u540C\u3058\u5370\u5237\u30DC\u30C7\u30A3\u5185\u3067\u30D6\u30EA\u30E0\u30FB\u30B5\u30DD\u30FC\u30C8\u8A2D\u5B9A\u304C\u7570\u306A\u308A\u307E\u3059\u3002");ue.parts.push(ce)}else _.push(ce)}let T=new Set(v.map(Ft)),P=new Set(v.filter(D=>!Ct(D))),F=v.map(D=>{let B=Ft(D);if(!M&&Ct(D)&&P.has(B)){let V=parseInt(B.slice(1),16);do V=(V-1+16777216)%16777216,B="#"+V.toString(16).padStart(6,"0");while(T.has(B));T.add(B)}return P.add(B),B.toUpperCase()}),L=F.map(D=>'<m:color color="'+D+'FF"/>').join(""),N=s?' transform="'+[s.scale,0,0,0,s.scale,0,0,0,s.scale,...s.offset].join(" ")+'"':"",I=_.map(({id:D})=>'<item objectid="'+D+'"'+N+"/>").join(""),G=i?'<metadata name="Application">BambuStudio-02.04.00.70</metadata><metadata name="Designer">FORMA CAD</metadata><metadata name="BambuStudio:3mfVersion">1</metadata>':'<metadata name="Application">FormaCAD</metadata>'+(y.size?'<metadata name="BambuStudio:3mfVersion">1</metadata>':"");function*z(D){for(let B=0;B<D.vertices.length;B+=3){let V=D.vertices[B],ee=D.vertices[B+1],re=D.vertices[B+2];yield'<vertex x="'+V+'" y="'+ee+'" z="'+re+'"/>'}}function*k(D,B,V,ee,re){if(i)yield*jd(V,D.triangles,f[B]);else for(let le=0;le<D.triangles.length;le+=3){let ce=D.triangles[le],me=D.triangles[le+1],ue=D.triangles[le+2],de=re?re[le/3]:ee;yield'<triangle v1="'+ce+'" v2="'+me+'" v3="'+ue+'" pid="1" p1="'+de+'" p2="'+de+'" p3="'+de+'"/>'}}function*W(D,B=!1){let V=i?new Uint8Array(131072):null;yield'<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="ja" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:forma="urn:forma-cad:metadata" requiredextensions="m">'+G+(l?'<metadata name="forma:Candidate" preserve="1">'+nn(JSON.stringify(l))+"</metadata>":"")+'<resources><m:colorgroup id="1">'+L+"</m:colorgroup>";for(let[ee,re]of n.entries()){let{defaultIndex:le,faces:ce}=f[ee];if(yield'<object id="'+(ee+2)+'" type="model" name="'+nn(re.name)+'" pid="1" pindex="'+le+'"><mesh><vertices>',!B){let me=z(re);yield*D?D.block(ee,"vertices",me):me}if(yield"</vertices><triangles>",!B){let me=k(re,ee,V,le,ce);yield*D?D.block(ee,"triangles",me):me}yield"</triangles></mesh></object>"}for(let ee of y.values())yield'<object id="'+ee.id+'" type="model" name="'+nn(ee.name)+'"><components>'+ee.parts.map(re=>'<component objectid="'+re.id+'"/>').join("")+"</components></object>";yield"</resources><build>"+I+"</build></model>"}let Z=(D,B)=>'<metadata key="'+D+'" value="'+nn(String(B))+'"/>',Q=_.map(D=>'<object id="'+D.id+'">'+Z("name",D.name)+Z("extruder",D.filament??1)+(D.disableAutoSupport?Z("enable_support","0"):"")+(D.brimWidth!==void 0||D.disableAutoSupport?Z("brim_type",(D.brimWidth??2.5)>0?"outer_only":"no_brim")+Z("brim_width",D.brimWidth??2.5):"")+(D.parts||[]).map(B=>'<part id="'+B.id+'" subtype="normal_part">'+Z("name",B.name)+Z("extruder",B.filament)+Z("matrix","1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1")+"</part>").join("")+"</object>").join(""),ne="<plate>"+Z("plater_id",1)+_.map((D,B)=>"<model_instance>"+Z("object_id",D.id)+Z("instance_id",0)+Z("identify_id",B+1)+"</model_instance>").join("")+"</plate>",oe={};return a&&(oe["Metadata/forma_print_profile.json"]=JSON.stringify(zn(a))),(i||y.size)&&(oe["Metadata/model_settings.config"]='<?xml version="1.0" encoding="UTF-8"?><config>'+Q+ne+"</config>"),i&&(oe["Metadata/project_settings.config"]=JSON.stringify(ca(F,a,d))),{model:W,config:oe,materials:f,colorCount:M?x.size:p.size}}async function pa(n,e={},i){let{model:s,config:a,materials:l,colorCount:u}=Kd(n,e),d=await i(n,l,!!e.bambuA1Mini,[...s(null,!0)],a,e.asBlob);if(d?.archive)return{data:d.archive,colorCount:u,reuse:d.stats};let f=await aa(()=>s(d),a,void 0,e.asBlob);return d?.remember(f),{data:f,colorCount:u,reuse:d?.stats}}async function wr(n,e=!1){if(Array.isArray(n)){let i=e?new Uint32Array(n.length):new Float64Array(n.length);for(let s=0;s<n.length;s++){let a=n[s];if(!Number.isFinite(a)||e&&a!==a>>>0)throw Error("unavailable mesh key");i[s]=a}n=i}if(!ArrayBuffer.isView(n)||!n.length)throw Error("unavailable mesh key");return n.constructor.name+":"+await De(n)}function ma({limit:n=48*1024*1024,archiveLimit:e=16*1024*1024}={}){let i=new Map,s=0,a;return async function(u,d,f,p,_,y){let x=[],M={vertices:0,triangles:0,archive:!1};try{let E=function(T){let P=T instanceof Blob;a=(P?T.size:T.byteLength)<=e?{signature:v,data:P?T:T.slice()}:null};for(let[T,P]of u.entries()){let{faces:F,defaultIndex:L}=d[T],[N,I,G]=await Promise.all([wr(P.vertices),wr(P.triangles,!0),F?wr(F):null]);x.push({vertices:"v:"+N,triangles:["t",f,I,L,G].join(":")})}let v=await De(JSON.stringify([x,p,_,!!y]));if(a?.signature===v)return M.archive=!0,M.vertices=M.triangles=u.length,{stats:M,archive:a.data instanceof Blob?a.data:a.data.slice()};function*w(T,P,F){let L=x[T][P],N=i.get(L);if(N){i.delete(L),i.set(L,N),M[P]++,yield*N.chunks;return}let I=[],G=0;for(let z of Mr(F))G+=z.length,G<=n?I.push(z.slice()):I.length=0,yield z;if(!(!I.length||i.has(L))){for(;s+G>n&&i.size;){let z=i.keys().next().value;s-=i.get(z).bytes,i.delete(z)}i.set(L,{chunks:I,bytes:G}),s+=G}}return{stats:M,block:w,remember:E}}catch{return null}}}var $d=ma(),_a=Nr();async function Qd({action:n,parts:e,options:i,reuse:s,checks:a,native:l}){switch(n){case"index":return Sr(e,s,a);case"keys":{let u=[];for(let d of e)u.push(await kn(d,i));return u}case"stl":return l?.length?Ys(e,l):qi(e);case"3mf":return pa(e,i,$d);case"plate-zip":return ss(e);default:throw Error("\u51FA\u529B\u5F62\u5F0F\u304C\u4E0D\u6B63\u3067\u3059")}}self.onmessage=async({data:{id:n,payload:e}})=>{try{let i=!!e.wire?.geometry,s=Br(e,_a);if(!s){self.postMessage({id:n,result:{needExportGeometry:!0}});return}let a=await Qd(s),l=d=>i?{exportResult:d,storedGeometry:_a.acknowledge()}:d;if(e.action==="index"){let d=Ur(a);self.postMessage({id:n,result:l(d.result)},d.transfer);return}let u=a?.data??a;self.postMessage({id:n,result:l(a)},ArrayBuffer.isView(u)?[u.buffer]:[])}catch(i){self.postMessage({id:n,error:i.message||String(i),code:i.code})}};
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
