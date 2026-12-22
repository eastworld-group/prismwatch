# Task: all sound, made in code

**You own:** `src/audio/**`, `dev-audio.html`. Implement `createAudio(): GameAudio` from `src/contracts/meta.ts` in `src/audio/index.ts` with plain Web Audio. No files, no libraries.

- **Effects:** missile launch, rocket launch, laser hum that rises with `ramp`, cryo shimmer, flame, rail crack, lightning, gravity thud, hits (few and quiet), explosions in 3 sizes, enemy death, elite death, core, base hit, barrier hit and break, Target Lock start, hum and end, skill (one per robot), wave start, card choice open, pick, fusion (the best sound in the game), boss start, warning (urgent, the same for every boss), stopped, not stopped, boss death, win, loss, and each `UiSound`.
- **Crowds:** at x4 hundreds of events can arrive in a frame. Group them: at most 3 new voices per kind per 50 ms, 28 voices in all, louder or fatter instead of more. Slight random pitch. Steal the oldest quiet voice. Clean up every node.
- **Music:** generated, moody and driving, original. Layers: a calm menu loop; battle adds pulse and bass, then arpeggio and drums as waves and danger rise; bosses change key and tempo. It must not tire after 30 minutes: vary bars from a seed. Fades, never jumps. Schedule ahead with the audio clock so a busy main thread does not break it.
- Master limiter, separate sound and music volume, music ducks under fusion, warnings and boss death. Everything pleasant on a phone speaker, so no important sound lives below 150 Hz.
- iPhone rules: start only in `unlock()` from a tap, resume after an interruption, suspend when hidden. If Web Audio is missing, everything quietly does nothing.
- `dev-audio.html`: a button for every effect, scenes and an x4 stress button with a voice counter.

**Tests:** grouping and voice limits with a fake context. Render each effect and 60 s of each music scene through `OfflineAudioContext` in Chromium with Playwright: none silent, none clipping (peak under 0.98), no NaN. Say plainly that nobody has listened to it.

**Done when** types, lint and tests pass. Keep it under 25 KB of source if you can.
