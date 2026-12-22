// Publishes dist/ to the gh-pages branch. Run through `npm run deploy`, which runs every check first.
// Uses its own index and never touches your working files or the current branch.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const git = (args, env = {}) => execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, ...env } }).trim();

if (!existsSync('dist/index.html')) throw new Error('dist/ is missing. Use npm run deploy.');
if (git(['status', '--porcelain'])) throw new Error('Commit your changes first, so the live build matches a commit.');
if (git(['branch', '--show-current']) !== 'main') throw new Error('Deploy from main only.');

const source = git(['rev-parse', '--short', 'HEAD']);
writeFileSync('dist/.nojekyll', '');
writeFileSync('dist/version.txt', `${source}\n`);

const temp = mkdtempSync(join(tmpdir(), 'prismwatch-'));
try {
  const env = { GIT_INDEX_FILE: join(temp, 'index') };
  git(['--work-tree', resolve('dist'), 'add', '--all', '--force', '.'], env);
  const tree = git(['write-tree'], env);
  git(['fetch', '--quiet', 'origin']);
  let parent = [];
  try {
    parent = ['-p', git(['rev-parse', '--verify', '--quiet', 'refs/remotes/origin/gh-pages'])];
  } catch {
    // First publish: there is no earlier version.
  }
  const commit = git(['commit-tree', tree, ...parent, '-m', `Publish ${source}`]);
  git(['push', '--quiet', 'origin', `${commit}:refs/heads/gh-pages`]);
  console.log(`Published ${source}`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
