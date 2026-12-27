var Fo=Object.create;var Ji=Object.defineProperty;var Uo=Object.getOwnPropertyDescriptor;var Bo=Object.getOwnPropertyNames;var zo=Object.getPrototypeOf,Vo=Object.prototype.hasOwnProperty;var ko=(s,t)=>()=>{try{return t||s((t={exports:{}}).exports,t),t.exports}catch(n){throw t=0,n}};var Ho=(s,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of Bo(t))!Vo.call(s,a)&&a!==n&&Ji(s,a,{get:()=>t[a],enumerable:!(r=Uo(t,a))||r.enumerable});return s};var $i=(s,t,n)=>(n=s!=null?Fo(zo(s)):{},Ho(t||!s||!s.__esModule?Ji(n,"default",{value:s,enumerable:!0}):n,s));var Fi=ko((Wg,Rn)=>{(function(){"use strict";var s={};s.version="6.4.2.2",s.use_lines=!0,s.use_xyz=!1;var t=!1;typeof Rn<"u"&&Rn.exports?(Rn.exports=s,t=!0):(typeof define=="function"&&define.amd&&define(s),typeof document<"u"?window.ClipperLib=s:self.ClipperLib=s);var n;if(t){var r="chrome";n="Netscape"}else{var r=navigator.userAgent.toString().toLowerCase();n=navigator.appName}var a={};r.indexOf("chrome")!=-1&&r.indexOf("chromium")==-1?a.chrome=1:a.chrome=0,r.indexOf("chromium")!=-1?a.chromium=1:a.chromium=0,r.indexOf("safari")!=-1&&r.indexOf("chrome")==-1&&r.indexOf("chromium")==-1?a.safari=1:a.safari=0,r.indexOf("firefox")!=-1?a.firefox=1:a.firefox=0,r.indexOf("firefox/17")!=-1?a.firefox17=1:a.firefox17=0,r.indexOf("firefox/15")!=-1?a.firefox15=1:a.firefox15=0,r.indexOf("firefox/3")!=-1?a.firefox3=1:a.firefox3=0,r.indexOf("opera")!=-1?a.opera=1:a.opera=0,r.indexOf("msie 10")!=-1?a.msie10=1:a.msie10=0,r.indexOf("msie 9")!=-1?a.msie9=1:a.msie9=0,r.indexOf("msie 8")!=-1?a.msie8=1:a.msie8=0,r.indexOf("msie 7")!=-1?a.msie7=1:a.msie7=0,r.indexOf("msie ")!=-1?a.msie=1:a.msie=0,s.biginteger_used=null;var c,p=0xdeadbeefcafe,d=(p&16777215)==15715070;function u(e,i,o){s.biginteger_used=1,e!=null&&(typeof e=="number"&&typeof i>"u"?this.fromInt(e):typeof e=="number"?this.fromNumber(e,i,o):i==null&&typeof e!="string"?this.fromString(e,256):this.fromString(e,i))}function f(){return new u(null,void 0,void 0)}function m(e,i,o,l,h,g){for(;--g>=0;){var _=i*this[e++]+o[l]+h;h=Math.floor(_/67108864),o[l++]=_&67108863}return h}function x(e,i,o,l,h,g){for(var _=i&32767,S=i>>15;--g>=0;){var b=this[e]&32767,I=this[e++]>>15,B=S*b+I*_;b=_*b+((B&32767)<<15)+o[l]+(h&1073741823),h=(b>>>30)+(B>>>15)+S*I+(h>>>30),o[l++]=b&1073741823}return h}function v(e,i,o,l,h,g){for(var _=i&16383,S=i>>14;--g>=0;){var b=this[e]&16383,I=this[e++]>>14,B=S*b+I*_;b=_*b+((B&16383)<<14)+o[l]+h,h=(b>>28)+(B>>14)+S*I,o[l++]=b&268435455}return h}d&&n=="Microsoft Internet Explorer"?(u.prototype.am=x,c=30):d&&n!="Netscape"?(u.prototype.am=m,c=26):(u.prototype.am=v,c=28),u.prototype.DB=c,u.prototype.DM=(1<<c)-1,u.prototype.DV=1<<c;var y=52;u.prototype.FV=Math.pow(2,y),u.prototype.F1=y-c,u.prototype.F2=2*c-y;var M="0123456789abcdefghijklmnopqrstuvwxyz",T=new Array,P,E;for(P=48,E=0;E<=9;++E)T[P++]=E;for(P=97,E=10;E<36;++E)T[P++]=E;for(P=65,E=10;E<36;++E)T[P++]=E;function R(e){return M.charAt(e)}function O(e,i){var o=T[e.charCodeAt(i)];return o??-1}function D(e){for(var i=this.t-1;i>=0;--i)e[i]=this[i];e.t=this.t,e.s=this.s}function w(e){this.t=1,this.s=e<0?-1:0,e>0?this[0]=e:e<-1?this[0]=e+this.DV:this.t=0}function N(e){var i=f();return i.fromInt(e),i}function C(e,i){var o;if(i==16)o=4;else if(i==8)o=3;else if(i==256)o=8;else if(i==2)o=1;else if(i==32)o=5;else if(i==4)o=2;else{this.fromRadix(e,i);return}this.t=0,this.s=0;for(var l=e.length,h=!1,g=0;--l>=0;){var _=o==8?e[l]&255:O(e,l);if(_<0){e.charAt(l)=="-"&&(h=!0);continue}h=!1,g==0?this[this.t++]=_:g+o>this.DB?(this[this.t-1]|=(_&(1<<this.DB-g)-1)<<g,this[this.t++]=_>>this.DB-g):this[this.t-1]|=_<<g,g+=o,g>=this.DB&&(g-=this.DB)}o==8&&(e[0]&128)!=0&&(this.s=-1,g>0&&(this[this.t-1]|=(1<<this.DB-g)-1<<g)),this.clamp(),h&&u.ZERO.subTo(this,this)}function L(){for(var e=this.s&this.DM;this.t>0&&this[this.t-1]==e;)--this.t}function F(e){if(this.s<0)return"-"+this.negate().toString(e);var i;if(e==16)i=4;else if(e==8)i=3;else if(e==2)i=1;else if(e==32)i=5;else if(e==4)i=2;else return this.toRadix(e);var o=(1<<i)-1,l,h=!1,g="",_=this.t,S=this.DB-_*this.DB%i;if(_-- >0)for(S<this.DB&&(l=this[_]>>S)>0&&(h=!0,g=R(l));_>=0;)S<i?(l=(this[_]&(1<<S)-1)<<i-S,l|=this[--_]>>(S+=this.DB-i)):(l=this[_]>>(S-=i)&o,S<=0&&(S+=this.DB,--_)),l>0&&(h=!0),h&&(g+=R(l));return h?g:"0"}function z(){var e=f();return u.ZERO.subTo(this,e),e}function V(){return this.s<0?this.negate():this}function Y(e){var i=this.s-e.s;if(i!=0)return i;var o=this.t;if(i=o-e.t,i!=0)return this.s<0?-i:i;for(;--o>=0;)if((i=this[o]-e[o])!=0)return i;return 0}function H(e){var i=1,o;return(o=e>>>16)!=0&&(e=o,i+=16),(o=e>>8)!=0&&(e=o,i+=8),(o=e>>4)!=0&&(e=o,i+=4),(o=e>>2)!=0&&(e=o,i+=2),(o=e>>1)!=0&&(e=o,i+=1),i}function K(){return this.t<=0?0:this.DB*(this.t-1)+H(this[this.t-1]^this.s&this.DM)}function Z(e,i){var o;for(o=this.t-1;o>=0;--o)i[o+e]=this[o];for(o=e-1;o>=0;--o)i[o]=0;i.t=this.t+e,i.s=this.s}function lt(e,i){for(var o=e;o<this.t;++o)i[o-e]=this[o];i.t=Math.max(this.t-e,0),i.s=this.s}function j(e,i){var o=e%this.DB,l=this.DB-o,h=(1<<l)-1,g=Math.floor(e/this.DB),_=this.s<<o&this.DM,S;for(S=this.t-1;S>=0;--S)i[S+g+1]=this[S]>>l|_,_=(this[S]&h)<<o;for(S=g-1;S>=0;--S)i[S]=0;i[g]=_,i.t=this.t+g+1,i.s=this.s,i.clamp()}function ot(e,i){i.s=this.s;var o=Math.floor(e/this.DB);if(o>=this.t){i.t=0;return}var l=e%this.DB,h=this.DB-l,g=(1<<l)-1;i[0]=this[o]>>l;for(var _=o+1;_<this.t;++_)i[_-o-1]|=(this[_]&g)<<h,i[_-o]=this[_]>>l;l>0&&(i[this.t-o-1]|=(this.s&g)<<h),i.t=this.t-o,i.clamp()}function W(e,i){for(var o=0,l=0,h=Math.min(e.t,this.t);o<h;)l+=this[o]-e[o],i[o++]=l&this.DM,l>>=this.DB;if(e.t<this.t){for(l-=e.s;o<this.t;)l+=this[o],i[o++]=l&this.DM,l>>=this.DB;l+=this.s}else{for(l+=this.s;o<e.t;)l-=e[o],i[o++]=l&this.DM,l>>=this.DB;l-=e.s}i.s=l<0?-1:0,l<-1?i[o++]=this.DV+l:l>0&&(i[o++]=l),i.t=o,i.clamp()}function ut(e,i){var o=this.abs(),l=e.abs(),h=o.t;for(i.t=h+l.t;--h>=0;)i[h]=0;for(h=0;h<l.t;++h)i[h+o.t]=o.am(0,l[h],i,h,0,o.t);i.s=0,i.clamp(),this.s!=e.s&&u.ZERO.subTo(i,i)}function xt(e){for(var i=this.abs(),o=e.t=2*i.t;--o>=0;)e[o]=0;for(o=0;o<i.t-1;++o){var l=i.am(o,i[o],e,2*o,0,1);(e[o+i.t]+=i.am(o+1,2*i[o],e,2*o+1,l,i.t-o-1))>=i.DV&&(e[o+i.t]-=i.DV,e[o+i.t+1]=1)}e.t>0&&(e[e.t-1]+=i.am(o,i[o],e,2*o,0,1)),e.s=0,e.clamp()}function q(e,i,o){var l=e.abs();if(!(l.t<=0)){var h=this.abs();if(h.t<l.t){i?.fromInt(0),o!=null&&this.copyTo(o);return}o==null&&(o=f());var g=f(),_=this.s,S=e.s,b=this.DB-H(l[l.t-1]);b>0?(l.lShiftTo(b,g),h.lShiftTo(b,o)):(l.copyTo(g),h.copyTo(o));var I=g.t,B=g[I-1];if(B!=0){var U=B*(1<<this.F1)+(I>1?g[I-2]>>this.F2:0),k=this.FV/U,J=(1<<this.F1)/U,tt=1<<this.F2,nt=o.t,at=nt-I,Pt=i??f();for(g.dlShiftTo(at,Pt),o.compareTo(Pt)>=0&&(o[o.t++]=1,o.subTo(Pt,o)),u.ONE.dlShiftTo(I,Pt),Pt.subTo(g,g);g.t<I;)g[g.t++]=0;for(;--at>=0;){var Ht=o[--nt]==B?this.DM:Math.floor(o[nt]*k+(o[nt-1]+tt)*J);if((o[nt]+=g.am(0,Ht,o,at,0,I))<Ht)for(g.dlShiftTo(at,Pt),o.subTo(Pt,o);o[nt]<--Ht;)o.subTo(Pt,o)}i!=null&&(o.drShiftTo(I,i),_!=S&&u.ZERO.subTo(i,i)),o.t=I,o.clamp(),b>0&&o.rShiftTo(b,o),_<0&&u.ZERO.subTo(o,o)}}}function ft(e){var i=f();return this.abs().divRemTo(e,null,i),this.s<0&&i.compareTo(u.ZERO)>0&&e.subTo(i,i),i}function yt(e){this.m=e}function X(e){return e.s<0||e.compareTo(this.m)>=0?e.mod(this.m):e}function et(e){return e}function It(e){e.divRemTo(this.m,null,e)}function ct(e,i,o){e.multiplyTo(i,o),this.reduce(o)}function De(e,i){e.squareTo(i),this.reduce(i)}yt.prototype.convert=X,yt.prototype.revert=et,yt.prototype.reduce=It,yt.prototype.mulTo=ct,yt.prototype.sqrTo=De;function gr(){if(this.t<1)return 0;var e=this[0];if((e&1)==0)return 0;var i=e&3;return i=i*(2-(e&15)*i)&15,i=i*(2-(e&255)*i)&255,i=i*(2-((e&65535)*i&65535))&65535,i=i*(2-e*i%this.DV)%this.DV,i>0?this.DV-i:-i}function le(e){this.m=e,this.mp=e.invDigit(),this.mpl=this.mp&32767,this.mph=this.mp>>15,this.um=(1<<e.DB-15)-1,this.mt2=2*e.t}function _r(e){var i=f();return e.abs().dlShiftTo(this.m.t,i),i.divRemTo(this.m,null,i),e.s<0&&i.compareTo(u.ZERO)>0&&this.m.subTo(i,i),i}function xr(e){var i=f();return e.copyTo(i),this.reduce(i),i}function yr(e){for(;e.t<=this.mt2;)e[e.t++]=0;for(var i=0;i<this.m.t;++i){var o=e[i]&32767,l=o*this.mpl+((o*this.mph+(e[i]>>15)*this.mpl&this.um)<<15)&e.DM;for(o=i+this.m.t,e[o]+=this.m.am(0,l,e,i,0,this.m.t);e[o]>=e.DV;)e[o]-=e.DV,e[++o]++}e.clamp(),e.drShiftTo(this.m.t,e),e.compareTo(this.m)>=0&&e.subTo(this.m,e)}function vr(e,i){e.squareTo(i),this.reduce(i)}function Mr(e,i,o){e.multiplyTo(i,o),this.reduce(o)}le.prototype.convert=_r,le.prototype.revert=xr,le.prototype.reduce=yr,le.prototype.mulTo=Mr,le.prototype.sqrTo=vr;function Sr(){return(this.t>0?this[0]&1:this.s)==0}function br(e,i){if(e>4294967295||e<1)return u.ONE;var o=f(),l=f(),h=i.convert(this),g=H(e)-1;for(h.copyTo(o);--g>=0;)if(i.sqrTo(o,l),(e&1<<g)>0)i.mulTo(l,h,o);else{var _=o;o=l,l=_}return i.revert(o)}function Tr(e,i){var o;return e<256||i.isEven()?o=new yt(i):o=new le(i),this.exp(e,o)}u.prototype.copyTo=D,u.prototype.fromInt=w,u.prototype.fromString=C,u.prototype.clamp=L,u.prototype.dlShiftTo=Z,u.prototype.drShiftTo=lt,u.prototype.lShiftTo=j,u.prototype.rShiftTo=ot,u.prototype.subTo=W,u.prototype.multiplyTo=ut,u.prototype.squareTo=xt,u.prototype.divRemTo=q,u.prototype.invDigit=gr,u.prototype.isEven=Sr,u.prototype.exp=br,u.prototype.toString=F,u.prototype.negate=z,u.prototype.abs=V,u.prototype.compareTo=Y,u.prototype.bitLength=K,u.prototype.mod=ft,u.prototype.modPowInt=Tr,u.ZERO=N(0),u.ONE=N(1);function Er(){var e=f();return this.copyTo(e),e}function wr(){if(this.s<0){if(this.t==1)return this[0]-this.DV;if(this.t==0)return-1}else{if(this.t==1)return this[0];if(this.t==0)return 0}return(this[1]&(1<<32-this.DB)-1)<<this.DB|this[0]}function Ar(){return this.t==0?this.s:this[0]<<24>>24}function Pr(){return this.t==0?this.s:this[0]<<16>>16}function Cr(e){return Math.floor(Math.LN2*this.DB/Math.log(e))}function Ir(){return this.s<0?-1:this.t<=0||this.t==1&&this[0]<=0?0:1}function Rr(e){if(e==null&&(e=10),this.signum()==0||e<2||e>36)return"0";var i=this.chunkSize(e),o=Math.pow(e,i),l=N(o),h=f(),g=f(),_="";for(this.divRemTo(l,h,g);h.signum()>0;)_=(o+g.intValue()).toString(e).substr(1)+_,h.divRemTo(l,h,g);return g.intValue().toString(e)+_}function Lr(e,i){this.fromInt(0),i==null&&(i=10);for(var o=this.chunkSize(i),l=Math.pow(i,o),h=!1,g=0,_=0,S=0;S<e.length;++S){var b=O(e,S);if(b<0){e.charAt(S)=="-"&&this.signum()==0&&(h=!0);continue}_=i*_+b,++g>=o&&(this.dMultiply(l),this.dAddOffset(_,0),g=0,_=0)}g>0&&(this.dMultiply(Math.pow(i,g)),this.dAddOffset(_,0)),h&&u.ZERO.subTo(this,this)}function Nr(e,i,o){if(typeof i=="number")if(e<2)this.fromInt(1);else for(this.fromNumber(e,o),this.testBit(e-1)||this.bitwiseTo(u.ONE.shiftLeft(e-1),Fn,this),this.isEven()&&this.dAddOffset(1,0);!this.isProbablePrime(i);)this.dAddOffset(2,0),this.bitLength()>e&&this.subTo(u.ONE.shiftLeft(e-1),this);else{var l=new Array,h=e&7;l.length=(e>>3)+1,i.nextBytes(l),h>0?l[0]&=(1<<h)-1:l[0]=0,this.fromString(l,256)}}function Dr(){var e=this.t,i=new Array;i[0]=this.s;var o=this.DB-e*this.DB%8,l,h=0;if(e-- >0)for(o<this.DB&&(l=this[e]>>o)!=(this.s&this.DM)>>o&&(i[h++]=l|this.s<<this.DB-o);e>=0;)o<8?(l=(this[e]&(1<<o)-1)<<8-o,l|=this[--e]>>(o+=this.DB-8)):(l=this[e]>>(o-=8)&255,o<=0&&(o+=this.DB,--e)),(l&128)!=0&&(l|=-256),h==0&&(this.s&128)!=(l&128)&&++h,(h>0||l!=this.s)&&(i[h++]=l);return i}function Or(e){return this.compareTo(e)==0}function Fr(e){return this.compareTo(e)<0?this:e}function Ur(e){return this.compareTo(e)>0?this:e}function Br(e,i,o){var l,h,g=Math.min(e.t,this.t);for(l=0;l<g;++l)o[l]=i(this[l],e[l]);if(e.t<this.t){for(h=e.s&this.DM,l=g;l<this.t;++l)o[l]=i(this[l],h);o.t=this.t}else{for(h=this.s&this.DM,l=g;l<e.t;++l)o[l]=i(h,e[l]);o.t=e.t}o.s=i(this.s,e.s),o.clamp()}function zr(e,i){return e&i}function Vr(e){var i=f();return this.bitwiseTo(e,zr,i),i}function Fn(e,i){return e|i}function kr(e){var i=f();return this.bitwiseTo(e,Fn,i),i}function Wi(e,i){return e^i}function Hr(e){var i=f();return this.bitwiseTo(e,Wi,i),i}function Yi(e,i){return e&~i}function Gr(e){var i=f();return this.bitwiseTo(e,Yi,i),i}function Xr(){for(var e=f(),i=0;i<this.t;++i)e[i]=this.DM&~this[i];return e.t=this.t,e.s=~this.s,e}function Wr(e){var i=f();return e<0?this.rShiftTo(-e,i):this.lShiftTo(e,i),i}function Yr(e){var i=f();return e<0?this.lShiftTo(-e,i):this.rShiftTo(e,i),i}function qr(e){if(e==0)return-1;var i=0;return(e&65535)==0&&(e>>=16,i+=16),(e&255)==0&&(e>>=8,i+=8),(e&15)==0&&(e>>=4,i+=4),(e&3)==0&&(e>>=2,i+=2),(e&1)==0&&++i,i}function Zr(){for(var e=0;e<this.t;++e)if(this[e]!=0)return e*this.DB+qr(this[e]);return this.s<0?this.t*this.DB:-1}function Jr(e){for(var i=0;e!=0;)e&=e-1,++i;return i}function $r(){for(var e=0,i=this.s&this.DM,o=0;o<this.t;++o)e+=Jr(this[o]^i);return e}function Kr(e){var i=Math.floor(e/this.DB);return i>=this.t?this.s!=0:(this[i]&1<<e%this.DB)!=0}function jr(e,i){var o=u.ONE.shiftLeft(e);return this.bitwiseTo(o,i,o),o}function Qr(e){return this.changeBit(e,Fn)}function to(e){return this.changeBit(e,Yi)}function eo(e){return this.changeBit(e,Wi)}function no(e,i){for(var o=0,l=0,h=Math.min(e.t,this.t);o<h;)l+=this[o]+e[o],i[o++]=l&this.DM,l>>=this.DB;if(e.t<this.t){for(l+=e.s;o<this.t;)l+=this[o],i[o++]=l&this.DM,l>>=this.DB;l+=this.s}else{for(l+=this.s;o<e.t;)l+=e[o],i[o++]=l&this.DM,l>>=this.DB;l+=e.s}i.s=l<0?-1:0,l>0?i[o++]=l:l<-1&&(i[o++]=this.DV+l),i.t=o,i.clamp()}function io(e){var i=f();return this.addTo(e,i),i}function so(e){var i=f();return this.subTo(e,i),i}function ro(e){var i=f();return this.multiplyTo(e,i),i}function oo(){var e=f();return this.squareTo(e),e}function ao(e){var i=f();return this.divRemTo(e,i,null),i}function lo(e){var i=f();return this.divRemTo(e,null,i),i}function co(e){var i=f(),o=f();return this.divRemTo(e,i,o),new Array(i,o)}function ho(e){this[this.t]=this.am(0,e-1,this,0,0,this.t),++this.t,this.clamp()}function uo(e,i){if(e!=0){for(;this.t<=i;)this[this.t++]=0;for(this[i]+=e;this[i]>=this.DV;)this[i]-=this.DV,++i>=this.t&&(this[this.t++]=0),++this[i]}}function Oe(){}function qi(e){return e}function fo(e,i,o){e.multiplyTo(i,o)}function po(e,i){e.squareTo(i)}Oe.prototype.convert=qi,Oe.prototype.revert=qi,Oe.prototype.mulTo=fo,Oe.prototype.sqrTo=po;function mo(e){return this.exp(e,new Oe)}function go(e,i,o){var l=Math.min(this.t+e.t,i);for(o.s=0,o.t=l;l>0;)o[--l]=0;var h;for(h=o.t-this.t;l<h;++l)o[l+this.t]=this.am(0,e[l],o,l,0,this.t);for(h=Math.min(e.t,i);l<h;++l)this.am(0,e[l],o,l,0,i-l);o.clamp()}function _o(e,i,o){--i;var l=o.t=this.t+e.t-i;for(o.s=0;--l>=0;)o[l]=0;for(l=Math.max(i-this.t,0);l<e.t;++l)o[this.t+l-i]=this.am(i-l,e[l],o,0,0,this.t+l-i);o.clamp(),o.drShiftTo(1,o)}function de(e){this.r2=f(),this.q3=f(),u.ONE.dlShiftTo(2*e.t,this.r2),this.mu=this.r2.divide(e),this.m=e}function xo(e){if(e.s<0||e.t>2*this.m.t)return e.mod(this.m);if(e.compareTo(this.m)<0)return e;var i=f();return e.copyTo(i),this.reduce(i),i}function yo(e){return e}function vo(e){for(e.drShiftTo(this.m.t-1,this.r2),e.t>this.m.t+1&&(e.t=this.m.t+1,e.clamp()),this.mu.multiplyUpperTo(this.r2,this.m.t+1,this.q3),this.m.multiplyLowerTo(this.q3,this.m.t+1,this.r2);e.compareTo(this.r2)<0;)e.dAddOffset(1,this.m.t+1);for(e.subTo(this.r2,e);e.compareTo(this.m)>=0;)e.subTo(this.m,e)}function Mo(e,i){e.squareTo(i),this.reduce(i)}function So(e,i,o){e.multiplyTo(i,o),this.reduce(o)}de.prototype.convert=xo,de.prototype.revert=yo,de.prototype.reduce=vo,de.prototype.mulTo=So,de.prototype.sqrTo=Mo;function bo(e,i){var o=e.bitLength(),l,h=N(1),g;if(o<=0)return h;o<18?l=1:o<48?l=3:o<144?l=4:o<768?l=5:l=6,o<8?g=new yt(i):i.isEven()?g=new de(i):g=new le(i);var _=new Array,S=3,b=l-1,I=(1<<l)-1;if(_[1]=g.convert(this),l>1){var B=f();for(g.sqrTo(_[1],B);S<=I;)_[S]=f(),g.mulTo(B,_[S-2],_[S]),S+=2}var U=e.t-1,k,J=!0,tt=f(),nt;for(o=H(e[U])-1;U>=0;){for(o>=b?k=e[U]>>o-b&I:(k=(e[U]&(1<<o+1)-1)<<b-o,U>0&&(k|=e[U-1]>>this.DB+o-b)),S=l;(k&1)==0;)k>>=1,--S;if((o-=S)<0&&(o+=this.DB,--U),J)_[k].copyTo(h),J=!1;else{for(;S>1;)g.sqrTo(h,tt),g.sqrTo(tt,h),S-=2;S>0?g.sqrTo(h,tt):(nt=h,h=tt,tt=nt),g.mulTo(tt,_[k],h)}for(;U>=0&&(e[U]&1<<o)==0;)g.sqrTo(h,tt),nt=h,h=tt,tt=nt,--o<0&&(o=this.DB-1,--U)}return g.revert(h)}function To(e){var i=this.s<0?this.negate():this.clone(),o=e.s<0?e.negate():e.clone();if(i.compareTo(o)<0){var l=i;i=o,o=l}var h=i.getLowestSetBit(),g=o.getLowestSetBit();if(g<0)return i;for(h<g&&(g=h),g>0&&(i.rShiftTo(g,i),o.rShiftTo(g,o));i.signum()>0;)(h=i.getLowestSetBit())>0&&i.rShiftTo(h,i),(h=o.getLowestSetBit())>0&&o.rShiftTo(h,o),i.compareTo(o)>=0?(i.subTo(o,i),i.rShiftTo(1,i)):(o.subTo(i,o),o.rShiftTo(1,o));return g>0&&o.lShiftTo(g,o),o}function Eo(e){if(e<=0)return 0;var i=this.DV%e,o=this.s<0?e-1:0;if(this.t>0)if(i==0)o=this[0]%e;else for(var l=this.t-1;l>=0;--l)o=(i*o+this[l])%e;return o}function wo(e){var i=e.isEven();if(this.isEven()&&i||e.signum()==0)return u.ZERO;for(var o=e.clone(),l=this.clone(),h=N(1),g=N(0),_=N(0),S=N(1);o.signum()!=0;){for(;o.isEven();)o.rShiftTo(1,o),i?((!h.isEven()||!g.isEven())&&(h.addTo(this,h),g.subTo(e,g)),h.rShiftTo(1,h)):g.isEven()||g.subTo(e,g),g.rShiftTo(1,g);for(;l.isEven();)l.rShiftTo(1,l),i?((!_.isEven()||!S.isEven())&&(_.addTo(this,_),S.subTo(e,S)),_.rShiftTo(1,_)):S.isEven()||S.subTo(e,S),S.rShiftTo(1,S);o.compareTo(l)>=0?(o.subTo(l,o),i&&h.subTo(_,h),g.subTo(S,g)):(l.subTo(o,l),i&&_.subTo(h,_),S.subTo(g,S))}if(l.compareTo(u.ONE)!=0)return u.ZERO;if(S.compareTo(e)>=0)return S.subtract(e);if(S.signum()<0)S.addTo(e,S);else return S;return S.signum()<0?S.add(e):S}var wt=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311,313,317,331,337,347,349,353,359,367,373,379,383,389,397,401,409,419,421,431,433,439,443,449,457,461,463,467,479,487,491,499,503,509,521,523,541,547,557,563,569,571,577,587,593,599,601,607,613,617,619,631,641,643,647,653,659,661,673,677,683,691,701,709,719,727,733,739,743,751,757,761,769,773,787,797,809,811,821,823,827,829,839,853,857,859,863,877,881,883,887,907,911,919,929,937,941,947,953,967,971,977,983,991,997],Ao=(1<<26)/wt[wt.length-1];function Po(e){var i,o=this.abs();if(o.t==1&&o[0]<=wt[wt.length-1]){for(i=0;i<wt.length;++i)if(o[0]==wt[i])return!0;return!1}if(o.isEven())return!1;for(i=1;i<wt.length;){for(var l=wt[i],h=i+1;h<wt.length&&l<Ao;)l*=wt[h++];for(l=o.modInt(l);i<h;)if(l%wt[i++]==0)return!1}return o.millerRabin(e)}function Co(e){var i=this.subtract(u.ONE),o=i.getLowestSetBit();if(o<=0)return!1;var l=i.shiftRight(o);e=e+1>>1,e>wt.length&&(e=wt.length);for(var h=f(),g=0;g<e;++g){h.fromInt(wt[Math.floor(Math.random()*wt.length)]);var _=h.modPow(l,this);if(_.compareTo(u.ONE)!=0&&_.compareTo(i)!=0){for(var S=1;S++<o&&_.compareTo(i)!=0;)if(_=_.modPowInt(2,this),_.compareTo(u.ONE)==0)return!1;if(_.compareTo(i)!=0)return!1}}return!0}u.prototype.chunkSize=Cr,u.prototype.toRadix=Rr,u.prototype.fromRadix=Lr,u.prototype.fromNumber=Nr,u.prototype.bitwiseTo=Br,u.prototype.changeBit=jr,u.prototype.addTo=no,u.prototype.dMultiply=ho,u.prototype.dAddOffset=uo,u.prototype.multiplyLowerTo=go,u.prototype.multiplyUpperTo=_o,u.prototype.modInt=Eo,u.prototype.millerRabin=Co,u.prototype.clone=Er,u.prototype.intValue=wr,u.prototype.byteValue=Ar,u.prototype.shortValue=Pr,u.prototype.signum=Ir,u.prototype.toByteArray=Dr,u.prototype.equals=Or,u.prototype.min=Fr,u.prototype.max=Ur,u.prototype.and=Vr,u.prototype.or=kr,u.prototype.xor=Hr,u.prototype.andNot=Gr,u.prototype.not=Xr,u.prototype.shiftLeft=Wr,u.prototype.shiftRight=Yr,u.prototype.getLowestSetBit=Zr,u.prototype.bitCount=$r,u.prototype.testBit=Kr,u.prototype.setBit=Qr,u.prototype.clearBit=to,u.prototype.flipBit=eo,u.prototype.add=io,u.prototype.subtract=so,u.prototype.multiply=ro,u.prototype.divide=ao,u.prototype.remainder=lo,u.prototype.divideAndRemainder=co,u.prototype.modPow=bo,u.prototype.modInverse=wo,u.prototype.pow=mo,u.prototype.gcd=To,u.prototype.isProbablePrime=Po,u.prototype.square=oo;var Q=u;Q.prototype.IsNegative=function(){return this.compareTo(Q.ZERO)==-1},Q.op_Equality=function(e,i){return e.compareTo(i)==0},Q.op_Inequality=function(e,i){return e.compareTo(i)!=0},Q.op_GreaterThan=function(e,i){return e.compareTo(i)>0},Q.op_LessThan=function(e,i){return e.compareTo(i)<0},Q.op_Addition=function(e,i){return new Q(e,void 0,void 0).add(new Q(i,void 0,void 0))},Q.op_Subtraction=function(e,i){return new Q(e,void 0,void 0).subtract(new Q(i,void 0,void 0))},Q.Int128Mul=function(e,i){return new Q(e,void 0,void 0).multiply(new Q(i,void 0,void 0))},Q.op_Division=function(e,i){return e.divide(i)},Q.prototype.ToDouble=function(){return parseFloat(this.toString())};var Zi=function(e,i){var o;if(typeof Object.getOwnPropertyNames>"u"){for(o in i.prototype)(typeof e.prototype[o]>"u"||e.prototype[o]===Object.prototype[o])&&(e.prototype[o]=i.prototype[o]);for(o in i)typeof e[o]>"u"&&(e[o]=i[o]);e.$baseCtor=i}else{for(var l=Object.getOwnPropertyNames(i.prototype),h=0;h<l.length;h++)typeof Object.getOwnPropertyDescriptor(e.prototype,l[h])>"u"&&Object.defineProperty(e.prototype,l[h],Object.getOwnPropertyDescriptor(i.prototype,l[h]));for(o in i)typeof e[o]>"u"&&(e[o]=i[o]);e.$baseCtor=i}};s.Path=function(){return[]},s.Path.prototype.push=Array.prototype.push,s.Paths=function(){return[]},s.Paths.prototype.push=Array.prototype.push,s.DoublePoint=function(){var e=arguments;this.X=0,this.Y=0,e.length===1?(this.X=e[0].X,this.Y=e[0].Y):e.length===2&&(this.X=e[0],this.Y=e[1])},s.DoublePoint0=function(){this.X=0,this.Y=0},s.DoublePoint0.prototype=s.DoublePoint.prototype,s.DoublePoint1=function(e){this.X=e.X,this.Y=e.Y},s.DoublePoint1.prototype=s.DoublePoint.prototype,s.DoublePoint2=function(e,i){this.X=e,this.Y=i},s.DoublePoint2.prototype=s.DoublePoint.prototype,s.PolyNode=function(){this.m_Parent=null,this.m_polygon=new s.Path,this.m_Index=0,this.m_jointype=0,this.m_endtype=0,this.m_Childs=[],this.IsOpen=!1},s.PolyNode.prototype.IsHoleNode=function(){for(var e=!0,i=this.m_Parent;i!==null;)e=!e,i=i.m_Parent;return e},s.PolyNode.prototype.ChildCount=function(){return this.m_Childs.length},s.PolyNode.prototype.Contour=function(){return this.m_polygon},s.PolyNode.prototype.AddChild=function(e){var i=this.m_Childs.length;this.m_Childs.push(e),e.m_Parent=this,e.m_Index=i},s.PolyNode.prototype.GetNext=function(){return this.m_Childs.length>0?this.m_Childs[0]:this.GetNextSiblingUp()},s.PolyNode.prototype.GetNextSiblingUp=function(){return this.m_Parent===null?null:this.m_Index===this.m_Parent.m_Childs.length-1?this.m_Parent.GetNextSiblingUp():this.m_Parent.m_Childs[this.m_Index+1]},s.PolyNode.prototype.Childs=function(){return this.m_Childs},s.PolyNode.prototype.Parent=function(){return this.m_Parent},s.PolyNode.prototype.IsHole=function(){return this.IsHoleNode()},s.PolyTree=function(){this.m_AllPolys=[],s.PolyNode.call(this)},s.PolyTree.prototype.Clear=function(){for(var e=0,i=this.m_AllPolys.length;e<i;e++)this.m_AllPolys[e]=null;this.m_AllPolys.length=0,this.m_Childs.length=0},s.PolyTree.prototype.GetFirst=function(){return this.m_Childs.length>0?this.m_Childs[0]:null},s.PolyTree.prototype.Total=function(){var e=this.m_AllPolys.length;return e>0&&this.m_Childs[0]!==this.m_AllPolys[0]&&e--,e},Zi(s.PolyTree,s.PolyNode),s.Math_Abs_Int64=s.Math_Abs_Int32=s.Math_Abs_Double=function(e){return Math.abs(e)},s.Math_Max_Int32_Int32=function(e,i){return Math.max(e,i)},a.msie||a.opera||a.safari?s.Cast_Int32=function(e){return e|0}:s.Cast_Int32=function(e){return~~e},typeof Number.toInteger>"u"&&(Number.toInteger=null),a.chrome?s.Cast_Int64=function(e){return e<-2147483648||e>2147483647?e<0?Math.ceil(e):Math.floor(e):~~e}:a.firefox&&typeof Number.toInteger=="function"?s.Cast_Int64=function(e){return Number.toInteger(e)}:a.msie7||a.msie8?s.Cast_Int64=function(e){return parseInt(e,10)}:a.msie?s.Cast_Int64=function(e){return e<-2147483648||e>2147483647?e<0?Math.ceil(e):Math.floor(e):e|0}:s.Cast_Int64=function(e){return e<0?Math.ceil(e):Math.floor(e)},s.Clear=function(e){e.length=0},s.PI=3.141592653589793,s.PI2=2*3.141592653589793,s.IntPoint=function(){var e=arguments,i=e.length;if(this.X=0,this.Y=0,s.use_xyz)if(this.Z=0,i===3)this.X=e[0],this.Y=e[1],this.Z=e[2];else if(i===2)this.X=e[0],this.Y=e[1],this.Z=0;else if(i===1)if(e[0]instanceof s.DoublePoint){var o=e[0];this.X=s.Clipper.Round(o.X),this.Y=s.Clipper.Round(o.Y),this.Z=0}else{var l=e[0];typeof l.Z>"u"&&(l.Z=0),this.X=l.X,this.Y=l.Y,this.Z=l.Z}else this.X=0,this.Y=0,this.Z=0;else if(i===2)this.X=e[0],this.Y=e[1];else if(i===1)if(e[0]instanceof s.DoublePoint){var o=e[0];this.X=s.Clipper.Round(o.X),this.Y=s.Clipper.Round(o.Y)}else{var l=e[0];this.X=l.X,this.Y=l.Y}else this.X=0,this.Y=0},s.IntPoint.op_Equality=function(e,i){return e.X===i.X&&e.Y===i.Y},s.IntPoint.op_Inequality=function(e,i){return e.X!==i.X||e.Y!==i.Y},s.IntPoint0=function(){this.X=0,this.Y=0,s.use_xyz&&(this.Z=0)},s.IntPoint0.prototype=s.IntPoint.prototype,s.IntPoint1=function(e){this.X=e.X,this.Y=e.Y,s.use_xyz&&(typeof e.Z>"u"?this.Z=0:this.Z=e.Z)},s.IntPoint1.prototype=s.IntPoint.prototype,s.IntPoint1dp=function(e){this.X=s.Clipper.Round(e.X),this.Y=s.Clipper.Round(e.Y),s.use_xyz&&(this.Z=0)},s.IntPoint1dp.prototype=s.IntPoint.prototype,s.IntPoint2=function(e,i,o){this.X=e,this.Y=i,s.use_xyz&&(typeof o>"u"?this.Z=0:this.Z=o)},s.IntPoint2.prototype=s.IntPoint.prototype,s.IntRect=function(){var e=arguments,i=e.length;if(i===4)this.left=e[0],this.top=e[1],this.right=e[2],this.bottom=e[3];else if(i===1){var o=e[0];this.left=o.left,this.top=o.top,this.right=o.right,this.bottom=o.bottom}else this.left=0,this.top=0,this.right=0,this.bottom=0},s.IntRect0=function(){this.left=0,this.top=0,this.right=0,this.bottom=0},s.IntRect0.prototype=s.IntRect.prototype,s.IntRect1=function(e){this.left=e.left,this.top=e.top,this.right=e.right,this.bottom=e.bottom},s.IntRect1.prototype=s.IntRect.prototype,s.IntRect4=function(e,i,o,l){this.left=e,this.top=i,this.right=o,this.bottom=l},s.IntRect4.prototype=s.IntRect.prototype,s.ClipType={ctIntersection:0,ctUnion:1,ctDifference:2,ctXor:3},s.PolyType={ptSubject:0,ptClip:1},s.PolyFillType={pftEvenOdd:0,pftNonZero:1,pftPositive:2,pftNegative:3},s.JoinType={jtSquare:0,jtRound:1,jtMiter:2},s.EndType={etOpenSquare:0,etOpenRound:1,etOpenButt:2,etClosedLine:3,etClosedPolygon:4},s.EdgeSide={esLeft:0,esRight:1},s.Direction={dRightToLeft:0,dLeftToRight:1},s.TEdge=function(){this.Bot=new s.IntPoint0,this.Curr=new s.IntPoint0,this.Top=new s.IntPoint0,this.Delta=new s.IntPoint0,this.Dx=0,this.PolyTyp=s.PolyType.ptSubject,this.Side=s.EdgeSide.esLeft,this.WindDelta=0,this.WindCnt=0,this.WindCnt2=0,this.OutIdx=0,this.Next=null,this.Prev=null,this.NextInLML=null,this.NextInAEL=null,this.PrevInAEL=null,this.NextInSEL=null,this.PrevInSEL=null},s.IntersectNode=function(){this.Edge1=null,this.Edge2=null,this.Pt=new s.IntPoint0},s.MyIntersectNodeSort=function(){},s.MyIntersectNodeSort.Compare=function(e,i){var o=i.Pt.Y-e.Pt.Y;return o>0?1:o<0?-1:0},s.LocalMinima=function(){this.Y=0,this.LeftBound=null,this.RightBound=null,this.Next=null},s.Scanbeam=function(){this.Y=0,this.Next=null},s.Maxima=function(){this.X=0,this.Next=null,this.Prev=null},s.OutRec=function(){this.Idx=0,this.IsHole=!1,this.IsOpen=!1,this.FirstLeft=null,this.Pts=null,this.BottomPt=null,this.PolyNode=null},s.OutPt=function(){this.Idx=0,this.Pt=new s.IntPoint0,this.Next=null,this.Prev=null},s.Join=function(){this.OutPt1=null,this.OutPt2=null,this.OffPt=new s.IntPoint0},s.ClipperBase=function(){this.m_MinimaList=null,this.m_CurrentLM=null,this.m_edges=new Array,this.m_UseFullRange=!1,this.m_HasOpenPaths=!1,this.PreserveCollinear=!1,this.m_Scanbeam=null,this.m_PolyOuts=null,this.m_ActiveEdges=null},s.ClipperBase.horizontal=-9007199254740992,s.ClipperBase.Skip=-2,s.ClipperBase.Unassigned=-1,s.ClipperBase.tolerance=1e-20,s.ClipperBase.loRange=47453132,s.ClipperBase.hiRange=0xfffffffffffff,s.ClipperBase.near_zero=function(e){return e>-s.ClipperBase.tolerance&&e<s.ClipperBase.tolerance},s.ClipperBase.IsHorizontal=function(e){return e.Delta.Y===0},s.ClipperBase.prototype.PointIsVertex=function(e,i){var o=i;do{if(s.IntPoint.op_Equality(o.Pt,e))return!0;o=o.Next}while(o!==i);return!1},s.ClipperBase.prototype.PointOnLineSegment=function(e,i,o,l){return l?e.X===i.X&&e.Y===i.Y||e.X===o.X&&e.Y===o.Y||e.X>i.X==e.X<o.X&&e.Y>i.Y==e.Y<o.Y&&Q.op_Equality(Q.Int128Mul(e.X-i.X,o.Y-i.Y),Q.Int128Mul(o.X-i.X,e.Y-i.Y)):e.X===i.X&&e.Y===i.Y||e.X===o.X&&e.Y===o.Y||e.X>i.X==e.X<o.X&&e.Y>i.Y==e.Y<o.Y&&(e.X-i.X)*(o.Y-i.Y)===(o.X-i.X)*(e.Y-i.Y)},s.ClipperBase.prototype.PointOnPolygon=function(e,i,o){for(var l=i;;){if(this.PointOnLineSegment(e,l.Pt,l.Next.Pt,o))return!0;if(l=l.Next,l===i)break}return!1},s.ClipperBase.prototype.SlopesEqual=s.ClipperBase.SlopesEqual=function(){var e=arguments,i=e.length,o,l,h,g,_,S,b;return i===3?(o=e[0],l=e[1],b=e[2],b?Q.op_Equality(Q.Int128Mul(o.Delta.Y,l.Delta.X),Q.Int128Mul(o.Delta.X,l.Delta.Y)):s.Cast_Int64(o.Delta.Y*l.Delta.X)===s.Cast_Int64(o.Delta.X*l.Delta.Y)):i===4?(h=e[0],g=e[1],_=e[2],b=e[3],b?Q.op_Equality(Q.Int128Mul(h.Y-g.Y,g.X-_.X),Q.Int128Mul(h.X-g.X,g.Y-_.Y)):s.Cast_Int64((h.Y-g.Y)*(g.X-_.X))-s.Cast_Int64((h.X-g.X)*(g.Y-_.Y))===0):(h=e[0],g=e[1],_=e[2],S=e[3],b=e[4],b?Q.op_Equality(Q.Int128Mul(h.Y-g.Y,_.X-S.X),Q.Int128Mul(h.X-g.X,_.Y-S.Y)):s.Cast_Int64((h.Y-g.Y)*(_.X-S.X))-s.Cast_Int64((h.X-g.X)*(_.Y-S.Y))===0)},s.ClipperBase.SlopesEqual3=function(e,i,o){return o?Q.op_Equality(Q.Int128Mul(e.Delta.Y,i.Delta.X),Q.Int128Mul(e.Delta.X,i.Delta.Y)):s.Cast_Int64(e.Delta.Y*i.Delta.X)===s.Cast_Int64(e.Delta.X*i.Delta.Y)},s.ClipperBase.SlopesEqual4=function(e,i,o,l){return l?Q.op_Equality(Q.Int128Mul(e.Y-i.Y,i.X-o.X),Q.Int128Mul(e.X-i.X,i.Y-o.Y)):s.Cast_Int64((e.Y-i.Y)*(i.X-o.X))-s.Cast_Int64((e.X-i.X)*(i.Y-o.Y))===0},s.ClipperBase.SlopesEqual5=function(e,i,o,l,h){return h?Q.op_Equality(Q.Int128Mul(e.Y-i.Y,o.X-l.X),Q.Int128Mul(e.X-i.X,o.Y-l.Y)):s.Cast_Int64((e.Y-i.Y)*(o.X-l.X))-s.Cast_Int64((e.X-i.X)*(o.Y-l.Y))===0},s.ClipperBase.prototype.Clear=function(){this.DisposeLocalMinimaList();for(var e=0,i=this.m_edges.length;e<i;++e){for(var o=0,l=this.m_edges[e].length;o<l;++o)this.m_edges[e][o]=null;s.Clear(this.m_edges[e])}s.Clear(this.m_edges),this.m_UseFullRange=!1,this.m_HasOpenPaths=!1},s.ClipperBase.prototype.DisposeLocalMinimaList=function(){for(;this.m_MinimaList!==null;){var e=this.m_MinimaList.Next;this.m_MinimaList=null,this.m_MinimaList=e}this.m_CurrentLM=null},s.ClipperBase.prototype.RangeTest=function(e,i){i.Value?(e.X>s.ClipperBase.hiRange||e.Y>s.ClipperBase.hiRange||-e.X>s.ClipperBase.hiRange||-e.Y>s.ClipperBase.hiRange)&&s.Error("Coordinate outside allowed range in RangeTest()."):(e.X>s.ClipperBase.loRange||e.Y>s.ClipperBase.loRange||-e.X>s.ClipperBase.loRange||-e.Y>s.ClipperBase.loRange)&&(i.Value=!0,this.RangeTest(e,i))},s.ClipperBase.prototype.InitEdge=function(e,i,o,l){e.Next=i,e.Prev=o,e.Curr.X=l.X,e.Curr.Y=l.Y,s.use_xyz&&(e.Curr.Z=l.Z),e.OutIdx=-1},s.ClipperBase.prototype.InitEdge2=function(e,i){e.Curr.Y>=e.Next.Curr.Y?(e.Bot.X=e.Curr.X,e.Bot.Y=e.Curr.Y,s.use_xyz&&(e.Bot.Z=e.Curr.Z),e.Top.X=e.Next.Curr.X,e.Top.Y=e.Next.Curr.Y,s.use_xyz&&(e.Top.Z=e.Next.Curr.Z)):(e.Top.X=e.Curr.X,e.Top.Y=e.Curr.Y,s.use_xyz&&(e.Top.Z=e.Curr.Z),e.Bot.X=e.Next.Curr.X,e.Bot.Y=e.Next.Curr.Y,s.use_xyz&&(e.Bot.Z=e.Next.Curr.Z)),this.SetDx(e),e.PolyTyp=i},s.ClipperBase.prototype.FindNextLocMin=function(e){for(var i;;){for(;s.IntPoint.op_Inequality(e.Bot,e.Prev.Bot)||s.IntPoint.op_Equality(e.Curr,e.Top);)e=e.Next;if(e.Dx!==s.ClipperBase.horizontal&&e.Prev.Dx!==s.ClipperBase.horizontal)break;for(;e.Prev.Dx===s.ClipperBase.horizontal;)e=e.Prev;for(i=e;e.Dx===s.ClipperBase.horizontal;)e=e.Next;if(e.Top.Y!==e.Prev.Bot.Y){i.Prev.Bot.X<e.Bot.X&&(e=i);break}}return e},s.ClipperBase.prototype.ProcessBound=function(e,i){var o,l=e,h;if(l.OutIdx===s.ClipperBase.Skip){if(e=l,i){for(;e.Top.Y===e.Next.Bot.Y;)e=e.Next;for(;e!==l&&e.Dx===s.ClipperBase.horizontal;)e=e.Prev}else{for(;e.Top.Y===e.Prev.Bot.Y;)e=e.Prev;for(;e!==l&&e.Dx===s.ClipperBase.horizontal;)e=e.Next}if(e===l)i?l=e.Next:l=e.Prev;else{i?e=l.Next:e=l.Prev;var g=new s.LocalMinima;g.Next=null,g.Y=e.Bot.Y,g.LeftBound=null,g.RightBound=e,e.WindDelta=0,l=this.ProcessBound(e,i),this.InsertLocalMinima(g)}return l}if(e.Dx===s.ClipperBase.horizontal&&(i?o=e.Prev:o=e.Next,o.Dx===s.ClipperBase.horizontal?o.Bot.X!==e.Bot.X&&o.Top.X!==e.Bot.X&&this.ReverseHorizontal(e):o.Bot.X!==e.Bot.X&&this.ReverseHorizontal(e)),o=e,i){for(;l.Top.Y===l.Next.Bot.Y&&l.Next.OutIdx!==s.ClipperBase.Skip;)l=l.Next;if(l.Dx===s.ClipperBase.horizontal&&l.Next.OutIdx!==s.ClipperBase.Skip){for(h=l;h.Prev.Dx===s.ClipperBase.horizontal;)h=h.Prev;h.Prev.Top.X>l.Next.Top.X&&(l=h.Prev)}for(;e!==l;)e.NextInLML=e.Next,e.Dx===s.ClipperBase.horizontal&&e!==o&&e.Bot.X!==e.Prev.Top.X&&this.ReverseHorizontal(e),e=e.Next;e.Dx===s.ClipperBase.horizontal&&e!==o&&e.Bot.X!==e.Prev.Top.X&&this.ReverseHorizontal(e),l=l.Next}else{for(;l.Top.Y===l.Prev.Bot.Y&&l.Prev.OutIdx!==s.ClipperBase.Skip;)l=l.Prev;if(l.Dx===s.ClipperBase.horizontal&&l.Prev.OutIdx!==s.ClipperBase.Skip){for(h=l;h.Next.Dx===s.ClipperBase.horizontal;)h=h.Next;(h.Next.Top.X===l.Prev.Top.X||h.Next.Top.X>l.Prev.Top.X)&&(l=h.Next)}for(;e!==l;)e.NextInLML=e.Prev,e.Dx===s.ClipperBase.horizontal&&e!==o&&e.Bot.X!==e.Next.Top.X&&this.ReverseHorizontal(e),e=e.Prev;e.Dx===s.ClipperBase.horizontal&&e!==o&&e.Bot.X!==e.Next.Top.X&&this.ReverseHorizontal(e),l=l.Prev}return l},s.ClipperBase.prototype.AddPath=function(e,i,o){s.use_lines?!o&&i===s.PolyType.ptClip&&s.Error("AddPath: Open paths must be subject."):o||s.Error("AddPath: Open paths have been disabled.");var l=e.length-1;if(o)for(;l>0&&s.IntPoint.op_Equality(e[l],e[0]);)--l;for(;l>0&&s.IntPoint.op_Equality(e[l],e[l-1]);)--l;if(o&&l<2||!o&&l<1)return!1;for(var h=new Array,g=0;g<=l;g++)h.push(new s.TEdge);var _=!0;h[1].Curr.X=e[1].X,h[1].Curr.Y=e[1].Y,s.use_xyz&&(h[1].Curr.Z=e[1].Z);var S={Value:this.m_UseFullRange};this.RangeTest(e[0],S),this.m_UseFullRange=S.Value,S.Value=this.m_UseFullRange,this.RangeTest(e[l],S),this.m_UseFullRange=S.Value,this.InitEdge(h[0],h[1],h[l],e[0]),this.InitEdge(h[l],h[0],h[l-1],e[l]);for(var g=l-1;g>=1;--g)S.Value=this.m_UseFullRange,this.RangeTest(e[g],S),this.m_UseFullRange=S.Value,this.InitEdge(h[g],h[g+1],h[g-1],e[g]);for(var b=h[0],I=b,B=b;;){if(I.Curr===I.Next.Curr&&(o||I.Next!==b)){if(I===I.Next)break;I===b&&(b=I.Next),I=this.RemoveEdge(I),B=I;continue}if(I.Prev===I.Next)break;if(o&&s.ClipperBase.SlopesEqual4(I.Prev.Curr,I.Curr,I.Next.Curr,this.m_UseFullRange)&&(!this.PreserveCollinear||!this.Pt2IsBetweenPt1AndPt3(I.Prev.Curr,I.Curr,I.Next.Curr))){I===b&&(b=I.Next),I=this.RemoveEdge(I),I=I.Prev,B=I;continue}if(I=I.Next,I===B||!o&&I.Next===b)break}if(!o&&I===I.Next||o&&I.Prev===I.Next)return!1;o||(this.m_HasOpenPaths=!0,b.Prev.OutIdx=s.ClipperBase.Skip),I=b;do this.InitEdge2(I,i),I=I.Next,_&&I.Curr.Y!==b.Curr.Y&&(_=!1);while(I!==b);if(_){if(o)return!1;I.Prev.OutIdx=s.ClipperBase.Skip;var U=new s.LocalMinima;for(U.Next=null,U.Y=I.Bot.Y,U.LeftBound=null,U.RightBound=I,U.RightBound.Side=s.EdgeSide.esRight,U.RightBound.WindDelta=0;I.Bot.X!==I.Prev.Top.X&&this.ReverseHorizontal(I),I.Next.OutIdx!==s.ClipperBase.Skip;)I.NextInLML=I.Next,I=I.Next;return this.InsertLocalMinima(U),this.m_edges.push(h),!0}this.m_edges.push(h);var k,J=null;for(s.IntPoint.op_Equality(I.Prev.Bot,I.Prev.Top)&&(I=I.Next);I=this.FindNextLocMin(I),I!==J;){J===null&&(J=I);var U=new s.LocalMinima;U.Next=null,U.Y=I.Bot.Y,I.Dx<I.Prev.Dx?(U.LeftBound=I.Prev,U.RightBound=I,k=!1):(U.LeftBound=I,U.RightBound=I.Prev,k=!0),U.LeftBound.Side=s.EdgeSide.esLeft,U.RightBound.Side=s.EdgeSide.esRight,o?U.LeftBound.Next===U.RightBound?U.LeftBound.WindDelta=-1:U.LeftBound.WindDelta=1:U.LeftBound.WindDelta=0,U.RightBound.WindDelta=-U.LeftBound.WindDelta,I=this.ProcessBound(U.LeftBound,k),I.OutIdx===s.ClipperBase.Skip&&(I=this.ProcessBound(I,k));var tt=this.ProcessBound(U.RightBound,!k);tt.OutIdx===s.ClipperBase.Skip&&(tt=this.ProcessBound(tt,!k)),U.LeftBound.OutIdx===s.ClipperBase.Skip?U.LeftBound=null:U.RightBound.OutIdx===s.ClipperBase.Skip&&(U.RightBound=null),this.InsertLocalMinima(U),k||(I=tt)}return!0},s.ClipperBase.prototype.AddPaths=function(e,i,o){for(var l=!1,h=0,g=e.length;h<g;++h)this.AddPath(e[h],i,o)&&(l=!0);return l},s.ClipperBase.prototype.Pt2IsBetweenPt1AndPt3=function(e,i,o){return s.IntPoint.op_Equality(e,o)||s.IntPoint.op_Equality(e,i)||s.IntPoint.op_Equality(o,i)?!1:e.X!==o.X?i.X>e.X==i.X<o.X:i.Y>e.Y==i.Y<o.Y},s.ClipperBase.prototype.RemoveEdge=function(e){e.Prev.Next=e.Next,e.Next.Prev=e.Prev;var i=e.Next;return e.Prev=null,i},s.ClipperBase.prototype.SetDx=function(e){e.Delta.X=e.Top.X-e.Bot.X,e.Delta.Y=e.Top.Y-e.Bot.Y,e.Delta.Y===0?e.Dx=s.ClipperBase.horizontal:e.Dx=e.Delta.X/e.Delta.Y},s.ClipperBase.prototype.InsertLocalMinima=function(e){if(this.m_MinimaList===null)this.m_MinimaList=e;else if(e.Y>=this.m_MinimaList.Y)e.Next=this.m_MinimaList,this.m_MinimaList=e;else{for(var i=this.m_MinimaList;i.Next!==null&&e.Y<i.Next.Y;)i=i.Next;e.Next=i.Next,i.Next=e}},s.ClipperBase.prototype.PopLocalMinima=function(e,i){return i.v=this.m_CurrentLM,this.m_CurrentLM!==null&&this.m_CurrentLM.Y===e?(this.m_CurrentLM=this.m_CurrentLM.Next,!0):!1},s.ClipperBase.prototype.ReverseHorizontal=function(e){var i=e.Top.X;e.Top.X=e.Bot.X,e.Bot.X=i,s.use_xyz&&(i=e.Top.Z,e.Top.Z=e.Bot.Z,e.Bot.Z=i)},s.ClipperBase.prototype.Reset=function(){if(this.m_CurrentLM=this.m_MinimaList,this.m_CurrentLM!==null){this.m_Scanbeam=null;for(var e=this.m_MinimaList;e!==null;){this.InsertScanbeam(e.Y);var i=e.LeftBound;i!==null&&(i.Curr.X=i.Bot.X,i.Curr.Y=i.Bot.Y,s.use_xyz&&(i.Curr.Z=i.Bot.Z),i.OutIdx=s.ClipperBase.Unassigned),i=e.RightBound,i!==null&&(i.Curr.X=i.Bot.X,i.Curr.Y=i.Bot.Y,s.use_xyz&&(i.Curr.Z=i.Bot.Z),i.OutIdx=s.ClipperBase.Unassigned),e=e.Next}this.m_ActiveEdges=null}},s.ClipperBase.prototype.InsertScanbeam=function(e){if(this.m_Scanbeam===null)this.m_Scanbeam=new s.Scanbeam,this.m_Scanbeam.Next=null,this.m_Scanbeam.Y=e;else if(e>this.m_Scanbeam.Y){var i=new s.Scanbeam;i.Y=e,i.Next=this.m_Scanbeam,this.m_Scanbeam=i}else{for(var o=this.m_Scanbeam;o.Next!==null&&e<=o.Next.Y;)o=o.Next;if(e===o.Y)return;var l=new s.Scanbeam;l.Y=e,l.Next=o.Next,o.Next=l}},s.ClipperBase.prototype.PopScanbeam=function(e){return this.m_Scanbeam===null?(e.v=0,!1):(e.v=this.m_Scanbeam.Y,this.m_Scanbeam=this.m_Scanbeam.Next,!0)},s.ClipperBase.prototype.LocalMinimaPending=function(){return this.m_CurrentLM!==null},s.ClipperBase.prototype.CreateOutRec=function(){var e=new s.OutRec;return e.Idx=s.ClipperBase.Unassigned,e.IsHole=!1,e.IsOpen=!1,e.FirstLeft=null,e.Pts=null,e.BottomPt=null,e.PolyNode=null,this.m_PolyOuts.push(e),e.Idx=this.m_PolyOuts.length-1,e},s.ClipperBase.prototype.DisposeOutRec=function(e){var i=this.m_PolyOuts[e];i.Pts=null,i=null,this.m_PolyOuts[e]=null},s.ClipperBase.prototype.UpdateEdgeIntoAEL=function(e){e.NextInLML===null&&s.Error("UpdateEdgeIntoAEL: invalid call");var i=e.PrevInAEL,o=e.NextInAEL;return e.NextInLML.OutIdx=e.OutIdx,i!==null?i.NextInAEL=e.NextInLML:this.m_ActiveEdges=e.NextInLML,o!==null&&(o.PrevInAEL=e.NextInLML),e.NextInLML.Side=e.Side,e.NextInLML.WindDelta=e.WindDelta,e.NextInLML.WindCnt=e.WindCnt,e.NextInLML.WindCnt2=e.WindCnt2,e=e.NextInLML,e.Curr.X=e.Bot.X,e.Curr.Y=e.Bot.Y,e.PrevInAEL=i,e.NextInAEL=o,s.ClipperBase.IsHorizontal(e)||this.InsertScanbeam(e.Top.Y),e},s.ClipperBase.prototype.SwapPositionsInAEL=function(e,i){if(!(e.NextInAEL===e.PrevInAEL||i.NextInAEL===i.PrevInAEL)){if(e.NextInAEL===i){var o=i.NextInAEL;o!==null&&(o.PrevInAEL=e);var l=e.PrevInAEL;l!==null&&(l.NextInAEL=i),i.PrevInAEL=l,i.NextInAEL=e,e.PrevInAEL=i,e.NextInAEL=o}else if(i.NextInAEL===e){var h=e.NextInAEL;h!==null&&(h.PrevInAEL=i);var g=i.PrevInAEL;g!==null&&(g.NextInAEL=e),e.PrevInAEL=g,e.NextInAEL=i,i.PrevInAEL=e,i.NextInAEL=h}else{var _=e.NextInAEL,S=e.PrevInAEL;e.NextInAEL=i.NextInAEL,e.NextInAEL!==null&&(e.NextInAEL.PrevInAEL=e),e.PrevInAEL=i.PrevInAEL,e.PrevInAEL!==null&&(e.PrevInAEL.NextInAEL=e),i.NextInAEL=_,i.NextInAEL!==null&&(i.NextInAEL.PrevInAEL=i),i.PrevInAEL=S,i.PrevInAEL!==null&&(i.PrevInAEL.NextInAEL=i)}e.PrevInAEL===null?this.m_ActiveEdges=e:i.PrevInAEL===null&&(this.m_ActiveEdges=i)}},s.ClipperBase.prototype.DeleteFromAEL=function(e){var i=e.PrevInAEL,o=e.NextInAEL;i===null&&o===null&&e!==this.m_ActiveEdges||(i!==null?i.NextInAEL=o:this.m_ActiveEdges=o,o!==null&&(o.PrevInAEL=i),e.NextInAEL=null,e.PrevInAEL=null)},s.Clipper=function(e){typeof e>"u"&&(e=0),this.m_PolyOuts=null,this.m_ClipType=s.ClipType.ctIntersection,this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=null,this.m_IntersectNodeComparer=null,this.m_ExecuteLocked=!1,this.m_ClipFillType=s.PolyFillType.pftEvenOdd,this.m_SubjFillType=s.PolyFillType.pftEvenOdd,this.m_Joins=null,this.m_GhostJoins=null,this.m_UsingPolyTree=!1,this.ReverseSolution=!1,this.StrictlySimple=!1,s.ClipperBase.call(this),this.m_Scanbeam=null,this.m_Maxima=null,this.m_ActiveEdges=null,this.m_SortedEdges=null,this.m_IntersectList=new Array,this.m_IntersectNodeComparer=s.MyIntersectNodeSort.Compare,this.m_ExecuteLocked=!1,this.m_UsingPolyTree=!1,this.m_PolyOuts=new Array,this.m_Joins=new Array,this.m_GhostJoins=new Array,this.ReverseSolution=(1&e)!==0,this.StrictlySimple=(2&e)!==0,this.PreserveCollinear=(4&e)!==0,s.use_xyz&&(this.ZFillFunction=null)},s.Clipper.ioReverseSolution=1,s.Clipper.ioStrictlySimple=2,s.Clipper.ioPreserveCollinear=4,s.Clipper.prototype.Clear=function(){this.m_edges.length!==0&&(this.DisposeAllPolyPts(),s.ClipperBase.prototype.Clear.call(this))},s.Clipper.prototype.InsertMaxima=function(e){var i=new s.Maxima;if(i.X=e,this.m_Maxima===null)this.m_Maxima=i,this.m_Maxima.Next=null,this.m_Maxima.Prev=null;else if(e<this.m_Maxima.X)i.Next=this.m_Maxima,i.Prev=null,this.m_Maxima=i;else{for(var o=this.m_Maxima;o.Next!==null&&e>=o.Next.X;)o=o.Next;if(e===o.X)return;i.Next=o.Next,i.Prev=o,o.Next!==null&&(o.Next.Prev=i),o.Next=i}},s.Clipper.prototype.Execute=function(){var e=arguments,i=e.length,o=e[1]instanceof s.PolyTree;if(i===4&&!o){var l=e[0],h=e[1],g=e[2],_=e[3];if(this.m_ExecuteLocked)return!1;this.m_HasOpenPaths&&s.Error("Error: PolyTree struct is needed for open path clipping."),this.m_ExecuteLocked=!0,s.Clear(h),this.m_SubjFillType=g,this.m_ClipFillType=_,this.m_ClipType=l,this.m_UsingPolyTree=!1;try{var S=this.ExecuteInternal();S&&this.BuildResult(h)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return S}else if(i===4&&o){var l=e[0],b=e[1],g=e[2],_=e[3];if(this.m_ExecuteLocked)return!1;this.m_ExecuteLocked=!0,this.m_SubjFillType=g,this.m_ClipFillType=_,this.m_ClipType=l,this.m_UsingPolyTree=!0;try{var S=this.ExecuteInternal();S&&this.BuildResult2(b)}finally{this.DisposeAllPolyPts(),this.m_ExecuteLocked=!1}return S}else if(i===2&&!o){var l=e[0],h=e[1];return this.Execute(l,h,s.PolyFillType.pftEvenOdd,s.PolyFillType.pftEvenOdd)}else if(i===2&&o){var l=e[0],b=e[1];return this.Execute(l,b,s.PolyFillType.pftEvenOdd,s.PolyFillType.pftEvenOdd)}},s.Clipper.prototype.FixHoleLinkage=function(e){if(!(e.FirstLeft===null||e.IsHole!==e.FirstLeft.IsHole&&e.FirstLeft.Pts!==null)){for(var i=e.FirstLeft;i!==null&&(i.IsHole===e.IsHole||i.Pts===null);)i=i.FirstLeft;e.FirstLeft=i}},s.Clipper.prototype.ExecuteInternal=function(){try{this.Reset(),this.m_SortedEdges=null,this.m_Maxima=null;var e={},i={};if(!this.PopScanbeam(e))return!1;for(this.InsertLocalMinimaIntoAEL(e.v);this.PopScanbeam(i)||this.LocalMinimaPending();){if(this.ProcessHorizontals(),this.m_GhostJoins.length=0,!this.ProcessIntersections(i.v))return!1;this.ProcessEdgesAtTopOfScanbeam(i.v),e.v=i.v,this.InsertLocalMinimaIntoAEL(e.v)}var o,l,h;for(l=0,h=this.m_PolyOuts.length;l<h;l++)o=this.m_PolyOuts[l],!(o.Pts===null||o.IsOpen)&&(o.IsHole^this.ReverseSolution)==this.Area$1(o)>0&&this.ReversePolyPtLinks(o.Pts);for(this.JoinCommonEdges(),l=0,h=this.m_PolyOuts.length;l<h;l++)o=this.m_PolyOuts[l],o.Pts!==null&&(o.IsOpen?this.FixupOutPolyline(o):this.FixupOutPolygon(o));return this.StrictlySimple&&this.DoSimplePolygons(),!0}finally{this.m_Joins.length=0,this.m_GhostJoins.length=0}},s.Clipper.prototype.DisposeAllPolyPts=function(){for(var e=0,i=this.m_PolyOuts.length;e<i;++e)this.DisposeOutRec(e);s.Clear(this.m_PolyOuts)},s.Clipper.prototype.AddJoin=function(e,i,o){var l=new s.Join;l.OutPt1=e,l.OutPt2=i,l.OffPt.X=o.X,l.OffPt.Y=o.Y,s.use_xyz&&(l.OffPt.Z=o.Z),this.m_Joins.push(l)},s.Clipper.prototype.AddGhostJoin=function(e,i){var o=new s.Join;o.OutPt1=e,o.OffPt.X=i.X,o.OffPt.Y=i.Y,s.use_xyz&&(o.OffPt.Z=i.Z),this.m_GhostJoins.push(o)},s.Clipper.prototype.SetZ=function(e,i,o){if(this.ZFillFunction!==null){if(e.Z!==0||this.ZFillFunction===null)return;s.IntPoint.op_Equality(e,i.Bot)?e.Z=i.Bot.Z:s.IntPoint.op_Equality(e,i.Top)?e.Z=i.Top.Z:s.IntPoint.op_Equality(e,o.Bot)?e.Z=o.Bot.Z:s.IntPoint.op_Equality(e,o.Top)?e.Z=o.Top.Z:this.ZFillFunction(i.Bot,i.Top,o.Bot,o.Top,e)}},s.Clipper.prototype.InsertLocalMinimaIntoAEL=function(e){for(var i={},o,l;this.PopLocalMinima(e,i);){o=i.v.LeftBound,l=i.v.RightBound;var h=null;if(o===null?(this.InsertEdgeIntoAEL(l,null),this.SetWindingCount(l),this.IsContributing(l)&&(h=this.AddOutPt(l,l.Bot))):l===null?(this.InsertEdgeIntoAEL(o,null),this.SetWindingCount(o),this.IsContributing(o)&&(h=this.AddOutPt(o,o.Bot)),this.InsertScanbeam(o.Top.Y)):(this.InsertEdgeIntoAEL(o,null),this.InsertEdgeIntoAEL(l,o),this.SetWindingCount(o),l.WindCnt=o.WindCnt,l.WindCnt2=o.WindCnt2,this.IsContributing(o)&&(h=this.AddLocalMinPoly(o,l,o.Bot)),this.InsertScanbeam(o.Top.Y)),l!==null&&(s.ClipperBase.IsHorizontal(l)?(l.NextInLML!==null&&this.InsertScanbeam(l.NextInLML.Top.Y),this.AddEdgeToSEL(l)):this.InsertScanbeam(l.Top.Y)),!(o===null||l===null)){if(h!==null&&s.ClipperBase.IsHorizontal(l)&&this.m_GhostJoins.length>0&&l.WindDelta!==0)for(var g=0,_=this.m_GhostJoins.length;g<_;g++){var S=this.m_GhostJoins[g];this.HorzSegmentsOverlap(S.OutPt1.Pt.X,S.OffPt.X,l.Bot.X,l.Top.X)&&this.AddJoin(S.OutPt1,h,S.OffPt)}if(o.OutIdx>=0&&o.PrevInAEL!==null&&o.PrevInAEL.Curr.X===o.Bot.X&&o.PrevInAEL.OutIdx>=0&&s.ClipperBase.SlopesEqual5(o.PrevInAEL.Curr,o.PrevInAEL.Top,o.Curr,o.Top,this.m_UseFullRange)&&o.WindDelta!==0&&o.PrevInAEL.WindDelta!==0){var b=this.AddOutPt(o.PrevInAEL,o.Bot);this.AddJoin(h,b,o.Top)}if(o.NextInAEL!==l){if(l.OutIdx>=0&&l.PrevInAEL.OutIdx>=0&&s.ClipperBase.SlopesEqual5(l.PrevInAEL.Curr,l.PrevInAEL.Top,l.Curr,l.Top,this.m_UseFullRange)&&l.WindDelta!==0&&l.PrevInAEL.WindDelta!==0){var b=this.AddOutPt(l.PrevInAEL,l.Bot);this.AddJoin(h,b,l.Top)}var I=o.NextInAEL;if(I!==null)for(;I!==l;)this.IntersectEdges(l,I,o.Curr),I=I.NextInAEL}}}},s.Clipper.prototype.InsertEdgeIntoAEL=function(e,i){if(this.m_ActiveEdges===null)e.PrevInAEL=null,e.NextInAEL=null,this.m_ActiveEdges=e;else if(i===null&&this.E2InsertsBeforeE1(this.m_ActiveEdges,e))e.PrevInAEL=null,e.NextInAEL=this.m_ActiveEdges,this.m_ActiveEdges.PrevInAEL=e,this.m_ActiveEdges=e;else{for(i===null&&(i=this.m_ActiveEdges);i.NextInAEL!==null&&!this.E2InsertsBeforeE1(i.NextInAEL,e);)i=i.NextInAEL;e.NextInAEL=i.NextInAEL,i.NextInAEL!==null&&(i.NextInAEL.PrevInAEL=e),e.PrevInAEL=i,i.NextInAEL=e}},s.Clipper.prototype.E2InsertsBeforeE1=function(e,i){return i.Curr.X===e.Curr.X?i.Top.Y>e.Top.Y?i.Top.X<s.Clipper.TopX(e,i.Top.Y):e.Top.X>s.Clipper.TopX(i,e.Top.Y):i.Curr.X<e.Curr.X},s.Clipper.prototype.IsEvenOddFillType=function(e){return e.PolyTyp===s.PolyType.ptSubject?this.m_SubjFillType===s.PolyFillType.pftEvenOdd:this.m_ClipFillType===s.PolyFillType.pftEvenOdd},s.Clipper.prototype.IsEvenOddAltFillType=function(e){return e.PolyTyp===s.PolyType.ptSubject?this.m_ClipFillType===s.PolyFillType.pftEvenOdd:this.m_SubjFillType===s.PolyFillType.pftEvenOdd},s.Clipper.prototype.IsContributing=function(e){var i,o;switch(e.PolyTyp===s.PolyType.ptSubject?(i=this.m_SubjFillType,o=this.m_ClipFillType):(i=this.m_ClipFillType,o=this.m_SubjFillType),i){case s.PolyFillType.pftEvenOdd:if(e.WindDelta===0&&e.WindCnt!==1)return!1;break;case s.PolyFillType.pftNonZero:if(Math.abs(e.WindCnt)!==1)return!1;break;case s.PolyFillType.pftPositive:if(e.WindCnt!==1)return!1;break;default:if(e.WindCnt!==-1)return!1;break}switch(this.m_ClipType){case s.ClipType.ctIntersection:switch(o){case s.PolyFillType.pftEvenOdd:case s.PolyFillType.pftNonZero:return e.WindCnt2!==0;case s.PolyFillType.pftPositive:return e.WindCnt2>0;default:return e.WindCnt2<0}case s.ClipType.ctUnion:switch(o){case s.PolyFillType.pftEvenOdd:case s.PolyFillType.pftNonZero:return e.WindCnt2===0;case s.PolyFillType.pftPositive:return e.WindCnt2<=0;default:return e.WindCnt2>=0}case s.ClipType.ctDifference:if(e.PolyTyp===s.PolyType.ptSubject)switch(o){case s.PolyFillType.pftEvenOdd:case s.PolyFillType.pftNonZero:return e.WindCnt2===0;case s.PolyFillType.pftPositive:return e.WindCnt2<=0;default:return e.WindCnt2>=0}else switch(o){case s.PolyFillType.pftEvenOdd:case s.PolyFillType.pftNonZero:return e.WindCnt2!==0;case s.PolyFillType.pftPositive:return e.WindCnt2>0;default:return e.WindCnt2<0}case s.ClipType.ctXor:if(e.WindDelta===0)switch(o){case s.PolyFillType.pftEvenOdd:case s.PolyFillType.pftNonZero:return e.WindCnt2===0;case s.PolyFillType.pftPositive:return e.WindCnt2<=0;default:return e.WindCnt2>=0}else return!0}return!0},s.Clipper.prototype.SetWindingCount=function(e){for(var i=e.PrevInAEL;i!==null&&(i.PolyTyp!==e.PolyTyp||i.WindDelta===0);)i=i.PrevInAEL;if(i===null){var o=e.PolyTyp===s.PolyType.ptSubject?this.m_SubjFillType:this.m_ClipFillType;e.WindDelta===0?e.WindCnt=o===s.PolyFillType.pftNegative?-1:1:e.WindCnt=e.WindDelta,e.WindCnt2=0,i=this.m_ActiveEdges}else if(e.WindDelta===0&&this.m_ClipType!==s.ClipType.ctUnion)e.WindCnt=1,e.WindCnt2=i.WindCnt2,i=i.NextInAEL;else if(this.IsEvenOddFillType(e)){if(e.WindDelta===0){for(var l=!0,h=i.PrevInAEL;h!==null;)h.PolyTyp===i.PolyTyp&&h.WindDelta!==0&&(l=!l),h=h.PrevInAEL;e.WindCnt=l?0:1}else e.WindCnt=e.WindDelta;e.WindCnt2=i.WindCnt2,i=i.NextInAEL}else i.WindCnt*i.WindDelta<0?Math.abs(i.WindCnt)>1?i.WindDelta*e.WindDelta<0?e.WindCnt=i.WindCnt:e.WindCnt=i.WindCnt+e.WindDelta:e.WindCnt=e.WindDelta===0?1:e.WindDelta:e.WindDelta===0?e.WindCnt=i.WindCnt<0?i.WindCnt-1:i.WindCnt+1:i.WindDelta*e.WindDelta<0?e.WindCnt=i.WindCnt:e.WindCnt=i.WindCnt+e.WindDelta,e.WindCnt2=i.WindCnt2,i=i.NextInAEL;if(this.IsEvenOddAltFillType(e))for(;i!==e;)i.WindDelta!==0&&(e.WindCnt2=e.WindCnt2===0?1:0),i=i.NextInAEL;else for(;i!==e;)e.WindCnt2+=i.WindDelta,i=i.NextInAEL},s.Clipper.prototype.AddEdgeToSEL=function(e){this.m_SortedEdges===null?(this.m_SortedEdges=e,e.PrevInSEL=null,e.NextInSEL=null):(e.NextInSEL=this.m_SortedEdges,e.PrevInSEL=null,this.m_SortedEdges.PrevInSEL=e,this.m_SortedEdges=e)},s.Clipper.prototype.PopEdgeFromSEL=function(e){if(e.v=this.m_SortedEdges,e.v===null)return!1;var i=e.v;return this.m_SortedEdges=e.v.NextInSEL,this.m_SortedEdges!==null&&(this.m_SortedEdges.PrevInSEL=null),i.NextInSEL=null,i.PrevInSEL=null,!0},s.Clipper.prototype.CopyAELToSEL=function(){var e=this.m_ActiveEdges;for(this.m_SortedEdges=e;e!==null;)e.PrevInSEL=e.PrevInAEL,e.NextInSEL=e.NextInAEL,e=e.NextInAEL},s.Clipper.prototype.SwapPositionsInSEL=function(e,i){if(!(e.NextInSEL===null&&e.PrevInSEL===null)&&!(i.NextInSEL===null&&i.PrevInSEL===null)){if(e.NextInSEL===i){var o=i.NextInSEL;o!==null&&(o.PrevInSEL=e);var l=e.PrevInSEL;l!==null&&(l.NextInSEL=i),i.PrevInSEL=l,i.NextInSEL=e,e.PrevInSEL=i,e.NextInSEL=o}else if(i.NextInSEL===e){var o=e.NextInSEL;o!==null&&(o.PrevInSEL=i);var l=i.PrevInSEL;l!==null&&(l.NextInSEL=e),e.PrevInSEL=l,e.NextInSEL=i,i.PrevInSEL=e,i.NextInSEL=o}else{var o=e.NextInSEL,l=e.PrevInSEL;e.NextInSEL=i.NextInSEL,e.NextInSEL!==null&&(e.NextInSEL.PrevInSEL=e),e.PrevInSEL=i.PrevInSEL,e.PrevInSEL!==null&&(e.PrevInSEL.NextInSEL=e),i.NextInSEL=o,i.NextInSEL!==null&&(i.NextInSEL.PrevInSEL=i),i.PrevInSEL=l,i.PrevInSEL!==null&&(i.PrevInSEL.NextInSEL=i)}e.PrevInSEL===null?this.m_SortedEdges=e:i.PrevInSEL===null&&(this.m_SortedEdges=i)}},s.Clipper.prototype.AddLocalMaxPoly=function(e,i,o){this.AddOutPt(e,o),i.WindDelta===0&&this.AddOutPt(i,o),e.OutIdx===i.OutIdx?(e.OutIdx=-1,i.OutIdx=-1):e.OutIdx<i.OutIdx?this.AppendPolygon(e,i):this.AppendPolygon(i,e)},s.Clipper.prototype.AddLocalMinPoly=function(e,i,o){var l,h,g;if(s.ClipperBase.IsHorizontal(i)||e.Dx>i.Dx?(l=this.AddOutPt(e,o),i.OutIdx=e.OutIdx,e.Side=s.EdgeSide.esLeft,i.Side=s.EdgeSide.esRight,h=e,h.PrevInAEL===i?g=i.PrevInAEL:g=h.PrevInAEL):(l=this.AddOutPt(i,o),e.OutIdx=i.OutIdx,e.Side=s.EdgeSide.esRight,i.Side=s.EdgeSide.esLeft,h=i,h.PrevInAEL===e?g=e.PrevInAEL:g=h.PrevInAEL),g!==null&&g.OutIdx>=0&&g.Top.Y<o.Y&&h.Top.Y<o.Y){var _=s.Clipper.TopX(g,o.Y),S=s.Clipper.TopX(h,o.Y);if(_===S&&h.WindDelta!==0&&g.WindDelta!==0&&s.ClipperBase.SlopesEqual5(new s.IntPoint2(_,o.Y),g.Top,new s.IntPoint2(S,o.Y),h.Top,this.m_UseFullRange)){var b=this.AddOutPt(g,o);this.AddJoin(l,b,h.Top)}}return l},s.Clipper.prototype.AddOutPt=function(e,i){if(e.OutIdx<0){var o=this.CreateOutRec();o.IsOpen=e.WindDelta===0;var l=new s.OutPt;return o.Pts=l,l.Idx=o.Idx,l.Pt.X=i.X,l.Pt.Y=i.Y,s.use_xyz&&(l.Pt.Z=i.Z),l.Next=l,l.Prev=l,o.IsOpen||this.SetHoleState(e,o),e.OutIdx=o.Idx,l}else{var o=this.m_PolyOuts[e.OutIdx],h=o.Pts,g=e.Side===s.EdgeSide.esLeft;if(g&&s.IntPoint.op_Equality(i,h.Pt))return h;if(!g&&s.IntPoint.op_Equality(i,h.Prev.Pt))return h.Prev;var l=new s.OutPt;return l.Idx=o.Idx,l.Pt.X=i.X,l.Pt.Y=i.Y,s.use_xyz&&(l.Pt.Z=i.Z),l.Next=h,l.Prev=h.Prev,l.Prev.Next=l,h.Prev=l,g&&(o.Pts=l),l}},s.Clipper.prototype.GetLastOutPt=function(e){var i=this.m_PolyOuts[e.OutIdx];return e.Side===s.EdgeSide.esLeft?i.Pts:i.Pts.Prev},s.Clipper.prototype.SwapPoints=function(e,i){var o=new s.IntPoint1(e.Value);e.Value.X=i.Value.X,e.Value.Y=i.Value.Y,s.use_xyz&&(e.Value.Z=i.Value.Z),i.Value.X=o.X,i.Value.Y=o.Y,s.use_xyz&&(i.Value.Z=o.Z)},s.Clipper.prototype.HorzSegmentsOverlap=function(e,i,o,l){var h;return e>i&&(h=e,e=i,i=h),o>l&&(h=o,o=l,l=h),e<l&&o<i},s.Clipper.prototype.SetHoleState=function(e,i){for(var o=e.PrevInAEL,l=null;o!==null;)o.OutIdx>=0&&o.WindDelta!==0&&(l===null?l=o:l.OutIdx===o.OutIdx&&(l=null)),o=o.PrevInAEL;l===null?(i.FirstLeft=null,i.IsHole=!1):(i.FirstLeft=this.m_PolyOuts[l.OutIdx],i.IsHole=!i.FirstLeft.IsHole)},s.Clipper.prototype.GetDx=function(e,i){return e.Y===i.Y?s.ClipperBase.horizontal:(i.X-e.X)/(i.Y-e.Y)},s.Clipper.prototype.FirstIsBottomPt=function(e,i){for(var o=e.Prev;s.IntPoint.op_Equality(o.Pt,e.Pt)&&o!==e;)o=o.Prev;var l=Math.abs(this.GetDx(e.Pt,o.Pt));for(o=e.Next;s.IntPoint.op_Equality(o.Pt,e.Pt)&&o!==e;)o=o.Next;var h=Math.abs(this.GetDx(e.Pt,o.Pt));for(o=i.Prev;s.IntPoint.op_Equality(o.Pt,i.Pt)&&o!==i;)o=o.Prev;var g=Math.abs(this.GetDx(i.Pt,o.Pt));for(o=i.Next;s.IntPoint.op_Equality(o.Pt,i.Pt)&&o!==i;)o=o.Next;var _=Math.abs(this.GetDx(i.Pt,o.Pt));return Math.max(l,h)===Math.max(g,_)&&Math.min(l,h)===Math.min(g,_)?this.Area(e)>0:l>=g&&l>=_||h>=g&&h>=_},s.Clipper.prototype.GetBottomPt=function(e){for(var i=null,o=e.Next;o!==e;)o.Pt.Y>e.Pt.Y?(e=o,i=null):o.Pt.Y===e.Pt.Y&&o.Pt.X<=e.Pt.X&&(o.Pt.X<e.Pt.X?(i=null,e=o):o.Next!==e&&o.Prev!==e&&(i=o)),o=o.Next;if(i!==null)for(;i!==o;)for(this.FirstIsBottomPt(o,i)||(e=i),i=i.Next;s.IntPoint.op_Inequality(i.Pt,e.Pt);)i=i.Next;return e},s.Clipper.prototype.GetLowermostRec=function(e,i){e.BottomPt===null&&(e.BottomPt=this.GetBottomPt(e.Pts)),i.BottomPt===null&&(i.BottomPt=this.GetBottomPt(i.Pts));var o=e.BottomPt,l=i.BottomPt;return o.Pt.Y>l.Pt.Y?e:o.Pt.Y<l.Pt.Y?i:o.Pt.X<l.Pt.X?e:o.Pt.X>l.Pt.X||o.Next===o?i:l.Next===l||this.FirstIsBottomPt(o,l)?e:i},s.Clipper.prototype.OutRec1RightOfOutRec2=function(e,i){do if(e=e.FirstLeft,e===i)return!0;while(e!==null);return!1},s.Clipper.prototype.GetOutRec=function(e){for(var i=this.m_PolyOuts[e];i!==this.m_PolyOuts[i.Idx];)i=this.m_PolyOuts[i.Idx];return i},s.Clipper.prototype.AppendPolygon=function(e,i){var o=this.m_PolyOuts[e.OutIdx],l=this.m_PolyOuts[i.OutIdx],h;this.OutRec1RightOfOutRec2(o,l)?h=l:this.OutRec1RightOfOutRec2(l,o)?h=o:h=this.GetLowermostRec(o,l);var g=o.Pts,_=g.Prev,S=l.Pts,b=S.Prev;e.Side===s.EdgeSide.esLeft?i.Side===s.EdgeSide.esLeft?(this.ReversePolyPtLinks(S),S.Next=g,g.Prev=S,_.Next=b,b.Prev=_,o.Pts=b):(b.Next=g,g.Prev=b,S.Prev=_,_.Next=S,o.Pts=S):i.Side===s.EdgeSide.esRight?(this.ReversePolyPtLinks(S),_.Next=b,b.Prev=_,S.Next=g,g.Prev=S):(_.Next=S,S.Prev=_,g.Prev=b,b.Next=g),o.BottomPt=null,h===l&&(l.FirstLeft!==o&&(o.FirstLeft=l.FirstLeft),o.IsHole=l.IsHole),l.Pts=null,l.BottomPt=null,l.FirstLeft=o;var I=e.OutIdx,B=i.OutIdx;e.OutIdx=-1,i.OutIdx=-1;for(var U=this.m_ActiveEdges;U!==null;){if(U.OutIdx===B){U.OutIdx=I,U.Side=e.Side;break}U=U.NextInAEL}l.Idx=o.Idx},s.Clipper.prototype.ReversePolyPtLinks=function(e){if(e!==null){var i,o;i=e;do o=i.Next,i.Next=i.Prev,i.Prev=o,i=o;while(i!==e)}},s.Clipper.SwapSides=function(e,i){var o=e.Side;e.Side=i.Side,i.Side=o},s.Clipper.SwapPolyIndexes=function(e,i){var o=e.OutIdx;e.OutIdx=i.OutIdx,i.OutIdx=o},s.Clipper.prototype.IntersectEdges=function(e,i,o){var l=e.OutIdx>=0,h=i.OutIdx>=0;if(s.use_xyz&&this.SetZ(o,e,i),s.use_lines&&(e.WindDelta===0||i.WindDelta===0)){if(e.WindDelta===0&&i.WindDelta===0)return;e.PolyTyp===i.PolyTyp&&e.WindDelta!==i.WindDelta&&this.m_ClipType===s.ClipType.ctUnion?e.WindDelta===0?h&&(this.AddOutPt(e,o),l&&(e.OutIdx=-1)):l&&(this.AddOutPt(i,o),h&&(i.OutIdx=-1)):e.PolyTyp!==i.PolyTyp&&(e.WindDelta===0&&Math.abs(i.WindCnt)===1&&(this.m_ClipType!==s.ClipType.ctUnion||i.WindCnt2===0)?(this.AddOutPt(e,o),l&&(e.OutIdx=-1)):i.WindDelta===0&&Math.abs(e.WindCnt)===1&&(this.m_ClipType!==s.ClipType.ctUnion||e.WindCnt2===0)&&(this.AddOutPt(i,o),h&&(i.OutIdx=-1)));return}if(e.PolyTyp===i.PolyTyp)if(this.IsEvenOddFillType(e)){var g=e.WindCnt;e.WindCnt=i.WindCnt,i.WindCnt=g}else e.WindCnt+i.WindDelta===0?e.WindCnt=-e.WindCnt:e.WindCnt+=i.WindDelta,i.WindCnt-e.WindDelta===0?i.WindCnt=-i.WindCnt:i.WindCnt-=e.WindDelta;else this.IsEvenOddFillType(i)?e.WindCnt2=e.WindCnt2===0?1:0:e.WindCnt2+=i.WindDelta,this.IsEvenOddFillType(e)?i.WindCnt2=i.WindCnt2===0?1:0:i.WindCnt2-=e.WindDelta;var _,S,b,I;e.PolyTyp===s.PolyType.ptSubject?(_=this.m_SubjFillType,b=this.m_ClipFillType):(_=this.m_ClipFillType,b=this.m_SubjFillType),i.PolyTyp===s.PolyType.ptSubject?(S=this.m_SubjFillType,I=this.m_ClipFillType):(S=this.m_ClipFillType,I=this.m_SubjFillType);var B,U;switch(_){case s.PolyFillType.pftPositive:B=e.WindCnt;break;case s.PolyFillType.pftNegative:B=-e.WindCnt;break;default:B=Math.abs(e.WindCnt);break}switch(S){case s.PolyFillType.pftPositive:U=i.WindCnt;break;case s.PolyFillType.pftNegative:U=-i.WindCnt;break;default:U=Math.abs(i.WindCnt);break}if(l&&h)B!==0&&B!==1||U!==0&&U!==1||e.PolyTyp!==i.PolyTyp&&this.m_ClipType!==s.ClipType.ctXor?this.AddLocalMaxPoly(e,i,o):(this.AddOutPt(e,o),this.AddOutPt(i,o),s.Clipper.SwapSides(e,i),s.Clipper.SwapPolyIndexes(e,i));else if(l)(U===0||U===1)&&(this.AddOutPt(e,o),s.Clipper.SwapSides(e,i),s.Clipper.SwapPolyIndexes(e,i));else if(h)(B===0||B===1)&&(this.AddOutPt(i,o),s.Clipper.SwapSides(e,i),s.Clipper.SwapPolyIndexes(e,i));else if((B===0||B===1)&&(U===0||U===1)){var k,J;switch(b){case s.PolyFillType.pftPositive:k=e.WindCnt2;break;case s.PolyFillType.pftNegative:k=-e.WindCnt2;break;default:k=Math.abs(e.WindCnt2);break}switch(I){case s.PolyFillType.pftPositive:J=i.WindCnt2;break;case s.PolyFillType.pftNegative:J=-i.WindCnt2;break;default:J=Math.abs(i.WindCnt2);break}if(e.PolyTyp!==i.PolyTyp)this.AddLocalMinPoly(e,i,o);else if(B===1&&U===1)switch(this.m_ClipType){case s.ClipType.ctIntersection:k>0&&J>0&&this.AddLocalMinPoly(e,i,o);break;case s.ClipType.ctUnion:k<=0&&J<=0&&this.AddLocalMinPoly(e,i,o);break;case s.ClipType.ctDifference:(e.PolyTyp===s.PolyType.ptClip&&k>0&&J>0||e.PolyTyp===s.PolyType.ptSubject&&k<=0&&J<=0)&&this.AddLocalMinPoly(e,i,o);break;case s.ClipType.ctXor:this.AddLocalMinPoly(e,i,o);break}else s.Clipper.SwapSides(e,i)}},s.Clipper.prototype.DeleteFromSEL=function(e){var i=e.PrevInSEL,o=e.NextInSEL;i===null&&o===null&&e!==this.m_SortedEdges||(i!==null?i.NextInSEL=o:this.m_SortedEdges=o,o!==null&&(o.PrevInSEL=i),e.NextInSEL=null,e.PrevInSEL=null)},s.Clipper.prototype.ProcessHorizontals=function(){for(var e={};this.PopEdgeFromSEL(e);)this.ProcessHorizontal(e.v)},s.Clipper.prototype.GetHorzDirection=function(e,i){e.Bot.X<e.Top.X?(i.Left=e.Bot.X,i.Right=e.Top.X,i.Dir=s.Direction.dLeftToRight):(i.Left=e.Top.X,i.Right=e.Bot.X,i.Dir=s.Direction.dRightToLeft)},s.Clipper.prototype.ProcessHorizontal=function(e){var i={Dir:null,Left:null,Right:null};this.GetHorzDirection(e,i);for(var o=i.Dir,l=i.Left,h=i.Right,g=e.WindDelta===0,_=e,S=null;_.NextInLML!==null&&s.ClipperBase.IsHorizontal(_.NextInLML);)_=_.NextInLML;_.NextInLML===null&&(S=this.GetMaximaPair(_));var b=this.m_Maxima;if(b!==null)if(o===s.Direction.dLeftToRight){for(;b!==null&&b.X<=e.Bot.X;)b=b.Next;b!==null&&b.X>=_.Top.X&&(b=null)}else{for(;b.Next!==null&&b.Next.X<e.Bot.X;)b=b.Next;b.X<=_.Top.X&&(b=null)}for(var I=null;;){for(var B=e===_,U=this.GetNextInAEL(e,o);U!==null;){if(b!==null)if(o===s.Direction.dLeftToRight)for(;b!==null&&b.X<U.Curr.X;)e.OutIdx>=0&&!g&&this.AddOutPt(e,new s.IntPoint2(b.X,e.Bot.Y)),b=b.Next;else for(;b!==null&&b.X>U.Curr.X;)e.OutIdx>=0&&!g&&this.AddOutPt(e,new s.IntPoint2(b.X,e.Bot.Y)),b=b.Prev;if(o===s.Direction.dLeftToRight&&U.Curr.X>h||o===s.Direction.dRightToLeft&&U.Curr.X<l||U.Curr.X===e.Top.X&&e.NextInLML!==null&&U.Dx<e.NextInLML.Dx)break;if(e.OutIdx>=0&&!g){s.use_xyz&&(o===s.Direction.dLeftToRight?this.SetZ(U.Curr,e,U):this.SetZ(U.Curr,U,e)),I=this.AddOutPt(e,U.Curr);for(var k=this.m_SortedEdges;k!==null;){if(k.OutIdx>=0&&this.HorzSegmentsOverlap(e.Bot.X,e.Top.X,k.Bot.X,k.Top.X)){var J=this.GetLastOutPt(k);this.AddJoin(J,I,k.Top)}k=k.NextInSEL}this.AddGhostJoin(I,e.Bot)}if(U===S&&B){e.OutIdx>=0&&this.AddLocalMaxPoly(e,S,e.Top),this.DeleteFromAEL(e),this.DeleteFromAEL(S);return}if(o===s.Direction.dLeftToRight){var tt=new s.IntPoint2(U.Curr.X,e.Curr.Y);this.IntersectEdges(e,U,tt)}else{var tt=new s.IntPoint2(U.Curr.X,e.Curr.Y);this.IntersectEdges(U,e,tt)}var nt=this.GetNextInAEL(U,o);this.SwapPositionsInAEL(e,U),U=nt}if(e.NextInLML===null||!s.ClipperBase.IsHorizontal(e.NextInLML))break;e=this.UpdateEdgeIntoAEL(e),e.OutIdx>=0&&this.AddOutPt(e,e.Bot),i={Dir:o,Left:l,Right:h},this.GetHorzDirection(e,i),o=i.Dir,l=i.Left,h=i.Right}if(e.OutIdx>=0&&I===null){I=this.GetLastOutPt(e);for(var k=this.m_SortedEdges;k!==null;){if(k.OutIdx>=0&&this.HorzSegmentsOverlap(e.Bot.X,e.Top.X,k.Bot.X,k.Top.X)){var J=this.GetLastOutPt(k);this.AddJoin(J,I,k.Top)}k=k.NextInSEL}this.AddGhostJoin(I,e.Top)}if(e.NextInLML!==null)if(e.OutIdx>=0){if(I=this.AddOutPt(e,e.Top),e=this.UpdateEdgeIntoAEL(e),e.WindDelta===0)return;var at=e.PrevInAEL,nt=e.NextInAEL;if(at!==null&&at.Curr.X===e.Bot.X&&at.Curr.Y===e.Bot.Y&&at.WindDelta===0&&at.OutIdx>=0&&at.Curr.Y>at.Top.Y&&s.ClipperBase.SlopesEqual3(e,at,this.m_UseFullRange)){var J=this.AddOutPt(at,e.Bot);this.AddJoin(I,J,e.Top)}else if(nt!==null&&nt.Curr.X===e.Bot.X&&nt.Curr.Y===e.Bot.Y&&nt.WindDelta!==0&&nt.OutIdx>=0&&nt.Curr.Y>nt.Top.Y&&s.ClipperBase.SlopesEqual3(e,nt,this.m_UseFullRange)){var J=this.AddOutPt(nt,e.Bot);this.AddJoin(I,J,e.Top)}}else e=this.UpdateEdgeIntoAEL(e);else e.OutIdx>=0&&this.AddOutPt(e,e.Top),this.DeleteFromAEL(e)},s.Clipper.prototype.GetNextInAEL=function(e,i){return i===s.Direction.dLeftToRight?e.NextInAEL:e.PrevInAEL},s.Clipper.prototype.IsMinima=function(e){return e!==null&&e.Prev.NextInLML!==e&&e.Next.NextInLML!==e},s.Clipper.prototype.IsMaxima=function(e,i){return e!==null&&e.Top.Y===i&&e.NextInLML===null},s.Clipper.prototype.IsIntermediate=function(e,i){return e.Top.Y===i&&e.NextInLML!==null},s.Clipper.prototype.GetMaximaPair=function(e){return s.IntPoint.op_Equality(e.Next.Top,e.Top)&&e.Next.NextInLML===null?e.Next:s.IntPoint.op_Equality(e.Prev.Top,e.Top)&&e.Prev.NextInLML===null?e.Prev:null},s.Clipper.prototype.GetMaximaPairEx=function(e){var i=this.GetMaximaPair(e);return i===null||i.OutIdx===s.ClipperBase.Skip||i.NextInAEL===i.PrevInAEL&&!s.ClipperBase.IsHorizontal(i)?null:i},s.Clipper.prototype.ProcessIntersections=function(e){if(this.m_ActiveEdges===null)return!0;try{if(this.BuildIntersectList(e),this.m_IntersectList.length===0)return!0;if(this.m_IntersectList.length===1||this.FixupIntersectionOrder())this.ProcessIntersectList();else return!1}catch{this.m_SortedEdges=null,this.m_IntersectList.length=0,s.Error("ProcessIntersections error")}return this.m_SortedEdges=null,!0},s.Clipper.prototype.BuildIntersectList=function(e){if(this.m_ActiveEdges!==null){var i=this.m_ActiveEdges;for(this.m_SortedEdges=i;i!==null;)i.PrevInSEL=i.PrevInAEL,i.NextInSEL=i.NextInAEL,i.Curr.X=s.Clipper.TopX(i,e),i=i.NextInAEL;for(var o=!0;o&&this.m_SortedEdges!==null;){for(o=!1,i=this.m_SortedEdges;i.NextInSEL!==null;){var l=i.NextInSEL,h=new s.IntPoint0;if(i.Curr.X>l.Curr.X){this.IntersectPoint(i,l,h),h.Y<e&&(h=new s.IntPoint2(s.Clipper.TopX(i,e),e));var g=new s.IntersectNode;g.Edge1=i,g.Edge2=l,g.Pt.X=h.X,g.Pt.Y=h.Y,s.use_xyz&&(g.Pt.Z=h.Z),this.m_IntersectList.push(g),this.SwapPositionsInSEL(i,l),o=!0}else i=l}if(i.PrevInSEL!==null)i.PrevInSEL.NextInSEL=null;else break}this.m_SortedEdges=null}},s.Clipper.prototype.EdgesAdjacent=function(e){return e.Edge1.NextInSEL===e.Edge2||e.Edge1.PrevInSEL===e.Edge2},s.Clipper.IntersectNodeSort=function(e,i){return i.Pt.Y-e.Pt.Y},s.Clipper.prototype.FixupIntersectionOrder=function(){this.m_IntersectList.sort(this.m_IntersectNodeComparer),this.CopyAELToSEL();for(var e=this.m_IntersectList.length,i=0;i<e;i++){if(!this.EdgesAdjacent(this.m_IntersectList[i])){for(var o=i+1;o<e&&!this.EdgesAdjacent(this.m_IntersectList[o]);)o++;if(o===e)return!1;var l=this.m_IntersectList[i];this.m_IntersectList[i]=this.m_IntersectList[o],this.m_IntersectList[o]=l}this.SwapPositionsInSEL(this.m_IntersectList[i].Edge1,this.m_IntersectList[i].Edge2)}return!0},s.Clipper.prototype.ProcessIntersectList=function(){for(var e=0,i=this.m_IntersectList.length;e<i;e++){var o=this.m_IntersectList[e];this.IntersectEdges(o.Edge1,o.Edge2,o.Pt),this.SwapPositionsInAEL(o.Edge1,o.Edge2)}this.m_IntersectList.length=0};var Io=function(e){return e<0?Math.ceil(e-.5):Math.round(e)},Ro=function(e){return e<0?Math.ceil(e-.5):Math.floor(e+.5)},Lo=function(e){return e<0?-Math.round(Math.abs(e)):Math.round(e)},No=function(e){return e<0?(e-=.5,e<-2147483648?Math.ceil(e):e|0):(e+=.5,e>2147483647?Math.floor(e):e|0)};a.msie?s.Clipper.Round=Io:a.chromium?s.Clipper.Round=Lo:a.safari?s.Clipper.Round=No:s.Clipper.Round=Ro,s.Clipper.TopX=function(e,i){return i===e.Top.Y?e.Top.X:e.Bot.X+s.Clipper.Round(e.Dx*(i-e.Bot.Y))},s.Clipper.prototype.IntersectPoint=function(e,i,o){o.X=0,o.Y=0;var l,h;if(e.Dx===i.Dx){o.Y=e.Curr.Y,o.X=s.Clipper.TopX(e,o.Y);return}if(e.Delta.X===0)o.X=e.Bot.X,s.ClipperBase.IsHorizontal(i)?o.Y=i.Bot.Y:(h=i.Bot.Y-i.Bot.X/i.Dx,o.Y=s.Clipper.Round(o.X/i.Dx+h));else if(i.Delta.X===0)o.X=i.Bot.X,s.ClipperBase.IsHorizontal(e)?o.Y=e.Bot.Y:(l=e.Bot.Y-e.Bot.X/e.Dx,o.Y=s.Clipper.Round(o.X/e.Dx+l));else{l=e.Bot.X-e.Bot.Y*e.Dx,h=i.Bot.X-i.Bot.Y*i.Dx;var g=(h-l)/(e.Dx-i.Dx);o.Y=s.Clipper.Round(g),Math.abs(e.Dx)<Math.abs(i.Dx)?o.X=s.Clipper.Round(e.Dx*g+l):o.X=s.Clipper.Round(i.Dx*g+h)}if(o.Y<e.Top.Y||o.Y<i.Top.Y){if(e.Top.Y>i.Top.Y)return o.Y=e.Top.Y,o.X=s.Clipper.TopX(i,e.Top.Y),o.X<e.Top.X;o.Y=i.Top.Y,Math.abs(e.Dx)<Math.abs(i.Dx)?o.X=s.Clipper.TopX(e,o.Y):o.X=s.Clipper.TopX(i,o.Y)}o.Y>e.Curr.Y&&(o.Y=e.Curr.Y,Math.abs(e.Dx)>Math.abs(i.Dx)?o.X=s.Clipper.TopX(i,o.Y):o.X=s.Clipper.TopX(e,o.Y))},s.Clipper.prototype.ProcessEdgesAtTopOfScanbeam=function(e){for(var i=this.m_ActiveEdges;i!==null;){var o=this.IsMaxima(i,e);if(o){var l=this.GetMaximaPairEx(i);o=l===null||!s.ClipperBase.IsHorizontal(l)}if(o){this.StrictlySimple&&this.InsertMaxima(i.Top.X);var h=i.PrevInAEL;this.DoMaxima(i),h===null?i=this.m_ActiveEdges:i=h.NextInAEL}else{if(this.IsIntermediate(i,e)&&s.ClipperBase.IsHorizontal(i.NextInLML)?(i=this.UpdateEdgeIntoAEL(i),i.OutIdx>=0&&this.AddOutPt(i,i.Bot),this.AddEdgeToSEL(i)):(i.Curr.X=s.Clipper.TopX(i,e),i.Curr.Y=e),s.use_xyz&&(i.Top.Y===e?i.Curr.Z=i.Top.Z:i.Bot.Y===e?i.Curr.Z=i.Bot.Z:i.Curr.Z=0),this.StrictlySimple){var h=i.PrevInAEL;if(i.OutIdx>=0&&i.WindDelta!==0&&h!==null&&h.OutIdx>=0&&h.Curr.X===i.Curr.X&&h.WindDelta!==0){var g=new s.IntPoint1(i.Curr);s.use_xyz&&this.SetZ(g,h,i);var _=this.AddOutPt(h,g),S=this.AddOutPt(i,g);this.AddJoin(_,S,g)}}i=i.NextInAEL}}for(this.ProcessHorizontals(),this.m_Maxima=null,i=this.m_ActiveEdges;i!==null;){if(this.IsIntermediate(i,e)){var _=null;i.OutIdx>=0&&(_=this.AddOutPt(i,i.Top)),i=this.UpdateEdgeIntoAEL(i);var h=i.PrevInAEL,b=i.NextInAEL;if(h!==null&&h.Curr.X===i.Bot.X&&h.Curr.Y===i.Bot.Y&&_!==null&&h.OutIdx>=0&&h.Curr.Y===h.Top.Y&&s.ClipperBase.SlopesEqual5(i.Curr,i.Top,h.Curr,h.Top,this.m_UseFullRange)&&i.WindDelta!==0&&h.WindDelta!==0){var S=this.AddOutPt(ePrev2,i.Bot);this.AddJoin(_,S,i.Top)}else if(b!==null&&b.Curr.X===i.Bot.X&&b.Curr.Y===i.Bot.Y&&_!==null&&b.OutIdx>=0&&b.Curr.Y===b.Top.Y&&s.ClipperBase.SlopesEqual5(i.Curr,i.Top,b.Curr,b.Top,this.m_UseFullRange)&&i.WindDelta!==0&&b.WindDelta!==0){var S=this.AddOutPt(b,i.Bot);this.AddJoin(_,S,i.Top)}}i=i.NextInAEL}},s.Clipper.prototype.DoMaxima=function(e){var i=this.GetMaximaPairEx(e);if(i===null){e.OutIdx>=0&&this.AddOutPt(e,e.Top),this.DeleteFromAEL(e);return}for(var o=e.NextInAEL;o!==null&&o!==i;)this.IntersectEdges(e,o,e.Top),this.SwapPositionsInAEL(e,o),o=e.NextInAEL;e.OutIdx===-1&&i.OutIdx===-1?(this.DeleteFromAEL(e),this.DeleteFromAEL(i)):e.OutIdx>=0&&i.OutIdx>=0?(e.OutIdx>=0&&this.AddLocalMaxPoly(e,i,e.Top),this.DeleteFromAEL(e),this.DeleteFromAEL(i)):s.use_lines&&e.WindDelta===0?(e.OutIdx>=0&&(this.AddOutPt(e,e.Top),e.OutIdx=s.ClipperBase.Unassigned),this.DeleteFromAEL(e),i.OutIdx>=0&&(this.AddOutPt(i,e.Top),i.OutIdx=s.ClipperBase.Unassigned),this.DeleteFromAEL(i)):s.Error("DoMaxima error")},s.Clipper.ReversePaths=function(e){for(var i=0,o=e.length;i<o;i++)e[i].reverse()},s.Clipper.Orientation=function(e){return s.Clipper.Area(e)>=0},s.Clipper.prototype.PointCount=function(e){if(e===null)return 0;var i=0,o=e;do i++,o=o.Next;while(o!==e);return i},s.Clipper.prototype.BuildResult=function(e){s.Clear(e);for(var i=0,o=this.m_PolyOuts.length;i<o;i++){var l=this.m_PolyOuts[i];if(l.Pts!==null){var h=l.Pts.Prev,g=this.PointCount(h);if(!(g<2)){for(var _=new Array(g),S=0;S<g;S++)_[S]=h.Pt,h=h.Prev;e.push(_)}}}},s.Clipper.prototype.BuildResult2=function(e){e.Clear();for(var i=0,o=this.m_PolyOuts.length;i<o;i++){var l=this.m_PolyOuts[i],h=this.PointCount(l.Pts);if(!(l.IsOpen&&h<2||!l.IsOpen&&h<3)){this.FixHoleLinkage(l);var g=new s.PolyNode;e.m_AllPolys.push(g),l.PolyNode=g,g.m_polygon.length=h;for(var _=l.Pts.Prev,S=0;S<h;S++)g.m_polygon[S]=_.Pt,_=_.Prev}}for(var i=0,o=this.m_PolyOuts.length;i<o;i++){var l=this.m_PolyOuts[i];l.PolyNode!==null&&(l.IsOpen?(l.PolyNode.IsOpen=!0,e.AddChild(l.PolyNode)):l.FirstLeft!==null&&l.FirstLeft.PolyNode!==null?l.FirstLeft.PolyNode.AddChild(l.PolyNode):e.AddChild(l.PolyNode))}},s.Clipper.prototype.FixupOutPolyline=function(e){for(var i=e.Pts,o=i.Prev;i!==o;)if(i=i.Next,s.IntPoint.op_Equality(i.Pt,i.Prev.Pt)){i===o&&(o=i.Prev);var l=i.Prev;l.Next=i.Next,i.Next.Prev=l,i=l}i===i.Prev&&(e.Pts=null)},s.Clipper.prototype.FixupOutPolygon=function(e){var i=null;e.BottomPt=null;for(var o=e.Pts,l=this.PreserveCollinear||this.StrictlySimple;;){if(o.Prev===o||o.Prev===o.Next){e.Pts=null;return}if(s.IntPoint.op_Equality(o.Pt,o.Next.Pt)||s.IntPoint.op_Equality(o.Pt,o.Prev.Pt)||s.ClipperBase.SlopesEqual4(o.Prev.Pt,o.Pt,o.Next.Pt,this.m_UseFullRange)&&(!l||!this.Pt2IsBetweenPt1AndPt3(o.Prev.Pt,o.Pt,o.Next.Pt)))i=null,o.Prev.Next=o.Next,o.Next.Prev=o.Prev,o=o.Prev;else{if(o===i)break;i===null&&(i=o),o=o.Next}}e.Pts=o},s.Clipper.prototype.DupOutPt=function(e,i){var o=new s.OutPt;return o.Pt.X=e.Pt.X,o.Pt.Y=e.Pt.Y,s.use_xyz&&(o.Pt.Z=e.Pt.Z),o.Idx=e.Idx,i?(o.Next=e.Next,o.Prev=e,e.Next.Prev=o,e.Next=o):(o.Prev=e.Prev,o.Next=e,e.Prev.Next=o,e.Prev=o),o},s.Clipper.prototype.GetOverlap=function(e,i,o,l,h){return e<i?o<l?(h.Left=Math.max(e,o),h.Right=Math.min(i,l)):(h.Left=Math.max(e,l),h.Right=Math.min(i,o)):o<l?(h.Left=Math.max(i,o),h.Right=Math.min(e,l)):(h.Left=Math.max(i,l),h.Right=Math.min(e,o)),h.Left<h.Right},s.Clipper.prototype.JoinHorz=function(e,i,o,l,h,g){var _=e.Pt.X>i.Pt.X?s.Direction.dRightToLeft:s.Direction.dLeftToRight,S=o.Pt.X>l.Pt.X?s.Direction.dRightToLeft:s.Direction.dLeftToRight;if(_===S)return!1;if(_===s.Direction.dLeftToRight){for(;e.Next.Pt.X<=h.X&&e.Next.Pt.X>=e.Pt.X&&e.Next.Pt.Y===h.Y;)e=e.Next;g&&e.Pt.X!==h.X&&(e=e.Next),i=this.DupOutPt(e,!g),s.IntPoint.op_Inequality(i.Pt,h)&&(e=i,e.Pt.X=h.X,e.Pt.Y=h.Y,s.use_xyz&&(e.Pt.Z=h.Z),i=this.DupOutPt(e,!g))}else{for(;e.Next.Pt.X>=h.X&&e.Next.Pt.X<=e.Pt.X&&e.Next.Pt.Y===h.Y;)e=e.Next;!g&&e.Pt.X!==h.X&&(e=e.Next),i=this.DupOutPt(e,g),s.IntPoint.op_Inequality(i.Pt,h)&&(e=i,e.Pt.X=h.X,e.Pt.Y=h.Y,s.use_xyz&&(e.Pt.Z=h.Z),i=this.DupOutPt(e,g))}if(S===s.Direction.dLeftToRight){for(;o.Next.Pt.X<=h.X&&o.Next.Pt.X>=o.Pt.X&&o.Next.Pt.Y===h.Y;)o=o.Next;g&&o.Pt.X!==h.X&&(o=o.Next),l=this.DupOutPt(o,!g),s.IntPoint.op_Inequality(l.Pt,h)&&(o=l,o.Pt.X=h.X,o.Pt.Y=h.Y,s.use_xyz&&(o.Pt.Z=h.Z),l=this.DupOutPt(o,!g))}else{for(;o.Next.Pt.X>=h.X&&o.Next.Pt.X<=o.Pt.X&&o.Next.Pt.Y===h.Y;)o=o.Next;!g&&o.Pt.X!==h.X&&(o=o.Next),l=this.DupOutPt(o,g),s.IntPoint.op_Inequality(l.Pt,h)&&(o=l,o.Pt.X=h.X,o.Pt.Y=h.Y,s.use_xyz&&(o.Pt.Z=h.Z),l=this.DupOutPt(o,g))}return _===s.Direction.dLeftToRight===g?(e.Prev=o,o.Next=e,i.Next=l,l.Prev=i):(e.Next=o,o.Prev=e,i.Prev=l,l.Next=i),!0},s.Clipper.prototype.JoinPoints=function(e,i,o){var l=e.OutPt1,h=new s.OutPt,g=e.OutPt2,_=new s.OutPt,S=e.OutPt1.Pt.Y===e.OffPt.Y;if(S&&s.IntPoint.op_Equality(e.OffPt,e.OutPt1.Pt)&&s.IntPoint.op_Equality(e.OffPt,e.OutPt2.Pt)){if(i!==o)return!1;for(h=e.OutPt1.Next;h!==l&&s.IntPoint.op_Equality(h.Pt,e.OffPt);)h=h.Next;var b=h.Pt.Y>e.OffPt.Y;for(_=e.OutPt2.Next;_!==g&&s.IntPoint.op_Equality(_.Pt,e.OffPt);)_=_.Next;var I=_.Pt.Y>e.OffPt.Y;return b===I?!1:b?(h=this.DupOutPt(l,!1),_=this.DupOutPt(g,!0),l.Prev=g,g.Next=l,h.Next=_,_.Prev=h,e.OutPt1=l,e.OutPt2=h,!0):(h=this.DupOutPt(l,!0),_=this.DupOutPt(g,!1),l.Next=g,g.Prev=l,h.Prev=_,_.Next=h,e.OutPt1=l,e.OutPt2=h,!0)}else if(S){for(h=l;l.Prev.Pt.Y===l.Pt.Y&&l.Prev!==h&&l.Prev!==g;)l=l.Prev;for(;h.Next.Pt.Y===h.Pt.Y&&h.Next!==l&&h.Next!==g;)h=h.Next;if(h.Next===l||h.Next===g)return!1;for(_=g;g.Prev.Pt.Y===g.Pt.Y&&g.Prev!==_&&g.Prev!==h;)g=g.Prev;for(;_.Next.Pt.Y===_.Pt.Y&&_.Next!==g&&_.Next!==l;)_=_.Next;if(_.Next===g||_.Next===l)return!1;var B={Left:null,Right:null};if(!this.GetOverlap(l.Pt.X,h.Pt.X,g.Pt.X,_.Pt.X,B))return!1;var U=B.Left,k=B.Right,J=new s.IntPoint0,tt;return l.Pt.X>=U&&l.Pt.X<=k?(J.X=l.Pt.X,J.Y=l.Pt.Y,s.use_xyz&&(J.Z=l.Pt.Z),tt=l.Pt.X>h.Pt.X):g.Pt.X>=U&&g.Pt.X<=k?(J.X=g.Pt.X,J.Y=g.Pt.Y,s.use_xyz&&(J.Z=g.Pt.Z),tt=g.Pt.X>_.Pt.X):h.Pt.X>=U&&h.Pt.X<=k?(J.X=h.Pt.X,J.Y=h.Pt.Y,s.use_xyz&&(J.Z=h.Pt.Z),tt=h.Pt.X>l.Pt.X):(J.X=_.Pt.X,J.Y=_.Pt.Y,s.use_xyz&&(J.Z=_.Pt.Z),tt=_.Pt.X>g.Pt.X),e.OutPt1=l,e.OutPt2=g,this.JoinHorz(l,h,g,_,J,tt)}else{for(h=l.Next;s.IntPoint.op_Equality(h.Pt,l.Pt)&&h!==l;)h=h.Next;var nt=h.Pt.Y>l.Pt.Y||!s.ClipperBase.SlopesEqual4(l.Pt,h.Pt,e.OffPt,this.m_UseFullRange);if(nt){for(h=l.Prev;s.IntPoint.op_Equality(h.Pt,l.Pt)&&h!==l;)h=h.Prev;if(h.Pt.Y>l.Pt.Y||!s.ClipperBase.SlopesEqual4(l.Pt,h.Pt,e.OffPt,this.m_UseFullRange))return!1}for(_=g.Next;s.IntPoint.op_Equality(_.Pt,g.Pt)&&_!==g;)_=_.Next;var at=_.Pt.Y>g.Pt.Y||!s.ClipperBase.SlopesEqual4(g.Pt,_.Pt,e.OffPt,this.m_UseFullRange);if(at){for(_=g.Prev;s.IntPoint.op_Equality(_.Pt,g.Pt)&&_!==g;)_=_.Prev;if(_.Pt.Y>g.Pt.Y||!s.ClipperBase.SlopesEqual4(g.Pt,_.Pt,e.OffPt,this.m_UseFullRange))return!1}return h===l||_===g||h===_||i===o&&nt===at?!1:nt?(h=this.DupOutPt(l,!1),_=this.DupOutPt(g,!0),l.Prev=g,g.Next=l,h.Next=_,_.Prev=h,e.OutPt1=l,e.OutPt2=h,!0):(h=this.DupOutPt(l,!0),_=this.DupOutPt(g,!1),l.Next=g,g.Prev=l,h.Prev=_,_.Next=h,e.OutPt1=l,e.OutPt2=h,!0)}},s.Clipper.GetBounds=function(e){for(var i=0,o=e.length;i<o&&e[i].length===0;)i++;if(i===o)return new s.IntRect(0,0,0,0);var l=new s.IntRect;for(l.left=e[i][0].X,l.right=l.left,l.top=e[i][0].Y,l.bottom=l.top;i<o;i++)for(var h=0,g=e[i].length;h<g;h++)e[i][h].X<l.left?l.left=e[i][h].X:e[i][h].X>l.right&&(l.right=e[i][h].X),e[i][h].Y<l.top?l.top=e[i][h].Y:e[i][h].Y>l.bottom&&(l.bottom=e[i][h].Y);return l},s.Clipper.prototype.GetBounds2=function(e){var i=e,o=new s.IntRect;for(o.left=e.Pt.X,o.right=e.Pt.X,o.top=e.Pt.Y,o.bottom=e.Pt.Y,e=e.Next;e!==i;)e.Pt.X<o.left&&(o.left=e.Pt.X),e.Pt.X>o.right&&(o.right=e.Pt.X),e.Pt.Y<o.top&&(o.top=e.Pt.Y),e.Pt.Y>o.bottom&&(o.bottom=e.Pt.Y),e=e.Next;return o},s.Clipper.PointInPolygon=function(e,i){var o=0,l=i.length;if(l<3)return 0;for(var h=i[0],g=1;g<=l;++g){var _=g===l?i[0]:i[g];if(_.Y===e.Y&&(_.X===e.X||h.Y===e.Y&&_.X>e.X==h.X<e.X))return-1;if(h.Y<e.Y!=_.Y<e.Y){if(h.X>=e.X)if(_.X>e.X)o=1-o;else{var S=(h.X-e.X)*(_.Y-e.Y)-(_.X-e.X)*(h.Y-e.Y);if(S===0)return-1;S>0==_.Y>h.Y&&(o=1-o)}else if(_.X>e.X){var S=(h.X-e.X)*(_.Y-e.Y)-(_.X-e.X)*(h.Y-e.Y);if(S===0)return-1;S>0==_.Y>h.Y&&(o=1-o)}}h=_}return o},s.Clipper.prototype.PointInPolygon=function(e,i){var o=0,l=i,h=e.X,g=e.Y,_=i.Pt.X,S=i.Pt.Y;do{i=i.Next;var b=i.Pt.X,I=i.Pt.Y;if(I===g&&(b===h||S===g&&b>h==_<h))return-1;if(S<g!=I<g){if(_>=h)if(b>h)o=1-o;else{var B=(_-h)*(I-g)-(b-h)*(S-g);if(B===0)return-1;B>0==I>S&&(o=1-o)}else if(b>h){var B=(_-h)*(I-g)-(b-h)*(S-g);if(B===0)return-1;B>0==I>S&&(o=1-o)}}_=b,S=I}while(l!==i);return o},s.Clipper.prototype.Poly2ContainsPoly1=function(e,i){var o=e;do{var l=this.PointInPolygon(o.Pt,i);if(l>=0)return l>0;o=o.Next}while(o!==e);return!0},s.Clipper.prototype.FixupFirstLefts1=function(e,i){for(var o,l,h=0,g=this.m_PolyOuts.length;h<g;h++)o=this.m_PolyOuts[h],l=s.Clipper.ParseFirstLeft(o.FirstLeft),o.Pts!==null&&l===e&&this.Poly2ContainsPoly1(o.Pts,i.Pts)&&(o.FirstLeft=i)},s.Clipper.prototype.FixupFirstLefts2=function(e,i){for(var o=i.FirstLeft,l,h,g=0,_=this.m_PolyOuts.length;g<_;g++)l=this.m_PolyOuts[g],!(l.Pts===null||l===i||l===e)&&(h=s.Clipper.ParseFirstLeft(l.FirstLeft),!(h!==o&&h!==e&&h!==i)&&(this.Poly2ContainsPoly1(l.Pts,e.Pts)?l.FirstLeft=e:this.Poly2ContainsPoly1(l.Pts,i.Pts)?l.FirstLeft=i:(l.FirstLeft===e||l.FirstLeft===i)&&(l.FirstLeft=o)))},s.Clipper.prototype.FixupFirstLefts3=function(e,i){for(var o,l,h=0,g=this.m_PolyOuts.length;h<g;h++)o=this.m_PolyOuts[h],l=s.Clipper.ParseFirstLeft(o.FirstLeft),o.Pts!==null&&l===e&&(o.FirstLeft=i)},s.Clipper.ParseFirstLeft=function(e){for(;e!==null&&e.Pts===null;)e=e.FirstLeft;return e},s.Clipper.prototype.JoinCommonEdges=function(){for(var e=0,i=this.m_Joins.length;e<i;e++){var o=this.m_Joins[e],l=this.GetOutRec(o.OutPt1.Idx),h=this.GetOutRec(o.OutPt2.Idx);if(!(l.Pts===null||h.Pts===null)&&!(l.IsOpen||h.IsOpen)){var g;l===h?g=l:this.OutRec1RightOfOutRec2(l,h)?g=h:this.OutRec1RightOfOutRec2(h,l)?g=l:g=this.GetLowermostRec(l,h),this.JoinPoints(o,l,h)&&(l===h?(l.Pts=o.OutPt1,l.BottomPt=null,h=this.CreateOutRec(),h.Pts=o.OutPt2,this.UpdateOutPtIdxs(h),this.Poly2ContainsPoly1(h.Pts,l.Pts)?(h.IsHole=!l.IsHole,h.FirstLeft=l,this.m_UsingPolyTree&&this.FixupFirstLefts2(h,l),(h.IsHole^this.ReverseSolution)==this.Area$1(h)>0&&this.ReversePolyPtLinks(h.Pts)):this.Poly2ContainsPoly1(l.Pts,h.Pts)?(h.IsHole=l.IsHole,l.IsHole=!h.IsHole,h.FirstLeft=l.FirstLeft,l.FirstLeft=h,this.m_UsingPolyTree&&this.FixupFirstLefts2(l,h),(l.IsHole^this.ReverseSolution)==this.Area$1(l)>0&&this.ReversePolyPtLinks(l.Pts)):(h.IsHole=l.IsHole,h.FirstLeft=l.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(l,h))):(h.Pts=null,h.BottomPt=null,h.Idx=l.Idx,l.IsHole=g.IsHole,g===h&&(l.FirstLeft=h.FirstLeft),h.FirstLeft=l,this.m_UsingPolyTree&&this.FixupFirstLefts3(h,l)))}}},s.Clipper.prototype.UpdateOutPtIdxs=function(e){var i=e.Pts;do i.Idx=e.Idx,i=i.Prev;while(i!==e.Pts)},s.Clipper.prototype.DoSimplePolygons=function(){for(var e=0;e<this.m_PolyOuts.length;){var i=this.m_PolyOuts[e++],o=i.Pts;if(!(o===null||i.IsOpen))do{for(var l=o.Next;l!==i.Pts;){if(s.IntPoint.op_Equality(o.Pt,l.Pt)&&l.Next!==o&&l.Prev!==o){var h=o.Prev,g=l.Prev;o.Prev=g,g.Next=o,l.Prev=h,h.Next=l,i.Pts=o;var _=this.CreateOutRec();_.Pts=l,this.UpdateOutPtIdxs(_),this.Poly2ContainsPoly1(_.Pts,i.Pts)?(_.IsHole=!i.IsHole,_.FirstLeft=i,this.m_UsingPolyTree&&this.FixupFirstLefts2(_,i)):this.Poly2ContainsPoly1(i.Pts,_.Pts)?(_.IsHole=i.IsHole,i.IsHole=!_.IsHole,_.FirstLeft=i.FirstLeft,i.FirstLeft=_,this.m_UsingPolyTree&&this.FixupFirstLefts2(i,_)):(_.IsHole=i.IsHole,_.FirstLeft=i.FirstLeft,this.m_UsingPolyTree&&this.FixupFirstLefts1(i,_)),l=o}l=l.Next}o=o.Next}while(o!==i.Pts)}},s.Clipper.Area=function(e){if(!Array.isArray(e))return 0;var i=e.length;if(i<3)return 0;for(var o=0,l=0,h=i-1;l<i;++l)o+=(e[h].X+e[l].X)*(e[h].Y-e[l].Y),h=l;return-o*.5},s.Clipper.prototype.Area=function(e){var i=e;if(e===null)return 0;var o=0;do o=o+(e.Prev.Pt.X+e.Pt.X)*(e.Prev.Pt.Y-e.Pt.Y),e=e.Next;while(e!==i);return o*.5},s.Clipper.prototype.Area$1=function(e){return this.Area(e.Pts)},s.Clipper.SimplifyPolygon=function(e,i){var o=new Array,l=new s.Clipper(0);return l.StrictlySimple=!0,l.AddPath(e,s.PolyType.ptSubject,!0),l.Execute(s.ClipType.ctUnion,o,i,i),o},s.Clipper.SimplifyPolygons=function(e,i){typeof i>"u"&&(i=s.PolyFillType.pftEvenOdd);var o=new Array,l=new s.Clipper(0);return l.StrictlySimple=!0,l.AddPaths(e,s.PolyType.ptSubject,!0),l.Execute(s.ClipType.ctUnion,o,i,i),o},s.Clipper.DistanceSqrd=function(e,i){var o=e.X-i.X,l=e.Y-i.Y;return o*o+l*l},s.Clipper.DistanceFromLineSqrd=function(e,i,o){var l=i.Y-o.Y,h=o.X-i.X,g=l*i.X+h*i.Y;return g=l*e.X+h*e.Y-g,g*g/(l*l+h*h)},s.Clipper.SlopesNearCollinear=function(e,i,o,l){return Math.abs(e.X-i.X)>Math.abs(e.Y-i.Y)?e.X>i.X==e.X<o.X?s.Clipper.DistanceFromLineSqrd(e,i,o)<l:i.X>e.X==i.X<o.X?s.Clipper.DistanceFromLineSqrd(i,e,o)<l:s.Clipper.DistanceFromLineSqrd(o,e,i)<l:e.Y>i.Y==e.Y<o.Y?s.Clipper.DistanceFromLineSqrd(e,i,o)<l:i.Y>e.Y==i.Y<o.Y?s.Clipper.DistanceFromLineSqrd(i,e,o)<l:s.Clipper.DistanceFromLineSqrd(o,e,i)<l},s.Clipper.PointsAreClose=function(e,i,o){var l=e.X-i.X,h=e.Y-i.Y;return l*l+h*h<=o},s.Clipper.ExcludeOp=function(e){var i=e.Prev;return i.Next=e.Next,e.Next.Prev=i,i.Idx=0,i},s.Clipper.CleanPolygon=function(e,i){typeof i>"u"&&(i=1.415);var o=e.length;if(o===0)return new Array;for(var l=new Array(o),h=0;h<o;++h)l[h]=new s.OutPt;for(var h=0;h<o;++h)l[h].Pt=e[h],l[h].Next=l[(h+1)%o],l[h].Next.Prev=l[h],l[h].Idx=0;for(var g=i*i,_=l[0];_.Idx===0&&_.Next!==_.Prev;)s.Clipper.PointsAreClose(_.Pt,_.Prev.Pt,g)?(_=s.Clipper.ExcludeOp(_),o--):s.Clipper.PointsAreClose(_.Prev.Pt,_.Next.Pt,g)?(s.Clipper.ExcludeOp(_.Next),_=s.Clipper.ExcludeOp(_),o-=2):s.Clipper.SlopesNearCollinear(_.Prev.Pt,_.Pt,_.Next.Pt,g)?(_=s.Clipper.ExcludeOp(_),o--):(_.Idx=1,_=_.Next);o<3&&(o=0);for(var S=new Array(o),h=0;h<o;++h)S[h]=new s.IntPoint1(_.Pt),_=_.Next;return l=null,S},s.Clipper.CleanPolygons=function(e,i){for(var o=new Array(e.length),l=0,h=e.length;l<h;l++)o[l]=s.Clipper.CleanPolygon(e[l],i);return o},s.Clipper.Minkowski=function(e,i,o,l){var h=l?1:0,g=e.length,_=i.length,S=new Array;if(o)for(var b=0;b<_;b++){for(var I=new Array(g),B=0,U=e.length,k=e[B];B<U;B++,k=e[B])I[B]=new s.IntPoint2(i[b].X+k.X,i[b].Y+k.Y);S.push(I)}else for(var b=0;b<_;b++){for(var I=new Array(g),B=0,U=e.length,k=e[B];B<U;B++,k=e[B])I[B]=new s.IntPoint2(i[b].X-k.X,i[b].Y-k.Y);S.push(I)}for(var J=new Array,b=0;b<_-1+h;b++)for(var B=0;B<g;B++){var tt=new Array;tt.push(S[b%_][B%g]),tt.push(S[(b+1)%_][B%g]),tt.push(S[(b+1)%_][(B+1)%g]),tt.push(S[b%_][(B+1)%g]),s.Clipper.Orientation(tt)||tt.reverse(),J.push(tt)}return J},s.Clipper.MinkowskiSum=function(e,i,o){if(i[0]instanceof Array){for(var h=i,_=new s.Paths,g=new s.Clipper,S=0;S<h.length;++S){var b=s.Clipper.Minkowski(e,h[S],!0,o);if(g.AddPaths(b,s.PolyType.ptSubject,!0),o){var l=s.Clipper.TranslatePath(h[S],e[0]);g.AddPath(l,s.PolyType.ptClip,!0)}}return g.Execute(s.ClipType.ctUnion,_,s.PolyFillType.pftNonZero,s.PolyFillType.pftNonZero),_}else{var l=i,h=s.Clipper.Minkowski(e,l,!0,o),g=new s.Clipper;return g.AddPaths(h,s.PolyType.ptSubject,!0),g.Execute(s.ClipType.ctUnion,h,s.PolyFillType.pftNonZero,s.PolyFillType.pftNonZero),h}},s.Clipper.TranslatePath=function(e,i){for(var o=new s.Path,l=0;l<e.length;l++)o.push(new s.IntPoint2(e[l].X+i.X,e[l].Y+i.Y));return o},s.Clipper.MinkowskiDiff=function(e,i){var o=s.Clipper.Minkowski(e,i,!1,!0),l=new s.Clipper;return l.AddPaths(o,s.PolyType.ptSubject,!0),l.Execute(s.ClipType.ctUnion,o,s.PolyFillType.pftNonZero,s.PolyFillType.pftNonZero),o},s.Clipper.PolyTreeToPaths=function(e){var i=new Array;return s.Clipper.AddPolyNodeToPaths(e,s.Clipper.NodeType.ntAny,i),i},s.Clipper.AddPolyNodeToPaths=function(e,i,o){var l=!0;switch(i){case s.Clipper.NodeType.ntOpen:return;case s.Clipper.NodeType.ntClosed:l=!e.IsOpen;break;default:break}e.m_polygon.length>0&&l&&o.push(e.m_polygon);for(var h=0,g=e.Childs(),_=g.length,S=g[h];h<_;h++,S=g[h])s.Clipper.AddPolyNodeToPaths(S,i,o)},s.Clipper.OpenPathsFromPolyTree=function(e){for(var i=new s.Paths,o=0,l=e.ChildCount();o<l;o++)e.Childs()[o].IsOpen&&i.push(e.Childs()[o].m_polygon);return i},s.Clipper.ClosedPathsFromPolyTree=function(e){var i=new s.Paths;return s.Clipper.AddPolyNodeToPaths(e,s.Clipper.NodeType.ntClosed,i),i},Zi(s.Clipper,s.ClipperBase),s.Clipper.NodeType={ntAny:0,ntOpen:1,ntClosed:2},s.ClipperOffset=function(e,i){typeof e>"u"&&(e=2),typeof i>"u"&&(i=s.ClipperOffset.def_arc_tolerance),this.m_destPolys=new s.Paths,this.m_srcPoly=new s.Path,this.m_destPoly=new s.Path,this.m_normals=new Array,this.m_delta=0,this.m_sinA=0,this.m_sin=0,this.m_cos=0,this.m_miterLim=0,this.m_StepsPerRad=0,this.m_lowest=new s.IntPoint0,this.m_polyNodes=new s.PolyNode,this.MiterLimit=e,this.ArcTolerance=i,this.m_lowest.X=-1},s.ClipperOffset.two_pi=6.28318530717959,s.ClipperOffset.def_arc_tolerance=.25,s.ClipperOffset.prototype.Clear=function(){s.Clear(this.m_polyNodes.Childs()),this.m_lowest.X=-1},s.ClipperOffset.Round=s.Clipper.Round,s.ClipperOffset.prototype.AddPath=function(e,i,o){var l=e.length-1;if(!(l<0)){var h=new s.PolyNode;if(h.m_jointype=i,h.m_endtype=o,o===s.EndType.etClosedLine||o===s.EndType.etClosedPolygon)for(;l>0&&s.IntPoint.op_Equality(e[0],e[l]);)l--;h.m_polygon.push(e[0]);for(var g=0,_=0,S=1;S<=l;S++)s.IntPoint.op_Inequality(h.m_polygon[g],e[S])&&(g++,h.m_polygon.push(e[S]),(e[S].Y>h.m_polygon[_].Y||e[S].Y===h.m_polygon[_].Y&&e[S].X<h.m_polygon[_].X)&&(_=g));if(!(o===s.EndType.etClosedPolygon&&g<2)&&(this.m_polyNodes.AddChild(h),o===s.EndType.etClosedPolygon))if(this.m_lowest.X<0)this.m_lowest=new s.IntPoint2(this.m_polyNodes.ChildCount()-1,_);else{var b=this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon[this.m_lowest.Y];(h.m_polygon[_].Y>b.Y||h.m_polygon[_].Y===b.Y&&h.m_polygon[_].X<b.X)&&(this.m_lowest=new s.IntPoint2(this.m_polyNodes.ChildCount()-1,_))}}},s.ClipperOffset.prototype.AddPaths=function(e,i,o){for(var l=0,h=e.length;l<h;l++)this.AddPath(e[l],i,o)},s.ClipperOffset.prototype.FixOrientations=function(){if(this.m_lowest.X>=0&&!s.Clipper.Orientation(this.m_polyNodes.Childs()[this.m_lowest.X].m_polygon))for(var e=0;e<this.m_polyNodes.ChildCount();e++){var i=this.m_polyNodes.Childs()[e];(i.m_endtype===s.EndType.etClosedPolygon||i.m_endtype===s.EndType.etClosedLine&&s.Clipper.Orientation(i.m_polygon))&&i.m_polygon.reverse()}else for(var e=0;e<this.m_polyNodes.ChildCount();e++){var i=this.m_polyNodes.Childs()[e];i.m_endtype===s.EndType.etClosedLine&&!s.Clipper.Orientation(i.m_polygon)&&i.m_polygon.reverse()}},s.ClipperOffset.GetUnitNormal=function(e,i){var o=i.X-e.X,l=i.Y-e.Y;if(o===0&&l===0)return new s.DoublePoint2(0,0);var h=1/Math.sqrt(o*o+l*l);return o*=h,l*=h,new s.DoublePoint2(l,-o)},s.ClipperOffset.prototype.DoOffset=function(e){if(this.m_destPolys=new Array,this.m_delta=e,s.ClipperBase.near_zero(e)){for(var i=0;i<this.m_polyNodes.ChildCount();i++){var o=this.m_polyNodes.Childs()[i];o.m_endtype===s.EndType.etClosedPolygon&&this.m_destPolys.push(o.m_polygon)}return}this.MiterLimit>2?this.m_miterLim=2/(this.MiterLimit*this.MiterLimit):this.m_miterLim=.5;var l;this.ArcTolerance<=0?l=s.ClipperOffset.def_arc_tolerance:this.ArcTolerance>Math.abs(e)*s.ClipperOffset.def_arc_tolerance?l=Math.abs(e)*s.ClipperOffset.def_arc_tolerance:l=this.ArcTolerance;var h=3.14159265358979/Math.acos(1-l/Math.abs(e));this.m_sin=Math.sin(s.ClipperOffset.two_pi/h),this.m_cos=Math.cos(s.ClipperOffset.two_pi/h),this.m_StepsPerRad=h/s.ClipperOffset.two_pi,e<0&&(this.m_sin=-this.m_sin);for(var i=0;i<this.m_polyNodes.ChildCount();i++){var o=this.m_polyNodes.Childs()[i];this.m_srcPoly=o.m_polygon;var g=this.m_srcPoly.length;if(!(g===0||e<=0&&(g<3||o.m_endtype!==s.EndType.etClosedPolygon))){if(this.m_destPoly=new Array,g===1){if(o.m_jointype===s.JoinType.jtRound)for(var _=1,S=0,b=1;b<=h;b++){this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[0].X+_*e),s.ClipperOffset.Round(this.m_srcPoly[0].Y+S*e)));var I=_;_=_*this.m_cos-this.m_sin*S,S=I*this.m_sin+S*this.m_cos}else for(var _=-1,S=-1,b=0;b<4;++b)this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[0].X+_*e),s.ClipperOffset.Round(this.m_srcPoly[0].Y+S*e))),_<0?_=1:S<0?S=1:_=-1;this.m_destPolys.push(this.m_destPoly);continue}this.m_normals.length=0;for(var b=0;b<g-1;b++)this.m_normals.push(s.ClipperOffset.GetUnitNormal(this.m_srcPoly[b],this.m_srcPoly[b+1]));if(o.m_endtype===s.EndType.etClosedLine||o.m_endtype===s.EndType.etClosedPolygon?this.m_normals.push(s.ClipperOffset.GetUnitNormal(this.m_srcPoly[g-1],this.m_srcPoly[0])):this.m_normals.push(new s.DoublePoint1(this.m_normals[g-2])),o.m_endtype===s.EndType.etClosedPolygon){for(var B=g-1,b=0;b<g;b++)B=this.OffsetPoint(b,B,o.m_jointype);this.m_destPolys.push(this.m_destPoly)}else if(o.m_endtype===s.EndType.etClosedLine){for(var B=g-1,b=0;b<g;b++)B=this.OffsetPoint(b,B,o.m_jointype);this.m_destPolys.push(this.m_destPoly),this.m_destPoly=new Array;for(var U=this.m_normals[g-1],b=g-1;b>0;b--)this.m_normals[b]=new s.DoublePoint2(-this.m_normals[b-1].X,-this.m_normals[b-1].Y);this.m_normals[0]=new s.DoublePoint2(-U.X,-U.Y),B=0;for(var b=g-1;b>=0;b--)B=this.OffsetPoint(b,B,o.m_jointype);this.m_destPolys.push(this.m_destPoly)}else{for(var B=0,b=1;b<g-1;++b)B=this.OffsetPoint(b,B,o.m_jointype);var k;if(o.m_endtype===s.EndType.etOpenButt){var b=g-1;k=new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[b].X+this.m_normals[b].X*e),s.ClipperOffset.Round(this.m_srcPoly[b].Y+this.m_normals[b].Y*e)),this.m_destPoly.push(k),k=new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[b].X-this.m_normals[b].X*e),s.ClipperOffset.Round(this.m_srcPoly[b].Y-this.m_normals[b].Y*e)),this.m_destPoly.push(k)}else{var b=g-1;B=g-2,this.m_sinA=0,this.m_normals[b]=new s.DoublePoint2(-this.m_normals[b].X,-this.m_normals[b].Y),o.m_endtype===s.EndType.etOpenSquare?this.DoSquare(b,B):this.DoRound(b,B)}for(var b=g-1;b>0;b--)this.m_normals[b]=new s.DoublePoint2(-this.m_normals[b-1].X,-this.m_normals[b-1].Y);this.m_normals[0]=new s.DoublePoint2(-this.m_normals[1].X,-this.m_normals[1].Y),B=g-1;for(var b=B-1;b>0;--b)B=this.OffsetPoint(b,B,o.m_jointype);o.m_endtype===s.EndType.etOpenButt?(k=new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[0].X-this.m_normals[0].X*e),s.ClipperOffset.Round(this.m_srcPoly[0].Y-this.m_normals[0].Y*e)),this.m_destPoly.push(k),k=new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[0].X+this.m_normals[0].X*e),s.ClipperOffset.Round(this.m_srcPoly[0].Y+this.m_normals[0].Y*e)),this.m_destPoly.push(k)):(B=1,this.m_sinA=0,o.m_endtype===s.EndType.etOpenSquare?this.DoSquare(0,1):this.DoRound(0,1)),this.m_destPolys.push(this.m_destPoly)}}}},s.ClipperOffset.prototype.Execute=function(){var e=arguments,i=e[0]instanceof s.PolyTree;if(i){var o=e[0],l=e[1];o.Clear(),this.FixOrientations(),this.DoOffset(l);var h=new s.Clipper(0);if(h.AddPaths(this.m_destPolys,s.PolyType.ptSubject,!0),l>0)h.Execute(s.ClipType.ctUnion,o,s.PolyFillType.pftPositive,s.PolyFillType.pftPositive);else{var g=s.Clipper.GetBounds(this.m_destPolys),_=new s.Path;if(_.push(new s.IntPoint2(g.left-10,g.bottom+10)),_.push(new s.IntPoint2(g.right+10,g.bottom+10)),_.push(new s.IntPoint2(g.right+10,g.top-10)),_.push(new s.IntPoint2(g.left-10,g.top-10)),h.AddPath(_,s.PolyType.ptSubject,!0),h.ReverseSolution=!0,h.Execute(s.ClipType.ctUnion,o,s.PolyFillType.pftNegative,s.PolyFillType.pftNegative),o.ChildCount()===1&&o.Childs()[0].ChildCount()>0){var S=o.Childs()[0];o.Childs()[0]=S.Childs()[0],o.Childs()[0].m_Parent=o;for(var b=1;b<S.ChildCount();b++)o.AddChild(S.Childs()[b])}else o.Clear()}}else{var o=e[0],l=e[1];s.Clear(o),this.FixOrientations(),this.DoOffset(l);var h=new s.Clipper(0);if(h.AddPaths(this.m_destPolys,s.PolyType.ptSubject,!0),l>0)h.Execute(s.ClipType.ctUnion,o,s.PolyFillType.pftPositive,s.PolyFillType.pftPositive);else{var g=s.Clipper.GetBounds(this.m_destPolys),_=new s.Path;_.push(new s.IntPoint2(g.left-10,g.bottom+10)),_.push(new s.IntPoint2(g.right+10,g.bottom+10)),_.push(new s.IntPoint2(g.right+10,g.top-10)),_.push(new s.IntPoint2(g.left-10,g.top-10)),h.AddPath(_,s.PolyType.ptSubject,!0),h.ReverseSolution=!0,h.Execute(s.ClipType.ctUnion,o,s.PolyFillType.pftNegative,s.PolyFillType.pftNegative),o.length>0&&o.splice(0,1)}}},s.ClipperOffset.prototype.OffsetPoint=function(e,i,o){if(this.m_sinA=this.m_normals[i].X*this.m_normals[e].Y-this.m_normals[e].X*this.m_normals[i].Y,Math.abs(this.m_sinA*this.m_delta)<1){var l=this.m_normals[i].X*this.m_normals[e].X+this.m_normals[e].Y*this.m_normals[i].Y;if(l>0)return this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[e].X+this.m_normals[i].X*this.m_delta),s.ClipperOffset.Round(this.m_srcPoly[e].Y+this.m_normals[i].Y*this.m_delta))),i}else this.m_sinA>1?this.m_sinA=1:this.m_sinA<-1&&(this.m_sinA=-1);if(this.m_sinA*this.m_delta<0)this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[e].X+this.m_normals[i].X*this.m_delta),s.ClipperOffset.Round(this.m_srcPoly[e].Y+this.m_normals[i].Y*this.m_delta))),this.m_destPoly.push(new s.IntPoint1(this.m_srcPoly[e])),this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[e].X+this.m_normals[e].X*this.m_delta),s.ClipperOffset.Round(this.m_srcPoly[e].Y+this.m_normals[e].Y*this.m_delta)));else switch(o){case s.JoinType.jtMiter:{var h=1+(this.m_normals[e].X*this.m_normals[i].X+this.m_normals[e].Y*this.m_normals[i].Y);h>=this.m_miterLim?this.DoMiter(e,i,h):this.DoSquare(e,i);break}case s.JoinType.jtSquare:this.DoSquare(e,i);break;case s.JoinType.jtRound:this.DoRound(e,i);break}return i=e,i},s.ClipperOffset.prototype.DoSquare=function(e,i){var o=Math.tan(Math.atan2(this.m_sinA,this.m_normals[i].X*this.m_normals[e].X+this.m_normals[i].Y*this.m_normals[e].Y)/4);this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[e].X+this.m_delta*(this.m_normals[i].X-this.m_normals[i].Y*o)),s.ClipperOffset.Round(this.m_srcPoly[e].Y+this.m_delta*(this.m_normals[i].Y+this.m_normals[i].X*o)))),this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[e].X+this.m_delta*(this.m_normals[e].X+this.m_normals[e].Y*o)),s.ClipperOffset.Round(this.m_srcPoly[e].Y+this.m_delta*(this.m_normals[e].Y-this.m_normals[e].X*o))))},s.ClipperOffset.prototype.DoMiter=function(e,i,o){var l=this.m_delta/o;this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[e].X+(this.m_normals[i].X+this.m_normals[e].X)*l),s.ClipperOffset.Round(this.m_srcPoly[e].Y+(this.m_normals[i].Y+this.m_normals[e].Y)*l)))},s.ClipperOffset.prototype.DoRound=function(e,i){for(var o=Math.atan2(this.m_sinA,this.m_normals[i].X*this.m_normals[e].X+this.m_normals[i].Y*this.m_normals[e].Y),l=Math.max(s.Cast_Int32(s.ClipperOffset.Round(this.m_StepsPerRad*Math.abs(o))),1),h=this.m_normals[i].X,g=this.m_normals[i].Y,_,S=0;S<l;++S)this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[e].X+h*this.m_delta),s.ClipperOffset.Round(this.m_srcPoly[e].Y+g*this.m_delta))),_=h,h=h*this.m_cos-this.m_sin*g,g=_*this.m_sin+g*this.m_cos;this.m_destPoly.push(new s.IntPoint2(s.ClipperOffset.Round(this.m_srcPoly[e].X+this.m_normals[e].X*this.m_delta),s.ClipperOffset.Round(this.m_srcPoly[e].Y+this.m_normals[e].Y*this.m_delta)))},s.Error=function(e){try{throw new Error(e)}catch(i){alert(i.message)}},s.JS={},s.JS.AreaOfPolygon=function(e,i){return i||(i=1),s.Clipper.Area(e)/(i*i)},s.JS.AreaOfPolygons=function(e,i){i||(i=1);for(var o=0,l=0;l<e.length;l++)o+=s.Clipper.Area(e[l]);return o/(i*i)},s.JS.BoundsOfPath=function(e,i){return s.JS.BoundsOfPaths([e],i)},s.JS.BoundsOfPaths=function(e,i){i||(i=1);var o=s.Clipper.GetBounds(e);return o.left/=i,o.bottom/=i,o.right/=i,o.top/=i,o},s.JS.Clean=function(l,i){if(!(l instanceof Array))return[];var o=l[0]instanceof Array,l=s.JS.Clone(l);if(typeof i!="number"||i===null)return s.Error("Delta is not a number in Clean()."),l;if(l.length===0||l.length===1&&l[0].length===0||i<0)return l;o||(l=[l]);for(var h=l.length,g,_,S,b,I,B,U,k=[],J=0;J<h;J++)if(_=l[J],g=_.length,g!==0){if(g<3){S=_,k.push(S);continue}for(S=_,b=i*i,I=_[0],B=1,U=1;U<g;U++)(_[U].X-I.X)*(_[U].X-I.X)+(_[U].Y-I.Y)*(_[U].Y-I.Y)<=b||(S[B]=_[U],I=_[U],B++);I=_[B-1],(_[0].X-I.X)*(_[0].X-I.X)+(_[0].Y-I.Y)*(_[0].Y-I.Y)<=b&&B--,B<g&&S.splice(B,g-B),S.length&&k.push(S)}return!o&&k.length?k=k[0]:!o&&k.length===0?k=[]:o&&k.length===0&&(k=[[]]),k},s.JS.Clone=function(e){if(!(e instanceof Array))return[];if(e.length===0)return[];if(e.length===1&&e[0].length===0)return[[]];var i=e[0]instanceof Array;i||(e=[e]);var o=e.length,l,h,g,_,S=new Array(o);for(h=0;h<o;h++){for(l=e[h].length,_=new Array(l),g=0;g<l;g++)_[g]={X:e[h][g].X,Y:e[h][g].Y};S[h]=_}return i||(S=S[0]),S},s.JS.Lighten=function(e,i){if(!(e instanceof Array))return[];if(typeof i!="number"||i===null)return s.Error("Tolerance is not a number in Lighten()."),s.JS.Clone(e);if(e.length===0||e.length===1&&e[0].length===0||i<0)return s.JS.Clone(e);var o=e[0]instanceof Array;o||(e=[e]);var l,h,g,_,S,b,I,B,U,k,J,tt,nt,at,Pt,Ht,pe,Do=e.length,Oo=i*i,me=[];for(l=0;l<Do;l++)if(g=e[l],b=g.length,b!==0){for(_=0;_<1e6;_++){for(S=[],b=g.length,g[b-1].X!==g[0].X||g[b-1].Y!==g[0].Y?(tt=1,g.push({X:g[0].X,Y:g[0].Y}),b=g.length):tt=0,J=[],h=0;h<b-2;h++)I=g[h],U=g[h+1],B=g[h+2],Ht=I.X,pe=I.Y,nt=B.X-Ht,at=B.Y-pe,(nt!==0||at!==0)&&(Pt=((U.X-Ht)*nt+(U.Y-pe)*at)/(nt*nt+at*at),Pt>1?(Ht=B.X,pe=B.Y):Pt>0&&(Ht+=nt*Pt,pe+=at*Pt)),nt=U.X-Ht,at=U.Y-pe,k=nt*nt+at*at,k<=Oo&&(J[h+1]=1,h++);for(S.push({X:g[0].X,Y:g[0].Y}),h=1;h<b-1;h++)J[h]||S.push({X:g[h].X,Y:g[h].Y});if(S.push({X:g[b-1].X,Y:g[b-1].Y}),tt&&g.pop(),J.length)g=S;else break}b=S.length,S[b-1].X===S[0].X&&S[b-1].Y===S[0].Y&&S.pop(),S.length>2&&me.push(S)}return o||(me=me[0]),typeof me>"u"&&(me=[]),me},s.JS.PerimeterOfPath=function(e,i,o){if(typeof e>"u")return 0;var l=Math.sqrt,h=0,g,_,S=0,b=0,I=0,B=0,U=e.length;if(U<2)return 0;for(i&&(e[U]=e[0],U++);--U;)g=e[U],S=g.X,b=g.Y,_=e[U-1],I=_.X,B=_.Y,h+=l((S-I)*(S-I)+(b-B)*(b-B));return i&&e.pop(),h/o},s.JS.PerimeterOfPaths=function(e,i,o){o||(o=1);for(var l=0,h=0;h<e.length;h++)l+=s.JS.PerimeterOfPath(e[h],i,o);return l},s.JS.ScaleDownPath=function(e,i){var o,l;for(i||(i=1),o=e.length;o--;)l=e[o],l.X=l.X/i,l.Y=l.Y/i},s.JS.ScaleDownPaths=function(e,i){var o,l,h;for(i||(i=1),o=e.length;o--;)for(l=e[o].length;l--;)h=e[o][l],h.X=h.X/i,h.Y=h.Y/i},s.JS.ScaleUpPath=function(e,i){var o,l,h=Math.round;for(i||(i=1),o=e.length;o--;)l=e[o],l.X=h(l.X*i),l.Y=h(l.Y*i)},s.JS.ScaleUpPaths=function(e,i){var o,l,h,g=Math.round;for(i||(i=1),o=e.length;o--;)for(l=e[o].length;l--;)h=e[o][l],h.X=g(h.X*i),h.Y=g(h.Y*i)},s.ExPolygons=function(){return[]},s.ExPolygon=function(){this.outer=null,this.holes=null},s.JS.AddOuterPolyNodeToExPolygons=function(e,i){var o=new s.ExPolygon;o.outer=e.Contour();var l=e.Childs(),h=l.length;o.holes=new Array(h);var g,_,S,b,I,B;for(S=0;S<h;S++)for(g=l[S],o.holes[S]=g.Contour(),b=0,I=g.Childs(),B=I.length;b<B;b++)_=I[b],s.JS.AddOuterPolyNodeToExPolygons(_,i);i.push(o)},s.JS.ExPolygonsToPaths=function(e){var i,o,l,h,g=new s.Paths;for(i=0,l=e.length;i<l;i++)for(g.push(e[i].outer),o=0,h=e[i].holes.length;o<h;o++)g.push(e[i].holes[o]);return g},s.JS.PolyTreeToExPolygons=function(e){var i=new s.ExPolygons,o,l,h,g;for(l=0,h=e.Childs(),g=h.length;l<g;l++)o=h[l],s.JS.AddOuterPolyNodeToExPolygons(o,i);return i}})()});var us=1;var fs=3,ds=0;var Si=2;var ps=1;var ms=100;var gs=204,_s=205;var ii=0,si=1,ri=2,hn=3,oi=4,ai=5,li=6,ci=7,bi=0,xs=1,ys=2;var Ti=1,Ei=2,wi=3,Ai=4,Pi=5,Ci=6,Ii=7;var Ri=300,vs=301,Li=302;var Ms=306,hi=1e3,ke=1001,ui=1002;var Ss=1006;var bs=1008;var Ts=1009;var Es=1015;var ws=1023;var Ge=2300,un=2301,an=2302,fi=2303,di=2400,pi=2401,mi=2402;var Ni="",Ut="srgb",gi="srgb-linear",_i="linear",ln="srgb";var cn=7680;var As=519;var Ps=35044;var He=2e3,xi=2001;function Go(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Xo(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function yi(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}var Ki={},fn=null;function Cs(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let n=s[1];n&&n.isStackTrace?s[0]+=" "+n.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function gt(...s){s=Cs(s);let t="THREE."+s.shift();if(fn)fn("warn",t,...s);else{let n=s[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...s)}}function dt(...s){s=Cs(s);let t="THREE."+s.shift();if(fn)fn("error",t,...s);else{let n=s[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...s)}}function Ae(...s){let t=s.join(" ");t in Ki||(Ki[t]=!0,gt(...s))}var Wo={[ii]:si,[ri]:li,[oi]:ci,[hn]:ai,[si]:ii,[li]:ri,[ci]:oi,[ai]:hn},ee=class{addEventListener(t,n){this._listeners===void 0&&(this._listeners={});let r=this._listeners;r[t]===void 0&&(r[t]=[]),r[t].indexOf(n)===-1&&r[t].push(n)}hasEventListener(t,n){let r=this._listeners;return r===void 0?!1:r[t]!==void 0&&r[t].indexOf(n)!==-1}removeEventListener(t,n){let r=this._listeners;if(r===void 0)return;let a=r[t];if(a!==void 0){let c=a.indexOf(n);c!==-1&&a.splice(c,1)}}dispatchEvent(t){let n=this._listeners;if(n===void 0)return;let r=n[t.type];if(r!==void 0){t.target=this;let a=r.slice(0);for(let c=0,p=a.length;c<p;c++)a[c].call(this,t);t.target=null}}},bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Yo=Math.PI/180,qo=180/Math.PI;function Ye(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(bt[s&255]+bt[s>>8&255]+bt[s>>16&255]+bt[s>>24&255]+"-"+bt[t&255]+bt[t>>8&255]+"-"+bt[t>>16&15|64]+bt[t>>24&255]+"-"+bt[n&63|128]+bt[n>>8&255]+"-"+bt[n>>16&255]+bt[n>>24&255]+bt[r&255]+bt[r>>8&255]+bt[r>>16&255]+bt[r>>24&255]).toLowerCase()}function st(s,t,n){return Math.max(t,Math.min(n,s))}function Zo(s,t){return(s%t+t)%t}function Un(s,t,n){return(1-n)*s+n*t}function Fe(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:case Uint8ClampedArray:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Ct(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}var St=class s{static{s.prototype.isVector2=!0}constructor(t=0,n=0){this.x=t,this.y=n}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,n){return this.x=t,this.y=n,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let n=this.x,r=this.y,a=t.elements;return this.x=a[0]*n+a[3]*r+a[6],this.y=a[1]*n+a[4]*r+a[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,n){return this.x=st(this.x,t.x,n.x),this.y=st(this.y,t.y,n.y),this}clampScalar(t,n){return this.x=st(this.x,t,n),this.y=st(this.y,t,n),this}clampLength(t,n){let r=this.length();return this.divideScalar(r||1).multiplyScalar(st(r,t,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let n=Math.sqrt(this.lengthSq()*t.lengthSq());if(n===0)return Math.PI/2;let r=this.dot(t)/n;return Math.acos(st(r,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let n=this.x-t.x,r=this.y-t.y;return n*n+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this}lerpVectors(t,n,r){return this.x=t.x+(n.x-t.x)*r,this.y=t.y+(n.y-t.y)*r,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this}rotateAround(t,n){let r=Math.cos(n),a=Math.sin(n),c=this.x-t.x,p=this.y-t.y;return this.x=c*r-p*a+t.x,this.y=c*a+p*r+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Jt=class{constructor(t=0,n=0,r=0,a=1){this.isQuaternion=!0,this._x=t,this._y=n,this._z=r,this._w=a}static slerpFlat(t,n,r,a,c,p,d){let u=r[a+0],f=r[a+1],m=r[a+2],x=r[a+3],v=c[p+0],y=c[p+1],M=c[p+2],T=c[p+3];if(x!==T||u!==v||f!==y||m!==M){let P=u*v+f*y+m*M+x*T;P<0&&(v=-v,y=-y,M=-M,T=-T,P=-P);let E=1-d;if(P<.9995){let R=Math.acos(P),O=Math.sin(R);E=Math.sin(E*R)/O,d=Math.sin(d*R)/O,u=u*E+v*d,f=f*E+y*d,m=m*E+M*d,x=x*E+T*d}else{u=u*E+v*d,f=f*E+y*d,m=m*E+M*d,x=x*E+T*d;let R=1/Math.sqrt(u*u+f*f+m*m+x*x);u*=R,f*=R,m*=R,x*=R}}t[n]=u,t[n+1]=f,t[n+2]=m,t[n+3]=x}static multiplyQuaternionsFlat(t,n,r,a,c,p){let d=r[a],u=r[a+1],f=r[a+2],m=r[a+3],x=c[p],v=c[p+1],y=c[p+2],M=c[p+3];return t[n]=d*M+m*x+u*y-f*v,t[n+1]=u*M+m*v+f*x-d*y,t[n+2]=f*M+m*y+d*v-u*x,t[n+3]=m*M-d*x-u*v-f*y,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,n,r,a){return this._x=t,this._y=n,this._z=r,this._w=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,n=!0){let r=t._x,a=t._y,c=t._z,p=t._order,d=Math.cos,u=Math.sin,f=d(r/2),m=d(a/2),x=d(c/2),v=u(r/2),y=u(a/2),M=u(c/2);switch(p){case"XYZ":this._x=v*m*x+f*y*M,this._y=f*y*x-v*m*M,this._z=f*m*M+v*y*x,this._w=f*m*x-v*y*M;break;case"YXZ":this._x=v*m*x+f*y*M,this._y=f*y*x-v*m*M,this._z=f*m*M-v*y*x,this._w=f*m*x+v*y*M;break;case"ZXY":this._x=v*m*x-f*y*M,this._y=f*y*x+v*m*M,this._z=f*m*M+v*y*x,this._w=f*m*x-v*y*M;break;case"ZYX":this._x=v*m*x-f*y*M,this._y=f*y*x+v*m*M,this._z=f*m*M-v*y*x,this._w=f*m*x+v*y*M;break;case"YZX":this._x=v*m*x+f*y*M,this._y=f*y*x+v*m*M,this._z=f*m*M-v*y*x,this._w=f*m*x-v*y*M;break;case"XZY":this._x=v*m*x-f*y*M,this._y=f*y*x-v*m*M,this._z=f*m*M+v*y*x,this._w=f*m*x+v*y*M;break;default:gt("Quaternion: .setFromEuler() encountered an unknown order: "+p)}return n===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,n){let r=n/2,a=Math.sin(r);return this._x=t.x*a,this._y=t.y*a,this._z=t.z*a,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(t){let n=t.elements,r=n[0],a=n[4],c=n[8],p=n[1],d=n[5],u=n[9],f=n[2],m=n[6],x=n[10],v=r+d+x;if(v>0){let y=.5/Math.sqrt(v+1);this._w=.25/y,this._x=(m-u)*y,this._y=(c-f)*y,this._z=(p-a)*y}else if(r>d&&r>x){let y=2*Math.sqrt(1+r-d-x);this._w=(m-u)/y,this._x=.25*y,this._y=(a+p)/y,this._z=(c+f)/y}else if(d>x){let y=2*Math.sqrt(1+d-r-x);this._w=(c-f)/y,this._x=(a+p)/y,this._y=.25*y,this._z=(u+m)/y}else{let y=2*Math.sqrt(1+x-r-d);this._w=(p-a)/y,this._x=(c+f)/y,this._y=(u+m)/y,this._z=.25*y}return this._onChangeCallback(),this}setFromUnitVectors(t,n){let r=t.dot(n)+1;return r<1e-8?(r=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=r):(this._x=0,this._y=-t.z,this._z=t.y,this._w=r)):(this._x=t.y*n.z-t.z*n.y,this._y=t.z*n.x-t.x*n.z,this._z=t.x*n.y-t.y*n.x,this._w=r),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(st(this.dot(t),-1,1)))}rotateTowards(t,n){let r=this.angleTo(t);if(r===0)return this;let a=Math.min(1,n/r);return this.slerp(t,a),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,n){let r=t._x,a=t._y,c=t._z,p=t._w,d=n._x,u=n._y,f=n._z,m=n._w;return this._x=r*m+p*d+a*f-c*u,this._y=a*m+p*u+c*d-r*f,this._z=c*m+p*f+r*u-a*d,this._w=p*m-r*d-a*u-c*f,this._onChangeCallback(),this}slerp(t,n){let r=t._x,a=t._y,c=t._z,p=t._w,d=this.dot(t);d<0&&(r=-r,a=-a,c=-c,p=-p,d=-d);let u=1-n;if(d<.9995){let f=Math.acos(d),m=Math.sin(f);u=Math.sin(u*f)/m,n=Math.sin(n*f)/m,this._x=this._x*u+r*n,this._y=this._y*u+a*n,this._z=this._z*u+c*n,this._w=this._w*u+p*n,this._onChangeCallback()}else this._x=this._x*u+r*n,this._y=this._y*u+a*n,this._z=this._z*u+c*n,this._w=this._w*u+p*n,this.normalize();return this}slerpQuaternions(t,n,r){return this.copy(t).slerp(n,r)}random(){let t=2*Math.PI*Math.random(),n=2*Math.PI*Math.random(),r=Math.random(),a=Math.sqrt(1-r),c=Math.sqrt(r);return this.set(a*Math.sin(t),a*Math.cos(t),c*Math.sin(n),c*Math.cos(n))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,n=0){return this._x=t[n],this._y=t[n+1],this._z=t[n+2],this._w=t[n+3],this._onChangeCallback(),this}toArray(t=[],n=0){return t[n]=this._x,t[n+1]=this._y,t[n+2]=this._z,t[n+3]=this._w,t}fromBufferAttribute(t,n){return this._x=t.getX(n),this._y=t.getY(n),this._z=t.getZ(n),this._w=t.getW(n),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},A=class s{static{s.prototype.isVector3=!0}constructor(t=0,n=0,r=0){this.x=t,this.y=n,this.z=r}set(t,n,r){return r===void 0&&(r=this.z),this.x=t,this.y=n,this.z=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this.z=t.z+n.z,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this.z+=t.z*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this.z=t.z-n.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,n){return this.x=t.x*n.x,this.y=t.y*n.y,this.z=t.z*n.z,this}applyEuler(t){return this.applyQuaternion(ji.setFromEuler(t))}applyAxisAngle(t,n){return this.applyQuaternion(ji.setFromAxisAngle(t,n))}applyMatrix3(t){let n=this.x,r=this.y,a=this.z,c=t.elements;return this.x=c[0]*n+c[3]*r+c[6]*a,this.y=c[1]*n+c[4]*r+c[7]*a,this.z=c[2]*n+c[5]*r+c[8]*a,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let n=this.x,r=this.y,a=this.z,c=t.elements,p=1/(c[3]*n+c[7]*r+c[11]*a+c[15]);return this.x=(c[0]*n+c[4]*r+c[8]*a+c[12])*p,this.y=(c[1]*n+c[5]*r+c[9]*a+c[13])*p,this.z=(c[2]*n+c[6]*r+c[10]*a+c[14])*p,this}applyQuaternion(t){let n=this.x,r=this.y,a=this.z,c=t.x,p=t.y,d=t.z,u=t.w,f=2*(p*a-d*r),m=2*(d*n-c*a),x=2*(c*r-p*n);return this.x=n+u*f+p*x-d*m,this.y=r+u*m+d*f-c*x,this.z=a+u*x+c*m-p*f,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let n=this.x,r=this.y,a=this.z,c=t.elements;return this.x=c[0]*n+c[4]*r+c[8]*a,this.y=c[1]*n+c[5]*r+c[9]*a,this.z=c[2]*n+c[6]*r+c[10]*a,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,n){return this.x=st(this.x,t.x,n.x),this.y=st(this.y,t.y,n.y),this.z=st(this.z,t.z,n.z),this}clampScalar(t,n){return this.x=st(this.x,t,n),this.y=st(this.y,t,n),this.z=st(this.z,t,n),this}clampLength(t,n){let r=this.length();return this.divideScalar(r||1).multiplyScalar(st(r,t,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this.z+=(t.z-this.z)*n,this}lerpVectors(t,n,r){return this.x=t.x+(n.x-t.x)*r,this.y=t.y+(n.y-t.y)*r,this.z=t.z+(n.z-t.z)*r,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,n){let r=t.x,a=t.y,c=t.z,p=n.x,d=n.y,u=n.z;return this.x=a*u-c*d,this.y=c*p-r*u,this.z=r*d-a*p,this}projectOnVector(t){let n=t.lengthSq();if(n===0)return this.set(0,0,0);let r=t.dot(this)/n;return this.copy(t).multiplyScalar(r)}projectOnPlane(t){return Bn.copy(this).projectOnVector(t),this.sub(Bn)}reflect(t){return this.sub(Bn.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let n=Math.sqrt(this.lengthSq()*t.lengthSq());if(n===0)return Math.PI/2;let r=this.dot(t)/n;return Math.acos(st(r,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let n=this.x-t.x,r=this.y-t.y,a=this.z-t.z;return n*n+r*r+a*a}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,n,r){let a=Math.sin(n)*t;return this.x=a*Math.sin(r),this.y=Math.cos(n)*t,this.z=a*Math.cos(r),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,n,r){return this.x=t*Math.sin(n),this.y=r,this.z=t*Math.cos(n),this}setFromMatrixPosition(t){let n=t.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this}setFromMatrixScale(t){let n=this.setFromMatrixColumn(t,0).length(),r=this.setFromMatrixColumn(t,1).length(),a=this.setFromMatrixColumn(t,2).length();return this.x=n,this.y=r,this.z=a,this}setFromMatrixColumn(t,n){return this.fromArray(t.elements,n*4)}setFromMatrix3Column(t,n){return this.fromArray(t.elements,n*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this.z=t[n+2],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t[n+2]=this.z,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this.z=t.getZ(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,n=Math.random()*2-1,r=Math.sqrt(1-n*n);return this.x=r*Math.cos(t),this.y=n,this.z=r*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Bn=new A,ji=new Jt,$=class s{static{s.prototype.isMatrix3=!0}constructor(t,n,r,a,c,p,d,u,f){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,a,c,p,d,u,f)}set(t,n,r,a,c,p,d,u,f){let m=this.elements;return m[0]=t,m[1]=a,m[2]=d,m[3]=n,m[4]=c,m[5]=u,m[6]=r,m[7]=p,m[8]=f,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let n=this.elements,r=t.elements;return n[0]=r[0],n[1]=r[1],n[2]=r[2],n[3]=r[3],n[4]=r[4],n[5]=r[5],n[6]=r[6],n[7]=r[7],n[8]=r[8],this}extractBasis(t,n,r){return t.setFromMatrix3Column(this,0),n.setFromMatrix3Column(this,1),r.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let n=t.elements;return this.set(n[0],n[4],n[8],n[1],n[5],n[9],n[2],n[6],n[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,n){let r=t.elements,a=n.elements,c=this.elements,p=r[0],d=r[3],u=r[6],f=r[1],m=r[4],x=r[7],v=r[2],y=r[5],M=r[8],T=a[0],P=a[3],E=a[6],R=a[1],O=a[4],D=a[7],w=a[2],N=a[5],C=a[8];return c[0]=p*T+d*R+u*w,c[3]=p*P+d*O+u*N,c[6]=p*E+d*D+u*C,c[1]=f*T+m*R+x*w,c[4]=f*P+m*O+x*N,c[7]=f*E+m*D+x*C,c[2]=v*T+y*R+M*w,c[5]=v*P+y*O+M*N,c[8]=v*E+y*D+M*C,this}multiplyScalar(t){let n=this.elements;return n[0]*=t,n[3]*=t,n[6]*=t,n[1]*=t,n[4]*=t,n[7]*=t,n[2]*=t,n[5]*=t,n[8]*=t,this}determinant(){let t=this.elements,n=t[0],r=t[1],a=t[2],c=t[3],p=t[4],d=t[5],u=t[6],f=t[7],m=t[8];return n*p*m-n*d*f-r*c*m+r*d*u+a*c*f-a*p*u}invert(){let t=this.elements,n=t[0],r=t[1],a=t[2],c=t[3],p=t[4],d=t[5],u=t[6],f=t[7],m=t[8],x=m*p-d*f,v=d*u-m*c,y=f*c-p*u,M=n*x+r*v+a*y;if(M===0)return this.set(0,0,0,0,0,0,0,0,0);let T=1/M;return t[0]=x*T,t[1]=(a*f-m*r)*T,t[2]=(d*r-a*p)*T,t[3]=v*T,t[4]=(m*n-a*u)*T,t[5]=(a*c-d*n)*T,t[6]=y*T,t[7]=(r*u-f*n)*T,t[8]=(p*n-r*c)*T,this}transpose(){let t,n=this.elements;return t=n[1],n[1]=n[3],n[3]=t,t=n[2],n[2]=n[6],n[6]=t,t=n[5],n[5]=n[7],n[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let n=this.elements;return t[0]=n[0],t[1]=n[3],t[2]=n[6],t[3]=n[1],t[4]=n[4],t[5]=n[7],t[6]=n[2],t[7]=n[5],t[8]=n[8],this}setUvTransform(t,n,r,a,c,p,d){let u=Math.cos(c),f=Math.sin(c);return this.set(r*u,r*f,-r*(u*p+f*d)+p+t,-a*f,a*u,-a*(-f*p+u*d)+d+n,0,0,1),this}scale(t,n){return Ae("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(zn.makeScale(t,n)),this}rotate(t){return Ae("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(zn.makeRotation(-t)),this}translate(t,n){return Ae("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(zn.makeTranslation(t,n)),this}makeTranslation(t,n){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,n,0,0,1),this}makeRotation(t){let n=Math.cos(t),r=Math.sin(t);return this.set(n,-r,0,r,n,0,0,0,1),this}makeScale(t,n){return this.set(t,0,0,0,n,0,0,0,1),this}equals(t){let n=this.elements,r=t.elements;for(let a=0;a<9;a++)if(n[a]!==r[a])return!1;return!0}fromArray(t,n=0){for(let r=0;r<9;r++)this.elements[r]=t[r+n];return this}toArray(t=[],n=0){let r=this.elements;return t[n]=r[0],t[n+1]=r[1],t[n+2]=r[2],t[n+3]=r[3],t[n+4]=r[4],t[n+5]=r[5],t[n+6]=r[6],t[n+7]=r[7],t[n+8]=r[8],t}clone(){return new this.constructor().fromArray(this.elements)}},zn=new $,Qi=new $().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ts=new $().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Jo(){let s={enabled:!0,workingColorSpace:gi,spaces:{},convert:function(a,c,p){return this.enabled===!1||c===p||!c||!p||(this.spaces[c].transfer===ln&&(a.r=Zt(a.r),a.g=Zt(a.g),a.b=Zt(a.b)),this.spaces[c].primaries!==this.spaces[p].primaries&&(a.applyMatrix3(this.spaces[c].toXYZ),a.applyMatrix3(this.spaces[p].fromXYZ)),this.spaces[p].transfer===ln&&(a.r=Pe(a.r),a.g=Pe(a.g),a.b=Pe(a.b))),a},workingToColorSpace:function(a,c){return this.convert(a,this.workingColorSpace,c)},colorSpaceToWorking:function(a,c){return this.convert(a,c,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===Ni?_i:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,c=this.workingColorSpace){return a.fromArray(this.spaces[c].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,c,p){return a.copy(this.spaces[c].toXYZ).multiply(this.spaces[p].fromXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(a,c){return Ae("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(a,c)},toWorkingColorSpace:function(a,c){return Ae("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(a,c)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return s.define({[gi]:{primaries:t,whitePoint:r,transfer:_i,toXYZ:Qi,fromXYZ:ts,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Ut},outputColorSpaceConfig:{drawingBufferColorSpace:Ut}},[Ut]:{primaries:t,whitePoint:r,transfer:ln,toXYZ:Qi,fromXYZ:ts,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Ut}}}),s}var Ft=Jo();function Zt(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Pe(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var ge,dn=class{static getDataURL(t,n="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let r;if(t instanceof HTMLCanvasElement)r=t;else{ge===void 0&&(ge=yi("canvas")),ge.width=t.width,ge.height=t.height;let a=ge.getContext("2d");t instanceof ImageData?a.putImageData(t,0,0):a.drawImage(t,0,0,t.width,t.height),r=ge}return r.toDataURL(n)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let n=yi("canvas");n.width=t.width,n.height=t.height;let r=n.getContext("2d");r.drawImage(t,0,0,t.width,t.height);let a=r.getImageData(0,0,t.width,t.height),c=a.data;for(let p=0;p<c.length;p++)c[p]=Zt(c[p]/255)*255;return r.putImageData(a,0,0),n}else if(t.data){let n=t.data.slice(0);for(let r=0;r<n.length;r++)n instanceof Uint8Array||n instanceof Uint8ClampedArray?n[r]=Math.floor(Zt(n[r]/255)*255):n[r]=Zt(n[r]);return{data:n,width:t.width,height:t.height}}else return gt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},$o=0,pn=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:$o++}),this.uuid=Ye(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let n=this.data;return typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement?t.set(n.videoWidth,n.videoHeight,0):typeof VideoFrame<"u"&&n instanceof VideoFrame?t.set(n.displayWidth,n.displayHeight,0):n!==null?t.set(n.width,n.height,n.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let n=t===void 0||typeof t=="string";if(!n&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let r={uuid:this.uuid,url:""},a=this.data;if(a!==null){let c;if(Array.isArray(a)){c=[];for(let p=0,d=a.length;p<d;p++)a[p].isDataTexture?c.push(Vn(a[p].image)):c.push(Vn(a[p]))}else c=Vn(a);r.url=c}return n||(t.images[this.uuid]=r),r}};function Vn(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?dn.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(gt("Texture: Unable to serialize Texture."),{})}var Ko=0,kn=new A,Ce=class s extends ee{constructor(t=s.DEFAULT_IMAGE,n=s.DEFAULT_MAPPING,r=ke,a=ke,c=Ss,p=bs,d=ws,u=Ts,f=s.DEFAULT_ANISOTROPY,m=Ni){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ko++}),this.uuid=Ye(),this.name="",this.source=new pn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=a,this.magFilter=c,this.minFilter=p,this.anisotropy=f,this.format=d,this.internalFormat=null,this.type=u,this.offset=new St(0,0),this.repeat=new St(1,1),this.center=new St(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(kn).x}get height(){return this.source.getSize(kn).y}get depth(){return this.source.getSize(kn).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,n){this.updateRanges.push({start:t,count:n})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let n in t){let r=t[n];if(r===void 0){gt(`Texture.setValues(): parameter '${n}' has value of undefined.`);continue}let a=this[n];if(a===void 0){gt(`Texture.setValues(): property '${n}' does not exist.`);continue}a&&r&&a.isVector2&&r.isVector2||a&&r&&a.isVector3&&r.isVector3||a&&r&&a.isMatrix3&&r.isMatrix3?a.copy(r):this[n]=r}}toJSON(t){let n=t===void 0||typeof t=="string";if(!n&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let r={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(r.userData=this.userData),n||(t.textures[this.uuid]=r),r}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ri)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case hi:t.x=t.x-Math.floor(t.x);break;case ke:t.x=t.x<0?0:1;break;case ui:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case hi:t.y=t.y-Math.floor(t.y);break;case ke:t.y=t.y<0?0:1;break;case ui:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ce.DEFAULT_IMAGE=null;Ce.DEFAULT_MAPPING=Ri;Ce.DEFAULT_ANISOTROPY=1;var Ie=class s{static{s.prototype.isVector4=!0}constructor(t=0,n=0,r=0,a=1){this.x=t,this.y=n,this.z=r,this.w=a}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,n,r,a){return this.x=t,this.y=n,this.z=r,this.w=a,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;case 3:this.w=n;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this.z=t.z+n.z,this.w=t.w+n.w,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this.z+=t.z*n,this.w+=t.w*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this.z=t.z-n.z,this.w=t.w-n.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let n=this.x,r=this.y,a=this.z,c=this.w,p=t.elements;return this.x=p[0]*n+p[4]*r+p[8]*a+p[12]*c,this.y=p[1]*n+p[5]*r+p[9]*a+p[13]*c,this.z=p[2]*n+p[6]*r+p[10]*a+p[14]*c,this.w=p[3]*n+p[7]*r+p[11]*a+p[15]*c,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let n=Math.sqrt(1-t.w*t.w);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let n,r,a,c,u=t.elements,f=u[0],m=u[4],x=u[8],v=u[1],y=u[5],M=u[9],T=u[2],P=u[6],E=u[10];if(Math.abs(m-v)<.01&&Math.abs(x-T)<.01&&Math.abs(M-P)<.01){if(Math.abs(m+v)<.1&&Math.abs(x+T)<.1&&Math.abs(M+P)<.1&&Math.abs(f+y+E-3)<.1)return this.set(1,0,0,0),this;n=Math.PI;let O=(f+1)/2,D=(y+1)/2,w=(E+1)/2,N=(m+v)/4,C=(x+T)/4,L=(M+P)/4;return O>D&&O>w?O<.01?(r=0,a=.707106781,c=.707106781):(r=Math.sqrt(O),a=N/r,c=C/r):D>w?D<.01?(r=.707106781,a=0,c=.707106781):(a=Math.sqrt(D),r=N/a,c=L/a):w<.01?(r=.707106781,a=.707106781,c=0):(c=Math.sqrt(w),r=C/c,a=L/c),this.set(r,a,c,n),this}let R=Math.sqrt((P-M)*(P-M)+(x-T)*(x-T)+(v-m)*(v-m));return Math.abs(R)<.001&&(R=1),this.x=(P-M)/R,this.y=(x-T)/R,this.z=(v-m)/R,this.w=Math.acos((f+y+E-1)/2),this}setFromMatrixPosition(t){let n=t.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this.w=n[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,n){return this.x=st(this.x,t.x,n.x),this.y=st(this.y,t.y,n.y),this.z=st(this.z,t.z,n.z),this.w=st(this.w,t.w,n.w),this}clampScalar(t,n){return this.x=st(this.x,t,n),this.y=st(this.y,t,n),this.z=st(this.z,t,n),this.w=st(this.w,t,n),this}clampLength(t,n){let r=this.length();return this.divideScalar(r||1).multiplyScalar(st(r,t,n))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this.z+=(t.z-this.z)*n,this.w+=(t.w-this.w)*n,this}lerpVectors(t,n,r){return this.x=t.x+(n.x-t.x)*r,this.y=t.y+(n.y-t.y)*r,this.z=t.z+(n.z-t.z)*r,this.w=t.w+(n.w-t.w)*r,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this.z=t[n+2],this.w=t[n+3],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t[n+2]=this.z,t[n+3]=this.w,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this.z=t.getZ(n),this.w=t.getW(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var Nt=class s{static{s.prototype.isMatrix4=!0}constructor(t,n,r,a,c,p,d,u,f,m,x,v,y,M,T,P){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,a,c,p,d,u,f,m,x,v,y,M,T,P)}set(t,n,r,a,c,p,d,u,f,m,x,v,y,M,T,P){let E=this.elements;return E[0]=t,E[4]=n,E[8]=r,E[12]=a,E[1]=c,E[5]=p,E[9]=d,E[13]=u,E[2]=f,E[6]=m,E[10]=x,E[14]=v,E[3]=y,E[7]=M,E[11]=T,E[15]=P,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let n=this.elements,r=t.elements;return n[0]=r[0],n[1]=r[1],n[2]=r[2],n[3]=r[3],n[4]=r[4],n[5]=r[5],n[6]=r[6],n[7]=r[7],n[8]=r[8],n[9]=r[9],n[10]=r[10],n[11]=r[11],n[12]=r[12],n[13]=r[13],n[14]=r[14],n[15]=r[15],this}copyPosition(t){let n=this.elements,r=t.elements;return n[12]=r[12],n[13]=r[13],n[14]=r[14],this}setFromMatrix3(t){let n=t.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(t,n,r){return this.determinantAffine()===0?(t.set(1,0,0),n.set(0,1,0),r.set(0,0,1),this):(t.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),r.setFromMatrixColumn(this,2),this)}makeBasis(t,n,r){return this.set(t.x,n.x,r.x,0,t.y,n.y,r.y,0,t.z,n.z,r.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let n=this.elements,r=t.elements,a=1/_e.setFromMatrixColumn(t,0).length(),c=1/_e.setFromMatrixColumn(t,1).length(),p=1/_e.setFromMatrixColumn(t,2).length();return n[0]=r[0]*a,n[1]=r[1]*a,n[2]=r[2]*a,n[3]=0,n[4]=r[4]*c,n[5]=r[5]*c,n[6]=r[6]*c,n[7]=0,n[8]=r[8]*p,n[9]=r[9]*p,n[10]=r[10]*p,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(t){let n=this.elements,r=t.x,a=t.y,c=t.z,p=Math.cos(r),d=Math.sin(r),u=Math.cos(a),f=Math.sin(a),m=Math.cos(c),x=Math.sin(c);if(t.order==="XYZ"){let v=p*m,y=p*x,M=d*m,T=d*x;n[0]=u*m,n[4]=-u*x,n[8]=f,n[1]=y+M*f,n[5]=v-T*f,n[9]=-d*u,n[2]=T-v*f,n[6]=M+y*f,n[10]=p*u}else if(t.order==="YXZ"){let v=u*m,y=u*x,M=f*m,T=f*x;n[0]=v+T*d,n[4]=M*d-y,n[8]=p*f,n[1]=p*x,n[5]=p*m,n[9]=-d,n[2]=y*d-M,n[6]=T+v*d,n[10]=p*u}else if(t.order==="ZXY"){let v=u*m,y=u*x,M=f*m,T=f*x;n[0]=v-T*d,n[4]=-p*x,n[8]=M+y*d,n[1]=y+M*d,n[5]=p*m,n[9]=T-v*d,n[2]=-p*f,n[6]=d,n[10]=p*u}else if(t.order==="ZYX"){let v=p*m,y=p*x,M=d*m,T=d*x;n[0]=u*m,n[4]=M*f-y,n[8]=v*f+T,n[1]=u*x,n[5]=T*f+v,n[9]=y*f-M,n[2]=-f,n[6]=d*u,n[10]=p*u}else if(t.order==="YZX"){let v=p*u,y=p*f,M=d*u,T=d*f;n[0]=u*m,n[4]=T-v*x,n[8]=M*x+y,n[1]=x,n[5]=p*m,n[9]=-d*m,n[2]=-f*m,n[6]=y*x+M,n[10]=v-T*x}else if(t.order==="XZY"){let v=p*u,y=p*f,M=d*u,T=d*f;n[0]=u*m,n[4]=-x,n[8]=f*m,n[1]=v*x+T,n[5]=p*m,n[9]=y*x-M,n[2]=M*x-y,n[6]=d*m,n[10]=T*x+v}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(t){return this.compose(jo,t,Qo)}lookAt(t,n,r){let a=this.elements;return Rt.subVectors(t,n),Rt.lengthSq()===0&&(Rt.z=1),Rt.normalize(),Kt.crossVectors(r,Rt),Kt.lengthSq()===0&&(Math.abs(r.z)===1?Rt.x+=1e-4:Rt.z+=1e-4,Rt.normalize(),Kt.crossVectors(r,Rt)),Kt.normalize(),$e.crossVectors(Rt,Kt),a[0]=Kt.x,a[4]=$e.x,a[8]=Rt.x,a[1]=Kt.y,a[5]=$e.y,a[9]=Rt.y,a[2]=Kt.z,a[6]=$e.z,a[10]=Rt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,n){let r=t.elements,a=n.elements,c=this.elements,p=r[0],d=r[4],u=r[8],f=r[12],m=r[1],x=r[5],v=r[9],y=r[13],M=r[2],T=r[6],P=r[10],E=r[14],R=r[3],O=r[7],D=r[11],w=r[15],N=a[0],C=a[4],L=a[8],F=a[12],z=a[1],V=a[5],Y=a[9],H=a[13],K=a[2],Z=a[6],lt=a[10],j=a[14],ot=a[3],W=a[7],ut=a[11],xt=a[15];return c[0]=p*N+d*z+u*K+f*ot,c[4]=p*C+d*V+u*Z+f*W,c[8]=p*L+d*Y+u*lt+f*ut,c[12]=p*F+d*H+u*j+f*xt,c[1]=m*N+x*z+v*K+y*ot,c[5]=m*C+x*V+v*Z+y*W,c[9]=m*L+x*Y+v*lt+y*ut,c[13]=m*F+x*H+v*j+y*xt,c[2]=M*N+T*z+P*K+E*ot,c[6]=M*C+T*V+P*Z+E*W,c[10]=M*L+T*Y+P*lt+E*ut,c[14]=M*F+T*H+P*j+E*xt,c[3]=R*N+O*z+D*K+w*ot,c[7]=R*C+O*V+D*Z+w*W,c[11]=R*L+O*Y+D*lt+w*ut,c[15]=R*F+O*H+D*j+w*xt,this}multiplyScalar(t){let n=this.elements;return n[0]*=t,n[4]*=t,n[8]*=t,n[12]*=t,n[1]*=t,n[5]*=t,n[9]*=t,n[13]*=t,n[2]*=t,n[6]*=t,n[10]*=t,n[14]*=t,n[3]*=t,n[7]*=t,n[11]*=t,n[15]*=t,this}determinant(){let t=this.elements,n=t[0],r=t[4],a=t[8],c=t[12],p=t[1],d=t[5],u=t[9],f=t[13],m=t[2],x=t[6],v=t[10],y=t[14],M=t[3],T=t[7],P=t[11],E=t[15],R=u*y-f*v,O=d*y-f*x,D=d*v-u*x,w=p*y-f*m,N=p*v-u*m,C=p*x-d*m;return n*(T*R-P*O+E*D)-r*(M*R-P*w+E*N)+a*(M*O-T*w+E*C)-c*(M*D-T*N+P*C)}determinantAffine(){let t=this.elements,n=t[0],r=t[4],a=t[8],c=t[1],p=t[5],d=t[9],u=t[2],f=t[6],m=t[10];return n*(p*m-d*f)-r*(c*m-d*u)+a*(c*f-p*u)}transpose(){let t=this.elements,n;return n=t[1],t[1]=t[4],t[4]=n,n=t[2],t[2]=t[8],t[8]=n,n=t[6],t[6]=t[9],t[9]=n,n=t[3],t[3]=t[12],t[12]=n,n=t[7],t[7]=t[13],t[13]=n,n=t[11],t[11]=t[14],t[14]=n,this}setPosition(t,n,r){let a=this.elements;return t.isVector3?(a[12]=t.x,a[13]=t.y,a[14]=t.z):(a[12]=t,a[13]=n,a[14]=r),this}invert(){let t=this.elements,n=t[0],r=t[1],a=t[2],c=t[3],p=t[4],d=t[5],u=t[6],f=t[7],m=t[8],x=t[9],v=t[10],y=t[11],M=t[12],T=t[13],P=t[14],E=t[15],R=n*d-r*p,O=n*u-a*p,D=n*f-c*p,w=r*u-a*d,N=r*f-c*d,C=a*f-c*u,L=m*T-x*M,F=m*P-v*M,z=m*E-y*M,V=x*P-v*T,Y=x*E-y*T,H=v*E-y*P,K=R*H-O*Y+D*V+w*z-N*F+C*L;if(K===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let Z=1/K;return t[0]=(d*H-u*Y+f*V)*Z,t[1]=(a*Y-r*H-c*V)*Z,t[2]=(T*C-P*N+E*w)*Z,t[3]=(v*N-x*C-y*w)*Z,t[4]=(u*z-p*H-f*F)*Z,t[5]=(n*H-a*z+c*F)*Z,t[6]=(P*D-M*C-E*O)*Z,t[7]=(m*C-v*D+y*O)*Z,t[8]=(p*Y-d*z+f*L)*Z,t[9]=(r*z-n*Y-c*L)*Z,t[10]=(M*N-T*D+E*R)*Z,t[11]=(x*D-m*N-y*R)*Z,t[12]=(d*F-p*V-u*L)*Z,t[13]=(n*V-r*F+a*L)*Z,t[14]=(T*O-M*w-P*R)*Z,t[15]=(m*w-x*O+v*R)*Z,this}scale(t){let n=this.elements,r=t.x,a=t.y,c=t.z;return n[0]*=r,n[4]*=a,n[8]*=c,n[1]*=r,n[5]*=a,n[9]*=c,n[2]*=r,n[6]*=a,n[10]*=c,n[3]*=r,n[7]*=a,n[11]*=c,this}getMaxScaleOnAxis(){let t=this.elements,n=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],r=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],a=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(n,r,a))}makeTranslation(t,n,r){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,n,0,0,1,r,0,0,0,1),this}makeRotationX(t){let n=Math.cos(t),r=Math.sin(t);return this.set(1,0,0,0,0,n,-r,0,0,r,n,0,0,0,0,1),this}makeRotationY(t){let n=Math.cos(t),r=Math.sin(t);return this.set(n,0,r,0,0,1,0,0,-r,0,n,0,0,0,0,1),this}makeRotationZ(t){let n=Math.cos(t),r=Math.sin(t);return this.set(n,-r,0,0,r,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,n){let r=Math.cos(n),a=Math.sin(n),c=1-r,p=t.x,d=t.y,u=t.z,f=c*p,m=c*d;return this.set(f*p+r,f*d-a*u,f*u+a*d,0,f*d+a*u,m*d+r,m*u-a*p,0,f*u-a*d,m*u+a*p,c*u*u+r,0,0,0,0,1),this}makeScale(t,n,r){return this.set(t,0,0,0,0,n,0,0,0,0,r,0,0,0,0,1),this}makeShear(t,n,r,a,c,p){return this.set(1,r,c,0,t,1,p,0,n,a,1,0,0,0,0,1),this}compose(t,n,r){let a=this.elements,c=n._x,p=n._y,d=n._z,u=n._w,f=c+c,m=p+p,x=d+d,v=c*f,y=c*m,M=c*x,T=p*m,P=p*x,E=d*x,R=u*f,O=u*m,D=u*x,w=r.x,N=r.y,C=r.z;return a[0]=(1-(T+E))*w,a[1]=(y+D)*w,a[2]=(M-O)*w,a[3]=0,a[4]=(y-D)*N,a[5]=(1-(v+E))*N,a[6]=(P+R)*N,a[7]=0,a[8]=(M+O)*C,a[9]=(P-R)*C,a[10]=(1-(v+T))*C,a[11]=0,a[12]=t.x,a[13]=t.y,a[14]=t.z,a[15]=1,this}decompose(t,n,r){let a=this.elements;t.x=a[12],t.y=a[13],t.z=a[14];let c=this.determinantAffine();if(c===0)return r.set(1,1,1),n.identity(),this;let p=_e.set(a[0],a[1],a[2]).length(),d=_e.set(a[4],a[5],a[6]).length(),u=_e.set(a[8],a[9],a[10]).length();c<0&&(p=-p),Bt.copy(this);let f=1/p,m=1/d,x=1/u;return Bt.elements[0]*=f,Bt.elements[1]*=f,Bt.elements[2]*=f,Bt.elements[4]*=m,Bt.elements[5]*=m,Bt.elements[6]*=m,Bt.elements[8]*=x,Bt.elements[9]*=x,Bt.elements[10]*=x,n.setFromRotationMatrix(Bt),r.x=p,r.y=d,r.z=u,this}makePerspective(t,n,r,a,c,p,d=He,u=!1){let f=this.elements,m=2*c/(n-t),x=2*c/(r-a),v=(n+t)/(n-t),y=(r+a)/(r-a),M,T;if(u)M=c/(p-c),T=p*c/(p-c);else if(d===He)M=-(p+c)/(p-c),T=-2*p*c/(p-c);else if(d===xi)M=-p/(p-c),T=-p*c/(p-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+d);return f[0]=m,f[4]=0,f[8]=v,f[12]=0,f[1]=0,f[5]=x,f[9]=y,f[13]=0,f[2]=0,f[6]=0,f[10]=M,f[14]=T,f[3]=0,f[7]=0,f[11]=-1,f[15]=0,this}makeOrthographic(t,n,r,a,c,p,d=He,u=!1){let f=this.elements,m=2/(n-t),x=2/(r-a),v=-(n+t)/(n-t),y=-(r+a)/(r-a),M,T;if(u)M=1/(p-c),T=p/(p-c);else if(d===He)M=-2/(p-c),T=-(p+c)/(p-c);else if(d===xi)M=-1/(p-c),T=-c/(p-c);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+d);return f[0]=m,f[4]=0,f[8]=0,f[12]=v,f[1]=0,f[5]=x,f[9]=0,f[13]=y,f[2]=0,f[6]=0,f[10]=M,f[14]=T,f[3]=0,f[7]=0,f[11]=0,f[15]=1,this}equals(t){let n=this.elements,r=t.elements;for(let a=0;a<16;a++)if(n[a]!==r[a])return!1;return!0}fromArray(t,n=0){for(let r=0;r<16;r++)this.elements[r]=t[r+n];return this}toArray(t=[],n=0){let r=this.elements;return t[n]=r[0],t[n+1]=r[1],t[n+2]=r[2],t[n+3]=r[3],t[n+4]=r[4],t[n+5]=r[5],t[n+6]=r[6],t[n+7]=r[7],t[n+8]=r[8],t[n+9]=r[9],t[n+10]=r[10],t[n+11]=r[11],t[n+12]=r[12],t[n+13]=r[13],t[n+14]=r[14],t[n+15]=r[15],t}},_e=new A,Bt=new Nt,jo=new A(0,0,0),Qo=new A(1,1,1),Kt=new A,$e=new A,Rt=new A,es=new Nt,ns=new Jt,Re=class s{constructor(t=0,n=0,r=0,a=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=a}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,n,r,a=this._order){return this._x=t,this._y=n,this._z=r,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,n=this._order,r=!0){let a=t.elements,c=a[0],p=a[4],d=a[8],u=a[1],f=a[5],m=a[9],x=a[2],v=a[6],y=a[10];switch(n){case"XYZ":this._y=Math.asin(st(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(-m,y),this._z=Math.atan2(-p,c)):(this._x=Math.atan2(v,f),this._z=0);break;case"YXZ":this._x=Math.asin(-st(m,-1,1)),Math.abs(m)<.9999999?(this._y=Math.atan2(d,y),this._z=Math.atan2(u,f)):(this._y=Math.atan2(-x,c),this._z=0);break;case"ZXY":this._x=Math.asin(st(v,-1,1)),Math.abs(v)<.9999999?(this._y=Math.atan2(-x,y),this._z=Math.atan2(-p,f)):(this._y=0,this._z=Math.atan2(u,c));break;case"ZYX":this._y=Math.asin(-st(x,-1,1)),Math.abs(x)<.9999999?(this._x=Math.atan2(v,y),this._z=Math.atan2(u,c)):(this._x=0,this._z=Math.atan2(-p,f));break;case"YZX":this._z=Math.asin(st(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(-m,f),this._y=Math.atan2(-x,c)):(this._x=0,this._y=Math.atan2(d,y));break;case"XZY":this._z=Math.asin(-st(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(v,f),this._y=Math.atan2(d,c)):(this._x=Math.atan2(-m,y),this._y=0);break;default:gt("Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,r===!0&&this._onChangeCallback(),this}setFromQuaternion(t,n,r){return es.makeRotationFromQuaternion(t),this.setFromRotationMatrix(es,n,r)}setFromVector3(t,n=this._order){return this.set(t.x,t.y,t.z,n)}reorder(t){return ns.setFromEuler(this),this.setFromQuaternion(ns,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],n=0){return t[n]=this._x,t[n+1]=this._y,t[n+2]=this._z,t[n+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Re.DEFAULT_ORDER="XYZ";var mn=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},ta=0,is=new A,xe=new Jt,Xt=new Nt,Ke=new A,Ue=new A,ea=new A,na=new Jt,ss=new A(1,0,0),rs=new A(0,1,0),os=new A(0,0,1),as={type:"added"},ia={type:"removed"},ye={type:"childadded",child:null},Hn={type:"childremoved",child:null},ue=class s extends ee{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ta++}),this.uuid=Ye(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new A,n=new Re,r=new Jt,a=new A(1,1,1);function c(){r.setFromEuler(n,!1)}function p(){n.setFromQuaternion(r,void 0,!1)}n._onChange(c),r._onChange(p),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new Nt},normalMatrix:{value:new $}}),this.matrix=new Nt,this.matrixWorld=new Nt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new mn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,n){this.quaternion.setFromAxisAngle(t,n)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,n){return xe.setFromAxisAngle(t,n),this.quaternion.multiply(xe),this}rotateOnWorldAxis(t,n){return xe.setFromAxisAngle(t,n),this.quaternion.premultiply(xe),this}rotateX(t){return this.rotateOnAxis(ss,t)}rotateY(t){return this.rotateOnAxis(rs,t)}rotateZ(t){return this.rotateOnAxis(os,t)}translateOnAxis(t,n){return is.copy(t).applyQuaternion(this.quaternion),this.position.add(is.multiplyScalar(n)),this}translateX(t){return this.translateOnAxis(ss,t)}translateY(t){return this.translateOnAxis(rs,t)}translateZ(t){return this.translateOnAxis(os,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Xt.copy(this.matrixWorld).invert())}lookAt(t,n,r){t.isVector3?Ke.copy(t):Ke.set(t,n,r);let a=this.parent;this.updateWorldMatrix(!0,!1),Ue.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xt.lookAt(Ue,Ke,this.up):Xt.lookAt(Ke,Ue,this.up),this.quaternion.setFromRotationMatrix(Xt),a&&(Xt.extractRotation(a.matrixWorld),xe.setFromRotationMatrix(Xt),this.quaternion.premultiply(xe.invert()))}add(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return t===this?(dt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(as),ye.child=t,this.dispatchEvent(ye),ye.child=null):dt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.remove(arguments[r]);return this}let n=this.children.indexOf(t);return n!==-1&&(t.parent=null,this.children.splice(n,1),t.dispatchEvent(ia),Hn.child=t,this.dispatchEvent(Hn),Hn.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Xt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Xt.multiply(t.parent.matrixWorld)),t.applyMatrix4(Xt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(as),ye.child=t,this.dispatchEvent(ye),ye.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,n){if(this[t]===n)return this;for(let r=0,a=this.children.length;r<a;r++){let p=this.children[r].getObjectByProperty(t,n);if(p!==void 0)return p}}getObjectsByProperty(t,n,r=[]){this[t]===n&&r.push(this);let a=this.children;for(let c=0,p=a.length;c<p;c++)a[c].getObjectsByProperty(t,n,r);return r}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ue,t,ea),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ue,na,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let n=this.matrixWorld.elements;return t.set(n[8],n[9],n[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(t){t(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].traverseVisible(t)}traverseAncestors(t){let n=this.parent;n!==null&&(t(n),n.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let n=t.x,r=t.y,a=t.z,c=this.matrix.elements;c[12]+=n-c[0]*n-c[4]*r-c[8]*a,c[13]+=r-c[1]*n-c[5]*r-c[9]*a,c[14]+=a-c[2]*n-c[6]*r-c[10]*a}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].updateMatrixWorld(t)}updateWorldMatrix(t,n,r=!1){let a=this.parent;if(t===!0&&a!==null&&a.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||r)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,r=!0),n===!0){let c=this.children;for(let p=0,d=c.length;p<d;p++)c[p].updateWorldMatrix(!1,!0,r)}}toJSON(t){let n=t===void 0||typeof t=="string",r={};n&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},r.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let a={};a.uuid=this.uuid,a.type=this.type,a.name=this.name,a.castShadow=this.castShadow,a.receiveShadow=this.receiveShadow,a.visible=this.visible,a.frustumCulled=this.frustumCulled,a.renderOrder=this.renderOrder,a.static=this.static,a.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.pivot!==null&&(a.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(d=>({...d,boundingBox:d.boundingBox?d.boundingBox.toJSON():void 0,boundingSphere:d.boundingSphere?d.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(d=>({...d})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(t),a.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function c(d,u){return d[u.uuid]===void 0&&(d[u.uuid]=u.toJSON(t)),u.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=c(t.geometries,this.geometry);let d=this.geometry.parameters;if(d!==void 0&&d.shapes!==void 0){let u=d.shapes;if(Array.isArray(u))for(let f=0,m=u.length;f<m;f++){let x=u[f];c(t.shapes,x)}else c(t.shapes,u)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(t.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let d=[];for(let u=0,f=this.material.length;u<f;u++)d.push(c(t.materials,this.material[u]));a.material=d}else a.material=c(t.materials,this.material);if(this.children.length>0){a.children=[];for(let d=0;d<this.children.length;d++)a.children.push(this.children[d].toJSON(t).object)}if(this.animations.length>0){a.animations=[];for(let d=0;d<this.animations.length;d++){let u=this.animations[d];a.animations.push(c(t.animations,u))}}if(n){let d=p(t.geometries),u=p(t.materials),f=p(t.textures),m=p(t.images),x=p(t.shapes),v=p(t.skeletons),y=p(t.animations),M=p(t.nodes);d.length>0&&(r.geometries=d),u.length>0&&(r.materials=u),f.length>0&&(r.textures=f),m.length>0&&(r.images=m),x.length>0&&(r.shapes=x),v.length>0&&(r.skeletons=v),y.length>0&&(r.animations=y),M.length>0&&(r.nodes=M)}return r.object=a,r;function p(d){let u=[];for(let f in d){let m=d[f];delete m.metadata,u.push(m)}return u}}clone(t){return new this.constructor().copy(this,t)}copy(t,n=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),n===!0)for(let r=0;r<t.children.length;r++){let a=t.children[r];this.add(a.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};ue.DEFAULT_UP=new A(0,1,0);ue.DEFAULT_MATRIX_AUTO_UPDATE=!0;ue.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Is={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},jt={h:0,s:0,l:0},je={h:0,s:0,l:0};function Gn(s,t,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?s+(t-s)*6*n:n<1/2?t:n<2/3?s+(t-s)*6*(2/3-n):s}var pt=class{constructor(t,n,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,n,r)}set(t,n,r){if(n===void 0&&r===void 0){let a=t;a&&a.isColor?this.copy(a):typeof a=="number"?this.setHex(a):typeof a=="string"&&this.setStyle(a)}else this.setRGB(t,n,r);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,n=Ut){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Ft.colorSpaceToWorking(this,n),this}setRGB(t,n,r,a=Ft.workingColorSpace){return this.r=t,this.g=n,this.b=r,Ft.colorSpaceToWorking(this,a),this}setHSL(t,n,r,a=Ft.workingColorSpace){if(t=Zo(t,1),n=st(n,0,1),r=st(r,0,1),n===0)this.r=this.g=this.b=r;else{let c=r<=.5?r*(1+n):r+n-r*n,p=2*r-c;this.r=Gn(p,c,t+1/3),this.g=Gn(p,c,t),this.b=Gn(p,c,t-1/3)}return Ft.colorSpaceToWorking(this,a),this}setStyle(t,n=Ut){function r(c){c!==void 0&&parseFloat(c)<1&&gt("Color: Alpha component of "+t+" will be ignored.")}let a;if(a=/^(\w+)\(([^\)]*)\)/.exec(t)){let c,p=a[1],d=a[2];switch(p){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return r(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,n);if(c=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return r(c[4]),this.setRGB(Math.min(100,parseInt(c[1],10))/100,Math.min(100,parseInt(c[2],10))/100,Math.min(100,parseInt(c[3],10))/100,n);break;case"hsl":case"hsla":if(c=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(d))return r(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,n);break;default:gt("Color: Unknown color model "+t)}}else if(a=/^\#([A-Fa-f\d]+)$/.exec(t)){let c=a[1],p=c.length;if(p===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,n);if(p===6)return this.setHex(parseInt(c,16),n);gt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,n);return this}setColorName(t,n=Ut){let r=Is[t.toLowerCase()];return r!==void 0?this.setHex(r,n):gt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Zt(t.r),this.g=Zt(t.g),this.b=Zt(t.b),this}copyLinearToSRGB(t){return this.r=Pe(t.r),this.g=Pe(t.g),this.b=Pe(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ut){return Ft.workingToColorSpace(Tt.copy(this),t),Math.round(st(Tt.r*255,0,255))*65536+Math.round(st(Tt.g*255,0,255))*256+Math.round(st(Tt.b*255,0,255))}getHexString(t=Ut){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,n=Ft.workingColorSpace){Ft.workingToColorSpace(Tt.copy(this),n);let r=Tt.r,a=Tt.g,c=Tt.b,p=Math.max(r,a,c),d=Math.min(r,a,c),u,f,m=(d+p)/2;if(d===p)u=0,f=0;else{let x=p-d;switch(f=m<=.5?x/(p+d):x/(2-p-d),p){case r:u=(a-c)/x+(a<c?6:0);break;case a:u=(c-r)/x+2;break;case c:u=(r-a)/x+4;break}u/=6}return t.h=u,t.s=f,t.l=m,t}getRGB(t,n=Ft.workingColorSpace){return Ft.workingToColorSpace(Tt.copy(this),n),t.r=Tt.r,t.g=Tt.g,t.b=Tt.b,t}getStyle(t=Ut){Ft.workingToColorSpace(Tt.copy(this),t);let n=Tt.r,r=Tt.g,a=Tt.b;return t!==Ut?`color(${t} ${n.toFixed(3)} ${r.toFixed(3)} ${a.toFixed(3)})`:`rgb(${Math.round(n*255)},${Math.round(r*255)},${Math.round(a*255)})`}offsetHSL(t,n,r){return this.getHSL(jt),this.setHSL(jt.h+t,jt.s+n,jt.l+r)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,n){return this.r=t.r+n.r,this.g=t.g+n.g,this.b=t.b+n.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,n){return this.r+=(t.r-this.r)*n,this.g+=(t.g-this.g)*n,this.b+=(t.b-this.b)*n,this}lerpColors(t,n,r){return this.r=t.r+(n.r-t.r)*r,this.g=t.g+(n.g-t.g)*r,this.b=t.b+(n.b-t.b)*r,this}lerpHSL(t,n){this.getHSL(jt),t.getHSL(je);let r=Un(jt.h,je.h,n),a=Un(jt.s,je.s,n),c=Un(jt.l,je.l,n);return this.setHSL(r,a,c),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let n=this.r,r=this.g,a=this.b,c=t.elements;return this.r=c[0]*n+c[3]*r+c[6]*a,this.g=c[1]*n+c[4]*r+c[7]*a,this.b=c[2]*n+c[5]*r+c[8]*a,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,n=0){return this.r=t[n],this.g=t[n+1],this.b=t[n+2],this}toArray(t=[],n=0){return t[n]=this.r,t[n+1]=this.g,t[n+2]=this.b,t}fromBufferAttribute(t,n){return this.r=t.getX(n),this.g=t.getY(n),this.b=t.getZ(n),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Tt=new pt;pt.NAMES=Is;var zt=new A,Wt=new A,Xn=new A,Yt=new A,ve=new A,Me=new A,ls=new A,Wn=new A,Yn=new A,qn=new A,Zn=new Ie,Jn=new Ie,$n=new Ie,Gt=class s{constructor(t=new A,n=new A,r=new A){this.a=t,this.b=n,this.c=r}static getNormal(t,n,r,a){a.subVectors(r,n),zt.subVectors(t,n),a.cross(zt);let c=a.lengthSq();return c>0?a.multiplyScalar(1/Math.sqrt(c)):a.set(0,0,0)}static getBarycoord(t,n,r,a,c){zt.subVectors(a,n),Wt.subVectors(r,n),Xn.subVectors(t,n);let p=zt.dot(zt),d=zt.dot(Wt),u=zt.dot(Xn),f=Wt.dot(Wt),m=Wt.dot(Xn),x=p*f-d*d;if(x===0)return c.set(0,0,0),null;let v=1/x,y=(f*u-d*m)*v,M=(p*m-d*u)*v;return c.set(1-y-M,M,y)}static containsPoint(t,n,r,a){return this.getBarycoord(t,n,r,a,Yt)===null?!1:Yt.x>=0&&Yt.y>=0&&Yt.x+Yt.y<=1}static getInterpolation(t,n,r,a,c,p,d,u){return this.getBarycoord(t,n,r,a,Yt)===null?(u.x=0,u.y=0,"z"in u&&(u.z=0),"w"in u&&(u.w=0),null):(u.setScalar(0),u.addScaledVector(c,Yt.x),u.addScaledVector(p,Yt.y),u.addScaledVector(d,Yt.z),u)}static getInterpolatedAttribute(t,n,r,a,c,p){return Zn.setScalar(0),Jn.setScalar(0),$n.setScalar(0),Zn.fromBufferAttribute(t,n),Jn.fromBufferAttribute(t,r),$n.fromBufferAttribute(t,a),p.setScalar(0),p.addScaledVector(Zn,c.x),p.addScaledVector(Jn,c.y),p.addScaledVector($n,c.z),p}static isFrontFacing(t,n,r,a){return zt.subVectors(r,n),Wt.subVectors(t,n),zt.cross(Wt).dot(a)<0}set(t,n,r){return this.a.copy(t),this.b.copy(n),this.c.copy(r),this}setFromPointsAndIndices(t,n,r,a){return this.a.copy(t[n]),this.b.copy(t[r]),this.c.copy(t[a]),this}setFromAttributeAndIndices(t,n,r,a){return this.a.fromBufferAttribute(t,n),this.b.fromBufferAttribute(t,r),this.c.fromBufferAttribute(t,a),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return zt.subVectors(this.c,this.b),Wt.subVectors(this.a,this.b),zt.cross(Wt).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return s.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,a,c){return s.getInterpolation(t,this.a,this.b,this.c,n,r,a,c)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,n){let r=this.a,a=this.b,c=this.c,p,d;ve.subVectors(a,r),Me.subVectors(c,r),Wn.subVectors(t,r);let u=ve.dot(Wn),f=Me.dot(Wn);if(u<=0&&f<=0)return n.copy(r);Yn.subVectors(t,a);let m=ve.dot(Yn),x=Me.dot(Yn);if(m>=0&&x<=m)return n.copy(a);let v=u*x-m*f;if(v<=0&&u>=0&&m<=0)return p=u/(u-m),n.copy(r).addScaledVector(ve,p);qn.subVectors(t,c);let y=ve.dot(qn),M=Me.dot(qn);if(M>=0&&y<=M)return n.copy(c);let T=y*f-u*M;if(T<=0&&f>=0&&M<=0)return d=f/(f-M),n.copy(r).addScaledVector(Me,d);let P=m*M-y*x;if(P<=0&&x-m>=0&&y-M>=0)return ls.subVectors(c,a),d=(x-m)/(x-m+(y-M)),n.copy(a).addScaledVector(ls,d);let E=1/(P+T+v);return p=T*E,d=v*E,n.copy(r).addScaledVector(ve,p).addScaledVector(Me,d)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ne=class{constructor(t=new A(1/0,1/0,1/0),n=new A(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=n}set(t,n){return this.min.copy(t),this.max.copy(n),this}setFromArray(t){this.makeEmpty();for(let n=0,r=t.length;n<r;n+=3)this.expandByPoint(Vt.fromArray(t,n));return this}setFromBufferAttribute(t){this.makeEmpty();for(let n=0,r=t.count;n<r;n++)this.expandByPoint(Vt.fromBufferAttribute(t,n));return this}setFromPoints(t){this.makeEmpty();for(let n=0,r=t.length;n<r;n++)this.expandByPoint(t[n]);return this}setFromCenterAndSize(t,n){let r=Vt.copy(n).multiplyScalar(.5);return this.min.copy(t).sub(r),this.max.copy(t).add(r),this}setFromObject(t,n=!1){return this.makeEmpty(),this.expandByObject(t,n)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,n=!1){t.updateWorldMatrix(!1,!1);let r=t.geometry;if(r!==void 0){let c=r.getAttribute("position");if(n===!0&&c!==void 0&&t.isInstancedMesh!==!0)for(let p=0,d=c.count;p<d;p++)t.isMesh===!0?t.getVertexPosition(p,Vt):Vt.fromBufferAttribute(c,p),Vt.applyMatrix4(t.matrixWorld),this.expandByPoint(Vt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Qe.copy(t.boundingBox)):(r.boundingBox===null&&r.computeBoundingBox(),Qe.copy(r.boundingBox)),Qe.applyMatrix4(t.matrixWorld),this.union(Qe)}let a=t.children;for(let c=0,p=a.length;c<p;c++)this.expandByObject(a[c],n);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,n){return n.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Vt),Vt.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let n,r;return t.normal.x>0?(n=t.normal.x*this.min.x,r=t.normal.x*this.max.x):(n=t.normal.x*this.max.x,r=t.normal.x*this.min.x),t.normal.y>0?(n+=t.normal.y*this.min.y,r+=t.normal.y*this.max.y):(n+=t.normal.y*this.max.y,r+=t.normal.y*this.min.y),t.normal.z>0?(n+=t.normal.z*this.min.z,r+=t.normal.z*this.max.z):(n+=t.normal.z*this.max.z,r+=t.normal.z*this.min.z),n<=-t.constant&&r>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Be),tn.subVectors(this.max,Be),Se.subVectors(t.a,Be),be.subVectors(t.b,Be),Te.subVectors(t.c,Be),Qt.subVectors(be,Se),te.subVectors(Te,be),ce.subVectors(Se,Te);let n=[0,-Qt.z,Qt.y,0,-te.z,te.y,0,-ce.z,ce.y,Qt.z,0,-Qt.x,te.z,0,-te.x,ce.z,0,-ce.x,-Qt.y,Qt.x,0,-te.y,te.x,0,-ce.y,ce.x,0];return!Kn(n,Se,be,Te,tn)||(n=[1,0,0,0,1,0,0,0,1],!Kn(n,Se,be,Te,tn))?!1:(en.crossVectors(Qt,te),n=[en.x,en.y,en.z],Kn(n,Se,be,Te,tn))}clampPoint(t,n){return n.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Vt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Vt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(qt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),qt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),qt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),qt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),qt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),qt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),qt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),qt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(qt),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},qt=[new A,new A,new A,new A,new A,new A,new A,new A],Vt=new A,Qe=new ne,Se=new A,be=new A,Te=new A,Qt=new A,te=new A,ce=new A,Be=new A,tn=new A,en=new A,he=new A;function Kn(s,t,n,r,a){for(let c=0,p=s.length-3;c<=p;c+=3){he.fromArray(s,c);let d=a.x*Math.abs(he.x)+a.y*Math.abs(he.y)+a.z*Math.abs(he.z),u=t.dot(he),f=n.dot(he),m=r.dot(he);if(Math.max(-Math.max(u,f,m),Math.min(u,f,m))>d)return!1}return!0}var mt=new A,nn=new St,sa=0,Mt=class extends ee{constructor(t,n,r=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:sa++}),this.name="",this.array=t,this.itemSize=n,this.count=t!==void 0?t.length/n:0,this.normalized=r,this.usage=Ps,this.updateRanges=[],this.gpuType=Es,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,n){this.updateRanges.push({start:t,count:n})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,n,r){t*=this.itemSize,r*=n.itemSize;for(let a=0,c=this.itemSize;a<c;a++)this.array[t+a]=n.array[r+a];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let n=0,r=this.count;n<r;n++)nn.fromBufferAttribute(this,n),nn.applyMatrix3(t),this.setXY(n,nn.x,nn.y);else if(this.itemSize===3)for(let n=0,r=this.count;n<r;n++)mt.fromBufferAttribute(this,n),mt.applyMatrix3(t),this.setXYZ(n,mt.x,mt.y,mt.z);return this}applyMatrix4(t){for(let n=0,r=this.count;n<r;n++)mt.fromBufferAttribute(this,n),mt.applyMatrix4(t),this.setXYZ(n,mt.x,mt.y,mt.z);return this}applyNormalMatrix(t){for(let n=0,r=this.count;n<r;n++)mt.fromBufferAttribute(this,n),mt.applyNormalMatrix(t),this.setXYZ(n,mt.x,mt.y,mt.z);return this}transformDirection(t){for(let n=0,r=this.count;n<r;n++)mt.fromBufferAttribute(this,n),mt.transformDirection(t),this.setXYZ(n,mt.x,mt.y,mt.z);return this}set(t,n=0){return this.array.set(t,n),this}getComponent(t,n){let r=this.array[t*this.itemSize+n];return this.normalized&&(r=Fe(r,this.array)),r}setComponent(t,n,r){return this.normalized&&(r=Ct(r,this.array)),this.array[t*this.itemSize+n]=r,this}getX(t){let n=this.array[t*this.itemSize];return this.normalized&&(n=Fe(n,this.array)),n}setX(t,n){return this.normalized&&(n=Ct(n,this.array)),this.array[t*this.itemSize]=n,this}getY(t){let n=this.array[t*this.itemSize+1];return this.normalized&&(n=Fe(n,this.array)),n}setY(t,n){return this.normalized&&(n=Ct(n,this.array)),this.array[t*this.itemSize+1]=n,this}getZ(t){let n=this.array[t*this.itemSize+2];return this.normalized&&(n=Fe(n,this.array)),n}setZ(t,n){return this.normalized&&(n=Ct(n,this.array)),this.array[t*this.itemSize+2]=n,this}getW(t){let n=this.array[t*this.itemSize+3];return this.normalized&&(n=Fe(n,this.array)),n}setW(t,n){return this.normalized&&(n=Ct(n,this.array)),this.array[t*this.itemSize+3]=n,this}setXY(t,n,r){return t*=this.itemSize,this.normalized&&(n=Ct(n,this.array),r=Ct(r,this.array)),this.array[t+0]=n,this.array[t+1]=r,this}setXYZ(t,n,r,a){return t*=this.itemSize,this.normalized&&(n=Ct(n,this.array),r=Ct(r,this.array),a=Ct(a,this.array)),this.array[t+0]=n,this.array[t+1]=r,this.array[t+2]=a,this}setXYZW(t,n,r,a,c){return t*=this.itemSize,this.normalized&&(n=Ct(n,this.array),r=Ct(r,this.array),a=Ct(a,this.array),c=Ct(c,this.array)),this.array[t+0]=n,this.array[t+1]=r,this.array[t+2]=a,this.array[t+3]=c,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}};var gn=class extends Mt{constructor(t,n,r){super(new Uint16Array(t),n,r)}};var _n=class extends Mt{constructor(t,n,r){super(new Uint32Array(t),n,r)}};var ie=class extends Mt{constructor(t,n,r){super(new Float32Array(t),n,r)}},ra=new ne,ze=new A,jn=new A,xn=class{constructor(t=new A,n=-1){this.isSphere=!0,this.center=t,this.radius=n}set(t,n){return this.center.copy(t),this.radius=n,this}setFromPoints(t,n){let r=this.center;n!==void 0?r.copy(n):ra.setFromPoints(t).getCenter(r);let a=0;for(let c=0,p=t.length;c<p;c++)a=Math.max(a,r.distanceToSquared(t[c]));return this.radius=Math.sqrt(a),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let n=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=n*n}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,n){let r=this.center.distanceToSquared(t);return n.copy(t),r>this.radius*this.radius&&(n.sub(this.center).normalize(),n.multiplyScalar(this.radius).add(this.center)),n}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ze.subVectors(t,this.center);let n=ze.lengthSq();if(n>this.radius*this.radius){let r=Math.sqrt(n),a=(r-this.radius)*.5;this.center.addScaledVector(ze,a/r),this.radius+=a}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(jn.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ze.copy(t.center).add(jn)),this.expandByPoint(ze.copy(t.center).sub(jn))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},oa=0,Ot=new Nt,Qn=new ue,Ee=new A,Lt=new ne,Ve=new ne,vt=new A,kt=class s extends ee{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:oa++}),this.uuid=Ye(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Go(t)?_n:gn)(t,1):this.index=t,this}setIndirect(t,n=0){return this.indirect=t,this.indirectOffset=n,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,n){return this.attributes[t]=n,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,n,r=0){this.groups.push({start:t,count:n,materialIndex:r})}clearGroups(){this.groups=[]}setDrawRange(t,n){this.drawRange.start=t,this.drawRange.count=n}applyMatrix4(t){let n=this.attributes.position;n!==void 0&&(n.applyMatrix4(t),n.needsUpdate=!0);let r=this.attributes.normal;if(r!==void 0){let c=new $().getNormalMatrix(t);r.applyNormalMatrix(c),r.needsUpdate=!0}let a=this.attributes.tangent;return a!==void 0&&(a.transformDirection(t),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Ot.makeRotationFromQuaternion(t),this.applyMatrix4(Ot),this}rotateX(t){return Ot.makeRotationX(t),this.applyMatrix4(Ot),this}rotateY(t){return Ot.makeRotationY(t),this.applyMatrix4(Ot),this}rotateZ(t){return Ot.makeRotationZ(t),this.applyMatrix4(Ot),this}translate(t,n,r){return Ot.makeTranslation(t,n,r),this.applyMatrix4(Ot),this}scale(t,n,r){return Ot.makeScale(t,n,r),this.applyMatrix4(Ot),this}lookAt(t){return Qn.lookAt(t),Qn.updateMatrix(),this.applyMatrix4(Qn.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ee).negate(),this.translate(Ee.x,Ee.y,Ee.z),this}setFromPoints(t){let n=this.getAttribute("position");if(n===void 0){let r=[];for(let a=0,c=t.length;a<c;a++){let p=t[a];r.push(p.x,p.y,p.z||0)}this.setAttribute("position",new ie(r,3))}else{let r=Math.min(t.length,n.count);for(let a=0;a<r;a++){let c=t[a];n.setXYZ(a,c.x,c.y,c.z||0)}t.length>n.count&&gt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ne);let t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){dt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new A(-1/0,-1/0,-1/0),new A(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),n)for(let r=0,a=n.length;r<a;r++){let c=n[r];Lt.setFromBufferAttribute(c),this.morphTargetsRelative?(vt.addVectors(this.boundingBox.min,Lt.min),this.boundingBox.expandByPoint(vt),vt.addVectors(this.boundingBox.max,Lt.max),this.boundingBox.expandByPoint(vt)):(this.boundingBox.expandByPoint(Lt.min),this.boundingBox.expandByPoint(Lt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&dt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xn);let t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){dt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new A,1/0);return}if(t){let r=this.boundingSphere.center;if(Lt.setFromBufferAttribute(t),n)for(let c=0,p=n.length;c<p;c++){let d=n[c];Ve.setFromBufferAttribute(d),this.morphTargetsRelative?(vt.addVectors(Lt.min,Ve.min),Lt.expandByPoint(vt),vt.addVectors(Lt.max,Ve.max),Lt.expandByPoint(vt)):(Lt.expandByPoint(Ve.min),Lt.expandByPoint(Ve.max))}Lt.getCenter(r);let a=0;for(let c=0,p=t.count;c<p;c++)vt.fromBufferAttribute(t,c),a=Math.max(a,r.distanceToSquared(vt));if(n)for(let c=0,p=n.length;c<p;c++){let d=n[c],u=this.morphTargetsRelative;for(let f=0,m=d.count;f<m;f++)vt.fromBufferAttribute(d,f),u&&(Ee.fromBufferAttribute(t,f),vt.add(Ee)),a=Math.max(a,r.distanceToSquared(vt))}this.boundingSphere.radius=Math.sqrt(a),isNaN(this.boundingSphere.radius)&&dt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,n=this.attributes;if(t===null||n.position===void 0||n.normal===void 0||n.uv===void 0){dt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let r=n.position,a=n.normal,c=n.uv,p=this.getAttribute("tangent");(p===void 0||p.count!==r.count)&&(p=new Mt(new Float32Array(4*r.count),4),this.setAttribute("tangent",p));let d=[],u=[];for(let L=0;L<r.count;L++)d[L]=new A,u[L]=new A;let f=new A,m=new A,x=new A,v=new St,y=new St,M=new St,T=new A,P=new A;function E(L,F,z){f.fromBufferAttribute(r,L),m.fromBufferAttribute(r,F),x.fromBufferAttribute(r,z),v.fromBufferAttribute(c,L),y.fromBufferAttribute(c,F),M.fromBufferAttribute(c,z),m.sub(f),x.sub(f),y.sub(v),M.sub(v);let V=1/(y.x*M.y-M.x*y.y);isFinite(V)&&(T.copy(m).multiplyScalar(M.y).addScaledVector(x,-y.y).multiplyScalar(V),P.copy(x).multiplyScalar(y.x).addScaledVector(m,-M.x).multiplyScalar(V),d[L].add(T),d[F].add(T),d[z].add(T),u[L].add(P),u[F].add(P),u[z].add(P))}let R=this.groups;R.length===0&&(R=[{start:0,count:t.count}]);for(let L=0,F=R.length;L<F;++L){let z=R[L],V=z.start,Y=z.count;for(let H=V,K=V+Y;H<K;H+=3)E(t.getX(H+0),t.getX(H+1),t.getX(H+2))}let O=new A,D=new A,w=new A,N=new A;function C(L){w.fromBufferAttribute(a,L),N.copy(w);let F=d[L];O.copy(F),O.sub(w.multiplyScalar(w.dot(F))).normalize(),D.crossVectors(N,F);let V=D.dot(u[L])<0?-1:1;p.setXYZW(L,O.x,O.y,O.z,V)}for(let L=0,F=R.length;L<F;++L){let z=R[L],V=z.start,Y=z.count;for(let H=V,K=V+Y;H<K;H+=3)C(t.getX(H+0)),C(t.getX(H+1)),C(t.getX(H+2))}this._transformed=!0}computeVertexNormals(){let t=this.index,n=this.getAttribute("position");if(n!==void 0){let r=this.getAttribute("normal");if(r===void 0||r.count!==n.count)r=new Mt(new Float32Array(n.count*3),3),this.setAttribute("normal",r);else for(let v=0,y=r.count;v<y;v++)r.setXYZ(v,0,0,0);let a=new A,c=new A,p=new A,d=new A,u=new A,f=new A,m=new A,x=new A;if(t)for(let v=0,y=t.count;v<y;v+=3){let M=t.getX(v+0),T=t.getX(v+1),P=t.getX(v+2);a.fromBufferAttribute(n,M),c.fromBufferAttribute(n,T),p.fromBufferAttribute(n,P),m.subVectors(p,c),x.subVectors(a,c),m.cross(x),d.fromBufferAttribute(r,M),u.fromBufferAttribute(r,T),f.fromBufferAttribute(r,P),d.add(m),u.add(m),f.add(m),r.setXYZ(M,d.x,d.y,d.z),r.setXYZ(T,u.x,u.y,u.z),r.setXYZ(P,f.x,f.y,f.z)}else for(let v=0,y=n.count;v<y;v+=3)a.fromBufferAttribute(n,v+0),c.fromBufferAttribute(n,v+1),p.fromBufferAttribute(n,v+2),m.subVectors(p,c),x.subVectors(a,c),m.cross(x),r.setXYZ(v+0,m.x,m.y,m.z),r.setXYZ(v+1,m.x,m.y,m.z),r.setXYZ(v+2,m.x,m.y,m.z);this.normalizeNormals(),r.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let n=0,r=t.count;n<r;n++)vt.fromBufferAttribute(t,n),vt.normalize(),t.setXYZ(n,vt.x,vt.y,vt.z)}toNonIndexed(){function t(d,u){let f=d.array,m=d.itemSize,x=d.normalized,v=new f.constructor(u.length*m),y=0,M=0;for(let T=0,P=u.length;T<P;T++){d.isInterleavedBufferAttribute?y=u[T]*d.data.stride+d.offset:y=u[T]*m;for(let E=0;E<m;E++)v[M++]=f[y++]}return new Mt(v,m,x)}if(this.index===null)return gt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let n=new s,r=this.index.array,a=this.attributes;for(let d in a){let u=a[d],f=t(u,r);n.setAttribute(d,f)}let c=this.morphAttributes;for(let d in c){let u=[],f=c[d];for(let m=0,x=f.length;m<x;m++){let v=f[m],y=t(v,r);u.push(y)}n.morphAttributes[d]=u}n.morphTargetsRelative=this.morphTargetsRelative;let p=this.groups;for(let d=0,u=p.length;d<u;d++){let f=p[d];n.addGroup(f.start,f.count,f.materialIndex)}return n}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let u=this.parameters;for(let f in u)u[f]!==void 0&&(t[f]=u[f]);return t}t.data={attributes:{}};let n=this.index;n!==null&&(t.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});let r=this.attributes;for(let u in r){let f=r[u];t.data.attributes[u]=f.toJSON(t.data)}let a={},c=!1;for(let u in this.morphAttributes){let f=this.morphAttributes[u],m=[];for(let x=0,v=f.length;x<v;x++){let y=f[x];m.push(y.toJSON(t.data))}m.length>0&&(a[u]=m,c=!0)}c&&(t.data.morphAttributes=a,t.data.morphTargetsRelative=this.morphTargetsRelative);let p=this.groups;p.length>0&&(t.data.groups=JSON.parse(JSON.stringify(p)));let d=this.boundingSphere;return d!==null&&(t.data.boundingSphere=d.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let n={};this.name=t.name;let r=t.index;r!==null&&this.setIndex(r.clone());let a=t.attributes;for(let f in a){let m=a[f];this.setAttribute(f,m.clone(n))}let c=t.morphAttributes;for(let f in c){let m=[],x=c[f];for(let v=0,y=x.length;v<y;v++)m.push(x[v].clone(n));this.morphAttributes[f]=m}this.morphTargetsRelative=t.morphTargetsRelative;let p=t.groups;for(let f=0,m=p.length;f<m;f++){let x=p[f];this.addGroup(x.start,x.count,x.materialIndex)}let d=t.boundingBox;d!==null&&(this.boundingBox=d.clone());let u=t.boundingSphere;return u!==null&&(this.boundingSphere=u.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var ti=new A,aa=new A,la=new $,yn=class{constructor(t=new A(1,0,0),n=0){this.isPlane=!0,this.normal=t,this.constant=n}set(t,n){return this.normal.copy(t),this.constant=n,this}setComponents(t,n,r,a){return this.normal.set(t,n,r),this.constant=a,this}setFromNormalAndCoplanarPoint(t,n){return this.normal.copy(t),this.constant=-n.dot(this.normal),this}setFromCoplanarPoints(t,n,r){let a=ti.subVectors(r,n).cross(aa.subVectors(t,n)).normalize();return this.setFromNormalAndCoplanarPoint(a,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,n){return n.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,n,r=!0){let a=t.delta(ti),c=this.normal.dot(a);if(c===0)return this.distanceToPoint(t.start)===0?n.copy(t.start):null;let p=-(t.start.dot(this.normal)+this.constant)/c;return r===!0&&(p<0||p>1)?null:n.copy(t.start).addScaledVector(a,p)}intersectsLine(t){let n=this.distanceToPoint(t.start),r=this.distanceToPoint(t.end);return n<0&&r>0||r<0&&n>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,n){let r=n||la.getNormalMatrix(t),a=this.coplanarPoint(ti).applyMatrix4(t),c=this.normal.applyMatrix3(r).normalize();return this.constant=-a.dot(c),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},ca=0,vn=class extends ee{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ca++}),this.uuid=Ye(),this.name="",this.type="Material",this.blending=ps,this.side=ds,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=gs,this.blendDst=_s,this.blendEquation=ms,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new pt(0,0,0),this.blendAlpha=0,this.depthFunc=hn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=As,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cn,this.stencilZFail=cn,this.stencilZPass=cn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let n in t){let r=t[n];if(r===void 0){gt(`Material: parameter '${n}' has value of undefined.`);continue}let a=this[n];if(a===void 0){gt(`Material: '${n}' is not a property of THREE.${this.type}.`);continue}a&&a.isColor?a.set(r):a&&a.isVector2&&r&&r.isVector2||a&&a.isEuler&&r&&r.isEuler||a&&a.isVector3&&r&&r.isVector3?a.copy(r):this[n]=r}}toJSON(t){let n=t===void 0||typeof t=="string";n&&(t={textures:{},images:{}});let r={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,r.blending=this.blending,r.side=this.side,r.shadowSide=this.shadowSide,r.vertexColors=this.vertexColors,r.opacity=this.opacity,r.transparent=this.transparent,r.blendSrc=this.blendSrc,r.blendDst=this.blendDst,r.blendEquation=this.blendEquation,r.blendSrcAlpha=this.blendSrcAlpha,r.blendDstAlpha=this.blendDstAlpha,r.blendEquationAlpha=this.blendEquationAlpha,r.blendColor=this.blendColor.getHex(),r.blendAlpha=this.blendAlpha,r.depthFunc=this.depthFunc,r.depthTest=this.depthTest,r.depthWrite=this.depthWrite,r.colorWrite=this.colorWrite,r.clipIntersection=this.clipIntersection,r.clipShadows=this.clipShadows,r.stencilWriteMask=this.stencilWriteMask,r.stencilFunc=this.stencilFunc,r.stencilRef=this.stencilRef,r.stencilFuncMask=this.stencilFuncMask,r.stencilFail=this.stencilFail,r.stencilZFail=this.stencilZFail,r.stencilZPass=this.stencilZPass,r.stencilWrite=this.stencilWrite,r.polygonOffset=this.polygonOffset,r.polygonOffsetFactor=this.polygonOffsetFactor,r.polygonOffsetUnits=this.polygonOffsetUnits,r.dithering=this.dithering,r.alphaTest=this.alphaTest,r.alphaHash=this.alphaHash,r.alphaToCoverage=this.alphaToCoverage,r.premultipliedAlpha=this.premultipliedAlpha,r.forceSinglePass=this.forceSinglePass,r.allowOverride=this.allowOverride,r.visible=this.visible,r.toneMapped=this.toneMapped,r.name=this.name,this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(r.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(r.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(r.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(r.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(r.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(t).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(t).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(t).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(t).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(t).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapRotation!==void 0&&(r.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(r.clippingPlanes=this.clippingPlanes.map(c=>c.toJSON())),this.rotation!==void 0&&(r.rotation=this.rotation),this.depthPacking!==void 0&&(r.depthPacking=this.depthPacking),this.linewidth!==void 0&&(r.linewidth=this.linewidth),this.linecap!==void 0&&(r.linecap=this.linecap),this.linejoin!==void 0&&(r.linejoin=this.linejoin),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.wireframe!==void 0&&(r.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(r.flatShading=this.flatShading),this.fog!==void 0&&(r.fog=this.fog),Object.keys(this.userData).length>0&&(r.userData=this.userData);function a(c){let p=[];for(let d in c){let u=c[d];delete u.metadata,p.push(u)}return p}if(n){let c=a(t.textures),p=a(t.images);c.length>0&&(r.textures=c),p.length>0&&(r.images=p)}return r}fromJSON(t,n){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new pt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=t.iridescenceThicknessRange),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(r=>new yn().fromJSON(r))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=n[t.map]||null),t.matcap!==void 0&&(this.matcap=n[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=n[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=n[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=n[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let r=t.normalScale;Array.isArray(r)===!1&&(r=[r,r]),this.normalScale=new St().fromArray(r)}return t.displacementMap!==void 0&&(this.displacementMap=n[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=n[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=n[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=n[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=n[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=n[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=n[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=n[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=n[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=n[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=n[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=n[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=n[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=n[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new St().fromArray(t.clearcoatNormalScale)),t.iridescenceMap!==void 0&&(this.iridescenceMap=n[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=n[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=n[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=n[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=n[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=n[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=n[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let n=t.clippingPlanes,r=null;if(n!==null){let a=n.length;r=new Array(a);for(let c=0;c!==a;++c)r[c]=n[c].clone()}return this.clippingPlanes=r,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Xe=class extends vn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Re,this.combine=bi,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var sn=new A,rn=new A,ei=new A,on=new Gt,$t=class extends kt{constructor(t=null,n=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:n},t!==null){let a=Math.pow(10,4),c=Math.cos(Yo*n),p=t.getIndex(),d=t.getAttribute("position"),u=p?p.count:d.count,f=[0,0,0],m=["a","b","c"],x=new Array(3),v={},y=[];for(let M=0;M<u;M+=3){p?(f[0]=p.getX(M),f[1]=p.getX(M+1),f[2]=p.getX(M+2)):(f[0]=M,f[1]=M+1,f[2]=M+2);let{a:T,b:P,c:E}=on;if(T.fromBufferAttribute(d,f[0]),P.fromBufferAttribute(d,f[1]),E.fromBufferAttribute(d,f[2]),on.getNormal(ei),x[0]=`${Math.round(T.x*a)},${Math.round(T.y*a)},${Math.round(T.z*a)}`,x[1]=`${Math.round(P.x*a)},${Math.round(P.y*a)},${Math.round(P.z*a)}`,x[2]=`${Math.round(E.x*a)},${Math.round(E.y*a)},${Math.round(E.z*a)}`,!(x[0]===x[1]||x[1]===x[2]||x[2]===x[0]))for(let R=0;R<3;R++){let O=(R+1)%3,D=x[R],w=x[O],N=on[m[R]],C=on[m[O]],L=`${D}_${w}`,F=`${w}_${D}`;F in v&&v[F]?(ei.dot(v[F].normal)<=c&&(y.push(N.x,N.y,N.z),y.push(C.x,C.y,C.z)),v[F]=null):L in v||(v[L]={index0:f[R],index1:f[O],normal:ei.clone()})}}for(let M in v)if(v[M]){let{index0:T,index1:P}=v[M];sn.fromBufferAttribute(d,T),rn.fromBufferAttribute(d,P),y.push(sn.x,sn.y,sn.z),y.push(rn.x,rn.y,rn.z)}this.setAttribute("position",new ie(y,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};function Rs(s){let t={};for(let n in s){t[n]={};for(let r in s[n]){let a=s[n][r];if(cs(a))a.isRenderTargetTexture?(gt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[n][r]=null):t[n][r]=a.clone();else if(Array.isArray(a))if(cs(a[0])){let c=[];for(let p=0,d=a.length;p<d;p++)c[p]=a[p].clone();t[n][r]=c}else t[n][r]=a.slice();else t[n][r]=a}}return t}function At(s){let t={};for(let n=0;n<s.length;n++){let r=Rs(s[n]);for(let a in r)t[a]=r[a]}return t}function cs(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function we(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function ni(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var se=class{constructor(t,n,r,a){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=a!==void 0?a:new n.constructor(r),this.sampleValues=n,this.valueSize=r,this.settings=null,this.DefaultSettings_={}}evaluate(t){let n=this.parameterPositions,r=this._cachedIndex,a=n[r],c=n[r-1];n:{t:{let p;e:{i:if(!(t<a)){for(let d=r+2;;){if(a===void 0){if(t<c)break i;return r=n.length,this._cachedIndex=r,this.copySampleValue_(r-1)}if(r===d)break;if(c=a,a=n[++r],t<a)break t}p=n.length;break e}if(!(t>=c)){let d=n[1];t<d&&(r=2,c=d);for(let u=r-2;;){if(c===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===u)break;if(a=c,c=n[--r-1],t>=c)break t}p=r,r=0;break e}break n}for(;r<p;){let d=r+p>>>1;t<n[d]?p=d:r=d+1}if(a=n[r],c=n[r-1],c===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(a===void 0)return r=n.length,this._cachedIndex=r,this.copySampleValue_(r-1)}this._cachedIndex=r,this.intervalChanged_(r,c,a)}return this.interpolate_(r,c,t,a)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let n=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=t*a;for(let p=0;p!==a;++p)n[p]=r[c+p];return n}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Mn=class extends se{constructor(t,n,r,a){super(t,n,r,a),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:di,endingEnd:di}}intervalChanged_(t,n,r){let a=this.parameterPositions,c=t-2,p=t+1,d=a[c],u=a[p];if(d===void 0)switch(this.getSettings_().endingStart){case pi:c=t,d=2*n-r;break;case mi:c=a.length-2,d=n+a[c]-a[c+1];break;default:c=t,d=r}if(u===void 0)switch(this.getSettings_().endingEnd){case pi:p=t,u=2*r-n;break;case mi:p=1,u=r+a[1]-a[0];break;default:p=t-1,u=n}let f=(r-n)*.5,m=this.valueSize;this._weightPrev=f/(n-d),this._weightNext=f/(u-r),this._offsetPrev=c*m,this._offsetNext=p*m}interpolate_(t,n,r,a){let c=this.resultBuffer,p=this.sampleValues,d=this.valueSize,u=t*d,f=u-d,m=this._offsetPrev,x=this._offsetNext,v=this._weightPrev,y=this._weightNext,M=(r-n)/(a-n),T=M*M,P=T*M,E=-v*P+2*v*T-v*M,R=(1+v)*P+(-1.5-2*v)*T+(-.5+v)*M+1,O=(-1-y)*P+(1.5+y)*T+.5*M,D=y*P-y*T;for(let w=0;w!==d;++w)c[w]=E*p[m+w]+R*p[f+w]+O*p[u+w]+D*p[x+w];return c}},Sn=class extends se{constructor(t,n,r,a){super(t,n,r,a)}interpolate_(t,n,r,a){let c=this.resultBuffer,p=this.sampleValues,d=this.valueSize,u=t*d,f=u-d,m=(r-n)/(a-n),x=1-m;for(let v=0;v!==d;++v)c[v]=p[f+v]*x+p[u+v]*m;return c}},bn=class extends se{constructor(t,n,r,a){super(t,n,r,a)}interpolate_(t){return this.copySampleValue_(t-1)}},Tn=class extends se{interpolate_(t,n,r,a){let c=this.resultBuffer,p=this.sampleValues,d=this.valueSize,u=t*d,f=u-d,m=this.inTangents,x=this.outTangents;if(!m||!x){let M=(r-n)/(a-n),T=1-M;for(let P=0;P!==d;++P)c[P]=p[f+P]*T+p[u+P]*M;return c}let v=d*2,y=t-1;for(let M=0;M!==d;++M){let T=p[f+M],P=p[u+M],E=y*v+M*2,R=x[E],O=x[E+1],D=t*v+M*2,w=m[D],N=m[D+1],C=ua(r,n,R,w,a);c[M]=Ls(C,T,O,N,P)}return c}};function Ls(s,t,n,r,a){let c=1-s;return c*c*c*t+3*c*c*s*n+3*c*s*s*r+s*s*s*a}function ha(s,t,n,r,a){let c=1-s;return 3*c*c*(n-t)+6*c*s*(r-n)+3*s*s*(a-r)}function ua(s,t,n,r,a){let c=(s-t)/(a-t);for(let p=0;p<8;p++){let d=Ls(c,t,n,r,a)-s;if(Math.abs(d)<1e-10)break;let u=ha(c,t,n,r,a);if(Math.abs(u)<1e-10)break;c=Math.max(0,Math.min(1,c-d/u))}return c}var Dt=class{constructor(t,n,r,a){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(n===void 0||n.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=we(n,this.TimeBufferType),this.values=we(r,this.ValueBufferType),this.setInterpolation(a||this.DefaultInterpolation)}static toJSON(t){let n=t.constructor,r;if(n.toJSON!==this.toJSON)r=n.toJSON(t);else{r={name:t.name,times:we(t.times,Array),values:we(t.values,Array)};let a=t.getInterpolation();a!==t.DefaultInterpolation&&(r.interpolation=a),ni(t.settings)&&(r.settings={inTangents:we(t.settings.inTangents,Array),outTangents:we(t.settings.outTangents,Array)})}return r.type=t.ValueTypeName,r}InterpolantFactoryMethodDiscrete(t){return new bn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Sn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Mn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let n=new Tn(this.times,this.values,this.getValueSize(),t);return this.settings&&(n.inTangents=this.settings.inTangents,n.outTangents=this.settings.outTangents),n}setInterpolation(t){let n;switch(t){case Ge:n=this.InterpolantFactoryMethodDiscrete;break;case un:n=this.InterpolantFactoryMethodLinear;break;case an:n=this.InterpolantFactoryMethodSmooth;break;case fi:n=this.InterpolantFactoryMethodBezier;break}if(n===void 0){let r="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(r);return gt("KeyframeTrack:",r),this}return this.createInterpolant=n,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ge;case this.InterpolantFactoryMethodLinear:return un;case this.InterpolantFactoryMethodSmooth:return an;case this.InterpolantFactoryMethodBezier:return fi}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let n=this.times;for(let r=0,a=n.length;r!==a;++r)n[r]+=t}return this}scale(t){if(t!==1){let n=this.times;for(let r=0,a=n.length;r!==a;++r)n[r]*=t;ni(this.settings)&&(hs(this.settings.inTangents,t),hs(this.settings.outTangents,t))}return this}trim(t,n){let r=this.times,a=r.length,c=0,p=a-1;for(;c!==a&&r[c]<t;)++c;for(;p!==-1&&r[p]>n;)--p;if(++p,c!==0||p!==a){c>=p&&(p=Math.max(p,1),c=p-1);let d=this.getValueSize();this.times=r.slice(c,p),this.values=this.values.slice(c*d,p*d)}return this}validate(){let t=!0,n=this.getValueSize();n-Math.floor(n)!==0&&(dt("KeyframeTrack: Invalid value size in track.",this),t=!1);let r=this.times,a=this.values,c=r.length;c===0&&(dt("KeyframeTrack: Track is empty.",this),t=!1);let p=null;for(let d=0;d!==c;d++){let u=r[d];if(typeof u=="number"&&isNaN(u)){dt("KeyframeTrack: Time is not a valid number.",this,d,u),t=!1;break}if(p!==null&&p>u){dt("KeyframeTrack: Out of order keys.",this,d,u,p),t=!1;break}p=u}if(a!==void 0&&Xo(a))for(let d=0,u=a.length;d!==u;++d){let f=a[d];if(isNaN(f)){dt("KeyframeTrack: Value is not a valid number.",this,d,f),t=!1;break}}return t}optimize(){let t=this.times.slice(),n=this.values.slice(),r=this.getValueSize(),a=this.getInterpolation()===an,c=t.length-1,p=1;for(let d=1;d<c;++d){let u=!1,f=t[d],m=t[d+1];if(f!==m&&(d!==1||f!==t[0]))if(a)u=!0;else{let x=d*r,v=x-r,y=x+r;for(let M=0;M!==r;++M){let T=n[x+M];if(T!==n[v+M]||T!==n[y+M]){u=!0;break}}}if(u){if(d!==p){t[p]=t[d];let x=d*r,v=p*r;for(let y=0;y!==r;++y)n[v+y]=n[x+y]}++p}}if(c>0){t[p]=t[c];for(let d=c*r,u=p*r,f=0;f!==r;++f)n[u+f]=n[d+f];++p}return p!==t.length?(this.times=t.slice(0,p),this.values=n.slice(0,p*r)):(this.times=t,this.values=n),this}clone(){let t=this.times.slice(),n=this.values.slice(),r=this.constructor,a=new r(this.name,t,n);return a.createInterpolant=this.createInterpolant,ni(this.settings)&&(a.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),a}};function hs(s,t){for(let n=0,r=s.length;n!==r;n+=2)s[n]*=t}Dt.prototype.ValueTypeName="";Dt.prototype.TimeBufferType=Float32Array;Dt.prototype.ValueBufferType=Float32Array;Dt.prototype.DefaultInterpolation=un;var re=class extends Dt{constructor(t,n,r){super(t,n,r)}};re.prototype.ValueTypeName="bool";re.prototype.ValueBufferType=Array;re.prototype.DefaultInterpolation=Ge;re.prototype.InterpolantFactoryMethodLinear=void 0;re.prototype.InterpolantFactoryMethodSmooth=void 0;var En=class extends Dt{constructor(t,n,r,a){super(t,n,r,a)}};En.prototype.ValueTypeName="color";var wn=class extends Dt{constructor(t,n,r,a){super(t,n,r,a)}};wn.prototype.ValueTypeName="number";var An=class extends se{constructor(t,n,r,a){super(t,n,r,a)}interpolate_(t,n,r,a){let c=this.resultBuffer,p=this.sampleValues,d=this.valueSize,u=(r-n)/(a-n),f=t*d;for(let m=f+d;f!==m;f+=4)Jt.slerpFlat(c,0,p,f-d,p,f,u);return c}},We=class extends Dt{constructor(t,n,r,a){super(t,n,r,a)}InterpolantFactoryMethodLinear(t){return new An(this.times,this.values,this.getValueSize(),t)}};We.prototype.ValueTypeName="quaternion";We.prototype.InterpolantFactoryMethodSmooth=void 0;var oe=class extends Dt{constructor(t,n,r){super(t,n,r)}};oe.prototype.ValueTypeName="string";oe.prototype.ValueBufferType=Array;oe.prototype.DefaultInterpolation=Ge;oe.prototype.InterpolantFactoryMethodLinear=void 0;oe.prototype.InterpolantFactoryMethodSmooth=void 0;var Pn=class extends Dt{constructor(t,n,r,a){super(t,n,r,a)}};Pn.prototype.ValueTypeName="vector";var Cn=class{constructor(t,n,r){let a=this,c=!1,p=0,d=0,u,f=[];this.onStart=void 0,this.onLoad=t,this.onProgress=n,this.onError=r,this._abortController=null,this.itemStart=function(m){d++,c===!1&&a.onStart!==void 0&&a.onStart(m,p,d),c=!0},this.itemEnd=function(m){p++,a.onProgress!==void 0&&a.onProgress(m,p,d),p===d&&(c=!1,a.onLoad!==void 0&&a.onLoad())},this.itemError=function(m){a.onError!==void 0&&a.onError(m)},this.resolveURL=function(m){return m=m.normalize("NFC"),u?u(m):m},this.setURLModifier=function(m){return u=m,this},this.addHandler=function(m,x){return f.push(m,x),this},this.removeHandler=function(m){let x=f.indexOf(m);return x!==-1&&f.splice(x,2),this},this.getHandler=function(m){for(let x=0,v=f.length;x<v;x+=2){let y=f[x],M=f[x+1];if(y.global&&(y.lastIndex=0),y.test(m))return M}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ns=new Cn,In=class{constructor(t){this.manager=t!==void 0?t:Ns,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,n){let r=this;return new Promise(function(a,c){r.load(t,a,n,c)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};In.DEFAULT_MATERIAL_NAME="__DEFAULT";var Di="\\[\\]\\.:\\/",fa=new RegExp("["+Di+"]","g"),Oi="[^"+Di+"]",da="[^"+Di.replace("\\.","")+"]",pa=/((?:WC+[\/:])*)/.source.replace("WC",Oi),ma=/(WCOD+)?/.source.replace("WCOD",da),ga=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Oi),_a=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Oi),xa=new RegExp("^"+pa+ma+ga+_a+"$"),ya=["material","materials","bones","map"],vi=class{constructor(t,n,r){let a=r||ht.parseTrackName(n);this._targetGroup=t,this._bindings=t.subscribe_(n,a)}getValue(t,n){this.bind();let r=this._targetGroup.nCachedObjects_,a=this._bindings[r];a!==void 0&&a.getValue(t,n)}setValue(t,n){let r=this._bindings;for(let a=this._targetGroup.nCachedObjects_,c=r.length;a!==c;++a)r[a].setValue(t,n)}bind(){let t=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=t.length;n!==r;++n)t[n].bind()}unbind(){let t=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=t.length;n!==r;++n)t[n].unbind()}},ht=class s{constructor(t,n,r){this.path=n,this.parsedPath=r||s.parseTrackName(n),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new s.Composite(t,n,r):new s(t,n,r)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(fa,"")}static parseTrackName(t){let n=xa.exec(t);if(n===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let r={nodeName:n[2],objectName:n[3],objectIndex:n[4],propertyName:n[5],propertyIndex:n[6]},a=r.nodeName&&r.nodeName.lastIndexOf(".");if(a!==void 0&&a!==-1){let c=r.nodeName.substring(a+1);ya.indexOf(c)!==-1&&(r.nodeName=r.nodeName.substring(0,a),r.objectName=c)}if(r.propertyName===null||r.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return r}static findNode(t,n){if(n===void 0||n===""||n==="."||n===-1||n===t.name||n===t.uuid)return t;if(t.skeleton){let r=t.skeleton.getBoneByName(n);if(r!==void 0)return r}if(t.children){let r=function(c){for(let p=0;p<c.length;p++){let d=c[p];if(d.name===n||d.uuid===n)return d;let u=r(d.children);if(u)return u}return null},a=r(t.children);if(a)return a}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,n){t[n]=this.targetObject[this.propertyName]}_getValue_array(t,n){let r=this.resolvedProperty;for(let a=0,c=r.length;a!==c;++a)t[n++]=r[a]}_getValue_arrayElement(t,n){t[n]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,n){this.resolvedProperty.toArray(t,n)}_setValue_direct(t,n){this.targetObject[this.propertyName]=t[n]}_setValue_direct_setNeedsUpdate(t,n){this.targetObject[this.propertyName]=t[n],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,n){this.targetObject[this.propertyName]=t[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,n){let r=this.resolvedProperty;for(let a=0,c=r.length;a!==c;++a)r[a]=t[n++]}_setValue_array_setNeedsUpdate(t,n){let r=this.resolvedProperty;for(let a=0,c=r.length;a!==c;++a)r[a]=t[n++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,n){let r=this.resolvedProperty;for(let a=0,c=r.length;a!==c;++a)r[a]=t[n++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,n){this.resolvedProperty[this.propertyIndex]=t[n]}_setValue_arrayElement_setNeedsUpdate(t,n){this.resolvedProperty[this.propertyIndex]=t[n],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,n){this.resolvedProperty[this.propertyIndex]=t[n],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,n){this.resolvedProperty.fromArray(t,n)}_setValue_fromArray_setNeedsUpdate(t,n){this.resolvedProperty.fromArray(t,n),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,n){this.resolvedProperty.fromArray(t,n),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,n){this.bind(),this.getValue(t,n)}_setValue_unbound(t,n){this.bind(),this.setValue(t,n)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,a=n.propertyName,c=n.propertyIndex;if(t||(t=s.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){gt("PropertyBinding: No target node found for track: "+this.path+".");return}if(r){let f=n.objectIndex;switch(r){case"materials":if(!t.material){dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){dt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){dt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let m=0;m<t.length;m++)if(t[m].name===f){f=m;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){dt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[r]===void 0){dt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[r]}if(f!==void 0){if(t[f]===void 0){dt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[f]}}let p=t[a];if(p===void 0){let f=n.nodeName;dt("PropertyBinding: Trying to update property for track: "+f+"."+a+" but it wasn't found.",t);return}let d=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?d=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(d=this.Versioning.MatrixWorldNeedsUpdate);let u=this.BindingType.Direct;if(c!==void 0){if(a==="morphTargetInfluences"){if(!t.geometry){dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[c]!==void 0&&(c=t.morphTargetDictionary[c])}u=this.BindingType.ArrayElement,this.resolvedProperty=p,this.propertyIndex=c}else p.fromArray!==void 0&&p.toArray!==void 0?(u=this.BindingType.HasFromToArray,this.resolvedProperty=p):Array.isArray(p)?(u=this.BindingType.EntireArray,this.resolvedProperty=p):this.propertyName=a;this.getValue=this.GetterByBindingType[u],this.setValue=this.SetterByBindingTypeAndVersioning[u][d]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ht.Composite=vi;ht.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ht.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ht.prototype.GetterByBindingType=[ht.prototype._getValue_direct,ht.prototype._getValue_array,ht.prototype._getValue_arrayElement,ht.prototype._getValue_toArray];ht.prototype.SetterByBindingTypeAndVersioning=[[ht.prototype._setValue_direct,ht.prototype._setValue_direct_setNeedsUpdate,ht.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_array,ht.prototype._setValue_array_setNeedsUpdate,ht.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_arrayElement,ht.prototype._setValue_arrayElement_setNeedsUpdate,ht.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_fromArray,ht.prototype._setValue_fromArray_setNeedsUpdate,ht.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xh=new Float32Array(1);var Mi=class s{static{s.prototype.isMatrix2=!0}constructor(t,n,r,a){this.elements=[1,0,0,1],t!==void 0&&this.set(t,n,r,a)}identity(){return this.set(1,0,0,1),this}fromArray(t,n=0){for(let r=0;r<4;r++)this.elements[r]=t[r+n];return this}set(t,n,r,a){let c=this.elements;return c[0]=t,c[2]=n,c[1]=r,c[3]=a,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"186"}}));typeof window<"u"&&(window.__THREE__?gt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="186");var Sa=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ba=`#ifdef USE_ALPHAHASH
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
#endif`,Ta=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ea=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wa=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Aa=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Pa=`#ifdef USE_AOMAP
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
#endif`,Ca=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ia=`#ifdef USE_BATCHING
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
#endif`,Ra=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,La=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Na=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Da=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Oa=`#ifdef USE_IRIDESCENCE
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
#endif`,Fa=`#ifdef USE_BUMPMAP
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
#endif`,Ua=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ba=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,za=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Va=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ka=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Ha=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ga=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Xa=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Wa=`#define PI 3.141592653589793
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
} // validated`,Ya=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,qa=`vec3 transformedNormal = objectNormal;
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
#endif`,Za=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ja=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,$a=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ka=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ja="gl_FragColor = linearToOutputTexel( gl_FragColor );",Qa=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,tl=`#ifdef USE_ENVMAP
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
#endif`,el=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,nl=`#ifdef USE_ENVMAP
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
#endif`,il=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,sl=`#ifdef USE_ENVMAP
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
#endif`,rl=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ol=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,al=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ll=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,cl=`#ifdef USE_GRADIENTMAP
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
}`,hl=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ul=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,fl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,dl=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,pl=`#ifdef USE_ENVMAP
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
#endif`,ml=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,gl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_l=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,xl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,yl=`PhysicalMaterial material;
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
#endif`,vl=`uniform sampler2D dfgLUT;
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
}`,Ml=`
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
#endif`,Sl=`#if defined( RE_IndirectDiffuse )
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
#endif`,bl=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Tl=`#ifdef USE_LIGHT_PROBES_GRID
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
#endif`,El=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,wl=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Al=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pl=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Cl=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Il=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Rl=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ll=`#if defined( USE_POINTS_UV )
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
#endif`,Nl=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Dl=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ol=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Fl=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ul=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Bl=`#ifdef USE_MORPHTARGETS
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
#endif`,zl=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vl=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,kl=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Hl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xl=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Wl=`#ifdef USE_NORMALMAP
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
#endif`,Yl=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ql=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Zl=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Jl=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,$l=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Kl=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,jl=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ql=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,tc=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ec=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,nc=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ic=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,sc=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,rc=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,oc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,ac=`float getShadowMask() {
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
}`,lc=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,cc=`#ifdef USE_SKINNING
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
#endif`,hc=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,uc=`#ifdef USE_SKINNING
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
#endif`,fc=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,dc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,pc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,mc=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,gc=`#ifdef USE_TRANSMISSION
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
#endif`,_c=`#ifdef USE_TRANSMISSION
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
#endif`,xc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,yc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Mc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Sc=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,bc=`uniform sampler2D t2D;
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
}`,Tc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ec=`#ifdef ENVMAP_TYPE_CUBE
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
}`,wc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ac=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Pc=`#include <common>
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
}`,Cc=`#if DEPTH_PACKING == 3200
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
}`,Ic=`#define DISTANCE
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
}`,Rc=`#define DISTANCE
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
}`,Lc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Nc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dc=`uniform float scale;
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
}`,Oc=`uniform vec3 diffuse;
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
}`,Fc=`#include <common>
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
}`,Uc=`uniform vec3 diffuse;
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
}`,Bc=`#define LAMBERT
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
}`,zc=`#define LAMBERT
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
}`,Vc=`#define MATCAP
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
}`,kc=`#define MATCAP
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
}`,Hc=`#define NORMAL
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
}`,Gc=`#define NORMAL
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
}`,Xc=`#define PHONG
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
}`,Wc=`#define PHONG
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
}`,Yc=`#define STANDARD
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
}`,qc=`#define STANDARD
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
}`,Zc=`#define TOON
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
}`,Jc=`#define TOON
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
}`,$c=`uniform float size;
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
}`,Kc=`uniform vec3 diffuse;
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
}`,jc=`#include <common>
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
}`,Qc=`uniform vec3 color;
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
}`,th=`uniform float rotation;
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
}`,eh=`uniform vec3 diffuse;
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
}`,it={alphahash_fragment:Sa,alphahash_pars_fragment:ba,alphamap_fragment:Ta,alphamap_pars_fragment:Ea,alphatest_fragment:wa,alphatest_pars_fragment:Aa,aomap_fragment:Pa,aomap_pars_fragment:Ca,batching_pars_vertex:Ia,batching_vertex:Ra,begin_vertex:La,beginnormal_vertex:Na,bsdfs:Da,iridescence_fragment:Oa,bumpmap_pars_fragment:Fa,clipping_planes_fragment:Ua,clipping_planes_pars_fragment:Ba,clipping_planes_pars_vertex:za,clipping_planes_vertex:Va,color_fragment:ka,color_pars_fragment:Ha,color_pars_vertex:Ga,color_vertex:Xa,common:Wa,cube_uv_reflection_fragment:Ya,defaultnormal_vertex:qa,displacementmap_pars_vertex:Za,displacementmap_vertex:Ja,emissivemap_fragment:$a,emissivemap_pars_fragment:Ka,colorspace_fragment:ja,colorspace_pars_fragment:Qa,envmap_fragment:tl,envmap_common_pars_fragment:el,envmap_pars_fragment:nl,envmap_pars_vertex:il,envmap_physical_pars_fragment:pl,envmap_vertex:sl,fog_vertex:rl,fog_pars_vertex:ol,fog_fragment:al,fog_pars_fragment:ll,gradientmap_pars_fragment:cl,lightmap_pars_fragment:hl,lights_lambert_fragment:ul,lights_lambert_pars_fragment:fl,lights_pars_begin:dl,lights_toon_fragment:ml,lights_toon_pars_fragment:gl,lights_phong_fragment:_l,lights_phong_pars_fragment:xl,lights_physical_fragment:yl,lights_physical_pars_fragment:vl,lights_fragment_begin:Ml,lights_fragment_maps:Sl,lights_fragment_end:bl,lightprobes_pars_fragment:Tl,logdepthbuf_fragment:El,logdepthbuf_pars_fragment:wl,logdepthbuf_pars_vertex:Al,logdepthbuf_vertex:Pl,map_fragment:Cl,map_pars_fragment:Il,map_particle_fragment:Rl,map_particle_pars_fragment:Ll,metalnessmap_fragment:Nl,metalnessmap_pars_fragment:Dl,morphinstance_vertex:Ol,morphcolor_vertex:Fl,morphnormal_vertex:Ul,morphtarget_pars_vertex:Bl,morphtarget_vertex:zl,normal_fragment_begin:Vl,normal_fragment_maps:kl,normal_pars_fragment:Hl,normal_pars_vertex:Gl,normal_vertex:Xl,normalmap_pars_fragment:Wl,clearcoat_normal_fragment_begin:Yl,clearcoat_normal_fragment_maps:ql,clearcoat_pars_fragment:Zl,iridescence_pars_fragment:Jl,opaque_fragment:$l,packing:Kl,premultiplied_alpha_fragment:jl,project_vertex:Ql,dithering_fragment:tc,dithering_pars_fragment:ec,roughnessmap_fragment:nc,roughnessmap_pars_fragment:ic,shadowmap_pars_fragment:sc,shadowmap_pars_vertex:rc,shadowmap_vertex:oc,shadowmask_pars_fragment:ac,skinbase_vertex:lc,skinning_pars_vertex:cc,skinning_vertex:hc,skinnormal_vertex:uc,specularmap_fragment:fc,specularmap_pars_fragment:dc,tonemapping_fragment:pc,tonemapping_pars_fragment:mc,transmission_fragment:gc,transmission_pars_fragment:_c,uv_pars_fragment:xc,uv_pars_vertex:yc,uv_vertex:vc,worldpos_vertex:Mc,background_vert:Sc,background_frag:bc,backgroundCube_vert:Tc,backgroundCube_frag:Ec,cube_vert:wc,cube_frag:Ac,depth_vert:Pc,depth_frag:Cc,distance_vert:Ic,distance_frag:Rc,equirect_vert:Lc,equirect_frag:Nc,linedashed_vert:Dc,linedashed_frag:Oc,meshbasic_vert:Fc,meshbasic_frag:Uc,meshlambert_vert:Bc,meshlambert_frag:zc,meshmatcap_vert:Vc,meshmatcap_frag:kc,meshnormal_vert:Hc,meshnormal_frag:Gc,meshphong_vert:Xc,meshphong_frag:Wc,meshphysical_vert:Yc,meshphysical_frag:qc,meshtoon_vert:Zc,meshtoon_frag:Jc,points_vert:$c,points_frag:Kc,shadow_vert:jc,shadow_frag:Qc,sprite_vert:th,sprite_frag:eh},G={common:{diffuse:{value:new pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $},alphaMap:{value:null},alphaMapTransform:{value:new $},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $}},envmap:{envMap:{value:null},envMapRotation:{value:new $},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $},normalScale:{value:new St(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new A},probesMax:{value:new A},probesResolution:{value:new A}},points:{diffuse:{value:new pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $},alphaTest:{value:0},uvTransform:{value:new $}},sprite:{diffuse:{value:new pt(16777215)},opacity:{value:1},center:{value:new St(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $},alphaMap:{value:null},alphaMapTransform:{value:new $},alphaTest:{value:0}}},Ds={basic:{uniforms:At([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:it.meshbasic_vert,fragmentShader:it.meshbasic_frag},lambert:{uniforms:At([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new pt(0)},envMapIntensity:{value:1}}]),vertexShader:it.meshlambert_vert,fragmentShader:it.meshlambert_frag},phong:{uniforms:At([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new pt(0)},specular:{value:new pt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:it.meshphong_vert,fragmentShader:it.meshphong_frag},standard:{uniforms:At([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag},toon:{uniforms:At([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new pt(0)}}]),vertexShader:it.meshtoon_vert,fragmentShader:it.meshtoon_frag},matcap:{uniforms:At([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:it.meshmatcap_vert,fragmentShader:it.meshmatcap_frag},points:{uniforms:At([G.points,G.fog]),vertexShader:it.points_vert,fragmentShader:it.points_frag},dashed:{uniforms:At([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:it.linedashed_vert,fragmentShader:it.linedashed_frag},depth:{uniforms:At([G.common,G.displacementmap]),vertexShader:it.depth_vert,fragmentShader:it.depth_frag},normal:{uniforms:At([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:it.meshnormal_vert,fragmentShader:it.meshnormal_frag},sprite:{uniforms:At([G.sprite,G.fog]),vertexShader:it.sprite_vert,fragmentShader:it.sprite_frag},background:{uniforms:{uvTransform:{value:new $},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:it.background_vert,fragmentShader:it.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $}},vertexShader:it.backgroundCube_vert,fragmentShader:it.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:it.cube_vert,fragmentShader:it.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:it.equirect_vert,fragmentShader:it.equirect_frag},distance:{uniforms:At([G.common,G.displacementmap,{referencePosition:{value:new A},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:it.distance_vert,fragmentShader:it.distance_frag},shadow:{uniforms:At([G.lights,G.fog,{color:{value:new pt(0)},opacity:{value:1}}]),vertexShader:it.shadow_vert,fragmentShader:it.shadow_frag}};Ds.physical={uniforms:At([Ds.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $},clearcoatNormalScale:{value:new St(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $},sheen:{value:0},sheenColor:{value:new pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $},transmissionSamplerSize:{value:new St},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $},attenuationDistance:{value:0},attenuationColor:{value:new pt(0)},specularColor:{value:new pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $},anisotropyVector:{value:new St},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag};var nh=new $;nh.set(-1,0,0,0,1,0,0,0,1);var Ng={[Ti]:"LINEAR_TONE_MAPPING",[Ei]:"REINHARD_TONE_MAPPING",[wi]:"CINEON_TONE_MAPPING",[Ai]:"ACES_FILMIC_TONE_MAPPING",[Ci]:"AGX_TONE_MAPPING",[Ii]:"NEUTRAL_TONE_MAPPING",[Pi]:"CUSTOM_TONE_MAPPING"};var Dg=new Float32Array(16),Og=new Float32Array(9),Fg=new Float32Array(4);var Ug={[Ti]:"Linear",[Ei]:"Reinhard",[wi]:"Cineon",[Ai]:"ACESFilmic",[Ci]:"AgX",[Ii]:"Neutral",[Pi]:"Custom"};var Bg={[us]:"SHADOWMAP_TYPE_PCF",[fs]:"SHADOWMAP_TYPE_VSM"};var zg={[vs]:"ENVMAP_TYPE_CUBE",[Li]:"ENVMAP_TYPE_CUBE",[Ms]:"ENVMAP_TYPE_CUBE_UV"};var Vg={[Li]:"ENVMAP_MODE_REFRACTION"};var kg={[bi]:"ENVMAP_BLENDING_MULTIPLY",[xs]:"ENVMAP_BLENDING_MIX",[ys]:"ENVMAP_BLENDING_ADD"};var ih=new $;ih.set(-1,0,0,0,1,0,0,0,1);var Hg=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);var _t=$i(Fi(),1);function Le(s,t){let n=new Float64Array(s*6),r=new Uint32Array(s);for(let d=0;d<s;d++)n.set(t(d),6*d),r[d]=d;function a(d,u,f){let m=1/0,x=1/0,v=1/0,y=-1/0,M=-1/0,T=-1/0;for(let w=d;w<u;w++){let N=r[w]*6;m=Math.min(m,n[N]),x=Math.min(x,n[N+1]),v=Math.min(v,n[N+2]),y=Math.max(y,n[N+3]),M=Math.max(M,n[N+4]),T=Math.max(T,n[N+5])}let P={x0:m,y0:x,z0:v,x1:y,y1:M,z1:T,start:d,end:u,left:null,right:null};if(u-d<=8||f>=40)return P;let E=[y-m,M-x,T-v],R=E.indexOf(Math.max(...E)),O=[m+y,x+M,v+T][R],D=d;for(let w=d;w<u;w++){let N=r[w],C=N*6+R;n[C]+n[C+3]<O&&(r[w]=r[D],r[D++]=N)}return(D===d||D===u)&&(D=Math.floor((d+u)/2)),P.left=a(d,D,f+1),P.right=a(D,u,f+1),P}let c=a(0,s,0);function p(d,u,f,m,x,v){if(u<d.x0-x||u>d.x1+x||f<d.y0-x||f>d.y1+x||m<d.z0-x||m>d.z1+x)return!1;if(d.left)return p(d.left,u,f,m,x,v)||p(d.right,u,f,m,x,v);for(let y=d.start;y<d.end;y++){let M=r[y],T=M*6;if(!(u<n[T]-x||f<n[T+1]-x||m<n[T+2]-x||u>n[T+3]+x||f>n[T+4]+x||m>n[T+5]+x)&&v(M))return!0}return!1}return(d,u,f,m,x)=>p(c,d,u,f,m,x)}var Ui=new WeakMap;function rt(s){return s?Ui.get(s)||s.attributes.position:void 0}function fe(s,t){return Ui.set(s,new Mt(new Float64Array(t),3)),s}var Fs=()=>Math.SQRT2*5e-6+1e-9;function Us(s,t=Fs()){if(s.length<=32)return r=>Os(r,s,t);let n=Le(s.length,r=>{let[[a,c],[p,d]]=s[r];return[Math.min(a,p),Math.min(c,d),0,Math.max(a,p),Math.max(c,d),0]});return r=>{let a=[];return n(r[0],r[1],0,t,c=>{a.push(c)}),a.sort((c,p)=>c-p),Os(r,a.map(c=>s[c]),t)}}function Os(s,t,n=Fs()){let r=null,a=n,c=s,p=n;for(let[d,u]of t){for(let T of[d,u]){let P=Math.hypot(T[0]-s[0],T[1]-s[1]);P<a&&(r=T,a=P)}let f=u[0]-d[0],m=u[1]-d[1],x=f*f+m*m;if(x<1e-24)continue;let v=Math.max(0,Math.min(1,((s[0]-d[0])*f+(s[1]-d[1])*m)/x)),y=[d[0]+v*f,d[1]+v*m],M=Math.hypot(y[0]-s[0],y[1]-s[1]);M<p&&(c=y,p=M)}return r?[...r]:c}function Bi(s,t){let n=rt(t);if(!Ui.has(t))return s;let r=(d,u,f)=>[Math.fround(d),Math.fround(u),Math.fround(f)].join(","),a=new Map;for(let d=0;d<n.count;d++){let u=[n.getX(d),n.getY(d),n.getZ(d)],f=r(...u);a.has(f)||a.set(f,u)}let c=s.attributes.position,p=[];for(let d=0;d<c.count;d++){let u=[c.getX(d),c.getY(d),c.getZ(d)];p.push(...a.get(r(...u))||u)}return fe(s,p)}function ae(s){return s.frame?Object.fromEntries(["u","v","n"].map(t=>[t,new A(...s.frame[t])])):s.plane==="XZ"?{u:new A(1,0,0),v:new A(0,0,-1),n:new A(0,1,0)}:s.plane==="YZ"?{u:new A(0,0,-1),v:new A(0,1,0),n:new A(1,0,0)}:{u:new A(1,0,0),v:new A(0,1,0),n:new A(0,0,1)}}function sh(s){if(s.length>128){let t=n=>Math.max(n[0].Y,n[1].Y,n[2].Y);s.sort((n,r)=>t(n)-t(r))}return s}var Bs=new WeakMap;function Gs(s,t,n){let r=t.version??t.data?.version,a=n?.version,c=Bs.get(s);return(!c||c.p!==t||c.index!==n||c.version!==r||c.indexVersion!==a||c.positions!==t.array||c.indices!==n?.array||c.count!==t.count||c.indexCount!==n?.count)&&(c={p:t,index:n,version:r,indexVersion:a,positions:t.array,indices:n?.array,count:t.count,indexCount:n?.count,patches:[]},Bs.set(s,c)),c.patches}function zs(s){let t=1/0,n=-1/0,r=1/0,a=-1/0;for(let{X:c,Y:p}of s)t=Math.min(t,c),r=Math.min(r,p),n=Math.max(n,c),a=Math.max(a,p);return{path:s,x0:t,x1:n,y0:r,y1:a}}function Vs(s,t){return s.X>=t.x0&&s.X<=t.x1&&s.Y>=t.y0&&s.Y<=t.y1&&_t.default.Clipper.PointInPolygon(s,t.path)!==0}function ks(s,t){return Vs(s,t.boundary)&&!t.cutouts.some(n=>Vs(s,n))}function Xs(s){return Gs(s,rt(s),s.index).map(t=>({...t,n:t.n.toArray()}))}var Hs=s=>s.map(t=>t.slice());function Ln(s,t,{includeTriangles:n=!1}={}){let r=rt(s),a=s.index,c=a?a.count:r.count,p=(X,et)=>et.fromBufferAttribute(r,a?a.getX(X):X),d=p(t*3,new A),u=p(t*3+1,new A),f=p(t*3+2,new A),m=u.clone().sub(d).cross(f.clone().sub(d)).normalize(),x=m.dot(d),v=Math.abs(m.x)<.9?new A(1,0,0):new A(0,1,0),y=v.addScaledVector(m,-v.dot(m)).normalize(),M=m.clone().cross(y),T=1e5,P=d.clone().add(u).add(f).multiplyScalar(1/3),E={X:Math.round(P.dot(y)*T),Y:Math.round(P.dot(M)*T)},R=c>=192?Gs(s,r,a):null,O=R?.find(X=>X.offset===x&&X.n.equals(m)&&(!n||X.triangleRanges)&&ks(E,X)),D=X=>({...n?{triangleRanges:X.triangleRanges.map(et=>({...et}))}:{},id:"face-"+crypto.randomUUID(),plane:"CUSTOM",frame:{u:y.toArray(),v:M.toArray(),n:m.toArray()},offset:x,outer:Hs(X.outer),holes:X.holes.map(Hs),area:X.area,sourceIds:[]});if(O)return D(O);let w=n||!!R,N=[],C=r.array instanceof Float64Array?[]:null,L=[],F=[new A,new A,new A],z=new A,V=new A;for(let X=0;X<c;X+=3){if(p(X,F[0]),p(X+1,F[1]),p(X+2,F[2]),z.subVectors(F[1],F[0]).cross(V.subVectors(F[2],F[0])).normalize(),z.dot(m)<.999999||F.some(ct=>Math.abs(m.dot(ct)-x)>1e-4))continue;let et=F.map(ct=>[ct.dot(y),ct.dot(M)]);if(C)for(let ct=0;ct<3;ct++)C.push([et[ct],et[(ct+1)%3]]);let It=et.map(ct=>({X:Math.round(ct[0]*T),Y:Math.round(ct[1]*T)}));_t.default.Clipper.Orientation(It)||It.reverse(),N.push(It),w&&L.push({start:X,center:{X:Math.round(et.reduce((ct,De)=>ct+De[0],0)*T/3),Y:Math.round(et.reduce((ct,De)=>ct+De[1],0)*T/3)}})}let Y=new _t.default.Clipper;Y.AddPaths(sh(N),_t.default.PolyType.ptSubject,!0);let H=[];Y.Execute(_t.default.ClipType.ctUnion,H,_t.default.PolyFillType.pftNonZero,_t.default.PolyFillType.pftNonZero);for(let X of[20,-20]){let et=new _t.default.ClipperOffset(2);et.AddPaths(H,_t.default.JoinType.jtMiter,_t.default.EndType.etClosedPolygon);let It=[];et.Execute(It,X),H=It}let K=new _t.default.Clipper;K.AddPaths(H,_t.default.PolyType.ptSubject,!0);let Z=new _t.default.PolyTree;K.Execute(_t.default.ClipType.ctUnion,Z,_t.default.PolyFillType.pftNonZero,_t.default.PolyFillType.pftNonZero);let lt=null;for(let X=Z.GetFirst();X;X=X.GetNext())if(!(X.IsHole()||!_t.default.Clipper.PointInPolygon(E,X.Contour()))&&!X.Childs().some(et=>et.IsHole()&&_t.default.Clipper.PointInPolygon(E,et.Contour()))){lt=X;break}if(!lt)throw Error("\u9078\u629E\u9762\u306E\u8F2A\u90ED\u3092\u53D6\u5F97\u3067\u304D\u307E\u305B\u3093");let j=C?Us(C):null,ot=X=>{let et=[X.X/T,X.Y/T];return j?j(et):et},W=zs(lt.Contour()),ut=lt.Childs().filter(X=>X.IsHole()).map(X=>zs(X.Contour())),xt=W.path.map(ot),q=ut.filter(X=>Math.abs(_t.default.Clipper.Area(X.path))>T*T*1e-6).map(X=>X.path.map(ot)),ft=X=>Math.abs(X.reduce((et,It,ct)=>et+It[0]*X[(ct+1)%X.length][1]-It[1]*X[(ct+1)%X.length][0],0)/2),yt={n:m,offset:x,boundary:W,cutouts:ut,outer:xt,holes:q,area:ft(xt)-q.reduce((X,et)=>X+ft(et),0)};if(w){let X=yt.triangleRanges=[];for(let{start:et,center:It}of L){if(!ks(It,yt))continue;let ct=X.at(-1);ct&&ct.start+ct.count===et?ct.count+=3:X.push({start:et,count:3})}}return R&&(R.unshift(yt),R.length>6&&R.pop()),D(yt)}var Ws=Object.freeze({version:1,zero:1e-9,topology:1e-7,contact:1e-6,angular:1e-6,relativeVolume:1e-8,minVolume:1e-8,microMax:.01,microMin:1e-5}),Qg=Object.freeze([0,Ws.contact]);var oh=$i(Fi(),1);var W0=new Xe({side:Si});var Ys=new WeakMap,Ne=1e-5;function qs(s,t){let n=s.userData.faceGroups,r=s.userData.planarFaces;if(!n||!r?.includes(t.faceId))return t;let a=rt(s),c=s.index,p=Ys.get(s);if((!p||p.position!==a||p.version!==a.version||p.index!==c||p.indexVersion!==c?.version||p.groups!==n||p.planar!==r)&&(p={position:a,version:a.version,index:c,indexVersion:c?.version,groups:n,planar:r,records:new Map,results:new Map},Ys.set(s,p)),p.results.has(t))return p.results.get(t);let d=E=>new A().fromBufferAttribute(a,c?c.getX(E):E),u=E=>E.toArray().map(R=>Math.round(R/Ne)).join(",");function f(E){if(p.records.has(E))return p.records.get(E);let R=null,O=0;for(let w=E.start;w<E.start+E.count;w+=3){let N=[d(w),d(w+1),d(w+2)],C=N[1].clone().sub(N[0]).cross(N[2].clone().sub(N[0]));if(!(C.lengthSq()<1e-20)){R=C.normalize(),O=R.dot(N[0]);break}}let D={normal:R,offset:O,group:E,edges:null};return p.records.set(E,D),D}function m(E){if(E.edges)return E.edges;let R=new Map,O=E.group;for(let D=O.start;D<O.start+O.count;D+=3){let w=[d(D),d(D+1),d(D+2)];for(let N=0;N<3;N++){let C=w[N],L=w[(N+1)%3],F=[u(C),u(L)].sort().join("|"),z=R.get(F);z?z.count++:R.set(F,{a:C,b:L,count:1})}}return E.edges=[...R.values()].filter(D=>D.count===1)}function x(E,R){for(let O of m(E)){let D=O.b.clone().sub(O.a),w=D.length();if(!(w<=Ne)){D.divideScalar(w);for(let N of m(R)){let C=N.a.clone().sub(O.a),L=N.b.clone().sub(O.a);if(C.clone().cross(D).length()>Ne||L.clone().cross(D).length()>Ne)continue;let F=C.dot(D),z=L.dot(D);if(Math.min(w,Math.max(F,z))-Math.max(0,Math.min(F,z))>Ne)return!0}}}return!1}let v=f(t);if(!v.normal)return t;let y=n.filter(E=>r.includes(E.faceId)&&(()=>{let R=f(E);return R.normal&&R.normal.dot(v.normal)>.999999&&Math.abs(R.offset-v.offset)<Ne})()),M=[t],T=new Set(M);for(let E=0;E<M.length;E++)for(let R of y)!T.has(R)&&x(f(M[E]),f(R))&&(T.add(R),M.push(R));M.sort((E,R)=>E.start-R.start);let P=M.length>1?{...M[0],parts:M,connectedPlanar:!0}:t;for(let E of M)p.results.set(E,P);return P}var Zs=new WeakMap;function Js(s,t){let n=s.userData.faceGroups,r=s.userData.planarFaces;if(!n||!r||r.includes(t.faceId))return t;let a=Zs.get(s);if(a||(a={fits:new Map,groups:new Map},Zs.set(s,a)),a.groups.has(t))return a.groups.get(t);let c=rt(s),p=s.attributes.normal,d=s.index;if(!p)return t;let u=T=>{if(a.fits.has(T))return a.fits.get(T);let P=[],E=new Set;for(let w=T.start;w<T.start+T.count;w++){let N=d?d.getX(w):w;E.has(N)||(E.add(N),P.push({p:new A().fromBufferAttribute(c,N),n:new A().fromBufferAttribute(p,N).normalize()}))}let R=P[0],O=R&&(P.find(w=>R.n.clone().cross(w.n).length()>.2)||P.find(w=>R.n.clone().cross(w.n).length()>.001)),D=null;if(O){let w=R.n.clone().cross(O.n).normalize();w.toArray().find(z=>Math.abs(z)>1e-6)<0&&w.negate();let N=O.n.clone().sub(R.n),C=O.p.clone().sub(R.p).dot(N)/N.lengthSq(),L=R.p.clone().addScaledVector(R.n,-C);L.addScaledVector(w,-L.dot(w));let F=Math.max(1e-4,Math.abs(C)*1e-5);if(Math.abs(C)>.001&&P.every(z=>Math.abs(z.n.dot(w))<1e-4&&z.p.clone().sub(L).addScaledVector(w,-z.p.dot(w)).addScaledVector(z.n,-C).length()<F)){let z=new Set(P.map(V=>V.p.toArray().map(Y=>Math.round(Y*1e4)).join(",")));D={axis:w,origin:L,radius:C,tolerance:F,keys:z}}}return a.fits.set(T,D),D},f=u(t);if(!f)return a.groups.set(t,t),t;let m=n.filter(T=>!r.includes(T.faceId)&&(()=>{let P=u(T);return P&&P.axis.dot(f.axis)>.999999&&Math.abs(P.radius-f.radius)<f.tolerance&&P.origin.distanceTo(f.origin)<f.tolerance})()),x=[t],v=new Set(f.keys),y=!0;for(;y;){y=!1;for(let T of m){if(x.includes(T))continue;let P=0;for(let E of u(T).keys)if(v.has(E)&&++P>=2)break;if(!(P<2)){x.push(T);for(let E of u(T).keys)v.add(E);y=!0}}}x.sort((T,P)=>T.start-P.start);let M={...x[0],parts:x,projectionCylinder:{origin:f.origin.toArray(),axis:f.axis.toArray(),radius:Math.abs(f.radius)},cylinder:{radius:Math.abs(f.radius),internal:f.radius<0}};for(let T of x)a.groups.set(T,M);return M}function $s(s,t,n){let r=t.clone().sub(s),a=n.clone().sub(s),c=r.clone().cross(a),p=2*c.lengthSq();if(p<1e-14)return null;let d=s.clone().add(c.clone().cross(r).multiplyScalar(a.lengthSq()/p)).add(a.clone().cross(c).multiplyScalar(r.lengthSq()/p));return{center:d,radius:d.distanceTo(s),normal:c.normalize()}}function qe(s){let t=rt(s),n=new Map,r=new Map,a=new Set,c=m=>{let x=m.toArray().map(v=>Math.round(v*1e4)).join(",");return n.has(x)||n.set(x,{p:m,edges:[]}),n.get(x)};for(let m=0;m<t.count;m+=2){if(s.userData.circularEdges?.has(m))continue;let x=c(new A().fromBufferAttribute(t,m)),v=c(new A().fromBufferAttribute(t,m+1));if(x===v)continue;let y={a:x,b:v,index:m};x.edges.push(y),v.edges.push(y)}let p=new A,d=new A,u=new A;function f(m,x){let v=m.a===x?"fromA":"fromB";return m[v]?m[v]:(p.subVectors(x.p,(m.a===x?m.b:m.a).p),m[v]=x.edges.filter(y=>y===m?!1:(d.subVectors((y.a===x?y.b:y.a).p,x.p),p.angleTo(d)<=.2)))}for(let m of n.values())for(let x=0;x<m.edges.length;x++)for(let v=x+1;v<m.edges.length;v++){let y=m.edges[x],M=m.edges[v];if(a.has(y)||a.has(M))continue;let T=(y.a===m?y.b:y.a).p,P=m.p,E=(M.a===m?M.b:M.a).p,R=P.clone().sub(T).angleTo(E.clone().sub(P));if(R<1e-5||R>.2)continue;let O=$s(T,P,E);if(!O||O.radius<.001||O.radius>1e5)continue;let{center:D,radius:w,normal:N}=O,C=Math.max(2e-4,w*(2e-4+1-Math.cos(R/2))),L=q=>Math.abs(q.distanceTo(D)-w)<C&&Math.abs(u.subVectors(q,D).dot(N))<C,F=new Set,z=[y,M];for(;z.length;){let q=z.pop();if(!(F.has(q)||a.has(q)||!L(q.a.p)||!L(q.b.p)||q.a.p.distanceTo(q.b.p)>w*.2)){F.add(q);for(let ft of f(q,q.a))F.has(ft)||z.push(ft);for(let ft of f(q,q.b))F.has(ft)||z.push(ft)}}if(F.size<6)continue;let V=new Map;for(let q of F)V.set(q.a,(V.get(q.a)||0)+1),V.set(q.b,(V.get(q.b)||0)+1);let Y=[];for(let[q,ft]of V){if(ft>2){Y.length=0;break}ft===1&&Y.push(q)}if(Y.length!==2)continue;let H=[Y[0].p],K=[],Z=Y[0],lt=null;for(;;){let q=Z.edges.find(ft=>ft!==lt&&F.has(ft));if(!q)break;K.push(q),Z=q.a===Z?q.b:q.a,H.push(Z.p),lt=q}if(K.length!==F.size)continue;let j=$s(H[Math.floor(H.length/4)],H[Math.floor(H.length/2)],H[Math.floor(H.length*3/4)]);if(!j)continue;let ot=Math.max(2e-4,j.radius*(2e-4+1-Math.cos(R/2)));if(H.some(q=>Math.abs(q.distanceTo(j.center)-j.radius)>ot||Math.abs(q.clone().sub(j.center).dot(j.normal))>ot))continue;let W=0,ut=!0;for(let q=1;q<H.length;q++){let ft=H[q-1].clone().sub(j.center),yt=H[q].clone().sub(j.center),X=Math.atan2(ft.clone().cross(yt).dot(j.normal),ft.dot(yt));if(X<=0||X>.2){ut=!1;break}W+=X}if(!ut||W<.35||W>=Math.PI*2-.001)continue;let xt={radius:j.radius,center:j.center.toArray(),length:j.radius*W,sweep:W,points:H.map(q=>q.toArray()),key:K.map(q=>q.index).sort((q,ft)=>q-ft).join(",")};for(let q of K)r.set(q.index,xt),a.add(q)}return r}function Ze(s){let t=rt(s),n=new Map,r=[],a=new Map,c=u=>u.toArray().map(f=>Math.round(f*1e4)).join(","),p=u=>{let f=c(u);return n.has(f)||n.set(f,{point:u,edges:[]}),n.get(f)};for(let u=0;u<t.count;u+=2){let f=p(new A().fromBufferAttribute(t,u)),m=p(new A().fromBufferAttribute(t,u+1));if(f===m)continue;let x={a:f,b:m,index:u};r.push(x),f.edges.push(x),m.edges.push(x)}let d=new Set;for(let u of r){if(d.has(u))continue;let f=new Set,m=[],x=u.a,v=x,y=u,M=!1;for(;y&&!f.has(y);){f.add(y),m.push(v.point),d.add(y);let V=y.a===v?y.b:y.a;if(V===x){M=!0;break}if(V.edges.length!==2)break;v=V,y=V.edges.find(Y=>Y!==y)}if(!M||m.length<24)continue;let T=m[0],P=m[Math.floor(m.length/3)].clone().sub(T),E=m[Math.floor(m.length*2/3)].clone().sub(T),R=P.clone().cross(E),O=2*R.lengthSq();if(O<1e-12)continue;let D=T.clone().add(R.clone().cross(P).multiplyScalar(E.lengthSq()/O)).add(E.clone().cross(R).multiplyScalar(P.lengthSq()/O)),w=D.distanceTo(T),N=R.normalize(),C=Math.max(1e-4,w*1e-4);if(w<1e-5||m.some(V=>Math.abs(V.distanceTo(D)-w)>C||Math.abs(V.clone().sub(D).dot(N))>C))continue;let L=m.reduce((V,Y,H)=>V+Y.distanceTo(m[(H+1)%m.length]),0),F=2*Math.PI*w;if(Math.abs(L-F)>F*.005)continue;let z={radius:w,length:F,center:D.toArray(),points:[...m,m[0]].map(V=>V.toArray())};for(let V of f)a.set(V.index,z)}return a}function Nn(s,t=28){let n=new $t(s,t);if(s.userData.faceGroups?.length){let E=s.attributes.position,R=s.index,O=new Map,D=(F,z)=>[F.getX(z),F.getY(z),F.getZ(z)].map(V=>Math.round(V*1e4)).join(","),w=(F,z)=>F<z?F+"|"+z:z+"|"+F;for(let F of s.userData.faceGroups)for(let z=F.start;z<F.start+F.count;z+=3)for(let V=0;V<3;V++){let Y=D(E,R?R.getX(z+V):z+V),H=D(E,R?R.getX(z+(V+1)%3):z+(V+1)%3),K=w(Y,H),Z=O.get(K);Z?(Z.count++,Z.same&&=Z.face===F.faceId):O.set(K,{face:F.faceId,count:1,same:!0})}let N=n.attributes.position,C=[];for(let F=0;F<N.count;F+=2){let z=O.get(w(D(N,F),D(N,F+1)));if(!(z?.same&&z.count>=2))for(let V of[F,F+1])C.push(N.getX(V),N.getY(V),N.getZ(V))}n.dispose();let L=new kt;return L.setAttribute("position",new ie(C,3)),Bi(L,s),L.userData.circularEdges=Ze(L),L.userData.arcEdges=qe(L),L}let r=s.attributes.position,a=s.index,c=[];for(let E=0;E<(a?.count??r.count);E+=3){let R=[0,1,2].map(w=>new A().fromBufferAttribute(r,a?a.getX(E+w):E+w)),O=new Gt(...R),D=O.getNormal(new A);O.getArea()>1e-10&&c.push({t:O,n:D})}let p=n.attributes.position,d=[],u=1e-4,f=Math.cos(t*Math.PI/180),m=new A,x=Le(c.length,E=>{let{a:R,b:O,c:D}=c[E].t;return[Math.min(R.x,O.x,D.x),Math.min(R.y,O.y,D.y),Math.min(R.z,O.z,D.z),Math.max(R.x,O.x,D.x),Math.max(R.y,O.y,D.y),Math.max(R.z,O.z,D.z)]}),v=(E,R)=>x(E.x,E.y,E.z,u*.4,O=>{let D=c[O];return D.n.dot(R)>f&&D.t.closestPointToPoint(E,m).distanceToSquared(E)<(u*.4)**2}),y=new A,M=new A,T=new A;for(let E=0;E<p.count;E+=2){let R=new A().fromBufferAttribute(p,E),O=new A().fromBufferAttribute(p,E+1),D=O.clone().sub(R).normalize(),w=R.clone().lerp(O,.5);x(w.x,w.y,w.z,u,C=>{let{t:L,n:F}=c[C];if(Math.abs(F.dot(y.subVectors(w,L.a)))>u*.1||L.closestPointToPoint(w,m).distanceTo(w)>u)return!1;M.crossVectors(F,D).normalize().multiplyScalar(u);for(let z of[.25,.5,.75])if(!v(T.copy(R).lerp(O,z).add(M),F)||!v(T.copy(R).lerp(O,z).sub(M),F))return!1;return!0})||d.push(...R.toArray(),...O.toArray())}n.dispose();let P=new kt;return P.setAttribute("position",new ie(d,3)),Bi(P,s),P.userData.circularEdges=Ze(P),P.userData.arcEdges=qe(P),P}var Ks=new WeakMap;function hh(s){let t=s.attributes.position,n=s.index;return[t,t.array,t.version,n,n?.array,n?.version,s.userData.faceGroups]}function Dn(s){let t=hh(s),n=Ks.get(s);if(n&&t.every((p,d)=>p===n.key[d]))return n.walls;let r=s.userData.faceGroups?.length?Nn(s):new $t(s,28),a=[],c=[];s.userData.faceGroups?.length||(r.userData.circularEdges=Ze(r),r.userData.arcEdges=qe(r));try{let p=new Set([...r.userData.circularEdges?.values()||[],...r.userData.arcEdges?.values()||[]]);for(let d of p){let u=d.points.map(T=>new A(...T)),f=new A(...d.center),m=d.radius,x=Math.max(2e-4,m*1e-5),v=u[Math.floor(u.length/3)].clone().sub(u[0]).cross(u[Math.floor(u.length*2/3)].clone().sub(u[0])).normalize(),y=0;for(let T=1;T<u.length;T++)y=Math.max(y,u[T-1].clone().sub(f).angleTo(u[T].clone().sub(f)));let M=Math.max(x,m*(1-Math.cos(y/2))+x);v.lengthSq()<.99||u.some((T,P)=>Math.abs(T.distanceTo(f)-m)>(P===0||P===u.length-1?M:x)||Math.abs(T.clone().sub(f).dot(v))>x)||a.push({center:f,radius:m,axis:v,tolerance:M,fitTolerance:x})}for(let d=0;d<a.length;d++)for(let u=d+1;u<a.length;u++){let f=a[d],m=a[u],x=m.center.clone().sub(f.center),v=x.dot(f.axis),y=Math.max(f.tolerance,m.tolerance),M=Math.max(f.fitTolerance,m.fitTolerance);Math.abs(f.axis.dot(m.axis))<.999999||Math.abs(f.radius-m.radius)>M||x.clone().addScaledVector(f.axis,-v).length()>M||Math.abs(v)<M||c.push({origin:f.center,axis:f.axis,radius:(f.radius+m.radius)/2,min:Math.min(0,v),max:Math.max(0,v),tolerance:y})}return Ks.set(s,{key:t,walls:c}),c}finally{r.dispose()}}var js=new WeakMap,Qs=new WeakMap;function tr(s,t){let n=Qs.get(s),r=Math.floor((s.index?.count??s.attributes.position.count)/3);n?.length!==r&&(n=Array.from({length:r},(p,d)=>({start:d*3,count:3,faceId:"mesh-"+d})),Qs.set(s,n));let a=n[t];if(!a)return;let c=zi(s,a,n);return c.cylinder?c:void 0}function zi(s,t,n=s.userData.faceGroups){let r=s.userData.circularWalls||[];if(!n)return t;let a=rt(s),c=s.index,p=a.version??a.data?.version,{planarFaces:d,circularWalls:u}=s.userData,f=js.get(s);if((!f||f.parts!==n||f.planarFaces!==d||f.hints!==u||f.p!==a||f.vertices!==a.array||f.version!==p||f.ix!==c||f.indices!==c?.array||f.indexVersion!==c?.version)&&(f={parts:n,planarFaces:d,planar:d&&new Set(d),hints:u,p:a,vertices:a.array,version:p,ix:c,indices:c?.array,indexVersion:c?.version,groups:new Map,samples:new Map},js.set(s,f)),f.planar&&!f.planar.has(t.faceId))return t;if(f.groups.has(t))return f.groups.get(t);let m=C=>{if(f.samples.has(C))return f.samples.get(C);let L=[],F=[],z=new Set;for(let Y=C.start;Y<C.start+C.count;Y+=3){let H=[0,1,2].map(K=>{let Z=c?c.getX(Y+K):Y+K,lt=new A().fromBufferAttribute(a,Z);return z.has(Z)||(z.add(Z),L.push(lt)),lt});F.push(H[1].clone().sub(H[0]).cross(H[2].clone().sub(H[0])).normalize())}let V={points:L,normals:F,keys:new Set(L.map(Y=>Y.toArray().map(H=>Math.round(H*1e4)).join(",")))};return f.samples.set(C,V),V},x=(C,L)=>Math.abs(C.axis.dot(L.axis))>.999999&&Math.abs(C.radius-L.radius)<1e-4&&C.origin.clone().sub(L.origin).cross(C.axis).length()<1e-4,v=(C,L,F)=>{let{points:z,normals:V}=m(C),{axis:Y,origin:H,radius:K,tolerance:Z}=L;return!z.length||V.some(lt=>Math.abs(lt.dot(Y))>.001)?!1:z.every(lt=>{let j=lt.clone().sub(H);return j.addScaledVector(Y,-j.dot(Y)),!(Math.abs(j.length()-K)<=Z)||(F??=r.filter(ot=>x(L,ot)),!F.some(ot=>{let W=lt.clone().sub(ot.origin).dot(ot.axis);return W>=ot.min-ot.tolerance&&W<=ot.max+ot.tolerance}))?!1:(j.normalize(),V.every(ot=>Math.abs(ot.dot(j))>.98))})},y=r.find(C=>v(t,C));if(y||(f.rims||(f.rims=Dn(s)),r=[...r,...f.rims],y=r.find(C=>v(t,C))),!y)return f.groups.set(t,t),t;let M=m(t).points[0],T=M.clone().sub(y.origin);T.addScaledVector(y.axis,-T.dot(y.axis));let P=m(t).normals[0].dot(T)<0,E=r.filter(C=>x(C,y)),R=n.filter(C=>v(C,y,E)&&m(C).normals.every(L=>L.dot(m(C).points[0].clone().sub(y.origin))*(P?-1:1)>0)),O=new Map;for(let C of R)for(let L of m(C).keys)O.has(L)||O.set(L,[]),O.get(L).push(C);let D=[t],w=new Map;for(let C=0;C<D.length;C++)for(let L of m(D[C]).keys){let F=O.get(L);if(F){O.delete(L);for(let z of F){if(z===t)continue;let V=(w.get(z)||0)+1;w.set(z,V),V===2&&D.push(z)}}}if(D.length<3)return f.groups.set(t,t),t;D.sort((C,L)=>C.start-L.start);let N={...D[0],parts:D,projectionCylinder:{origin:y.origin.toArray(),axis:y.axis.toArray(),radius:Math.abs(y.radius)},cylinder:{radius:y.radius,internal:P}};for(let C of D)f.groups.set(C,N);return N}function er(s,t){if(!s.userData.faceGroups?.length)return tr(s,t);let n=s.userData.faceGroups.find(c=>t*3>=c.start&&t*3<c.start+c.count);if(!n)return;let r=Js(s,n),a=r.cylinder?r:zi(s,n);return a.cylinder?a:qs(s,a)}var Vi=new WeakMap,uh=s=>s.toArray().map(t=>Math.round(t*1e4)).join(",");function nr(s){let t=rt(s);if(!t)return new Map;if(Vi.has(s))return Vi.get(s);let n=new Map,r=[],a=new Map,c=new Set,p=f=>{let m=uh(f);return n.has(m)||n.set(m,{point:f,edges:[]}),n.get(m)};for(let f=0;f<t.count;f+=2){let m=p(new A().fromBufferAttribute(t,f)),x=p(new A().fromBufferAttribute(t,f+1));if(m===x)continue;let v={a:m,b:x,index:f,arc:s.userData.arcEdges?.get(f)};m.edges.push(v),x.edges.push(v),r.push(v)}let d=(f,m)=>f.a===m?f.b:f.a,u=(f,m)=>{if(m.edges.length!==2)return null;let x=m.edges.find(M=>M!==f);if(!f.arc||!x.arc)return null;let v=d(f,m).point.clone().sub(m.point),y=d(x,m).point.clone().sub(m.point);return v.normalize().dot(y.normalize())<-Math.cos(.2)?x:null};for(let f of r){if(!f.arc||c.has(f))continue;let m=new Set,x=[f];for(;x.length;){let C=x.pop();if(!m.has(C)){m.add(C);for(let L of[C.a,C.b]){let F=u(C,L);F&&!m.has(F)&&x.push(F)}}}for(let C of m)c.add(C);if(new Set([...m].map(C=>C.arc)).size<2)continue;let v=[...m].flatMap(C=>[C.a,C.b].filter(L=>!u(C,L)).map(L=>({edge:C,node:L})))[0],y=v?.node||f.a,M=v?.edge||f,T=[y.point.toArray()],P=[],E=new Set;do P.push(M),E.add(M),y=d(M,y),T.push(y.point.toArray()),M=u(M,y);while(M&&!E.has(M));if(P.length!==m.size)continue;let R=new A(...T[0]),O=new A,D=new A;for(let C of T){let L=new A(...C).sub(R);L.lengthSq()>O.lengthSq()&&O.copy(L)}for(let C of T){let L=O.clone().cross(new A(...C).sub(R));L.lengthSq()>D.lengthSq()&&D.copy(L)}if(D.normalize(),T.every(C=>Math.abs(new A(...C).sub(R).dot(D))<2e-4))continue;let w=0;for(let C=1;C<T.length;C++)w+=Math.hypot(...T[C].map((L,F)=>L-T[C-1][F]));let N={points:T,length:w,key:P.reduce((C,L)=>Math.min(C,L.index),1/0)+":"+P.length,closed:!v};for(let C of P)a.set(C.index,N)}return Vi.set(s,a),a}var ir=s=>new A(...s);function sr(s,t){let n=s?.children[0]?.geometry;if(!n||!t||t.arc||t.curve||t.circle)return[];let r=rt(n),a=nr(n),c=new Set,p=[],d=ir(t.b).sub(ir(t.a)).normalize();s.updateMatrixWorld(!0);for(let u=0;u<r.count;u+=2){if(a.has(u)||n.userData.circularEdges?.has(u)||n.userData.arcEdges?.has(u))continue;let f=new A().fromBufferAttribute(r,u).applyMatrix4(s.matrixWorld),m=new A().fromBufferAttribute(r,u+1).applyMatrix4(s.matrixWorld);if(Math.abs(m.clone().sub(f).normalize().dot(d))<1-1e-8)continue;let x=[f,m].map(v=>v.toArray().map(y=>Math.round(y*1e5)).join(",")).sort().join("|");c.has(x)||(c.add(x),p.push({mesh:s,a:f,b:m,point:f.clone().lerp(m,.5)}))}return p}function rr(s){let{face:t,meshes:n,available:r}=s;if(!t?.outer)return[];let a=ae(t).n,c=[];for(let p of r){let d=n.get(p);if(!d?.visible)continue;let u=d.geometry,f=rt(u),m=u.index,x=new Set,v=new Gt,y=new A,M=new Set(u.userData.planarFaces),T=P=>{if(x.has(P)||(v.setFromAttributeAndIndices(f,m?m.getX(P):P,m?m.getX(P+1):P+1,m?m.getX(P+2):P+2),v.getNormal(y),y.dot(a)<1-1e-8||[v.a,v.b,v.c].some(O=>Math.abs(a.dot(O)-t.offset)>1e-4)))return;let E=P/3,R=er(u,E);if(!R?.cylinder){if(R){if(x.has(R))return;for(let O of R.parts||[R])x.add(O.start);x.add(R)}else{let O=Ln(u,E,{includeTriangles:!0});for(let D of O.triangleRanges)for(let w=D.start;w<D.start+D.count;w+=3)x.add(w)}c.push({object:d,faceIndex:E,point:v.getMidpoint(new A),face:{normal:y.clone()}})}};if(u.userData.faceGroups?.length)for(let P of u.userData.faceGroups)(!M.size||M.has(P.faceId))&&T(P.start);else for(let P=0;P<(m?.count??f.count);P+=3)T(P)}return c}function or(s){let t=new kt;return t.setAttribute("position",new Mt(s.positions,3)),s.native&&fe(t,s.native),s.indices&&t.setIndex(new Mt(s.indices,1)),t.userData=s.metadata,t}function ar(s){if(s.kind==="parallel"){let n=or(s.outline),r={children:[{geometry:n}],updateMatrixWorld(){},matrixWorld:new Nt().fromArray(s.matrix)};try{return sr(r,s.edge).map(({a,b:c,point:p})=>({a:a.toArray(),b:c.toArray(),point:p.toArray()}))}finally{n.dispose()}}let t=new Map(s.objects.map(n=>[n.id,{id:n.id,visible:!0,geometry:or(n)}]));try{return rr({face:s.face,meshes:t,available:t.keys()}).map(n=>({id:n.object.id,faceIndex:n.faceIndex,point:n.point.toArray(),normal:n.face.normal.toArray()}))}finally{for(let{geometry:n}of t.values())n.dispose()}}var ki;function fh(){if(!globalThis.indexedDB)throw Error("\u3053\u306E\u74B0\u5883\u3067\u306F\u30D6\u30E9\u30A6\u30B6\u30FC\u306B\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093");return ki??=new Promise((s,t)=>{let n=globalThis.indexedDB.open("forma-display-results",1);n.onupgradeneeded=()=>{for(let r of["rows","usage","options"])n.result.createObjectStore(r)},n.onsuccess=()=>{let r=n.result;r.onversionchange=()=>{r.close(),ki=null},s(r)},n.onerror=()=>t(n.error),n.onblocked=()=>t(Error("\u4FDD\u5B58\u9818\u57DF\u306F\u307B\u304B\u306E\u753B\u9762\u304C\u4F7F\u7528\u4E2D\u3067\u3059"))}).catch(s=>{throw ki=null,s})}async function Je(s,t){let n=await fh();return new Promise((r,a)=>{let c=n.transaction(["rows","usage","options"],s),p=c.objectStore("rows"),d=c.objectStore("usage"),u=c.objectStore("options"),f,m=u.get("settings");m.onsuccess=()=>{let x=m.result||{enabled:!0,revision:0};t({rows:p,usage:d,options:u,settings:x,done:v=>{f=v}})},c.oncomplete=()=>r(f),c.onabort=()=>a(c.error||Error("\u4FDD\u5B58\u9818\u57DF\u306B\u30A2\u30AF\u30BB\u30B9\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F"))})}var lr=36e5,cr=(s,t)=>Math.max(0,Math.min(8,s.hits||0)-Math.floor(Math.max(0,t-s.time)/lr));function dh(s,t,n,r){let a=67108864-n,c=d=>d.time+lr*cr(d,r),p=new Set;for(let d of s.filter(u=>u.id!==t).sort((u,f)=>c(f)-c(u)||f.time-u.time))d.bytes<=a&&p.size<47&&(a-=d.bytes,p.add(d.id));return p}function ph(s,t){On(()=>Je("readwrite",({usage:n,settings:r})=>{if(!r.enabled||t!==r.revision)return;let a=n.get(s);a.onsuccess=()=>{let c=a.result;if(!c)return;let p=Date.now();n.put({...c,time:p,hits:Math.min(8,cr(c,p)+1)},s)}}))}var hr={status:()=>Je("readonly",({usage:s,settings:t,done:n})=>{let r=s.getAll();r.onsuccess=()=>n({...t,bytes:r.result.reduce((a,c)=>a+c.bytes,0),count:r.result.length})}),change:({enabled:s,clear:t=!1})=>Je("readwrite",({rows:n,usage:r,options:a,settings:c,done:p})=>{t&&(n.clear(),r.clear());let d={revision:c.revision+1,enabled:s??c.enabled};a.put(d,"settings"),p(d)}),read:s=>Je("readonly",({rows:t,settings:n,done:r})=>{if(!n.enabled)return;let a=t.get(s);a.onsuccess=()=>r({revision:n.revision,data:a.result,reused:()=>ph(s,n.revision)})}),write:(s,t,n,r)=>Je("readwrite",({rows:a,usage:c,settings:p,done:d})=>{if(!p.enabled||p.revision!==t||!(r>0&&r<=67108864/2))return;let u=c.getAll();u.onsuccess=()=>{let f=Date.now(),m=dh(u.result,s,r,f);for(let x of u.result)x.id!==s&&!m.has(x.id)&&(c.delete(x.id),a.delete(x.id));c.put({id:s,bytes:r,time:f,hits:0},s),a.put(n,s),d(!0)}})};async function On(s,t=300){let n;try{return await Promise.race([s(),new Promise(r=>{n=setTimeout(r,t)})])}catch{return}finally{clearTimeout(n)}}async function Hi(s){let t=typeof s=="string"?new TextEncoder().encode(s):s,n=await globalThis.crypto.subtle.digest("SHA-256",t);return Array.from(new Uint8Array(n),r=>r.toString(16).padStart(2,"0")).join("")}async function Gi(s){let t=[],n=new Map,r=0,a=JSON.stringify(s,(p,d)=>{if(d&&typeof d=="object"){if(n.has(d))return{viewportReference:n.get(d)};n.set(d,n.size)}if(ArrayBuffer.isView(d)){if(r+=d.byteLength,r>67108864)throw Error("Large viewport buffer");let u=t.length;return t.push(d),{buffer:u,type:d.constructor.name,count:d.length}}if(d instanceof Map)return{map:[...d]};if(d instanceof Set)return{set:[...d]};if(typeof d=="number"&&!Number.isFinite(d))throw Error("Invalid viewport data");return d});r+=2*a.length;let c=await Promise.all(t.map(Hi));return{bytes:r,key:await Hi(JSON.stringify([a,c]))}}function ur(s,t){return t?Array.isArray(s?.rims)&&Array.isArray(s?.patches):s?.positions instanceof Float32Array&&s.positions.length%6===0&&(!s.native||s.native instanceof Float64Array&&s.native.length===s.positions.length)&&Array.isArray(s.refs)}async function fr(s,t,n,r=hr){let a=()=>n(s);if(!s.positions||s.positions.byteLength>67108864/2)return a();let c=await On(async()=>{let d="viewport:"+t+":"+(await Gi(s)).key,u=await r.read(d);if(!u)return;let{data:f,revision:m}=u;return f&&ur(f.value,s.warmOnly)&&f.check===(await Gi([d,f.value])).key?(u.reused?.(),{value:f.value}):{key:d,revision:m}});if(c?.value)return{...c.value,reused:!0};let p=a();return c&&ur(p,s.warmOnly)&&await On(async()=>{let{key:d,bytes:u}=await Gi([c.key,p]);u<67108864/4&&await r.write(c.key,c.revision,{check:d,value:p},u)}),p}function dr(s,t,n){let r=t.clone().sub(s),a=n.clone().sub(s),c=r.clone().cross(a),p=2*c.lengthSq();if(p<1e-14)return null;let d=s.clone().add(c.clone().cross(r).multiplyScalar(a.lengthSq()/p)).add(a.clone().cross(c).multiplyScalar(r.lengthSq()/p));return{center:d,radius:d.distanceTo(s),normal:c.normalize()}}function pr(s){let t=rt(s);if(!t)return[];let n=new Map,r=[],a=[],c=new Set,p=d=>{let u=d.toArray().map(f=>Math.round(f*1e4)).join(",");return n.has(u)||n.set(u,{p:d,edges:[]}),n.get(u)};for(let d=0;d<t.count;d+=2){let u=p(new A().fromBufferAttribute(t,d)),f=p(new A().fromBufferAttribute(t,d+1));if(u===f)continue;let m={a:u,b:f};r.push(m),u.edges.push(m),f.edges.push(m)}for(let d of n.values())for(let u=0;u<d.edges.length;u++)for(let f=u+1;f<d.edges.length;f++){let m=d.edges[u],x=d.edges[f];if(c.has(m)&&c.has(x))continue;let v=(m.a===d?m.b:m.a).p,y=d.p,M=(x.a===d?x.b:x.a).p,T=y.clone().sub(v),P=M.clone().sub(v),E=T.clone().cross(P),R=2*E.lengthSq();if(R<1e-14)continue;let O=v.clone().add(E.clone().cross(T).multiplyScalar(P.lengthSq()/R)).add(P.clone().cross(E).multiplyScalar(T.lengthSq()/R)),D=O.distanceTo(v),w=E.normalize(),N=Math.max(2e-4,D*2e-4);if(D<.001||D>1e5)continue;let C=W=>Math.abs(W.distanceTo(O)-D)<N&&Math.abs(W.clone().sub(O).dot(w))<N,L=new Set,F=[m,x],z=0;for(;F.length;){let W=F.pop();if(!(L.has(W)||!C(W.a.p)||!C(W.b.p)||W.a.p.distanceTo(W.b.p)>D*.5)){L.add(W),z+=W.a.p.distanceTo(W.b.p);for(let ut of[W.a,W.b])for(let xt of ut.edges)L.has(xt)||F.push(xt)}}if(L.size<6||z/D<.35)continue;let V=new Set([...L].flatMap(W=>[W.a,W.b])),Y=[...V].map(W=>W.p),H=Y[0],K=Y.reduce((W,ut)=>ut.distanceToSquared(H)>W.distanceToSquared(H)?ut:W),Z=K.clone().sub(H),lt=Y.reduce((W,ut)=>ut.clone().sub(H).cross(Z).lengthSq()>W.clone().sub(H).cross(Z).lengthSq()?ut:W),j=dr(H,K,lt);if(!j||Y.some(W=>Math.abs(W.distanceTo(j.center)-j.radius)>N||Math.abs(W.clone().sub(j.center).dot(j.normal))>N))continue;j.normal.dot(w)<0&&j.normal.negate(),O=j.center,D=j.radius,w=j.normal;let ot=!0;for(let W of V){let ut=W.edges.filter(et=>L.has(et));if(ut.length>2){ot=!1;break}if(ut.length!==2)continue;let xt=ut.map(et=>(et.a===W?et.b:et.a).p),q=xt.map(et=>et.clone().sub(W.p)),ft=q[0].clone().cross(q[1]);if(ft.lengthSq()>1e-16&&Math.abs(ft.normalize().dot(w))<.99998){ot=!1;break}let yt=q.map(et=>et.length());if(Math.min(...yt)<Math.max(...yt)*.25)continue;let X=dr(xt[0],W.p,xt[1]);if(X&&X.center.distanceTo(O)>Math.max(N*8,D*.002)){ot=!1;break}}if(ot){for(let W of L)c.add(W);a.some(W=>new A(...W.point).distanceTo(O)<N*4)||a.push({point:O.toArray(),normal:w.toArray(),name:"\u5186\u30FB\u5186\u5F27",kind:"center"})}}return a}function mr(s,t){let n=rt(s),r=s.index,a=s.attributes.normal,c=[],p=w=>new A().fromBufferAttribute(n,r?r.getX(w):w),d=new Map,u=[],f=r?.count??n.count,{faceGroups:m,planarFaces:x}=s.userData,v;if(m?.length&&x){let w=new Set(x);v=new Uint8Array(f/3);for(let N=m.length-1;N>=0;N--){let{start:C,count:L,faceId:F}=m[N];v.fill(w.has(F)?0:1,Math.max(0,Math.ceil(C/3)),Math.max(0,Math.ceil((C+L)/3)))}}for(let w=0;w<f;w+=3){if(v?.[w/3])continue;let N=p(w),C=p(w+1),L=p(w+2),F=C.clone().sub(N).cross(L.clone().sub(N)),z=F.length()/2;if(z<1e-8)continue;let V=F.normalize(),Y=!!(a&&[0,1,2].some(Z=>Math.abs(new A().fromBufferAttribute(a,r?r.getX(w+Z):w+Z).dot(V))<.99999)),H=[...V.toArray(),V.dot(N)].map(Z=>Math.round(Z*1e4)).join(","),K=d.get(H)||{sum:new A,area:0,normal:V,offset:V.dot(N),vertices:new Set,smooth:!1};K.smooth||=Y;for(let Z of[N,C,L])K.vertices.add(Z.toArray().map(lt=>Math.round(lt*1e4)).join(","));K.sum.add(N.add(C).add(L).multiplyScalar(z/3)),K.area+=z,d.set(H,K)}let y=new Map;for(let w of d.values())for(let N of w.vertices)y.has(N)||y.set(N,[]),y.get(N).push(w);function M(w){for(let N of w.vertices)for(let C of y.get(N)){if(C===w)continue;let L=w.normal.dot(C.normal);if(L>.95&&L<.999999)return!0}return!1}for(let w of d.values())w.smooth||M(w)||(c.push(w),u.push({point:w.sum.divideScalar(w.area).toArray(),normal:w.normal.toArray(),name:"\u30BD\u30EA\u30C3\u30C9\u9762",kind:"center"}));let T=rt(t),P=[];for(let w=0;w<T.count;w+=2)P.push([new A().fromBufferAttribute(T,w),new A().fromBufferAttribute(T,w+1)]);let E=(w,N)=>w.distanceToSquared(N)<1e-8,R;function O(w,N){return P.length<=32?P.some(N):(R??=Le(P.length,C=>{let[L,F]=P[C];return[Math.min(L.x,F.x),Math.min(L.y,F.y),Math.min(L.z,F.z),Math.max(L.x,F.x),Math.max(L.y,F.y),Math.max(L.z,F.z)]}),R(w.x,w.y,w.z,1e-4,C=>N(P[C])))}for(let[w,N]of P){let C=c.filter(z=>Math.abs(z.normal.dot(w)-z.offset)<1e-4&&Math.abs(z.normal.dot(N)-z.offset)<1e-4);if(!C.some(z=>C.some(V=>Math.abs(z.normal.dot(V.normal))<.88)))continue;let L=N.clone().sub(w).normalize();[w,N].every(z=>O(z,([V,Y])=>{let H=E(z,V)?Y:E(z,Y)?V:null;if(!H||E(H,w)||E(H,N))return!1;let K=Math.abs(H.clone().sub(z).normalize().dot(L));return K>.95&&K<.999999}))||u.push({point:w.clone().add(N).multiplyScalar(.5).toArray(),normal:[0,0,1],name:"\u30BD\u30EA\u30C3\u30C9\u8FBA",kind:"midpoint"})}let D=pr(t);return[...D,...u.filter(w=>!D.some(N=>new A(...N.point).distanceTo(new A(...w.point))<1e-4))]}function mh(s){let t=rt(s),n=s.index,r=new Map,a=new Gt,c=new A,p=n?.count??t.count;if(p>12e4)return[];for(let d=0;d<p;d+=3){if(a.setFromAttributeAndIndices(t,n?n.getX(d):d,n?n.getX(d+1):d+1,n?n.getX(d+2):d+2),a.getNormal(c),c.lengthSq()<.9)continue;let u=c.x+","+c.y+","+c.z+","+c.dot(a.a),f=r.get(u);if(!f){if(r.size>=8192)continue;f={count:0,seed:d/3,size:0},r.set(u,f)}let m=a.getArea();f.count++,m>f.size&&(f.seed=d/3,f.size=m)}for(let d of[...r.values()].filter(u=>u.count>=48).sort((u,f)=>f.count-u.count).slice(0,2))try{Ln(s,d.seed,{includeTriangles:!0})}catch{}return Xs(s)}function gh(s){let{positions:t,indices:n,native:r,normals:a,faceGroups:c,planarFaces:p,faceted:d,warmOnly:u}=s,f=new kt;f.setAttribute("position",new Mt(t,3)),n&&f.setIndex(new Mt(n,1)),a&&f.setAttribute("normal",new Mt(a,3)),r&&fe(f,r),f.userData={faceGroups:c,planarFaces:p};let m;try{if(u){let y=mh(f),M=Dn(f).map(T=>({...T,axis:T.axis.toArray(),origin:T.origin.toArray()}));return{patches:y,rims:M}}m=d?new $t(f,28):Nn(f,28);let x=m.attributes.position,v=rt(m);return{positions:x.array,native:v===x?null:v.array,circles:m.userData.circularEdges,arcs:m.userData.arcEdges,refs:d?[]:mr(f,m)}}finally{m?.dispose(),f.dispose()}}typeof self<"u"&&typeof document>"u"&&(self.onmessage=async({data:{id:s,payload:t}})=>{try{let n=t.related?ar(t.related):await fr(t,self.location.search,gh);self.postMessage({id:s,result:n},[n.positions,n.native].filter(Boolean).map(r=>r.buffer))}catch(n){self.postMessage({id:s,error:n.message||String(n)})}});export{gh as analyzeViewport};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
