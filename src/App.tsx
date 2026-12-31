import { applyShortcut } from './engine/shortcuts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ActionInput, ActionResult, Difficulty, Gender, GameState, MonthReport, Origin, YearReport } from './engine/types';
import {
  SAVE_KEY, canEndMonth, chooseOption, checkEnding, currentEvent, deserialize, doAction, endMonth, newGame, season, serialize, slipTier,
} from './ui/engine';
import { Ctx, type GameCtx, type PanelId } from './ui/ctx';
import { music, setMuted, sfx, isMuted } from './ui/adapters';
import { INVESTOR_BY_ID } from './ui/data';
import { StartScreen } from './ui/StartScreen';
import { EndingScreen } from './ui/EndingScreen';
import { TopBar } from './ui/TopBar';
import { SideNav } from './ui/SideNav';
import { Tutorial, TUTOR_KEY } from './ui/Tutorial';
import { recordContact } from './ui/immersive/personContacts';
import { VillagePanel } from './ui/immersive/VillagePanel';
import { MapPanel } from './ui/panels/MapPanel';
import { VillagersPanel } from './ui/panels/VillagersPanel';
import { LedgerPanel } from './ui/panels/LedgerPanel';
import { ProjectsPanel } from './ui/panels/ProjectsPanel';
import { BoardPanel } from './ui/panels/BoardPanel';
import { PhonePanel } from './ui/panels/PhonePanel';
import { FamilyDrawer } from './ui/panels/FamilyCard';
import { EventModal, type EventPhase } from './ui/modals/EventModal';
import { SettleModal, YearModal } from './ui/modals/SettleModal';
import { NegotiateModal } from './ui/modals/NegotiateModal';

type Screen = 'start' | 'play' | 'end';
type Overlay = { t: 'settle'; report: MonthReport } | { t: 'year'; year: YearReport };
const MUTE_KEY = 'cunzhang.mute';

function readSave(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? deserialize(raw) : null;
  } catch { return null; }
}
function writeSave(s: GameState) { try { localStorage.setItem(SAVE_KEY, serialize(s)); } catch { /* 存档失败不打断游戏 */ } }

