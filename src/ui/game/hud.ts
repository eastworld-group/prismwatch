import { SPEEDS, type SimState, type UiActions, type UiInfo, type WeaponId } from '../../contracts';
import { TUNING } from '../../data';
import { bar, button, h, memo, pic, setClass, setText } from './dom';
import { ICONS, shapeSvg, weaponIcon } from './icons';
import { barSteps, baseIsLow, lockMode, shownHp, weaponDef, type LockMode } from './logic';

const MAX_RANK = 4;
const LOCK_WORDS: Record<LockMode, string> = { on: 'Locked on', auto: 'Auto', ready: 'Ready', charging: 'Charging' };

export interface Hud {
  readonly top: HTMLElement;
  readonly pause: HTMLElement;
  readonly bottom: HTMLElement;
  readonly alarm: HTMLElement;
  update(state: Readonly<SimState>, info: UiInfo): void;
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

export function createHud(actions: UiActions): Hud {
  // Top console: wave, base, energy. One grid, so the three bars line up and compare at a glance.
  const waveText = h('span', 'pw-value'), waveBar = bar('wave');
  const baseLabel = h('span', 'pw-label'), baseText = h('span', 'pw-value'), baseBar = bar('base');
  const levelText = h('span'), picks = h('span', 'pw-value pw-picks'), energyBar = bar('energy');
  const consoleBox = h('div', 'pw-console pw-plate',
    h('span', 'pw-label', 'Wave'), waveBar.el, waveText,
    baseLabel, baseBar.el, baseText,
    h('span', 'pw-label pw-level', pic(ICONS.energy), levelText), energyBar.el, picks);
  const pause = button('pw-pause pw-plate', () => actions.setPaused(true), pic(ICONS.pause));
  pause.setAttribute('aria-label', 'Pause');
  const top = h('div', 'pw-top', consoleBox, pause);

  // Bottom corners stay left and right of the robot, which stands between x = 166 and 374 of 540.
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
  const bottom = h('div', 'pw-bottom', slots, h('div', 'pw-tools', auto, speed), lock);

  const alarm = h('div', 'pw-alarm');
  alarm.setAttribute('role', 'status');

  const setWave = setText(waveText), setBase = setText(baseText), setBaseLabel = setText(baseLabel), setLevel = setText(levelText), setPicksText = setText(picks), setLockText = setText(lockText), setAlarm = setText(alarm);
  const low = [setClass(consoleBox, 'low'), setClass(alarm, 'on')];
  const setPicks = memo((n: number) => {
    setPicksText(n ? `+${n} ${n === 1 ? 'pick' : 'picks'}` : '');
    // Two equal animations, so each new pick starts one afresh.
    if (n) picks.dataset['bump'] = n % 2 ? 'a' : 'b';
    else delete picks.dataset['bump'];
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
  let taught = false;

  return {
    top, pause, bottom, alarm,
    update(state, info) {
      const lastFight = state.wave >= TUNING.waves && state.waveTick >= TUNING.waveTicks;
      setWave(lastFight ? 'Last enemies' : `${state.wave} of ${TUNING.waves}`);
      waveBar.set(barSteps(state.waveTick, TUNING.waveTicks));

      const isLow = baseIsLow(state.hp, state.maxHp);
      setBase(shownHp(state.hp));
      setBaseLabel(isLow ? 'Base low' : 'Base');
      baseBar.set(barSteps(state.hp, state.maxHp));
      const alarmOn = isLow && state.phase !== 'won' && state.phase !== 'lost';
      low[0]!(isLow);
      low[1]!(alarmOn);
      setAlarm(alarmOn ? 'Base low' : '');

      setLevel(`Level ${state.level}`);
      energyBar.set(barSteps(state.light, state.lightNeeded));
      setPicks(state.picksOwed);

      const f = state.focus, mode = lockMode(f);
      if (mode === 'on') taught = true;
      setMode(mode);
      lockBar.set(barSteps(f.light, f.capacity));
      setLockText(mode === 'ready' && !taught && !f.auto ? 'Hold to lock' : LOCK_WORDS[mode]);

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
      taught = false;
    },
  };
}
