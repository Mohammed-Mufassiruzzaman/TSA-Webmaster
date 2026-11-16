// Home page.

import { page, ARROW, cover, pinImg, activity, COVER_ALT, MODULES } from "../shell.mjs";
import { BADGES } from "../../assets/js/course.js";

const first = MODULES[0];
export const firstUrl = `/learn/${first.id}/${first.lessons[0].id}/`;

const blurb = {
  foundations: "What AI is, how a model learns from examples, and why a chatbot can sound sure and be wrong.",
  toolkit: "Which tool fits which job, how to write a prompt that works, and how to check the answer.",
  ethics: "Honest schoolwork, bias, privacy, deepfakes and the cost of all that computing.",
};

const slices = MODULES.map(
  (m) => `        <a class="slice slice--${m.color}" href="/learn/#${m.id}">
          <span class="slice__text">
            <span class="slice__head"><span class="slice__n" aria-hidden="true">${m.n}</span><span class="slice__title"><span class="vh">Module ${m.n}: </span>${m.title}</span></span>
            <span class="slice__more"><span class="slice__more-in">
              <b>${m.tagline}</b>
              ${blurb[m.id]}
              <br><u>3 lessons and a checkpoint</u>
            </span></span>
          </span>
          <span class="slice__art">${cover(m.id, { sizes: "(max-width: 52rem) 100vw, 60vw", alt: COVER_ALT[m.id] })}</span>
        </a>`
).join("\n");

export const pinList = (mode) =>
  `<ul class="pins" data-pins="${mode}">
${BADGES.map(
  (b) => `            <li class="pin" data-pin="${b.id}">
              <span class="pin__img">${pinImg(b.id)}</span>
              <span class="pin__name">${b.name}<span class="vh" data-pin-sr></span></span>
              <span class="pin__how">${b.how}</span>
            </li>`
).join("\n")}
          </ul>`;

export const levelPanel = `<div class="level on-brand" data-level-panel>
            <p class="level__rank"><span class="level__n" data-level-n>Level 1</span><span class="level__name" data-level-name>Newcomer</span></p>
            <p class="level__xp"><span data-level-xp>0</span> XP</p>
            <div class="meter" role="progressbar" aria-label="Progress to the next level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
            <p class="level__next" data-level-next>100 XP to Level 2, Tinkerer</p>
          </div>`;

