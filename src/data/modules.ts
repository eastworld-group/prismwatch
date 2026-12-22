import type { CardEffect, RelicDef } from '../contracts/content';

const h = (hook: Extract<CardEffect, { kind: 'behaviour' }>['hook'], params: Record<string, number>): CardEffect => ({ kind: 'behaviour', hook, params });
const s = (stat: Extract<CardEffect, { kind: 'stat' }>['stat'], amount: number): CardEffect => ({ kind: 'stat', stat, amount });
const f = (flat: Extract<CardEffect, { kind: 'flat' }>['flat'], amount: number): CardEffect => ({ kind: 'flat', flat, amount });
const all = (...effects: CardEffect[]): CardEffect => ({ kind: 'all', effects });

/** 24 modules, found once each. Every one gives a plan, and several ask a price. */
export const MODULES: readonly RelicDef[] = [
  { id: 'echo-lamp', name: 'Echo lamp', text: 'Target Lock stays lit for 1 s after you let go', effect: h('lock-echo', { ticks: 60 }) },
  { id: 'spring-rack', name: 'Spring rack', text: 'Letting go of Target Lock fires 5 missiles, every 4 s', effect: h('reserve-rack', { missiles: 5, damage: 12, cooldown: 240 }) },
  { id: 'loose-wiring', name: 'Loose wiring', text: 'Explosions jump to 2 enemies for 25% damage', effect: h('conductive', { share: 0.25, targets: 2 }) },
  { id: 'war-drum', name: 'War drum', text: 'Every wave opens with 10 missiles', effect: h('opening-salvo', { missiles: 10, damage: 12 }) },
  { id: 'tar-pit', name: 'Tar pit', text: 'Missiles and rockets drag enemies towards the hit', effect: h('undertow', { pull: 22 }) },
  { id: 'glass-reactor', name: 'Glass reactor', text: '+30% damage, but 30 less base health', effect: all(s('damage', 0.3), f('base-hp', -30)) },
  { id: 'big-red-button', name: 'Big red button', text: 'Robot skill recharges 35% faster', effect: s('skill-rate', 0.35) },
  { id: 'kill-switch', name: 'Kill switch', text: 'Every 40 kills stun everything for 1 s', effect: h('blackout', { every: 40, ticks: 60 }) },
  { id: 'stubborn-heart', name: 'Stubborn heart', text: 'Survive one deadly hit with 20 health', effect: h('spare-heart', { hp: 20 }) },
  { id: 'boiler', name: 'Boiler', text: 'A full Target Lock meter pulses for 30 damage every 5 s', effect: h('pressure-valve', { damage: 30, every: 300 }) },
  { id: 'recycler', name: 'Recycler', text: 'Every 20 kills give 6 Energy', effect: h('salvage', { every: 20, energy: 6 }) },
  { id: 'ice-box', name: 'Ice box', text: 'Slows last 40% longer, and thawing deals 25 damage', effect: all(s('slow-time', 0.4), h('thermal-debt', { damage: 25 })) },
  { id: 'aftershock', name: 'Aftershock', text: 'Explosions repeat at 40% after a moment', effect: h('deep-crater', { share: 0.4 }) },
  { id: 'scout-drone', name: 'Scout drone', text: 'Every 15th kill launches a drone', effect: h('hunter', { every: 15, damage: 20 }) },
  { id: 'crowbar', name: 'Crowbar', text: 'Target Lock strips all armour', effect: h('armour-break', {}) },
  { id: 'long-fuse', name: 'Long fuse', text: 'Explosions are 35% wider, but you fire 8% slower', effect: all(s('splash-radius', 0.35), s('fire-rate', -0.08)) },
  { id: 'hair-trigger', name: 'Hair trigger', text: '+22% fire rate, but Target Lock is 25% shorter', effect: all(s('fire-rate', 0.22), s('focus-capacity', -0.25)) },
  { id: 'giant-killer', name: 'Giant killer', text: '+35% damage to bosses', effect: s('boss-damage', 0.35) },
  { id: 'nail-bomb', name: 'Nail bomb', text: 'Locked enemies explode when destroyed', effect: h('lock-blast', { radius: 60, share: 0.4 }) },
  { id: 'comeback-kit', name: 'Comeback kit', text: 'Below 35% base health, all damage is 60% higher', effect: h('last-stand', { below: 0.35, multiplier: 1.6 }) },
  { id: 'hot-coals', name: 'Hot coals', text: 'The laser keeps its heat for 2 s after a kill', effect: all(h('hot-swap', { ticks: 120 }), s('damage-red', 0.12)) },
  { id: 'gambler', name: 'Gambler', text: '3 more rerolls, but no ban', effect: all(f('rerolls', 3), f('bans', -1)) },
  { id: 'frost-nails', name: 'Frost nails', text: 'Frozen enemies burst into 6 shards when destroyed', effect: all(h('ice-shards', { count: 6, damage: 8 }), s('damage-blue', 0.2)) },
  { id: 'open-hand', name: 'Open hand', text: '1 more card to choose from, but 20 less base health', effect: all(f('offers', 1), f('base-hp', -20)) },
];
