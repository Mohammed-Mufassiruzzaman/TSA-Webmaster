import { useEffect } from 'react'
import { useLocation } from 'react-router'

// Top of the page on every route change. If the URL has a #hash, scroll to that element.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      let id = hash.slice(1)
      try { id = decodeURIComponent(id) } catch { /* malformed escape: keep the raw text */ }
      const frame = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start' })
      })
      return () => cancelAnimationFrame(frame)
    }
    window.scrollTo({ top: 0, left: 0 })
  }, [pathname, hash])
  return null
}
