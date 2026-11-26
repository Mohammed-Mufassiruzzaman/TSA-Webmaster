// Copies a component from a shadcn-style registry into src/. Usage:
//   node scripts/pull-registry.mjs <reactbits|kokonutui|watermelon> <Name> [--force]
// Prints the item's dependencies. Restyle the copy by hand to match the rest of the site.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCES = {
  reactbits: (name) => `https://reactbits.dev/r/${name}-TS-TW.json`,
  kokonutui: (name) => `https://kokonutui.com/r/${name}.json`,
  watermelon: (name) => `https://ui.watermelon.sh/r/${name}.json`,
}

const args = process.argv.slice(2)
const force = args.includes('--force')
const [lib, name] = args.filter((a) => !a.startsWith('--'))

if (!lib || !name || !SOURCES[lib]) {
  console.error('Usage: node scripts/pull-registry.mjs <reactbits|kokonutui|watermelon> <Name> [--force]')
  process.exit(2)
}

const url = SOURCES[lib](name)
const res = await fetch(url)
if (!res.ok) {
  console.error(`Could not fetch ${url}: HTTP ${res.status}`)
  process.exit(1)
}
const item = await res.json()
const files = Array.isArray(item.files) ? item.files : []
if (files.length === 0) {
  console.error(`No files in ${url}`)
  process.exit(1)
}

const plans = files.map((file) => {
  const isHook = file.type === 'registry:hook' || item.type === 'registry:hook' || /(^|\/)hooks\//.test(file.path ?? '')
  const dir = isHook ? join(ROOT, 'src', 'hooks') : join(ROOT, 'src', 'components', lib)
  const target = join(dir, basename(file.path ?? file.name ?? `${name}.tsx`))
  const body = String(file.content ?? '')
    .replace(/^\s*(['"])use client\1;?\s*\r?\n/, '')
    .replace(/^\s*(['"])use client\1;?\s*$/m, '')
  const header = `// Adapted from ${lib} (${url}), MIT. Restyled for Unboxed.\n`
  return { target, content: header + body }
})

const clashes = plans.filter((p) => existsSync(p.target)).map((p) => p.target)
if (clashes.length && !force) {
  console.error('Refusing to overwrite existing files (pass --force to replace):')
  clashes.forEach((c) => console.error(`  ${c}`))
  process.exit(1)
}

for (const plan of plans) {
  mkdirSync(dirname(plan.target), { recursive: true })
  writeFileSync(plan.target, plan.content, 'utf8')
  console.log(`Wrote ${plan.target}`)
}

const deps = (label, list) => {
  if (list && Object.keys(list).length) console.log(`${label}: ${Object.keys(list).join(', ')}`)
}
if (Array.isArray(item.registryDependencies) && item.registryDependencies.length) {
  console.log(`registryDependencies: ${item.registryDependencies.join(', ')}`)
}
if (Array.isArray(item.dependencies)) {
  console.log(`dependencies: ${item.dependencies.join(', ') || '(none)'}`)
} else {
  deps('dependencies', item.dependencies)
}
deps('devDependencies', item.devDependencies)
console.log('Reminder: dependencies are not installed. Install only the packages the project already lists, and report any new one.')
