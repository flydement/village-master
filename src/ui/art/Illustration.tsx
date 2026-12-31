import { useMemo } from 'react';
import type { Season } from '../../engine/types';
import { PxSvg } from './px';
import { buildIllustration } from './scenes';
import { SceneArt } from '../immersive/SceneArt';

export { ILLUSTRATION_IDS } from './scenes';

/** 事件插画：160x60 逻辑像素，按 width 放大（默认 320，即 2 倍）。未知 id 回退村口远景。 */
export function PixelIllustration(props: { id: string; season?: Season; width?: number }) {
  const { id, season, width = 320 } = props;
  const px = useMemo(() => buildIllustration(id, season), [id, season]);
  // 取 160 的整数倍，保证像素不糊
  const w = Math.max(160, Math.round(width / 160) * 160);
  return <PxSvg px={px} width={w} title={id} style={{ maxWidth: '100%', height: 'auto' }} />;
}

export function Illustration({ id, width = 320 }: { id: string; season?: Season; width?: number }) {
  return <SceneArt id={id} className="illustrated-event" style={{ width, maxWidth: '100%', aspectRatio: '16 / 7', objectFit: 'cover', borderRadius: 8 }} />;
}
