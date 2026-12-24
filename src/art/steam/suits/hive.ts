import type { Build, Suit, Tier } from '../contract';
import { patch, b, band, box, c, cl, cs, disc, e, f, facet, g, hot, hub, ink, is, l, line, ll, ls, m, mark, ml, p, repeat, rim, stud, sun, trim, tube, vents, w, wl, xy } from '../kit';

const honey='#ffa718', gold='#ffce34', spark='#fff65c';
const shell=(i: Tier)=>i<2?ml:i===2?c:honey;
const scale=(n:number,art:string)=>g('scale('+n+')',art);
const reach=(i:Tier)=>([150,171,182,196,204,211,217,225] as const)[i];
const bolt=(d:string,n=10)=>line(d,'#f99c14',n+5)+line(d,spark,n)+line(d,wl,n*.42);

// Vacuum bottles. A filament zigzags between the contacts in the Tesla model.
function jar(i:Tier, electric:boolean) {
  const t=trim(i);
  return box(-32,-58,64,116,23,is,7)+box(-26,-52,52,103,21,electric?'#927039':'#a54213',0)+
    box(-20,-48,39,92,18,electric?gold:hot,0)+
    (electric?bolt('M0 -45L-12 -9L8 -17L-6 18L10 8L1 42',8):
      f('M-17 21L-9 -24L-4 -10L9 -35L16 21L3 38Z',sun))+
    f('M-24 0L19 -41L23 -22L-22 14Z M-23 20L24 -14V-7L-20 27Z','#fff5bf')+
    line('M16 -40V-30M19 10V32',wl,5)+(i>=5?e(0,0,48,78,'url(#amber)',0):'')+
    band(0,-60,70,17,t,5)+band(0,42,70,18,t,5);
}
function cluster(i: Tier) {
  const t = trim(i);
  const port = p('M-24 0L-12 -21H12L24 0L12 21H-12Z', i >= 3 ? honey : t, 5) +
    disc(0, 0, 16, is, 3) + disc(2, 0, 10, hot, 0) + f('M-4 -6L11 0L-4 4Z', sun);
  const stack = repeat([-42, 0, 42], y => xy(-151, y,
    box(0, -19, 102, 38, 10, m, 6) + line('M12 -10H81', ml, 6) + line('M8 11H81', is, 7))) +
    band(-125, -66, 21, 132, t, 6) +
    (i >= 2 ? band(-90, -68, 16, 136, i === 2 ? c : honey, 5) : '') +
    repeat([-42, 0, 42], y => xy(-60, y, port)) +
    repeat([-96, -24], x => xy(x, 0, xy(0, -21, port) + xy(0, 21, port)));
  return (i >= 3 ? tube('M-129 23L-112 73H-62L-46 45', honey, 10) : '') +
    (i === 4 ? tube('M-146 -23L-135 -91H-65L-46 -45', b, 12) + hub(-136, -88, 12, 12, c) : '') +
    scale(.66 + .09 * i, stack);
}

function tesla(i: Tier) {
  const t = trim(i), r = 25 + i * 3, base = 35 - reach(i);
  const rings = repeat(i >= 3 ? [-138, -112, -86] : [-108, -79], (x, j) => {
    const h = 55 - j * 7 + i * 2;
    return xy(x, 0, e(0, 0, 11, h, t, 6) + line('M1 ' + (8 - h) + 'v' + (h * 1.35), spark, 6));
  });
  return box(base, -13, -41 - base, 26, 7, gold, 6) + line('M' + (base + 3) + ' -5H-41', wl, 5) + rings +
    hub(-r, 0, r, r, ml, 7) + disc(-r, 0, r - 7, gold) + disc(-r + 3, -4, r - 13, spark, 0) +
    mark(-r + 5, -6, wl, 1.1) +
    (i >= 2 ? bolt('M-108 -55L-77 -78L-82 -53L-50 -63L-37 -26', i === 4 ? 9 : 6) : bolt('M-78 -44L-57 -60L-60 -43L-31 -26', 5)) +
    (i === 4 ? bolt('M-143 58L-103 75L-108 55L-66 62L-44 33', 6) : '');
}

