import babelParser from '@babel/eslint-parser'
import js from '@eslint/js'
import markdown from '@eslint/markdown'
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import prettier from 'eslint-config-prettier'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import ava from 'eslint-plugin-ava'
import cypress from 'eslint-plugin-cypress'
import html from 'eslint-plugin-html'
import { createNodeResolver, flatConfigs as importConfigs } from 'eslint-plugin-import-x'
import nodePlugin from 'eslint-plugin-n'
import promise from 'eslint-plugin-promise'
import react from 'eslint-plugin-react'
import unicorn from 'eslint-plugin-unicorn'
import lodash from 'eslint-plugin-you-dont-need-lodash-underscore'
import globals from 'globals'
import statuses from 'statuses'
import { configs as tsConfigs } from 'typescript-eslint'

const { codes: httpStatusCodes } = statuses

const TS_FILES = ['**/*.cts', '**/*.mts', '**/*.ts', '**/*.tsx']

// `@babel/eslint-parser` does not create a Node.js scope with
// `sourceType: 'commonjs'`, so we use `globalReturn` instead.
const COMMONJS = { sourceType: 'script', parserOptions: { ecmaFeatures: { globalReturn: true } } }
const MODULE = { sourceType: 'module', parserOptions: { ecmaFeatures: { globalReturn: false } } }

