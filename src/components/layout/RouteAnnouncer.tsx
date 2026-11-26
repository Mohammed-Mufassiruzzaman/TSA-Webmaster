import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

// Tells screen readers when the page changes by reading the new document title.
export default function RouteAnnouncer() {
  const { pathname } = useLocation()
  const [text, setText] = useState('')
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const timer = window.setTimeout(() => setText(document.title), 120)
    return () => window.clearTimeout(timer)
  }, [pathname])
  return (
    <div role="status" aria-live="polite" className="sr-only">
      {text}
    </div>
  )
}
