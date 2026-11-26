# Unboxed

Unboxed is a free AI literacy course for US high school students (grades 9 to 12).
It was built for the TSA High School Webmaster event, 2026-27, with the theme
"AI learning portal".

The course has three modules: Foundations (how AI actually works), Toolkit (using
AI well) and Ethics (using AI right). Each module has three lessons and a checkpoint
quiz. Every lesson has a reading, one interactive activity and a three-question quick
check. Learners earn experience points (XP), move up six levels, collect twelve pins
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

Unboxed is a React application. The stack, pinned to exact versions in `package.json`:

- React 19.3.1 and React DOM 19.3.1, with React Router 7.18.5 in library mode
- Vite 7.3.8 with `@vitejs/plugin-react` 5.2.0, and TypeScript 5.9.3 in strict mode
- Tailwind CSS 4.3.5 through `@tailwindcss/vite`
- Motion 12.43.0 for component animation, and Anime.js 4.5.0 for line drawing and celebrations
- Apache ECharts 6.1.0 for every chart, tree-shaken
- Sonner 2.0.8 for toasts and Lucide React 1.72.0 for icons
- React Bits, Kokonut UI and Watermelon UI component code, copied into `src/` and adapted
- Geist and Geist Mono (`@fontsource-variable` 5.3.0), self-hosted
- Cloudflare Workers with static assets (Wrangler 4.160.1) and a small security Worker

**No website builder or content management system was used.** Every page is code in this repository.

## Repository layout

```
index.html          Vite entry page (title and meta tags only)
src/                the application: pages, lessons, activities, components, styles
  content/          lesson pages, glossary, references and the technology table
  lib/              course map (course.ts), progress store (store.ts), helpers
worker/             the Cloudflare Worker that adds security headers in front of the assets
public/             favicon, web manifest, robots.txt, the trusted-types policy, docs/*.pdf
docs/               SECURITY.md (security summary) and pdf/ (the two TSA PDF working copies)
scripts/            build-pdfs.mjs, check-security.mjs, pull-registry.mjs and the test scripts
wrangler.jsonc      Worker name, static assets folder (dist/) and preview settings
```

## Commands

Use Node.js 22.12 or newer.

```bash
npm ci                          # install exact versions from package-lock.json
npm run dev                     # local development server
npm run build                   # type check, then build the site into dist/
npm run typecheck               # type check the app and the Worker
npm run check:security          # scan src/ and index.html for unsafe code patterns
npm run test:e2e                # browser tests of every route, activity and quiz
npm run test:layout             # layout checks at phone and desktop widths
npm run test:headers            # check the Worker's security headers and status codes
node scripts/build-pdfs.mjs     # print docs/pdf/*.html to public/docs/*.pdf (Playwright)
```

`build-pdfs.mjs` fails if the student copyright checklist is not exactly one page, or if
the resources and AI reflection is more than four pages.

## Hosting and deployment

The site runs on Cloudflare Workers with static assets. Cloudflare Workers Builds deploys
it from GitHub. Pushes to `main` deploy production. Pushes to any other branch get their
own preview URL, which `wrangler.jsonc` enables with `preview_urls`.

## Security

The site has no accounts, cookies, analytics or third-party requests. The Worker sends a
strict Content Security Policy with Trusted Types, HSTS, and frame and referrer controls.
The full summary, the findings and the commands to re-check them are in
[`docs/SECURITY.md`](docs/SECURITY.md).

## Privacy and saved progress

Progress is stored only in the visitor's own browser, in `localStorage` under the key
`unboxed:progress:v1`. Nothing is sent to a server. Clearing site data resets progress.

## AI use

The AI disclosure is on the Sources page at `/sources#ai-disclosure`. It names every AI
tool used to build the site and what each one did. No AI model runs on the published site.
The next-word demo is a small word-pair counter in the browser, and the sample chatbot replies
were written in advance.

## TSA PDFs

The two TSA documents are in `public/docs/`, where the Sources page links them:

- `student-copyright-checklist.pdf` (one page)
- `resources-and-ai-reflection.pdf` (up to four pages)

Their HTML working copies are in `docs/pdf/`, with the shared stylesheet `_doc.css`.
Run `node scripts/build-pdfs.mjs` after editing them. Before submission, the team
completes section 5 of the reflection, transfers both documents to the official TSA
forms from the 2027 and 2028 Forms Appendix, and replaces the working copies.

## Credits and licenses

Geist and Geist Mono are under the SIL Open Font License 1.1. Kokonut UI and Watermelon UI
code is used under the MIT License. React Bits code is used under the MIT License with the
Commons Clause, which allows use as part of a website. The full list of references, the
technology table and the copyright statement are on the Sources page.
