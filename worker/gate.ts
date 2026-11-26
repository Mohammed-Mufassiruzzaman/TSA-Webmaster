// The human check: nobody sees the course until they pass Cloudflare Turnstile once.
// A pass sets a signed cookie that lasts 12 hours (worker/pass.ts). Without it, every path
// is refused, except the few paths listed here: the check page and its files, the verify
// endpoint, robots.txt and favicon.svg.

import { GATE_CSS, GATE_JS } from './gate-assets'
import { renderCheckPage, renderMessagePage } from './check-page'
import { hasValidPass, createPassValue, passCookieHeader } from './pass'
import { TEST_SITE_KEY, tokenPasses } from './turnstile'
import { applyGateHeaders } from './headers'

export interface GateEnv {
  TURNSTILE_SITE_KEY?: string
  TURNSTILE_SECRET_KEY?: string
}

export const CHECK_PAGE_PATHS: ReadonlySet<string> = new Set(['/__human', '/__human/'])
export const CHECK_FILE_PATHS: ReadonlySet<string> = new Set(['/__human/gate.css', '/__human/gate.js'])
export const VERIFY_PATH = '/__human/verify'
// Served without a pass. They do not depend on the cookie, so caches may share them.
export const OPEN_PATHS: ReadonlySet<string> = new Set(['/robots.txt', '/favicon.svg'])

const MAX_FORM_BYTES = 4096
const MAX_TOKEN_LENGTH = 2048
const MAX_NEXT_LENGTH = 512
const SITE_KEY_PATTERN = /^[0-9A-Za-z_-]{1,100}$/

const ERROR_RETRY = 'That check did not pass. Please try again.'
const ERROR_UNREADABLE = 'The check could not be read. Please try again.'

interface GateConfig {
  siteKey: string
  secret: string
  testMode: boolean
}

// The gate needs a site key and a secret. If either is missing or malformed, the gate is closed.
export function gateConfig(env: GateEnv): GateConfig | null {
  const siteKey = (env.TURNSTILE_SITE_KEY ?? '').trim()
  const secret = (env.TURNSTILE_SECRET_KEY ?? '').trim()
  if (!SITE_KEY_PATTERN.test(siteKey) || secret === '') return null
  return { siteKey, secret, testMode: siteKey === TEST_SITE_KEY }
}

// Where to go after a pass. Only a plain path on this site is allowed: it must start with one "/",
// must not start with "//" or "/\", must have no control characters or backslashes, and at most 512 characters.
export function safeNext(raw: string | null): string {
  if (raw === null || raw.length > MAX_NEXT_LENGTH) return '/'
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return '/'
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return '/'
  return raw
}

// Browsers send Sec-Fetch-Dest: document for page loads. Some clients send Accept: text/html.
function wantsHtml(request: Request): boolean {
  return request.headers.get('Sec-Fetch-Dest') === 'document' || (request.headers.get('Accept') ?? '').includes('text/html')
}

function htmlResponse(status: number, body: string): Response {
  const headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8' })
  applyGateHeaders(headers, 'no-store')
  return new Response(body, { status, headers })
}

function plainResponse(status: number, message: string, extra: Record<string, string> = {}): Response {
  const headers = new Headers({ 'Content-Type': 'text/plain; charset=utf-8', ...extra })
  applyGateHeaders(headers, 'no-store')
  return new Response(message, { status, headers })
}

function fileResponse(body: string, contentType: string): Response {
  const headers = new Headers({ 'Content-Type': contentType })
  applyGateHeaders(headers, 'public, max-age=3600')
  return new Response(body, { status: 200, headers })
}

// The check page cannot run without its keys, so it says so instead of showing a widget.
function notSetUp(request: Request): Response {
  const message = 'This check is not set up yet. Please try again later.'
  if (wantsHtml(request)) return htmlResponse(503, renderMessagePage(message))
  return plainResponse(503, message)
}

