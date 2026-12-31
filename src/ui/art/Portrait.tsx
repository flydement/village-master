import { useMemo, useState } from 'react';
import type { Gender } from '../../engine/types';
import { HOUSEHOLD_PEOPLE } from '../../data/householdMembers';
import { FAMILIES } from '../../data/families';
import { Px, PxSvg, hashStr } from './px';

type Mood = 'happy' | 'normal' | 'sad' | 'angry';
type Hair = 'crop' | 'bald' | 'long' | 'pony' | 'bun' | 'curly' | 'side' | 'perm' | 'bob' | 'cap' | 'helmet';
type Outfit = 'plain' | 'zhongshan' | 'suit' | 'robe' | 'jacket' | 'tee' | 'apron' | 'hoodie' | 'vest' | 'shirt';

interface Spec {
  skin: number; // 0..5
  hair: string;
  hairStyle: Hair;
  outfit: Outfit;
  shirt: string;
  bg: string;
  old?: boolean;
  female?: boolean;
  glasses?: 'round' | 'sun' | 'thin';
  beard?: 'white' | 'stubble' | 'mustache';
  extra?: 'briefcase' | 'abacus' | 'headphones' | 'cane' | 'chalk' | 'chain' | 'camera' | 'smile' | 'helmet' | 'flag' | 'earring' | 'lanyard';
  cheeks?: boolean;
}

const SKIN = ['#f7dcc2', '#f0c6a0', '#e2aa7c', '#c98d60', '#a76d45', '#7e4d2f'];
const SKIN_D = ['#dcb799', '#d1a27c', '#c28a5e', '#a96f46', '#85502d', '#5f3519'];
const HAIR = ['#1d1a1a', '#2f2420', '#4b3526', '#6d4b30', '#8f9296', '#e6e6e2'];
const SHIRTS = ['#3d6b8c', '#a8473a', '#4f7d4d', '#8a6d3b', '#6a5a86', '#2f3e4e', '#c9a14a', '#7a8f96'];
const BGS = ['#c9dfc6', '#e6d3a3', '#cfd8e3', '#e7c8b8', '#d9d1e6', '#c7dbd9'];

/** 12 位关键人物（chief 另算）。每人 1~2 个一眼可认的特征 */
const KEY: Record<string, Spec> = {
  laozhou: { skin: 1, hair: HAIR[0], hairStyle: 'crop', outfit: 'zhongshan', shirt: '#3a4a58', bg: BGS[2], old: true, extra: 'briefcase' },
  deshun: { skin: 1, hair: HAIR[4], hairStyle: 'side', outfit: 'vest', shirt: '#6b5a3c', bg: BGS[1], old: true, glasses: 'round', extra: 'abacus' },
  chensangong: { skin: 1, hair: HAIR[5], hairStyle: 'bald', outfit: 'robe', shirt: '#2f3a44', bg: BGS[3], old: true, beard: 'white' },
  akai: { skin: 2, hair: HAIR[1], hairStyle: 'side', outfit: 'hoodie', shirt: '#d9822b', bg: BGS[5], extra: 'headphones', cheeks: true },
  qishen: { skin: 1, hair: HAIR[5], hairStyle: 'bun', outfit: 'jacket', shirt: '#7b5d86', bg: BGS[4], old: true, female: true, extra: 'cane' },
  laolai: { skin: 2, hair: HAIR[1], hairStyle: 'crop', outfit: 'tee', shirt: '#8d8a6a', bg: BGS[1], extra: 'smile' },
  lilaoshi: { skin: 0, hair: HAIR[1], hairStyle: 'side', outfit: 'shirt', shirt: '#dfe6ea', bg: BGS[0], glasses: 'thin', extra: 'chalk' },
  zhaofu: { skin: 1, hair: HAIR[0], hairStyle: 'side', outfit: 'jacket', shirt: '#26313b', bg: BGS[2], extra: 'lanyard' },
  laohei: { skin: 4, hair: HAIR[0], hairStyle: 'helmet', outfit: 'vest', shirt: '#c9a14a', bg: BGS[3], extra: 'chain', beard: 'stubble' },
  wangzong: { skin: 1, hair: HAIR[0], hairStyle: 'side', outfit: 'suit', shirt: '#1f2933', bg: BGS[4], glasses: 'sun' },
  xiaoman: { skin: 0, hair: HAIR[1], hairStyle: 'pony', outfit: 'tee', shirt: '#e0707a', bg: BGS[0], female: true, extra: 'camera', cheeks: true },
  lanjie: { skin: 1, hair: HAIR[2], hairStyle: 'perm', outfit: 'apron', shirt: '#c85a4f', bg: BGS[1], female: true, extra: 'earring', cheeks: true },
};

