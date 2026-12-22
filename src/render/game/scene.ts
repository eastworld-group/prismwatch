import Phaser from 'phaser';
import type { CharacterArt } from '../../contracts/art';
import type { SimEvent } from '../../contracts/events';
import { FIELD_H, FIELD_W } from '../../contracts/ids';
import type { Phase } from '../../contracts/sim';
import type { RenderFrame } from '../../contracts/view';
import { TUNING } from '../../data/tuning';
import { makeAtlas, type Atlas } from './atlas';
import { Beams } from './beams';
import { OVERSCAN, paintCity } from './city';
import { Effects } from './effects';
import { BLOOD, Enemies, type EnemyView } from './enemies';
import { Banner, DamageNumbers } from './numbers';
import { AMBER, clamp, GREEN, type Layers, LIGHT, RED, WHITE } from './paint';
import { QuadLayer } from './quads';
import { Robot, STAND } from './robot';
import { Shots } from './shots';

const ATLAS = 'battle-atlas', CITY = 'battle-city';
/** How long the picture is held when an elite dies. */
const HIT_STOP = 0.06;
const HIT_STOP_GAP = 0.5;
const FIREWORKS = [RED, GREEN, 0x5ab8ff, AMBER];

export interface BattleHooks {
  /** Asks for the state to draw. Called once per screen frame, also while the picture is held. */
  frame(seconds: number): RenderFrame | null;
  ready(): void;
  failed(error: unknown): void;
}

/** Draws one battle. It reads the frame it is given and keeps only what it needs to look alive. */
export class BattleScene extends Phaser.Scene {
  private layers!: Record<keyof Layers, QuadLayer>;
  private atlas!: Atlas;
  private enemies!: Enemies;
  private shots!: Shots;
  private effects!: Effects;
  private beams!: Beams;
  private numbers!: DamageNumbers;
  private banner!: Banner;
  private robot!: Robot;
  private running = false;

  /** Seconds the picture has been alive. Stops while paused or held. */
  private clock = 0;
  /** How fast the run really goes, in ticks per tick of x1. It sets how busy the picture may be. */
  private pace = 1;
  private lastTick = -1;
  private hold = 0;
  private sinceHold = 9;
  private waiting: SimEvent[] = [];
  private eliteDied = false;
  private shake = 0;
  private alarm = 0;
  private wall = 0;
  private wash = 0;
  private washTint = WHITE;
  private next = 0;

  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  constructor(private readonly art: CharacterArt, private readonly ratio: number, private readonly hooks: BattleHooks) {
    super('battle');
  }

  create(): void {
    this.cameras.main.setOrigin(0).setZoom(this.ratio);
    paintCity(this, CITY, this.ratio);
    this.add.image(-OVERSCAN, -OVERSCAN, CITY).setOrigin(0).setScale(1 / this.ratio).setDepth(0);
    this.atlas = makeAtlas(this, ATLAS, this.ratio);
    const layer = (capacity: number, depth: number, light: boolean) => new QuadLayer(this, ATLAS, capacity, depth, light);
    this.layers = {
      under: layer(1400, 1, true), bodies: layer(2600, 2, false), trails: layer(6200, 3, true), shots: layer(800, 4, false),
      fx: layer(1200, 5, true), marks: layer(1400, 7, false), screen: layer(12, 8, true),
    };
    const { atlas, layers } = this;
    this.enemies = new Enemies(atlas, layers);
    this.shots = new Shots(atlas, layers);
    this.effects = new Effects(atlas, layers.fx, layers.bodies);
    this.beams = new Beams(atlas, layers, this.effects);
    this.numbers = new DamageNumbers(atlas, layers.marks);
    this.banner = new Banner(atlas, layers.marks);
    Robot.load(this, this.art, this.ratio).then((robot) => {
      this.robot = robot;
      this.running = true;
      this.hooks.ready();
    }).catch((error: unknown) => this.hooks.failed(error));
  }

  reset(): void {
    if (!this.running) return;
    for (const part of [this.enemies, this.shots, this.effects, this.beams, this.numbers, this.banner, this.robot]) part.clear();
    this.waiting.length = 0;
    this.hold = this.shake = this.alarm = this.wash = this.wall = 0;
    this.sinceHold = 9;
    this.lastTick = -1;
    this.eliteDied = false;
  }

  /** Quads drawn in the last frame, for the test page. */
  get quads(): number {
    return Object.values(this.layers).reduce((sum, l) => sum + l.used, 0);
  }

