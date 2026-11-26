// Progress store. Everything a learner earns is kept in the browser's
// localStorage, so the site needs no account, no login and no server.

import { MODULES, STEPS, LEVELS, BADGES, XP, CHECKPOINT_PASS, findLesson } from "./course.js";

const KEY = "unboxed:progress:v1";
const bus = new EventTarget();

const blank = () => ({
  v: 1,
  xp: 0,
  awards: {},
  lessons: {},
  activities: {},
  checkpoints: {},
  badges: {},
  glossary: [],
  days: [],
  log: [],
  flags: {},
  name: "",
});

let memory = null; // fallback when localStorage is blocked

function read() {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && data.v === 1) return { ...blank(), ...data };
    }
  } catch (err) {
    memory = blank();
    return memory;
  }
  return blank();
}

function write(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    memory = state;
  }
  emit("change", state);
}

function emit(type, detail) {
  bus.dispatchEvent(new CustomEvent(type, { detail }));
}

export function on(type, fn) {
  bus.addEventListener(type, (event) => fn(event.detail));
}

export const getState = () => read();

const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export function levelFor(xp) {
  let current = LEVELS[0];
  for (const lvl of LEVELS) if (xp >= lvl.at) current = lvl;
  const next = LEVELS.find((l) => l.at > xp) || null;
  const span = next ? next.at - current.at : 1;
  return {
    ...current,
    next,
    toNext: next ? next.at - xp : 0,
    progress: next ? (xp - current.at) / span : 1,
  };
}

function note(state, text, xp) {
  state.log.unshift({ t: Date.now(), text, xp });
  state.log = state.log.slice(0, 40);
}

// Add XP once per key. Returns true if this was a new award.
// Small awards can skip the activity log or the toast so neither gets noisy.
function grant(state, key, amount, label, { log = true, announce = true } = {}) {
  if (state.awards[key]) return false;
  const before = levelFor(state.xp);
  state.awards[key] = amount;
  state.xp += amount;
  const day = today();
  if (!state.days.includes(day)) state.days.push(day);
  if (log) note(state, label, amount);
  const after = levelFor(state.xp);
  if (announce) queue.push(["xp", { amount, label, total: state.xp }]);
  if (after.level > before.level) queue.push(["level", after]);
  return true;
}

function pin(state, id) {
  if (state.badges[id]) return false;
  const badge = BADGES.find((b) => b.id === id);
  if (!badge) return false;
  state.badges[id] = Date.now();
  note(state, `Earned the ${badge.name} pin`, 0);
  queue.push(["badge", badge]);
  return true;
}

// Events are queued while state changes, then sent after it is saved.
let queue = [];
function commit(state) {
  checkBadges(state);
  write(state);
  const pending = queue;
  queue = [];
  pending.forEach(([type, detail]) => emit(type, detail));
}

export function moduleProgress(moduleId, state = read()) {
  const mod = MODULES.find((m) => m.id === moduleId);
  const keys = STEPS.filter((s) => s.module.id === moduleId).map((s) => s.key);
  const done = keys.filter((k) => isDone(k, state)).length;
  return { done, total: keys.length, complete: done === keys.length, module: mod };
}

export function isDone(key, state = read()) {
  if (key.endsWith("/checkpoint")) {
    const cp = state.checkpoints[key.split("/")[0]];
    return Boolean(cp && cp.passed);
  }
  return Boolean(state.lessons[key]);
}

export function overall(state = read()) {
  const done = STEPS.filter((s) => isDone(s.key, state)).length;
  return { done, total: STEPS.length, complete: done === STEPS.length };
}

export function nextStep(state = read()) {
  return STEPS.find((s) => !isDone(s.key, state)) || null;
}

