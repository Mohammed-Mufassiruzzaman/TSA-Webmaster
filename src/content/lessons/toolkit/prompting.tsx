import { Link } from 'react-router'
import Term from '@/components/ui/Term'
import Note from '@/components/ui/Note'
import { PromptLab } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "Six ingredients of a strong prompt, how to refine an answer, and a prompt lab that shows the difference each ingredient makes."

const sources: LessonDef['sources'] = [
  { id: "ref-openai-prompting", label: "OpenAI, Prompt engineering guide" },
  { id: "ref-anthropic-prompting", label: "Anthropic, Prompt engineering overview" },
  { id: "ref-unesco", label: "UNESCO, 2023, Guidance for generative AI in education and research" },
]

function Body() {
  return (
    <>
      <p className="lead">A <Term id={"prompt"}>prompt</Term> is the instruction you give an AI tool. A vague prompt gets a vague answer. The fix is to describe what a good answer looks like before the tool starts writing.</p>
      <h2>Six ingredients of a strong prompt</h2>
      <ol>
        <li><strong>Role.</strong> Who the AI should act as: a patient tutor, a debate coach, a tough editor.</li>
        <li><strong>Context.</strong> Your grade, your class, what you already know and where you are stuck.</li>
        <li><strong>Task.</strong> The one specific thing you want done.</li>
        <li><strong>Format.</strong> The shape of the answer: a list, a table, three sentences, one question at a time.</li>
        <li><strong>Limits.</strong> What to avoid, such as “do not give me the answer until I try”.</li>
        <li><strong>Example.</strong> A sample of the style or level you want.</li>
      </ol>
      <p>You will rarely need all six. Context and task do most of the work, and the others sharpen the result.</p>
      <PromptLab
        lessonKey={"toolkit/prompting"}
        title={"Prompt lab"}
        hint={"Start with a weak prompt, then switch ingredients on one at a time. Watch the prompt and the sample reply change. Switch on all six to finish."}
        data={{
            "base": "Help me study biology.",
            "parts": [
              {
                "name": "Role",
                "hint": "Who should the AI act as?",
                "text": "Act as a patient biology tutor."
              },
              {
                "name": "Context",
                "hint": "What should it know about you?",
                "text": "I am in 10th grade. I have a test on Friday about cell division. I understand mitosis, but I keep mixing up the phases of meiosis."
              },
              {
                "name": "Task",
                "hint": "What exactly should it do?",
                "text": "Quiz me with five questions about meiosis, one at a time."
              },
              {
                "name": "Format",
                "hint": "What should the answer look like?",
                "text": "After each answer, say whether I was right and explain why in two sentences."
              },
              {
                "name": "Limits",
                "hint": "What should it avoid?",
                "text": "Do not show the answer until I have tried. Keep the wording simple."
              },
              {
                "name": "Example",
                "hint": "Show the style you want.",
                "text": "Write questions like this one: “What happens to chromosomes during prophase I?”"
              }
            ],
            "replies": [
              "Sure. Biology is the study of living things. Good ways to study include reviewing your notes, making flashcards and getting enough sleep. What topic would you like to start with?",
              "Let’s get you ready for Friday. Meiosis is the part that trips people up, so we will focus there. It has two rounds of division and ends with four cells that each have half the usual number of chromosomes. Want me to quiz you?",
              "Question 1 of 5: In which phase of meiosis do matching chromosomes pair up and trade segments? Take your time. I will wait for your answer, then tell you if you were right and explain why in two sentences."
            ]
          }}
      />
      <h2>Prompting is a conversation</h2>
      <p>The first answer is a draft. Reply to it the way you would reply to a person who half understood you.</p>
      <ul>
        <li><strong>Say what missed.</strong> “That was too advanced. Explain it for a 9th grader.”</li>
        <li><strong>Ask for the steps.</strong> “Show how you got that, one line at a time.”</li>
        <li><strong>Turn it around.</strong> “Now quiz me on this.”</li>
        <li><strong>Ask where it is unsure.</strong> “Which parts of that answer should I double-check?”</li>
      </ul>
      <h2>Before and after</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Weak prompt</th>
              <th scope="col">Stronger prompt</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Explain photosynthesis.</td>
              <td>I am in 9th grade biology. Explain photosynthesis in under 150 words, then ask me three questions to check that I understood. Wait for my answers before you correct me.</td>
            </tr>
            <tr>
              <td>Fix my essay.</td>
              <td>Here is my paragraph on the Dust Bowl. Point out the two weakest sentences and say why. Do not rewrite anything.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Note title={"Leave personal details out"}>
        <p>A prompt never needs your full name, address, passwords or anyone else’s private information. The <Link to={"/learn/ethics/privacy-and-truth"}>privacy lesson</Link> explains why.</p>
      </Note>
      <QuickCheck
        lessonKey={"toolkit/prompting"}
        questions={[
          {
            text: "Which ingredient tells the AI who the answer is for and what you already know?",
            options: ["Context.", "Format.", "Example.", "Limits."],
            answer: 0,
            why: "Context covers your level, your class and where you are stuck.",
          },
          {
            text: "Which prompt is most likely to produce a useful study session?",
            options: ["Explain cells.", "Cells. Go.", "I am in 9th grade. Quiz me on the parts of a cell, one question at a time, and wait for my answer.", "Tell me everything about biology."],
            answer: 2,
            why: "It gives context, a specific task, a format and a limit.",
          },
          {
            text: "The first answer misses the point. What is the best next move?",
            options: ["Give up on the tool.", "Copy the answer anyway.", "Say what was wrong with it and ask again.", "Type the same prompt in capital letters."],
            answer: 2,
            why: "Refining in a follow-up message usually beats starting over.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "toolkit/prompting",
  description,
  sources,
  Body,
}
