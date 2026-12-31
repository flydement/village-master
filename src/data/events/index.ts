import type { EventCard } from '../../engine/types';
import { EVENTS_REQUESTS } from './requests';
import { EVENTS_DISPUTES } from './disputes';
import { EVENTS_OFFICIAL } from './official';
import { EVENTS_INVEST } from './invest';
import { EVENTS_DISASTER } from './disaster';
import { EVENTS_MEDIA } from './media';
import { EVENTS_SOCIAL } from './social';
import { EVENTS_AFFAIRS } from './affairs';
import { EVENTS_GRAY } from './gray';

export const EVENTS: EventCard[] = [
  ...EVENTS_REQUESTS,
  ...EVENTS_DISPUTES,
  ...EVENTS_OFFICIAL,
  ...EVENTS_INVEST,
  ...EVENTS_DISASTER,
  ...EVENTS_MEDIA,
  ...EVENTS_SOCIAL,
  ...EVENTS_AFFAIRS,
  ...EVENTS_GRAY,
];
export const EVENT_BY_ID: Record<string, EventCard> = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
