// Motion layer. Nothing here is needed to use the site: it adds entrances,
// scroll reveals, small hover life and celebration. All of it is skipped when
// the visitor's device asks for reduced motion.

import * as store from "./store.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const enabled = !reduced && "IntersectionObserver" in window;

// ---- Reveal on open and on scroll ------------------------------------------

// Single blocks that rise into place.
const BLOCKS = [
  ".page-head > *",
  ".band__crumbs",
  ".band h1",
  ".band__meta",
  ".band__art",
  ".rail",
  ".section__head",
  ".slices",
  ".tryit > *",
  ".kit > *",
  ".vista__in > p",
  ".close__copy > *",
  ".lost__copy > *",
  ".module__band",
  ".prose > .big",
  ".prose > h2",
  ".prose > .note",
  ".prose > .table-scroll",
  ".prose > .panel",
  ".pager",
  ".dash > *",
  ".dash2 > *",
  ".search",
  ".anchors",
];
// Lists whose items arrive one after another.
const GROUPS = [".mcards", ".pins", ".module__list", ".habits", ".docs", ".boards", ".gloss", ".refs", ".stats"];
// Headings whose words rise into place one after another.
const SPLIT = [".section__head h2", ".page-head h1", ".band h1", ".vista h2", ".close h2", ".lost h1"];

function splitHeadings() {
  return $$(SPLIT.join(","))
    .filter((h) => !h.children.length)
    .map((heading) => {
      const text = heading.textContent.trim();
      heading.setAttribute("aria-label", text);
      heading.textContent = "";
      text.split(" ").forEach((word, i) => {
        const outer = document.createElement("span");
        outer.className = "w";
        outer.setAttribute("aria-hidden", "true");
        const inner = document.createElement("span");
        inner.style.setProperty("--i", String(i));
        inner.textContent = word;
        outer.append(inner);
        heading.append(outer, " ");
      });
      heading.classList.add("split");
      return heading;
    });
}

function reveals() {
  const fold = window.innerHeight * 0.94;
  const later = [];
  let wave = 0;

  $$(BLOCKS.join(",")).forEach((el) => {
    if (el.closest("[hidden]")) return;
    const top = el.getBoundingClientRect().top;
    if (top < fold) {
      el.style.setProperty("--i", String(Math.min(wave, 7)));
      el.classList.add("rv-now");
      wave += 1;
    } else {
      el.classList.add("rv");
      later.push(el);
    }
  });

  later.push(...splitHeadings());

  $$(GROUPS.join(",")).forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty("--i", String(Math.min(i, 11))));
    group.classList.add("rv-group");
    later.push(group);
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        if (entry.target.matches(".stats")) $$("[data-count]", entry.target).forEach(countUp);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
  );
  later.forEach((el) => io.observe(el));

  // Jumping to an anchor should never land on something still hidden.
  const showTarget = () => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (!target) return;
    [target, ...$$(".rv, .rv-group", target)].forEach((el) => el.classList.add("is-in"));
    const holder = target.closest(".rv, .rv-group");
    if (holder) holder.classList.add("is-in");
  };
  window.addEventListener("hashchange", showTarget);
  showTarget();
}