const CHIEF: Record<Gender, Spec> = {
  m: { skin: 1, hair: HAIR[0], hairStyle: 'crop', outfit: 'shirt', shirt: '#4a6d8c', bg: BGS[0], extra: 'flag' },
  f: { skin: 1, hair: HAIR[0], hairStyle: 'pony', outfit: 'shirt', shirt: '#4a6d8c', bg: BGS[0], female: true, extra: 'flag' },
};

let famMap: Map<string, (typeof FAMILIES)[number]['look']> | null = null;
function famLook(id: string) {
  if (!famMap || famMap.size !== FAMILIES.length) famMap = new Map(FAMILIES.map((f) => [f.id, f.look]));
  return famMap.get(id);
}

/** 户 id -> 确定性外观（读 families.look，缺则按 id 哈希） */
function familySpec(id: string): Spec {
  const h = hashStr(id);
  const look = famLook(id);
  const pick = (n: number, sh: number) => (h >>> sh) % n;
  const old = look ? look.old : pick(100, 3) < 30;
  const female = look ? look.female : pick(2, 5) === 1;
  const skin = look ? Math.min(5, look.skin) : [0, 1, 1, 2, 2, 3][pick(6, 7)];
  const hairIdx = look ? Math.min(5, look.hair) : pick(4, 10);
  const maleStyles: Hair[] = ['crop', 'side', 'crop', 'bald', 'cap', 'side'];
  const femaleStyles: Hair[] = ['bob', 'pony', 'bun', 'long', 'perm', 'bob'];
  const outfits: Outfit[] = female ? ['jacket', 'tee', 'apron', 'shirt', 'plain'] : ['tee', 'jacket', 'shirt', 'vest', 'plain'];
  let hairStyle = (female ? femaleStyles : maleStyles)[pick(6, 13)];
  if (old && !female && pick(3, 16) === 0) hairStyle = 'bald';
  return {
    skin,
    hair: old ? HAIR[pick(2, 17) ? 4 : 5] : HAIR[Math.min(hairIdx, 3)],
    hairStyle,
    outfit: outfits[pick(outfits.length, 19)],
    shirt: SHIRTS[look ? look.shirt % SHIRTS.length : pick(SHIRTS.length, 21)],
    bg: BGS[pick(BGS.length, 24)],
    old,
    female,
    glasses: pick(100, 26) < 14 ? 'round' : undefined,
    beard: !female && old && hairStyle !== 'bald' && pick(100, 8) < 25 ? 'white' : !female && !old && pick(100, 28) < 10 ? 'stubble' : undefined,
    cheeks: pick(100, 4) < 30,
  };
}

function specFor(id: string, gender?: Gender): Spec {
  if (id === 'chief') return CHIEF[gender ?? 'm'];
  return KEY[id] ?? familySpec(id);
}

const OUT = '#2a1f19';

function drawHeadShape(p: Px, skin: string) {
  // 脸：x10..21 y8..21 圆角
  p.rect(12, 8, 8, 1, skin);
  p.rect(11, 9, 10, 1, skin);
  p.rect(10, 10, 12, 10, skin);
  p.rect(11, 20, 10, 1, skin);
  p.rect(12, 21, 8, 1, skin);
}