// Stormcaller. Two banks of launch tubes share the winding down the middle.
// Keep the end of the glass terminal at the origin as the banks open out.
function stormcaller(i: Tier) {
  const t = trim(i), s = i === 4 ? .75 : i === 5 ? .86 : i === 6 ? .93 : 1;
  const bank = p('M-186 0L-189 -61L-161 -92H-99L-50 -66L-60 -16Z', m) +
    (i >= 5 ? facet('M-181 -58L-166 -107L-116 -119L-70 -91L-64 -57Z', c,
      'M-180 -58L-166 -107L-147 -111L-163 -68Z', 'M-145 -110L-116 -117L-79 -94Z') : '') +
    repeat([-164, -112, -60], x => xy(x, -56, cell(i), 90)) +
    (i >= 5 ? repeat(i === 7 ? [-138, -86] : [-138], x => xy(x, -101, cell(i), 90)) : '');
  const rack = g('scale(1 .88)', bank) + g('scale(1 -1)', bank);
  const terminal = hub(-38, 0, 38, 38, ml, 7) + disc(-37, 0, 29, gold) +
    disc(-34, -3, 23, spark, 0) + mark(-33, -4, wl, 1.4) +
    (i >= 6 ? disc(-37, 0, 57, 'url(#amber)', 0) : '');
  const discharge = bolt('M-30 -20L-17 -61L-34 -51L-42 -68', 5) +
    (i >= 6 ? bolt(i === 7 ? 'M-38 -66L-53 -120L-64 -108L-108 -133L-106 -112L-120 -117' :
      'M-38 -66L-60 -91L-63 -80L-116 -105', 6) : '');
  return box(-42, -32, reach(i) - 24, 64, 10, m, 7) +
    tube('M-12 -25L7 -53H58L73 -28', c, 10) +
    band(-32, -39, 21, 78, t, 6) + xy(13, 0, scale(.64, jar(i, true)), 90) +
    band(57, -36, 14, 72, t) +
    xy(reach(i), 0, scale(s, rack +
      box(-187, -22, 154, 44, 9, is, 6) + line('M-172 0H-43', gold, 27) +
      line('M-172 -6H-52', wl, 6) +
      repeat([-164, -132, -100, -69], (x, j) => xy(x, 0,
        e(0, 0, 12, 43 - j * 3, t, 5) + line('M3 -19V13', i >= 6 ? spark : w, 6))) +
      (i === 7 ? bolt('M-179 6L-131 -12L-138 11L-68 -5', 7) : '') +
      terminal + g('scale(1 .88)', discharge) + g('scale(1 -1)', discharge)));
}

