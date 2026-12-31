import { useEffect, type ReactNode } from 'react';

/** 通用弹层：淡入、点背景不关（blocking）或关、Esc 由调用方决定 */
export function Modal({ kind = 'paper', title, children, onClose, wide, label }: {
  kind?: 'paper' | 'wood' | 'red' | 'chalk';
  title?: ReactNode;
  children: ReactNode;
  onClose?: () => void;
  wide?: boolean;
  label?: string;
}) {
  useEffect(() => {
    if (!onClose) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className={`modal modal-${kind}${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={label ?? (typeof title === 'string' ? title : '弹窗')}>
        {title && <h2 className="modal-title">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
