import {definitionsFromRows} from './dimension-rules.js';
import {namedDimensionBinding,linkedDimensionFields} from './named-dimensions.js';
export function dimensionUsage(rows,features=[]){
 const {values,rules}=definitionsFromRows(rows),usage=Object.fromEntries(Object.keys(values).map(name=>[name,[]]));
 for(const [name,expression]of Object.entries(rules))for(const dependency of namedDimensionBinding(expression,values)?.names||[])usage[dependency].push({kind:'rule',name,expression});
 for(const f of features)for(const field of linkedDimensionFields(f)){const expression=f.dimensionLinks?.[field.key];if(typeof expression!=='string')continue;for(const name of namedDimensionBinding(expression,values)?.names||[])usage[name].push({kind:'feature',id:f.id,name:f.name||f.id,field:field.key,expression});}
 return {values,rules,usage};
}
