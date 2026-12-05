import {sameRibContact} from './rib-contact-delete.js';
import {proposedRibContacts} from './rib-column-preview.js';

export function continuedRibSelection({before,after,reference,selected,action,plan}){
 if(!after||before.dialogId!==after.dialogId||after.current&&!after.current())return [];
 if(!['editContacts','batchMove','size','pasteColumn','spacing','count','pin','batchPin'].includes(action.type))return [];
 const expected=['pin','batchPin'].includes(action.type)?selected:proposedRibContacts(plan,reference);
 const rows=expected.map(c=>after.contacts.find(r=>r.ribFeatureId===reference.ribFeatureId&&sameRibContact(r,c)));
 // Never replace a missing selection with a neighbouring, unrelated contact.
 return rows.length&&rows.length<=264&&rows.every(Boolean)&&new Set(rows).size===rows.length?rows:[];
}
