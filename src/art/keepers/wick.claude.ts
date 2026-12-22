import type { CharacterArt } from '../../contracts/art';

const ID = 'wick-claude';

// Cut paper stock, dark to light. Amber is only ever light from the lamp.
const INK = '#0b2026';
const DEEP = '#143138';
const COAT = '#1d444b';
const CAPE = '#2a5a60';
const EDGE = '#4f8485';
const BOOT = '#17383f';
const SLATE = '#3c5a60';
const SKIN = '#9a8f7c';
const SHADE = '#66675f';
const BONE = '#c9cdbd';
const PALE = '#e6e4d2';
const AMBER = '#f2a03d';
const GOLD = '#ffd083';

const p = (d: string, fill: string): string => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, stroke: string, w = 2): string =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

const glow = `<defs><radialGradient id="${ID}-spill" gradientUnits="userSpaceOnUse" cx="112" cy="92" r="88" fx="156" fy="54"><stop offset="0" stop-color="#ffb650" stop-opacity=".75"/><stop offset=".3" stop-color="#e07f28" stop-opacity=".36"/><stop offset=".65" stop-color="#8a4a1c" stop-opacity=".14"/><stop offset="1" stop-color="#8a4a1c" stop-opacity="0"/></radialGradient><radialGradient id="${ID}-pool" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(116 228) scale(82 11)"><stop offset="0" stop-color="#e58a30" stop-opacity=".4"/><stop offset="1" stop-color="#8a4a1c" stop-opacity="0"/></radialGradient></defs>
<circle cx="112" cy="92" r="88" fill="url(#${ID}-spill)"/><ellipse cx="116" cy="228" rx="82" ry="11" fill="url(#${ID}-pool)"/>`;

const armBack = [
  p('M58 114 Q42 112 34 122 L4 150 Q-1 158 7 165 L36 184 L50 168 L25 157 L58 138Z', DEEP),
  p('M34 122 L4 150 Q-1 158 7 165 L14 169 Q8 161 13 154 L46 122Z', COAT),
  line('M38 118 L5 150 Q0 158 8 165 L32 181', EDGE, 1.8),
  p('M31 162 L43 168 L36 185 L25 178Z', CAPE),
  p('M40 166 L58 166 L64 176 L58 187 L42 188 L34 182Z', SKIN),
  line('M42 172 L52 171 M41 177.500 L53 177 M42 183 L52 182.500', SHADE, 1.4),
].join('');

const body = [
  p('M34 192 H68 V228 H18 Q16 214 34 210Z', BOOT),
  p('M84 192 H114 V210 Q132 213 131 228 H84Z', BOOT),
  p('M18 223 H68 V228 H18Z M84 223 H131 V228 H84Z', SLATE),
  line('M34 210.500 Q17.500 214 18.500 224', EDGE, 1.6),
  line('M114 210.500 Q131 213.500 130.500 224', AMBER, 1.8),
  // greatcoat
  p('M50 112 H106 Q122 136 115 164 L125 203 L107 208 L100 202 L80 209 L62 203 L46 209 L24 203 L54 158Z', COAT),
  p('M82 150 L86 207 L80 209 L62 203 L46 209 L24 203 L54 158Z', DEEP),
  line('M52 162 L25 202', EDGE, 1.8),
  p('M51 164 L116.500 162 L116.500 173 L47 175Z', INK),
  p('M75 160 H90 V177 H75Z', SLATE),
  p('M79 164.500 H86 V172.500 H79Z', INK),
  p('M98 182 L111 180 L114 194 L101 196Z', SLATE),
  line('M101.500 179 v5 M108 178 v5 M103.500 193 v5 M110.500 192 v5', BONE, 1.2),
  p('M112 172 L116 172 L125 203 L115 205.800Z', '#4a5444'),
  line('M116.500 174 L124 202', AMBER, 2),
  '<circle cx="89" cy="185" r="2.200" fill="#8fa09a"/><circle cx="90.500" cy="196" r="2.200" fill="#8fa09a"/>',
  p('M54 146 L57 153 L70 149.500 L85 158 L99 149 L110 156 L116 152 V140 H54Z', INK),
  // shoulder cape, high on the bent back
  p('M36 134 Q40 108 58 100 H98 Q114 108 119 130 L121 145 L109 152 L99 145 L85 154 L70 146 L56 149Z', CAPE),
  line('M37 133 Q41 110 56 102', EDGE, 1.8),
  line('M37 134 L56 148.500 L70 145.500 L85 153.500', EDGE, 1.4),
  p('M54 130 L46 98 L62 101 H98 L112 100 L109 126 L82 140Z', DEEP),
].join('');

