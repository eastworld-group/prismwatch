import { disc } from '../canvas';
import { INK } from '../shell';
import { bossArt } from './kit';

// A placeholder until its picture is drawn.
export const saltStrider = bossArt(0xffd9a0, { body: { w: 190, h: 190, draw: (c) => { disc(c, 0, 0, 90, INK); disc(c, 0, 0, 84, '#ffd9a0'); } } }, (r, p, pic) => { r.put(pic.body, 0, Math.sin(p.t * 2) * 3); });