const rules = {
  // Those ESLint rules are not enabled by Prettier nor ESLint recommended
  // rules. However, they are still useful
  'array-callback-return': [2, { allowImplicit: true, checkForEach: true }],
  'arrow-body-style': 2,
  'block-scoped-var': 2,
  'class-methods-use-this': 2,
  complexity: [2, { max: 10 }],
  'consistent-this': 2,
  'default-case': 2,
  'default-param-last': 2,
  eqeqeq: [2, 'always', { null: 'ignore' }],
  'func-name-matching': [2, { considerPropertyDescriptor: true }],
  'func-names': [2, 'as-needed'],
  'func-style': 2,
  'id-length': [2, { exceptions: ['t', '_'] }],
  'line-comment-position': 2,
  'max-classes-per-file': 2,
  'max-depth': [2, 2],
  'max-lines': [2, { max: 150, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': [2, { max: 100, skipBlankLines: true, skipComments: true, IIFEs: true }],
  'max-nested-callbacks': [2, 2],
  'max-params': [2, { max: 4 }],
  'max-statements': [2, 15],
  'max-statements-per-line': [2, { max: 2 }],
  'multiline-comment-style': [2, 'separate-lines'],
  'no-bitwise': 2,
  'no-constructor-return': 2,
  'no-else-return': [2, { allowElseIf: false }],
  'no-eval': 2,
  'no-extra-label': 2,
  'no-implicit-coercion': 2,
  'no-implied-eval': 2,
  'no-implicit-globals': [2, { lexicalBindings: true }],
  'no-inline-comments': 2,
  'no-invalid-this': 2,
  'no-label-var': 2,
  'no-lonely-if': 2,
  'no-loop-func': 2,
  'no-magic-numbers': [
    2,
    {
      ignore: [
        ...httpStatusCodes,
        // Common small numbers
        -2,
        -1,
        0,
        1,
        2,
        3,
      ],
      enforceConst: true,
      detectObjects: true,
    },
  ],
  'no-multi-assign': 2,
  'no-negated-condition': 2,
  'no-new-func': 2,
  'no-param-reassign': [
    2,
    {
      props: true,
      ignorePropertyModificationsFor: [
        'error',
        'errorA',
        'req',
        'request',
        'res',
        'response',
        'state',
        'runState',
        'logs',
        'logsArray',
        'currentEnv',
        't',
      ],
    },
  ],
  'no-plusplus': [2, { allowForLoopAfterthoughts: true }],
  'no-promise-executor-return': 2,
  'no-return-assign': [2, 'except-parens'],
  'no-self-compare': 2,
  'no-sequences': 2,
  'no-shadow': 2,
  'no-template-curly-in-string': 2,
  'no-throw-literal': 2,
  'no-underscore-dangle': [2, { enforceInMethodNames: true }],
  'no-undef': [2, { typeof: true }],
  'no-unmodified-loop-condition': 2,
  'no-unreachable-loop': 2,
  'no-unsafe-optional-chaining': [2, { disallowArithmeticOperators: true }],
  'no-unused-expressions': [2, { allowShortCircuit: true, allowTernary: true, allowTaggedTemplates: true }],
  'no-unused-vars': [2, {}],
  'no-use-before-define': [2, { functions: false, classes: false, variables: false }],
  'no-useless-computed-key': [2, { enforceForClassMembers: true }],
  'no-useless-concat': 2,
  'no-var': 2,
  'object-shorthand': 2,
  'operator-assignment': 2,
  'padding-line-between-statements': 2,
  'prefer-arrow-callback': [2, { allowNamedFunctions: true }],
  'prefer-const': [2, { destructuring: 'all' }],
  'prefer-destructuring': 2,
  'prefer-exponentiation-operator': 2,
  'prefer-numeric-literals': 2,
  'prefer-object-spread': 2,
  'prefer-promise-reject-errors': 2,
  'prefer-rest-params': 2,
  'prefer-spread': 2,
  'prefer-template': 2,
  radix: [2, 'as-needed'],
  'require-await': 2,

  // TODO: enable
  // strict: 2,

  // The autofix makes it impossible to use those in debugging
  'ava/no-only-test': 0,
  'ava/no-skip-test': 0,

  '@eslint-community/eslint-comments/no-use': [
    2,
    { allow: ['eslint-disable-next-line', 'eslint-disable', 'eslint-enable'] },
  ],

  'import-x/extensions': [2, 'never', { json: 'always' }],
  'import-x/max-dependencies': [2, { max: 20 }],
  'import-x/newline-after-import': 2,
  'import-x/no-amd': 2,
  'import-x/no-anonymous-default-export': 2,
  'import-x/no-cycle': 2,
  'import-x/no-deprecated': 2,
  'import-x/no-dynamic-require': [2, { esmodule: true }],
  'import-x/no-extraneous-dependencies': 2,
  'import-x/no-mutable-exports': 2,
  'import-x/no-named-default': 2,
  'import-x/no-namespace': 2,
  'import-x/no-unassigned-import': [2, { allow: ['*polyfill*', '**/*polyfill*', 'log-process-errors/**'] }],
  'import-x/no-unresolved': [2, { commonjs: true }],
  'import-x/no-useless-path-segments': [2, { commonjs: true }],
  'import-x/order': [
    2,
    {
      'newlines-between': 'always',
      alphabetize: {
        order: 'asc',
        caseInsensitive: true,
      },
    },
  ],

  'n/no-sync': 2,
  'n/callback-return': 2,
  'n/exports-style': 2,
  'n/global-require': 2,
  'n/no-mixed-requires': 2,
  // TODO: remove once bug in eslint-plugin-node is fixed:
  // https://github.com/mysticatea/eslint-plugin-node/issues/250
  'n/no-unsupported-features/es-syntax': [
    2,
    {
      ignores: ['modules', 'dynamicImport'],
    },
  ],
  // Browser globals should not use `require()`. Non-browser globals should
  'n/prefer-global/console': 2,
  'n/prefer-global/buffer': [2, 'never'],
  'n/prefer-global/process': [2, 'never'],
  'n/prefer-global/url-search-params': 2,
  'n/prefer-global/url': 2,
  'n/prefer-global/text-decoder': 2,
  'n/prefer-global/text-encoder': 2,
  'n/prefer-promises/fs': 2,
  'n/prefer-promises/dns': 2,
  // This does not work well in a monorepo
  'n/hashbang': 0,

  'promise/no-callback-in-promise': 2,
  'promise/no-nesting': 2,
  'promise/no-promise-in-callback': 2,
  'promise/no-return-in-finally': 2,
  'promise/prefer-await-to-callbacks': 2,
  'promise/prefer-await-to-then': 2,
  'promise/valid-params': 2,

  'react/prop-types': 0,

  'unicorn/custom-error-definition': 2,
  'unicorn/no-unused-properties': 2,
  // The additional `non-zero` option is useful for code consistency
  'unicorn/explicit-length-check': [2, { 'non-zero': 'not-equal' }],
  // TODO: harmonize with filename snake_case in other Netlify Dev projects
  'unicorn/filename-case': [2, { case: 'snakeCase', ignore: ['.*.md'] }],

  // Useful rules
  'unicorn/catch-error-name': 2,
  'unicorn/consistent-destructuring': 2,
  'unicorn/consistent-function-scoping': 2,
  'unicorn/empty-brace-spaces': 2,
  'unicorn/error-message': 2,
  'unicorn/escape-case': 2,
  'unicorn/new-for-builtins': 2,
  'unicorn/no-abusive-eslint-disable': 2,
  'unicorn/no-array-method-this-argument': 2,
  'unicorn/prefer-single-call': 2,
  'unicorn/no-await-expression-member': 2,
  'unicorn/no-console-spaces': 2,
  'unicorn/no-document-cookie': 2,
  'unicorn/no-empty-file': 2,
  'unicorn/no-for-loop': 2,
  'unicorn/no-hex-escape': 2,
  'unicorn/no-instanceof-builtins': 2,
  'unicorn/no-invalid-remove-event-listener': 2,
  'unicorn/no-lonely-if': 2,
  'unicorn/no-nested-ternary': 2,
  'unicorn/no-new-array': 2,
  'unicorn/no-new-buffer': 2,
  'unicorn/no-object-as-default-parameter': 2,
  'unicorn/no-static-only-class': 2,
  'unicorn/no-thenable': 2,
  'unicorn/no-this-assignment': 2,
  'unicorn/no-useless-fallback-in-spread': 2,
  'unicorn/no-useless-length-check': 2,
  'unicorn/no-useless-promise-resolve-reject': 2,
  'unicorn/no-useless-spread': 2,
  'unicorn/no-useless-undefined': 2,
  'unicorn/no-zero-fractions': 2,
  'unicorn/numeric-separators-style': 2,
  'unicorn/prefer-add-event-listener': 2,
  'unicorn/prefer-array-find': 2,
  'unicorn/prefer-array-flat': 2,
  'unicorn/prefer-array-flat-map': 2,
  'unicorn/prefer-array-index-of': 2,
  'unicorn/prefer-array-some': 2,
  'unicorn/prefer-code-point': 2,
  'unicorn/prefer-date-now': 2,
  'unicorn/prefer-default-parameters': 2,
  'unicorn/prefer-dom-node-append': 2,
  'unicorn/dom-node-dataset': 2,
  'unicorn/prefer-dom-node-remove': 2,
  'unicorn/prefer-dom-node-text-content': 2,
  'unicorn/prefer-export-from': 2,
  'unicorn/prefer-includes': 2,
  'unicorn/consistent-json-file-read': 2,
  'unicorn/prefer-keyboard-event-key': 2,
  'unicorn/prefer-math-trunc': 2,
  'unicorn/prefer-modern-dom-apis': 2,
  'unicorn/prefer-negative-index': 2,
  'unicorn/prefer-number-properties': 2,
  'unicorn/prefer-optional-catch-binding': 2,
  'unicorn/prefer-prototype-methods': 2,
  'unicorn/prefer-query-selector': 2,
  'unicorn/prefer-reflect-apply': 2,
  'unicorn/prefer-regexp-test': 2,
  'unicorn/prefer-set-has': 2,
  'unicorn/prefer-spread': 2,
  'unicorn/prefer-string-slice': 2,
  'unicorn/prefer-string-starts-ends-with': 2,
  'unicorn/prefer-string-trim-start-end': 2,
  'unicorn/prefer-switch': 2,
  'unicorn/prefer-ternary': 2,
  'unicorn/prefer-type-error': 2,
  'unicorn/relative-url-style': 2,
  'unicorn/require-array-join-separator': 2,
  'unicorn/require-number-to-fixed-digits-argument': 2,
  'unicorn/template-indent': 1,
  'unicorn/throw-new-error': 2,
}

const settings = {
  'import-x/parsers': {
    '@typescript-eslint/parser': ['.cts', '.mts', '.ts', '.tsx'],
  },
  'import-x/resolver-next': [
    createNodeResolver({
      extensions: ['.cjs', '.mjs', '.js', '.jsx', '.d.ts', '.cts', '.mts', '.ts', '.tsx'],
    }),
    createTypeScriptImportResolver({ alwaysTryTypes: true }),
  ],
  node: {
    tryExtensions: ['.cjs', '.mjs', '.js', '.cts', '.mts', '.ts', '.d.ts'],
  },
  react: {
    version: '16.13.1',
  },
}

const presets = [
  js.configs.recommended,
  comments.recommended,
  nodePlugin.configs['flat/recommended'],
  importConfigs.recommended,
  promise.configs['flat/recommended'],
  ava.configs['flat/recommended'],
  react.configs.flat.recommended,
  { name: 'netlify/lodash', plugins: { 'you-dont-need-lodash-underscore': lodash }, rules: lodash.configs.all.rules },
  ...markdown.configs.processor,
  prettier,
]

const overrides = [
  {
    name: 'netlify/tests',
    files: ['**/tests.{cjs,mjs,js}', '**/tests/**/*.{cjs,mjs,js}'],
    rules: {
      'max-lines': 0,
      'n/no-unpublished-require': 0,
      'n/no-missing-require': 0,
    },
  },
  {
    name: 'netlify/dotfiles',
    files: ['**/.*.{cjs,mjs,js}', '**/eslint.config.{cjs,mjs,js}'],
    rules: {
      'max-lines': 0,
      'no-magic-numbers': 0,
      'n/no-unpublished-require': 0,
      'n/no-unpublished-import': 0,
    },
  },
  {
    name: 'netlify/scripts',
    files: ['scripts/**/*.{cjs,mjs,js}'],
    rules: {
      'n/no-unpublished-require': 0,
    },
  },
  {
    // **/*.md/** references code blocks inside markdown files
    name: 'netlify/markdown-code-blocks',
    files: ['**/*.md/**'],
    rules: {
      'no-undef': 0,
      'no-unused-vars': 0,

      // Inline comments making code samples vertically shorter are useful
      'line-comment-position': 0,
      'no-inline-comments': 0,

      // Using literal numbers is simpler in documentation examples
      'no-magic-numbers': 0,

      'import-x/no-unresolved': 0,
      'n/no-missing-require': 0,
      'n/no-missing-import': 0,

      // code blocks in markdown files have autogenerated file names
      'unicorn/filename-case': 0,

      // Documentation might import dependencies not in package.json
      'n/no-unpublished-require': 0,
      'n/no-extraneous-require': 0,
      'n/no-extraneous-import': 0,
      'import-x/no-extraneous-dependencies': 0,
    },
  },
  // TypeScript-specific settings.
  ...[...tsConfigs.recommended, importConfigs.typescript].map((config) => ({
    ...config,
    files: TS_FILES,
  })),
  // React
  {
    name: 'netlify/react',
    files: ['**/*.jsx', '**/*.tsx'],
    languageOptions: {
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true, globalReturn: false },
      },
      globals: globals.browser,
    },
    rules: {
      'n/no-unsupported-features/es-syntax': 0,
      'unicorn/filename-case': 0,
    },
  },
  // HTML files
  {
    name: 'netlify/html',
    files: ['**/*.html'],
    plugins: { html },
    languageOptions: {
      globals: globals.browser,
    },
  },
  // Cypress test files
  {
    name: 'netlify/cypress',
    files: ['cypress/**/*.{cjs,mjs,js}'],
    plugins: cypress.configs.globals.plugins,
    languageOptions: {
      ...MODULE,
      globals: cypress.configs.globals.languageOptions.globals,
    },
  },
]

