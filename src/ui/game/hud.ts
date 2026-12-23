import { SPEEDS, type SimState, type SkillId, type Visitor, type UiActions, type UiInfo, type WeaponId } from '../../contracts';
import { ROBOTS, TUNING } from '../../data';
import { bar, button, h, memo, pic, setClass, setShown, setText } from './dom';
import { ICONS, shapeSvg, skillIcon, weaponIcon } from './icons';
import { barSteps, cityIsLow, shortNumber, shownHp, skillView, weaponDef } from './logic';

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
  const rankText = h('strong');
  const el = h('li', 'pw-slot', pic(weaponIcon(id)), h('span', 'pw-rank', def ? pic(shapeSvg(def.colour)) : null, rankText));
  if (def) el.dataset['colour'] = def.colour;
  el.setAttribute('role', 'img');
  return {
    el,
    setRank: memo((rank) => {
      rankText.textContent = String(rank);
      el.setAttribute('aria-label', `${def?.name ?? id}, rank ${rank}`);
    }),
  };
}

function waveTrack() {
  const visitors: Readonly<Record<number, Visitor>> = TUNING.visitors;
  const ticks = Array.from({ length: TUNING.waves }, (_, i) => {
    const wave = i + 1;
    const mark = wave === TUNING.waves ? 'boss' : visitors[wave];
    const tick = h('i', mark ?? '', mark ? pic(ICONS[mark]) : null);
    if (mark) {
      tick.setAttribute('role', 'img');
      tick.setAttribute('aria-label', `Wave ${wave}, ${mark}`);
    }
    return tick;
  });
  const el = h('span', 'pw-ticks', ...ticks);
  const setWave = memo((wave: number) => {
    const index = (wave - 1) % ticks.length;
    ticks.forEach((tick, i) => {
      tick.classList.toggle('done', i < index);
      tick.classList.toggle('current', i === index);
    });
  });
  const setProgress = memo((value: number) => el.style.setProperty('--progress', `${value * 100}%`));
  return { el, setWave, setProgress };
}

const RING = 2 * Math.PI * 28;
function skillButton(onPress: () => void) {
  const icon = h('span', 'pw-skill-icon'), text = h('span', 'pw-skill-text'), stored = h('span', 'pw-skill-uses');
  const dial = pic(`<svg viewBox="0 0 64 64" focusable="false"><circle class="track" cx="32" cy="32" r="28"/><circle class="fill" cx="32" cy="32" r="28" stroke-dasharray="${RING.toFixed(1)}"/></svg>`, 'pw-dial');
  const el = button('pw-skill', onPress, dial, icon, text, stored), fill = dial.querySelector<SVGElement>('.fill')!;
  let name = '';
  const label = () => el.setAttribute('aria-label', el.dataset['mode'] === 'ready' ? `${name}, ready` : el.dataset['mode'] === 'active' ? `${name}, working` : `${name}, charging`);
  return {
    el,
    setSkill: memo((id: SkillId) => {
      const skill = ROBOTS.find((r) => r.skill?.id === id)?.skill;
      name = skill?.name ?? 'Skill';
      icon.replaceChildren(pic(skillIcon(id)));
      label();
    }),
    setMode: memo((mode: string) => { el.dataset['mode'] = mode; label(); }),
    setReady: memo((on: boolean) => { el.setAttribute('aria-disabled', String(!on)); }),
    setShare: memo((share: number) => { fill.style.strokeDashoffset = (RING * (1 - share)).toFixed(1); }),
    setText: setText(text),
    /** Dots under the picture, once there is room for more than one use. */
    setUses: memo((uses: string) => { const [have, max] = uses.split('/').map(Number) as [number, number]; stored.replaceChildren(...(max > 1 ? Array.from({ length: max }, (_, i) => h('i', i < have ? 'on' : '')) : [])); }),
  };
}

