// Move existing controls without changing their values, listeners or form ownership.
export function ribFold(parent,title,nodes=[]){
 const d=document.createElement('details'),s=document.createElement('summary');s.textContent=title;d.append(s,...nodes.filter(Boolean));parent.append(d);return d;
}
export function ribStepUI(dialog,{labels,hints,panels,confirm,onAdvance,nextLabel,isBusy=()=>false}){
 const form=dialog.querySelector('form'),nav=document.createElement('nav'),heading=document.createElement('h3'),hint=document.createElement('p'),footer=dialog.querySelector('.editor-actions');
 nav.dataset.ribSteps='';nav.setAttribute('aria-label','補強リブの作業順');heading.dataset.ribStepTitle='';heading.tabIndex=-1;hint.dataset.ribStepHint='';
 const buttons=labels.map((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+' '+label;b.dataset.ribGo=String(i);b.onclick=()=>go(i);nav.append(b);return b;});
 const back=document.createElement('button'),next=document.createElement('button');back.type=next.type='button';back.textContent='戻る';back.dataset.ribBack='';next.dataset.ribNext='';back.onclick=()=>go(index-1);next.onclick=()=>advance();footer.insertBefore(back,confirm);footer.insertBefore(next,confirm);
 let index=0,advancing=false;panels.forEach((p,i)=>{p.dataset.ribStage=String(i);p.id=dialog.id+'-stage-'+i;p.setAttribute('aria-labelledby',dialog.id+'-step-title');buttons[i].setAttribute('aria-controls',p.id);});heading.id=dialog.id+'-step-title';
 const anchor=form.querySelector('.dialog-heading');if(anchor)anchor.after(nav,heading,hint);else form.prepend(nav,heading,hint);footer.before(...panels);
 function sync(){buttons.forEach((b,i)=>{b.disabled=false;if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});back.disabled=index===0;next.disabled=advancing||isBusy();next.hidden=index===labels.length-1;next.textContent=nextLabel?.(index)||'次へ：'+(labels[index+1]||'');confirm.hidden=index!==labels.length-1;}
 async function advance(){if(advancing||isBusy())return;advancing=true;sync();const at=index;try{if(await onAdvance?.(at)!==false&&dialog.open&&index===at)go(at+1);}catch(e){dialog.querySelector('[data-error]').textContent=e.message;}finally{advancing=false;sync();}}
 function go(value,focus=true){const previous=index;index=Math.max(0,Math.min(labels.length-1,value));dialog.dataset.ribStage=String(index);panels.forEach((p,i)=>p.hidden=i!==index);heading.textContent=(index+1)+' / '+labels.length+'　'+labels[index];hint.textContent=hints[index];sync();if(previous!==index)dialog.scrollTop=0;if(previous!==index)dialog.dispatchEvent(new CustomEvent('rib-step-change'));if(focus&&dialog.open)heading.focus({preventScroll:true});}
 function reveal(el){const p=el?.closest('[data-rib-stage]');if(p&&panels.includes(p))go(panels.indexOf(p));for(let a=el?.parentElement;a&&a!==dialog;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;}
 form.addEventListener('submit',e=>{if(index<labels.length-1){e.preventDefault();e.stopImmediatePropagation();void advance();}},true);form.addEventListener('invalid',e=>reveal(e.target),true);
 const style=document.createElement('style');style.textContent=`
 #${dialog.id} [hidden]{display:none!important}
 #${dialog.id} [data-rib-steps]{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:10px 0}
 #${dialog.id} [data-rib-steps] button{min-width:0;padding:9px 3px;font-size:12px;white-space:normal}
 #${dialog.id} [data-rib-steps] [aria-current=step]{background:#32bbd0;color:#10212d;font-weight:bold;border-color:#32bbd0}
 #${dialog.id} [data-rib-step-title]{font-size:16px;color:#9ae2ef;margin:12px 0 5px}
 #${dialog.id} [data-rib-step-hint]{margin:0 0 12px;color:#c3d5df}
 #${dialog.id} [data-rib-stage]{min-width:0}
 #${dialog.id} details{border:1px solid #425d70;border-radius:6px;padding:9px;margin:8px 0}
 #${dialog.id} summary{cursor:pointer;line-height:1.5}
 #${dialog.id} .editor-actions{flex-wrap:wrap;z-index:5}
 #${dialog.id} [data-rib-next]{background:#24697c;flex:2}
 #${dialog.id} [data-status]:empty,#${dialog.id} [data-error]:empty{display:none}
 #${dialog.id} label{min-width:0}
 #${dialog.id} select{max-width:100%}
 `;document.head.append(style);go(0,false);
 return {go,reveal,sync,reset:()=>go(0,false)};
}
