import type { StageDef, TwistDef } from '../contracts/content';
import { ascensionRules } from './ascension';

/** Every machine meets the same rules on a stage. The words are what the player plans with. */
export const TWISTS: readonly TwistDef[] = [
  { id: 'rush', name: 'Rush', text: 'Everything falls 25% faster', helps: ['ice', 'force'] },
  { id: 'horde', name: 'Horde', text: 'Half as many machines again, a little weaker', helps: ['blast', 'shock'] },
  { id: 'plated', name: 'Plated', text: 'Every machine wears a shield', helps: ['fire', 'force'] },
  { id: 'elites', name: 'Elites', text: 'An elite leads every wave', helps: ['ice', 'force'] },
  { id: 'dry', name: 'No repairs', text: 'Repairs do almost nothing', helps: ['city', 'ice'] },
  { id: 'bombs', name: 'Bombs', text: 'Three times as many bombs', helps: ['blast', 'city'] },
  { id: 'menders', name: 'Fast repair', text: 'Menders heal twice as often', helps: ['fire', 'blast'] },
  { id: 'fury', name: 'Fury', text: 'Boss attacks come faster and hit harder', helps: ['city', 'fire'] },
  { id: 'packs', name: 'Boss pack', text: 'Three small bosses instead of one', helps: ['fire', 'shock'] },
  { id: 'brood', name: 'Brood', text: 'What splits comes back twice as tough', helps: ['blast', 'ice'] },
];

/** Ascension and the twists of a stage together. Where both change a number, the harder one counts. */
export function stageRules(ascension: number, twists: StageDef['twists']) {
  const base = ascensionRules(ascension), on = (id: TwistDef['id']) => twists.includes(id);
  return {
    ...base,
    speed: on('rush') ? 1.25 : 1,
    horde: on('horde') ? 1.5 : 1, hordeHp: on('horde') ? 0.8 : 1,
    shield: on('plated') ? 0.35 : 0,
    elites: on('elites'),
    repair: base.repair * (on('dry') ? 0.2 : 1),
    bombs: on('bombs') ? 3 : 1,
    healTicks: on('menders') ? Math.min(base.healTicks, 30) : base.healTicks,
    warningCut: on('fury') ? Math.max(base.warningCut, 15) : base.warningCut,
    bossDamage: base.bossDamage * (on('fury') ? 1.4 : 1),
    childHp: on('brood') ? Math.max(base.childHp, 2) : base.childHp,
  };
}
