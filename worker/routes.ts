// Which paths the React app really renders, so the Worker can answer unknown paths with 404.
// Copied from src/App.tsx (the routes) and src/lib/course.ts (the module and lesson ids).
// If a module, lesson or route changes there, change it here too.

export const MODULE_LESSONS: Readonly<Record<string, readonly string[]>> = {
  foundations: ['what-is-ai', 'how-machines-learn', 'language-models'],
  toolkit: ['ai-tools', 'prompting', 'study-smarter'],
  ethics: ['academic-integrity', 'bias-and-fairness', 'privacy-and-truth'],
}

// Top-level pages. React Router matches static segments without regard to case.
const STATIC_PAGES = new Set(['learn', 'progress', 'certificate', 'glossary', 'sources'])

// Trailing slashes are allowed. Segments are percent-decoded first, as React Router does.
// Module and lesson ids are matched exactly, as the app does. `/learn/<module>` is not a route
// in src/App.tsx, so it is not listed here: the app shows NotFound for it, and so does the Worker.
export function isKnownRoute(pathname: string): boolean {
  let parts: string[]
  try {
    parts = pathname
      .split('/')
      .filter((part) => part !== '')
      .map((part) => decodeURIComponent(part))
  } catch {
    return false
  }

  if (parts.length === 0) return true // "/"
  if (parts.length === 1) return STATIC_PAGES.has(parts[0].toLowerCase())

  const [first, moduleId, lessonId] = parts
  if (first.toLowerCase() !== 'learn') return false
  if (!Object.hasOwn(MODULE_LESSONS, moduleId)) return false
  if (parts.length !== 3) return false
  return lessonId === 'checkpoint' || MODULE_LESSONS[moduleId].includes(lessonId)
}
