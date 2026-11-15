// Sorter: shows one card at a time and asks the learner to put it in a bin.
// Used for "AI or not?", "Pick the tool", the integrity traffic light and
// the privacy sort. The cards and bins come from a JSON block in the page.

import * as store from "../store.js";
import { enabled as motion } from "../motion.js";

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

export default function init(root) {
  const data = JSON.parse(root.querySelector('script[type="application/json"]').textContent);
  const mount = root.querySelector("[data-mount]");
  const lessonKey = root.dataset.lesson;
  const badge = root.dataset.badge;
  const maxMiss = Number(root.dataset.badgeMaxMiss || 0);
  const binLabel = (id) => data.bins.find((b) => b.id === id).label;

  let index = 0;
  let results = [];

  const countEl = el("p", "sorter__count");
  const card = el("div", "sorter__card");
  const bins = el("div", "sorter__bins");
  const fb = el("div", "sorter__fb");
  fb.setAttribute("role", "status");
  fb.hidden = true;
  const foot = el("div", "panel__foot");

  const binButtons = data.bins.map((bin) => {
    const button = el("button", "btn btn--ghost", bin.label);
    button.type = "button";
    button.addEventListener("click", () => choose(bin.id));
    bins.append(button);
    return button;
  });

  function show() {
    const item = data.items[index];
    countEl.textContent = `Card ${index + 1} of ${data.items.length}`;
    card.replaceChildren(document.createTextNode(item.text));
    if (item.note) card.append(el("small", "", item.note));
    binButtons.forEach((b) => (b.disabled = false));
    // Each new card slides in from the right, like the next one off a stack.
    if (motion && index > 0) {
      card.animate(
        [{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }],
        { duration: 280, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
      );
    }
    bins.hidden = false;
    fb.hidden = true;
    foot.replaceChildren();
  }

  function choose(binId) {
    const item = data.items[index];
    const ok = binId === item.bin;
    results.push({ item, picked: binId, ok });
    binButtons.forEach((b) => (b.disabled = true));
    fb.className = `sorter__fb ${ok ? "is-right" : "is-wrong"}`;
    fb.replaceChildren();
    const lead = el("b", "", ok ? "Right. " : `Not quite. This one is "${binLabel(item.bin)}". `);
    fb.append(lead, document.createTextNode(item.why));
    fb.hidden = false;
    const last = index === data.items.length - 1;
    const next = el("button", "btn", last ? "See my results" : "Next card");
    next.type = "button";
    next.addEventListener("click", () => {
      if (last) return summary();
      index += 1;
      show();
      binButtons[0].focus();
    });
    foot.replaceChildren(next);
    next.focus();
  }

  function summary() {
    const right = results.filter((r) => r.ok).length;
    const misses = results.length - right;
    countEl.textContent = `You sorted ${right} of ${results.length} correctly.`;
    bins.hidden = true;
    fb.hidden = true;
    const list = el("ul", "sorter__log");
    results.forEach((r) => {
      const li = el("li");
      const mark = el("span", r.ok ? "yes" : "no", r.ok ? "✓" : "✗");
      mark.setAttribute("aria-label", r.ok ? "Correct" : "Missed");
      li.append(mark, el("span", "", r.item.text), el("span", "tag", binLabel(r.item.bin)));
      list.append(li);
    });
    card.replaceChildren(list);
    card.className = "";
    const again = el("button", "btn btn--ghost", "Sort again");
    again.type = "button";
    again.addEventListener("click", () => {
      index = 0;
      results = [];
      card.className = "sorter__card";
      show();
      binButtons[0].focus();
    });
    foot.replaceChildren(again);
    root.classList.add("is-done");
    store.completeActivity(lessonKey, data.doneLabel);
    if (badge && misses <= maxMiss) store.earnBadge(badge);
    else if (badge) {
      const hint = el("p", "panel__status", `Miss ${maxMiss === 0 ? "none" : `no more than ${maxMiss}`} to earn the pin.`);
      foot.append(hint);
    }
    again.focus();
  }

  mount.replaceChildren(countEl, card, bins, fb, foot);
  if (store.getState().activities[lessonKey]) root.classList.add("is-done");
  show();
}
