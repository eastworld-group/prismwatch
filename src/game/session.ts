import type { Command, CommandBody, CreateSim, GameUi, GameView, RenderFrame, Replay, RunConfig, RunResult, Sim, SimEvent, Speed, UiActions } from '../contracts';
import { FixedClock } from '../render/clock';
import { outfit, power } from '../meta/config';
import { BattleLog, recordRun, reopenRun, type HistoryRun, type HistorySnapshot } from '../meta/history';
import { loadSave, type Box } from '../meta/save';
import { REPLAY_VERSION } from '../meta/run';

// Access localStorage only inside guarded Box calls, including the property lookup.
const device: Box = { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };

export interface SessionOptions {
  readonly storage?: Box;
  readonly createSim: CreateSim;
  readonly newRun: () => RunConfig;
  /** Read at the start of every run, since the player can change them in the menu. */
  readonly settings: () => { readonly speed: Speed };
  /** Called once when a run is won or lost. */
  readonly onResult: (result: RunResult) => void;
  readonly onLeave: () => void;
  /** Includes the initial wave during construction. Ignore snapshots while showing Home. */
  readonly onSnapshot?: (run: HistorySnapshot | null) => void;
  /** Every frame, for sound. The events are borrowed. */
  readonly onFrame?: (frame: RenderFrame) => void;
  readonly onSettings?: (settings: { speed: Speed }) => void;
}

/**
 * Joins the pure sim, the clock, the player's input, the picture and the menus.
 * Nothing else in the game talks across those borders.
 */
export class Session {
  private sim!: Sim;
  private log!: BattleLog;
  private gear!: Pick<HistoryRun, 'side' | 'form' | 'build' | 'power'>;
  private readonly storage: Box;
  private readonly clock = new FixedClock();
  private speed: Speed = 1;
  private paused = false;
  private seq = 0;
  private commands: Command[] = [];
  private readonly events: SimEvent[] = [];
  private resultShown = false;
  private left = false;
  private restoring: Sim | null = null;
  private view: (GameView & { wake?(): void }) | null = null;
  private ui: GameUi | null = null;

  constructor(private readonly options: SessionOptions) {
    this.storage = options.storage ?? device;
    this.begin();
  }

  readonly actions: UiActions = {
    send: (body) => {
      if (this.restoring || this.left) return;
      if (body.kind === 'speed') return this.actions.setSpeed(body.speed);
      this.send(body);
    },
    setSpeed: (speed) => {
      if (this.restoring || this.left || speed === this.speed) return;
      this.speed = speed;
      this.send({ kind: 'speed', speed });
      this.saved();
    },
    setPaused: (paused) => {
      if (this.restoring || this.left) return;
      this.paused = paused;
      this.clock.reset();
      if (paused) this.snapshot();
      this.view?.wake?.();
    },
    restart: () => {
      // Home constructs an idle session at tick zero before the first Play.
      if (!this.left && !this.resultShown && this.state.tick > 0) this.remember();
      this.begin();
      this.view?.reset();
      this.ui?.reset();
      this.view?.wake?.();
    },
    leave: () => {
      if (this.left) return;
      this.restoring = null;
      this.paused = true;
      this.clock.reset();
      // The run waits. It ends only when it is won, lost, or a new one begins.
      const hash = this.snapshot();
      if (!this.resultShown) this.remember(undefined, hash ?? this.hash);
      this.left = true;
      this.options.onLeave();
    },
  };

  attach(view: GameView, ui: GameUi): void {
    this.view = view;
    this.ui = ui;
    view.onFrame = (seconds) => this.frame(seconds);
  }

  /** Everything needed to play this run again exactly. */
  replay(): Replay {
    return { version: 1, config: this.sim.state.config, commands: [...this.commands] };
  }

  get state() {
    return this.sim.state;
  }

  get hash(): number {
    return this.sim.hash();
  }

  private launchGear(run?: HistorySnapshot) {
    const save = loadSave(this.storage);
    const { form, side, build } = run?.outfit ?? outfit(save);
    this.gear = { form, side, build, power: run?.startingPower ?? power(save) };
  }

  private remember(result?: RunResult, waiting?: number) {
    const { config, wave, enemies, boss } = this.state;
    const { taken, seconds } = this.log;
    const at = !config.endless && boss && !boss.mini ? enemies.id.indexOf(boss.id) : -1;
    const bossLeft = result ? result.bossLeft ?? null : at < 0 ? null : enemies.hp[at]! / enemies.maxHp[at]!;
    recordRun(this.storage, { ...this.gear, stage: config.stage, endless: config.endless, robot: config.robot,
      main: config.loadout[0]!, won: !!result?.won, left: !result, wave, bossLeft, seconds, speed: this.speed,
      taken, passed: this.log.passedAtExit(this.state),
      hurtBy: result?.hurtBy, damageByWeapon: result?.damageByWeapon }, waiting);
  }

  private snapshot(): number | undefined {
    const { tick, wave, config, phase } = this.state;
    if (!this.options.onSnapshot || phase === 'won' || phase === 'lost') return;
    const hash = this.hash;
    this.options.onSnapshot({ version: REPLAY_VERSION, config, tick, wave, hash, startingPower: this.gear.power, commands: [...this.commands] });
    return hash;
  }

