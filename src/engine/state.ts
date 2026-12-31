import type { GameState } from './types';
import { C, SAVE_VERSION } from './consts';
import { D } from './data';
import { refreshOffers } from './invest';
import { drawMonthEvents } from './events';

export interface NewGameOptions {
  seed?: number;
  origin: GameState['origin'];
  difficulty: GameState['difficulty'];
  chiefName: string;
  gender: GameState['gender'];
}

export function blankState(o: NewGameOptions): GameState {
  const seed = (o.seed ?? Math.floor(Math.random() * 2 ** 31)) | 0;
  const s: GameState = {
    version: SAVE_VERSION,
    seed,
    rng: seed ^ 0x9e3779b9,
    month: 1,
    difficulty: o.difficulty,
    origin: o.origin,
    chiefName: o.chiefName,
    gender: o.gender,
    cash: C.START_CASH,
    debt: 0,
    trust: 50 + (o.origin === 'veteran' ? C.TRUST_VETERAN : 0),
    eval: 50,
    slip: 0,
    private: 0,
    savings: C.START_SAVINGS,
    energy: C.MAX_ENERGY,
    maxEnergy: C.MAX_ENERGY,
    favor: {
      town: o.origin === 'returnee' ? C.FAVOR_TOWN_RETURNEE : C.START_FAVOR,
      boss: C.START_FAVOR,
      clan: o.origin === 'local' ? C.FAVOR_CLAN_LOCAL : C.START_FAVOR,
    },
    exp: { mediate: o.origin === 'veteran' ? 10 : 0, invest: o.origin === 'returnee' ? 10 : 0, operate: o.origin === 'returnee' ? 5 : 0, admin: 0 },
    evidence: { physical: 0, witness: 0, gossip: 0 },
    residents: C.START_RESIDENTS,
    students: C.START_STUDENTS,
    weather: 'sunny',
    map: D().makeMap().map((t) => ({ ...t })),
    families: D().families.map((f) => ({
      id: f.id,
      mood: f.mood,
      house: f.house,
      members: f.members,
      open: [],
      grudge: 0,
      dibao: false,
      job: false,
      visited: 0,
      moved: false,
    })),
    personContacts: {},
    buildings: [],
    contracts: [],
    offers: [],
    dibaoQuota: C.DIBAO_QUOTA,
    jobQuota: C.JOB_QUOTA,
    queue: [],
    seen: [],
    delayed: [],
    flags: {},
    log: [],
    reports: [],
    years: [],
    grayCount: 0,
    silentMonths: 0,
    ending: null,
    investigation: 0,
  };
  return s;
}

/** 开局：建状态并抽第 1 月事件 */
export function newGame(o: NewGameOptions): GameState {
  const s = blankState(o);
  refreshOffers(s, D().investors);
  drawMonthEvents(s);
  s.log.push({ month: 1, kind: 'event', text: `${o.chiefName}当选柳溪村村主任。` });
  return s;
}
