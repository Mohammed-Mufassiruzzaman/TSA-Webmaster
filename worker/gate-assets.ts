// The stylesheet and script for the human check page. The worker serves them at
// /__human/gate.css and /__human/gate.js, so the check page needs no inline code.

// Light, matches the site: paper #f6f5f0, ink #0b1020, muted #3b4256, cobalt #1f45e0.
// The one animation is a fade and a rise under 300ms, and it is switched off for reduced motion.
export const GATE_CSS = `
:root {
  color-scheme: light;
  --bg: #f6f5f0;
  --fg: #0b1020;
  --muted: #3b4256;
  --accent: #1f45e0;
  --bad: #b82c3c;
}
*, *::before, *::after { box-sizing: border-box; }
html { background: var(--bg); }
body {
  margin: 0;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px 16px;
  background: var(--bg);
  color: var(--fg);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 17px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
.gate {
  width: 100%;
  max-width: 420px;
  padding-top: 28px;
  border-top: 6px solid var(--accent);
  animation: gate-rise 260ms cubic-bezier(0.23, 1, 0.32, 1) both;
}
.mark {
  display: block;
  width: 44px;
  height: 44px;
  margin: 0 0 24px;
}
h1 {
  margin: 0 0 12px;
  font-size: clamp(2rem, 7vw, 2.5rem);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
.lead, .note {
  margin: 0 0 28px;
  color: var(--muted);
  text-wrap: pretty;
}
.note { margin: 16px 0 0; font-size: 15px; }
.widget { min-height: 65px; }
.error {
  margin: 16px 0 0;
  color: var(--bad);
  font-size: 15px;
}
.error[hidden] { display: none; }
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}
@keyframes gate-rise {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .gate { animation: none; }
}
`

// Renders the Turnstile widget and submits the form once the check passes.
// Turnstile calls window.unboxedGateReady when its script has loaded (see the page's script tags).
// Text is set with textContent only, so nothing here parses HTML.
export const GATE_JS = `
(function () {
  'use strict';
  var form = document.getElementById('gate-form');
  var box = document.getElementById('human-check');
  var errorLine = document.getElementById('gate-error');
  var widgetId = null;

  function showError(message) {
    errorLine.textContent = message;
    errorLine.hidden = false;
  }

  function resetWidget() {
    if (window.turnstile && widgetId !== null) window.turnstile.reset(widgetId);
  }

  function submitToken(token) {
    var field = form.querySelector('input[name="cf-turnstile-response"]');
    if (!field) {
      field = document.createElement('input');
      field.type = 'hidden';
      field.name = 'cf-turnstile-response';
      form.appendChild(field);
    }
    field.value = token;
    form.submit();
  }

  function renderWidget() {
    if (widgetId !== null || !window.turnstile || !box) return;
    var siteKey = box.getAttribute('data-sitekey');
    if (!siteKey) {
      showError('The check is not set up. Please try again later.');
      return;
    }
    widgetId = window.turnstile.render(box, {
      sitekey: siteKey,
      action: 'gate',
      theme: 'light',
      callback: submitToken,
      'error-callback': function () {
        showError('The check could not load. Check your connection and try again.');
        resetWidget();
      },
      'expired-callback': function () {
        showError('The check expired. Please try again.');
        resetWidget();
      },
    });
  }

  window.unboxedGateReady = renderWidget;
  if (window.turnstile) renderWidget();
  if (errorLine) errorLine.hidden = errorLine.textContent === '';
})();
`
