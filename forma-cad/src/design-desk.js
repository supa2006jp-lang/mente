import {installMonitor} from './trial-monitor.js';
import {deskStyle} from './design-desk-style.js';
import {installDesignToolbar} from './design-toolbar.js';

import {el,group,button,row,card,note,field,input,heading} from './design-controls.js';
import {installPractice} from './design-practice.js';
import {installLearning} from './design-learning.js';
import {installDesignRescue} from './design-rescue.js';
import {installDesignJobs} from './design-jobs.js';
import {installDelivery} from './design-delivery.js';
import {installDesignHistory} from './design-history.js';

const icons={
 guide:'M5 2h10l5 5v15H5V2zm10 0v6h5M8 12h9m-9 4h9',
 backup:'M4 3h13l4 4v14H3V3h1zm3 0v6h9V3M7 21v-8h10v8',
 exchange:'M4 8h16l-5-5m5 13H4l5 5M4 12v-4m16 4v4',
 sample:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M2 14h6m8 0h6',
 poses:'M3 16l9-4 9 4-9 5-9-5z M6 9V5h12v4M12 3v7m-3-3 3 3 3-3',
 limits:'M3 4v16m18-16v16M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4',
 history:'M3 4v6h6 M3 10a9 9 0 1 1 1 7 M12 7v5l4 2',
 package:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
 jobs:'M5 3h14v4l-5 5 5 5v4H5v-4l5-5-5-5z M8 7h8 M8 18h8',
 learning:'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 11.5h1',
 assembly:'M3 7l8-4 8 4-8 4z M3 7v10l8 4v-10 M19 7v4 M15 17l2.4 2.4L22 14',
 practice:'M12 6Q8 2 2 4v15q5-2 10 1 5-3 10-1V4q-6-2-10 2v14',
 settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
};
function menuIcon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 24 24');
 const shape=document.createElementNS(svg.namespaceURI,'path');shape.setAttribute('d',icons[name]);
 svg.append(shape);return svg;
}

export function installDesignDesk(api){
 const css=el('style',deskStyle);document.head.append(css);
 const ribbon=installDesignToolbar(api);
 const trigger=button('制作 ▾',()=>open(trigger.dataset.count?'jobs':trigger.dataset.limits?'limits':trigger.dataset.stale?'package':undefined));
 trigger.id='design-desk-open';trigger.title='制作メニューを開く';trigger.setAttribute('aria-haspopup','dialog');
 const mode=document.querySelector('.top-menu-mode strong');
 if(mode){mode.hidden=true;mode.after(trigger);}
 else (document.querySelector('.workspace-tabs')||document.body).prepend(trigger);
 const panel=el('dialog');panel.id='design-desk';panel.setAttribute('aria-labelledby','design-desk-title');
 const title=el('h2','制作');title.id='design-desk-title';
 const caption=el('span','','dd-caption'),nav=el('nav',null,'dd-nav'),view=el('div',null,'dd-view'),message=el('div','','dd-status');
 nav.setAttribute('aria-label','制作メニュー');message.setAttribute('role','status');
 panel.append(group('dd-header',title,caption,button('閉じる',()=>panel.close())),group('dd-main',nav,view),message);
 document.body.append(panel);
 let current='',epoch=0;
 const disposers=new Set();
 const entries=new Map();
 function register(id,label,render){
  const tab=button(label,()=>open(id));tab.dataset.key=id;tab.prepend(menuIcon(id));
  nav.append(tab);entries.set(id,{tab,render});
 }
 function status(text,error=false){message.textContent=text||'';message.dataset.error=String(error);}
 function close(){panel.close();}
 function invalidate(){epoch++;for(const dispose of disposers)dispose();disposers.clear();}
 function open(id=current||entries.keys().next().value,detail){
  const item=entries.get(id);if(!item)return;
  invalidate();current=id;status('');
  for(const [key,{tab}] of entries)tab.setAttribute('aria-current',String(key===id));
  caption.textContent=api.name();
  view.replaceChildren();view.scrollTop=0;
  if(!panel.open)panel.showModal();
  item.tab.scrollIntoView({block:'nearest',inline:'nearest'});
  const ticket=epoch,alive=()=>ticket===epoch&&panel.open;
  const scope={api,view,open,close,detail,alive,status:(...args)=>{if(alive())status(...args);},
   onLeave:fn=>{disposers.add(fn);return ()=>disposers.delete(fn);},
   async run(b,task){
    if(b?.disabled||!alive())return;
    if(b)b.disabled=true;
    status('');
    try{await task();}catch(error){if(alive())status(error.message||String(error),true);}
    finally{if(b)b.disabled=false;}
   }
  };
  Promise.resolve().then(()=>alive()&&item.render(scope)).catch(error=>scope.status(error.message,true));
 }
 panel.addEventListener('close',()=>{if(!panel.open)invalidate();});
 panel.addEventListener('keydown',e=>e.stopPropagation());
 const desk={api,register,open,close,trigger,refresh(id){if(panel.open&&id===current)open(id);}};
 installDesignHistory(desk);
 const subview=(id,title,load)=>register(id,title,async scope=>{
  const fn=await load();if(scope.alive())return fn(scope);
 });
 subview('exchange','差分・交換部品',async()=> (await import('./trial-review.js')).reviewPane);
 subview('poses','組立 ⇄ 印刷',async()=> (await import('./trial-poses.js')).posePane);
 subview('sample','テスト片',async()=> (await import('./trial-poses.js')).samplePane);
 const shortcut=button('組立 ⇄ 印刷',()=>open('poses',{print:true}));
 shortcut.id='trial-pose-open';shortcut.title='設計を動かさずに印刷配置と組立状態を表示';
 document.querySelector('.navigation')?.append(shortcut);
 installDelivery(desk);
 register('limits','寸法の監視',async scope=>{
  const {renderLimits}=await import('./trial-limit-view.js');
  if(scope.alive())renderLimits(scope,desk.monitor);
 });
 installMonitor(desk);
 installDesignJobs(desk);
 installDesignRescue(desk);
 installLearning(desk);
 register('assembly','組み立て検査',async scope=>{
  const {renderAssembly}=await import('./design-assembly.js');
  if(scope.alive())renderAssembly(scope);
 });
 subview('guide','組立説明書',async()=> (await import('./trial-guide.js')).guidePane);
 installPractice(desk);
 subview('backup','バックアップ',async()=> (await import('./trial-backup-view.js')).backupPane);
 register('settings','表示と操作',({view,status})=>{
  const enabled=input('checkbox','',{checked:!!ribbon.enabled});
  enabled.onchange=()=>{ribbon.set(enabled.checked);status(enabled.checked?'選択に応じて並べ替えます。':'標準の並びに戻しました。');};
  view.append(heading('ツールバーのおすすめ','よく使うコマンドを左側に寄せます。すべての機能は「全コマンド」からも選べます。'),
   card(field('選択や使用頻度に合わせて並べる',enabled),el('p','面では押し出しや穴あけ、辺ではフィレットや面取り、複数の部品では結合や接合を優先します。'),
    row(button('使用回数をリセット',()=>{ribbon.reset();status('このブラウザーの使用回数をリセットしました。');}))),
   note('使用回数はこのブラウザーにだけ記録します。コマンドの段数とサイズは画面上部で変更できます。'));
 });
 return desk;
}
