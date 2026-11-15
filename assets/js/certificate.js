// Certificate: fills in the learner's name, totals and pins, then prints.

import { BADGES } from "./course.js";
import * as store from "./store.js";

const $ = (sel, root = document) => root.querySelector(sel);

export default function init(root) {
  const nameEl = $("[data-cert-name]", root);
  const input = $("[data-cert-input]", root);
  const locked = $("[data-cert-locked]", root);
  const sheet = $("[data-cert-sheet]", root);
  const dateFormat = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });

  function paint(state) {
    const all = store.overall(state);
    locked.hidden = all.complete;
    sheet.hidden = !all.complete;
    $("[data-cert-controls]", root).hidden = !all.complete;
    if (!all.complete) {
      $("[data-cert-left]", root).textContent = `${all.done} of ${all.total} steps done so far.`;
      return;
    }
    nameEl.textContent = state.name || "Your name here";
    if (document.activeElement !== input) input.value = state.name;
    const lvl = store.levelFor(state.xp);
    $("[data-cert-line]", root).textContent =
      `finished all nine lessons and three checkpoints of Unboxed, an introduction to how AI works, how to use it well and how to use it fairly. Final total: ${state.xp} XP, Level ${lvl.level}, ${lvl.name}.`;
    const last = Math.max(...Object.values(state.lessons), ...Object.values(state.checkpoints).map((c) => c.t || 0));
    $("[data-cert-date]", root).textContent = dateFormat.format(new Date(last || Date.now()));
    const pins = $("[data-cert-pins]", root);
    pins.replaceChildren();
    BADGES.filter((b) => state.badges[b.id]).forEach((badge) => {
      const li = document.createElement("li");
      const img = document.createElement("img");
      img.src = `/assets/img/pins/${badge.id}-160.webp`;
      img.alt = `${badge.name} pin`;
      img.width = 160;
      img.height = 160;
      li.append(img);
      pins.append(li);
    });
  }

  input.addEventListener("input", () => {
    store.setName(input.value);
  });
  $("[data-cert-print]", root).addEventListener("click", () => window.print());

  paint(store.getState());
  store.on("change", paint);
}
