# Unboxed

Unboxed is a free AI literacy course for US high school students (grades 9 to 12).
It was built for the TSA High School Webmaster event, 2026-27, with the theme
"AI learning portal".

The course has three modules: Foundations (how AI actually works), Toolkit (using
AI well), and Ethics (using AI right). Each module has three lessons and a checkpoint
quiz. Every lesson has a reading, one interactive activity, and a three-question quick
check. Learners earn experience points (XP), move up six levels, collect twelve pins,
and print a certificate. The site also has a 34-term glossary and a Sources page.

## TSA requirements

| Requirement | Where it is met |
| --- | --- |
| Educational content: fundamental AI concepts | Module 1, Foundations: `/learn/foundations/what-is-ai`, `/learn/foundations/how-machines-learn`, `/learn/foundations/language-models` |
| Educational content: practical tools and techniques | Module 2, Toolkit: `/learn/toolkit/ai-tools`, `/learn/toolkit/prompting`, `/learn/toolkit/study-smarter` |
| Educational content: ethical AI use | Module 3, Ethics: `/learn/ethics/academic-integrity`, `/learn/ethics/bias-and-fairness`, `/learn/ethics/privacy-and-truth` |
| Checkpoint quiz per module | `/learn/<module>/checkpoint` for each of the three modules |
| Gamification | XP, six levels, twelve pins and celebrations; progress on `/progress` |
| Progress dashboard | `/progress`, with the XP chip in the header on every page |
| Printable certificate | `/certificate` |
| Glossary | `/glossary` |
| Reference page | `/sources`: references (`/sources#references`), technology (`/sources#technology`), security (`/sources#security`), copyright and permissions (`/sources#copyright`), AI disclosure (`/sources#ai-disclosure`), and both TSA PDFs (`/sources#forms`) |

The lessons are listed on `/learn`. The module structure lives in `src/lib/course.ts`.

## How it is built

Unboxed is a React application. The stack is pinned to exact versions in `package.json`:

- React 19.3.1 and React DOM 19.3.1, with React Router 7.18.5 in library mode
- Vite 7.3.8 with `@vitejs/plugin-react` 5.2.0, and TypeScript 5.9.3 in strict mode
- Tailwind CSS 4.3.5 through `@tailwindcss/vite`
- Motion 12.43.0 for component animation, Anime.js 4.5.0 for line drawing and celebrations, and GSAP 3.15.1 with @gsap/react 2.1.2 for scroll reveals (free under GSAP's Standard "No Charge" License)
- Apache ECharts 6.1.0 for every chart, tree-shaken
- Sonner 2.0.8 for toasts, and Lucide React 1.72.0 for icons
- React Bits, Kokonut UI and Watermelon UI component code, copied into `src/` and adapted (one count-up, one hold button and one checklist)
- Inter Tight, the main typeface, and Geist Mono for small labels (`@fontsource-variable` 5.3.0), self-hosted
- A Cloudflare Worker with static assets for the site, with a small security Worker that checks every request and runs the human check (Cloudflare Turnstile). Local checks use Wrangler 4.160.1.

**No website builder or content management system was used.** Every page is code in this repository.

## Repository layout

```
index.html          Vite entry page (title and meta tags only)
src/                the application: pages, lessons, activities, components, styles
  content/          lesson pages, glossary, references and the technology table
  lib/              course map (course.ts), progress store (store.ts), helpers
worker/             the security Worker: security headers, the human check, and the 404 and 405 responses
public/             favicon, web manifest, robots.txt, the trusted-types policy, docs/*.pdf, video/ (lesson videos, captions, posters)
docs/               SECURITY.md (security summary) and pdf/ (the two TSA PDF working copies)
scripts/            build-pdfs.mjs, check-security.mjs, pull-registry.mjs and the test scripts
wrangler.jsonc      Cloudflare configuration: the Worker, the static assets folder (dist/) and preview settings
```

## Commands

Use Node.js 22.12 or newer.

```bash
npm ci                          # install exact versions from package-lock.json
npm run dev                     # local development server
npm run build                   # type check, then build the site with Vite into dist/
npm run typecheck               # type check the app and the Worker
npm run check:security          # scan src/ and index.html for unsafe code patterns
npm run test:e2e                # browser tests of every route, activity and quiz
npm run test:layout             # layout checks at phone and desktop widths
npm run test:headers            # check headers and status codes through wrangler dev (Cloudflare test keys)
node scripts/build-pdfs.mjs     # print docs/pdf/*.html to public/docs/*.pdf (Playwright)
```

`build-pdfs.mjs` fails if the student copyright checklist is not exactly one page, or if
the resources and AI reflection runs past four pages.

## Hosting and deployment

The site is a Cloudflare Worker named `tsa-webmaster`, with static assets, at
https://tsa-webmaster.mmufassiruzzaman.workers.dev. The Worker is `worker/index.ts`. Wrangler bundles it,
and `run_worker_first` sends every request through it before the static files. The static files come
from the `dist/` folder that `npm run build` makes.

Cloudflare Workers Builds builds the site from GitHub. Pushes to `main` deploy production with
`npx wrangler deploy`. Each other branch gets a preview build, run with `npx wrangler preview`. The
`redesign` branch preview is at https://redesign-tsa-webmaster.mmufassiruzzaman.workers.dev.

## Security

The site has no accounts, no analytics, no trackers, and no ads. Visitors pass a human check
by Cloudflare Turnstile before the course loads. A pass sets one cookie, `__Host-unboxed_pass`,
which lasts 12 hours, so the visitor is not asked again in that time. To run the check, Turnstile
receives the visitor's browser signals and IP address. Nothing else about the visitor is sent
anywhere. After the check, the course loads nothing from other sites. The Worker sends a strict
Content Security Policy with Trusted Types, HSTS, and frame and referrer controls. The check
page itself uses `Referrer-Policy: same-origin`, so its form post carries the site's origin. The full summary, the findings, and the commands to re-check them are in
[`docs/SECURITY.md`](docs/SECURITY.md).

## Privacy and saved progress

Progress is stored only in the visitor's own browser, in `localStorage` under the key
`unboxed:progress:v1`. Nothing you type is sent anywhere. Clearing site data resets progress.

The human check sets one cookie, `__Host-unboxed_pass`, after a visitor passes it. It is HttpOnly,
Secure and SameSite=Lax, and it expires after 12 hours. The cookie holds an expiry time and a
signature, and nothing about the visitor. To run the check, Cloudflare Turnstile receives the
visitor's browser signals and IP address; nothing else about the visitor is sent anywhere.

## AI use

The Sources page at `/sources#ai-disclosure` explains how the team used generative AI and how
it checked the results. The Resources and AI Reflection, `public/docs/resources-and-ai-reflection.pdf`,
gives the full record. No AI model runs on the published site. The next-word demo is a small
word-pair counter in the browser, and the sample chatbot replies were written in advance.
The lesson videos are narrated by an AI voice, Kokoro-82M (hexgrad, voice af_heart, Apache-2.0).
The videos were rendered with our own HTML renderer and ffmpeg. The site has no AI-generated images.

## TSA PDFs

The two TSA documents are in `public/docs/`, where the Sources page links them:

- `student-copyright-checklist.pdf` (one page)
- `resources-and-ai-reflection.pdf` (up to four pages)

Their HTML working copies are in `docs/pdf/`, with the shared stylesheet `_doc.css`.
Run `node scripts/build-pdfs.mjs` after editing them. Before submission, the team
completes section 5 of the reflection, transfers both documents to the official TSA
forms from the 2027 and 2028 Forms Appendix, and replaces the working copies.

## Credits and licenses

Inter Tight and Geist Mono are under the SIL Open Font License 1.1. Kokonut UI and Watermelon UI
code is used under the MIT License. React Bits code is used under the MIT License with the
Commons Clause, which allows use as part of a website. GSAP and @gsap/react are free to use
under GSAP's Standard "No Charge" License from Webflow. Kokoro-82M, the narration voice, is under the Apache License 2.0.
FFmpeg, which encodes the lesson videos, is under the LGPL. The full list of references, the
technology table, and the copyright statement are on the Sources page.