export function createHud(actions: UiActions): Hud {
  const wave = h('span', 'pw-label'), track = waveTrack();
  const hp = h('strong'), shield = h('span', 'pw-barrier');
  const city = bar('city'), barrier = bar('barrier');
  city.el.append(barrier.el);
  const energy = bar('energy'), picks = h('span', 'pw-picks');
  const core = pic(ICONS.core, 'pw-core');
  core.removeAttribute('aria-hidden');
  core.setAttribute('role', 'img');
  core.setAttribute('aria-label', 'Next pick is Rare or better');
  const coins = h('span');
  coins.setAttribute('role', 'img');
  const consoleBox = h('div', 'pw-console pw-plate',
    h('div', 'pw-wave', wave, track.el),
    h('div', 'pw-city', h('span', 'pw-label', 'City ', hp, shield), city.el),
    h('div', 'pw-energy', h('span', 'pw-label', pic(ICONS.energy), picks, core), energy.el),
    h('div', 'pw-coins', pic(ICONS.coins), coins));
  const pause = button('pw-pause pw-plate', () => actions.setPaused(true), pic(ICONS.pause));
  pause.setAttribute('aria-label', 'Pause');
  const top = h('div', 'pw-top', consoleBox, pause);

  const slots = h('ul', 'pw-slots');
  slots.setAttribute('aria-label', 'Weapons');
  const ranks = new Map<WeaponId, (rank: number) => void>();
  let speedNow: UiInfo['speed'] = 1, autoNow = false, ready = false;
  const speedText = h('strong'), speedPips = SPEEDS.map(() => h('i'));
  const speed = button('pw-plate pw-tool', () => actions.setSpeed(SPEEDS[(SPEEDS.indexOf(speedNow) + 1) % SPEEDS.length]!), speedText, h('span', 'pw-pips', ...speedPips));
  const autoText = h('strong');
  const auto = button('pw-plate pw-tool pw-auto', () => actions.send({ kind: 'auto-aim', enabled: !autoNow }), h('span', '', 'Auto-aim '), autoText);
  const useSkill = () => { if (ready) actions.send({ kind: 'skill' }); };
  const skill = skillButton(useSkill);
  const tools = h('div', 'pw-tools', auto, speed);
  const showSkill = memo((show: boolean) => { if (show) tools.append(skill.el); else skill.el.remove(); });
  const bottom = h('div', 'pw-bottom', slots, tools);
  const alarm = h('div', 'pw-alarm');
  alarm.setAttribute('role', 'status');

  const setWave = setText(wave), setHp = setText(hp), setShield = setText(shield);
  const showBarrier = setShown(barrier.el), showCore = setShown(core);
  const setLow = setClass(consoleBox, 'low'), showAlarm = setClass(alarm, 'on'), setAlarm = setText(alarm);
  const setPicks = memo((n: number) => {
    picks.textContent = n ? `${n} ${n === 1 ? 'pick' : 'picks'}` : 'Energy';
    if (n) picks.dataset['bump'] = n % 2 ? 'a' : 'b';
    else delete picks.dataset['bump'];
  });
  const setCoins = memo((n: number) => {
    coins.textContent = shortNumber(n);
    coins.setAttribute('aria-label', `${n} coins`);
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
    autoText.textContent = on ? 'on' : 'off';
    auto.setAttribute('aria-label', `Auto-aim ${autoText.textContent}`);
  });

  return {
    top, pause, bottom, alarm, useSkill,
    update(state, info) {
      setWave(`${state.boss && !state.boss.mini ? 'Boss' : 'Wave'} ${state.wave}`);
      track.setWave(state.wave);
      track.setProgress(barSteps(state.waveTick, TUNING.waveTicks, 20));

      const low = cityIsLow(state.hp, state.maxHp);
      setHp(shownHp(state.hp));
      city.set(barSteps(state.hp, state.maxHp));
      const cover = state.barrier && state.barrier.hp > 0 ? state.barrier : null;
      showBarrier(!!cover);
      if (cover) barrier.set(barSteps(cover.hp, cover.maxHp));
      setShield(cover ? `+${shownHp(cover.hp)}` : '');
      const alarmOn = low && state.phase !== 'won' && state.phase !== 'lost';
      setLow(low);
      showAlarm(alarmOn);
      setAlarm(alarmOn ? 'City low' : '');

      energy.set(barSteps(state.light, state.lightNeeded));
      setPicks(state.picksOwed);
      showCore(state.cores > 0);
      setCoins(state.coins);

      showSkill(!!state.skill);
      ready = false;
      if (state.skill) {
        const s = skillView(state.skill);
        // A stored use can follow while the first one still works.
        ready = state.skill.uses > 0 && state.phase === 'combat';
        skill.setSkill(state.skill.id);
        skill.setMode(s.mode);
        skill.setShare(s.share);
        skill.setText(s.seconds || '');
        skill.setReady(ready);
        skill.setUses(`${state.skill.uses}/${state.skill.usesMax}`);
      }
      setSpeed(info.speed);
      setAuto(state.aim.auto);
      for (const {weapon, rank} of state.weapons) {
        if (!ranks.has(weapon)) {
          const slot = weaponSlot(weapon);
          slots.append(slot.el);
          ranks.set(weapon, slot.setRank);
        }
        ranks.get(weapon)!(rank);
      }
    },
    reset() {
      ready = false;
      showSkill(false);
      slots.replaceChildren();
      ranks.clear();
    },
  };
}
