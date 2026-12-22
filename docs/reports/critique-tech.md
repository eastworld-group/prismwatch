# Prismwatch — Technical red-team review

**Verdict:** The architecture is viable, but Phase 2 can pass while the game remains unplayable at x4 on an iPhone. Move real-device performance, replay verification and graphics stress testing forward from Phase 5.

Phone performance and stability remain **unverified**. This is a read-only plan and dependency review.

## Top 10 risks, ranked by severity

### 1. Critical — The x4 timing model is wrong

x4 requires **240 simulation ticks per second**. At 40 FPS that means six ticks per frame, at 90 Hz an average of 2.67, and at 120 Hz two. Unlimited catch-up creates a spiral of death. [Background tabs suspend animation callbacks](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).

**Mitigation:** Accumulate unsmoothed elapsed time multiplied by speed. Cap catch-up at eight ticks per frame initially, discard excess debt with telemetry, degrade effects first, and pause/reset the accumulator on visibility changes. Never enlarge a tick.

### 2. Critical — Seeded randomness cannot guarantee determinism

[ECMAScript](https://tc39.es/ecma262/multipage/numbers-and-dates.html) permits implementation-dependent approximations for `sin`, `exp` and [exponentiation](https://tc39.es/ecma262/multipage/ecmascript-data-types-and-values.html). Tiny differences can change targeting, deaths and subsequent RNG consumption between Node and Safari.

**Mitigation:** Use bounded fixed-point integers, committed lookup tables, explicit rounding, deterministic RNG and entity-ID tie-breaking. Compare canonical state hashes across engines.

### 3. Critical — The speed-equivalence gate is underspecified

A 500 ms Focus hold spans 30 ticks at x1 and 120 at x4. A draft opening during a six-tick batch could allow five unintended combat ticks.

**Mitigation:** Stamp commands with their target tick and sequence number. Quantize aim coordinates. Stop stepping immediately on draft entry and process choices at the frozen tick. Replay identical command logs at every speed. Keep the 400 ms tap guard in real time.

### 4. High — Desktop averages conceal phone overload

The 0.5 ms desktop average excludes rendering, garbage collection and thermal throttling. Naive projectile collision checks could reach 57.6 million candidate pairs per second at x4.

**Mitigation:** Introduce a uniform spatial grid and deterministic projectile overflow rules. Benchmark sustained combined simulation and rendering on actual phones during Phase 2.

### 5. High — Save durability is overstated

[iOS Home Screen apps have separate storage](https://developer.apple.com/videos/play/wwdc2023/10120/) from Safari. [WebKit can evict storage](https://webkit.org/blog/14403/updates-to-storage-policy/). Installing after playing could appear to erase progress.

**Mitigation:** Use versioned transactional IndexedDB saves, commit permanent rewards immediately, retain the previous valid snapshot, request persistent storage and explicitly support export/import during installation.

### 6. High — Glow and SVG textures can exhaust graphics memory

A 412×915 canvas at DPR 3 consumes roughly 13 MiB per RGBA8 surface. Multiple glow passes, layered characters and rasterization buffers multiply that cost. [WebGL context restoration invalidates GPU resources](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextrestored_event).

**Mitigation:** Initially cap DPR at 2, use half-resolution glow, atlas reusable parts, budget texture bytes and test forced context loss with reconstruction from retained assets.

### 7. High — The sim/render boundary lacks ownership rules

Per-tick object snapshots invite garbage collection. Reusing pooled slots can interpolate dead enemies into newly spawned ones. Rendering only the final tick loses intermediate events.

**Mitigation:** Keep simulation-owned typed arrays, previous/current positions, stable IDs and a reusable event buffer drained after every tick. Interpolate matching IDs only.

### 8. High — Offline updates cannot guarantee next-launch replacement

A new [service worker can remain waiting](https://web.dev/articles/service-worker-lifecycle) while an old client survives. Root-relative URLs also break project deployments.

**Mitigation:** Derive worker registration, scope, manifest, icons and precache URLs from [Vite’s repository base](https://vite.dev/guide/static-deploy.html). Stage complete versioned caches, activate between runs and reload once. Test two successive deployments offline and online.

### 9. High — iOS can interrupt the primary control

Focus competes with scrolling and long-press callouts. Audio needs [gesture activation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices). Safari lacks [vibration support](https://caniuse.com/vibration).

**Mitigation:** Apply `touch-action:none` and `-webkit-touch-callout:none` to gameplay, capture pointers, handle cancellation, unlock audio on first interaction, respect [safe-area insets](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) and hide unsupported settings.

### 10. High — Swarm integration and Phaser maturity

The installed Phaser 4.3.0 is pinned, but its [recent rendering changes](https://phaser.io/download/release/v4.3.0/changelog) warrant regression tests. Its default timestep smooths deltas. Phase 2 assigns nobody explicit ownership of scheduling and input integration. Untracked worker files can escape ordinary diff review.

**Mitigation:** Make the lead own the runtime adapter and integration suite. Review uncommitted and untracked files explicitly, isolate worker caches and rerun acceptance checks against merged `main`.

## Proposed TypeScript contract

```typescript
type Tick = number;
type EntityId = number;
type Fixed = number; // Integer, scale 1024

interface Pool {
  count: number;
  id: Uint32Array;
  kind: Uint16Array;
  x: Int32Array;
  y: Int32Array;
  prevX: Int32Array;
  prevY: Int32Array;
  hp: Int32Array;
}

interface SimState {
  tick: Tick;
  rng: Uint32Array;
  nextId: EntityId;
  phase: "combat" | "draft" | "ended";
  wave: number;
  enemies: Pool;
  shots: Pool;
  focusTicks: number;
  cooldownTicks: number;
  autoFocus: boolean;
  offers: Uint16Array;
}

type Command = {
  tick: Tick;
  seq: number;
} & (
  | { kind: "aim"; x: Fixed; y: Fixed }
  | { kind: "focus"; held: boolean }
  | { kind: "auto"; enabled: boolean }
  | { kind: "pick" | "ban"; card: number }
  | { kind: "reroll" | "skill" }
);

interface EventBuffer {
  count: number;
  tick: Uint32Array;
  kind: Uint8Array; // Hit, death, draft, etc.
  source: Uint32Array;
  target: Uint32Array;
  value: Int32Array;
  x: Int32Array;
  y: Int32Array;
}

interface RenderFrame {
  state: Readonly<SimState>;
  alpha: number;
  events: Readonly<EventBuffer>;
}
```

Speed belongs to the scheduler. Renderer access is borrowed and read-only by convention. TypeScript’s shallow `Readonly` cannot prevent typed-array mutation.

## Phase 2 measurements

| Measurement | Proposed acceptance gate |
|---|---|
| Sustained throughput | 240 ticks/s at x4, excluding pauses |
| Frame pacing | Record p50/p95/p99 frame and tick times, dropped debt and longest stall |
| Thermal stability | 30-minute stress run on a named mid-range phone and iPhone |
| Determinism | Zero replay hash mismatches across Node, Safari, Chromium and all speeds |
| Rendering | Track draw calls, allocations, texture bytes, peak entities and event overflow |
| Lifecycle | Test backgrounding, interrupted Focus, context loss and installed-app relaunch |
| Bot evidence | Paired seeds, confidence intervals and predefined minimum Focus improvement |

Add synthetic 100–500 ms stalls and 60/90/120 Hz callback schedules to automated tests. **FPS alone cannot certify x4.**
