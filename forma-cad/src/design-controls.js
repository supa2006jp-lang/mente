export function el(tag,text,cls){
 const e=document.createElement(tag);
 if(text!==undefined&&text!==null)e.textContent=text;
 if(cls)e.className=cls;
 return e;
}
export function group(cls,...items){const e=el('div',null,cls);e.append(...items);return e;}
export const row=(...items)=>group('dd-row',...items);
export const stack=(...items)=>group('dd-stack',...items);
export const card=(...items)=>group('dd-stack dd-card',...items);
export const note=(text,warn=false)=>el('div',text,warn?'dd-warn':'dd-note');
export function button(label,run,cls=''){
 const b=el('button',label,cls);b.type='button';b.onclick=run;return b;
}
export function field(label,input){const e=el('label',label);e.append(input);return e;}
export function select(choices,value){
 const e=el('select');
 for(const [id,name] of choices)e.add(new Option(name,id));
 if(value!=null&&choices.some(([id])=>String(id)===String(value)))e.value=value;
 return e;
}
export function input(type,value,attributes={}){
 const e=el('input');e.type=type;e.value=value;Object.assign(e,attributes);return e;
}
export function table(headers,rows){
 const t=el('table'),h=t.createTHead().insertRow(),body=t.createTBody();
 for(const name of headers)h.append(el('th',name));
 for(const r of rows){const tr=body.insertRow();for(const item of r)tr.insertCell().append(item??'');}
 return t;
}
export function heading(title,body){return stack(el('h3',title),el('p',body));}

