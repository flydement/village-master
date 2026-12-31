import type { GameState } from '../engine/types';

export function pendingFamilies(gs: GameState) {
  return gs.families.flatMap(f => {
    const requests = f.open.filter(o => o.age >= 1).sort((a, b) => b.age - a.age);
    return requests.length ? [{ id: f.id, requests }] : [];
  }).sort((a,b) => b.requests[0].age - a.requests[0].age);
}
