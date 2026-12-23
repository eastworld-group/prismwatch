import type Phaser from 'phaser';
import { ART_H, ART_W, type CharacterArt, type Motion, PART_NAMES } from '../../contracts/art';
import type { Phase, RunConfig } from '../../contracts/sim';
import { TUNING } from '../../data/tuning';
import { loadArt, makePuppet, type Puppet } from '../artTextures';
import { AIM_LIMIT } from './aim';
import { Mounts } from './mounts';
import { clamp, lerp } from './paint';

/** Where the robot stands. It is posed at `height` and drawn at `scale` of that. Its muzzle and racks then land on TUNING.gun and TUNING.racks. */
export const STAND = { x: 270, y: 905, height: 250, scale: 0.42 } as const;
const PARTNER_SCALE = STAND.scale * 0.8;

// Prefer the vacant inner pad, breaking ties away from Rusty's right hand.
// When both inner pads are armed, stand on the upper edge above the barrels.
export function partnerStand(turrets: RunConfig['turrets']) {
  let left = 0, right = 0;
  for (const t of turrets) {
    if (t.pad < 2) left += t.pad === 1 ? 2 : 1;
    else right += t.pad === 2 ? 2 : 1;
  }
  const high = Math.min(left, right) >= 2;
  return high ? (left <= right ? HIGH_LEFT : HIGH_RIGHT) : (left <= right ? LEFT : RIGHT);
}
const LEFT = { x: 191, y: STAND.y }, RIGHT = { x: 349, y: STAND.y };
const HIGH_LEFT = { x: 160, y: 834 }, HIGH_RIGHT = { x: 380, y: 834 };
const K = STAND.height / ART_H;
const GUN = ['prop', 'glow'] as const;
const DROP = { head: 13, back: 5, armBack: 7, armFront: 9, body: 0 } as const;
const DEFAULT: Motion = { base: 'stand', wings: 'still', weight: 1 };

/** How high above the wall Rusty hangs, in puppet units. He lands when the city is lost. */
const HOVER = 14;

function joint() { return { x: 0, y: 0, turn: 0, sx: 1, sy: 1 }; }
function poseBuffer() {
  return { legs: joint(), wings: joint(), bodyX: 0, bodyY: 0, breath: 0, recoil: 0, hop: 0, squash: 0 };
}

interface Kicks {
  gun: number;
  rack: number;
  skill: number;
  /** Extra radians accumulated while firing, so slowing down never reverses a spin. */
  spin: number;
}

