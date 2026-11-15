# Unboxed

An AI learning portal for high school students, built for the TSA High School
Webmaster event (2026-27 theme: Artificial Intelligence learning portal).

Unboxed teaches how AI works, how to use it well and how to use it fairly:
three modules, nine lessons, three checkpoints, six kinds of interactive
activity, experience points, six levels, twelve pins and a printable
certificate.

## How it meets the challenge

| Requirement | Where |
| --- | --- |
| Educational content, fundamental AI concepts | Module 1, Foundations (`/learn/foundations/…`) |
| Educational content, practical tools and techniques | Module 2, Toolkit (`/learn/toolkit/…`) |
| Educational content, ethical AI usage | Module 3, Ethics (`/learn/ethics/…`) |
| Gamification | XP for every activity and quiz, levels, 12 pins, toasts, certificate |
| Progress tracking | Header XP chip on every page, `/progress/` dashboard, done marks on `/learn/` and in each lesson rail |
| Reference page with all four items | `/sources/` (references, copyright and permissions, both PDFs) |
| Framework documentation | `/sources/#technology` (no framework is used) |

## How it is built

Hand-coded HTML, CSS and JavaScript. No framework, no website builder, no
CMS, no third-party scripts, no tracking.

```
index.html, learn/, progress/, …   the published pages (plain static HTML)
assets/css/site.css                 one stylesheet
assets/js/                          course data, progress store, quizzes, activities
assets/img/, assets/fonts/          images (WebP) and self-hosted fonts
docs/                               the two TSA PDFs and the design boards
src/shell.mjs                       the shared header, footer and HTML helpers
src/pages/*.mjs                     the content of every page
src/docs/*.html                     sources for the two PDFs
tools/build.mjs                     stamps src/ into the published pages
```

### Changing the site

Page content lives in `src/pages/`. After an edit, rebuild and commit both the
source and the generated pages:

```bash
node tools/build.mjs
```

The build script has no dependencies and only needs Node.js 18 or newer.
Styles and scripts in `assets/` are used as they are, with no build step.

### Previewing locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. Links are root-relative, so the site needs
a server and will not work when opened as a file.

### Updating the PDFs

Open `src/docs/student-copyright-checklist.html` or
`src/docs/resources-and-ai-reflection.html` through the local server, print to
PDF (Letter, background graphics on) and save over the file in `docs/`.

## Deployment

The repository is connected to Cloudflare. Every push to the production branch
publishes the site. No build command is needed.

- **Cloudflare Pages:** framework preset `None`, build command empty, build
  output directory `/`.
- **Cloudflare Workers:** `wrangler.jsonc` serves the repository root as static
  assets and `.assetsignore` keeps `src/` and `tools/` off the site.

## Before submitting to TSA

1. Replace the two working-copy PDFs in `docs/` with the completed official
   forms from the TSA 2027 and 2028 Forms Appendix (same file names).
2. Write the team reflection in section 5 of the Resources and AI Reflection.
3. Read every lesson and the AI disclosure on `/sources/`, and edit anything
   that does not match how the team worked.
4. Test the live URL in Chrome, Edge, Firefox and on a phone.

## Credits

Fonts: Bricolage Grotesque, Atkinson Hyperlegible Next and Atkinson
Hyperlegible Mono (SIL Open Font License 1.1). Images were generated for this
site with Higgsfield. The full source list and AI disclosure are on the
Sources page. The design brief is in `docs/design-brief.md`.
