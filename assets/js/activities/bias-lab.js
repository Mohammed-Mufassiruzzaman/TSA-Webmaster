// Bias lab: a simplified simulation of a voice assistant trained on
// recordings from two groups of speakers. The more recordings a group
// contributes, the better the assistant understands that group.
// The curve is a teaching model, not measured data.

import * as store from "../store.js";

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

const GOAL = 90;
// Accuracy rises quickly with the first recordings, then levels off.
const understood = (recordings) => 50 + 48 * (1 - Math.exp(-recordings / 350));

let uid = 0;

export default function init(root) {
  const mount = root.querySelector("[data-mount]");
  const lessonKey = root.dataset.lesson;
  const id = `bias${(uid += 1)}`;

  function slider(name, labelText, min, max, step, value, left, right) {
    const wrap = el("div", "slider");
    const label = el("label", "", `${labelText} `);
    label.htmlFor = `${id}-${name}`;
    const out = el("output");
    out.htmlFor = `${id}-${name}`;
    label.append(out);
    const input = el("input");
    input.type = "range";
    input.id = `${id}-${name}`;
    Object.assign(input, { min, max, step, value });
    const ends = el("div", "slider__ends");
    ends.append(el("span", "", left), el("span", "", right));
    wrap.append(label, input, ends);
    return { wrap, input, out };
  }

  const mix = slider("mix", "Share of recordings from Group A:", 5, 95, 5, 90, "Mostly Group B", "Mostly Group A");
  const total = slider("total", "Total recordings collected:", 400, 2400, 100, 1000, "400", "2,400");

  function bar(name) {
    const row = el("div", "hbar");
    const track = el("div", "hbar__track");
    const fill = el("i");
    track.append(fill);
    const out = el("output");
    row.append(el("span", "", name), track, out);
    return { row, fill, out };
  }
  const barA = bar("Group A voices");
  const barB = bar("Group B voices");
  const barsWrap = el("div", "bias__bars");
  barsWrap.append(barA.row, barB.row);
  const target = el("p", "bias__target", "The dashed line marks 90% understood. Get both groups past it.");

  const average = el("p", "panel__status");
  const status = el("p", "panel__status");
  status.setAttribute("role", "status");

  function render() {
    const share = Number(mix.input.value) / 100;
    const count = Number(total.input.value);
    const a = understood(count * share);
    const b = understood(count * (1 - share));
    mix.out.textContent = `${Math.round(share * 100)}%`;
    total.out.textContent = count.toLocaleString("en-US");
    mix.input.style.setProperty("--fill", `${((share * 100 - 5) / 90) * 100}%`);
    total.input.style.setProperty("--fill", `${((count - 400) / 2000) * 100}%`);

    [[barA, a], [barB, b]].forEach(([barEl, value]) => {
      barEl.fill.style.setProperty("--p", (value / 100).toFixed(3));
      barEl.out.textContent = `${Math.round(value)}%`;
      barEl.row.classList.toggle("is-ok", value >= GOAL);
    });

    const gap = Math.abs(a - b);
    average.textContent = `Average across both groups: ${Math.round((a + b) / 2)}%. Gap between groups: ${Math.round(gap)} points.`;

    if (a >= GOAL && b >= GOAL) {
      status.textContent = "Both groups are past 90%. It took a balanced mix and enough recordings from everyone.";
      root.classList.add("is-done");
      store.completeActivity(lessonKey, "Closed the gap in the bias lab");
    } else if (gap > 15) {
      status.textContent = "One average hides a big gap. The assistant works well for one group and poorly for the other.";
    } else {
      status.textContent = "The gap is small, but neither group is well served yet. Balance alone is not enough.";
    }
  }

  mix.input.addEventListener("input", render);
  total.input.addEventListener("input", render);

  const grid = el("div", "bias");
  grid.append(mix.wrap, total.wrap, barsWrap, target, average, status);
  mount.replaceChildren(grid);
  if (store.getState().activities[lessonKey]) root.classList.add("is-done");
  render();
}
