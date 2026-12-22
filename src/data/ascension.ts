import { BOSS } from './bosses';
import { FOES } from './enemies';

/** Cumulative. Each level also adds eight percent of the original health. */
export const ASCENSION = [
  { text: 'Elites move 25% faster', eliteSpeed: 1.25 },
  { text: 'Wave repairs restore half as much', repair: 0.5 },
  { text: 'Bombers fire every 2.5 seconds', boltTicks: 150 },
  { text: 'Menders heal twice as often', healTicks: 30 },
  { text: 'Boss warnings are 15 ticks shorter', warningCut: 15 },
  { text: 'Wardens recharge in two seconds', shieldTicks: 120 },
  { text: 'Splitter young have twice the health', childHp: 2 },
  { text: 'Boss hits deal 25% more damage', bossDamage: 1.25 },
  { text: 'Weavers zigzag twice as fast', weaveSpeed: 2 },
  { text: 'Overtime escorts arrive after 20 seconds', overtime: 1200 },
] as const;

export const ASCENSION_HP = 0.08;

export function ascensionRules(level: number) {
  const rules = {
    hp: 1 + ASCENSION_HP * level, eliteSpeed: 1, repair: 1, boltTicks: FOES.boltTicks,
    healTicks: FOES.healTicks, warningCut: 0, shieldTicks: FOES.shieldTicks,
    childHp: 1, bossDamage: 1, weaveSpeed: 1, overtime: BOSS.overtime,
  };
  for (let i = 0; i < level; i++) Object.assign(rules, ASCENSION[i]);
  return rules;
}
