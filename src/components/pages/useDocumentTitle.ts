import { useEffect } from 'react'

// Sets the tab title while a page is shown. RouteAnnouncer reads it for screen readers.
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title
  }, [title])
}
