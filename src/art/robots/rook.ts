import { bolts, BONE, both, disc, flats, line, mass, plate, seam, SOCKETS, STEEL, tierId, type DrawRobot, type Energy, type Ramp } from '../kit';

const ink = '#11242e';
const rim = '#9ccdc7';
const bone = '#d5c8a3';
const gold = '#ae7945';

function rocket(x: number, y: number) {
  return `<g transform="translate(${x} ${y})">
    <path fill="${rim}" d="M-7 40V14L0 0 7 14V40Z"/>
    <path fill="#455967" d="M-5 40V15H7V40Z"/>
    <path fill="${bone}" d="M-5 16H2V36H-5Z"/>
    <path fill="#ff5a47" d="M-6 13L0 0 6 13Z"/>
    <path fill="#ffba92" d="M-6 13L0 0 -3 13Z"/>
    <path fill="${ink}" d="M-7 20H7V23H-7Z"/>
  </g>`;
}

const rack = `<g transform="translate(-6 0) rotate(-13 53 87)">
  ${rocket(34, 18)}${rocket(53, 7)}${rocket(71, 20)}
  <path fill="${ink}" stroke="#638a92" stroke-width="2" d="M22 47H41V36H64V47H81V91L72 107H35L22 88Z"/>
  <path fill="#466271" d="M23 48H40V85H23ZM43 37H62V85H43ZM65 48H81V85H65Z"/>
  <path fill="${rim}" d="M23 85V48H40V52H26V85ZM43 85V37H62V41H46V85ZM65 76V48H81V52H68V76Z"/>
  <path fill="#253946" d="M33 53H40V85H33ZM55 42H62V85H55ZM76 53H81V85H76Z"/>
  <path fill="${gold}" d="M19 62H80V77H19Z"/>
  <path fill="#e4b672" d="M19 77V62H80V65H24V77Z"/>
  <path fill="${ink}" d="M29 66H35L31 74H25ZM39 66H45L41 74H35Z"/>
</g>`;

