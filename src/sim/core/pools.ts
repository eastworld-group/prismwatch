import { TUNING } from '../../data';

function positions(capacity: number) {
  return {
    count: 0, capacity,
    id: new Uint32Array(capacity), kind: new Uint16Array(capacity),
    x: new Float64Array(capacity), y: new Float64Array(capacity),
    prevX: new Float64Array(capacity), prevY: new Float64Array(capacity),
  };
}

export function enemyPool() {
  const n = TUNING.maxEnemies;
  return {
    ...positions(n),
    hp: new Float64Array(n), maxHp: new Float64Array(n), shield: new Float64Array(n),
    vx: new Float64Array(n), landingX: new Float64Array(n), lockUntil: new Uint32Array(n),
    slow: new Float64Array(n).fill(1), lit: new Uint8Array(n), elite: new Uint8Array(n),
    points: new Uint16Array(n), timer: new Float64Array(n),
    cryoUntil: new Uint32Array(n), cryoSlow: new Float64Array(n),
    frozenUntil: new Uint32Array(n), cyanUntil: new Uint32Array(n),
    /** How far cold and pushes have held it back so far. */
    held: new Float64Array(n),
    /** 1 while a Parasol shelters it. Set at the start of each tick. */
    sheltered: new Uint8Array(n),
    /** The machine a Jumper Plug is wired to, the next one of Triplets, or the one in front in a Crawler. */
    link: new Uint32Array(n),
    /** The Soap Blower whose bubble is around it, and since when flames or a beam eat at that bubble, counted from 1. */
    wrap: new Uint32Array(n), soaked: new Uint32Array(n),
    /** 1 while a Drummer is near. Set at the start of each tick. */
    drummed: new Uint8Array(n),
    /** Share of its armour that sound has shaken loose. */
    shaken: new Float64Array(n),
  };
}

export function projectilePool() {
  const n = TUNING.maxProjectiles;
  return {
    ...positions(n),
    vx: new Float64Array(n), vy: new Float64Array(n), damage: new Float64Array(n),
    target: new Uint32Array(n), targetSlot: new Uint16Array(n),
    aimX: new Float64Array(n), aimY: new Float64Array(n),
    source: new Uint16Array(n), rank: new Uint8Array(n), secondary: new Uint8Array(n),
    /** How many ticks in all a helper shot has had nothing to hunt. */
    idle: new Uint16Array(n),
    /** Ticks in the air of a homing or bouncing shot, and the machine a bouncing one just left. */
    age: new Uint16Array(n), last: new Uint32Array(n),
    /** How far a ring or a wave reaches to each side. 0 until its turn comes. */
    size: new Float64Array(n),
  };
}

export function groundPool() {
  const n = TUNING.maxProjectiles;
  return {
    count: 0, capacity: n, kind: new Uint16Array(n),
    x: new Float64Array(n), y: new Float64Array(n), radius: new Float64Array(n),
    source: new Uint16Array(n), dps: new Float64Array(n), remaining: new Uint16Array(n),
    nextHit: new Uint32Array(n),
  };
}

export type Enemies = ReturnType<typeof enemyPool>;
export type Shots = ReturnType<typeof projectilePool>;
export type Fires = ReturnType<typeof groundPool>;

// Keep hostile bolts in a suffix of the same pool. Reserve their slots while player
// projectiles move and split, then close the gap without allocating any more slots.
export function moveShots(pool: Shots) {
  const columns = Object.values(pool).filter(value => typeof value !== 'number');
  return (to: number, from: number, count: number) => {
    for (let i = 0; i < columns.length; i++) columns[i]!.copyWithin(to, from, from + count);
  };
}

// Capture the columns once. All private combat fields move with their public slot.
export function remover(pool: Enemies | Shots | Fires) {
  const columns = Object.values(pool).filter(value => typeof value !== 'number');
  return (i: number) => {
    const last = --pool.count;
    if (i === last) return;
    for (let c = 0; c < columns.length; c++) {
      const column = columns[c]!;
      column[i] = column[last]!;
    }
  };
}
