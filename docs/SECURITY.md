# Security

Unboxed is a static website. It has no accounts, no database, no analytics, and no server-side code
beyond a small Cloudflare Worker. The Worker adds security headers, returns correct 404 and 405
responses, and runs a human check before the course loads. A pass sets one cookie,
`__Host-unboxed_pass`. Progress is saved in the visitor's own browser.

## What the site protects against

| Threat | Control |
| --- | --- |
| Script injection (XSS) | Strict Content Security Policy: scripts only from this site. Trusted Types on: the browser refuses to turn strings into HTML or script. No `innerHTML`, `eval` or `new Function` in the code (checked by `npm run check:security`). |
| Third-party code or tracking | The course pages load nothing from another origin. Fonts are self-hosted. No analytics or ad scripts. The human check page is the only exception, and it loads Cloudflare Turnstile (see below). |
| Automated abuse | A human check by Cloudflare Turnstile before the course loads. A signed pass cookie lasts 12 hours. |
| Clickjacking | `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `frame-src 'none'`. |
| Downgrade and mixed content | HSTS with preload, `upgrade-insecure-requests`. |
| Data leaks through referrers or other sites | `Referrer-Policy: no-referrer` on the site pages (`same-origin` on the check page), `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy: same-origin`. |
| Unneeded browser features | Permissions-Policy turns off camera, microphone, location, payment, USB and the rest. |
| Form, plugin or base-tag abuse | `form-action 'none'`, `object-src 'none'`, `base-uri 'none'`, `worker-src 'none'`. |
| Unsafe stored data | Saved progress is parsed defensively: only known keys are copied, types are checked, and prototype keys are dropped. Nothing is merged. |
| Unexpected requests | Only GET and HEAD are accepted (other methods get 405). The one POST route is the human check's verify endpoint. URLs over 2048 characters get 414. Unknown pages get a real 404. |

## Human check

Without a valid pass, the Worker sends the visitor to a check page. The check is done by Cloudflare Turnstile.
When the visitor passes it, the Worker sets a pass cookie, and the course loads. The check runs again after
the pass expires.

- **Paths that skip the check.** `/__human` and `/__human/` (the check page), `/__human/gate.css`,
  `/__human/gate.js`, `/robots.txt` and `/favicon.svg`. The verify endpoint takes its own POST. Every other path
  needs a pass. A page load without one gets the check page with status 403. Any other request gets a plain
  403 text.
- **Check page.** Its CSP is `default-src 'none'; script-src 'self' https://challenges.cloudflare.com;
  frame-src https://challenges.cloudflare.com; style-src 'self'; img-src 'self'; connect-src 'self';
  form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'`. It has no Trusted Types
  or COEP header, because Turnstile's iframe needs neither. Its script and stylesheet are served by the
  Worker, so the page has no inline code. Its `Referrer-Policy` is `same-origin`, so the form post carries
  the site's origin. Other sites still get no referrer.
- **Verify endpoint.** `POST /__human/verify` is the only POST route. It accepts only a form body
  (`application/x-www-form-urlencoded`), at most 4096 bytes. The request must come from this site: the
  `Origin` header must match, or, with no `Origin`, `Sec-Fetch-Site` must be `same-origin`. The token must be
  at most 2048 characters. The Worker then calls Turnstile's siteverify API with the token and the visitor's
  IP address (`CF-Connecting-IP`). For real keys it also checks the action and the hostname. On success it
  sets the cookie and redirects with 303 to the page the visitor asked for, if that is a plain path on this
  site. If the site key or the secret is missing, or malformed, the gate fails closed: the check page says the
  check is not set up, and nothing passes.
- **Turnstile and the visitor.** To run the check, Turnstile receives the visitor's browser signals and IP
  address. Nothing else about the visitor is sent anywhere.
- **Pass cookie.** `__Host-unboxed_pass`, set with `Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=43200`
  (12 hours). The value is an expiry time and an HMAC-SHA256 signature over it, so the cookie holds nothing
  about the visitor. The signing key comes from the Turnstile secret. The Worker refuses an expiry more than
  12 hours ahead.
- **Keys.** The site key is public. It is `TURNSTILE_SITE_KEY` in `wrangler.jsonc`. The secret is
  `TURNSTILE_SECRET_KEY`, a Worker secret. It is never stored in git.

## Headers on every response

Served by `worker/index.ts`, with the table in `worker/headers.ts`:

