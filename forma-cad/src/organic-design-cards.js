import {wardrobe} from './organic-wardrobe.js';

// Illustrations on the catalogue swatches are intentionally independent
// of the current model; selecting one always rebuilds the actual 3-D surface.
const ink='#245457',cream='#ffe0aa',peach='#e79e65',pink='#db7478',teal='#78c8b9',paper='#fcf7da';
const path=(d,fill=cream)=>'<path d="'+d+'" fill="'+fill+'"/>';
const oval=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const half=art=>art+'<g transform="translate(72 0) scale(-1 1)">'+art+'</g>';
const face=oval(36,33,22,16,cream)+half(oval(28,32,1.75,2.25,ink))+
 path('M33 36Q36 34 39 36L36 39Z',ink)+path('M30 39Q33 43 36 39Q39 43 42 39','none');
const tail=(shape,w)=>'<g fill="none" stroke-width="'+w+'"><path d="'+shape+'"/></g><g fill="none" stroke="'+peach+'" stroke-width="'+(w-3)+'"><path d="'+shape+'"/></g>';
const icons={
 round:half(oval(20,19,9,9,peach)+oval(20,19,5.5,5.5,pink))+face,
 cat:half(path('M15 28L16 5Q27 9 32 21Z',peach)+path('M19 22L20 11L26 20Z',pink))+face,
 long:half(oval(25,17,6.5,15,cream)+oval(25,16,3,10,pink))+face,
 lop:face+half(path('M21 22 Q20 40 11 43 Q4 19 17 18Z',peach)),
 bob:oval(35,30,16,16,cream),
 curl:tail('M17 45Q16 8 38 10C64 9 58 42 39 37Q27 34 37 25',12),
 plume:path('M11 45C7 24 30 16 39 17Q54 15 57 4C68 38 41 45 27 41Z',peach)+path('M37 17L44 23L51 19L58 25Q63 16 57 4Q54 14 37 17',paper),
 sway:tail('M15 43C55 48 65 4 38 10',11),
 one:face+path('M30 20L36 2L42 20Q36 23 30 20Z',paper)+path('M33 14L39 11','none'),
 two:half(path('M16 3Q13 22 22 26L30 22Q21 17 16 3Z',paper))+face,
 leaf:half(path('M34 43Q11 48 9 9Q30 10 34 43Z',teal)+path('M17 21L30 40','none')),
 flight:half(path('M36 43Q26 45 16 35L22 34L10 28L15 27Q3 20 3 7Q26 15 36 35Z',teal)),
 cap:face+path('M12 22C8 11 34 4 48 10Q57 14 58 21Q37 16 12 22Z',teal)+oval(34,8,3,2,teal)+oval(36,21,15,3,teal),
 silk:face+path('M22 21L21 3H51L50 21Z',ink)+path('M22 15H50V20H22Z',pink)+oval(36,21,23,3,ink),
 neck:half(path('M36 28Q13 4 12 15Q7 27 12 41Q15 49 36 28Z',pink))+oval(36,28,7,8,peach),
 head:face+'<g transform="translate(46 13) rotate(17)">'+path('M0 0L-12 -7V8L0 0L11 8V-7Z',pink)+oval(0,0,4,4,pink)+'</g>',
 board:path('M34 13H38V49H34Z',peach)+path('M11 8H61V34H11Z',paper)+path('M20 17H51M27 25H44','none'),
 heart:path('M36 45C-9 16 27 -3 36 16C45 -3 81 16 36 45Z',pink),
 flower:path('M36 24V49M36 42Q18 45 19 34Q29 29 36 42Z',teal)+Array.from({length:5},(_,i)=>'<g transform="rotate('+(72*i)+' 36 20)">'+oval(36,10,7,7,pink)+'</g>').join('')+oval(36,20,6,6,cream)
};
export function catalogue(s,k,label){
 const group=wardrobe[k],active=s.outfit?.[k]||Object.keys(group)[0];
 return '<fieldset class="od-tiles"><legend>'+label+'</legend><div>'+
  Object.entries(group).map(([v,title])=>'<button type="button" data-outfit="'+k+':'+v+'" aria-pressed="'+(active===v)+'">'+
  '<svg aria-hidden="true" viewBox="0 0 72 52" stroke="'+ink+'" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+
  (icons[v]||'<circle cx="36" cy="26" r="13" fill="none" stroke="#749190"/><path d="M27 35L45 17" stroke="#749190"/>')+'</svg>'+title+'</button>').join('')+'</div></fieldset>';
}
