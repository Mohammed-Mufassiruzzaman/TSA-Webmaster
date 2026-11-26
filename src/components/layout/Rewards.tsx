import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { PinBadge } from '@/lib/pins'
import { celebrate } from '@/lib/celebrate'
import { useStoreEvent } from '@/lib/useProgress'
import type { Badge } from '@/lib/course'

// Listens to store events and shows toasts. Renders nothing itself.
export default function Rewards() {
  useStoreEvent('xp', ({ amount, label }) => {
    toast(`+${amount} XP · ${label}`)
  })

  useStoreEvent('level', ({ level, name }) => {
    toast(`Level ${level} · ${name}`)
  })

  useStoreEvent('badge', (badge) => {
    toast.custom((id) => <BadgeToast badge={badge} onClose={() => toast.dismiss(id)} />, { duration: 6000 })
  })

  return null
}

function BadgeToast({ badge, onClose }: { badge: Badge; onClose: () => void }) {
  const pinRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const el = pinRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      celebrate(rect.left + rect.width / 2, rect.top + rect.height / 2)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="flex w-[340px] max-w-[calc(100vw-32px)] items-center gap-4 rounded-[16px] border border-line-2 bg-surface p-4 text-fg">
      <div ref={pinRef}>
        <PinBadge id={badge.id} size={52} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[12px] tracking-[0.06em] text-accent-2 uppercase">Pin earned</p>
        <p className="mt-0.5 text-[16px] font-semibold tracking-[-0.02em]">{badge.name}</p>
        <p className="text-[14px] text-fg-2">{badge.how}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="self-start rounded-full px-2 text-[13px] text-fg-3 transition-colors duration-200 hover-fine:text-fg"
      >
        Close
      </button>
    </div>
  )
}
