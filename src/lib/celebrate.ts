import { animate } from 'animejs'

// Burst of 16 small dots from (x, y) in viewport pixels. Built with DOM APIs only.
// Distance, color and timing are set by eye to match the toast design.
export function celebrate(x: number, y: number): void {
  const count = 16
  const dots: HTMLSpanElement[] = []
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span')
    dot.setAttribute('aria-hidden', 'true')
    dot.style.position = 'fixed'
    dot.style.left = `${x}px`
    dot.style.top = `${y}px`
    dot.style.width = '6px'
    dot.style.height = '6px'
    dot.style.marginLeft = '-3px'
    dot.style.marginTop = '-3px'
    dot.style.borderRadius = '999px'
    dot.style.background = i % 2 ? 'var(--color-lemon)' : 'var(--color-cobalt)'
    dot.style.pointerEvents = 'none'
    dot.style.zIndex = '9999'
    document.body.appendChild(dot)
    dots.push(dot)
  }
  dots.forEach((dot, i) => {
    const angle = (i / count) * Math.PI * 2
    const distance = 48 + (i % 3) * 14
    animate(dot, {
      translateX: Math.cos(angle) * distance,
      translateY: Math.sin(angle) * distance,
      opacity: [1, 0],
      scale: [1, 0.4],
      duration: 600,
      ease: 'outQuart',
      onComplete: () => dot.remove(),
    })
  })
}

interface ConfettiOptions {
  count?: number
  colors?: string[]
  distance?: number
}

// Burst of small squares from the centre of the screen. Same method as celebrate().
export function confetti(x: number, y: number, { count = 18, colors = ['var(--color-lemon)', 'var(--color-white)'], distance = 260 }: ConfettiOptions = {}): void {
  const pieces: HTMLSpanElement[] = []
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span')
    piece.setAttribute('aria-hidden', 'true')
    piece.style.position = 'fixed'
    piece.style.left = `${x}px`
    piece.style.top = `${y}px`
    piece.style.width = '10px'
    piece.style.height = '10px'
    piece.style.marginLeft = '-5px'
    piece.style.marginTop = '-5px'
    piece.style.borderRadius = '1px'
    piece.style.background = colors[i % colors.length]
    piece.style.pointerEvents = 'none'
    piece.style.zIndex = '9999'
    document.body.appendChild(piece)
    pieces.push(piece)
  }
  pieces.forEach((piece, i) => {
    const angle = (i / count) * Math.PI * 2 + 0.2
    const reach = distance * (0.55 + ((i * 37) % 45) / 100)
    animate(piece, {
      translateX: Math.cos(angle) * reach,
      translateY: Math.sin(angle) * reach,
      rotate: 360 * (i % 2 ? 1 : -1),
      opacity: [1, 1, 0],
      duration: 900,
      ease: 'outQuart',
      onComplete: () => piece.remove(),
    })
  })
}
