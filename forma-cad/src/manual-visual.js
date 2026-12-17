import {manualFigure} from './manual-figures.js';
import {comparisons} from './manual-comparisons.js';
import {trials} from './manual-trials.js';

function make(tag,className,text){
 const e=document.createElement(tag);
 if(className)e.className=className;
 if(text)e.textContent=text;
 return e;
}
function image(size,alt,content){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','manual-figure');svg.setAttribute('viewBox','0 0 '+size);
 svg.setAttribute('role','img');svg.setAttribute('aria-label',alt);
 // Both SVG generators use only fixed examples and bounded numbers, never a model or user string.
 svg.innerHTML=content;
 return svg;
}
function compare({task,yes,no,draw}){
 const section=make('div','manual-compare');
 section.append(make('strong','',task));
 for(const ok of [true,false]){
  const title=ok?yes:no;
  const example=make('div',ok?'manual-good':'manual-bad');
  const label=make('p');
  label.append(make('b','',ok?'○':'×'),title);
  example.append(image('160 90',title,draw(ok)),label);
  section.append(example);
 }
 return section;
}
function slider({label,unit,min,max,step,start,draw}){
 const trial=make('div','manual-trial');
 const range=make('input'),output=make('output'),caption=make('p'),heading=make('div','manual-readout');
 const picture=image('360 124',label,'');
 const reset=make('button','manual-reset','例に戻す');reset.type='button';
 Object.assign(range,{type:'range',min,max,step,value:start});
 range.setAttribute('aria-label','図で試す　'+label);
 function refresh(){
  const value=range.valueAsNumber;
  const [svg,message]=draw(value);
  const measured=value===0&&label==='プル距離'?'オフ（0 mm）':String(value).replace('-','−')+(unit==='mm'?' ':'')+unit;
  range.setAttribute('aria-valuetext',measured);output.value=measured;
  picture.innerHTML=svg;picture.setAttribute('aria-label',message);
  caption.textContent=message;
 }
 heading.append(make('strong','',label),output,reset);
 reset.onclick=()=>{range.value=start;refresh();range.focus({preventScroll:true});};
 range.oninput=refresh;refresh();
 trial.append(heading,picture,range,caption,make('small','','図だけが変わります。作業中の数値や形は変わりません。'));
 return trial;
}

const lessonFigures={makeTray:'shell',makeTag:'start',makeHinge:'offsetHinge',makeCover:'snapLid',makeSlide:'slideLid',makeDial:'ratchet',makeScrew:'threadFit',makePrint:'printLayout'};
export function manualVisual(key){
 const base=manualFigure(lessonFigures[key]||key),pair=comparisons[key],trial=trials[key];
 if(!pair&&!trial)return base;
 const container=make('div','manual-visual'),switches=make('div','manual-switches'),content=make('div','manual-diagram');
 switches.setAttribute('role','group');switches.setAttribute('aria-label','図の切り替え');
 function add(name,id,view){
  const button=make('button','',name);
  button.type='button';button.dataset.manualVisual=id;
  let diagram;
  button.onclick=()=>{
   for(const b of switches.children)b.setAttribute('aria-pressed',String(b===button));
   diagram??=view();
   content.replaceChildren(diagram);
  };
  switches.append(button);
 }
 if(base)add('基本図','basic',()=>base);
 if(pair)add('○×で比較','compare',()=>compare(pair));
 if(trial)add('動かして試す','trial',()=>slider(trial));
 if(switches.childElementCount>1)container.append(switches);
 container.append(content);
 switches.firstElementChild.onclick();
 return container;
}
