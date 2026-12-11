const STORAGE_KEY = 'unboxed:intro:v1'

// Fired on window when the intro ends, whether it ran to the end or was skipped.
export const INTRO_DONE_EVENT = 'unboxed:intro-done'

// Whether the intro will play on this page load. Read once, before anything renders, so the
// home page can hold its headline until the intro is gone. Mirrors the checks in Intro.tsx.
export const introQueued = (() => {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (window.location.pathname !== '/') return false
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== 'seen'
    } catch {
      // Storage blocked: the intro falls back to once per page load, so it plays on the first load.
      return true
    }
  } catch {
    return false
  }
})()