function drawHairBack(p: Px, s: Spec) {
  const c = s.hair;
  if (s.hairStyle === 'long') {
    p.rect(8, 8, 16, 20, c);
  } else if (s.hairStyle === 'pony') {
    p.rect(22, 10, 3, 8, c);
    p.rect(24, 14, 2, 8, c);
    p.rect(22, 10, 1, 1, '#d84b5b');
  } else if (s.hairStyle === 'perm') {
    p.rect(8, 7, 16, 13, c);
  } else if (s.hairStyle === 'bob') {
    p.rect(8, 8, 16, 14, c);
  } else if (s.hairStyle === 'bun') {
    p.rect(13, 2, 6, 4, c);
    p.rect(14, 1, 4, 1, c);
  }
}

function drawBody(p: Px, s: Spec) {
  const c = s.shirt;
  const dark = shade(c, -28);
  // 肩
  p.rect(8, 24, 16, 1, c);
  p.rect(6, 25, 20, 1, c);
  p.rect(4, 26, 24, 6, c);
  p.rect(4, 26, 1, 6, dark);
  p.rect(27, 26, 1, 6, dark);
  // 脖子
  p.rect(14, 22, 4, 3, SKIN_D[s.skin]);
  // 领口
  switch (s.outfit) {
    case 'zhongshan':
      p.rect(13, 23, 6, 2, c);
      p.rect(13, 23, 1, 2, dark);
      p.rect(18, 23, 1, 2, dark);
      p.rect(16, 25, 1, 7, dark);
      p.rect(9, 28, 4, 3, dark); // 口袋
      p.rect(10, 28, 2, 1, '#c9b27a'); // 钢笔
      p.set(16, 26, '#d7c27a');
      p.set(16, 29, '#d7c27a');
      break;
    case 'suit':
      p.rect(13, 24, 6, 8, '#e9eef0');
      p.set(15, 24, '#a8473a'); // 领带
      p.rect(15, 25, 2, 1, '#a8473a');
      p.rect(15, 26, 2, 5, '#a8473a');
      p.rect(12, 24, 1, 8, dark);
      p.rect(19, 24, 1, 8, dark);
      p.set(11, 24, dark);
      p.set(20, 24, dark);
      break;
    case 'robe': {
      p.rect(13, 23, 6, 1, dark);
      for (let i = 0; i < 6; i++) p.set(14 + i - Math.floor(i / 3), 24 + i, dark);
      p.rect(9, 26, 1, 6, dark);
      p.set(18, 24, '#b9a678');
      p.set(17, 27, '#b9a678');
      p.set(16, 30, '#b9a678');
      break;
    }
    case 'jacket':
      p.rect(13, 23, 2, 3, dark);
      p.rect(17, 23, 2, 3, dark);
      p.rect(16, 25, 1, 7, dark);
      break;
    case 'hoodie':
      p.rect(11, 24, 10, 2, shade(c, 18));
      p.rect(10, 25, 1, 3, shade(c, 18));
      p.rect(21, 25, 1, 3, shade(c, 18));
      p.rect(14, 26, 1, 4, '#f4ead0');
      p.rect(17, 26, 1, 4, '#f4ead0');
      break;
    case 'tee':
      p.rect(13, 23, 6, 1, dark);
      p.rect(14, 24, 4, 1, dark);
      break;
    case 'apron':
      p.rect(9, 26, 14, 6, '#f1e8d2');
      p.rect(9, 26, 14, 1, '#d9cfb4');
      p.rect(12, 28, 8, 2, '#e4d9ba');
      p.rect(9, 24, 1, 3, '#f1e8d2');
      p.rect(22, 24, 1, 3, '#f1e8d2');
      break;
    case 'vest':
      p.rect(9, 26, 5, 6, shade(c, -16));
      p.rect(18, 26, 5, 6, shade(c, -16));
      p.rect(14, 24, 4, 8, '#e9e2cf');
      p.rect(15, 24, 2, 1, '#cfc7b0');
      break;
    case 'shirt':
      p.rect(13, 23, 2, 2, '#f2f2ee');
      p.rect(17, 23, 2, 2, '#f2f2ee');
      p.rect(15, 24, 2, 8, shade(c, 12));
      p.set(16, 26, '#e9e2cf');
      p.set(16, 29, '#e9e2cf');
      break;
    default:
      p.rect(14, 23, 4, 1, dark);
  }
}

