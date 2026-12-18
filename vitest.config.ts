import path from 'path'
import { defineConfig } from 'vitest/config'

// The suite needs the Node that package.json's "engines" names (24). Older ones
// fail in ways that look like code bugs: cactus-host cannot load `node:sqlite`
// or run its .ts files directly, and older ICU prints midnight as "0:30 am".
// A login shell that loads nvm with an old default alias lands here, so say so
// once, plainly, instead of letting a dozen files go red for no visible reason.
const nodeMajor = Number(process.versions.node.split('.')[0])
if (nodeMajor < 24) {
  throw new Error(
    `The test suite needs Node 24 or newer (package.json "engines"); this is Node ${process.versions.node} at ${process.execPath}. ` +
      'Put a newer Node first on PATH (for example /opt/homebrew/bin) and run it again.',
  )
}

// Mirrors the "@/*" -> "./*" path alias from tsconfig.json so tests can import
// application modules by their normal `@/lib/...` specifier.
export default defineConfig({
  test: {
    // Never collect tests out of .claude: agents keep git worktrees of this repo
    // in there, whose copies of the suite resolve `@/...` back to THIS root and
    // then fail on files their own branch has since renamed. They are somebody
    // else's checkout, not this one's source.
    exclude: ['**/node_modules/**', '**/dist/**', '.claude/**', 'cactus-foundation/**', 'wiki/**', 'modules/*/node_modules/**'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
