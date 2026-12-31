import type { Shortcut } from '../engine/shortcuts';
import { createContext, useContext } from 'react';
import type { ActionInput, ActionResult, GameState } from '../engine/types';

export type PanelId = 'village' | 'map' | 'people' | 'ledger' | 'projects' | 'board' | 'phone';

export interface GameCtx {
  gs: GameState;
  shortcut: (key: Shortcut) => void;
  /** 执行行动：更新状态、冒提示、播音效 */
  run: (a: ActionInput) => ActionResult;
  openPlace: (id: string) => void;
  openFamily: (id: string, personId?: string) => void;
  meetPerson: (id: string) => void;
  setPanel: (p: PanelId) => void;
  negotiate: (investorId: string) => void;
  toast: (t: string) => void;
}
export const Ctx = createContext<GameCtx | null>(null);
export function useGame(): GameCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('GameCtx missing');
  return c;
}
