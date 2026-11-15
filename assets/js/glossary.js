// Glossary: live filter, plus a count of terms opened for the Word Nerd pin.

import * as store from "./store.js";

export default function init(root) {
  const input = root.querySelector("[data-glossary-search]");
  const countEl = root.querySelector("[data-glossary-count]");
  const none = root.querySelector("[data-glossary-none]");
  const entries = [...root.querySelectorAll("details")];

  const filter = () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    entries.forEach((entry) => {
      const match = !q || entry.textContent.toLowerCase().includes(q);
      entry.hidden = !match;
      if (match) shown += 1;
    });
    none.hidden = shown !== 0;
    countEl.textContent = q
      ? `${shown} of ${entries.length} terms match`
      : `${entries.length} terms. ${store.getState().glossary.length} opened so far.`;
  };

  entries.forEach((entry) => {
    entry.addEventListener("toggle", () => {
      if (entry.open) {
        store.noteGlossary(entry.id);
        if (!input.value.trim()) filter();
      }
    });
  });

  input.addEventListener("input", filter);
  filter();

  // A link such as /glossary/#token opens that term.
  const openFromHash = () => {
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && target.tagName === "DETAILS") {
      target.open = true;
      target.scrollIntoView({ block: "center" });
    }
  };
  window.addEventListener("hashchange", openFromHash);
  openFromHash();
}