function shade(hex: string, d: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, v + d));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

function drawHairFront(p: Px, s: Spec) {
  const c = s.hair;
  const hi = shade(c, 28);
  switch (s.hairStyle) {
    case 'bald':
      p.rect(9, 12, 1, 4, c);
      p.rect(22, 12, 1, 4, c);
      p.rect(10, 10, 1, 2, c);
      p.rect(21, 10, 1, 2, c);
      p.rect(13, 9, 3, 1, shade(SKIN[s.skin], 14));
      break;
    case 'helmet': {
      const y = '#f2c230';
      p.rect(11, 4, 10, 1, y);
      p.rect(9, 5, 14, 5, y);
      p.rect(7, 9, 18, 2, shade(y, -35));
      p.rect(15, 4, 2, 6, shade(y, -22));
      p.rect(11, 6, 2, 1, '#fff2a8');
      p.rect(9, 11, 1, 2, c);
      p.rect(22, 11, 1, 2, c);
      break;
    }
    case 'cap': {
      const k = '#4a6a52';
      p.rect(11, 5, 10, 1, k);
      p.rect(9, 6, 14, 4, k);
      p.rect(7, 9, 18, 2, shade(k, -30));
      p.rect(11, 6, 3, 1, shade(k, 24));
      break;
    }
    case 'curly':
    case 'perm': {
      p.rect(10, 5, 12, 1, c);
      p.rect(8, 6, 16, 2, c);
      p.rect(8, 8, 16, 2, c);
      for (let x = 8; x < 24; x += 2) p.set(x, 5 + ((x >> 1) & 1), hi);
      p.rect(8, 10, 2, 8, c);
      p.rect(22, 10, 2, 8, c);
      p.rect(10, 10, 12, 1, c);
      p.set(12, 11, c);
      p.set(19, 11, c);
      break;
    }
    case 'long':
    case 'bob': {
      p.rect(11, 6, 10, 1, c);
      p.rect(9, 7, 14, 3, c);
      p.rect(9, 10, 2, 12, c);
      p.rect(21, 10, 2, 12, c);
      p.rect(10, 10, 12, 1, c);
      p.rect(11, 11, 4, 1, c);
      p.rect(18, 11, 3, 1, c);
      p.rect(12, 7, 3, 1, hi);
      break;
    }
    case 'pony':
    case 'bun': {
      p.rect(11, 6, 10, 1, c);
      p.rect(9, 7, 14, 3, c);
      p.rect(9, 10, 1, 6, c);
      p.rect(22, 10, 1, 6, c);
      p.rect(10, 10, 12, 1, c);
      p.rect(12, 11, 3, 1, c);
      p.rect(19, 11, 2, 1, c);
      p.rect(12, 7, 3, 1, hi);
      break;
    }
    case 'side': {
      p.rect(11, 6, 10, 1, c);
      p.rect(9, 7, 14, 3, c);
      p.rect(9, 10, 1, 4, c);
      p.rect(22, 10, 1, 4, c);
      p.rect(10, 10, 12, 1, c);
      p.rect(10, 11, 6, 1, c);
      p.rect(11, 7, 4, 1, hi);
      break;
    }
    default: {
      // crop
      p.rect(11, 6, 10, 1, c);
      p.rect(9, 7, 14, 3, c);
      p.rect(9, 10, 1, 4, c);
      p.rect(22, 10, 1, 4, c);
      p.rect(10, 10, 12, 1, c);
      p.rect(12, 7, 3, 1, hi);
    }
  }
}

