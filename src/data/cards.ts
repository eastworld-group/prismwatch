import type { CardDef } from '../contracts/content';
import type { WeaponId } from '../contracts/ids';
import { WEAPONS } from './weapons';

const weaponCards: CardDef[] = WEAPONS.flatMap((w): CardDef[] => [
  { id: `build-${w.id}`, name: w.name, text: w.ranks[0]!.text, rarity: 'common', weight: 10, maxCopies: 1, effect: { kind: 'build', weapon: w.id } },
  // The draft shows the text of the rank this card would reach.
  { id: `rank-${w.id}`, name: `${w.name} upgrade`, text: 'Raises this weapon by one rank', rarity: 'rare', weight: 11, maxCopies: 3, effect: { kind: 'rank', weapon: w.id }, needs: { weapons: [w.id] } },
]);

const seeker: WeaponId[] = ['seeker-missiles'], laser: WeaponId[] = ['lance-laser'], rocket: WeaponId[] = ['siege-rocket'], cryo: WeaponId[] = ['cryo-beam'];

export const CARDS: readonly CardDef[] = [
  ...weaponCards,

  // Offered as soon as two colours both have a rank 3 weapon. Never left to luck.
  { id: 'fusion-yellow', name: 'Yellow fusion', text: 'Everything you destroy explodes', rarity: 'legendary', weight: 0, maxCopies: 1, effect: { kind: 'fusion', colour: 'yellow' }, needs: { colours: ['red', 'green'] } },
  { id: 'fusion-cyan', name: 'Cyan fusion', text: 'Hits slow and carry on into the next enemy', rarity: 'legendary', weight: 0, maxCopies: 1, effect: { kind: 'fusion', colour: 'cyan' }, needs: { colours: ['green', 'blue'] } },
  { id: 'fusion-magenta', name: 'Magenta fusion', text: 'Hits jump to 2 more enemies', rarity: 'legendary', weight: 0, maxCopies: 1, effect: { kind: 'fusion', colour: 'magenta' }, needs: { colours: ['red', 'blue'] } },

  { id: 'power', name: 'Reactor boost', text: '+15% damage', rarity: 'common', weight: 8, maxCopies: 4, effect: { kind: 'stat', stat: 'damage', amount: 0.15 } },
  { id: 'red-core', name: 'Red core', text: '+30% red damage', rarity: 'common', weight: 6, maxCopies: 3, effect: { kind: 'stat', stat: 'damage-red', amount: 0.3 }, needs: { colours: ['red'] } },
  { id: 'green-core', name: 'Green core', text: '+30% green damage', rarity: 'common', weight: 6, maxCopies: 3, effect: { kind: 'stat', stat: 'damage-green', amount: 0.3 }, needs: { colours: ['green'] } },
  { id: 'blue-core', name: 'Blue core', text: '+45% blue damage', rarity: 'common', weight: 5, maxCopies: 3, effect: { kind: 'stat', stat: 'damage-blue', amount: 0.45 }, needs: { colours: ['blue'] } },
  { id: 'fast-loader', name: 'Fast loader', text: 'Missiles and rockets reload 18% faster', rarity: 'common', weight: 7, maxCopies: 3, effect: { kind: 'stat', stat: 'fire-rate', amount: 0.18 } },
  { id: 'sharp-lock', name: 'Sharp lock', text: 'Target Lock adds 30% more damage', rarity: 'common', weight: 7, maxCopies: 3, effect: { kind: 'stat', stat: 'focus-bonus', amount: 0.3 } },
  { id: 'big-battery', name: 'Big battery', text: 'Target Lock lasts 35% longer', rarity: 'common', weight: 6, maxCopies: 2, effect: { kind: 'stat', stat: 'focus-capacity', amount: 0.35 } },
  { id: 'scavenger', name: 'Scavenger', text: '+15% energy from kills', rarity: 'common', weight: 5, maxCopies: 2, effect: { kind: 'stat', stat: 'energy', amount: 0.15 } },
  { id: 'wide-blast', name: 'Wide blast', text: 'Every explosion is 25% wider', rarity: 'common', weight: 5, maxCopies: 2, effect: { kind: 'stat', stat: 'splash-radius', amount: 0.25 }, needs: { weapons: rocket } },

  { id: 'extra-missiles', name: 'Extra launchers', text: '2 more missiles in every volley', rarity: 'rare', weight: 7, maxCopies: 3, effect: { kind: 'behaviour', hook: 'extra-missiles', params: { count: 2 } }, needs: { weapons: seeker } },
  { id: 'cluster', name: 'Cluster warheads', text: 'Missiles hit everything close to their target', rarity: 'epic', weight: 5, maxCopies: 1, effect: { kind: 'behaviour', hook: 'cluster-warheads', params: { radius: 46, share: 0.6 } }, needs: { weapons: seeker } },
  { id: 'free-missile', name: 'Chain launch', text: 'Every kill launches a free missile', rarity: 'legendary', weight: 2, maxCopies: 1, effect: { kind: 'behaviour', hook: 'free-missile', params: { damage: 6 } }, needs: { weapons: seeker, minLevel: 6 } },
  { id: 'laser-split', name: 'Splitter lens', text: 'The laser hits one more target', rarity: 'epic', weight: 5, maxCopies: 2, effect: { kind: 'behaviour', hook: 'laser-split', params: { beams: 1 } }, needs: { weapons: laser } },
  { id: 'shatter', name: 'Shatter', text: 'Slowed enemies take 35% more damage', rarity: 'rare', weight: 6, maxCopies: 2, effect: { kind: 'behaviour', hook: 'shatter', params: { bonus: 0.35 } }, needs: { weapons: cryo } },
  { id: 'tenth-shot', name: 'Tenth shot', text: 'Every 10th missile or rocket is huge and hits 8 times as hard', rarity: 'epic', weight: 4, maxCopies: 1, effect: { kind: 'behaviour', hook: 'tenth-shot', params: { every: 10, multiplier: 8 } } },
  { id: 'lock-blast', name: 'Marked for scrap', text: 'Locked enemies explode when destroyed', rarity: 'rare', weight: 6, maxCopies: 2, effect: { kind: 'behaviour', hook: 'lock-blast', params: { radius: 70, share: 0.5 } } },
  { id: 'armour-break', name: 'Armour breaker', text: 'Target Lock strips all armour', rarity: 'rare', weight: 5, maxCopies: 1, effect: { kind: 'behaviour', hook: 'armour-break', params: {} } },
  { id: 'execute', name: 'Finisher', text: 'Enemies below 15% health are destroyed at once', rarity: 'rare', weight: 5, maxCopies: 1, effect: { kind: 'behaviour', hook: 'execute', params: { share: 0.15 } } },
  { id: 'repulse', name: 'Repulsor', text: 'A hit on the base throws every enemy back', rarity: 'rare', weight: 5, maxCopies: 1, effect: { kind: 'behaviour', hook: 'repulse', params: { distance: 150, cooldown: 480 } } },
  { id: 'repair', name: 'Repair crew', text: '+20 base health, and repairs 4 after every wave', rarity: 'common', weight: 6, maxCopies: 2, effect: { kind: 'behaviour', hook: 'repair', params: { max: 20, perWave: 4 } } },
  { id: 'last-stand', name: 'Last stand', text: 'Below 30% base health, all damage doubles', rarity: 'legendary', weight: 2, maxCopies: 1, effect: { kind: 'behaviour', hook: 'last-stand', params: { below: 0.3, multiplier: 2 } }, needs: { minLevel: 5 } },
];
