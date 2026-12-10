import js from '@eslint/js';
import globals from 'globals';

export default [
  // Replaces .eslintignore: third-party files kept in the source tree.
  { ignores: ['resources/assets/scripts/jquery-*.min.js', 'resources/assets/scripts/chat-genesys-gui-customization.js'] },
  js.configs.recommended,
  {
    files: ['resources/assets/scripts/**/*.{js,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.jquery, wp: 'readonly' },
    },
    rules: {
      quotes: ['error', 'single'],
      'comma-dangle': [
        'error',
        {
          arrays: 'always-multiline',
          objects: 'always-multiline',
          imports: 'always-multiline',
          exports: 'always-multiline',
          functions: 'ignore',
        },
      ],
    },
  },
  // Provided by PHP via wp_localize_script() (resources/event-acf-preview.php).
  {
    files: ['resources/assets/scripts/event-preview-autosave.js'],
    languageOptions: { globals: { EventPreviewAutosave: 'readonly' } },
  },
  { files: ['**/*.cjs'], languageOptions: { sourceType: 'commonjs' } },
  // Config files in the theme root run in Node.
  { files: ['*.mjs'], languageOptions: { globals: globals.node } },
];