function drawFace(p: Px, s: Spec, mood: Mood) {
  const dk = SKIN_D[s.skin];
  // 耳
  p.rect(9, 14, 1, 3, dk);
  p.rect(22, 14, 1, 3, dk);
  // 鼻
  p.rect(15, 16, 2, 2, dk);
  const brow = s.hair === HAIR[5] || s.hair === HAIR[4] ? '#8b8b88' : s.hair;
  const eye = OUT;
  // 眉毛 + 眼睛
  if (mood === 'angry') {
    p.set(11, 11, brow);
    p.set(12, 12, brow);
    p.set(13, 12, brow);
    p.set(20, 11, brow);
    p.set(19, 12, brow);
    p.set(18, 12, brow);
  } else if (mood === 'sad') {
    p.set(11, 12, brow);
    p.set(12, 12, brow);
    p.set(13, 11, brow);
    p.set(20, 12, brow);
    p.set(19, 12, brow);
    p.set(18, 11, brow);
  } else {
    const dy = mood === 'happy' ? -1 : 0;
    p.rect(11, 12 + dy, 3, 1, brow);
    p.rect(18, 12 + dy, 3, 1, brow);
  }
  if (mood === 'happy') {
    // 笑眼：弧形
    p.set(12, 15, eye);
    p.set(13, 14, eye);
    p.set(14, 15, eye);
    p.set(17, 15, eye);
    p.set(18, 14, eye);
    p.set(19, 15, eye);
  } else {
    p.rect(12, 14, 2, 2, eye);
    p.rect(18, 14, 2, 2, eye);
    p.set(12, 14, '#ffffff');
    p.set(18, 14, '#ffffff');
    if (mood === 'sad') {
      p.set(13, 16, '#8fc3e8'); // 泪光
    }
  }
  if (s.cheeks || mood === 'happy') {
    p.set(11, 18, '#e9918a');
    p.set(20, 18, '#e9918a');
  }
  // 嘴
  const m = '#7a2f2a';
  if (mood === 'happy') {
    p.set(13, 18, m);
    p.rect(14, 19, 4, 1, m);
    p.set(18, 18, m);
    p.rect(15, 19, 2, 1, '#f8f0e8');
  } else if (mood === 'sad') {
    p.rect(15, 19, 2, 1, m);
    p.set(14, 20, m);
    p.set(17, 20, m);
  } else if (mood === 'angry') {
    p.rect(14, 19, 4, 1, m);
    p.rect(13, 20, 1, 1, m);
    p.rect(18, 20, 1, 1, m);
  } else {
    p.rect(14, 19, 4, 1, m);
  }
  // 年龄纹
  if (s.old) {
    p.rect(13, 10, 6, 1, dk);
    p.set(12, 17, dk);
    p.set(19, 17, dk);
    p.set(11, 15, dk);
    p.set(20, 15, dk);
    p.set(13, 19, dk);
  }
  // 胡子
  if (s.beard === 'white') {
    const w = '#eeeeea';
    p.rect(10, 17, 12, 1, w);
    p.rect(10, 18, 2, 4, w);
    p.rect(20, 18, 2, 4, w);
    p.rect(11, 20, 10, 3, w);
    p.rect(12, 23, 8, 2, w);
    p.rect(14, 25, 4, 2, w);
    p.rect(13, 18, 6, 1, w);
    p.rect(14, 19, 4, 1, mood === 'happy' ? m : '#c9c9c4');
    p.rect(14, 21, 3, 1, '#d4d4cf');
  } else if (s.beard === 'stubble') {
    p.dither(11, 18, 10, 4, shade(SKIN[s.skin], -60), 0);
    p.rect(14, 19, 4, 1, m);
  } else if (s.beard === 'mustache') {
    p.rect(13, 18, 6, 1, s.hair);
  }
  // 眼镜
  if (s.glasses === 'round') {
    const g = '#3a2f28';
    p.rect(11, 13, 4, 1, g);
    p.rect(11, 16, 4, 1, g);
    p.rect(11, 13, 1, 4, g);
    p.rect(14, 13, 1, 4, g);
    p.rect(17, 13, 4, 1, g);
    p.rect(17, 16, 4, 1, g);
    p.rect(17, 13, 1, 4, g);
    p.rect(20, 13, 1, 4, g);
    p.rect(15, 14, 2, 1, g);
    p.set(12, 14, '#ffffff');
    p.set(18, 14, '#ffffff');
  } else if (s.glasses === 'thin') {
    const g = '#555d66';
    p.rect(11, 13, 4, 1, g);
    p.rect(11, 16, 4, 1, g);
    p.rect(11, 13, 1, 4, g);
    p.rect(14, 13, 1, 4, g);
    p.rect(17, 13, 4, 1, g);
    p.rect(17, 16, 4, 1, g);
    p.rect(17, 13, 1, 4, g);
    p.rect(20, 13, 1, 4, g);
    p.rect(15, 14, 2, 1, g);
  } else if (s.glasses === 'sun') {
    const g = '#111820';
    p.rect(10, 13, 5, 3, g);
    p.rect(17, 13, 5, 3, g);
    p.rect(15, 13, 2, 1, g);
    p.set(11, 13, '#5c7488');
    p.set(18, 13, '#5c7488');
    p.rect(9, 13, 1, 1, g);
    p.rect(22, 13, 1, 1, g);
  }
}

