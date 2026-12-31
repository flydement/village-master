import { pendingFamilies } from './pendingFamilies';
import { history, invitations } from '../engine/invitations';
import type { GameState } from '../engine/types';
import { Icon, type IconName } from './adapters';
import type { PanelId } from './ctx';

const ITEMS: Array<{ id: PanelId; label: string; icon: IconName }> = [
  { id: 'village', label: '巡村', icon: 'house' },
  { id: 'map', label: '地图', icon: 'map' },
  { id: 'people', label: '村民录', icon: 'people' },
  { id: 'ledger', label: '账本', icon: 'ledger' },
  { id: 'projects', label: '项目库', icon: 'project' },
  { id: 'board', label: '公告栏', icon: 'board' },
  { id: 'phone', label: '手机', icon: 'phone' },
];

export function SideNav({ gs, panel, onPick }: { gs: GameState; panel: PanelId; onPick: (p: PanelId) => void }) {
  const badge = (id: PanelId): number => {
    if (id === 'phone') return invitations.filter(i => history(gs,i).pending).length;
    if (id === 'people') return pendingFamilies(gs).length;
    if (id === 'board') return gs.queue.length;
    if (id === 'projects') return gs.offers.length;
    return 0;
  };
  return (
    <nav className="sidenav" aria-label="主菜单" data-tour="nav">
      {ITEMS.map((it) => {
        const b = badge(it.id);
        return (
          <button key={it.id} className={`nav-btn${panel === it.id ? ' on' : ''}${it.id === 'phone' ? ' is-phone' : ''}`} onClick={() => onPick(it.id)} aria-current={panel === it.id ? 'page' : undefined}>
            <Icon name={it.icon} size={24} />
            <span>{it.label}</span>
            {b > 0 && <em className="badge">{b}</em>}
          </button>
        );
      })}
    </nav>
  );
}
