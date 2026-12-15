/*
 * Copyright (c) 2016-2026 Broadcom. All Rights Reserved.
 * The term "Broadcom" refers to Broadcom Inc. and/or its subsidiaries.
 * This software is released under MIT license.
 * The full license information can be found in LICENSE in the root directory of this project.
 */

const js = require('@eslint/js');
const globals = require('globals');
const { globalIgnores } = require('eslint/config');
const json = require('@eslint/json').default;

// TypeScript
const tsParser = require('@typescript-eslint/parser');
const tsPlugin = require('@typescript-eslint/eslint-plugin');

// Plugins
const importPlugin = require('eslint-plugin-import-x');
const unusedImports = require('eslint-plugin-unused-imports');
const decoratorPosition = require('eslint-plugin-decorator-position');
const licenseHeader = require('eslint-plugin-license-header');
const angularPlugin = require('@angular-eslint/eslint-plugin');
const angularTemplatePlugin = require('@angular-eslint/eslint-plugin-template');
const angularTemplateParser = require('@angular-eslint/template-parser');
// eslint-plugin-storybook ships as ESM with a default export; `require` of it yields the module namespace.
const storybookPluginModule = require('eslint-plugin-storybook');
const storybookPlugin = storybookPluginModule.default ?? storybookPluginModule;
// Your custom rules plugin (kept as-is)
const ngClarityRules = require('eslint-plugin-ng-clarity-eslint-rules');

// Local member ordering config (kept as-is)
const memberOrderingConfig = require('./.eslintrc-member-ordering');

// Every @Component declares changeDetection (Angular 22 defaults to OnPush).
const EXPLICIT_CHANGE_DETECTION = {
  selector:
    "Decorator > CallExpression:matches([callee.name='Component'], [callee.property.name='Component']):not(:has(Property:matches([key.name='changeDetection'], [key.value='changeDetection'])))",
  message: 'Declare changeDetection explicitly in @Component.',
};

// The library ships no style attributes or <style> elements in its templates and markup strings (icon shapes): a
// Content-Security-Policy without 'unsafe-inline' blocks them. Style bindings ([style.width.px]) are applied through the
// CSSOM and are allowed; [attr.style], a host style attribute and setAttribute('style', ...) are not.
const NO_INLINE_STYLES_MESSAGE =
  'Use a class instead of inline styles: a Content-Security-Policy without unsafe-inline blocks them.';
const INLINE_STYLE_MARKUP = '/\\sstyle=|<style[\\s>]|\\[attr\\.style\\]/i';
const NO_INLINE_STYLES = [
  `Literal[value=${INLINE_STYLE_MARKUP}]`,
  `TemplateElement[value.raw=${INLINE_STYLE_MARKUP}]`,
  "Property[key.name='host'] > ObjectExpression > Property:matches([key.name=/^style$/i], [key.value=/^style$/i])",
  "Decorator > CallExpression[callee.name='HostBinding'] > Literal[value=/^attr\\.style$/i]",
  "CallExpression[callee.property.name='setAttribute'] > Literal[value=/^style$/i]",
].map(selector => ({ selector, message: NO_INLINE_STYLES_MESSAGE }));

// The story-file rules of eslint-plugin-storybook's flat/recommended config, at their recommended
// severities.
const storybookRecommendedStoryRules = Object.fromEntries(
  storybookPlugin.configs['flat/recommended']
    .filter(config => config.files?.some(pattern => pattern.includes('*.stories.')))
    .flatMap(config => Object.entries(config.rules ?? {}))
    .filter(([ruleId]) => ruleId.startsWith('storybook/'))
);

// Matches an argTypes key whose value is exactly `{ disable: true }`.
const HIDDEN_ARG_TYPE =
  '[value.properties.length=1][value.properties.0.key.name="disable"][value.properties.0.value.value=true]';