function drawExtra(p: Px, s: Spec) {
  switch (s.extra) {
    case 'briefcase': {
      p.rect(22, 27, 8, 5, '#6b4524');
      p.rect(22, 27, 8, 1, '#8a5c32');
      p.rect(25, 26, 2, 1, '#2a1f19');
      p.rect(25, 28, 2, 1, '#d7b765');
      break;
    }
    case 'abacus': {
      p.rect(1, 25, 12, 7, '#6b4524');
      p.rect(2, 26, 10, 5, '#d8c394');
      p.rect(2, 28, 10, 1, '#6b4524');
      for (let i = 0; i < 4; i++) {
        p.rect(3 + i * 2 + (i % 2), 26, 1, 2, '#2a1f19');
        p.rect(3 + i * 2 + ((i + 1) % 2), 29, 1, 2, '#2a1f19');
      }
      break;
    }
    case 'headphones': {
      const k = '#232a30';
      p.rect(9, 5, 1, 1, k);
      p.rect(10, 4, 12, 1, k);
      p.rect(22, 5, 1, 1, k);
      p.rect(8, 6, 1, 8, k);
      p.rect(23, 6, 1, 8, k);
      p.rect(7, 12, 3, 5, '#e8403a');
      p.rect(22, 12, 3, 5, '#e8403a');
      p.rect(7, 12, 1, 5, '#a02a26');
      p.rect(24, 12, 1, 5, '#a02a26');
      break;
    }
    case 'cane': {
      const k = '#6b4524';
      p.rect(2, 24, 3, 1, k);
      p.rect(1, 25, 1, 7, k);
      p.rect(2, 24, 1, 2, '#8a5c32');
      break;
    }
    case 'chalk': {
      p.rect(24, 27, 2, 4, '#f4f4f0');
      p.rect(24, 27, 1, 4, '#d6d6d0');
      p.rect(26, 29, 1, 1, '#f4f4f0');
      p.rect(2, 28, 4, 1, '#f4f4f0');
      break;
    }
    case 'chain': {
      const g = '#f2c230';
      for (let i = 0; i < 8; i++) p.set(11 + i, 24 + Math.min(i, 7 - i), g);
      p.rect(15, 28, 2, 2, g);
      break;
    }
    case 'camera': {
      p.rect(2, 25, 10, 7, '#262c33');
      p.rect(3, 24, 4, 1, '#262c33');
      p.rect(5, 27, 4, 4, '#4a5560');
      p.rect(6, 28, 2, 2, '#8fc3e8');
      p.set(10, 26, '#e8403a');
      p.rect(8, 22, 1, 3, '#262c33');
      break;
    }
    case 'smile':
      p.rect(24, 22, 3, 1, '#8d8a6a'); // 衣领歪斜
      break;
    case 'flag':
      p.rect(22, 27, 5, 3, '#c8372d');
      p.rect(22, 27, 1, 5, '#2a1f19');
      p.rect(24, 28, 1, 1, '#f2c230');
      break;
    case 'earring':
      p.rect(9, 17, 1, 2, '#f2c230');
      p.rect(22, 17, 1, 2, '#f2c230');
      p.rect(9, 16, 1, 1, '#f2c230');
      break;
    case 'lanyard':
      p.rect(13, 24, 1, 5, '#c8372d');
      p.rect(18, 24, 1, 5, '#c8372d');
      p.rect(14, 29, 4, 3, '#f4f0e0');
      p.rect(15, 30, 2, 1, '#c8372d');
      break;
    default:
  }
}

