import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const PURE = 'src/sim must stay pure: ';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', '.worktrees/**', '.claude/**', 'test-results/**', 'playwright-report/**', 'shots/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.mjs', '**/*.js'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly' } },
  },
  {
    // The key rule of the project: the simulation is pure, seeded and identical in every JS engine.
    files: ['src/sim/**/*.ts', 'src/data/**/*.ts', 'src/contracts/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          { group: ['phaser', 'phaser/*'], message: PURE + 'no Phaser.' },
          { group: ['**/render/**', '**/ui/**', '**/meta/**', '**/audio/**', '**/art/**'], message: PURE + 'no imports from outer layers.' },
        ],
      }],
      'no-restricted-globals': ['error',
        ...['window', 'document', 'navigator', 'localStorage', 'performance', 'Date', 'setTimeout', 'setInterval', 'requestAnimationFrame', 'crypto']
          .map((name) => ({ name, message: PURE + 'no DOM and no clock.' }))],
      'no-restricted-properties': ['error',
        { object: 'Math', property: 'random', message: PURE + 'use the seeded generator.' },
        // These may differ in the last bits between Node (bots) and Safari (phone).
        ...['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'exp', 'log', 'log2', 'log10', 'pow', 'hypot', 'cbrt']
          .map((property) => ({ object: 'Math', property, message: PURE + 'not bit-exact across JS engines; use src/sim/math helpers or a data table.' }))],
      'no-restricted-syntax': ['error', { selector: "BinaryExpression[operator='**']", message: PURE + '** is not bit-exact across JS engines.' }],
    },
  },
);
