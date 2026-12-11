// Lesson videos. A lesson shows a video only when it has an entry here.
// Files live in public/video/: <slug>.mp4 (the video), <slug>.vtt (captions) and
// <slug>-poster.jpg (the first frame). The entry below is a PLACEHOLDER built from a test
// render. Replace the files, the duration and the narration when the real videos arrive.

export interface LessonVideo {
  // File name stem, e.g. "foundations-what-is-ai".
  slug: string
  // One line, shown on the page and used as the player's label.
  title: string
  // Length as shown on the page, e.g. "1 min 10 s".
  duration: string
  // The narration, read aloud in the video. Shown as the transcript.
  narration: string
}

// Keyed by lesson key (module/lesson), as in src/lib/course.ts.
export const VIDEOS: Readonly<Record<string, LessonVideo>> = {
  'foundations/language-models': {
    slug: 'foundations-language-models',
    title: 'How a chatbot picks the next word',
    duration: '27 s',
    narration:
      'A chatbot does not look up its answer in a database. It writes one piece at a time. Each piece is a guess, picked from a list of likely options. This bar chart uses made-up numbers. It shows how much a model could weigh three kinds of sources. The longest bar gets the most weight. Look at the start of a sentence: The cat sat on the. The model scores every word it knows. Mat gets the top score, so it is the most likely pick. Then the model adds that word and starts again.',
  },
}
