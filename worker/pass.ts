// The pass cookie: proof that a person passed the Turnstile check recently.
// The value is "<expiry>.<signature>", where expiry is a Unix time in seconds and the signature
// is HMAC-SHA256 over "v1.<expiry>". The key is SHA-256 of "unboxed-pass-v1:" plus the Turnstile
// secret, so nobody can make a cookie without the secret. The cookie holds no personal data.
// This file imports nothing, so scripts/serve-check.mjs can load it to mint a test cookie.

export const PASS_COOKIE_NAME = '__Host-unboxed_pass'

// A pass lasts 12 hours on this browser. Expiries further ahead than this are refused.
export const PASS_LIFETIME_SECONDS = 12 * 60 * 60

const SIGNED_PREFIX = 'v1.'
const KEY_LABEL = 'unboxed-pass-v1:'
const encoder = new TextEncoder()

async function passKey(secret: string): Promise<CryptoKey> {
  const material = await crypto.subtle.digest('SHA-256', encoder.encode(KEY_LABEL + secret))
  return crypto.subtle.importKey('raw', material, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

function toBase64Url(buffer: ArrayBuffer): string {
  let binary = ''
  for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

// Returns null for anything that is not valid base64url, so a bad signature never throws.
function fromBase64Url(text: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) return null
  const padding = (4 - (text.length % 4)) % 4
  if (padding === 3) return null
  try {
    const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padding))
    return Uint8Array.from(binary, (ch) => ch.charCodeAt(0))
  } catch {
    return null
  }
}

// Makes a new pass value that expires PASS_LIFETIME_SECONDS after nowSeconds.
export async function createPassValue(secret: string, nowSeconds: number): Promise<string> {
  const expiry = nowSeconds + PASS_LIFETIME_SECONDS
  const signature = await crypto.subtle.sign('HMAC', await passKey(secret), encoder.encode(SIGNED_PREFIX + expiry))
  return `${expiry}.${toBase64Url(signature)}`
}

// The Set-Cookie header that stores a pass value in the browser.
export function passCookieHeader(value: string): string {
  return `${PASS_COOKIE_NAME}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${PASS_LIFETIME_SECONDS}`
}

// Checks one pass value: format, expiry window, and signature (checked by crypto.subtle.verify,
// which compares in constant time).
async function isValidPassValue(value: string, secret: string, nowSeconds: number): Promise<boolean> {
  const dot = value.indexOf('.')
  if (dot <= 0) return false
  const expiryText = value.slice(0, dot)
  if (!/^[1-9][0-9]{0,11}$/.test(expiryText)) return false
  const expiry = Number(expiryText)
  if (expiry <= nowSeconds) return false
  if (expiry > nowSeconds + PASS_LIFETIME_SECONDS) return false
  const signature = fromBase64Url(value.slice(dot + 1))
  if (!signature) return false
  return crypto.subtle.verify('HMAC', await passKey(secret), signature, encoder.encode(SIGNED_PREFIX + expiry))
}

// True when the Cookie header holds a valid, unexpired pass.
export async function hasValidPass(cookieHeader: string | null, secret: string, nowSeconds: number): Promise<boolean> {
  if (!cookieHeader) return false
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim()
    if (!trimmed.startsWith(PASS_COOKIE_NAME + '=')) continue
    if (await isValidPassValue(trimmed.slice(PASS_COOKIE_NAME.length + 1), secret, nowSeconds)) return true
  }
  return false
}
