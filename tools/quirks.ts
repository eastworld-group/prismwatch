// node --import tsx tools/quirks.ts [name pattern] [seed count, 1–5] [--packs]
// Paired stage runs: identical wave schedule, stats and rank, varying only the trait.
// Leave the draft closed so a lucky card cannot stand in for a quirk.
import { SLOTS, type CardEffect, type SetId, type Save, type RunConfig } from '../src/contracts';
import { EVEN, gunWeapon, itemKey, ITEMS, SET_DEFS, STAGES, TUNING } from '../src/data';
import { awakeEffect, full } from '../src/data/quirks';
import { runConfig } from '../src/meta/config';
import { newSave } from '../src/meta/save';
import { createBattle } from '../src/sim/core/battle';
import { config } from '../src/sim/core/fixtures';
import { step } from '../src/sim/core/step';
import { draft } from '../src/sim/draft';

const fixed = { ...draft, open() {} };
const base: CardEffect[] = [
  { kind: 'stat', stat: 'damage', amount: 11 },
  { kind: 'flat', flat: 'base-hp', amount: 1500 },
  { kind: 'flat', flat: 'repair', amount: 6 },
];
function fight(set: SetId, build: 0 | 1, effects: CardEffect[], wall: boolean, seed: number) {
  const def = SET_DEFS.find(d => d.id === set)!, main = gunWeapon(set, build);
  return play({ ...config, stage: 2, seed, robot: set, gunTier: 3, loadout: [main],
    turrets: wall ? [{ turret: 'chatter-gun', level: 10, pad: 0 }, { turret: 'scrap-mortar', level: 10, pad: 1 },
      { turret: 'spark-pole', level: 10, pad: 2 }, { turret: 'missile-rack', level: 10, pad: 3 }] : [],
    effects: [...base, def.builds[build].steps[2].effect, { kind: 'weapon', weapon: main, mul: { power: EVEN[set][build][2] } }, ...effects] });
}
function play(cfg: RunConfig, waves = 10) {
  const r = createBattle(cfg, fixed);
  r.emit = () => {};
  const s = r.state;
  s.aim.auto = true;
  s.hp -= 100;
  s.weapons[0]!.rank = cfg.loadout[0] === 'cryo-beam' ? 4 : 2;
  for (let t = 0; t < TUNING.waveTicks * waves; t++) {
    step(r);
  }
  if (s.tick !== TUNING.waveTicks * waves) throw Error('Short run ' + cfg.robot + ' ' + s.phase);
  const damage = [...Object.values(r.damage), ...Object.values(r.turretDamage)].reduce((n, v) => n + v, r.powerDamage);
  if (!Number.isFinite(damage + s.hp)) throw Error('Invalid ' + cfg.robot);
  return { damage, hp: s.hp, kills: s.kills, level: s.level };
}

const args = process.argv.slice(2).filter(arg => arg !== '--packs');
const filter = new RegExp(args[0] ?? '', 'i');
const count = Number(args[1] ?? 5);
if (!Number.isInteger(count) || count < 1 || count > 5) throw Error('Choose 1 to 5 seeds.');
const seeds = [871, 872, 873, 874, 875].slice(0, count);
const controls = new Map<string, ReturnType<typeof play>>();
console.log('Stage 2 · damage change and HP remaining difference · awake | Legendary · control kills and HP');
function measure(name: string, set: SetId, build: 0 | 1, changes: CardEffect[], wall = false) {
  if (!filter.test(name)) return;
  const mean = (effects: CardEffect[]) => {
    const results = seeds.map(seed => fight(set, build, effects, wall, seed));
    const avg = (k: keyof typeof results[number]) => results.reduce((n, r) => n + r[k], 0) / seeds.length;
    return { damage: avg('damage'), hp: avg('hp'), kills: avg('kills'), level: avg('level') };
  };
  const key = set + build + wall;
  const a = controls.get(key) ?? mean([]);
  controls.set(key, a);
  const results = changes.map(effect => {
    const b = mean([effect]);
    return ((b.damage / a.damage - 1) * 100).toFixed(2) + '% ' + (b.hp - a.hp).toFixed(1) + 'hp' + (name === 'Hat Trick' ? ' ' + (b.level - a.level).toFixed(1) + ' levels' : '');
  });
  console.log(name.padEnd(24), results.join(' | '), 'base', a.kills.toFixed(1), a.hp.toFixed(0));
}
for (const item of ITEMS) {
  if (item.build === 2) continue;
  const q = item.quirk!;
  const build = item.build ?? (item.slot === 'glove' && (item.set === 'isla' || item.set === 'juno') ? 1 : 0);
  measure(q.name, item.set, build, [q.effect, awakeEffect(q, 8)!], item.set === 'bram' && item.build === null);
}

