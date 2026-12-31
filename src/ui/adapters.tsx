// 适配层：A 线（art/audio）与 M 线（map）并行开发，这里用 import.meta.glob 软引用。
// 文件存在 -> 用真实组件；不存在 -> 用下面的占位。【替换点】等对方文件落地后无需改动，自动切换；
// 想改成静态 import 时，把本文件里对应一行换成 `export { Portrait } from './art/Portrait'` 即可。
import type { ComponentType, CSSProperties } from 'react';
import type { Gender, GameState, Season } from '../engine/types';
import { MapFallback } from './MapFallback';
import { PEOPLE_BY_ID, FAMILY_BY_ID } from './data';

type AnyMod = Record<string, unknown>;
const artMods = import.meta.glob('./art/*.tsx', { eager: true }) as Record<string, AnyMod>;
const audioMods = import.meta.glob('./audio.ts', { eager: true }) as Record<string, AnyMod>;
const mapMods = import.meta.glob('./map/VillageMap.tsx', { eager: true }) as Record<string, AnyMod>;

export type IconName =
  | 'cash' | 'trust' | 'eval' | 'slip' | 'energy' | 'map' | 'people' | 'ledger' | 'project'
  | 'board' | 'phone' | 'stamp' | 'house' | 'road' | 'factory' | 'tree';
export type SfxName = 'stamp' | 'sign' | 'abacus' | 'phone' | 'envelope' | 'firecracker' | 'horn' | 'click' | 'coin' | 'alert' | 'bell';
export type MusicTrack = 'morning' | 'day' | 'dusk' | 'winter' | 'crisis' | 'ending' | null;
export type MapMode = 'view' | 'build' | 'land' | 'mood';
export interface MapProps {
  state: GameState;
  mode: MapMode;
  site?: {x:number; y:number} | null;
  placing?: string | null;
  selected?: string | null;
  onInvalidSite?: () => void;
  onTile?: (x: number, y: number) => void;
  onFamily?: (familyId: string) => void;
  onBuilding?: (uid: string) => void;
  onLandmark?: (id: string) => void;
}
interface PortraitProps { id: string; size?: number; mood?: 'happy' | 'normal' | 'sad' | 'angry'; gender?: Gender }
interface IllustrationProps { id: string; season?: Season; width?: number }
interface IconProps { name: IconName; size?: number }

const pick = <T,>(mods: Record<string, AnyMod>, file: string, key: string): T | undefined =>
  mods[file]?.[key] as T | undefined;

const REAL_PORTRAIT = pick<ComponentType<PortraitProps>>(artMods, './art/Portrait.tsx', 'Portrait');
const REAL_ILLU = pick<ComponentType<IllustrationProps>>(artMods, './art/Illustration.tsx', 'Illustration');
const REAL_ICON = pick<ComponentType<IconProps>>(artMods, './art/Icon.tsx', 'Icon');
const REAL_MAP = pick<ComponentType<MapProps>>(mapMods, './map/VillageMap.tsx', 'VillageMap');
const REAL_SFX = pick<(n: SfxName) => void>(audioMods, './audio.ts', 'sfx');
const REAL_MUSIC = pick<(t: MusicTrack) => void>(audioMods, './audio.ts', 'music');
const REAL_MUTE = pick<(m: boolean) => void>(audioMods, './audio.ts', 'setMuted');
const REAL_ISMUTED = pick<() => boolean>(audioMods, './audio.ts', 'isMuted');

// ---------- 占位 ----------
const SHIRTS = ['#7a4a2a', '#3c6b4a', '#4a6a8a', '#8a3a3a', '#6a5a8a', '#b08a3a'];
function hash(s: string) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

function PortraitFallback({ id, size = 48, mood = 'normal', gender }: PortraitProps) {
  const name = FAMILY_BY_ID[id]?.surname ?? PEOPLE_BY_ID[id]?.name?.[0] ?? (id === 'chief' ? (gender === 'f' ? '她' : '我') : '？');
  const h = hash(id);
  const st: CSSProperties = { width: size, height: size, background: SHIRTS[h % 6], fontSize: size * 0.46 };
  const face = mood === 'happy' ? '◡' : mood === 'sad' ? '︵' : mood === 'angry' ? '﹀' : '–';
  return (
    <span className="pf-portrait" style={st} aria-hidden>
      <span className="pf-name">{name}</span>
      <span className="pf-face" style={{ fontSize: size * 0.28 }}>{face}</span>
    </span>
  );
}
function IllustrationFallback({ id, season = 'spring', width = 320 }: IllustrationProps) {
  return (
    <div className={`pf-illu pf-${season}`} style={{ width, maxWidth: '100%', aspectRatio: '320 / 120' }} aria-hidden>
      <span>{id}</span>
    </div>
  );
}
const ICON_GLYPH: Record<IconName, string> = {
  cash: '¥', trust: '♥', eval: '★', slip: '♨', energy: '●', map: '▦', people: '☺', ledger: '≡',
  project: '▲', board: '▤', phone: '☎', stamp: '印', house: '⌂', road: '═', factory: '厂', tree: '♣',
};
function IconFallback({ name, size = 16 }: IconProps) {
  return <span className="pf-icon" style={{ width: size, height: size, fontSize: size * 0.8, lineHeight: `${size}px` }}>{ICON_GLYPH[name]}</span>;
}

export const Portrait: ComponentType<PortraitProps> = REAL_PORTRAIT ?? PortraitFallback;
export const Illustration: ComponentType<IllustrationProps> = REAL_ILLU ?? IllustrationFallback;
export const Icon: ComponentType<IconProps> = REAL_ICON ?? IconFallback;
export const VillageMapView: ComponentType<MapProps> = REAL_MAP ?? MapFallback;
export const hasRealMap = !!REAL_MAP;

export function sfx(n: SfxName) { try { REAL_SFX?.(n); } catch { /* 音频失败不影响游戏 */ } }
export function music(t: MusicTrack) { try { REAL_MUSIC?.(t); } catch { /* 同上 */ } }
export function setMuted(m: boolean) { try { REAL_MUTE?.(m); } catch { /* 同上 */ } }
export function isMuted(): boolean { try { return REAL_ISMUTED?.() ?? false; } catch { return false; } }
