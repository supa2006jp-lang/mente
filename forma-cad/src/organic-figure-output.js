import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';
import {packColor3mf} from './color-3mf.js';
import {binaryTriangles} from './stl-binary.js';
import {readPrintProfile} from './project-session.js';
import {castFigure} from './organic-statue.js';
import {reviewPrint,orientFigure} from './organic-figure-cost.js';
import {figurePlates} from './organic-figure-layout.js';

export function figureOutput(units,{format='3mf',profile,support=true,filamentOrder,colors,side='base'}={},progress=()=>{}){
 if(!['stl','3mf'].includes(format))throw Error('出力形式を選び直してください。');
 const color=format==='3mf',files={},manifest=[];
 // Boolean operations may change triangle order, especially when the
 // head is separate. Retain the user's swatch order for colours in use.
 const used=new Set(color?units.flatMap(u=>[...new Set(u.colors)]):[]);
 const palette=[...new Set([...(filamentOrder||colors||[]),...used])].filter(c=>used.has(c));
 const printProfile=readPrintProfile(profile);
 if(color&&(!palette.length||palette.length>4||palette.some(c=>!/^#[0-9a-f]{6}$/i.test(c))))throw Error('フィギュアの色を1〜4色で指定してください。');
 const base='FORMA-'+(units.length===1?'固定':'部分可動')+'フィギュア';
 const plates=figurePlates(orientFigure(units,side),palette.length>1),numbers=new Map(units.map((u,i)=>[u.key,i+1]));
 let number=0;
 for(const sheet of plates){
  const id=String(++number).padStart(2,'0');
  const parts=sheet.map(u=>({...u,name:String(numbers.get(u.key)).padStart(2,'0')+' '+u.name}));
  const colors=palette.filter(c=>sheet.some(b=>b.colors.includes(c)));
  progress('印刷プレートを作成中　'+number+' / '+plates.length);
  const name=plates.length>1?'Plate-'+id:base;
  files[name+'.'+format]=color?packColor3mf(parts,{bambuA1Mini:true,filamentOrder:colors,
   printProfile,figureSupports:!!support}).data:new Uint8Array(binaryTriangles(parts).buffer);
  manifest.push({plate:number,side,colors,units:parts.map(({key,name,parent,instances,rotation,translation})=>({key,name,parent,instances,rotation,translation}))});
 }
 if(plates.length>1){
  files['Assembly.json']=strToU8(JSON.stringify({units:'mm',plates:manifest},null,2));
  files['Readme.txt']=strToU8('\ufeff各プレートを1枚ずつ原寸で印刷してください。\r\n'+manifest.map(p=>'Plate-'+String(p.plate).padStart(2,'0')+'　'+p.units.map(a=>a.name).join('、')+(color?'　'+p.colors.join(' / '):'')).join('\r\n')+
   '\r\n\r\n球を同じ関節の受けに差し込みます。\r\n'+units.filter(a=>a.parent).map(a=>a.name+' → '+units.find(b=>b.key===a.parent)?.name).join('\r\n'));
 }
 const data=plates.length===1?Object.values(files)[0]:zipSync(files,{level:0});
 return {data,name:base+(plates.length>1?'.zip':'.'+format),manifest,palette};
}

export async function makeFigure(parts,pose,options,progress){
 const {separate,format,colors}=options;
 const units=await castFigure(parts,pose,{separate,colors:format==='3mf'||format==='review'?colors:null},progress);
 if(format==='review')return reviewPrint(units,options,progress);
 return figureOutput(units,options,progress);
}
