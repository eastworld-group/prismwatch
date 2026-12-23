import { bolts, BONE, both, disc, flare, flat, flats, INK, line, plate, seam, SOCKETS, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

const RUST: Ramp = { lo: '#6b3826', mid: '#a05b3a', hi: '#c27a4d', rim: '#f2b988' };
const TIN: Ramp = { lo: '#4a5457', mid: '#7d8988', hi: '#a2adaa', rim: '#e2e9e1' };
const WOOD: Ramp = { lo: '#6b4a2c', mid: '#a67a48', hi: '#c4985f', rim: '#efcd94' };
const LEATHER: Ramp = { lo: '#3d2a25', mid: '#68473a', hi: '#8a6350', rim: '#c49a7e' };
const MITT: Ramp = { lo: '#7a2c33', mid: '#b5443f', hi: '#d4654f', rim: '#ffb496' };
const PAINT: Ramp = { lo: '#1b6567', mid: '#2c9c95', hi: '#55c2b1', rim: '#c6f7e4' };
const EMBER: Energy = { deep: '#6e2a16', main: '#ff9a3c', core: '#ffefb0' };
const TAPE = '#d8cfb4';
const GRAIN = '#7d5833';

/** Two strips of tape, one over the other. */
const cross = (x: number, y: number, r: number) =>
  `<g stroke-linecap="butt">${line(`${x - r} ${y - r * 0.7} ${x + r} ${y + r * 0.7}`, INK, r * 0.75 + 2)}${line(`${x - r} ${y - r * 0.7} ${x + r} ${y + r * 0.7}`, '#b3a98c', r * 0.75)}${line(`${x + r} ${y - r * 0.8} ${x - r} ${y + r * 0.8}`, INK, r * 0.75 + 2)}${line(`${x + r} ${y - r * 0.8} ${x - r} ${y + r * 0.8}`, TAPE, r * 0.75)}</g>`;
/** A bent round tube through some points. */
const tube = (d: string, w: number, c: Ramp, ribs = false) => `<g fill="none" stroke-linejoin="round"><path stroke="${INK}" stroke-width="${w + 5}" d="${d}"/><path stroke="${c.mid}" stroke-width="${w}" d="${d}"/><path stroke="${c.rim}" stroke-width="${w * 0.25}" transform="translate(${-w * 0.22} ${-w * 0.12})" d="${d}"/>${ribs ? `<path stroke="${INK}" stroke-width="${w}" stroke-dasharray="1.5 4" d="${d}"/>` : ''}</g>`;

/** A firework on a stick, the only missile he could afford. */
const firework = (x: number, y: number, x2: number, y2: number, c: string) => {
  const len = Math.hypot(x2 - x, y2 - y), turn = (Math.atan2(x - x2, y2 - y) * 180) / Math.PI;
  return `<g transform="translate(${x} ${y}) rotate(${turn.toFixed(1)})">${line(`0 34 0 ${len.toFixed(1)}`, INK, 6)}${line(`0 34 0 ${len.toFixed(1)}`, WOOD.hi, 2.5)}
    ${plate('-6 12 6 12 6 36 -6 36', BONE, 3)}${flats('-5 18 5 13 5 18 -5 23|-5 28 5 23 5 28 -5 33', c)}${plate('0 0 8 13 -8 13', { lo: INK, mid: c, hi: c, rim: '#ffe6cf' }, 3)}</g>`;
};

const back = (tier: number) => {
  const plank = plate('24 66 35 62 86 156 74 164', WOOD, 3) + line('32 72 60 124|40 76 76 144', GRAIN, 1.5) + bolts('32 69 78 152', TIN.rim);
  if (tier === 0) return firework(30, 12, 50, 110, '#d9503f') + plank + line('28 84 50 74|30 90 52 80', INK, 6) + line('28 84 50 74|30 90 52 80', TAPE, 3.5);
  const all = firework(14, 26, 46, 112, '#4aa3d8') + firework(49, 19, 58, 112, '#4fb36a') + firework(30, 12, 52, 112, '#d9503f');
  if (tier === 1) return all + plank + line('24 86 62 74', INK, 7) + line('24 86 62 74', TAPE, 4);
  return all + plate('18 76 60 66 74 122 70 146 50 140 32 118', PAINT, 5) + plate('16 74 60 63 63 74 19 86', BONE, 4) + bolts('23 79 55 71', BONE.lo) + flats('26 98 65 88 68 98 30 108', BONE.mid) + flats('38 116 66 109 68 116 42 122', INK) + flats('41 116.500 64 111 65 114 43 120', EMBER.main);
};

/** A dustbin with a small fire in it. */
const bin = (tier: number) => {
  const c = tier >= 2 ? PAINT : RUST;
  const fire = tier === 0 ? flat('100 168 103 161 105 164 108 158 111 168', EMBER.deep) + flat('103 168 105 164 108 168', EMBER.main)
    : flat('97 168 99 158 103 162 106 153 110 161 113 158 115 168', EMBER.main) + flat('101 168 104 161 107 163 111 168', EMBER.core);
  return `${plate('72 138 128 136 129 152 124 158 125 190 79 193', c, 5)}${line('81 146 85 188|91 146 92 190|120 144 119 154', c.lo, 2.5)}
  ${tier < 2 ? flats('74 146 80 144 79 156 76 158|112 180 122 176 122 187 110 188', '#7d4430') + flats('120 158 125 158 124 172 118 164', RUST.lo) : flats('75 176 124 173 124 180 76 183', BONE.mid) + flats('118 182 123 181 123 188 116 189', RUST.mid)}
  ${disc(106, 161, 15, INK)}${disc(106, 161, 12.500, TIN.mid)}${disc(106, 161, 9.500, tier ? EMBER.deep : INK)}${fire}${line('100 153 100 169|106 151 106 171|112 153 112 169', INK, 2)}
  ${plate('67 132 100 128 133 130 133 140 100 140 68 143', TIN, 4)}${tier < 2 ? flats('110 131 122 131 119 139 108 139', RUST.mid) : bolts('74 138 88 135 114 135 127 135', TIN.lo)}`;
};

const boot = (x: number, c: Ramp, big: number) => plate(`${x - 12} 229 ${x - 12} 213 ${x - 5} ${208 - big} ${x + 6} ${208 - big} ${x + 13 + big} 220 ${x + 13 + big} 229`, c, 4) + line(`${x - 11} 225 ${x + 12 + big} 225`, INK, 2);
const legs = (tier: number) => {
  if (tier === 0) return `${plate('82 186 94 186 93 192 97 200 90 206 88 214 82 214 80 206 74 200 82 192', WOOD, 3)}${line('79 203 91 204', GRAIN, 2)}
    ${plate('71 212 97 212 96 229 72 229', TIN, 3)}${line('72 218 96 218|72 223 96 223', TIN.lo, 1.5)}${flats('86 219 95 219 94 228 88 228', RUST.mid)}
    ${tube('M112 186L121 202L113 216', 6, RUST)}${disc(121, 202, 5, TIN.mid, INK, 2.500)}
    ${plate('102 206 122 204 125 213 140 215 144 222 103 224', LEATHER, 3)}${plate('102 223 126 223 144 226 143 230 102 230', { lo: INK, mid: '#8f7a5c', hi: '#8f7a5c', rim: '#c9b48f' }, 2)}${bolts('134 221.500 139 222.500', BONE.mid, 2.500)}${line('112 209 121 212|113 214 122 217', TAPE, 2)}`;
  const c = tier >= 2 ? PAINT : TIN, big = tier >= 2 ? 3 : 0;
  return `${tube('M87 186L82 200L85 214', 7, TIN)}${tube('M115 186L120 200L117 214', 7, TIN)}${boot(83, c, big)}${boot(118, c, big)}
    ${tier >= 2 ? both((m) => plate(m('74 192 86 190 91 199 85 208 74 205'), BONE, 4), 101) + flats('75 217 85 215 86 220 74 221|110 217 120 215 121 220 109 221', BONE.mid) : disc(82, 200, 5, RUST.mid, INK, 2.500) + disc(120, 200, 5, RUST.mid, INK, 2.500)}`;
};

/** A plug on a cable, hanging out behind him like a tail. */
const tail = (tier: number) => `${wire(tier === 0 ? 'M120 180Q139 184 137 199' : 'M120 180Q139 180 136 197', LEATHER.hi, 2.5)}<g transform="translate(${tier === 0 ? 137 : 136} 198) rotate(${tier === 0 ? 14 : 8})">${line('-2.5 8 -2.5 14|2.5 8 2.5 14', TIN.rim, 2)}${plate('-5 0 5 0 5 9 -5 9', tier >= 2 ? PAINT : MITT, 2)}</g>`;

const body = (tier: number) => `${bin(tier)}
  ${tier < 2 ? plate('62 176 131 168 134 177 64 187', WOOD, 3) + line('70 181 126 173.500', GRAIN, 1.5) + bolts('69 180 125 172 73 183.500', TIN.rim) : ''}
  ${tier === 0 ? cross(84, 156, 9) : ''}
  ${tier >= 2 ? plate('60 146 62 130 74 122 88 126 90 136 74 138', BONE, 5) + plate('140 144 138 128 126 121 112 125 112 135 126 136', BONE, 5) + flat('83 147 85.500 153 92 153.500 87 157.500 89 164 83 160 77.500 164 79 157.500 74.500 153.500 81 153', BONE.rim) : ''}`;

/** A big round lamp with a pupil, so he can look at you. */
const eye = (x: number, y: number, r: number) =>
  disc(x, y, r + 3, INK) + disc(x, y, r + 1, RUST.hi) + disc(x, y, r - 0.5, EMBER.main) + disc(x, y, r - 2.5, '#fff3c9') + disc(x + 0.5, y - 0.5, r * 0.52, INK) + disc(x - 1.5, y - 3, r * 0.2, '#ffffff') + disc(x + 2.5, y + 1.5, r * 0.1, '#ffffff');
const wire = (d: string, tone = TIN.rim, w = 2.5) => `<path fill="none" stroke="${INK}" stroke-width="${w + 3.5}" d="${d}"/><path fill="none" stroke="${tone}" stroke-width="${w}" d="${d}"/>`;

const FACES = [
  // One good eye, one dead one, and a tear of oil.
  `${eye(88, 100, 10.5)}${disc(113, 101, 8.5, INK)}${disc(113, 101, 6.5, '#2c3a3e')}${line('107 95 119 107|119 95 107 107', INK, 5)}${line('107 95 119 107|119 95 107 107', TAPE, 2.5)}
  <path fill="${INK}" d="M119 106Q125 113 122 117Q117 120 116 113Z"/><path fill="${EMBER.main}" d="M119 111l1.500 4h-2.500Z"/>
  ${plate('74 92 92 81 95 85 77 96', RUST, 2)}${plate('105 85 108 81 123 89 121 93', RUST, 2)}${line('90 118.500 94 115.500 98 117.500 102 114.500 106 117 110 115 113 118.500', INK, 2.5)}`,
  `${eye(88, 100, 10)}${eye(112, 100, 8)}${plate('76 91 93 83 95 87 78 95', RUST, 2)}${plate('104 87 106 83 121 89 119 93', RUST, 2)}${line('92 114 97 117.500 105 117 109 113', INK, 2.5)}`,
  `${eye(88, 100, 9.5)}${eye(112, 100, 9.5)}${plate('75 87 97 92 96 97 75 92', BONE, 2)}${plate('103 92 125 87 125 92 104 97', BONE, 2)}${line('90 113 96 117.500 107 117 113 111', INK, 2.5)}`,
] as const;

/** A bucket on a spring, upside down. */
const head = (tier: number) => {
  const look = Math.min(tier, 2), c = look === 2 ? PAINT : TIN;
  const [aerial, ax, ay] = ([['M113 84L117 71L107 65L119 53', 119, 53], ['M113 82L115 68L110 62L117 47', 117, 47], ['M114 82L116 42', 116, 42]] as const)[look]!;
  return `${wire('M94 118L108 122L93 126L108 130L94 136', TIN.hi, 3)}
  <g transform="rotate(${[-9, -4, 0][look]} 100 124) translate(0 -8)">
  ${look === 0 ? wire('M73 125Q57 130 57 143Q58 150 63 152', TIN.rim, 2) + plate('59 149 71 152 69 158 57 155', WOOD, 2) : wire('M72 122Q65 64 100 64Q135 64 128 122', TIN.rim, 2) + plate('90 60 110 60 110 67 90 67', WOOD, 2)}
  ${look === 2 ? plate('117 43 140 49 118 58', MITT, 3) : ''}${wire(aerial)}${disc(ax, ay, 4, look ? '#ff5a47' : '#5b3b3b', INK, 2.5)}
  ${look === 0 ? plate('80 80 103 80 108 86 119 83 123 98 129 125 71 125', c, 5) : plate('80 80 120 80 129 125 71 125', c, 5)}
  ${look < 2 ? flats('76 104 80 98 79 116 73 122|114 82 119 84 121 96 116 92', RUST.mid) + flats('96 82 104 82 103 92 101 92 101 97 99 97 98 90', '#3f9a94') : flats('96 81 104 81 105 98 95 98', BONE.mid)}
  ${plate('68 121 132 121 132 129 69 130', look === 2 ? BONE : TIN, 3)}${bolts('73 125.500 128 125', INK)}${FACES[look]}</g>`;
};

/** A dryer hose with an oven mitt for a hand. */
const armBack = (tier: number) => `${tube(tier >= 2 ? 'M72 142Q50 146 52 178' : 'M72 142Q46 150 54 184', 9, TIN, true)}
  <g transform="translate(${tier >= 2 ? -2 : 0} ${tier >= 2 ? -6 : 0})">${plate('60 192 70 188 75 194 70 205 61 206', MITT, 3)}${plate('42 190 64 187 67 202 61 217 47 219 39 208', MITT, 4)}${plate('42 184 65 181 66 189 42 193', tier >= 2 ? BONE : { lo: '#94835f', mid: '#c0b38e', hi: '#d5c8a3', rim: '#e6dbb9' }, 2)}
  ${tier < 2 ? plate('48 200 58 198 60 208 50 210', LEATHER, 1.5) + line('46 203 50 202|53 196 54 201|58 204 63 203|54 207 55 212', TAPE, 1.3) : flat('53 197 55 202 60 202.500 56 206 58 211 53 208 48.500 211 50 206 46 202.500 51 202', BONE.rim)}</g>`;

const armFront = (tier: number) => `${tube('M128 144L137 174L153 170', tier >= 2 ? 9 : 7, tier >= 2 ? TIN : RUST)}${disc(137, 174, 6, TIN.mid, INK, 3)}${disc(128, 144, 7, TIN.hi, INK, 3)}
  ${tier >= 2 ? plate('118 146 120 130 134 124 146 134 146 150 132 144', PAINT, 5) : ''}`;

/** A drainpipe that fires corks. */
const popgun = (tier: number) => {
  const c = tier >= 2 ? PAINT : RUST, w = tier >= 2 ? 7 : 5;
  const pipe = (half: number, top: number, end: number, ramp: Ramp, x = 152) => plate(`${x - half} ${top} ${x + half} ${top} ${x + half} ${end} ${x - half} ${end}`, ramp, 3);
  const cork = tier < 2 ? `<path fill="none" stroke="${BONE.mid}" stroke-width="1.500" d="M159 30Q170 38 166 54"/>${plate('161 53 171 53 169 64 163 64', WOOD, 2)}` : '';
  return `<g transform="rotate(10 152 172)">
  ${plate('147 178 158 178 164 200 158 206 148 204', WOOD, 3)}
  <g transform="rotate(-4.4 152 90)">${cork}${tier >= 2 ? pipe(3, 44, 96, TIN, 163) : ''}${pipe(w, 32, 94, tier >= 2 ? TIN : RUST)}${tier === 0 ? flats('148 46 152 44 153 58 149 62|153 70 156 68 156 78 154 80', '#7d4430') : ''}
  ${plate(`${142 - w / 3} 20 ${162 + w / 3} 20 157 33 147 33`, tier >= 2 ? BONE : TIN, 3)}${flat('144 19 160 19 157 23 147 23', INK)}${tier >= 2 ? seam('152 42 152 76', EMBER) : ''}</g>
  ${pipe(w + 1.5, 88, 142, TIN)}${tier === 0 ? line('144 86 161 82|143 92 162 88|144 97 160 95', INK, 6) + line('144 86 161 82|143 92 162 88|144 97 160 95', TAPE, 4) : pipe(w + 4, 84, 95, tier >= 2 ? BONE : RUST)}
  ${plate('160 128 175 128 175 156 160 156', tier >= 2 ? BONE : TIN, 3)}${flats('161 136 174 136 174 146 161 146', tier >= 2 ? EMBER.main : '#b5443f')}
  ${plate('142 136 162 136 164 180 142 180', c, 4)}${disc(152, 150, 6, INK)}${disc(152, 150, 4, tier >= 2 ? EMBER.main : TIN.hi)}
  ${plate('139 164 166 164 166 170 139 170', TIN, 2)}${plate('140 172 166 172 166 178 140 178', TIN, 2)}</g>`;
};

const rusty: DrawRobot = (tier) => {
  const id = tierId('rusty', tier), hand = { x: 152, y: 170 };
  return {
    id, name: 'Rusty', author: 'claude',
    idea: 'A small dustbin on odd legs, a bucket for a head with one good eye, holding up a drainpipe far too long for him.',
    sockets: SOCKETS,
    motion: { base: 'walk', wings: 'beat', weight: 0.6 },
    parts: [
      { name: 'wings', pivot: { x: 122, y: 180 }, z: -1, svg: tail(tier) },
      { name: 'back', pivot: { x: 76, y: 146 }, z: 0, svg: back(tier) },
      { name: 'armBack', pivot: { x: 72, y: 142 }, z: 1, svg: armBack(tier) },
      { name: 'legs', pivot: { x: 100, y: 188 }, z: 1.5, svg: legs(tier) },
      { name: 'body', pivot: { x: 100, y: 228 }, z: 2, svg: body(tier) },
      { name: 'head', pivot: { x: 100, y: 132 }, z: 3, svg: head(tier) },
      { name: 'armFront', pivot: { x: 128, y: 144 }, z: 4, svg: armFront(tier) },
      { name: 'prop', pivot: hand, z: 5, svg: popgun(tier) },
      flare(id, EMBER, 173, 22, 11 + tier * 2, 12 + tier * 2, hand),
    ],
  };
};

export default rusty;
