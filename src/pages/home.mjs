// Home page.

import { page, ARROW, activity, MODULES } from "../shell.mjs";
import { BADGES } from "../../assets/js/course.js";
import { pinSvg } from "../../assets/js/pins.js";

const first = MODULES[0];
export const firstUrl = `/learn/${first.id}/${first.lessons[0].id}/`;

const blurb = {
  foundations: "What AI is, how a model learns from examples, and why a chatbot can sound sure and be wrong.",
  toolkit: "Which tool fits which job, how to write a prompt that works, and how to check the answer.",
  ethics: "Honest schoolwork, bias, privacy, deepfakes and the cost of all that computing.",
};

// Small drawings for each module, made of plain SVG shapes and animated in CSS.
const dots = [
  [18, 62, 0], [30, 44, 0], [44, 70, 0], [52, 50, 0], [36, 82, 0], [64, 78, 0], [24, 86, 0],
  [78, 30, 1], [92, 46, 1], [104, 24, 1], [118, 40, 1], [96, 64, 1], [124, 62, 1], [110, 80, 1],
];
export const glyph = {
  foundations: `<svg class="glyph glyph--learn" viewBox="0 0 140 104" aria-hidden="true" focusable="false">${dots
    .map(([x, y, k], i) => `<circle class="${k ? "on" : "off"}" style="--i:${i}" cx="${x}" cy="${y}" r="4.2"/>`)
    .join("")}<line class="cut" x1="34" y1="8" x2="104" y2="98"/></svg>`,
  toolkit: `<svg class="glyph glyph--prompt" viewBox="0 0 140 104" aria-hidden="true" focusable="false"><rect class="l l1" x="10" y="16" width="120" height="9" rx="4.5"/><rect class="l l2" x="10" y="36" width="92" height="9" rx="4.5"/><rect class="l l3" x="10" y="56" width="108" height="9" rx="4.5"/><rect class="l l4" x="10" y="76" width="56" height="9" rx="4.5"/><rect class="caret" x="72" y="74" width="3" height="13" rx="1.5"/></svg>`,
  ethics: `<svg class="glyph glyph--fair" viewBox="0 0 140 104" aria-hidden="true" focusable="false"><line class="base" x1="10" y1="92" x2="130" y2="92"/><line class="goal" x1="10" y1="26" x2="130" y2="26"/><rect class="bar bar--a" x="34" y="20" width="26" height="72" rx="5"/><rect class="bar bar--b" x="80" y="20" width="26" height="72" rx="5"/></svg>`,
};

const cards = MODULES.map(
  (m) => `        <a class="mcard mcard--${m.color}" href="/learn/#${m.id}">
          <span class="mcard__art">${glyph[m.id]}</span>
          <span class="mcard__n" aria-hidden="true">0${m.n}</span>
          <span class="mcard__title"><span class="vh">Module ${m.n}: </span>${m.title}</span>
          <span class="mcard__tag">${m.tagline}</span>
          <span class="mcard__text">${blurb[m.id]}</span>
          <span class="mcard__go">3 lessons and a checkpoint ${ARROW}</span>
        </a>`
).join("\n");

export const pinList = (mode) =>
  `<ul class="pins" data-pins="${mode}">
${BADGES.map(
  (b) => `            <li class="pin" data-pin="${b.id}">
              <span class="pin__img">${pinSvg(b.id)}</span>
              <span class="pin__name">${b.name}<span class="vh" data-pin-sr></span></span>
              <span class="pin__how">${b.how}</span>
            </li>`
).join("\n")}
          </ul>`;

export const levelPanel = `<div class="level" data-level-panel>
            <p class="level__rank"><span class="level__n" data-level-n>Level 1</span><span class="level__name" data-level-name>Newcomer</span></p>
            <p class="level__xp"><span data-level-xp>0</span> XP</p>
            <div class="meter" role="progressbar" aria-label="Progress to the next level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
            <p class="level__next" data-level-next>100 XP to Level 2, Tinkerer</p>
          </div>`;

