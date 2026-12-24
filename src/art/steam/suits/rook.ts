import type { Build, Suit, Tier } from '../contract';
import { patch, b, band, bl, box, c, cl, cs, disc, e, f, facet, g, hot, hub, ink, is, l, line, ll, ls, m, mark, ml, p, repeat, rim, stud, sun, trim, tube, vents, w, wl, xy } from '../kit';

const orange = '#f36c1c', ember = '#ff4429';
const metal = (i: Tier) => i < 2 ? ml : i === 2 ? c : orange;
const reach = (i: Tier) => ([150,172,187,210,234,249,265,281] as const)[i];
const scale = (n: number, svg: string) => g('scale('+n+')', svg);

// The glass is set between two compression collars. The liquid lights the fittings.
function tank(i: Tier, stone: boolean) {
  const light=stone ? '#ff3420' : hot;
  return box(-53,-24,106,48,20,is,6)+box(-44,-18,88,36,15,stone?'#ae1d21':'#bc3913',0)+
    box(-42,-14,84,26,12,light,0)+box(-38,-8,76,12,6,stone?'#ff8964':sun,0)+
    f('M-29 -16H-7L-22 12H-36Z M4 -16H12L-2 10H-9Z',wl)+
    (i>=5&&!stone?e(0,0,65,40,'url(#amber)',0):'')+
    repeat([-49,49],x=>band(x,-27,16,54,trim(i)))+line('M12 -13H33',wl,4);
}

