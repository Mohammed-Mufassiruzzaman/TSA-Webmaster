// Server-side check of a Turnstile token with Cloudflare's siteverify API.
// Any failure (network error, timeout, bad JSON, a "no" answer) returns false, so the gate fails closed.

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const VERIFY_TIMEOUT_MS = 8000

// Cloudflare's public test site key. Its widget and its secret always pass, so it is for local runs.
export const TEST_SITE_KEY = '1x00000000000000000000AA'

// The action the widget is rendered with (see worker/gate-assets.ts). Real keys must echo it back.
export const GATE_ACTION = 'gate'

export interface TokenCheck {
  secret: string
  token: string
  remoteIp: string | null
  hostname: string
  testMode: boolean
}

// True only when Turnstile says the token is valid. For real keys it must also be for this
// action and this hostname. Test keys always report a different hostname, so those two checks
// are skipped for them.
export async function tokenPasses(check: TokenCheck): Promise<boolean> {
  const body: Record<string, string> = {
    secret: check.secret,
    response: check.token,
    idempotency_key: crypto.randomUUID(),
  }
  if (check.remoteIp) body.remoteip = check.remoteIp

  let response: Response
  try {
    response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    })
  } catch {
    return false
  }
  if (!response.ok) return false

  let result: unknown
  try {
    result = await response.json()
  } catch {
    return false
  }
  if (typeof result !== 'object' || result === null) return false
  const fields = result as Record<string, unknown>
  if (fields.success !== true) return false
  if (check.testMode) return true
  return fields.action === GATE_ACTION && fields.hostname === check.hostname
}
