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
    const contentType = asset.headers.get('Content-Type')

    // Static assets answer unknown HTML paths with the app shell (single-page fallback, status 200).
    // Those become a real 404 with the same body, so the React NotFound page shows with status 404.
    const isShellFallback = asset.status === 200 && (contentType ?? '').startsWith('text/html')
    const status = isShellFallback && !isKnownRoute(url.pathname) ? 404 : asset.status

    const headers = new Headers(asset.headers)
    applySecurityHeaders(headers, {
      pathname: url.pathname,
      status,
      contentType,
      gated: !OPEN_PATHS.has(url.pathname),
    })
    return new Response(asset.body, { status, statusText: status === asset.status ? asset.statusText : undefined, headers })
  },
} satisfies ExportedHandler<Env>
