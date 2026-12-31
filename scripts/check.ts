// npm run check：事件卡校验
import { EVENTS } from '../src/data/events';
import { FAMILIES } from '../src/data/families';
import { PEOPLE } from '../src/data/people';
import { BUILDINGS } from '../src/data/buildings';
import { BUILDING_IDS, PERSON_IDS, validateEvents } from '../src/engine/validate';

const actorIds = [...new Set([...PERSON_IDS, ...PEOPLE.map((p) => p.id), ...FAMILIES.map((f) => f.id)])];
const buildingIds = [...new Set([...BUILDING_IDS, ...BUILDINGS.map((b) => b.id)])];
const issues = validateEvents(EVENTS, { actorIds, buildingIds });
const count: Record<string, number> = {};
for (const e of EVENTS) count[e.category] = (count[e.category] ?? 0) + 1;
console.log(`事件 ${EVENTS.length} 张：`, count);
for (const i of issues) console.log(`${i.level === 'error' ? '✗' : '!'} [${i.id}] ${i.msg}`);
const errs = issues.filter((i) => i.level === 'error').length;
console.log(`错误 ${errs}，警告 ${issues.length - errs}`);
process.exit(errs ? 1 : 0);
