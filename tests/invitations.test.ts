import { expect, it } from 'vitest';
import { newGame, doAction, serialize, deserialize, endMonth } from '../src/engine';
import { invitations, history, type Reply } from '../src/engine/invitations';
import type { GameState } from '../src/engine';

const fresh = () => newGame({origin:'local', gender:'f', chiefName:'测试', difficulty:'normal', seed:11});
function respond(s:GameState, invitationId:string, reply:Reply) {
  return doAction(s,{id:'invitation',invitationId,reply});
}
function advance(s:GameState) {
  return endMonth({...s, queue:[]}).state;
}
it.each(invitations)('$title 只结算一次，读档后次月追讨', inv => {
  const s = fresh();
  s.month = inv.month;
  expect(respond(s,inv.id,'comply').state).toBe(s);
  const accepted = respond(s,inv.id,'accept').state;
  expect(accepted.energy).toBe(s.energy-1);
  expect(accepted.grayCount).toBe(1);
  expect(accepted.private-s.private).toBe(inv.reward.private ?? 0);
  expect(accepted.evidence.witness).toBeGreaterThan(0);
  expect(respond(accepted,inv.id,'accept').state).toBe(accepted);
  const due = advance(deserialize(serialize(accepted))!);
  expect(history(due,inv).due).toBe(true);
  expect(respond({...due,cash:0},inv.id,'comply').result.ok).toBe(false);
  const paid = respond(due,inv.id,'comply').state;
  expect(paid.cash).toBe(due.cash-inv.loss);
  expect(respond(paid,inv.id,'comply').state).toBe(paid);
  const disclosed = respond(due,inv.id,'disclose').state;
  expect(disclosed.cash).toBe(due.cash);
  expect(disclosed.evidence).toEqual(due.evidence);
  expect(history(advance(due),inv).reply).toBe('ignored');
});
it('拒绝和报备不留违纪记录，未开放、无精力和任期末不能接受',()=>{
  const s=fresh();
  for(const reply of ['decline','report'] as const){
    const r=respond(s,'inn',reply);
    expect(r.result.ok).toBe(true);
    expect(r.state.grayCount).toBe(0);
    expect(history(advance(r.state),invitations[1]).pending).toBe(false);
  }
  expect(respond(s,'job','accept').state).toBe(s);
  expect(respond({...s,energy:0},'inn','accept').result.ok).toBe(false);
  expect(respond({...s,month:60},'inn','accept').result.ok).toBe(false);
  expect(respond(s,'inn','ignored').result.ok).toBe(false);
});
