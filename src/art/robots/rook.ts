import { aura, bolts, BONE, both, DAWN, disc, flare, flat, flats, frame, INK, line, mass, plate, prism, seam, SOCKETS, STEEL, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

const ink = '#11242e';
const rim = '#9ccdc7';
const bone = '#d5c8a3';
const gold = '#ae7945';

const head = (stripped: boolean) => `<g transform="translate(4 -3)">
  <path fill="${ink}" d="M81 73H118L112 99 98 105 84 99Z"/>
  <path fill="#63828a" d="M76 65L85 55 115 53 125 61V86L113 99H90L77 87Z"/>
  <path fill="${ink}" d="M78 67L116 59 124 63V84L112 96H91L78 85Z"/>
  <path fill="#394f5d" d="M81 80L101 84 121 78 116 90 107 96H94L84 90Z"/>
  <path fill="#799394" d="M81 80L101 84 121 78 118 82 101 87 83 84Z"/>
  <path fill="${ink}" d="M92 87L95 88 96 93 93 92ZM98 89H101V94H98ZM104 88L107 87V93L104 94Z"/>
  ${stripped ? '' : `<path fill="#ffc873" d="M81 69L99 73V80L84 78ZM104 73L120 68 117 77 104 80Z"/>
  <path fill="#fff4c9" d="M89 72L97 73V77L89 76ZM105 73L113 71V75L105 77Z"/>
  `}<path fill="#8d775a" d="M74 69L78 57 88 51H115L125 58 127 67 102 74Z"/>
  <path fill="${bone}" d="M74 67L78 57 88 51H115L125 58 116 65 102 71Z"/>
  <path fill="#fff0cc" d="M74 67L78 57 88 51H115L119 54 88 55 81 59Z"/>
  <path fill="#7a6a53" d="M93 66L97 64 95 68 92 68Z"/>
  <path fill="#645849" d="M86 56L90 56 86 62 88 62 83 68 84 61 82 61Z"/>
  <path fill="#53737b" d="M100 54L104 48H114L119 53 113 62 99 65Z"/>
  <path fill="${rim}" d="M100 54L104 48H114L116 50H105L102 55 99 65Z"/>
  <path fill="${ink}" d="M104 58H107V61H104ZM111 52H114V55H111Z"/>
  <path fill="#53737b" d="M120 71L126 68 128 72V83L120 87Z"/>
  <path fill="${rim}" d="M120 71L126 68 128 72 123 73 120 83Z"/></g>`;

function leg(flip: boolean) {
  return `<g transform="${flip ? 'translate(192 0) scale(-1 1)' : 'translate(0 0)'}">
    <path fill="${ink}" stroke="#54747e" stroke-width="2" d="M61 147H95L90 178 80 196 84 222 78 228H28V215L39 205 44 177Z"/>
    <path fill="#485e6b" d="M62 155H90L83 179 73 190 50 179Z"/>
    <path fill="#25414e" d="M65 162H87L84 169H61ZM46 186H78V209H40Z"/>
    <path fill="#739497" d="M46 193L76 197V201L45 198Z"/>
    <path fill="#42676c" stroke="${ink}" stroke-width="3" d="M43 174L51 168 78 174 74 192 65 197 39 191Z"/>
    <path fill="${rim}" d="M40 190L43 174 51 168 78 174 76 177 52 172 46 176Z"/>
    <path fill="#25424c" d="M65 187L78 174 74 192 65 197Z"/>
    <path fill="${flip ? gold : bone}" d="M47 177L61 179 59 188 44 186Z"/>
    <path fill="#4a626e" d="M29 215L43 203 72 205 82 218 79 222H29Z"/>
    <path fill="#729292" d="M29 215L43 203 72 205 65 214Z"/>
    <path fill="${rim}" d="M29 215L43 203 72 205 44 206 35 215Z"/>
    <path fill="#243946" d="M65 214L72 205 82 218 79 222H65Z"/>
    <path fill="#66808a" d="M28 226H80L78 229H28ZM28 215H31V225H28ZM79 218L82 221 81 225H78ZM33 218H39V224H33ZM45 218H51V224H45Z"/>
  </g>`;
}

const legs = leg(false) + leg(true);
const torso = (stripped: boolean) => `
  <path fill="${ink}" d="M53 95L75 80 126 83 146 106 126 140 122 162 109 172H82L64 159 62 139Z"/>
  <path fill="#435761" d="M65 144L96 151 125 142 120 159 97 165 69 158Z"/>
  <path fill="${ink}" d="M67 149L96 156 123 148V152L96 160 67 153Z"/>
  <path fill="#315259" stroke="${ink}" stroke-width="3" d="M48 104L64 83 97 98 132 85 148 105 127 139 98 150 65 139Z"/>
  <path fill="#527b7c" d="M48 104L64 83 97 98 132 85 148 105 98 122Z"/>
  <path fill="${bone}" d="M53 101L64 83 99 99 132 85 142 99 99 118Z"/>
  <path fill="#fff0ca" d="M53 101L64 83 99 99 132 85 134 89 99 103 65 88Z"/>
  <path fill="#77684e" d="M63 99L70 96 68 99 77 98 64 103ZM107 108L114 102 111 108Z"/>
  <path fill="#9b886a" d="M54 101L99 113 142 99 99 122Z"/>
  <path fill="#172d37" d="M62 116L83 124 85 139 68 133ZM115 124L134 116 126 134 112 139Z"/>
  <path fill="#729395" d="M67 122L80 127V130L68 125ZM117 127L130 122 129 125 116 130Z"/>
  ${stripped ? '' : `<circle cx="99" cy="124" r="18" fill="${ink}" stroke="#869995" stroke-width="2"/>
  <path fill="#668488" d="M94 109H104V112H94ZM94 136H104V139H94ZM84 119H87V129H84ZM111 119H114V129H111Z"/>
  <circle cx="99" cy="124" r="12" fill="#925939"/>
  <circle cx="99" cy="124" r="9" fill="#ffc873"/>
  <path fill="#fff6ce" d="M94 124L99 117 104 124 99 131Z"/>`}`;

const fist = `<g transform="translate(4 -5) rotate(6 53 107)">
  <path fill="${ink}" stroke="#658791" stroke-width="2" d="M64 98L48 90 26 104 21 131 11 148 14 173 23 180H37L43 167 41 144 56 124 67 121Z"/>
  <path fill="#42616c" d="M31 119H54L42 143 21 138Z"/>
  <path fill="${gold}" stroke="${ink}" stroke-width="3" d="M12 117L18 91 33 81 55 84 68 101 59 125 26 130Z"/>
  <path fill="#d4a861" d="M12 117L18 91 33 81 55 84 45 113Z"/>
  <path fill="#ffe1a6" d="M12 117L18 91 33 81 55 84 33 85 21 94Z"/>
  <path fill="#8b633d" d="M36 86L40 85 32 93 30 93ZM15 110L22 106 20 111 14 114Z"/>
  <path fill="#75523c" d="M12 117L45 113 68 101 59 125 26 130Z"/>
  <path fill="${bone}" d="M19 111L22 97 43 93 40 107Z"/>
  <path fill="#635747" d="M25 99H28V102H25ZM34 102H37V105H34Z"/>
  <path fill="#4b7075" d="M9 144L19 132 42 139 44 160 37 168 7 161Z"/>
  <path fill="${rim}" d="M7 161L9 144 19 132 42 139 20 136 12 146Z"/>
  <path fill="#284550" d="M37 148L42 139 44 160 37 168Z"/>
  <path fill="#344e5a" d="M15 146L32 150 31 154 14 150ZM14 153L31 157 30 161 13 157Z"/>
  <path fill="#91b3b3" d="M12 160L36 166 44 157 44 161 37 169 12 163Z"/>
  <path fill="#6b8490" d="M16 166L22 167 23 175 17 172ZM25 168L31 169V177H26ZM34 169L40 168 39 176H34Z"/></g>`;

const arm = `<g transform="translate(0 -6)">
  <path fill="${ink}" stroke="#557584" stroke-width="2" d="M126 96L148 89 163 113 154 125 178 135 170 162 144 167 123 149 134 120Z"/>
  <path fill="#456976" stroke="${ink}" stroke-width="3" d="M116 110L124 89 142 83 156 90 162 109 139 126Z"/>
  <path fill="${rim}" d="M116 110L124 89 142 83 156 90 142 87 127 92Z"/>
  <path fill="${bone}" d="M123 108L129 95 148 89 143 112 138 117Z"/>
  <path fill="#48616f" d="M123 144L134 124 153 129 175 139 167 160 143 164Z"/>
  <path fill="#789292" d="M123 144L134 124 153 129 137 130 127 147Z"/>
  <circle cx="139" cy="145" r="10" fill="${ink}"/>
  <circle cx="139" cy="145" r="6" fill="#658086"/></g>`;

const tilt = 'translate(0 -6) rotate(5 164 143)';
/** The hand, and the block the launcher stands on. */
const grip = `
  <path fill="#65858d" d="M150 84H156V110H150ZM172 84H178V110H172Z"/>
  <path fill="#32535e" d="M143 111L152 101H176L186 111V141H143Z"/>
  <path fill="#557c80" d="M143 111L152 101H176L169 136H143Z"/>
  <path fill="${rim}" d="M143 141V111L152 101H176L154 105 147 113Z"/>
  <path fill="${ink}" d="M152 114H170L169 118H151ZM151 122H168L167 126H150Z"/>
  <path fill="${gold}" d="M143 137H186V149L175 159H152L143 151Z"/>
  <path fill="#785439" d="M178 137H186V149L175 159H167Z"/>
  <path fill="#e0ae68" d="M143 137H173L167 151H143Z"/>
  <path fill="#f1ca8b" d="M143 137H173L172 140H146L143 150Z"/>
  <path fill="#674834" d="M149 143H152V146H149ZM178 146H181V149H178Z"/>
  <circle cx="164" cy="143" r="9" fill="${ink}"/>
  <circle cx="164" cy="143" r="5" fill="#779197"/>
`;

// What he gains. Tier 0 is the drawing above with nothing on it.
const GOLD: Ramp = { lo: '#75523c', mid: '#ae7945', hi: '#d4a861', rim: '#ffe1a6' };
const BRIGHT: Ramp = { lo: '#a06a2c', mid: '#e0a03f', hi: '#f5c469', rim: '#fff0bd' };
const BANNER: Ramp = { lo: '#7a2c33', mid: '#b5443f', hi: '#d4654f', rim: '#ffb496' };
const AMBER: Energy = { deep: '#925939', main: '#ffb14a', core: '#fff4c9' };
/** The colour of everything his missiles touch. */
const SEEK: Energy = { deep: '#1c6b3f', main: '#4fe07d', core: '#e6ffe4' };
const NOSE: Ramp = { lo: '#1c8a49', mid: '#43d873', hi: '#86f5a2', rim: '#eaffe6' };

const box = (l: number, t: number, r: number, b: number) => `${l} ${t} ${r} ${t} ${r} ${b} ${l} ${b}`;
/** The top of a castle wall, from left to right. */
const teeth = (l: number, r: number, top: number, count: number, drop = 7) => {
  const u = (r - l) / (count * 2 - 1);
  return Array.from({ length: count }, (_, i) => { const x = l + i * 2 * u; return `${x} ${top} ${x + u} ${top}${i < count - 1 ? ` ${x + u} ${top + drop} ${x + 2 * u} ${top + drop}` : ''}`; }).join(' ');
};
const slit = (x: number, y: number, h = 12) => flat(box(x - 3, y, x + 3, y + h), INK) + flat(box(x - 1.6, y + 1.5, x + 1.6, y + h - 1.5), AMBER.main);

const boots = both((m) => plate(m('20 229 20 214 38 199 68 200 86 217 86 229'), STEEL, 5) + plate(m('38 188 42 168 58 156 76 168 76 188 58 198'), BONE, 5) + flats(m('50 172 58 167 66 172 66 182 58 187 50 182'), '#94835f') + bolts(m('30 220 42 220 70 222'), STEEL.rim, 4), 98);
const skirt = both((m) => plate(m('60 142 92 152 86 178 66 180 48 168'), GOLD, 5) + flats(m('66 154 82 159 80 164 64 159'), ink), 98);
const collar = both((m) => plate(m('56 90 66 62 82 72 86 96 72 96'), STEEL, 4), 102);
const shoulderBack = (lit: boolean) => plate('4 108 8 76 30 66 60 70 72 92 46 86 22 98', BONE, 6) + flats('24 78 32 75 27 86 19 90|38 74 46 74 40 84 32 84', lit ? AMBER.main : '#77684e') + (lit ? plate('4 111 6 100 22 88 46 78 74 84 74 94 46 88 24 98', GOLD, 3) : '');
const shoulderFront = (lit: boolean) => plate('112 104 122 76 146 70 168 80 170 104 148 94 130 98', BONE, 6) + (lit ? plate('110 106 114 94 146 82 172 96 171 108 148 94 130 100', GOLD, 3) : '');
const merlon = plate('94 52 95 34 112 34 114 50', GOLD, 4);
const crown = `${plate('80 55 77 29 84 28 87 36 91 35 91 21 100 20 101 33 108 33 109 20 118 21 118 35 121 36 123 28 129 29 127 54 105 61', BRIGHT, 4)}${flats('102 41 108 41 108 52 102 52|87 42 91 41 91 51 88 52|117 41 121 42 120 52 117 51', AMBER.core)}`;
const star = disc(99, 124, 21, ink, '#ffe1a6', 3) + disc(99, 124, 15, AMBER.main) + flats('99 104 104 119 119 124 104 129 99 144 94 129 79 124 94 119', AMBER.core);
const bodySeams = seam('66 128 70 142 96 150 124 143 129 126', AMBER);
const legSeams = both((m) => seam(m('50 200 60 203 72 200|58 162 60 176'), AMBER), 98);

/** Where a weapon can be bolted on. With nothing on it, it is only this. */
const boltPlate = (x: number, y: number) => plate(`${x - 11} ${y - 3} ${x + 11} ${y - 3} ${x + 13} ${y + 16} ${x - 13} ${y + 16}`, STEEL, 3) + bolts(`${x - 6} ${y + 3} ${x + 6} ${y + 3}`, rim);
/** Rusty's oven mitt. He kept it. */
const mitt = `<g transform="translate(73 176) rotate(8) scale(.5) translate(-54 -190)">${line('54 170 54 186', INK, 8)}${line('54 170 54 186', '#d8cfb4', 4)}${mass('62 193 71 188 76 195 70 206 62 206', INK, BANNER.lo)}${mass('41 190 65 188 68 203 62 219 46 220 38 208', INK, BANNER.mid)}${flat('41 190 50 189 47 218 38 208', BANNER.hi)}${flat('41 183 66 181 67 191 41 193', BONE.rim)}${flat('53 195 55.500 201 62 202 57 206 59 213 53 209 47 213 49 206 44 202 50.500 201', BONE.rim)}</g>`;

// The main gun, upright around x 164. It is leaned over afterwards, so that its mouth lands on the muzzle.
const rocketNose = (x: number, y: number, w: number, h: number, body: number) => plate(box(x - w, y + h - 2, x + w, y + h + body), BONE, 3) + plate(`${x} ${y} ${x + w * 0.58} ${y + h * 0.36} ${x + w} ${y + h * 0.8} ${x + w} ${y + h} ${x - w} ${y + h} ${x - w} ${y + h * 0.8} ${x - w * 0.58} ${y + h * 0.36}`, NOSE, 3);
const crate = (tier: number) => {
  const trim = tier === 4 ? DAWN : tier === 3 ? BRIGHT : GOLD;
  return `${mass(box(143, 36, 185, 70), '#799da3')}${rocketNose(153.5, 9.5, 8.5, 18, 8)}${rocketNose(174.5, 9.5, 8.5, 18, 8)}${rocketNose(152.5, 31, 10, 19, 8)}${rocketNose(175, 31, 10, 19, 8)}
  ${plate('140 56 188 56 189 90 180 101 149 101 139 90', STEEL, 5)}${tier >= 1 ? both((m) => plate(m('138 54 148 54 148 88 140 92'), BONE, 4), 163.5) : ''}
  ${tier >= 3 ? plate(`138 73 ${teeth(138, 188, 54, 4, 7)} 188 73`, trim, 3) : plate(box(138, 56, 189, 66), trim, 3)}
  ${tier >= 2 ? flats(`${box(150, 76, 162, 84)}|${box(166, 76, 178, 84)}`, SEEK.main) + flats(`${box(150, 76, 155, 84)}|${box(166, 76, 171, 84)}`, SEEK.core) : flat(box(151, 73, 177, 80), INK) + flat(box(153, 75, 175, 78), SEEK.main)}`;
};
/** Flock: a round comb of small tubes on a thin neck. */
const flock = (tier: number) => {
  const r = 6.9, trim = tier === 4 ? DAWN : tier === 3 ? BRIGHT : GOLD;
  const at = [3, 4, 5, 4, 3].flatMap((count, row) => Array.from({ length: count }, (_, i) => [158 + (i - (count - 1) / 2) * 12, 22 + row * 10.4] as const));
  const hexes = (k: number) => at.map(([x, y]) => `${x} ${y - k} ${x + k * 0.87} ${y - k / 2} ${x + k * 0.87} ${y + k / 2} ${x} ${y + k} ${x - k * 0.87} ${y + k / 2} ${x - k * 0.87} ${y - k / 2}`).join('|');
  return `${plate('149 70 169 70 172 104 152 104', STEEL, 4)}${at.slice(0, 3).map(([x, y]) => plate(`${x} ${y - 12.5} ${x + 4.5} ${y - 6} ${x + 4.5} ${y} ${x - 4.5} ${y} ${x - 4.5} ${y - 6}`, NOSE, 2)).join('')}
  ${frame(hexes(r), INK, 4)}${flats(hexes(r), tier >= 3 ? trim.mid : STEEL.hi)}${flats(hexes(r * 0.78), INK)}${flats(hexes(r * 0.6), SEEK.main)}${flats(at.map(([x, y]) => box(x - 2.5, y - 2.5, x + 0.5, y + 0.5)).join('|'), SEEK.core)}
  ${tier >= 1 ? plate('129 57 137 60 149 73 167 73 179 60 187 57 180 78 169 88 148 88 137 78', trim, 4) : plate('144 72 172 72 170 82 146 82', trim, 3)}${tier >= 2 ? flats(box(151, 77, 166, 82), SEEK.main) : ''}`;
};
/** Harpoon: one missile as long as his arm, with hooks. */
const harpoon = (tier: number) => {
  const trim = tier === 4 ? DAWN : tier === 3 ? BRIGHT : GOLD;
  return `${plate(box(150, 62, 178, 108), STEEL, 4)}${plate('164 48 173 56 173 98 155 98 155 56', BONE, 4)}${flats('155 66 173 66 173 71 155 71|155 86 173 86 173 91 155 91', SEEK.main)}
  ${both((m) => plate(m(tier >= 1 ? '142 72 152 66 152 108 142 108' : '147 76 152 72 152 108 147 108'), tier >= 1 ? BONE : STEEL, 3), 164)}
  ${plate('164 9.5 174 28 190 62 174 53 170 60 158 60 154 53 138 62 154 28', NOSE, 5)}${line('164 18 164 54', tier >= 2 ? SEEK.core : NOSE.lo, 3)}
  ${both((m) => plate(m('142 100 159 96 159 107 145 110'), trim, 3), 164)}`;
};
const gun = (tier: number, rebuild: number) => `<g transform="${tilt}">${(rebuild === 1 ? flock : rebuild === 2 ? harpoon : crate)(tier)}${grip}${tier === 4 ? plate('141 134 164 142 188 134 188 150 176 162 151 162 141 152', DAWN, 5) + prism(164, 144, 9, SEEK) : ''}</g>`;

// The castle he carries behind him: a stub of wall at first, and in the end two towers that stand beside him.
const keep = (tier: number) => both((m) => {
  const top = [168, 148, 126, 100][tier]!, gold = tier >= 2 ? BRIGHT : GOLD;
  return mass(m('24 184 62 156 74 168 28 202'), '#54747e') + plate(m(`5 194 ${teeth(3, 30, top, 3, 6)} 32 200 16 214`), STEEL, 4) + line(m(`5 ${top + 22} 30 ${top + 22}|6 ${top + 35} 30 ${top + 35}|18 ${top + 22} 18 ${top + 35}`), INK, 1.5)
    + (tier ? plate(m(`3 ${top + 16} ${teeth(3, 32, top, 3, 7)} 32 ${top + 16}`), gold, 3) : '') + (tier >= 2 ? plate(m('8 160 22 160 22 200 15 193 8 200'), BANNER, 2.5) : '');
});
const towers = both((m, left) => {
  const pole = m('-24 -40').split(' ').map(Number)[0]!;
  return plate(m(`-14 226 ${teeth(-14, 60, 178, 5)} 60 226`), STEEL, 4) + line(m('-8 200 40 200|-8 212 40 212|4 188 4 200|16 200 16 212'), INK, 1.5)
    + plate(m(`-12 226 ${teeth(-14, 8, 128, 2, 6)} 6 226`), STEEL, 4) + slit(left ? -1 : 201, 146, 14)
    + line(`${pole} 8 ${pole} -42`, INK, 6) + line(`${pole} 8 ${pole} -41`, DAWN.rim, 2.5)
    + plate(m('-23 -40 12 -35 2 -27 14 -18 -23 -13'), BANNER, 3)
    + plate(m('-38 24 -10 24 -7 228 -41 228'), STEEL, 5) + line(m('-39 168 -8 168|-40 184 -8 184|-40 200 -8 200|-24 168 -24 184|-30 184 -30 200|-16 184 -16 200|-24 200 -24 226'), INK, 1.5)
    + plate(m(`-39 34 ${teeth(-43, -4, 4, 3, 9)} -9 34`), DAWN, 4)
    + plate(m('-35 38 -13 38 -13 146 -24 134 -35 146'), BANNER, 3) + flat(m('-24 66 -21 75 -13.500 76 -19.500 81 -17.500 89 -24 84.500 -30.500 89 -28.500 81 -34.500 76 -27 75'), BONE.rim);
});
/** Two gatehouses to stand on, and the gate between them. */
const gatehouse = (id: string) => `${plate('78 160 118 160 118 212 78 212', STEEL, 4)}<path fill="${AMBER.main}" d="M84 212V186A14 14 0 0 1 112 186V212Z"/><path fill="${AMBER.core}" d="M90 212V192A8 8 0 0 1 106 192V212Z"/>${line('91 174 91 213|98 172 98 213|105 174 105 213|84 188 112 188|84 200 112 200', INK, 2.5)}
  ${both((m, left) => plate(m(`38 220 42 180 ${teeth(38, 84, 160, 4, 7)} 80 180 82 220`), BONE, 5) + line(m('42 194 80 194|41 207 81 207|56 194 56 207|68 194 68 207'), BONE.lo, 1.5) + plate(m('28 229 34 214 86 214 88 229'), DAWN, 4) + slit(left ? 61 : 135, 176, 14), 98)}${aura(`${id}-gate`, 98, 206, 40, 26, AMBER.main, 0.4)}`;
const bastionBack = plate(`6 106 10 78 ${teeth(10, 68, 64, 3, 7)} 72 94 46 86 22 98`, BONE, 5) + plate('4 108 24 94 48 83 74 90 74 98 47 92 24 104', DAWN, 3);
const bastionFront = plate(`112 104 118 76 ${teeth(118, 168, 68, 3, 7)} 170 104 148 94 130 98`, BONE, 5) + plate('110 102 130 92 149 86 172 98 172 108 148 95 130 101', DAWN, 3);
const helm = `${plate('74 60 81 46 91 42 119 42 128 48 131 61 118 57 89 57', DAWN, 4)}${plate('89 52 92 32 99 41 105 24 111 41 118 32 121 52 105 60', BRIGHT, 4)}${prism(105, 47, 7, AMBER)}`;
const heart = disc(99, 124, 23, INK, DAWN.mid, 4) + disc(99, 124, 17, AMBER.main) + disc(99, 124, 12, AMBER.core) + prism(99, 124, 12, AMBER);

const rook: DrawRobot = (tier, rebuild = 0, stripped = false) => {
  const id = tierId('rook', tier), last = tier === 4, up = (from: number, svg: string) => (tier >= from ? svg : ''), hand = { x: 164, y: 137 };
  return {
    id, name: 'Rook', author: 'codex',
    idea: 'A squat fortress braces on flared boots, its low brow beside a crate of fat green missiles, and carries more of its castle at every step.',
    sockets: SOCKETS,
    mounts: {
      left: { part: 'back', x: 32, y: 74, scale: 1, turn: 0 },
      right: { part: 'back', x: 137, y: 72, scale: 0.85, turn: 0 },
      hipLeft: { part: 'body', x: 48, y: 194, scale: 0.6, turn: -22 },
      hipRight: { part: 'body', x: 149, y: 196, scale: 0.6, turn: 22 },
    },
    badge: { part: 'body', x: 97, y: 160, scale: 1, turn: 0 },
    motion: { base: 'stand', wings: 'still', weight: 1.8 },
    parts: [
      { name: 'wings', pivot: { x: 100, y: 130 }, z: -1, ...(last ? { bleed: 45 } : {}), svg: last ? towers : keep(tier) },
      { name: 'back', pivot: { x: 47, y: 87 }, z: 0, svg: boltPlate(32, 74) + boltPlate(137, 72) },
      { name: 'armBack', pivot: { x: 57, y: 102 }, z: 1, svg: fist + (last ? bastionBack : up(1, shoulderBack(tier > 1))) },
      { name: 'legs', pivot: { x: 97, y: 162 }, z: 1.5, svg: last ? gatehouse(id) : legs + up(1, boots) + up(2, legSeams) },
      { name: 'body', pivot: { x: 96, y: 228 }, z: 2, svg: (last ? '' : up(1, skirt)) + torso(stripped) + (last ? (stripped ? '' : heart) : up(1, collar) + up(2, bodySeams) + (stripped ? '' : up(3, star))) + (stripped ? '' : mitt) },
      { name: 'head', pivot: { x: 105, y: 89 }, z: 3, svg: (tier === 1 || tier === 2 ? merlon : '') + head(stripped) + (last ? helm : up(3, crown)) },
      { name: 'armFront', pivot: { x: 137, y: 100 }, z: 4, svg: arm + (last ? bastionFront : up(1, shoulderFront(tier > 1))) },
      { name: 'prop', pivot: hand, z: 5, svg: gun(tier, rebuild) },
      flare(id, SEEK, 173, 24, 20 + Math.min(tier, 3) * 2, 20 + tier, hand),
    ],
  };
};

export default rook;
