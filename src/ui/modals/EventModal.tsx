import { useEffect } from 'react';
import type { EventCard, EventCategory, GameState } from '../../engine/types';
import { optionEnabled, season } from '../engine';
import { Illustration, Portrait } from '../adapters';
import { nameOf } from '../data';
import { Modal } from './Modal';

const CAT: Record<EventCategory, string> = {
  request: '村民诉求', dispute: '邻里纠纷', official: '上级来人', invest: '招商', disaster: '天时', media: '舆情',
  social: '人情', affairs: '村务', gray: '风吹草动',
};

export interface EventPhase { card: EventCard; chosen?: number; result?: string }

export function EventModal({ gs, phase, onChoose, onClose, remaining }: {
  gs: GameState; phase: EventPhase; onChoose: (i: number) => void; onClose: () => void; remaining: number;
}) {
  const { card, chosen, result } = phase;
  const done = chosen !== undefined;
  const enabled = card.options.map((_, i) => {
    if (done) return true;
    try { return optionEnabled(gs, i); } catch { return true; }
  });

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (done) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); onClose(); }
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= card.options.length && enabled[n - 1]) onChoose(n - 1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [done, card, enabled, onChoose, onClose]);

  return (
    <Modal kind="red" label={card.title} wide>
      <div className="ev-head">
        <span className="stamp-tag">{CAT[card.category]}</span>
        {remaining > 0 && <span className="ev-more">还有 {remaining} 件在排队</span>}
      </div>
      {card.art && (
        <div className="ev-art"><Illustration id={card.art} season={season(gs.month)} width={320} /></div>
      )}
      <div className="ev-body">
        {card.actor && (
          <div className="ev-actor">
            <Portrait id={card.actor} size={56} gender={gs.gender} />
            <span>{nameOf(card.actor)}</span>
          </div>
        )}
        <div className="ev-text">
          <h2 className="ev-title">{card.title}</h2>
          <p>{card.text}</p>
        </div>
      </div>
      {!done ? (
        <ul className="opts">
          {card.options.map((o, i) => {
            const ok = enabled[i];
            return (
              <li key={i}>
                <button className={`opt${o.gray ? ' gray' : ''}`} disabled={!ok} onClick={() => onChoose(i)}>
                  <kbd>{i + 1}</kbd>
                  <span className="opt-main">
                    <span className="opt-label">{o.label}</span>
                    {!ok && o.requireText && <span className="opt-hint req">{o.requireText}</span>}
                    {ok && o.hint && <span className={`opt-hint${o.gray ? ' gray' : ''}`}>{o.hint}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="ev-result">
          <p className="chosen">你选了：{card.options[chosen!].label}</p>
          <p className="result">{result || '……'}</p>
          <button className="btn primary" autoFocus onClick={onClose}>知道了 <kbd>空格</kbd></button>
        </div>
      )}
    </Modal>
  );
}
