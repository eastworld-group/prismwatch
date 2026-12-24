import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const PURE = 'src/sim must stay pure: ';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', '.worktrees/**', '.claude/**', 'test-results/**', 'playwright-report/**', 'shots/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.mjs', '**/*.js'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly', Image: 'readonly', document: 'readonly' } },
  },
  {
    files: ['tools/cards/*'],
    languageOptions: { globals: { window: 'readonly', DOMParser: 'readonly', XMLSerializer: 'readonly', Buffer: 'readonly' } },
  },
  {
    files: ['tools/sw.template.js'],
    languageOptions: { globals: { self: 'readonly', caches: 'readonly', crypto: 'readonly', Uint8Array: 'readonly', __PAGE__: 'readonly', fetch: 'readonly', Request: 'readonly', __BASE__: 'readonly', __FIRST__: 'readonly', __FILES__: 'readonly', __LATER__: 'readonly', __VERSION__: 'readonly' } },
  },
  {
    // The key rule of the project: the simulation is pure, seeded and identical in every JS engine.
    // tests/unit/purity.test.ts proves each of these fires.
    files: ['src/sim/**/*.ts', 'src/data/**/*.ts', 'src/contracts/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['phaser', 'phaser/*', 'node:*', 'fs', 'os', 'crypto', 'perf_hooks'], message: PURE + 'no Phaser and no Node.' },
          { regex: '^(\\.\\./)+(render|ui|meta|audio|art)(/|$)', message: PURE + 'no imports from outer layers.' },
        ],
      }],
      'no-restricted-globals': ['error',
        ...['globalThis', 'window', 'self', 'document', 'navigator', 'localStorage', 'indexedDB', 'performance', 'Date', 'Intl', 'Image', 'fetch',
          'setTimeout', 'setInterval', 'queueMicrotask', 'requestAnimationFrame', 'crypto', 'process']
          .map((name) => ({ name, message: PURE + 'no DOM, clock or outside world.' }))],
      'no-restricted-syntax': ['error',
        // An allowlist, because most other Math functions may differ in the last bits between Node (bots) and Safari (phone).
        { selector: "MemberExpression[object.name='Math'][computed=false][property.name!=/^(abs|min|max|floor|ceil|round|trunc|sign|sqrt|imul|fround|clz32|PI)$/]", message: PURE + 'this Math function is random or not bit-exact across engines. Use a data table or a sim helper.' },
        { selector: "MemberExpression[object.name='Math'][computed=true]", message: PURE + 'name the Math function directly.' },
        { selector: ":matches(VariableDeclarator[init.name='Math'], AssignmentExpression[right.name='Math'])", message: PURE + 'do not alias or unpack Math.' },
        { selector: ":matches(BinaryExpression[operator='**'], AssignmentExpression[operator='**='])", message: PURE + '** is not bit-exact across JS engines.' },
        { selector: 'ImportExpression', message: PURE + 'no dynamic imports.' }],
    },
  },
);
