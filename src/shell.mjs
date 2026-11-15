// Shared page shell and small HTML helpers used by tools/build.mjs.
// Every page on the site gets the same head, header and footer from here.

import { MODULES, STEPS, XP } from "../assets/js/course.js";

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const BOX = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="11" width="16" height="10.5" rx="1" fill="currentColor"/><rect x="3" y="4.6" width="18" height="3.6" rx=".8" fill="currentColor" transform="rotate(-14 12 6.4)"/></svg>`;
export const ARROW = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

const NAV = [
  ["learn", "/learn/", "Lessons"],
  ["progress", "/progress/", "Progress"],
  ["glossary", "/glossary/", "Glossary"],
  ["sources", "/sources/", "Sources"],
];

export function page({ title, description, bodyClass = "", nav = null, main, noindex = false, intro = false }) {
  const links = NAV.map(
    ([id, href, label]) => `<li><a href="${href}"${id === nav ? ' aria-current="page"' : ""}>${label}</a></li>`
  ).join("\n            ");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">${noindex ? '\n  <meta name="robots" content="noindex">' : ""}
  <meta name="theme-color" content="#161c5e">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Unboxed">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="/assets/img/share.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/atkinson-next.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/site.css">
  <script type="module" src="/assets/js/site.js"></script>${intro ? `
  <script>
    // Play the lid intro once per browser session, on the home page only.
    try {
      if (!sessionStorage.getItem("unboxed:intro")) {
        document.documentElement.dataset.intro = "1";
        sessionStorage.setItem("unboxed:intro", "1");
      }
    } catch (err) {}
  </script>` : ""}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ""}>
${intro ? `  <div class="lid" aria-hidden="true"><span class="brand">${BOX}<span>Unboxed</span></span></div>
` : ""}  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header on-brand">
    <div class="wrap site-header__in">
      <a class="brand" href="/" aria-label="Unboxed home">${BOX}<span>Unboxed</span></a>
      <nav class="nav" aria-label="Main">
        <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-list">Menu</button>
        <ul class="nav__list" id="nav-list">
            ${links}
        </ul>
      </nav>
      <a class="xp-chip" href="/progress/" data-xp-chip aria-label="Your progress: level 1, 0 experience points. Open the progress page.">
        <span><span class="xp-chip__lvl"><span data-xp-level>Level 1</span> · </span><span data-xp-total>0 XP</span></span>
        <span class="xp-chip__bar" aria-hidden="true"><i data-xp-bar></i></span>
      </a>
    </div>
  </header>

  <main id="main">
${main}
  </main>

  <footer class="site-footer">
    <div class="wrap site-footer__in">
      <div>
        <a class="brand" href="/" aria-label="Unboxed home">${BOX}<span>Unboxed</span></a>
        <p>A student-built AI course for grades 9 to 12, made for the 2026-27 TSA High School Webmaster event.</p>
      </div>
      <nav aria-label="Course">
        <h2>Course</h2>
        <ul>
          <li><a href="/learn/">All lessons</a></li>
          <li><a href="/learn/#foundations">1 Foundations</a></li>
          <li><a href="/learn/#toolkit">2 Toolkit</a></li>
          <li><a href="/learn/#ethics">3 Ethics</a></li>
        </ul>
      </nav>
      <nav aria-label="Site">
        <h2>Site</h2>
        <ul>
          <li><a href="/progress/">Your progress</a></li>
          <li><a href="/glossary/">Glossary</a></li>
          <li><a href="/sources/">Sources and AI disclosure</a></li>
        </ul>
      </nav>
    </div>
  </footer>
</body>
</html>
`;
}

// ---- Picture helpers --------------------------------------------------------