// angular-eslint rules the libraries already follow. Each open migration enables its rule once it is done: prefer-standalone,
// prefer-inject, prefer-on-push-component-change-detection, template/prefer-control-flow (addons) and prefer-signals.
const ANGULAR_RULES = Object.fromEntries(
  [
    'computed-must-return',
    'contextual-decorator',
    'contextual-lifecycle',
    'no-async-lifecycle-method',
    'no-duplicates-in-metadata-arrays',
    'no-empty-lifecycle-method',
    'no-implicit-take-until-destroyed',
    'no-inputs-metadata-property',
    'no-outputs-metadata-property',
    'no-queries-metadata-property',
    'prefer-signal-model',
    'require-lifecycle-on-prototype',
    'use-component-view-encapsulation',
    'use-pipe-transform-interface',
  ].map(rule => [`@angular-eslint/${rule}`, 'error'])
);
const ANGULAR_TEMPLATE_RULES = Object.fromEntries(
  [
    'alt-text',
    'banana-in-box',
    'conditional-complexity',
    'mouse-events-have-key-events',
    'no-autofocus',
    'no-distracting-elements',
    'no-empty-control-flow',
    'no-multi-token-class-key',
    'no-negated-async',
    'no-nested-tags',
    'no-non-null-assertion',
    'no-outerhtml',
    'no-positive-tabindex',
    'prefer-at-else',
    'prefer-at-empty',
    'prefer-built-in-pipes',
    'prefer-let-for-async-pipe',
    'prefer-ngsrc',
    'prefer-style-binding',
    'table-scope',
    'valid-aria',
  ].map(rule => [`@angular-eslint/template/${rule}`, 'error'])
);

// @clr/angular root imports and ClarityModule are deprecated since v19. Shared by every block that sets
// no-restricted-imports, because the last matching block replaces the rule's options.
const NO_CLR_ROOT_IMPORT = {
  name: '@clr/angular',
  message: 'Import from the @clr/angular entry points, e.g. @clr/angular/data/datagrid.',
};

