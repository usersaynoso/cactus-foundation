import coreWebVitals from 'eslint-config-next/core-web-vitals'

/** @type {import('eslint').Linter.Config[]} */
const config = [
  ...coreWebVitals,
  // Written for the Pages Router. From Next 16.5 it also fires on plain anchors
  // that are meant to do a full page load (basket, sign in, file downloads).
  { rules: { '@next/next/no-html-link-for-pages': 'off' } },
  {
    ignores: [
      'lib/modules/**',
      'lib/puck/module-components.ts',
      'lib/puck/module-rsc-components.ts',
      'lib/layout/module-layout-types.ts',
      'lib/setup/module-starter-layouts.ts',
      '.next/**',
      // Vercel's local build output. Gitignored, not project code, and full of
      // minified chunks that trip source-level rules with nothing to fix in them.
      '.vercel/**',
      // Netlify's local build output, for the same reason.
      '.netlify/**',
      'node_modules/**',
      '.claude/**',
      'cactus-foundation/**',
      // Python virtualenvs in the dated scratch folders agents leave in the repo
      // root. Untracked, not project code, and site-packages ships bundled JS.
      '**/.venv/**',
      '**/site-packages/**',
    ],
  },
]

export default config