function gun(i:Tier,build:Build) {
  const d=reach(i), t=trim(i), electric=build===1;
  const grip = box(-13,-47,26,89,6,ls,7)+band(0,28,35,14,t);
  if (build === 2 && i >= 4) return grip + xy(0, -39, stormcaller(i));
  if (i < 5) return grip + xy(0, -39,
    box(-40, -32, electric ? 84 : d - 58, 64, 9, m, 7) + band(-32, -36, 18, 72, t, 5) +
    xy(d, 0, electric ? tesla(i) : cluster(i)) +
    (i === 1 ? patch(6, 0) : xy(8, 0, scale(.46 + .025 * i, jar(i, electric)), 90)));
  const barrel=box(-37,-74,d+7,65,8,m,7)+band(-26,-82,25,82,t,6)+
    line('M-10 -68H'+(d-36),ml,5)+xy(45,-41,scale(.57+i*.039,jar(i,electric)),90);
  const coil=band(-81,-72,99,66,gold,6)+repeat([50,77,104],(x,k)=>
    xy(-x,-39,band(0,-42-k*4,16,84+k*8,t)+line('M-2 -29V22',wl,4)))+
    hub(-30,-39,30,31,ml,6)+disc(-29,-39,21,spark,3)+mark(-28,-39,wl,1.4)+
    (i>=6?bolt('M-97 -82L-72 -99L-69 -89L-39 -101L-45 -85L-19 -61',5):'');
  const muzzle=band(-62,-84,66,91,shell(i),6)+
    band(-35,-90,24,102,t,5)+
    repeat([-78,-39,0],y=>xy(-25,y,
        e(0,0,15,24,is,4)+p('M-4 -15Q14 -13 25 0Q14 14 -4 15Q-13 0 -4 -15Z',shell(i),4)+
        f('M-3 -11L15 -4H-2Z',wl)))+
    (i>=3?xy(-76,-9,scale(.79+i*.035,hub(0,0,39,39,m,5)+
      p('M-31 0L-15 -27H15L31 0L15 27H-15Z',t,4)+
      repeat([0,120,240],a=>xy(0,0,disc(13,0,10,cs,3)+disc(13,0,6,gold,0),a)))):'');
  return grip+barrel+
    (i>=4?tube('M10 -71L29 -95H86L104 -70',c,10):'')+
    xy(d,0,electric?coil:muzzle)+
    (i>=5?xy(41,1,p('M-18 -9L5 31L47 23L69 -12Z',m,5)+line('M2 6H46',t,6)+
      (i>=6?repeat([12,26,40],x=>disc(x,16,5,electric?spark:gold,2)):'')+
      (i===7?p('M-18 -9L-7 35L19 40L-3 6Z',w,4):'')):'');
}

