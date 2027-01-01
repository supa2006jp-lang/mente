import {cadErrorAdvice} from './cad-error-advice.js';

const verbs={
 'assembly-dialog':'固定','move-panel':'確定','sketch-move-panel':'確定','model-resize-panel':'確定',
 'print-layout-dialog':'保存','export-dialog':'保存','drawing-dialog':'再計算','section-panel':'分離',
 'reference-image-panel':'作図','text-sketch-dialog':'配置','nut-pocket-dialog':'加工',
 'forma-sculpt':'確定','hole-panel':'穴あけ',editor:'確定',motionSetup:'保存',
};
export function commandStages(command,{direct=false,settings=false}={}){
 const labels=['対象選択','寸法設定','形状確認',verbs[command]||'作成'];
 if(['sphere','coil','ratchet','free-screw-dialog','qr-code-dialog','text-sketch-dialog'].includes(command))labels[0]=null;
 if(['export-dialog','print-layout-dialog','drawing-dialog','motionSetup'].includes(command))labels[1]='条件設定';
 if(command==='drawing-dialog')labels[2]='図面確認';
 if(command==='forma-sculpt')labels[1]='ブラシ設定';
 if(command==='reference-image-panel')labels[0]='画像選択';
 if(command==='qr-code-dialog'||command==='text-sketch-dialog')labels[1]='内容設定';
 if(settings)labels[1]='設定';
 if(direct)labels[2]=null;
 return labels;
}

const waiting=/計算中|計算してい|計算を行って|準備してい|準備中|処理中|確認中|生成中|作成中|読み込み中|読み込んでい|保存してい|更新してい|検査してい|解析中|検査中|処理してい|確定中|再構築中/;
const instruction=/ください|選び直|選択|調整|見直|変更|押して|クリック|以上|以下|増や|減ら|小さく|大きく|広げ|狭め|必要です|開き直/;
const remedies={
 'snap-lid-dialog':'山の高さと、蓋の溝に残る肉厚を確認してください。',
 'slide-lid-dialog':'レールの深さと左右のすき間を確認してください。',
 offsetHinge:'接触する面と軸の寸法を確認してください。',
 dovetail:'接触する面を選び、幅か深さを小さくしてください。',
 ratchet:'外径を大きくするか、歯数を減らしてください。',
 'ball-joint-dialog':'球の直径と受けの壁厚を確認してください。',
 'export-dialog':'出力する部品と形式を選び直してください。',
 'hole-panel':'位置を選び直すか、穴の直径や深さを小さくしてください。',
};
function guidance(command,raw){
 const message=cadErrorAdvice(raw,{type:command}).message;
 if(instruction.test(message))return message;
 return message.replace(/[。！]$/,'')+'。'+(remedies[command]||'対象と設定値を見直してください。');
}

// The geometry kernel can report a field by its UI name after validation
// has succeeded. Offer navigation only for an unambiguous match.
export function advisedField(message,fields){
 const compact=s=>s.normalize('NFKC').replace(/\s+/g,'');
 const advice=compact(message);
 const names=fields.map(f=>({key:f.key,name:compact(f.name)}))
  .filter(f=>f.name.length>=2&&advice.includes(f.name));
 names.sort((a,b)=>b.name.length-a.name.length||advice.lastIndexOf(b.name)-advice.lastIndexOf(a.name));
 return names[0]&&names[0].name!==names[1]?.name?names[0].key:undefined;
}

// State numbers also identify the stages of the native CAD workflow.
// Use real selection, validation, preview and submit signals, never a timer.
export function commandState(s){
 const {command,missing,issue,error='',status='',workflow,phase,manual,disabled,invalid}=s;
 const state=(step,kind='',message='',target='')=>({step,kind,message,target});
 if(missing)return state(0,'select',missing.message,missing.key);
 if(workflow?.step===0)return state(0,'select',workflow.detail);
 if(issue)return state(1,'fix',issue.why,issue.info.key);
 if(invalid)return state(1,'error',invalid.message,invalid.key);
 if(s.awaiting)return state(1,'select',s.awaiting.message,s.awaiting.key);
 if(s.submitting)return state(3,'busy',s.submitting);
 if(s.precision)return state(2,'preview','精密確認を押して、加工後の形状を確認してください。','precision');
 if(phase==='error'||phase==='paused'||s.failed){
  return state(1,'error',guidance(command,error||status||'形状を計算できませんでした。'));
 }
 if((disabled&&waiting.test(error||status))||phase==='calculating')
  return state(2,'busy',waiting.test(error)?error:'形状を計算しています…');
 if(disabled&&error){
  const pick=/クリック|選択して|選んで|指定して.*面/.test(error)&&/面|部品|ボディ|位置|中心|点|軸|領域/.test(error);
  return state(pick?0:1,pick?'select':'error',guidance(command,error));
 }
 if(disabled&&manual)return state(2,'preview',manual.message,'manual');
 if(workflow?.step===2||phase==='draft')return state(2,disabled?'busy':'',disabled?'プレビューを準備しています…':'');
 if(disabled){
  if(status&&/選択|クリック/.test(status))return state(0,'select',status);
  if(status&&instruction.test(status))return state(1,'error',status);
  return state(2,'busy','プレビューを準備しています…');
 }
 if(s.editing&&!s.verified)return state(1);
 return state(3);
}
