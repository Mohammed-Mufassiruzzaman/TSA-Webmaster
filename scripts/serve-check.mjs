// Local check of the built site as the Worker serves it. Nothing here touches a live URL.
//
//   npm run build            (or: npx vite build)
//   node scripts/serve-check.mjs
//
// 1. Confirms the Sonner CSS hash in worker/headers.ts matches node_modules/sonner.
// 2. Starts `wrangler dev` on 127.0.0.1:8787 and checks the headers and statuses of
//    /, a JS asset, a font, /nope (404), a POST (405) and a HEAD request.
// 3. If Playwright is installed (import "playwright", or PLAYWRIGHT_PATH to its index.js),
//    opens every route in headless Chromium with Trusted Types enforced and fails on any
//    CSP or Trusted Types violation, page error, or request to another origin.
//    Without Playwright this step is skipped and the script says so.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { STATIC_SECURITY_HEADERS, SONNER_STYLE_HASH, EMPTY_STYLE_HASH } from '../worker/headers.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const PORT = 8787
const BASE = `http://127.0.0.1:${PORT}`

const failures = []
const fail = (msg) => failures.push(msg)
const log = (msg) => console.log(msg)

// ---- 1. Sonner hash ----------------------------------------------------------
const sonnerSource = readFileSync(join(ROOT, 'node_modules/sonner/dist/index.mjs'), 'utf8')
const literal = sonnerSource.match(/__insertCSS\("((?:[^"\\]|\\.)*)"\)/)
if (!literal) {
  fail('Could not find the __insertCSS text in node_modules/sonner/dist/index.mjs')
} else {
  const css = JSON.parse(`"${literal[1]}"`)
  const hash = `sha256-${createHash('sha256').update(css, 'utf8').digest('base64')}`
  if (hash !== SONNER_STYLE_HASH) fail(`Sonner CSS hash changed: got ${hash}, worker/headers.ts has ${SONNER_STYLE_HASH}`)
  else log(`ok   Sonner style hash matches node_modules (${hash.slice(0, 20)}...)`)
}
const emptyHash = `sha256-${createHash('sha256').update('', 'utf8').digest('base64')}`
if (emptyHash !== EMPTY_STYLE_HASH) fail('EMPTY_STYLE_HASH is not the SHA-256 of the empty string')

// ---- dist must exist ------------------------------------------------------------
if (!existsSync(join(DIST, 'index.html'))) {
  console.error('dist/index.html is missing. Run `npx vite build` first.')
  process.exit(1)
}
const indexHtml = readFileSync(join(DIST, 'index.html'), 'utf8')
const jsPath = indexHtml.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
const fontFile = readdirSync(join(DIST, 'assets')).find((f) => f.endsWith('.woff2'))
const fontPath = fontFile ? `/assets/${fontFile}` : null
if (!jsPath || !fontPath) fail('dist/ has no JS asset or no font to check')

// ---- 2. wrangler dev -------------------------------------------------------------
const wrangler = spawn('npx', ['wrangler', 'dev', '--port', String(PORT), '--ip', '127.0.0.1'], {
  cwd: ROOT,
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
  stdio: ['ignore', 'pipe', 'pipe'],
  // Own process group, so stop() can end npx, wrangler and workerd together.
  detached: true,
})
let wranglerLog = ''
wrangler.stdout.on('data', (d) => (wranglerLog += d))
wrangler.stderr.on('data', (d) => (wranglerLog += d))

async function waitForServer(timeoutMs = 90_000) {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    try {
      await fetch(`${BASE}/`, { redirect: 'manual' })
      return true
    } catch {
      await new Promise((r) => setTimeout(r, 500))
    }
  }
  return false
}

const stop = () => {
  if (wrangler.killed || wrangler.exitCode !== null) return
  try {
    process.kill(-wrangler.pid, 'SIGTERM') // the whole group: npx, wrangler and workerd
  } catch {
    wrangler.kill('SIGTERM')
  }
}