// A hexagon and its ogive are one launch cell. Adjacent columns interlock.
function cell(i:Tier) {
  return p('M-28 0L-14 -24H14L28 0L14 24H-14Z',trim(i),4)+
    disc(0,0,19,is,3)+p('M-14 4Q-16 -7 6 -23Q19 -4 13 7Q3 23 -14 4Z',honey,3)+
    f('M5 -17L10 -4L0 4Z',wl)+line('M-10 4Q-3 11 9 5',i>=6?sun:cs,3);
}
function pack(i:Tier,build:Build,flying:boolean) {
  const t=trim(i), electric=i>=5&&build===1;
  const crown=i===1?'':i<5?xy(-22,-145,scale(.56+i*.12,
    band(0,0,64,120,c)+cell(i)+xy(-38,25,cell(i))+xy(39,25,cell(i))+
    (i>=3?hub(0,-37,16,16,t):'')+(i>=4?tube('M-56 40L-82 6',b,10)+hub(-82,6,15,15,t):'')),-21):
    band(0,-122,58,67,m)+hub(0,-126,38,31,t,6);
  const boiler=facet('M-48 77Q-99 -49 -32 -89H29Q93 -50 47 77Z',c,
    'M-38 -79L-21 -75L-31 -35L-17 70H-46Q-83 -27 -38 -79Z','M4 -80H22Q54 -59 54 6L35 0Z')+
    repeat([-61,-25,13,48],(y,k)=>band(0,y,k===0?106:128,24,k%2===0?t:shell(i),5));
  return (flying||i>=6?p('M-32 100L-11 163L-6 148L5 190L30 103Z',electric?spark:hot,4)+
    f('M-18 105L5 154L17 108Z',wl):'')+
    band(0,66,65,46,m,6)+band(0,91,87,22,t,5)+crown+boiler+
    (build === 2 && i >= 5 ? xy(-36, -9, jar(i, true) +
      p('M-48 0L-24 -39H24L48 0L24 39H-24Z', t, 6) +
      disc(0, 0, 33, m) + cell(i) + bolt('M-35 -4L-22 -25L-15 -19L4 -34', 4)) :
      electric?xy(-43,-8,jar(i,true))+xy(15,-9,jar(i,true)):
      i>=3?xy(-35,-12,box(-27,-38,54,76,17,is,5)+
      repeat([-17,12],y=>xy(0,y,scale(.5,cell(i))))+f('M-21 2L18 -31L23 -19L-21 14Z M-21 20L22 -12V-5L-21 26Z',w)):'')+
    (i>=6?line('M-32 102H30',sun,6)+tube('M-44 -74L-61 -101L-46 -126',c,11)+stud(-46,-126):'')+(i===7?stud(-28,59,w,7)+stud(17,59,w,7)+mark(-4,-125,wl,1.3):'');
}
function rack(i:Tier) {
  const columns=i===5?3:4, count=i===7?4:3;
  const cells=Array.from({length:columns},(_,k)=>xy((k-1.5)*42,(k%2)*24,
    Array.from({length:count},(_,j)=>xy(0,j*48,cell(i))).join(''))).join('');
  return p('M-104 -11L-73 -35L-39 -26L-3 -8L19 -32L56 -31L107 6L103 162L65 198H-63L-104 151Z',m,8)+
    p('M-105 103L-76 104L84 95L50 191L-63 202L-105 165Z',c,5)+
    line('M-85 147L-59 181H50',honey,12)+cells;
}
function tower(i:Tier) {
  const t=trim(i);
  return band(0,-5,82,199,m,7)+xy(0,123,scale(1.17,jar(i,true)))+
    band(0,-1,49,95,gold,6)+
    repeat([28,53,78],(y,k)=>band(0,y,88+11*k,17,t,5)+line('M-29 '+(y+7)+'h61',wl,4))+
    hub(0,0,49,49,ml,7)+disc(0,0,37,spark,4)+disc(5,-4,28,'#fffaa3',0)+
    mark(6,-5,wl,2.2)+disc(0,0,72,'url(#amber)',0);
}
// The racks pivot on the piston pins. A high conductor clears the radio cap.
function stormWings(i: Tier) {
  const t = trim(i), s = i === 7 ? 1 : i === 6 ? .89 : .76;
  const pod = band(0, -181, 83, 192, m, 7) +
    xy(0, -202, scale(.89, tower(i))) +
    p('M-108 -120L-44 -98H44L108 -120L94 -14L0 49L-94 -14Z', m, 7) +
    repeat([-1, 1], v => xy(69 * v, -106,
      (i === 7 ? band(0, -59, 42, 69, c, 6) : '') +
      repeat([0, 54], y => xy(0, y, scale(1.1, cell(i)))) +
      (i === 7 ? xy(0, -54, scale(1.1, cell(i))) : ''), v * 13)) +
    xy(0, -44, scale(1.24, cell(i))) + hub(0, 11, 23, 23, t, 6) + stud(0, 11, m, 10) +
    (i >= 6 ? bolt('M-81 -97L-50 -64L-52 -86L-6 -67L22 -86L19 -69L72 -103', 6) : '');
  const beam = tube('M0 0L-81 -93M0 0H183L215 -93', m, 34) +
    tube('M-81 -82L-163 9L-25 22M215 -82L280 6L192 22', ml, 13) +
    tube('M-163 9L-120 -39M280 6L255 -39', t, 19) +
    repeat([-163, 280], x => hub(x, 7, 20, 20, t) + stud(x, 7, m, 8)) +
    (i === 7 ? xy(-161, 7, scale(1.28, cell(i)), -17) : '');
  const relay = xy(215, -93, scale(s, band(0, -117, 63, 132, m, 7) +
    xy(0, -219, scale(.89, tower(i))) + xy(0, -104, cell(i)) +
    xy(-42, -80, cell(i)) + xy(42, -80, cell(i))), -3);
  return xy(0, 0, beam + xy(-81, -93, scale(s, pod), -17) + relay +
    xy(32, -93 - 198 * s, bolt('M-166 5L-94 -34L-107 -9L-15 -42L-29 -14L56 -31L46 -11L117 -39L172 -20', i >= 6 ? 10 : 6)), -14);
}

