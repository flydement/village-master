import { describe, expect, it } from 'vitest';
import { FAMILIES } from '../src/data/families';
import { PEOPLE } from '../src/data/people';
import { newGame } from '../src/engine';
import { dialoguePersonIds, dialogueScripts, getDialogue } from '../src/ui/immersive/dialogue';

const newState = () => newGame({ origin: 'local', gender: 'm', difficulty: 'normal', chiefName: '王村长' });

describe('village immersive dialogue', () => {
  it('covers each distinct household and named NPC with authored different greetings and responses', () => {
    const ids = [...new Set([...FAMILIES.map(f => f.id), ...PEOPLE.filter(p => p.id !== 'chief').map(p => p.id)])];
    expect(dialoguePersonIds).toEqual(ids);
    expect(Object.keys(dialogueScripts).sort()).toEqual([...ids].sort());
    const gs = newState();
    const scenes = ids.map(id => getDialogue(gs, id)!);
    expect(scenes.every(s => !!s && !!s.name && !!s.introduction && s.topics.length === 4)).toBe(true);
    expect(new Set(scenes.map(s => s.opening)).size).toBe(ids.length);
    for (const topicId of ['life', 'concern', 'future']) {
      expect(new Set(scenes.map(s => s.topics.find(t => t.id === topicId)!.text)).size).toBe(ids.length);
    }
    expect(getDialogue(gs, 'unknown')).toBeNull();
  });
  it('reads actual requests, updated mood and visit date without changing gameplay or old saves', () => {
    const gs = newState();
    const f = gs.families.find(f => f.id === 'chen_laoer')!;
    f.open = [{ kind: 'canal', age: 3 }];
    f.mood = 20;
    f.visited = gs.month;
    const before = JSON.stringify(gs);
    const scene = getDialogue(gs, f.id)!;
    expect(scene.mood).toBe('angry');
    expect(scene.opening).toContain('这个月你还来过一回');
    expect(scene.topics[1].text).toContain('清渠（已挂3个月）');
    expect(JSON.stringify(gs)).toBe(before);
    f.open = []; f.mood = 80; f.moved = true;
    const moved = getDialogue(gs, f.id)!;
    expect(moved.context).toContain('已外出');
    expect(moved.mood).toBe('happy');
    expect(moved.topics[1].text).not.toContain('已挂3个月');
  });
  it('reacts to month, weather and real live village metrics', () => {
    const gs = newState();
    const before = getDialogue(gs, 'deshun')!.topics[3].text;
    gs.month = 10; gs.weather = 'rain'; gs.cash = 765432;
    const after = getDialogue(gs, 'deshun')!.topics[3].text;
    expect(after).not.toEqual(before);
    expect(after).toContain('765,432');
    expect(after).toContain('今天有雨');
    expect(getDialogue(gs, 'lilaoshi')!.topics[3].text).toContain(`学生 ${gs.students}`);
  });
});
