import { pic } from '../game/dom';
import { ICONS } from '../game/icons';
import { PART_ICONS } from './gearIcons';
import { buyNext, buyPart } from './growth';
import { bestBuy } from './logic';
import { weaponPic, type Ctx } from './parts';
import { nextView } from './road';
import { turretPic } from './wall';

/** The one purchase worth showing: what it is, what it gives and what it costs. */
export interface Offer { readonly title: string; readonly gain: string; readonly cost: number; readonly power: number; readonly art: HTMLElement; buy(): void }

/** The best thing the coins can buy now, or null when nothing can be paid. */
export function offer(ctx: Ctx, burst: string): Offer | null {
  const { meta } = ctx, buy = bestBuy(meta);
  if (!buy) return null;
  const { action } = buy, robot = action.kind === 'level-robot';
  const art = action.kind === 'level-part' ? pic(PART_ICONS[action.slot]) : action.kind === 'level-weapon' ? weaponPic(action.weapon)
    : action.kind === 'level-turret' || action.kind === 'buy-turret' ? turretPic(action.turret) : pic(ICONS.robots);
  return {
    ...buy, art, title: robot ? nextView(meta)!.title : buy.title,
    buy() {
      ctx.burst(burst);
      if (robot) buyNext(ctx);
      else if (action.kind === 'level-part') buyPart(ctx, action.slot);
      else ctx.act(action, 'level-up');
      // The next best thing now lies under the same thumb.
      ctx.guard();
    },
  };
}