// Hand-hewn stone in two iron hoops. The interrupted contour and fractures
// stay visible even when the stone is shrunk to fit a spare-ammunition crane.
function boulder(i: Tier) {
  const stone='M-108 -12L-94 -59L-64 -91L-17 -108L27 -104L59 -92L94 -53L108 -9L104 26L83 68L45 98L11 109L-38 103L-74 82L-100 43Z';
  return p(stone,'#998475',9)+
    f('M-104 -10L-91 -52L-63 -78L-64 -23L-34 3L-53 36L-13 64L40 53L89 34L75 72L16 103L-38 99L-72 78L-96 42Z','#5d4b4b')+
    f('M-77 -71L-20 -103L25 -99L57 -87L86 -52L63 -59L28 -42L-3 -59L-32 -44Z','#dfc39c')+
    f('M3 -50L29 -42L47 -16L23 -4L-1 -13Z M64 0L96 -18L99 21L77 48Z','#bfa58b')+
    line('M37 -96L28 -66L41 -51L23 -26L26 -5M41 -51L56 -48L73 -68M-97 29L-60 19L-45 33L-19 27L-8 48M-45 33L-50 68',ink,6)+
    (i>=6?line('M37 -94L28 -66L41 -51L23 -26M-96 29L-60 19L-45 33L-19 27',ember,3):'')+
    facet('M-102 -29Q-4 18 101 -37L108 -12Q6 43 -108 -4Z',m,'M-102 -27L-59 -12L-64 8L-105 -5Z','M54 -16L81 -27L88 -4L58 6Z','',5)+
    facet('M-44 -99Q-17 0 -44 100L-16 107Q18 4 -16 -108Z',m,'M-29 13L-4 10L-19 103L-42 98Z','M-33 -94L-24 -98L-11 -34L-21 -34Z','',5)+
    repeat([-77,63],x=>stud(x,-3,ml,5))+stud(-19,56,ml,5)+stud(-22,-60,ml,5)+
    hub(-15,3,19,19,trim(i))+disc(-15,3,9,ember,3);
}
function catapult(i: Tier) {
  const t=trim(i);
  return facet('M-320 -56L-253 -97L-211 -98L-142 -74V78L-218 102L-311 62Z',m,
    'M-314 -8L-235 -18L-222 95L-308 60Z','M-294 -62L-252 -90L-170 -77L-220 -54Z')+
    e(-186,0,52,117,is,8)+e(-182,0,39,105,ember,5)+
    xy(-111,0,boulder(i),69)+
    repeat([1,-1],side=>g('scale(1 '+side+')',
      facet('M-251 56L-167 90L-104 101L-84 86L-104 119L-167 128L-252 98Z',t,
        'M-246 77L-164 115L-102 112L-107 117L-165 125L-248 95Z','M-197 81L-120 102L-167 101Z')+
      hub(-211,91,19,19,c)+stud(-211,91,t,8)))+
    band(-255,-85,34,158,orange,6)+vents(-265,-65,3,11,20)+xy(-212,46,tank(i,true),9);
}
function rocket(i: Tier) {
  const t=trim(i);
  const fin=facet('M-154 44Q-243 91 -331 184L-312 81L-252 22Z',t,
    'M-325 166L-310 84L-254 34L-280 100Z','M-291 103L-243 58L-197 53L-257 82Z')+
    p('M-315 145L-303 88L-234 61Z',orange,4);
  const shell='M0 0C-54 -88 -147 -108 -246 -53L-270 -26V29L-239 52Q-75 141 0 0Z';
  return box(-325,-44,117,82,12,m,7)+band(-311,-51,23,102,t,6)+
    fin+g('scale(1 -1)',fin)+
    p(shell,orange,8)+
    f('M-256 20Q-135 72 -22 27Q-101 133 -238 48Z','#b63a1d')+
    f('M-225 -53Q-128 -107 -43 -41Q-129 -70 -204 -31Z','#ffb642')+
    line('M-168 -68Q-124 -78 -87 -63',wl,8)+
    p('M-57 -57Q-28 -42 0 0Q-23 38 -59 57Q-34 0 -57 -57Z',t,6)+
    f('M-49 -47Q-28 -32 -12 -7L-43 -25Z',wl)+
    p('M-194 -74Q-163 0 -195 74L-219 64Q-191 0 -217 -65Z',t,5)+
    (i>=6?line('M-179 -76Q-153 0 -179 76',sun,6):'')+
    (i===7?xy(-116,-13,mark(0,0,wl,2.45)+line('M-36 0H-50M36 0H48',wl,5),69):'')+
    facet('M-314 8L-240 -13L-179 52L-75 73L-111 93L-254 90L-304 56Z',m,
      'M-308 14L-241 27L-143 83L-247 86L-300 53Z','M-240 -6L-185 50L-221 44Z')+
    tube('M-290 68L-119 88',t,13)+xy(-198,55,tank(i,false),8)+
    p('M-194 -10L-320 -4L-335 -49L-234 -39Z',t,5)+f('M-217 -19L-315 -14L-320 -38Z',orange)+hub(-273,12,25,25,t)+stud(-273,12,c,10);
}
// In the workshop the rocket still needs a launch tube. Leave the whole ogive exposed.
function launcher(i: Tier) {
  const t = trim(i), d = reach(i), r = 37 + 5 * i;
  const nose = p('M-81 -36Q-32 -41 0 0Q-32 43 -81 36Z', orange) +
    f('M-75 14Q-38 22 -7 3Q-33 39 -75 32Z', '#ad351d') +
    f('M-57 -31Q-31 -31 -13 -10L-42 -18L-61 -14Z', bl) +
    line('M-46 -26L-32 -21', wl, 5);
  return (i >= 3 ? tube('M-11 -37L9 -73H79L99 -37', t, 12) : '') +
    (i === 4 ? p('M83 30L-59 104L-34 24Z', b) + f('M-45 87L-27 38H46Z', orange) : '') +
    xy(-46, 0, band(0, 0, r * 2, d - 7, i >= 3 ? c : m, 7), -90) +
    band(-35, -r - 5, 24, 2 * r + 10, t, 6) +
    line('M-14 ' + (5 - r) + 'h' + (d - 90), i < 3 ? rim : bl, 4) +
    xy(d, 0, scale(.81 + i * .065,
      band(-86, -60, 36, 120, t, 6) + e(-67, 0, 22, 60, t, 6) + e(-66, 0, 16, 47, is) + nose +
      p('M-72 -38Q-52 0 -72 38L-55 38Q-37 0 -55 -38Z', i >= 3 ? w : b, 4))) +
    (i === 4 ? band(89, -59, 19, 118, t, 5) + stud(89, -42, ml, 6) : '') +
    (i === 1 ? patch(24, 0) : xy(30, -6, scale(.52 + .065 * i, tank(i, false)))) +
    (i >= 2 ? xy(d - 105, r - 8, hub(0, 0, 26, 26, m, 6) + hub(0, 0, 15, 15, t)) : '');
}