const topics = ["Tokens", "Training data", "Prompts", "Hallucinations", "Bias", "Deepfakes", "Neural networks", "Citations", "Privacy", "Temperature", "Fact checks", "Labels"];

const main = `    <section class="hero">
      <canvas class="hero__net" data-network aria-hidden="true"></canvas>
      <div class="wrap hero__in">
        <p class="hero__pill">Free AI course for grades 9 to 12</p>
        <h1 class="hero__title"><span>AI isn’t magic.</span> <span>Open the box.</span></h1>
        <p class="hero__sub">Nine short lessons on how AI works, how to use it well and how to use it fairly. Every one has something to do, and you earn XP and pins as you go.</p>
        <div class="hero__cta">
          <a class="btn btn--lg" href="${firstUrl}" data-continue><span data-continue-text>Start lesson one</span>${ARROW}</a>
          <a class="btn btn--lg btn--ghost" href="/learn/">See all lessons</a>
        </div>
      </div>
      <div class="wrap hero__demo">
        <div class="window">
          <div class="window__bar" aria-hidden="true"><i></i><i></i><i></i><span>next-word-predictor</span></div>
${activity({
  type: "next-word",
  lesson: "home",
  title: "Try it: a tiny language model",
  hint: "A chatbot writes by guessing the next word, again and again. Pick four words and see what this one builds.",
  attrs: 'data-mode="teaser"',
  xp: 10,
  id: "tryit-panel",
})}
        </div>
      </div>
    </section>

    <div class="ticker" aria-hidden="true">
      <div class="ticker__track">
        ${[0, 1].map(() => topics.map((w) => `<span>${w}</span><i></i>`).join("")).join("")}
      </div>
    </div>

    <section class="section" id="box" aria-labelledby="box-title">
      <div class="wrap">
        <div class="section__head">
          <h2 id="box-title">Three modules, in order</h2>
          <p>Start anywhere you like. They build on each other, so most people go one, two, three.</p>
        </div>
        <div class="mcards">
${cards}
        </div>
      </div>
    </section>

    <section class="section section--line" aria-labelledby="stats-title">
      <div class="wrap">
        <h2 class="vh" id="stats-title">The course in numbers</h2>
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
          <h2 id="kit-title">Progress you can see</h2>
          <p>Every activity and quiz pays out experience points. XP raises your level, and twelve pins mark the moments worth remembering. It all saves in this browser, with no account.</p>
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

    <section class="section section--line" aria-labelledby="rules-title">
      <div class="wrap">
        <div class="section__head">
          <h2 id="rules-title">Use AI to learn more</h2>
          <p>The course keeps returning to three habits. They fit on an index card, and they hold up in every class.</p>
        </div>
        <ol class="habits">
          <li>
            <span class="habits__n" aria-hidden="true">01</span>
            <h3>Try it yourself first</h3>
            <p>Do the thinking, then bring in AI to quiz you, explain and give feedback.</p>
            <a class="link link--arrow" href="/learn/toolkit/study-smarter/">Study with AI</a>
          </li>
          <li>
            <span class="habits__n" aria-hidden="true">02</span>
            <h3>Check what it tells you</h3>
            <p>Chatbots predict words. Facts, quotes and numbers need a source you can open.</p>
            <a class="link link--arrow" href="/learn/foundations/language-models/">Why chatbots make things up</a>
          </li>
          <li>
            <span class="habits__n" aria-hidden="true">03</span>
            <h3>Say when you used it</h3>
            <p>Ask what is allowed, then disclose and cite the help you got.</p>
            <a class="link link--arrow" href="/learn/ethics/academic-integrity/">Your work, your name</a>
          </li>
        </ol>
      </div>
    </section>

    <section class="close" aria-labelledby="close-title">
      <div class="wrap close__in">
        <h2 id="close-title">Lesson one takes eight minutes</h2>
        <p>It ends with a sorting game and your first pin.</p>
        <a class="btn btn--lg" href="${firstUrl}" data-continue><span data-continue-text>Start lesson one</span>${ARROW}</a>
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
