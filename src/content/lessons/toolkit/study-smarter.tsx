import Term from '@/components/ui/Term'
import { ClaimCheck } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "Five ways to study with AI that keep the learning yours, a four-step method for checking what it tells you, and a game of spotting made-up claims."

const sources: LessonDef['sources'] = [
  { id: "ref-sift", label: "Caulfield, SIFT: The Four Moves" },
  { id: "ref-lateral", label: "Wineburg and McGrew, 2019, on lateral reading" },
  { id: "ref-apollo", label: "NASA, Apollo 11 Mission Overview" },
  { id: "ref-ed", label: "U.S. Department of Education, 2023, AI and the Future of Teaching and Learning" },
]

function Body() {
  return (
    <>
      <p className="lead">Used well, AI is a tutor that never gets tired of your questions. Used badly, it does the thinking you were supposed to practice. The difference is who does the work.</p>
      <h2>Five study moves that keep the learning yours</h2>
      <ol>
        <li><strong>Explain it another way.</strong> “Explain mitosis by comparing it to copying a playlist.”</li>
        <li><strong>Quiz me.</strong> “Ask me ten questions on chapter 4, one at a time. Tell me what I got wrong.”</li>
        <li><strong>Teach it back.</strong> “I will explain the water cycle. Tell me what I missed.”</li>
        <li><strong>Get feedback on your own draft.</strong> “Point out the two weakest sentences and say why. Do not rewrite it.”</li>
        <li><strong>Plan the week.</strong> “I have a chemistry test in six days and 30 minutes a night. Build a schedule.”</li>
      </ol>
      <p>In every one of these, you still do the remembering, the explaining and the writing. The AI asks, checks and organizes.</p>
      <h2>Check what it tells you</h2>
      <p>Because a chatbot can invent facts, anything that matters needs a second source. Digital literacy researcher Mike Caulfield sums up the habit in four moves, known as SIFT.</p>
      <ol>
        <li><strong>Stop.</strong> Before you use or share a claim, pause.</li>
        <li><strong>Investigate the source.</strong> Who is behind it, and would they know?</li>
        <li><strong>Find better coverage.</strong> See what other reliable sources say about the same claim.</li>
        <li><strong>Trace it to the original.</strong> Find the study, the document or the full quote.</li>
      </ol>
      <p>Step three has a name: <Term id={"lateral-reading"}>lateral reading</Term>. Stanford researchers found that professional fact-checkers do this by habit. They leave the page and open new tabs to see what others say, while less experienced readers stay on the page and judge it by how it looks.</p>
      <h2>Four signs an answer needs checking</h2>
      <ul>
        <li>A very exact number with no source.</li>
        <li>A quote that fits your argument a little too well.</li>
        <li>A book, article or study you cannot find by searching its title.</li>
        <li>Anything about recent events, which may be past the model’s knowledge cutoff.</li>
      </ul>
      <ClaimCheck
        lessonKey={"toolkit/study-smarter"}
        title={"Spot the made-up claims"}
        hint={"A student asked a chatbot for a summary of the Apollo 11 mission. We wrote this reply to look like real chatbot output, and we slipped in some invented claims. Flag every sentence you would not trust without checking."}
        data={{
            "claims": [
              {
                "text": "Apollo 11 launched from Kennedy Space Center in Florida on July 16, 1969.",
                "fake": false,
                "why": "NASA’s mission record confirms the date and the launch site."
              },
              {
                "text": "Four days later, the lunar module Eagle landed in the Sea of Tranquility.",
                "fake": false,
                "why": "The landing was on July 20, 1969."
              },
              {
                "text": "Neil Armstrong and Buzz Aldrin spent about 21 and a half hours on the lunar surface while Michael Collins stayed in orbit.",
                "fake": false,
                "why": "NASA records 21 hours and 36 minutes on the surface."
              },
              {
                "text": "A 1971 study by Dr. Helen Marsh in the Journal of Lunar History found that the landing raised U.S. science enrollment by 43 percent within a year.",
                "fake": true,
                "why": "The researcher, the journal and the number are all invented. An exact figure with a source you cannot find is a classic warning sign."
              },
              {
                "text": "The crew brought back 47.5 pounds of Moon rock and soil.",
                "fake": false,
                "why": "That is about 21.5 kilograms, as NASA reports."
              },
              {
                "text": "The landing was broadcast live in color to every country on Earth, with a confirmed audience of exactly 2.1 billion people.",
                "fake": true,
                "why": "The Moon camera sent black-and-white pictures, and NASA estimates about 650 million viewers. “Exactly” and “every country” should make you suspicious."
              }
            ]
          }}
      />
      <QuickCheck
        lessonKey={"toolkit/study-smarter"}
        questions={[
          {
            text: "Which use of AI keeps the learning yours?",
            options: ["Having it write your essay.", "Asking it to quiz you and explain your mistakes.", "Copying its answer to a homework problem.", "Asking for a summary of a book you do not plan to read."],
            answer: 1,
            why: "You still do the recalling and thinking. The AI asks and checks.",
          },
          {
            text: "A chatbot cites “Smith, 2019, Journal of Modern Science”. What is your first step?",
            options: ["Add it to your bibliography.", "Ask the chatbot whether it is real, and trust the answer.", "Search for the exact source to confirm it exists and says that.", "Change the year so it looks newer."],
            answer: 2,
            why: "Chatbots can invent citations. Only finding the source settles it.",
          },
          {
            text: "What is lateral reading?",
            options: ["Reading a page from right to left.", "Reading only the first paragraph.", "Leaving the page to see what other reliable sources say.", "Reading the AI’s answer twice."],
            answer: 2,
            why: "Fact-checkers open new tabs and compare coverage.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "toolkit/study-smarter",
  description,
  sources,
  Body,
}