  async resume(run: HistorySnapshot): Promise<boolean> {
    if (this.restoring || run.version !== REPLAY_VERSION || !Number.isSafeInteger(run.tick) || run.tick < 0) return false;
    let sim: Sim;
    try { sim = this.options.createSim(run.config); } catch { return false; }
    this.restoring = sim;
    try {
      const { state } = sim, discarded: SimEvent[] = [];
      const log = new BattleLog();
      let speed: Speed = 1, index = 0;
      let deadline = performance.now() + 10;
      while (state.tick < run.tick || index < run.commands.length) {
        if (performance.now() >= deadline) {
          await new Promise(resolve => setTimeout(resolve, 0));
          if (this.restoring !== sim) return false;
          deadline = performance.now() + 10;
        }
        const command = run.commands[index];
        if (command && command.tick === state.tick) {
          const draft = state.phase === 'draft';
          sim.send(command);
          index++;
          if (command.kind === 'speed') speed = command.speed;
          // Draft actions apply immediately. Combat inputs at the saved tick stay queued.
          if (!draft) continue;
        } else if (state.phase !== 'combat' || state.tick >= run.tick || (command && command.tick < state.tick)) {
          return false;
        }
        log.step(state, speed, command);
        sim.step();
        sim.drainEvents(discarded);
        discarded.length = 0;
      }
      if (state.tick !== run.tick || state.wave !== run.wave || sim.result() || sim.hash() !== run.hash) return false;
      this.launchGear(run);
      this.log = log;
      reopenRun(this.storage, run.hash);
      this.sim = sim;
      this.commands = [...run.commands];
      this.seq = (this.commands.at(-1)?.seq ?? -1) + 1;
      this.speed = speed;
      this.paused = true;
      this.left = false;
      this.resultShown = false;
      this.events.length = 0;
      this.clock.reset();
    } catch { return false; }
    finally { if (this.restoring === sim) this.restoring = null; }
    this.view?.reset();
    this.ui?.reset();
    return true;
  }

  private begin(): void {
    this.left = false;
    this.restoring = null;
    ({ speed: this.speed } = this.options.settings());
    this.sim = this.options.createSim(this.options.newRun());
    this.launchGear();
    this.log = new BattleLog();
    this.commands = [];
    this.seq = 0;
    this.events.length = 0;
    this.paused = false;
    this.resultShown = false;
    this.clock.reset();
    this.send({ kind: 'speed', speed: this.speed });
    // The robot always fights by itself. A finger on the sky turns the gun for a moment.
    this.send({ kind: 'auto-aim', enabled: true });
    this.snapshot();
  }

  private saved(): void {
    this.options.onSettings?.({ speed: this.speed });
  }

  private send(body: CommandBody): void {
    // The next step runs the tick shown now, so that is the one a command belongs to.
    const command: Command = { ...body, tick: this.sim.state.tick, seq: this.seq++ };
    this.commands.push(command);
    this.sim.send(command);
    // A draft choice must show at once, not on the next due tick.
    if (this.sim.state.phase === 'draft') { this.stepOnce(command); this.view?.wake?.(); }
  }

  /** False ends the frame here: a draft has opened, or a boss begins to warn and the rest must run at x1. */
  private stepOnce(command?: Command): boolean {
    const { state } = this.sim, { wave, phase } = state, warned = !!state.boss?.attack;
    this.log.step(state, this.speed, command);
    this.sim.step();
    this.sim.drainEvents(this.events);
    if (state.wave !== wave || phase === 'draft' || state.phase === 'draft') this.snapshot();
    return state.phase === 'combat' && (warned || !state.boss?.attack);
  }

  private frame(seconds: number): RenderFrame {
    const state = this.sim.state;
    if (this.restoring) return { state, alpha: 1, events: [], speed: this.speed, paused: true };
    if (!this.paused && state.phase === 'combat') {
      // A boss warning needs a human answer, so it always runs at x1.
      this.clock.speed = state.boss?.attack ? 1 : this.speed;
      this.clock.advance(seconds, () => this.stepOnce());
    } else this.clock.reset();

    this.ui?.update(state, { speed: this.speed, paused: this.paused, fps: this.view?.fps ?? 0 });
    const result = !this.resultShown && (state.phase === 'won' || state.phase === 'lost') && this.sim.result();
    if (result) {
      this.resultShown = true;
      this.options.onSnapshot?.(null);
      this.options.onResult(result);
      this.remember(result);
    }
    const frame: RenderFrame = { state, alpha: state.phase === 'combat' && !this.paused ? this.clock.alpha : 1, events: this.takeEvents(), speed: this.speed, paused: this.paused };
    this.options.onFrame?.(frame);
    return frame;
  }

  /** Hands over this frame's events. The array is reused, so the view must not keep it. */
  private readonly handed: SimEvent[] = [];
  private takeEvents(): readonly SimEvent[] {
    this.handed.length = 0;
    for (const e of this.events) this.handed.push(e);
    this.events.length = 0;
    return this.handed;
  }
}
