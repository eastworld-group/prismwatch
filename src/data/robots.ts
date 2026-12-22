import type { RobotDef } from '../contracts/content';

export const ROBOTS: readonly RobotDef[] = [
  {
    id: 'rook', name: 'Rook', personality: 'Stubborn old siege robot',
    passive: { text: 'Target Lock lasts 20% longer', modifiers: { 'focus-capacity': 0.2 } },
    // Built in Phase 3.
    skill: { name: 'Barrage', text: 'Missiles across the full width', cooldownTicks: 2400 },
  },
];
