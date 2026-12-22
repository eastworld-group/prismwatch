import type { Command, CommandBody, CreateSim, GameUi, GameView, RenderFrame, Replay, RunConfig, RunResult, Sim, SimEvent, Speed, UiActions } from '../contracts';
import { FixedClock } from '../render/clock';

export interface SessionOptions {
  readonly createSim: CreateSim;
  readonly newRun: () => RunConfig;
  /** Read at the start of every run, since the player can change them in the menu. */
  readonly settings: () => { readonly speed: Speed; readonly autoLock: boolean };
  /** Called once when a run is won or lost. */
  readonly onResult: (result: RunResult) => void;
  readonly onLeave: () => void;
  /** Every frame, for sound. The events are borrowed. */
  readonly onFrame?: (frame: RenderFrame) => void;
  readonly onSettings?: (settings: { speed: Speed; autoLock: boolean }) => void;
}

/**
 * Joins the pure sim, the clock, the player's input, the picture and the menus.
 * Nothing else in the game talks across those borders.
 */
export class Session {
  private sim!: Sim;
  private readonly clock = new FixedClock();
  private speed: Speed = 1;
  private autoLock = false;
  private paused = false;
  private fingerDown = false;
  private seq = 0;
  private commands: Command[] = [];
  private readonly events: SimEvent[] = [];
  private resultShown = false;
  private view: GameView | null = null;
  private ui: GameUi | null = null;

  constructor(private readonly options: SessionOptions) {
    this.begin();
  }

  readonly actions: UiActions = {
    send: (body) => {
      this.send(body);
      if (body.kind === 'auto-focus') { this.autoLock = body.enabled; this.saved(); }
    },
    setSpeed: (speed) => { this.speed = speed; this.saved(); },
    setPaused: (paused) => { this.paused = paused; this.clock.reset(); },
    restart: () => {
      this.begin();
      this.view?.reset();
      this.ui?.reset();
    },
    leave: () => { this.actions.setPaused(true); this.options.onLeave(); },
  };

  attach(view: GameView, ui: GameUi): void {
    this.view = view;
    this.ui = ui;
    view.onAim = (kind, x, y) => this.aim(kind, x, y);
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

  private begin(): void {
    ({ speed: this.speed, autoLock: this.autoLock } = this.options.settings());
    this.sim = this.options.createSim(this.options.newRun());
    this.commands = [];
    this.seq = 0;
    this.events.length = 0;
    this.paused = false;
    this.fingerDown = false;
    this.resultShown = false;
    this.clock.reset();
    if (this.autoLock) this.send({ kind: 'auto-focus', enabled: true });
  }

  private saved(): void {
    this.options.onSettings?.({ speed: this.speed, autoLock: this.autoLock });
  }

  private send(body: CommandBody): void {
    // The next step runs the tick shown now, so that is the one a command belongs to.
    const command: Command = { ...body, tick: this.sim.state.tick, seq: this.seq++ };
    this.commands.push(command);
    this.sim.send(command);
    // A draft choice must show at once, not on the next due tick.
    if (this.sim.state.phase === 'draft') this.stepOnce();
  }

  private aim(kind: 'start' | 'move' | 'end', x: number, y: number): void {
    if (kind === 'end') {
      if (this.fingerDown) this.send({ kind: 'focus-end' });
      this.fingerDown = false;
      return;
    }
    if (this.sim.state.phase !== 'combat' || this.paused) return;
    // A finger held through a draft must lift and press again.
    if (kind === 'start') this.fingerDown = true;
    if (this.fingerDown) this.send({ kind: kind === 'start' ? 'focus-start' : 'focus-aim', x: Math.round(x), y: Math.round(y) });
  }

  private stepOnce(): boolean {
    const before = this.sim.state.phase;
    this.sim.step();
    this.sim.drainEvents(this.events);
    if (before === 'combat' && this.sim.state.phase === 'draft') this.fingerDown = false;
    return this.sim.state.phase === 'combat';
  }

  private frame(seconds: number): RenderFrame {
    const state = this.sim.state;
    if (!this.paused && state.phase === 'combat') {
      // Aiming by hand at x4 is too fast to follow, so the clock drops to x1 while a finger holds the beam.
      const byHand = this.fingerDown && state.focus.active && !state.focus.byAuto;
      // A boss warning does the same: it needs a human answer.
      this.clock.speed = byHand || state.boss?.attack ? 1 : this.speed;
      this.clock.advance(seconds, () => this.stepOnce());
    } else this.clock.reset();

    this.ui?.update(state, { speed: this.speed, paused: this.paused, fps: this.view?.fps ?? 0 });
    const result = this.sim.result();
    if (result && !this.resultShown) {
      this.resultShown = true;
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
