import type { GameState } from '../engine/types';
import { ENDING_LIST, FAMS } from './data';
import { Illustration, Portrait } from './adapters';
import { moodFace, yearOf, YEAR_CN } from './format';

const FALLBACK_TITLE: Record<string, string> = {
  county_first: '全县第一', reelected: '高票连任', clean_retire: '清清白白', reformed: '金盆洗手', arrested: '被带走了',
  voted_out: '落选', debt_village: '负债村', hollow_village: '空心村', unfinished_village: '烂尾村', peaceful: '平平安安',
};

export function EndingScreen({ gs, onRestart }: { gs: GameState; onRestart: () => void }) {
  const id = gs.ending ?? 'peaceful';
  const def = ENDING_LIST.find((e) => e.id === id);
  const title = def?.title ?? FALLBACK_TITLE[id] ?? '五年到了';
  const memo = gs.log.filter((l) => l.kind === 'year' || l.kind === 'build' || l.kind === 'invest' || l.kind === 'gray').slice(-14);
  return (
    <main className="ending">
      <div className="ending-inner">
        <header className="ending-head">
          <span className="stamp-tag big">结局</span>
          <h1>{title}</h1>
        </header>
        <div className="ev-art"><Illustration id={def?.art ?? 'epilogue'} width={480} /></div>
        <p className="ending-text">{def?.text ?? '五年任期到了。村口的老槐树又绿了一轮。'}</p>

        <section className="ending-sec">
          <h2>五年大事记</h2>
          {memo.length === 0 ? <p className="muted">五年里没留下什么大事，倒也安稳。</p> : (
            <ol className="memo">
              {memo.map((l, i) => <li key={i}><em>{YEAR_CN[yearOf(l.month)]}</em>{l.text}</li>)}
            </ol>
          )}
        </section>

        <section className="ending-sec">
          <h2>五年后，各家的光景</h2>
          <ul className="epi">
            {FAMS.map((f) => {
              const st = gs.families.find((x) => x.id === f.id);
              const m = st?.mood ?? f.mood;
              const idx = m >= 60 ? 0 : m >= 38 ? 1 : 2;
              return (
                <li key={f.id} className={`epi-${idx}`}>
                  <Portrait id={f.id} size={40} mood={moodFace(m)} />
                  <div><b>{f.name}</b><p>{f.epilogue[idx]}</p></div>
                </li>
              );
            })}
          </ul>
        </section>
        <div className="modal-foot center"><button className="btn primary big" onClick={onRestart}>再来一局</button></div>
      </div>
    </main>
  );
}
