import {bindRoots} from './organic-edit.js';
import {organicProfile} from './organic-profile.js';
import {attachLayers} from './organic-follow.js';
import {block,button,group,note,safe} from './organic-fields.js';

const tracks=s=>[s.points||[],s.blobs||[],...(s.branches||[]).map(b=>b.points)];
const link=q=>q?[q.kind,q.i]:null;
export function identity(s){
 return JSON.stringify([!!s.symmetric,s.plane||null,tracks(s).map(a=>a.length),
  (s.branches||[]).map(b=>[link(b.anchor),link(b.endAnchor),b.mirror??null]),s.targets||[]]);
}
function valid(x){return Array.isArray(x)&&x.length===3&&x.every(v=>Number.isFinite(v)&&Math.abs(v)<100000);}
export function poses(s){
 const bank=s.poseBank||[];
 if(!Array.isArray(bank)||bank.length>16||bank.some(p=>!p||typeof p.name!=='string'||p.name.length>32||typeof p.rig!=='string'||p.rig.length>4096||
  !Array.isArray(p.rows)||p.rows.length>10||p.rows.some(a=>!Array.isArray(a)||a.length>128||a.some(x=>!valid(x)))||
  !Array.isArray(p.ends)||p.ends.length>8||p.ends.some(e=>!Array.isArray(e)||e.length!==2||e.some(v=>v!==null&&!valid(v)))||
  p.floor!=null&&!Number.isFinite(p.floor)))throw Error('保存したポーズの点や名前を確認してください。');
 return bank;
}
export function savePose(s,label,overwrite=false){
 const name=String(label||'').trim().slice(0,32);
 if(!name)throw Error('「直立」などの名前を付けてください。');
 if(s.equations||!tracks(s).some(a=>a.length))throw Error('点、ふくらみ、枝のある形で使えます。数式は先に点に変換してください。');
 const bank=poses(s),i=bank.findIndex(p=>p.name===name);
 if(i>=0&&!overwrite)throw Error('同じ名前があります。別名を付けるか「上書き」を押してください。');
 if(i<0&&bank.length>=16)throw Error('ポーズは1つの形に16件までです。');
 const rows=tracks(s).map(a=>a.map(q=>q.slice(0,3)));
 const ends=(s.branches||[]).map(b=>[b.anchor?.offset?.slice()||null,b.endAnchor?.offset?.slice()||null]);
 bank[i<0?bank.length:i]={name,rows,ends,rig:identity(s),floor:s.floorZ,flat:!!s.flatFeet};
 s.poseBank=bank;poses(s);
}
export function restorePose(s,i){
 const p=poses(s)[i],rows=tracks(s);
 if(!p||p.rig!==identity(s)||p.rows.length!==rows.length||p.ends.length!==(s.branches?.length||0)||rows.some((a,k)=>a.length!==p.rows[k].length))
  throw Error('保存時と点や枝の構成が違います。構成を戻すか、新しいポーズを保存してください。');
 // Keep the latest cross-sections and colour layers. Anchor the details at
 // their current station before moving the skeleton, even in older files.
 attachLayers(s,organicProfile(s));
 for(const [j,list] of rows.entries())list.forEach((q,k)=>q.splice(0,3,...p.rows[j][k]));
 for(const [j,b] of (s.branches||[]).entries())for(const [k,key] of ['anchor','endAnchor'].entries())if(b[key]){
  const d=p.ends[j][k];if(d)b[key].offset=[...d];else delete b[key].offset;
 }
 if(p.floor!=null)s.floorZ=p.floor;else delete s.floorZ;
 if(p.flat)s.flatFeet=true;else delete s.flatFeet;
 bindRoots(s);organicProfile(s);
}
export function posePanelHTML(s,t){
 const items=poses(s),rig=identity(s);
 return block('今の姿勢を保存','<label>ポーズの名前<input maxlength="32" data-opt="poseTitle" placeholder="例　直立・座る・歩く" value="'+safe(t.poseTitle||'')+'"></label>'+
  group(button('poseSave','この姿勢を追加')+button('poseEdit','手足を動かす'))+
  note('手足の点や膝を動かしてから保存します。姿勢はこの形に16件まで。色や太さは現在の設定を保ちます。'))+
  block('保存したポーズ　'+items.length+' 件',items.map((p,i)=>group(button('poseUse-'+i,safe(p.name),false,p.rig===rig?'':'disabled')+
   button('poseWrite-'+i,t.poseConfirm==='poseWrite-'+i?'上書きを確定':'上書き')+button('poseDrop-'+i,t.poseConfirm==='poseDrop-'+i?'削除を確定':'削除'))+
   (p.rig!==rig?note('点や枝の構成が変わっています。'):'')).join('')+
   note('ポーズは「作成」または「更新」後にプロジェクトに保存されます。姿勢を替えたら分割位置と接地を確認してください。'));
}