function checkPage(config: GateConfig, next: string, error: string, status: number): Response {
  return htmlResponse(status, renderCheckPage({ siteKey: config.siteKey, next: safeNext(next), error }))
}

// Refuses a request that has no valid pass: the check page for page loads, plain text for the rest.
function denied(request: Request, url: URL, config: GateConfig): Response {
  if (wantsHtml(request)) return checkPage(config, url.pathname + url.search, '', 403)
  return plainResponse(403, 'Human check required. Open this site in a browser and pass the check first.')
}

// Answers the paths that belong to the gate: the check page, its files, and every path that
// needs a pass. Returns null when the request may go on to the site's files.
export async function gateResponse(request: Request, url: URL, env: GateEnv): Promise<Response | null> {
  if (CHECK_PAGE_PATHS.has(url.pathname)) {
    const config = gateConfig(env)
    if (!config) return notSetUp(request)
    return checkPage(config, '/', '', 200)
  }
  if (url.pathname === '/__human/gate.css') return fileResponse(GATE_CSS, 'text/css; charset=utf-8')
  if (url.pathname === '/__human/gate.js') return fileResponse(GATE_JS, 'text/javascript; charset=utf-8')
  if (OPEN_PATHS.has(url.pathname)) return null

  const config = gateConfig(env)
  if (!config) return notSetUp(request)
  const nowSeconds = Math.floor(Date.now() / 1000)
  if (await hasValidPass(request.headers.get('Cookie'), config.secret, nowSeconds)) return null
  return denied(request, url, config)
}

// The verify endpoint. Only POST is allowed. The request must come from this site, the body
// must be a small form, and the Turnstile token must pass. A pass sets the cookie and redirects.
export async function handleVerify(request: Request, url: URL, env: GateEnv): Promise<Response> {
  if (request.method !== 'POST') return plainResponse(405, 'Method Not Allowed', { Allow: 'POST' })
  if (!isSameOrigin(request, url)) return plainResponse(403, 'Forbidden: send the check from this site.')

  const contentType = (request.headers.get('Content-Type') ?? '').split(';')[0].trim().toLowerCase()
  if (contentType !== 'application/x-www-form-urlencoded') return plainResponse(415, 'Unsupported Media Type')

  const body = await readBodyUpTo(request, MAX_FORM_BYTES)
  if (body === null) return plainResponse(413, 'Payload Too Large')

  const form = new URLSearchParams(body)
  const next = safeNext(form.get('next'))
  const config = gateConfig(env)
  if (!config) return notSetUp(request)

  const token = form.get('cf-turnstile-response') ?? ''
  if (token === '' || token.length > MAX_TOKEN_LENGTH) return checkPage(config, next, ERROR_UNREADABLE, 403)

  const passed = await tokenPasses({
    secret: config.secret,
    token,
    remoteIp: request.headers.get('CF-Connecting-IP'),
    hostname: url.hostname,
    testMode: config.testMode,
  })
  if (!passed) return checkPage(config, next, ERROR_RETRY, 403)

  const value = await createPassValue(config.secret, Math.floor(Date.now() / 1000))
  const headers = new Headers({ Location: next, 'Set-Cookie': passCookieHeader(value) })
  applyGateHeaders(headers, 'no-store')
  return new Response(null, { status: 303, headers })
}

// The form is posted by this site's own page. Origin decides it; Sec-Fetch-Site is the fallback
// when there is no Origin header. Anything else is refused.
function isSameOrigin(request: Request, url: URL): boolean {
  const origin = request.headers.get('Origin')
  if (origin !== null) return origin === url.origin
  return request.headers.get('Sec-Fetch-Site') === 'same-origin'
}

// Reads the body, but stops and returns null as soon as it is longer than maxBytes.
// This also works when the request has no Content-Length.
async function readBodyUpTo(request: Request, maxBytes: number): Promise<string | null> {
  const declared = Number(request.headers.get('Content-Length') ?? '0')
  if (declared > maxBytes) return null
  if (!request.body) return ''

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > maxBytes) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(bytes)
}
