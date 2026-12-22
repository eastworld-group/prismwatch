import './ui/page.css';
import { SPEEDS } from './contracts/ids';
import { robotArt } from './art/registry';
import { toSvg } from './art/svg';

const app = document.querySelector<HTMLElement>('#app')!;
const letter = (i: number) => String.fromCharCode(65 + i);
const robots = robotArt.filter((a) => a.name === 'Rook');

app.innerHTML = `
  <h1>Prismwatch</h1>
  <p class="dim">Phase 1 preview. The game comes next.</p>

  <h2>Pick your robot</h2>
  <p>This is Rook, the old siege robot you start as. The small pictures show him at game size, and as a plain black shape.</p>
  <div class="duel">${robots.map((art, i) => `
    <figure>
      <div class="big" role="img" aria-label="Robot ${letter(i)}, large">${toSvg(art)}</div>
      <div class="small"><span role="img" aria-label="Robot ${letter(i)}, game size">${toSvg({ ...art })}</span><span role="img" aria-label="Robot ${letter(i)}, silhouette">${toSvg(art, { silhouette: true })}</span></div>
      <figcaption><strong>Robot ${letter(i)}</strong></figcaption>
    </figure>`).join('')}
  </div>

  <h2>Try the missiles</h2>
  <p>Rook fires on his own. Hold your thumb on the sky and move it: missiles and lasers go for whatever you lock. You cannot lose yet, this only checks touch and speed on your phone.</p>
  <div class="bar">
    <button id="speed" type="button">Speed x1</button>
    ${robots.map((_, i) => `<button type="button" data-robot="${i}" aria-pressed="${i === 0}">Robot ${letter(i)}</button>`).join('')}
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
  read.textContent = `The test could not start on this browser: ${error instanceof Error ? error.message : String(error)}`;
};

async function startSky(): Promise<void> {
  const { startSkyTest } = await import('./render/skyTest');
  const stage = document.querySelector<HTMLElement>('#stage')!;
  stage.addEventListener('contextmenu', (e) => e.preventDefault());
  const { scene, game } = startSkyTest(stage, robots);

  const speed = document.querySelector<HTMLButtonElement>('#speed')!;
  speed.addEventListener('click', () => {
    const next = SPEEDS[(SPEEDS.indexOf(scene.clock.speed) + 1) % SPEEDS.length]!;
    scene.clock.speed = next;
    speed.textContent = `Speed x${next}`;
  });
  const choices = [...document.querySelectorAll<HTMLButtonElement>('[data-robot]')];
  for (const button of choices) button.addEventListener('click', () => {
    scene.showRobot(Number(button.dataset['robot']));
    for (const b of choices) b.setAttribute('aria-pressed', String(b === button));
  });

  const meter = document.querySelector<HTMLElement>('#meter')!;
  const fill = meter.querySelector('i')!;
  game.events.once('sky-failed', failed);
  game.events.once('sky-ready', () => {
    document.documentElement.dataset['ready'] = 'true';
    game.events.on('poststep', () => {
      const s = scene.status();
      fill.style.transform = `scaleX(${s.charge})`;
      meter.classList.toggle('empty', s.empty);
      meter.dataset['aim'] = s.aim.toFixed(3);
    });
    window.setInterval(() => {
      const s = scene.status();
      read.textContent = `${s.kills} destroyed. ${Math.round(s.fps)} frames a second. Game steps: ${Math.round(s.ticksPerSecond)} a second. Skipped: ${s.dropped.toFixed(1)} s.`;
    }, 500);
  });
}

startSky().catch(failed);
