import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import Container from '@/components/ui/Container'
import LessonHeader from '@/components/lesson/LessonHeader'
import LessonVideo from '@/components/lesson/LessonVideo'
import ReadingProgress from '@/components/lesson/ReadingProgress'
import StepRail from '@/components/lesson/StepRail'
import Pager from '@/components/lesson/Pager'
import { HUE } from '@/components/lesson/shared'
import { cn } from '@/lib/utils'
import { lessons } from '@/content/lessons'
import { VIDEOS } from '@/content/videos'
import { STEPS, lessonKey, findStep } from '@/lib/course'
import NotFound from '@/pages/NotFound'

// One page for every lesson and checkpoint. The route params pick the step, and the content
// comes from src/content/lessons. Unknown steps render the 404 page.
export default function Lesson() {
  const { moduleId = '', lessonId } = useParams()
  const { pathname } = useLocation()
  const isCheckpoint = lessonId === undefined || pathname.endsWith('/checkpoint')
  const key = isCheckpoint ? `${moduleId}/checkpoint` : lessonKey(moduleId, lessonId ?? '')
  const step = findStep(key)
  const def = lessons[key]

  useEffect(() => {
    if (!step || !def) return
    document.title = `${step.title} · Unboxed`
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }
    meta.content = def.description
  }, [step, def])

  if (!step || !def) return <NotFound />

  const mod = step.module
  const Body = def.Body
  const stepIndex = STEPS.findIndex((s) => s.key === key)
  const prev = STEPS[stepIndex - 1]
  const next = STEPS[stepIndex + 1]
  const lessonIndex = mod.lessons.findIndex((l) => lessonKey(mod.id, l.id) === key)
  const lesson = isCheckpoint ? undefined : mod.lessons[lessonIndex]
  const video = VIDEOS[key]
  const moduleSteps = STEPS.filter((s) => s.module.id === mod.id)

  return (
    <div data-lesson-key={key}>
      <LessonHeader
        mod={mod}
        title={step.title}
        isCheckpoint={isCheckpoint}
        lessonIndex={lessonIndex}
        lessonCount={mod.lessons.length}
        mins={lesson?.mins}
      />
      <ReadingProgress color={HUE[mod.hue]} />

      <Container className="py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-10 lg:grid-cols-[200px_minmax(0,68ch)]">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <StepRail mod={mod} steps={moduleSteps} currentKey={key} />
          </aside>

          <div className="min-w-0">
            {video ? <LessonVideo video={video} /> : null}
            <article
              className={cn(
                'prose-unboxed [&_.lead]:text-[clamp(1.2rem,1rem+0.6vw,1.5rem)] [&_.lead]:leading-[1.45] [&_.lead]:tracking-[-0.01em] [&_.lead]:text-fg',
                isCheckpoint && 'rounded-[4px] border border-ink bg-surface p-6 md:p-10',
              )}
            >
              <Body />
              {def.sources.length > 0 ? (
                <>
                  <h2 id="lesson-sources">Sources for this lesson</h2>
                  <ul>
                    {def.sources.map((s) => (
                      <li key={s.id}>
                        <Link to={`/sources#${s.id}`}>{s.label}</Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </article>

            <Pager
              prev={prev ? { to: prev.url, title: prev.title } : undefined}
              next={next ? { to: next.url, title: next.title } : { to: '/progress', title: 'Your progress' }}
            />
          </div>
        </div>
      </Container>
    </div>
  )
}
