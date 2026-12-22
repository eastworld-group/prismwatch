import { SPEEDS, type SimState, type UiActions, type UiInfo, type WeaponId } from '../../contracts';
import { ROBOTS, TUNING } from '../../data';
import { bar, button, h, memo, pic, setClass, setShown, setText } from './dom';
import { ICONS, shapeSvg, skillIcon, weaponIcon } from './icons';
import { barSteps, baseIsLow, lockMode, shownHp, skillView, weaponDef, type LockMode } from './logic';

const MAX_RANK = 4;
const LOCK_WORDS: Record<LockMode, string> = { on: 'Locked on', auto: 'Auto', ready: 'Ready', charging: 'Charging' };

export interface Hud {
  readonly top: HTMLElement;
  readonly pause: HTMLElement;
  readonly bottom: HTMLElement;
  readonly alarm: HTMLElement;
  update(state: Readonly<SimState>, info: UiInfo): void;
  /** Fires the robot's skill if it is ready. */
  useSkill(): void;
  reset(): void;
}

function weaponSlot(id: WeaponId): { el: HTMLElement; setRank: (rank: number) => void } {
  const def = weaponDef(id);
  const pips = Array.from({ length: MAX_RANK }, () => h('i'));
  const el = h('li', 'pw-slot', pic(weaponIcon(id)), h('span', 'pw-pips', def ? pic(shapeSvg(def.colour)) : null, ...pips));
  if (def) el.dataset['colour'] = def.colour;
  el.setAttribute('role', 'img');
  return {
    el,
    setRank: memo((rank) => {
      pips.forEach((pip, i) => pip.classList.toggle('on', i < rank));
      el.classList.toggle('off', rank === 0);
      el.setAttribute('aria-label', `${def?.name ?? id}, ${rank ? `rank ${rank}` : 'not built'}`);
    }),
  };
}

const RING = 2 * Math.PI * 28;
/** A big round button for the thumb. The ring around it fills as the skill gets ready. */
function skillButton(onPress: () => void) {
  const icon = h('span', 'pw-skill-icon'), text = h('span', 'pw-skill-text');
  const dial = pic(`<svg viewBox="0 0 64 64" focusable="false"><circle class="track" cx="32" cy="32" r="28"/><circle class="fill" cx="32" cy="32" r="28" stroke-dasharray="${RING.toFixed(1)}"/></svg>`, 'pw-dial');
  const el = button('pw-skill', onPress, dial, icon, text), fill = dial.querySelector<SVGElement>('.fill')!;
  let name = '';
  const label = () => el.setAttribute('aria-label', el.dataset['mode'] === 'ready' ? `${name}, ready` : el.dataset['mode'] === 'active' ? `${name}, working` : `${name}, charging`);
  return {
    el,
    setSkill: memo((robot: string) => {
      const skill = ROBOTS.find((r) => r.id === robot)?.skill;
      name = skill?.name ?? 'Skill';
      icon.replaceChildren(pic(skill ? skillIcon(skill.id) : ''));
      label();
    }),
    setMode: memo((mode: string) => { el.dataset['mode'] = mode; el.setAttribute('aria-disabled', String(mode !== 'ready')); label(); }),
    setShare: memo((share: number) => { fill.style.strokeDashoffset = (RING * (1 - share)).toFixed(1); }),
    setText: setText(text),
  };
}

