const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(cmd,label,active=false,extra='')=>'<button type="button" data-extra="'+cmd+'" aria-pressed="'+active+'" '+extra+'>'+label+'</button>';
const group=content=>'<div class="og-row">'+content+'</div>';
const note=s=>'<p class="og-tip">'+s+'</p>';
const textField=(name,label,v,extra='')=>'<label>'+label+'<input type="number" step="any" data-opt="'+name+'" value="'+safe(v)+'" '+extra+'></label>';
const toggle=(name,label,on)=>'<label class="og-check"><input type="checkbox" data-opt="'+name+'" '+(on?'checked':'')+'>'+label+'</label>';
const range=(name,label,v,min,max,step,unit)=>'<label class="og-slider"><span>'+label+'<output data-unit="'+unit+'" data-out="'+name+'">'+v+unit+'</output></span><input type="range" data-opt="'+name+'" value="'+safe(v)+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
const select=(k,label,value,items)=>'<label>'+label+'<select data-opt="'+k+'">'+items.map(([key,n])=>'<option value="'+safe(key)+'" '+(String(value)===String(key)?'selected':'')+'>'+safe(n)+'</option>').join('')+'</select></label>';
const block=(title,html)=>'<section><b>'+title+'</b>'+html+'</section>';
const xy=(name,values)=>group(values.map((v,i)=>textField(name+i,'XYZ'[i],Math.round(v*1000)/1000)).join(''));
export function expander(t,id,label,content,initial=false){
 return '<details class="og-expander" data-og-open="'+id+'"'+((t.openBlocks?.[id]??initial)?' open':'')+'><summary>'+safe(label)+'</summary>'+content+'</details>';
}
export {safe,button,group,note,textField,toggle,range,select,block,xy};