// Numbers in the stats row count up from zero when they come into view.
function countUp(el) {
  const target = Number(el.dataset.count);
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / 1400);
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Pictures marked data-parallax move a little slower than the page.
function parallax() {
  const items = $$("[data-parallax]");
  if (!items.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    items.forEach((el) => {
      const box = el.parentElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const offset = (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.transform = `translate3d(0, ${(offset * -70).toFixed(1)}px, 0)`;
    });
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

// ---- Header shadow and reading progress -------------------------------------

function header() {
  const head = $(".site-header");
  if (!head) return;
  const article = $(".lesson .prose");
  let bar = null;
  if (article) {
    const wrap = document.createElement("div");
    wrap.className = "read-bar";
    wrap.setAttribute("aria-hidden", "true");
    bar = document.createElement("i");
    wrap.append(bar);
    head.append(wrap);
  }
  let ticking = false;
  const update = () => {
    ticking = false;
    head.classList.toggle("is-scrolled", window.scrollY > 8);
    if (bar) {
      const box = article.getBoundingClientRect();
      const total = box.height - window.innerHeight * 0.6;
      const done = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - box.top) / Math.max(total, 1)));
      bar.style.transform = `scaleX(${done.toFixed(4)})`;
    }
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

// ---- Home hero: drifting sparks and a slow pointer parallax ------------------

function hero() {
  const art = $(".hero__art");
  if (!art) return;
  const img = $("img", art);

  // Sparks rise from where the light leaves the box.
  for (let i = 0; i < 10; i += 1) {
    const spark = document.createElement("span");
    spark.className = "spark";
    spark.setAttribute("aria-hidden", "true");
    spark.style.setProperty("--x", `${34 + Math.random() * 40}%`);
    spark.style.setProperty("--y", `${40 + Math.random() * 16}%`);
    spark.style.setProperty("--s", `${2 + Math.random() * 3}px`);
    spark.style.setProperty("--dx", `${-24 + Math.random() * 48}px`);
    spark.style.setProperty("--t", `${5 + Math.random() * 5}s`);
    spark.style.setProperty("--w", `${1.5 + Math.random() * 6}s`);
    art.append(spark);
  }

  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  // The picture leans a few pixels toward the pointer. The value eases toward
  // its target every frame, which reads as weight instead of a hard link.
  const heroEl = art.closest(".hero");
  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let running = false;
  const step = () => {
    x += (tx - x) * 0.07;
    y += (ty - y) * 0.07;
    img.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) requestAnimationFrame(step);
    else running = false;
  };
  const aim = (nx, ny) => {
    tx = nx;
    ty = ny;
    if (!running) {
      running = true;
      requestAnimationFrame(step);
    }
  };
  heroEl.addEventListener("pointermove", (event) => {
    const box = heroEl.getBoundingClientRect();
    aim(((event.clientX - box.left) / box.width - 0.5) * -22, ((event.clientY - box.top) / box.height - 0.5) * -14);
  });
  heroEl.addEventListener("pointerleave", () => aim(0, 0));
}

// ---- Celebration -------------------------------------------------------------

const COLORS = ["#4d7cff", "#ffffff", "#3ddc97", "#ff8a6b", "#9db8ff"];

export function burst(x = window.innerWidth - 120, y = window.innerHeight - 120, count = 26) {
  if (!enabled) return;
  for (let i = 0; i < count; i += 1) {
    const bit = document.createElement("span");
    bit.className = "confetti";
    bit.style.left = `${x}px`;
    bit.style.top = `${y}px`;
    bit.style.background = COLORS[i % COLORS.length];
    if (i % 3 === 0) bit.style.borderRadius = "50%";
    document.body.append(bit);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const reach = 90 + Math.random() * 190;
    const dx = Math.cos(angle) * reach;
    const dy = Math.sin(angle) * reach;
    bit
      .animate(
        [
          { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 540 - 270}deg) scale(1)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${dx * 1.1}px, ${dy + 140}px) rotate(${Math.random() * 720 - 360}deg) scale(0.6)`, opacity: 0 },
        ],
        { duration: 1100 + Math.random() * 600, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" }
      )
      .finished.then(() => bit.remove())
      .catch(() => bit.remove());
  }
}

// ---- Numbers that count up -----------------------------------------------------

const lastValue = new WeakMap();
export function countTo(el, value, format = String) {
  const from = lastValue.has(el) ? lastValue.get(el) : null;
  lastValue.set(el, value);
  if (!enabled || from === null || from === value) {
    el.textContent = format(value);
    return;
  }
  const start = performance.now();
  const span = 700;
  const tick = (now) => {
    if (lastValue.get(el) !== value) return; // a newer value took over
    const t = Math.min(1, (now - start) / span);
    const eased = 1 - Math.pow(1 - t, 4);
    el.textContent = format(Math.round(from + (value - from) * eased));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function initMotion() {
  if (!enabled) return;
  document.documentElement.classList.add("motion");
  reveals();
  header();
  hero();
  parallax();
  store.on("badge", () => burst());
  store.on("level", () => {
    const chip = $("[data-xp-chip]");
    if (!chip) return burst();
    const box = chip.getBoundingClientRect();
    burst(box.left + box.width / 2, box.bottom + 10, 20);
  });
}
