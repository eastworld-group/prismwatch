import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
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
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const hash = createHash('sha256');
        const files = Object.values(bundle).filter((f) => !f.fileName.endsWith('.map'));
        for (const f of files) hash.update(f.fileName).update(f.type === 'chunk' ? f.code : f.source);
        for (const name of PUBLIC) hash.update(readFileSync(join('public', name)));
        const template = readFileSync('tools/sw.template.js', 'utf8');
        hash.update(template);
        const urls = [...files.map((f) => f.fileName), ...PUBLIC].filter((name) => name !== 'index.html').map((name) => base + name);
        this.emitFile({
          type: 'asset', fileName: 'sw.js',
          source: template.replace('__VERSION__', JSON.stringify(hash.digest('hex').slice(0, 12))).replace('__FILES__', JSON.stringify([base, ...urls])).replace('__BASE__', JSON.stringify(base)),
        });
      },
    },
  };
}
