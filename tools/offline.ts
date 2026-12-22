import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/** Files copied from public/ that the installed game needs. Vite does not list them in the bundle. */
const PUBLIC = ['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

/** Writes sw.js, which stores the whole build on the phone so the game opens without a connection. */
export function offline(): Plugin {
  let base = '/';
  return {
    name: 'prismwatch-offline',
    apply: 'build',
    configResolved(config) { base = config.base; },
    // After writing, so the page is hashed exactly as it will be served.
    writeBundle({ dir }, bundle) {
      const out = dir ?? 'dist', hash = createHash('sha256');
      const files = [...Object.keys(bundle).filter((name) => name !== 'index.html' && !name.endsWith('.map')), ...PUBLIC];
      const page = readFileSync(join(out, 'index.html')), template = readFileSync('tools/sw.template.js', 'utf8');
      hash.update(page).update(template);
      for (const name of files) hash.update(name).update(readFileSync(join(out, name)));
      const values: Record<string, unknown> = {
        __VERSION__: hash.digest('hex').slice(0, 12), __PAGE__: createHash('sha256').update(page).digest('hex'),
        __FILES__: [base, ...files.map((name) => base + name)], __BASE__: base,
      };
      writeFileSync(join(out, 'sw.js'), template.replace(/__(VERSION|PAGE|FILES|BASE)__/g, (name) => JSON.stringify(values[name])));
    },
  };
}