export const cover = (id, { sizes = "(max-width: 52rem) 100vw, 24rem", lazy = true, alt = "" } = {}) =>
  `<img src="/assets/img/cover-${id}-640.webp" srcset="/assets/img/cover-${id}-640.webp 640w, /assets/img/cover-${id}-1024.webp 1024w" sizes="${sizes}" width="1024" height="688" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;

export const pinImg = (id, alt = "") =>
  `<img src="/assets/img/pins/${id}-160.webp" srcset="/assets/img/pins/${id}-160.webp 1x, /assets/img/pins/${id}-320.webp 2x" width="160" height="160" alt="${esc(alt)}" loading="lazy" decoding="async">`;

export const COVER_ALT = {
  foundations: "A tiny landscape rising out of an open black box: hills of glass marbles sorted by color, an abacus bridge, dice for boulders and wooden blocks stacked like a rising bar chart.",
  toolkit: "A tiny workshop town rising out of an open black box: pencils as towers, a wrench as a bridge, index-card rooftops and a flashlight lighthouse casting a warm beam.",
  ethics: "A tiny garden rising out of an open black box: a brass balance scale as the monument, a compass set into the plaza, a padlocked gate, lanterns and a small traffic light.",
};

// ---- Quiz helpers -----------------------------------------------------------

let qid = 0;
// q("Question?", ["a", "b", "c", "d"], 1, "Why b is right.")
export const q = (text, options, answer, why) => ({ text, options, answer, why });

function questionHtml(item, n) {
  qid += 1;
  const keys = "abcd";
  const opts = item.options
    .map(
      (opt, i) =>
        `<label class="opt"><input type="radio" name="q${qid}" value="${keys[i]}"><span class="opt__key" aria-hidden="true">${keys[i]}</span><span>${opt}</span><span class="opt__mark"></span></label>`
    )
    .join("\n            ");
  return `        <fieldset class="q" data-answer="${keys[item.answer]}">
          <legend><span class="num">${n}.</span> ${item.text}</legend>
          <div class="opts">
            ${opts}
          </div>
          <p class="q__fb" role="status" hidden>${item.why}</p>
        </fieldset>`;
}

export function quickCheck(lessonKey, questions) {
  const i = STEPS.findIndex((s) => s.key === lessonKey);
  const next = STEPS[i + 1];
  const nextLabel = next ? (next.kind === "checkpoint" ? "Take the checkpoint" : "Next lesson") : "See your progress";
  return `      <section class="panel" data-quiz="lesson" data-lesson="${lessonKey}" data-next-url="${next ? next.url : "/progress/"}" data-next-title="${nextLabel}" aria-labelledby="qc-title">
        <div class="panel__head">
          <h2 class="panel__title" id="qc-title">Quick check</h2>
          <span class="panel__xp">+${XP.question} XP each, +${XP.lesson} XP to finish</span>
        </div>
        <p class="panel__hint">Three questions on this lesson. A wrong answer costs nothing, so try again until each one is right.</p>
${questions.map((item, n) => questionHtml(item, n + 1)).join("\n")}
        <div class="panel__foot" data-quiz-foot></div>
        <noscript><p>Turn on JavaScript to check your answers and earn XP.</p></noscript>
      </section>`;
}

export function checkpoint(moduleId, questions) {
  const i = STEPS.findIndex((s) => s.key === `${moduleId}/checkpoint`);
  const next = STEPS[i + 1];
  return `      <section class="panel" data-quiz="checkpoint" data-module="${moduleId}" data-next-url="${next ? next.url : "/progress/"}" data-next-title="${next ? "Start the next module" : "See your progress"}" aria-labelledby="cp-title">
        <div class="panel__head">
          <h2 class="panel__title" id="cp-title">Six questions</h2>
          <span class="panel__xp">+${XP.checkpointQuestion} XP each, +${XP.checkpointPass} XP to pass</span>
        </div>
        <p class="panel__hint">Answer all six, then check them together. Four or more correct passes the checkpoint. A perfect run earns the Perfect Score pin.</p>
