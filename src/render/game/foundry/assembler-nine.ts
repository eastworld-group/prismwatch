import { disc } from '../canvas';
import { INK } from '../shell';
import { bossArt } from './kit';

// A placeholder until its picture is drawn.
export const assemblerNine = bossArt(0xffc84a, { body: { w: 190, h: 190, draw: (c) => { disc(c, 0, 0, 90, INK); disc(c, 0, 0, 84, '#ffc84a'); } } }, (r, p, pic) => { r.put(pic.body, 0, Math.sin(p.t * 2) * 3); });
