// @ts-check
import js from '@eslint/js'
import boundaries from 'eslint-plugin-boundaries'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/**
 * Architecture layers (see docs/architecture.md, section 3).
 * Imports may only point downward:
 *   app -> pages -> features -> entities -> shared
 * A slice (one page, feature or entity) is entered only through its index.ts.
 */
const elements = [
  { type: 'app', pattern: 'src/app', partialMatch: false },
  { type: 'pages', pattern: 'src/pages/*', partialMatch: false, capture: ['slice'] },
  { type: 'features', pattern: 'src/features/*', partialMatch: false, capture: ['slice'] },
  { type: 'entities', pattern: 'src/entities/*', partialMatch: false, capture: ['slice'] },
  { type: 'shared', pattern: 'src/shared', partialMatch: false },
  { type: 'mocks', pattern: 'src/mocks', partialMatch: false },
]

/** Same slice: free access to its own internals. */
const sameSlice = (type) => ({
  to: { element: { type, captured: { slice: '{{ from.element.captured.slice }}' } } },
})

/** Another slice: only through its public API (index.ts). */
const publicApiOf = (type) => ({
  to: { element: { type, fileInternalPath: ['index.ts', 'index.tsx'] } },
})

const layerPolicies = [
  {
    // app/main.tsx also starts the mock API, so app may import mocks.
    from: { element: { type: 'app' } },
    allow: [
      { to: { element: { types: ['app', 'shared', 'mocks'] } } },
      publicApiOf('pages'),
      publicApiOf('features'),
      publicApiOf('entities'),
    ],
  },
  {
    from: { element: { type: 'pages' } },
    allow: [
      sameSlice('pages'),
      publicApiOf('features'),
      publicApiOf('entities'),
      { to: { element: { type: 'shared' } } },
    ],
  },
  {
    // Features never import other features: they talk through shared events,
    // RTK Query cache tags, or page composition.
    from: { element: { type: 'features' } },
    allow: [
      sameSlice('features'),
      publicApiOf('entities'),
      { to: { element: { type: 'shared' } } },
    ],
  },
  {
    from: { element: { type: 'entities' } },
    allow: [
      sameSlice('entities'),
      publicApiOf('entities'),
      { to: { element: { type: 'shared' } } },
    ],
  },
  {
    from: { element: { type: 'shared' } },
    allow: [{ to: { element: { type: 'shared' } } }],
  },
  {
    from: { element: { type: 'mocks' } },
    allow: [
      { to: { element: { type: 'mocks' } } },
      publicApiOf('entities'),
      { to: { element: { type: 'shared' } } },
    ],
  },
]

export default defineConfig([
  globalIgnores(['dist', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.d.ts'],
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.app.json' },
      },
      'boundaries/elements': elements,
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: layerPolicies,
          message:
            'Architecture violation: {{ from.element.types.[0] }} may not import this {{ to.element.types.[0] }} module (see docs/architecture.md, section 3).',
        },
      ],
      'boundaries/no-unknown-files': 'error',
    },
  },
])