function checkBadges(state) {
  const lessonsDone = Object.keys(state.lessons).length;
  if (lessonsDone >= 1) pin(state, "lid-lifted");
  if (moduleProgress("foundations", state).complete) pin(state, "pattern-spotter");
  if (moduleProgress("toolkit", state).complete) pin(state, "tool-belt");
  if (moduleProgress("ethics", state).complete) pin(state, "fair-player");
  if (Object.values(state.checkpoints).some((c) => c.best === c.total)) pin(state, "perfect-score");
  if (state.glossary.length >= 10) pin(state, "word-nerd");
  const perDay = {};
  Object.values(state.lessons).forEach((t) => {
    const d = new Date(t).toDateString();
    perDay[d] = (perDay[d] || 0) + 1;
  });
  if (Object.values(perDay).some((n) => n >= 3)) pin(state, "on-a-roll");
  if (overall(state).complete) pin(state, "graduate");
}

// ---- Things a learner can do ------------------------------------------------

export function completeActivity(lessonKey, label) {
  const state = read();
  const step = findLesson(lessonKey);
  if (!state.activities[lessonKey]) state.activities[lessonKey] = Date.now();
  grant(state, `act:${lessonKey}`, XP.activity, label || `Activity: ${step ? step.title : lessonKey}`);
  commit(state);
}

export function answerQuestion(lessonKey, index) {
  const state = read();
  const fresh = grant(state, `q:${lessonKey}:${index}`, XP.question, `Quick check, question ${index + 1}`, { log: false });
  commit(state);
  return fresh;
}

export function hasAward(key) {
  return Boolean(read().awards[key]);
}

export function completeLesson(lessonKey) {
  const state = read();
  const step = findLesson(lessonKey);
  if (!state.lessons[lessonKey]) state.lessons[lessonKey] = Date.now();
  const label = `Finished: ${step ? step.title : lessonKey}`;
  const fresh = grant(state, `lesson:${lessonKey}`, XP.lesson, label, { log: false });
  // The log shows one line per lesson: the finish bonus plus its quick check.
  if (fresh) {
    const quiz = Object.keys(state.awards).filter((k) => k.startsWith(`q:${lessonKey}:`)).length * XP.question;
    note(state, label, XP.lesson + quiz);
  }
  commit(state);
}

export function recordCheckpoint(moduleId, correctIndexes, total) {
  const state = read();
  const mod = MODULES.find((m) => m.id === moduleId);
  const score = correctIndexes.length;
  const prev = state.checkpoints[moduleId] || { best: 0, total, passed: false };
  // Six questions are graded at once, so they share one toast and one log line.
  const quiet = { log: false, announce: false };
  const before = state.xp;
  correctIndexes.forEach((i) => {
    grant(state, `cp:${moduleId}:q${i}`, XP.checkpointQuestion, "", quiet);
  });
  const passed = prev.passed || score >= CHECKPOINT_PASS;
  state.checkpoints[moduleId] = { best: Math.max(prev.best, score), total, passed, t: Date.now() };
  if (passed) grant(state, `cp:${moduleId}:pass`, XP.checkpointPass, "", quiet);
  const gained = state.xp - before;
  if (gained > 0) {
    const label = `${mod.title} checkpoint: ${score} of ${total} correct`;
    note(state, label, gained);
    queue.unshift(["xp", { amount: gained, label, total: state.xp }]);
  }
  commit(state);
  return { score, total, passed: score >= CHECKPOINT_PASS };
}

export function bonus(key, amount, label) {
  const state = read();
  const fresh = grant(state, key, amount, label);
  commit(state);
  return fresh;
}

export function earnBadge(id) {
  const state = read();
  pin(state, id);
  commit(state);
}

export function noteGlossary(termId) {
  const state = read();
  if (state.glossary.includes(termId)) return;
  state.glossary.push(termId);
  commit(state);
}

export function setFlag(name, value = true) {
  const state = read();
  state.flags[name] = value;
  commit(state);
}

export function setName(name) {
  const state = read();
  state.name = String(name).slice(0, 60);
  commit(state);
}

export function reset() {
  memory = null;
  try {
    localStorage.removeItem(KEY);
  } catch (err) {
    memory = blank();
  }
  emit("change", read());
}
