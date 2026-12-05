import {RibGcodeReader} from './reinforcement-rib-gcode.js';
self.onmessage=async({data:{file,options}})=>{try{
 if(file.size>256*1024*1024)throw Error('G-codeは256 MBまでです。');
 if(/\.bgcode$/i.test(file.name))throw Error('バイナリG-codeには対応していません。通常の.gcodeを選んでください。');
 const reader=new RibGcodeReader(options),stream=file.stream().getReader(),decoder=new TextDecoder(),start=performance.now();let tail='',bytes=0,last=start;
 while(true){const {value,done}=await stream.read();if(done)break;bytes+=value.length;const text=tail+decoder.decode(value,{stream:true});if(text.includes('\0'))throw Error('バイナリ形式は読み込めません。通常のG-codeを選んでください。');const rows=text.split(/\r?\n/);tail=rows.pop();for(const line of rows)reader.line(line);if(tail.length>16384)throw Error('G-codeの行が長すぎます。');if(performance.now()-last>400){self.postMessage({progress:bytes/file.size});last=performance.now();}}
 tail+=decoder.decode();if(tail)reader.line(tail);self.postMessage({result:reader.finish(),milliseconds:performance.now()-start});
 }catch(e){self.postMessage({error:e.message});}};
