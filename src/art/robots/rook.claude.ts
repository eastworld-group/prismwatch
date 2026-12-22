import type { CharacterArt } from '../../contracts/art';

const INK = '#0b1c22', D1 = '#1d373f', D2 = '#2d4d56', M = '#44696f', L = '#6b959a', RIM = '#c3e6e0';
const TEAL = '#2f6f6b', TEAL_L = '#4d948c', TEAL_D = '#1f4c4b';
const BONE = '#d9caa4', BONE_L = '#f1e6c8', BONE_D = '#a18e69', BONE_X = '#6e604a';
const OCHRE = '#c9913f', OCHRE_L = '#e6b766', OCHRE_D = '#8c5f2b';
const RED = '#ff5a47', GREEN = '#6fe08a', BLUE = '#5ab8ff', AMBER = '#ffc873';

/** Flat polygon from a list of points. */
const p = (points: string, fill: string, extra = '') => `<path d="M${points}Z" fill="${fill}"${extra}/>`;
/** Open line: rim light, panel seam, scratch. */
const l = (points: string, stroke = RIM, w = 1.6, extra = '') =>
  `<path d="M${points}" fill="none" stroke="${stroke}" stroke-width="${w}"${extra}/>`;
const bolts = (r: number, fill: string, ...at: [number, number][]) =>
  at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
const flip = (svg: string) => `<g transform="translate(200 0) scale(-1 1)">${svg}</g>`;

const missile = (x: number, color: string, dark: string) =>
  `<g transform="translate(${x} -50)">${
    p('-8 12L-8 -10L0 -30L8 -10L8 12', BONE) + p('2 12L2 -25L8 -10L8 12', BONE_D)
    + p('-8 -9L-8 -11L0 -30L8 -11L8 -9', color) + p('0 -30L8 -11L8 -9L2 -9', dark)
    + l('-7.2 8L-7.2 -11L0 -28', '#fff4dc', 1.2)
  }</g>`;

const back = `<g transform="translate(35 97) rotate(-3)">${[
  p('2 -14L24 -14L30 16L6 16', D1), p('4 -10L12 -10L16 14L9 14', M),
  missile(-19, RED, '#b93226'), missile(0, GREEN, '#3a9a57'), missile(19, BLUE, '#2f78bd'),
  p('-30 -50L28 -50L28 -10L21 -1L-22 -1L-30 -10', D2), p('14 -50L28 -50L28 -10L21 -1L12 -1', D1),
  p('-30 -50L28 -50L28 -43L-30 -43', L), p('12 -50L28 -50L28 -43L12 -43', M),
  l('-19 -50L-19 -43M0 -50L0 -43M19 -50L19 -43', INK, 9),
  p('-26 -38L24 -38L24 -12L18 -5L-20 -5L-26 -12', BONE), p('12 -38L24 -38L24 -12L18 -5L8 -5', BONE_D),
  p('-26 -38L24 -38L24 -35L-26 -35', BONE_L), l('-30 -10L-30 -50L28 -50'),
  l('-19 -29L-19 -14M-14 -29L-14 -14M-9 -29L-9 -14M-4 -29L-4 -14M-23 -16L0 -27', BONE_X, 1.8),
  bolts(1.5, BONE_X, [19, -31], [19, -14]),
].join('')}</g>`;

const leg = [
  p('72 170L96 170L94 196L64 196', D1), p('72 170L84 170L78 196L64 196', D2),
  p('56 188L86 188L88 228L30 228L34 214L50 208', M), p('74 188L86 188L88 228L70 228', D1),
  p('34 214L50 208L74 210L72 228L30 228', D2), p('34 214L50 208L74 210L73 215L33 218', L),
  p('54 180L84 178L88 192L82 206L58 206L51 194', OCHRE), p('74 179L84 178L88 192L82 206L70 206', OCHRE_D),
  p('54 180L84 178L86 184L53 186', OCHRE_L),
  l('48 218L46 228M62 218L61 228', INK, 2), bolts(1.6, OCHRE_D, [59, 194], [63, 201]),
].join('');

