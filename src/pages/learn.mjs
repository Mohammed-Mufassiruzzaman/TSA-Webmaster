// Lesson index: every module and step on one page.

import { page, cover, COVER_ALT, MODULES, XP } from "../shell.mjs";

const lessonXp = XP.activity + XP.question * 3 + XP.lesson;
const cpXp = XP.checkpointQuestion * 6 + XP.checkpointPass;

const summary = {
  "what-is-ai": "A plain definition, four terms people mix up, and a sorting game.",
  "how-machines-learn": "Data, labels and training. Teach a small model by labelling songs.",
  "language-models": "Tokens, probability and hallucinations. Run a tiny language model.",
  "ai-tools": "Six kinds of AI tools, and how to match one to the job.",
  "prompting": "Six ingredients of a strong prompt, with a lab to try them.",
  "study-smarter": "Five study moves, four checks, and a hunt for made-up claims.",
  "academic-integrity": "The traffic-light test, disclosure and a citation builder.",
  "bias-and-fairness": "Three documented cases, and a lab where you close the gap.",
  "privacy-and-truth": "What to keep out of a prompt, deepfakes and energy use.",
};

const blocks = MODULES.map((m) => {
  const rows = m.lessons
    .map(
      (l) => `          <li>
            <a class="row" href="/learn/${m.id}/${l.id}/" data-step="${m.id}/${l.id}">
              <span class="dot" aria-hidden="true"></span>
              <span class="row__title">${l.title}<small>${summary[l.id]}</small></span>
              <span class="row__meta">${l.mins} min · ${lessonXp} XP</span>
              <span class="row__state" data-step-state>Not started</span>
            </a>
          </li>`
    )
    .join("\n");
  return `      <section class="module module--${m.color}" id="${m.id}" aria-labelledby="${m.id}-title">
        <div class="module__band">
          <div class="module__head">
            <span class="module__n" aria-hidden="true">${m.n}</span>
            <div>
              <h2 id="${m.id}-title"><span class="vh">Module ${m.n}: </span>${m.title}</h2>
              <p>${m.tagline}</p>
            </div>
          </div>
          <div class="module__art">${cover(m.id, { sizes: "22rem", alt: COVER_ALT[m.id] })}</div>
        </div>
        <ol class="module__list">
${rows}
          <li>
            <a class="row" href="/learn/${m.id}/checkpoint/" data-step="${m.id}/checkpoint">
              <span class="dot" aria-hidden="true"></span>
              <span class="row__title">${m.title} checkpoint<small>Six questions on the whole module. Four correct to pass.</small></span>
              <span class="row__meta">6 questions · ${cpXp} XP</span>
              <span class="row__state" data-step-state>Not started</span>
            </a>
          </li>
        </ol>
      </section>`;
}).join("\n\n");

const main = `    <div class="wrap">
      <header class="page-head">
        <h1>All lessons</h1>
        <p class="lede">Nine lessons and three checkpoints, about two hours in total. Each lesson has reading, one hands-on activity and a three-question check. Nothing is locked, so you can take them in any order.</p>
      </header>

${blocks}

      <p class="lede" style="margin-block:2.5rem clamp(3rem,7vw,5rem)">Finished everything? Your <a class="link" href="/progress/">progress page</a> has a certificate waiting.</p>
    </div>`;

export default {
  out: "learn/index.html",
  html: page({
    title: "All lessons · Unboxed",
    description: "The full Unboxed course: three modules on how AI works, how to use it well and how to use it fairly, with nine lessons and three checkpoints.",
    nav: "learn",
    main,
  }),
};