module.exports = [
  // Base JS/recommended + globals
  {
    files: ['**/*.{js,cjs,mjs}'],
    ...js.configs.recommended,
  },

  // Global defaults (apply to all files unless overridden)
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.vitest,
      },
    },
    plugins: {
      'import-x': importPlugin,
      'license-header': licenseHeader,
      json,
    },
    rules: {
      curly: 'error',
      eqeqeq: 'error',
      'no-var': 'error',
      // 'no-irregular-whitespace': ['error', { skipTemplates: true }],
      'license-header/header': ['error', './.license-header.js'],
    },
  },

  // TypeScript files
  {
    files: ['**/*.{ts,mts}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        sourceType: 'module',
        ecmaVersion: 'latest',
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.vitest,
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      'unused-imports': unusedImports,
      'decorator-position': decoratorPosition,
      'ng-clarity-eslint-rules': ngClarityRules,
      'license-header': licenseHeader,
      'import-x': importPlugin,
    },
    rules: {
      // @typescript-eslint
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/member-ordering': ['error', memberOrderingConfig],
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-useless-constructor': 'error',
      '@typescript-eslint/no-require-imports': 'error',
      '@typescript-eslint/parameter-properties': ['error', { prefer: 'parameter-property' }],

      // General
      curly: 'error',
      eqeqeq: 'error',
      'grouped-accessor-pairs': ['error', 'getBeforeSet'],
      'no-irregular-whitespace': ['error', { skipTemplates: true }],

      // import plugin
      'import-x/no-absolute-path': 'error',
      'import-x/no-useless-path-segments': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/order': [
        'error',
        {
          alphabetize: { order: 'asc', caseInsensitive: true },
          groups: [
            ['builtin', 'external'],
            ['parent', 'sibling'],
          ],
          // Sibling (./) imports before parent (../) ones, with no blank line between them.
          pathGroups: [{ pattern: './**', group: 'parent', position: 'before' }],
          distinctGroup: false,
          'newlines-between': 'always',
        },
      ],

      // Sorting (let import-x/order handle grouping; this one only sorts within groups)
      'sort-imports': [
        'error',
        {
          ignoreCase: true,
          ignoreDeclarationSort: true,
        },
      ],

      // Unused imports
      'unused-imports/no-unused-imports': 'error',

      // Decorators
      'decorator-position/decorator-position': 'error',

      // Focused tests must not reach CI.
      'no-restricted-syntax': [
        'error',
        {
          selector: 'MemberExpression[property.name="only"][object.name=/^(it|test|describe|suite)$/]',
          message: 'Remove focused tests before committing.',
        },
      ],

      // Custom rules
      'ng-clarity-eslint-rules/no-parameter-property-this-in-constructor': 'error',

      // License header still applies here (in case TS files are linted standalone)
      'license-header/header': ['error', './.license-header.js'],
    },
  },
  // Website demo files use require('raw-loader!...') for loading code examples as strings
  {
    files: ['projects/website/src/app/documentation/demos/**/*.ts'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },

  // @clr/angular root imports and ClarityModule are deprecated since v19. Import from the entry points instead.
  // The library and addons must not use them either: they ship to consumers and break when the root is removed.
  // Storybook is covered too; its story block below repeats NO_CLR_ROOT_IMPORT.
  // The shared test helper still sets up specs with ClarityModule.
  {
    files: [
      'projects/demo/**/*.ts',
      'projects/website/**/*.ts',
      'projects/angular/**/*.ts',
      'projects/addons/**/*.ts',
      '.storybook/**/*.ts',
      '.storybook/**/*.js',
    ],
    ignores: ['projects/angular/utils/testing/helpers.ts'],
    rules: {
      'no-restricted-imports': ['error', { paths: [NO_CLR_ROOT_IMPORT] }],
    },
  },

  // Specs may assert that a queried element or a test value exists: a wrong assertion fails the test.
  // TODO: turn the rule back on for specs once they assert through a helper that fails with a clear message instead of
  // using `!` (about 1000 places in 120 spec files).
  {
    files: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },

  // Angular 22 makes OnPush the default, so every component declares its strategy explicitly. The Storybook block below
  // repeats the selector because the last matching block replaces the no-restricted-syntax options.
  {
    files: [
      'projects/angular/**/*.ts',
      'projects/addons/**/*.ts',
      'projects/demo/**/*.ts',
      'projects/website/**/*.ts',
      '.storybook/**/*.ts',
    ],
    rules: {
      'no-restricted-syntax': ['error', EXPLICIT_CHANGE_DETECTION],
    },
  },

  {
    files: ['projects/angular/**/*.ts', 'projects/addons/**/*.ts'],
    ignores: ['**/*.spec.ts', 'projects/angular/schematics/**'],
    rules: {
      'no-restricted-syntax': ['error', EXPLICIT_CHANGE_DETECTION, ...NO_INLINE_STYLES],
    },
  },

  // The libraries' Angular code. The processor lints inline templates with the HTML template rules below.
  {
    files: ['projects/angular/**/*.ts', 'projects/addons/**/*.ts'],
    ignores: ['**/*.spec.ts', 'projects/angular/schematics/**'],
    plugins: {
      '@angular-eslint': angularPlugin,
    },
    processor: angularTemplatePlugin.processors['extract-inline-html'],
    rules: ANGULAR_RULES,
  },

  // Storybook story files (see docs/CONTRIBUTING_STORYBOOK.md for the canonical story shape).
  // These are errors: every story file conforms, and the point is to keep it that way.
  {
    files: ['.storybook/**/*.stories.ts'],
    plugins: {
      storybook: storybookPlugin,
    },
    rules: {
      // eslint-plugin-storybook (flat/recommended, story files only)
      ...storybookRecommendedStoryRules,

      // R4: no StoryFn. R9: helper imports go through the @storybook-helpers/* alias.
      // NO_CLR_ROOT_IMPORT is repeated because this block replaces the root import block's options for story files.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            NO_CLR_ROOT_IMPORT,
            {
              name: '@storybook/angular',
              importNames: ['StoryFn'],
              message:
                'StoryFn is banned. Use `StoryObj` for stories and a single meta-level `render` for the template.',
            },
          ],
          patterns: [
            {
              group: ['**/helpers/*', '../helpers/*', './helpers/*'],
              message: 'Import story helpers through the `@storybook-helpers/*` alias.',
            },
          ],
        },
      ],

      // R1: the meta is typed with `satisfies Meta<TArgs>`. Autofixable.
      'storybook/meta-satisfies-type': 'error',

      // R2, R3, R5, R6, R8 (see docs/CONTRIBUTING_STORYBOOK.md). A justified exception is an
      // `// eslint-disable-next-line no-restricted-syntax -- <reason>` comment on the line above.
      'no-restricted-syntax': [
        'error',
        EXPLICIT_CHANGE_DETECTION,
        {
          selector: 'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator:not([id.typeAnnotation])',
          message: 'Annotate story exports with the file-local `Story` type, e.g. `export const Default: Story = {};`.',
        },
        {
          selector: 'ExportNamedDeclaration Property[key.name="render"]',
          message:
            'Declare the one `render` in `meta`. A story-level `render` needs a justified eslint-disable comment.',
        },
        {
          selector: 'Decorator > CallExpression[callee.name="Component"]',
          message: 'No `@Component` in a story file. Move it to a `*.storybook.component.ts` next to the story.',
        },
        {
          // `{ control: { disable: true }, table: { disable: true } }`, in either key order.
          selector: [
            ['control', 'table'],
            ['table', 'control'],
          ]
            .map(keys => keys.map(key => `Property[key.name="${key}"]${HIDDEN_ARG_TYPE}`))
            .map(([first, second]) => `ObjectExpression[properties.length=2] > ${first} ~ ${second}`)
            .join(', '),
          message: "Hide story-only args with `...hideControls('name')` from `@storybook-helpers/arg-types`.",
        },
        {
          selector: 'TemplateElement[value.raw=/<style/], Literal[value=/<style/]',
          message:
            'No inline `<style>` in a story. Use `withStyles(css)` from `@storybook-helpers/decorators`, or `styles:` on a `*.storybook.component.ts`.',
        },
      ],
    },
  },

  // JSON files (keep behavior: disable license header there)
  {
    files: ['**/*.json'],
    ignores: ['**/package-lock.json'],
    language: 'json/json',
    ...json.configs['recommended'],
    rules: {
      ...json.configs['recommended'].rules,
      'license-header/header': 'off',
    },
  },

  // HTML files: Angular templates, and the inline templates of the libraries (see the processor above).
  {
    files: ['**/*.html'],
    languageOptions: {
      parser: angularTemplateParser,
    },
    rules: {
      'license-header/header': 'off',
    },
  },
  {
    files: ['**/*.html'],
    ignores: ['**/*inline-template-*.component.html'],
    plugins: {
      'ng-clarity-eslint-rules': ngClarityRules,
    },
    rules: {
      'ng-clarity-eslint-rules/html-license-header': ['error', './.license-header.html'],
    },
  },
  {
    files: ['projects/angular/**/*.html', 'projects/addons/**/*.html'],
    plugins: {
      '@angular-eslint/template': angularTemplatePlugin,
      'ng-clarity-eslint-rules': ngClarityRules,
    },
    rules: {
      ...ANGULAR_TEMPLATE_RULES,
      '@angular-eslint/template/eqeqeq': ['error', { allowNullOrUndefined: true }],
      // A static class next to a [class] binding is merged by Angular.
      '@angular-eslint/template/no-duplicate-attributes': ['error', { allowStylePrecedenceDuplicates: true }],
      '@angular-eslint/template/no-inline-styles': ['error', { allowNgStyle: true, allowBindToStyle: true }],
      'ng-clarity-eslint-rules/html-no-style-element': ['error', NO_INLINE_STYLES_MESSAGE],
    },
  },
  {
    // The control flow migration is done in @clr/angular only.
    files: ['projects/angular/**/*.html'],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
    },
  },

  globalIgnores([
    '!**/.*',
    '.angular',
    '**/node_modules',
    'coverage',
    'dist',
    '/projects/**/*.api.md',
    '.storybook/preview.js',
    'documentation.json',
    'tests/snapshots/**/*.json',
    // Generated by a local `playwright test` run. Git-ignored, but flat config lints it anyway,
    // so without this `npm run lint` fails for anyone who has run the visual tests.
    'playwright-report',
    'test-results',
  ]),
];
