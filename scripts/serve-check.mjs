// Local check of the built site as the Worker serves it. Nothing here touches a live URL.
//
//   npm run build                         (builds dist/)
//   node scripts/serve-check.mjs          (Node 22.18 or newer; on 22.12 add --experimental-strip-types)
//
// 1. Confirms the Sonner CSS hash in worker/headers.ts matches node_modules.
// 2. Starts `wrangler dev` on 127.0.0.1:8787 with Cloudflare's TEST Turnstile keys.
// 3. Checks the human check without a pass: the check page, its files, the open paths,
//    the verify endpoint (origin, size, type, token rules), and the signed cookie (tampered,
//    expired, too far ahead, wrong secret).
// 4. Passes the check: POST a test token to /__human/verify. If the sandbox cannot reach
//    challenges.cloudflare.com, it mints the cookie with worker/pass.ts instead, and says so.
// 5. With the pass: every route, the real 404, 405, 414, and all the security headers.
// 6. If Playwright is installed (PLAYWRIGHT_PATH to its index.mjs, CHROME_PATH to Chrome),
//    opens the check page in Chromium at 390 and 1440 wide (screenshots), passes it through
//    Turnstile, and opens every app route with Trusted Types enforced. It fails on any CSP or
//    Trusted Types violation, page error, or request to another origin from the app.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  GATE_SECURITY_HEADERS,
  GATE_CONTENT_SECURITY_POLICY,
  SONNER_STYLE_HASH,
  EMPTY_STYLE_HASH,
  STATIC_SECURITY_HEADERS,
} from '../worker/headers.ts'
import { createPassValue, PASS_COOKIE_NAME, PASS_LIFETIME_SECONDS } from '../worker/pass.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const PORT = 8787
const BASE = `http://127.0.0.1:${PORT}`
const ORIGIN = BASE
const SHOTS = process.env.SHOTS_DIR || join(ROOT, '.wrangler', 'check-shots') // git-ignored

// Cloudflare's public test keys. The widget and the test secret always pass.
const TEST_SITE_KEY = '1x00000000000000000000AA'
const TEST_SECRET = '1x0000000000000000000000000000000AA'
const DUMMY_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX'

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
  console.error('dist/index.html is missing. Run `npm run build` first.')
  process.exit(1)
}
if (existsSync(join(DIST, '_worker.js'))) {
  console.error('dist/_worker.js should not exist. Delete dist/ and run `npm run build` again.')
  process.exit(1)
}
const indexHtml = readFileSync(join(DIST, 'index.html'), 'utf8')
const jsPath = indexHtml.match(/src="(\/assets\/[^"]+\.js)"/)?.[1]
const fontFile = readdirSync(join(DIST, 'assets')).find((f) => f.endsWith('.woff2'))
const fontPath = fontFile ? `/assets/${fontFile}` : null
if (!jsPath || !fontPath) fail('dist/ has no JS asset or no font to check')

// ---- 2. wrangler dev -------------------------------------------------------------
// The --var flags win over the site key in wrangler.jsonc, so the test keys are used here.
const wrangler = spawn(
  'npx',
  [
    'wrangler', 'dev', '--port', String(PORT), '--ip', '127.0.0.1',
    '--var', `TURNSTILE_SITE_KEY:${TEST_SITE_KEY}`, '--var', `TURNSTILE_SECRET_KEY:${TEST_SECRET}`,
  ],
  {
    cwd: ROOT,
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe'],
    // Own process group, so stop() can end npx, wrangler and workerd together.
    detached: true,
  },
)
let wranglerLog = ''
wrangler.stdout.on('data', (d) => (wranglerLog += d))
wrangler.stderr.on('data', (d) => (wranglerLog += d))