async function main() {
  if (!(await waitForServer())) {
    fail(`wrangler dev did not start. Log tail:\n${wranglerLog.slice(-800)}`)
    return
  }

  // Header table: every response must carry every static header with the exact value.
  const expectHeaders = (label, res, extra = {}) => {
    for (const [name, value] of STATIC_SECURITY_HEADERS) {
      const got = res.headers.get(name)
      if (got !== value) fail(`${label}: header ${name} is "${got}", expected "${value}"`)
    }
    for (const [name, value] of Object.entries(extra)) {
      const got = res.headers.get(name)
      if (got !== value) fail(`${label}: header ${name} is "${got}", expected "${value}"`)
    }
    if (!failures.some((f) => f.startsWith(label))) log(`ok   ${label}: all ${STATIC_SECURITY_HEADERS.length} security headers present`)
  }

  const page = await fetch(`${BASE}/`, { headers: { Accept: 'text/html' } })
  if (page.status !== 200) fail(`GET / returned ${page.status}`)
  expectHeaders('GET /', page, { 'Cache-Control': 'no-cache' })
  await page.arrayBuffer()

  if (jsPath) {
    const js = await fetch(`${BASE}${jsPath}`)
    if (js.status !== 200) fail(`GET ${jsPath} returned ${js.status}`)
    expectHeaders(`GET ${jsPath}`, js, { 'Cache-Control': 'public, max-age=31536000, immutable' })
    await js.arrayBuffer()
  }

  if (fontPath) {
    const font = await fetch(`${BASE}${fontPath}`)
    if (font.status !== 200) fail(`GET ${fontPath} returned ${font.status}`)
    expectHeaders(`GET ${fontPath}`, font, { 'Cache-Control': 'public, max-age=31536000, immutable' })
    await font.arrayBuffer()
  }

  const nope = await fetch(`${BASE}/nope`, { headers: { Accept: 'text/html' } })
  if (nope.status !== 404) fail(`GET /nope returned ${nope.status}, expected 404`)
  expectHeaders('GET /nope', nope)
  await nope.arrayBuffer()

  const post = await fetch(`${BASE}/`, { method: 'POST', body: 'x' })
  if (post.status !== 405) fail(`POST / returned ${post.status}, expected 405`)
  if (post.headers.get('allow') !== 'GET, HEAD') fail(`POST / Allow header is "${post.headers.get('allow')}"`)
  expectHeaders('POST /', post)
  await post.arrayBuffer()

  const head = await fetch(`${BASE}/`, { method: 'HEAD' })
  if (head.status !== 200) fail(`HEAD / returned ${head.status}`)
  expectHeaders('HEAD /', head)

  const tooLong = await fetch(`${BASE}/?x=${'a'.repeat(2100)}`)
  if (tooLong.status !== 414) fail(`Request over 2048 characters returned ${tooLong.status}, expected 414`)
  await tooLong.arrayBuffer()

  // Routes: each known route must answer 200, unknown ones 404.
  const routes = [
    ['/', 200],
    ['/learn', 200],
    ['/learn/foundations/what-is-ai', 200],
    ['/learn/foundations/checkpoint', 200],
    ['/learn/toolkit/study-smarter', 200],
    ['/learn/ethics/privacy-and-truth/', 200],
    ['/progress', 200],
    ['/certificate', 200],
    ['/glossary', 200],
    ['/sources', 200],
    ['/learn/foundations', 404],
    ['/learn/foundations/nope', 404],
    ['/nope', 404],
  ]
  for (const [route, want] of routes) {
    const res = await fetch(`${BASE}${route}`, { headers: { Accept: 'text/html' } })
    await res.arrayBuffer()
    if (res.status !== want) fail(`GET ${route} returned ${res.status}, expected ${want}`)
  }
  log(`ok   ${routes.length} route statuses checked`)

  await browserCheck()
}

// ---- 3. Browser check (optional) ---------------------------------------------
async function browserCheck() {
  let playwright
  try {
    playwright = await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright')
  } catch {
    log('skip browser check: Playwright is not installed here (set PLAYWRIGHT_PATH to its index.js to run it)')
    return
  }
  const executablePath = process.env.CHROME_PATH || undefined
  const browser = await playwright.chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] })
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  await context.addInitScript(() => {
    window.__violations = []
    document.addEventListener('securitypolicyviolation', (e) =>
      window.__violations.push(`${e.violatedDirective} blocked=${e.blockedURI} source=${e.sourceFile}:${e.lineNumber}`),
    )
  })
  const page = await context.newPage()
  const pageErrors = []
  const offOrigin = []
  page.on('pageerror', (err) => pageErrors.push(String(err)))
  page.on('request', (req) => {
    if (new URL(req.url()).origin !== BASE) offOrigin.push(req.url())
  })

  const routes = ['/', '/learn', '/learn/foundations/what-is-ai', '/learn/foundations/checkpoint', '/learn/toolkit/ai-tools',
    '/learn/toolkit/checkpoint', '/learn/ethics/bias-and-fairness', '/learn/ethics/checkpoint', '/progress', '/certificate',
    '/glossary', '/sources', '/nope']
  const violations = []
  const blankRoutes = []
  for (const route of routes) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    violations.push(...(await page.evaluate(() => window.__violations.splice(0))).map((v) => `${route}: ${v}`))
    if (route !== '/nope' && (await page.locator('h1').count()) === 0) blankRoutes.push(route)
  }
  // Quick check: the first correct answer of each question, then the XP toast.
  await page.goto(`${BASE}/learn/foundations/what-is-ai`, { waitUntil: 'networkidle' })
  const fieldsets = page.locator('[data-quiz="lesson"] fieldset[data-q]')
  for (let i = 0; i < (await fieldsets.count()); i++) {
    const answer = await fieldsets.nth(i).getAttribute('data-answer')
    await fieldsets.nth(i).locator(`input[value="${answer}"]`).check({ force: true }).catch(() => {})
    await page.waitForTimeout(200)
  }
  await page.waitForTimeout(600)
  violations.push(...(await page.evaluate(() => window.__violations.splice(0))).map((v) => `quick check: ${v}`))
  const toasts = await page.locator('[data-sonner-toast]').count()
  if (toasts === 0) fail('quick check did not show a toast')
  await browser.close()

  if (violations.length) fail(`CSP or Trusted Types violations:\n  ${violations.join('\n  ')}`)
  if (pageErrors.length) fail(`page errors:\n  ${pageErrors.join('\n  ')}`)
  if (offOrigin.length) fail(`requests to another origin:\n  ${offOrigin.join('\n  ')}`)
  if (blankRoutes.length) fail(`routes with no heading (likely a crash): ${blankRoutes.join(', ')}`)
  if (!violations.length && !pageErrors.length && !offOrigin.length && !blankRoutes.length) {
    log(`ok   browser: ${routes.length} routes, 0 CSP or Trusted Types violations, 0 page errors, 0 off-origin requests`)
  }
}

try {
  await main()
} catch (err) {
  fail(`serve-check crashed: ${err.stack || err}`)
} finally {
  stop()
}

if (failures.length) {
  console.error(`\nserve-check failed:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log('\nserve-check passed.')
process.exit(0)
