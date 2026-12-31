import { describe,it,expect } from 'vitest';
import { memberSpeech } from '../src/data/memberSpeech';
import { FAMILIES } from '../src/data/families';
import { HOUSEHOLD_PEOPLE, HOUSEHOLD_PERSON_BY_ID, householdPersons, ageAt, occupationAt, ageGroup, presenceAt, canMeet, nextReturn, leftBehind, familyTags, rosterStats } from '../src/data/householdMembers';
import { PLACES, placePeople } from '../src/ui/immersive/places';
import { getDialogue } from '../src/ui/immersive/dialogue';
import { recordContact } from '../src/ui/immersive/personContacts';
import { serialize, deserialize } from '../src/engine';
import { existsSync, readFileSync } from 'node:fs';
import { mk } from './helpers';

describe('individual household members and seasonal homecomings',()=>{
 it('keeps 35 existing house IDs and original 114 count, plus individually registered kin',()=>{
  expect(HOUSEHOLD_PEOPLE.length).toBe(127);expect(new Set(HOUSEHOLD_PEOPLE.map(p=>p.id)).size).toBe(127);expect(HOUSEHOLD_PEOPLE.filter(p=>p.original).length).toBe(114);
  for(const f of FAMILIES){const members=householdPersons(f.id);expect(members[0].id).toBe(f.id);expect(members.filter(p=>p.original).length,f.id).toBe(f.members);}
  for(const p of HOUSEHOLD_PEOPLE){for(const id of p.parents)expect(HOUSEHOLD_PERSON_BY_ID[id].familyId).toBe(p.familyId);if(p.partner)expect(HOUSEHOLD_PERSON_BY_ID[p.partner].partner).toBe(p.id);}
 });
 it('all four age groups and family types occur; children age across the five years',()=>{
  const gs=mk();const counts=rosterStats(gs);expect(counts.children).toBeGreaterThan(0);expect(counts.youth).toBeGreaterThan(0);expect(counts.middle).toBeGreaterThan(0);expect(counts.elder).toBeGreaterThan(0);expect(counts.children+counts.youth+counts.middle+counts.elder).toBe(counts.total);
  const newborn=HOUSEHOLD_PERSON_BY_ID['chen_jinbao-m2'];expect(ageAt(newborn,49)).toBe(4);expect(occupationAt(newborn,49)).toBe('学龄前儿童');expect(ageGroup(newborn,49)).toBe('儿童少年');
  expect(familyTags('chen_guiying',1)).toContain('寡妇户');expect(familyTags('li_laogen',1)).toContain('鳏夫户');expect(familyTags('chen_laoer',1)).toContain('夫妻家庭');expect(familyTags('lin_ermei',1)).toContain('单亲家庭');expect(familyTags('chen_xiuzhi',1)).toContain('留守儿童家庭');expect(familyTags('chen_xiuzhi',1)).toContain('隔代照护');expect(familyTags('li_laogen',1)).toContain('空巢老人家庭');
  expect(leftBehind(HOUSEHOLD_PERSON_BY_ID['chen_xiuzhi-m1'],1)).toBe('双亲外出');expect(leftBehind(HOUSEHOLD_PERSON_BY_ID['lin_qiaoyun-m2'],1)).toBe('一方外出');
 });
 it('workers and students return by month, are absent off-season and keep identity',()=>{
  const gs=mk();const worker=HOUSEHOLD_PERSON_BY_ID['chen_xiuzhi-m2'];const student=HOUSEHOLD_PERSON_BY_ID['lanjie-m2'];
  expect(presenceAt(worker,gs)).toBe('returned');gs.month=5;expect(presenceAt(worker,gs)).toBe('awayWork');expect(nextReturn(worker,gs)).toBe(10);expect(nextReturn(student,gs)).toBe(7);
  const ids=PLACES.flatMap(p=>placePeople(p,gs));expect(ids).not.toContain(worker.id);expect(ids).not.toContain(student.id);expect(getDialogue(gs,worker.id)).toBeNull();expect(householdPersons(worker.familyId)).toContain(worker);
  gs.month=7;expect(presenceAt(student,gs)).toBe('returned');expect(PLACES.flatMap(p=>placePeople(p,gs))).toContain(student.id);gs.month=10;expect(presenceAt(worker,gs)).toBe('returned');expect(PLACES.flatMap(p=>placePeople(p,gs))).toContain(worker.id);expect(getDialogue(gs,worker.id)?.name).toBe(worker.name);
  gs.families.find(f=>f.id===worker.familyId)!.moved=true;expect(canMeet(worker,gs)).toBe(false);expect(nextReturn(worker,gs)).toBeNull();
 });
 it('individual acquaintances are separate, once per month, and migrate old saves without changing money/population',()=>{
  const gs=mk();delete gs.personContacts;const old=deserialize(serialize(gs))!;expect(old.personContacts).toEqual({});
  const a='chen_laoer-m1',b='chen_laoer-m2';const first=recordContact(old,a);expect(recordContact(first,a)).toBe(first);expect(first.personContacts?.[a].months).toBe(1);const second=recordContact(first,b);expect(Object.keys(second.personContacts!)).toHaveLength(2);expect(second.residents).toBe(old.residents);expect(second.cash).toBe(old.cash);expect(second.energy).toBe(old.energy);expect(deserialize(serialize(second))?.personContacts).toEqual(second.personContacts);second.month=3;expect(recordContact(second,a).personContacts?.[a].months).toBe(2);
  expect(recordContact(second,'chen_xiuzhi-m2')).toBe(second);expect(recordContact(second,'fake')).toBe(second);
 });
 it('new members have separate portraits and distinct lore; infants do not get fake dialogue',()=>{
  const gs=mk();const unique=new Set<string>();const greetings=new Set<string>();
  for(const p of HOUSEHOLD_PEOPLE.filter(p=>p.id!==p.familyId)){const path=`public/immersive/portraits/${p.id}.webp`;expect(existsSync(path),p.id).toBe(true);unique.add(readFileSync(path).toString('base64'));const scene=getDialogue(gs,p.id);expect(scene?.name).toBe(p.name);expect(scene?.topics.length).toBe(p.age<3?0:4);greetings.add(scene!.opening);}
  expect(unique.size).toBe(92);expect(greetings.size).toBe(92);expect(Object.keys(memberSpeech).sort()).toEqual(HOUSEHOLD_PEOPLE.filter(p=>p.id!==p.familyId).map(p=>p.id).sort());expect(new Set(Object.values(memberSpeech)).size).toBe(92);
 });
});
