// Next-word predictor: a real (very small) language model that runs in the
// browser. It counts which word follows which in the practice sentences
// below, then turns those counts into probabilities. This is a "bigram"
// model. Chatbots use the same idea at a vastly larger scale.

import * as store from "../store.js";

const CORPUS = `
the cat sat on the mat . the cat sat on the sofa . the dog sat on the floor .
the dog chased the cat . the cat chased the mouse . the mouse ate the cheese .
the dog ate my homework . my dog ate the pizza . my cat sat on my homework .
the teacher gave the class a quiz . the teacher gave the students a break .
the teacher read my essay . the teacher answered the question .
the students finished the quiz early . the students studied for the test .
the students asked the teacher a question . the class finished the project on time .
the class studied for the quiz . my friend finished the project early .
my friend studied for the test on friday . my friend asked the teacher a question .
the robot helped the students with the project . the robot read the essay out loud .
the robot sat on the sofa . the robot answered the question with a guess .
the robot made a mistake on the quiz . the model made a mistake on the test .
the model predicts the next word . the model learned from the data .
the model learned from the students . the model answered with a guess .
the test was on friday . the quiz was easy . the quiz was on monday .
the project was due on friday . the homework was due on monday .
the pizza was on the floor . the cheese was on the pizza .
a robot sat on the mat . a cat sat on my essay . a student asked the model a question .
a student finished the homework early . a teacher gave the class a quiz .
a dog chased the robot . a model predicts the next word with a guess .
every student finished the homework . every model learned from the data .
every robot made a mistake . every teacher read the essay out loud .
every dog chased the mouse . every cat sat on the sofa .
my teacher gave the class a break on friday . my homework was due on friday .
my essay was on the floor . my robot ate the cheese . my model made a guess .
the model made a mistake . the model made a guess . my friend made a mistake .
a robot made a mistake . my teacher made a mistake . every student made a mistake .
my homework was on the floor . the homework was easy .
`;

const SEEDS = ["the", "my", "every"];
const END = ".";

// Count every pair of neighbouring words.
function buildModel() {
  const words = CORPUS.trim().split(/\s+/);
  const table = new Map();
  for (let i = 0; i < words.length - 1; i += 1) {
    const a = words[i];
    const b = words[i + 1];
    if (a === END) continue; // a new sentence starts fresh
    if (!table.has(a)) table.set(a, new Map());
    const row = table.get(a);
    row.set(b, (row.get(b) || 0) + 1);
  }
  return table;
}

// Counts become probabilities. Temperature reshapes them: low values make the
// top choice dominate, high values flatten the odds.
function distribution(row, temperature) {
  const entries = [...row.entries()].map(([word, n]) => [word, Math.pow(n, 1 / temperature)]);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  return entries.map(([word, v]) => ({ word, p: v / total })).sort((a, b) => b.p - a.p);
}

function sample(dist) {
  let r = Math.random();
  for (const item of dist) {
    r -= item.p;
    if (r <= 0) return item.word;
  }
  return dist[dist.length - 1].word;
}

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

let uid = 0;

export default function init(root) {
  const mount = root.querySelector("[data-mount]");
  const teaser = root.dataset.mode === "teaser";
  const lessonKey = root.dataset.lesson;
  const model = buildModel();
  const id = `nw${(uid += 1)}`;

  let seed = 0;
  let words = [SEEDS[0]];
  let picks = 0;
  let temperature = 1;

  const sentence = el("p", "nw__sentence");
  sentence.setAttribute("aria-live", "polite");
  const label = el("p", "nw__label", "Most likely next words. Pick one.");
  label.id = `${id}-label`;
  const bars = el("ol", "nw__bars");
  bars.setAttribute("aria-labelledby", label.id);

  const controls = el("div", "nw__controls");
  const slider = el("div", "slider");
  const sliderLabel = el("label", "", "Temperature ");
  sliderLabel.htmlFor = `${id}-temp`;
  const out = el("output", "", "1.0");
  out.htmlFor = `${id}-temp`;
  sliderLabel.append(out);
  const range = el("input");
  range.type = "range";
  range.id = `${id}-temp`;
  range.min = "0.3";
  range.max = "2";
  range.step = "0.1";
  range.value = "1";
  const ends = el("div", "slider__ends");
  ends.append(el("span", "", "Predictable"), el("span", "", "Surprising"));
  slider.append(sliderLabel, range, ends);

  const autoBtn = el("button", "btn", "Let the model pick");
  autoBtn.type = "button";
  const resetBtn = el("button", "btn btn--ghost", "New sentence");
  resetBtn.type = "button";
  controls.append(slider, autoBtn, resetBtn);

  const status = el("p", "panel__status");
  status.setAttribute("role", "status");
  status.style.marginTop = "0.9rem";

  const finished = () => words[words.length - 1] === END;

  function add(word) {
    if (finished()) return;
    words.push(word);
    picks += 1;
    render();
    if (teaser && picks >= 4) {
      const fresh = store.bonus("home:try-it", 10, "Tried the next-word demo");
      if (fresh) status.textContent = "That toast is how progress works here. Every lesson pays out XP like this.";
    }
    if (!teaser && words.filter((w) => w !== END).length >= 7) {
      root.classList.add("is-done");
      store.completeActivity(lessonKey, "Built a sentence one prediction at a time");
    }
  }

  function render() {
    const text = words
      .map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w))
      .join(" ")
      .replace(/ \./g, ".");
    sentence.replaceChildren(document.createTextNode(text));
    if (!finished()) sentence.append(el("span", "cursor"));

    bars.replaceChildren();
    const fill = ((temperature - 0.3) / 1.7) * 100;
    range.style.setProperty("--fill", `${fill}%`);
    out.textContent = temperature.toFixed(1);

    if (finished()) {
      label.textContent = "The model chose to end the sentence.";
      autoBtn.disabled = true;
      if (!teaser && !status.textContent) {
        status.textContent = "Notice that the model never checked whether the sentence was true. It only followed the odds.";
      }
      return;
    }
    autoBtn.disabled = false;
    label.textContent = "Most likely next words. Pick one.";
    const row = model.get(words[words.length - 1]);
    const dist = distribution(row, temperature).slice(0, 5);
    const top = dist[0].p; // bars are drawn relative to the likeliest word
    dist.forEach((item) => {
      const li = el("li");
      const button = el("button", "nw__bar");
      button.type = "button";
      const shown = item.word === END ? "(end)" : item.word;
      const pct = Math.round(item.p * 100);
      const bar = el("i");
      bar.style.setProperty("--p", (item.p / top).toFixed(3));
      button.append(el("span", "", shown), bar, el("span", "", `${pct}%`));
      button.setAttribute("aria-label", `${item.word === END ? "End the sentence" : item.word}, ${pct} percent`);
      button.addEventListener("click", () => {
        add(item.word);
        const first = bars.querySelector("button");
        if (first) first.focus();
        else resetBtn.focus();
      });
      li.append(button);
      bars.append(li);
    });
  }

  range.addEventListener("input", () => {
    temperature = Number(range.value);
    render();
  });
  autoBtn.addEventListener("click", () => {
    const row = model.get(words[words.length - 1]);
    add(sample(distribution(row, temperature)));
  });
  resetBtn.addEventListener("click", () => {
    seed = (seed + 1) % SEEDS.length;
    words = [SEEDS[seed]];
    status.textContent = "";
    render();
  });

  mount.replaceChildren(sentence, label, bars, controls, status);
  if (!teaser && store.getState().activities[lessonKey]) root.classList.add("is-done");
  render();
}
