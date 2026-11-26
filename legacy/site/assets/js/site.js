// Runs on every page: header XP chip, mobile menu, toasts, progress marks,
// and loading the right activity code for whatever is on the page.

import { MODULES, STEPS, BADGES } from "./course.js";
import * as store from "./store.js";
import { initMotion, countTo } from "./motion.js";
import { pinSvg } from "./pins.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const plural = new Intl.PluralRules("en");
export const count = (n, one, many) => `${n} ${plural.select(n) === "one" ? one : many}`;

// ---- Header ---------------------------------------------------------------

function paintChip(state) {
  const chip = $("[data-xp-chip]");
  if (!chip) return;
  const lvl = store.levelFor(state.xp);
  $("[data-xp-level]", chip).textContent = `Level ${lvl.level}`;
  countTo($("[data-xp-total]", chip), state.xp, (n) => `${n} XP`);
  $("[data-xp-bar]", chip).style.setProperty("--p", lvl.progress.toFixed(3));
  chip.setAttribute(
    "aria-label",
    `Your progress: level ${lvl.level}, ${lvl.name}, ${state.xp} experience points. Open the progress page.`
  );
}

function setupMenu() {
  const nav = $(".nav");
  const toggle = $(".nav__toggle");
  if (!nav || !toggle) return;
  const close = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      close();
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target)) close();
  });
}

// ---- Toasts ---------------------------------------------------------------

function toastRegion() {
  let region = $("[data-toasts]");
  if (!region) {
    region = document.createElement("div");
    region.className = "toasts";
    region.dataset.toasts = "";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.append(region);
  }
  return region;
}

export function toast({ lead, title, sub, pin, hold = 4200 }) {
  const region = toastRegion();
  const el = document.createElement("div");
  el.className = pin ? "toast toast--pin" : "toast";
  if (pin) {
    const art = document.createElement("span");
    art.className = "toast__pin";
    art.innerHTML = pinSvg(pin);
    el.append(art);
  } else {
    const leadEl = document.createElement("span");
    leadEl.className = "toast__xp";
    leadEl.textContent = lead;
    el.append(leadEl);
  }
  const body = document.createElement("span");
  body.textContent = title;
  if (sub) {
    const small = document.createElement("small");
    small.textContent = sub;
    body.append(small);
  }
  el.append(body);
  region.append(el);
  while (region.children.length > 3) region.firstElementChild.remove();

  // Timers pause while the tab is hidden, so nothing is missed.
  let left = hold;
  let started = Date.now();
  let timer = setTimeout(leave, left);
  function leave() {
    el.classList.add("is-leaving");
    setTimeout(() => el.remove(), 260);
  }
  document.addEventListener("visibilitychange", function onVis() {
    if (!el.isConnected) return document.removeEventListener("visibilitychange", onVis);
    if (document.hidden) {
      clearTimeout(timer);
      left -= Date.now() - started;
    } else {
      started = Date.now();
      timer = setTimeout(leave, Math.max(left, 1200));
    }
  });
}

store.on("xp", ({ amount, label }) => {
  toast({ lead: `+${amount} XP`, title: label });
  const chip = $("[data-xp-chip]");
  if (chip) {
    chip.classList.remove("is-bump");
    void chip.offsetWidth; // restart the animation
    chip.classList.add("is-bump");
  }
});
store.on("level", (lvl) => {
  toast({ lead: `Level ${lvl.level}`, title: `You are now a ${lvl.name}`, hold: 5200 });
});
store.on("badge", (badge) => {
  toast({ pin: badge.id, title: `Pin earned: ${badge.name}`, sub: badge.how, hold: 6000 });
});

// ---- Progress marks on lists, rails and panels ---------------------------

function stepState(key, state) {
  if (store.isDone(key, state)) return "done";
  const started =
    state.activities[key] ||
    Object.keys(state.awards).some((k) => k.startsWith(`q:${key}:`) || k.startsWith(`cp:${key.split("/")[0]}:`) && key.endsWith("/checkpoint"));
  return started ? "started" : "new";
}

