// Prompt lab: switch prompt ingredients on and off and watch the prompt, its
// strength and a sample reply change. The sample replies are written by the
// site's authors. No live AI model runs on this page.

import * as store from "../store.js";

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

const LABELS = ["Vague", "Thin", "Getting there", "Solid", "Solid", "Strong", "Full strength"];

export default function init(root) {
  const data = JSON.parse(root.querySelector('script[type="application/json"]').textContent);
  const mount = root.querySelector("[data-mount]");
  const lessonKey = root.dataset.lesson;
  const on = new Set();

  const parts = el("ul", "plab__parts");
  data.parts.forEach((part, i) => {
    const li = el("li");
    const label = el("label", "check");
    const input = el("input");
    input.type = "checkbox";
    input.addEventListener("change", () => {
      if (input.checked) on.add(i);
      else on.delete(i);
      render();
    });
    const text = el("span");
    text.append(el("b", "", part.name), el("small", "", part.hint));
    label.append(input, el("span", "check__box"), text);
    li.append(label);
    parts.append(li);
  });

  const out = el("div", "plab__out");
  const strength = el("div", "strength");
  const strengthText = el("span", "", "Vague");
  const meter = el("div", "meter meter--yellow");
  meter.setAttribute("role", "progressbar");
  meter.setAttribute("aria-label", "Prompt strength");
  meter.setAttribute("aria-valuemin", "0");
  meter.setAttribute("aria-valuemax", String(data.parts.length));
  const fill = el("i");
  meter.append(fill);
  strength.append(strengthText, meter);

  const promptTitle = el("h3", "", "Your prompt");
  promptTitle.style.fontSize = "1.15rem";
  const promptBox = el("pre", "codebox");
  promptBox.setAttribute("aria-live", "polite");
  const reply = el("div", "reply");
  const replyLead = el("b", "", "Sample reply (written by us, no live AI)");
  const replyText = el("p");
  reply.append(replyLead, replyText);
  out.append(strength, promptTitle, promptBox, reply);

  function render() {
    const n = on.size;
    strengthText.textContent = `${LABELS[Math.min(n, LABELS.length - 1)]} (${n} of ${data.parts.length})`;
    fill.style.setProperty("--p", (n / data.parts.length).toFixed(3));
    meter.setAttribute("aria-valuenow", String(n));

    promptBox.replaceChildren();
    if (n === 0) {
      promptBox.textContent = data.base;
    } else {
      data.parts.forEach((part, i) => {
        if (!on.has(i)) return;
        if (promptBox.childNodes.length) promptBox.append("\n");
        promptBox.append(part.text);
      });
    }
    const tier = n <= 1 ? 0 : n <= 4 ? 1 : 2;
    replyText.textContent = data.replies[tier];

    if (n === data.parts.length) {
      root.classList.add("is-done");
      store.completeActivity(lessonKey, "Built a full-strength prompt");
      store.earnBadge("prompt-smith");
    }
  }

  const grid = el("div", "plab");
  grid.append(parts, out);
  mount.replaceChildren(grid);
  if (store.getState().activities[lessonKey]) root.classList.add("is-done");
  render();
}
