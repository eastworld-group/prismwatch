import './ui/page.css';
import { SPEEDS } from './contracts/ids';
import { keeperArt } from './art/registry';
import { toSvg } from './art/svg';

const app = document.querySelector<HTMLElement>('#app')!;
const letter = (i: number) => String.fromCharCode(65 + i);
const wicks = keeperArt.filter((a) => a.name === 'Wick');

app.innerHTML = `
  <h1>Prismwatch</h1>
  <p class="dim">Phase 1 preview. The game comes next.</p>

  <h2>Pick your Wick</h2>
  <p>He is the stubborn old lamplighter you start with. The small pictures show him at game size, and as a plain black shape.</p>
  <div class="duel">${wicks.map((art, i) => `
    <figure>
      <div class="big" role="img" aria-label="Wick ${letter(i)}, large">${toSvg(art)}</div>
      <div class="small"><span role="img" aria-label="Wick ${letter(i)}, game size">${toSvg({ ...art })}</span><span role="img" aria-label="Wick ${letter(i)}, silhouette">${toSvg(art, { silhouette: true })}</span></div>
      <figcaption><strong>Wick ${letter(i)}</strong></figcaption>
    </figure>`).join('')}
  </div>

  <h2>Try the lamp</h2>
  <p>Hold your thumb on the picture and move it to swing the beam. This checks touch and speed on your phone.</p>
  <div class="bar">
    <button id="speed" type="button">Speed x1</button>
    ${wicks.map((_, i) => `<button type="button" data-wick="${i}" aria-pressed="${i === 0}">Wick ${letter(i)}</button>`).join('')}
  </div>
  <div class="stage" id="stage"></div>
  <div class="meter" id="meter"><i></i></div>
  <p class="read dim" id="read">Starting…</p>`;

// Two copies of one drawing on a page would share gradient ids, which some browsers resolve wrongly.
app.querySelectorAll('.small span:first-child svg, .small span:last-child svg').forEach((svg, n) => {
  const ids = [...svg.querySelectorAll('[id]')].map((e) => e.id);
  let html = svg.outerHTML;
  for (const id of ids) html = html.replaceAll(`id="${id}"`, `id="${id}-s${n}"`).replaceAll(`url(#${id})`, `url(#${id}-s${n})`);
  svg.outerHTML = html;
});

const read = document.querySelector<HTMLElement>('#read')!;

const failed = (error: unknown) => {
  read.textContent = `The lamp could not start on this browser: ${error instanceof Error ? error.message : String(error)}`;
};

async function startLamp(): Promise<void> {
  const { startLampTest } = await import('./render/lampTest');
  const stage = document.querySelector<HTMLElement>('#stage')!;
  stage.addEventListener('contextmenu', (e) => e.preventDefault());
  const { scene, game } = startLampTest(stage, wicks);

  const speed = document.querySelector<HTMLButtonElement>('#speed')!;
  speed.addEventListener('click', () => {
    const next = SPEEDS[(SPEEDS.indexOf(scene.clock.speed) + 1) % SPEEDS.length]!;
    scene.clock.speed = next;
    speed.textContent = `Speed x${next}`;
  });
  const choices = [...document.querySelectorAll<HTMLButtonElement>('[data-wick]')];
  for (const button of choices) button.addEventListener('click', () => {
    scene.showWick(Number(button.dataset['wick']));
    for (const b of choices) b.setAttribute('aria-pressed', String(b === button));
  });

  const meter = document.querySelector<HTMLElement>('#meter')!;
  const fill = meter.querySelector('i')!;
  game.events.once('lamp-failed', failed);
  game.events.once('lamp-ready', () => {
    document.documentElement.dataset['ready'] = 'true';
    game.events.on('poststep', () => {
      const s = scene.status();
      fill.style.transform = `scaleX(${s.meter})`;
      meter.classList.toggle('empty', s.empty);
      meter.dataset['aim'] = s.aim.toFixed(3);
    });
    window.setInterval(() => {
      const s = scene.status();
      read.textContent = `${Math.round(s.fps)} frames a second. Game steps: ${Math.round(s.ticksPerSecond)} a second. Skipped: ${s.dropped.toFixed(1)} s.`;
    }, 500);
  });
}

startLamp().catch(failed);
