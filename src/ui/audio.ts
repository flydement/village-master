// WebAudio 合成音效与 chiptune 音乐。不使用任何音频文件。
// 首次用户交互（pointerdown/keydown/touchstart）之后才创建并 resume AudioContext。

export type SfxName = 'stamp' | 'sign' | 'abacus' | 'phone' | 'envelope' | 'firecracker' | 'horn' | 'click' | 'coin' | 'alert' | 'bell';
export type MusicName = 'morning' | 'day' | 'dusk' | 'winter' | 'crisis' | 'ending';

const MUTE_KEY = 'cunzhang.muted';

function readMuted(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

let muted = readMuted();
let unlocked = false;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let wanted: MusicName | null = null;

function ensure(): AudioContext | null {
  if (!unlocked || typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.55;
    sfxBus.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.16;
    musicBus.connect(master);
    const len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function onFirstGesture() {
  if (unlocked) return;
  unlocked = true;
  for (const ev of ['pointerdown', 'keydown', 'touchstart'] as const) window.removeEventListener(ev, onFirstGesture, true);
  if (ensure() && wanted && !muted) startMusic(wanted);
}
if (typeof window !== 'undefined') {
  for (const ev of ['pointerdown', 'keydown', 'touchstart'] as const) window.addEventListener(ev, onFirstGesture, true);
}

// ---------- 基础发声 ----------
function tone(freq: number, t0: number, dur: number, type: OscillatorType, vol: number, bus: GainNode, slideTo?: number, attack = 0.005) {
  const a = ctx!;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(bus);
  o.start(t0);
  o.stop(t0 + dur + 0.03);
}

function noise(t0: number, dur: number, vol: number, bus: GainNode, filt: BiquadFilterType = 'bandpass', f = 2000, q = 1, fEnd?: number) {
  const a = ctx!;
  const s = a.createBufferSource();
  s.buffer = noiseBuf;
  const bq = a.createBiquadFilter();
  bq.type = filt;
  bq.frequency.setValueAtTime(f, t0);
  if (fEnd) bq.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
  bq.Q.value = q;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(bq).connect(g).connect(bus);
  s.start(t0, Math.random() * 0.5);
  s.stop(t0 + dur + 0.03);
}

function distortion(amount: number): WaveShaperNode {
  const a = ctx!;
  const ws = a.createWaveShaper();
  const n = 256;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * amount);
  }
  ws.curve = curve;
  return ws;
}

// ---------- 音效 ----------
export function sfx(name: SfxName): void {
  if (muted) return;
  const a = ensure();
  if (!a || !sfxBus) return;
  const t = a.currentTime + 0.01;
  const b = sfxBus;
  switch (name) {
    case 'stamp': // 盖章咚
      tone(150, t, 0.16, 'sine', 0.9, b, 48);
      noise(t, 0.07, 0.5, b, 'lowpass', 900, 0.7);
      tone(90, t + 0.02, 0.1, 'triangle', 0.5, b, 40);
      break;
    case 'sign': // 签字沙沙
      for (let i = 0; i < 7; i++) noise(t + i * 0.07, 0.07, 0.22 + (i % 2) * 0.1, b, 'bandpass', 3200 + i * 380, 1.4);
      break;
    case 'abacus': // 算盘噼啪
      for (let i = 0; i < 9; i++) {
        const tt = t + i * 0.045 + (i % 3) * 0.012;
        noise(tt, 0.03, 0.55, b, 'bandpass', 2400 + (i % 4) * 500, 4);
        tone(1500 + (i % 3) * 200, tt, 0.025, 'square', 0.1, b);
      }
      break;
    case 'phone': // 手机叮
      tone(1318, t, 0.14, 'sine', 0.5, b);
      tone(1760, t + 0.12, 0.3, 'sine', 0.5, b);
      tone(3520, t + 0.12, 0.12, 'sine', 0.08, b);
      break;
    case 'envelope': // 信封/红包
      noise(t, 0.2, 0.35, b, 'bandpass', 3800, 0.8, 1800);
      noise(t + 0.12, 0.12, 0.22, b, 'highpass', 5000, 0.7);
      tone(880, t + 0.2, 0.12, 'triangle', 0.18, b);
      break;
    case 'firecracker': // 鞭炮
      for (let i = 0; i < 16; i++) {
        const tt = t + i * 0.055 + Math.random() * 0.035;
        noise(tt, 0.05, 0.7, b, 'lowpass', 2800, 0.6);
        noise(tt, 0.015, 0.5, b, 'highpass', 6000, 0.7);
      }
      noise(t + 0.95, 0.35, 0.6, b, 'lowpass', 1400, 0.6);
      break;
    case 'horn': {
      // 大喇叭开场音：失真方波 + 带通模拟铁皮喇叭；不含语音
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.5, t + 0.03);
      g.gain.setValueAtTime(0.5, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      const bp = a.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      bp.Q.value = 1.6;
      const ws = distortion(6);
      const mk = (f0: number, f1: number) => {
        const o = a.createOscillator();
        o.type = 'square';
        o.frequency.setValueAtTime(f0, t);
        o.frequency.setValueAtTime(f1, t + 0.28);
        o.connect(ws);
        o.start(t);
        o.stop(t + 0.8);
      };
      mk(392, 523);
      mk(395, 527);
      ws.connect(bp).connect(g).connect(b);
      noise(t, 0.75, 0.12, b, 'bandpass', 2500, 0.5);
      break;
    }
    case 'click':
      tone(950, t, 0.04, 'square', 0.22, b, 600);
      break;
    case 'coin': // 铜钱
      tone(988, t, 0.07, 'square', 0.22, b);
      tone(1319, t + 0.07, 0.3, 'square', 0.22, b);
      tone(2637, t + 0.07, 0.12, 'sine', 0.1, b);
      break;
    case 'alert': // 警报
      for (let i = 0; i < 4; i++) tone(i % 2 ? 660 : 880, t + i * 0.16, 0.15, 'square', 0.26, b);
      break;
    case 'bell': // 下课铃
      for (let i = 0; i < 12; i++) {
        const tt = t + i * 0.085;
        tone(2093, tt, 0.09, 'triangle', 0.34, b);
        tone(2637, tt, 0.07, 'sine', 0.14, b);
      }
      tone(1568, t + 1.1, 0.6, 'sine', 0.2, b);
      break;
  }
}

// ---------- 音乐 ----------
// 五声音阶：宫商角徵羽 = 0,2,4,7,9 半音。degree 为音阶级数（可跨八度，5 = 高八度的宫）。
const PENTA = [0, 2, 4, 7, 9];
/** mode：以第几级作主音（0 宫 1 商 2 角 3 徵 4 羽），把音阶旋转成对应调式 */
function degToMidi(root: number, mode: number, deg: number): number {
  const idx = deg + mode;
  const oct = Math.floor(idx / 5);
  const k = ((idx % 5) + 5) % 5;
  return root + PENTA[k] - PENTA[mode] + oct * 12;
}
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface Track {
  bpm: number;
  root: number; // MIDI 主音（宫）
  mode: number;
  lead: OscillatorType;
  leadVol: number;
  /** 旋律，每格 = 八分音符；数字为音阶级，-1 休止，-2 延音（沿用上一音） */
  melody: number[];
  bass: number[]; // 低音，同格数
  drums: string; // k 底鼓 s 军鼓 h 踩镲 .
  arp?: number; // 琶音叠加：每格追加一个高八度的 melody 反复（不用）
}

const R = -1;
const T = -2;
const TRACKS: Record<MusicName, Track> = {
  // 清晨：舒缓，三角波为主，轻踩镲
  morning: {
    bpm: 76, root: 60, mode: 0, lead: 'triangle', leadVol: 0.9,
    melody: [4, T, 5, T, 7, T, 5, 4, 2, T, 4, T, 0, T, R, R, 2, T, 4, T, 5, T, 7, T, 9, T, 7, T, 5, T, 4, R],
    bass: [-10, R, R, R, -5, R, R, R, -8, R, R, R, -3, R, R, R, -10, R, R, R, -5, R, R, R, -8, R, -3, R, -10, R, R, R],
    drums: 'h...h...h...h...h...h...h...h.h.',
  },
  // 白天：轻快，方波 + 底鼓军鼓
  day: {
    bpm: 112, root: 62, mode: 0, lead: 'square', leadVol: 0.7,
    melody: [4, R, 7, 5, 4, 2, 4, R, 5, R, 7, 9, 7, 5, 4, R, 2, 4, 5, 4, 2, 0, 2, R, 4, 5, 7, 5, 4, 2, 0, R],
    bass: [-10, R, -10, R, -5, R, -5, R, -8, R, -8, R, -3, R, -3, R, -10, R, -10, R, -5, R, -5, R, -8, R, -3, R, -10, R, -5, R],
    drums: 'k.h.s.h.k.h.s.h.k.h.s.h.k.hks.h.',
  },
  // 黄昏：羽调，缓慢带怀旧
  dusk: {
    bpm: 66, root: 57, mode: 4, lead: 'triangle', leadVol: 1,
    melody: [0, T, T, 2, 3, T, 2, T, 0, T, T, T, -1, R, 2, T, 3, T, 5, T, 3, T, 2, T, 0, T, T, T, R, R, R, R],
    bass: [-10, R, R, R, -7, R, R, R, -5, R, R, R, -7, R, R, R, -10, R, R, R, -7, R, R, R, -5, R, -7, R, -10, R, R, R],
    drums: 'k.......h.......k.......h.......',
  },
  // 冬夜：稀疏高音，徵调
  winter: {
    bpm: 58, root: 64, mode: 3, lead: 'triangle', leadVol: 0.85,
    melody: [7, T, T, T, 5, T, R, R, 4, T, T, T, 2, T, R, R, 0, T, T, T, 2, T, 4, T, 5, T, T, T, R, R, R, R],
    bass: [-12, R, R, R, R, R, R, R, -9, R, R, R, R, R, R, R, -10, R, R, R, R, R, R, R, -7, R, R, R, R, R, R, R],
    drums: '................h.......h.......',
  },
  // 危机：急促，角调，重鼓点
  crisis: {
    bpm: 150, root: 52, mode: 2, lead: 'square', leadVol: 0.6,
    melody: [4, 4, R, 4, 5, R, 4, R, 2, 2, R, 2, 0, R, 2, R, 4, 4, R, 7, 5, R, 4, 2, 0, R, 2, 4, 2, R, 0, R],
    bass: [-8, -8, -8, R, -8, -8, -8, R, -10, -10, -10, R, -10, -10, -10, R, -8, -8, -8, R, -8, -8, -8, R, -5, -5, -5, R, -10, -10, -7, R],
    drums: 'k.hkk.hsk.hkk.hsk.hkk.hsk.hkksks.',
  },
  // 结局：舒展，宫调，琶音收束
  ending: {
    bpm: 72, root: 60, mode: 0, lead: 'triangle', leadVol: 1,
    melody: [0, 2, 4, 7, 9, 7, 4, 2, 0, 2, 4, 7, 9, 7, 4, 2, 2, 4, 7, 9, 12, 9, 7, 4, 4, 2, 0, T, T, T, T, R],
    bass: [-10, R, R, R, -5, R, R, R, -8, R, R, R, -5, R, R, R, -10, R, R, R, -3, R, R, R, -5, R, R, R, -10, R, R, R],
    drums: 'k...h...k...h...k...h...k...h...',
  },
};

let timer: ReturnType<typeof setInterval> | null = null;
let curTrack: MusicName | null = null;
let nextTime = 0;
let step = 0;
let musicGen = 0;

function scheduleStep(tr: Track, st: number, when: number, dur: number) {
  const bus = musicBus!;
  const n = tr.melody.length;
  const i = st % n;
  const m = tr.melody[i];
  if (m !== R && m !== T) {
    // 向后找延音长度
    let len = 1;
    while (len < n && tr.melody[(i + len) % n] === T) len++;
    tone(mtof(degToMidi(tr.root, tr.mode, m)), when, dur * len * 0.95, tr.lead, 0.5 * tr.leadVol, bus, undefined, 0.01);
  }
  const bsv = tr.bass[i % tr.bass.length];
  if (bsv !== R && bsv !== T) tone(mtof(degToMidi(tr.root - 12, tr.mode, bsv + 10)), when, dur * 1.8, 'triangle', 0.7, bus, undefined, 0.01);
  const d = tr.drums[i % tr.drums.length];
  if (d === 'k') tone(130, when, 0.12, 'sine', 0.8, bus, 45);
  else if (d === 's') noise(when, 0.09, 0.4, bus, 'bandpass', 1900, 0.8);
  else if (d === 'h') noise(when, 0.03, 0.2, bus, 'highpass', 7000, 0.7);
}

function startMusic(name: MusicName) {
  const a = ensure();
  if (!a || !musicBus) return;
  stopTimer();
  const tr = TRACKS[name];
  curTrack = name;
  const gen = ++musicGen;
  musicBus.gain.cancelScheduledValues(a.currentTime);
  musicBus.gain.setValueAtTime(0.0001, a.currentTime);
  musicBus.gain.linearRampToValueAtTime(0.16, a.currentTime + 0.6);
  nextTime = a.currentTime + 0.08;
  step = 0;
  const dur = 60 / tr.bpm / 2;
  const tick = () => {
    if (gen !== musicGen || !ctx) return;
    while (nextTime < ctx.currentTime + 0.35) {
      scheduleStep(tr, step, nextTime, dur);
      nextTime += dur;
      step++;
    }
  };
  tick();
  timer = setInterval(tick, 100);
}

function stopTimer() {
  if (timer) clearInterval(timer);
  timer = null;
}

function stopMusic() {
  musicGen++;
  stopTimer();
  curTrack = null;
  if (ctx && musicBus) {
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
    musicBus.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
  }
}

/** 切换背景音乐；null 停止。未解锁/静音时只记下意图，解锁或取消静音后自动开始。 */
export function music(track: MusicName | null): void {
  wanted = track;
  if (track === null) return stopMusic();
  if (track === curTrack && timer) return;
  if (muted || !unlocked) return;
  startMusic(track);
}

export function setMuted(m: boolean): void {
  muted = m;
  try {
    localStorage.setItem(MUTE_KEY, m ? '1' : '0');
  } catch {
    /* 隐私模式等：只在内存生效 */
  }
  if (ctx && master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.03);
  if (m) {
    musicGen++;
    stopTimer();
    curTrack = null;
  } else if (wanted && unlocked) startMusic(wanted);
}

export function isMuted(): boolean {
  return muted;
}
