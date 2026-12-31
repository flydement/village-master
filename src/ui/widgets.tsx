import { useEffect, useRef, useState, type ReactNode } from 'react';

/** 0..100 进度/心情条。tone 决定颜色，不传则按数值 */
export function Bar({ value, max = 100, tone, label }: { value: number; max?: number; tone?: 'good' | 'mid' | 'bad' | 'gold'; label?: string }) {
  const p = Math.max(0, Math.min(100, (value / max) * 100));
  const t = tone ?? (p >= 65 ? 'good' : p >= 40 ? 'mid' : 'bad');
  return (
    <div className="bar" role="meter" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      <i className={`bar-fill bar-${t}`} style={{ width: `${p}%` }} />
    </div>
  );
}

/** 数值变化时冒一个跳字 */
export function useDelta(value: number): { delta: number; key: number } {
  const prev = useRef(value);
  const [st, setSt] = useState({ delta: 0, key: 0 });
  useEffect(() => {
    if (prev.current !== value) {
      const d = value - prev.current;
      prev.current = value;
      setSt((s) => ({ delta: d, key: s.key + 1 }));
      const t = setTimeout(() => setSt((s) => ({ ...s, delta: 0 })), 1600);
      return () => clearTimeout(t);
    }
  }, [value]);
  return st;
}
export function Float({ value, fmt }: { value: number; fmt?: (n: number) => string }) {
  const { delta, key } = useDelta(value);
  if (!delta) return null;
  const text = fmt ? fmt(delta) : `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`;
  return <span key={key} className={`float ${delta > 0 ? 'up' : 'down'}`} aria-hidden>{text}</span>;
}

export function Empty({ children, icon = '∅' }: { children: ReactNode; icon?: string }) {
  return (
    <div className="empty">
      <span className="empty-ico" aria-hidden>{icon}</span>
      <p>{children}</p>
    </div>
  );
}

export function Dots({ n, max }: { n: number; max: number }) {
  return (
    <span className="dots" role="img" aria-label={`精力 ${n}/${max}`}>
      {Array.from({ length: max }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}
    </span>
  );
}

export function Arrow({ v, fmt }: { v: number; fmt?: (n: number) => string }) {
  if (!v) return <span className="arrow flat">— 不变</span>;
  const t = fmt ? fmt(Math.abs(v)) : String(Math.abs(v));
  return <span className={`arrow ${v > 0 ? 'up' : 'down'}`}>{v > 0 ? '▲' : '▼'} {t}</span>;
}
