import { useState } from 'react';
import type { Difficulty, Gender, Origin } from '../engine/types';
import { ORIGINS } from './data';
import { Portrait } from './adapters';

const ORIGIN_ORDER: Origin[] = ['returnee', 'veteran', 'local'];
const ORIGIN_TAG: Record<Origin, string> = { returnee: '返乡', veteran: '退伍', local: '本村' };
const DIFFS: Array<{ id: Difficulty; name: string; desc: string }> = [
  { id: 'easy', name: '松', desc: '风声来得慢，容错多' },
  { id: 'normal', name: '平', desc: '标准难度' },
  { id: 'hard', name: '紧', desc: '风声来得快，处处盯着' },
];
const DEFAULT_NAME: Record<Gender, string> = { m: '陈远山', f: '陈秀云' };

export function StartScreen({ onStart, onContinue, hasSave, saveInfo }: {
  onStart: (o: { origin: Origin; difficulty: Difficulty; gender: Gender; chiefName: string }) => void;
  onContinue: () => void; hasSave: boolean; saveInfo?: string;
}) {
  const [origin, setOrigin] = useState<Origin>('local');
  const [gender, setGender] = useState<Gender>('m');
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const finalName = name.trim() || DEFAULT_NAME[gender];

  return (
    <main className="start">
      <div className="start-sky" aria-hidden><VillageScene /></div>
      <div className="start-inner">
        <header className="title-plate">
          <h1>村长<span>·</span><small>柳溪村五年</small></h1>
          <p>修哪条路，批谁的宅基地，引谁的资，都要你签字。</p>
        </header>

        <section className="start-card">
          <h2>你的出身</h2>
          <div className="origins" role="radiogroup" aria-label="出身">
            {ORIGIN_ORDER.map((o) => (
              <button key={o} role="radio" aria-checked={origin === o} className={`origin${origin === o ? ' on' : ''}`} onClick={() => setOrigin(o)}>
                <span className="origin-tag">{ORIGIN_TAG[o]}</span>
                <b>{ORIGINS[o].name}</b>
                <span className="plus"><i>优</i>{ORIGINS[o].plus}</span>
                <span className="minus"><i>短</i>{ORIGINS[o].minus}</span>
              </button>
            ))}
          </div>

          <div className="start-row">
            <div className="field">
              <label>性别</label>
              <div className="seg">
                {(['m', 'f'] as Gender[]).map((g) => (
                  <button key={g} className={gender === g ? 'on' : ''} onClick={() => setGender(g)} aria-pressed={gender === g}>{g === 'm' ? '男村长' : '女村长'}</button>
                ))}
              </div>
            </div>
            <div className="field grow">
              <label htmlFor="chief-name">名字</label>
              <div className="name-box">
                <Portrait id="chief" size={40} gender={gender} />
                <input id="chief-name" maxLength={6} value={name} placeholder={DEFAULT_NAME[gender]} onChange={(e) => setName(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="field">
            <label>难度</label>
            <div className="seg wide">
              {DIFFS.map((d) => (
                <button key={d.id} className={difficulty === d.id ? 'on' : ''} onClick={() => setDifficulty(d.id)} aria-pressed={difficulty === d.id}>
                  <b>{d.name}</b><small>{d.desc}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="start-actions">
            <button className="btn primary big" onClick={() => onStart({ origin, difficulty, gender, chiefName: finalName })}>上任</button>
            {hasSave && <button className="btn big" onClick={onContinue}>继续存档{saveInfo && <small>{saveInfo}</small>}</button>}
          </div>
        </section>
        <footer className="start-foot">故事纯属虚构 · 槐水县柳溪村 · 一个月一回合，共 60 个月</footer>
      </div>
    </main>
  );
}

/** 像素村口剪影（纯 SVG 矩形，最近邻） */
function VillageScene() {
  return (
    <svg viewBox="0 0 160 60" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" className="scene">
      <rect width="160" height="60" fill="var(--c4)" opacity=".25" />
      <path d="M0 40 L20 28 L36 38 L60 24 L84 38 L110 26 L136 38 L160 30 V60 H0Z" fill="var(--c2)" opacity=".55" />
      <path d="M0 46 L26 36 L50 44 L76 34 L104 44 L130 36 L160 44 V60 H0Z" fill="var(--c2)" />
      <rect y="50" width="160" height="10" fill="var(--c2)" />
      {[14, 40, 112, 132].map((x, i) => (
        <g key={x}>
          <rect x={x} y={42 - (i % 2) * 2} width="12" height="8" fill="#e8dcc0" />
          <rect x={x - 1} y={39 - (i % 2) * 2} width="14" height="3" fill="#8a3a2d" />
          <rect x={x + 4} y={45 - (i % 2) * 2} width="3" height="5" fill="#5e3b20" />
        </g>
      ))}
      <g>
        <rect x="68" y="34" width="3" height="16" fill="#8a3a2d" />
        <rect x="89" y="34" width="3" height="16" fill="#8a3a2d" />
        <rect x="65" y="30" width="30" height="4" fill="#5e3b20" />
        <rect x="67" y="28" width="26" height="2" fill="#8a3a2d" />
        <rect x="74" y="35" width="12" height="5" fill="#f2d98b" />
      </g>
    </svg>
  );
}
