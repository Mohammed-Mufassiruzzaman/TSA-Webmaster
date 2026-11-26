import { Link } from 'react-router'
import { Checkpoint } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "Six questions on how AI works: the nesting terms, training, testing, tokens and hallucinations."

const sources: LessonDef['sources'] = [

]

function Body() {
  return (
    <>
      <p className="lead">This checkpoint covers the three Foundations lessons. Nothing here is a trick question. If one stumps you, the explanation that appears after you check your answers points to what to review.</p>
      <Checkpoint
        moduleId={"foundations"}
        questions={[
          {
            text: "Which list runs from the widest idea to the narrowest?",
            options: ["Artificial intelligence, machine learning, deep learning, generative AI.", "Generative AI, deep learning, machine learning, artificial intelligence.", "Machine learning, artificial intelligence, generative AI, deep learning.", "Deep learning, artificial intelligence, machine learning, generative AI."],
            answer: 0,
            why: <>Each term sits inside the one before it. See <Link to={"/learn/foundations/what-is-ai"}>What AI is, and what it is not</Link>.</>,
          },
          {
            text: "A program learns to sort photos by studying 10,000 pictures that are each tagged with the right answer. Which kind of learning is this?",
            options: ["Supervised learning.", "Unsupervised learning.", "Reinforcement learning.", "No learning at all."],
            answer: 0,
            why: <>Examples that come with answers mean supervised learning. See <Link to={"/learn/foundations/how-machines-learn"}>How machines learn from examples</Link>.</>,
          },
          {
            text: "A model scores 99% on its training data and 60% on new data. What is the most likely explanation?",
            options: ["The new data is too easy.", "It memorized the training examples.", "The model is too small to store its data.", "The labels in the training data were perfect."],
            answer: 1,
            why: <>A big drop on new data is the sign of overfitting. See <Link to={"/learn/foundations/how-machines-learn"}>How machines learn from examples</Link>.</>,
          },
          {
            text: "What is a token?",
            options: ["A password that unlocks a chatbot.", "A piece of text, such as a word or part of a word.", "A type of neural network.", "A reward used in reinforcement learning."],
            answer: 1,
            why: <>Models read and write text as tokens. See <Link to={"/learn/foundations/language-models"}>How a chatbot picks the next word</Link>.</>,
          },
          {
            text: "Which of these is an example of narrow AI?",
            options: ["A translation app.", "A machine that can learn any job a person can do.", "A person who is good at math.", "A light switch."],
            answer: 0,
            why: <>A translation app does one kind of task, which makes it narrow AI. See <Link to={"/learn/foundations/what-is-ai"}>What AI is, and what it is not</Link>.</>,
          },
          {
            text: "A chatbot gives you a quote and a page number for your history essay. What should you do first?",
            options: ["Use it. Chatbots copy from real books.", "Ask the chatbot whether it is sure, and trust its answer.", "Check that the source exists and says what the chatbot claims.", "Change a few words so it looks original."],
            answer: 2,
            why: <>Chatbots can invent sources. Only the original can confirm a quote. See <Link to={"/learn/foundations/language-models"}>How a chatbot picks the next word</Link>.</>,
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "foundations/checkpoint",
  description,
  sources,
  Body,
}
