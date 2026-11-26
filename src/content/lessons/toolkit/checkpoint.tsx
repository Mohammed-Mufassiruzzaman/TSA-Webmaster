import { Link } from 'react-router'
import { Checkpoint } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "Six questions on choosing AI tools, writing prompts and checking answers."

const sources: LessonDef['sources'] = [

]

function Body() {
  return (
    <>
      <p className="lead">This checkpoint covers the three Toolkit lessons: choosing a tool, writing a prompt and checking the answer.</p>
      <Checkpoint
        moduleId={"toolkit"}
        questions={[
          {
            text: "What is the main risk of asking a chat assistant for facts when it has no web search?",
            options: ["It answers too slowly.", "It can state false things confidently.", "It refuses to answer questions about school.", "It only answers in lists."],
            answer: 1,
            why: <>Fluent wording is no guarantee of accuracy. See <Link to={"/learn/toolkit/ai-tools"}>Pick the right tool for the job</Link>.</>,
          },
          {
            text: "Which prompt ingredient is in this one? Answer as a numbered list of five steps.",
            options: ["Role.", "Context.", "Format.", "Example."],
            answer: 2,
            why: <>Format describes the shape of the answer. See <Link to={"/learn/toolkit/prompting"}>Write prompts that get useful answers</Link>.</>,
          },
          {
            text: "Which prompt would work best for studying?",
            options: ["Chemistry.", "Do my chemistry homework.", "I am in 10th grade chemistry. Quiz me on balancing equations, one question at a time, and wait for my answer.", "Tell me about science."],
            answer: 2,
            why: <>It has context, a task, a format and a limit. See <Link to={"/learn/toolkit/prompting"}>Write prompts that get useful answers</Link>.</>,
          },
          {
            text: "Which of these is a real verification step?",
            options: ["Rereading the chatbot's answer.", "Finding the original source of a statistic.", "Asking a friend who used the same chatbot.", "Checking that the answer is long."],
            answer: 1,
            why: <>Tracing a claim to its source is the fourth move in SIFT. See <Link to={"/learn/toolkit/study-smarter"}>Study with AI, then check its work</Link>.</>,
          },
          {
            text: "Your teacher wants the writing to be yours, and you want feedback on a draft. Which prompt fits?",
            options: ["Rewrite this so it sounds smarter.", "Write a better conclusion for me.", "Point out two weak spots in my argument. Do not rewrite anything.", "Make this 200 words longer."],
            answer: 2,
            why: <>Feedback keeps the writing yours. See <Link to={"/learn/toolkit/study-smarter"}>Study with AI, then check its work</Link>.</>,
          },
          {
            text: "Which job does not need AI?",
            options: ["Generating practice questions.", "Getting a simpler explanation of a hard idea.", "Writing a personal reflection on your own experience.", "Brainstorming possible project topics."],
            answer: 2,
            why: <>Only you can reflect on your own experience. See <Link to={"/learn/toolkit/ai-tools"}>Pick the right tool for the job</Link>.</>,
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "toolkit/checkpoint",
  description,
  sources,
  Body,
}
