import { describe, expect, it } from 'vitest';
import { FAMILIES } from '../src/data/families';
import { PEOPLE } from '../src/data/people';
import { BUILDINGS } from '../src/data/buildings';
import { LANDMARKS } from '../src/data/map';
import { PLACES, placePeople } from '../src/ui/immersive/places';
import { sceneAsset } from '../src/ui/immersive/SceneArt';
import { existsSync, readFileSync } from 'node:fs';
import { mk } from './helpers';

describe('immersive village', () => {
  it('retains all residents and named NPCs across locations, without altering their state', () => {
    const gs = mk(); const before = JSON.stringify(gs);
    const found = new Set(PLACES.flatMap(p => placePeople(p, gs)));
    for (const f of FAMILIES) expect(found.has(f.id)).toBe(true);
    for (const p of PEOPLE.filter(p => p.id !== 'chief')) expect(found.has(p.id)).toBe(true);
    expect(JSON.stringify(gs)).toBe(before);
  });
  it('excludes relocated families from their village spots', () => {
    const gs = mk(); const f = gs.families[0]; f.moved = true;
    expect(PLACES.flatMap(p => placePeople(p, gs))).not.toContain(f.id);
  });
  it('ships distinct portrait files for every modeled character and both player options', () => {
    const ids = [...new Set([...FAMILIES.map(f => f.id), ...PEOPLE.map(p => p.id).filter(id => id !== 'chief'), 'chief-m', 'chief-f'])];
    const unique = new Set<string>();
    for (const id of ids) {
      const path = `public/immersive/portraits/${id}.webp`;
      expect(existsSync(path), path).toBe(true);
      unique.add(readFileSync(path).toString('base64'));
    }
    expect(unique.size).toBe(ids.length);
  });
  it('ships a scene for every location and building', () => {
    for (const id of [...PLACES.map(p => p.image), ...BUILDINGS.map(b => b.id), ...LANDMARKS.map(l => l.id), 'village','village-banner','snow-banner']) {
      const path = sceneAsset(id).split('immersive/')[1];
      expect(existsSync(`public/immersive/${path}`), id).toBe(true);
    }
  });
});
