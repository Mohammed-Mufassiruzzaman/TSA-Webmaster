// Claim check: an answer written to look like chatbot output. Some sentences
// are true, some are invented. The learner flags the ones to verify.

import * as store from "../store.js";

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

  const list = el("div", "claims");
  const status = el("p", "panel__status");
  status.setAttribute("role", "status");
  const foot = el("div", "panel__foot");
  const checkBtn = el("button", "btn", "Check my flags");
  checkBtn.type = "button";
  const again = el("button", "btn btn--ghost", "Try again");
  again.type = "button";

  let buttons = [];

  function build() {
    list.replaceChildren();
    buttons = data.claims.map((claim) => {
      const button = el("button", "claim");
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      const text = el("span", "", claim.text);
      button.append(el("span", "check__box"), text);
      button.addEventListener("click", () => {
        const pressed = button.getAttribute("aria-pressed") === "true";
        button.setAttribute("aria-pressed", String(!pressed));
      });
      list.append(button);
      return button;
    });
    status.textContent = "";
    foot.replaceChildren(checkBtn);
  }

  function grade() {
    let right = 0;
    buttons.forEach((button, i) => {
      const claim = data.claims[i];
      const flagged = button.getAttribute("aria-pressed") === "true";
      const ok = flagged === claim.fake;
      if (ok) right += 1;
      button.disabled = true;
      button.classList.add(ok ? "is-right" : "is-wrong");
      const note = el("small");
      const lead = claim.fake
        ? flagged
          ? "Made up, and you caught it. "
          : "Made up, and it slipped past. "
        : flagged
          ? "This one is true. "
          : "True. ";
      note.append(el("b", "", lead), document.createTextNode(claim.why));
      button.lastElementChild.append(note);
    });
    const perfect = right === buttons.length;
    status.textContent = perfect
      ? `${right} of ${buttons.length}. Every invented claim caught, with no false alarms.`
      : `${right} of ${buttons.length} judged correctly. Read the notes, then try again for the pin.`;
    foot.replaceChildren(again);
    root.classList.add("is-done");
    store.completeActivity(lessonKey, "Checked an AI answer for made-up claims");
    if (perfect) store.earnBadge("sharp-eye");
    again.focus();
  }

  checkBtn.addEventListener("click", grade);
  again.addEventListener("click", () => {
    build();
    buttons[0].focus();
  });

  mount.replaceChildren(list, foot, status);
  if (store.getState().activities[lessonKey]) root.classList.add("is-done");
  build();
}
