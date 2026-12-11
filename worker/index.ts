// The Cloudflare Worker for the site. Wrangler bundles it (see wrangler.jsonc, main). It runs for
// every request, because run_worker_first is on. It answers the human check, then serves the
// site's files through env.ASSETS, and adds the security headers from worker/headers.ts to every
// response, including 404, 405 and 414 responses.

import { applySecurityHeaders } from './headers'
import { isKnownRoute } from './routes'
import { OPEN_PATHS, VERIFY_PATH, gateResponse, handleVerify, type GateEnv } from './gate'

export interface Env extends GateEnv {
  ASSETS: Fetcher
}

// Longer URLs are refused before any other work.
const MAX_URL_LENGTH = 2048

function plainResponse(status: number, message: string, extra: Record<string, string> = {}): Response {
  const headers = new Headers({ 'Content-Type': 'text/plain; charset=utf-8', ...extra })
  applySecurityHeaders(headers, { pathname: '', status, contentType: 'text/plain', gated: false })
  return new Response(message, { status, headers })
}

// Video and audio need byte ranges to seek. The browser sends "Range", and env.ASSETS passes it on.
// If the asset layer answers 200 with the whole file anyway, a single range is cut here, so the
// answer is 206 either way. Only "bytes=a-b", "bytes=a-" and "bytes=-n" are handled. Other forms
// send the whole file, which HTTP allows.
const RANGE_PATTERN = /^bytes=(\d*)-(\d*)$/

type ByteRange = { start: number; end: number } | 'unsatisfiable'

function parseByteRange(header: string, size: number): ByteRange | null {
  const match = RANGE_PATTERN.exec(header.trim())
  if (!match || (match[1] === '' && match[2] === '')) return null
  if (match[1] === '') {
    const suffix = Number(match[2])
    if (suffix === 0) return 'unsatisfiable'
    return { start: Math.max(0, size - suffix), end: size - 1 }
  }
  const start = Number(match[1])
  if (match[2] !== '' && Number(match[2]) < start) return null
  if (start >= size) return 'unsatisfiable'
  const end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1)
  return { start, end }
}

// Answers a Range request for a media file that the asset layer sent whole. Returns null for
// every other response, which then goes on unchanged.
async function rangeAnswer(request: Request, asset: Response): Promise<Response | null> {
  const header = request.headers.get('Range')
  const contentType = asset.headers.get('Content-Type') ?? ''
  if (header === null || request.method !== 'GET' || asset.status !== 200) return null
  if (!contentType.startsWith('video/') && !contentType.startsWith('audio/')) return null

  const bytes = await asset.arrayBuffer()
  const range = parseByteRange(header, bytes.byteLength)
  const headers = new Headers(asset.headers)
  headers.set('Accept-Ranges', 'bytes')
  if (range === null) return new Response(bytes, { status: 200, headers })
  if (range === 'unsatisfiable') {
    headers.set('Content-Range', `bytes */${bytes.byteLength}`)
    headers.delete('Content-Length')
    return new Response(null, { status: 416, headers })
  }
  headers.set('Content-Range', `bytes ${range.start}-${range.end}/${bytes.byteLength}`)
  headers.set('Content-Length', String(range.end - range.start + 1))
  return new Response(bytes.slice(range.start, range.end + 1), { status: 206, headers })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.url.length > MAX_URL_LENGTH) return plainResponse(414, 'URI Too Long')

    const url = new URL(request.url)
    // The verify endpoint takes POST. Its own handler refuses every other method.
    if (url.pathname === VERIFY_PATH) return handleVerify(request, url, env)

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return plainResponse(405, 'Method Not Allowed', { Allow: 'GET, HEAD' })
    }

    // The check page and its files, and any path that needs a pass. Null means the request may go on.
    const gated = await gateResponse(request, url, env)
    if (gated) return gated

    const asset = await env.ASSETS.fetch(request)
    const served = (await rangeAnswer(request, asset)) ?? asset
    const contentType = served.headers.get('Content-Type')

    // Static assets answer unknown HTML paths with the app shell (single-page fallback, status 200).
    // Those become a real 404 with the same body, so the React NotFound page shows with status 404.
    const isShellFallback = served.status === 200 && (contentType ?? '').startsWith('text/html')
    const status = isShellFallback && !isKnownRoute(url.pathname) ? 404 : served.status

    const headers = new Headers(served.headers)
    applySecurityHeaders(headers, {
      pathname: url.pathname,
      status,
      contentType,
      gated: !OPEN_PATHS.has(url.pathname),
    })
    return new Response(served.body, { status, statusText: status === served.status ? served.statusText : undefined, headers })
  },
} satisfies ExportedHandler<Env>