const body = [
  leg, l('30 227L34 214L50 208M51 194L54 180'), flip(leg), l('169 227L166 214L150 208'),
  p('74 156L128 156L132 180L112 190L88 190L68 180', D1), p('74 156L96 156L94 188L88 190L68 180', D2),
  l('72 167L130 167', INK, 2),
  p('54 110L72 98L128 98L146 110L146 128L130 160L72 160L58 132', D2),
  p('56 112L74 100L126 100L144 112L142 130L122 154L80 154L62 132', TEAL),
  p('112 100L126 100L144 112L142 130L122 154L106 154', TEAL_D),
  p('56 112L74 100L98 100L94 106L76 108L60 120', TEAL_L), p('74 104L126 104L132 122L120 133L82 133L68 122', '#16383a'),
  p('62 132L77 127L86 154L80 154', BONE), l('65 135L77 131L84 152', BONE_L, 1.2),
  l('58 118L62 132L80 154L122 154', RIM, 1.4),
  p('84 131L118 131L113 153L89 153', INK),
  p('87 133L115 133L114 138L88 138', AMBER), p('89 140L113 140L112 145L90 145', '#ff9d3c'), p('91 147L111 147L110 151L92 151', '#c4581f'),
  p('93 134L109 134L108 137L94 137', '#fff3d6'),
  bolts(1.6, RIM, [134, 122], [127, 140]), bolts(1.3, BONE_X, [69, 136], [80, 149]),
].join('');

const armBack = [
  p('38 118L64 122L36 160L10 150', D1), p('38 118L52 120L24 154L10 150', M),
  p('8 146L22 138L36 146L70 160L64 182L22 172L8 162', D2), p('8 146L22 138L36 146L70 160L68 166L28 156L10 156', L),
  p('26 150L52 158L48 176L22 170', OCHRE), p('26 150L52 158L51 162L25 155', OCHRE_L),
  p('56 158L70 156L80 164L79 178L70 185L56 182', M), p('70 156L80 164L79 178L70 185L68 170', D1),
  l('66 163L79 166M65 170L79 172M65 176L76 179', INK, 1.6),
  l('9 160L8 146L22 138'),
  p('32 112L42 98L62 98L72 110L68 130L36 132', BONE), p('58 98L62 98L72 110L68 130L54 131', BONE_D),
  p('32 112L42 98L62 98L64 103L46 105L36 116', BONE_L), l('36 131L32 112L42 98L61 98'),
  bolts(1.6, BONE_X, [42, 122], [50, 112]),
].join('');

const head = [
  p('84 96L114 96L118 124L80 124', D1), l('82 116L116 116', INK, 2),
  p('80 104L118 104L117 120L108 127L90 127L81 120', M), p('106 104L118 104L117 120L108 127L102 127', D1),
  l('90 114L90 122M96 114L96 124M102 114L102 124M108 114L108 122', INK, 2.4), l('81 120L90 127L108 127'),
  p('76 68L123 68L124 100L75 100', INK),
  // One eye squints, the other sits open under a raised brow.
  p('80 86L94 88L94 94L82 92.5', AMBER), p('86 88L92 89L92 92L87 91.5', '#fff3d6'),
  p('105 85L120 78L119 91L105 93', AMBER), p('107 86L114 83L114 90L107 91', '#fff3d6'),
  l('79 95L93 97M106 96L121 94', M, 2),
  p('99 91L111 94L127 94L135 116L121 117L112 112L99 115L86 112L77 117L63 116L71 94L87 94', INK),
  p('99 94L110 97L125 97L132 113L122 114L112 109L99 112', BONE_D),
  p('99 94L88 97L73 97L66 113L76 114L86 109L99 112', BONE),
  p('99 94L88 97L73 97L71 101L88 101L99 98L110 101L127 101L125 97L110 97', BONE_L),
  l('99 98L99 111M84 101L79 112M114 101L119 112', BONE_X, 1.5),
  p('71 76L74 60L74 45L85 45L85 54L93 54L93 43L107 43L107 54L115 54L115 50L120 46L126 48L126 60L130 67L121 73L103 81L95 83L76 82', OCHRE),
  p('100 54L107 54L107 43L103 43L103 54M115 54L115 50L120 46L126 48L126 60L130 67L121 73L103 81L101 66', OCHRE_D),
  p('74 60L126 60L128 66L101 68L73 66', OCHRE_L), p('103 60L126 60L128 66L101 68', OCHRE),
  l('72 75L74 60L74 45L85 45M93 53L93 43L107 43M116 50L120 46L126 48'),
  l('87 68L92 74L89 81', OCHRE_D, 1.6), bolts(1.6, BONE_X, [79, 74], [119, 71]),
].join('');

const armFront = [
  p('134 118L158 118L158 150L136 156', D1), p('134 118L144 118L145 154L136 156', M),
  p('130 148L146 142L176 148L178 168L144 176L131 166', D2), p('130 148L146 142L176 148L176 153L146 150L131 155', L),
  p('136 154L158 152L158 170L144 173L135 164', OCHRE), p('136 154L158 152L158 156L136 159', OCHRE_L),
  p('162 146L180 146L186 152L186 166L178 172L162 172', M), p('162 146L180 146L186 152L164 152', L),
  l('166 158L186 157M166 164L185 163', INK, 1.8),
  p('136 99L136 92L142 92L142 96L146 96L146 92L152 92L152 99', L),
  p('128 110L138 98L156 98L166 112L162 132L132 130', BONE), p('150 98L156 98L166 112L162 132L148 131', BONE_D),
  p('128 110L138 98L156 98L158 103L142 105L132 115', BONE_L), l('132 129L128 110L138 98L155 98'),
  bolts(1.6, BONE_X, [138, 120], [146, 111]),
].join('');

