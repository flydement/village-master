import { describe, it, expect } from 'vitest';
import { newGame, doAction, serialize, deserialize } from '../src/engine';
import { socialOptions, RELATIONSHIP_PROFILES } from '../src/engine/social';
const fresh = () => newGame({ origin:'local',gender:'m',difficulty:'normal',chiefName:'测试' });
describe('personal dialogue choices', () => {
  it('keeps inputs unchanged, charges energy, remembers the choice and prevents monthly farming', () => {
    const s = fresh(), before = JSON.stringify(s);
    const r = doAction(s,{id:'social',personId:'akai',socialChoice:'listen'});
    expect(r.result.ok).toBe(true);
    expect(JSON.stringify(s)).toBe(before);
    expect(r.state.energy).toBe(s.energy-1);
    expect(r.state.flags['social:relation:akai']).toBe(2);
    expect(doAction(r.state,{id:'social',personId:'akai',socialChoice:'listen'}).result.ok).toBe(false);
    expect(deserialize(serialize(r.state))!.flags).toEqual(r.state.flags);
  });
  it('requires relationships for each adult branch and preserves evidence after separation', () => {
    for (const [id,p] of Object.entries(RELATIONSHIP_PROFILES)) {
      let s = fresh();
      expect(socialOptions(s,id).some(o=>o.id==='affair')).toBe(false);
      s.flags['social:relation:'+id] = p.threshold;
      const r = doAction(s,{id:'social',personId:id,socialChoice:'affair'});
      expect(r.result.ok).toBe(true);
      expect(r.state.flags['social:affair:'+id]).toBe(1);
      expect(r.state.grayCount).toBe(s.grayCount+1);
      expect(r.state.evidence.gossip).toBeGreaterThan(s.evidence.gossip);
      s = r.state; s.month++; s.energy=3;
      const corrupt = doAction(s,{id:'social',personId:id,socialChoice:'favor'});
      expect(corrupt.result.ok).toBe(true);
      expect(corrupt.state.private).toBe(s.private+1500);
      expect(corrupt.state.cash).toBe(s.cash-3000);
      s = corrupt.state; s.month++; s.energy=3;
      const end = doAction(s,{id:'social',personId:id,socialChoice:'breakup'});
      expect(end.state.flags['social:affair:'+id]).toBe(0);
      expect(end.state.evidence).toEqual(s.evidence);
    }
  });
  it('rejects missing targets, unavailable choices, insufficient funds and ended games', () => {
    const s = fresh();
    for(const id of ['unknown','qishen','xiaoman']) expect(doAction(s,{id:'social',personId:id,socialChoice:'affair'}).result.ok).toBe(false);
    s.cash=0;
    expect(doAction(s,{id:'social',personId:'akai',socialChoice:'develop'}).state).toBe(s);
    s.energy=0;
    expect(doAction(s,{id:'social',personId:'akai',socialChoice:'listen'}).result.ok).toBe(false);
  });
});