// The spoon pivots on the ram. Only the last workshop model has a retaining hoop.
function sling(i: Tier) {
  const t = trim(i), d = reach(i);
  const rock = p('M-136 -9L-120 -46L-83 -69L-42 -63L-10 -37L0 0L-14 39L-55 67L-95 59L-128 32Z', '#a18a79', 8) +
    f('M-132 -9L-118 -44L-101 -28L-99 9L-64 36L-18 28L-56 62L-92 55L-125 29Z', '#584955') +
    f('M-106 -48L-82 -65L-44 -59L-17 -36L-53 -24L-75 -39Z M-37 -16L-13 -31L-6 0L-23 15Z', '#e4c79c') +
    line('M-66 -63L-55 -43L-76 -21L-56 -1L-65 20M-76 -21L-102 -15', ink, 6) +
    (i >= 3 ? line('M-66 -60L-55 -43L-76 -21L-56 -1', ember, 4) : '') +
    (i === 4 ? p('M-24 -50Q-54 1 -21 44L-39 57Q-73 3 -42 -62Z', m, 5) + stud(-44, 5, b, 6) : '');
  const cup = facet('M-166 -15Q-163 -80 -79 -89L-103 -64Q-175 6 -90 60L-33 58L-58 85Q-137 96 -156 34Z',
    i < 2 ? l : i === 4 ? b : c, 'M-152 32Q-121 77 -43 64L-61 81Q-134 91 -152 32Z', 'M-152 -53Q-124 -85 -89 -84L-111 -70Z') +
    line('M-139 42Q-104 86 -50 68', i >= 3 ? orange : b, 9) + hub(-134, 27, 19, 19, t) + stud(-134, 27, m, 7);
  return box(-44, -26, d - 33, 53, 9, m, 7) + band(-33, -31, 21, 62, t) +
    (i >= 2 ? tube('M-7 9L27 45H100L120 14', t, 14) : '') +
    (i === 4 ? tube('M1 8L32 -49H87L104 -29', m, 17) +
      tube('M38 -49H89', b, 12) + hub(28, -48, 14, 14, c) + stud(28, -48, b, 6) : '') +
    (i === 1 ? patch(0, 0) : xy(5, -7, scale(.61, tank(i, true)))) +
    (i >= 3 ? tube('M-33 8L-44 -44L-8 -43V-25', c, 9) + hub(-42, -45, 11, 11, t) : '') +
    xy(d, 0, scale(.61 + .087 * i, rock + cup));
}
// Volcano. The two hoops stop short of the fuse, leaving the fault exposed.
function magma(i: Tier) {
  const fault = 'M-33 -88L-14 -49L-24 -23L10 -4L-12 23L3 47L-22 90M10 -4L45 -17L59 -47L85 -37M-12 23L-51 19L-82 43';
  return p('M-96 -11L-81 -54L-41 -89L6 -98L56 -84L90 -45L99 8L75 63L29 94L-26 96L-70 68L-94 28Z', '#674454', 9) +
    f('M-91 -12L-64 -45L-48 7L-12 41L40 40L87 8L69 59L27 89L-25 91L-66 64L-89 26Z', '#362636') +
    f('M-75 -52L-40 -84L7 -92L50 -79L24 -55L-22 -60L-42 -43Z M50 -9L83 -34L92 5L68 21Z', '#d68b5c') +
    line(fault, '#b72221', i >= 6 ? 29 : 18) + line(fault, i >= 6 ? hot : ember, i >= 6 ? 19 : 11) +
    line(fault, i === 7 ? wl : sun, i >= 6 ? 8 : 4) +
    (i >= 6 ? disc(6, 0, 49, 'url(#amber)', 0) : '') +
    facet('M-80 -57Q-34 4 -74 65L-51 81Q-7 9 -60 -76Z', m,
      'M-48 4L-35 12L-51 78L-72 63Z', 'M-72 -56L-60 -68L-44 -35L-56 -31Z', '', 5) +
    facet('M-91 30Q-7 87 96 9L84 48Q-7 112 -77 60Z', m,
      'M-85 38L-11 64L-19 80L-76 58Z', 'M27 53L71 31L63 52L30 70Z', '', 5) +
    hub(-54, 59, 16, 16, trim(i)) + stud(-54, 59, m, 7) + stud(48, 52, ml, 6) + stud(-47, -17, ml, 6);
}

