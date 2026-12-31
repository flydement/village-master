import { useState } from 'react';
import type { Season } from '../../engine/types';
import { Icon, ICON_NAMES } from './Icon';
import { Illustration, ILLUSTRATION_IDS } from './Illustration';
import { Portrait, KEY_PORTRAIT_IDS } from './Portrait';
import { isMuted, music, setMuted, sfx, type MusicName, type SfxName } from '../audio';

const FAMILY_IDS = [
  'chen_laoer', 'chen_dagen', 'chen_shuifa', 'chen_guiying', 'chen_ermao', 'chen_xiuzhi', 'chen_youcai', 'chen_jinbao',
  'lin_da', 'lin_ermei', 'lin_shan', 'lin_qiaoyun', 'zhang_shu', 'zhang_hu', 'zhang_lanfang', 'wang_tiezhu', 'wang_cuihua',
  'wang_xiaolong', 'li_fugui', 'li_mei', 'li_laogen', 'zhao_dongsheng', 'zhao_juan', 'liu_changshun', 'liu_yan',
  'huang_bo', 'huang_sinian', 'he_wenhua', 'zhou_xiaoqin', 'sun_laosi',
];
const SFX: SfxName[] = ['stamp', 'sign', 'abacus', 'phone', 'envelope', 'firecracker', 'horn', 'click', 'coin', 'alert', 'bell'];
const MUSIC: MusicName[] = ['morning', 'day', 'dusk', 'winter', 'crisis', 'ending'];
const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const NAMES: Record<string, string> = {
  chief: '村长', laozhou: '老周', deshun: '德顺叔', chensangong: '陈三公', akai: '阿凯', qishen: '七婶', laolai: '老赖',
  lilaoshi: '李老师', zhaofu: '赵副镇长', laohei: '老黑', wangzong: '王总', xiaoman: '小满', lanjie: '兰姐',
};

const card: React.CSSProperties = { background: '#2b2a26', border: '2px solid #5b4a32', padding: 6, textAlign: 'center', fontSize: 12, color: '#f4ead0' };
const h2: React.CSSProperties = { fontSize: 16, margin: '22px 0 8px', color: '#f2d98b', borderBottom: '2px solid #5b4a32', paddingBottom: 4 };
const btn: React.CSSProperties = { font: 'inherit', padding: '4px 10px', margin: 3, background: '#7a4a2a', color: '#f9edd3', border: '2px solid #2a1f19', cursor: 'pointer' };

/** 美术音频预览：全部头像 / 插画 / 图标 / 音效。仅供开发自检，不接入 App。 */
export function Gallery() {
  const [season, setSeason] = useState<Season | undefined>(undefined);
  const [muted, setM] = useState(isMuted());
  const [playing, setPlaying] = useState<MusicName | null>(null);
  return (
    <div style={{ fontFamily: 'FusionPixel, monospace', background: '#1c1b18', color: '#f4ead0', padding: 16, minHeight: '100vh' }}>
      <h1 style={{ fontSize: 20, margin: 0 }}>村长 · 美术音频预览</h1>

      <h2 style={h2}>人物头像（关键人物 + 表情）</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 128px)', gap: 8 }}>
        {KEY_PORTRAIT_IDS.map((id) => (
          <div key={id} style={card}>
            <Portrait id={id} size={96} />
            <div>{NAMES[id]} <span style={{ opacity: 0.6 }}>{id}</span></div>
          </div>
        ))}
        <div style={card}>
          <Portrait id="chief" gender="f" size={96} />
          <div>村长(女)</div>
        </div>
      </div>
      <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(['happy', 'normal', 'sad', 'angry'] as const).flatMap((m) =>
          ['laozhou', 'qishen', 'xiaoman', 'chen_laoer'].map((id) => (
            <div key={m + id} style={card}>
              <Portrait id={id} mood={m} size={64} />
              <div>{m}</div>
            </div>
          )),
        )}
      </div>

      <h2 style={h2}>户头像（id 哈希生成）</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 72px)', gap: 6 }}>
        {FAMILY_IDS.map((id) => (
          <div key={id} style={{ ...card, padding: 3, fontSize: 9 }}>
            <Portrait id={id} size={64} />
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{id}</div>
          </div>
        ))}
      </div>

      <h2 style={h2}>
        事件插画{' '}
        <button style={btn} onClick={() => setSeason(undefined)}>默认{season === undefined ? ' ✓' : ''}</button>
        {SEASONS.map((s) => (
          <button key={s} style={btn} onClick={() => setSeason(s)}>{s}{season === s ? ' ✓' : ''}</button>
        ))}
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 10 }}>
        {[...ILLUSTRATION_IDS, '__unknown__'].map((id) => (
          <div key={id} style={card}>
            <Illustration id={id} season={season} width={320} />
            <div>{id === '__unknown__' ? '未知 id → 村口远景' : id}</div>
          </div>
        ))}
      </div>

      <h2 style={h2}>图标 16x16</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {ICON_NAMES.map((n) => (
          <div key={n} style={{ ...card, width: 88 }}>
            <Icon name={n} size={48} />
            <div style={{ marginTop: 4 }}><Icon name={n} size={16} /> <Icon name={n} size={32} /></div>
            <div>{n}</div>
          </div>
        ))}
      </div>

      <h2 style={h2}>音频</h2>
      <div>
        <button style={btn} onClick={() => { setMuted(!muted); setM(!muted); }}>{muted ? '已静音（点击开启）' : '声音开（点击静音）'}</button>
      </div>
      <div>{SFX.map((n) => <button key={n} style={btn} onClick={() => sfx(n)}>{n}</button>)}</div>
      <div>
        {MUSIC.map((n) => (
          <button key={n} style={{ ...btn, outline: playing === n ? '2px solid #f2d98b' : 'none' }} onClick={() => { music(n); setPlaying(n); }}>{n}</button>
        ))}
        <button style={btn} onClick={() => { music(null); setPlaying(null); }}>停止</button>
      </div>
    </div>
  );
}