export default function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [gs, setGs] = useState<GameState | null>(null);
  const [panel, setPanel] = useState<PanelId>('village');
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [famPersonId, setFamPersonId] = useState<string | null>(null);
  const [famId, setFamId] = useState<string | null>(null);
  const [evPhase, setEvPhase] = useState<EventPhase | null>(null);
  const [overlays, setOverlays] = useState<Overlay[]>([]);
  const [negId, setNegId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<{ t: string; k: number } | null>(null);
  const [muted, setMutedState] = useState(() => { try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; } });
  const [tutor, setTutor] = useState(() => { try { return localStorage.getItem(TUTOR_KEY) !== '1'; } catch { return false; } });
  const [save, setSave] = useState<GameState | null>(() => readSave());
  const [err, setErr] = useState('');
  const gsRef = useRef<GameState | null>(null);
  gsRef.current = gs;

  useEffect(() => { setMuted(muted); }, [muted]);
  useEffect(() => { document.documentElement.dataset.season = gs ? season(gs.month) : 'spring'; }, [gs?.month]); // eslint-disable-line react-hooks/exhaustive-deps

  const toast = useCallback((t: string) => { if (t) setToastMsg((m) => ({ t, k: (m?.k ?? 0) + 1 })); }, []);
  useEffect(() => {
    if (!toastMsg) return;
    const id = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(id);
  }, [toastMsg]);

  // ---------- 音乐 ----------
  useEffect(() => {
    if (screen === 'end') return music('ending');
    if (screen === 'start' || !gs) return music('morning');
    if (slipTier(gs.slip) >= 3) return music('crisis');
    const s = season(gs.month);
    music(s === 'winter' ? 'winter' : s === 'autumn' ? 'dusk' : 'day');
  }, [screen, gs?.month, gs?.slip]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 开局 / 读档 ----------
  const start = useCallback((o: { origin: Origin; difficulty: Difficulty; gender: Gender; chiefName: string }) => {
    try {
      const s = newGame(o);
      setGs(s); setPanel('village'); setPlaceId(null); setFamId(null); setEvPhase(null); setOverlays([]); setScreen('play');
      try { localStorage.setItem(TUTOR_KEY, '0'); } catch { /* */ }
      setTutor(true);
      sfx('horn');
      setErr('');
    } catch (e) { setErr(`开局失败：${String(e)}`); }
  }, []);
  const cont = useCallback(() => {
    const s = readSave();
    if (!s) { setSave(null); return; }
    setGs(s); setPanel('village'); setPlaceId(null); setFamId(null); setScreen('play'); sfx('click');
  }, []);

  // ---------- 事件队列：没有弹层时，依次弹 queue[0] ----------
  useEffect(() => {
    if (screen !== 'play' || !gs || evPhase || overlays.length || negId) return;
    let ev = null;
    try { ev = currentEvent(gs); } catch { ev = null; }
    if (ev) { setEvPhase({ card: ev }); sfx('envelope'); }
  }, [screen, gs, evPhase, overlays.length, negId]);

  // 弹层都处理完且有结局 -> 结局页
  useEffect(() => {
    if (screen === 'play' && gs?.ending && !evPhase && overlays.length === 0) {
      try { localStorage.removeItem(SAVE_KEY); } catch { /* */ }
      setSave(null);
      setScreen('end');
    }
  }, [screen, gs?.ending, evPhase, overlays.length]);

  const onChoose = useCallback((i: number) => {
    const cur = gsRef.current;
    if (!cur || !evPhase || evPhase.chosen !== undefined) return;
    const { state, result } = chooseOption(cur, i);
    setGs(state);
    setEvPhase({ ...evPhase, chosen: i, result });
    sfx(evPhase.card.options[i]?.gray ? 'alert' : 'stamp');
  }, [evPhase]);

  // ---------- 行动 ----------
  const run = useCallback((a: ActionInput): ActionResult => {
    const cur = gsRef.current;
    if (!cur) return { ok: false, text: '' };
    try {
      const out = doAction(cur, a);
      if (out.result.ok) setGs(out.state);
      toast(out.result.text);
      sfx(!out.result.ok ? 'alert' : a.id === 'build' || a.id === 'negotiate' ? 'sign' : a.id === 'visit' && a.gift ? 'envelope' : a.id === 'festival' ? 'firecracker' : a.id === 'meeting' ? 'bell' : 'stamp');
      return out.result;
    } catch (e) {
      const r = { ok: false, text: `没办成：${String(e)}` };
      toast(r.text);
      return r;
    }
  }, [toast]);

  // ---------- 结束本月 ----------
  const doEnd = useCallback(() => {
    const cur = gsRef.current;
    if (!cur) return;
    let ok = false;
    try { ok = canEndMonth(cur); } catch { ok = false; }
    if (!ok) { toast('还有事没处理完'); return; }
    try {
      const { state, report, year } = endMonth(cur);
      let next = state;
      if (!next.ending) { const e = checkEnding(next); if (e) next = { ...next, ending: e }; }
      setGs(next);
      writeSave(next.ending ? cur : next);
      setSave(next);
      const ov: Overlay[] = [{ t: 'settle', report }];
      if (year) ov.push({ t: 'year', year });
      setOverlays(ov);
      sfx('bell');
    } catch (e) { toast(`结算出错：${String(e)}`); }
  }, [toast]);

  const closeOverlay = useCallback(() => setOverlays((o) => o.slice(1)), []);

  // ---------- 快捷键 ----------
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (screen !== 'play') return;
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === ' ' && !evPhase && !overlays.length && !negId) { e.preventDefault(); doEnd(); }
      if (e.key === 'Escape' && !evPhase && !overlays.length && !negId) setFamId(null);
    };
    window.addEventListener('keydown', h);
    // 点完按钮就失焦，免得空格被按钮吃掉
    const blur = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('.sidenav, .map-tools, .filters, .tabs')) return; (e.target as HTMLElement).closest('button')?.blur(); };
    window.addEventListener('click', blur);
    return () => { window.removeEventListener('keydown', h); window.removeEventListener('click', blur); };
  }, [screen, evPhase, overlays.length, negId, doEnd]);

  const ctx: GameCtx | null = useMemo(() => gs && {
    gs, run, toast,
    shortcut: key => setGs(current => current ? applyShortcut(current, key) : current),
    meetPerson: (id) => setGs(current => current ? recordContact(current, id) : current), openFamily: (id,personId) => { setFamPersonId(personId ?? id); setFamId(id); sfx('click'); }, setPanel, openPlace: (id) => { setPlaceId(id); setPanel('village'); }, negotiate: (id) => setNegId(id),
  }, [gs, run, toast]);

  const toggleMute = () => { const m = !muted; setMutedState(m); try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* */ } if (!m) sfx('click'); };
  void isMuted;

  // ---------- 开发截图用（仅 vite dev） ----------
  useDevShot(screen, gs, { start, setPanel, setFamId, setOverlays, setGs, setScreen, setNegId, setEvPhase });

  if (screen === 'start' || !gs || !ctx) {
    return (
      <>
        <StartScreen onStart={start} onContinue={cont} hasSave={!!save} saveInfo={save ? `第 ${save.month} 个月` : undefined} />
        {err && <div className="toast err" role="alert">{err}</div>}
      </>
    );
  }
  if (screen === 'end') return <EndingScreen gs={gs} onRestart={() => { setGs(null); setScreen('start'); }} />;

  let canEnd = false;
  try { canEnd = canEndMonth(gs) && !evPhase; } catch { canEnd = false; }
  const inv = negId ? INVESTOR_BY_ID[negId] : null;
  const showTutor = tutor && gs.month === 1 && !evPhase && overlays.length === 0 && !negId;

  return (
    <Ctx.Provider value={ctx}>
      <div className="app" data-panel={panel}>
        <TopBar gs={gs} muted={muted} onMute={toggleMute} onEnd={doEnd} canEnd={canEnd} />
        <div className={`body${famId ? ' with-drawer' : ''}`}>
          <SideNav gs={gs} panel={panel} onPick={(p) => { setPlaceId(null); setPanel(p); sfx('click'); }} />
          <main className="stage" key={panel}>
            {panel === 'village' && <VillagePanel key={placeId ?? 'overview'} initialPlace={placeId} />}
            {panel === 'map' && <MapPanel selFamily={famId} />}
            {panel === 'people' && <VillagersPanel selFamily={famId} />}
            {panel === 'ledger' && <LedgerPanel />}
            {panel === 'projects' && <ProjectsPanel />}
            {panel === 'board' && <BoardPanel />}
            {panel === 'phone' && <PhonePanel />}
          </main>
          {famId && <FamilyDrawer key={`${famId}:${famPersonId}`} id={famId} personId={famPersonId ?? famId} onClose={() => setFamId(null)} />}
        </div>

        {showTutor && <Tutorial onDone={() => { setTutor(false); try { localStorage.setItem(TUTOR_KEY, '1'); } catch { /* */ } }} />}
        {toastMsg && <div className="toast" role="status" key={toastMsg.k}>{toastMsg.t}</div>}

        {inv && !evPhase && overlays.length === 0 && <NegotiateModal inv={inv} onClose={() => setNegId(null)} />}
        {overlays[0]?.t === 'settle' && !evPhase && <SettleModal report={overlays[0].report} onClose={closeOverlay} />}
        {overlays[0]?.t === 'year' && !evPhase && <YearModal year={overlays[0].year} onClose={closeOverlay} />}
        {evPhase && overlays.length === 0 && (
          <EventModal gs={gs} phase={evPhase} remaining={Math.max(0, gs.queue.length - (evPhase.chosen === undefined ? 1 : 0))} onChoose={onChoose} onClose={() => setEvPhase(null)} />
        )}
      </div>
    </Ctx.Provider>
  );
}

