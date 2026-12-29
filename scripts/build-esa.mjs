import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
// Node ESM requires an explicit extension for relative imports.
// eslint-disable-next-line import/extensions
import { prepareEsaExport } from './lib/esa-assets.mjs';

const require = createRequire(import.meta.url);
const nextCli = require.resolve('next/dist/bin/next');
const result = spawnSync(process.execPath, [nextCli, 'build'], {
  env: {
    ...process.env,
    ESA_STATIC_EXPORT: '1',
    NEXT_PUBLIC_ESA_PAGES: '1',
  },
  stdio: 'inherit',
});

if (result.error) {
  throw result.error;
}

if (result.status !== 0) process.exit(result.status ?? 1);

// Next exports to out/ by default, or to the configured custom distDir.
const dist = process.env.NEXT_DIST_DIR?.trim();
prepareEsaExport(dist && dist !== '.next' ? dist : 'out');
