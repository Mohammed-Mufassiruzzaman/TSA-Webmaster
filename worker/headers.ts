// Security headers and cache policy for every response the Worker sends.
// Shared by worker/index.ts (production) and scripts/serve-check.mjs (local check),
// so each header table is defined once. Source of truth: SPEC.md section 7.
// This file imports nothing, so scripts/serve-check.mjs can load it directly.

// Sonner injects one static <style> element at runtime (its __insertCSS call).
// The hash is the SHA-256 of that exact text in node_modules/sonner/dist/index.mjs.
// If sonner is upgraded, recompute it: scripts/serve-check.mjs fails if it changes.
export const SONNER_STYLE_HASH = 'sha256-StEaX+se6YS7pqjzrzMIA0KaX9zF/8zAhvQXZAe5epY='

// Sonner (and Motion popLayout) append an empty <style> element first and fill it afterwards.
// Chrome checks the element when it is inserted, so the hash of the empty string is allowed too.
// It permits only an empty stylesheet, which has no effect on the page.
export const EMPTY_STYLE_HASH = 'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='

export const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  `style-src 'self' '${EMPTY_STYLE_HASH}' '${SONNER_STYLE_HASH}'`,
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'none'",
  "frame-src 'none'",
  "child-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
  'upgrade-insecure-requests',
  "require-trusted-types-for 'script'",
  // Only the policy named "default" may exist. public/trusted-types-policy.js creates it and
  // accepts only the empty string as HTML (ECharts clears its container with innerHTML = "").
  "trusted-types default",
].join('; ')

// The human check page (worker/gate.ts) has its own policy. It loads Cloudflare Turnstile,
// so it cannot use the app policy: Trusted Types and COEP would break the Turnstile iframe.
// Only Cloudflare's challenge host is added, and only for scripts and frames.
export const GATE_CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  'script-src \'self\' https://challenges.cloudflare.com',
  'frame-src https://challenges.cloudflare.com',
  "style-src 'self'",
  "img-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ')

// Every permission the site does not use is denied. fullscreen is allowed for the page itself.
const DENIED_FEATURES = [
  'accelerometer',
  'browsing-topics',
  'camera',
  'display-capture',
  'geolocation',
  'gyroscope',
  'hid',
  'idle-detection',
  'local-fonts',
  'magnetometer',
  'microphone',
  'midi',
  'payment',
  'publickey-credentials-get',
  'screen-wake-lock',
  'serial',
  'usb',
  'xr-spatial-tracking',
]

export const PERMISSIONS_POLICY = [...DENIED_FEATURES.map((f) => `${f}=()`), 'fullscreen=(self)'].join(', ')

const HSTS = 'max-age=63072000; includeSubDomains; preload'

// Name and value pairs for the headers on the site pages (the app and its files).
export const STATIC_SECURITY_HEADERS: readonly (readonly [string, string])[] = [
  ['Content-Security-Policy', CONTENT_SECURITY_POLICY],
  ['Strict-Transport-Security', HSTS],
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'DENY'],
  ['Referrer-Policy', 'no-referrer'],
  ['Permissions-Policy', PERMISSIONS_POLICY],
  ['Cross-Origin-Opener-Policy', 'same-origin'],
  ['Cross-Origin-Embedder-Policy', 'require-corp'],
  ['Cross-Origin-Resource-Policy', 'same-origin'],
  ['Origin-Agent-Cluster', '?1'],
  ['X-DNS-Prefetch-Control', 'off'],
  ['X-Permitted-Cross-Domain-Policies', 'none'],
]

// Headers for the human check pages and their files. Same as the site's headers except for
// the CSP (see GATE_CONTENT_SECURITY_POLICY) and without Cross-Origin-Embedder-Policy.
// Referrer-Policy is same-origin, not no-referrer: with no-referrer, Chrome sends "Origin: null"
// on the form POST, and the verify endpoint would refuse the form. Other sites still get no referrer.
export const GATE_SECURITY_HEADERS: readonly (readonly [string, string])[] = [
  ['Content-Security-Policy', GATE_CONTENT_SECURITY_POLICY],
  ['Strict-Transport-Security', HSTS],
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'DENY'],
  ['Referrer-Policy', 'same-origin'],
  ['Permissions-Policy', PERMISSIONS_POLICY],
  ['Cross-Origin-Opener-Policy', 'same-origin'],
  ['Cross-Origin-Resource-Policy', 'same-origin'],
  ['Origin-Agent-Cluster', '?1'],
  ['X-DNS-Prefetch-Control', 'off'],
  ['X-Permitted-Cross-Domain-Policies', 'none'],
]

// Cache policy. Pages and files behind the human check depend on the pass cookie, so they
// are cached only in the browser ("private"), and Vary: Cookie is sent with them.
// Hashed build files under /assets/ are immutable; HTML is always revalidated.
// Open paths (robots.txt, favicon.svg) do not depend on the cookie and may be shared.
export function cacheControlFor(pathname: string, status: number, contentType: string | null, gated: boolean): string {
  if (!gated) return 'public, max-age=3600'
  if (contentType?.startsWith('text/html')) return 'private, no-cache'
  if (status === 200 && pathname.startsWith('/assets/')) return 'private, max-age=31536000, immutable'
  return 'private, max-age=3600'
}

// Applies the site's security headers and cache policy to a response's headers, in place.
// Access-Control-Allow-Origin is removed because Pages adds it to every asset, and the site
// should not be readable from other origins.
export function applySecurityHeaders(
  headers: Headers,
  options: { pathname: string; status: number; contentType: string | null; gated: boolean },
): void {
  for (const [name, value] of STATIC_SECURITY_HEADERS) headers.set(name, value)
  headers.set('Cache-Control', cacheControlFor(options.pathname, options.status, options.contentType, options.gated))
  if (options.gated) headers.set('Vary', 'Cookie')
  headers.delete('Access-Control-Allow-Origin')
}

// Applies the human check headers to a response in place. `cacheControl` is 'no-store' for
// pages that show a check or a result, and a short public lifetime for the check's files.
export function applyGateHeaders(headers: Headers, cacheControl: string): void {
  for (const [name, value] of GATE_SECURITY_HEADERS) headers.set(name, value)
  headers.set('Cache-Control', cacheControl)
  headers.delete('Access-Control-Allow-Origin')
}