function wings(i:Tier,build:Build) {
  if(i<4)return '';
  if (build === 2 && i >= 5) return stormWings(i);
  const t=trim(i);
  const root=tube('M-43 2L42 -43L203 -48L267 3',m,38)+tube('M-41 -5L24 -40H197L251 -14',b,10);
  const frame=facet('M8 -3Q-124 -116 -197 -52Q-166 26 -18 21Z',m,
    'M-187 -47L-117 -2L-45 14Q-145 14 -187 -47Z','M-181 -51Q-146 -77 -84 -50Z')+
    p('M-29 -7Q-110 -77 -168 -45Q-123 0 -29 -7Z',is,5)+
    tube('M-12 9L-158 -44',t,9)+hub(-22,2,20,20,c)+stud(-22,2);
  if(i===4)return xy(0,21,scale(.77,frame),47);
  const span=i===5?.8:i===6?.91:1;
  if(build===1) {
    const left=-75, right=285, y=i===7?-273:i===6?-249:-224;
    const pylons=repeat([left,right],x=>tube('M'+x+' -120V-24L'+(x<0?0:227)+' 4',c,39));
    const rings=xy(95,5,repeat([-14,20],a=>xy(0,0,e(0,0,248,71,'none',15)+
      '<ellipse rx="248" ry="71" fill="none" stroke="'+t+'" stroke-width="8"/>'+disc(-248,0,16,gold,4),a)));
    const arc=xy(0,y+191,bolt('M-75 -191L34 -233L19 -207L120 -228L93 -194L174 -211L150 -184L230 -209L285 -191',11)+
      (i>=6?bolt('M25 -180L87 -160L75 -176L143 -158L185 -181L269 -182',5):''));
    return xy(0,0,rings+root+pylons+xy(left,y,scale(span*1.12,tower(i)),1)+
      xy(right,y,scale(span*1.12,tower(i)),-5)+arc,-13);
  }
  const panels=xy(-74,-245,scale(span*1.08,rack(i)),-20)+xy(286,-253,scale(span*1.08,rack(i)),19);
  return xy(0,0,root+panels+xy(-15,0,scale(span,frame),-38)+
    xy(249,-5,g('scale(-.89 .89)',frame),35),-13);
}