  override update(): void {
    if (!this.running) return;
    // Raw: Phaser's smoothed delta would make game time drift.
    const seconds = this.game.loop.rawDelta / 1000, frame = this.hooks.frame(seconds);
    // The picture never leaps, even if the tab slept.
    const dt = frame?.paused ? 0 : Math.min(seconds, 0.05);
    if (this.hold > 0 && frame && !frame.paused) {
      this.hold -= dt;
      // The run goes on underneath. Its events wait, and the array they came in is not ours to keep.
      for (const e of frame.events) this.waiting.push(e);
      if (this.hold > 0) return;
    }
    this.sinceHold += dt;
    this.clock += dt;
    for (const l of Object.values(this.layers)) l.clear();
    if (!frame) {
      this.enemies.clear(); this.shots.clear();
      this.effects.draw(dt);
      this.robot.draw(this.clock, dt, null, 0, 'combat');
      return;
    }
    this.measure(frame, seconds);
    this.effects.beginFrame(this.pace);
    for (const e of this.waiting) this.read(e, frame);
    this.waiting.length = 0;
    for (const e of frame.events) this.read(e, frame);
    this.paint(frame, dt);
    if (this.eliteDied && this.pace < 1.5 && this.sinceHold > HIT_STOP_GAP) { this.hold = HIT_STOP; this.sinceHold = 0; }
    this.eliteDied = false;
  }

  /** `frame.speed` is what the player chose. The run can go slower than that, for example while aiming by hand. */
  private measure({ state, speed, paused }: RenderFrame, seconds: number): void {
    const ran = state.tick - this.lastTick;
    if (this.lastTick < 0 || ran < 0) this.pace = speed;
    else if (!paused && state.phase === 'combat' && seconds > 0) this.pace += (Math.min(4, ran / (seconds * 60)) - this.pace) * 0.15;
    this.lastTick = state.tick;
  }

  private jolt(force: number): void {
    if (this.calm.matches) return;
    this.shake = Math.min(1, this.shake + force * (this.pace > 3 ? 0.4 : this.pace > 1.5 ? 0.7 : 1));
  }

  private read(e: SimEvent, { state }: RenderFrame): void {
    const { effects } = this;
    switch (e.kind) {
      case 'hit': {
        const v = this.enemies.find(e.target), tint = LIGHT[e.colour] ?? WHITE;
        if (v) v.flash = 1;
        effects.hit(e.x, e.y, tint, e.focused);
        this.numbers.hit(e.target, e.x, e.y - (v?.size ?? 12), e.amount, e.focused, e.armoured, this.pace);
        break;
      }
      case 'splash':
        effects.splash(e.x, e.y, e.radius, LIGHT[e.colour] ?? WHITE);
        if (e.radius > 90) this.jolt(0.12);
        break;
      case 'death': {
        const v = this.enemies.find(e.id);
        if (!v || v.dead) { effects.burst(e.x, e.y, 6, 200, 0.3, 4, AMBER); break; }
        v.dead = true;
        effects.death(e.x, e.y, v.size, v.elite, v.body, this.enemies.scaleOf(v), v.turn, BLOOD[v.shape] ?? AMBER);
        if (v.elite) { this.eliteDied = true; this.jolt(0.55); }
        break;
      }
      case 'fire':
        if (e.weapon === 'lance-laser' || e.weapon === 'cryo-beam') this.robot.shoot();
        else this.robot.launch(e.weapon === 'siege-rocket');
        break;
      case 'base-hit': {
        const force = clamp(e.amount / Math.max(1, state.maxHp) * 6, 0.15, 1);
        this.alarm = Math.min(1, Math.max(this.alarm, 0.45 + force * 0.55));
        this.wall = 1;
        this.robot.flinch(force);
        this.jolt(0.3 + force * 0.5);
        break;
      }
      case 'fusion': {
        const tint = LIGHT[e.colour] ?? WHITE, calm = this.calm.matches;
        this.wash = 1; this.washTint = tint;
        effects.pop(this.atlas.shock, STAND.x, STAND.y - 130, 0.6, calm ? 2.4 : 11, 0.8, tint, 1, 0.2);
        effects.pop(this.atlas.glow, STAND.x, STAND.y - 130, 2, calm ? 3 : 7, 0.7, tint, 1, 0.15);
        effects.burst(STAND.x, STAND.y - 130, 40, 900, 0.7, 7, tint);
        break;
      }
      case 'wave-start':
        this.banner.show(e.wave);
        break;
      case 'focus':
        if (e.state === 'ready') effects.pop(this.atlas.flare, this.robot.muzzle.x, this.robot.muzzle.y, 0.4, 1.1, 0.3, 0xbfe4ff, 1, 0.3);
        break;
      default:
        break;
    }
  }

