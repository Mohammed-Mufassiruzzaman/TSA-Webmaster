import Term from '@/components/ui/Term'
import { BiasLab } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "Where bias in AI comes from, three documented cases, what fairness work looks like, and a lab where you rebalance a voice assistant's training data."

const sources: LessonDef['sources'] = [
  { id: "ref-gendershades", label: "Buolamwini and Gebru, 2018, Gender Shades" },
  { id: "ref-amazon", label: "Dastin, 2018, Reuters report on Amazon's recruiting tool" },
  { id: "ref-speech", label: "Koenecke and others, 2020, Racial disparities in automated speech recognition" },
  { id: "ref-nist", label: "NIST, 2023, AI Risk Management Framework" },
]

function Body() {
  return (
    <>
      <p className="lead">An AI system learns from records of the past. If those records leave people out or carry old unfairness, the system repeats that unfairness, quickly and across many decisions. Because a machine delivers the result, the result can look neutral.</p>
      <h2>Where bias comes from</h2>
      <ul>
        <li><strong>Unbalanced data.</strong> Some groups appear far less often in the training examples, so the model has less to learn from.</li>
        <li><strong>History in the data.</strong> Past decisions made by people are used as the 'right answers', including the unfair ones.</li>
        <li><strong>Design choices.</strong> People decide what to measure, what counts as success and who tests the product.</li>
      </ul>
      <p>In AI, <Term id={"bias"}>bias</Term> means a system that consistently works worse for some groups of people, or treats them worse.</p>
      <h2>Three documented cases</h2>
      <h3>Face analysis, 2018</h3>
      <p>Researchers Joy Buolamwini and Timnit Gebru tested three commercial systems that guess a person's gender from a photo. For lighter-skinned men, the error rate never rose above 0.8%. For darker-skinned women, it reached 34.7%.</p>
      <h3>Hiring, 2018</h3>
      <p>Reuters reported that Amazon dropped an experimental tool for rating résumés. It had been trained on ten years of applications that came mostly from men, and it learned to mark down résumés containing the word 'women's'.</p>
      <h3>Speech recognition, 2020</h3>
      <p>A Stanford-led study of five major speech-to-text systems found that they got about 35% of words wrong for Black speakers, compared with 19% for white speakers.</p>
      <BiasLab
        lessonKey={"ethics/bias-and-fairness"}
        title={"Close the gap"}
        hint={"Your school is building a voice assistant. It is trained on recordings from two groups of speakers, and right now nine out of ten recordings come from Group A. Move the sliders until the assistant understands both groups at least 90% of the time. This is a simplified simulation for teaching."}
      />
      <h2>What fairness work looks like</h2>
      <ul>
        <li><strong>Check the data.</strong> Who is in it, and who is missing?</li>
        <li><strong>Test by group.</strong> One average can hide a large gap, as the lab shows.</li>
        <li><strong>Keep people in charge.</strong> Someone must be able to question and overrule the system.</li>
        <li><strong>Be open.</strong> Say what the system was trained on and where it struggles.</li>
      </ul>
      <p>The U.S. National Institute of Standards and Technology lists 'fair, with harmful bias managed' among the qualities of trustworthy AI.</p>
      <h2>What you can do</h2>
      <p>Treat AI output as one opinion, not a neutral fact. When a tool describes people, ranks them or makes a choice about them, ask whose data it learned from. If a tool works worse for you or for someone you know, report it. Reports like that are how gaps get found.</p>
      <QuickCheck
        lessonKey={"ethics/bias-and-fairness"}
        questions={[
          {
            text: "What is the most common source of bias in a machine learning system?",
            options: ["The computer is too slow.", "Training data that leaves out or misrepresents some groups.", "Users typing too fast.", "The model being too new."],
            answer: 1,
            why: "A model can only learn from the examples it is given.",
          },
          {
            text: "In the Gender Shades study, which group had the highest error rate?",
            options: ["Lighter-skinned men.", "Lighter-skinned women.", "Darker-skinned men.", "Darker-skinned women."],
            answer: 3,
            why: "Error rates reached 34.7% for darker-skinned women, against at most 0.8% for lighter-skinned men.",
          },
          {
            text: "A system is 92% accurate on average. Why is that not enough to call it fair?",
            options: ["92% is a failing grade.", "An average can hide much lower accuracy for one group.", "Averages are always wrong.", "Fairness only applies to people."],
            answer: 1,
            why: "Accuracy has to be measured group by group.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "ethics/bias-and-fairness",
  description,
  sources,
  Body,
}
