import type { LessonVideo as Video } from '@/content/videos'

// The lesson video: a native player with English captions, a kraft label with its length,
// and the narration as a transcript. preload="none" means nothing downloads until the reader
// presses play. The video never starts on its own.
export default function LessonVideo({ video }: { video: Video }) {
  const base = `/video/${video.slug}`
  return (
    <div className="mb-12 md:mb-14">
      <p className="inline-flex items-center rounded-t-[4px] border border-ink border-b-0 bg-kraft px-3 py-1.5 font-mono text-[13px] leading-tight font-medium text-ink">
        Video · {video.duration}
      </p>
      <video
        className="block aspect-video w-full rounded-[4px] border border-ink bg-ink"
        controls
        preload="none"
        playsInline
        poster={`${base}-poster.jpg`}
        aria-label={video.title}
      >
        <source src={`${base}.mp4`} type="video/mp4" />
        <track kind="captions" srcLang="en" label="English" src={`${base}.vtt`} default />
        <p>Your browser cannot play this video. The transcript is below.</p>
      </video>
      <details className="group mt-5">
        <summary className="inline-flex cursor-pointer items-center font-mono text-[15px] text-fg underline decoration-line-2 underline-offset-4 transition-colors duration-200 hover-fine:text-accent-2">
          Read the transcript
        </summary>
        <p className="mt-4 max-w-[68ch] text-[16px] leading-[1.65] text-fg-2">{video.narration}</p>
      </details>
      <p className="mt-3 font-mono text-[13px] text-fg-3">Narrated with an AI voice.</p>
    </div>
  )
}