const getBase = (sourceOptions) => ({
  name: 'netlify/base',
  plugins: { unicorn },
  languageOptions: {
    parser: babelParser,
    ecmaVersion: 'latest',
    sourceType: sourceOptions.sourceType,
    parserOptions: {
      ...sourceOptions.parserOptions,
      requireConfigFile: false,
    },
    globals: {
      ...globals.es2021,
      ...globals.node,
      document: 'readonly',
      navigator: 'readonly',
      window: 'readonly',
    },
  },
  linterOptions: {
    reportUnusedDisableDirectives: 'warn',
  },
  settings,
  rules,
})

// Configuration for packages using CommonJS, except in `*.mjs` files.
const recommended = [
  ...presets,
  getBase(COMMONJS),
  {
    name: 'netlify/mjs',
    files: ['**/*.mjs'],
    languageOptions: MODULE,
    rules: {
      'import-x/extensions': [2, 'always'],
    },
  },
  ...overrides,
]

// Configuration for packages using pure ES modules, except in `*.cjs` files.
const esm = [
  ...presets,
  getBase(MODULE),
  {
    name: 'netlify/esm',
    rules: {
      'import-x/extensions': [2, 'ignorePackages'],
    },
  },
  {
    name: 'netlify/cjs',
    files: ['**/*.cjs'],
    languageOptions: COMMONJS,
  },
  ...overrides,
]

export const configs = { recommended, esm }