const GUN = 'transform="translate(166 158) rotate(3)"';
const prop = `<g ${GUN}>${[
  p('-14 4L14 4L16 24L10 32L-10 32L-16 24', D1), p('-14 4L-2 4L-3 32L-10 32L-16 24', M), l('-15 14L15 14M-15 21L15 21', INK, 2),
  p('-15 -62L15 -62L15 -122L-15 -122', L), p('5 -62L15 -62L15 -122L5 -122', D2),
  p('-7 -64L7 -64L7 -122L-7 -122', INK), p('-4.5 -64L4.5 -64L4.5 -122L-4.5 -122', BLUE), p('-1.7 -64L1.7 -64L1.7 -122L-1.7 -122', '#eaf7ff'),
  ...[-76, -91, -106].map((y) => p(`-18 ${y}L18 ${y}L18 ${y + 7}L-18 ${y + 7}`, M) + p(`5 ${y}L18 ${y}L18 ${y + 7}L5 ${y + 7}`, D2)),
  p('-15 -112L-22 -118L-22 -127L-17 -127L-17 -131L-22 -131L-22 -146L22 -146L22 -131L17 -131L17 -127L22 -127L22 -118L15 -112', M),
  p('8 -112L15 -112L22 -118L22 -127L17 -127L17 -131L22 -131L22 -146L8 -146', D2),
  p('-22 -146L22 -146L22 -140L-22 -140', OCHRE), p('8 -146L22 -146L22 -140L8 -140', OCHRE_D),
  p('-9 -114L-9 -140L-6 -151L6 -151L9 -140L9 -114', INK), p('-6 -116L-6 -139L-4 -148L4 -148L6 -139L6 -116', BLUE), p('-2.5 -116L-2.5 -138L0 -146L2.5 -138L2.5 -116', '#eaf7ff'),
  p('-17 -66L17 -66L22 -56L22 -8L16 6L-16 6L-22 -8L-22 -56', D2), p('4 -66L17 -66L22 -56L22 -8L16 6L4 6', D1),
  p('-17 -58L10 -58L15 -50L15 -16L-17 -16', TEAL), p('4 -58L10 -58L15 -50L15 -16L2 -16', TEAL_D), p('-17 -58L10 -58L12 -55L-17 -55', TEAL_L),
  p('-10 -44L-4 -50L12 -34L6 -28', OCHRE), l('-21 -8L-22 -56L-17 -66M-15 -66L-15 -112L-22 -118L-22 -126M-22 -131L-22 -146L-10 -146'),
  bolts(1.5, RIM, [-13, -51], [-13, -21], [10, -21]),
].join('')}</g>`;

const glow = `<defs><radialGradient id="rook-claude-glow"><stop offset="0" stop-color="${BLUE}" stop-opacity=".75"/><stop offset="1" stop-color="${BLUE}" stop-opacity="0"/></radialGradient></defs><g ${GUN}><ellipse cx="0" cy="-124" rx="24" ry="33" fill="url(#rook-claude-glow)"/></g>`;

const art: CharacterArt = {
  id: 'rook-claude',
  name: 'Rook',
  author: 'claude',
  idea: 'A walking siege tower: a battlement head sunk low between a boxed rack of pointed missiles and an upright cannon as tall as he is, one fist planted on his hip.',
  sockets: { muzzle: { x: 173, y: 10 }, racks: [{ x: 12, y: 18 }, { x: 32, y: 17 }, { x: 50, y: 16 }] },
  parts: [
    { name: 'back', z: 0, pivot: { x: 54, y: 104 }, svg: back },
    { name: 'body', z: 1, pivot: { x: 100, y: 228 }, svg: body },
    { name: 'armBack', z: 2, pivot: { x: 52, y: 114 }, svg: armBack },
    { name: 'head', z: 5, pivot: { x: 99, y: 114 }, svg: head },
    { name: 'prop', z: 3, pivot: { x: 166, y: 158 }, svg: prop },
    { name: 'armFront', z: 4, pivot: { x: 146, y: 114 }, svg: armFront },
    { name: 'glow', z: 6, pivot: { x: 166, y: 158 }, blend: 'add', svg: glow },
  ],
};

export default art;
