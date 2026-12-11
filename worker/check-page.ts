// HTML for the human check page and for the "not set up" message page.
// The HTML is built as a string here. Every value that goes into it passes through escapeHtml.
// The page has no inline script or style: the CSS and JS are separate files (worker/gate-assets.ts).

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESCAPES[ch])
}

const HEAD = [
  '<!doctype html>',
  '<html lang="en">',
  '<head>',
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<meta name="robots" content="noindex">',
  '<meta name="color-scheme" content="light">',
  '<meta name="theme-color" content="#f6f5f0">',
  '<title>Quick check: Unboxed</title>',
  '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
  '<link rel="stylesheet" href="/__human/gate.css">',
].join('\n')

const TAIL = ['</head>', '<body>', '<main class="gate">'].join('\n')

const CLOSE = ['</main>', '</body>', '</html>', ''].join('\n')

export interface CheckPageOptions {
  siteKey: string
  next: string
  error: string
}

// The check page: the mark, a heading, one line of explanation, the Turnstile widget, and a form
// that the script submits after a pass. The form posts the token and the next path to /__human/verify.
export function renderCheckPage(options: CheckPageOptions): string {
  const siteKey = escapeHtml(options.siteKey)
  const next = escapeHtml(options.next)
  const error = options.error ? escapeHtml(options.error) : ''
  const errorHidden = error ? '' : ' hidden'
  return [
    HEAD,
    '<script src="/__human/gate.js" defer></script>',
    '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&amp;onload=unboxedGateReady" defer></script>',
    TAIL,
    '<img class="mark" src="/favicon.svg" width="44" height="44" alt="">',
    '<h1>Quick check before you start</h1>',
    '<p class="lead">This check keeps bots out. A pass lasts 12 hours on this browser.</p>',
    '<form id="gate-form" class="gate-form" method="post" action="/__human/verify">',
    `<div id="human-check" class="widget" data-sitekey="${siteKey}"></div>`,
    `<input type="hidden" name="next" value="${next}">`,
    `<p id="gate-error" class="error" role="alert"${errorHidden}>${error}</p>`,
    '<noscript><p class="note">Turn on JavaScript, then reload this page. The check cannot run without it.</p></noscript>',
    '</form>',
    CLOSE,
  ].join('\n')
}

// A short page for when the check is not set up (the site key or the secret is missing).
export function renderMessagePage(message: string): string {
  return [
    HEAD,
    TAIL,
    '<img class="mark" src="/favicon.svg" width="44" height="44" alt="">',
    '<h1>Quick check</h1>',
    `<p class="lead">${escapeHtml(message)}</p>`,
    CLOSE,
  ].join('\n')
}