export function createHud(actions: UiActions): Hud {
  // Top console: wave, base, energy. One grid, so the three bars line up and compare at a glance.
  const waveText = h('span', 'pw-value'), waveBar = bar('wave');
  const baseLabel = h('span', 'pw-label'), baseText = h('span', 'pw-value'), baseBar = bar('base');
  const levelText = h('span'), picks = h('span', 'pw-value pw-picks'), energyBar = bar('energy');
  const waveLabel = h('span', 'pw-label pw-wave-row', 'Wave');
  waveBar.el.classList.add('pw-wave-row');
  waveText.classList.add('pw-wave-row');
  baseLabel.classList.add('pw-base-label');
  // A barrier takes hits before the base does, so it lies over the base bar and is counted beside it.
  const barrierBar = bar('barrier'), hpText = h('span'), barrierText = h('span', 'pw-barrier');
  baseBar.el.append(barrierBar.el);
  baseText.classList.add('pw-base-value');
  baseText.append(hpText, barrierText);
  const core = h('span', 'pw-core', pic(ICONS.core), 'Core');
  core.setAttribute('role', 'img');
  core.setAttribute('aria-label', 'Core: the next pick holds only rare cards or better');
  const picksText = h('span', 'pw-picks-text');
  picks.append(core, picksText);
  const consoleBox = h('div', 'pw-console pw-plate',
    waveLabel, waveBar.el, waveText,
    baseLabel, baseBar.el, baseText,
    h('span', 'pw-label pw-level', pic(ICONS.energy), levelText), energyBar.el, picks);
  const pause = button('pw-pause pw-plate', () => actions.setPaused(true), pic(ICONS.pause));
  pause.setAttribute('aria-label', 'Pause');
  const top = h('div', 'pw-top', consoleBox, pause);

  // The bottom corners leave the robot free, which stands in the middle quarter.
  const slots = h('ul', 'pw-slots');
  slots.setAttribute('aria-label', 'Weapons');
  let speedNow: UiInfo['speed'] = 1, autoNow = false;
  const speedText = h('strong'), speedPips = SPEEDS.map(() => h('i'));
  const speed = button('pw-plate pw-tool', () => actions.setSpeed(SPEEDS[(SPEEDS.indexOf(speedNow) + 1) % SPEEDS.length]!), speedText, h('span', 'pw-pips', ...speedPips));
  const autoText = h('span', 'pw-tool-text');
  const auto = button('pw-plate pw-tool pw-auto', () => actions.send({ kind: 'auto-focus', enabled: !autoNow }), pic(ICONS.lock), autoText);
  auto.setAttribute('aria-label', 'Auto-Lock');
  const lockText = h('span', 'pw-lock-text'), lockBar = bar('lock');
  lockBar.el.append(h('u'));
  const lock = h('div', 'pw-lock', h('span', 'pw-label', 'Lock'), lockBar.el, lockText);
  let ready = false;
  const useSkill = () => { if (ready) actions.send({ kind: 'skill' }); };
  const skill = skillButton(useSkill);
  const bottom = h('div', 'pw-bottom', slots, h('div', 'pw-tools', auto, speed, skill.el), lock);

  const alarm = h('div', 'pw-alarm');
  alarm.setAttribute('role', 'status');

  const setWave = setText(waveText), setBase = setText(hpText), setBarrier = setText(barrierText), showBarrier = setShown(barrierBar.el), showCore = setShown(core), setBaseLabel = setText(baseLabel), setLevel = setText(levelText), setPicksText = setText(picksText), setLockText = setText(lockText), setAlarm = setText(alarm);
  const low = [setClass(consoleBox, 'low'), setClass(alarm, 'on')], setBoss = setClass(consoleBox, 'boss');
  const setPicks = memo((n: number) => {
    setPicksText(n ? `+${n} ${n === 1 ? 'pick' : 'picks'}` : '');
    // Two equal animations, so each new pick starts one afresh.
    if (n) picksText.dataset['bump'] = n % 2 ? 'a' : 'b';
    else delete picksText.dataset['bump'];
  });
  const setSpeed = memo((v: UiInfo['speed']) => {
    speedNow = v;
    speedText.textContent = `x${v}`;
    speed.setAttribute('aria-label', `Speed x${v}`);
    speedPips.forEach((pip, i) => pip.classList.toggle('on', i <= SPEEDS.indexOf(v)));
  });
  const setAuto = memo((on: boolean) => {
    autoNow = on;
    auto.setAttribute('aria-pressed', String(on));
    autoText.textContent = on ? 'Auto on' : 'Auto off';
  });
  const setMode = memo((mode: LockMode) => { lock.dataset['mode'] = mode; });

  let ranks = new Map<WeaponId, (rank: number) => void>();

  return {
    top, pause, bottom, alarm, useSkill,
    update(state, info) {
      const { endless } = state.config, lastFight = !endless && state.wave >= TUNING.waves && state.waveTick >= TUNING.waveTicks;
      setBoss(state.boss !== null);
      setWave(state.boss ? 'Boss' : lastFight ? 'Last enemies' : endless ? state.wave : `${state.wave} of ${TUNING.waves}`);
      waveBar.set(barSteps(state.waveTick, TUNING.waveTicks));

      const isLow = baseIsLow(state.hp, state.maxHp);
      setBase(shownHp(state.hp));
      setBaseLabel(isLow ? 'Base low' : 'Base');
      baseBar.set(barSteps(state.hp, state.maxHp));
      const barrier = state.barrier && state.barrier.hp > 0 ? state.barrier : null;
      showBarrier(barrier !== null);
      if (barrier) barrierBar.set(barSteps(barrier.hp, barrier.maxHp));
      setBarrier(barrier ? ` +${shownHp(barrier.hp)}` : '');
      const alarmOn = isLow && state.phase !== 'won' && state.phase !== 'lost';
      low[0]!(isLow);
      low[1]!(alarmOn);
      setAlarm(alarmOn ? 'Base low' : '');

      setLevel(`Level ${state.level}`);
      energyBar.set(barSteps(state.light, state.lightNeeded));
      setPicks(state.picksOwed);
      showCore(state.cores > 0);

      const s = skillView(state.skill);
      ready = s.mode === 'ready' && state.phase === 'combat';
      skill.setSkill(state.config.robot);
      skill.setMode(s.mode);
      skill.setShare(s.share);
      skill.setText(s.seconds || '');

      const f = state.focus, mode = lockMode(f);
      setMode(mode);
      lockBar.set(barSteps(f.light, f.capacity));
      setLockText(LOCK_WORDS[mode]);

      setSpeed(info.speed);
      setAuto(f.auto);

      const show = (id: WeaponId, rank: number) => {
        let set = ranks.get(id);
        if (!set) {
          const slot = weaponSlot(id);
          slots.append(slot.el);
          ranks.set(id, (set = slot.setRank));
        }
        set(rank);
      };
      // The whole loadout shows from the start. Weapons not built yet are dim.
      for (const id of state.config.loadout) if (!ranks.has(id)) show(id, 0);
      for (const w of state.weapons) show(w.weapon, w.rank);
    },
    reset() {
      slots.replaceChildren();
      ranks = new Map();
    },
  };
}
