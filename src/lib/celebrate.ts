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