// Field jacket. The two belts cross behind the fire port.
function tails(i:Tier,back:boolean) {
  const t=trim(i);
  const backPanel=(i>=6?f('M-111 33Q-134 -2 -180 0Q-193 -1 -199 -14Q-184 -9 -171 -14Q-136 -15 -111 33Z',rim)+line('M-136 4L-167 -7',wl,4):'')+p('M-43 -30Q-81 15 -195 8Q-148 58 -70 84L-51 65L-54 88L47 56L16 -29Z',ls)+
    f('M-159 25Q-102 50 -52 29L-92 66Z',i===7?w:l);
  const coat=facet('M-55 -35H54L93 34L39 65L15 12L-9 71L-94 55L-149 23Q-95 21 -55 -35Z',m,
    'M-138 25L-55 15L-98 38L-11 50L-15 67L-94 52Z M28 27L68 44L41 60Z',
    'M-79 25L-32 5L-54 26Z M56 -9L85 32L69 37Z')+
    line('M-100 45L-15 61L-5 36M37 44L45 53L80 35',i>=6?gold:i>=3?honey:ll,i===7?8:5)+
    (i>=4?p('M-78 0L-25 4L-31 47L-88 35Z',l,5)+p('M-79 1L-24 6L-30 23L-57 30L-84 13Z',ls,4)+stud(-53,20,t):'')+
    (i>=5?line('M55 10L64 29',t,9):'')+(i===7?line('M-96 52L-10 68L1 39',w,4):'');
  return g('scale('+(.59+i*.06)+' '+(.54+i*.097)+')',back?backPanel:coat);
}
function cartridge(i:Tier) {
  return p('M-8 16V-8L0 -23L8 -8V16Z',trim(i),3)+f('M-6 -7L0 -20L6 -7Z',hot)+
    line('M-9 9H9',ls,5)+line('M3 -4V4',wl,3);
}
function chest(i:Tier) {
  return facet('M-80 0L-34 -22L10 -10L57 -22L79 -4L65 107L27 121L-52 113Z',m,
    'M-74 3L-38 10L-20 91L43 111L-50 110Z','M55 10L73 -1L63 66Z')+
    tube('M-52 -7L56 108',l,24)+tube('M70 -8L-52 106',ls,29)+
    line('M55 -10L-58 94',i>=3?honey:ll,4)+
    (i>=2?repeat([0,1,2],k=>xy(-19-k*14,66+k*14,scale(1.09,cartridge(i)),-44))+
      xy(-26,28,cartridge(i),46)+xy(-14,42,cartridge(i),46)+xy(59,16,cartridge(i),-51)+xy(54,99,cartridge(i),47):'')+
    (i>=5?line('M-26 109L31 114',trim(i),5):'');
}
function shoulder(i:Tier,near:boolean) {
  const t=trim(i);
  const pad=facet('M-62 34L-69 8L-46 -28L-4 -46L45 -28L38 12L-28 42Z',l,
    'M-64 5L-17 -10L11 9L-31 38L-60 28Z','M-30 -28L-2 -40L26 -31L7 -22Z')+
    (i===1?line('M-44 -14L-34 -2M-34 -21L-25 -9',w,4):
      p('M-71 6L-51 -29L-5 -49L44 -32L43 -12L-23 16Z',shell(i),6)+
      line('M-45 -24L-7 -40L29 -30',i>=4?w:cl,5))+
    (i>=3?line('M-55 25L-27 31L31 6',t,7):'')+
    (i>=4?hub(-39,4,17,17,t)+stud(-39,4,c,7):'')+
    (i>=5?repeat([-10,9,28],x=>xy(x,-17-x*.27,cartridge(i),-19)):'')+
    (i>=6?line('M-21 31L16 15',sun,5):'')+(i===7?mark(-39,4,wl,.96):'');
  return g('scale('+(near?1:-.8)+' 1)',scale(.65+i*.054,pad));
}
function bracer(i:Tier) {
  return band(0,23,57,58,ls,6)+band(0,61,61,17,trim(i))+
    (i>=3?p('M-27 27L0 18L24 25L18 54L0 62L-22 52Z',honey,4):'')+
    (i>=4?vents(-14,31,3,7,23):'');
}
function greave(i:Tier) {
  return band(0,30,61,80,ls,6)+band(0,88,65,17,trim(i))+
    (i>=3?p('M-29 27H32L20 64L-1 83L-26 64Z',m,5)+line('M-20 44L-2 58L22 40',honey,9):'')+
    (i>=5?band(-26,36,16,50,c)+line('M-27 45V73',i>=6?sun:w,6):'');
}
function core(i:Tier) {
  const t=trim(i);
  return scale(.74+i*.034,p('M-46 0L-23 -40H23L46 0L23 40H-23Z',t,6)+
    disc(0,0,35,is,4)+repeat([0,60,120,180,240,300],a=>xy(0,0,
      disc(22,0,10,i>=3?hot:c,2)+disc(23,-1,6,i>=2?sun:hot,0),a))+
    hub(0,0,13,13,t)+disc(0,0,8,sun,2)+
    (i>=2?disc(0,0,44,'url(#amber)',0):'')+
    (i>=3?line('M-19 -36H17M-19 36H17',wl,3):'')+
    (i>=4?stud(39,0)+stud(-39,0):'')+
    (i>=5?mark(0,0,wl,.96)+p('M-27 -35L0 -49L27 -35Z',t,3):'')+
    (i>=6?repeat([0,120,240],a=>xy(0,0,line('M28 -21L39 -4',sun,5),a)):'')+
    (i===7?line('M-20 40L-8 47H9L20 40',w,6):''));
}
function helmet(i:Tier,build:Build) {
  const t=trim(i), lamp=i>=5&&build===1?spark:gold;
  const antenna=tube('M-56 -5L-73 -53L-57 -79',t,8)+
    xy(-44,-77,scale(.55+.073*i,e(0,0,58,24,'none',14)+
      '<ellipse rx="58" ry="24" fill="none" stroke="'+t+'" stroke-width="7"/>'+
      (i>=3?disc(57,-5,11,lamp,4):'')+(i>=5?disc(-56,5,10,lamp):'')+
      (i>=6?e(0,0,49,16,'none',3)+line('M-38 -17Q-2 -32 39 -16',lamp,4):'')),-14);
  return facet('M-69 -10Q-86 -50 -42 -71L11 -79L51 -62L69 -36L3 -29Z',m,
    'M-65 -12L-62 -45L-26 -58L-33 -40L57 -46Z','M-7 -70L13 -74L44 -60L14 -58Z')+
    (build === 2 && i >= 5 ? tube('M-52 2L-72 -60', t, 10) +
      xy(-53, -67, p('M-59 0L-32 -28H34L61 0L34 26H-32Z', is, 6) +
        line('M-49 0L-28 -21H30L51 0L29 19H-28Z', t, 5) +
        bolt('M-38 6L1 -10L-5 10L41 -5', 6) + hub(-53, 0, 11, 11, honey), -14) :
      i===1?line('M-54 -38L-46 -29M-44 -44L-36 -35',w,3):antenna)+
    p('M-64 -27L21 -48L83 -36L92 -27L36 -24L8 -30L-54 -12Z',shell(i),5)+
    (i>=3?line('M-46 -24L10 -39L65 -34',t,5):'')+
    (i>=4?hub(-52,10,26,26,t)+disc(-52,10,17,m)+mark(-52,10,lamp):'')+
    (i===7?line('M-59 33Q-37 59 9 48',t,6)+box(0,41,24,13,5,m):'');
}
function glove(i:Tier) {
  const t=trim(i);
  const belt=tube('M-21 -14Q-77 -2 -44 48L-16 40',ls,24)+
    repeat([0,1,2,3],k=>xy(-16,-2,xy(-31,0,scale(.78,cartridge(i)),80),22-k*33));
  return (i>=3?scale(.68+.055*i,belt):'')+
    band(0,-23,61,27,i>=2?m:l,5)+band(0,-12,65,16,t)+
    (i>=2?hub(-22,-5,16,16,c)+stud(-22,-5):'')+
    (i>=4?p('M-20 4L12 2L20 20L-1 32L-22 21Z',shell(i),4):'')+
    (i>=5?line('M-12 12H11M-11 19H7',i>=6?sun:ink,4)+(i>=6?band(-6,-23,44,12,t,3)+tube('M10 -18L29 -24',gold,7):''):'')+
    (i===7?mark(-22,-5,wl):'');
}
export const hive: Suit = {
  set:'hive', coat:['#a54a13',honey,'#ffd750'],
  stand:{hip:263,lean:2,look:-9,feet:[154,380],hand:[182,393],aim:-57},
  fly:{hip:263,lean:5,look:-11,feet:[[14,34,11],[-47,20,17]],hand:[165,393],aim:-57},
  reach, gun, pack, wings,
  tails, chest, shoulder, bracer, greave, core, helmet, glove,
  crop(slot,i) {
    const d=reach(i);
    switch(slot) {
      case 'gun': return {x:d/2-14,y:-26,span:d+95};
      case 'pack': return {x:-8,y:i>=6?12:i>1?-42:10,span:i>=6?394:i>1?375:248};
      case 'glove': return {x:-10,y:20,span:151};
      case 'core': return {x:0,y:0,span:109};
      case 'helmet': return {x:-12,y:-17,span:247};
      case 'armour': return {x:0,y:64,span:312};
    }
  }
};