/** Seconds, radians and puppet units. Pass a per-robot buffer to reuse the result on every draw. */
export function robotPose(profile: Motion | undefined, time: number, lean: number, kicks: Kicks, cheer: number, slump: number, out = poseBuffer()) {
  const { base, wings, weight } = profile ?? DEFAULT;
  const light = 1 / Math.sqrt(weight), alive = 1 - slump;
  const wave = Math.sin(time * 2.1 * light), jump = Math.abs(Math.sin(time * 6.4));
  const fire = Math.min(1, Math.max(kicks.gun, kicks.rack));
  const tilt = clamp(lean, -1, 1) * alive;
  out.breath = wave * 0.9 * (1 - slump * 0.6);
  out.recoil = light;
  out.hop = cheer * jump * 15 * light;
  out.squash = cheer * Math.max(0, 1 - jump * 3) * 0.045 / light;

  const l = out.legs, w = out.wings;
  l.x = l.turn = 0;
  l.y = slump * 4;
  l.sx = 1;
  l.sy = 1 - slump * 0.06;
  switch (base) {
    case 'walk': {
      const bend = Math.min(4, (fire * 2.4 * light + Math.abs(tilt) + 0.35 * (1 + wave))) * alive;
      l.y += bend;
      l.sy -= bend / 70;
      l.sx += bend / 180;
      l.turn = tilt * 0.025;
      break;
    }
    case 'roll':
      l.x = tilt * 2.5 + Math.sin(time * 56) * fire * light * alive;
      l.turn = l.x * 0.014;
      break;
    case 'sway':
      // Positive rotation carries the hem left as the hip moves right.
      l.x = tilt * 2;
      l.turn = tilt * 0.048 + wave * 0.018 * alive;
      break;
    case 'crawl':
      l.x = Math.sin(time * 7) * 1.7 * alive;
      l.turn = l.x * 0.022;
      l.y -= Math.abs(l.x);
      break;
    case 'float':
      // He hangs in the air: up when he fires his pack, drifting towards what he aims at.
      l.y += (Math.sin(time * 1.65) * 4 - HOVER) * alive;
      l.x = tilt * 7;
      l.turn = tilt * 0.05 + Math.sin(time * 1.65 - 0.6) * 0.025 * alive;
      break;
  }
  out.bodyX = l.x;
  out.bodyY = base === 'float' ? slump * 4 + (Math.sin(time * 1.65 - 0.32) * 4 - HOVER) * alive : l.y;

  // Wing offsets are relative to the torso.
  w.x = w.turn = 0;
  w.y = slump * 9;
  w.sx = 1 - slump * 0.45;
  w.sy = 1 - slump * 0.27;
  switch (wings) {
    case 'beat': {
      const beat = Math.sin(time * 17) * (1 + fire) * alive;
      w.sx += beat * 0.045;
      w.sy -= beat * 0.035;
      w.y += beat * 1.5;
      break;
    }
    case 'flicker':
      w.sy += (Math.sin(time * 31) * 0.045 + Math.sin(time * 47) * 0.024) * alive;
      w.sx -= Math.sin(time * 31) * 0.02 * alive;
      break;
    case 'spin':
      w.turn = time * 0.55 + kicks.spin;
      break;
    case 'fan': {
      const open = lerp(0.92 + Math.sin(time * 1.5) * 0.06, 1.09, Math.max(cheer, kicks.skill));
      w.sx += (open - 1) * alive;
      w.sy += (open - 1) * 0.45 * alive;
      break;
    }
  }
  return out;
}
/** The mouth of the gun when it points straight up, in the robot's own units. */
const MOUTH = { x: (TUNING.gun.x - STAND.x) / STAND.scale, y: (TUNING.gun.y - STAND.y) / STAND.scale };
/** How far his arm can shorten or stretch to keep hold of the gun, as a share of its drawn length. */
const REACH = { least: 0.8, most: 1.22 } as const;
/** How far the hand follows, so that the barrel lies on the line it fires along: 0 stays, 1 lies on it. */
const FOLLOW = 0.75;

export class Robot {
  private readonly puppet: Puppet;
  private readonly rest = new Map<string, { x: number; y: number; sx: number; sy: number }>();
  private readonly pose = poseBuffer();
  private readonly kicks: Kicks = { gun: 0, rack: 0, skill: 0, spin: 0 };
  private readonly barrel: { x: number; y: number };
  private stand: { x: number; y: number } = STAND;
  readonly mounts: Mounts;
  place(turrets: RunConfig['turrets']): void { this.stand = partnerStand(turrets); }

  angleTo(x: number, y: number): number {
    return clamp(Math.atan2(x - this.stand.x - MOUTH.x * this.scale, this.stand.y + MOUTH.y * this.scale - y), -AIM_LIMIT, AIM_LIMIT);
  }

  readonly muzzle = { x: 0, y: 0 };
  /** Where the barrel points, in radians from straight up. */
  turn = 0;
  /** Kicks fall back to 0 on their own. */
  private hurt = 0;
  private sway = 0;
  private lean = 0;
  private cheer = 0;
  private slump = 0;
  private tinted = false;

  /** `key` names this drawing's textures: a robot looks different at every tier. */
  static async load(scene: Phaser.Scene, art: CharacterArt, key: string, ratio: number, partner = false): Promise<Robot> {
    const scale = partner ? PARTNER_SCALE : STAND.scale;
    await loadArt(scene, art, K * scale * ratio, key);
    return new Robot(scene, art, key, scale, ratio);
  }

