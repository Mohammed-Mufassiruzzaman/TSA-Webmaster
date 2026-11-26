import { useEffect, useRef, useSyncExternalStore } from 'react'
import { getState, on, subscribe, type ProgressState, type StoreEvents, type StoreEventType } from './store'

// Current progress. Re-renders on every change. getState returns the same object
// between changes, so React never loops.
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getState, getState)
}

// Subscribe to one store event. The latest callback is always used, and the
// subscription is removed on unmount.
export function useStoreEvent<K extends StoreEventType>(type: K, fn: (detail: StoreEvents[K]) => void): void {
  const latest = useRef(fn)
  useEffect(() => {
    latest.current = fn
  })
  useEffect(() => on(type, (detail) => latest.current(detail)), [type])
}
