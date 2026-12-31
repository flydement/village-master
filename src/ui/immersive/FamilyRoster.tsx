import { useEffect, useRef, useState } from 'react';
import type { GameState } from '../../engine/types';
import { householdPersons, HOUSEHOLD_PERSON_BY_ID, ageAt, ageGroup, occupationAt, presenceAt, PRESENCE_LABEL, canMeet, nextReturn, leftBehind, familyTags } from '../../data/householdMembers';
import { Portrait } from '../adapters';
import { DialoguePanel } from './DialoguePanel';
import { monthLabel } from '../engine';

const marital = {married:'已婚',unmarried:'未婚',widowed:'丧偶',divorced:'离异',unspecified:'未登记'};
export function FamilyRoster({ familyId, gs, initialPersonId }: {familyId:string;gs:GameState;initialPersonId?:string}) {
 const people=householdPersons(familyId); const [selected,setSelected]=useState<string|null>(initialPersonId ?? familyId);
 const detail=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(selected&&selected!==familyId)detail.current?.scrollIntoView({block:'nearest'});},[selected,familyId]);
 const active=people.find(p=>p.id===selected);
 const present=people.filter(p=>canMeet(p,gs)).length;
 const children=active?people.filter(p=>p.parents.includes(active.id)):[];
 return <section className="fam-sec family-roster">
  <h3>家庭成员 <small>{people.length} 人 · 本月可见 {present} 人</small></h3>
  <div className="tags">{familyTags(familyId,gs.month).map(t=><span key={t} className="tag">{t}</span>)}</div>
  <div className="roster-grid">{people.map(p=>{const where=presenceAt(p,gs),available=canMeet(p,gs);return <button type="button" className={`roster-person${active?.id===p.id?' active':''}`} key={p.id} onClick={()=>setSelected(p.id)} aria-pressed={active?.id===p.id}><Portrait id={p.id} size={64}/><span><b>{p.name}</b><small>{ageAt(p,gs.month)} 岁 · {p.relation}</small><small>{occupationAt(p,gs.month)}</small><em className={available?'resident-here':'resident-away'}>{PRESENCE_LABEL[where]}</em>{leftBehind(p,gs.month)&&<small>留守儿童 · {leftBehind(p,gs.month)}</small>}</span></button>})}</div>
  {active&&<div ref={detail} className="roster-detail" aria-label={`${active.name}档案`}>
   <h4>{active.name} · 个人档案 <button type="button" className="btn small" onClick={()=>setSelected(null)}>收起</button></h4>
   <p>{ageGroup(active,gs.month)} · {active.gender==='f'?'女':'男'} · {ageAt(active,gs.month)} 岁{ageAt(active,gs.month)>=18&&` · ${active.marriage==='widowed'?(active.gender==='f'?'丧偶（寡妇）':'丧偶（鳏夫）'):marital[active.marriage]}`} · {occupationAt(active,gs.month)}</p>
   <p>{PRESENCE_LABEL[presenceAt(active,gs)]}{nextReturn(active,gs)!==null&&`；预计 ${monthLabel(nextReturn(active,gs)!)} 返家`}</p>
   {active.partner&&<p>配偶：<button className="roster-relation" onClick={()=>setSelected(active.partner!)}>{HOUSEHOLD_PERSON_BY_ID[active.partner]?.name}</button></p>}
   {active.parents.length>0&&<p>父母：{active.parents.map(id=><button key={id} className="roster-relation" onClick={()=>setSelected(id)}>{HOUSEHOLD_PERSON_BY_ID[id]?.name}</button>)}</p>}
   {children.length>0&&<p>子女：{children.map(p=><button key={p.id} className="roster-relation" onClick={()=>setSelected(p.id)}>{p.name}</button>)}</p>}
   {leftBehind(active,gs.month)&&<div className="roster-away-note"><b>留守儿童 · {leftBehind(active,gs.month)}</b>{active.parents.map(id=>HOUSEHOLD_PERSON_BY_ID[id]).filter(Boolean).map(parent=><p key={parent.id}>{parent.name}：{PRESENCE_LABEL[presenceAt(parent,gs)]}{nextReturn(parent,gs)!==null&&`，预计${monthLabel(nextReturn(parent,gs)!)}回家`}</p>)}</div>}
   <p>{active.note}</p>
   {gs.personContacts?.[active.id]&&<p>个人往来：已交谈 {gs.personContacts[active.id].months} 个月</p>}
   {canMeet(active,gs)?<DialoguePanel key={active.id} id={active.id} gs={gs}/>:<p className="roster-away-note">本月不在村，家庭档案仍保留；返乡时可面对面交谈。</p>}
  </div>}
 </section>;
}