const cache = new Map<string, Px>();

export function buildPortrait(id: string, mood: Mood = 'normal', gender?: Gender): Px {
  const key = `${id}|${mood}|${gender ?? ''}|${famMap?.size ?? 0}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const s = specFor(id, gender);
  const p = new Px(32, 32);
  // 背景：纯色 + 暗角 + 地面
  p.rect(0, 0, 32, 32, s.bg);
  p.rect(0, 0, 32, 1, shade(s.bg, -20));
  p.rect(0, 31, 32, 1, shade(s.bg, -20));
  p.rect(0, 0, 1, 32, shade(s.bg, -20));
  p.rect(31, 0, 1, 32, shade(s.bg, -20));
  p.dither(1, 1, 30, 3, shade(s.bg, 10), 0);
  p.rect(2, 3, 28, 1, shade(s.bg, 6));
  drawHairBack(p, s);
  drawBody(p, s);
  drawHeadShape(p, SKIN[s.skin]);
  // 下巴暗面
  p.rect(12, 21, 8, 1, SKIN_D[s.skin]);
  drawFace(p, s, mood);
  drawHairFront(p, s);
  drawExtra(p, s);
  // 头像外框的整体描边：对非背景像素加一圈深色（仅头与肩，不碰背景边框）
  const edge = new Px(32, 32);
  for (let y = 1; y < 31; y++)
    for (let x = 1; x < 31; x++) {
      const c = p.get(x, y);
      if (!c) continue;
      const bgc = c === s.bg || c === shade(s.bg, 10) || c === shade(s.bg, 6) || c === shade(s.bg, -20);
      if (bgc) {
        const nb = [p.get(x - 1, y), p.get(x + 1, y), p.get(x, y - 1), p.get(x, y + 1)];
        const hit2 = nb.some((n) => n && n !== s.bg && n !== shade(s.bg, 10) && n !== shade(s.bg, 6) && n !== shade(s.bg, -20));
        if (hit2) edge.set(x, y, OUT);
      }
    }
  p.blit(edge, 0, 0);
  cache.set(key, p);
  return p;
}

export const KEY_PORTRAIT_IDS = ['chief', ...Object.keys(KEY)];

function PixelPortrait(props: { id: string; size?: number; mood?: Mood; gender?: Gender }) {
  const { id, size = 96, mood = 'normal', gender } = props;
  const px = useMemo(() => buildPortrait(id, mood, gender), [id, mood, gender]);
  // 整数倍放大
  const w = Math.max(32, Math.round(size / 32) * 32);
  return <PxSvg px={px} width={w} title={id} />;
}

/** The original pixel portraits remain the local fallback for a missing image. */
export const IMMERSIVE_PORTRAIT_IDS = new Set([...HOUSEHOLD_PEOPLE.map(f => f.id), ...Object.keys(KEY), 'chief-m', 'chief-f']);
export function Portrait(props: { id: string; size?: number; mood?: Mood; gender?: Gender }) {
  const asset = props.id === 'chief' ? `chief-${props.gender ?? 'm'}` : props.id;
  return <PaintedPortrait key={asset} asset={asset} {...props} />;
}
function PaintedPortrait({ asset, ...props }: { asset: string; id: string; size?: number; mood?: Mood; gender?: Gender }) {
  const [failed, setFailed] = useState(false);
  const size = props.size ?? 96;
  if (failed || !IMMERSIVE_PORTRAIT_IDS.has(asset)) return <PixelPortrait {...props} />;
  return <img className="immersive-portrait" src={`${import.meta.env.BASE_URL}immersive/portraits/${asset}.webp`} alt="" width={size} height={size} data-mood={props.mood ?? 'normal'} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
