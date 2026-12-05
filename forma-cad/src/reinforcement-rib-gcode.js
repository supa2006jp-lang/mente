import {RibGcodeMetadata} from './reinforcement-rib-gcode-metadata.js';
import {RibHeadCheck} from './reinforcement-rib-head.js';
import {createRibPathState,recordRibPath,ribPathConnectivity} from './reinforcement-rib-connectivity.js';
// Read-only inspection. Coordinates describe deposited toolpaths, never machine commands to execute.
export class RibGcodeReader {
 constructor({contacts=[],offset=[0,0,0],rotation=0,confirmed=false,maxDisplay=50000,extrusionMode='auto',head={},regions=[]}={}){
  this.metadata=new RibGcodeMetadata();this.head=new RibHeadCheck(head,regions);this.extrusionMode=extrusionMode;this.eExplicit=false;this.eAmbiguous=false;this.offset=offset;this.angle=rotation*Math.PI/180;this.confirmed=confirmed;this.maxDisplay=maxDisplay;
  this.contacts=contacts.map(c=>({...c,pathState:createRibPathState(c.bridge),layers:new Set(),segments:0,widths:new Set(),heights:new Set()}));
  this.bins=new Map();for(const contact of this.contacts){const b=contact.cutBounds;if(!b)continue;for(let k=Math.floor(b[0][2]/5);k<=Math.floor(b[1][2]/5);k++){if(!this.bins.has(k))this.bins.set(k,[]);this.bins.get(k).push(contact);}}
  this.pos=[null,null,null];this.origin=[0,0,0];this.e=0;this.debt=0;this.unit=1;this.absolute=true;this.eAbsolute=true;this.mode=null;this.width=null;this.height=null;
  this.paths=[];this.matches=[];this.warnings=new Set();this.total=0;this.lines=0;this.layerZ=new Set();this.bounds=[[Infinity,Infinity,Infinity],[-Infinity,-Infinity,-Infinity]];
 }
 transform(p){const c=Math.cos(this.angle),s=Math.sin(this.angle);return [p[0]*c-p[1]*s+this.offset[0],p[0]*s+p[1]*c+this.offset[1],p[2]+this.offset[2]];}
 line(raw){
  this.lines++;if(raw.length>16384){this.warnings.add('長すぎる行を省略しました');return;}
  const comment=raw.split(';').slice(1).join(';'),w=comment.match(/(?:LINE_)?WIDTH\s*[:=]\s*([\d.]+)/i),h=comment.match(/(?:LAYER_)?HEIGHT\s*[:=]\s*([\d.]+)/i);
  this.metadata.line(comment);
  if(this.extrusionMode==='auto'){const flavor=comment.match(/gcode[_ ]flavou?r\s*[:=]\s*(\w+)/i)?.[1]?.toLowerCase();if(flavor?.startsWith('marlin'))this.extrusionMode='marlin';else if(flavor==='klipper')this.extrusionMode='independent';}
  if(w)this.width=Number(w[1])>0?Number(w[1]):null;if(h)this.height=Number(h[1])>0?Number(h[1]):null;
  const code=raw.split(';')[0].replace(/\([^)]*\)/g,'').toUpperCase(),tokens=[...code.matchAll(/([A-Z])\s*([-+]?(?:\d+\.?\d*|\.\d+))/g)];if(!tokens.length)return;
  const args=Object.fromEntries(tokens.map(m=>[m[1],Number(m[2])])),commands=tokens.filter(m=>m[1]==='G'||m[1]==='M').map(m=>m[1]+Number(m[2]));let action=null;
  for(const c of commands){if(c==='G20')this.unit=25.4;else if(c==='G21')this.unit=1;else if(c==='G90'||c==='G91'){const absolute=c==='G90';this.absolute=absolute;if(this.extrusionMode==='marlin'||!this.eExplicit)this.eAbsolute=absolute;else if(this.extrusionMode==='auto'&&this.eAbsolute!==absolute)this.eAmbiguous=true;}else if(c==='M82'||c==='M83'){this.eAbsolute=c==='M82';this.eExplicit=true;this.eAmbiguous=false;}else if(c==='G92')action='reset';else if(c==='G28')action='home';else if(/^G[0123]$/.test(c)){this.mode=c;action='move';}else if(/^G(?:5[4-9](?:\.\d+)?|10|51|52|53|68|69)$/.test(c)||['M206','M218','M200','M600','G29','G30'].includes(c))this.warnings.add('座標変換・補正など未対応命令 '+c);}
  if('T'in args){if(this.tool!==undefined&&this.tool!==args.T)this.warnings.add('複数ツールの位置補正は未確認です');this.tool=args.T;}
  if(action==='reset'){for(const [i,k]of ['X','Y','Z'].entries())if(k in args){const v=args[k]*this.unit;if(this.pos[i]===null)this.pos[i]=v;this.origin[i]=this.pos[i]-v;}if('E'in args)this.e=args.E*this.unit;return;}
  if(action==='home'){const axes=['X','Y','Z'].filter(k=>new RegExp('(?:^|\\s)'+k+'(?:\\s|$|[-+\\d])').test(code));for(const [i,k]of ['X','Y','Z'].entries())if(!axes.length||axes.includes(k)){this.pos[i]=null;this.origin[i]=0;}return;}
  if(action!=='move'&&(commands.length||!this.mode))return;
  const from=this.pos.slice(),to=from.slice();for(const [i,k]of ['X','Y','Z'].entries())if(k in args)to[i]=this.absolute?args[k]*this.unit+this.origin[i]:(to[i]===null?null:to[i]+args[k]*this.unit);
  let de=0;if('E'in args){const e=args.E*this.unit;de=this.eAbsolute?e-this.e:e;this.e=this.eAbsolute?e:this.e+e;}
  if(de<0)this.debt-=de;else{const repay=Math.min(this.debt,de);this.debt-=repay;de-=repay;}
  this.pos=to;
  if(this.eAmbiguous&&de>0){this.warnings.add('G90/G91の後の押出モードが機種により異なります。押出モードの解釈を選んで再照合してください');return;}
  if(['G2','G3'].includes(this.mode)){this.warnings.add('円弧G2/G3は未照合です。直線出力のG-codeを使うと全経路を確認できます');return;}
  if(!from.some(x=>x===null)&&!to.some(x=>x===null))this.head.move(this.transform(from),this.transform(to),this.lines);else if(this.head.rows.length)this.head.warnings.add('座標が未確定の移動はヘッド接近を確認できません');
  if(de<=1e-7||from.some(x=>x===null)||to.some(x=>x===null)){if(de>0&&to.some(x=>x===null))this.warnings.add('座標が未確定の押出を省略しました');return;}
  if(Math.hypot(...from.map((v,i)=>v-to[i]))<1e-6)return;
  const a=this.transform(from),b=this.transform(to);this.head.deposit(a,b,this.width,this.height,this.lines);this.total++;this.layerZ.add(b[2].toFixed(4));for(let i=0;i<3;i++){this.bounds[0][i]=Math.min(this.bounds[0][i],a[i],b[i]);this.bounds[1][i]=Math.max(this.bounds[1][i],a[i],b[i]);}
  if(this.paths.length<this.maxDisplay)this.paths.push([...a,...b]);let matched=false;
  const lower=Math.floor((Math.min(a[2],b[2])-(this.height||0))/5),upper=Math.floor(Math.max(a[2],b[2])/5);let candidates;if(upper===lower)candidates=this.bins.get(lower)||[];else if(upper-lower>100)candidates=this.contacts;else{const set=new Set();for(let k=lower;k<=upper;k++)for(const c of this.bins.get(k)||[])set.add(c);candidates=set;}
  for(const c of candidates){recordRibPath(c.pathState,a,b,this.width,this.height);const box=c.cutBounds;if(!box)continue;const half=(this.width||0)/2,low=box[0].map((v,i)=>v-(i===2?0:half)),high=box[1].map((v,i)=>v+(i===2?(this.height||0):half));if(!segmentBox(a,b,low,high))continue;c.segments++;c.layers.add(b[2].toFixed(4));if(this.width)c.widths.add(this.width);if(this.height)c.heights.add(this.height);matched=true;}
  if(matched&&this.matches.length<100000)this.matches.push([...a,...b]);
 }
 finish(){return {summary:this.metadata.finish(),head:this.head.finish(this.confirmed,!this.warnings.size),lines:this.lines,total:this.total,paths:this.paths,matches:this.matches,displayLimited:this.total>this.paths.length,matchDisplayLimited:this.matches.length>=100000,bounds:this.total?this.bounds:null,layers:this.layerZ.size,confirmed:this.confirmed,complete:!this.warnings.size,warnings:[...this.warnings],contacts:this.contacts.map(({point,segments,layers,widths,heights,pathState})=>({connection:ribPathConnectivity(pathState,{confirmed:this.confirmed,complete:!this.warnings.size,metadataAvailable:!!(this.width&&this.height)}),point,segments,layers:layers.size,widths:[...widths],heights:[...heights],status:!this.confirmed?'unaligned':segments?'nearby':this.warnings.size?'unknown':'missing'}))};}
}
function segmentBox(a,b,lo,hi){let t0=0,t1=1;for(let i=0;i<3;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-9){if(a[i]<lo[i]||a[i]>hi[i])return false;continue;}let u=(lo[i]-a[i])/d,v=(hi[i]-a[i])/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false;}return true;}