${questions.map((item, n) => questionHtml(item, n + 1)).join("\n")}
        <div class="panel__foot" data-quiz-foot></div>
        <noscript><p>Turn on JavaScript to check your answers and earn XP.</p></noscript>
      </section>`;
}

// ---- Activity helper --------------------------------------------------------

export function activity({ type, lesson, title, hint, data = null, attrs = "", xp = XP.activity, id = "act-title" }) {
  return `      <section class="panel" data-activity="${type}" data-lesson="${lesson}"${attrs ? ` ${attrs}` : ""} aria-labelledby="${id}">
        <div class="panel__head">
          <h2 class="panel__title" id="${id}">${title}</h2>
          ${xp ? `<span class="panel__xp">+${xp} XP</span>` : ""}
        </div>
        <p class="panel__hint">${hint}</p>
        <div data-mount></div>${data ? `\n        <script type="application/json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>` : ""}
        <noscript><p>This activity needs JavaScript. The rest of the lesson works without it.</p></noscript>
      </section>`;
}

// ---- Lesson shell -----------------------------------------------------------

const ord = ["first", "second", "third"];

export function lessonPage({ key, description, body, sources = [] }) {
  const stepIndex = STEPS.findIndex((s) => s.key === key);
  const step = STEPS[stepIndex];
  const mod = step.module;
  const isCheckpoint = step.kind === "checkpoint";
  const lessonIndex = mod.lessons.findIndex((l) => `${mod.id}/${l.id}` === key);
  const lesson = mod.lessons[lessonIndex];
  const prev = STEPS[stepIndex - 1];
  const next = STEPS[stepIndex + 1];
  const moduleSteps = STEPS.filter((s) => s.module.id === mod.id);
  const maxXp = XP.activity + XP.question * 3 + XP.lesson;
  const cpXp = XP.checkpointQuestion * 6 + XP.checkpointPass;

  const rail = moduleSteps
    .map(
      (s) =>
        `<li data-step="${s.key}"><a href="${s.url}"${s.key === key ? ' aria-current="page"' : ""}><span class="dot" aria-hidden="true"></span><span>${esc(s.title)}<span class="vh" data-step-sr></span></span></a></li>`
    )
    .join("\n            ");

  const srcList = sources.length
    ? `
        <h2>Sources for this lesson</h2>
        <ul>
          ${sources.map(([id, label]) => `<li><a href="/sources/#${id}">${label}</a></li>`).join("\n          ")}
        </ul>`
    : "";

  const pager = `
        <nav class="pager" aria-label="Previous and next">
          ${prev ? `<a class="prev" href="${prev.url}"><small>Previous</small><b>${esc(prev.title)}</b></a>` : ""}
          ${next ? `<a class="next" href="${next.url}"><small>Next</small><b>${esc(next.title)}</b></a>` : `<a class="next" href="/progress/"><small>Next</small><b>Your progress</b></a>`}
        </nav>`;

  const main = `    <div class="band band--${mod.color} on-brand">
      <div class="wrap band__in">
        <div class="band__copy">
          <nav aria-label="Breadcrumb">
            <ol class="band__crumbs">
              <li><a href="/learn/">Lessons</a></li>
              <li><a href="/learn/#${mod.id}">Module ${mod.n}: ${mod.title}</a></li>
              <li aria-current="page">${isCheckpoint ? "Checkpoint" : `Lesson ${lessonIndex + 1} of ${mod.lessons.length}`}</li>
            </ol>
          </nav>
          <h1>${esc(step.title)}</h1>
          <p class="band__meta">${isCheckpoint ? `<span>6 questions</span><span>Up to ${cpXp} XP</span>` : `<span>${lesson.mins} minutes</span><span>Up to ${maxXp} XP</span>`}</p>
        </div>
        <div class="band__art">${cover(mod.id, { lazy: false })}</div>
      </div>
    </div>

    <div class="wrap lesson">
      <nav class="rail" aria-label="${mod.title} lessons">
        <h2>Module ${mod.n}: ${mod.title}</h2>
        <ol>
            ${rail}
        </ol>
      </nav>

      <article class="prose">
${body}
${srcList}
${pager}
      </article>
    </div>`;

  return page({
    title: `${step.title} · Unboxed`,
    description,
    nav: "learn",
    main,
  });
}

export { MODULES, STEPS, XP, ord };
