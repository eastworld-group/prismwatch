import type { CardEffect, NodeDef } from '../contracts/content';

const COST = [30, 40, 50, 60, 70, 80, 90, 110];
const stat = (id: Extract<CardEffect, { kind: 'stat' }>['stat'], amount: number): CardEffect => ({ kind: 'stat', stat: id, amount });
const flat = (id: Extract<CardEffect, { kind: 'flat' }>['flat'], amount: number): CardEffect => ({ kind: 'flat', flat: id, amount });
const hook = (id: Extract<CardEffect, { kind: 'behaviour' }>['hook'], params: Record<string, number>): CardEffect => ({ kind: 'behaviour', hook: id, params });
const branch = (id: NodeDef['branch'], list: readonly (readonly [string, string, CardEffect])[]): NodeDef[] =>
  list.map(([name, text, effect], i) => ({ id: `${id}-${i + 1}`, branch: id, step: i + 1, name, text, cost: COST[i]!, effect }));

/** 40 nodes in 5 branches. Steps 4 and 8 of each branch change how a run plays. Refunds are free. */
export const TREE: readonly NodeDef[] = [
  ...branch('armour', [
    ['Thicker walls', '+10 base health', flat('base-hp', 10)],
    ['Sandbags', '+10 base health', flat('base-hp', 10)],
    ['Steel shutters', '+15 base health', flat('base-hp', 15)],
    ['Shock plating', 'A hit on the base throws enemies back, every 12 s', hook('repulse', { distance: 110, cooldown: 720 })],
    ['Deep footings', '+15 base health', flat('base-hp', 15)],
    ['Double walls', '+20 base health', flat('base-hp', 20)],
    ['Bunker city', '+20 base health', flat('base-hp', 20)],
    ['One more chance', 'Survive one deadly hit in every run', hook('spare-heart', { hp: 25 })],
  ]),
  ...branch('repair', [
    ['Handy crew', 'Repairs 1 after every wave', flat('repair', 1)],
    ['Spare parts', 'Repairs 1 more', flat('repair', 1)],
    ['Night shift', 'Repairs 1 more', flat('repair', 1)],
    ['Quick patch', 'The first hit of a wave repairs 4', hook('emergency-weld', { heal: 4 })],
    ['Better tools', 'Repairs 1 more', flat('repair', 1)],
    ['Welding drones', 'Repairs 2 more', flat('repair', 2)],
    ['Night foundry', 'Repairs 2 more', flat('repair', 2)],
    ['Payback', 'Hits on the base launch 8 missiles, every 6 s', hook('counterweight', { missiles: 8, damage: 14, cooldown: 360 })],
  ]),
  ...branch('energy', [
    ['Warm start', 'Start with 3 Energy', flat('start-energy', 3)],
    ['Scrap magnets', '+4% Energy from kills', stat('energy', 0.04)],
    ['Charged cells', 'Start with 3 more Energy', flat('start-energy', 3)],
    ['Salvage line', 'Every 25 kills give 6 Energy', hook('salvage', { every: 25, energy: 6 })],
    ['Better magnets', '+5% Energy from kills', stat('energy', 0.05)],
    ['Deep reserves', 'Start with 6 more Energy', flat('start-energy', 6)],
    ['Skill reactor', 'Robot skill recharges 15% faster', stat('skill-rate', 0.15)],
    ['Overflow', '+10% Energy from kills', stat('energy', 0.1)],
  ]),
  ...branch('power', [
    ['Hot barrels', '+4% damage', stat('damage', 0.04)],
    ['Fast feed', '+4% fire rate', stat('fire-rate', 0.04)],
    ['Dense rounds', '+5% damage', stat('damage', 0.05)],
    ['Opening salvo', 'Every wave starts with 6 missiles', hook('opening-salvo', { missiles: 6, damage: 10 })],
    ['Faster feed', '+6% fire rate', stat('fire-rate', 0.06)],
    ['Giant slayer', '+12% damage to bosses', stat('boss-damage', 0.12)],
    ['White-hot barrels', '+8% damage', stat('damage', 0.08)],
    ['Finishing move', 'Enemies below 6% health are destroyed at once', hook('execute', { share: 0.06 })],
  ]),
  ...branch('command', [
    ['Second look', '1 more reroll each run', flat('rerolls', 1)],
    ['Long lock', 'Target Lock lasts 8% longer', stat('focus-capacity', 0.08)],
    ['No thanks', '1 more ban each run', flat('bans', 1)],
    ['Afterglow', 'Target Lock keeps shining 0.7 s after you let go', hook('lock-echo', { ticks: 42 })],
    ['Third look', '1 more reroll each run', flat('rerolls', 1)],
    ['Sharper lock', 'Target Lock adds 10% more damage', stat('focus-bonus', 0.1)],
    ['Fourth look', '1 more reroll each run', flat('rerolls', 1)],
    ['Wide choice', '1 more card to choose from', flat('offers', 1)],
  ]),
];
