import { Link } from 'react-router'
import { Checkpoint } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "Six questions on academic integrity, bias, privacy and keeping a person in charge of AI."

const sources: LessonDef['sources'] = [

]

function Body() {
  return (
    <>
      <p className="lead">This is the last checkpoint, and it covers the three Ethics lessons. To unlock your certificate, pass this checkpoint and the checkpoints for the other two modules, and finish all nine lessons.</p>
      <Checkpoint
        moduleId={"ethics"}
        questions={[
          {
            text: "You are not sure whether AI is allowed on an assignment. Which light is that?",
            options: ["Green: go ahead.", "Yellow: ask first.", "Red: never use it.", "It does not matter."],
            answer: 1,
            why: <>Unclear rules mean you ask before you start. See <Link to={"/learn/ethics/academic-integrity"}>Your work, your name</Link>.</>,
          },
          {
            text: "Which details belong in both an MLA and an APA citation of an AI tool?",
            options: ["Your password and username.", "The tool's name and the company that makes it.", "The number of words in the answer.", "The device you used."],
            answer: 1,
            why: <>Both styles name the tool and its maker. See <Link to={"/learn/ethics/academic-integrity"}>Your work, your name</Link>.</>,
          },
          {
            text: "Why did Amazon's experimental hiring tool mark down résumés from women?",
            options: ["It was programmed with a rule to do so.", "It was trained on past résumés that came mostly from men.", "Women applied for fewer jobs that year.", "The tool had a hardware fault."],
            answer: 1,
            why: <>It learned the pattern from its data. See <Link to={"/learn/ethics/bias-and-fairness"}>When AI is unfair</Link>.</>,
          },
          {
            text: "What is the best way to check whether an AI system treats groups fairly?",
            options: ["Look at its average accuracy.", "Ask the company that sells it.", "Measure its accuracy separately for each group.", "Use it for a year and see."],
            answer: 2,
            why: <>Averages hide gaps. See <Link to={"/learn/ethics/bias-and-fairness"}>When AI is unfair</Link>.</>,
          },
          {
            text: "Which of these should never go into a prompt?",
            options: ["A classmate's private messages.", "A question about the water cycle.", "A paragraph from a public news article.", "A list of Spanish verbs."],
            answer: 0,
            why: <>Other people's private information is not yours to share. See <Link to={"/learn/ethics/privacy-and-truth"}>Privacy, deepfakes and the power bill</Link>.</>,
          },
          {
            text: "What does keeping a 'human in the loop' mean?",
            options: ["A person types every prompt by hand.", "People review what AI produces and stay responsible for decisions.", "AI systems are trained only by volunteers.", "A person watches the screen at all times."],
            answer: 1,
            why: <>AI assists and a person decides. See <Link to={"/learn/ethics/privacy-and-truth"}>Privacy, deepfakes and the power bill</Link>.</>,
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "ethics/checkpoint",
  description,
  sources,
  Body,
}
