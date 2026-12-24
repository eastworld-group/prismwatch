import type { Mount } from '../../contracts/art';
import type { WeaponId } from '../../contracts/ids';
import { WEAPONS } from '../../data/weapons';
import { b, band, box, c, disc, e, f, g, ink, is, line, m, p, tube, w, wl, xy } from './kit';

type Rank = 1 | 2 | 3 | 4 | 5;
const lamps = { red:'#ff5035', green:'#57ed89', blue:'#4bceff' };
const flare = (x:number,y:number) => xy(x,y,p('M0 -11L4 -4L11 0L4 4L0 11L-4 4L-11 0L-4 -4Z',wl,2.5));

// Heads are drawn at their final texture resolution. The bright cutouts are
// at least one battle pixel across. Each head keeps a different skyline.
function head(weapon: WeaponId, light: string, trim: string): string {
  const post=band(0,-34,16,35,m,4);
  const lens=(x:number,y:number,r:number)=>disc(x,y,r,light,4)+disc(x+2,y-2,r*.42,wl,0);
  switch(weapon) {
    case 'popgun':
      return band(0,-39,17,39,c,4)+band(0,-47,30,15,trim)+
        e(0,-47,15,5,is,3)+line('M-7 -47H7',light,4)+band(0,-23,22,10,trim,3);
    case 'seeker-missiles':
      return [-14,14,0].map(x=>xy(x,x? -40:-51,
        p('M-7 31V13L0 0L7 13V31Z',w,4)+p('M-7 14L0 0L7 14Z',light,3))).join('')+
        p('M-23 -22H23L16 -3H-16Z',m,4)+line('M-15 -15H15',trim,6);
    case 'siege-rocket':
      return p('M0 -33L-22 -9V1L0 -7L22 1V-9Z',trim,4)+
        p('M-10 -8Q-19 -36 0 -51Q19 -36 10 -8Z',light,5)+
        f('M2 -42Q10 -34 9 -21L4 -23Z',wl)+band(0,-20,25,9,trim,3);
    case 'lance-laser':
      return tube('M0 -30V-48',light,9)+lens(0,-31,12)+
        band(0,-26,24,23,c)+band(0,-31,34,11,trim,4)+line('M1 -15V-6',light,6);
    case 'rail-driver':
      return p('M-18 -7V-51L-7 -42V-7Z M18 -7V-51L7 -42V-7Z',trim,4)+
        f('M-5 -12V-30L0 -40L5 -30V-12Z',light)+band(0,-18,41,14,m,4);
    case 'arc-coil':
      return tube('M0 -6V-38',light,9)+band(0,-19,40,10,trim,3)+
        band(0,-30,31,9,trim,3)+lens(0,-41,10);
    case 'cryo-beam':
      return p('M-10 -6L-23 -32L-20 -40L-7 -29L0 -51L7 -29L20 -40L23 -32L10 -6Z',light,4)+
        f('M0 -45L4 -28L0 -14L-4 -28Z',wl)+band(0,-15,32,12,trim,4);
    case 'scorch-jet':
      return band(-11,-32,17,31,c,4)+post+
        p('M-6 -27Q-15 -37 8 -52L7 -41L16 -45Q23 -32 15 -24Z',light,4)+
        f('M-1 -27L5 -40L12 -27Z','#ffeb77')+p('M-11 -27H21L12 -12H0Z',trim,4);
    case 'gravity-charge':
      return p('M-4 -3L-21 -17L-23 -38L-13 -30L0 -14L13 -30L23 -38L21 -17L4 -3Z',trim,4)+
        disc(0,-37,14,ink,4)+disc(0,-37,10,light,0)+disc(0,-37,6,is,0);
    case 'shield-pylon':
      return post+p('M0 -51L22 -43L18 -21L0 -8L-18 -21L-22 -43Z',light,4)+
        p('M0 -43L14 -38L11 -25L0 -17Z',m,0)+line('M-10 -37L-8 -28',wl,5);
    case 'buzz-blade':
      return post+p('M-21 -32L-14 -37L-14 -47L-5 -44L3 -52L8 -44L19 -42L16 -33L23 -24L13 -21L10 -12L0 -15L-9 -10L-13 -20L-22 -22Z',trim,4)+
        lens(0,-31,10);
    // Stand-ins, simple on purpose: three rings, and the bell of a horn.
    case 'ray-gun':
      return post+[9,16,23].map(r=>disc(0,-31,r,'none',4)).reverse().join('')+lens(0,-31,8)+band(0,-14,22,9,trim,3);
    case 'sonic-horn':
      return band(0,-20,12,18,c,4)+p('M-7 -20L-23 -50H23L7 -20Z',trim,4)+e(0,-50,23,5,is,3)+line('M-13 -44H13',light,4);
  }
}

export function getMountArt(weapon: WeaponId, rank: Rank): { svg: string; box: 60 } {
  const light=lamps[WEAPONS.find(w=>w.id===weapon)!.colour];
  const metal=rank===5?wl:rank>=3?b:rank===2?'#b9d3db':'#e5884a';
  const device=head(weapon,light,metal);
  const twin=rank===2||rank===4;
  const pair=[-1,1].map(sign=>xy(sign*11,rank===4&&sign>0?-8:-3,g('scale(.57 .81)',device),sign*4)).join('');
  const solo=g('scale('+(rank===1 ? .89 : .97)+')',device);
  const wings=rank<3?'':[-1,1].map(sign=>g('scale('+sign+' 1)',
    p(rank===5?'M10 0L12 -19L27 -35L26 -19L22 -16L24 -11L16 0Z':
      'M11 0L15 -21L27 -28L24 -8L20 0Z',metal,4)+
    (rank===5?line('M17 -11L22 -21',light,5):''))).join('');
  const base=rank<=2?band(0,-7,rank===2?40:28,10,metal,4)+line('M-7 -2H7',light,4):
    box(-19,-12,38,15,4,metal,4)+box(-12,-9,24,8,3,is,0)+line('M-7 -5H7',light,5);
  const art=(twin?pair:solo)+wings+base+(rank===5?flare(16,-40):'');
  return { svg:'<g stroke-linejoin="round" stroke-linecap="round">'+xy(30,54,art)+'</g>', box:60 };
}

/** A weapon at its first rank, on its bracket. */
export const device = (weapon: WeaponId, m: Pick<Mount, 'x' | 'y' | 'turn' | 'scale'>): string =>
  g(`translate(${m.x} ${m.y}) rotate(${m.turn}) scale(${m.scale}) translate(-30 -54)`, getMountArt(weapon, 1).svg);
