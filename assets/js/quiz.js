// Quizzes. Two kinds share this file:
//   lesson      three questions, instant feedback, retry until right
//   checkpoint  six questions, graded together, pass with four

import * as store from "./store.js";
import { XP, CHECKPOINT_PASS } from "./course.js";
import { burst } from "./motion.js";

const $ = (sel, root) => root.querySelector(sel);
const $$ = (sel, root) => [...root.querySelectorAll(sel)];

function setMark(option, text) {
  $(".opt__mark", option).textContent = text;
}

function reveal(question, ok) {
  const fb = $(".q__fb", question);
  if (!fb) return;
  fb.hidden = false;
  fb.classList.toggle("is-right", ok);
  fb.classList.toggle("is-wrong", !ok);
}

function lock(question) {
  question.classList.add("is-locked");
  $$("input", question).forEach((input) => (input.disabled = true));
}

function doneFlag(text) {
  const flag = document.createElement("p");
  flag.className = "done-flag";
  const dot = document.createElement("span");
  dot.className = "dot is-done";
  dot.setAttribute("aria-hidden", "true");
  flag.append(dot, text);
  return flag;
}

function nextLink(root) {
  if (!root.dataset.nextUrl) return null;
  const link = document.createElement("a");
  link.className = "btn";
  link.href = root.dataset.nextUrl;
  link.textContent = root.dataset.nextTitle || "Next";
  return link;
}

// ---- Lesson quick check ---------------------------------------------------

function lessonQuiz(root) {
  const key = root.dataset.lesson;
  const questions = $$(".q", root);
  const foot = $("[data-quiz-foot]", root);

  const finish = (fresh) => {
    root.classList.add("is-done");
    foot.replaceChildren(doneFlag("Lesson complete"));
    const link = nextLink(root);
    if (link) foot.append(link);
    if (fresh) {
      store.completeLesson(key);
      const box = foot.getBoundingClientRect();
      burst(box.left + 60, box.top, 18);
    }
  };

  const allRight = () => questions.every((q) => q.classList.contains("is-locked"));

  questions.forEach((question, index) => {
    const answer = question.dataset.answer;
    const fb = $(".q__fb", question);
    const why = fb ? fb.innerHTML : "";

    const showRight = () => {
      const input = $(`input[value="${answer}"]`, question);
      input.checked = true;
      const option = input.closest(".opt");
      option.classList.add("is-right");
      setMark(option, "Correct");
      if (fb) fb.innerHTML = why;
      reveal(question, true);
      lock(question);
    };

    if (store.hasAward(`q:${key}:${index}`)) showRight();

    question.addEventListener("change", (event) => {
      const input = event.target;
      if (!input.matches("input[type=radio]")) return;
      const option = input.closest(".opt");
      if (input.value === answer) {
        showRight();
        store.answerQuestion(key, index);
        if (allRight()) finish(true);
      } else {
        option.classList.add("is-wrong");
        setMark(option, "Not this one");
        input.disabled = true;
        input.checked = false;
        if (fb) {
          fb.textContent = "Not quite. Read the options again and have another go.";
          reveal(question, false);
        }
      }
    });
  });

  if (allRight() && questions.length) finish(!store.isDone(key));
}

// ---- Module checkpoint ----------------------------------------------------

function checkpointQuiz(root) {
  const moduleId = root.dataset.module;
  const questions = $$(".q", root);
  const foot = $("[data-quiz-foot]", root);
  const reasons = questions.map((q) => ($(".q__fb", q) ? $(".q__fb", q).innerHTML : ""));

  const status = document.createElement("p");
  status.className = "panel__status";
  status.setAttribute("role", "status");

  const checkBtn = document.createElement("button");
  checkBtn.type = "button";
  checkBtn.className = "btn";
  checkBtn.textContent = "Check my answers";

  const result = document.createElement("div");
  result.className = "quiz__result";
  result.hidden = true;
  result.tabIndex = -1;
  root.append(result);

  const start = () => {
    questions.forEach((question, i) => {
      question.classList.remove("is-locked");
      $$("input", question).forEach((input) => {
        input.disabled = false;
        input.checked = false;
      });
      $$(".opt", question).forEach((option) => {
        option.classList.remove("is-right", "is-wrong");
        setMark(option, "");
      });
      const fb = $(".q__fb", question);
      if (fb) {
        fb.hidden = true;
        fb.innerHTML = reasons[i];
      }
    });
    result.hidden = true;
    status.textContent = "";
    foot.replaceChildren(checkBtn, status);
  };

  const grade = () => {
    const blank = questions.find((q) => !$("input:checked", q));
    if (blank) {
      const left = questions.filter((q) => !$("input:checked", q)).length;
      status.textContent = `Answer every question first. ${left} to go.`;
      $("input", blank).focus();
      return;
    }
    const correct = [];
    questions.forEach((question, index) => {
      const picked = $("input:checked", question);
      const ok = picked.value === question.dataset.answer;
      if (ok) correct.push(index);
      const pickedOpt = picked.closest(".opt");
      pickedOpt.classList.add(ok ? "is-right" : "is-wrong");
      setMark(pickedOpt, ok ? "Correct" : "Your answer");
      if (!ok) {
        const rightOpt = $(`input[value="${question.dataset.answer}"]`, question).closest(".opt");
        rightOpt.classList.add("is-right");
        setMark(rightOpt, "Correct answer");
      }
      reveal(question, ok);
      lock(question);
    });

    const outcome = store.recordCheckpoint(moduleId, correct, questions.length);
    const perfect = outcome.score === outcome.total;
    const message = perfect
      ? "A perfect run. That earns the Perfect Score pin."
      : outcome.passed
        ? "Checkpoint passed. The explanations under each question show what to review."
        : `You need ${CHECKPOINT_PASS} of ${outcome.total} to pass. Read the explanations, then try again.`;

    result.replaceChildren();
    const score = document.createElement("p");
    score.className = "quiz__score";
    score.textContent = `${outcome.score} / ${outcome.total}`;
    const text = document.createElement("p");
    text.textContent = message;
    text.style.marginTop = "0.5rem";
    const actions = document.createElement("div");
    actions.className = "panel__foot";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = outcome.passed ? "btn btn--ghost" : "btn";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => {
      start();
      questions[0].scrollIntoView({ block: "start", behavior: "smooth" });
    });
    const link = outcome.passed ? nextLink(root) : null;
    if (link) actions.append(link);
    actions.append(retry);
    result.append(score, text, actions);
    result.hidden = false;
    foot.replaceChildren();
    if (outcome.passed) root.classList.add("is-done");
    result.focus({ preventScroll: true });
    result.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  checkBtn.addEventListener("click", grade);
  start();

  const earlier = store.getState().checkpoints[moduleId];
  if (earlier && earlier.passed) {
    root.classList.add("is-done");
    status.textContent = `Passed earlier with a best score of ${earlier.best} / ${earlier.total}. You can retake it any time.`;
  }
}

export default function init(root) {
  if (root.dataset.quiz === "checkpoint") checkpointQuiz(root);
  else lessonQuiz(root);
}

export { XP };