function volcano(i: Tier) {
  const metal = trim(i), open = i === 7, size = i === 4 ? .79 : i === 5 ? .87 : i === 6 ? .94 : 1;
  const jaw = facet('M-274 26L-216 48L-165 88L-94 93L-61 71L-73 106L-153 124L-239 102Z', metal,
    'M-258 46L-210 84L-149 110L-75 96L-76 104L-154 121L-236 100Z', 'M-183 79L-143 95L-91 96L-137 103Z') +
    p('M-224 67L-172 93L-192 103L-233 91Z', orange, 4) +
    (i >= 6 ? line('M-167 109L-139 112L-88 101', sun, 6) : '');
  const fin = facet('M-156 73Q-241 93 -328 178L-301 80L-244 28Z', metal,
    'M-321 163L-298 82L-252 45L-276 100Z', 'M-282 103L-231 61L-182 73Z') +
    p('M-305 141L-286 87L-214 63Z', orange, 5) + f('M-293 124L-279 92L-244 81Z', bl);
  const shell = p('M0 0Q-27 -61 -108 -84Q-69 0 -108 84Q-34 63 0 0Z', orange, 8) +
    f('M-8 5Q-43 64 -101 78L-90 39Z', '#ae321d') + f('M-97 -77Q-55 -61 -31 -36L-85 -49Z', bl) +
    p('M-38 -47Q-17 -32 0 0Q-13 28 -38 46Q-20 0 -38 -47Z', metal, 5) +
    line('M-81 -64L-60 -54', wl, 6) + line('M-101 -78Q-62 0 -101 78', metal, 10);
  return scale(size,
    box(-317, -46, 168, 92, 16, m, 8) + band(-311, -56, 24, 112, metal, 6) +
    (i >= 5 ? fin + g('scale(1 -.81)', fin) : '') +
    e(-208, 0, 47, 94, m, 8) + e(-200, 0, 36, 84, ember) +
    xy(-142, 0, magma(i), 54) + shell +
    repeat([1, -1], sign => g('scale(1 ' + sign + ')', xy(-227, 75, xy(227, -75, jaw), open ? (sign > 0 ? 9 : 3) : 0) +
      tube('M-282 26L-227 75', m, 21) + line('M-275 32L-234 68', i >= 6 ? hot : ml, 8) +
      hub(-227, 75, 19, 19, metal, 6) + stud(-227, 75, m, 8))) +
    xy(-257, 0, tank(i, true)) +
    (open ? xy(-295, 78, mark(0, 0, wl, 1.1), 69) : ''));
}

function gun(i: Tier, build: Build) {
  const d=reach(i), t=trim(i);
  const grip=box(-15,-48,30,88,7,ls,7)+band(0,28,38,13,t);
  if (i >= 4 && build === 2) return grip + xy(d, -39, volcano(i));
  if(i>=5) return grip+xy(d,-39,scale(i===5?.85:i===6?.93:1,build===1?catapult(i):rocket(i)));
  return grip + xy(0, -39, build === 1 ? sling(i) : launcher(i));
}

