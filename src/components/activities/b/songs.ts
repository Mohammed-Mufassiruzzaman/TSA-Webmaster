// Label lab model: k-nearest-neighbours (k = 3) over 40 seeded songs.
// Ported from label-lab.js in the first, hand-coded version of this site. Same seed, same rule.

export const K = 3
export const GOAL = 0.9
export const COLS = 24
export const ROWS = 16

export interface Song {
  x: number // tempo, 0 (slow) to 1 (fast)
  y: number // energy, 0 (calm) to 1 (loud)
  like: boolean // the listener's hidden taste
}

// Small seeded random generator so every visitor gets the same 40 songs.
function seeded(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export function makeSongs(): Song[] {
  const rand = seeded(20261)
  const songs: Song[] = []
  while (songs.length < 40) {
    const x = 0.04 + rand() * 0.92
    const y = 0.04 + rand() * 0.92
    const tooClose = songs.some((s) => Math.hypot(s.x - x, s.y - y) < 0.085)
    if (tooClose) continue
    songs.push({ x, y, like: x * 0.9 + y * 1.1 > 1.02 })
  }
  return songs
}

// labels[i] is null (not labelled), true (like) or false (skip).
export function predict(songs: Song[], labels: (boolean | null)[], x: number, y: number): boolean | null {
  const known: { d: number; label: boolean }[] = []
  songs.forEach((s, i) => {
    const label = labels[i]
    if (label !== null) known.push({ d: (s.x - x) ** 2 + (s.y - y) ** 2, label })
  })
  if (!known.length) return null
  const nearest = known.sort((a, b) => a.d - b.d).slice(0, K)
  const likes = nearest.filter((n) => n.label).length
  return likes * 2 > nearest.length
}

export function accuracy(songs: Song[], labels: (boolean | null)[]): number | null {
  if (!labels.some((l) => l !== null)) return null
  let right = 0
  songs.forEach((s) => {
    if (predict(songs, labels, s.x, s.y) === s.like) right += 1
  })
  return right / songs.length
}
