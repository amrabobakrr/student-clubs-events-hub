import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['**/node_modules/**', 'client/dist/**', 'server/data.json', 'coverage/**'] },
  js.configs.recommended,
  {
    files: ['server/**/*.js'],
    languageOptions: { globals: globals.node },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] }
  },
  {
    files: ['client/src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    // Core ESLint does not count JSX component references as variable use.
    rules: { 'no-unused-vars': 'off' }
  }
];