- `Content-Security-Policy`: `default-src 'none'; script-src 'self'; style-src 'self' 'sha256-47DEQ...' 'sha256-StEa...'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'none'; frame-src 'none'; child-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests; require-trusted-types-for 'script'; trusted-types default` (full string in `worker/headers.ts`). The check page uses its own policy, described above.
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` (`same-origin` on the check page)
- `Permissions-Policy`: every feature the site does not use is denied; `fullscreen=(self)`
- `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`, `Cross-Origin-Resource-Policy: same-origin`, `Origin-Agent-Cluster: ?1`
- `X-DNS-Prefetch-Control: off`, `X-Permitted-Cross-Domain-Policies: none`
- `Cache-Control`: behind the check, pages are `private, no-cache`, build files under `/assets/` are
  `private, max-age=31536000, immutable`, and other files are `private, max-age=3600`. These responses also send
  `Vary: Cookie`. `robots.txt` and `favicon.svg` are `public, max-age=3600` and do not vary on the cookie.
  Check-page responses are `no-store`, and its two files are `public, max-age=3600`.

Two hashes appear in `style-src`. The first is for the one `<style>` element that the toast library
(Sonner) writes. The second is the hash of an empty string. Sonner and the animation library add an
empty `<style>` element before they fill it, and Chrome checks it on insertion. Neither allows
`unsafe-inline`. The small file `public/trusted-types-policy.js` is the only script that creates the
Trusted Types `default` policy, and it accepts only the empty string as HTML. The chart library clears its
container with `innerHTML = ""`, which Trusted Types would otherwise block.

## What was reviewed

- Source: every DOM sink and URL in `src/`, including the copied component registries (React Bits,
  Kokonut UI, Watermelon UI). Route parameters, the progress store, the certificate name field, the
  citation builder, external links and the glossary search.
- Worker: method handling, 404 logic, header coverage and the 2048-character limit.
- Build configuration: `wrangler.jsonc` (bindings, previews, observability), `package.json` pins (Wrangler 4.160.1),
  `package-lock.json`, install scripts of dependencies, and `npm audit --omit=dev`.
- Browser behavior: every route, a quiz, a checkpoint and the toasts, run in headless Chromium with
  Trusted Types enforced. The run records every violation, page error and request to another origin.

Method: the review read the source and ran bounded local checks, checked against Cloudflare's
security-audit guide. It did not probe any deployed URL.

## Findings

Only confirmed issues carry a severity. Hardening items are not vulnerabilities.

**Confirmed**

1. Crafted link blanked the glossary page (availability, low, fixed). `src/components/layout/ScrollToTop.tsx`
   decodes the URL hash with `decodeURIComponent`. A hash such as `#%` threw, and the whole page rendered
   empty. No data was exposed and no code ran. The fix catches the error and uses the raw hash.
2. Chart library crashed under Trusted Types (availability, fixed). ECharts clears its container with
   `innerHTML = ""`. Trusted Types blocked it on the home, progress and two lesson pages. Fixed by the
   default policy in `public/trusted-types-policy.js`, loaded from `index.html`.

**Hardening (not vulnerabilities)**

3. Branch previews are public. Each branch gets a preview build at `<branch>-tsa-webmaster.mmufassiruzzaman.workers.dev`
   (`preview_urls` is on in `wrangler.jsonc`), and anyone with the link can open it. A preview runs the same
   Worker and shows that branch's site, which may include work not yet released. Owner decision: keep previews
   for review, or set `preview_urls` to `false`.
4. Component code is copied, not pinned. `scripts/pull-registry.mjs` writes code from three registries
   into `src/`. It has no checksum. The copies are reviewed by hand and checked by `check:security`.
5. Runtime style elements from Motion. `src/components/activities/Sorter.tsx`, `src/components/activities/PromptLab.tsx`
   and two Kokonut button components (`hold-button.tsx`, `particle-button.tsx`) use `AnimatePresence mode="popLayout"`,
   which adds a `<style>` element. It is allowed by the empty-string hash. Changing `mode` to `"wait"` where
   it is used would remove the need for that hash.
6. Learners can edit their own saved progress in their browser. This only affects their own progress.

**Needs validation (cannot be checked from the repository)**

7. The live address: confirm the headers, HSTS, cache behavior and the human check after each deploy with
   `curl -sI <address>`. Local checks use `wrangler dev`.
8. Firefox and Safari do not enforce Trusted Types. Their CSP and header behavior was not tested.
9. Cloudflare account settings (rate limits, bot rules, the Turnstile widget and its secret, HSTS preload
    submission) are not in the repo.

## Re-run the checks

```
npm run check:security        # forbidden patterns in src/ and index.html
npm run typecheck             # app and Worker types
npm run build                 # build dist/
npm run test:headers          # headers, statuses, the check and the cookie, through wrangler dev
                              # (node scripts/serve-check.mjs; add Playwright for the browser check)
npm audit --omit=dev          # production dependencies
```

`serve-check.mjs` runs the browser step when Playwright is installed. Set `PLAYWRIGHT_PATH` to its
entry file, and `CHROME_PATH` to a Chromium binary, if they are not on the default search path.