function paintSteps(state) {
  $$("[data-step]").forEach((el) => {
    const status = stepState(el.dataset.step, state);
    el.classList.toggle("is-done", status === "done");
    const label = $("[data-step-state]", el);
    if (label) label.textContent = status === "done" ? "Done" : status === "started" ? "In progress" : "Not started";
    const sr = $("[data-step-sr]", el);
    if (sr) sr.textContent = status === "done" ? " (done)" : "";
  });
}

function paintContinue(state) {
  $$("[data-continue]").forEach((link) => {
    const next = store.nextStep(state);
    const started = state.xp > 0;
    const text = $("[data-continue-text]", link) || link;
    link.hidden = false;
    if (!next) {
      // Everything is done. On the progress page itself the button is not needed.
      if (location.pathname.startsWith("/progress")) link.hidden = true;
      link.href = "/progress/";
      text.textContent = "See your progress";
    } else if (started) {
      link.href = next.url;
      text.textContent = "Continue learning";
    }
  });
}

// ---- Level panel and pin tray (home and progress pages) ------------------

function paintLevel(state) {
  $$("[data-level-panel]").forEach((panel) => {
    const lvl = store.levelFor(state.xp);
    $("[data-level-n]", panel).textContent = `Level ${lvl.level}`;
    $("[data-level-name]", panel).textContent = lvl.name;
    countTo($("[data-level-xp]", panel), state.xp);
    const meter = $(".meter", panel);
    meter.firstElementChild.style.setProperty("--p", lvl.progress.toFixed(3));
    meter.setAttribute("aria-valuenow", String(Math.round(lvl.progress * 100)));
    $("[data-level-next]", panel).textContent = lvl.next
      ? `${lvl.toNext} XP to Level ${lvl.next.level}, ${lvl.next.name}`
      : "Top level reached";
  });
}

function paintPins(state) {
  $$("[data-pins]").forEach((list) => {
    const lockable = list.dataset.pins === "state";
    $$("[data-pin]", list).forEach((item) => {
      const earned = Boolean(state.badges[item.dataset.pin]);
      if (lockable) item.classList.toggle("is-locked", !earned);
      const sr = $("[data-pin-sr]", item);
      if (sr) sr.textContent = earned ? " (earned)" : " (not earned yet)";
    });
  });
  const earnedCount = Object.keys(state.badges).length;
  $$("[data-pin-count]").forEach((el) => {
    el.textContent = `${earnedCount} of ${BADGES.length} earned`;
  });
}

// ---- Boot -----------------------------------------------------------------

function paint(state = store.getState()) {
  paintChip(state);
  paintSteps(state);
  paintContinue(state);
  paintLevel(state);
  paintPins(state);
}

const loaders = [
  ["[data-network]", () => import("./network.js")],
  ["[data-quiz]", () => import("./quiz.js")],
  ['[data-activity="sorter"]', () => import("./activities/sorter.js")],
  ['[data-activity="label-lab"]', () => import("./activities/label-lab.js")],
  ['[data-activity="next-word"]', () => import("./activities/next-word.js")],
  ['[data-activity="prompt-lab"]', () => import("./activities/prompt-lab.js")],
  ['[data-activity="claim-check"]', () => import("./activities/claim-check.js")],
  ['[data-activity="bias-lab"]', () => import("./activities/bias-lab.js")],
  ['[data-activity="cite"]', () => import("./activities/cite.js")],
  ["[data-progress-page]", () => import("./progress.js")],
  ["[data-glossary]", () => import("./glossary.js")],
  ["[data-certificate]", () => import("./certificate.js")],
];

function boot() {
  document.documentElement.classList.add("js");
  setupMenu();
  initMotion();
  paint();
  store.on("change", paint);
  // Another tab changed progress: repaint this one.
  window.addEventListener("storage", () => paint());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) paint();
  });
  loaders.forEach(([selector, load]) => {
    const nodes = $$(selector);
    if (!nodes.length) return;
    load()
      .then((mod) => nodes.forEach((node) => mod.default(node)))
      .catch((err) => console.error("Could not start", selector, err));
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();

export { MODULES, STEPS };