// The pipes have independent elbows. Both sockets terminate inside the boiler.
function pack(i: Tier, build: Build, flying: boolean) {
  const t=trim(i), stone=i>=5&&build===1;
  const pipe=(x:number,y:number)=>xy(x,y,
    tube('M0 135V3Q0 -19 -30 -26L-50 -31',c,29)+line('M8 116V2Q8 -22 -31 -33',cl,5)+
    band(0,13,40,16,t)+xy(-47,-31,band(0,-9,51,20,t,5)+e(0,-10,26,8,is),-68));
  const special = build === 2 && i >= 5;
  const glow=stone || special ? ember:hot;
  return (flying||i>=6?p('M-29 94L-22 156L-13 143L0 194L23 132L28 95Z',glow,4)+
    f('M-19 108L-9 130L-1 160L16 108Z',wl):'')+
    (i>=2?pipe(18,i>=5?-169:-140)+pipe(-35,i>=4?-128:-88):'')+
    (i>=5&&!stone?facet('M-35 -34Q-91 13 -104 121L-28 69Z',t,'M-99 111L-90 70L-42 39Z','M-76 40L-47 2L-59 48Z'):'')+
    band(0,-74,101,155,i>=3?c:m,7)+e(0,-74,50,16,t,6)+
    p('M-20 65H20L39 112H-39Z',m)+band(0,95,82,19,t)+
    band(0,-47,115,23,t)+band(0,46,116,22,t,6)+
    (i>=3?band(0,-23,107,69,metal(i),5)+
      repeat([-36,-18,0],x=>line('M'+x+' -9v41',is,12)+line('M'+x+' -7v36',i>=6?glow:cs,6)):'')+
    (special ? xy(-25, 9, scale(.49, magma(i))) + band(-25, 45, 80, 16, t, 6) : '') +
    (i>=7?line('M-42 104H39',sun,5)+stud(-39,57):'');
}
function wings(i: Tier, build: Build) {
  if(i<4)return '';
  const t=trim(i), open=i===4?.55:i===5?.76:i===6?.91:1;
  const arm=tube('M0 32L-80 -76L-153 -58',m,27)+tube('M0 32L-143 -55',t,12)+
    hub(-80,-76,18,18,t)+stud(-80,-76);
  if (build === 2 && i >= 5) {
    // The loading piston swings a live round out by the collar.
    const round = p('M-35 15L-71 96L0 68L71 96L34 12Z', t) +
      f('M-59 81L-34 33L-26 62Z M59 81L34 33L26 62Z', orange) +
      band(0, 37, 68, 44, m, 6) + band(0, 72, 77, 14, t) +
      scale(.57, magma(i)) + p('M-47 -30Q-31 -84 0 -116Q33 -80 47 -30Q0 -53 -47 -30Z', orange) +
      f('M4 -100L29 -52L11 -59Z', bl) + line('M-41 -36Q0 -55 41 -36', t, 9);
    const loader = tube('M0 32L-94 -114L-194 -87', m, 29) + tube('M-14 20L-166 -83', t, 13) +
      tube('M-14 20L-90 -31', c, 22) + line('M-23 17L-86 -26', bl, 5) + hub(-94, -114, 20, 20, t, 6) + stud(-94, -114, m, 9) +
      xy(-201, -32, round, -16) + hub(-181, -86, 17, 17, m) + stud(-181, -86, t, 8);
    // Drop the far elbow below the tail fin as the rail deploys.
    const drop = i === 5 ? 218 : 191;
    return scale(open, tube('M0 32L296 83L436 ' + (drop + 21), m, 27) + loader +
      xy(433, drop, g('scale(-.68 .68)', loader), -8) +
      hub(436, drop + 21, 16, 16, t, 6) + stud(436, drop + 21, m, 7));
  }
  if(build===1&&i>=5) {
    const crane=arm+band(-151,-75,32,90,c)+xy(-154,39,scale(.62,boulder(i)))+
      p('M-195 55L-209 -9L-160 -40L-108 -6L-108 23L-130 1L-157 -10L-183 4Z',t,6)+hub(-156,-25,17,17,m)+stud(-156,-25);
    return scale(open,tube('M0 32L143 38L259 75',m,25)+crane+xy(262,50,g('scale(-.73 .73)',crane),13));
  }
  const wing=facet('M6 14L-207 -24L-218 -106L-177 -91L-165 -66L-5 -68Z',m,
    'M-205 -29L-211 -88L-169 -53L-37 -10Z','M-169 -62H-14V-44Z')+
    p('M-209 -32L-194 -63L-33 -55L-26 -3Z',metal(i),5)+
    line('M-193 -30L-36 -8',t,10)+tube('M-134 -29V13',c,17)+
    xy(-139,40,facet('M-23 32Q-35 -26 0 -67Q31 -30 21 32L39 67L0 53L-43 67Z',t,
      'M-19 31L-15 -28L-4 40L-35 60Z','M7 -32L16 -6V28L8 17Z')+
      p('M-21 -26Q-15 -51 0 -67Q16 -47 21 -26Z',orange,4)+band(0,10,51,14,c),15);
  return scale(open,tube('M0 -21L210 21',m,26)+wing+xy(200,26,g('scale(-.80 .80)',wing),10));
}