// Full sets keep the same main gun and four armour pieces as the mix.
// Swap only the pack. Compare Rook/Bram to chain lightning, Juno/Nix/Hive
// to a piercing rail gun, Isla to flame, Cosmo to blast. --packs tries every alternative.
// Also isolate the event by removing just its hook.
console.log('Sets · event alone | compared with a different pack');
const mixed: Record<SetId, SetId> = { rook: 'hive', juno: 'bram', nix: 'bram', hive: 'bram', isla: 'juno', bram: 'hive', cosmo: 'rook' };
function equipped(set: SetId, pack: SetId, event: boolean, seed: number) {
  const worn = Object.fromEntries(SLOTS.map(slot => [slot, itemKey(`${slot === 'pack' ? pack : set}-${slot === 'gun' ? 0 : slot}`, 4)])) as Save['worn'];
  const cfg = runConfig({ ...newSave(), stagesWon: STAGES.slice(0, 6).map(d => d.id), worn }, { stage: 2, seed, endless: false });
  const effects = cfg.effects.filter(e => event || e.kind !== 'behaviour' || !e.params[full[set][0]]);
  return play({ ...cfg, effects: [...effects, base[1]!], turrets: [{ turret: 'scrap-mortar', pad: 0, level: 10 },
    { turret: 'chatter-gun', pad: 1, level: 10 }, { turret: 'spark-pole', pad: 2, level: 10 }, { turret: 'missile-rack', pad: 3, level: 10 }] }, 14);
}
for (const { id } of SET_DEFS) {
  const name = full[id][1];
  if (!filter.test(name)) continue;
  const sum = (pack: SetId, event = true) => seeds.map(seed => equipped(id, pack, event, seed))
    .reduce((a, b) => ({ damage: a.damage + b.damage, hp: a.hp + b.hp }), { damage: 0, hp: 0 });
  const all = sum(id);
  if (process.argv.includes('--packs')) {
    for (const { id: other } of SET_DEFS) if (other !== id) {
      console.log(id, other, ((all.damage / sum(other).damage - 1) * 100).toFixed(1));
    }
  }
  const delta = (b: typeof all) => ((all.damage / b.damage - 1) * 100).toFixed(2) + '% ' + ((all.hp - b.hp) / seeds.length).toFixed(1) + 'hp';
  console.log(name.padEnd(24), delta(sum(id, false)), '| vs ' + mixed[id] + ' pack', delta(sum(mixed[id])));
}

if (filter.test('Odd Socks')) {
  const worn = Object.fromEntries(SLOTS.map((slot, i) => [slot, itemKey(`${SET_DEFS[i]!.id}-${slot === 'gun' ? 0 : slot}`, 4)])) as Save['worn'];
  let damage = 0, control = 0, hp = 0;
  for (const seed of seeds) {
    const cfg = runConfig({ ...newSave(), stagesWon: STAGES.slice(0, 6).map(d => d.id), worn }, { stage: 2, seed, endless: false });
    const effects = [...cfg.effects, base[1]!];
    const off = effects.filter(e => e.kind !== 'behaviour' || !e.params.odd);
    if (off.length === effects.length) throw Error('Missing Odd Socks');
    const a = play({ ...cfg, effects: off }), b = play({ ...cfg, effects });
    damage += b.damage;
    control += a.damage;
    hp += b.hp - a.hp;
  }
  console.log('Odd Socks', ((damage / control - 1) * 100).toFixed(2) + '%', (hp / seeds.length).toFixed(1) + 'hp');
}
