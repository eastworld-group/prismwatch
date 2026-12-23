import { disc } from '../canvas';
import { INK } from '../shell';
import { bossArt } from './kit';

// A placeholder until its picture is drawn.
export const cinderbell = bossArt(0xff8a3a, { body: { w: 190, h: 190, draw: (c) => { disc(c, 0, 0, 90, INK); disc(c, 0, 0, 84, '#ff8a3a'); } } }, (r, p, pic) => { r.put(pic.body, 0, Math.sin(p.t * 2) * 3); });