/** 仅开发：?dev=1&shot=map|people|ledger|projects|board|phone|family|build|event|settle|year|neg|end&m=月份 用于截图 */
function useDevShot(screen: Screen, gs: GameState | null, h: {
  start: (o: { origin: Origin; difficulty: Difficulty; gender: Gender; chiefName: string }) => void;
  setPanel: (p: PanelId) => void; setFamId: (s: string | null) => void; setOverlays: (o: Overlay[]) => void;
  setGs: (s: GameState) => void; setEvPhase: (p: EventPhase | null) => void; setScreen: (s: Screen) => void; setNegId: (s: string | null) => void;
}) {
  const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  const shot = q?.get('shot');
  const stage = useRef(0);
  useEffect(() => {
    if (!shot || !q) return;
    if (stage.current === 0 && screen === 'start') {
      stage.current = 1;
      h.start({ origin: 'local', difficulty: 'normal', gender: 'm', chiefName: '陈远山' });
      return;
    }
    if (stage.current === 1 && screen === 'play' && gs) {
      stage.current = 2;
      const m = Number(q.get('m') ?? 0);
      let s = m ? { ...gs, month: m } : gs;
      if (shot === 'event' || m) s = { ...s };
      if (shot !== 'event') s = { ...s, queue: [] };
      if (shot === 'ledger' || shot === 'settle' || shot === 'year') {
        try { const r = endMonth({ ...s, month: shot === 'year' ? 12 : s.month }); s = { ...r.state, queue: [], month: m || 2 }; if (shot === 'settle') h.setOverlays([{ t: 'settle', report: r.report }]); if (shot === 'year' && r.year) h.setOverlays([{ t: 'year', year: r.year }]); } catch { /* */ }
      }
      if (shot === 'end') { s = { ...s, ending: 'peaceful' }; h.setScreen('end'); }
      h.setGs(s);
      if (shot !== 'event') h.setEvPhase(null);
      const panels: PanelId[] = ['village', 'map', 'people', 'ledger', 'projects', 'board', 'phone'];
      if ((panels as string[]).includes(shot)) h.setPanel(shot as PanelId);
      if (shot === 'family' || shot === 'people') h.setFamId(s.families[1]?.id ?? null);
      if (shot === 'family') h.setPanel('map');
      if (shot === 'build') h.setPanel('map');
      if (shot === 'neg') { h.setPanel('projects'); h.setNegId(s.offers[0] ?? null); }
    }
  }, [shot, screen, gs]); // eslint-disable-line react-hooks/exhaustive-deps
}
