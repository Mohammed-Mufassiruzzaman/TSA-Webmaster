// Cloudflare Worker in front of the static site (dist/, served through the ASSETS binding).
// It runs first for every request (run_worker_first in wrangler.jsonc), so every response
// gets the security headers from worker/headers.ts, including 404, 405 and 414 responses.

import { applySecurityHeaders } from './headers'
import { isKnownRoute } from './routes'

export interface Env {
  ASSETS: Fetcher
}

// Longer URLs are refused before any asset lookup.
const MAX_URL_LENGTH = 2048

function plainResponse(status: number, message: string, extra: Record<string, string> = {}): Response {
  const headers = new Headers({ 'Content-Type': 'text/plain; charset=utf-8', ...extra })
  applySecurityHeaders(headers, { pathname: '', status, contentType: 'text/plain' })
  return new Response(message, { status, headers })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.url.length > MAX_URL_LENGTH) return plainResponse(414, 'URI Too Long')

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return plainResponse(405, 'Method Not Allowed', { Allow: 'GET, HEAD' })
    }

    const url = new URL(request.url)
    const asset = await env.ASSETS.fetch(request)
    const contentType = asset.headers.get('Content-Type')

    // The asset binding answers unknown HTML paths with the app shell (SPA fallback, status 200).
    // Those become a real 404 with the same body, so the React NotFound page shows with status 404.
    const isShellFallback = asset.status === 200 && (contentType ?? '').startsWith('text/html')
    const status = isShellFallback && !isKnownRoute(url.pathname) ? 404 : asset.status

    const headers = new Headers(asset.headers)
    applySecurityHeaders(headers, { pathname: url.pathname, status, contentType })
    return new Response(asset.body, { status, statusText: status === asset.status ? asset.statusText : undefined, headers })
  },
} satisfies ExportedHandler<Env>
