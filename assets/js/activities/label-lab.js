// Label lab: the learner teaches a tiny model which songs a listener likes.
// The model is k-nearest-neighbours (k = 3): to guess a song, it looks at the
// three closest labelled songs and goes with the majority.

import * as store from "../store.js";

const NS = "http://www.w3.org/2000/svg";
const W = 480;
const H = 340;
const PAD = 34;
const COLS = 24;
const ROWS = 16;
const K = 3;
const GOAL = 0.9;

const svg = (tag, attrs = {}) => {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
};
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

// Small seeded random generator so every visitor gets the same 40 songs.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function makeSongs() {
  const rand = seeded(20261);
  const songs = [];
  while (songs.length < 40) {
    const x = 0.04 + rand() * 0.92; // tempo: slow to fast
    const y = 0.04 + rand() * 0.92; // energy: calm to loud
    const tooClose = songs.some((s) => Math.hypot(s.x - x, s.y - y) < 0.085);
    if (tooClose) continue;
    // The listener's hidden taste: fast and loud songs.
    songs.push({ x, y, like: x * 0.9 + y * 1.1 > 1.02, label: null });
  }
  return songs;
}

export default function init(root) {
  const mount = root.querySelector("[data-mount]");
  const lessonKey = root.dataset.lesson;
  const songs = makeSongs();
  let spoiled = false;

  const px = (x) => PAD + x * (W - PAD - 10);
  const py = (y) => H - PAD - y * (H - PAD - 10);

  // --- Model ---------------------------------------------------------------
  const labelled = () => songs.filter((s) => s.label !== null);
  function predict(x, y) {
    const known = labelled();
    if (!known.length) return null;
    const nearest = known
      .map((s) => ({ d: (s.x - x) ** 2 + (s.y - y) ** 2, label: s.label }))
      .sort((a, b) => a.d - b.d)
      .slice(0, K);
    const likes = nearest.filter((n) => n.label).length;
    return likes * 2 > nearest.length;
  }
  function accuracy() {
    if (!labelled().length) return null;
    const right = songs.filter((s) => predict(s.x, s.y) === s.like).length;
    return right / songs.length;
  }

  // --- Drawing -------------------------------------------------------------
  const plot = el("div", "lab__plot");
  const chart = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": "Forty songs plotted by tempo and energy" });
  const cellLayer = svg("g", { "aria-hidden": "true" });
  const cells = [];
  const cw = (W - PAD - 10) / COLS;
  const ch = (H - PAD - 10) / ROWS;
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const rect = svg("rect", { x: PAD + c * cw, y: 10 + r * ch, width: cw + 0.5, height: ch + 0.5, fill: "none" });
      cells.push({ rect, x: (c + 0.5) / COLS, y: 1 - (r + 0.5) / ROWS });
      cellLayer.append(rect);
    }
  }
  const axes = svg("g", { "aria-hidden": "true" });
  axes.append(
    svg("line", { x1: PAD, y1: H - PAD, x2: W - 10, y2: H - PAD, stroke: "#15171c", "stroke-width": 1.5 }),
    svg("line", { x1: PAD, y1: 10, x2: PAD, y2: H - PAD, stroke: "#15171c", "stroke-width": 1.5 })
  );
  const xl = svg("text", { x: PAD, y: H - 10 });
  xl.textContent = "Slow";
  const xr = svg("text", { x: W - 10, y: H - 10, "text-anchor": "end" });
  xr.textContent = "Fast (tempo)";
  const yt = svg("text", { x: 12, y: 16, transform: `rotate(-90 12 16)`, "text-anchor": "end" });
  yt.textContent = "Loud (energy)";
  const yb = svg("text", { x: 12, y: H - PAD, transform: `rotate(-90 12 ${H - PAD})` });
  yb.textContent = "Calm";
  axes.append(xl, xr, yt, yb);

  const pointLayer = svg("g");
  songs.forEach((song, i) => {
    const g = svg("g", { class: "pt pt--unknown", tabindex: "0", role: "button" });
    g.append(
      svg("circle", { class: "pt__ring", cx: px(song.x), cy: py(song.y), r: 13 }),
      svg("circle", { cx: px(song.x), cy: py(song.y), r: 16, fill: "transparent" }),
      svg("circle", { class: "pt__dot", cx: px(song.x), cy: py(song.y), r: 7.5 })
    );
    const act = () => label(i);
    g.addEventListener("click", act);
    g.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        act();
      }
    });
    song.node = g;
    song.n = i + 1;
    pointLayer.append(g);
  });
  chart.append(cellLayer, axes, pointLayer);
  plot.append(chart);

  // --- Side panel ----------------------------------------------------------
  const side = el("div", "lab__side");
  const statAcc = el("div", "stat");
  const accNum = el("b", "", "0%");
  statAcc.append(accNum, el("span", "", "of the 40 songs guessed right"));
  const statLab = el("div", "stat");
  const labNum = el("b", "", "0");
  statLab.append(labNum, el("span", "", "songs labelled by you"));
  const legend = el("ul", "legend");
  [
    ["swatch swatch--like", "Like (yellow area: model guesses like)"],
    ["swatch swatch--skip", "Skip (grey area: model guesses skip)"],
    ["swatch swatch--unknown", "Not labelled yet"],
  ].forEach(([cls, text]) => {
    const li = el("li");
    li.append(el("span", cls), document.createTextNode(text));
    legend.append(li);
  });
  side.append(statAcc, statLab, legend);

  const status = el("p", "panel__status");
  status.setAttribute("role", "status");
  const randomBtn = el("button", "btn", "Label a random song");
  randomBtn.type = "button";
  const spoilBtn = el("button", "btn btn--ghost", "Add five wrong labels");
  spoilBtn.type = "button";
  const resetBtn = el("button", "btn btn--ghost", "Start over");
  resetBtn.type = "button";
  const foot = el("div", "panel__foot");
  foot.append(randomBtn, spoilBtn, resetBtn);

  // --- Behaviour -----------------------------------------------------------
  function label(i) {
    const song = songs[i];
    if (song.label !== null) return;
    song.label = song.like;
    render();
  }

  function render() {
    const known = labelled();
    songs.forEach((song) => {
      const state = song.label === null ? "unknown" : song.label ? "like" : "skip";
      song.node.setAttribute("class", `pt pt--${state}`);
      song.node.setAttribute(
        "aria-label",
        song.label === null
          ? `Song ${song.n}, not labelled. Press to label it.`
          : `Song ${song.n}, labelled ${song.label ? "like" : "skip"}.`
      );
      if (song.label !== null) song.node.setAttribute("aria-disabled", "true");
      else song.node.removeAttribute("aria-disabled");
    });
    cells.forEach((cell) => {
      const guess = predict(cell.x, cell.y);
      cell.rect.setAttribute("class", guess === null ? "" : guess ? "cell-like" : "cell-skip");
    });
    const acc = accuracy();
    accNum.textContent = acc === null ? "0%" : `${Math.round(acc * 100)}%`;
    labNum.textContent = String(known.length);
    spoilBtn.disabled = known.length < 5;
    randomBtn.disabled = known.length === songs.length;

    if (acc === null) {
      status.textContent = "Tap any dot to label that song. The model starts guessing after the first label.";
    } else if (spoiled) {
      status.textContent = "Five labels are now wrong, and the model learned the mistakes. Bad data in, bad guesses out.";
    } else if (acc >= GOAL) {
      status.textContent = `Goal reached with ${known.length} labels. The model never saw the rule. It only saw your examples.`;
      root.classList.add("is-done");
      store.completeActivity(lessonKey, "Trained a model with labels");
    } else {
      status.textContent = `Keep labelling until the model gets 90% right. Dots near the border between yellow and grey teach it the most.`;
    }
  }

  randomBtn.addEventListener("click", () => {
    const open = songs.map((s, i) => (s.label === null ? i : -1)).filter((i) => i >= 0);
    if (!open.length) return;
    label(open[Math.floor(Math.random() * open.length)]);
  });

  spoilBtn.addEventListener("click", () => {
    if (spoiled) {
      songs.forEach((s) => {
        if (s.label !== null) s.label = s.like;
      });
      spoiled = false;
      spoilBtn.textContent = "Add five wrong labels";
    } else {
      labelled()
        .slice(0, 5)
        .forEach((s) => (s.label = !s.like));
      spoiled = true;
      spoilBtn.textContent = "Fix the wrong labels";
    }
    render();
  });

  resetBtn.addEventListener("click", () => {
    songs.forEach((s) => (s.label = null));
    spoiled = false;
    spoilBtn.textContent = "Add five wrong labels";
    render();
  });

  const grid = el("div", "lab");
  grid.append(plot, side);
  mount.replaceChildren(grid, status, foot);
  if (store.getState().activities[lessonKey]) root.classList.add("is-done");
  render();
}