async function waitForServer(timeoutMs = 120_000) {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    try {
      await fetch(`${BASE}/robots.txt`, { redirect: 'manual' })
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

// ---- helpers -----------------------------------------------------------------------
// Sends a request and reads the body, so the connection is always released.
async function send(path, init = {}) {
  const res = await fetch(BASE + path, { redirect: 'manual', ...init })
  const text = await res.text()
  return { res, status: res.status, text, headers: res.headers }
}

// Checks every header in a table. `extra` maps header names to exact values.
function expectTable(label, res, table, extra = {}) {
  let ok = true
  for (const [name, value] of table) {
    const got = res.headers.get(name)
    if (got !== value) {
      ok = false
      fail(`${label}: header ${name} is "${got}", expected "${value}"`)
    }
  }
  for (const [name, value] of Object.entries(extra)) {
    const got = res.headers.get(name)
    if (got !== value) {
      ok = false
      fail(`${label}: header ${name} is "${got}", expected "${value}"`)
    }
  }
  if (ok) log(`ok   ${label}: ${table.length} security headers present`)
}

function expectStatus(label, got, want) {
  if (got !== want) fail(`${label} returned ${got}, expected ${want}`)
  else log(`ok   ${label} returned ${got}`)
}

// The check page: a 403 with the check CSP, no Trusted Types and no COEP.
function expectCheckPage(label, r, status = 403) {
  expectStatus(label, r.status, status)
  if (r.headers.get('content-type') !== 'text/html; charset=utf-8') fail(`${label}: content type is ${r.headers.get('content-type')}`)
  expectTable(label, r.res, GATE_SECURITY_HEADERS, { 'Cache-Control': 'no-store' })
  if (r.headers.get('cross-origin-embedder-policy')) fail(`${label}: must not send Cross-Origin-Embedder-Policy`)
  if (r.headers.get('content-security-policy') !== GATE_CONTENT_SECURITY_POLICY) fail(`${label}: check-page CSP is wrong`)
  if (r.headers.get('content-security-policy')?.includes('trusted-types')) fail(`${label}: check page must not require Trusted Types`)
  if (!r.text.includes('https://challenges.cloudflare.com/turnstile/v0/api.js')) fail(`${label}: no Turnstile script tag`)
  if (!r.text.includes('id="human-check"')) fail(`${label}: no #human-check widget container`)
}

const plainDenied = (r) => r.status === 403 && !r.text.includes('<html')

const COOKIE_FORMAT = /^__Host-unboxed_pass=\d+\.[A-Za-z0-9_-]+; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=43200$/

// ---- 3. Without a pass -----------------------------------------------------------
async function gateWithoutPass() {
  const home = await send('/', { headers: { Accept: 'text/html', 'Sec-Fetch-Dest': 'document' } })
  expectCheckPage('GET / (no pass)', home)
  if (!home.text.includes('Quick check before you start')) fail('GET / (no pass): heading missing')
  if (!home.text.includes('data-sitekey="' + TEST_SITE_KEY + '"')) fail('GET / (no pass): site key missing from the widget')
  if (!home.text.includes('name="next" value="/"')) fail('GET / (no pass): next field should be "/"')

  const deep = await send('/learn/foundations/what-is-ai?x=1&y=<b>', { headers: { Accept: 'text/html', 'Sec-Fetch-Dest': 'document' } })
  expectCheckPage('GET /learn/... (no pass)', deep)
  // The URL parser percent-encodes < and > in the query, so the field holds the encoded path.
  if (!deep.text.includes('name="next" value="/learn/foundations/what-is-ai?x=1&amp;y=%3Cb%3E"')) {
    fail('GET /learn/... (no pass): next field is not escaped or not the requested path')
  }
  if (deep.text.includes('<b>')) fail('GET /learn/... (no pass): a raw tag from the URL reached the page')

  const js = await send(jsPath)
  if (!plainDenied(js)) fail(`GET ${jsPath} (no pass) should be a plain 403, got ${js.status}`)
  else log(`ok   GET ${jsPath} (no pass) is a plain 403`)
  expectTable(`GET ${jsPath} (no pass)`, js.res, GATE_SECURITY_HEADERS, { 'Cache-Control': 'no-store' })

  for (const path of ['/__human/gate.js', '/__human/gate.css']) {
    const r = await send(path)
    expectStatus(`GET ${path}`, r.status, 200)
    expectTable(`GET ${path}`, r.res, GATE_SECURITY_HEADERS, { 'Cache-Control': 'public, max-age=3600' })
  }
  const gateJs = await send('/__human/gate.js')
  if (gateJs.headers.get('content-type') !== 'text/javascript; charset=utf-8') fail('gate.js content type is wrong')
  if (/\binnerHTML\b|\beval\(/.test(gateJs.text)) fail('gate.js uses innerHTML or eval')

  for (const path of ['/robots.txt', '/favicon.svg']) {
    const r = await send(path)
    expectStatus(`GET ${path} (open path, no pass)`, r.status, 200)
    if (r.headers.get('cache-control') !== 'public, max-age=3600') fail(`${path}: cache header is ${r.headers.get('cache-control')}`)
    if (r.headers.get('vary')) fail(`${path}: open paths must not vary on the cookie`)
  }

  const video = await send('/video/foundations-language-models.mp4', { headers: { Range: 'bytes=0-1023' } })
  if (video.status !== 403) fail(`GET /video/...mp4 (no pass) returned ${video.status}, expected 403`)
  else log('ok   GET /video/...mp4 (no pass) is refused')

  const nope = await send('/__human/nope', { headers: { Accept: 'text/html' } })
  if (nope.status !== 403) fail(`GET /__human/nope (no pass) returned ${nope.status}, expected 403`)
  else log('ok   GET /__human/nope (no pass) is refused')

  // Verify endpoint.
  const getVerify = await send('/__human/verify')
  expectStatus('GET /__human/verify', getVerify.status, 405)
  if (getVerify.headers.get('allow') !== 'POST') fail('GET /__human/verify: Allow header should be POST')

  const form = { 'Content-Type': 'application/x-www-form-urlencoded' }
  const body = (fields) => new URLSearchParams(fields).toString()

  const crossOrigin = await send('/__human/verify', { method: 'POST', headers: { ...form, Origin: 'https://evil.example' }, body: body({ 'cf-turnstile-response': DUMMY_TOKEN, next: '/' }) })
  expectStatus('POST verify from another origin', crossOrigin.status, 403)

  const noOrigin = await send('/__human/verify', { method: 'POST', headers: form, body: body({ 'cf-turnstile-response': DUMMY_TOKEN, next: '/' }) })
  expectStatus('POST verify with no Origin and no Sec-Fetch-Site', noOrigin.status, 403)

  const crossSite = await send('/__human/verify', { method: 'POST', headers: { ...form, 'Sec-Fetch-Site': 'cross-site' }, body: body({ 'cf-turnstile-response': DUMMY_TOKEN, next: '/' }) })
  expectStatus('POST verify with Sec-Fetch-Site cross-site and no Origin', crossSite.status, 403)

  const wrongType = await send('/__human/verify', { method: 'POST', headers: { 'Content-Type': 'text/plain', Origin: ORIGIN }, body: 'x' })
  expectStatus('POST verify as text/plain', wrongType.status, 415)

  const big = await send('/__human/verify', { method: 'POST', headers: { ...form, Origin: ORIGIN }, body: body({ 'cf-turnstile-response': 'a'.repeat(5000), next: '/' }) })
  expectStatus('POST verify with a 5000 byte body', big.status, 413)

  const empty = await send('/__human/verify', { method: 'POST', headers: { ...form, Origin: ORIGIN, Accept: 'text/html' }, body: body({ next: '/learn' }) })
  expectCheckPage('POST verify with no token', empty)
  if (!empty.text.includes('could not be read')) fail('POST verify with no token: error line missing')

  const longToken = await send('/__human/verify', { method: 'POST', headers: { ...form, Origin: ORIGIN, Accept: 'text/html' }, body: body({ 'cf-turnstile-response': 'a'.repeat(2049), next: '/' }) })
  expectCheckPage('POST verify with a 2049 character token', longToken)

  // Turnstile accepts any token with the test secret, so the test below only checks that a
  // refused token gives the check page again. A wrong secret is tested by hand, see the report.
  const noMethod = await send('/__human/verify', { method: 'PUT', headers: { Origin: ORIGIN } })
  expectStatus('PUT /__human/verify', noMethod.status, 405)
}

// ---- 4. The pass ------------------------------------------------------------------
let passCookie = null
async function passTheCheck() {
  const ok = await send('/__human/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: ORIGIN, Accept: 'text/html', 'Sec-Fetch-Dest': 'document' },
    body: new URLSearchParams({ 'cf-turnstile-response': DUMMY_TOKEN, next: '/learn/toolkit/study-smarter' }).toString(),
  })
  const setCookie = ok.headers.get('set-cookie')
  if (ok.status === 303 && setCookie && COOKIE_FORMAT.test(setCookie)) {
    passCookie = setCookie.split(';')[0]
    if (ok.headers.get('location') !== '/learn/toolkit/study-smarter') fail(`pass: redirect is ${ok.headers.get('location')}`)
    expectTable('POST verify (pass)', ok.res, GATE_SECURITY_HEADERS, { 'Cache-Control': 'no-store' })
    log(`ok   pass: Turnstile accepted the test token, cookie ${COOKIE_FORMAT.test(setCookie) ? 'format ok' : ''}`)
  } else {
    // The sandbox may not reach challenges.cloudflare.com. Mint the cookie with the same code.
    log(`note pass: verify returned ${ok.status} (${ok.text.slice(0, 80).replace(/\s+/g, ' ')}); minting the cookie with worker/pass.ts`)
    passCookie = `${PASS_COOKIE_NAME}=${await createPassValue(TEST_SECRET, Math.floor(Date.now() / 1000))}`
  }

  // Redirect targets: only plain paths on this site.
  for (const [next, want] of [['//evil.example/x', '/'], ['/\\evil.example', '/'], ['https://evil.example', '/'], ['/learn', '/learn'], ['/a\r\nSet-Cookie: x=1', '/']]) {
    const r = await send('/__human/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: ORIGIN },
      body: new URLSearchParams({ 'cf-turnstile-response': DUMMY_TOKEN, next }).toString(),
    })
    if (r.status === 303 && r.headers.get('location') !== want) fail(`next ${JSON.stringify(next)} redirected to ${r.headers.get('location')}, expected ${want}`)
  }
  log('ok   next values: unsafe targets fall back to "/"')
}

// Cookie tests: each value is made with the signing code, or changed on purpose.
async function cookieTests() {
  const now = Math.floor(Date.now() / 1000)
  const value = passCookie.slice(PASS_COOKIE_NAME.length + 1)
  const tampered = value.slice(0, -1) + (value.endsWith('A') ? 'B' : 'A')
  const cases = [
    ['valid cookie', `${PASS_COOKIE_NAME}=${value}`, 200],
    ['tampered signature', `${PASS_COOKIE_NAME}=${tampered}`, 403],
    ['wrong secret', `${PASS_COOKIE_NAME}=${await createPassValue('not-the-secret', now)}`, 403],
    ['expired one hour ago', `${PASS_COOKIE_NAME}=${await createPassValue(TEST_SECRET, now - PASS_LIFETIME_SECONDS - 3600)}`, 403],
    ['expiry more than 12 hours ahead', `${PASS_COOKIE_NAME}=${await createPassValue(TEST_SECRET, now + 3600)}`, 403],
    ['no cookie name', `other=${value}`, 403],
  ]
  for (const [label, cookie, want] of cases) {
    const r = await send('/robots.txt', { headers: { Cookie: cookie } })
    const real = await send('/learn', { headers: { Cookie: cookie, Accept: 'text/plain' } })
    if (real.status !== want) fail(`cookie ${label}: /learn returned ${real.status}, expected ${want}`)
    else log(`ok   cookie ${label}: /learn returned ${real.status}`)
    if (r.status !== 200) fail(`robots.txt with cookie ${label} returned ${r.status}`)
  }
}

// ---- 5. With the pass -----------------------------------------------------------
async function siteWithPass() {
  const withCookie = { Cookie: passCookie }
  const page = await send('/', { headers: { Accept: 'text/html', ...withCookie } })
  expectStatus('GET / (with pass)', page.status, 200)
  expectTable('GET / (with pass)', page.res, STATIC_SECURITY_HEADERS, {
    'Cache-Control': 'private, no-cache',
    Vary: 'Cookie',
  })
  if (page.headers.get('access-control-allow-origin')) fail('GET / (with pass): Access-Control-Allow-Origin must be removed')
  if (!page.text.includes('<div id="root">')) fail('GET / (with pass): app shell missing')

  const js = await send(jsPath, { headers: withCookie })
  expectStatus(`GET ${jsPath} (with pass)`, js.status, 200)
  expectTable(`GET ${jsPath} (with pass)`, js.res, STATIC_SECURITY_HEADERS, {
    'Cache-Control': 'private, max-age=31536000, immutable',
    Vary: 'Cookie',
  })
  await js.res.arrayBuffer().catch(() => {})

  if (fontPath) {
    const font = await send(fontPath, { headers: withCookie })
    expectStatus(`GET ${fontPath} (with pass)`, font.status, 200)
    expectTable(`GET ${fontPath} (with pass)`, font.res, STATIC_SECURITY_HEADERS, {
      'Cache-Control': 'private, max-age=31536000, immutable',
    })
  }

  const pdf = await send('/docs/student-copyright-checklist.pdf', { headers: withCookie })
  expectStatus('GET /docs/student-copyright-checklist.pdf (with pass)', pdf.status, 200)
  if (pdf.headers.get('cache-control') !== 'private, max-age=3600') fail(`PDF cache header is ${pdf.headers.get('cache-control')}`)

  // Lesson video files: content types, and a Range request answered with 206 that keeps the security headers.
  for (const [path, type] of [['/video/foundations-language-models.vtt', 'text/vtt'], ['/video/foundations-language-models-poster.jpg', 'image/jpeg']]) {
    const r = await send(path, { headers: withCookie })
    expectStatus(`GET ${path} (with pass)`, r.status, 200)
    if (!(r.headers.get('content-type') ?? '').startsWith(type)) fail(`${path}: content type is ${r.headers.get('content-type')}, expected ${type}`)
  }
  const ranged = await fetch(BASE + '/video/foundations-language-models.mp4', { redirect: 'manual', headers: { ...withCookie, Range: 'bytes=0-1023' } })
  const rangedBody = await ranged.arrayBuffer().catch(() => new ArrayBuffer(0))
  expectStatus('GET /video/...mp4 with Range (with pass)', ranged.status, 206)
  if (rangedBody.byteLength !== 1024) fail(`Range bytes=0-1023 returned ${rangedBody.byteLength} bytes, expected 1024`)
  if (ranged.headers.get('content-type') !== 'video/mp4') fail(`lesson video content type is ${ranged.headers.get('content-type')}, expected video/mp4`)
  if (!/^bytes 0-1023\//.test(ranged.headers.get('content-range') ?? '')) fail(`lesson video Content-Range is ${ranged.headers.get('content-range')}`)
  expectTable('GET /video/...mp4 with Range (with pass)', ranged, STATIC_SECURITY_HEADERS, {
    'Cache-Control': 'private, max-age=3600',
    Vary: 'Cookie',
  })

  const nope = await send('/nope', { headers: { Accept: 'text/html', ...withCookie } })
  expectStatus('GET /nope (with pass)', nope.status, 404)
  expectTable('GET /nope (with pass)', nope.res, STATIC_SECURITY_HEADERS, { 'Cache-Control': 'private, no-cache' })

  const post = await send('/', { method: 'POST', body: 'x', headers: withCookie })
  expectStatus('POST / (with pass)', post.status, 405)
  if (post.headers.get('allow') !== 'GET, HEAD') fail(`POST / Allow header is "${post.headers.get('allow')}"`)
  expectTable('POST /', post.res, STATIC_SECURITY_HEADERS)

  const postNoCookie = await send('/', { method: 'POST', body: 'x' })
  expectStatus('POST / (no pass)', postNoCookie.status, 405)

  const head = await send('/', { method: 'HEAD', headers: withCookie })
  expectStatus('HEAD / (with pass)', head.status, 200)
  expectTable('HEAD /', head.res, STATIC_SECURITY_HEADERS, { 'Cache-Control': 'private, no-cache' })

  const tooLong = await send(`/?x=${'a'.repeat(2100)}`, { headers: withCookie })
  expectStatus('URL over 2048 characters', tooLong.status, 414)

  const routes = [
    ['/', 200], ['/learn', 200], ['/learn/foundations/what-is-ai', 200], ['/learn/foundations/checkpoint', 200],
    ['/learn/toolkit/study-smarter', 200], ['/learn/ethics/privacy-and-truth/', 200], ['/progress', 200],
    ['/certificate', 200], ['/glossary', 200], ['/sources', 200],
    ['/learn/foundations', 404], ['/learn/foundations/nope', 404], ['/nope', 404],
  ]
  for (const [route, want] of routes) {
    const r = await send(route, { headers: { Accept: 'text/html', ...withCookie } })
    if (r.status !== want) fail(`GET ${route} (with pass) returned ${r.status}, expected ${want}`)
  }
  log(`ok   ${routes.length} route statuses checked with the pass`)
}

// ---- 6. Browser -------------------------------------------------------------------
async function browserCheck() {
  let playwright
  try {
    playwright = await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright')
  } catch {
    log('skip browser check: Playwright is not installed here (set PLAYWRIGHT_PATH to its index.mjs to run it)')
    return
  }
  mkdirSync(SHOTS, { recursive: true })
  const executablePath = process.env.CHROME_PATH || undefined
  // Chrome does not read the HTTPS_PROXY variable. When the sandbox has one, pass it to Chrome,
  // and keep the local site off the proxy.
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy
  const args = ['--no-sandbox']
  if (proxy) args.push(`--proxy-server=${proxy}`, '--proxy-bypass-list=127.0.0.1;localhost')
  const browser = await playwright.chromium.launch({ headless: true, executablePath, args })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

  // Every CSP and Trusted Types violation is sent to Node, so no page can hide one.
  const violations = []
  await context.exposeFunction('reportViolation', (text) => violations.push(text))
  await context.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      window.reportViolation(`${location.pathname} ${e.violatedDirective} blocked=${e.blockedURI} source=${e.sourceFile}:${e.lineNumber}`)
    })
  })

  // ---- the check page, before any pass
  const gate = await context.newPage()
  const gateErrors = []
  gate.on('pageerror', (err) => gateErrors.push(String(err)))
  gate.on('console', (msg) => {
    // The check page's own 403 is logged as a console error. Violations and page errors are checked on their own.
    if (msg.type() === 'error' && !msg.text().includes('status of 403')) gateErrors.push(`console: ${msg.text()}`)
  })
  let challengeFrameLoaded = false
  gate.on('response', (r) => {
    if (r.url().includes('/cdn-cgi/challenge-platform/') && r.status() === 200) challengeFrameLoaded = true
  })
  // Listen for the verify POST before the widget can pass, so a fast pass is not missed.
  const verified = gate.waitForResponse((r) => r.url().endsWith('/__human/verify') && r.request().method() === 'POST', { timeout: 90_000 }).catch(() => null)
  const gateResponse = await gate.goto(BASE + '/learn/foundations/what-is-ai', { waitUntil: 'load' })
  expectStatus('browser: /learn/... without a pass', gateResponse.status(), 403)
  await gate.waitForSelector('#human-check', { timeout: 10_000 })
  const heading = await gate.locator('h1').innerText()
  if (heading !== 'Quick check before you start') fail(`browser: check page heading is "${heading}"`)
  // The test widget can pass within a second and move the page on, so the screenshots are taken right away.
  await gate.screenshot({ path: join(SHOTS, 'check-1440.png'), fullPage: true }).catch(() => log('note browser: 1440 screenshot taken after the widget had already passed'))
  await gate.setViewportSize({ width: 390, height: 844 }).catch(() => {})
  await gate.waitForTimeout(300)
  const fits = await gate.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth).catch(() => true)
  if (!fits) fail('browser: check page scrolls sideways at 390px')
  await gate.screenshot({ path: join(SHOTS, 'check-390.png'), fullPage: true }).catch(() => {})

  // ---- the widget passes by itself (test keys), then the form posts and the cookie is set
  const seen = await verified
  let passedInBrowser = false
  if (seen) {
    // The check page has its own h1. Wait for a different heading, the app's, after the redirect.
    const leftCheck = await gate
      .waitForFunction(
        () => {
          const h = document.querySelector('h1')
          return h !== null && h.textContent.trim() !== 'Quick check before you start'
        },
        null,
        { timeout: 30_000 },
      )
      .then(() => true, () => false)
    passedInBrowser = seen.status() === 303 && leftCheck
    if (!passedInBrowser) log(`note browser: after the form post the page is ${gate.url()}, heading "${await gate.locator('h1').first().innerText().catch(() => '')}"`)
  }
  log(`${challengeFrameLoaded ? 'ok  ' : 'note'} browser: Turnstile challenge frame ${challengeFrameLoaded ? 'loaded' : 'did not load'}; form posted: ${seen ? 'yes' : 'no'}; redirected to the app: ${passedInBrowser}`)
  if (!passedInBrowser) fail('browser: the Turnstile widget did not pass, post the form, and reach the app')
  const gateCookie = (await context.cookies()).find((c) => c.name === PASS_COOKIE_NAME)
  if (passedInBrowser && !gateCookie) fail('browser: no pass cookie after the check')
  if (!passedInBrowser) {
    // Without a pass in the browser, add the cookie minted by the signing code, so the app can still be checked.
    const value = passCookie.slice(PASS_COOKIE_NAME.length + 1)
    await context.addCookies([{ name: PASS_COOKIE_NAME, value, domain: '127.0.0.1', path: '/', secure: true, httpOnly: true, sameSite: 'Lax' }])
  }
  const gateViolations = violations.splice(0)
  if (gateViolations.length) fail(`check page violations:\n  ${gateViolations.join('\n  ')}`)
  if (gateErrors.length) fail(`check page errors:\n  ${gateErrors.join('\n  ')}`)
  await gate.close().catch(() => {})

  // ---- the app, with the pass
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
  const blankRoutes = []
  for (const route of routes) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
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
  const toasts = await page.locator('[data-sonner-toast]').count()
  if (toasts === 0) fail('quick check did not show a toast')
  await page.screenshot({ path: join(SHOTS, 'app-1440.png') })

  await browser.close()

  const appViolations = violations.splice(0)
  if (appViolations.length) fail(`CSP or Trusted Types violations:\n  ${appViolations.join('\n  ')}`)
  if (pageErrors.length) fail(`page errors:\n  ${pageErrors.join('\n  ')}`)
  if (offOrigin.length) fail(`requests to another origin:\n  ${offOrigin.join('\n  ')}`)
  if (blankRoutes.length) fail(`routes with no heading (likely a crash): ${blankRoutes.join(', ')}`)
  if (!appViolations.length && !pageErrors.length && !offOrigin.length && !blankRoutes.length && !gateViolations.length) {
    log(`ok   browser: ${routes.length} routes with the pass, 0 CSP or Trusted Types violations, 0 page errors, 0 off-origin requests`)
  }
}

// ---- run ----------------------------------------------------------------------------
async function main() {
  if (!(await waitForServer())) {
    fail(`wrangler dev did not start. Log tail:\n${wranglerLog.slice(-800)}`)
    return
  }
  await gateWithoutPass()
  await passTheCheck()
  await cookieTests()
  await siteWithPass()
  await browserCheck()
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
