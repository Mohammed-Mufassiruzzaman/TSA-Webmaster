// Citation builder: turns a few details about an AI chat into an MLA
// citation, an APA reference and a plain disclosure sentence.
// Formats follow the MLA Style Center (2023) and APA Style (2023) guidance.

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

const MLA_MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
const FULL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const cleanUrl = (url) => url.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
const endDot = (s) => (/[.?!]$/.test(s) ? s : `${s}.`);

export default function init(root) {
  const form = root.querySelector("form");
  const out = root.querySelector("[data-cite-out]");
  const dateInput = form.elements.date;
  if (!dateInput.value) {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    dateInput.value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }

  function row(title, build) {
    const box = el("div", "cite__row");
    const head = el("h3");
    head.append(document.createTextNode(title));
    const copy = el("button", "btn btn--ghost btn--sm", "Copy");
    copy.type = "button";
    const body = el("p");
    build(body);
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(body.textContent);
        copy.textContent = "Copied";
      } catch (err) {
        const range = document.createRange();
        range.selectNodeContents(body);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copy.textContent = "Selected";
      }
      setTimeout(() => (copy.textContent = "Copy"), 1800);
    });
    head.append(copy);
    box.append(head, body);
    return box;
  }

  function render() {
    const v = Object.fromEntries(new FormData(form));
    const tool = v.tool.trim() || "Tool name";
    const company = v.company.trim() || "Company";
    const version = v.version.trim();
    const prompt = v.prompt.trim() || "Describe what you asked";
    const url = v.url.trim();
    const [y, m, d] = (v.date || "").split("-").map(Number);
    const hasDate = Boolean(y && m && d);
    const mlaDate = hasDate ? `${d} ${MLA_MONTHS[m - 1]} ${y}` : "Day Mon. Year";
    const longDate = hasDate ? `${FULL_MONTHS[m - 1]} ${d}, ${y}` : "the date";
    const year = hasDate ? y : "Year";

    out.replaceChildren(
      row("MLA 9", (p) => {
        p.append(`“${prompt.replace(/[.]$/, "")}” prompt. `);
        p.append(el("i", "", tool), `, ${version ? `${version} version, ` : ""}${company}, ${mlaDate}${url ? `, ${endDot(cleanUrl(url))}` : "."}`);
      }),
      row("APA 7", (p) => {
        p.append(`${endDot(company)} (${year}). `);
        p.append(el("i", "", tool), ` ${version ? `(${version}) ` : ""}[Large language model].${url ? ` ${url.trim()}` : ""}`);
      }),
      row("Plain disclosure", (p) => {
        const ask = prompt.charAt(0).toLowerCase() + prompt.slice(1).replace(/[.]$/, "");
        p.append(`I used ${tool}${version ? ` (${version})` : ""} by ${company} on ${longDate}. I asked it to ${ask}. I checked what it told me against other sources, and the final work is my own.`);
      })
    );
  }

  form.addEventListener("input", render);
  form.addEventListener("submit", (event) => event.preventDefault());
  render();
}