// Coal-black wool, a leather storm flap and a second, shorter skirt.
function tails(i: Tier, back: boolean) {
  const t=trim(i), hem=i>=6?hot:i>=3?orange:ll;
  const rear=(i>=6?f('M-146 30Q-161 3 -191 10Q-221 4 -214 -12C-201 10 -179 -15 -163 4Q-139 3 -128 24Z',rim)+f('M-143 20Q-164 1 -199 6Q-164 -7 -143 20Z',wl):'')+p('M-41 -38Q-105 14 -193 23L-153 53L-176 68Q-55 110 77 40L44 -27Z',ls)+
    f('M-161 61Q-64 88 30 31L-108 36Z',i===7?w:l);
  const front=facet('M-54 -30H51L98 59Q69 79 25 81L11 30L-2 86Q-92 87 -152 51Q-72 29 -54 -30Z',m,
    'M-142 51L-44 21L-74 49L-44 43L-22 23L-38 72L-3 56L-5 83Q-94 81 -142 51Z M20 26L50 30L41 65L86 55L29 78Z',
    'M57 7L86 51L72 54Z','M-127 50L-78 33L-103 49Z')+
    line('M-128 53Q-70 77 -11 73L0 37M28 44L36 69L85 56',hem,i>=6?6:4)+
    (i>=4?p('M-59 -20L18 0L-26 55L-119 34L-81 20Z',ls,5)+
      line('M-103 34L-29 49L-9 27',t,6)+stud(-42,35):'')+
    (i>=5?line('M51 11L71 49L49 56',i===7?w:l,8):'')+
    (i===7?line('M-145 54Q-83 87 -5 83M30 78L93 59',w,5):'');
  return g('scale('+(i>=5?1.08:.6+i*.08)+' '+(.5+i*.098)+')',back?rear:front);
}
function chest(i: Tier) {
  return facet('M-78 -7L-37 -23L0 10L46 -22L82 -5L60 115Q-5 132 -69 112L-61 76Z',m,
    'M-72 0L-28 23L-46 91L38 116L-64 109L-57 76Z','M59 0L73 4L63 77L52 69Z')+
    p('M-62 -13L-16 2L-28 34L-8 49L-22 111L-53 106L-47 63Z',ls,5)+
    line('M-41 95L-31 52L-47 31',i>=3?orange:ll,7)+
    (i>=4?line('M-42 108Q4 127 56 107',trim(i),6):'')+
    (i>=5?p('M-45 3L-7 16L-19 46L-39 37Z',l,4)+stud(-23,28):'');
}
function shoulder(i: Tier, near: boolean) {
  const t=trim(i);
  const guard=facet('M-79 25L-72 -20L-41 -53L15 -49L51 -18L42 23L-30 42Z',i<3?l:c,
    'M-75 23L-69 -18L-38 -47L-44 -9L39 5L-28 38Z','M-35 -47L10 -44L39 -21H-24Z','M-72 0L-65 -18L-42 -40L-60 -13Z')+
    (i>=2?p('M-61 -22L-37 -47L15 -44L48 -17L18 6L-47 0Z',metal(i),4)+line('M-39 -37L11 -34L31 -21',i===7?wl:cl,5):'')+
    facet('M-80 8L-23 17L50 -7L44 20L-22 46L-81 29Z',t,'M-78 11L-26 21V41L-77 27Z','M-17 22L39 1L35 10L-14 31Z','',5)+
    (i===1?xy(-21,-13,box(-17,-12,34,24,2,ls)+line('M-10 -14V-6M2 -14V-6M-10 7V15M2 7V15',w,3),-18):'')+
    (i>=3?stud(-61,20)+stud(20,15):'')+
    (i>=4?hub(-49,-5,18,18,m)+stud(-49,-5,t,9):'')+
    (i>=5?p('M-25 -29H-16V-20H-9V-29H0V-20H7V-29H16L12 -6L-4 1L-21 -6Z',t,3):'')+
    (i>=6?line('M-72 22L-28 34',sun,4):'');
  return g('scale('+(near?1:-.85)+' 1)',scale(.61+.06*i,guard));
}
function bracer(i: Tier) {
  return band(0,25,59,49,l,5)+band(0,64,65,18,trim(i),5)+
    (i>=3?band(3,27,44,34,metal(i))+vents(-8,37,2,10,20):'')+
    (i>=5?tube('M-21 15L-27 37V69',trim(i),8):'');
}
function greave(i: Tier) {
  return band(0,28,63,82,l,6)+band(0,90,68,19,trim(i),5)+
    (i>=3?p('M-35 21H35L26 76L2 89L-27 73Z',i>=5?m:metal(i),5)+
      line('M-19 40L5 49L22 40',i>=6?hot:trim(i),6):'')+
    (i>=4?tube('M-28 26L-24 83',trim(i),9)+stud(-27,32):'');
}
function core(i: Tier) {
  const t=trim(i);
  return scale(.78+i*.044,hub(0,0,45,44,m,6)+
    (i>=2?box(-38,-36,76,72,14,t,5):'')+
    box(-31,-29,62,58,14,is,4)+disc(0,0,24,ember,0)+
    f('M-21 9Q-17 12 -14 -9L-7 -3L3 -25L11 0L18 -11Q28 16 4 22Q-11 26 -21 9Z',sun)+
    e(0,0,37,37,'url(#amber)',0)+
    (i>=3?line(i>=6?'M-21 -23V23M20 -22V22':'M-14 -23V23M1 -25V25M16 -22V22',ink,6):line('M-30 1H32',m,7))+
    (i>=4?band(-35,-19,13,38,c)+hub(34,0,10,11,t):'')+
    (i>=5?tube('M32 0L44 -20',t,6):'')+
    (i>=6?line('M-18 34H16',hot,5):'')+(i===7?mark(1,-32,wl,.78):''));
}
// A little smoke curls backwards below the upper edge, even in flight.
function helmet(i: Tier, build: Build) {
  const t=trim(i), h= i===7?104:i===6?98:91;
  const smoke=xy(-10,-h,f('M-6 0C-16 -19 -51 4 -69 -7Q-95 3 -124 -16C-91 -7 -100 -30 -74 -22Q-64 -15 -28 -18Q19 -25 13 -3Z','#a4a6ac')+
    f('M-4 -8Q-12 -14 -39 -12L-77 -14Q-42 -12 -21 -18Q2 -20 6 -9Z',wl));
  const stack=facet('M-66 -'+h+'H49L36 -32H-51Z',m,
    'M-61 -91L-42 -87L-21 -43H-49Z','M6 -89H31L24 -41H12Z')+band(-6,-h-1,128,14,t,5)+
    e(-6,-h-1,64,9,is,5)+e(-3,-h,42,4,build===1?ember:hot,0)+smoke+
    band(-6,-59,106,23,l,4)+
    (i>=6?repeat([-31,-17,-3],x=>tube('M'+x+' -80v12',build===1?ember:sun,5)):'')+
    (i===7?xy(26,-50,hub(0,0,17,17,b)+mark(0,0,wl,.9)):'');
  const cap=facet('M-68 -17Q-85 -62 -42 -73L14 -78Q63 -74 67 -39L35 -32Z',l,
    'M-64 -19L-68 -44L-38 -59L7 -42L48 -41Z','M-30 -68L15 -73L48 -58L23 -60Z')+
    (i===1?xy(-24,-49,box(-17,-11,34,22,3,ls)+line('M-9 -12V-5M3 -12V-5M3 6V13',w,3),-18):'')+
    (i>=3?line('M-50 -46L1 -54L51 -49',orange,10):'');
  const furnace = i >= 5 && build === 2 ? p('M-46 -87L-74 -65L-39 -56H38L61 -80L40 -84Z', orange, 5) +
    xy(-9, -70, scale(.24, magma(i))) + line('M-38 -48H29', t, 6) : '';
  return (i>=5?g('scale(.76 1)',stack):cap)+ furnace +
    p('M-75 -20Q-17 -44 57 -43L91 -30L73 -20Q14 -33 -60 -7Z',i>=2?t:ls,5)+
    (i>=4?tube('M-61 9L-68 -44L-50 -51',b,10)+hub(-45,-52,13,11,t)+disc(-41,-54,6,hot,2):'');
}
function glove(i: Tier) {
  const t=trim(i);
  return band(0,-24,67,29,i>=3?orange:l,6)+band(0,-10,71,15,t)+
    (i>=2?hub(-26,2,18,18,m)+stud(-26,2,t,8):'')+
    (i>=3?scale(.67+i*.05,p('M-35 -2L-57 17L-55 53L-36 73L-33 52L-41 27L-21 15Z',t,6)+
      (i>=4?tube('M-24 -11L-49 30',c,10)+stud(-49,30):'')+
      (i>=5?p('M21 0L46 1L61 46L46 66L40 44L45 33Z',t,6)+stud(40,12):'')+
      (i>=6?line('M-50 42L-43 56',hot,5)+tube('M-51 9L-34 -26L-18 -25',c,8):'')+(i===7?mark(10,-10,wl,.9):'')):'');
}
export const rook: Suit = {
  set:'rook', coat:['#a9351b',orange,'#ffb643'],
  stand:{hip:266,lean:0,look:-9,feet:[144,389],hand:[165,408],aim:-69},
  fly:{hip:260,lean:3,look:-9,feet:[[19,38,8],[-56,17,18]],hand:[150,396],aim:-69},
  reach, gun, pack, wings,
  tails, chest, shoulder, bracer, greave, core, helmet, glove,
  crop(slot,i) {
    const d=reach(i);
    switch(slot) {
      case 'gun': return {x:(d-55)/2,y:-39,span:d+96};
      case 'pack': return {x:-17,y:i>=6?-18:i>1?-51:15,span:i>=6?468:i>=5?393:i>1?345:232};
      case 'glove': return {x:0,y:22,span:158};
      case 'core': return {x:0,y:0,span:118};
      case 'helmet': return {x:-11,y:-20,span:250};
      case 'armour': return {x:0,y:67,span:330};
    }
  }
};
