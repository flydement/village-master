// UI 唯一的引擎入口。正式逻辑 = ../engine 的 API。
// 开发模式下，若引擎仍是桩（抛 'engine not implemented'）则逐函数回退到 devState 的假引擎；生产构建不回退。
import * as real from '../engine';
import * as d from './devState';

const FORCE_DEV = typeof location !== 'undefined' && new URLSearchParams(location.search).has('dev');
function wrap<A extends unknown[], R>(r: (...a: A) => R, f: (...a: A) => R): (...a: A) => R {
  return (...a: A): R => {
    if (FORCE_DEV) return f(...a);
    try {
      return r(...a);
    } catch (e) {
      if (import.meta.env.DEV && String(e).includes('engine not implemented')) return f(...a);
      throw e;
    }
  };
}
export const newGame = wrap(real.newGame, d.devNewGame);
export const currentEvent = wrap(real.currentEvent, d.devCurrentEvent);
export const chooseOption = wrap(real.chooseOption, d.devChoose);
export const optionEnabled = wrap(real.optionEnabled, d.devOptionEnabled);
export const actionDefs = wrap(real.actionDefs, d.devActionDefs);
export const checkAction = wrap(real.checkAction, d.devCheckAction);
export const doAction = wrap(real.doAction, d.devDoAction);
export const canBuild = wrap(real.canBuild, d.devCanBuild);
export const canEndMonth = wrap(real.canEndMonth, (s) => s.queue.length === 0);
export const endMonth = wrap(real.endMonth, d.devEndMonth);
export const checkEnding = wrap(real.checkEnding, d.devCheckEnding);
export const slipTier = wrap(real.slipTier, d.devSlipTier);
export const slipLabel = wrap(real.slipLabel, d.devSlipLabel);
export const rumor = wrap(real.rumor, d.devRumor);
export const season = wrap(real.season, d.devSeason);
export const monthLabel = wrap(real.monthLabel, d.devMonthLabel);
export const yearTheme = wrap(real.yearTheme, d.devYearTheme);
export const villageScores = wrap(real.villageScores, d.devScores);
export const serialize = wrap(real.serialize, (s) => JSON.stringify(s));
export const deserialize = wrap(real.deserialize, (raw) => {
  try { return JSON.parse(raw); } catch { return null; }
});
export const SAVE_KEY = real.SAVE_KEY;
export const isDevMock = FORCE_DEV;
