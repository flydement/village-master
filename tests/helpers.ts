import { newGame, chooseOption, currentEvent } from '../src/engine';
import type { GameState } from '../src/engine';

export const mk = (seed = 7, over: Partial<Parameters<typeof newGame>[0]> = {}) =>
  newGame({ seed, origin: 'local', difficulty: 'normal', chiefName: '老李', gender: 'm', ...over });

/** 清空队列后的干净月初 */
export function clear(s: GameState): GameState {
  let st = s;
  while (currentEvent(st)) st = chooseOption(st, 0).state;
  return st;
}
export const withState = (s: GameState, p: Partial<GameState>): GameState => ({ ...structuredClone(s), ...p });
