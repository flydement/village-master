import { useState } from 'react';

const STEPS = [
  { t: '第一步 · 看表', d: '顶上是账本：现金和民心。别的账后面会慢慢解锁，先把这两样看牢。' },
  { t: '第二步 · 办事', d: '先在巡村里认识村民、听他们的故事，再到地图、村民录、项目库办事。每办一件耗 1 点精力，一个月只有 3 点。' },
  { t: '第三步 · 签字', d: '事件来了就拍板，建设也要你签字。办完点右上角「结束本月」，或者按空格。' },
];
export const TUTOR_KEY = 'cunzhang.tutor.v1';

export function Tutorial({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const s = STEPS[i];
  const last = i === STEPS.length - 1;
  return (
    <aside className={`tutor step-${i}`} role="status">
      <div className="tutor-card">
        <b>{s.t}</b>
        <p>{s.d}</p>
        <div className="tutor-foot">
          <span className="tutor-dots">{STEPS.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
          <button className="btn small ghost" onClick={onDone}>跳过</button>
          <button className="btn small primary" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? '开干' : '下一步'}</button>
        </div>
      </div>
    </aside>
  );
}
