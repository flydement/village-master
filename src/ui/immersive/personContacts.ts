import type { GameState } from '../../engine/types';
import { HOUSEHOLD_PERSON_BY_ID, canMeet } from '../../data/householdMembers';
import { PEOPLE } from '../../data/people';
const named=new Set(PEOPLE.filter(p=>p.id!=='chief').map(p=>p.id));
export function recordContact(gs:GameState,id:string):GameState {
 const p=HOUSEHOLD_PERSON_BY_ID[id];
 if(p?(!gs.families.some(f=>f.id===p.familyId)||!canMeet(p,gs)):!named.has(id))return gs;
 const old=gs.personContacts?.[id];if(old?.lastMonth===gs.month)return gs;
 return {...gs,personContacts:{...gs.personContacts,[id]:{months:(old?.months??0)+1,lastMonth:gs.month}}};
}
