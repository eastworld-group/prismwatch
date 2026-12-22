import type { WeaponDef } from '../contracts/content';

/**
 * Rank 1 is worth about 14 damage a second, except control weapons.
 * Beams: `dps`. Shots: `damage` each, every `cooldown` ticks.
 */
export const WEAPONS: readonly WeaponDef[] = [
  {
    id: 'seeker-missiles', name: 'Seeker Missiles', colour: 'green', role: 'damage', range: 900,
    job: 'Homing volleys that hunt',
    ranks: [
      { text: 'Fires 3 homing missiles', stats: { cooldown: 66, count: 3, damage: 5, splash: 0, turn: 0.12, speed: 7.5 } },
      { text: '5 missiles. A missile whose target dies finds a new one', behaviour: 'retarget', stats: { cooldown: 66, count: 5, damage: 5, splash: 0, turn: 0.14, speed: 8 } },
      { text: 'Missiles hit harder', stats: { cooldown: 60, count: 5, damage: 7, splash: 0, turn: 0.15, speed: 8.5 } },
      { text: 'Every missile bursts into 2 small ones', behaviour: 'burst', stats: { cooldown: 60, count: 6, damage: 7.5, splash: 0, turn: 0.16, speed: 9, minis: 2, miniDamage: 3 } },
    ],
  },
  {
    id: 'lance-laser', name: 'Lance Laser', colour: 'red', role: 'damage', range: 820,
    job: 'Beam that grows on one target',
    ranks: [
      { text: 'A constant beam that ramps up', stats: { dps: 9, rampMax: 2.4, rampTicks: 150, beams: 1, keep: 0 } },
      { text: 'Keeps half its ramp when it changes target', behaviour: 'keep-ramp', stats: { dps: 11, rampMax: 2.6, rampTicks: 140, beams: 1, keep: 0.5 } },
      { text: 'Burns hotter', stats: { dps: 15, rampMax: 2.8, rampTicks: 130, beams: 1, keep: 0.5 } },
      { text: 'Splits into 2 beams', behaviour: 'split', stats: { dps: 16, rampMax: 3, rampTicks: 120, beams: 2, keep: 0.6 } },
    ],
  },
  {
    id: 'siege-rocket', name: 'Siege Rocket', colour: 'red', role: 'damage', range: 860,
    job: 'Slow, with a huge blast',
    ranks: [
      { text: 'A heavy rocket with a big blast', stats: { cooldown: 170, count: 1, damage: 26, splash: 72, turn: 0.05, speed: 4.6 } },
      { text: 'Leaves burning ground', behaviour: 'burn', stats: { cooldown: 165, count: 1, damage: 30, splash: 78, turn: 0.05, speed: 4.8, burnDps: 9, burnTicks: 120 } },
      { text: 'Bigger warhead', stats: { cooldown: 155, count: 1, damage: 42, splash: 92, turn: 0.055, speed: 5, burnDps: 12, burnTicks: 130 } },
      { text: 'Fires 2 rockets', behaviour: 'twin', stats: { cooldown: 155, count: 2, damage: 42, splash: 96, turn: 0.06, speed: 5.2, burnDps: 14, burnTicks: 140 } },
    ],
  },
  {
    id: 'cryo-beam', name: 'Cryo Beam', colour: 'blue', role: 'control', range: 760,
    job: 'Slows whatever it touches',
    ranks: [
      { text: 'Slows its target by 45%', stats: { dps: 5, slow: 0.45, slowTicks: 50, beams: 1 } },
      { text: 'Reaches 2 targets', behaviour: 'split', stats: { dps: 6, slow: 0.45, slowTicks: 60, beams: 2 } },
      { text: 'Colder, for longer', stats: { dps: 8, slow: 0.55, slowTicks: 80, beams: 2 } },
      { text: 'Reaches 3 targets and freezes them solid for a moment', behaviour: 'freeze', stats: { dps: 10, slow: 0.6, slowTicks: 90, beams: 3, freezeEvery: 180, freezeTicks: 45 } },
    ],
  },
];
