// Security headers and cache policy for every response the Worker sends.
// Shared by worker/index.ts (production) and scripts/serve-check.mjs (local check),
// so the header table is defined once. Source of truth: SPEC.md section 7 and
// BRIEF-security.md section 2.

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

// Every permission the site does not use is denied. fullscreen is allowed for the page itself.
const DENIED_FEATURES = [
  'accelerometer',
  'bluetooth',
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

// Name and value pairs for the headers that do not depend on the response.
export const STATIC_SECURITY_HEADERS: readonly (readonly [string, string])[] = [
  ['Content-Security-Policy', CONTENT_SECURITY_POLICY],
  ['Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload'],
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

// Cache policy. Hashed build files under /assets/ are immutable; HTML must always be
// revalidated so a new deploy is seen at once; everything else is cached for an hour.
export function cacheControlFor(pathname: string, status: number, contentType: string | null): string {
  if (status === 200 && pathname.startsWith('/assets/')) return 'public, max-age=31536000, immutable'
  if (contentType?.startsWith('text/html')) return 'no-cache'
  return 'public, max-age=3600'
}

// Applies the security headers and the cache policy to a response's headers, in place.
export function applySecurityHeaders(
  headers: Headers,
  options: { pathname: string; status: number; contentType: string | null },
): void {
  for (const [name, value] of STATIC_SECURITY_HEADERS) headers.set(name, value)
  headers.set('Cache-Control', cacheControlFor(options.pathname, options.status, options.contentType))
}