  private paint(frame: RenderFrame, dt: number): void {
    const { state } = frame, { layers, atlas, effects, robot } = this;
    // Animation in the field runs on game time, so a frozen run looks frozen.
    const field = (state.tick + frame.alpha) / 60;
    // Things that happen 4 times as often must also be over sooner.
    const quick = dt * (this.pace < 1.5 ? 1 : this.pace < 3 ? 1.3 : 1.7);

    this.barrier(state.hp / (state.maxHp || 1), dt);
    this.beams.cone(state.focus, this.clock, dt);
    this.enemies.draw(state.enemies, frame.alpha, field, quick, this.leaving, this.pace < 1.5 ? 0.9 : 0.6);
    this.shots.draw(state.projectiles, frame.alpha, quick, this.launched);
    if (state.phase === 'combat') this.beams.draw(state.weapons, this.enemies, robot.muzzle, this.clock, dt);
    else { this.beams.target = 0; this.beams.heat = 0; }
    this.aftermath(state.phase, dt);
    effects.draw(quick);
    this.numbers.draw(quick);
    // The banner waits behind a card choice, so it is not missed.
    if (state.phase === 'combat') this.banner.draw(quick);

    const { gun } = TUNING, look = this.enemies.find(this.beams.target);
    const at = state.focus.active ? state.focus : look;
    robot.draw(this.clock, dt, at ? Math.atan2(at.x - gun.x, gun.y - at.y) : null, state.focus.active ? Math.max(0.7, this.beams.heat) : this.beams.heat, state.phase);

    const calm = this.calm.matches;
    if (this.alarm > 0) {
      const a = this.alarm * this.alarm;
      if (!calm) layers.screen.sprite(atlas.edge, FIELD_W / 2, FIELD_H / 2, (FIELD_W + 30) / atlas.edge.w, (FIELD_H + 30) / atlas.edge.h, 0, 0xff2a1c, a * 0.95);
      this.alarm = Math.max(0, this.alarm - dt * 1.6);
    }
    if (this.wash > 0) {
      const a = this.wash * this.wash;
      if (!calm) {
        layers.screen.sprite(atlas.solid, FIELD_W / 2, FIELD_H / 2, (FIELD_W + 60) / 8, (FIELD_H + 60) / 8, 0, this.washTint, a * 0.62);
        layers.screen.sprite(atlas.edge, FIELD_W / 2, FIELD_H / 2, (FIELD_W + 30) / atlas.edge.w, (FIELD_H + 30) / atlas.edge.h, 0, this.washTint, this.wash * 0.7);
      }
      this.wash = Math.max(0, this.wash - dt * 1.5);
    }
    this.shake = calm ? 0 : Math.max(0, this.shake - dt * 2.6);
    const reach = this.shake * this.shake * 13, t = this.clock;
    this.cameras.main.setScroll(reach * Math.sin(t * 71), reach * Math.sin(t * 89 + 2));
  }

  /** The line enemies must not cross. It reddens as the base weakens and flares when it is hit. */
  private barrier(health: number, dt: number): void {
    // A beaten base has no power left.
    if (health <= 0) return;
    const { under } = this.layers, { soft } = this.atlas, y = TUNING.baseLine, weak = health < 0.3;
    const tint = weak ? RED : health < 0.6 ? AMBER : 0x55d0d8;
    const glow = 0.3 + (weak ? 0.2 + 0.2 * Math.sin(this.clock * 7) : 0) + this.wall * 0.7;
    under.line(soft, -20, y, FIELD_W + 20, y, 22 + this.wall * 40, 22 + this.wall * 40, this.wall > 0.3 ? RED : tint, glow, glow);
    under.line(soft, -20, y, FIELD_W + 20, y, 3, 3, this.wall > 0.3 ? 0xffd0c4 : tint, 0.4 + glow, 0.4 + glow);
    this.wall = Math.max(0, this.wall - dt * 3.2);
  }

  /** Fireworks after a win, smoke from the robot after a loss. */
  private aftermath(phase: Phase, dt: number): void {
    if (phase !== 'won' && phase !== 'lost') { this.next = 0.25; return; }
    this.next -= dt;
    if (this.next > 0) return;
    this.next = phase === 'won' ? 0.42 : 0.3;
    if (phase === 'won') this.effects.firework(70 + Math.random() * 400, 120 + Math.random() * 380, FIREWORKS[Math.floor(Math.random() * FIREWORKS.length)]!);
    else this.effects.puff(STAND.x + (Math.random() - 0.5) * 110, STAND.y - 190);
  }

  /** An enemy that is gone without being destroyed, low on the screen, has hit the wall. */
  private readonly leaving = (v: EnemyView): void => {
    if (v.y > TUNING.baseLine - 70) this.effects.breach(v.x, TUNING.baseLine, v.size, RED);
  };

  private readonly launched = (x: number, y: number, kind: number): void => {
    // Only what leaves the racks. Small missiles are born in the sky.
    if (y > TUNING.gun.y - 40) this.effects.launch(x, y, kind === 2, kind === 2 ? RED : GREEN);
  };
}