  private constructor(private readonly scene: Phaser.Scene, private readonly art: CharacterArt, private readonly key: string, private readonly scale: number, ratio: number) {
    if (scale === PARTNER_SCALE) this.stand = LEFT;
    this.puppet = makePuppet(scene, art, STAND.height, key).setPosition(STAND.x, STAND.y).setDepth(scale === PARTNER_SCALE ? 5.9 : 6);
    for (const [name, part] of this.puppet.parts) this.rest.set(name, { x: part.x, y: part.y, sx: part.scaleX, sy: part.scaleY });
    const muzzle = art.sockets?.muzzle ?? { x: ART_W / 2, y: 20 }, hand = art.parts.find((p) => p.name === 'prop')?.pivot ?? muzzle;
    this.barrel = { x: (muzzle.x - hand.x) * K, y: (muzzle.y - hand.y) * K };
    this.mounts = new Mounts(scene, this.puppet, art.bolts ?? [], K, K * scale * ratio);
    this.draw(0, 0, 0, 0, 'combat');
  }

  /** Takes the drawing and its textures away, to make room for another robot. */
  destroy(): void {
    this.mounts.clear();
    this.puppet.destroy();
    for (const part of this.art.parts) this.scene.textures.remove(`${this.key}:${part.name}`);
  }

  clear(): void {
    this.turn = this.kicks.skill = this.kicks.spin = this.kicks.rack = this.kicks.gun = this.hurt = this.lean = this.cheer = this.slump = 0;
    this.mounts.clear();
  }

  launch(heavy: boolean): void { this.kicks.rack = Math.min(1.6, Math.max(this.kicks.rack, heavy ? 1.6 : 0.8)); }
  skill(): void { this.launch(true); this.kicks.skill = 1; }
  shoot(force = 1): void { this.kicks.gun = Math.max(this.kicks.gun, force); }
  /** `force` 0 to 1. */
  flinch(force: number): void { this.hurt = Math.max(this.hurt, 0.45 + force * 0.55); this.sway = Math.random() < 0.5 ? -1 : 1; }

  /** Turns the barrel to `aim`, moves the hand so the shot leaves close to its true line, and lets the arm reach for the hand. Returns the turn of the gun. */
  private point(aim: number, slump: number, shiver: number): number {
    const { puppet, rest, barrel } = this, p = puppet.parts, prop = rest.get('prop'), shoulder = rest.get('armFront');
    if (!prop) return 0;
    const dx = Math.sin(aim), dy = -Math.cos(aim), along = dx * (prop.x - MOUTH.x) + dy * (prop.y - MOUTH.y), follow = FOLLOW * (1 - slump);
    const kick = this.kicks.gun * 7 * this.pose.recoil;
    let x = lerp(prop.x, MOUTH.x + dx * along, follow) - dx * kick, y = lerp(prop.y, MOUTH.y + dy * along, follow) - dy * kick + slump * 10;
    const turn = lerp(aim - Math.atan2(barrel.x, -barrel.y), 0.42, slump) + shiver;
    // His fingers are drawn with the gun. The arm turns to them and gives a little, and the gun stays within its reach.
    const arm = p.get('armFront');
    if (arm && shoulder) {
      const long = Math.hypot(prop.x - shoulder.x, prop.y - shoulder.y), away = Math.hypot(x - arm.x, y - arm.y) || 1;
      const reach = clamp(away / long, REACH.least, REACH.most), k = reach * long / away;
      x = arm.x + (x - arm.x) * k; y = arm.y + (y - arm.y) * k;
      arm.rotation = Math.atan2(y - arm.y, x - arm.x) - Math.atan2(prop.y - shoulder.y, prop.x - shoulder.x);
      arm.setScale(shoulder.sx * reach, shoulder.sy * reach);
    }
    for (const name of GUN) { const part = p.get(name); if (part) { part.x += x - prop.x; part.y += y - prop.y; part.rotation = turn; } }
    return turn;
  }