const head = `<g transform="translate(4 -3)">
  <path fill="${ink}" d="M81 73H118L112 99 98 105 84 99Z"/>
  <path fill="#63828a" d="M76 65L85 55 115 53 125 61V86L113 99H90L77 87Z"/>
  <path fill="${ink}" d="M78 67L116 59 124 63V84L112 96H91L78 85Z"/>
  <path fill="#394f5d" d="M81 80L101 84 121 78 116 90 107 96H94L84 90Z"/>
  <path fill="#799394" d="M81 80L101 84 121 78 118 82 101 87 83 84Z"/>
  <path fill="${ink}" d="M92 87L95 88 96 93 93 92ZM98 89H101V94H98ZM104 88L107 87V93L104 94Z"/>
  <path fill="#ffc873" d="M81 69L99 73V80L84 78ZM104 73L120 68 117 77 104 80Z"/>
  <path fill="#fff4c9" d="M89 72L97 73V77L89 76ZM105 73L113 71V75L105 77Z"/>
  <path fill="#8d775a" d="M74 69L78 57 88 51H115L125 58 127 67 102 74Z"/>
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

const body = `
  ${leg(false)}${leg(true)}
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
  <circle cx="99" cy="124" r="18" fill="${ink}" stroke="#869995" stroke-width="2"/>
  <path fill="#668488" d="M94 109H104V112H94ZM94 136H104V139H94ZM84 119H87V129H84ZM111 119H114V129H111Z"/>
  <circle cx="99" cy="124" r="12" fill="#925939"/>
  <circle cx="99" cy="124" r="9" fill="#ffc873"/>
  <path fill="#fff6ce" d="M94 124L99 117 104 124 99 131Z"/>`;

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
const cannon = `<g transform="${tilt}">
  <path fill="${ink}" stroke="#799da3" stroke-width="2" d="M154 67V31H174V67L179 77V105L186 111V149L175 159H151L143 151V109L149 103V75Z"/>
  <path fill="#5ab8ff" d="M156 28H172V40H156ZM156 45H172V50H156ZM156 55H172V60H156Z"/>
  <path fill="#dbfaff" d="M156 28H172V32H156Z"/>
  <path fill="#466372" d="M146 16H154V65H146ZM174 16H182V65H174Z"/>
  <path fill="${rim}" d="M146 16H154V20H149V63H146ZM174 16H182V20H177V63H174Z"/>
  <path fill="${ink}" d="M144 23H154V30H144ZM174 23H184V30H174Z"/>
  <path fill="#779399" d="M144 23H154V27H144ZM174 23H184V27H174Z"/>
  <path fill="#34515c" d="M145 64H183V80L177 85H151L145 80Z"/>
  <path fill="${bone}" d="M145 64H183V75H145Z"/>
  <path fill="#99896a" d="M174 64H183V75H174Z"/>
  <path fill="#71624f" d="M151 64H155L151 71H147ZM158 64H162L158 71H154Z"/>
  <path fill="#65858d" d="M150 84H156V110H150ZM172 84H178V110H172Z"/>
  <path fill="#5ab8ff" d="M161 81H167V115H161Z"/>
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
</g>`;

// What he gains. Tier 0 is the drawing above, untouched.
const GOLD: Ramp = { lo: '#75523c', mid: '#ae7945', hi: '#d4a861', rim: '#ffe1a6' };
const AMBER: Energy = { deep: '#925939', main: '#ffb14a', core: '#fff4c9' };
const BLUE: Energy = { deep: '#2a5f8c', main: '#5ab8ff', core: '#dbfaff' };

const boots = both((m) => plate(m('20 229 20 214 38 199 68 200 86 217 86 229'), STEEL, 5) + plate(m('38 188 42 168 58 156 76 168 76 188 58 198'), BONE, 5) + flats(m('50 172 58 167 66 172 66 182 58 187 50 182'), '#94835f') + bolts(m('30 220 42 220 70 222'), STEEL.rim, 4), 98);
const skirt = both((m) => plate(m('60 142 92 152 86 178 66 180 48 168'), GOLD, 5) + flats(m('66 154 82 159 80 164 64 159'), ink), 98);
const collar = both((m) => plate(m('56 90 66 62 82 72 86 96 72 96'), STEEL, 4), 102);
const shoulderBack = plate('4 108 8 76 30 60 60 68 72 92 46 86 22 98', BONE, 6) + flats('26 74 34 70 28 84 20 88|38 70 46 70 40 82 32 82', '#77684e');
const shoulderFront = plate('112 104 122 74 146 66 168 80 170 104 148 94 130 98', BONE, 6);
const merlon = plate('94 52 95 34 112 34 114 50', GOLD, 4);

const bigRocket = (x: number, y: number, tip: string) => `<g transform="translate(${x} ${y}) rotate(-13) scale(1.3)">${rocket(0, 0).replace('#ff5a47', tip)}</g>`;
const bigRack = (tier: number) => `${bigRocket(41, 2, '#ffb14a')}${tier === 3 ? '' : bigRocket(65, 10, '#ffb14a')}${bigRocket(9, 44, '#ffb14a')}
  ${mass('2 76 14 60 66 36 78 84 74 112 30 118 10 104', '#638a92')}${plate('4 78 14 62 26 58 34 100 20 108 10 100', STEEL)}${plate('54 42 66 38 76 80 72 100 62 100', STEEL)}`;
const sideGun = (x: number, top: number, end: number, w: number) =>
  mass(`${x} ${top} ${x + w} ${top} ${x + w} ${end} ${x} ${end}`, '#799da3') + flats(`${x + 2} ${top + 6} ${x + w - 2} ${top + 6} ${x + w - 2} ${top + 26} ${x + 2} ${top + 26}`, BLUE.main)
  + flats(`${x + 2} ${top + 1} ${x + w - 2} ${top + 1} ${x + w - 2} ${top + 6} ${x + 2} ${top + 6}`, BLUE.core) + plate(`${x - 2} ${top + 30} ${x + w + 2} ${top + 30} ${x + w + 2} ${end} ${x - 2} ${end}`, BONE);
// The crown needs room beside it, so the left barrel is shorter at the last tier.
const sideGuns = (tier: number) => `<g transform="${tilt}">${sideGun(tier === 3 ? 132 : 129, tier === 3 ? 44 : 20, 116, tier === 3 ? 12 : 15)}${sideGun(182, 58, 128, 9)}</g>`;
const bodySeams = seam('66 128 70 142 96 150 124 143 129 126', AMBER) + both((m) => seam(m('50 200 60 203 72 200|58 162 60 176'), AMBER), 98);

const BRIGHT: Ramp = { lo: '#a06a2c', mid: '#e0a03f', hi: '#f5c469', rim: '#fff0bd' };
const crown = `${plate('77 53 71 17 80 15 83 26 90 25 90 8 101 7 102 24 109 24 110 7 120 8 121 25 126 26 127 14 135 16 132 52 105 60', BRIGHT, 5)}
  ${flats('86 34 91 33 91 45 86 46|102 33 108 33 108 47 102 47|117 34 122 35 121 46 116 45', ink)}${flats('87 36 89 36 89 44 87 44|103 35 106 35 106 45 103 45|118 36 120 36 120 44 118 44', AMBER.main)}`;
const wall = (m: (p: string) => string) => plate(m('3 136 13 134 14 144 22 143 22 132 34 131 35 142 44 141 46 206 26 224 6 204'), BRIGHT, 4)
  + plate(m('6 152 40 150 40 202 26 214 9 200'), STEEL, 4) + line(m('8 168 40 167|9 186 40 185|22 151 22 168|30 168 30 185|20 186 20 206'), ink, 2) + flats(m('12 172 18 172 18 182 12 182'), AMBER.main);
const star = disc(99, 124, 21, ink, '#ffe1a6', 3) + disc(99, 124, 15, AMBER.main) + flats('99 104 104 119 119 124 104 129 99 144 94 129 79 124 94 119', AMBER.core);

const rook: DrawRobot = (tier) => {
  const id = tierId('rook', tier), up = (from: number, svg: string) => (tier >= from ? svg : '');
  return {
    id, name: 'Rook', author: 'codex',
    idea: 'A squat fortress braces on flared boots, its low brow between a staggered rocket rack and a forked siege cannon.',
    sockets: SOCKETS,
    parts: [
      { name: 'back', pivot: { x: 47, y: 87 }, z: 0, svg: up(3, both(wall)) + up(2, bigRack(tier)) + rack },
      { name: 'armBack', pivot: { x: 57, y: 102 }, z: 1, svg: fist + up(1, shoulderBack) },
      { name: 'body', pivot: { x: 96, y: 228 }, z: 2, svg: body + up(1, skirt + boots + collar) + up(2, bodySeams) + up(3, star) },
      { name: 'head', pivot: { x: 105, y: 89 }, z: 3, svg: (tier === 1 || tier === 2 ? merlon : '') + head + up(3, crown) },
      { name: 'armFront', pivot: { x: 137, y: 100 }, z: 4, svg: arm + up(1, shoulderFront) },
      { name: 'prop', pivot: { x: 164, y: 137 }, z: 5, svg: up(2, sideGuns(tier)) + cannon },
      {
        name: 'glow', pivot: { x: 164, y: 137 }, z: 6, blend: 'add',
        svg: `<defs><radialGradient id="${id}-flare">
        <stop stop-color="#5ab8ff" stop-opacity=".8"/>
        <stop offset="1" stop-color="#000000" stop-opacity="0"/>
      </radialGradient></defs>
      <ellipse transform="${tilt}" cx="164" cy="31" rx="${19 + tier * 2}" ry="${21 + tier * 2}" fill="url(#${id}-flare)"/>`,
      },
    ],
  };
};

export default rook;
