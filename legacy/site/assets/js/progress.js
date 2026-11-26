// Progress page: module bars, lesson ticks, activity log and reset.

import { MODULES, STEPS } from "./course.js";
import * as store from "./store.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const fullFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

// Recent items read as "Today" or "Yesterday"; older ones get a real date.
function when(t) {
  const now = new Date();
  const then = new Date(t);
  const days = Math.round((new Date(now.toDateString()) - new Date(then.toDateString())) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return then.getFullYear() === now.getFullYear() ? dayFormat.format(then) : fullFormat.format(then);
}

function paint(root, state) {
  MODULES.forEach((mod) => {
    const row = $(`[data-modprog="${mod.id}"]`, root);
    if (!row) return;
    const prog = store.moduleProgress(mod.id, state);
    $("[data-modprog-count]", row).textContent = `${prog.done} of ${prog.total} done`;
    const meter = $(".meter", row);
    meter.firstElementChild.style.setProperty("--p", (prog.done / prog.total).toFixed(3));
    meter.setAttribute("aria-valuenow", String(prog.done));
    $$("[data-tick]", row).forEach((tick) => {
      tick.classList.toggle("is-done", store.isDone(tick.dataset.tick, state));
    });
  });

  const all = store.overall(state);
  $$("[data-overall]", root).forEach((el) => {
    el.textContent = `${all.done} of ${all.total} steps done`;
  });
  $$("[data-days]", root).forEach((el) => {
    const n = state.days.length;
    el.textContent = n === 1 ? "1 day active" : `${n} days active`;
  });

  const list = $("[data-log]", root);
  list.replaceChildren();
  if (!state.log.length) {
    const li = document.createElement("li");
    li.className = "log__empty";
    li.textContent = "Nothing here yet. Finish an activity and it will show up.";
    list.append(li);
  }
  state.log.slice(0, 9).forEach((entry) => {
    const li = document.createElement("li");
    const text = document.createElement("b");
    text.textContent = entry.text;
    const meta = document.createElement("span");
    meta.className = "xp";
    meta.textContent = entry.xp ? `+${entry.xp} XP` : "Pin";
    const time = document.createElement("time");
    time.dateTime = new Date(entry.t).toISOString();
    time.textContent = when(entry.t);
    time.style.gridColumn = "1 / -1";
    li.append(text, meta, time);
    list.append(li);
  });

  const cert = $("[data-cert-link]", root);
  if (cert) {
    cert.hidden = !all.complete;
    $("[data-cert-hint]", root).hidden = all.complete;
  }
}

export default function init(root) {
  paint(root, store.getState());
  store.on("change", (state) => paint(root, state));

  // Reset asks once, inline, before it clears anything.
  const resetBtn = $("[data-reset]", root);
  const confirm = $("[data-reset-confirm]", root);
  resetBtn.addEventListener("click", () => {
    confirm.hidden = false;
    resetBtn.hidden = true;
    $("[data-reset-yes]", confirm).focus();
  });
  $("[data-reset-no]", confirm).addEventListener("click", () => {
    confirm.hidden = true;
    resetBtn.hidden = false;
    resetBtn.focus();
  });
  $("[data-reset-yes]", confirm).addEventListener("click", () => {
    store.reset();
    confirm.hidden = true;
    resetBtn.hidden = false;
    resetBtn.focus();
  });
}

export { STEPS };
