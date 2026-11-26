// Trusted Types default policy. Loaded before the app (see index.html), so it exists before
// any chart is drawn. The CSP allows only the policy named "default" (trusted-types default).
//
// Why it is needed: ECharts clears its chart container with innerHTML = "" when a chart starts
// and when it is disposed. Trusted Types refuses even an empty string at an HTML sink. This
// policy accepts exactly one value, the empty string, and refuses every other string.
(function () {
  if (!window.trustedTypes || typeof window.trustedTypes.createPolicy !== 'function') return
  window.trustedTypes.createPolicy('default', {
    createHTML: function (input) {
      if (input === '') return ''
      throw new TypeError('Blocked: only an empty string may be assigned as HTML.')
    },
  })
})()
