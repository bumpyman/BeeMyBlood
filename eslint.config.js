'use strict';
/*
 * Analyse statique du JavaScript, y compris les scripts écrits dans les pages HTML.
 * Les règles visent les erreurs et les points d'injection, pas la mise en forme : le style du code n'est pas réécrit.
 * Cliquet : les écarts déjà présents sont comptés dans eslint-suppressions.json. Un écart de plus fait échouer le contrôle ;
 * après une correction, « npx eslint . --prune-suppressions » abaisse le compte.
 */
const { scripts } = require('./tests/outils/extraire.js');

const pages = {
  meta: { name: 'scripts-de-page', version: '1' },
  processors: { html: {
    meta: { name: 'scripts-de-page/html', version: '1' },
    supportsAutofix: false,
    preprocess: (texte) => scripts(texte).map((s, i) => ({ text: '\n'.repeat(s.ligne - 1) + s.code, filename: `${i}.js` })),
    postprocess: (listes) => listes.flat(),
  } },
};
const injection = (quoi) => `${quoi} avec un contenu variable : échapper chaque donnée (esc, h) ou passer par bmbNettoyerHtml.`;
const regles = {
  'no-compare-neg-zero': 'error', 'no-cond-assign': ['error', 'except-parens'], 'no-const-assign': 'error', 'no-dupe-args': 'error',
  'no-dupe-class-members': 'error', 'no-dupe-else-if': 'error', 'no-dupe-keys': 'error', 'no-duplicate-case': 'error', 'no-func-assign': 'error',
  'no-import-assign': 'error', 'no-invalid-regexp': 'error', 'no-loss-of-precision': 'error', 'no-obj-calls': 'error', 'no-self-assign': 'error',
  'no-self-compare': 'error', 'no-setter-return': 'error', 'no-sparse-arrays': 'error', 'no-unreachable': 'error', 'no-unsafe-finally': 'error',
  'no-unsafe-negation': 'error', 'no-unmodified-loop-condition': 'error', 'no-constant-condition': ['error', { checkLoops: false }],
  'no-empty-character-class': 'error', 'no-useless-backreference': 'error', 'use-isnan': 'error', 'valid-typeof': 'error', 'getter-return': 'error',
  'array-callback-return': 'error', 'no-eval': 'error', 'no-implied-eval': 'error', 'no-new-func': 'error', 'no-script-url': 'error',
  'no-restricted-syntax': ['error',
    { selector: 'AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]:not([right.type="Literal"])', message: injection('innerHTML') },
    { selector: 'CallExpression[callee.property.name="insertAdjacentHTML"]:not([arguments.1.type="Literal"])', message: injection('insertAdjacentHTML') },
    { selector: 'CallExpression[callee.object.name="document"][callee.property.name=/^write(ln)?$/]', message: injection('document.write') },
  ],
};

module.exports = [
  { ignores: ['node_modules/', '**/obsolete/', '**/pdfjs/', 'beemyblood_project/recherche/', '**/i18n/*.json'] },
  { files: ['**/*.js'], languageOptions: { ecmaVersion: 2024, sourceType: 'script' }, linterOptions: { reportUnusedDisableDirectives: 'error' }, rules: regles },
  { files: ['tests/**/*.js', 'eslint.config.js', '**/outils-i18n/*.js', '**/donor/tools/**/*.js', '**/assets/outils/*.js'], languageOptions: { sourceType: 'commonjs' }, rules: { 'no-restricted-syntax': 'off' } },
  { files: ['beemyblood_project/sites/**/*.html'], plugins: { pages }, processor: 'pages/html' },
];