  /** `aim` is the angle from straight up at which the gun points. `heat` lights the muzzle. */
  draw(time: number, dt: number, aim: number, heat: number, phase: Phase, lift = 0): void {
    const { puppet, rest, scale: S, stand } = this, p = puppet.parts;
    const ease = 1 - Math.exp(-11 * dt), won = phase === 'won', lost = phase === 'lost';
    this.turn = aim;
    this.lean += (aim - this.lean) * ease;
    this.cheer += ((won ? 1 : 0) - this.cheer) * (1 - Math.exp(-7 * dt));
    this.slump += ((lost ? 1 : 0) - this.slump) * (1 - Math.exp(-3.2 * dt));
    const { kicks, cheer, slump } = this;
    kicks.rack *= Math.exp(-10 * dt);
    kicks.gun *= Math.exp(-14 * dt);
    kicks.skill *= Math.exp(-3 * dt);
    kicks.spin += dt * 3 * Math.min(1, Math.max(kicks.gun, kicks.rack, heat));
    this.hurt *= Math.exp(-7 * dt);
    const { hurt } = this, jolt = hurt * this.sway;
    const pose = robotPose(this.art.motion, time, this.lean, kicks, cheer, slump, this.pose);
    const { breath, hop, bodyX, bodyY } = pose;
    puppet.setPosition(stand.x + jolt * 5 * S, stand.y - lift + (slump * 2 - hop) * S);
    const squash = pose.squash + hurt * 0.03;
    puppet.setScale(S * (1 + squash), S * (1 - squash - slump * 0.035));
    puppet.rotation = jolt * 0.035 + cheer * Math.sin(time * 6.4) * 0.03;

    for (const name of PART_NAMES) {
      const part = p.get(name), at = rest.get(name);
      if (!part || !at) continue;
      if (name === 'legs' || name === 'wings') {
        const joint = pose[name], wings = name === 'wings';
        part.setPosition(at.x + joint.x + (wings ? bodyX : 0), at.y + joint.y + (wings ? bodyY : 0));
        // setDisplaySize already fitted the padded texture. Preserve both scale factors.
        part.setScale(at.sx * joint.sx, at.sy * joint.sy);
        part.rotation = joint.turn;
      } else if (name === 'prop' || name === 'glow') {
        // Keep the original gun track independent of the hips and breathing rate.
        part.setPosition(at.x, at.y + Math.sin(time * 2.1) * 0.9 * (1 - slump * 0.6));
      } else {
        const lift = name === 'body' ? 0 : breath;
        part.setPosition(at.x + bodyX, at.y + bodyY + lift + slump * DROP[name] + (name === 'head' ? hurt * 5 : 0));
      }
    }
    const gunTurn = this.point(aim, slump, cheer * Math.sin(time * 6.4) * 0.08 + heat * Math.sin(time * 47) * 0.006), prop = p.get('prop');
    const head = p.get('head');
    if (head) { head.rotation = lerp(clamp(this.lean * 0.42, -0.24, 0.24), 0.3, slump) + jolt * 0.22 + cheer * Math.sin(time * 12.8) * 0.06; head.x += this.lean * 3; }
    const back = p.get('back');
    if (back) { const kick = kicks.rack * pose.recoil; back.y += kick * 8; back.x -= kick * 2; back.rotation = -kick * 0.07; }
    this.mounts.draw(dt, bodyX, bodyY, kicks.rack * pose.recoil * 8);
    const fist = p.get('armBack');
    if (fist) fist.rotation = cheer * (1.95 + Math.sin(time * 12.8) * 0.2) + breath * 0.012 - slump * 0.14 - hurt * 0.2;

    if (prop) {
      const c = Math.cos(gunTurn), s = Math.sin(gunTurn);
      this.muzzle.x = puppet.x + S * (prop.x + this.barrel.x * c - this.barrel.y * s);
      this.muzzle.y = puppet.y + S * (prop.y + this.barrel.x * s + this.barrel.y * c);
    }
    p.get('glow')?.setAlpha(clamp(0.55 + Math.sin(time * 2.1) * 0.12 + heat * 0.5, 0, 1) * (1 - slump * 0.85));

    const red = hurt > 0.55;
    if (red !== this.tinted) {
      this.tinted = red;
      for (const name of PART_NAMES) {
        const part = p.get(name);
        if (part && name !== 'glow') { if (red) part.setTint(0xff9c8c); else part.clearTint(); }
      }
    }
  }
}
