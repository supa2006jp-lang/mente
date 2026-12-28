// Lightweight saves may expand to hundreds of MB. Buffer small documents
// for the native parser. For large documents keep one block and one open
// literal, decoding runs of mesh numbers with the native JSON grammar.
export function projectJsonStream(threshold=2*1024*1024){
 const root={state:'value'},stack=[root];
 let buffer='',split=false,pending=[],quoted=false,escaped=false;
 const numberEnd=/[^0-9eE+., \r\n\t-]/g;
 const scalarEnd=/[,\]} \r\n\t]/g,nonSpace=/[^ \r\n\t]/g;
 const invalid=()=>{throw new SyntaxError('Invalid project JSON');};
 function append(value){
  const f=stack.at(-1);
  if(f===root)f.value=value;
  else if(f.array)f.value.push(value);
  else if(f.key==='__proto__'){
   // Like JSON.parse, this must create a data property on the object.
   Object.defineProperty(f.value,f.key,{value,enumerable:true,configurable:true,writable:true});
  }else f.value[f.key]=value;
  f.state='after';
 }
 function literal(){
  const text=pending.length===1?pending[0]:pending.join('');
  const value=JSON.parse(text);
  pending=[];
  const f=stack.at(-1);
  if(f.state==='key'||f.state==='firstKey'){f.key=value;f.state='colon';}
  else append(value);
 }
 function scan(text,final=false){
  let i=0,skipTo=0,close=-1;
  while(i<text.length){
   if(quoted){
    const start=i;
    // BREP strings contain many escaped newlines. Only quotes and the
    // end of a block require checking the preceding run of backslashes.
    for(;;){
     const quote=text.indexOf('"',i);
     const end=quote<0?text.length:quote;
     let j=end;
     while(j>i&&text.charCodeAt(j-1)===92)j--;
     const carry=j===start&&escaped?1:0;
     escaped=(end-j+carry)%2===1;
     if(quote<0){pending.push(text.slice(start));return;}
     i=quote+1;
     if(!escaped)break;
     escaped=false;
    }
    pending.push(text.slice(start,i));quoted=false;literal();continue;
   }
   if(pending.length){
    scalarEnd.lastIndex=i;
    const end=scalarEnd.exec(text)?.index;
    if(end===undefined){pending.push(text.slice(i));return;}
    pending.push(text.slice(i,end));i=end;literal();continue;
   }
   nonSpace.lastIndex=i;
   const token=nonSpace.exec(text);
   if(!token)return;
   i=token.index;
   const ch=text[i],f=stack.at(-1);
   if(ch===']'||ch==='}'){
    if(f===root||f.array!==(ch===']')||!['firstKey','first','after'].includes(f.state))invalid();
    stack.pop();i++;continue;
   }
   if(f.state==='after'){
    if(ch!==','||f===root)invalid();
    f.state=f.array?'value':'key';i++;continue;
   }
   if(f.state==='colon'){
    if(ch!==':')invalid();
    f.state='value';i++;continue;
   }
   if(ch==='"'){pending.push(ch);quoted=true;i++;continue;}
   if(f.state==='key'||f.state==='firstKey')invalid();
   // Most mesh arrays fit within one block. Parse their final storage
   // directly instead of first decoding all numbers into a second array.
   if(ch==='['&&i>=skipTo){
    const first=text[i+1];
    if(first==='-'||first>='0'&&first<='9'||first==='{'){
     if(close<i)close=text.indexOf(']',i+1);
     if(close<0){
      // Keep a partial tail for native parsing on the next block.
      // Make progress even for one array larger than a block.
      if(!final&&i>=text.length/3)return text.slice(i);
      skipTo=text.length;
     }
     else if(close-i>=128){
      const block=text.slice(i,close+1);
      if(!block.includes('[',1)){
       // A ']' inside a JSON string can end this slice too early.
       let array;
       try{array=JSON.parse(block);}catch{skipTo=close+1;}
       if(array){append(array);i=close+1;continue;}
      }
     }
    }
   }
   if(ch==='{'||ch==='['){
    const array=ch==='[',value=array?[]:{};
    append(value);stack.push({value,array,state:array?'first':'firstKey'});i++;continue;
   }
   if(f.array&&(ch==='-'||ch>='0'&&ch<='9')){
    numberEnd.lastIndex=i;
    const stop=numberEnd.exec(text)?.index??text.length;
    // Leave the separator and final (possibly incomplete) token to the
    // normal parser. Never silently accept a trailing comma or empty slot.
    if(stop-i>=128){
     const last=text.lastIndexOf(',',stop-1);
     if(last>i){
      const values=JSON.parse('['+text.slice(i,last)+']');
      for(const value of values)f.value.push(value);
      f.state='after';i=last;continue;
     }
    }
   }
   scalarEnd.lastIndex=i;
   const end=scalarEnd.exec(text)?.index;
   if(end===undefined){pending.push(text.slice(i));return;}
   if(end===i)invalid();
   pending.push(text.slice(i,end));i=end;literal();
  }
 }
 return {
  push(text){
   buffer+=text;
   if(buffer.length>=threshold){split=true;buffer=scan(buffer)||'';}
  },
  finish(){
   if(!split)return JSON.parse(buffer);
   scan(buffer,true);buffer='';
   if(quoted)invalid();
   if(pending.length)literal();
   if(stack.length!==1||root.state!=='after')invalid();
   return root.value;
  }
 };
}
