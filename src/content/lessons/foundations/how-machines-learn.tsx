import { Link } from 'react-router'
import Term from '@/components/ui/Term'
import { LabelLab } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "How training works: data, labels and a model that adjusts itself. Includes a hands-on lab where you teach a small model by labelling songs."

const sources: LessonDef['sources'] = [
  { id: "ref-mlcc", label: "Google, Machine Learning Crash Course" },
  { id: "ref-samuel", label: "Samuel, 1959, on machine learning" },
  { id: "ref-alphago", label: "Silver and others, 2017, on learning Go by self-play" },
  { id: "ref-ai4k12", label: "AI4K12, Five Big Ideas in AI" },
]

function Body() {
  return (
    <>
      <p className="lead">Nobody told a spam filter what spam looks like. It was shown millions of emails that people had already marked as junk or not junk, and it worked out the difference. That process is called training.</p>
      <h2>Three ingredients</h2>
      <ul>
        <li><strong><Term id={"training-data"}>Training data</Term>.</strong> The examples: emails, photos, songs, sentences.</li>
        <li><strong><Term id={"label"}>Labels</Term>.</strong> The right answer attached to each example, such as "spam" or "not spam".</li>
        <li><strong>A <Term id={"model"}>model</Term>.</strong> A large set of adjustable numbers that turns an input into a guess.</li>
      </ul>
      <h2>Training in four steps</h2>
      <ol>
        <li>Show the model one example.</li>
        <li>Let it guess the answer.</li>
        <li>Measure how wrong the guess was.</li>
        <li>Nudge the model's numbers so the next guess is slightly better.</li>
      </ol>
      <p>Then repeat, often billions of times. No one types in the final numbers. They settle into place because of the examples.</p>
      <h2>Three ways to learn</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Kind</th>
              <th scope="col">How it learns</th>
              <th scope="col">Example</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row"><Term id={"supervised-learning"}>Supervised</Term></th>
              <td>From examples that come with the right answer.</td>
              <td>Photos labelled \"cat\" or \"dog\"</td>
            </tr>
            <tr>
              <th scope="row"><Term id={"unsupervised-learning"}>Unsupervised</Term></th>
              <td>By finding groups in data that has no labels.</td>
              <td>Grouping songs that sound alike</td>
            </tr>
            <tr>
              <th scope="row"><Term id={"reinforcement-learning"}>Reinforcement</Term></th>
              <td>By trial and error, with a reward for good moves.</td>
              <td>A program that learns Go by playing itself</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>Why models are tested on new examples</h2>
      <p>A model can memorize its training examples, score perfectly on them, and still fail on anything new. That failure is called <Term id={"overfitting"}>overfitting</Term>. To catch it, engineers hold some data back as a <Term id={"test-set"}>test set</Term>. The score on examples the model has never seen is the one that counts.</p>
      <h2>Bad data in, bad answers out</h2>
      <p>A model cannot tell that an example is wrong. Mislabelled, missing or one-sided data gets learned as if it were true. You will see this happen in the lab below, and again in <Link to={"/learn/ethics/bias-and-fairness"}>the lesson on bias</Link>.</p>
      <LabelLab
        lessonKey={"foundations/how-machines-learn"}
        title={"Teach a model your taste"}
        hint={"Each dot is a song, placed by tempo and energy. A listener likes some and skips others, but the model does not know which. Tap dots to label them and watch the model's guesses spread across the chart. Your goal is 90% of all 40 songs guessed right."}
      />
      <p>The model in that lab never saw a rule such as \"likes fast, loud songs\". It only looked at the three nearest labelled songs and went with the majority. Real systems are far larger, and the idea is the same: examples in, pattern out.</p>
      <QuickCheck
        lessonKey={"foundations/how-machines-learn"}
        questions={[
          {
            text: "In supervised learning, what is a label?",
            options: ["The name of the model.", "The correct answer attached to a training example.", "The speed of the computer.", "A rule written by a programmer."],
            answer: 1,
            why: "Labels are the answers a supervised model learns from.",
          },
          {
            text: "Why do engineers test a model on data it has not seen before?",
            options: ["To make training faster.", "To check that it learned a pattern and did not only memorize.", "Because old data gets deleted.", "To make the model larger."],
            answer: 1,
            why: "A held-back test set shows how the model will do on new cases.",
          },
          {
            text: "A model is trained on photos where most dogs are labelled \"cat\". What happens?",
            options: ["It notices the mistake and fixes the labels.", "It learns the wrong pattern.", "It refuses to train.", "It becomes more accurate."],
            answer: 1,
            why: "A model treats its labels as the truth, including the wrong ones.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "foundations/how-machines-learn",
  description,
  sources,
  Body,
}
