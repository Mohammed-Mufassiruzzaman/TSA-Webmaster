import { Link } from 'react-router'
import Term from '@/components/ui/Term'
import { Sorter } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "What happens to the text you give an AI tool, how to respond to deepfakes, what AI costs in electricity, and why a person should stay in charge."

const sources: LessonDef['sources'] = [
  { id: "ref-iea", label: "International Energy Agency, 2025, Energy and AI" },
  { id: "ref-unesco", label: "UNESCO, 2023, Guidance for generative AI in education and research" },
  { id: "ref-ftc", label: "Federal Trade Commission, 2023, consumer alert on voice cloning scams" },
  { id: "ref-sift", label: "Caulfield, SIFT: The Four Moves" },
  { id: "ref-nist", label: "NIST, 2023, AI Risk Management Framework" },
]

function Body() {
  return (
    <>
      <p className="lead">Three more things to know before you call yourself a responsible AI user: where your words go, how to doubt what you see, and what all this computing costs.</p>
      <h2>What you type may not stay private</h2>
      <p>Many AI tools store your conversations, and some use them to train later models unless you switch that setting off. Treat a chatbot like a notice board in a school hallway. If you would not pin it up there, do not type it in.</p>
      <p>Keep these out of every prompt:</p>
      <ul>
        <li>Passwords and login details.</li>
        <li>Your full name together with your address, phone number or school ID.</li>
        <li>Health, money or family details.</li>
        <li>Other people's photos, messages or personal information.</li>
      </ul>
      <p>Age rules apply too. Many AI tools require users to be at least 13, and to have a parent's permission until they are 18. UNESCO's 2023 guidance for schools recommends 13 as the minimum age for using generative AI in class.</p>
      <Sorter
        lessonKey={"ethics/privacy-and-truth"}
        title={"Would you paste this?"}
        hint={"Eight things a student might type or upload to a chatbot. Decide which are fine and which should stay out. Get all eight right to earn the Lockbox pin."}
        data={{
            "doneLabel": "Sorted what to keep private",
            "bins": [
              {
                "id": "ok",
                "label": "Fine to share"
              },
              {
                "id": "no",
                "label": "Keep it out"
              }
            ],
            "items": [
              {
                "text": "A math problem from your textbook.",
                "bin": "ok",
                "why": "Nothing personal in it."
              },
              {
                "text": "Your full name, home address and phone number.",
                "bin": "no",
                "why": "Together these identify you and where you live."
              },
              {
                "text": "A paragraph you wrote about the Civil War, with no names in it.",
                "bin": "ok",
                "why": "It is your own work and holds no personal details. Check that AI feedback is allowed first."
              },
              {
                "text": "A photo of your friend, to turn into a meme.",
                "bin": "no",
                "why": "It is their face and their choice. Ask them, and think about where the image could end up."
              },
              {
                "text": "Your school account password, so the chatbot can 'check your grades'.",
                "bin": "no",
                "why": "Never share a password with any tool. A chatbot cannot log in for you anyway."
              },
              {
                "text": "A public news article you want summarized.",
                "bin": "ok",
                "why": "It is already public. Read the article too, since summaries can miss things."
              },
              {
                "text": "Screenshots of a private group chat.",
                "bin": "no",
                "why": "Those messages belong to everyone in the chat, and they did not agree to share them."
              },
              {
                "text": "A list of vocabulary words to be quizzed on.",
                "bin": "ok",
                "why": "Ordinary study material."
              }
            ]
          }}
        badge={"lockbox"}
        badgeMaxMiss={0}
      />
      <h2>A picture is no longer proof</h2>
      <p>A <Term id={"deepfake"}>deepfake</Term> is an image, video or audio clip made or altered by AI to show a real person doing or saying something they never did. Voices can be copied from a short recording. The U.S. Federal Trade Commission has warned about scam calls that use a cloned voice of a family member.</p>
      <p>The SIFT moves from <Link to={"/learn/toolkit/study-smarter"}>the study lesson</Link> apply here too:</p>
      <ul>
        <li>Pause before you react or share, especially if the clip makes you angry.</li>
        <li>Look for the original. Who posted it first, and when?</li>
        <li>See whether reliable news outlets report the same thing.</li>
        <li>Never make or pass on a fake of a real person. It can do lasting harm, and in many places it is against the law.</li>
      </ul>
      <h2>The power bill</h2>
      <p>AI runs in data centers, which are warehouses full of computers. The International Energy Agency estimates that data centers used about 415 terawatt-hours of electricity in 2024, close to 1.5% of the world's total. It expects that figure to more than double by 2030, with AI as the main cause.</p>
      <p>You do not need to feel guilty about a study session. It is still worth asking whether a task needs AI at all, since a quick search or your own notes often do the job.</p>
      <h2>Keep a person in charge</h2>
      <p>AI can draft, sort and suggest. A person should decide, and that person stays responsible for the result. This idea is called keeping a <Term id={"human-in-the-loop"}>human in the loop</Term>. When you use AI for school, that person is you.</p>
      <QuickCheck
        lessonKey={"ethics/privacy-and-truth"}
        questions={[
          {
            text: "Which of these is safest to paste into a chatbot?",
            options: ["Your home address.", "A practice question from your textbook.", "A friend's private messages.", "Your school password."],
            answer: 1,
            why: "It contains nothing personal about you or anyone else.",
          },
          {
            text: "A video of a celebrity saying something shocking shows up in your feed. What do you do first?",
            options: ["Share it before it gets taken down.", "Decide whether it looks real.", "Look for the original source or reliable coverage.", "Comment that it is fake."],
            answer: 2,
            why: "Looks are a weak test. Finding the source is a strong one.",
          },
          {
            text: "According to the International Energy Agency, about what share of the world's electricity did data centers use in 2024?",
            options: ["0.01%", "1.5%", "15%", "50%"],
            answer: 1,
            why: "About 415 terawatt-hours, or close to 1.5%, and rising.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "ethics/privacy-and-truth",
  description,
  sources,
  Body,
}
