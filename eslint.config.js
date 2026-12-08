const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  { ignores: ['dist/', 'coverage/', 'node_modules/'] },
  js.configs.recommended,
  { files: ['**/*.js'], languageOptions: { sourceType: 'commonjs', globals: { ...globals.node } } },
  { files: ['tests/**/*.js'], languageOptions: { globals: { ...globals.jest } } },
  { files: ['public/**/*.js'], languageOptions: { globals: { ...globals.browser } } },
];