const main = `    <section class="hero on-brand">
      <div class="hero__copy">
        <h1 class="hero__title"><span>AI isn’t magic.</span> <span>Lift the lid.</span></h1>
        <p class="hero__sub">Unboxed is a free AI course for grades 9 to 12. Nine short lessons, hands-on demos, and pins you earn as you go.</p>
        <div class="hero__cta">
          <a class="btn btn--lg" href="${firstUrl}" data-continue><span data-continue-text>Start lesson one</span>${ARROW}</a>
          <a class="link" href="/learn/">See all lessons</a>
        </div>
        <a class="hero__down" href="#box" aria-label="Scroll to the modules"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a>
      </div>
      <div class="hero__art">
        <img src="/assets/img/hero-1200.webp" srcset="/assets/img/hero-760.webp 760w, /assets/img/hero-1200.webp 1200w, /assets/img/hero-1720.webp 1720w" sizes="(max-width: 62rem) 100vw, 55vw" width="1720" height="1520" alt="A black box with its lid lifting. A glowing miniature landscape rises out of it: snow-capped mountains at sunrise, a pine forest, a lighthouse, small wooden houses and a river made of glass marbles." fetchpriority="high" decoding="async">
      </div>
    </section>

    <div class="ticker" aria-hidden="true">
      <div class="ticker__track">
        ${[0, 1].map(() => ["Tokens", "Training data", "Prompts", "Hallucinations", "Bias", "Deepfakes", "Neural networks", "Citations", "Privacy", "Temperature", "Fact checks", "Labels"].map((w) => `<span>${w}</span><i></i>`).join("")).join("")}
      </div>
    </div>

    <section class="section section--dark on-brand" id="box" aria-labelledby="box-title">
      <div class="wrap">
        <div class="section__head">
          <h2 id="box-title">What’s in the box</h2>
          <p>Three modules. Start anywhere, though they build on each other in order.</p>
        </div>
        <div class="slices">
${slices}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="try-title">
      <div class="wrap tryit">
        <div class="tryit__copy">
          <h2 id="try-title">Try one right here</h2>
          <p>A chatbot writes by guessing the next word, again and again. This small model does the same thing. Pick four words and see what it builds.</p>
          <a class="link link--arrow" href="/learn/foundations/language-models/">Open the full lesson</a>
        </div>
${activity({
  type: "next-word",
  lesson: "home",
  title: "Next-word predictor",
  hint: "Choose a word, or let the model choose. The bars show how likely it thinks each next word is.",
  attrs: 'data-mode="teaser"',
  xp: 10,
  id: "tryit-panel",
}).replace('class="panel"', 'class="panel" style="margin-block:0"')}
      </div>
    </section>

    <section class="vista on-brand" aria-labelledby="vista-title">
      <div class="vista__art" data-parallax>
        <img src="/assets/img/vista-1400.webp" srcset="/assets/img/vista-800.webp 800w, /assets/img/vista-1400.webp 1400w, /assets/img/vista-2400.webp 2400w" sizes="100vw" width="2688" height="1152" alt="A wide valley at dusk. Dozens of small open boxes glow like lanterns across the hills, a river of glass marbles winds toward snow-capped mountains, and the sky is full of stars." loading="lazy" decoding="async">
      </div>
      <div class="wrap vista__in">
        <h2 id="vista-title">A whole course in one box</h2>
        <p>Short lessons you can finish between classes, and something to do with your hands in every one.</p>
        <dl class="stats">
          <div><dd data-count="9">9</dd><dt>lessons</dt></div>
          <div><dd data-count="6">6</dd><dt>kinds of hands-on lab</dt></div>
          <div><dd data-count="12">12</dd><dt>pins to earn</dt></div>
          <div><dd data-count="29">29</dd><dt>sources behind the facts</dt></div>
        </dl>
      </div>
    </section>

    <section class="section" aria-labelledby="kit-title">
      <div class="wrap">
        <div class="section__head">
          <h2 id="kit-title">Twelve pins to earn</h2>
          <p>Every activity and quiz pays out experience points. XP raises your level, and the pins mark the moments worth remembering. Progress saves in this browser, with no account.</p>
        </div>
        <div class="kit">
          ${levelPanel}
          <div class="tray">
            <div class="tray__head">
              <h3>The full set</h3>
              <span class="tray__count" data-pin-count>0 of 12 earned</span>
            </div>
            ${pinList("showcase")}
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tint" aria-labelledby="rules-title">
      <div class="wrap">
        <div class="section__head">
          <h2 id="rules-title">Use AI to learn more</h2>
          <p>The course keeps returning to three habits. They fit on an index card, and they hold up in every class.</p>
        </div>
        <ol class="habits">
          <li>
            <span class="habits__n" aria-hidden="true">1</span>
            <h3>Try it yourself first</h3>
            <p>Do the thinking, then bring in AI to quiz you, explain and give feedback.</p>
            <a class="link link--arrow" href="/learn/toolkit/study-smarter/">Study with AI</a>
          </li>
          <li>
            <span class="habits__n" aria-hidden="true">2</span>
            <h3>Check what it tells you</h3>
            <p>Chatbots predict words. Facts, quotes and numbers need a source you can open.</p>
            <a class="link link--arrow" href="/learn/foundations/language-models/">Why chatbots make things up</a>
          </li>
          <li>
            <span class="habits__n" aria-hidden="true">3</span>
            <h3>Say when you used it</h3>
            <p>Ask what is allowed, then disclose and cite the help you got.</p>
            <a class="link link--arrow" href="/learn/ethics/academic-integrity/">Your work, your name</a>
          </li>
        </ol>
      </div>
    </section>

    <section class="close on-brand" aria-labelledby="close-title">
      <div class="wrap close__in">
        <div class="close__copy">
          <h2 id="close-title">Lesson one takes eight minutes</h2>
          <p>It ends with a sorting game and your first pin.</p>
          <a class="btn btn--lg" href="${firstUrl}" data-continue><span data-continue-text>Start lesson one</span>${ARROW}</a>
        </div>
        <div class="close__art">
          <img src="/assets/img/empty-box-640.webp" srcset="/assets/img/empty-box-640.webp 640w, /assets/img/empty-box-1024.webp 1024w" sizes="(max-width: 62rem) 100vw, 45vw" width="1024" height="688" alt="An empty black box with its lid leaning on it. One small glowing marble has rolled far away across the floor." loading="lazy" decoding="async">
          <span class="floaters" aria-hidden="true">
            <img class="floater floater--a" src="/assets/img/pins/lid-lifted-160.webp" width="160" height="160" alt="" loading="lazy">
            <img class="floater floater--b" src="/assets/img/pins/perfect-score-160.webp" width="160" height="160" alt="" loading="lazy">
            <img class="floater floater--c" src="/assets/img/pins/sharp-eye-160.webp" width="160" height="160" alt="" loading="lazy">
          </span>
        </div>
      </div>
    </section>`;

export default {
  out: "index.html",
  html: page({
    title: "Unboxed: a free AI course for high school students",
    description: "Unboxed teaches grades 9 to 12 how AI works, how to use it well and how to use it fairly. Nine short lessons, hands-on demos, XP and twelve pins to earn.",
    bodyClass: "page-home",
    intro: true,
    main,
  }),
};
