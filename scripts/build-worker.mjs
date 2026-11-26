// Bundles worker/index.ts into dist/_worker.js, the Pages advanced-mode Worker.
// Run after `vite build` (npm run build does this). It writes one ES module with no
// external imports and no source map, and it is not minified so that it can be read.
import { build } from 'esbuild'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

await build({
  absWorkingDir: ROOT,
  entryPoints: ['worker/index.ts'],
  outfile: 'dist/_worker.js',
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  sourcemap: false,
  minify: false,
  logLevel: 'info',
})
console.log('wrote dist/_worker.js')
