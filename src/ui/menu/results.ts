import type { CrateId, Goal, Rewards, RunResult, StageId, TurretId, Unlock, WeaponId } from '../../contracts';
import { CRATES } from '../../data';
import { button, h, pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { damageRows } from '../game/logic';
import { living } from './art';
import { COIN, CRATE_ART, PART_ICONS } from './gearIcons';
import { buyNext } from './growth';
import { bestBuy, mustChoose, pieceView, robotDef, runTitle, stageLook, stageName, WAVES } from './logic';
import { amount, buyButton, calm, counter, cratePic, gearArt, goalBar, group, keyed, replay, weaponPic, type Ctx } from './parts';
import { nextView } from './road';
import { turretPic } from './wall';
import { sky, waveLine } from './stage';

const PART_MS = 230, ROW_MS = 180;
const ROW_ICONS: Record<Unlock['kind'], string> = { stage: ICONS.right, feature: ICONS.ascension, achievement: ICONS.goals, order: ICONS.check, crate: CRATE_ART.salvage };

export interface Results {
  readonly el: HTMLElement;
  show(result: RunResult, rewards: Rewards): void;
  /** Coins or gear have changed since. */
  refresh(): void;
  /** Tap anywhere: everything still counting is counted. */
  skip(): void;
  stop(): void;
  focus(): void;
}

export function createResults(ctx: Ctx, onHome: () => void, onPlay: (stage: StageId, endless: boolean) => void): Results {
  const { meta } = ctx, el = h('div', 'pm-results'), advice = h('div', 'pm-advice'), purse = h('div', 'pm-purse');
  el.hidden = true;
  const heading = h('h1');
  heading.tabIndex = -1;
  let timers: number[] = [], finish: (() => void) | null = null, robot: HTMLElement | null = null, crateRow: HTMLElement | null = null, drawCrates: (() => void) | null = null;
  const later = (ms: number, run: () => void) => { timers.push(window.setTimeout(run, ms)); };
  const stop = () => { timers.forEach((t) => clearTimeout(t)); timers = []; finish = null; };
  const leave = (run: () => void) => () => { stop(); run(); };

  /** The best thing to do with the coins, one tap away. */
  function advise(): void {
    const { save } = meta, buy = bestBuy(meta);
    purse.replaceChildren(pic(COIN), h('strong', '', amount(save.coins)), h('span', 'pm-dim', 'in your pocket'));
    if (mustChoose(meta)) {
      advice.replaceChildren(h('h2', 'pm-group-title', `${robotDef('rusty').name} is ready`), keyed(button('pw-plate pw-main pm-choose', leave(() => { onHome(); ctx.choosePath(); }), h('strong', '', 'Choose a path'), h('span', '', 'Missile, laser or blade')), 'best'));
      return;
    }
    if (!buy) { advice.replaceChildren(h('p', 'pm-dim', save.coins < 10 ? 'All spent. Your next run is stronger for it.' : 'Saving up for the next upgrade')); return; }
    const { action } = buy, title = action.kind === 'level-robot' ? nextView(meta)!.title : buy.title;
    const icon = action.kind === 'level-part' ? pic(PART_ICONS[action.slot]) : action.kind === 'level-weapon' ? weaponPic(action.weapon) : action.kind === 'level-turret' || action.kind === 'buy-turret' ? turretPic(action.turret) : pic(ICONS.robots);
    const press = () => {
      if (robot) replay(robot, 'hop');
      ctx.burst('best');
      if (action.kind === 'level-robot') buyNext(ctx); else ctx.act(action, 'level-up');
      // The next best thing now lies under the same thumb.
      ctx.guard();
    };
    advice.replaceChildren(h('h2', 'pm-group-title', 'You can afford this now'),
      h('div', 'pm-best', icon, h('div', '', h('strong', '', title), h('span', 'pm-dim', buy.gain), h('span', 'pm-by', `+${amount(buy.power)} Power`)), buyButton(ctx, 'Buy', title, buy.cost, press, 'best')));
  }

  /** Something still ahead. What can be bought or opened right now has its own button here. */
  function nextGoal(goal: Goal, stage: StageId, endless: boolean): Goal | null {
    if (goal.have < goal.need) return goal;
    const next = endless ? undefined : meta.info.milestones(stage).find((m) => !m.done);
    return next ? { text: `Clear wave ${next.wave} for a ${CRATES[next.crate].name}`, have: meta.info.stages.find((s) => s.id === stage)?.best ?? 0, need: next.wave } : null;
  }

  return {
    el,
    show(result, rewards) {
      stop();
      const { config } = result, { stage, endless } = config, opened = rewards.unlocks.find((u) => u.kind === 'stage');
      heading.textContent = runTitle(result);
      const total = h('strong', 'pm-total-number'), count = counter(total, 0, 0.16);
      const parts = rewards.parts.map((p) => h('li', 'wait', h('span', '', p.label), h('strong', '', `+${amount(p.amount)}`)));
      // The crates of this run only. Older ones stay on their own tab.
      const left = [...rewards.crates];
      const openAll = button('pw-plate pw-main pm-mini', () => { finish?.(); ctx.sound('tap'); ctx.openCrates(left.map((c) => c.crate), (n) => { left.splice(0, n); }); }, 'Open');
      crateRow = left.length ? h('li', 'crates wait') : null;
      drawCrates = () => {
        const crates = new Map<CrateId, number>();
        for (const c of left) crates.set(c.crate, (crates.get(c.crate) ?? 0) + 1);
        if (!left.length) { crateRow?.remove(); crateRow = null; }
        crateRow?.replaceChildren(...[...crates].map(([id, n]) => h('span', 'pm-found', cratePic(id), n > 1 ? h('span', 'pm-count', `x${n}`) : null)), h('span', 'pm-found-why', [...new Set(left.map((c) => c.why))].join(', ')), openAll);
      };
      drawCrates();
      const gear = rewards.gear.map((key) => { const v = pieceView(key), li = h('li', 'wait', gearArt(key), h('span', 'pm-tier-name', v.name)); li.dataset['tier'] = String(v.tier); return li; });
      const rows = rewards.unlocks.filter((u) => u.kind !== 'crate').map((u) => h('li', 'pm-unlock wait', pic(ROW_ICONS[u.kind]), h('span', '', h('strong', '', u.title), h('span', 'pm-dim', u.text))));

      const damage = damageRows(result);
      robot = living(meta.info.outfit, result.won ? 'cheer' : 'slump');
      const line = result.won ? `All ${WAVES} waves held` : endless ? `${result.wavesCleared} waves held` : `The city held ${result.wavesCleared} of ${WAVES} waves`;
      const scroll = h('div', 'pm-scroll',
        endless ? null : waveLine(ctx, stage, result.wavesCleared, 0),
        h('section', 'pm-pay', h('div', 'pm-total', pic(COIN), total, h('span', '', 'coins')), h('ul', 'pm-parts', ...parts)),
        crateRow || gear.length ? h('ul', 'pm-found-list', crateRow, ...gear) : null,
        goalBar(nextGoal(rewards.next, stage, endless)),
        rows.length ? h('ul', 'pm-unlocks', ...rows) : null,
        damage.length ? group('What did the damage', h('ul', 'pm-damage', ...damage.slice(0, 6).map((d) => {
          const li = h('li', '', d.wall ? turretPic(d.id as TurretId, config.turrets.find((t) => t.turret === d.id)?.level) : weaponPic(d.id as WeaponId), h('span', '', d.name), h('i'), h('strong', '', `${d.percent}%`));
          li.style.setProperty('--bar', String(d.bar));
          return li;
        }))) : null);
      scroll.tabIndex = 0;
      scroll.setAttribute('role', 'region');
      scroll.setAttribute('aria-label', 'Run report');
      el.className = `pm-results ${result.won ? 'won' : 'lost'}`;
      const again = opened ? button('pw-plate pw-main', leave(() => onPlay(Number(opened.id), false)), 'Next stage') : button('pw-plate pw-main', leave(() => onPlay(stage, endless)), 'Play again');
      el.replaceChildren(
        h('header', 'pm-result-head', sky(stageLook(stage)), robot, h('div', '', h('p', 'pm-eyebrow', endless ? 'Endless' : `Stage ${stage}, ${stageName(stage)}`), heading, h('p', '', line), rewards.newBest ? h('span', 'pm-new', 'New best') : null)),
        scroll, h('div', 'pm-foot pm-spend', purse, advice), h('div', 'pm-foot-row pm-ways', button('pw-plate pw-side', leave(onHome), 'Upgrade'), again));
      advise();
      el.hidden = false;
      scroll.scrollTop = 0;

      // The coins count up part by part, then the finds land, then what is new.
      finish = () => { stop(); count.to(rewards.coins, true); for (const row of [...parts, crateRow, ...gear, ...rows]) row?.classList.remove('wait'); };
      if (calm()) { finish(); return; }
      let sum = 0, at = 450;
      parts.forEach((row, i) => { later(at, () => { row.classList.remove('wait'); ctx.sound('count'); sum += rewards.parts[i]!.amount; count.to(sum); }); at += PART_MS; });
      at += 200;
      for (const row of [crateRow, ...gear, ...rows]) if (row) { later(at, () => { row.classList.remove('wait'); ctx.sound('count'); }); at += ROW_MS; }
      later(at + 300, () => finish?.());
    },
    refresh() {
      drawCrates?.();
      const key = document.activeElement instanceof HTMLElement ? document.activeElement.dataset['key'] : undefined;
      advise();
      if (key) advice.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true });
    },
    skip() { finish?.(); },
    stop() { stop(); robot = crateRow = drawCrates = null; el.hidden = true; el.replaceChildren(); },
    focus() { heading.focus({ preventScroll: true }); },
  };
}