const prop = `<defs><radialGradient id="${ID}-glass" gradientUnits="userSpaceOnUse" cx="156" cy="58" r="30"><stop offset="0" stop-color="#ffe6a6"/><stop offset=".5" stop-color="#f7ae49"/><stop offset="1" stop-color="#c8691f"/></radialGradient></defs>${[
  // the footing that came up with it
  p('M139 214 L147 205 L164 206 L175 212 L181 221 L178 229 H141 L137 224Z', SLATE),
  p('M139 214 L147 205 L164 206 L158 215 L144 219Z', '#58797a'),
  line('M158 215 L161 222 L158 229 M161 222 L180 221 M144 219 L146 229', INK, 1.6),
  p('M151 78 H161 V194 L166 208 H146 L151 194Z', INK),
  line('M152 84 V194 L147 207', EDGE, 1.4),
  line('M160 82 V194', AMBER, 1.4),
  p('M148 100 H164 V106 H148Z M148 190 H164 V196 H148Z', SLATE),
  p('M140 84 H172 V90 H140Z', DEEP),
  '<circle cx="140" cy="87" r="4.500" fill="#3c5a60"/><circle cx="172" cy="87" r="4.500" fill="#3c5a60"/>',
  p('M134 34 H178 L169 74 H143Z', `url(#${ID}-glass)`),
  p('M156 39 Q169 54 162 65 Q156 71 150 65 Q145 57 153 52 Q157 48 156 39Z', '#fff6d8'),
  p('M134 34 H138 L147 74 H143Z M174 34 H178 L169 74 H165Z', INK),
  p('M141 72 H171 L164 81 H148Z', DEEP),
  p('M128 36 L141 20 H171 L184 36Z', DEEP),
  p('M128 36 L141 20 H151 L142 36Z', CAPE),
  p('M148 20 L151 11 H161 L164 20Z', SLATE),
  '<circle cx="156" cy="8" r="4.500" fill="#4f8485"/>',
  line('M129 36 H183', GOLD, 2),
  line('M143 73.500 H169', GOLD, 1.6),
].join('')}`;

const armFront = [
  p('M90 126 Q102 112 117 124 L131 141 L146 127 L155 143 L137 166 Q128 172 118 164 L94 148Z', COAT),
  p('M90 126 Q102 112 117 124 L131 141 L124 149 L106 134 L94 148Z', CAPE),
  line('M115 122 L131 140 L145 127', AMBER, 2),
  p('M139 131 L148 123 L157 141 L148 150Z', SLATE),
  p('M148 125 Q158 119 168 126 Q173 134 168 144 Q159 150 151 146Z', SKIN),
  line('M156 129 H169 M156 134.500 H170.500 M156 140 H169', SHADE, 1.5),
  line('M159 122.500 Q169 125 170.500 133', GOLD, 1.8),
].join('');

const head = `<g transform="translate(0 5)">${[
  p('M62 98 H98 V130 H62Z', SHADE),
  p('M56 70 H104 L108 82 L107 92 L109 106 Q100 120 80 120 Q58 118 56 100Z', SKIN),
  p('M56 70 H105 L108 79 L96 82 L72 83 L70 100 L58 100Z', SHADE),
  p('M69 98 Q78 103 90 96 L90 108 L69 109Z', '#b98c5e'),
  line('M73.500 93 L70 94.500 M73.500 90.500 L69.500 89.500', SHADE, 1.3),
  // beard: two sheets, shadow side and lamp side
  p('M56 76 L66 80 L69 97 Q74 106 86 106 L110 104 Q117 118 111 129 L103 143 L95 136 L86 149 L77 139 L66 142 L62 131 L48 131 L53 120 L42 115 L50 107 L43 98 L54 92Z', BONE),
  p('M56 76 L66 80 L69 97 Q71 112 73 120 L77 139 L66 142 L62 131 L48 131 L53 120 L42 115 L50 107 L43 98 L54 92Z', '#8fa09a'),
  p('M64 118 Q72 127 84 125 Q94 124 100 116 Q106 123 113 121 L113 114 L66 112Z', '#a3ada2'),
  line('M86 131 L87 140 M98 126 L97 131', '#a3ada2', 1.4),
  line('M112 118 Q115 123 110 130 L103 142', AMBER, 1.8),
  p('M56 82 Q47 80 47 89 Q49 98 58 97Z', SHADE),
  line('M54 86 Q51 86 51.500 91', '#4b504c', 1.4),
  // eyes: heavy lids and bags, still awake
  p('M75 90.500 H92 Q91 96.500 83 96.500 Q77 95.500 75 90.500Z', PALE),
  p('M100.500 88.500 H108.500 Q108.500 95 101 95Z', PALE),
  '<circle cx="86.500" cy="92.500" r="2.900" fill="#0b2026"/><circle cx="105.200" cy="90.300" r="1.900" fill="#0b2026"/><circle cx="87.700" cy="91.900" r="1" fill="#ffd083"/>',
  p('M73 91.500 L75 86 H93 V91 L76 91.500Z', '#837b6c'),
  p('M76 98 Q83 102.500 90 97.500 L89 100 Q83 104 77 100.500Z', SHADE),
  // moustache
  p('M98 103 Q88 99 80 104 Q70 111 56 106 Q61 122 80 122 Q92 121 99 113 Q106 121 116 119 Q127 116 130 105 Q119 109 111 105 Q105 101 98 103Z', PALE),
  line('M91 108 Q83 115 71 115 M108 110 Q113 114 120 113', '#a9b0a4', 1.4),
  // nose
  p('M94 82 Q93 91 89 96 Q86 107 98 108 Q111 110 118 104 Q125 96 116 92 Q109 90.500 104 93 L101 82Z', SKIN),
  p('M104 93 Q109 90.500 116 92 Q125 96 118 104 Q111 110 98 108 Q111 105 111 99 Q109 95 104 93Z', '#c48d54'),
  line('M115 92 Q123.500 96 117.500 103.500', GOLD, 1.8),
  // brows, dragged down over the bridge
  p('M62 85 L68 80 L66 74 L79 77 L95 86 L94 92 L84 87.500 L75 88 L73 85.500Z', PALE),
  p('M99 90.500 L102 83 L114 76 L112.500 82 L115 87 L106 87Z', PALE),
  // hat, crushed on the candle side
  p('M60 72 L57 49 L65 42 L98 29 L108 38 L104 72Z', DEEP),
  p('M60 72 L57 49 L65 42 L78 37 L73 51 L77 72Z', COAT),
  line('M77.500 38 L73 51 L82 47.500', EDGE, 1.4),
  p('M58.500 59 L106 59 L104 72 H60Z', SLATE),
  line('M98.500 30 L107 38.500 L105 59', AMBER, 2),
  p('M31 76 Q50 63 78 64 Q108 62 125 76 Q112 82 97 79 Q76 74 56 80 Q41 84 31 76Z', CAPE),
  line('M52 68.500 Q62 65 76 65', EDGE, 1.6),
  line('M94 65 Q113 66.500 123.500 75.500', AMBER, 2),
  // the candle stub he keeps on the brim
  p('M37 52 L49 50 L50 72 Q49 76 47.500 72 Q46 68 45 73 V78 Q43 82 41.500 78 V73 Q40 70 39 73 Q37 76 36 72Z', BONE),
  p('M37 52 L49 50 V54 L37 56Z', PALE),
  line('M43.500 50.500 Q42.500 46 46 43.500', EDGE, 2),
].join('')}</g>`;

const wick: CharacterArt = {
  id: ID,
  name: 'Wick',
  author: 'claude',
  idea: 'A stout old man, fist on hip, who has pulled up the last street lamp, stone footing and all, and planted it beside him as if both had grown there.',
  parts: [
    { name: 'glow', z: 0, blend: 'add', pivot: { x: 156, y: 54 }, svg: glow },
    { name: 'armBack', z: 2, pivot: { x: 52, y: 130 }, svg: armBack },
    { name: 'body', z: 3, pivot: { x: 78, y: 226 }, svg: body },
    { name: 'prop', z: 4, pivot: { x: 158, y: 135 }, svg: prop },
    { name: 'armFront', z: 5, pivot: { x: 104, y: 132 }, svg: armFront },
    { name: 'head', z: 6, pivot: { x: 80, y: 124 }, svg: head },
  ],
};

export default wick;
