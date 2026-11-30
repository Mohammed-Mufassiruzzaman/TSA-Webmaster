import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { BADGES } from '@/lib/course'
import { EASE_OUT, MOTION_OK, gsap } from '@/lib/gsap'
import { levelFor, type ProgressState } from '@/lib/store'
import { PinBadge } from '@/lib/pins'
import { longDate } from './shared'
import './certificate.css'

// The printable certificate. Only this card prints (see certificate.css).
export default function CertificateCard({ state }: { state: ProgressState }) {
  const card = useRef<HTMLElement>(null)
  const level = levelFor(state.xp)

  // A gentle rise, once, when the card first appears. Inline styles are cleared before printing.
  useGSAP(
    () => {
      const el = card.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from(el, {
          opacity: 0,
          y: 16,
          duration: 0.7,
          ease: EASE_OUT,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: card },
  )

  const finished = state.badges.graduate ?? Math.max(
    0,
    ...Object.values(state.lessons),
    ...Object.values(state.checkpoints).map((c) => c.t),
  )
  const earned = BADGES.filter((b) => state.badges[b.id])

  return (
    <article ref={card} className="cert-card cert-print" aria-labelledby="cert-title">
      <p className="cert-kicker">Unboxed · AI literacy course</p>
      <h2 id="cert-title" className="cert-title">
        Certificate of completion
      </h2>
      <p className="cert-body" style={{ marginTop: '1rem' }}>
        This certifies that
      </p>
      <p className="cert-name">{state.name || 'Your name here'}</p>
      <p className="cert-body">
        finished all nine lessons and three checkpoints of Unboxed, an introduction to how AI works, how to use it well and how to use it fairly. Final total:{' '}
        {state.xp.toLocaleString('en-US')} XP, Level {level.level}, {level.name}.
      </p>
      {earned.length ? (
        <ul className="cert-pins" aria-label="Pins earned">
          {earned.map((badge) => (
            <li key={badge.id} title={`${badge.name} pin`}>
              <PinBadge id={badge.id} size={36} />
            </li>
          ))}
        </ul>
      ) : null}
      <p className="cert-date">Completed on {longDate(finished || Date.now())}</p>
    </article>
  )
}
