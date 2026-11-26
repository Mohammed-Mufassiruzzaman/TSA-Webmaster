import Term from '@/components/ui/Term'
import Note from '@/components/ui/Note'
import { Sorter } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "A plain definition of artificial intelligence, the four terms people mix up, and a sorting game to test whether software learned its rules or was given them."

const sources: LessonDef['sources'] = [
  { id: "ref-dartmouth", label: "McCarthy and others, the 1955 Dartmouth proposal" },
  { id: "ref-samuel", label: "Samuel, 1959, on machine learning" },
  { id: "ref-ai4k12", label: "AI4K12, Five Big Ideas in AI" },
  { id: "ref-aiindex", label: "Stanford HAI, AI Index Report 2025" },
]

function Body() {
  return (
    <>
      <p className="lead">You have used AI today, probably before breakfast. It filtered your inbox, lined up the next video and guessed the word you were about to type. None of that is magic, and none of it thinks the way you do.</p>
      <h2>A working definition</h2>
      <p><Term id={"artificial-intelligence"}>Artificial intelligence</Term> (AI) is software that performs tasks we usually connect with human thinking: recognizing a face, translating a sentence, predicting what comes next. The name dates from 1955, when computer scientist John McCarthy and three colleagues proposed a summer research workshop at Dartmouth College.</p>
      <p>What separates most modern AI from ordinary software is where the rules come from. In a regular program, a person writes every rule. In <Term id={"machine-learning"}>machine learning</Term>, the program works out its own rules by studying examples. Arthur Samuel made the phrase popular in 1959 with a program that got better at checkers the more games it played.</p>
      <Note title={"One question sorts almost everything"}>
        <p>Did a person write the rule, or did the software learn it from data? A calculator follows rules a person wrote. A spam filter learned from millions of emails that people marked as junk.</p>
      </Note>
      <h2>Four terms people mix up</h2>
      <p>These four terms fit inside each other like nesting boxes. Each row is a smaller box inside the row above it.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Term</th>
              <th scope="col">What it means</th>
              <th scope="col">Everyday example</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Artificial intelligence</th>
              <td>The whole field: software that does tasks that seem to need thinking.</td>
              <td>A chess program</td>
            </tr>
            <tr>
              <th scope="row">Machine learning</th>
              <td>AI that learns patterns from examples.</td>
              <td>A spam filter</td>
            </tr>
            <tr>
              <th scope="row">Deep learning</th>
              <td>Machine learning built on <Term id={"neural-network"}>neural networks</Term> with many layers.</td>
              <td>Face recognition on a phone</td>
            </tr>
            <tr>
              <th scope="row">Generative AI</th>
              <td>Deep learning that produces new text, images, audio or code.</td>
              <td>A chatbot or an image generator</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>What AI cannot do today</h2>
      <p>Every AI system in use right now is <Term id={"narrow-ai"}>narrow AI</Term>. It is built for one kind of job. A system that writes essays cannot drive a car, and a system that drives a car cannot write an essay.</p>
      <p>A machine that could learn any task a person can is often called artificial general intelligence, or AGI. Researchers disagree about whether and when one could be built. No system today meets that bar.</p>
      <p>Three limits are worth remembering for the rest of this course:</p>
      <ul>
        <li><strong>It matches patterns.</strong> A model can describe a sunset without ever having seen one.</li>
        <li><strong>It is only as good as its examples.</strong> Missing or one-sided data produces missing or one-sided answers.</li>
        <li><strong>It can be wrong and sound sure.</strong> Confidence in the wording tells you nothing about accuracy.</li>
      </ul>
      <Sorter
        lessonKey={"foundations/what-is-ai"}
        title={"Learned or programmed?"}
        hint={"Eight pieces of everyday technology. For each one, decide whether it learned its behavior from data or follows fixed rules that a person wrote."}
        data={{
            "doneLabel": "Sorted learned from programmed",
            "bins": [
              {
                "id": "learned",
                "label": "Learned from data"
              },
              {
                "id": "rules",
                "label": "Follows fixed rules"
              }
            ],
            "items": [
              {
                "text": "An email spam filter that improves as you mark messages as junk.",
                "bin": "learned",
                "why": "It adjusts to examples of what people call spam. That is machine learning."
              },
              {
                "text": "A pocket calculator.",
                "bin": "rules",
                "why": "Arithmetic rules were written in by engineers. Nothing is learned."
              },
              {
                "text": "A streaming app that suggests shows based on what you watched.",
                "bin": "learned",
                "why": "Recommendations come from patterns in viewing data across many users."
              },
              {
                "text": "A traffic light that changes on a timer.",
                "bin": "rules",
                "why": "A fixed schedule set by a person. It does the same thing whatever happens."
              },
              {
                "text": "Face recognition that opens your phone.",
                "bin": "learned",
                "why": "A deep learning model was trained on many face images to tell faces apart."
              },
              {
                "text": "The popcorn button on a microwave.",
                "bin": "rules",
                "why": "It runs a preset time and power level. A person chose both."
              },
              {
                "text": "A phone keyboard that suggests your next word.",
                "bin": "learned",
                "why": "It predicts from patterns in language, and often from your own typing."
              },
              {
                "text": "A vending machine that returns the right change.",
                "bin": "rules",
                "why": "Subtraction and a coin table. Useful, and not AI."
              }
            ]
          }}
      />
      <QuickCheck
        lessonKey={"foundations/what-is-ai"}
        questions={[
          {
            text: "Which statement best describes machine learning?",
            options: ["A person writes every rule the program follows.", "The program finds patterns in examples and uses them to make predictions.", "A computer that has feelings and opinions.", "Any program that runs on a very fast computer."],
            answer: 1,
            why: "Machine learning systems build their own rules from examples.",
          },
          {
            text: "Which of these is generative AI?",
            options: ["A spam filter that sorts email.", "Face recognition on a phone.", "A tool that writes a paragraph from a prompt.", "A calculator app."],
            answer: 2,
            why: "Generative AI produces new content, such as text or images.",
          },
          {
            text: "What does “narrow AI” mean?",
            options: ["AI that only runs on small devices.", "AI built for one kind of task.", "AI that never makes mistakes.", "AI that only works with numbers."],
            answer: 1,
            why: "Narrow AI does one kind of job. Every AI system in use today is narrow.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "foundations/what-is-ai",
  description,
  sources,
  Body,
}
