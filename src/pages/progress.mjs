// Progress dashboard and certificate.

import { page, MODULES, COVER_ALT } from "../shell.mjs";
import { pinList, levelPanel, firstUrl } from "./home.mjs";

const rows = MODULES.map(
  (m) => `            <div class="modprog__row" data-modprog="${m.id}">
              <img class="modprog__thumb" src="/assets/img/cover-${m.id}-640.webp" width="640" height="430" alt="" loading="lazy" decoding="async">
              <div>
                <div class="modprog__top">
                  <h2>${m.title}</h2>
                  <span data-modprog-count>0 of 4 done</span>
                </div>
                <div class="meter meter--yellow" role="progressbar" aria-label="${m.title} progress" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0"><i></i></div>
                <ul class="ticks">
${m.lessons
  .map((l) => `                  <li><span class="dot" data-tick="${m.id}/${l.id}" aria-hidden="true"></span><a href="/learn/${m.id}/${l.id}/">${l.title}</a></li>`)
  .join("\n")}
                  <li><span class="dot" data-tick="${m.id}/checkpoint" aria-hidden="true"></span><a href="/learn/${m.id}/checkpoint/">Checkpoint</a></li>
                </ul>
              </div>
            </div>`
).join("\n");

const main = `    <div class="wrap" data-progress-page style="padding-bottom:clamp(3rem,7vw,5rem)">
      <header class="page-head">
        <h1>Your progress</h1>
        <p class="lede"><span data-overall>0 of 12 steps done</span>. <span data-days>0 days active</span>. Everything here is saved in this browser only, so it stays private and needs no account.</p>
      </header>

      <div class="dash">
        ${levelPanel}
        <div class="modprog">
${rows}
        </div>
      </div>

      <div class="dash2">
        <section class="tray" aria-labelledby="pins-title">
          <div class="tray__head">
            <h2 id="pins-title" style="font-size:var(--step-2)">Pins</h2>
            <span class="tray__count" data-pin-count>0 of 12 earned</span>
          </div>
          ${pinList("state")}
        </section>

        <section class="log" aria-labelledby="log-title">
          <h2 id="log-title">Recent activity</h2>
          <ol data-log>
            <li class="log__empty">Nothing here yet. Finish an activity and it will show up.</li>
          </ol>
        </section>
      </div>

      <div class="dash-actions">
        <a class="btn" href="${firstUrl}" data-continue><span data-continue-text>Start lesson one</span></a>
        <a class="btn btn--yellow" href="/certificate/" data-cert-link hidden>Get your certificate</a>
        <span data-cert-hint>Finish all 12 steps to open your certificate.</span>
      </div>
      <div class="dash-actions">
        <button class="btn btn--ghost btn--sm" type="button" data-reset>Reset my progress</button>
        <span class="confirm" data-reset-confirm hidden>
          This clears your XP, pins and history on this device.
          <button class="btn btn--sm" type="button" data-reset-yes>Yes, clear it</button>
          <button class="btn btn--ghost btn--sm" type="button" data-reset-no>Keep it</button>
        </span>
      </div>
      <noscript><p>Progress tracking needs JavaScript. The lessons can still be read without it.</p></noscript>
    </div>`;

const certMain = `    <div class="wrap" data-certificate style="padding-block:clamp(2rem,5vw,3.5rem) clamp(3rem,7vw,5rem)">
      <header class="page-head no-print" style="padding-top:0">
        <h1>Certificate</h1>
        <div data-cert-locked>
          <p class="lede">The certificate opens when all nine lessons and three checkpoints are done. <span data-cert-left>0 of 12 steps done so far.</span></p>
          <p style="margin-top:1.75rem"><a class="btn" href="${firstUrl}" data-continue><span data-continue-text>Start lesson one</span></a></p>
        </div>
      </header>

      <div class="namefield no-print" data-cert-controls hidden>
        <div class="field">
          <label for="cert-name">Name to print on the certificate</label>
          <input id="cert-name" type="text" maxlength="60" autocomplete="name" data-cert-input>
          <small>Saved on this device only.</small>
        </div>
        <button class="btn" type="button" data-cert-print>Print or save as PDF</button>
      </div>

      <article class="cert" data-cert-sheet hidden style="margin-top:2rem">
        <div class="cert__band"><span class="brand">Unboxed</span></div>
        <h2 class="cert__title">Certificate of completion</h2>
        <p style="margin-top:1.5rem">This certifies that</p>
        <p class="cert__name" data-cert-name>Your name here</p>
        <p data-cert-line></p>
        <ul class="cert__pins" data-cert-pins aria-label="Pins earned"></ul>
        <p class="cert__foot">Completed on <span data-cert-date></span>. Unboxed is a student project for the TSA High School Webmaster event.</p>
      </article>
      <noscript><p>The certificate needs JavaScript, because progress is stored in your browser.</p></noscript>
    </div>`;

export default [
  {
    out: "progress/index.html",
    html: page({
      title: "Your progress · Unboxed",
      description: "Your Unboxed dashboard: level, experience points, module progress, pins earned and recent activity, saved privately in your browser.",
      nav: "progress",
      main,
    }),
  },
  {
    out: "certificate/index.html",
    html: page({
      title: "Certificate · Unboxed",
      description: "Print a certificate of completion after finishing all nine Unboxed lessons and three checkpoints.",
      nav: "progress",
      main: certMain,
    }),
  },
];
