# Security

Unboxed is a static website. It has no accounts, no database, no analytics, and no server-side code
beyond a small Cloudflare Worker. The Worker adds security headers, returns correct 404 and 405
responses, and runs a human check on a visitor's first visit. That check sets one cookie,
`__Host-unboxed_pass`. Progress is saved in the visitor's own browser.

## What the site protects against

| Threat | Control |
| --- | --- |
| Script injection (XSS) | Strict Content Security Policy: scripts only from this site. Trusted Types on: the browser refuses to turn strings into HTML or script. No `innerHTML`, `eval` or `new Function` in the code (checked by `npm run check:security`). |
| Third-party code or tracking | The course pages load nothing from another origin. Fonts are self-hosted. No analytics or ad scripts. The human check page is the only exception, and it loads Cloudflare Turnstile (see below). |
| Automated abuse | A human check by Cloudflare Turnstile on the first visit, before the course loads. A signed pass cookie lasts 12 hours. |
| Clickjacking | `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `frame-src 'none'`. |
| Downgrade and mixed content | HSTS with preload, `upgrade-insecure-requests`. |
| Data leaks through referrers or other sites | `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy: same-origin`. |
| Unneeded browser features | Permissions-Policy turns off camera, microphone, location, payment, USB and the rest. |
| Form, plugin or base-tag abuse | `form-action 'none'`, `object-src 'none'`, `base-uri 'none'`, `worker-src 'none'`. |
| Unsafe stored data | Saved progress is parsed defensively: only known keys are copied, types are checked, and prototype keys are dropped. Nothing is merged. |
| Unexpected requests | Only GET and HEAD are accepted (other methods get 405). The one POST route is the human check's verify endpoint. URLs over 2048 characters get 414. Unknown pages get a real 404. |

## Human check

On a first visit, the Worker sends the visitor to a check page. The check is done by Cloudflare Turnstile.
When the visitor passes it, the Worker sets a pass cookie, and the course loads.

- **Check page.** It has its own CSP. That policy allows `https://challenges.cloudflare.com` for script and
  frame. It has no Trusted Types or COEP header, because Turnstile's iframe needs neither.
- **Verify endpoint.** `/__human/verify` is the only POST route. It checks the request origin, the body size
  and the token length, then calls Turnstile's siteverify API. If the secret is missing, it fails closed and
  nothing passes.
- **Pass cookie.** `__Host-unboxed_pass`. It is HttpOnly, Secure and SameSite=Lax, lasts 12 hours, and is
  signed with HMAC-SHA256. It holds an expiry time and a signature, and nothing about the visitor.
- **Secret.** The Turnstile secret is a Cloudflare Pages secret. It is never stored in git.

## Headers on every response

Served by `worker/index.ts`, with the table in `worker/headers.ts`:

- `Content-Security-Policy`: `default-src 'none'; script-src 'self'; style-src 'self' 'sha256-47DEQ...' 'sha256-StEa...'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'none'; frame-src 'none'; child-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests; require-trusted-types-for 'script'; trusted-types default` (full string in `worker/headers.ts`). The check page uses its own policy, described above.
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`
- `Permissions-Policy`: every feature the site does not use is denied; `fullscreen=(self)`
- `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`, `Cross-Origin-Resource-Policy: same-origin`, `Origin-Agent-Cluster: ?1`
- `X-DNS-Prefetch-Control: off`, `X-Permitted-Cross-Domain-Policies: none`
- `Cache-Control`: build files are immutable for a year, HTML is always revalidated, and everything else is cached for an hour.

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
- Build configuration: `wrangler.jsonc` (bindings, previews, observability), `package.json` pins,
  `package-lock.json`, install scripts of dependencies, and `npm audit --omit=dev`.
- Browser behaviour: every route, a quiz, a checkpoint and the toasts, run in headless Chromium with
  Trusted Types enforced. The run records every violation, page error and request to another origin.

Method: the review read the source and ran bounded local checks, checked against Cloudflare's
security-audit guide. It did not probe any deployed URL.

## Findings

Only confirmed issues carry a severity. Hardening items are not vulnerabilities.

**Confirmed**

1. Crafted link blanks the glossary page (availability, low). `src/components/layout/ScrollToTop.tsx`
   decodes the URL hash with `decodeURIComponent`. A hash such as `#%` throws, and the whole page renders
   empty. No data is exposed and no code runs. Fix: catch the error and use the raw hash.
2. Chart library crashed under Trusted Types (availability, fixed). ECharts clears its container with
   `innerHTML = ""`. Trusted Types blocked it on the home, progress and two lesson pages. Fixed by the
   default policy in `public/trusted-types-policy.js`, loaded from `index.html`.

**Hardening (not vulnerabilities)**

3. Branch previews are public. Cloudflare Pages gives each branch a preview URL, and anyone with the link
   can open it. A preview shows that branch's static site, which may include work not yet released. Owner
   decision: keep previews for review, or turn them off in the Cloudflare Pages settings.
4. Component code is copied, not pinned. `scripts/pull-registry.mjs` writes code from three registries
   into `src/`. It has no checksum. The copies are reviewed by hand and checked by `check:security`.
5. Runtime style elements from Motion. `src/components/activities/Sorter.tsx` and
   `src/components/activities/PromptLab.tsx` use `AnimatePresence mode="popLayout"`, which adds a
   `<style>` element. It is allowed by the empty-string hash. Changing those two lines to `mode="wait"`
   would remove the need for that hash.
6. Chrome warns about the `bluetooth` Permissions-Policy token. It is a console warning only.
7. Learners can edit their own saved progress in their browser. This only affects their own progress.

**Needs validation (cannot be checked from the repository)**

8. The live address: confirm the headers, HSTS, cache behaviour and the human check after each deploy with
   `curl -sI <address>`. Local checks use `wrangler pages dev`.
9. Firefox and Safari do not enforce Trusted Types. Their CSP and header behaviour was not tested.
10. Cloudflare account settings (rate limits, bot rules, the Turnstile widget and its secret, HSTS preload
    submission) are not in the repo.

## Re-run the checks

```
npm run check:security        # forbidden patterns in src/ and index.html
npm run typecheck             # app and Worker types
npx vite build                # build dist/
node scripts/serve-check.mjs  # headers, statuses, and (with Playwright) the browser check
npm audit --omit=dev          # production dependencies
```

`serve-check.mjs` runs the browser step when Playwright is installed. Set `PLAYWRIGHT_PATH` to its
entry file, and `CHROME_PATH` to a Chromium binary, if they are not on the default search path.
