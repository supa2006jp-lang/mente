import {el,button,row,card,field,note,heading,input} from './design-controls.js';
import {activeRevision} from './design-revisions.js';

export function installDelivery(desk){
 const {api,trigger}=desk;
 let last=null;
 function changed(){
  if(!last)return false;
  return last.source.deref()!==api.features()||last.id!==activeRevision()?.id||last.targetKey!==JSON.stringify(api.exportIds())||last.stamp!==api.settingsStamp();
 }
 function update(){
  const stale=changed();
  if(stale)trigger.dataset.stale='true';
  else delete trigger.dataset.stale;
  trigger.title=stale?'前回の一式出力後に設計が変わりました。':'制作メニューを開く';
 }
 window.addEventListener('forma-design-change',update);
 window.addEventListener('forma-project-settings',update);
 window.addEventListener('forma-design-replaced',()=>{last=null;update();});
 window.addEventListener('forma-revision-recorded',update);
 desk.register('package','設計一式の出力',({view,run,status,alive,onLeave})=>{
  update();
  const controller=new AbortController(),include=input('checkbox','',{checked:true});
  const comment=input('text','',{placeholder:'例　試作2回目',maxLength:180,className:'dd-grow'});
  comment.setAttribute('aria-label','一括出力のコメント');
  const count=api.exportIds().length;
  let running=false;
  const cancel=button('処理を中止',()=>controller.abort());
  cancel.hidden=true;
  onLeave(()=>{if(running)controller.abort();});
  const go=button('版を保存してZIPを作成',()=>run(go,async()=>{
   running=true;cancel.hidden=false;include.disabled=comment.disabled=true;
   try{
    const {createDesignPackage}=await import('./design-package.js');
    const info=await createDesignPackage({api,alive,status},{comment:comment.value.trim(),includeDrawing:include.checked,signal:controller.signal});
    last={...info,source:new WeakRef(api.features()),targetKey:JSON.stringify(info.targets),stamp:api.settingsStamp()};
    update();if(!alive())return;
    box.replaceChildren(note(info.base+'.zip　'+info.count+' ファイル ・ '+(info.bytes/1048576).toFixed(2)+' MB'));
    status('ZIPのダウンロードを開始しました。スライサーで配置と印刷条件を確認してください。');
   }catch(error){if(controller.signal.aborted&&alive()){desk.open('package');api.notify('一式出力を中止しました。');return;}throw error;}
   finally{running=false;cancel.hidden=true;include.disabled=comment.disabled=false;}
  }),'primary');
  go.disabled=!count;
  const box=el('div');
  if(last)box.append(changed()?note('前回の '+last.base+'.zip から設計・対象・設定が変わっています。印刷前に再出力してください。',true):note('前回の出力　'+last.base+'.zip'));
  view.append(heading('設計一式の出力','現在の設計を新しい版として保存し、同じ名前と版番号でまとめます。'),box,
   card(el('h4','出力対象　'+count+' 部品'),el('p','FORMA CAD の全設計と、出力対象の STL・色付き3MF・部品表CSV・ファイル一覧を収録します。'),
    field('三面図も作成する（SVG）',include),el('small','三面図は正面・平面・右側面を自動投影します。編集済みの注記や寸法は設計ファイルに保存します。'),
    row(comment),row(go,cancel)),
   note('色付き3MFはモデルデータです。プリンターやフィラメントはスライサーで指定してください。処理中に別のページへ移動すると出力を中止します。'));
 });
}
