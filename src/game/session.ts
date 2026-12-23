import type { Command, CommandBody, CreateSim, GameUi, GameView, RenderFrame, Replay, RunConfig, RunResult, Sim, SimEvent, Speed, UiActions } from '../contracts';
import { FixedClock } from '../render/clock';
import { RUN_BUILD, type StoredRun } from '../meta/run';

export interface SessionOptions {
  readonly createSim: CreateSim;
  readonly newRun: () => RunConfig;
  /** Read at the start of every run, since the player can change them in the menu. */
  readonly settings: () => { readonly speed: Speed; readonly autoAim: boolean };
  /** Called once when a run is won or lost. */
  readonly onResult: (result: RunResult) => void;
  readonly onLeave: () => void;
  /** Includes the initial wave during construction. Ignore snapshots while showing Home. */
  readonly onSnapshot?: (run: StoredRun | null) => void;
  /** Every frame, for sound. The events are borrowed. */
  readonly onFrame?: (frame: RenderFrame) => void;
  readonly onSettings?: (settings: { speed: Speed; autoAim: boolean }) => void;
}

/**
 * Joins the pure sim, the clock, the player's input, the picture and the menus.
 * Nothing else in the game talks across those borders.
 */
export class Session {
  private sim!: Sim;
  private readonly clock = new FixedClock();
  private speed: Speed = 1;
  private autoAim = false;
  private paused = false;
  private seq = 0;
  private commands: Command[] = [];
  private readonly events: SimEvent[] = [];
  private resultShown = false;
  private left = false;
  private restoring: Sim | null = null;
  private view: GameView | null = null;
  private ui: GameUi | null = null;

  constructor(private readonly options: SessionOptions) {
    this.begin();
  }

  readonly actions: UiActions = {
    send: (body) => {
      if (this.restoring || this.left) return;
      if (body.kind === 'speed') return this.actions.setSpeed(body.speed);
      this.send(body);
      if (body.kind === 'auto-aim') { this.autoAim = body.enabled; this.saved(); }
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
    },
    restart: () => {
      this.begin();
      this.view?.reset();
      this.ui?.reset();
    },
    leave: () => {
      this.restoring = null;
      this.paused = true;
      this.clock.reset();
      // The run waits. It ends only when it is won, lost, or a new one begins.
      this.snapshot();
      this.left = true;
      this.options.onLeave();
    },
  };

  attach(view: GameView, ui: GameUi): void {
    this.view = view;
    this.ui = ui;
    // The view reports a new aim only when the player has turned the gun. It stays there by itself.
    view.onAim = (x, y) => { if (!this.restoring && this.sim.state.phase === 'combat' && !this.paused) this.send({ kind: 'aim', x: Math.round(x), y: Math.round(y) }); };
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

  private snapshot(): void {
    const { tick, wave, config, phase } = this.state;
    if (phase === 'won' || phase === 'lost') return;
    this.options.onSnapshot?.({ build: RUN_BUILD, config, tick, wave, hash: this.hash, commands: [...this.commands] });
  }

  async resume(run: StoredRun): Promise<boolean> {
    if (this.restoring || run.build !== RUN_BUILD || !Number.isSafeInteger(run.tick) || run.tick < 0) return false;
    let sim: Sim;
    try { sim = this.options.createSim(run.config); } catch { return false; }
    this.restoring = sim;
    try {
      const { state } = sim, discarded: SimEvent[] = [];
      let speed: Speed = 1, autoAim = false, index = 0;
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
          if (command.kind === 'auto-aim') autoAim = command.enabled;
          // Draft actions apply immediately. Combat inputs at the saved tick stay queued.
          if (!draft) continue;
        } else if (state.phase !== 'combat' || state.tick >= run.tick || (command && command.tick < state.tick)) {
          return false;
        }
        sim.step();
        sim.drainEvents(discarded);
        discarded.length = 0;
      }
      if (state.tick !== run.tick || state.wave !== run.wave || sim.result() || sim.hash() !== run.hash) return false;
      this.sim = sim;
      this.commands = [...run.commands];
      this.seq = (this.commands.at(-1)?.seq ?? -1) + 1;
      this.speed = speed;
      this.autoAim = autoAim;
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
    ({ speed: this.speed, autoAim: this.autoAim } = this.options.settings());
    this.sim = this.options.createSim(this.options.newRun());
    this.commands = [];
    this.seq = 0;
    this.events.length = 0;
    this.paused = false;
    this.resultShown = false;
    this.clock.reset();
    this.send({ kind: 'speed', speed: this.speed });
    if (this.autoAim) this.send({ kind: 'auto-aim', enabled: true });
    this.snapshot();
  }

  private saved(): void {
    this.options.onSettings?.({ speed: this.speed, autoAim: this.autoAim });
  }

  private send(body: CommandBody): void {
    // The next step runs the tick shown now, so that is the one a command belongs to.
    const command: Command = { ...body, tick: this.sim.state.tick, seq: this.seq++ };
    this.commands.push(command);
    this.sim.send(command);
    // A draft choice must show at once, not on the next due tick.
    if (this.sim.state.phase === 'draft') this.stepOnce();
  }

  /** False ends the frame here: a draft has opened, or a boss begins to warn and the rest must run at x1. */
  private stepOnce(): boolean {
    const { state } = this.sim, { wave, phase } = state, warned = !!state.boss?.attack;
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
    const result = this.sim.result();
    if (result && !this.resultShown) {
      this.resultShown = true;
      this.options.onSnapshot?.(null);
      this.options.onResult(result);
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
