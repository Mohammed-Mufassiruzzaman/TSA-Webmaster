import { Link } from 'react-router'
import { Sorter, CiteBuilder } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "A traffic-light test for using AI on schoolwork, why disclosure matters, how to cite AI in MLA and APA style, and a citation builder."

const sources: LessonDef['sources'] = [
  { id: "ref-mla", label: "MLA Style Center, 2023, How do I cite generative AI in MLA style?" },
  { id: "ref-apa", label: "APA Style, 2023, How to cite ChatGPT" },
  { id: "ref-classifier", label: "OpenAI, 2023, note on withdrawing its AI text classifier" },
  { id: "ref-unesco", label: "UNESCO, 2023, Guidance for generative AI in education and research" },
  { id: "ref-tsa", label: "Technology Student Association, Competitive Events Guide" },
]

function Body() {
  return (
    <>
      <p className="lead">When you hand in work with your name on it, you make a promise: this shows what I can do. AI does not cancel that promise. It changes how you keep it.</p>
      <h2>The traffic-light test</h2>
      <p>Before you use AI on an assignment, ask how close it gets to the work you hand in.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Light</th>
              <th scope="col">What it means</th>
              <th scope="col">Examples</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Green</th>
              <td>AI helps you learn, and none of its output goes into what you hand in.</td>
              <td>Asking for a concept to be explained. Being quizzed before a test.</td>
            </tr>
            <tr>
              <th scope="row">Yellow</th>
              <td>AI shapes the work you hand in. Fine only if your teacher allows it. Ask first, then say that you used it.</td>
              <td>Brainstorming topics. Grammar checks. Feedback on a draft. AI images for a project.</td>
            </tr>
            <tr>
              <th scope="row">Red</th>
              <td>AI replaces your thinking, breaks a stated rule, or is hidden.</td>
              <td>Submitting AI-written text as yours. Using AI on a no-help test. Citing a source you never found.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Rules differ between teachers and between assignments. When a rule is unclear, yellow means you ask before you start.</p>
      <Sorter
        lessonKey={"ethics/academic-integrity"}
        title={"Green, yellow or red?"}
        hint={"Eight situations. Sort each one with the traffic-light test. Miss no more than one to earn the Good Call pin."}
        data={{
            "doneLabel": "Sorted the integrity cases",
            "bins": [
              {
                "id": "green",
                "label": "Green: go ahead"
              },
              {
                "id": "yellow",
                "label": "Yellow: ask first"
              },
              {
                "id": "red",
                "label": "Red: not OK"
              }
            ],
            "items": [
              {
                "text": "You ask a chatbot to explain the quadratic formula another way, then solve your homework yourself.",
                "bin": "green",
                "why": "The AI helped you understand. The work you hand in is all yours."
              },
              {
                "text": "You paste the essay question into a chatbot and hand in what it writes.",
                "bin": "red",
                "why": "The essay is supposed to show your thinking. This shows the chatbot’s."
              },
              {
                "text": "You write your essay, then run an AI grammar check on it.",
                "bin": "yellow",
                "why": "The tool changes text you hand in. Many teachers allow it, and in a writing class grammar may be what is graded. Ask."
              },
              {
                "text": "The night before a test, you ask AI to quiz you on your notes.",
                "bin": "green",
                "why": "Practice with feedback. Nothing from the AI is handed in."
              },
              {
                "text": "You want an AI-generated image for the cover of your history project.",
                "bin": "yellow",
                "why": "AI output would be part of the project. Get permission, then label the image."
              },
              {
                "text": "A take-home test says “no outside help”. You ask a chatbot for two answers.",
                "bin": "red",
                "why": "The rule is stated. A chatbot is outside help."
              },
              {
                "text": "You ask AI for a list of research paper topics, pick one, and do the research yourself.",
                "bin": "yellow",
                "why": "The idea came partly from AI. Plenty of teachers are fine with that, and they should hear it from you."
              },
              {
                "text": "A chatbot gives you a quote with a source. You cannot find the source, and you cite it anyway.",
                "bin": "red",
                "why": "A source you cannot find may not exist. Citing it is fabrication."
              }
            ]
          }}
        badge={"good-call"}
        badgeMaxMiss={1}
      />
      <h2>Why it matters, apart from getting caught</h2>
      <ul>
        <li><strong>The skill is the point.</strong> An essay assignment is practice at building an argument. Skipping the practice skips the skill.</li>
        <li><strong>It is fair to classmates.</strong> Grades compare work. Hidden help tilts the comparison.</li>
        <li><strong>Trust is slow to rebuild.</strong> One hidden shortcut makes a teacher doubt the honest work that follows.</li>
      </ul>
      <p>Detection software will not settle the question for you. OpenAI withdrew its own AI-text detector in 2023 because it was not accurate enough. Such tools miss AI writing and also flag human writing. Being open from the start protects you better than hoping a detector agrees with you.</p>
      <h2>Say what you used</h2>
      <p>If AI contributed to your work and your teacher allows it, disclose it and cite it. Both major style guides published formats in 2023.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Style</th>
              <th scope="col">Pattern</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">MLA 9</th>
              <td>“Description of what you asked” prompt. <i>Tool name</i>, version, Company, date you used it, web address.</td>
            </tr>
            <tr>
              <th scope="row">APA 7</th>
              <td>Company. (Year). <i>Tool name</i> (Version) [Large language model]. Web address</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>This site follows its own advice. The Technology Student Association allows generative AI in this event and asks teams to document how they used it. Our record is on the <Link to={"/sources#ai-disclosure"}>Sources page</Link>.</p>
      <CiteBuilder />
      <QuickCheck
        lessonKey={"ethics/academic-integrity"}
        questions={[
          {
            text: "Your teacher’s rules about AI are not clear for this assignment. What is the best move?",
            options: ["Use AI and mention it only if asked.", "Ask before you start.", "Assume it is banned forever.", "Assume it is allowed, since nobody said no."],
            answer: 1,
            why: "Unclear means yellow, and yellow means ask first.",
          },
          {
            text: "Which of these belongs in red?",
            options: ["Asking AI to quiz you.", "Asking AI to explain a hard idea.", "Handing in AI-written text as your own.", "Reading an AI summary, then reading the real chapter."],
            answer: 2,
            why: "Presenting AI output as your own thinking breaks the promise behind your name.",
          },
          {
            text: "Why disclose AI use even when it is allowed?",
            options: ["It makes the paper longer.", "AI companies require it.", "It shows your teacher which work is yours and keeps their trust.", "It raises your grade automatically."],
            answer: 2,
            why: "Disclosure lets your work be judged fairly.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "ethics/academic-integrity",
  description,
  sources,
  Body,
}
