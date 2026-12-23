import type { RobotDef } from '../contracts/content';

/** Rusty, then the robot of each type. */
export const ROBOTS: readonly RobotDef[] = [
  {
    id: 'rusty', name: 'Rusty', path: null, personality: 'Scrapyard leftovers with one good eye', skill: null,
    passive: { name: 'No trait yet', text: 'It is doing its best', effect: { kind: 'all', effects: [] } },
  },
  {
    id: 'rook', name: 'Rook', path: 'missile', personality: 'Stubborn old siege robot',
    passive: { name: 'Bigger Bang', text: 'Blasts are 25% wider, and Seekers fire 1 more missile', effect: { kind: 'all', effects: [{ kind: 'stat', stat: 'splash-radius', amount: 0.25 }, { kind: 'weapon', weapon: 'seeker-missiles', add: { count: 1 } }] } },
    skill: {
      id: 'barrage', name: 'Barrage', text: 'Missiles across the full width', cooldownTicks: 2100, params: { missiles: 24, damage: 9, salvos: 1 },
      upgrades: [
        { level: 9, text: '10 more missiles', params: { missiles: 34 } },
        { level: 12, text: 'A second salvo follows', params: { salvos: 2 } },
        { level: 15, text: 'Ready every 25 seconds', params: {}, cooldownTicks: 1500 },
      ],
    },
  },
  {
    id: 'juno', name: 'Juno', path: 'laser', personality: 'Reckless racer rebuilt as a gunner',
    passive: { name: 'Redline', text: '+12% fire rate and +20% red damage', effect: { kind: 'all', effects: [{ kind: 'stat', stat: 'fire-rate', amount: 0.12 }, { kind: 'stat', stat: 'damage-red', amount: 0.2 }] } },
    skill: {
      id: 'overdrive', name: 'Overdrive', text: 'Weapons fire at double speed', cooldownTicks: 2100, params: { ticks: 300, rate: 2, damage: 1, extend: 0 },
      upgrades: [
        { level: 9, text: 'Lasts 7 seconds', params: { ticks: 420 } },
        { level: 12, text: '+25% damage during it', params: { damage: 1.25 } },
        { level: 15, text: 'Kills keep it going', params: { extend: 6 } },
      ],
    },
  },
  {
    id: 'bram', name: 'Bram', path: 'turret', personality: 'Huge, gentle construction robot',
    passive: { name: 'Strong Back', text: 'Wall guns are 40% stronger, and +50 city health', effect: { kind: 'all', effects: [{ kind: 'stat', stat: 'turret-power', amount: 0.4 }, { kind: 'flat', flat: 'base-hp', amount: 50 }] } },
    skill: {
      id: 'bulwark', name: 'Bulwark', text: 'A barrier takes the hits for the city', cooldownTicks: 2100, params: { hp: 70, ticks: 720, burst: 0, wave: 0 },
      upgrades: [
        { level: 9, text: 'A tougher barrier', params: { hp: 110 } },
        { level: 12, text: 'It blasts nearby enemies when it ends', params: { burst: 70 } },
        { level: 15, text: 'Every wave starts with a small barrier', params: { wave: 25 } },
      ],
    },
  },
  {
    id: 'hive', name: 'Hive', path: 'swarm', personality: 'Quiet drone carrier',
    passive: { name: 'Full House', text: '2 more missiles a volley, and every 12th kill launches a drone', effect: { kind: 'all', effects: [{ kind: 'weapon', weapon: 'seeker-missiles', add: { count: 2 } }, { kind: 'behaviour', hook: 'hunter', params: { every: 12, damage: 12 } }] } },
    skill: {
      id: 'swarm', name: 'Swarm', text: 'Drones pour out and hunt everything', cooldownTicks: 2100, params: { drones: 30, damage: 9, lives: 1 },
      upgrades: [
        { level: 9, text: '15 more drones', params: { drones: 45 } },
        { level: 12, text: 'Each drone strikes twice', params: { lives: 2 } },
        { level: 15, text: 'Ready every 25 seconds', params: {}, cooldownTicks: 1500 },
      ],
    },
  },
  {
    id: 'isla', name: 'Isla', path: 'frost', personality: 'Calm deep-sea machine',
    passive: { name: 'Undertow', text: 'Slows last 50% longer, and slowed enemies take 15% more damage', effect: { kind: 'all', effects: [{ kind: 'stat', stat: 'slow-time', amount: 0.5 }, { kind: 'behaviour', hook: 'shatter', params: { bonus: 0.15 } }] } },
    skill: {
      id: 'deep-freeze', name: 'Deep Freeze', text: 'Freezes the whole field', cooldownTicks: 2100, params: { ticks: 150, damage: 0, bonus: 0 },
      upgrades: [
        { level: 9, text: 'Freezes for 3.5 seconds', params: { ticks: 210 } },
        { level: 12, text: 'Hurts everything it freezes', params: { damage: 40 } },
        { level: 15, text: 'Frozen enemies take 40% more damage', params: { bonus: 0.4 } },
      ],
    },
  },
  {
    id: 'nix', name: 'Nix', path: 'blade', personality: 'An enemy machine that changed sides',
    passive: { name: 'Spare Parts', text: '1 more card to choose from, and +10% damage', effect: { kind: 'all', effects: [{ kind: 'flat', flat: 'offers', amount: 1 }, { kind: 'stat', stat: 'damage', amount: 0.1 }] } },
    skill: {
      id: 'eclipse', name: 'Eclipse', text: 'All 3 colour fusions work at once', cooldownTicks: 2100, params: { ticks: 360, damage: 1 },
      upgrades: [
        { level: 9, text: 'Lasts 8 seconds', params: { ticks: 480 } },
        { level: 12, text: '+30% damage during it', params: { damage: 1.3 } },
        { level: 15, text: 'Ready every 25 seconds', params: {}, cooldownTicks: 1500 },
      ],
    },
  },
];
