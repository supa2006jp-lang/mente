export function retainedRibContact(contacts,choices){
 for(const choice of choices.filter(Boolean)){const matches=contacts.filter(c=>c.target===choice.target&&(c.plate??0)===(choice.plate??0)&&c.side===choice.side&&(c.sourceDirection??0)===(choice.sourceDirection??0)&&Math.abs(c.localHeight-choice.localHeight)<.025);if(matches.length)return matches.sort((a,b)=>Math.abs((a.tangent??0)-(choice.tangent??0))-Math.abs((b.tangent??0)-(choice.tangent??0)))[0];}
 return null;
}
